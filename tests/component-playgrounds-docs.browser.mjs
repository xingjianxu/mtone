import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const cacheDir = await mkdtemp(join(tmpdir(), "mtone-playgrounds-"));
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
  for (const width of [1360, 375]) {
    await page.setViewportSize({ width, height: 860 });
    await go("BorderBeam?section=playground");
    const panel = page.locator(".component-doc-section").filter({ has: page.locator("h2#playground") })
      .locator(":scope > [data-demo-panel=playground]");
    await expect(panel).toHaveCount(1);
    await expect(panel.locator(":scope > .component-demo-stage .docs-playground-toolbar")).toBeVisible();
    await expect(panel.locator(":scope > .component-demo-source")).toHaveCount(1);
    await expect(panel.locator(".component-demo-card")).toHaveCount(0);
  }
  await page.setViewportSize({ width: 1360, height: 860 });
  await go("Input?section=input-form");
  const formPanel = page.locator(".component-doc-section").filter({ has: page.locator("h2#input-form") })
    .locator(":scope > [data-demo-panel=standard]");
  await expect(formPanel.locator(":scope > .component-demo-source")).toHaveCount(1);
  await go("Kbd");
  const instruction = page.locator("main p").filter({
    hasText: "依次按下",
  }).filter({ has: page.locator("kbd.mt-kbd") });
  await expect(instruction).toBeVisible();
  const measureInstruction = () => instruction.evaluate((node) => {
    const center = (rect) => rect.top + rect.height / 2;
    const groups = Array.from(node.querySelectorAll(".mt-kbd-group")).filter(
      (group) => !group.querySelector(".mt-kbd-group"),
    );
    return {
      rowCenters: groups.map((group) => center(group.getBoundingClientRect())),
      keyOffsets: groups.map((group) => Array.from(group.querySelectorAll("kbd"), (key) =>
        center(key.getBoundingClientRect()) - center(group.getBoundingClientRect()),
      )),
      center: center(node.getBoundingClientRect()),
      overflows: node.scrollWidth > node.clientWidth + 1,
    };
  });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const wideInstruction = await measureInstruction();
  assert.equal(wideInstruction.rowCenters.length, 2);
  assert(
    wideInstruction.rowCenters.every((y) => Math.abs(y - wideInstruction.center) <= 0.5),
    `Kbd chords must be centered in the prose line: ${JSON.stringify(wideInstruction)}`,
  );
  await page.setViewportSize({ width: 390, height: 800 });
  await instruction.evaluate((node) => { node.style.maxInlineSize = "128px"; });
  const narrowInstruction = await measureInstruction();
  assert(narrowInstruction.rowCenters[1] > narrowInstruction.rowCenters[0],
    "Kbd chords should be able to wrap independently");
  assert(!narrowInstruction.overflows, "Kbd instructions must not overflow");
  assert(narrowInstruction.keyOffsets.every((offsets) =>
    offsets.every((offset) => Math.abs(offset - offsets[0]) <= 0.5)),
    "Keys inside each chord must stay centered on one line");
  assert(narrowInstruction.keyOffsets.flat().every((offset) => Math.abs(offset) <= 1),
    "Allow a subpixel baseline difference between the keys and the chord separator");
  await instruction.evaluate((node) => { node.style.removeProperty("max-inline-size"); });
  await page.setViewportSize({ width: 1360, height: 860 });
  const kbdDemo = page.locator('[data-playground="Kbd"]');
  await expect(kbdDemo.locator("kbd.mt-kbd").first()).toHaveText("Ctrl");
  await expect(kbdDemo.locator(".mt-kbd-separator")).toHaveText("+");
  await kbdDemo.getByRole("combobox", { name: "方向" }).click();
  await page.getByRole("option", { name: "方向：rtl", exact: true }).click();
  await expect(kbdDemo.locator(".mt-kbd-group")).toHaveCSS("direction", "rtl");
  await kbdDemo.getByRole("button", { name: "组合键", exact: true }).click();
  await expect(kbdDemo.locator("kbd.mt-kbd")).toHaveText("K");
  await expect(kbdDemo.locator(".mt-kbd-group")).toHaveCount(0);
  const kbdInput = page.getByRole("textbox", { name: "搜索文档", exact: true });
  await page.keyboard.press("Control+k");
  await expect(kbdInput).toBeFocused();
  const kbdButton = page.getByRole("button", { name: "确认", exact: true });
  await kbdButton.click();
  await expect(page.getByText("已确认", { exact: true })).toBeVisible();
  const saveButton = page.getByRole("button", { name: "保存", exact: true });
  await saveButton.hover();
  await expect(page.getByRole("tooltip").locator("kbd").last()).toHaveText("S");
  await expect(page.getByRole("tooltip").locator("kbd").last()).toHaveCSS("color",
    await page.getByRole("tooltip").evaluate((node) => getComputedStyle(node).color));

  await go("Tree?section=playground");
  const treeDemo = page.locator('main [data-playground="Tree"]');
  const tree = treeDemo.getByRole("tree", { name: "树形配置预览" });
  const toggle = (name) => treeDemo.getByRole("button", { name, exact: true });
  await expect(tree).toHaveClass(/mt-tree-lines/);
  await toggle("连接线").click();
  await expect(tree).not.toHaveClass(/mt-tree-lines/);
  await treeDemo.getByRole("combobox", { name: "选择" }).click();
  await page.getByRole("option", { name: "选择：多选", exact: true }).click();
  await expect(tree).toHaveAttribute("aria-multiselectable", "true");
  await toggle("更多设置").click();
  const advanced = page.getByRole("dialog", { name: "Tree 更多设置" });
  await expect(
    advanced.getByRole("switch", { name: "父子独立勾选" }),
  ).toBeDisabled();
  await advanced
    .getByRole("textbox", { name: "节点间距（px）" })
    .press("ArrowUp");
  await expect(tree).toHaveCSS("height", "224px");
  assert.equal(
    await tree.evaluate((node) =>
      node.style.getPropertyValue("--_mt-tree-row-gap"),
    ),
    "3px",
  );
  await advanced.getByRole("button", { name: "全部展开" }).click();
  await expect(tree.getByRole("treeitem", { name: "往年记录" })).toBeVisible();
  await advanced.getByRole("button", { name: "全部折叠" }).click();
  await expect(tree.getByRole("treeitem", { name: "往年记录" })).toHaveCount(0);
  await advanced.press("Escape");
  await expect(toggle("更多设置")).toBeFocused();
  await toggle("重置").click();
  await expect(tree).toHaveClass(/mt-tree-lines/);
  await expect(tree).not.toHaveAttribute("aria-multiselectable", "true");

  for (const name of [
    "Tree",
    "Kbd",
    "Button",
    "Select",
    "PageLayout",
    "Panel",
    "BlockEditor",
    "DataTable",
    "AiChat",
  ]) {
    await page.setViewportSize({ width: 390, height: 800 });
    await go(name);
    const toolbar = page.getByRole("group", {
      name: `${name} 示例设置`,
      exact: true,
    });
    await expect(toolbar).toBeVisible();
    assert(
      await toolbar.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      `${name} toolbar is wider than its frame`,
    );
    if (
      await toolbar
        .getByRole("button", { name: "更多设置", exact: true })
        .count()
    ) {
      await toolbar
        .getByRole("button", { name: "更多设置", exact: true })
        .click();
      const popover = page.getByRole("dialog", { name: `${name} 更多设置` });
      await expect(popover).toBeVisible();
      const bounds = await popover.boundingBox();
      assert(
        bounds && bounds.x >= 0 && bounds.x + bounds.width <= 391,
        `${name} settings exceed viewport`,
      );
      await popover.press("Escape");
    }
    if (name === "Button") {
      const sample = page.locator(
        '[data-playground="Button"] .docs-playground-preview button',
      );
      await toolbar.getByRole("combobox", { name: "尺寸" }).click();
      await page.getByRole("option", { name: "尺寸：lg", exact: true }).click();
      await expect(sample).toHaveClass(/mt-size-lg/);
      await toolbar.getByRole("button", { name: "重置" }).click();
      await expect(sample).toHaveClass(/mt-size-md/);
    }
    if (name === "BlockEditor") {
      const preview = page.locator(
        '[data-playground="BlockEditor"] .docs-playground-preview',
      );
      await expect(preview.locator('[contenteditable="true"]')).toBeVisible();
      await toolbar.getByRole("button", { name: "只读" }).click();
      await expect(preview.locator('[contenteditable="true"]')).toHaveCount(0);
    }
  }
  await page.setViewportSize({ width: 980, height: 800 });
  await go("Accordion?section=interactive");
  const accordionDemo = page.locator('main [data-playground="Accordion"]');
  const general = accordionDemo.getByRole("button", { name: "常规设置", exact: true });
  const notifications = accordionDemo.getByRole("button", { name: "消息通知", exact: true });
  const siteName = accordionDemo.getByRole("textbox", { name: "站点名称", exact: true });
  await expect(general).toHaveAttribute("aria-expanded", "true");
  await siteName.fill("示例项目");
  await general.press("ArrowDown");
  await expect(notifications).toBeFocused();
  await notifications.press("Enter");
  await expect(general).toHaveAttribute("aria-expanded", "false");
  await expect(siteName).toBeHidden();
  await general.click();
  await expect(siteName).toHaveValue("示例项目");
  await accordionDemo.getByRole("button", { name: "允许多开", exact: true }).click();
  await notifications.press("Space");
  await expect(notifications).toHaveAttribute("aria-expanded", "true");
  await expect(general).toHaveAttribute("aria-expanded", "true");
  await go("Accordion?section=custom");
  const accordionCustom = page.locator("section").filter({
    has: page.getByRole("heading", { name: "自定义标题、图标和独立操作", exact: true }),
  }).last();
  const documents = accordionCustom.getByRole("button", { name: "项目文档 最近更新", exact: true });
  await accordionCustom.getByRole("button", { name: "更新 0", exact: true }).click();
  await expect(documents).toHaveAttribute("aria-expanded", "false");
  await documents.click();
  await expect(documents).toHaveAttribute("aria-expanded", "true");
  await go("Collapse?section=interactive");
  const collapseDemo = page.locator('main [data-playground="Collapse"]');
  const access = collapseDemo.getByRole("button", { name: "访问权限", exact: true });
  const archive = collapseDemo.getByRole("button", { name: "归档规则", exact: true });
  await expect(access).toHaveAttribute("aria-expanded", "true");
  await archive.press("Enter");
  await expect(archive).toHaveAttribute("aria-expanded", "true");
  await expect(access).toHaveAttribute("aria-expanded", "true");
  await go("Collapse?section=actions");
  const actions = page.locator("section").filter({ has: page.getByRole("heading", { name: "图标、触发范围与操作区", exact: true }) }).last();
  const activities = actions.getByRole("button", { name: "活动记录", exact: true });
  await actions.getByRole("button", { name: "刷新 0", exact: true }).click();
  await expect(activities).toHaveAttribute("aria-expanded", "false");
  await activities.click();
  await expect(activities).toHaveAttribute("aria-expanded", "true");
  await expect(actions.getByRole("button", { name: "暂不可用", exact: true })).toBeDisabled();
  await go("Carousel?section=playground");
  const carouselDemo = page.locator('main [data-playground="Carousel"]');
  const carousel = carouselDemo.getByRole("region", { name: "互动轮播预览" });
  await expect(carousel).toHaveAttribute("data-index", "0");
  const nextArrow = carousel.getByRole("button", { name: "下一张", exact: true });
  await page.mouse.move(0, 0);
  await expect(nextArrow).toHaveCSS("opacity", "0");
  await carousel.locator(".mt-carousel-viewport").hover();
  await expect(nextArrow).toHaveCSS("opacity", "1");
  await expect(nextArrow).toHaveCSS("background-color", "rgba(24, 35, 48, 0.48)");
  await page.mouse.move(0, 0);
  await expect(nextArrow).toHaveCSS("opacity", "0");
  await carousel.locator(".mt-carousel-viewport").press("Tab");
  await expect(carousel.getByRole("button", { name: "上一张", exact: true })).toBeFocused();
  await expect(nextArrow).toHaveCSS("opacity", "1");
  await carousel.getByRole("button", { name: "上一张" }).click();
  await expect(carousel).toHaveAttribute("data-index", "2");
  await carousel.getByRole("button", { name: "跳转到第 2 张" }).click();
  await expect(carousel).toHaveAttribute("data-index", "1");
  await expect(carousel.getByRole("heading", { name: "本周推荐" })).toBeVisible();
  await expect(carousel.locator(".mt-carousel-slide[inert]")).toHaveCount(2);
  await carousel.locator(".mt-carousel-viewport").press("Home");
  await expect(carousel).toHaveAttribute("data-index", "0");
  const exampleBars = page.getByRole("region", { name: "基础轮播", exact: true });
  const bars = exampleBars.locator(".mt-carousel-dots");
  const selectedBar = bars.locator("button[aria-current] > span");
  const otherBar = bars.locator("button:not([aria-current]) > span").first();
  await expect(bars).toHaveAttribute("data-tone", "inverse");
  await expect(bars).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(selectedBar).toHaveCSS("width", "22px");
  await expect(selectedBar).toHaveCSS("height", "4px");
  await expect(selectedBar).toHaveCSS("background-color", "rgb(248, 251, 255)");
  await expect(otherBar).toHaveCSS("width", "12px");
  const firstBox = await selectedBar.boundingBox();
  const secondBox = await otherBar.boundingBox();
  assert(firstBox && secondBox);
  assert.equal(Math.round(secondBox.x - firstBox.x - firstBox.width), 6);
  await bars.getByRole("button", { name: "跳转到第 4 张" }).click();
  await expect(exampleBars).toHaveAttribute("data-index", "3");
  await expect(selectedBar).toHaveCSS("width", "22px");
  await go("Carousel?section=position");
  const posCarousel = page.getByRole("region", { name: "位置示例" });
  await page.getByRole("radio", { name: "起始侧", exact: true }).click();
  await expect(posCarousel).toHaveAttribute("data-placement", "start");
  await expect(posCarousel.locator(".mt-carousel-dots")).toHaveCSS("flex-direction", "column");
  await expect(posCarousel.locator("button[aria-current] > span")).toHaveCSS("height", "22px");
  await go("Badge?section=dynamic");
  const badgeDynamic = page.locator(".component-doc-section").filter({ has: page.locator("#dynamic") });
  const badgeCount = badgeDynamic.locator('[data-kind="count"]');
  await expect(badgeCount).toHaveText("98");
  await badgeDynamic.getByRole("button", { name: "多一条" }).click();
  await badgeDynamic.getByRole("button", { name: "多一条" }).click();
  await expect(badgeCount).toHaveText("99+");
  await expect(badgeCount).toHaveAttribute("aria-label", "100 条未读消息");
  await badgeDynamic.getByRole("button", { name: "全部已读" }).click();
  await expect(badgeCount).toHaveCount(0);
  await expect(badgeDynamic.getByRole("link", { name: "消息中心" })).toBeVisible();
  await go("Badge?section=ribbon");
  const ribbon = page.locator(".mt-badge-ribbon[data-placement=start]").first();
  await expect(ribbon.locator(".mt-badge-ribbon-indicator")).toHaveCSS("position", "absolute");
  await ribbon.evaluate((node) => node.setAttribute("dir", "rtl"));
  const position = await ribbon.evaluate((node) => {
    const label = node.querySelector(".mt-badge-ribbon-indicator");
    return label.getBoundingClientRect().right - node.getBoundingClientRect().right;
  });
  assert(position >= 5 && position <= 7, "RTL start ribbon should overlap the right edge");

  await go("AdminLayout?section=sidebar-resize");
  const resizeDemo = page.locator(".component-doc-section").filter({ has: page.locator("#sidebar-resize") }).locator(".mt-layout").first();
  await expect(resizeDemo).toBeVisible();
  await expect(resizeDemo.locator(".mt-layout-header")).toHaveCSS("border-bottom-width", "1px");

  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 860 });
    for (const name of ["AppLayout", "AdminLayout"]) {
      await go(name);
      const demo = page.locator(`[data-playground="${name}"]`);
      const root = demo
        .locator(name === "AppLayout" ? ".mt-app-layout" : ".mt-layout")
        .first();
      await expect(root).toBeVisible();
      const fits = () =>
        root.evaluate((el) => {
          const card = el
            .closest(".component-demo-card")
            .getBoundingClientRect();
          const outer = el.getBoundingClientRect();
          const side = el
            .querySelector(".mt-layout-sider, .mt-app-layout-sidebar")
            ?.getBoundingClientRect();
          const end = el
            .querySelector(".mt-layout-content, .mt-app-layout-content")
            .getBoundingClientRect();
          return (
            (!side || side.bottom <= card.bottom + 1) &&
            outer.bottom <= card.bottom + 1 &&
            end.bottom <= card.bottom + 1 &&
            outer.left >= card.left - 1 &&
            outer.right <= card.right + 1 &&
            end.width > 65
          );
        });
      assert(await fits(), `${name} preview overflows its card at ${width}px`);
      if (name === "AdminLayout") {
        const aligned = () =>
          root.evaluate((el) => {
            const top = el
              .querySelector(".mt-layout-header")
              .getBoundingClientRect();
            const body = el
              .querySelector(".mt-layout-content")
              .getBoundingClientRect();
            return (
              Math.abs(top.left - body.left) <= 1 &&
              top.bottom <= body.top + 1 &&
              Math.abs(top.width - body.width) <= 1
            );
          });
        assert(
          await aligned(),
          "AdminLayout header must be above the content in the same column",
        );
        await demo.getByRole("button", { name: "侧栏", exact: true }).click();
        await expect(root.locator(".mt-layout-sider")).toHaveCount(0);
        assert(
          await aligned(),
          "AdminLayout header and content remain aligned without the sidebar",
        );
        await demo.getByRole("button", { name: "重置", exact: true }).click();
      }
      const settings = demo.getByRole("button", { name: "更多设置", exact: true });
      const config = page.getByRole("dialog", { name: `${name} 更多设置` });
      if (width <= 760) {
        await settings.click();
        await config.getByRole("switch", { name: "拖拽调宽", exact: true }).click();
      } else {
        await demo.getByRole("button", { name: "拖拽调宽", exact: true }).click();
        await settings.click();
      }
      await expect(root).toHaveClass(/resizable/);
      assert(await fits(), `${name} resizable preview overflows at ${width}px`);
      await config.getByRole("switch", { name: "充满所在区域" }).click();
      assert(
        await fits(),
        `${name} natural-height preview overflows at ${width}px`,
      );
      await config.press("Escape");
    }
  }

  await go("Affix");
  const affixDemo = page.locator('[data-playground="Affix"]');
  await affixDemo.getByRole("combobox", { name: "停靠边缘" }).click();
  await page
    .getByRole("option", { name: "停靠边缘：bottom", exact: true })
    .click();
  await expect(
    affixDemo.locator(".mt-affix-content[data-affixed]"),
  ).toBeVisible();
  await go("Watermark?section=interactive");
  const watermarkDemo = page.locator('[data-playground="Watermark"]');
  const overlay = "[data-mt-watermark-overlay]";
  await expect(watermarkDemo.locator(`${overlay} text`)).toHaveText("团队内部资料");
  await expect(watermarkDemo.locator(overlay)).toHaveCSS("pointer-events", "none");
  const watermarkedContent = watermarkDemo.locator(".mt-watermark article");
  const painted = await watermarkedContent.screenshot();
  await watermarkDemo.getByRole("button", { name: "启用水印" }).click();
  await expect(watermarkDemo.locator(overlay)).toHaveCount(0);
  assert(!painted.equals(await watermarkedContent.screenshot()), "watermark visibly paints the preview");
  const fallback = page.getByRole("button", { name: "模拟图片加载失败" });
  await fallback.click();
  await expect(page.getByRole("status").filter({ hasText: "已改用文字水印" })).toBeVisible();
  const inheritanceCases = [
    ["打开带水印的对话框", "评审详情", 1],
    ["打开带水印的抽屉", "附件详情", 1],
    ["打开不继承水印的对话框", "无水印预览", 0],
  ];
  for (const [label, title, count] of inheritanceCases) {
    await page.getByRole("button", { name: label, exact: true }).click();
    const popup = page.getByRole("dialog", { name: title });
    await expect(popup).toBeVisible();
    await expect(popup.locator(overlay)).toHaveCount(count);
    if (title === "评审详情") {
      // Base UI moves focus into the popup when it opens. Scrolling before
      // that move can be undone by focusing the close button at the top.
      await expect(popup.getByRole("button", { name: /^(关闭|Close)$/ })).toBeFocused();
      await expect.poll(() => popup.evaluate((element) => element.scrollHeight - element.clientHeight))
        .toBeGreaterThan(0);
      await popup.evaluate((element) => { element.scrollTop = Math.min(100, element.scrollHeight - element.clientHeight); });
      await expect.poll(() => popup.evaluate((element) => element.scrollTop))
        .toBeGreaterThan(0);
      await expect.poll(() => popup.evaluate(
        (element, selector) => {
          const layer = element.querySelector(selector);
          return Math.abs(layer.getBoundingClientRect().top - element.getBoundingClientRect().top);
        }, overlay,
      ), { message: "Watermark stays aligned with the scrolled popup" }).toBeLessThan(3);
    }
    await popup.press("Escape");
    await expect(popup).toBeHidden();
  }
  console.log("Watermark: SVG paints the preview, images fall back, and portaled overlays follow scrolling or opt out.");
  console.log(
    "Playgrounds: real Tree settings, keyboard dismissal and reset; mobile component routes fit; both layout previews are contained.",
  );
} finally {
  await browser?.close();
  await server?.close();
  await rm(cacheDir, { recursive: true, force: true });
}
