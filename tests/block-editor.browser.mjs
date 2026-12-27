import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium, expect, firefox, webkit } from "@playwright/test";
import { preview } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const docs = fileURLToPath(new URL("../dist/docs/", import.meta.url));
// Targeted validation builds the exact docs once before running this fixture.
// For local runs: npm run build:docs && node tests/block-editor.browser.mjs.
const assetsDir = new URL("../dist/docs/assets/", import.meta.url);
const files = await readdir(assetsDir);
const editorScripts = files.filter((name) =>
  /^block-editor-(?:example|preview)-.+\.js$/.test(name),
);
assert(editorScripts.some((name) => name.startsWith("block-editor-preview-")));
assert(editorScripts.some((name) => name.startsWith("block-editor-example-")));
// Vite may emit a shared async stylesheet rather than one named after a demo.
const editorStyles = [];
for (const name of files.filter((name) => name.endsWith(".css"))) {
  if ((await readFile(new URL(name, assetsDir), "utf8")).includes("--_mt-editor-frame-border"))
    editorStyles.push(name);
}
assert(editorStyles.length > 0, "the production build contains editor frame styles");
const editorAssets = [...editorScripts, ...editorStyles];
const port = Number(process.env.BLOCK_EDITOR_TEST_PORT || 5247);
const base = `http://127.0.0.1:${port}/mtone/`;
const server = await preview({
  root,
  configFile: false,
  base: "/mtone/",
  build: { outDir: docs },
  preview: { host: "127.0.0.1", port, strictPort: true },
  logLevel: "error",
});
let browser;
try {
  const engine = process.env.BROWSER || "chromium";
  browser = await { chromium, firefox, webkit }[engine].launch({
    headless: true,
    ...(engine === "chromium" && process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const requested = [];
  page.on("request", (request) => requested.push(request.url()));
  const botLogs = [];
  page.on("pageerror", (error) => botLogs.push(error.message));
  await page.goto(base + "#/components/Button", { waitUntil: "networkidle" });
  assert(
    !requested.some((url) => editorAssets.some((name) => url.endsWith(name))),
    "ordinary docs never load editor assets",
  );
  await page.goto(base + "#/components/BlockEditor");
  const playgroundEditor = page.getByRole("textbox", { name: "项目笔记编辑器" });
  await expect(playgroundEditor).toBeVisible();
  const playgroundFrame = page.locator(".mt-block-editor").filter({ has: playgroundEditor });
  await expect(playgroundFrame).toHaveCSS("border-top-width", "1px");
  assert(
    editorStyles.some((name) => requested.some((url) => url.endsWith(name))),
    "the playground requests its production CSS",
  );
  await page.goto(base + "#/components/BlockEditor?section=draft-workflow");
  const editor = page.getByRole("textbox", { name: "发布周记正文" });
  await editor.waitFor();
  await page.getByRole("button", { name: "聚焦正文", exact: true }).click();
  await expect(editor).toBeFocused();
  const usageDemo = page.locator(".mt-block-editor").filter({ has: editor });
  const frameCorner = await editor.evaluate((node) => {
    const frame = node.closest(".mt-block-editor");
    const root = node.closest(".bn-container");
    return {
      inner: getComputedStyle(node).backgroundColor,
      wrapper: getComputedStyle(root).backgroundColor,
      radius: getComputedStyle(node).borderTopRightRadius,
      overflow: getComputedStyle(frame).overflow,
    };
  });
  assert.equal(
    frameCorner.inner,
    "rgba(0, 0, 0, 0)",
    "the inner rectangle cannot paint over the outer radius",
  );
  assert.equal(frameCorner.wrapper, "rgba(0, 0, 0, 0)");
  assert.equal(
    frameCorner.radius,
    "7px",
    "the inset focus outline follows the outer curve",
  );
  assert.equal(
    frameCorner.overflow,
    "visible",
    "menus can still extend beyond the frame",
  );
  const borderless = page.getByRole("switch", { name: "无边框", exact: true });
  const blockHeading = editor.getByRole("heading", { name: "产品发布周记" });
  const blockActions = usageDemo.getByRole("button", { name: "此块的操作", exact: true });
  const measureBlockActions = async () => {
    await blockHeading.hover();
    await expect(blockActions).toBeVisible();
    const [frame, button, heading] = await Promise.all(
      [usageDemo, blockActions, blockHeading].map((node) => node.boundingBox()),
    );
    return { inset: button.x - frame.x, width: button.width, gap: heading.x - button.x - button.width };
  };
  const assertBlockActionsInset = async (inset) => {
    const geometry = await measureBlockActions();
    assert.ok(Math.abs(geometry.inset - inset) < 0.6, JSON.stringify({ expected: inset, ...geometry }));
    return geometry;
  };
  const framedActions = await assertBlockActionsInset(8);
  assert.equal(framedActions.width, 26, "block actions use the compact Button width");
  const frameWidth = () =>
    usageDemo.evaluate((node) => getComputedStyle(node).borderTopWidth);
  assert.equal(await frameWidth(), "1px");
  await borderless.click();
  assert.equal(await frameWidth(), "0px");
  const framelessActions = await assertBlockActionsInset(0);
  assert.equal(framelessActions.width, framedActions.width);
  assert.ok(Math.abs(framelessActions.gap - framedActions.gap) < 0.6);
  await usageDemo.evaluate((node) => { node.style.width = "300px"; });
  await assertBlockActionsInset(0);
  await blockActions.click();
  await expect(page.getByRole("menuitem", { name: "删除块", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await usageDemo.evaluate((node) => { node.style.removeProperty("width"); });
  assert.equal(await editor.getAttribute("contenteditable"), "true");
  await editor.press("Control+Home");
  assert.equal(
    await editor.evaluate((node) => getComputedStyle(node).outlineStyle),
    "none",
    "borderless editor does not draw a focus ring on the document",
  );
  await borderless.click();
  assert.equal(await frameWidth(), "1px");
  await editor.press("Control+Home");
  await expect(editor).toHaveCSS("outline-style", "solid");
  await expect(editor).toHaveCSS("outline-width", "1px");
  const readOnly = page.getByRole("switch", { name: "只读预览", exact: true });
  const frameInlineMetrics = () => editor.evaluate((node) => {
    const frame = node.closest(".mt-block-editor");
    const start = node.querySelector("h1").getBoundingClientRect().left;
    const style = getComputedStyle(node);
    return { start: start - frame.getBoundingClientRect().left, right: style.paddingRight };
  });
  const nestedIndent = async () => {
    const [heading, child] = await Promise.all([
      blockHeading.boundingBox(), editor.getByText("检查对外链接。", { exact: true }).boundingBox(),
    ]);
    return child.x - heading.x;
  };
  const editMetrics = await frameInlineMetrics();
  const editIndent = await nestedIndent();
  assert(editIndent > 0, "a nested block is naturally indented while editing");
  await readOnly.click();
  await expect(editor).toHaveAttribute("contenteditable", "false");
  assert.deepEqual(await frameInlineMetrics(), { start: 8, right: editMetrics.right },
    "framed read-only view keeps only the 8px left inset");
  assert.equal(await nestedIndent(), editIndent, "read-only view preserves nested indentation");
  await blockHeading.hover();
  await expect(blockActions).toHaveCount(0);
  await borderless.click();
  assert.deepEqual(await frameInlineMetrics(), { start: 0, right: editMetrics.right },
    "borderless read-only view has no left inset");
  await usageDemo.evaluate((node) => { node.style.width = "300px"; });
  assert.equal((await frameInlineMetrics()).start, 0, "narrow borderless view uses all left space");
  await borderless.click();
  assert.equal((await frameInlineMetrics()).start, 8, "narrow framed view keeps the same inset");
  await usageDemo.evaluate((node) => { node.style.removeProperty("width"); });
  await readOnly.click();
  await expect(editor).toHaveAttribute("contenteditable", "true");
  assert.deepEqual(await frameInlineMetrics(), editMetrics, "returning to edit restores the action gutter");
  await assertBlockActionsInset(8);
  assert.match(
    await page.locator(".component-import code").textContent(),
    /from "@bixlab\/mtone-blockeditor"/,
  );
  for (const entry of ["example", "preview"]) {
    const matching = editorScripts.filter((name) => name.startsWith(`block-editor-${entry}-`));
    assert(
      matching.some((name) => requested.some((url) => url.endsWith(name))),
      `the ${entry} entry loads on the editor docs`,
    );
  }
  const formatting = usageDemo.locator(".mt-block-editor-toolbar");
  const headingAtLevel = (level) =>
    editor.getByRole("heading", { level, name: "产品发布周记" });
  const selectHeadingStart = async (level) => {
    // A block type change replaces the heading and can scroll the previous
    // selection. Center the new anchor after placing the caret so the
    // floating toolbar doesn't flip at the sticky header during a click.
    const heading = headingAtLevel(level);
    await expect(heading).toBeVisible();
    await heading.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await heading.click();
    await editor.press("Home");
    // Do not let Playwright click a closing snapshot from the previous selection.
    await expect(formatting).toHaveCount(0);
    await expect.poll(() => editor.evaluate((node) =>
      node.ownerDocument.getSelection()?.isCollapsed,
    )).toBe(true);
    await editor.press("Shift+ArrowRight");
    await expect.poll(() => editor.evaluate((node) =>
      node.ownerDocument.getSelection()?.toString(),
    )).toBe("产");
    await expect(formatting).toBeVisible();
  };
  await editor.press("Control+Home");
  await formatting.waitFor({ state: "hidden", timeout: 3000 });
  // Viewport resizing can move the document scroll position without moving the
  // editor within its demo. Measure layout relative to the demo frame instead.
  const bodyOffset = () =>
    editor.evaluate(
      (node) =>
        node.getBoundingClientRect().top -
        node.closest(".mt-block-editor").getBoundingClientRect().top,
    );
  const bodyBefore = await bodyOffset();
  await selectHeadingStart(1);
  async function toolbarRow(expected) {
    const metrics = await formatting
      .getByRole("button")
      .evaluateAll((buttons) =>
        buttons.map((button) => {
          const rect = button.getBoundingClientRect();
          return {
            label: button.getAttribute("aria-label"),
            x: rect.x,
            y: rect.y,
            right: rect.right,
          };
        }),
      );
    assert.deepEqual(
      metrics.map(({ label }) => label),
      expected,
    );
    assert(
      metrics.every(({ y }) => Math.abs(y - metrics[0].y) < 1),
      "format buttons must stay on a single row",
    );
    assert(
      metrics.every(
        ({ x, right }, i) =>
          x >= 0 &&
          right <= page.viewportSize().width &&
          (i === 0 || x >= metrics[i - 1].right),
      ),
      `buttons remain inside the viewport and do not overlap: ${JSON.stringify(metrics)}`,
    );
  }
  await toolbarRow([
    "块类型",
    "粗体",
    "斜体",
    "下划线",
    "删除线",
    "行内代码",
    "左对齐",
    "居中",
    "右对齐",
    "颜色",
    "增加缩进",
    "减少缩进",
    "链接",
    "更多格式",
  ]);
  const typeButton = formatting.getByRole("button", { name: "块类型" });
  assert.match(await typeButton.textContent(), /一级标题/);
  await typeButton.click();
  await usageDemo
    .getByRole("menuitem", { name: "二级标题", exact: true })
    .click();
  await selectHeadingStart(2);
  await expect(typeButton).toHaveText(/二级标题/);
  await typeButton.click();
  await usageDemo
    .getByRole("menuitem", { name: "一级标题", exact: true })
    .click();
  await selectHeadingStart(1);
  const center = formatting.getByRole("button", { name: "居中" });
  await center.click();
  assert.equal(await center.getAttribute("aria-pressed"), "true");
  await formatting.getByRole("button", { name: "左对齐" }).click();
  await formatting.getByRole("button", { name: "颜色", exact: true }).click();
  const palette = usageDemo.getByRole("menu", { name: "文字色和背景色" });
  await palette.waitFor({ timeout: 3000 });
  const textColors = palette.getByRole("group", {
    name: "文字色",
    exact: true,
  });
  const backgroundColors = palette.getByRole("group", {
    name: "背景色",
    exact: true,
  });
  assert.equal(
    await textColors
      .getByRole("menuitemradio", { name: "默认", exact: true })
      .getAttribute("aria-checked"),
    "true",
  );
  assert.equal(
    await backgroundColors
      .getByRole("menuitemradio", { name: "默认", exact: true })
      .getAttribute("aria-checked"),
    "true",
  );
  await formatting.getByRole("button", { name: "颜色", exact: true }).click();
  await page.setViewportSize({ width: 360, height: 800 });
  // Resizing can move the selection above the sticky docs header. Re-anchor
  // a real selection before asking for the floating toolbar.
  await selectHeadingStart(1);
  const historyButton = formatting.getByRole("button", {
    name: "更多格式",
    exact: true,
  });
  const history = usageDemo.getByRole("menu", { name: "编辑历史" });
  const track = formatting.locator(".mt-block-editor-toolbar-track");
  assert(await track.evaluate((node) => node.scrollWidth > node.clientWidth));
  await historyButton.click();
  assert.deepEqual(await history.getByRole("menuitem").allTextContents(), [
    "撤销",
    "重做",
  ]);
  assert.equal(
    await usageDemo.locator(".mt-block-editor-toolbar-options").count(),
    0,
  );
  await historyButton.click();
  await history.waitFor({ state: "hidden" });
  // Use a short viewport to force vertical overflow, not just a narrow toolbar.
  await page.setViewportSize({ width: 360, height: 420 });
  await selectHeadingStart(1);
  const colorButton = formatting.getByRole("button", {
    name: "颜色",
    exact: true,
  });
  await colorButton.click();
  await palette.waitFor();
  const menuFrame = palette.locator("..");
  const colorBounds = await menuFrame.boundingBox();
  assert(colorBounds.x >= 0 && colorBounds.x + colorBounds.width <= 360);
  await expect.poll(() => menuFrame.evaluate((node) =>
    node.scrollHeight > node.clientHeight,
  )).toBe(true);
  await palette.press("Escape");
  await palette.waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await editor.press("Control+Home");
  await editor.press("Shift+End");
  await formatting.waitFor({ state: "visible" });
  const selection = await editor.evaluate((element) => {
    const range = element.ownerDocument.getSelection().getRangeAt(0);
    const { x, y, width, height } = range.getBoundingClientRect();
    return { x, y, width, height };
  });
  const toolbar = await formatting.boundingBox();
  const bodyAfter = await bodyOffset();
  assert(
    selection.width > 0 &&
      toolbar.x < selection.x + selection.width &&
      toolbar.x + toolbar.width > selection.x &&
      (Math.abs(toolbar.y + toolbar.height - selection.y) < 28 ||
        Math.abs(toolbar.y - (selection.y + selection.height)) < 28),
    "toolbar floats next to the selected text",
  );
  assert.equal(
    bodyAfter,
    bodyBefore,
    "selection does not shift editor content",
  );
  await formatting.getByRole("button", { name: "粗体", exact: true }).click();
  assert.equal(await editor.locator("h1 strong").textContent(), "产品发布周记");
  await colorButton.click();
  await textColors
    .getByRole("menuitemradio", { name: "蓝色", exact: true })
    .click();
  const blueText = editor.locator(
    'h1 [data-style-type="textColor"][data-value="blue"]',
  );
  assert.equal(
    await blueText.textContent(),
    "产品发布周记",
    "choosing a color preserves the selected range",
  );
  await colorButton.press("ArrowDown");
  await palette.waitFor();
  assert.equal(
    await textColors
      .getByRole("menuitemradio", { name: "蓝色", exact: true })
      .getAttribute("aria-checked"),
    "true",
  );
  await palette.press("ArrowDown");
  assert(
    await palette.evaluate((node) =>
      node.contains(node.ownerDocument.activeElement),
    ),
  );
  await backgroundColors
    .getByRole("menuitemradio", { name: "橙色", exact: true })
    .click();
  const orangeText = editor.locator(
    'h1 [data-style-type="backgroundColor"][data-value="orange"]',
  );
  assert.equal(await orangeText.textContent(), "产品发布周记");
  await colorButton.click();
  await backgroundColors
    .getByRole("menuitemradio", { name: "默认", exact: true })
    .click();
  assert.equal(await orangeText.count(), 0);
  assert.equal(
    await blueText.textContent(),
    "产品发布周记",
    "clearing background leaves text color",
  );
  await historyButton.click();
  await history.getByRole("menuitem", { name: "撤销", exact: true }).click();
  assert.equal(await orangeText.textContent(), "产品发布周记");
  await editor.press("Control+Home");
  await editor.press("Shift+End");
  await historyButton.click();
  await history.getByRole("menuitem", { name: "重做", exact: true }).click();
  assert.equal(await orangeText.count(), 0);
  await editor.press("Control+Home");
  await editor.press("Shift+End");
  await usageDemo.getByRole("button", { name: "链接", exact: true }).click();
  const linkAddress = page.getByRole("textbox", { name: "链接地址" });
  await linkAddress.fill("javascript:alert(1)");
  await page.getByRole("button", { name: "应用链接" }).click();
  await usageDemo.getByRole("alert").getByText(/https/).waitFor();
  await linkAddress.fill("https://example.com");
  await page.getByRole("button", { name: "应用链接" }).click();
  assert.equal(
    await editor
      .getByRole("link", { name: "产品发布周记" })
      .getAttribute("href"),
    "https://example.com/",
  );
  assert.equal(
    await editor.locator("h1 strong").textContent(),
    "产品发布周记",
    "link preserves prior inline formatting",
  );
  await editor.press("ArrowRight");
  await formatting.waitFor({ state: "hidden", timeout: 3000 });
  await page.getByRole("button", { name: "保留当前草稿" }).click();
  await page.getByRole("switch", { name: "只读预览", exact: true }).click();
  assert.equal(await editor.getAttribute("contenteditable"), "false");
  assert.equal(
    await usageDemo.getByRole("button", { name: "粗体", exact: true }).count(),
    0,
  );
  await page.getByRole("button", { name: "打开草稿快照" }).click();
  const dialog = page.getByRole("dialog", { name: "草稿快照" });
  const draft = dialog.getByRole("textbox", { name: "草稿正文" });
  assert.equal(
    await draft.getByRole("link", { name: "产品发布周记" }).count(),
    1,
    "saved JSON remounts with the link",
  );
  await draft.press("Control+End");
  await draft.press("Enter");
  await draft.press("/");
  const suggestions = dialog.getByRole("listbox", { name: "插入块" });
  await suggestions.waitFor();
  const active = await draft.getAttribute("aria-activedescendant");
  assert(
    active && (await suggestions.locator(`[id="${active}"]`).count()) === 1,
    "active option references rendered DOM",
  );
  await draft.press("Escape");
  await suggestions.waitFor({ state: "hidden" });
  assert(await dialog.isVisible(), "Escape closes suggestions first");
  await draft.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  const formats = page.getByRole("textbox", { name: "格式示例正文" });
  const formatDemo = page.locator(".mt-block-editor").filter({ has: formats });
  await formats.waitFor();
  const inlineCode = formats.locator("code").filter({ hasText: /^npm run build$/ });
  await inlineCode.waitFor({ state: "visible" });
  const codeFont = (node) => node.evaluate((element) => getComputedStyle(element).fontFamily);
  const initialSource = formats.locator(".mt-block-editor-code-source pre > code");
  const monoFont = await codeFont(initialSource);
  assert.match(monoFont, /ui-monospace.*Consolas/);
  assert.equal(await codeFont(inlineCode), monoFont, "editable inline code and code block share the font stack");
  const inlineSize = await inlineCode.evaluate((element) => ({
    code: getComputedStyle(element).fontSize,
    text: getComputedStyle(element.closest("p")).fontSize,
  }));
  assert.equal(inlineSize.code, inlineSize.text, "inline code keeps the paragraph font size");
  const table = formats.getByRole("table");
  const tableTools = formatDemo.getByRole("group", { name: "表格操作" });
  await tableTools.waitFor({ state: "hidden", timeout: 3000 });
  assert.equal(
    await formatDemo.locator(".mt-block-editor-insert").count(),
    0,
    "no persistent insert footer",
  );
  await table.getByRole("cell", { name: "文档" }).click();
  const tableBox = await table.boundingBox();
  await tableTools.waitFor({ state: "visible" });
  const toolsBox = await tableTools.boundingBox();
  assert(
    toolsBox &&
      (Math.abs(toolsBox.y + toolsBox.height - tableBox.y) < 36 ||
        Math.abs(toolsBox.y - (tableBox.y + tableBox.height)) < 36),
    "table actions float next to the selected table",
  );
  const rowActions = tableTools.getByRole("button", { name: "行操作", exact: true });
  const columnActions = tableTools.getByRole("button", { name: "列操作", exact: true });
  const command = async (trigger, name) => {
    await trigger.click();
    await tableTools.getByRole("menuitem", { name, exact: true }).click();
    await expect(tableTools.getByRole("menu")).toHaveCount(0);
  };
  const body = table.getByRole("cell", { name: "文档", exact: true });
  const header = table.getByRole("columnheader", { name: "检查项", exact: true });
  const placeCaret = async (cell) => {
    await cell.click();
    // A scripted caret isolates the toolbar from browser-specific click and
    // multi-click heuristics after ProseMirror has rebuilt a row.
    await cell.evaluate((node) => {
      const paragraph = node.querySelector("p");
      const selection = node.ownerDocument.getSelection();
      const target = paragraph.firstChild?.nodeType === Node.TEXT_NODE
        ? paragraph.firstChild : paragraph;
      selection.collapse(target, 0);
    });
    await expect.poll(() => cell.evaluate((node) => {
      const selection = node.ownerDocument.getSelection();
      return selection?.isCollapsed && node.contains(selection.anchorNode);
    })).toBe(true);
    await expect(tableTools).toBeVisible();
  };
  await command(rowActions, "向下添加行");
  await expect(table.getByRole("row")).toHaveCount(3);
  await placeCaret(body);
  await command(columnActions, "向右添加列");
  await expect(table.getByRole("row").first().locator("th")).toHaveCount(3);
  await tableTools.getByRole("button", { name: "表头行", exact: true }).click();
  await expect(table.getByRole("row").first().locator("th")).toHaveCount(0);
  await tableTools.getByRole("button", { name: "表头行", exact: true }).click();
  await expect(table.getByRole("row").first().locator("th")).toHaveCount(3);

  await placeCaret(body);
  await header.hover(); // Commands use the selected cell, never the hovered cell.
  await expect(formatDemo.locator(".mt-block-editor-table-grip")).toHaveCount(0);
  await expect(formatDemo.getByRole("button", { name: "行操作", exact: true })).toHaveCount(1);
  await expect(formatDemo.getByRole("button", { name: "列操作", exact: true })).toHaveCount(1);
  await command(rowActions, "上移行");
  await expect(table.getByRole("row").first()).toContainText("文档");
  await placeCaret(table.getByRole("columnheader", { name: "文档", exact: true }));
  await command(rowActions, "下移行");
  await expect(table.getByRole("row").nth(1)).toContainText("文档");
  await placeCaret(header);
  await command(columnActions, "右移列");
  await expect(table.getByRole("row").first().locator("th")).toHaveText(["", "检查项", "状态"]);
  await placeCaret(header);
  await command(columnActions, "左移列");
  await expect(table.getByRole("row").first().locator("th").first()).toHaveText("检查项");

  await placeCaret(header);
  await columnActions.focus();
  await columnActions.press("ArrowDown");
  await expect(tableTools.getByRole("menuitem", { name: "左移列" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(tableTools).toBeVisible();
  await expect(tableTools.getByRole("menu")).toHaveCount(0);
  await placeCaret(body);
  await command(rowActions, "向上添加行");
  await expect(table.getByRole("row")).toHaveCount(4);
  await expect(table.getByRole("row").nth(1)).not.toContainText("文档");
  await placeCaret(body);
  await command(columnActions, "向左添加列");
  await expect(table.getByRole("row").first().locator("th")).toHaveCount(4);
  await placeCaret(body);
  await command(columnActions, "删除列");
  await expect(table.getByRole("row").first().locator("th")).toHaveCount(3);
  await placeCaret(table.getByRole("cell", { name: "已更新", exact: true }));
  await command(rowActions, "删除行");
  await expect(table.getByRole("row")).toHaveCount(3);
  await expect(table.getByRole("cell", { name: "已更新", exact: true })).toHaveCount(0);

  const bottomRight = table.getByRole("row").last().getByRole("cell").last();
  await table.getByRole("row").first().locator("th").first().hover();
  await bottomRight.hover();
  const appendRow = formatDemo.getByRole("button", { name: "在表格底部添加行" });
  const appendColumn = formatDemo.getByRole("button", { name: "在表格右侧添加列" });
  const currentTableBox = await table.boundingBox();
  const bottomStripBox = await appendRow.boundingBox();
  const rightStripBox = await appendColumn.boundingBox();
  assert(bottomStripBox && bottomStripBox.width >= currentTableBox.width - 2);
  assert(rightStripBox && rightStripBox.height >= currentTableBox.height - 2);
  await appendRow.click();
  await expect(table.getByRole("row")).toHaveCount(4);
  await bottomRight.hover();
  await appendColumn.click();
  await expect(table.getByRole("row").first().locator("th")).toHaveCount(4);

  const codeSource = formats.locator(".mt-block-editor-code-source code");
  const keyword = codeSource.locator(".shiki").filter({ hasText: /^const$/ });
  await keyword.waitFor({ state: "visible", timeout: 5000 });
  assert.match(
    await codeSource.evaluate((code) => getComputedStyle(code).fontFamily),
    /monospace/,
    "editable source uses the same monospace family as the code preview",
  );
  const keywordColors = [];
  const sourceSurfaces = [];
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    const colors = await codeSource.evaluate((code) => {
      const pre = code.closest("pre");
      const frame = code.closest('[data-content-type="codeBlock"]');
      const luminance = (color) => {
        const channels = color
          .match(/\d+(?:\.\d+)?/g)
          .slice(0, 3)
          .map((value) => {
            const s = Number(value) / 255;
            return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
          });
        return (
          channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
        );
      };
      const text = getComputedStyle(code).color;
      const surface = getComputedStyle(pre).backgroundColor;
      const frameSurface = getComputedStyle(frame).backgroundColor;
      const levels = [luminance(text), luminance(surface)].sort(
        (a, b) => b - a,
      );
      return {
        text,
        surface,
        frameSurface,
        contrast: (levels[0] + 0.05) / (levels[1] + 0.05),
      };
    });
    assert(
      colors.contrast >= 4.5,
      `${colorScheme} editable code needs readable text: ${JSON.stringify(colors)}`,
    );
    assert.equal(
      colors.frameSurface,
      "rgba(0, 0, 0, 0)",
      `${colorScheme} editable code must not show BlockNote's outer dark bands`,
    );
    sourceSurfaces.push(colors.surface);
    const tokenColor = await keyword.evaluate(
      (token) => getComputedStyle(token).color,
    );
    assert.notEqual(
      tokenColor,
      colors.text,
      `${colorScheme} keywords have distinct syntax color`,
    );
    keywordColors.push(tokenColor);
  }
  assert.notEqual(...sourceSurfaces, "editable code follows the current theme");
  assert.notEqual(...keywordColors, "syntax color follows the current theme");
  await page.emulateMedia({ colorScheme: "light" });
  const previousCode = await codeSource.textContent();
  await codeSource.click();
  await page.keyboard.press("End");
  await page.keyboard.insertText(" // test edit");
  assert.match(await codeSource.textContent(), /test edit/);
  await page.keyboard.press("Control+z");
  assert.equal(await codeSource.textContent(), previousCode);
  await keyword.waitFor({ state: "visible" });
  const languageSelect = formatDemo.getByRole("combobox", { name: "代码语言" });
  await languageSelect.click();
  await page.getByRole("option", { name: "纯文本", exact: true }).click();
  await keyword.waitFor({ state: "hidden" });
  await codeSource.click();
  await languageSelect.click();
  await page.getByRole("option", { name: "JavaScript", exact: true }).click();
  await keyword.waitFor({ state: "visible" });
  await formatDemo
    .getByRole("button", { name: "高亮预览", exact: true })
    .click();
  const preview = formats.locator(
    ".mt-block-editor-code-preview .mt-typography-code-block",
  );
  assert.equal(
    await formatDemo
      .getByRole("button", { name: "高亮预览", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(
    await formats.locator(".mt-block-editor-code[data-preview]").count(),
    1,
    "the selected code node retains its preview state",
  );
  await preview.waitFor({ state: "visible", timeout: 8_000 });
  assert.match(await preview.textContent(), /const release/);
  await preview.locator(".mt-code-token").first().waitFor();
  assert.equal(await codeFont(preview.locator("code")), monoFont, "the editor's highlighted preview uses the same font");
  await formatDemo
    .getByRole("button", { name: "高亮预览", exact: true })
    .click();
  await preview.waitFor({ state: "hidden" });
  const fold = formats.locator(".bn-toggle-button");
  assert.equal(await fold.getAttribute("aria-expanded"), "false");
  await fold.click();
  assert.equal(await fold.getAttribute("aria-expanded"), "true");
  await formats
    .getByText("文档与构建产物已经核对。")
    .waitFor({ state: "visible" });
  const image = formats.getByRole("img", { name: "草稿、审核、发布的流程图" });
  await image.waitFor();
  const imageFigure = image.locator("xpath=ancestor::figure[1]");
  assert.equal(await imageFigure.locator("figcaption").count(), 0);
  await image.hover();
  await page.getByRole("tooltip").filter({ hasText: "发布流程" }).waitFor();
  await image.click();
  const editImage = formatDemo.getByRole("button", {
    name: "编辑图片",
    exact: true,
  });
  await editImage.waitFor({ state: "visible", timeout: 3000 });
  await editImage.click();
  await formatDemo.getByRole("textbox", { name: "图片说明" }).waitFor();
  await formatDemo.getByRole("button", { name: "取消", exact: true }).click();
  const heading = formats.getByRole("heading", { name: "提交前检查" });
  await heading.hover();
  await formatDemo
    .getByRole("button", { name: "此块的操作", exact: true })
    .waitFor({ state: "visible" });
  assert.equal(
    await formatDemo
      .getByRole("button", { name: "添加块", exact: true })
      .count(),
    0,
    "hovering a block must not show a left-side add button",
  );
  await heading.click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.press("/");
  await page.getByRole("option", { name: "图片", exact: true }).click();
  await formatDemo
    .getByRole("textbox", { name: "图片地址" })
    .fill("javascript:alert(1)");
  await formatDemo.getByRole("button", { name: "应用图片" }).click();
  await formatDemo.getByRole("alert").getByText(/HTTP/).waitFor();
  await formatDemo.getByRole("button", { name: "取消", exact: true }).click();
  await page.getByRole("switch", { name: "仅阅读" }).click();
  await preview.waitFor({ state: "visible" });
  assert.equal(await codeFont(inlineCode), monoFont, "read-only inline code uses the shared font");
  assert.equal(await codeFont(preview.locator("code")), monoFont, "read-only highlighted code uses the shared font");
  await formats
    .locator(".mt-block-editor-code-source")
    .waitFor({ state: "hidden" });
  const media = page.getByRole("textbox", { name: "媒体块示例正文" });
  const mediaDemo = page.locator(".mt-block-editor").filter({ has: media });
  const video = media.locator("video");
  const audio = media.locator("audio");
  const sampleFile = media.getByRole("link", { name: "发布清单.txt" });
  await video.waitFor();
  assert.equal(await video.getAttribute("controls"), "");
  for (const url of [
    await video.getAttribute("src"),
    await audio.getAttribute("src"),
    await sampleFile.getAttribute("href"),
  ]) {
    assert(url?.startsWith(base + "block-editor-media/"));
    assert((await page.request.get(url)).ok());
  }
  const fileRow = await sampleFile.evaluate((node) => {
    const style = getComputedStyle(node);
    const block = node.closest(".bn-block-content");
    return {
      width: node.getBoundingClientRect().width,
      blockWidth: block.getBoundingClientRect().width,
      minHeight: style.minHeight,
      background: style.backgroundColor,
      display: style.display,
      name: node.querySelector("span")?.textContent,
      nameInk: getComputedStyle(node.querySelector("span")).color,
      iconInk: getComputedStyle(node.querySelector("svg")).color,
    };
  });
  assert(
    Math.abs(fileRow.blockWidth - fileRow.width) <= 2,
    "attachment uses the available width",
  );
  assert.equal(fileRow.minHeight, "32px");
  assert.notEqual(fileRow.background, "rgba(0, 0, 0, 0)");
  assert.equal(fileRow.display, "flex");
  assert.equal(fileRow.name, "发布清单.txt");
  assert.notEqual(fileRow.nameInk, fileRow.iconInk, "the filename leads the decorative glyph");
  assert.equal(await media.locator("figcaption").count(), 0);
  const fileFigure = media.locator('figure[data-kind="file"]').first();
  await sampleFile.hover();
  await page.getByRole("tooltip").filter({ hasText: "文本附件" }).waitFor();
  await fileFigure.press("Enter");
  const selectedFile = media
    .locator(".ProseMirror-selectednode")
    .locator('figure[data-kind="file"]');
  await selectedFile.waitFor({ timeout: 3000 });
  const selectionRing = await selectedFile.evaluate((node) => {
    const style = getComputedStyle(node, "::after");
    const probe = document.createElement("span");
    probe.style.color = style.getPropertyValue("--mt-focus");
    document.body.append(probe);
    const token = getComputedStyle(probe).color;
    probe.remove();
    return {
      outline: style.outlineWidth,
      outlineStyle: style.outlineStyle,
      outlineColor: style.outlineColor,
      token,
      shadow: style.boxShadow,
    };
  });
  assert.equal(selectionRing.shadow, "none", "no thick BlockNote focus shadow");
  assert.equal(selectionRing.outline, "1px");
  assert.equal(selectionRing.outlineStyle, "solid");
  assert.equal(selectionRing.outlineColor, selectionRing.token);
  await sampleFile.focus();
  await sampleFile.press("Shift+Tab");
  await page.keyboard.press("Tab");
  assert(await sampleFile.evaluate((node) => node.matches(":focus-visible")));
  await page.getByRole("tooltip").filter({ hasText: "文本附件" }).waitFor();
  const linkRing = await sampleFile.evaluate((node) => {
    const style = getComputedStyle(node);
    return [style.outlineWidth, style.outlineStyle];
  });
  assert.deepEqual(
    linkRing,
    ["1px", "solid"],
    "the focused file link remains visible",
  );
  const videoFigure = media.locator('figure[data-kind="video"]').first();
  await videoFigure.hover();
  await page.getByRole("tooltip").filter({ hasText: "两秒测试画面" }).waitFor();
  await videoFigure.press("Enter");
  await mediaDemo.getByRole("button", { name: "编辑媒体" }).click();
  await mediaDemo.getByRole("tab", { name: "上传", exact: true }).waitFor();
  await mediaDemo
    .locator("label")
    .getByText("视频地址", { exact: true })
    .waitFor();
  await mediaDemo
    .locator("label")
    .getByText("视频宽度（%）", { exact: true })
    .waitFor();
  await mediaDemo.getByRole("spinbutton", { name: "视频宽度（%）" }).fill("50");
  await mediaDemo.getByRole("button", { name: "应用视频" }).click();
  assert.equal(
    await video.evaluate((node) => node.closest("figure").style.width),
    "50%",
  );

  await media.getByText("在此输入 / 插入更多内容。", { exact: true }).click();
  await media.press("End");
  await media.press("Enter");
  await media.press("/");
  await page.getByRole("option", { name: "附件", exact: true }).click();
  await mediaDemo
    .getByRole("button", { name: "选择文件", exact: true })
    .waitFor();
  await mediaDemo.getByRole("tab", { name: "嵌入链接" }).click();
  await mediaDemo
    .locator("label")
    .getByText("附件名称", { exact: true })
    .waitFor();
  await mediaDemo
    .locator("label")
    .getByText("附件说明", { exact: true })
    .waitFor();
  const fileURL = mediaDemo.getByRole("textbox", { name: "附件地址" });
  await fileURL.fill("data:text/html,invalid");
  await fileURL.press("Enter");
  await mediaDemo.getByRole("alert").getByText(/HTTP/).waitFor();
  await fileURL.fill(base + "block-editor-media/release-notes.txt");
  await mediaDemo.getByRole("textbox", { name: "附件名称" }).fill("新增附件");
  await mediaDemo.getByRole("button", { name: "应用附件" }).click();
  const insertedFile = media.getByRole("link", { name: "新增附件" });
  await insertedFile.waitFor();
  await page.getByRole("switch", { name: "媒体只读预览" }).click();
  assert.equal(await media.getAttribute("contenteditable"), "false");
  await insertedFile.waitFor();
  assert.equal(
    await mediaDemo.getByRole("button", { name: "编辑媒体" }).count(),
    0,
  );
  await media.locator('figure[data-kind="audio"]').first().hover();
  await page.getByRole("tooltip").filter({ hasText: "发布提示音" }).waitFor();
  const play = media.getByRole("button", { name: "播放音频", exact: true });
  await play.waitFor({ timeout: 3000 });
  assert.equal(await audio.getAttribute("controls"), null);
  const seek = media.getByRole("slider", { name: "播放进度", exact: true });
  await seek.waitFor();
  await media.getByRole("button", { name: "播放倍速", exact: true }).click();
  await page.getByRole("button", { name: "0.5×", exact: true }).click();
  assert.equal(await audio.evaluate((el) => el.playbackRate), 0.5);
  await page.keyboard.press("Escape");
  await seek.press("End");
  assert(await audio.evaluate((el) => el.currentTime > el.duration * 0.9));
  await seek.press("Home");
  const timeline = await seek.boundingBox();
  assert(timeline && timeline.width > 100);
  await page.mouse.move(timeline.x + 6, timeline.y + timeline.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    timeline.x + timeline.width / 2,
    timeline.y + timeline.height / 2,
    { steps: 8 },
  );
  await page.mouse.up();
  assert(
    await audio.evaluate(
      (el) =>
        el.currentTime > el.duration * 0.35 &&
        el.currentTime < el.duration * 0.65,
    ),
  );
  await seek.press("Home");
  await play.click();
  const pause = media.getByRole("button", { name: "暂停音频", exact: true });
  await pause.waitFor();
  await pause.click();
  assert(await audio.evaluate((el) => el.paused));
  const player = media.locator(".mt-block-editor-audio");
  await player.evaluate((el) => {
    el.style.inlineSize = "300px";
  });
  await media.getByRole("button", { name: "更多音频选项" }).click();
  await page.getByRole("button", { name: "静音", exact: true }).click();
  assert(await audio.evaluate((el) => el.muted));
  const volume = page.getByRole("slider", { name: "音量", exact: true });
  await volume.and(page.locator('[aria-valuetext="0%"]')).waitFor();
  await volume.press("End");
  assert.deepEqual(await audio.evaluate((el) => [el.volume, el.muted]), [
    1,
    false,
  ]);
  await page.keyboard.press("Escape");
  await player.evaluate((el) => {
    el.style.inlineSize = "";
  });
  await page.goto(base + "#/components/BlockEditor?section=interactive");
  const fillBody = page.getByRole("textbox", { name: "项目笔记编辑器" });
  const playground = page.locator('[data-playground="BlockEditor"]');
  const fillHost = playground.locator(".mt-block-editor").filter({ has: fillBody }).locator("..");
  const setFill = async () => {
    await playground.getByRole("button", { name: "更多设置" }).click();
    await page.getByRole("switch", { name: "填满容器", exact: true }).click();
    await page.keyboard.press("Escape");
  };
  await fillBody.waitFor();
  await fillHost.evaluate((node) => { node.style.height = "22rem"; });
  const editorHeights = () =>
    fillBody.evaluate((node) => {
      const frame = node.closest(".mt-block-editor");
      return {
        body: node.getBoundingClientRect().height,
        frame: frame.getBoundingClientRect().height,
        host: frame.parentElement.getBoundingClientRect().height,
      };
    });
  const normal = await editorHeights();
  assert(normal.body < normal.host);
  await setFill();
  const filled = await editorHeights();
  assert(
    Math.abs(filled.body + 2 - filled.host) < 1,
    "the editable body fills the fixed parent",
  );
  assert(Math.abs(filled.frame - filled.host) < 1);
  await fillHost.evaluate((node) => {
    node.style.height = "auto";
  });
  const automatic = await editorHeights();
  assert(
    Math.abs(automatic.body - normal.body) < 1,
    `an auto-height parent keeps the normal content minimum: ${JSON.stringify({ normal, filled, automatic })}`,
  );
  await fillHost.evaluate((node) => {
    node.style.height = "22rem";
  });
  await fillBody.press("Control+End");
  for (let index = 0; index < 20; index++) {
    await fillBody.press("Enter");
    await page.keyboard.insertText("新增内容");
  }
  const grown = await editorHeights();
  assert(
    grown.frame > grown.host + 50 && grown.body > grown.host + 50,
    "long content grows instead of being clipped",
  );
  // Give this independent upload scenario a fresh editor rather than carrying
  // over the tall, actively edited fill-height demo and its selection/scroll.
  await page.goto("about:blank");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const uploadViewport = page.viewportSize();
  await page.setViewportSize({ width: 1280, height: 420 });
  await page.goto(base + "#/components/BlockEditor?section=upload");
  await expect(page.locator("#upload")).toBeFocused();
  const uploadBody = page.getByRole("textbox", { name: "上传示例正文" });
  const uploadEditor = page
    .locator(".mt-block-editor")
    .filter({ has: uploadBody });
  await uploadBody.press("End");
  await uploadBody.press("Enter");
  // The new block sits in the middle of a short viewport: neither side has
  // room for the entire attachment form without shifting the popup.
  await uploadBody.evaluate(() => {
    const block = window.getSelection()?.anchorNode?.parentElement?.closest(".bn-block-outer");
    if (!block) throw new Error("Missing attachment insertion block");
    block.scrollIntoView({ block: "center", behavior: "instant" });
  });
  await uploadBody.press("/");
  await page.keyboard.insertText("附件");
  await expect(page.getByRole("option", { name: "附件", exact: true })).toBeVisible();
  await uploadBody.press("Enter");
  const fileSettings = uploadEditor.getByRole("group", { name: "附件设置" });
  await expect(fileSettings.getByRole("tabpanel", { name: "上传", exact: true })).toBeVisible();
  await expect(fileSettings).toBeInViewport({ ratio: 0.99 });
  await fileSettings.getByRole("tab", { name: "嵌入链接" }).click();
  const embedPanel = fileSettings.getByRole("tabpanel", { name: "嵌入链接", exact: true });
  await expect(embedPanel.getByRole("textbox", { name: "附件地址" })).toBeVisible();
  const uploadTab = fileSettings.getByRole("tab", { name: "上传", exact: true });
  await uploadTab.click();
  await expect(uploadTab).toHaveAttribute("aria-selected", "true");
  await expect(embedPanel).toBeHidden();
  // Keep the actual activation and native chooser event. In particular this
  // must not call setInputFiles directly on the editor's hidden input.
  const chooser = await (async () => {
    const uploadPanel = fileSettings.getByRole("tabpanel", { name: "上传", exact: true });
    await expect(uploadPanel).toBeVisible();
    await expect(uploadPanel.locator('input[type="file"][aria-label="本地文件"]')).toBeAttached();
    const choose = uploadPanel.getByRole("button", { name: "选择文件", exact: true });
    await choose.scrollIntoViewIfNeeded();
    const [event] = await Promise.all([
      page.waitForEvent("filechooser", {
        predicate: async (event) => (await event.element().getAttribute("aria-label")) === "本地文件",
      }),
      choose.click(),
    ]);
    return event;
  })().catch(async (error) => {
    const state = await page.evaluate(() => {
      const form = document.querySelector('.mt-block-editor-media-form[aria-label="附件设置"]');
      return {
        active: document.activeElement?.getAttribute("aria-label"),
        form: form?.getBoundingClientRect().toJSON(),
        tabs: Array.from(form?.querySelectorAll('[role="tab"], [role="tabpanel"]') ?? [], (node) => ({
          role: node.getAttribute("role"),
          id: node.id,
          controls: node.getAttribute("aria-controls"),
          visibility: getComputedStyle(node).visibility,
          label: node.getAttribute("aria-labelledby") ?? node.textContent?.trim().slice(0, 50),
          selected: node.getAttribute("aria-selected"),
          hidden: node.hidden,
          rect: node.getBoundingClientRect().toJSON(),
        })),
        fileInputs: form?.querySelectorAll('input[type="file"]').length,
      };
    });
    throw new Error(`Attachment picker did not open with state ${JSON.stringify(state)}`, { cause: error });
  });
  await chooser.setFiles({
    name: "changelog.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Browser smoke test"),
  });
  await fileSettings.getByText("changelog.txt", { exact: true }).waitFor();
  await fileSettings
    .getByRole("button", { name: "上传并应用", exact: true })
    .click();
  await fileSettings.getByRole("status").getByText("正在上传…").waitFor();
  const attachment = uploadBody.getByRole("link", { name: "changelog.txt" });
  await attachment.waitFor();
  assert.equal(
    await attachment.getAttribute("href"),
    base + "block-editor-media/release-notes.txt",
  );
  await fileSettings.waitFor({ state: "hidden" });
  await page.setViewportSize(uploadViewport);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // Feed actual File items through the browser's native clipboard/drop handlers.
  await uploadBody.press("Control+Home");
  await uploadBody.evaluate((element) => {
    const clipboardData = new DataTransfer();
    clipboardData.items.add(new File(["fixture"], "ignored.png", { type: "image/png" }));
    clipboardData.setData("text/plain", "Copied plain text");
    element.dispatchEvent(new ClipboardEvent("paste", {
      clipboardData, bubbles: true, cancelable: true,
    }));
  });
  await expect(uploadBody).toContainText("Copied plain text");
  await expect(uploadBody.locator(".mt-block-editor-image")).toHaveCount(0);

  await uploadBody.evaluate((element) => {
    const clipboardData = new DataTransfer();
    clipboardData.items.add(new File(["fixture"], "screenshot.png", { type: "image/png" }));
    element.dispatchEvent(new ClipboardEvent("paste", {
      clipboardData, bubbles: true, cancelable: true,
    }));
  });
  await expect(uploadBody.locator(".mt-block-editor-image img")).toHaveAttribute(
    "src",
    base + "block-editor-media/publish-flow.svg",
  );

  const dropTarget = uploadBody.getByText(/Copied plain text/);
  await dropTarget.scrollIntoViewIfNeeded();
  await dropTarget.evaluate((element) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(["fixture"], "recording.webm", { type: "video/webm" }));
    const { left, top, height } = element.getBoundingClientRect();
    element.dispatchEvent(new DragEvent("drop", {
      dataTransfer, bubbles: true, cancelable: true,
      clientX: left + 6, clientY: top + height / 2,
    }));
  });
  await expect(uploadBody.locator("video")).toHaveAttribute(
    "src",
    base + "block-editor-media/sample.webm",
  );

  await page.goto(base + "#/components/BlockEditor?section=native-extensions");
  const mentionBody = page.getByRole("textbox", { name: "原生提及示例正文" });
  await page.getByRole("button", { name: "定位到正文末尾" }).click();
  await expect(mentionBody).toBeFocused();
  await mentionBody.pressSequentially("@lin");
  const people = page.getByRole("listbox", { name: "提及对象" });
  await expect(people.getByRole("option", { name: /林晓/ })).toBeVisible();
  const suggestionFloat = page.locator(".mt-block-editor-suggestion-float").filter({ has: people });
  await expect(suggestionFloat).toHaveCSS("transition-duration", "0.12s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(suggestionFloat).toHaveCSS("transition-duration", "0s");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(people.getByRole("option", { name: /周然/ })).toHaveCount(0);
  await mentionBody.press("ArrowDown");
  await mentionBody.press("Enter");
  await expect(mentionBody.locator('[data-mention-id="lin-xiao"]')).toHaveText("@林晓");
  await expect(mentionBody).not.toContainText("@lin");
  await expect(people).toBeHidden();
  await mentionBody.press("End");
  await mentionBody.pressSequentially("@");
  await expect(people.getByRole("option", { name: /周然/ })).toBeVisible();
  await expect(people.locator(".mt-block-editor-option")).toHaveCount(3);
  const mentionGaps = () => people.locator(".mt-block-editor-option").evaluateAll((rows) =>
    rows.slice(1).map((row, index) =>
      row.getBoundingClientRect().top - rows[index].getBoundingClientRect().bottom,
    ),
  );
  assert.deepEqual(await mentionGaps(), [3, 3], "mention rows match NavGroup spacing");
  const override = await page.addStyleTag({ content: ":root { --mt-option-row-gap: 7px; }" });
  assert.deepEqual(await mentionGaps(), [7, 7], "the popup honors the shared token");
  await override.evaluate((node) => node.remove());
  await people.getByRole("option", { name: /周然/ }).click();
  await expect(mentionBody.locator('[data-mention-id="zhou-ran"]')).toHaveText("@周然");
  await page.getByRole("switch", { name: "只读提及预览" }).click();
  await expect(mentionBody).toHaveAttribute("contenteditable", "false");
  await expect(mentionBody.locator('[data-mention-id="lin-xiao"]')).toHaveText("@林晓");
  await page.goto(base + "#/components/BlockEditor?section=custom-blocks");
  const customBody = page.getByRole("textbox", { name: "自定义块示例正文" });
  const customFrame = page.locator(".mt-block-editor").filter({ has: customBody });
  const mode = page.getByRole("switch", { name: "阅览模式", exact: true });
  const viewImage = customBody.getByRole("button", { name: "查看大图：发布流程" });
  await expect(customBody.getByRole("region", { name: "项目 WIKI-01" })).toContainText("整理文档目录");
  await expect(customBody).toHaveAttribute("contenteditable", "false");
  await expect(customFrame).toHaveCSS("border-top-width", "0px");
  await viewImage.focus();
  await viewImage.press("Enter");
  const viewer = page.getByRole("dialog", { name: "图片查看器" });
  await expect(viewer.getByRole("img", { name: "发布流程" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await mode.click();
  await expect(customBody).toHaveAttribute("contenteditable", "true");
  await expect(customFrame).toHaveCSS("border-top-width", "1px");
  await expect(viewImage).toHaveCount(0);
  await expect(customBody.getByRole("img", { name: "发布流程" })).toBeVisible();
  await page.getByRole("button", { name: "插入项目卡片", exact: true }).click();
  const inserted = customBody.getByRole("region", { name: "项目 WIKI-02" });
  await expect(inserted).toContainText("记录本次变更。");
  await mode.click();
  await expect(customBody).toHaveAttribute("contenteditable", "false");
  await expect(inserted).toContainText("记录本次变更。");
  await expect(viewImage).toBeVisible();
  assert.deepEqual(botLogs, []);
  console.log(`Passed BlockEditor targeted browser demo on ${engine}`);
} finally {
  await browser?.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
