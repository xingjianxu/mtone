import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it.each([
  ["calendar.css", ".mt-calendar-day[data-selected]:not(:disabled)"],
  ["transfer.css", ".mt-transfer-row[data-selected]:not([data-disabled])"],
  ["data.css", '.mt-pagination-pages .mt-btn[aria-current="page"]:not(:disabled)'],
  ["table-of-contents.css", ".mt-toc-link[aria-current]"],
])("shares selection colors in %s", (file, selector) => {
  const css = readFileSync("packages/mtone/src/" + file, "utf8");
  const at = css.indexOf(selector + " {");
  expect(at).toBeGreaterThan(-1);
  const rule = css.slice(at).split("}")[0];
  expect(rule).toContain("var(--mt-selected-bg,");
  expect(rule).toContain("var(--mt-selected-text,");
});
