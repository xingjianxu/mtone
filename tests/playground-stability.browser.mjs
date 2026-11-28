import { chromium, expect } from "@playwright/test";
import { preview } from "vite";

const server = await preview({
  root: "apps/docs",
  base: "/mtone/",
  build: { outDir: "../../dist/docs" },
  preview: { host: "127.0.0.1", port: 5291, strictPort: true },
  logLevel: "error",
});
try {
  const browser = await chromium.launch(
    process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {},
  );
  try {
    for (const viewport of [{ width: 1360, height: 936 }, { width: 390, height: 820 }]) {
      const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
      for (const [name, selector, role, controlName] of [
        ["RadioGroup", ".mt-radio-group", "radio", "开发"],
        ["Checkbox", ".mt-check-label", "checkbox", undefined],
        ["Switch", ".mt-check-label", "switch", undefined],
      ]) {
        await page.goto(`http://127.0.0.1:5291/mtone/?sample=${name}#/components/${name}?section=interactive`);
        const sample = page.locator(`[data-playground="${name}"] .docs-playground-sample`);
        const button = sample.getByRole(role, { name: controlName });
        await expect(button).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        const dimensions = () => sample.evaluate((root, sel) => ({
          sample: root.getBoundingClientRect().height,
          control: root.querySelector(sel).getBoundingClientRect().top - root.getBoundingClientRect().top,
        }), selector);
        const before = await dimensions();
        const checked = await button.getAttribute("aria-checked");
        await button.click();
        await expect(button).toHaveAttribute("aria-checked", checked === "true" ? "false" : "true");
        await expect.poll(dimensions, { message: `${name} must not shift when toggled (${viewport.width}px)` }).toEqual(before);
      }
      await page.close();
    }
    console.log("RadioGroup, Checkbox and Switch playground geometry stays stable on desktop and mobile");
  } finally {
    await browser.close();
  }
} finally {
  await new Promise((resolve) => server.httpServer.close(resolve));
}
