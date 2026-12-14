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
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto(server.resolvedUrls.local[0] + "#/components/InlineList?section=inline-list-parts");
  const parts = page.locator("#inline-list-parts").locator("..");
  await expect(parts.getByRole("link", { name: "查看源码", exact: true })).toBeVisible();
  await expect(parts.locator("time")).toHaveAttribute("datetime", "2026-12-05");
  await parts.locator("details summary").click();
  await expect(parts.locator("details[open] code")).toContainText("InlineList.Group");
  const metadata = page.getByRole("list", { name: "可调整宽度的元信息", exact: true });
  const widthInput = page.getByLabel("容器宽度（px）", { exact: true });
  await expect(metadata.getByRole("list", { name: "参与者", exact: true })).toBeVisible();
  const roomy = (await metadata.boundingBox()).width;
  await widthInput.fill("160");
  await widthInput.press("Tab");
  await expect.poll(async () => (await metadata.boundingBox()).width).toBeLessThan(roomy);
  await page.getByRole("button", { name: "参与者成组", exact: true }).click();
  await expect(metadata.getByRole("list", { name: "参与者", exact: true })).toHaveCount(0);
  await expect(metadata.getByRole("link", { name: "xingjianxu" })).toBeVisible();
  await page.goto(server.resolvedUrls.local[0] + "#/components/NavGroup?section=interactive");
  const navGroupPlayground = page.locator("#interactive").locator("..");
  const addGroupItem = navGroupPlayground.getByRole("button", { name: "添加分组项", exact: true });
  await expect(addGroupItem).toBeVisible();
  await expect(addGroupItem).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");

  assert.deepEqual(errors, []);
  console.log(`Common examples, copyable source, and responsive columns passed in ${engine}.`);
} finally {
  await browser?.close();
  await server.close();
}
