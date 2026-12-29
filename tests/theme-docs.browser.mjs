import { createServer } from "vite";
import { chromium, expect, firefox, webkit } from "@playwright/test";

const server = await createServer({
  root: "apps/docs",
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
const base = server.resolvedUrls.local[0];
let browser;
try {
  const engine = process.env.BROWSER || "chromium";
  browser = await ({ chromium, firefox, webkit })[engine].launch({
    headless: true,
    executablePath: engine === "chromium" ? process.env.CHROMIUM_PATH : undefined,
  });
  const context = await browser.newContext({
    colorScheme: "light",
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto(base + "#/start");
  const mode = (target, name) => target.getByRole("radiogroup", { name: "颜色主题" })
    .getByRole("radio", { name, exact: true });
  const pressed = (target, name) => expect(mode(target, name)).toBeChecked();
  const root = page.locator("html");
  await pressed(page, "跟随系统");
  await expect(root).toHaveAttribute("data-mt-theme", "system");
  const header = page.locator(".topbar");
  const themeSwitch = page.getByRole("radiogroup", { name: "颜色主题" });
  await expect(themeSwitch).toHaveCSS("height", "32px");
  await expect(header.getByRole("button", { name: "搜索组件", exact: true })).toHaveCSS("height", "32px");
  const lightBackground = await header.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveCSS("color-scheme", "dark");
  const darkBackground = await header.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(darkBackground).not.toBe(lightBackground);
  await page.getByRole("button", { name: "搜索组件", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveCSS("color-scheme", "dark");
  await expect(dialog).toHaveCSS("background-color", darkBackground);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await mode(page, "跟随系统").press("ArrowRight");
  await expect(mode(page, "浅色")).toBeFocused();
  await expect(root).toHaveCSS("color-scheme", "light");
  await expect(header).toHaveCSS("background-color", lightBackground);
  await page.reload();
  await pressed(page, "浅色");
  await expect(root).toHaveAttribute("data-mt-theme", "light");
  const noScripts = await browser.newContext({ colorScheme: "dark" });
  const firstPaint = await noScripts.newPage();
  await firstPaint.route(/main\.tsx/, (route) => route.abort());
  await firstPaint.addInitScript(() => localStorage.setItem("mtone-docs-theme", "light"));
  await firstPaint.goto(base + "#/start");
  await expect(firstPaint.locator("html")).toHaveAttribute("data-mt-theme", "light");
  await expect(firstPaint.locator("html")).toHaveCSS("color-scheme", "light");
  await noScripts.close();

  const showcase = await context.newPage();
  await showcase.emulateMedia({ colorScheme: "light" });
  await showcase.goto(base + "showcase.html");
  await pressed(showcase, "浅色");
  await mode(showcase, "深色").click();
  await expect(showcase.locator("html")).toHaveCSS("color-scheme", "dark");
  await pressed(page, "深色");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveCSS("color-scheme", "dark");

  await mode(page, "跟随系统").click();
  await expect(root).toHaveCSS("color-scheme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveCSS("color-scheme", "dark");
  await page.reload();
  await pressed(page, "跟随系统");

  await page.goto(base + "#/showcase");
  await expect(page.getByRole("main", { name: "独立应用示例" })).toBeVisible();
  await expect(page.locator(".showcase-page")).toHaveCSS("background-color", darkBackground);
  await pressed(page, "跟随系统");
  await page.goto(base + "#/start");

  await page.goto(base + "#/theme");
  const design = page.getByRole("group", { name: "主题方案" });
  const previewMode = page.getByRole("group", { name: "预览模式" });
  const preview = page.getByRole("region", { name: "主题预览" });
  const save = preview.getByRole("button", { name: "保存", exact: true });
  const selected = preview.getByRole("button", { name: "文档", exact: true });
  await expect(preview).toHaveAttribute("data-mt-theme-preset", "azure");
  await expect(save).toHaveCSS("height", "32px");
  await expect(save).toHaveCSS("background-color", "rgb(37, 99, 173)");
  await expect(save).toHaveCSS("border-radius", "4px");
  await expect(selected).toHaveCSS("background-color", "rgb(233, 242, 255)");
  await expect(selected).toHaveCSS("color", "rgb(37, 97, 173)");
  await expect(preview.getByRole("switch", { name: "显示快捷入口" })).toHaveCSS("background-color", "rgb(37, 97, 173)");
  await expect(preview.getByRole("button", { name: "固定视图" })).toHaveCSS("background-color", "rgb(37, 97, 173)");
  await design.getByRole("button", { name: "Quiet UI（可选）" }).click();
  await expect(preview).toHaveAttribute("data-mt-theme-preset", "quiet");
  await expect(save).toHaveCSS("height", "32px");
  await expect(save).toHaveCSS("border-radius", "6px");
  await expect(selected).toHaveCSS("background-color", "rgb(233, 242, 255)");
  await preview.getByRole("combobox", { name: "范围", exact: true }).click();
  const quietPopup = page.getByRole("listbox");
  await expect(quietPopup).toBeVisible();
  expect(await quietPopup.evaluate(el => getComputedStyle(el.closest(".mt-popup") ?? el).borderRadius)).toBe("10px");
  await page.keyboard.press("Escape");
  await design.getByRole("button", { name: "苔绿（自定义示例）" }).click();
  await expect(preview).toHaveAttribute("data-mt-theme-preset", "meadow");
  await expect(save).toHaveCSS("height", "36px");
  await expect(save).toHaveCSS("background-color", "rgb(49, 93, 72)");
  await expect(save).toHaveCSS("border-radius", "8px");
  await expect(selected).toHaveCSS("background-color", "rgb(220, 236, 224)");
  await expect(selected).toHaveCSS("color", "rgb(37, 74, 56)");
  await expect(preview.getByRole("button", { name: "收藏" })).toHaveCSS("margin-top", "6px");
  await previewMode.getByRole("button", { name: "深色", exact: true }).click();
  await expect(save).toHaveCSS("background-color", "rgb(175, 218, 187)");
  await expect(save).toHaveCSS("color", "rgb(32, 40, 36)");
  await expect(selected).toHaveCSS("background-color", "rgb(49, 70, 58)");
  await expect(selected).toHaveCSS("color", "rgb(214, 240, 222)");
  await preview.getByRole("combobox", { name: "范围", exact: true }).click();
  const range = page.getByRole("listbox");
  await expect(range).toBeVisible();
  expect(await range.evaluate(el => el.closest("[data-mt-theme-preset]")?.getAttribute("data-mt-theme-preset"))).toBe("meadow");
  await page.keyboard.press("Escape");
  await previewMode.getByRole("button", { name: "跟随系统", exact: true }).click();
  await expect(selected).toHaveCSS("background-color", "rgb(49, 70, 58)");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(selected).toHaveCSS("background-color", "rgb(220, 236, 224)");
  await design.getByRole("button", { name: "原调（Original）" }).click();
  await expect(save).toHaveCSS("height", "32px");
  await expect(preview.getByRole("button", { name: "收藏" })).toHaveCSS("margin-top", "3px");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(base + "#/start");

  await page.setViewportSize({ width: 320, height: 740 });
  await expect(themeSwitch).toHaveCSS("height", "32px");
  await expect(mode(page, "跟随系统")).toBeVisible();
  expect(await header.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByRole("button", { name: "打开导航" }).click();
  await expect(page.getByRole("navigation", { name: "文档导航" })).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "文档导航" });
  const paletteLink = navigation.getByRole("link", { name: "颜色预设", exact: true });
  await paletteLink.click();
  await expect(page).toHaveURL(/#\/theme\/color-presets$/);
  await expect(page.getByRole("heading", { level: 1, name: "颜色预设" })).toBeFocused();
  await expect(page.locator('.docs-sidebar a[href="#/theme/color-presets"]')).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: "打开导航" })).toHaveAttribute("aria-expanded", "false");
  expect(await page.locator("html").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

  await expect(page.getByRole("table", { name: "常用语义颜色" })).toHaveCount(0);
  await page.goto(base + "#/theme");
  const geometry = page.getByRole("table", { name: "尺寸与间距变量" });
  await expect(geometry).toBeVisible();
  await expect(geometry.getByRole("row").filter({ hasText: "--mt-layout-content-padding-block" }).getByText("12px", { exact: true })).toBeVisible();
  await expect(geometry.getByText("--mt-space-12", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("table", { name: "基础间距刻度" })).toHaveCount(0);
  const variableSearch = page.getByRole("searchbox", { name: "搜索语义变量" });
  await variableSearch.fill("mt-timeline-rail-width");
  const lookup = page.getByRole("table", { name: "卡片、头像与标记" });
  await expect(lookup.getByRole("cell", { name: "--mt-timeline-rail-width", exact: true })).toBeVisible();
  await variableSearch.fill("--mt-space-12");
  await expect(page.getByRole("region", { name: "语义变量索引" }).getByRole("status")).toHaveText(/^显示 0 \/ /);
  await variableSearch.fill("");
  expect(await page.locator("html").evaluate((el) => el.scrollWidth <= innerWidth)).toBe(true);
  const semantic = page.getByRole("table", { name: "常用语义颜色" });
  await expect(semantic.getByRole("columnheader", { name: "浅色" })).toBeVisible({ timeout: 3000 });
  await expect(semantic.getByRole("columnheader", { name: "深色" })).toBeVisible();
  const semanticRows = semantic.locator("tbody tr");
  await expect(semanticRows).toHaveCount(25);
  for (const row of await semanticRows.all()) {
    const colors = await row.locator(".semantic-swatch").evaluateAll((samples) =>
      samples.map((sample) => {
        const color = getComputedStyle(sample.firstElementChild).backgroundColor;
        const hex = !color.startsWith("rgb(") ? color : "#" + color.match(/\d+/g).slice(0, 3)
          .map((channel) => Number(channel).toString(16).padStart(2, "0"))
          .join("").toUpperCase();
        return { color, hex, label: sample.querySelector("code").textContent };
      }),
    );
    expect(colors).toHaveLength(2);
    for (const { color, hex, label } of colors) {
      expect(color).toMatch(/^rgba?\(/);
      expect(label).toBe(hex);
    }
  }

  for (const [token, light, dark] of [
    ["--mt-text", "#37352F", "#EEECE8"],
    ["--mt-fg-text", "#494742", "#D6D3CC"],
    ["--mt-fg-secondary", "#62605A", "#B0ACA5"],
    ["--mt-fg-dimmed", "#747474", "#96938F"],
    ["--mt-muted", "#746F67", "#99958E"],
    ["--mt-fg-disabled", "#96938D", "#75716B"],
    ["--mt-selected-bg", "#E9F2FF", "#24384F"],
    ["--mt-placeholder-color", "#696863", "#AEAAA4"],
    ["--mt-selected-text", "#2561AD", "#BCD9FF"],
    ["--mt-toggle-on-bg", "#2561AD", "#4D87CC"],
    ["--mt-control-icon", "#8A8A8A", "#8A8A8A"],
    ["--mt-control-icon-hover", "#7C7C7C", "#7C7C7C"],
  ]) {
    const row = semantic.getByRole("row").filter({ has: page.getByRole("cell", { name: token, exact: true }) });
    await expect(row.getByRole("cell").nth(2)).toHaveText(light);
    await expect(row.getByRole("cell").nth(3)).toHaveText(dark);
  }

  const focusRow = semantic.getByRole("row").filter({ hasText: "键盘焦点" });
  await expect(focusRow.getByRole("cell", { name: "#93B4DC" })).toBeVisible();
  await expect(focusRow.getByRole("cell", { name: "#86B5ED" })).toBeVisible();
  for (const modeName of ["浅色", "深色"]) {
    await mode(page, modeName).click();
    const inks = await focusRow.locator("code").evaluateAll((codes) =>
      codes.map((code) => getComputedStyle(code).color),
    );
    expect(inks).toHaveLength(3);
    expect(inks[1]).toBe(inks[0]);
    expect(inks[2]).toBe(inks[0]);
  }
  await mode(page, "跟随系统").click();
  await page.getByText("高级颜色覆盖", { exact: true }).click();
  const advanced = page.getByRole("table", { name: "高级语义颜色" });
  const emphasisRow = advanced.getByRole("row").filter({ hasText: "--mt-action-emphasis-bg" });
  await expect(emphasisRow.getByRole("cell", { name: "#2563AD" })).toHaveCount(2);

  await page.goto(base + "#/theme/color-presets");
  const palette = page.getByRole("list", { name: "共享颜色预设" });
  await expect(palette.getByRole("listitem")).toHaveCount(9);
  const readPalette = () => palette.getByRole("listitem").evaluateAll((items) => items.map((item) => {
    const swatch = item.firstElementChild;
    const actual = getComputedStyle(swatch).backgroundColor;
    const reference = document.createElement("span");
    reference.style.color = getComputedStyle(item).getPropertyValue(item.querySelector("code").textContent);
    item.append(reference);
    const expected = getComputedStyle(reference).color;
    reference.remove();
    return { token: item.querySelector("code").textContent, actual, expected };
  }));
  const dark = await readPalette();
  await mode(page, "浅色").click();
  await expect(root).toHaveCSS("color-scheme", "light");
  const light = await readPalette();
  expect(light).toHaveLength(9);
  expect(dark).toHaveLength(9);
  light.forEach(({ actual, expected }, index) => {
    expect(actual).toBe(expected);
    expect(dark[index].actual).toBe(dark[index].expected);
    expect(actual).not.toBe(dark[index].actual);
  });

  expect(light.find((color) => color.token === "--mt-accent-coral")?.actual).toBe("rgb(209, 99, 75)");
  expect(dark.find((color) => color.token === "--mt-accent-coral")?.actual).toBe("rgb(253, 140, 115)");

  const readStatus = (name) => page.getByText(name, { exact: true })
    .evaluate((label) => getComputedStyle(label.firstElementChild).backgroundColor);
  expect(await readStatus("局部覆盖")).toBe("rgb(82, 138, 114)");
  expect(await readStatus("绿色点缀")).toBe(light[2].actual);
  expect(await readStatus("默认绿色")).toBe(light[2].actual);

  await page.goto(base + "#/components/Tabs?section=indicator-color");
  const coral = page.getByRole("tablist", { name: "珊瑚色指示线" }).getByRole("tab", { selected: true });
  expect(await coral.evaluate((tab) => getComputedStyle(tab, "::after").backgroundColor)).toBe("rgb(209, 99, 75)");
  await mode(page, "深色").click();
  await expect(root).toHaveCSS("color-scheme", "dark");
  expect(await coral.evaluate((tab) => getComputedStyle(tab, "::after").backgroundColor)).toBe("rgb(253, 140, 115)");
  await page.getByRole("main").getByRole("link", { name: "颜色预设", exact: true }).click();
  await expect(page).toHaveURL(/#\/theme\/color-presets$/);
  await page.goto(base + "#/design-language?section=quiet");
  const a = page.getByRole("region", { name: "A 澄蓝" });
  const b = page.getByRole("region", { name: "B Quiet UI" });
  await expect(a.locator(".mt-card")).toHaveCSS("border-radius", "6px");
  await expect(b.locator(".mt-card")).toHaveCSS("border-radius", "8px");
  await expect(b.locator(".mt-input-decorated")).toHaveCSS("border-radius", "6px");
  await expect(a.locator(".mt-input-decorated")).toHaveCSS("min-height", "32px");
  await expect(b.locator(".mt-input-decorated")).toHaveCSS("min-height", "32px");
  await page.getByRole("group", { name: "A/B 对比模式" }).getByRole("button", { name: "深色" }).click();
  await expect(b).toHaveAttribute("data-mt-theme", "dark");
  await expect(b.locator(".mt-sidebar")).toHaveCSS("background-color", "rgb(36, 36, 33)");
  await expect(a).toHaveAttribute("data-mt-theme-preset", "azure");
  console.log(`Docs theme browser checks passed (${engine})`);
} finally {
  await browser?.close();
  await server.close();
}
