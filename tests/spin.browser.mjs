import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const cacheDir = await mkdtemp(join(tmpdir(), "mtone-spin-"));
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
    viewport: { width: 1360, height: 860 },
  });
  const base = server.resolvedUrls.local[0];
  const go = (name) => page.goto(new URL(`#/components/${name}`, base).href);
  await go("Spin");
  const spinDemo = page.locator('[data-playground="Spin"]');
  await expect(spinDemo.getByRole("status", { name: "正在加载…" })).toBeVisible();
  await expect(spinDemo.locator(".mt-spin-container")).toHaveAttribute("inert", "");
  await spinDemo.getByRole("button", { name: "加载中", exact: true }).click();
  await expect(spinDemo.getByRole("button", { name: "保存项目" })).toBeEnabled();
  await expect(spinDemo.locator(".mt-spin-container")).toHaveAttribute("aria-busy", "false");
  await page.getByRole("button", { name: "开始全屏加载" }).click();
  const fullSpin = page.locator("body > .mt-spin-root[data-mode=fullscreen]");
  await expect(fullSpin.getByRole("status", { name: "正在更新工作区" })).toBeVisible();
  await expect(fullSpin).toHaveCount(0, { timeout: 3500 });

  console.log("Spin: embedded status, inert content, restored interactions and fullscreen portal.");
} finally {
  await browser?.close();
  await server?.close();
  await rm(cacheDir, { recursive: true, force: true });
}
