import { createServer } from "vite";
import { chromium, expect, firefox, webkit } from "@playwright/test";
import assert from "node:assert/strict";

const host = "127.0.0.1";
const port = 5239;
const server = await createServer({
  root: process.cwd(),
  server: { host, port, strictPort: true },
  optimizeDeps: { entries: ["tests/fixtures/field-polish.html"] },
  logLevel: "error",
});
const name = process.env.BROWSER ?? "chromium";
const engine = { chromium, firefox, webkit }[name];
const sample = (page, id) => page.locator(`[data-sample="${id}"]`);
const pointerBlue = { light: "rgb(147, 180, 220)", dark: "rgb(134, 181, 237)" };
const keyboardFields = [
  ["Select", ".mt-select"], ["TreeSelect", ".mt-tree-select"], ["Cascader", ".mt-cascader"],
];
const geometry = (node) => {
  const { width, height } = node.getBoundingClientRect();
  const css = getComputedStyle(node);
  return [width, height, ...["Top", "Right", "Bottom", "Left"].flatMap((side) => [
    css[`border${side}Width`], css[`padding${side}`],
  ])];
};
const contrast = (node, { ink, surface = ink, background = "backgroundColor" }) => {
  const context = document.createElement("canvas").getContext("2d");
  const luminance = (color) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const rgb = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
      .map((value) => value / 255)
      .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const colors = [
    luminance(getComputedStyle(node)[ink]),
    luminance(getComputedStyle(surface === ink ? node : node.closest(surface))[background]),
  ].sort((a, b) => a - b);
  return (colors[1] + 0.05) / (colors[0] + 0.05);
};

