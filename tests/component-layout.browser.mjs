import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer, preview } from "vite";
import { chromium, expect, firefox, webkit } from "@playwright/test";
const port = 5217;
const prebuilt = process.env.MTONE_DOCS_PREBUILT === "1";
const address = { host: "127.0.0.1", port, strictPort: true };
const basePath = prebuilt ? "/mtone/" : "/";
const base = `http://127.0.0.1:${port}${basePath}`;

async function docsServer() {
  if (prebuilt) {
    const outDir = fileURLToPath(new URL("../dist/docs", import.meta.url));
    await access(new URL("../dist/docs/index.html", import.meta.url));
    return preview({
      configFile: false,
      root: fileURLToPath(new URL("../", import.meta.url)),
      base: basePath,
      build: { outDir },
      preview: address,
      logLevel: "error",
    });
  }

  const devServer = await createServer({ root: "apps/docs", server: address, logLevel: "error" });
  await devServer.listen();
  return devServer;
}

const server = await docsServer();
let browser;
try {
  browser = await ({ chromium, firefox, webkit })[process.env.BROWSER || "chromium"].launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (text) => { window.lastClipboardWrite = text; }
    } });
  });
  // Two narrow cards may fit side by side even though wide examples on the same
  // page must keep their whole row. A narrow documentation column must stack
  // even when the viewport itself is still desktop-sized.
  const demoSection = (id) => page.locator(`#${id}`).locator("..");
  const demoBounds = (id) => demoSection(id).boundingBox();
  await page.setViewportSize({ width: 1440, height: 800 });
  const dateUrl = `${base}#/components/DatePicker`;
  await page.goto(`${dateUrl}?section=precision-week`);
  await page.waitForFunction(() => document.activeElement?.id === "interactive");
  const datePreview = demoSection("interactive");
  await expect(datePreview.getByRole("combobox", { name: "粒度", exact: true })).toHaveText(/周/);
  await expect(datePreview.getByRole("combobox", { name: "选择方式", exact: true })).toHaveText(/单选/);

  for (const id of ["mode-range", "range-datetime"]) {
    await page.goto(`${dateUrl}?section=${id}`);
    await page.waitForFunction(() => document.activeElement?.id === "interactive");
    await expect(datePreview.getByRole("combobox", { name: "选择方式", exact: true })).toHaveText(/范围/);
    await expect(datePreview.getByRole("combobox", { name: "粒度", exact: true })).toHaveText(/日期时间/);
    if (id === "mode-range") {
      const mode = datePreview.getByRole("combobox", { name: "选择方式", exact: true });
      await mode.click();
      await page.getByRole("option", { name: "选择方式：多选" }).click();
      await expect(mode).toHaveText(/多选/);
    }
  }
  await page.goto(`${dateUrl}?section=precision-date`);
  await page.waitForFunction(() => document.activeElement?.id === "interactive");
  await datePreview.getByRole("combobox", { name: "日期", exact: true }).click();
  await page.getByRole("gridcell", { name: "2026-11-18", exact: true }).click();
  await expect(datePreview.getByRole("status")).toHaveText(/2026-11-18/);
  const dateSource = datePreview.locator("details.component-demo-source");
  await dateSource.locator("summary").press("Enter");
  await expect(dateSource.locator("pre code")).toContainText("onValueChange={setValue}");
  assert(await dateSource.locator("pre").evaluate((node) =>
    node.getBoundingClientRect().right <= node.closest("details").getBoundingClientRect().right + 1),
  "code disclosure fits its column");

  for (const width of [1200, 390]) {
    await page.setViewportSize({ width, height: 800 });
    const main = await demoBounds("interactive");
    const confirmation = await demoBounds("confirm-range");
    assert(Math.abs(main.width - confirmation.width) < 1,
      `DatePicker examples keep their whole row at ${width}px`);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }

  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto(`${base}#/components/Button?section=icon-only`);
  await page.waitForFunction(() => document.activeElement?.id === "icon-only");
  const iconOnly = await demoBounds("icon-only");
  const state = await demoBounds("button-state");
  const variants = await demoBounds("button-variants");
  await expect(page.getByRole("heading", { name: "图标与尺寸", exact: true })).toBeVisible();
  const sizes = await demoBounds("button-sizes");
  const palette = await demoBounds("button-palette");
  const interactiveButton = await demoBounds("interactive");
  assert(Math.abs(iconOnly.y - state.y) < 1 && state.x > iconOnly.x + iconOnly.width);
  assert(Math.abs(variants.y - sizes.y) < 1 && sizes.x > variants.x + variants.width,
    "Button variants and sizes share a row after the main playground");
  assert(interactiveButton.y < variants.y && Math.abs(interactiveButton.width - palette.width) < 1,
    "the interactive playground and full color palette keep full-width rows");
  for (const [size, width] of [["sm", 14], ["md", 16], ["lg", 20]]) {
    const icon = demoSection("button-sizes").getByRole("button", { name: "保存 " + size, exact: true }).locator("svg");
    await expect(icon).toHaveCSS("width", width + "px");
  }
  await page.setViewportSize({ width: 390, height: 800 });
  const narrowVariants = await demoBounds("button-variants");
  const narrowSizes = await demoBounds("button-sizes");
  assert(Math.abs(narrowVariants.x - narrowSizes.x) < 1 && narrowSizes.y > narrowVariants.y + narrowVariants.height,
    "Button example columns stack on phones");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.setViewportSize({ width: 1440, height: 800 });
  await expect(demoSection("icon-only").getByRole("button", { name: "收藏文档" })).toHaveAttribute("aria-pressed", "true");
  await demoSection("icon-only").getByRole("button", { name: "收藏文档" }).click();
  await expect(demoSection("icon-only").getByRole("button", { name: "收藏文档" })).toHaveAttribute("aria-pressed", "false");
  await page.goto(`${base}#/components/Button?section=button-sections`);
  await page.waitForFunction(() => document.activeElement?.id === "button-sizes");
  await expect(demoSection("button-sizes").getByRole("button", { name: "下载", exact: true })).toBeVisible();

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${base}#/components/DataTable`);
    await page.getByRole("heading", { level: 1, name: "DataTable", exact: true }).waitFor();
    const paginationDemo = demoSection("compact-pagination");
    const sampleTable = paginationDemo.locator(".mt-table-wrap");
    const panel = paginationDemo.locator(":scope > .component-demo-card");
    const tableFrame = sampleTable.locator(".mt-table-frame");
    await expect(panel).toHaveCSS("border-top-width", "0px");
    await expect(tableFrame).toHaveCSS("border-top-width", "1px");
    await expect(tableFrame).toHaveCSS("border-bottom-width", "1px");
    await expect(paginationDemo.locator(":scope > .component-demo-card > details.component-demo-source")).toHaveCount(1);
    const demoFrame = await paginationDemo.boundingBox();
    const wideTable = await sampleTable.boundingBox();
    assert(wideTable.width <= 740 && wideTable.x + wideTable.width <= demoFrame.x + demoFrame.width,
      `pagination demo fits the available space at ${width}px`);
    const narrowToggle = paginationDemo.getByRole("button", { name: "窄容器", exact: true });
    await narrowToggle.click();
    assert(Math.abs((await sampleTable.boundingBox()).width - 234) < 1,
      `pagination demo retains the 234px example at ${width}px`);
    await narrowToggle.click();
    const disclosure = page.locator(".component-outline .mt-toc-disclosure");
    const openOutline = async () => {
      if (width < 1111) {
        await disclosure.and(page.locator("[data-collapsible]")).waitFor();
        await disclosure.locator("summary").press("Enter");
        assert(await disclosure.evaluate((el) => el.open));
      }
    };
    assert.equal(await disclosure.locator("nav[data-mt-toc]").count(), 1);
    await openOutline();
    const outline = page.getByRole("navigation", { name: "本页目录", exact: true });
    const anchor = outline.getByRole("link", { name: "表头选择菜单", exact: true });
    const href = await anchor.getAttribute("href");
    await anchor.click();
    await page.waitForURL(url => url.hash === href);
    const id = new URLSearchParams(href.split("?")[1]).get("section");
    await page.waitForFunction((id) => document.activeElement?.id === id, id);
    if (width < 1111) assert.equal(await disclosure.evaluate((el) => el.open), false);
    await openOutline();
    await anchor.click();
    await page.waitForFunction((id) => document.activeElement?.id === id, id);
    if (width < 1111) assert.equal(await disclosure.evaluate((el) => el.open), false);
    const targetTop = await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top);
    assert(targetTop >= 70 && targetTop <= 105, `same-hash routed section at ${targetTop}`);
    const demo = page.locator(`#${id}`).locator("..");
    const source = demo.locator("details.component-demo-source");
    const codeToggle = source.locator("summary").filter({ hasText: "查看代码" });
    const codeBlock = source.locator("pre.mt-typography-code-block");
    assert.equal(await source.evaluate((element) => element.open), false);
    assert.equal(await source.locator(".mt-code-token").count(), 0);
    await codeToggle.press("Enter");
    await codeBlock.waitFor();
    const code = await codeBlock.locator("code").textContent();
    assert(code.includes("@bixlab/mtone") && code.includes("DataTable"));
    await codeBlock.locator(".mt-code-token").first().waitFor();
    assert.equal(await codeBlock.locator("code").textContent(), code);
    const copy = source.getByRole("button", { name: "复制代码" });
    await codeToggle.press("Tab");
    assert(await copy.evaluate((el) => el === document.activeElement));
    await copy.press("Enter");
    await page.waitForFunction((code) => window.lastClipboardWrite === code, code);
    await copy.press("Tab");
    assert(await codeBlock.evaluate((el) => el === document.activeElement));
    const geometry = await codeBlock.evaluate((el) => ({
      scrollsVertically: el.scrollHeight > el.clientHeight && el.clientHeight <= window.innerHeight * .6,
      scrollsHorizontally: el.scrollWidth > el.clientWidth && getComputedStyle(el).overflowX === "auto",
      fitsDisclosure: el.getBoundingClientRect().right <= el.closest("details").getBoundingClientRect().right + 1,
    }));
    assert(geometry.scrollsVertically && geometry.fitsDisclosure, JSON.stringify(geometry));
    if (width < 500) assert(geometry.scrollsHorizontally, JSON.stringify(geometry));
    await codeToggle.press("Space");
    await codeBlock.waitFor({ state: "hidden" });
    await codeToggle.press("Enter");
    await codeBlock.waitFor();
    assert.equal(await codeBlock.locator("code").textContent(), code);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForFunction(() => {
      const links = document.querySelectorAll(".component-outline nav a");
      return links[links.length - 1]?.getAttribute("aria-current") === "location";
    });
    await page.reload();
    await page.waitForFunction((id) => document.activeElement?.id === id, id);
    await page.goto(`${base}#/components/Input?section=input-search`);
    await page.waitForFunction(() => document.activeElement?.id === "input-search");
    assert.equal(await page.getByRole("heading", { level: 1, name: "Input", exact: true }).count(), 1);
  }
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto(base + "#/components/Table");
  await page.getByRole("heading", { level: 1, name: "Table", exact: true }).waitFor();
  const preview = page.locator('[data-playground="Table"]');
  const nativeTable = preview.locator("table.mt-native-table");
  await nativeTable.getByRole("columnheader").first().waitFor();
  assert(await nativeTable.locator("tbody > tr > td").count());
  assert.equal(await page.locator(".mt-table-wrap").count(), 0);
  const body = nativeTable.locator("tbody");
  const cellBackground = (row) => body.locator("tr").nth(row).locator("td").first().evaluate((cell) => getComputedStyle(cell).backgroundColor);
  assert.equal(await nativeTable.evaluate((table) => getComputedStyle(table).borderTopWidth), "1px");
  const baseline = await cellBackground(1);
  await preview.getByRole("button", { name: "条纹", exact: true }).click();
  assert.notEqual(await cellBackground(1), baseline);
  await body.locator("tr").first().locator("td").first().hover();
  assert.notEqual(await cellBackground(0), baseline);

  console.log("Component docs: desktop/mobile outline, deep links, keyboard code disclosure, exact clipboard source and Input section links passed");
} finally {
  await browser?.close();
  await server.close();
}
