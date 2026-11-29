import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  server: { host: "127.0.0.1", port: 5302, strictPort: true },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "@base-ui/react/collapsible",
      "@base-ui/react/select",
      "@base-ui/react/toast",
    ],
  },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH });
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const reduced = reducedMotion === "reduce";
    const page = await browser.newPage({ reducedMotion });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.stack ?? error.message));
    await page.goto(
      "http://127.0.0.1:5302/tests/fixtures/component-motion.html",
    );
    const button = (name) => page.getByRole("button", { name, exact: true });
    const ms = (selector, pseudo) =>
      page
        .locator(selector)
        .evaluate(
          (node, p) =>
            Math.max(
              ...getComputedStyle(node, p)
                .transitionDuration.split(",")
                .map(parseFloat),
            ),
          pseudo,
        );
    const before = await button("Second").boundingBox();
    await button("Second").click();
    const marker = page.locator(".mt-nav-item.mt-active");
    await expect(marker).toHaveText("Second");
    assert.equal(
      (await ms(".mt-nav-item.mt-active", "::before")) > 0,
      !reduced,
    );
    assert.deepEqual(await button("Second").boundingBox(), before);

    await button("Submenu").focus();
    await page.keyboard.press("Enter");
    await expect(button("Child")).toBeVisible();
    assert.equal((await ms(".mt-nav-submenu-panel")) > 0, !reduced);
    await page.keyboard.press("Enter");
    await expect(button("Child")).toHaveCount(0);
    await expect(button("Submenu")).toBeFocused();
    await button("Reasoning").click();
    await expect(page.getByText("Reasoning body")).toBeVisible();
    assert.equal((await ms(".mt-ai-activity-panel")) > 0, !reduced);

    for (const [trigger, popup, animated] of [
      ["Open dialog", ".mt-modal-dialog", true],
      ["Open popover", ".mt-floating-popup:not(.mt-popover-unstyled)", true],
      ["Open unstyled", ".mt-popover-unstyled", false],
      ["Color", ".mt-select-popup", true],
    ]) {
      const open =
        trigger === "Color"
          ? page.getByRole("combobox", { name: "Color" })
          : button(trigger);
      await open.click();
      await expect(page.locator(popup)).toBeVisible();
      await expect.poll(async () => (await ms(popup)) > 0, { message: trigger }).toBe(animated && !reduced);
      await page.keyboard.press("Escape");
      await expect(page.locator(popup)).toBeHidden();
      await expect(open).toBeFocused();
    }

    await button("Show toast").click();
    await expect(page.getByText("Saved")).toBeVisible();
    assert.equal((await ms(".mt-toast")) > 0, !reduced);
    await button("Toggle loading").click();
    const overlay = page.locator(".mt-loading-overlay");
    await expect(overlay).toBeVisible();
    if (!reduced)
      assert(
        parseFloat(
          await overlay.evaluate((node) => getComputedStyle(node).opacity),
        ) < 1,
      );
    await expect(overlay).toHaveCSS("opacity", "1");
    await button("Toggle loading").click();
    if (!reduced && (await overlay.count()))
      assert.equal(await overlay.evaluate((node) => node.inert), true);
    await expect(overlay).toHaveCount(0);
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log(
    "Component motion: navigation geometry and keyboard, disclosure, dialog/popup/toast presence, reduced motion and loading delay passed",
  );
} finally {
  await browser?.close();
  await server.close();
}
