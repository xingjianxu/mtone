import { createServer } from "vite";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const server = await createServer({ root: process.cwd(), server: { port: 5188, host: "127.0.0.1", strictPort: true }, logLevel: "error" });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), headless: true });
  const page = await browser.newPage();
  for (const width of [900, 360]) for (const theme of ["light", "dark"]) for (const mode of ["normal", "long", "empty", "wrap"]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`http://127.0.0.1:5188/tests/fixtures/modal-layout.html?mode=${mode}&theme=${theme}`);
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    const result = await dialog.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const title = el.querySelector(".mt-dialog-title").getBoundingClientRect();
      const close = el.querySelector(".mt-dialog-close").getBoundingClientRect();
      const footer = el.querySelector(".mt-dialog-footer");
      let gaps = [], groupGaps = null;
      if (footer) {
        const f = footer.getBoundingClientRect(), style = getComputedStyle(footer);
        const buttons = [...footer.querySelectorAll("button")].map(button => button.getBoundingClientRect());
        groupGaps = { top: Math.min(...buttons.map(b => b.top)) - f.top - parseFloat(style.borderTopWidth), bottom: f.bottom - Math.max(...buttons.map(b => b.bottom)) - parseFloat(style.borderBottomWidth), wrapped: buttons[0].top !== buttons[1].top };
        gaps = [...footer.querySelectorAll("button")].map(button => { const b = button.getBoundingClientRect(); return { top: b.top - f.top - parseFloat(style.borderTopWidth), bottom: f.bottom - b.bottom - parseFloat(style.borderBottomWidth) }; });
      }
      const header = el.querySelector(".mt-modal-header").getBoundingClientRect();
      const topInset = header.top - box.top - parseFloat(getComputedStyle(el).borderTopWidth);
      return { topInset, gaps, groupGaps, delta: Math.abs((title.top + title.bottom - close.top - close.bottom) / 2), right: box.right, left: box.left, overflow: el.scrollWidth > el.clientWidth, closeInside: close.left >= box.left && close.right <= box.right, titleGap: close.left - title.right };
    });
    console.log({ width, theme, mode, ...result });
    assert.equal(result.topInset, 12, "Modal top padding");
    assert(result.left >= 0 && result.right <= width && !result.overflow && result.closeInside, "Responsive containment");
    if (mode !== "empty") {
      assert(result.delta < 0.5, "Title and close must share vertical center");
      assert(result.titleGap >= 8, "Title must not overlap close");
      assert.equal(result.gaps.length, 2);
      assert.equal(result.groupGaps.top, 8);
      assert.equal(result.groupGaps.bottom, 8);
      if (mode === "wrap" && width === 360) assert(result.groupGaps.wrapped, "Long buttons must wrap on narrow screens");
      if (!result.groupGaps.wrapped) for (const gap of result.gaps) assert(Math.abs(gap.top - gap.bottom) < 0.5, "Footer button gaps must be equal");
    } else { assert.equal(result.gaps.length, 0); await page.getByRole("dialog", { name: "对话框", exact: true }).waitFor(); }
    await page.getByRole("button", { name: "关闭", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
  }
  for (const modal of ["default", "true", "false"]) {
    await page.goto(`http://127.0.0.1:5188/tests/fixtures/modal-layout.html?modal=${modal}`);
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    assert.equal(await page.locator(".mt-backdrop").count(), 1, "Backdrop retained in every mode");
    assert.equal(await page.locator("body").evaluate(el => getComputedStyle(el).overflow), "hidden", "Scroll lock retained in every mode");
    for (let step = 0; step < 8; step++) {
      await page.keyboard.press("Tab");
      // Base UI focus guards enqueue restoration in requestAnimationFrame.
      await page.waitForFunction(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement), undefined, { timeout: 2000 });
      assert(await dialog.evaluate(el => el.contains(document.activeElement)), "Focus stays trapped throughout a full tab cycle in every mode");
    }
    await page.mouse.click(4, 4);
    if (modal === "false") await dialog.waitFor({ state: "hidden" });
    else {
      assert(await dialog.isVisible(), "modal=true/default must prevent outside dismissal");
    }
    await page.reload();
    await dialog.waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.reload();
    await page.getByRole("button", { name: "关闭", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
  }
  for (const mode of ["confirm", "drawer"]) {
    await page.goto(`http://127.0.0.1:5188/tests/fixtures/modal-layout.html?mode=${mode}`);
    await page.locator(".mt-dialog-footer").waitFor();
    assert.equal(await page.locator(".mt-modal-dialog").count(), 0, "Scoped Modal changes must not affect siblings");
    assert.equal(await page.locator(".mt-dialog-footer").evaluate(el => getComputedStyle(el).marginTop), "24px");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [900, 360]) for (const placement of ["default", "left", "right", "top", "bottom"]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`http://127.0.0.1:5188/tests/fixtures/modal-layout.html?mode=drawer&placement=${placement}`);
    const drawer = page.getByRole("dialog", { name: "抽屉" });
    await drawer.waitFor();
    await page.waitForFunction(() => document.querySelector(".mt-drawer[data-open]:not([data-starting-style])"));
    const { x, y, width: w, height: h } = await drawer.boundingBox();
    const edge = placement === "top" ? y : placement === "bottom" ? y + h - 800 : placement === "left" ? x : x + w - width;
    assert(Math.abs(edge) < 0.5, `Drawer ${placement} at ${width}px aligns to its edge`);
    await page.keyboard.press("Escape");
    await drawer.waitFor({ state: "hidden" });
  }
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto("http://127.0.0.1:5188/tests/fixtures/modal-layout.html?mode=drawer&placement=bottom&resize");
  const resizable = page.getByRole("dialog", { name: "抽屉", exact: true });
  const handle = resizable.getByRole("separator");
  await handle.waitFor();
  await handle.press("ArrowUp");
  await page.waitForFunction(() => document.querySelector(".mt-drawer").getBoundingClientRect().height === 386);
  const box = await handle.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 4);
  await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y - 90, { steps: 4 });
  await page.mouse.up();
  await page.waitForFunction(() => document.querySelector(".mt-drawer").getBoundingClientRect().height === 430);

  await page.goto("http://127.0.0.1:5188/tests/fixtures/modal-layout.html?mode=drawer&mask=static&noKeyboard");
  const persistent = page.getByRole("dialog", { name: "抽屉", exact: true });
  await persistent.waitFor();
  await page.mouse.click(10, 10);
  await page.keyboard.press("Escape");
  assert(await persistent.isVisible(), "Disabled outside press and Escape do not close");
  await persistent.getByRole("button", { name: "关闭", exact: true }).click();
  await persistent.waitFor({ state: "hidden" });

  await page.goto("http://127.0.0.1:5188/tests/fixtures/modal-layout.html?mode=drawer&retain");
  const retained = page.locator(".mt-drawer");
  await retained.waitFor();
  await retained.getByRole("button", { name: "关闭", exact: true }).click();
  await retained.waitFor({ state: "hidden" });
  assert.equal(await retained.count(), 1, "Opt-in retention keeps the hidden Drawer in the DOM");
  assert.equal(await retained.evaluate(el => getComputedStyle(el).display), "none");

  await page.goto("http://127.0.0.1:5188/tests/fixtures/modal-layout.html?mode=drawer&nested");
  const parent = page.getByRole("dialog", { name: "抽屉", exact: true });
  await parent.getByRole("button", { name: "打开子抽屉" }).click();
  const child = page.getByRole("dialog", { name: "子抽屉", exact: true });
  await child.waitFor();
  await page.waitForFunction(() => {
    const parent = document.querySelector(".mt-drawer[data-nested-drawer-open]");
    return parent && parent.getBoundingClientRect().right < window.innerWidth - 20;
  });
  await page.keyboard.press("Escape");
  await child.waitFor({ state: "hidden" });
  assert(await parent.isVisible(), "Escape closes only the frontmost Drawer");
} finally { await browser?.close(); await server.close(); }
