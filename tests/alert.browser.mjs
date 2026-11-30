import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const cacheDir = await mkdtemp(join(tmpdir(), "mtone-alert-"));
let browser, server;
try {
  server = await createServer({
    root: "apps/docs",
    cacheDir,
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "error",
  });
  await server.listen();
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || process.env.BROWSER_PATH,
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const base = server.resolvedUrls.local[0];
  await page.goto(new URL("#/components/Alert?section=description", base).href);

  for (const [id, firstLineSelector, wraps] of [
    ["alert-first-line", ".mt-alert-title", false],
    ["alert-custom-icon", ".mt-alert-title", true],
    ["alert-body-icon", ".mt-alert-description", true],
  ]) {
    const example = page.getByTestId(id);
    await expect(example).toBeVisible();
    const alignment = await example.evaluate((root, firstLineSelector) => {
      const graphic = root
        .querySelector(".mt-alert-icon svg")
        .getBoundingClientRect();
      const firstLine = root.querySelector(firstLineSelector);
      const bounds = firstLine.getBoundingClientRect();
      const lineHeight = Number.parseFloat(
        getComputedStyle(firstLine).lineHeight,
      );
      const range = document.createRange();
      range.selectNodeContents(firstLine);
      const painted = range.getClientRects()[0];
      const iconCenter = graphic.top + graphic.height / 2;
      return {
        delta: Math.abs(iconCenter - (bounds.top + lineHeight / 2)),
        textDelta: Math.abs(iconCenter - (painted.top + painted.height / 2)),
        lineCount: Math.round(bounds.height / lineHeight),
      };
    }, firstLineSelector);
    assert(
      alignment.delta <= 1,
      `${id}: icon center off first line box by ${alignment.delta}px`,
    );
    assert(
      alignment.textDelta <= 2,
      `${id}: icon center off rendered first line by ${alignment.textDelta}px`,
    );
    assert(
      wraps ? alignment.lineCount > 1 : alignment.lineCount === 1,
      `${id}: unexpected wrap`,
    );
  }

  await page.goto(new URL("#/components/Alert?section=close", base).href);
  const closeDemo = page.getByTestId("alert-animated-close");
  await expect(closeDemo).toBeVisible();
  await closeDemo.getByRole("button", { name: "知道了", exact: true }).click();
  await expect(closeDemo).toHaveAttribute("data-closing", "");
  const result = page.getByTestId("alert-close-result");
  await expect(result).toBeEmpty();
  await expect(closeDemo).toHaveCount(0);
  await expect(result).toHaveText("关闭动画已结束");

  await page.getByRole("button", { name: "恢复提示", exact: true }).click();
  await expect(closeDemo).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await closeDemo.getByRole("button", { name: "知道了", exact: true }).click();
  await expect(closeDemo).toHaveCount(0);
  await expect(result).toHaveText("关闭动画已结束");

  console.log(
    "Alert verified: first-line alignment (title, multiline custom icon, titleless compact body) and dismissal.",
  );
} finally {
  await browser?.close();
  await server?.close();
  await rm(cacheDir, { recursive: true, force: true });
}
