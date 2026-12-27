import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { secondaryDocSections } from "../apps/docs/secondary-demo-registry";
import type { DocSection } from "../apps/docs/doc-section";
import { datePickerExampleSettings, datePickerPrecisions, datePickerSectionTarget } from "../apps/docs/date-picker-navigation";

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

test("DatePicker precision links preserve the selected mode and the value demo", () => {
  for (const precision of datePickerPrecisions) {
    for (const mode of ["single", "range"] as const) {
      const id = `${mode === "single" ? "precision" : "range"}-${precision}`;
      expect(datePickerExampleSettings(id)).toEqual({ mode, precision });
      expect(datePickerSectionTarget(id)).toBe("interactive");
    }
  }
  expect(datePickerExampleSettings("mode-range")).toEqual(datePickerExampleSettings("range-datetime"));
  expect(datePickerSectionTarget("mode-multiple")).toBe("mode-multiple");
  const [chips, confirm] = secondaryDocSections.DatePicker;
  expect(chips.source).toContain('mode="multiple"');
  expect(confirm.source).toContain('onValueChange={setRange}');
});

test("Rate groups scoring and presentation while keeping all original demo anchors", () => {
  const [score, appearance, rtl] = secondaryDocSections.Rate;
  expect(score.children?.map(({ id }) => id)).toEqual(["usage", "half", "clear", "copywriting"]);
  expect(appearance.children?.map(({ id }) => id)).toEqual(["readonly", "sizes", "character", "custom"]);
  expect(rtl.id).toBe("rtl");
  expect(appearance.children?.find(({ id }) => id === "readonly")?.source).toContain("readOnly");
  expect(score.children?.find(({ id }) => id === "copywriting")?.source).toContain("RateTooltip");
  expect(score.children?.find(({ id }) => id === "clear")?.source).toContain("allowClear={false}");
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
