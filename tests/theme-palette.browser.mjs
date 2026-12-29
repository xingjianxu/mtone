import { resolve } from "node:path";
import { readFile } from "node:fs/promises";
import { chromium, expect, firefox, webkit } from "@playwright/test";
import { preprocessCSS, resolveConfig } from "vite";

import { measureSemanticColors, semanticColorCases, semanticColorMarkup } from "./fixtures/theme-palette.mjs";

const selectionSurfaces = `
  <div class="mt-tree-item" aria-selected="true" data-selection="tree">Tree</div>
  <div class="mt-table-wrap"><div class="mt-table"><table><tbody>
    <tr data-selected><td class="mt-table-cell" data-selection="table">Table</td></tr>
  </tbody></table></div></div>
  <div class="mt-check-card" data-selection="card"><input class="mt-check-card-control" type="checkbox" checked>Card</div>
  <div class="mt-settings-dialog-detail"><div data-mt-settings-highlight data-selection="settings">Setting</div></div>
  <div class="mt-ide-panel" data-side-rail><div class="mt-tab-bar"><div class="mt-tab-list">
    <div class="mt-tab-item"><button class="mt-tab" aria-selected="true" data-selection="panel">Panel</button></div>
  </div></div></div>
`;

const sharedSelections = `
  <div class="mt-calendar">
    <button class="mt-calendar-day" data-selected aria-current="date" data-persistent="calendar">Selected date</button>
    <button class="mt-calendar-day" aria-current="date" data-unselected="today">Today</button>
    <button class="mt-calendar-day" data-selected disabled data-unselected="disabled">Disabled date</button>
  </div>
  <div class="mt-transfer-row" data-selected data-persistent="transfer">Checked result</div>
  <div class="mt-transfer-row" data-unselected="transfer">Unchecked result</div>
  <div class="mt-pagination-pages">
    <button class="mt-btn mt-btn-soft" aria-current="page" data-persistent="page">2</button>
  </div>
  <nav class="mt-toc"><a href="#normal" class="mt-toc-link" aria-current="location" data-persistent="toc">Heading</a></nav>
  <nav class="mt-toc mt-toc-subtle"><a href="#subtle" class="mt-toc-link" aria-current="location" data-persistent="toc-subtle">Subtle heading</a></nav>
`;

const sizeSamples = ["sm", "md", "lg"].map((size) => `
  <span data-geometry="tag" class="mt-tag" data-size="${size}" data-size-scale="compact">Tag</span>
  <button data-geometry="checkable" class="mt-tag mt-tag-checkable" data-size="${size}" data-size-scale="compact">Checkable</button>
  <span data-geometry="control" class="mt-tag" data-size="${size}" data-size-scale="control">Control Tag</span>
`).join("");

