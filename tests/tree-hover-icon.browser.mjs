import assert from "node:assert/strict";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
const engine = process.env.BROWSER || "chromium";
let browser;

const fixture = () => server.resolvedUrls.local[0] + "tests/fixtures/tree-hover-icon.html";
const row = (page, name = "Icon parent", tree = "Hover icon") =>
  page.getByRole("tree", { name: tree, exact: true }).getByRole("treeitem", { name, exact: true });
const labels = (parent) => ({
  icon: parent.locator(".mt-tree-icon-swap-node"),
  toggle: parent.locator(".mt-tree-icon-swap-toggle"),
  slot: parent.locator(".mt-tree-icon-swap"),
});

try {
  browser = await { chromium, firefox, webkit }[engine].launch({
    headless: true,
    executablePath: engine === "chromium" ? process.env.CHROMIUM_PATH : undefined,
  });
  const page = await browser.newPage();
  await page.goto(fixture());
  const parent = row(page);
  await expect(parent).toHaveAttribute("aria-expanded", "false");
  assert(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches));
  await expect(parent.locator(":scope > .mt-tree-toggle-spacer")).toHaveCount(0);
  const titleBox = (p) => p.locator(".mt-tree-title").boundingBox();
  const sameLevel = ["Icon parent", "Plain parent", "Icon leaf", "Empty icon parent"];
  for (const tree of ["Hover icon", "RTL hover icon"]) {
    const positions = [];
    for (const name of sameLevel) {
      const sibling = row(page, name, tree);
      await expect(sibling.locator(":scope > .mt-tree-icon-column")).toHaveCount(1);
      const { x, width } = await titleBox(sibling);
      positions.push(tree.startsWith("RTL") ? x + width : x);
    }
    assert(positions.every((x) => Math.abs(x - positions[0]) <= 0.5),
      `one title column for mixed branches and leaves in ${tree}: ${positions}`);
  }
  const before = await titleBox(row(page, "Icon parent", "Default"));
  const after = await titleBox(parent);
  assert(before.x - after.x >= 15, "the old arrow column no longer consumes width");
  const rtl = row(page, "Icon parent", "RTL hover icon");
  await labels(rtl).slot.click();
  const rtlChild = row(page, "Child", "RTL hover icon");
  await expect(rtlChild.locator(".mt-tree-guide-direct")).toBeVisible();
  const rtlParentTitle = await titleBox(rtl);
  const rtlChildTitle = await titleBox(rtlChild);
  assert(rtlParentTitle.x + rtlParentTitle.width > rtlChildTitle.x + rtlChildTitle.width,
    "RTL nesting keeps its indentation");
  await labels(rtl).slot.click();
  const { icon, toggle, slot } = labels(parent);
  const outside = page.getByRole("button", { name: "Outside" });
  await outside.hover();
  await expect(icon).toHaveCSS("opacity", "1");
  await expect(toggle).toHaveCSS("opacity", "0");
  const duration = await toggle.evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
  assert(duration > 0 && duration <= 0.25, "uses a short opacity transition");
  const start = await parent.locator(".mt-tree-title").boundingBox();
  const iconBox = await icon.boundingBox();
  await parent.hover();
  await expect(toggle).toHaveCSS("opacity", "1");
  await expect(icon).toHaveCSS("opacity", "0");
  await expect(toggle).toHaveText("+");
  const arrowBox = await toggle.boundingBox();
  assert(Math.abs((iconBox.x + iconBox.width / 2) - (arrowBox.x + arrowBox.width / 2)) <= 0.5);
  assert.deepEqual(await parent.locator(".mt-tree-title").boundingBox(), start,
    "hover transition must not shift the label");
  await outside.hover();
  await expect(icon).toHaveCSS("opacity", "1");
  await expect(toggle).toHaveCSS("opacity", "0");
  await slot.click();
  await expect(parent).toHaveAttribute("aria-expanded", "true");
  await expect(parent).toHaveAttribute("aria-selected", "false");
  await expect(toggle).toHaveText("−");
  await parent.press("ArrowLeft");
  await expect(parent).toHaveAttribute("aria-expanded", "false");
  await outside.focus();
  await outside.hover();
  await page.keyboard.press("Tab");
  await expect(parent).toBeFocused();
  await expect(toggle).toHaveCSS("opacity", "1");
  await parent.press("ArrowRight");
  await expect(parent).toHaveAttribute("aria-expanded", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(toggle).toHaveCSS("transition-duration", "0s");

  for (const name of ["Plain parent", "Empty icon parent"]) {
    const plain = row(page, name);
    await expect(labels(plain).slot).toHaveCount(0);
    await plain.locator(".mt-tree-toggle").click();
    await expect(plain).toHaveAttribute("aria-expanded", "true");
  }
  const leaf = row(page, "Icon leaf");
  await expect(labels(leaf).slot).toHaveCount(0);
  await expect(leaf.locator(".mt-tree-icon")).toBeVisible();
  await expect(leaf).not.toHaveAttribute("aria-expanded");
  for (const name of ["Default", "Hidden icons"]) {
    const stock = row(page, "Icon parent", name);
    await expect(labels(stock).slot).toHaveCount(0);
    await expect(stock.locator(".mt-tree-toggle svg")).toBeVisible();
  }

  if (engine === "chromium") {
    const mobile = await browser.newPage({ hasTouch: true, isMobile: true,
      viewport: { width: 390, height: 760 } });
    await mobile.goto(fixture());
    const touchParent = row(mobile);
    await expect(touchParent).toHaveAttribute("aria-expanded", "false");
    assert(await mobile.evaluate(() => matchMedia("(hover: none) and (pointer: coarse)").matches));
    const touch = labels(touchParent);
    await expect(touch.toggle).toHaveCSS("opacity", "1");
    await expect(touch.icon).toHaveCSS("opacity", "0");
    await touch.slot.tap();
    await expect(touchParent).toHaveAttribute("aria-expanded", "true");
    await touch.slot.tap();
    await expect(touchParent).toHaveAttribute("aria-expanded", "false");
    await mobile.close();
  }
  console.log(`${engine}: Tree hover icon crossfade, stable label, keyboard, reduced motion and touch (Chromium) checked`);
} finally {
  await browser?.close();
  await server.close();
}
