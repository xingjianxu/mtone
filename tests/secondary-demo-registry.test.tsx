import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { secondaryDocSections } from "../apps/docs/secondary-demo-registry";
import type { DocSection } from "../apps/docs/doc-section";

describe("standalone component demos", () => {
  test.each(Object.entries(secondaryDocSections))(
    "%s ships matching public-import examples with unique anchors",
    (_, sections) => {
      const ids = new Set<string>();
      function verify(section: DocSection) {
        expect(ids.has(section.id)).toBe(false);
        ids.add(section.id);
        expect(section.title).toBeTruthy();
        if (section.Demo) {
          expect(section.source).toContain('from "@bixlab/mtone"');
          expect(section.source).toContain("export default function Demo()");
          expect(section.source).not.toContain("packages/mtone/src");
          expect(renderToStaticMarkup(<section.Demo />)).not.toBe("");
        } else {
          expect(section.children?.length).toBeGreaterThan(0);
        }
        section.children?.forEach(verify);
      }
      sections.forEach(verify);
    },
  );
});

test("DatePicker has independently linkable precision and datetime selection demos", () => {
  const [precisions, modes, ranges] = secondaryDocSections.DatePicker;
  const children = (section: DocSection) => section.children ?? [];
  expect(children(precisions).map(({ id }) => id)).toEqual(
    ["date", "week", "month", "quarter", "year", "datetime"].map((precision) => `precision-${precision}`),
  );
  expect(children(ranges).map(({ id }) => id)).toEqual(
    ["date", "week", "month", "quarter", "year", "datetime"].map((precision) => `range-${precision}`),
  );
  expect(children(ranges).every(({ source }) => source?.includes('mode="range"'))).toBe(true);
  expect(children(modes).map(({ id }) => id)).toEqual(["mode-single", "mode-range", "mode-multiple"]);
  for (const [mode, demo] of ["single", "range", "multiple"].map((mode, index) => [mode, children(modes)[index]] as const)) {
    expect(demo.source).toContain('precision="datetime"');
    expect(demo.source).toContain(`mode="${mode}"`);
  }
});


test("Rate exposes dedicated demos for each major rating capability", () => {
  const sections = secondaryDocSections.Rate;
  expect(sections.map(({ id }) => id)).toEqual([
    "usage", "sizes", "half", "copywriting", "readonly", "clear", "character", "custom", "rtl",
  ]);
  expect(sections.find(({ id }) => id === "readonly")?.source).toContain("readOnly");
  expect(sections.find(({ id }) => id === "copywriting")?.source).toContain("RateTooltip");
  expect(sections.find(({ id }) => id === "clear")?.source).toContain("allowClear={false}");
});

test("HoverCard exposes the keyboard-links demo with two supplemental links", () => {
  const section = secondaryDocSections.HoverCard?.find(
    ({ id }) => id === "keyboard-links",
  );
  expect(section?.source ?? "").toContain('href="#/components/Button"');
  expect(section?.source ?? "").toContain('href="#/components/Popover"');
  const Demo = section?.Demo;
  expect(Demo && renderToStaticMarkup(<Demo />)).toContain("作者预览");
});
