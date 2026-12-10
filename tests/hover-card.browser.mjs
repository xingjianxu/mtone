import { createServer } from "vite";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import assert from "node:assert/strict";
const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 5205, strictPort: true },
  logLevel: "error",
});
await server.listen();
try {
  for (const [name, engine] of [
    ["chromium", chromium],
    ["firefox", firefox],
    ["webkit", webkit],
  ]) {
    // Keep all three engines even when targeted CI supplies BROWSER=chromium.
    const browser = await engine.launch({
      headless: true,
      executablePath:
        name === "chromium" ? process.env.CHROMIUM_PATH : undefined,
    });
    try {
      const page = await browser.newPage();
      await page.goto("http://127.0.0.1:5205/tests/fixtures/hover-card.html");
      const trigger = page.getByRole("button", { name: "Preview" }),
        popup = page.locator(".mt-hover-card");
      await trigger.hover();
      await expect(popup).toBeVisible();
      const t = await trigger.boundingBox(),
        p = await popup.boundingBox();
      await page.mouse.move(t.x + t.width / 2, t.y + t.height + 2);
      await page.mouse.move(p.x + p.width / 2, p.y + 15, { steps: 8 });
      await expect(popup).toBeVisible();
      await page.getByRole("link", { name: "Details" }).click();
      assert(page.url().endsWith("#details"));
      await page.getByRole("button", { name: "Outside" }).hover();
      await expect(popup).toHaveCount(0);
      // Start keyboard checks without the link hash/focus history, after React mounts.
      await page.goto("http://127.0.0.1:5205/tests/fixtures/hover-card.html");
      await expect(trigger).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(trigger).toBeFocused();
      await expect(popup).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(popup).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await page.setViewportSize({ width: 240, height: 600 });
      await page.getByRole("button", { name: "Outside" }).hover();
      await trigger.hover();
      await expect(popup).toBeVisible();
      const box = await popup.boundingBox();
      assert(box.x >= 0 && box.x + box.width <= 240);

      // Use actual Tab events. The card's portal is after the entire application in DOM order.
      await page.goto(
        "http://127.0.0.1:5205/tests/fixtures/hover-card.html?keyboard",
      );
      const before = page.getByRole("button", { name: "Before preview" });
      const author = page.getByRole("link", { name: "Author profile" });
      const research = page.getByRole("link", { name: "Research area" });
      const copy = page.getByRole("button", { name: "Copy profile" });
      const more = page.getByRole("button", { name: "More details" });
      const after = page.getByRole("button", {
        name: "After preview",
        exact: true,
      });
      await before.focus();
      await page.keyboard.press("Tab");
      await expect(author).toBeFocused();
      await expect(research).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(research).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(copy).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(more).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(copy).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(research).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(author).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(before).toBeFocused();
      await expect(popup).toHaveCount(0);
      await page.keyboard.press("Tab");
      await expect(research).toBeVisible();
      for (const item of [research, copy, more, after]) {
        await page.keyboard.press("Tab");
        await expect(item).toBeFocused();
      }
      await expect(popup).toHaveCount(0);
      // A closed preview isn't an extra tab stop. Refocusing the author reopens it.
      await page.keyboard.press("Shift+Tab");
      await expect(author).toBeFocused();
      await expect(research).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(research).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(popup).toHaveCount(0);
      await expect(author).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(after).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "Text only" }),
      ).toBeFocused();
      await expect(page.getByText("No actions")).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "After text preview" }),
      ).toBeFocused();
      await expect(popup).toHaveCount(0);
      console.log(`HoverCard ${name} passed`);
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
