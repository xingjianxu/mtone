import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const cacheDir = await mkdtemp(join(tmpdir(), "mtone-menu-doc-width-"));
let browser, server;

async function assertContentWidth(trigger) {
  await expect(trigger).toBeVisible();
  const geometry = await trigger.evaluate((button) => {
    const triggerBox = button.getBoundingClientRect();
    const parent = button.parentElement;
    const probe = button.cloneNode(true);
    probe.removeAttribute("id");
    probe.setAttribute("aria-hidden", "true");
    probe.style.position = "absolute";
    probe.style.width = "max-content";
    probe.style.visibility = "hidden";
    parent.append(probe);
    const naturalWidth = probe.getBoundingClientRect().width;
    probe.remove();
    return {
      name: button.textContent.trim(),
      width: triggerBox.width,
      naturalWidth,
      available: parent.clientWidth,
    };
  });
  const details = JSON.stringify(geometry);
  assert(Math.abs(geometry.width - geometry.naturalWidth) < 1, details);
  assert(geometry.width < geometry.available, details);
}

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
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage();
  const base = server.resolvedUrls.local[0];
  const menuName = "文档操作";
  for (const viewport of [1440, 390]) {
    await page.setViewportSize({ width: viewport, height: 840 });
    await page.goto(new URL("#/components/Popover?section=menu", base).href);
    const menuDemo = page.locator('[data-playground="Popover.Menu"]');
    const plain = menuDemo.locator(".docs-playground-preview").getByRole("button", { name: menuName, exact: true });
    await assertContentWidth(plain);
    await expect(plain.locator(".mt-btn-section-end svg")).toHaveAttribute("aria-hidden", "true");
    await plain.focus();
    await page.keyboard.press("Enter");
    const defaultPanel = page.getByRole("menu");
    await expect(defaultPanel.getByRole("menuitem", { name: "打开文档" })).toBeVisible();
    const [defaultBox, plainBox] = await Promise.all([defaultPanel.boundingBox(), plain.boundingBox()]);
    assert(defaultBox.width >= 160 && defaultBox.width < 240 && defaultBox.width > plainBox.width,
      `default=${JSON.stringify(defaultBox)} plain=${JSON.stringify(plainBox)}`);
    assert(Math.abs(defaultBox.x - plainBox.x) < 1, "default panel is start aligned");
    await page.keyboard.press("Escape");
    await expect(plain).toBeFocused();
    await expect(defaultPanel).toHaveCount(0);

    const more = menuDemo.getByRole("button", { name: "更多设置", exact: true });
    const advanced = page.getByRole("dialog", { name: "Popover.Menu 更多设置" });
    const narrow = viewport === 390;
    if (narrow) await more.click();
    await (narrow ? advanced : menuDemo).getByRole("combobox", { name: "对齐" }).click();
    await page.getByRole("option", { name: narrow ? "end" : "对齐：end", exact: true }).click();
    if (!narrow) await more.click();
    const widthInput = advanced.getByRole("textbox", { name: "宽度（0 为自动）" });
    await widthInput.fill("240");
    await widthInput.press("Enter");
    await advanced.press("Escape");
    await plain.click();
    const fixedPanel = page.getByRole("menu");
    await expect(fixedPanel.getByRole("menuitem", { name: "打开文档" })).toBeVisible();
    const [fixedBox] = await Promise.all([fixedPanel.boundingBox()]);
    assert(Math.abs(fixedBox.width - 240) < 1, "configured panel width is applied");
    assert(fixedBox.x >= 0 && fixedBox.x + fixedBox.width <= viewport + 1, "popup stays within the viewport");
    await page.keyboard.press("Escape");
    await menuDemo.getByRole("button", { name: "重置", exact: true }).click();
  }

  await page.setViewportSize({ width: 1440, height: 840 });
  await page.goto(new URL("#/gallery", base).href);
  const card = page.locator(".gallery-card").filter({
    has: page.getByRole("link", { name: "Popover", exact: true }),
  });
  await assertContentWidth(card.getByRole("button", { name: menuName, exact: true }));

  await page.goto(new URL("#/components/Button", base).href);
  const buttonDemo = page.locator('[data-playground="Button"]');
  await buttonDemo.getByRole("button", { name: "更多设置", exact: true }).click();
  const buttonAdv = page.getByRole("dialog", { name: "Button 更多设置" });
  await buttonAdv.getByRole("switch", { name: "下拉箭头" }).click();
  await buttonAdv.press("Escape");
  const standalone = buttonDemo.locator(".docs-playground-preview button");
  await expect(standalone.locator(".mt-btn-section-end svg")).toHaveAttribute("width", "14");
  await expect(standalone).not.toHaveAttribute("aria-haspopup", "menu");

  const mobile = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 840 } });
  await mobile.goto(new URL("#/components/Popover?section=menu", base).href);
  await mobile.locator('[data-playground="Popover.Menu"] .docs-playground-preview').getByRole("button", { name: menuName, exact: true }).tap();
  await expect(mobile.getByRole("menuitem", { name: "打开文档", exact: true })).toBeVisible();
  await mobile.getByRole("menuitem", { name: "打开文档", exact: true }).tap();
  await expect(mobile.locator('[data-playground="Popover.Menu"]').getByText("已选择：open")).toBeVisible();
  await mobile.close();

  await page.goto(new URL("#/components/Menu", base).href);
  await expect(page.getByRole("menu", { name: "菜单交互预览", exact: true })).toBeVisible();

  console.log("Popover.Menu docs: content-sized triggers on desktop/mobile and in the gallery; popup widths and alignment preserved");
} finally {
  await browser?.close();
  await server?.close();
  await rm(cacheDir, { recursive: true, force: true });
}
