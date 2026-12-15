import assert from "node:assert/strict";
import { createServer } from "vite";
import { chromium, expect, firefox, webkit } from "@playwright/test";

const engine = process.env.BROWSER || "chromium";
const server = await createServer({
  root: "apps/docs",
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  browser = await { chromium, firefox, webkit }[engine].launch({
    ...(engine === "chromium" && process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
  });
  const page = await browser.newPage({
    viewport: { width: 1640, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(
    server.resolvedUrls.local[0] +
      "#/components/FileManager?section=file-manager-workspace",
  );
  const manager = page
    .locator("#file-manager-workspace")
    .locator("..")
    .locator(".mt-file-manager");
  await expect(manager.getByRole("table")).toBeVisible();
  const frame = manager.locator(".mt-table-frame");
  for (const side of ["top", "right", "bottom", "left"]) {
    await expect(frame).toHaveCSS(`border-${side}-width`, "0px");
  }
  await expect(frame).toHaveCSS("border-top-left-radius", "0px");
  await expect(
    manager.getByRole("table").getByRole("columnheader").first(),
  ).toHaveCSS("border-bottom-width", "1px");
  const tableBounds = await manager.getByRole("table").boundingBox();
  const contentBounds = await manager.locator(".mt-file-manager-content").boundingBox();
  assert.ok(tableBounds && contentBounds);
  expect(tableBounds.x).toBeCloseTo(contentBounds.x, 0);
  expect(tableBounds.width).toBeCloseTo(contentBounds.width, 0);
  const toolbar = manager.locator(".mt-file-manager-toolbar");
  async function checkActionIcons(compact) {
    for (const name of ["新建文件夹", "上传"]) {
      const button = toolbar.getByRole("button", { name, exact: true });
      await expect(button).toHaveText(compact ? "" : name);
      const icon = button.locator("svg");
      await expect(icon).toHaveCSS("width", "14px");
      await expect(icon).toHaveCSS("height", "14px");
    }
  }
  await checkActionIcons(false);
  await expect(manager.getByRole("tree")).toBeVisible();
  await expect(manager.getByRole("separator")).toBeVisible();
  await expect(
    manager.locator(".mt-input-search").getByRole("searchbox"),
  ).toBeVisible();
  await manager.getByRole("searchbox").fill("预算");
  await expect(
    manager.getByRole("button", { name: "预算表.xlsx", exact: true }),
  ).toBeVisible();
  await expect(
    manager.getByRole("button", { name: "项目计划.pdf", exact: true }),
  ).toHaveCount(0);
  await manager.getByRole("searchbox").fill("");
  await manager
    .getByRole("button", { name: "操作: 预算表.xlsx", exact: true })
    .click();
  await page.getByRole("menuitem", { name: "重命名", exact: true }).click();
  const rename = page.getByRole("dialog", { name: "重命名", exact: true });
  await rename
    .getByRole("textbox", { name: "名称", exact: true })
    .fill("新版预算.xlsx");
  await rename.getByRole("button", { name: "保存", exact: true }).click();
  await expect(
    manager.getByRole("button", { name: "新版预算.xlsx", exact: true }),
  ).toBeVisible();
  const selectedCover = manager.getByRole("checkbox", {
    name: "选择 封面.png",
    exact: true,
  });
  await selectedCover.press("Space");
  await expect(
    manager.getByRole("checkbox", { name: "选择可见项目" }),
  ).toHaveAttribute("aria-checked", "mixed");
  await expect(
    manager.getByRole("row").filter({ hasText: "封面.png" }),
  ).toHaveAttribute("data-selected", "true");
  const mode = manager.getByRole("radiogroup", { name: "文件视图" });
  const listMode = mode.getByRole("radio", { name: "列表视图" });
  const gridMode = mode.getByRole("radio", { name: "网格视图" });
  await expect(listMode).toBeChecked();
  for (const [option, label] of [
    [listMode, "列表视图"],
    [gridMode, "网格视图"],
  ]) {
    await expect(option).toHaveText("");
    await expect(option.locator("svg")).toBeVisible();
    await expect(option.locator("svg")).toHaveAttribute("aria-label", label);
    await expect(option.getByTitle(label)).toBeVisible();
  }
  await listMode.press("ArrowRight");
  await expect(gridMode).toBeChecked();
  await expect(selectedCover).toBeChecked();
  await selectedCover.press("Space");
  const sort = manager.getByRole("combobox", { name: "排序依据" });
  await sort.press("ArrowDown");
  await page.getByRole("option", { name: "名称 · 降序" }).click();
  await expect(sort).toHaveText("名称 · 降序");
  await expect(manager.getByRole("table")).toHaveCount(0);
  const splitter = manager.locator(".mt-file-manager-splitter");
  const splitterWidth = () =>
    splitter.evaluate((el) => el.getBoundingClientRect().width);
  const originalSplitterWidth = await splitterWidth();
  await manager
    .getByRole("button", { name: "封面.png", exact: true })
    .press("Enter");
  await expect(page.getByRole("img", { name: "示例封面" })).toBeVisible();
  expect(await splitterWidth()).toBeCloseTo(originalSplitterWidth);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("img", { name: "示例封面" })).toBeHidden();
  await expect(
    manager.getByRole("button", { name: "封面.png", exact: true }),
  ).toBeFocused();

  await manager
    .getByRole("checkbox", { name: "选择 设计稿", exact: true })
    .press("Space");
  await manager.getByRole("button", { name: "移动", exact: true }).click();
  const move = page.getByRole("dialog", { name: "移动", exact: true });
  const destination = move.getByRole("combobox", { name: "目标文件夹" });
  await destination.press("ArrowDown");
  await expect(
    page.getByRole("option", { name: "设计稿", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("option", { name: "需求文档", exact: true }).click();
  await move.getByRole("button", { name: "移动", exact: true }).click();
  await expect(move).toBeHidden();
  await expect(
    manager.getByRole("button", { name: "设计稿", exact: true }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "窄容器演示", exact: true }).click();
  await expect(manager).toHaveAttribute("data-compact", "");
  await checkActionIcons(true);
  await listMode.click();
  await manager
    .getByRole("button", { name: "目录", exact: true })
    .press("Enter");
  const folders = page.getByRole("dialog", { name: "目录", exact: true });
  await expect(folders.getByRole("tree")).toBeVisible();
  await folders.getByText("需求文档", { exact: true }).click();
  await expect(folders).toBeHidden();
  await expect(
    manager.getByRole("button", { name: "设计稿", exact: true }),
  ).toBeVisible();
  await manager.getByRole("button", { name: "上传", exact: true }).click();
  const upload = page.getByRole("dialog", { name: "上传", exact: true });
  await upload.getByLabel("选择文件").setInputFiles({
    name: "retry-demo.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("dummy"),
  });
  await expect(upload.getByRole("progressbar")).toBeVisible();
  await expect(upload.getByText("模拟上传失败，可重试")).toBeVisible();
  await upload.getByRole("button", { name: "重试", exact: true }).click();
  await expect(upload.getByText("上传成功")).toBeVisible();
  await upload.getByRole("button", { name: "关闭", exact: true }).click();
  await expect(upload).toBeHidden();
  await expect(
    manager.getByText("retry-demo.txt", { exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(manager).toHaveAttribute("data-compact", "");
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  const lockGrid = page.getByRole("checkbox", { name: "仅允许网格视图" });
  await lockGrid.click();
  await expect(manager).toHaveAttribute("data-view", "grid");
  await expect(mode).toHaveCount(0);
  await expect(
    manager.getByRole("combobox", { name: "排序依据" }),
  ).toBeVisible();
  await lockGrid.click();
  await expect(gridMode).toBeChecked();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  assert.deepEqual(errors, []);
  console.log(`FileManager docs regression passed on ${engine}`);
} finally {
  await browser?.close();
  await server.close();
}
