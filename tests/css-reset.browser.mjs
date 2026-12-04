import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, MtoneProvider } from "@bixlab/mtone";

const readStyles = (file) =>
  readFileSync(new URL(`../packages/mtone/dist/${file}`, import.meta.url), "utf8");
const componentCss = readStyles("styles.css");
const optionalCss = readStyles("reset.css");
const content = `
  <article id="box"><h1>Heading</h1><ul><li>List item</li></ul></article>
  <button id="native">Native button</button>
  <input aria-label="Input"><select aria-label="Select"><option>Option</option></select>
  <textarea aria-label="Text"></textarea>
  ${renderToStaticMarkup(createElement(MtoneProvider, null,
    createElement(Button, null, "mtone button")))}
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
        controls: ["#native", "input", "select", "textarea"].map((selector) => style(selector).fontFamily),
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

  const enabled = await render(optionalCss + componentCss);
  const stack = ["Inter", "-apple-system", "BlinkMacSystemFont", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "sans-serif"];
  assert.deepEqual(enabled.rootFont.split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")), stack);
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
  console.log("CSS reset: opt-in, exact font stack, application override, and native defaults verified");
} finally {
  await browser.close();
}
