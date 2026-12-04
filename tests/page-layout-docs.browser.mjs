import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const cacheDir = await mkdtemp(join(tmpdir(), "mtone-page-layout-docs-"));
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
    executablePath: process.env.BROWSER_PATH || process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage();
  const url = new URL("#/components/PageLayout", server.resolvedUrls.local[0]);
  for (const viewport of [1440, 390]) {
    await page.setViewportSize({ width: viewport, height: 800 });
    url.searchParams.set("viewport", String(viewport));
    await page.goto(url.href);
    const topbarHeading = page.getByRole("heading", { name: "项目资料库", exact: true, level: 3 });
    const topbarStage = page.locator(".component-demo-stage").filter({ has: topbarHeading });
    await expect(topbarHeading).toBeVisible();
    const topbar = topbarStage.locator(".mt-page-layout-topbar");
    const titleBox = await topbarHeading.boundingBox();
    const barBox = await topbar.boundingBox();
    const headerBox = await topbarStage.locator(".mt-page-layout-header").boundingBox();
    assert(titleBox && barBox && headerBox && barBox.y + barBox.height < titleBox.y);
    assert(Math.abs(barBox.width - headerBox.width) < 1);
    await topbar.getByRole("button", { name: "标记已审阅" }).click();
    await expect(topbar.getByText("已审阅", { exact: true })).toBeVisible();
    const topbarSwitch = topbarStage.getByRole("switch", { name: "顶栏" });
    await topbarSwitch.click();
    await expect(topbar).toHaveCount(0);
    await topbarSwitch.click();
    await expect(topbar.getByText("已审阅", { exact: true })).toBeVisible();
    await topbarStage.getByRole("switch", { name: "标签页" }).click();
    await expect(topbarStage.getByRole("tablist")).toHaveCount(0);
    await topbarStage.getByRole("switch", { name: "侧栏", exact: true }).click();
    await expect(topbarStage.getByRole("complementary", { name: "资料分类" })).toHaveCount(0);
    await expect(topbarStage.getByRole("button", { name: "侧栏：左侧" })).toBeDisabled();
    await topbarStage.getByRole("switch", { name: "页头操作" }).click();
    await expect(topbarStage.getByRole("button", { name: "新建资料" })).toHaveCount(0);
    await topbarStage.getByRole("button", { name: "更多设置" }).click();
    const settings = page.getByRole("dialog", { name: "PageLayout 更多设置" });
    await settings.getByRole("switch", { name: "页头详情" }).click();
    await expect(topbarStage.getByText("本周更新", { exact: true })).toHaveCount(0);
    await settings.getByRole("combobox", { name: "布局宽度" }).click();
    await page.getByRole("option", { name: "限宽 720px" }).click();
    assert.equal(
      await topbarStage.locator(".mt-page-layout").evaluate((layout) => layout.style.getPropertyValue("--mt-page-layout-max-width")),
      "720px",
    );
    const geometry = await topbarStage.locator(".mt-page-layout").evaluate((layout) => {
      const preview = layout.closest(".docs-playground-preview");
      const styles = getComputedStyle(preview);
      const left = preview.getBoundingClientRect().left + preview.clientLeft;
      const start = left + parseFloat(styles.paddingLeft);
      const end = left + preview.clientWidth - parseFloat(styles.paddingRight);
      const { left: layoutLeft, right: layoutRight, width } = layout.getBoundingClientRect();
      return {
        available: end - start,
        centerOffset: (layoutLeft + layoutRight - start - end) / 2,
        fits: layout.scrollWidth <= Math.ceil(width) &&
          preview.scrollWidth <= preview.clientWidth &&
          document.documentElement.scrollWidth <= innerWidth,
        width,
      };
    });
    const message = JSON.stringify({ viewport, ...geometry });
    assert(Math.abs(geometry.width - Math.min(720, geometry.available)) < 1, message);
    assert(Math.abs(geometry.centerOffset) < 1 && geometry.fits, message);
    await settings.press("Escape");
    await topbarStage.getByRole("button", { name: "重置" }).click();
    await expect(topbarStage.getByRole("tablist")).toBeVisible();
    await expect(topbarStage.getByRole("complementary", { name: "资料分类" })).toBeVisible();

    const sidebar = page.getByRole("complementary", { name: "资料分类" });
    const sidebarStage = page.locator(".component-demo-stage").filter({ has: sidebar });
    const sidebarLayout = sidebarStage.locator(".mt-page-layout");
    await expect(sidebar).toBeVisible();
    const layoutBoxes = () => sidebarLayout.evaluate((layout) => {
      const box = (selector) => {
        const { x, y, width, bottom, right } = layout.querySelector(selector).getBoundingClientRect();
        return { x, y, width, bottom, right };
      };
      return {
        side: box(".mt-sidebar"),
        header: box(".mt-page-layout-header"),
        tabs: box(".mt-page-layout-tabs"),
        body: box(".mt-page-layout-body"),
        width: layout.getBoundingClientRect().width,
        fits: layout.scrollWidth <= layout.clientWidth &&
          document.documentElement.scrollWidth <= innerWidth,
      };
    });
    // Exercise original unframed geometry separately from the framed A/B defaults.
    const frameToggle = sidebarStage.getByRole("switch", { name: "边框布局" });
    await expect(frameToggle).toBeChecked();
    await expect(sidebarLayout).toHaveClass(/mt-page-layout-bordered/);
    await sidebarStage.getByRole("button", { name: "仅主栏", exact: true }).click();
    for (const position of ["左侧", "右侧"]) {
      const measured = await sidebarLayout.evaluate((layout) => {
        const node = (s) => layout.querySelector(s);
        const box = (s) => node(s).getBoundingClientRect();
        const panel = node(".mt-tab-panel:not([hidden])");
        const text = document.createRange();
        text.selectNodeContents(panel);
        const title = box(".mt-page-layout-title");
        const tabs = box(".mt-page-layout-tabs");
        const label = box(".mt-tab-item .mt-tab-label");
        const list = box(".mt-tab-list");
        const body = box(".mt-page-layout-body");
        const card = box(".mt-page-layout-body > div");
        return {
          title: title.left - tabs.left, tab: label.left - tabs.left,
          panel: text.getBoundingClientRect().left - tabs.left,
          cardLeft: card.left - body.left, cardRight: body.right - card.right,
          barWidth: list.width, tabWidth: tabs.width,
          paddingBlock: getComputedStyle(panel).paddingBlockStart,
        };
      });
      const context = JSON.stringify({ viewport, position, measured });
      for (const edge of ["title", "tab", "panel", "cardLeft", "cardRight"]) {
        assert(Math.abs(measured[edge] - 16) < 0.5, context);
      }
      assert(Math.abs(measured.barWidth - measured.tabWidth) < 0.5, context);
      assert.equal(measured.paddingBlock, "16px", context);
      await sidebarStage.getByRole("button", { name: `侧栏：${position}` }).click();
    }
    await sidebarStage.getByRole("button", { name: "更多设置" }).click();
    const sidebarSettings = page.getByRole("dialog", { name: "PageLayout 更多设置" });
    const bodyPadding = sidebarSettings.getByRole("switch", { name: "正文左右留白" });
    await expect(bodyPadding).toBeChecked();
    await bodyPadding.click();
    const bodySlot = sidebarLayout.locator(".mt-page-layout-body");
    await expect(bodySlot).toHaveCSS("padding-left", "0px");
    await expect(bodySlot).toHaveCSS("padding-right", "0px");
    await expect(bodySlot).toHaveCSS("padding-top", "12px");
    await expect(bodySlot).toHaveCSS("padding-bottom", "12px");
    await sidebarLayout.evaluate((el) => el.style.setProperty("--mt-layout-content-padding-block", "20px"));
    await expect(bodySlot).toHaveCSS("padding-top", "20px");
    await expect(bodySlot).toHaveCSS("padding-bottom", "20px");
    await expect(bodySlot).toHaveCSS("padding-left", "0px");
    await expect(sidebarLayout.locator(".mt-page-layout-row")).toHaveCSS("padding-top", "12px");
    await sidebarLayout.evaluate((el) => el.style.removeProperty("--mt-layout-content-padding-block"));
    await expect(sidebarLayout.locator(".mt-tab-panel:not([hidden])")).toHaveCSS("padding-left", "16px");
    await bodyPadding.click();
    await expect(bodySlot).toHaveCSS("padding-left", "16px");
    await sidebarSettings.press("Escape");
    await frameToggle.click();
    await expect(sidebarLayout.locator(".mt-page-layout-body")).toHaveCSS("padding-top", "0px");
    await sidebarStage.getByRole("button", { name: "跨整页", exact: true }).click();
    const before = await layoutBoxes();
    assert(before.fits && before.header.width === before.width && before.tabs.width === before.width, JSON.stringify(before));
    assert(viewport === 1440 ? before.side.right < before.body.x : before.side.bottom < before.body.y,
      JSON.stringify(before));
    await sidebarStage.getByRole("button", { name: "侧栏：左侧" }).click();
    await expect(sidebarStage.getByRole("button", { name: "侧栏：右侧" })).toBeVisible();
    await sidebarStage.getByRole("button", { name: "仅主栏", exact: true }).click();
    await expect(sidebarStage.getByRole("button", { name: "仅主栏", exact: true })).toHaveAttribute("aria-pressed", "true");
    const after = await layoutBoxes();
    assert(after.fits && after.header.width === after.body.width && after.tabs.width === after.body.width, JSON.stringify(after));
    assert(viewport === 1440 ? after.body.right < after.side.x : after.body.bottom < after.side.y,
      JSON.stringify(after));
    await sidebarStage.getByRole("button", { name: "页头跨整页，标签留在主栏" }).click();
    const split = await layoutBoxes();
    assert(split.fits && split.header.width === split.width && split.tabs.width === split.body.width,
      JSON.stringify(split));
    assert(split.tabs.x === split.body.x && split.header.bottom < split.side.y, JSON.stringify(split));
    assert(viewport === 1440 ? split.tabs.right < split.side.x && split.tabs.y === split.side.y :
      split.body.bottom < split.side.y, JSON.stringify(split));
    await sidebarStage.getByRole("tab", { name: "交付记录" }).click();
    await expect(sidebarStage.getByRole("tabpanel", { name: "交付记录" })).toContainText("最近交付");

    const resizeStage = page.locator(".component-demo-stage").filter({
      has: page.getByRole("heading", { name: "项目文件", exact: true, level: 3 }),
    });
    const resizeLayout = resizeStage.locator(".mt-page-layout");
    const resizeSwitch = resizeStage.getByRole("switch", { name: "拖拽调宽" });
    const borderSwitch = resizeStage.getByRole("switch", { name: "边框布局" });
    const rightButton = resizeStage.getByRole("button", { name: "右侧", exact: true });
    const leftButton = resizeStage.getByRole("button", { name: "左侧", exact: true });
    const separator = resizeLayout.getByRole("separator");
    const resizeSidebar = resizeLayout.getByRole("complementary", { name: "项目文件筛选" });
    await expect(resizeSwitch).toBeChecked();
    await expect(borderSwitch).toBeChecked();
    await expect(leftButton).toHaveAttribute("aria-pressed", "true");
    await expect(resizeSidebar).toBeVisible();
    if (viewport === 1440) {
      await expect(separator).toBeVisible();
      await expect(separator).toHaveCSS("border-left-width", "1px");
      await expect(separator).toHaveCSS("border-right-width", "1px");
      await expect(separator).not.toHaveClass(/mt-splitter-separator-line/);
      await separator.scrollIntoViewIfNeeded();
      const sideWidth = async () => (await resizeSidebar.boundingBox()).width;
      await expect.poll(sideWidth).toBeCloseTo(220, 0);
      const { x, y, width, height } = await separator.boundingBox();
      await page.mouse.move(x + width / 2, y + height / 2);
      await page.mouse.down();
      await page.mouse.move(x + 40, y + height / 2, { steps: 6 });
      await page.mouse.up();
      await expect.poll(sideWidth).toBeGreaterThan(245);
      await resizeStage.getByRole("button", { name: "恢复默认" }).click();
      await expect.poll(sideWidth).toBeCloseTo(220, 0);
    } else {
      await expect(separator).toBeHidden();
    }
    await rightButton.click();
    await expect(rightButton).toHaveAttribute("aria-pressed", "true");
    const side = await resizeSidebar.boundingBox();
    const body = await resizeLayout.locator(".mt-page-layout-body").boundingBox();
    assert(viewport === 1440 ? body.x + body.width <= side.x : body.y + body.height <= side.y);
    await borderSwitch.click();
    await expect(resizeLayout).not.toHaveClass(/mt-page-layout-bordered/);
    if (viewport === 1440) {
      await expect(separator).toHaveCSS("border-left-width", "1px");
      await expect(separator).toHaveCSS("border-right-width", "1px");
    }
    await resizeSwitch.click();
    await expect(separator).toHaveCount(0);
    await resizeStage.getByRole("button", { name: "恢复默认" }).click();
    await expect(leftButton).toHaveAttribute("aria-pressed", "true");
    await expect(borderSwitch).toBeChecked();
    await expect(resizeSwitch).toBeChecked();

    const adminStage = page.locator(".component-demo-stage").filter({
      has: page.getByRole("heading", { name: "项目资料", exact: true, level: 3 }),
    });
    const content = adminStage.locator(".mt-layout-content");
    const control = adminStage.getByRole("button", { name: "长内容" });
    await expect(content.getByText("本周尚无新记录。")).toBeVisible();
    const overflow = () => content.evaluate((element) => element.scrollHeight - element.clientHeight);
    assert(await overflow() <= 1);
    await control.click();
    await expect(control).toHaveAttribute("aria-pressed", "true");
    assert(await overflow() > 1);
    await control.click();
    await expect(content.getByText("本周尚无新记录。")).toBeVisible();
    assert(await overflow() <= 1);
  }
  console.log("PageLayout docs: centered and sidebar demos fit desktop/mobile; sidebar, tabs and AdminLayout content toggle work");
} finally {
  await browser?.close();
  await server?.close();
  await rm(cacheDir, { recursive: true, force: true });
}
