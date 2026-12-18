import assert from "node:assert/strict";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import { createServer } from "vite";

const family = process.env.BROWSER ?? "chromium";
const server = await createServer({ server: { port: 5190, host: "127.0.0.1" }, logLevel: "error" });
await server.listen();
let browser;
const native = ["input", "textarea", "auto", "inline", "multiple", "tags", "disabled", "date", "range"];
const rendered = {
  plain: ".mt-select-value",
  popup: ".mt-select-value",
  tree: ".mt-tree-select-placeholder",
  cascader: ".mt-cascader-placeholder",
  dates: ".mt-date-placeholder",
};

try {
  browser = await { chromium, firefox, webkit }[family].launch({
    ...(family === "chromium" && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  });
  const page = await browser.newPage({ colorScheme: "dark" });
  page.on("pageerror", (error) => console.error(error));
  await page.goto(new URL("/tests/fixtures/form-placeholder.html", server.resolvedUrls.local[0]).href);
  for (const theme of ["light", "dark", "system"]) {
    const section = page.locator(`[data-theme-case="${theme}"]`);
    const color = theme === "light" ? "rgb(105, 104, 99)" : "rgb(174, 170, 164)";
    const fg = theme === "light" ? "rgb(73, 71, 66)" : "rgb(214, 211, 204)";
    const disabledFg = theme === "light" ? "rgb(150, 147, 141)" : "rgb(117, 113, 107)";
    const control = (name) => section.locator(`[data-case="${name}"]`);
    for (const name of native) {
      const fields = control(name).getByPlaceholder("Choose a value", { exact: true });
      const count = name === "range" ? 2 : 1;
      await expect(fields).toHaveCount(count);
      for (const field of await fields.all()) {
        const proto = await field.evaluate((node) => ({
          placeholder: getComputedStyle(node, "::placeholder").color,
          opacity: getComputedStyle(node, "::placeholder").opacity,
          value: getComputedStyle(node).color,
        }));
        const expected = name === "disabled"
          ? { placeholder: disabledFg, opacity: "1", value: disabledFg }
          : { placeholder: color, opacity: "1", value: fg };
        assert.deepEqual(proto, expected, `${theme}: ${name}`);
      }
    }
    for (const [name, selector] of Object.entries(rendered)) {
      const value = control(name).locator(selector);
      await expect(value).toHaveText("Choose a value");
      await expect(value).toHaveCSS("color", color);
    }
    const actualAll = control("real-all").locator(".mt-select-value");
    await expect(actualAll).toHaveText("全部");
    await expect(actualAll).toHaveCSS("color", fg);
    await expect(control("disabled").getByPlaceholder("Choose a value")).toBeDisabled();
    assert.equal(await control("override").locator("input").evaluate((node) => getComputedStyle(node, "::placeholder").color), "rgb(37, 99, 173)");
    assert.notEqual(await control("unowned").evaluate((node) => getComputedStyle(node, "::placeholder").color), color);
    const trigger = control("plain").getByRole("combobox");
    await trigger.click();
    await page.getByRole("option", { name: "Active", exact: true }).click();
    await expect(trigger.locator(".mt-select-value")).toHaveText("Active");
    await expect(trigger.locator(".mt-select-value")).toHaveCSS("color", fg);
    await trigger.click();
    await page.getByRole("option", { name: "全部", exact: true }).click();
    await expect(trigger.locator(".mt-select-value")).toHaveCSS("color", color);
    await expect(trigger.locator(".mt-select-value")).toHaveText("Choose a value");
  }
  console.log(`Form placeholder visual states passed in ${family}.`);
} finally {
  await browser?.close();
  await server.close();
}
