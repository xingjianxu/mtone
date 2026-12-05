import assert from "node:assert/strict";
import { createServer } from "vite";
import { chromium, expect, firefox, webkit } from "@playwright/test";

const engine = process.env.BROWSER || "chromium";
const server = await createServer({ root: "apps/docs", server: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
await server.listen();
let browser;
try {
  browser = await { chromium, firefox, webkit }[engine].launch({
    ...(engine === "chromium" && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(server.resolvedUrls.local[0] + "#/components/Input?section=common-search-placeholder-sizes");
  const left = page.locator("#common-search-placeholder-sizes").locator("..");
  const right = page.locator("#common-search-value-sizes").locator("..");
  await expect(left.getByRole("textbox")).toHaveCount(3);
  await expect(right.getByRole("textbox")).toHaveCount(3);
  await page.waitForFunction(() => document.activeElement?.id === "common-search-placeholder-sizes");
  const [a, b] = await Promise.all([left.boundingBox(), right.boundingBox()]);
  assert(Math.abs(a.y - b.y) < 1 && b.x > a.x + a.width, `Desktop compact examples should share a row: ${JSON.stringify({ a, b })}`);
  const preview = await page.locator("#interactive").locator("..").boundingBox();
  assert(preview.width > a.width * 1.7, "the interactive playground should remain full-width");
  await left.locator("details summary").click();
  await expect(left.locator("details[open] code")).toContainText("@bixlab/mtone");
  await expect(right.locator("details[open]")).toHaveCount(0);

  const commonGroup = page.locator("#common-uses").locator("..");
  // A narrow article should stack even while the browser viewport stays wide.
  await commonGroup.evaluate((node) => { node.style.maxInlineSize = "600px"; });
  const responsiveCases = ["600px article at desktop viewport", "390px phone"];
  for (const scenario of responsiveCases) {
    if (scenario.endsWith("phone")) {
      await commonGroup.evaluate((node) => { node.style.removeProperty("max-inline-size"); });
      await page.setViewportSize({ width: 390, height: 800 });
    }
    const [a, b] = await Promise.all([left.boundingBox(), right.boundingBox()]);
    assert(Math.abs(a.x - b.x) < 1 && b.y > a.y + a.height,
      `Compact examples should stack in ${scenario}: ${JSON.stringify({ a, b })}`);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no page-level horizontal overflow");
  }
  assert.deepEqual(errors, []);
  console.log(`Common examples, copyable source, and responsive columns passed in ${engine}.`);
} finally {
  await browser?.close();
  await server.close();
}
