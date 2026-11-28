import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 5272, strictPort: true },
  logLevel: "error",
});
await server.listen();
try {
  const browser = await chromium.launch(
    process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {},
  );
  try {
    const page = await browser.newPage({ reducedMotion: "no-preference" });
    await page.goto("http://127.0.0.1:5272/tests/fixtures/radio-group.html");
    const standard = page.getByRole("radiogroup", { name: "Standard" });
    const segment = page.getByRole("radiogroup", { name: "Segmented" });
    const still = page.getByRole("radiogroup", { name: "Still" });
    const from = standard.getByRole("radio", { name: "Alpha" });
    const to = standard.getByRole("radio", { name: "Beta" });
    const dot = to.locator(".mt-radio-indicator");
    const segmentTo = segment.getByRole("radio", { name: "Beta" });
    const stillTo = still.getByRole("radio", { name: "Beta" });

    await expect(dot).toHaveCSS("opacity", "0");
    await expect(dot).toHaveCSS("transition-duration", "0.15s, 0.15s");
    await to.click();
    await expect(to).toBeChecked();
    await expect(dot).toHaveCSS("opacity", "1");
    await expect(from.locator(".mt-radio-indicator")).toHaveCSS("opacity", "0");

    await expect(segmentTo).toHaveCSS("transition-duration", "0.15s, 0.15s, 0.15s");
    await segment.getByRole("radio", { name: "Alpha" }).press("ArrowRight");
    await expect(segmentTo).toBeFocused();
    await expect(segmentTo).toBeChecked();

    await expect(stillTo).toHaveCSS("transition-duration", "0s");
    await stillTo.click();
    await expect(stillTo).toBeChecked();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(dot).toHaveCSS("transition-duration", "0s");
    await expect(segmentTo).toHaveCSS("transition-duration", "0s");
    await from.click();
    await expect(from).toBeChecked();
    await expect(dot).toHaveCSS("opacity", "0");
    console.log("Chromium RadioGroup selection motion, opt-out, keyboard and reduced motion passed");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