const browserName = process.env.BROWSER ?? "chromium";
const browser = await { chromium, firefox, webkit }[browserName].launch({
  headless: true,
  ...(browserName === "chromium" && process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : {}),
});
try {
  // Measure settled theme token colors; motion has its own browser fixtures.
  const page = await browser.newPage({ colorScheme: "light", reducedMotion: "reduce" });
  await page.setContent(`
    <style>
      /* Sample token colors, not the transition from the unstyled browser button. */
      [data-paint="action"], .mt-btn[data-color] { transition: none !important; }
    </style>
    <div class="mt-scope" id="default"><input class="mt-input">${selectionSurfaces}</div>
    <div class="mt-scope" id="dark" data-mt-theme="dark">
      <input class="mt-input">
      <button class="mt-btn mt-btn-solid">Solid</button>
      <button class="mt-checkbox" data-checked>✓</button>
      <div class="mt-popup">Overlay</div>
      <div class="mt-list-group">Group</div>
      <div class="mt-tag mt-tone-red">Alert</div>
      ${selectionSurfaces}
      <div class="mt-scope" data-mt-theme="light" id="nested"><input class="mt-input"></div>
    </div>
    <div class="mt-scope" data-mt-theme="system" id="system"><input class="mt-input">${selectionSurfaces}</div>
    <div class="mt-scope" style="--mt-selected: #143556" id="selection-override">${selectionSurfaces}</div>
    <div class="mt-scope" style="--mt-selected-bg: initial" id="selection-fallback">${selectionSurfaces}</div>
    <div class="mt-scope" id="selection-custom"
      style="--mt-selected-bg: #efd9ff; --mt-selected-text: #54247a; --mt-focus: #29572a">
      ${sharedSelections}
    </div>
    <div class="mt-scope" id="selection-light" data-mt-theme="light">${sharedSelections}</div>
    <div class="mt-scope" id="selection-dark" data-mt-theme="dark">${sharedSelections}</div>
    <div class="mt-popup" id="global">Browser-level overlay</div>
    <div class="mt-scope" id="inline-geometry">${sizeSamples}</div>
    <div class="mt-scope" id="custom-inline-geometry"
      style="--mt-inline-height-sm: 16px; --mt-inline-height-md: 23px; --mt-inline-height-lg: 27px">
      ${sizeSamples}
    </div>
    <div class="mt-scope" id="custom-geometry"
      style="--mt-control-height-md: 34px; --mt-control-height-sm: 26px; --mt-control-height-lg: 40px; --mt-toolbar-padding-block: 11px; --mt-toolbar-padding-inline: 17px; --mt-toolbar-gap: 10px; --mt-page-layout-section-gap: 22px; --mt-option-row-gap: 5px">
      <button class="mt-btn mt-size-sm">Compact button</button>
      <div class="mt-tabs" data-size="md"><div class="mt-tab-item"><button class="mt-tab">Standard tab</button></div></div>
      <div class="mt-input-wrap mt-input-size-lg"><input class="mt-input mt-input-control"></div>
      <div class="mt-toolbar"><div class="mt-toolbar-layout"></div></div>
      <div class="mt-page-layout"></div>
      <div class="mt-layout-sider"><div class="mt-nav-item">Navigation</div></div>
    </div>
    <div class="mt-block-editor-toolbar-track" id="editor-gap-default"></div>
    <div class="mt-block-editor-toolbar-track" id="editor-gap-custom" style="--mt-block-editor-toolbar-gap: 7px"></div>
    <div class="mt-block-editor-media" data-media="default"><video></video></div>
    <div class="mt-block-editor-media" data-media="override" style="--mt-media-stage-bg: #28405a"><video></video></div>
    <div class="mt-scope" data-mt-theme-preset="quiet" data-mt-theme="light" id="quiet"><input class="mt-input" aria-label="Quiet input"><button class="mt-btn">Quiet button</button><div class="mt-card">Card</div><div class="mt-popup">Popup</div><div class="mt-sidebar"><button class="mt-nav-item mt-active">Selected nav</button></div><div class="mt-table-wrap"><div class="mt-table-frame">Table</div></div>
      <div class="mt-scope" data-mt-theme-preset="azure" data-mt-theme="light" id="quiet-reset"><input class="mt-input" aria-label="Quiet input"><button class="mt-btn">Quiet button</button><div class="mt-card">Card</div><div class="mt-popup">Popup</div><div class="mt-sidebar"><button class="mt-nav-item mt-active">Selected nav</button></div><div class="mt-table-wrap"><div class="mt-table-frame">Table</div></div></div>
      <div class="mt-scope" data-mt-theme-preset="quiet" data-mt-theme="dark" id="quiet-dark"><input class="mt-input" aria-label="Quiet input"><button class="mt-btn">Quiet button</button><div class="mt-card">Card</div><div class="mt-popup">Popup</div><div class="mt-sidebar"><button class="mt-nav-item mt-active">Selected nav</button></div><div class="mt-table-wrap"><div class="mt-table-frame">Table</div></div></div>
      <div class="mt-scope" data-mt-theme-preset="quiet" data-mt-theme="system" id="quiet-system"><input class="mt-input" aria-label="Quiet input"><button class="mt-btn">Quiet button</button><div class="mt-card">Card</div><div class="mt-popup">Popup</div><div class="mt-sidebar"><button class="mt-nav-item mt-active">Selected nav</button></div><div class="mt-table-wrap"><div class="mt-table-frame">Table</div></div></div>
      <div class="mt-scope" data-mt-theme-preset="quiet" data-mt-theme="light" id="quiet-custom" style="--mt-radius-control:3px; --mt-border-control:#675345"><input class="mt-input" aria-label="Quiet input"><button class="mt-btn">Quiet button</button><div class="mt-card">Card</div><div class="mt-popup">Popup</div><div class="mt-sidebar"><button class="mt-nav-item mt-active">Selected nav</button></div><div class="mt-table-wrap"><div class="mt-table-frame">Table</div></div></div>
    </div>
    ${semanticColorMarkup}
    <div class="mt-scope" id="button-palette" data-mt-theme="light" style="--mt-action-danger-filled-bg: #990000">
      <button class="mt-btn mt-btn-solid" data-color="magenta" data-tone="danger">Palette override</button>
      <button class="mt-btn mt-btn-solid" data-tone="danger">Theme danger</button>
    </div>
    <div class="mt-scope" id="control-icons">
      <button type="button" class="mt-tree-select-trigger"><span class="mt-control-icon">Arrow</span></button>
      <button type="button" aria-label="Clear"><span class="mt-clear-mark"></span></button>
    </div>
    <div class="mt-scope" data-mt-theme="dark" id="custom-control-icons"
      style="--mt-control-icon: #abc123; --mt-control-icon-hover: #def456">
      <button type="button" class="mt-tree-select-trigger" aria-expanded="true"><span class="mt-control-icon">Arrow</span></button>
    </div>
    <div class="mt-scope" id="button-palette-dark" data-mt-theme="dark">
      <button class="mt-btn mt-btn-outline" data-color="magenta">Dark palette</button>
    </div>
  `);
  await page.addStyleTag({ path: resolve(process.env.THEME_CSS_PATH ?? "packages/mtone/dist/styles.css") });
  const quiet = page.locator("#quiet");
  const control = quiet.locator(":scope > .mt-input");
  const defaultInput = page.locator("#default .mt-input");
  await expect(control).toHaveCSS("height", "32px");
  await expect(defaultInput).toHaveCSS("height", "32px");
  await expect(control).toHaveCSS("border-radius", "6px");
  await expect(defaultInput).toHaveCSS("border-radius", "4px");
  await expect(control).toHaveCSS("border-top-color", "rgb(146, 145, 140)");
  await expect(quiet.locator(":scope > .mt-card")).toHaveCSS("border-radius", "8px");
  await expect(quiet.locator(":scope > .mt-popup")).toHaveCSS("border-radius", "10px");
  await expect(quiet.locator(":scope > .mt-table-wrap")).toHaveCSS("border-radius", "8px");
  await expect(quiet.locator(":scope > .mt-sidebar")).toHaveCSS("background-color", "rgb(248, 248, 246)");
  const quietSelected = quiet.locator(":scope > .mt-sidebar .mt-active");
  await expect(quietSelected).toHaveCSS("background-color", "rgb(233, 242, 255)");
  await quietSelected.hover();
  await expect(quietSelected).toHaveCSS("background-color", "rgb(233, 242, 255)");
  await control.focus();
  await expect(control).toHaveCSS("border-top-color", "rgb(82, 121, 173)");
  await expect(control).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  const quietButton = quiet.locator(":scope > .mt-btn");
  await expect(quietButton).toBeFocused();
  await expect(quietButton).toHaveCSS("outline-color", "rgb(82, 121, 173)");
  await expect(control).toHaveCSS("height", "32px");
  await expect(page.locator("#quiet-reset > .mt-input")).toHaveCSS("border-radius", "4px");
  await expect(page.locator("#quiet-reset > .mt-popup")).toHaveCSS("border-radius", "6px");
  await expect(page.locator("#quiet-dark > .mt-input")).toHaveCSS("border-top-color", "rgb(128, 128, 120)");
  await expect(page.locator("#quiet-dark .mt-active")).toHaveCSS("background-color", "rgb(36, 56, 79)");
  await expect(page.locator("#quiet-custom > .mt-input")).toHaveCSS("border-radius", "3px");
  await expect(page.locator("#quiet-custom > .mt-input")).toHaveCSS("border-top-color", "rgb(103, 83, 69)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("#quiet-system > .mt-input")).toHaveCSS("border-top-color", "rgb(128, 128, 120)");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("#quiet-system > .mt-input")).toHaveCSS("border-top-color", "rgb(146, 145, 140)");
  const affordance = page.locator("#control-icons .mt-control-icon");
  const clear = page.getByRole("button", { name: "Clear", exact: true });
  const mark = clear.locator(".mt-clear-mark");
  await expect(affordance).toHaveCSS("color", "rgb(138, 138, 138)");
  await expect(mark).toHaveCSS("background-color", "rgb(138, 138, 138)");
  await affordance.hover();
  await expect(affordance).toHaveCSS("color", "rgb(124, 124, 124)");
  await clear.focus();
  await expect(mark).toHaveCSS("background-color", "rgb(124, 124, 124)");
  await expect(mark).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(page.locator("#custom-control-icons .mt-control-icon"))
    .toHaveCSS("color", "rgb(222, 244, 86)");
  // Resolve the editor's package @import as Vite does. An inline raw stylesheet
  // in about:blank cannot resolve a bare package specifier, notably in WebKit.
  const editorStyles = resolve("packages/mtone-blockeditor/src/styles.css");
  const viteConfig = await resolveConfig({ configFile: false, logLevel: "error" }, "serve");
  const { code: css } = await preprocessCSS(await readFile(editorStyles, "utf8"), editorStyles, viteConfig);
  await page.addStyleTag({ content: css });
  await expect(page.locator('[data-media="default"] video')).toHaveCSS("background-color", "rgb(21, 21, 21)");
  await expect(page.locator('[data-media="override"] video')).toHaveCSS("background-color", "rgb(40, 64, 90)");
  const inlineGeometry = [["#inline-geometry", [18, 20, 24]], ["#custom-inline-geometry", [16, 23, 27]]];
  const controlHeights = [28, 32, 36];
  for (const [scope, compactHeights] of inlineGeometry) {
    for (const [index, size] of ["sm", "md", "lg"].entries()) {
      for (const [kind, height] of [
        ["tag", compactHeights[index]],
        ["checkable", compactHeights[index]],
        ["control", controlHeights[index]],
      ]) {
        const tag = page.locator(`${scope} [data-geometry="${kind}"][data-size="${size}"]`);
        await expect(tag).toHaveCSS("min-height", `${height}px`);
        await expect(tag).toHaveCSS("height", `${height}px`);
      }
    }
  }
  const geometry = page.locator("#custom-geometry");
  await expect(geometry.locator(".mt-btn")).toHaveCSS("height", "26px");
  await expect(geometry.locator(".mt-tab")).toHaveCSS("height", "34px");
  await expect(geometry.locator(".mt-input")).toHaveCSS("height", "40px");
  await expect(geometry.locator(".mt-toolbar")).toHaveCSS("padding-top", "11px");
  await expect(geometry.locator(".mt-toolbar")).toHaveCSS("padding-left", "17px");
  await expect(geometry.locator(".mt-toolbar-layout")).toHaveCSS("column-gap", "10px");
  await expect(geometry.locator(".mt-page-layout")).toHaveCSS("row-gap", "22px");
  await expect(page.locator("#editor-gap-default")).toHaveCSS("column-gap", "2px");
  await expect(page.locator("#editor-gap-custom")).toHaveCSS("column-gap", "7px");
  await expect(geometry.locator(".mt-nav-item")).toHaveCSS("margin-bottom", "5px");
  const expectSemanticColors = async (dark) => {
    const paints = await page.evaluate(measureSemanticColors, semanticColorCases(dark));
    for (const { selector, role, actual, expected } of paints) {
      expect(actual, `${role}: ${selector}`).toBe(expected);
    }
  };
  await expectSemanticColors(false);
  const lightButton = page.getByRole("button", { name: "Palette override" });
  const sample = (button, property) => button.evaluate((node, prop) => {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.fillStyle = getComputedStyle(node).getPropertyValue(prop);
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
  }, property);
  const expectSample = async (button, property, channels) => {
    const actual = await sample(button, property);
    for (const [index, channel] of channels.entries()) expect(Math.abs(actual[index] - channel)).toBeLessThanOrEqual(1);
  };
  await expectSample(lightButton, "background-color", [136, 41, 89]);
  await lightButton.hover();
  await expectSample(lightButton, "background-color", [125, 42, 84]);
  await page.mouse.move(0, 0);
  await expect(page.getByRole("button", { name: "Theme danger" })).toHaveCSS("background-color", "rgb(153, 0, 0)");
  await expectSample(page.getByRole("button", { name: "Dark palette" }), "color", [242, 162, 206]);
  const expectCoral = async (selector, color) => {
    const swatch = await page.locator(selector).evaluate((root) => {
      const el = document.createElement("span");
      el.style.backgroundColor = "var(--mt-accent-coral)";
      root.append(el);
      const painted = getComputedStyle(el).backgroundColor;
      el.remove();
      return painted;
    });
    expect(swatch).toBe(color);
  };
  const selectedLight = "rgb(233, 242, 255)";
  const selectedDark = "rgb(36, 56, 79)";
  const expectSelection = async (scope, colorFor) => {
    for (const sink of ["tree", "table", "card", "settings", "panel"]) {
      await expect(page.locator(`${scope} [data-selection="${sink}"]`)).toHaveCSS(
        "background-color", typeof colorFor === "function" ? colorFor(sink) : colorFor,
      );
    }
  };
  await expectSelection("#default", selectedLight);
  await expectSelection("#dark", selectedDark);
  await expectSelection("#system", selectedLight);
  await expectSelection("#selection-fallback", "rgb(233, 238, 244)");
  await expectSelection("#selection-override", (sink) =>
    ["tree", "table", "panel"].includes(sink) ? "rgb(20, 53, 86)" : selectedLight);

  const expectSharedSelection = async (scope, bg, text) => {
    for (const sink of ["calendar", "transfer", "page", "toc", "toc-subtle"]) {
      const item = page.locator(`#${scope} [data-persistent="${sink}"]`);
      await expect(item).toHaveCSS("color", text);
      await expect(item).toHaveCSS("background-color", sink === "toc-subtle" ? "rgba(0, 0, 0, 0)" : bg);
    }
  };
  await expectSharedSelection("selection-light", selectedLight, "rgb(37, 97, 173)");
  await expectSharedSelection("selection-dark", selectedDark, "rgb(188, 217, 255)");
  await expectSharedSelection("selection-custom", "rgb(239, 217, 255)", "rgb(84, 36, 122)");
  const currentCalendar = page.locator("#selection-custom [data-persistent=calendar]");
  await expect(currentCalendar).not.toHaveCSS("box-shadow", "none");
  await currentCalendar.hover();
  await expect(currentCalendar).toHaveCSS("background-color", "rgb(239, 217, 255)");
  await page.keyboard.press("Tab");
  await currentCalendar.focus();
  await expect(currentCalendar).toHaveCSS("border-top-color", "rgb(41, 87, 42)");
  for (const inactive of ["today", "disabled", "transfer"]) {
    await expect(page.locator(`#selection-custom [data-unselected="${inactive}"]`))
      .not.toHaveCSS("background-color", "rgb(239, 217, 255)");
  }
  const coralLight = "rgb(209, 99, 75)";
  const coralDark = "rgb(253, 140, 115)";
  for (const selector of ["#default", "#nested", "#system"]) {
    await expectCoral(selector, coralLight);
  }
  await expectCoral("#dark", coralDark);
  const light = "rgb(255, 255, 255)";
  const dark = "rgb(32, 32, 31)";
  const lightText = "rgb(73, 71, 66)";
  const darkText = "rgb(214, 211, 204)";
  for (const selector of ["#default > input.mt-input", "#nested input", "#system > input.mt-input", "#global"]) {
    await expect(page.locator(selector)).toHaveCSS("background-color", light);
    await expect(page.locator(selector)).toHaveCSS("color", lightText);
  }
  for (const selector of ["#dark > input", "#dark .mt-popup", "#dark .mt-list-group"]) {
    await expect(page.locator(selector)).toHaveCSS("background-color", dark);
  }
  for (const selector of ["#dark > input", "#dark .mt-popup"]) {
    await expect(page.locator(selector)).toHaveCSS("color", darkText);
  }
  await expect(page.locator("#dark .mt-btn-solid")).toHaveCSS("background-color", "rgb(238, 236, 232)");
  await expect(page.locator("#dark .mt-btn-solid")).toHaveCSS("color", dark);
  await expect(page.locator("#dark .mt-checkbox")).toHaveCSS("color", "rgb(10, 23, 38)");
  await expect(page.locator("#dark .mt-tone-red")).toHaveCSS("background-color", "rgb(73, 47, 45)");
  await expect(page.locator("#dark .mt-tone-red")).toHaveCSS("color", "rgb(255, 170, 164)");

  await expect(page.locator("#dark .mt-tag")).toHaveCSS("background-color", "rgb(73, 47, 45)");
  await expect(page.locator("#dark .mt-tag")).toHaveCSS("color", "rgb(255, 170, 164)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expectSemanticColors(true);
  await expectSelection("#system", selectedDark);
  await expectCoral("#system", coralDark);
  await expectCoral("#nested", coralLight);
  await expect(page.locator("#system > input.mt-input")).toHaveCSS("background-color", dark);
  await expect(page.locator("#default > input.mt-input")).toHaveCSS("background-color", light);
  await expect(page.locator("#nested input")).toHaveCSS("background-color", light);
  await page.locator("html").evaluate((root) => root.setAttribute("data-mt-theme", "system"));
  await expect(page.locator("#global")).toHaveCSS("background-color", dark);
  await page.emulateMedia({ colorScheme: "light" });
  await expectSelection("#system", selectedLight);
  await expectCoral("#system", coralLight);
  await expect(page.locator("#system > input.mt-input")).toHaveCSS("background-color", light);
  await expect(page.locator("#global")).toHaveCSS("background-color", light);
  await expect(page.locator("#dark > input")).toHaveCSS("background-color", dark);
  await page.locator("#dark > input").focus();
  await expect(page.locator("#dark > input")).toHaveCSS("border-color", "rgb(134, 181, 237)");
  await page.emulateMedia({ forcedColors: "active" });
  if (await page.evaluate(() => matchMedia("(forced-colors: active)").matches)) {
    const [highlight, highlightText] = await page.evaluate(() => {
      const el = document.createElement("span");
      el.style.cssText = "forced-color-adjust:none;background:Highlight;color:HighlightText";
      document.body.append(el);
      const { backgroundColor, color } = getComputedStyle(el);
      el.remove();
      return [backgroundColor, color];
    });
    for (const sink of ["calendar", "transfer", "page", "toc"]) {
      const item = page.locator(`#selection-custom [data-persistent="${sink}"]`);
      await expect(item).toHaveCSS("background-color", highlight);
      await expect(item).toHaveCSS("color", highlightText);
    }
  }
} finally {
  await browser.close();
}
