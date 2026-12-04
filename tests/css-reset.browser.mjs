import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AutoComplete, Button, Calendar, Checkbox, Input, Select, Typography } from "@bixlab/mtone";

const readStyles = (file) =>
  readFileSync(new URL(`../packages/mtone/dist/${file}`, import.meta.url), "utf8");
const componentCss = readStyles("styles.css");
const optionalCss = readStyles("reset.css");
const stack = ["Inter", "-apple-system", "BlinkMacSystemFont", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "sans-serif"];
const normalize = (font) => font.split(",").map((s) => s.trim().replace(/^["']|["']$/g, ""));
const content = `
  <article id="box"><h1>Heading</h1><ul><li>List item</li></ul></article>
  <button id="native">Native button</button>
  <input aria-label="Input"><select aria-label="Select"><option>Option</option></select>
  <textarea aria-label="Text"></textarea>
  ${renderToStaticMarkup(createElement("div", { id: "components" },
    createElement(Button, null, "保存 Save"),
    createElement(Input, { "aria-label": "mtone input" }),
    createElement(Select, { label: "类别 Category", searchable: true, options: [{ value: "work", label: "工作 Work" }] }),
    createElement(AutoComplete, { label: "搜索 Search", options: [{ value: "work", label: "工作 Work" }] }),
    createElement(Checkbox, { label: "启用 Enable" }),
    createElement(Calendar, { value: "2026-12-04" }),
    createElement(Typography.Text, null, "正文 Text"),
    createElement(Typography.Code, null, "const code = 1;"),
    createElement(Typography.Code, { block: true }, "const block = 1;")))}
`;
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
});
try {
  const page = await browser.newPage();
  async function render(css, focus = true) {
    await page.setContent(`<!doctype html><style>${css}</style>${content}`);
    if (focus) await page.keyboard.press("Tab");
    return page.evaluate(() => {
      const style = (selector, pseudo) => getComputedStyle(document.querySelector(selector), pseudo);
      const rootFont = style("html").fontFamily;
      return {
        rootFont,
        componentFonts: [".mt-btn", "#components .mt-input", ".mt-select-inline-input", ".mt-auto-complete input",
          ".mt-check-label", ".mt-calendar", ".mt-calendar button", ".mt-typography"].map((selector) => style(selector).fontFamily),
        codeFonts: ["code.mt-typography-code", ".mt-typography-code-block > code"].map((selector) => style(selector).fontFamily),
        controls: ["#native", "input[aria-label=Input]", "select", "textarea"].map((selector) => style(selector).fontFamily),
        bodyMargin: style("body").marginTop,
        box: style("#box").boxSizing,
        pseudoBox: style("#box", "::before").boxSizing,
        heading: [style("h1").marginTop, style("h1").fontSize],
        list: [style("ul").paddingInlineStart, style("li").listStyleType],
        focus: [document.activeElement?.id, style("#native").outlineStyle, style("#native").outlineWidth],
        mtoneHeight: document.querySelector(".mt-btn").getBoundingClientRect().height,
      };
    });
  }

  const ua = await render("");
  const plain = await render(componentCss);
  for (const key of ["rootFont", "controls", "bodyMargin", "box", "pseudoBox", "heading", "list", "focus"]) {
    assert.deepEqual(plain[key], ua[key], `styles.css alone must not reset ${key}`);
  }
  assert.equal(plain.mtoneHeight, 32, "mtone Button works with no global reset");

  for (const font of plain.componentFonts) assert.deepEqual(normalize(font), stack);
  for (const font of plain.codeFonts) assert.match(font, /monospace/);
  const appWithoutReset = await render(componentCss + "html { font-family: serif; } #native { font-family: cursive; }");
  assert.equal(appWithoutReset.rootFont, "serif");
  assert.equal(appWithoutReset.controls[0], "cursive");
  assert.deepEqual(appWithoutReset.componentFonts, plain.componentFonts);
  const enabled = await render(optionalCss + componentCss);
  const resetOnly = await render(optionalCss);
  assert.deepEqual(normalize(resetOnly.rootFont), stack, "reset.css ships the font default on its own");
  assert.deepEqual(normalize(enabled.rootFont), stack);
  assert.deepEqual(enabled.componentFonts, plain.componentFonts);
  assert.deepEqual(enabled.codeFonts, plain.codeFonts);
  assert.deepEqual(enabled.controls, Array(4).fill(enabled.rootFont));
  assert.equal(enabled.bodyMargin, "0px");
  assert.equal(enabled.box, "border-box");
  assert.equal(enabled.pseudoBox, "border-box");
  for (const key of ["heading", "list", "focus", "mtoneHeight"]) {
    assert.deepEqual(enabled[key], plain[key], `reset must preserve ${key}`);
  }

  const overridden = await render(
    "@layer mtone-reset, app; @layer app { html { font-family: serif } #box { box-sizing: content-box } }"
      + optionalCss + componentCss,
  );
  assert.equal(overridden.rootFont, "serif");
  assert.deepEqual(overridden.controls, Array(4).fill("serif"));
  assert.equal(overridden.box, "content-box");
  const tokenOverride = await render(
    "@layer mtone-defaults, mtone-reset, app; @layer app { :root { --mt-ui-font: serif; } }"
      + componentCss + optionalCss,
  );
  assert.equal(tokenOverride.rootFont, "serif");
  assert.deepEqual(tokenOverride.componentFonts, plain.componentFonts.map(() => "serif"));
  assert.deepEqual(tokenOverride.codeFonts, plain.codeFonts);
  console.log("CSS entries: independent fonts, standalone components, override, code and native defaults verified");
} finally {
  await browser.close();
}
