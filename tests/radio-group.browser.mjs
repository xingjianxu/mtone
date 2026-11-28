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
    const segmentFrom = segment.getByRole("radio", { name: "Alpha" });
    const segmentTo = segment.getByRole("radio", { name: "Much wider beta label" });
    const slide = segment.locator(".mt-segment-indicator");
    const fade = page.getByRole("radiogroup", { name: "Fading" });
    const fadeTo = fade.getByRole("radio", { name: "Beta" });
    const vertical = page.getByRole("radiogroup", { name: "Vertical controlled" });

    const bounds = async (locator) => {
      const box = await locator.boundingBox();
      if (!box) throw new Error(`Expected bounds for ${locator}`);
      return box;
    };
    const fits = async (indicator, option) => {
      await expect.poll(async () => {
        const a = await bounds(indicator);
        const b = await bounds(option);
        return Math.max(...Object.keys(a).map((key) => Math.abs(a[key] - b[key])));
      }).toBeLessThan(1.01);
    };
    const stillTo = still.getByRole("radio", { name: "Beta" });

    await expect(dot).toHaveCSS("opacity", "0");
    await expect(dot).toHaveCSS("transition-duration", "0.15s, 0.15s");
    await to.click();
    await expect(to).toBeChecked();
    await expect(dot).toHaveCSS("opacity", "1");
    await expect(from.locator(".mt-radio-indicator")).toHaveCSS("opacity", "0");

    await expect(fadeTo).toHaveCSS("transition-duration", "0.15s, 0.15s, 0.15s");
    await expect(fade.locator(".mt-segment-indicator")).toHaveCount(0);
    await fadeTo.click();
    await expect(fadeTo).toBeChecked();

    await expect(slide).toHaveCSS("transition-duration", "0.2s, 0.2s, 0.2s");
    await fits(slide, segmentFrom);
    expect(await slide.evaluate((el) => el.getAnimations().length)).toBe(0);
    const fromBox = await bounds(segmentFrom);
    const toBox = await bounds(segmentTo);
    await slide.evaluate((el) => {
      el.addEventListener("transitionrun", () => {
        for (const animation of el.getAnimations()) {
          animation.pause();
          animation.currentTime = 100;
        }
      }, { once: true });
    });
    await segmentFrom.press("ArrowRight");
    await expect(segmentTo).toBeFocused();
    await expect(segmentTo).toBeChecked();
    await expect.poll(() => slide.evaluate((el) => el.getAnimations().length)).toBeGreaterThanOrEqual(2);
    const intermediate = await bounds(slide);
    expect(intermediate.x).toBeGreaterThan(fromBox.x);
    expect(intermediate.x).toBeLessThan(toBox.x);
    expect(intermediate.width).toBeGreaterThan(fromBox.width);
    expect(intermediate.width).toBeLessThan(toBox.width);
    expect(await bounds(segmentFrom)).toEqual(fromBox);
    expect(await bounds(segmentTo)).toEqual(toBox);
    await slide.evaluate((el) => { for (const animation of el.getAnimations()) animation.play(); });
    await fits(slide, segmentTo);

    const empty = page.getByRole("radiogroup", { name: "Empty" });
    const emptySlide = empty.locator(".mt-segment-indicator");
    await expect(emptySlide).toBeHidden();
    const first = empty.getByRole("radio", { name: "Beta" });
    await first.click();
    await fits(emptySlide, first);
    expect(await emptySlide.evaluate((el) => el.getAnimations().length)).toBe(0);

    const verticalSlide = vertical.locator(".mt-segment-indicator");
    const disabled = vertical.getByRole("radio", { name: "Initially checked disabled" });
    await expect(disabled).toBeDisabled();
    await expect(disabled).toBeChecked();
    await expect(verticalSlide).toHaveAttribute("data-disabled");
    await fits(verticalSlide, disabled);
    const beforeY = (await bounds(verticalSlide)).y;
    const verticalFrom = vertical.getByRole("radio", { name: "Alpha", exact: true });
    await verticalFrom.click();
    await fits(verticalSlide, verticalFrom);
    expect((await bounds(verticalSlide)).y).toBeLessThan(beforeY);
    const originalWidth = (await bounds(verticalSlide)).width;
    await page.getByRole("button", { name: "Widen label" }).click();
    const widened = vertical.getByRole("radio", { name: "Alpha considerably wider than before" });
    await fits(verticalSlide, widened);
    expect((await bounds(verticalSlide)).width).toBeGreaterThan(originalWidth);
    await page.getByRole("button", { name: "Change orientation" }).click();
    await fits(verticalSlide, widened);

    const theme = page.getByRole("radiogroup", { name: "Color scheme" });
    const themeSlide = theme.locator(".mt-segment-indicator");
    await fits(themeSlide, theme.getByRole("radio", { name: "Dark" }));
    const light = theme.getByRole("radio", { name: "Light" });
    await light.click();
    await fits(themeSlide, light);

    await expect(stillTo).toHaveCSS("transition-duration", "0s");
    await stillTo.click();
    await expect(stillTo).toBeChecked();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(dot).toHaveCSS("transition-duration", "0s");
    await expect(slide).toHaveCSS("transition-duration", "0s");
    await expect(fadeTo).toHaveCSS("transition-duration", "0s");
    await segmentFrom.click();
    await expect(segmentFrom).toBeChecked();
    await fits(slide, segmentFrom);
    expect(await slide.evaluate((el) => el.getAnimations().length)).toBe(0);
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await expect(slide).toHaveCSS("outline-style", "solid");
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
