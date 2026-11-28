import {
  addDays,
  dateKey,
  isoWeek,
  parseCalendarDate,
  setMonth,
} from "./calendar-model";

export type DatePickerPrecision =
  "date" | "week" | "month" | "quarter" | "year" | "datetime";
export const firstDate = "0001-01-01";
export const lastDate = "9999-12-31";
export const todayKey = () => {
  const now = new Date();
  return [
    String(now.getFullYear()).padStart(4, "0"),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

export function startOf(value: string, precision: DatePickerPrecision): string {
  if (precision === "week") {
    const day = parseCalendarDate(value)!.getUTCDay() || 7;
    return value < "0001-01-07" ? firstDate : addDays(value, 1 - day);
  }
  const year = value.slice(0, 4);
  const month = Number(value.slice(5, 7));
  if (precision === "year") return year + "-01-01";
  if (precision === "quarter")
    return (
      year +
      "-" +
      String(Math.floor((month - 1) / 3) * 3 + 1).padStart(2, "0") +
      "-01"
    );
  if (precision === "month") return value.slice(0, 7) + "-01";
  return value;
}

export function validPickerValue(
  value: string,
  precision: DatePickerPrecision,
): boolean {
  if (precision === "datetime")
    return (
      !!parseCalendarDate(value.slice(0, 10)) &&
      /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
    );
  return !!parseCalendarDate(value) && startOf(value, precision) === value;
}

export function formatPickerValue(
  value: string,
  precision: DatePickerPrecision,
): string {
  if (!validPickerValue(value, precision)) return value;
  if (precision === "datetime") return value.replace("T", " ");
  if (precision === "year") return value.slice(0, 4);
  if (precision === "month") return value.slice(0, 7);
  if (precision === "quarter")
    return value.slice(0, 4) + "-Q" + Math.ceil(Number(value.slice(5, 7)) / 3);
  if (precision === "week") {
    const thursday = addDays(value, 3);
    return (
      thursday.slice(0, 4) + "-W" + String(isoWeek(thursday)).padStart(2, "0")
    );
  }
  return value;
}

export function parsePickerText(
  text: string,
  precision: DatePickerPrecision,
): string | null {
  const t = text.trim();
  if (validPickerValue(t, precision)) return t;
  let value = t;
  if (precision === "datetime") value = t.replace(" ", "T");
  if (precision === "year") value = t + "-01-01";
  if (precision === "month") value = t + "-01";
  if (precision === "quarter") {
    const m = /^(\d{4})-Q([1-4])$/i.exec(t);
    if (!m) return null;
    value =
      m[1] + "-" + String((Number(m[2]) - 1) * 3 + 1).padStart(2, "0") + "-01";
  }
  if (precision === "week") {
    const m = /^(\d{4})-W(\d{2})$/i.exec(t);
    if (!m || !parseCalendarDate(m[1] + "-01-04") || +m[2] < 1 || +m[2] > 53)
      return null;
    value = addDays(startOf(m[1] + "-01-04", "week"), (Number(m[2]) - 1) * 7);
    if (formatPickerValue(value, "week") !== t.toUpperCase()) return null;
  }
  return validPickerValue(value, precision) ? value : null;
}

export function periodEnd(
  value: string,
  precision: DatePickerPrecision,
): string {
  if (precision === "week")
    return value > "9999-12-25" ? lastDate : addDays(value, 6);
  const months =
    precision === "month"
      ? 1
      : precision === "quarter"
        ? 3
        : precision === "year"
          ? 12
          : 0;
  if (!months) return value.slice(0, 10);
  const date = parseCalendarDate(value)!;
  date.setUTCMonth(date.getUTCMonth() + months, 0);
  return +date > +parseCalendarDate(lastDate)! ? lastDate : dateKey(date);
}

export function monthMove(value: string, count: number): string {
  const date = parseCalendarDate(value)!;
  return setMonth(value, date.getUTCFullYear(), date.getUTCMonth() + count);
}
