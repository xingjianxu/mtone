import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const cacheDir = await mkdtemp(join(tmpdir(), "mtone-scroll-layout-"));
let browser, server;

try {
  server = await createServer({
    root: "apps/docs",
    cacheDir,
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "error",
  });
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  await page.goto(new URL("#/components/ScrollLayout?section=scrolling-panel", server.resolvedUrls.local[0]).href);

  const panel = page.getByRole("group", { name: "通知面板", exact: true });
  const header = panel.locator(".mt-scroll-layout-header");
  const content = panel.getByRole("region", { name: "通知列表" });
  const footer = panel.locator(".mt-scroll-layout-footer");
  const save = footer.getByRole("button", { name: "保存设置" });
  await expect(save).toBeVisible();
  const outerToggle = page.getByRole("checkbox", { name: "显示外框" });
  const headToggle = page.getByRole("checkbox", { name: "头部分隔线" });
  const footToggle = page.getByRole("checkbox", { name: "底部分隔线" });
  await expect(panel).toHaveCSS("border-top-width", "1px");
  await expect(header).toHaveCSS("border-bottom-width", "1px");
  await expect(footer).toHaveCSS("border-top-width", "1px");
  await panel.evaluate((el) => el.style.setProperty("--mt-border", "rgb(12, 34, 56)"));
  await expect(panel).toHaveCSS("border-top-color", "rgb(12, 34, 56)");
  await expect(header).toHaveCSS("border-bottom-color", "rgb(12, 34, 56)");
  await expect(footer).toHaveCSS("border-top-color", "rgb(12, 34, 56)");
  await outerToggle.click();
  await expect(panel).toHaveCSS("border-top-width", "0px");
  await expect(footer).toHaveCSS("border-top-width", "1px");
  await headToggle.click();
  await expect(header).toHaveCSS("border-bottom-width", "0px");
  await expect(footer).toHaveCSS("border-top-width", "1px");
  await footToggle.click();
  await expect(footer).toHaveCSS("border-top-width", "0px");
  await outerToggle.click();
  await headToggle.click();
  await footToggle.click();

  const docsSidebar = page.locator(".docs-sidebar");
  await expect(docsSidebar.locator(".docs-sidebar-layout")).toHaveCSS("border-top-width", "0px");
  await expect(docsSidebar.locator(".mt-scroll-layout-footer")).toHaveCSS("border-top-width", "1px");
  await content.focus();
  const geometry = () => panel.evaluate((root) => {
    const rect = (node) => {
      if (!node) return null;
      const { top, bottom, height } = node.getBoundingClientRect();
      return [top, bottom, height];
    };
    return {
      root: rect(root),
      rows: [...root.children].map(rect),
      scrollTop: root.querySelector(".mt-scroll-layout-content").scrollTop,
    };
  });
  const same = (a, b, msg) => assert(Math.abs(a - b) <= 1, msg);
  const before = await geometry();
  same(before.root[2], 300, "given block size bounds the component");
  same(before.rows[0][1], before.rows[1][0], "header and scrollport touch without overlap");
  same(before.rows[1][1], before.rows[2][0], "scrollport ends at footer");

  await content.press("End");
  await expect.poll(() => content.evaluate((n) => n.scrollHeight - n.scrollTop - n.clientHeight)).toBeLessThanOrEqual(1);
  const after = await geometry();
  assert(after.scrollTop > before.scrollTop, "keyboard scroll is applied to content only");
  assert.deepEqual(after.rows, before.rows, "head and foot stay put while content scrolls");
  const finalRow = content.getByRole("switch", { name: "月度报告" });
  const last = await finalRow.boundingBox();
  assert(last.y + last.height <= after.rows[2][0] + 1, "last row is visible above the footer");
  await save.click();
  await expect(footer.getByRole("status")).toHaveText("已保存");

  await page.getByRole("checkbox", { name: "显示头部" }).click();
  await expect(header).toHaveCount(0);
  const footOnly = await geometry();
  assert(footOnly.rows[0][2] > before.rows[1][2], "removing header yields space to content");
  await page.getByRole("checkbox", { name: "显示底部" }).click();
  await expect(footer).toHaveCount(0);
  const onlyBody = await geometry();
  assert.equal(onlyBody.rows.length, 1);
  same(onlyBody.rows[0][2], onlyBody.root[2] - 2, "both missing slots reserve no space");

  await page.getByRole("checkbox", { name: "显示头部" }).click();
  await expect(header).toHaveCount(1);
  assert.equal(await panel.locator(":scope > div").count(), 2, "head-only mode remains a single column");
  await page.getByRole("checkbox", { name: "显示底部" }).click();
  await expect(footer).toHaveCount(1);
  await page.setViewportSize({ width: 360, height: 800 });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "narrow demo does not overflow horizontally");

  await panel.evaluate((root) => { root.style.blockSize = "auto"; });
  const natural = await geometry();
  assert(natural.root[2] > before.root[2], "without a bound the component grows in normal flow");
  await expect.poll(() => content.evaluate((n) => n.scrollHeight - n.clientHeight)).toBeLessThanOrEqual(1);

  await panel.evaluate((root) => { root.style.maxBlockSize = "250px"; });
  const capped = await geometry();
  same(capped.root[2], 250, "maxBlockSize also bounds the layout");
  assert(await content.evaluate((n) => n.scrollHeight > n.clientHeight), "only the content clips to the height cap");
  console.log("ScrollLayout geometry, keyboard scroll, optional rows, natural and max height, and narrow docs verified");
} finally {
  await browser?.close();
  await server?.close();
  await rm(cacheDir, { recursive: true, force: true });
}
