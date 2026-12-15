import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  const url = new URL("tests/fixtures/toolbar.html", server.resolvedUrls.local[0]);
  await page.goto(url.href);
  const equalPx = (actual, expected, description) => {
    assert(Math.abs(actual - expected) < 1, `${description}: ${actual} vs ${expected}`);
  };

  for (const [name, width, rtl, gray] of [
    ["Wide light", 680, false, false],
    ["Narrow light", 320, false, true],
    ["Wide dark RTL", 680, true, true],
    ["Narrow dark RTL", 320, true, false],
    ["Auto-width flex row", 608, false, false],
  ]) {
    const toolbar = page.getByRole("group", { name, exact: true });
    await expect(toolbar).toBeVisible();
    const metrics = await toolbar.evaluate((node, isGray) => {
      const box = (target) => (typeof target === "string" ? node.querySelector(target) : target).getBoundingClientRect().toJSON();
      const colorProbe = document.createElement("span");
      colorProbe.style.backgroundColor = isGray ? "var(--mt-subtle)" : "var(--mt-bg)";
      node.append(colorProbe);
      const color = getComputedStyle(node).backgroundColor;
      const expectedColor = getComputedStyle(colorProbe).backgroundColor;
      colorProbe.remove();
      return {
        toolbar: box(node), parent: box(node.parentElement), layout: box(".mt-toolbar-layout"),
        search: box(".mt-toolbar-search"), input: box(".mt-toolbar-search .mt-input-wrap"),
        start: box(".mt-toolbar-start"), end: box(".mt-toolbar-end"),
        buttons: Array.from(node.querySelectorAll(".mt-toolbar-end button"), box),
        color, expectedColor, scrollWidth: node.scrollWidth, clientWidth: node.clientWidth,
      };
    }, gray);
    const { toolbar: outer, parent, layout, search, input, start, end, buttons, color, expectedColor, scrollWidth, clientWidth } = metrics;
    const leading = (box) => rtl ? box.right : box.left;
    const trailing = (box) => rtl ? box.left : box.right;
    equalPx(outer.width, width, `${name}: uses available parent width`);
    if (name === "Auto-width flex row") {
      equalPx(outer.left - parent.left, 72, "Toolbar leaves room for the sibling");
      equalPx(outer.right, parent.right, "Toolbar fills the rest of the flex row");
    }
    equalPx(Math.abs(leading(layout) - leading(outer)), 12, `${name}: logical start padding`);
    equalPx(layout.top - outer.top, 8, `${name}: block start padding`);
    equalPx(trailing(end), trailing(layout), `${name}: actions align with logical end`);
    equalPx(input.width, search.width, `${name}: actual search control fills its slot`);
    equalPx(Math.abs(leading(buttons[1]) - trailing(buttons[0])), 8, `${name}: gap between actions`);
    assert.equal(color, expectedColor, `${name}: background is theme-aware`);
    assert(scrollWidth <= clientWidth + 1, `${name}: no horizontal overflow`);
    if (width === 320) {
      equalPx(search.width, layout.width, `${name}: full first row`);
      equalPx(start.top - search.bottom, 8, `${name}: gap before filters on second row`);
      equalPx(start.top, end.top, `${name}: filters and actions share the second row`);
    } else {
      equalPx(search.top + search.height / 2, start.top + start.height / 2, `${name}: search and filters are centered in the first row`);
      equalPx(start.top, end.top, `${name}: actions share first row`);
      equalPx(Math.abs(leading(start) - trailing(search)), 8, `${name}: horizontal gap`);
    }
    await toolbar.getByRole("textbox", { name: "Search" }).fill("query");
    await toolbar.getByRole("button", { name: "Create" }).click();
    await expect(page.getByLabel(`${name} result`)).toHaveText("Create");
  }
  url.searchParams.set("list", "");
  await page.goto(url.href);
  const listDemo = page.getByTestId("list-demo");
  const listToolbar = listDemo.getByRole("group", { name: "资料列表操作" });
  const dataList = listDemo.getByRole("region", { name: "资料", exact: true });
  const add = listToolbar.getByRole("button", { name: "添加资料" });
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    await expect(dataList).toHaveCSS("border-top-width", "1px");
    await expect(dataList.locator("..")).toHaveCSS("border-top-width", "0px");
    await expect(add).toHaveAttribute("data-tone", "accent");
    assert.notEqual(await add.evaluate(node => getComputedStyle(node).backgroundColor),
      await listToolbar.evaluate(node => getComputedStyle(node).backgroundColor));
    assert(await listDemo.evaluate(node => node.scrollWidth <= node.clientWidth));
  }
  const resultCount = listToolbar.getByRole("status");
  await expect(resultCount).toHaveText("3 项");
  const listSearch = listToolbar.getByRole("textbox", { name: "搜索资料" });
  await listSearch.fill("清单");
  await expect(resultCount).toHaveText("1 项");
  await expect(dataList.getByText("交互验收清单", { exact: true })).toBeVisible();
  await expect(dataList.getByText("发布记录", { exact: true })).toHaveCount(0);
  await listSearch.fill("");
  const gridSwitch = listToolbar.getByRole("button", { name: "卡片视图" });
  await gridSwitch.press("Enter");
  await expect(gridSwitch).toBeFocused();
  await expect(gridSwitch).toHaveAttribute("aria-pressed", "true");
  await expect(dataList).toHaveCount(0);
  await add.click();
  await expect(resultCount).toHaveText("4 项");
  await expect(listDemo.getByText("未命名资料", { exact: true })).toBeVisible();
  await page.emulateMedia({ colorScheme: "light" });
  url.searchParams.delete("list");

  url.searchParams.set("framed", "");
  await page.goto(url.href);
  for (const [size, name] of [["wide", "项目表格操作"], ["narrow", "窄容器项目操作"]]) {
    const demo = page.getByTestId(`${size}-frame-demo`);
    const toolbar = demo.getByRole("group", { name, exact: true });
    await expect(toolbar).toBeVisible();
    const metrics = await toolbar.evaluate((node) => {
      const seam = node.parentElement;
      const frame = seam.parentElement;
      const table = frame.querySelector(":scope > .mt-table-container");
      const edges = (element) => {
        const rules = getComputedStyle(element);
        return ["Top", "Right", "Bottom", "Left"].map((side) => rules["border" + side + "Width"]);
      };
      const { borderTopLeftRadius: outerRadius, overflow } = getComputedStyle(frame);
      const { borderTopLeftRadius: toolbarRadius } = getComputedStyle(node);
      const toolbarBox = seam.getBoundingClientRect();
      const tableBox = table.getBoundingClientRect();
      const color = (element) => getComputedStyle(element).backgroundColor;
      const stroke = (element) => getComputedStyle(element).borderTopColor;
      const search = node.querySelector(".mt-toolbar-search .mt-input-wrap");
      const status = node.querySelector(".mt-toolbar-start button");
      const primary = node.querySelector(".mt-toolbar-end .mt-btn-solid");
      const secondary = node.querySelector(".mt-toolbar-end .mt-btn-ghost");
      return { isDataTableSlot: seam.matches(".mt-table-toolbar") && frame.matches(".mt-table-frame"),
        frame: edges(frame), toolbar: edges(node), divider: edges(seam), table: edges(table), overflow,
        outerRadius, toolbarRadius, seam: toolbarBox.bottom - tableBox.top,
        colors: [color(node), color(table.querySelector("thead th")), color(table.querySelector("tbody tr[data-row-key] td")), color(frame)],
        controls: [stroke(search), stroke(status), color(primary), color(secondary)],
        layoutWidths: [node.scrollWidth, node.clientWidth],
        left: toolbarBox.left - tableBox.left, right: toolbarBox.right - tableBox.right };
    });
    assert(metrics.isDataTableSlot);
    assert.deepEqual(metrics.frame, ["1px", "1px", "1px", "1px"]);
    assert.deepEqual(metrics.divider, ["0px", "0px", "1px", "0px"]);
    assert.deepEqual(metrics.toolbar, ["0px", "0px", "0px", "0px"]);
    assert.deepEqual(metrics.table, ["0px", "0px", "0px", "0px"]);
    assert(parseFloat(metrics.outerRadius) > 0);
    assert.equal(metrics.toolbarRadius, metrics.outerRadius);
    assert.equal(metrics.overflow, "visible");
    equalPx(metrics.seam, 0, `${size}: joined surfaces`);
    equalPx(metrics.left, 0, `${size}: left edges join the outer frame`);
    equalPx(metrics.right, 0, `${size}: right edges join the outer frame`);
    const [toolbarColor, headerColor, bodyColor, frameColor] = metrics.colors;
    assert.equal(toolbarColor, frameColor);
    assert.equal(toolbarColor, bodyColor);
    assert.notEqual(toolbarColor, headerColor);
    const [inputStroke, filterStroke, primaryColor, secondaryColor] = metrics.controls;
    assert.notEqual(inputStroke, "rgba(0, 0, 0, 0)");
    assert.notEqual(filterStroke, "rgba(0, 0, 0, 0)");
    assert.notEqual(inputStroke, toolbarColor);
    assert.notEqual(filterStroke, toolbarColor);
    assert.notEqual(primaryColor, "rgba(0, 0, 0, 0)");
    assert.notEqual(primaryColor, toolbarColor);
    assert.equal(secondaryColor, "rgba(0, 0, 0, 0)");
    assert(metrics.layoutWidths[0] <= metrics.layoutWidths[1] + 1);
    const search = toolbar.getByRole("textbox", { name: "搜索项目" });
    await search.fill("组件");
    await expect(demo.getByRole("cell", { name: "组件文档整理" })).toBeVisible();
    await expect(demo.getByRole("cell", { name: "界面规范更新" })).toHaveCount(0);
    await search.fill("");
    await toolbar.getByRole("button", { name: "状态", exact: true }).click();
    await page.getByRole("menuitem", { name: "已完成", exact: true }).click();
    await expect(demo.getByRole("cell", { name: "组件文档整理" })).toHaveCount(0);
    await expect(demo.getByRole("cell", { name: "界面规范更新" })).toBeVisible();
    if (size === "wide") {
      await demo.getByRole("button", { name: "经典风格", exact: true }).click();
      await expect(toolbar).toHaveAttribute("data-background", "gray");
      assert(await toolbar.evaluate((node) => {
        const head = node.closest(".mt-table-wrap").querySelector("thead th");
        return getComputedStyle(node).backgroundColor === getComputedStyle(head).backgroundColor;
      }));
      await expect(toolbar.getByRole("button", { name: "已完成", exact: true })).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
      await expect(demo.getByRole("cell", { name: "组件文档整理" })).toHaveCount(0);
      await demo.getByRole("button", { name: "分层风格", exact: true }).click();
      await expect(toolbar).toHaveAttribute("data-background", "white");
      await expect(demo.getByRole("cell", { name: "界面规范更新" })).toBeVisible();
    }
  }
  url.searchParams.delete("framed");
  url.searchParams.set("control-style", "");
  await page.goto(url.href);
  const group = (name) => page.getByRole("group", { name, exact: true });
  const borderless = group("implicit defaults");
  const explicitGray = group("explicit gray");
  const grayStandard = group("gray standard");
  const filter = (toolbar) => toolbar.getByRole("button", { name: "Filter", exact: true });
  const status = (toolbar) => toolbar.getByRole("combobox", { name: "Status" });
  const select = status(borderless);
  const borderColor = (control) => control.evaluate((node) => getComputedStyle(node).borderTopColor);
  const surface = (control) => control.evaluate((node) => getComputedStyle(node).backgroundColor);
  const transparent = "rgba(0, 0, 0, 0)";
  for (const scheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const toolbar of [borderless, explicitGray]) {
      await expect(toolbar).toHaveAttribute("data-background", "gray");
      await expect(toolbar).toHaveAttribute("data-control-style", "borderless");
      for (const control of [filter(toolbar), status(toolbar)]) {
        await page.mouse.move(999, 699);
        await expect.poll(() => borderColor(control)).toBe(transparent);
        await expect.poll(() => surface(control)).toBe(transparent);
        await control.hover();
        await expect.poll(() => surface(control)).not.toBe(transparent);
      }
    }
    for (const name of ["gray standard", "white standard", "white borderless requested"]) {
      const toolbar = group(name);
      await expect(toolbar).toHaveAttribute("data-background", name.startsWith("gray") ? "gray" : "white");
      await expect(toolbar).toHaveAttribute("data-control-style", "default");
      assert.notEqual(await borderColor(filter(toolbar)), transparent);
      assert.notEqual(await borderColor(status(toolbar)), transparent);
    }
    const gridButton = (toolbar) => toolbar.getByRole("button", { name: "Grid" });
    assert.equal(await borderColor(gridButton(borderless)), await borderColor(gridButton(grayStandard)));
    assert.equal(await surface(gridButton(borderless)), await surface(gridButton(grayStandard)));
  }
  await select.focus();
  assert.notEqual(await borderColor(select), "rgba(0, 0, 0, 0)", "Focused Select keeps its visible focus border");
  await select.press("Enter");
  await page.getByRole("option", {name:"Open records"}).click();
  await expect(select).toContainText("Open records");
  url.searchParams.delete("control-style");
  url.searchParams.set("control-size", "");
  await page.goto(url.href);
  for (const [size, height] of [["sm", 28], ["md", 32], ["lg", 36]]) {
    const toolbar = group(`Size ${size}`);
    await expect(toolbar).toHaveAttribute("data-size", size);
    const action = toolbar.getByRole("button", {name:"Size action"});
    const select = toolbar.getByRole("combobox", {name:"Size select"});
    const input = toolbar.locator(".mt-input-wrap");
    const actionHeight = size === "sm" ? 26 : height;
    equalPx(await action.evaluate(node => node.getBoundingClientRect().height), actionHeight, `${size} action height`);
    equalPx(await input.evaluate(node => node.getBoundingClientRect().height), actionHeight, `${size} search matches action height`);
    equalPx(await select.evaluate(node => node.getBoundingClientRect().height), height, `${size} Select keeps its own height`);
  }
  console.log("Toolbar: standalone container wrapping, logical alignment, theme surfaces, actions and composed Table frames verified");
} finally {
  await browser?.close();
  await server.close();
}
