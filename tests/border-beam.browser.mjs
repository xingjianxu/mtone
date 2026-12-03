import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage();
  await page.goto(
    server.resolvedUrls.local[0] + "tests/fixtures/border-beam.html",
  );
  const first = page.locator("#first");
  const layer = first.locator(".mt-border-beam");
  const light = layer.locator(".mt-border-beam-light");
  const hover = page.locator("#hover");
  const layers = hover.locator(".mt-border-beam");
  await expect(layer).toBeVisible();
  await expect(layer).toHaveCSS("border-top-left-radius", "20px");
  await expect(layer).toHaveCSS("mask-composite", /^exclude/);
  await expect(layer).toHaveCSS("pointer-events", "none");
  await expect(light).toHaveCSS("offset-path", "border-box");
  await expect(light).toHaveCSS("animation-duration", "6s");
  await expect(light).toHaveCSS("animation-timing-function", "linear");
  await expect(layer).toHaveCSS("top", "-2px");
  const box = await first.boundingBox();
  const baseline = await page.locator("#baseline").boundingBox();
  assert.equal(box.width, baseline.width);
  assert.equal(box.height, baseline.height);
  const points = await light.evaluate((el) => {
    const animation = el.getAnimations()[0];
    animation.pause();
    return [600, 2250, 3750, 5620].map((t) => {
      animation.currentTime = t;
      const box = el.getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2];
    });
  });
  assert(
    points[0][1] < box.y + 26,
    `beam starts on top edge: ${JSON.stringify(points)}`,
  );
  assert(
    points[1][0] > box.x + box.width - 24,
    `beam reaches right edge: ${JSON.stringify(points)}`,
  );
  assert(
    points[2][1] > box.y + box.height - 25,
    `beam reaches bottom edge: ${JSON.stringify(points)}`,
  );
  assert(
    points[3][0] < box.x + 24,
    `beam reaches left edge: ${JSON.stringify(points)}`,
  );
  await expect(hover).toHaveCSS("position", "absolute");
  await expect(layers).toHaveCount(2);
  await expect(layers.nth(0)).toHaveCSS("visibility", "hidden");
  await expect(layers.nth(0)).toHaveCSS("top", "0px");
  await expect(layers.nth(0)).toHaveCSS("padding-top", "3px");
  await expect(layers.nth(1).locator(".mt-border-beam-light")).toHaveCSS(
    "animation-delay",
    "-2s",
  );
  await hover.hover();
  await expect(layers.nth(0)).toHaveCSS("visibility", "visible");
  await page.getByRole("button", { name: "Click 0" }).click();
  await expect(page.getByRole("button", { name: "Click 1" })).toBeVisible();
  const outside = page.getByRole("button", { name: "Outside" });
  await outside.hover();
  await outside.focus();
  await expect(layers.nth(0)).toHaveCSS("visibility", "hidden");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Click 1" })).toBeFocused();
  await expect(layers.nth(0)).toHaveCSS("visibility", "visible");
  if (process.env.BEAM_SCREENSHOT)
    await page.screenshot({ path: process.env.BEAM_SCREENSHOT });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(layer).toHaveCSS("display", "none");
  await expect(first).toHaveCSS("border-top-width", "2px");
  await page.emulateMedia({
    reducedMotion: "no-preference",
    forcedColors: "active",
  });
  await expect(layer).toHaveCSS("display", "none");
  console.log(
    "BorderBeam: track, phases, sizing, interaction, and motion preferences checked",
  );
} finally {
  await browser?.close();
  await server.close();
}