await server.listen();
let browser;
const failures = [];
const check = async (label, review) => {
  try {
    await review();
    console.log(`${name}: ${label}`);
  } catch (error) {
    failures.push(`${name}: ${label}\n${error.message}`);
  }
};
try {
  browser = await engine.launch({
    ...(name === "chromium" && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 320, height: 1200 }, reducedMotion: "reduce" });
  let theme;
  const open = () => page.goto(`http://${host}:${port}/tests/fixtures/field-polish.html?theme=${theme}`);
  for (theme of ["light", "dark"]) {
    await open();
    for (const [id, selector] of keyboardFields) {
      await check(`${theme} ${id}: keyboard edge and pointer border without geometry changes`, async () => {
        const section = sample(page, id);
        const control = section.getByRole("combobox");
        const field = section.locator(selector);
        const before = section.getByRole("button", { name: `Before ${id}` });
        await before.click();
        const initial = await field.evaluate(geometry);
        assert.equal(initial[1], id === "Select" ? 28 : 24, `${id} stable compact height`);
        await page.keyboard.press("Tab");
        await expect(control).toBeFocused();
        assert.ok(await field.evaluate(contrast, { ink: "borderTopColor" }) >= 3,
          `${id} keyboard edge must contrast at least 3:1 with the field`);
        await expect(field).toHaveCSS("outline-style", "none");
        assert.deepEqual(await field.evaluate(geometry), initial);
        await before.click();
        // Transfer focus after a pointer event without opening a popup, whose
        // own focus management is tested by the individual components.
        await control.focus();
        await expect(field).toHaveCSS("border-top-color", pointerBlue[theme]);
        assert.deepEqual(await field.evaluate(geometry), initial);
        if (id === "Select") {
          const value = field.locator(".mt-select-value");
          assert.ok(await value.evaluate((node) => node.scrollWidth > node.clientWidth), "long selected text needs ellipsis");
          const arrow = await field.locator(".mt-control-icon").boundingBox();
          const bounds = await field.boundingBox();
          assert(arrow.x + arrow.width <= bounds.x + bounds.width, "long text must not push out the chevron");
        }
      });
    }

    for (const [id, title] of [["Button", "Plain button"], ["Filled", "Filled button"]]) {
      await check(`${theme} ${id}: a one-pixel keyboard edge also works on a filled surface`, async () => {
        const section = sample(page, id);
        const control = section.getByRole("button", { name: title });
        await section.getByRole("button", { name: `Before ${id}` }).click();
        const initial = await control.evaluate(geometry);
        await page.keyboard.press("Tab");
        await expect(control).toBeFocused();
        await expect(control).toHaveCSS("outline-width", "1px");
        await expect(control).toHaveCSS("outline-offset", "-1px");
        assert.ok(await control.evaluate(contrast, { ink: "outlineColor" }) >= 3,
          `${id} outline must contrast at least 3:1 against its own fill`);
        assert.deepEqual(await control.evaluate(geometry), initial);
      });
    }

    await check(`${theme}: meaningful chevron and clear mark reach 3:1 in idle and hover`, async () => {
      const field = sample(page, "Select").getByRole("combobox");
      const arrow = field.locator(".mt-control-icon");
      const clear = sample(page, "AutoComplete").locator(".mt-clear-mark");
      await sample(page, "Select").getByRole("button", { name: "Before Select" }).click();
      const idleColor = await arrow.evaluate((node) => getComputedStyle(node).color);
      const idleMark = await clear.evaluate((node) => getComputedStyle(node).backgroundColor);
      for (const state of ["idle", "hover"]) {
        if (state === "hover") {
          await field.hover();
          await expect(arrow).not.toHaveCSS("color", idleColor);
        }
        assert.ok(await arrow.evaluate(contrast, { ink: "color", surface: ".mt-select" }) >= 3,
          `${state} chevron must contrast at least 3:1 against its field`);
        if (state === "hover") {
          await clear.locator("..").hover();
          await expect(clear).not.toHaveCSS("background-color", idleMark);
        }
        assert.ok(await clear.evaluate(contrast, { ink: "color" }) >= 3,
          `${state} clear glyph must contrast at least 3:1 against its circle`);
        assert.ok(await clear.evaluate(contrast, { ink: "backgroundColor", surface: ".mt-auto-complete" }) >= 3,
          `${state} clear circle must contrast at least 3:1 against its field`);
      }
    });

    await check(`${theme}: text entry and explicit borderless feedback are unchanged`, async () => {
      for (const [id, label] of [["Input", "Compact input"], ["Borderless", "Borderless input"]]) {
        const section = sample(page, id);
        const input = section.getByRole("textbox", { name: label });
        const initial = await input.evaluate(geometry);
        if (id === "Input") assert.equal(initial[1], 26);
        await section.getByRole("button", { name: `Before ${id}` }).click();
        await page.keyboard.press("Tab");
        await expect(input).toBeFocused();
        for (const modality of ["keyboard", "pointer"]) {
          if (modality === "pointer") await input.click();
          await expect(input).toHaveCSS("border-top-color", id === "Input" ? pointerBlue[theme] : "rgba(0, 0, 0, 0)");
          await expect(input).toHaveCSS("outline-style", "none");
          if (id === "Borderless") await expect(input).toHaveCSS("box-shadow", /^inset|inset$/);
          assert.deepEqual(await input.evaluate(geometry), initial);
        }
      }
    });

    await check(`${theme}: validation, disabled, and local overrides`, async () => {
      const error = sample(page, "Error");
      const errorSurface = error.locator(".mt-cascader");
      const errorBorder = await errorSurface.evaluate((node) => getComputedStyle(node).borderTopColor);
      await error.getByRole("button", { name: "Before Error" }).click();
      await page.keyboard.press("Tab");
      await expect(error.getByRole("combobox")).toBeFocused();
      await expect(errorSurface).toHaveCSS("border-top-color", errorBorder);
      const disabled = sample(page, "Disabled").getByRole("combobox");
      await expect(disabled).toBeDisabled();
      await disabled.focus();
      await expect(disabled).not.toBeFocused();
      const custom = sample(page, "Custom");
      const button = custom.getByRole("combobox");
      await custom.getByRole("button", { name: "Before Custom" }).click();
      await expect(custom.locator("[data-custom-icon]")).toHaveCSS("color", "rgb(180, 81, 57)");
      await expect(button.locator(".mt-control-icon")).toHaveCSS("color", "rgb(138, 53, 102)");
      await page.keyboard.press("Tab");
      await expect(custom.getByRole("textbox")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(button).toBeFocused();
      await expect(button).toHaveCSS("border-top-color", "rgb(88, 33, 162)");
      await expect(button.locator(".mt-control-icon")).toHaveCSS("color", "rgb(108, 37, 77)");
      const legacy = sample(page, "Legacy").getByRole("combobox");
      await sample(page, "Legacy").getByRole("button", { name: "Before Legacy" }).click();
      await legacy.focus();
      await expect(legacy).toHaveCSS("border-top-color", "rgb(0, 107, 73)");
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(legacy).toBeFocused();
      assert.ok(await legacy.evaluate((node) => {
        const context = document.createElement("canvas").getContext("2d");
        context.fillStyle = getComputedStyle(node).borderTopColor;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
        return g > r && g > b;
      }), "--mt-focus still controls keyboard edge hue if no more specific override is supplied");
    });
  }

  await check("forced colors: system outlines and clear glyph", async () => {
    theme = "light";
    await open();
    await page.emulateMedia({ forcedColors: "active" });
    for (const [id, selector] of keyboardFields) {
      await sample(page, id).getByRole("button", { name: `Before ${id}` }).click();
      await page.keyboard.press("Tab");
      await expect(sample(page, id).locator(selector)).toHaveCSS("outline-style", "solid");
    }
    const clear = sample(page, "AutoComplete").locator(".mt-clear-mark");
    assert.ok(await clear.evaluate(contrast, { ink: "color" }) >= 3, "system mark remains distinct");
  });

  // Run independently so a failing light theme does not hide dark/forced-color evidence.
  if (failures.length) throw new Error(failures.join("\n\n"));
} finally {
  await browser?.close();
  await server.close();
}
