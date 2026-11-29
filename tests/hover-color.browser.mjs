import { resolve } from "node:path";
import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  await page.setContent(`
    <div class="mt-scope">
      <div class="mt-input-wrap"><button class="mt-input-action" id="aux">Visibility</button></div>
      <button class="mt-input-search-button" id="search">Search</button>
      <button class="mt-settings-dialog-back" id="back">Back</button>
      <div class="mt-global-notice"><button class="mt-global-notice-action" id="notice">Leave</button></div>
      <div class="mt-toolbar" data-background="gray" data-control-style="borderless">
        <div class="mt-toolbar-layout"><div class="mt-toolbar-start">
          <span><button class="mt-select" id="toolbar-select">View</button></span>
        </div></div>
      </div>
      <button class="mt-calendar-day" id="calendar">12</button>
      <button class="mt-date-cell" id="date">12</button>
      <div class="mt-splitter"><div class="mt-splitter-separator" id="default-separator" style="height: 40px"><span class="mt-splitter-grip"></span></div>
      <div class="mt-splitter-separator mt-splitter-separator-line"
        id="separator" tabindex="0" style="height: 40px"><span class="mt-splitter-grip"></span></div></div>
    </div>
  `);
  await page.addStyleTag({ path: resolve("packages/mtone/dist/styles.css") });
  for (const [id, property, duration] of [
    ["aux", "background-color", "0.12s"], ["search", "background-color", "0.12s"],
    ["back", "background-color", "0.12s"], ["notice", "border-color", "0.12s"],
    ["toolbar-select", "background-color", "0.12s"],
    ["calendar", "background-color", "0.09s"], ["date", "background-color", "0.09s"],
    ["separator", "--_mt-splitter-line-ink", "0.12s"],
  ]) {
    const control = page.locator(`#${id}`);
    await control.hover();
    await expect(control).toHaveCSS("transition-property", property);
    await expect(control).toHaveCSS("transition-duration", duration);
  }
  const separator = page.locator("#separator");
  const defaultSeparator = page.locator("#default-separator");
  await defaultSeparator.hover();
  await expect(defaultSeparator.locator(".mt-splitter-grip")).toHaveCSS("transition-property", "background-color");
  await separator.hover();
  await separator.evaluate((node) => node.setAttribute("data-separator", "active"));
  await expect(separator).toHaveCSS("transition-duration", "0s");
  await expect(separator.locator(".mt-splitter-grip")).toHaveCSS("transition-duration", "0s");
  await page.locator("#date").hover();
  await page.locator("#date").evaluate((node) => node.setAttribute("aria-selected", "true"));
  await expect(page.locator("#date")).toHaveCSS("transition-duration", "0s");
  await page.locator("#calendar").hover();
  await page.keyboard.press("Tab");
  await expect(page.locator("#aux")).toBeFocused();
  await expect(page.locator("#aux")).toHaveCSS("transition-duration", "0s");
  console.log("Color motion verified: hover transitions, immediate selection/drag and keyboard focus");
} finally {
  await browser.close();
}
