import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 5289, strictPort: true },
  logLevel: "error",
});
await server.listen();
try {
  const browser = await chromium.launch(
    process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {},
  );
  try {
    const page = await browser.newPage();
    await page.goto("http://127.0.0.1:5289/tests/fixtures/control-sizes.html");
    for (const [size, height, radioWidth, optionHeight] of [
      ["sm", 28, 14, 24], ["md", 32, 16, 28], ["lg", 36, 18, 32],
    ]) {
      const fixture = page.getByTestId(size);
      await expect(fixture.locator(".mt-select, .mt-select-multiple")).toHaveCount(5);
      for (const control of await fixture.locator(".mt-select, .mt-select-multiple").all()) {
        await expect(control).toHaveCSS("height", `${height}px`);
      }
      const segment = fixture.getByRole("radiogroup", { name: `Segment ${size}` });
      if (size === "md") {
        // Preserve the existing md line-height and its fractional font metrics.
        const bounds = await segment.boundingBox();
        expect(bounds?.height).toBeCloseTo(height, 0);
      } else {
        await expect(segment).toHaveCSS("height", `${height}px`);
      }
      await expect(fixture.getByRole("radiogroup", { name: `Radio ${size}` }).getByRole("radio", { name: "Alpha" })).toHaveCSS("width", `${radioWidth}px`);
      const plain = fixture.getByRole("combobox", { name: `Plain ${size}` });
      await plain.click();
      const option = page.getByRole("option", { name: "Alpha" });
      await expect(option).toHaveCSS("min-height", `${optionHeight}px`);
      await option.click();
      await expect(plain).toHaveText("Alpha");
      const popup = fixture.getByRole("button", { name: `Popup ${size}` });
      await popup.click();
      await expect(page.locator(".mt-select-popup-search .mt-input-wrap")).toHaveCSS("height", `${height}px`);
      await expect(option).toHaveCSS("height", `${height}px`);
      await option.click();
    }
    for (const [name, color] of [
      ["azure-light", "rgb(37, 97, 173)"],
      ["azure-dark", "rgb(77, 135, 204)"],
      ["original-light", "rgb(55, 53, 47)"],
    ]) {
      const slider = page.getByTestId(`slider-${name}`);
      await expect(slider.locator(".mt-slider-indicator")).toHaveCSS("background-color", color);
      await expect(slider.locator(".mt-slider-thumb")).toHaveCSS("border-top-color", color);
    }
    console.log("Chromium Select and RadioGroup sizes, popup search, and selection passed");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}

// Keep the Switch docs checks in the existing control-size browser entry point.
await import("./switch-browser-check.mjs");
