import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium, expect, firefox, webkit } from "@playwright/test";
import { preview } from "vite";

const engine = process.env.BROWSER || "chromium";
const root = fileURLToPath(new URL("../", import.meta.url));
const docs = fileURLToPath(new URL("../dist/docs/", import.meta.url));
const server = await preview({
  root,
  configFile: false,
  base: "/mtone/",
  build: { outDir: docs },
  preview: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
let browser;
try {
  browser = await { chromium, firefox, webkit }[engine].launch({
    headless: true,
    ...(engine === "chromium" && process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
  const address = server.httpServer.address();
  await page.goto(`http://127.0.0.1:${address.port}/mtone/#/components/BlockEditor?section=media`);
  const media = page.getByRole("textbox", { name: "媒体块示例正文" });
  const frame = page.locator(".mt-block-editor").filter({ has: media });
  const file = media.getByRole("link", { name: "发布清单.txt" });
  const icon = file.locator("svg");
  const times = media.locator(".mt-block-editor-audio-time").first();
  await expect(media).toBeVisible();
  for (const readOnly of [false, true]) {
    if (readOnly) {
      const switcher = page.getByRole("switch", { name: "媒体只读预览" });
      await switcher.press("Space");
    }
    await expect(media).toHaveAttribute("contenteditable", String(!readOnly));
    await expect(frame).toHaveCSS("border-top-width", readOnly ? "0px" : "1px");
    await frame.evaluate((node) => node.style.setProperty("--mt-fg-secondary", "#437482"));
    try {
      await expect(icon).toHaveCSS("color", "rgb(67, 116, 130)");
      await expect(times).toHaveCSS("color", "rgb(67, 116, 130)");
      await expect(file.locator("span")).not.toHaveCSS("color", "rgb(67, 116, 130)");
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      await expect(media.locator("video")).toHaveAttribute("controls", "");
      assert.ok(await frame.evaluate((node) => node.scrollWidth <= node.clientWidth), "media editor fits the narrow viewport");
    } finally {
      await frame.evaluate((node) => node.style.removeProperty("--mt-fg-secondary"));
    }
  }
  console.log(`${engine}: BlockEditor media hierarchy and default frame in narrow editing/reading modes passed`);
} finally {
  if (browser) await browser.close();
  await server.close();
}
