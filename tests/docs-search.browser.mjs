import { execSync } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { preview } from "vite";
import { chromium, expect, firefox, webkit } from "@playwright/test";
import assert from "node:assert/strict";

// Browser navigation should use the shipped app, not Vite's cold optimizer
// (which can reload the page while assertions are inspecting its DOM).
const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const docsDist = fileURLToPath(new URL("../dist/docs/", import.meta.url));
if (process.env.MTONE_DOCS_PREBUILT !== "1") {
  execSync("npm run build:docs", { cwd: repoRoot, stdio: "inherit" });
}
for (const file of ["index.html", "showcase.html"]) {
  await access(new URL(`../dist/docs/${file}`, import.meta.url)).catch((error) => {
    throw new Error(`Missing built docs file ${file}; run npm run build:docs before using MTONE_DOCS_PREBUILT=1.`, { cause: error });
  });
}
const base = "http://127.0.0.1:5197/mtone/";
const server = await preview({
  root: repoRoot,
  configFile: false,
  base: "/mtone/",
  build: { outDir: docsDist },
  preview: { host: "127.0.0.1", port: 5197, strictPort: true },
  logLevel: "error",
});
let browser;
try {
  const engine = process.env.BROWSER || "chromium";
  browser = await ({ chromium, firefox, webkit })[engine].launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage();
  for (const file of ["llms.txt", "llms-full.txt"]) {
    const reference = await page.request.get(base + file);
    assert(reference.ok(), `${file} is shipped in the Pages base`);
    assert.match(reference.headers()["content-type"], /^text\/plain/);
    assert.deepEqual(await reference.body(), await readFile(new URL(`../packages/mtone/${file}`, import.meta.url)));
  }
  await page.goto(base + "#/components/AiChat?section=ai-message");
  const componentReference = page.locator(".component-import a[aria-label='AiMessage llms.txt']");
  await componentReference.waitFor();
  assert.equal(await componentReference.getAttribute("href"), "/mtone/components/AiMessage/llms.txt");
  assert.equal(await componentReference.getAttribute("target"), "_blank");
  const scopedReference = await page.request.get(new URL(await componentReference.getAttribute("href"), base).href);
  assert(scopedReference.ok(), "The linked component reference is shipped as a static file");
  assert.match(scopedReference.headers()["content-type"], /^text\/plain/);
  assert.match(await scopedReference.text(), /^# AiMessage\n/);
  assert.doesNotMatch(await scopedReference.text(), /^## (Setup|Components)$/m);
  const sidebar = page.locator(".docs-sidebar");
  const goToStart = async () => {
    await page.goto(`${base}#/start`);
    await sidebar.locator('a[href="#/start"][aria-current="page"]').waitFor({ state: "attached" });
  };
  for (const width of [1280, 768, 360, 320]) {
    await page.setViewportSize({ width, height: 740 });
    await goToStart();
    const toggle = page.locator(".mobile-menu");
    const mobile = await toggle.isVisible();
    if (mobile) {
      await toggle.click();
      await expect(page.locator(".content-layout")).toHaveAttribute("inert", "");
      await sidebar.locator('a[href="#/start"]').focus();
      await page.keyboard.press("Escape");
      await expect(toggle).toBeFocused();
      await expect(page.locator(".content-layout")).not.toHaveAttribute("inert", "");
      await toggle.click();
    }
    const viewport = sidebar.locator(".docs-sidebar-scrollport");
    const footer = sidebar.getByText("BASE UI · TAILWIND · LUCIDE", { exact: true });
    await expect(footer).toBeInViewport();
    const footerInsideSidebar = () => sidebar.evaluate((shell) => {
      const rect = shell.getBoundingClientRect();
      const viewportEnd = shell.querySelector(".docs-sidebar-scrollport").getBoundingClientRect().bottom;
      const dock = shell.querySelector(".sidebar-foot").getBoundingClientRect();
      return [dock.top - rect.top, dock.bottom - rect.top, dock.top >= viewportEnd, dock.bottom <= rect.bottom + 1, shell.scrollTop];
    });
    const docked = await footerInsideSidebar();
    assert.deepEqual(docked.slice(2), [true, true, 0]);
    const windowScroll = await page.evaluate(() => window.scrollY);
    const max = await viewport.evaluate((element) => element.scrollHeight - element.clientHeight);
    assert.ok(max > 500, "the middle region contains the complete navigation");
    await viewport.evaluate((element) => { element.scrollTop = element.scrollHeight; });
    await expect.poll(() => viewport.evaluate((element) => element.scrollTop)).toBeGreaterThanOrEqual(max - 1);
    await expect(viewport.getByRole("link", { name: "MtoneScope", exact: true })).toBeInViewport();
    assert.deepEqual(await footerInsideSidebar(), docked);
    assert.equal(await page.evaluate(() => window.scrollY), windowScroll);
    await viewport.evaluate((element) => { element.scrollTop = 0; });
    const groups = sidebar.locator("nav > .mt-nav-group");
    assert.deepEqual((await groups.evaluateAll((elements) =>
      elements.slice(0, 2).map((group) => getComputedStyle(group).marginTop))), ["0px", "12px"]);
    assert.equal(await groups.first().locator(".mt-nav-label").textContent(), "开始使用");
    const links = groups.first().locator(":scope > a");
    assert.deepEqual(await links.evaluateAll((elements) =>
      elements.slice(0, 2).map((link) => [getComputedStyle(link).height, getComputedStyle(link).marginTop])),
      [["32px", "0px"], ["32px", "3px"]]);
    assert.equal(await links.first().getAttribute("aria-current"), "page");
    if (width === 1280 || width === 360) {
      const popupGroup = groups.filter({ has: page.locator(".mt-nav-label", { hasText: "弹层与菜单" }) });
      assert.deepEqual(await popupGroup.locator(":scope > a").evaluateAll((anchors) =>
        anchors.slice(0, 4).map((anchor) => [anchor.textContent, anchor.getAttribute("href")])
      ), [
        ["Tooltip", "#/components/Tooltip"], ["HoverCard", "#/components/HoverCard"],
        ["Popover", "#/components/Popover"], ["Popconfirm", "#/components/Popconfirm"],
      ]);
      if (mobile) {
        await popupGroup.getByRole("link", { name: "Menu", exact: true }).click();
        await page.waitForURL("**/#/components/Menu");
        await expect(page.getByRole("heading", { name: "Menu", level: 1, exact: true })).toBeFocused();
        assert.equal(await toggle.getAttribute("aria-expanded"), "false");
        await toggle.click();
        await popupGroup.getByRole("link", { name: "Menu", exact: true, current: "page" }).waitFor();
        await goToStart();
        await toggle.click();
      }
    }
    const showcase = sidebar.getByRole("link", { name: "应用示例", exact: true });
    assert.equal(await showcase.getAttribute("href"), "./showcase.html");
    assert.equal(await showcase.getAttribute("target"), "_blank");
    const activeRow = links.first();
    const paletteMatches = () => activeRow.evaluate((anchor) => {
      const probe = document.createElement("span");
      anchor.append(probe);
      probe.style.backgroundColor = "var(--mt-selected-bg)";
      const bg = getComputedStyle(probe).backgroundColor;
      probe.style.backgroundColor = "var(--mt-blue)";
      const marker = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return getComputedStyle(anchor).backgroundColor === bg
        && getComputedStyle(anchor, "::before").backgroundColor === marker;
    });
    await expect.poll(paletteMatches).toBe(true);
    if (width === 1280) {
      await page.emulateMedia({ colorScheme: "dark" });
      await expect.poll(paletteMatches).toBe(true);
      await page.emulateMedia({ colorScheme: "light" });
      const themeLink = sidebar.getByRole("link", { name: "主题与样式", exact: true });
      if (engine === "chromium") {
        for (const options of [{ modifiers: ["Control"] }, { button: "middle" }]) {
          const [newTab] = await Promise.all([
            page.context().waitForEvent("page"),
            themeLink.click(options),
          ]);
          await newTab.waitForURL("**/#/theme");
          assert(page.url().endsWith("#/start"));
          await newTab.close();
        }
        const [example] = await Promise.all([page.waitForEvent("popup"), showcase.click()]);
        await example.waitForURL("**/showcase.html");
        await example.close();
      }
      await themeLink.focus();
      await page.keyboard.press("Enter");
      await page.waitForURL("**/#/theme");
      await sidebar.locator('a[href="#/theme"][aria-current="page"]').waitFor();
      await goToStart();
    }
    if (mobile) {
      await sidebar.getByRole("link", { name: "主题与样式", exact: true }).click();
      await page.waitForURL("**/#/theme");
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    }
    const trigger = page.getByRole("button", { name: "搜索组件", exact: true });
    assert.equal(await page.locator(".docs-sidebar input").count(), 0);
    assert(await page.locator(".topbar").evaluate(el => el.scrollWidth <= el.clientWidth));
    await trigger.click();
    const input = page.getByRole("combobox");
    await input.waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "combobox");
    assert(await page.getByRole("dialog").evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
    }));
    await page.keyboard.press("Tab");
    await page.waitForFunction(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement));
    await input.focus();
    await input.fill("ButtonGroup");
    await input.press("Enter");
    await page.waitForURL("**/#/components/ButtonGroup");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await page.keyboard.press("Control+k");
    await input.waitFor();
    assert.equal(await input.inputValue(), "");
    await input.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "搜索组件");
    await page.goto(`${base}#/components/Input`);
    const editor = page.getByRole("textbox", { name: "示例输入框", exact: true });
    await editor.focus();
    assert(await editor.evaluate(el => el === document.activeElement));
    await page.keyboard.press("Control+k");
    assert.equal(await page.getByRole("dialog").count(), 0);
  }
  const assertSectionAnchor = async (target) => {
    const heading = target.locator("#sorting");
    await expect(heading, "sorting section receives focus on entry").toBeFocused();
    const distanceBelowHeader = () => heading.evaluate((element) =>
      element.getBoundingClientRect().top - document.querySelector(".topbar").getBoundingClientRect().bottom,
    );
    await expect.poll(distanceBelowHeader, { message: "sorting is not covered by the sticky header" })
      .toBeGreaterThanOrEqual(0);
    await expect.poll(distanceBelowHeader, { message: "sorting is aligned near the sticky header" })
      .toBeLessThan(130);
  };
  const centerDelta = (item) => item.evaluate((link) => {
    const viewport = link.closest(".docs-sidebar-scrollport");
    const row = link.getBoundingClientRect();
    return row.top + row.height / 2
      - (viewport.getBoundingClientRect().top + viewport.clientTop + viewport.clientHeight / 2);
  });
  // Use fresh-document openings: changing an in-app hash must not run the initial alignment.
  const direct = await browser.newPage({ viewport: { width: 1280, height: 740 } });
  try {
    const scrollport = direct.locator(".docs-sidebar-scrollport");
    const currentLink = (name) => scrollport.locator(`a[href="#/components/${name}"][aria-current="page"]`);
    const openDirect = async (path, name) => {
      await direct.goto("about:blank");
      await direct.goto(`${base}${path}`);
      await currentLink(name).waitFor({ state: "attached" });
    };
    const assertCentered = async (name) => {
      const delta = await centerDelta(currentLink(name));
      assert(Math.abs(delta) <= 1, `${name} is centered in the sidebar; offset ${delta}px`);
    };
    const scrollTop = () => scrollport.evaluate((node) => node.scrollTop);
    await openDirect("#/components/DataList?section=sorting", "DataList");
    await assertSectionAnchor(direct);
    await assertCentered("DataList");
    await scrollport.evaluate((node) => { node.scrollTop = 0; });
    await direct.reload();
    await assertSectionAnchor(direct);
    await assertCentered("DataList");

    const tree = scrollport.getByRole("link", { name: "Tree", exact: true });
    assert(Math.abs(await centerDelta(tree)) >= 80, "manual link starts away from the center");
    const before = await scrollTop();
    await tree.click();
    await currentLink("Tree").waitFor();
    assert.equal(await scrollTop(), before, "manual sidebar navigation does not recenter it");

    // Use a tall sidebar here: the design-language navigation item adds a row
    // above Button, so a shorter viewport can center Button without clamping.
    await direct.setViewportSize({ width: 1280, height: 900 });
    await openDirect("#/components/Button", "Button");
    assert(await centerDelta(currentLink("Button")) < -1, "centering Button would go above the sidebar");
    assert.equal(await scrollTop(), 0, "the first component clamps to the top");
    assert.equal(await direct.evaluate(() => scrollY), 0);
    assert(await direct.evaluate(() => document.activeElement === document.body));
    await direct.setViewportSize({ width: 1280, height: 740 });
    const searchComponent = async (name) => {
      await direct.getByRole("button", { name: "搜索组件", exact: true }).click();
      const search = direct.getByRole("dialog").getByRole("combobox");
      await search.fill(name);
      await search.press("Enter");
      await direct.getByRole("dialog").waitFor({ state: "detached" });
    };
    await searchComponent("TreeSelect");
    await currentLink("TreeSelect").waitFor();
    await assertCentered("TreeSelect");
    assert.equal(await direct.evaluate(() => scrollY), 0);

    // Reselecting the same result is not a cross-component navigation.
    await scrollport.evaluate((node) => { node.scrollTop -= 80; });
    const beforeReselect = await scrollTop();
    await searchComponent("TreeSelect");
    assert.equal(await scrollTop(), beforeReselect, "same-component Spotlight selection does not recenter");

    await searchComponent("CascaderPanel");
    await direct.waitForURL("**/#/components/Cascader?section=panel");
    await currentLink("Cascader").waitFor();
    await assertCentered("Cascader");
    await direct.waitForFunction(() => document.activeElement?.id === "panel");
    const panelSection = await direct.locator("#panel").boundingBox();
    assert(panelSection.y >= 60 && panelSection.y < 200, "the Spotlight result preserves its section anchor");

    await openDirect("#/components/MtoneScope", "MtoneScope");
    // scrollTop can be fractional even though scrollHeight/clientHeight are integers.
    const bottom = await scrollport.evaluate((node) => node.scrollHeight - node.clientHeight);
    const bottomOffset = Math.abs(bottom - await scrollTop());
    assert(bottomOffset <= 1, `the last component clamps to the bottom (offset ${bottomOffset}px)`);
    assert.equal(await direct.evaluate(() => scrollY), 0);

  } finally {
    await direct.close();
  }
  // Test an actual cold mobile entry, rather than resizing a desktop page
  // whose existing history can restore scroll/focus during the next load.
  const mobileDirect = await browser.newPage({ viewport: { width: 390, height: 740 } });
  try {
    await mobileDirect.addInitScript(() => {
      document.addEventListener("focusin", (event) => {
        if (event.target?.id !== "sorting" || window.initialSortingFocus) return;
        const outline = document.querySelector(".component-outline");
        window.initialSortingFocus = {
          height: outline.getBoundingClientRect().height,
          targetTop: event.target.getBoundingClientRect().top + window.scrollY,
          outlineOpen: outline.querySelector("details").open,
        };
      });
    });
    await mobileDirect.goto(`${base}#/components/DataList?section=sorting`);
    const mobileMenu = mobileDirect.getByRole("button", { name: "打开导航" });
    await expect(mobileMenu).toHaveAttribute("aria-expanded", "false");
    const outline = mobileDirect.locator(".component-outline details");
    await expect(outline).toHaveAttribute("data-collapsible", "");
    await expect(outline).not.toHaveAttribute("open", "");
    const layout = await mobileDirect.evaluate(() => ({
      atFocus: window.initialSortingFocus,
      settled: document.querySelector(".component-outline").getBoundingClientRect().height,
    }));
    assert.ok(layout.atFocus, "the deep link focused the sorting heading");
    assert.ok(Math.abs(layout.settled - layout.atFocus.height) <= 1,
      `the mobile outline must not change the anchor layout after focus: ${JSON.stringify(layout)}`);
    await assertSectionAnchor(mobileDirect);
    await outline.locator("summary").click();
    await expect(outline).toHaveAttribute("open", "");
    await outline.locator('a[href$="?section=sorting"]').click();
    await expect(outline).not.toHaveAttribute("open", "");
    await assertSectionAnchor(mobileDirect);
    await mobileMenu.click();
    const activeList = mobileDirect.getByRole("navigation", { name: "文档导航" })
      .getByRole("link", { name: "DataList", exact: true, current: "page" });
    await expect(activeList).toBeVisible();
    await expect.poll(async () => Math.abs(await centerDelta(activeList)), {
      message: "mobile sidebar centers the link for the deep-linked component",
    })
      .toBeLessThanOrEqual(1);
  } finally {
    await mobileDirect.close();
  }
  // Verify the shipped Sidebar composition (including its real computed CSS).
  const sectionsPage = await browser.newPage({ viewport: { width: 320, height: 700 } });
  try {
    await sectionsPage.goto(`${base}#/components/Sidebar?section=section-group`);
    const demo = sectionsPage.getByRole("complementary", { name: "项目概览" });
    await demo.waitFor();
    const deploy = demo.getByRole("region", { name: "部署" });
    const action = deploy.getByRole("button", { name: "检查部署状态" });
    for (const colorScheme of ["light", "dark"]) {
      await sectionsPage.emulateMedia({ colorScheme });
      assert.deepEqual(await demo.getByRole("region").evaluateAll(nodes => nodes.map(node =>
        getComputedStyle(node).borderBlockStartWidth
      )), ["0px", "1px", "1px"]);
      const spacing = await demo.getByRole("region").evaluateAll(nodes => ({
        start: getComputedStyle(nodes[0]).marginBlockStart,
        end: getComputedStyle(nodes.at(-1)).marginBlockEnd,
        dividers: nodes.slice(1).map((node, index) => {
          const line = node.getBoundingClientRect();
          return [
            line.top - nodes[index].getBoundingClientRect().bottom,
            node.firstElementChild.getBoundingClientRect().top - line.top - parseFloat(getComputedStyle(node).borderBlockStartWidth),
          ];
        }),
      }));
      assert.deepEqual([spacing.start, spacing.end], ["0px", "0px"],
        "docs styles leave no extra outer section space");
      // Subtracting fractional DOMRect coordinates can introduce float noise.
      const tolerance = 0.05;
      for (const [index, [before, after]] of spacing.dividers.entries()) {
        assert(Math.abs(before - 12) <= tolerance && Math.abs(after - 12) <= tolerance,
          `divider ${index + 1} must have 12px on each side; measured ${before}px before, ${after}px after`);
      }
      const geometry = await deploy.evaluate(node => {
        const parent = node.getBoundingClientRect();
        const title = node.querySelector("h3").getBoundingClientRect();
        const button = node.querySelector("button").getBoundingClientRect();
        return {
          gap: button.left - title.right,
          rightOffset: parent.right - button.right,
          inViewport: parent.left >= 0 && parent.right <= window.innerWidth,
        };
      });
      assert(geometry.inViewport && geometry.gap >= 8 && Math.abs(geometry.rightOffset) <= 1,
        "heading and action do not overlap in the narrow Sidebar");
    }
    await action.focus();
    await sectionsPage.keyboard.press("Enter");
    assert.equal((await deploy.getByRole("status").textContent()).trim(), "已检查，站点正常");
  } finally {
    await sectionsPage.close();
  }
  const radiosPage = await browser.newPage({ viewport: { width: 1280, height: 740 } });
  try {
    await radiosPage.goto(`${base}#/components/RadioGroup?section=icon-only`);
    for (const width of [1280, 320]) {
      await radiosPage.setViewportSize({ width, height: 740 });
      for (const name of ["工作类别", "显示布局"]) {
        const group = radiosPage.getByRole("radiogroup", { name, exact: true });
        await group.waitFor();
        const size = await group.evaluate((node) => {
          const original = node.getBoundingClientRect().width;
          const probe = node.cloneNode(true);
          Object.assign(probe.style, {
            position: "absolute",
            visibility: "hidden",
            inlineSize: "max-content",
          });
          node.parentElement.append(probe);
          const intrinsic = probe.getBoundingClientRect().width;
          probe.remove();
          return { original, intrinsic, stage: node.closest(".component-demo-stage").clientWidth };
        });
        assert(size.original > 0 && size.original < size.stage && Math.abs(size.original - size.intrinsic) < 1,
          `${name} should sit at content width at ${width}px: ${JSON.stringify(size)}`);
      }
    }
    const icons = radiosPage.getByRole("radiogroup", { name: "显示布局", exact: true });
    await icons.getByRole("radio", { name: "列表", checked: true }).focus();
    await radiosPage.keyboard.press("ArrowRight");
    await icons.getByRole("radio", { name: "卡片", checked: true }).waitFor();
  } finally {
    await radiosPage.close();
  }
  const referencePage = await browser.newPage();
  try {
    const verifyText = async (selector, background) => {
      const measurement = await referencePage.locator(selector).first().evaluate((node, background) => {
        const luminance = (color) => {
          const [red, green, blue] = color.match(/[\d.]+/g).slice(0, 3).map((channel) => {
            const ratio = Number(channel) / 255;
            return ratio <= 0.04045 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
        };
        const style = getComputedStyle(node);
        const fg = luminance(style.color);
        const bg = luminance(getComputedStyle(document.querySelector(background)).backgroundColor);
        return { ratio: (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05), size: parseFloat(style.fontSize) };
      }, background);
      assert(measurement.size >= 12 && measurement.ratio >= 4.5, `${selector} readability: ${JSON.stringify(measurement)}`);
    };
    for (const colorScheme of ["light", "dark"]) {
      await referencePage.emulateMedia({ colorScheme });
      await referencePage.setViewportSize({ width: 1440, height: 900 });
      await referencePage.goto(`${base}#/gallery`);
      await verifyText(".docs-sidebar .mt-nav-label", ".docs-sidebar");
      await verifyText(".section-count", ":root");
      await verifyText(".gallery-card > p", ":root");
      await referencePage.goto(`${base}#/components/Button?section=props`);
      await expect(referencePage.locator("#props")).toBeFocused();
      await verifyText(".component-props thead th", ".component-props thead th");
      await verifyText(".component-props small", ":root");
      for (const width of [1440, 390, 320]) {
        await referencePage.setViewportSize({ width, height: 844 });
        const prop = referencePage.locator("th[scope=row] code").getByText("onPressedChange", { exact: true });
        const name = referencePage.getByRole("rowheader", { name: "onPressedChange" }).locator("code");
        await expect(name).toBeVisible();
        assert.equal(await name.evaluate((node) => node.getClientRects().length), 1);
        assert(await referencePage.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
    }
    await referencePage.goto(`${base}#/components/AiMessage`);
    await expect(referencePage.locator("#ai-message")).toBeFocused();
    await referencePage.getByRole("link", { name: "查看 AiMessage API" }).click();
    await expect(referencePage.locator("#api-AiMessage")).toBeFocused();
    await referencePage.getByRole("link", { name: "返回 AiMessage 示例" }).click();
    await expect(referencePage.locator("#ai-message")).toBeFocused();
  } finally {
    await referencePage.close();
  }
  const guide = await browser.newPage({ viewport: { width: 390, height: 740 } });
  try {
    await guide.goto(`${base}#/design-language?section=color`);
    await expect(guide.getByRole("heading", { name: "设计语言", level: 1 })).toBeVisible();
    await expect(guide.getByRole("heading", { name: "配色与对比", level: 2 })).toBeFocused();
    assert(await guide.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await expect(guide.getByRole("table", { name: "文字角色对比度" }).getByRole("row", { name: /--mt-fg-secondary/ })).toContainText("6.29:1");
    await guide.getByRole("navigation", { name: "设计语言目录" }).getByRole("link", { name: "成功、警告与错误" }).click();
    await expect(guide.getByRole("heading", { name: "成功、警告与错误", level: 2 })).toBeFocused();
    for (const [name, word] of [["成功", "success"], ["警告", "warning"], ["错误", "error"]]) {
      const table = guide.getByRole("table", { name: name + "反馈配色" });
      await expect(table.getByRole("row", {name:new RegExp("--mt-alert-" + word + "-fg")})).toContainText(":1");
      await expect(table).not.toContainText("未计算");
      if (word === "warning") {
        await expect(table.getByRole("row", { name: /填充式字段内侧/ })).toContainText("2.74:1");
      }
    }
    assert(await guide.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await guide.getByRole("navigation", { name: "设计语言目录" }).getByRole("link", { name: "交互状态与动效" }).click();
    await expect(guide.getByRole("heading", { name: "交互状态与动效", level: 2 })).toBeFocused();
    await guide.goto(`${base}#/start`);
    await guide.getByRole("button", { name: "搜索组件", exact: true }).click();
    const query = guide.getByRole("combobox");
    await query.fill("文字层级");
    await expect(guide.getByRole("option", { name: /设计语言/ })).toBeVisible();
    await query.press("Enter");
    await guide.waitForURL(url => url.hash === "#/design-language");
    await expect(guide.getByRole("heading", { name: "设计语言", level: 1 })).toBeVisible();
  } finally {
    await guide.close();
  }
  console.log("Docs navigation, Design Language, Sidebar sections, Spotlight and RadioGroup layout checks passed");
} finally {
  await browser?.close();
  await server.close();
}
