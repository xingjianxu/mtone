import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({ root: process.cwd(), server: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
await server.listen();
const url = new URL("tests/fixtures/ai-elements.html", server.resolvedUrls.local[0]).href;
const assertReadable = async (locator, message) => {
  const ratio = await locator.evaluate((el) => {
    const luminance = (color) => {
      const normalized = color.match(/[\d.]+/g).slice(0, 3).map((channel) => {
        const value = Number(channel) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * normalized[0] + 0.7152 * normalized[1] + 0.0722 * normalized[2];
    };
    let surface = el;
    while (surface && getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)") {
      surface = surface.parentElement;
    }
    if (!surface) throw Error("No opaque text background in the fixture");
    const tones = [getComputedStyle(el).color, getComputedStyle(surface).backgroundColor].map(luminance);
    return (Math.max(...tones) + 0.05) / (Math.min(...tones) + 0.05);
  });
  assert.ok(ratio >= 4.5, `${message} has only ${ratio.toFixed(2)}:1 contrast`);
};

await mkdir("artifacts/ai-elements-browser", { recursive: true });
try {
  for (const [name, engine, executablePath] of [["chromium", chromium, process.env.CHROMIUM_PATH], ["firefox", firefox], ["webkit", webkit]]) {
    if (process.env.MTONE_BROWSER && process.env.MTONE_BROWSER !== name) continue;
    const browser = await engine.launch({ headless: true, executablePath });
    try {
      const page = await browser.newPage({ viewport: { width: 320, height: 850 } });
      await page.goto(url);
      const log = page.getByRole("log", { name: "Agent conversation" });
      const bottom = () => log.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop);
      await expect.poll(bottom).toBeLessThan(2);
      await log.evaluate(el => { el.scrollTop = 0; });
      const jump = page.getByRole("button", { name: "Jump to latest" });
      await expect(jump).toBeVisible();
      await page.getByRole("button", { name: "Append", exact: true }).click();
      await expect(log.getByText("Stream update")).toBeAttached();
      await expect.poll(() => log.evaluate(el => el.scrollTop)).toBeLessThan(2);
      await jump.click();
      await expect.poll(bottom).toBeLessThan(2);
      const input = page.getByRole("textbox", { name: "Message", exact: true });
      await input.fill("Draft");
      await input.press("Shift+Enter");
      await input.press("A");
      assert.match(await input.inputValue(), /Draft\n/i);
      await input.press("Enter");
      await expect(log.getByText("Draft", { exact: false })).toBeAttached();
      await expect(input).toHaveValue("");
      await page.getByRole("button", { name: "Confirm", exact: true }).focus();
      await page.keyboard.press("Enter");
      await expect(page.getByText("Confirmed", { exact: true })).toBeVisible();
      const streaming = log.getByRole("status").filter({ hasText: "Generating" });
      const chatError = log.getByRole("status").filter({ hasText: "Generation failed" });
      const activity = page.locator(".mt-ai-activity").filter({ has: page.getByRole("button", { name: "Plan", exact: true }) });
      const activityRunning = activity.locator('[data-status="running"]').filter({ hasText: "Running" });
      const activitySuccess = activity.getByText("Completed", { exact: true });
      const activityError = activity.getByText("Failed", { exact: true });
      const evidenceSuccess = page.getByRole("region", { name: "Build output" }).getByText("Completed");
      const evidenceError = page.getByRole("region", { name: "Test output" }).getByText("Error");
      const userBubble = log.locator('.mt-ai-message[data-from="user"] .mt-ai-message-body').first();
      for (const theme of ["light", "dark"]) {
        if (theme === "dark") await page.getByRole("button", { name: "Toggle theme" }).click();
        await expect(page.locator("[data-mt-theme]").first()).toHaveAttribute("data-mt-theme", theme);
        await assertReadable(evidenceSuccess, `${theme} evidence success`);
        await assertReadable(evidenceError, `${theme} evidence error`);
        await assertReadable(activitySuccess, `${theme} activity success`);
        await assertReadable(activityError, `${theme} activity error`);
        await assertReadable(streaming, `${theme} streaming status`);
        await assertReadable(chatError, `${theme} chat error`);
        await expect(userBubble).toHaveCSS("border-inline-start-width", "0px");
        await expect(userBubble).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
        const activityTrigger = activity.getByRole("button", { name: "Plan", exact: true });
        await expect(activityTrigger).toHaveCSS("font-weight", "500");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no page overflow in ${theme} at 320px`);
      }
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(activityRunning.locator("svg")).toHaveCSS("animation-name", "none");
      await expect(activityRunning).toHaveText("Running");
      await page.locator("main").evaluate((node) => node.style.setProperty("--mt-fg-secondary", "#adaa90"));
      await expect(streaming).toHaveCSS("color", "rgb(173, 170, 144)");
      await page.locator("main").evaluate((node) => node.style.removeProperty("--mt-fg-secondary"));
      await page.getByRole("button", { name: "Toggle language" }).click();
      await expect(log.getByRole("status").filter({ hasText: "生成中" })).toHaveText("生成中");
      await expect(log.getByRole("status").filter({ hasText: "生成失败" })).toHaveText("生成失败");
      await expect(page.getByRole("region", { name: "Build output" }).getByText("已完成")).toBeVisible();
      await expect(page.getByRole("region", { name: "Test output" }).getByText("错误")).toBeVisible();
      await expect(page.getByRole("button", { name: "计划", exact: true })).toBeVisible();
      await expect(page.locator("[data-mt-theme]").first()).toHaveAttribute("data-mt-theme", "dark");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no page overflow at 320px");
      await page.screenshot({ path: `artifacts/ai-elements-browser/${name}-dark.png` });
      console.log(`${name}: AI scroll retention, keyboard compose/approval, localized status text and readable narrow light/dark appearance passed`);
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
