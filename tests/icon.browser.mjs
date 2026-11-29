import { createServer } from "vite";
import { chromium, expect, firefox, webkit } from "@playwright/test";

const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 5242, strictPort: true },
  logLevel: "error",
});
await server.listen();
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    if (process.env.BROWSER && process.env.BROWSER !== name) continue;
    const browser = await engine.launch({ headless: true });
    try {
      const page = await browser.newPage();
      await page.goto("http://127.0.0.1:5242/tests/fixtures/icon.html");
      const inline = page.getByTestId("inline").locator("svg");
      await expect(inline).toHaveCSS("width", "14px");
      await expect(inline).toHaveCSS("height", "14px");
      await expect(inline).toHaveCSS("vertical-align", "-1.75px");
      await expect(inline).toHaveCSS("color", "rgb(9, 50, 75)");
      const flex = page.getByTestId("flex").locator("svg");
      await expect(flex).toHaveCSS("width", "23px");
      await expect(flex).toHaveCSS("flex-shrink", "0");
      const light = page.getByRole("img", { name: "Saved, light" });
      const dark = page.getByRole("img", { name: "Saved, dark" });
      await expect(light).not.toHaveCSS("color", await dark.evaluate(el => getComputedStyle(el).color));
      await expect(page.getByRole("img", { name: "Custom large" })).toHaveCSS("width", "22px");
      await page.keyboard.press("Tab");
      await expect(page.getByRole("button", { name: "Search" })).toBeFocused();
      await expect(page.getByRole("img")).toHaveCount(3);
      console.log("Icon size, alignment, theme, and accessibility passed:", name);
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
