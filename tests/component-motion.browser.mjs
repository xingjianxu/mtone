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
      `http://127.0.0.1:5302/tests/fixtures/component-motion.html${reduced ? "?dark" : ""}`,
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
    await expect(button("Open dialog")).toBeVisible();
    for (const selector of [".mt-btn:has-text('Open dialog')", ".mt-clear-mark", ".mt-select .mt-control-icon"]) {
      await expect(page.locator(selector)).toBeVisible();
      assert.equal((await ms(selector)) > 0, !reduced, selector);
    }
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

    const shadowShape = (surface) =>
      surface.evaluate((node) =>
        getComputedStyle(node).boxShadow.replace(/^rgba?\([^)]*\)\s*/, ""),
      );
    let popoverShadow;
    let modalShadow;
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
      const surface = page.locator(popup);
      await expect(surface).toBeVisible();
      if (trigger === "Open popover") popoverShadow = await shadowShape(surface);
      if (trigger === "Open dialog") modalShadow = await shadowShape(surface);
      if (trigger === "Open unstyled") await expect(surface).toHaveCSS("box-shadow", "none");
      await expect
        .poll(async () => (await ms(popup)) > 0, { message: trigger })
        .toBe(animated && !reduced);
      await page.keyboard.press("Escape");
      await expect(page.locator(popup)).toBeHidden();
      await expect(open).toBeFocused();
    }

    await button("Show toast").click();
    await expect(page.getByText("Saved")).toBeVisible();
    const toast = page.locator(".mt-toast");
    assert.equal((await ms(".mt-toast")) > 0, !reduced);
    assert.equal(await shadowShape(toast), popoverShadow, "Toast should use the light floating elevation");
    assert.notEqual(await shadowShape(toast), modalShadow, "Toast remains below modal elevation");
    await toast.locator("xpath=ancestor::*[contains(@class, 'mt-scope')][1]").evaluate((scope) =>
      scope.style.setProperty("--mt-toast-shadow", "rgb(12, 34, 56)"),
    );
    await expect(toast).toHaveCSS("box-shadow", /^rgb\(12, 34, 56\) /);
    await expect(page.locator(".mt-backdrop")).toHaveCount(0);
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
    if (!reduced) {
      const samples = await overlay.evaluate(async (node) => {
        const toggle = [...document.querySelectorAll("button")].find(
          (button) => button.textContent.trim() === "Toggle loading",
        );
        const opacity = () => Number(getComputedStyle(node).opacity);
        const frame = () =>
          new Promise((resolve) => requestAnimationFrame(resolve));
        toggle.click();
        await frame();
        opacity(); // Flush the styled exit before sampling its timeline.
        const exit = node
          .getAnimations()
          .find((animation) => animation.transitionProperty === "opacity");
        if (!exit) throw new Error("Expected a loading fade-out");
        exit.pause();
        exit.currentTime = 60;
        const before = opacity();
        toggle.click();
        await frame();
        const enter = node
          .getAnimations()
          .find((animation) => animation.transitionProperty === "opacity");
        // Read the transition's starting keyframe, not the later paint
        // sampled on a potentially slow requestAnimationFrame.
        const [first, last] = enter?.effect.getKeyframes() ?? [];
        return {
          before,
          start: Number(first?.opacity),
          end: Number(last?.opacity),
          delay: enter?.effect.getTiming().delay,
        };
      });
      assert(samples.before > 0 && samples.before < 1, JSON.stringify(samples));
      assert(
        Math.abs(samples.start - samples.before) < 0.02,
        JSON.stringify(samples),
      );
      assert.equal(samples.end, 1, "the reversal returns to full opacity");
      assert.equal(
        samples.delay,
        0,
        "a reversal does not replay the first-show delay",
      );
      await expect(overlay).toHaveCSS("opacity", "1");
    }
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
