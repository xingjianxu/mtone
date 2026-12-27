import type { DatePickerPrecision } from "../../packages/mtone/src";

export type DatePickerExampleMode = "single" | "range" | "multiple";

export const datePickerPrecisions = [
  "date",
  "week",
  "month",
  "quarter",
  "year",
  "datetime",
] as const;

type DatePickerSettings = {
  mode: DatePickerExampleMode;
  precision: DatePickerPrecision;
};

export function datePickerExampleSettings(
  section?: string,
): DatePickerSettings | undefined {
  if (section === "precisions") return { mode: "single", precision: "date" };
  if (section === "selection-modes" || section === "mode-single")
    return { mode: "single", precision: "datetime" };
  if (section === "range-precisions")
    return { mode: "range", precision: "date" };
  if (section === "mode-range") return { mode: "range", precision: "datetime" };

  for (const precision of datePickerPrecisions) {
    if (section === `precision-${precision}`)
      return { mode: "single", precision };
    if (section === `range-${precision}`) return { mode: "range", precision };
  }
  return undefined;
}

export function datePickerSectionTarget(section: string): string {
  return datePickerExampleSettings(section) ? "interactive" : section;
}
