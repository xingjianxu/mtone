import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { ClearMark } from "./clear-mark";
import { Button, cn, useMtone } from "./basic";
import { useFieldsetDisabled } from "./fieldset-context";
import { FloatingSurface } from "./floating-surface";
import { addDays, parseCalendarDate } from "./calendar-model";
import {
  firstDate,
  formatPickerValue,
  lastDate,
  monthMove,
  parsePickerText,
  periodEnd,
  startOf,
  todayKey,
  validPickerValue,
  type DatePickerPrecision,
} from "./date-picker-model";

export type { DatePickerPrecision } from "./date-picker-model";
export type DatePickerRange = readonly [string, string];
export interface DatePickerPreset<T> {
  label: React.ReactNode;
  value: T | (() => T);
}
export interface DatePickerCommonProps {
  precision?: DatePickerPrecision;
  /** Inclusive calendar dates, in YYYY-MM-DD. */
  min?: string;
  max?: string;
  disabledDate?: (
    date: string,
    info: { from?: string; precision: DatePickerPrecision },
  ) => boolean;
  disabled?: boolean;
  label?: string;
  clearable?: boolean;
  readOnly?: boolean;
  className?: string;
  name?: string;
  placeholder?: string;
  confirm?: boolean;
  panelDate?: string;
  placement?: "top" | "bottom";
  size?: "sm" | "md" | "lg";
  status?: "error" | "warning";
  cellRender?: (
    value: string,
    defaultLabel: React.ReactNode,
  ) => React.ReactNode;
  footer?: React.ReactNode;
  format?: (value: string) => string;
  parse?: (text: string) => string | null;
}
type Selection<T> = {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  presets?: readonly DatePickerPreset<T>[];
};
export type DatePickerProps = DatePickerCommonProps &
  (
    | ({ mode?: "single" } & Selection<string>)
    | ({ mode: "range" } & Selection<DatePickerRange | null>)
    | ({ mode: "multiple" } & Selection<readonly string[]>)
  );

type RangeEndpoint = 0 | 1;
type RangeDraft = [string, string];
type RangeEdits = [string | null, string | null];

function updateEndpoint<T>(
  pair: [T, T],
  endpoint: RangeEndpoint,
  value: T,
): [T, T] {
  return endpoint === 0 ? [value, pair[1]] : [pair[0], value];
}

function pickerPanel(
  view: string,
  precision: DatePickerPrecision,
  zh: boolean,
  range: boolean,
) {
  const date = parseCalendarDate(view)!;
  const year = date.getUTCFullYear();
  const decade = Math.floor(year / 10) * 10;
  const dayGrid =
    precision === "date" || precision === "datetime" || precision === "week";
  const start = view.slice(0, 7) + "-01";
  const prefix = String(year).padStart(4, "0");
  const offset = (parseCalendarDate(start)!.getUTCDay() + 6) % 7;
  const caption = dayGrid
    ? new Intl.DateTimeFormat(zh ? "zh-CN" : "en", {
        year: "numeric",
        month: "long",
        timeZone: "UTC",
      }).format(date)
    : precision === "year"
      ? `${decade || 1} – ${Math.min(9999, decade + 9)}`
      : zh
        ? `${year} 年`
        : String(year);
  const cols =
    precision === "week"
      ? 1
      : dayGrid
        ? 7
        : precision === "quarter"
          ? 4
          : range
            ? 3
            : precision === "year"
              ? 5
              : 4;
  type Cell = { key: string; label: string | number; outside?: boolean };
  const cells: (Cell | null)[] = dayGrid
    ? Array.from({ length: precision === "week" ? 6 : 42 }, (_, i) => {
        const d = addDays(start, (precision === "week" ? i * 7 : i) - offset);
        if (!parseCalendarDate(d)) return null;
        return {
          key: d,
          label:
            precision === "week"
              ? formatPickerValue(d, "week")
              : Number(d.slice(-2)),
          outside: precision !== "week" && d.slice(0, 7) !== start.slice(0, 7),
        };
      })
    : Array.from(
        {
          length:
            precision === "year"
              ? range
                ? 12
                : 10
              : precision === "quarter"
                ? 4
                : 12,
        },
        (_, i) => {
          if (precision === "year") {
            const y = decade + i - (range ? 1 : 0);
            return y > 0 && y <= 9999
              ? {
                  key: String(y).padStart(4, "0") + "-01-01",
                  label: y,
                  outside: y < decade || y >= decade + 10,
                }
              : null;
          }
          const d =
            prefix +
            "-" +
            String(precision === "quarter" ? i * 3 + 1 : i + 1).padStart(
              2,
              "0",
            ) +
            "-01";
          return {
            key: d,
            label:
              precision === "quarter"
                ? "Q" + (i + 1)
                : new Intl.DateTimeFormat(zh ? "zh-CN" : "en", {
                    month: "short",
                    timeZone: "UTC",
                  }).format(parseCalendarDate(d)!),
          };
        },
      );
  return {
    caption,
    cells,
    cols,
    groups: Array.from({ length: Math.ceil(cells.length / cols) }, (_, i) =>
      cells.slice(i * cols, (i + 1) * cols),
    ),
  };
}

export function DatePicker(props: DatePickerProps) {
  const {
    precision = "date",
    clearable = true,
    disabledDate,
    min,
    max,
    label,
    name,
    className,
    readOnly = false,
    confirm = precision === "datetime",
    panelDate,
    placement = "bottom",
    size = "md",
    status,
    cellRender,
    footer,
    format,
    parse,
    placeholder,
  } = props;
  const mode = props.mode ?? "single";
  const isRange = mode === "range";
  const dualPeriod = isRange && precision !== "datetime";
  const disabled = useFieldsetDisabled(props.disabled);
  const zh = useMtone().locale === "zh";
  const t = (zhText: string, en: string) => (zh ? zhText : en);
  const inputLabel = label ?? t("选择日期", "Choose date");
  const blank = mode === "range" ? null : mode === "multiple" ? [] : "";
  type Value = string | DatePickerRange | readonly string[] | null;
  const [local, setLocal] = React.useState<Value>(
    () => props.defaultValue ?? blank,
  );
  const current = props.value === undefined ? local : props.value;
  const asList = (v: Value): readonly string[] =>
    typeof v === "string" ? (v ? [v] : []) : (v ?? []);
  const selected = asList(current).filter((v) =>
    validPickerValue(v, precision),
  );
  const display = (v: string) => format?.(v) ?? formatPickerValue(v, precision);
  const shown = selected.map(display).join(mode === "range" ? " – " : ", ");
  const first = min && parseCalendarDate(min) ? min : firstDate;
  const last = max && parseCalendarDate(max) ? max : lastDate;
  const today = todayKey();
  const clamp = (v: string) => (v < first ? first : v > last ? last : v);
  const noteId = React.useId();
  const triggerId = React.useId();
  const endTriggerId = React.useId();
  const [rangeEndpoint, setRangeEndpoint] = React.useState<RangeEndpoint>(0);
  const [rangeDraft, setRangeDraft] = React.useState<RangeDraft>(["", ""]);
  const [rangeEdits, setRangeEdits] = React.useState<RangeEdits>([null, null]);
  const [rangeTimes, setRangeTimes] = React.useState<RangeDraft>([
    "00:00",
    "00:00",
  ]);
  const rangeFieldRef = React.useRef<HTMLSpanElement>(null);
  const startRef = React.useRef<HTMLInputElement>(null);
  const endRef = React.useRef<HTMLInputElement>(null);
  const advancingRange = React.useRef(false);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const [wide, setWide] = React.useState(
    () => typeof window !== "undefined" && window.innerWidth >= 540,
  );
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [invalid, setInvalid] = React.useState(false);
  const [draft, setDraft] = React.useState<readonly string[]>([]);
  const values = isRange ? rangeDraft.filter(Boolean).sort() : draft;
  const [view, setView] = React.useState(today);
  const [active, setActive] = React.useState(today);
  const [time, setTime] = React.useState("00:00");
  const [lastChosen, setLastChosen] = React.useState<string>();
  const [hover, setHover] = React.useState<string>();
  const initialCell = React.useRef<HTMLButtonElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const focusCalendarOnOpen = React.useRef(false);
  const focusNext = React.useRef(false);
  const dateOk = (v: string, from?: string) => {
    if (!validPickerValue(v, precision)) return false;
    const d = v.slice(0, 10);
    return (
      first <= last &&
      d <= last &&
      periodEnd(d, precision) >= first &&
      !disabledDate?.(d, { from: from?.slice(0, 10), precision })
    );
  };
  const emit = (v: Value) => {
    const values = asList(v);
    if (
      disabled ||
      readOnly ||
      values.some(
        (date, i) =>
          !dateOk(date, mode === "range" && i === 1 ? values[0] : undefined),
      )
    )
      return false;
    if (props.value === undefined) setLocal(v);
    if (props.mode === "range")
      props.onValueChange?.(v as DatePickerRange | null);
    else if (props.mode === "multiple")
      props.onValueChange?.(v as readonly string[]);
    else props.onValueChange?.(v as string);
    setInvalid(false);
    setEditing(null);
    setRangeEdits([null, null]);
    return true;
  };
  const resetPanel = (endpoint = rangeEndpoint) => {
    const candidate =
      (isRange ? (selected[endpoint] ?? selected[0]) : selected[0])?.slice(
        0,
        10,
      ) ??
      panelDate ??
      today;
    const d = clamp(parseCalendarDate(candidate) ? candidate : today);
    setView(d);
    setActive(startOf(d, precision));
    setDraft(selected);
    setRangeDraft([selected[0] ?? "", selected[1] ?? ""]);
    setRangeEdits([null, null]);
    setRangeTimes([
      selected[0]?.slice(11) || "00:00",
      selected[1]?.slice(11) || "00:00",
    ]);
    setHover(undefined);
    setTime(selected[0]?.slice(11) || "00:00");
    setLastChosen(selected[0]);
  };
  const requestOpen = (next: boolean, endpoint = rangeEndpoint) => {
    if (next && (disabled || readOnly)) return;
    if (next && !open) resetPanel(endpoint);
    if (!next && isRange) setRangeEdits([null, null]);
    setOpen(next);
  };
  const liveOpen = open && !disabled && !readOnly;
  React.useLayoutEffect(() => {
    if (focusNext.current) {
      initialCell.current?.focus();
      focusNext.current = false;
    }
  }, [active, view]);
  React.useLayoutEffect(() => {
    if (
      !liveOpen ||
      !dualPeriod ||
      !panelRef.current ||
      typeof ResizeObserver === "undefined"
    )
      return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWide(entry.contentRect.width >= 500);
    });
    observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, [liveOpen, dualPeriod]);
  const dayGrid =
    precision === "date" || precision === "datetime" || precision === "week";
  const navStep = dayGrid ? 1 : precision === "year" ? 120 : 12;
  const nextView = monthMove(view, navStep);
  const firstPanel = pickerPanel(view, precision, zh, isRange);
  const isSamePeriod = (a: string, b: string) =>
    dayGrid
      ? a.slice(0, 7) === b.slice(0, 7)
      : precision === "year"
        ? Math.floor(Number(a.slice(0, 4)) / 10) ===
          Math.floor(Number(b.slice(0, 4)) / 10)
        : a.slice(0, 4) === b.slice(0, 4);
  const panels =
    dualPeriod && wide && !isSamePeriod(view, nextView)
      ? [firstPanel, pickerPanel(nextView, precision, zh, true)]
      : [firstPanel];
  const cells = panels.flatMap((panel) => panel.cells);
  const groups = panels.flatMap((panel) => panel.groups);
  const cols = firstPanel.cols;
  const candidateValue = (d: string) =>
    precision === "datetime"
      ? d + "T" + (isRange ? rangeTimes[rangeEndpoint] : time)
      : d;
  const inProgress =
    isRange && rangeEndpoint === 1 && !!rangeDraft[0] && !rangeDraft[1];
  const rangeFocus = (endpoint: RangeEndpoint) =>
    (endpoint ? endRef : startRef).current?.focus();
  const changeEndpoint = (endpoint: RangeEndpoint) => {
    setRangeEndpoint(endpoint);
    setHover(undefined);
  };
  const updateRange = (
    endpoint: RangeEndpoint,
    value: string,
    advance: boolean,
    submit: boolean,
  ) => {
    const pair = updateEndpoint(rangeDraft, endpoint, value);
    const ordered = [...pair].sort() as RangeDraft;
    if (
      value &&
      (!dateOk(value, endpoint === 1 ? pair[0] || undefined : undefined) ||
        (pair.every(Boolean) &&
          !ordered.every((v, index) =>
            dateOk(v, index ? ordered[0] : undefined),
          )))
    )
      return false;
    const result =
      pair.every(Boolean) && (endpoint === 1 || !advance) ? ordered : pair;
    setRangeDraft(result);
    setRangeEdits((edits) => updateEndpoint(edits, endpoint, null));
    if (precision === "datetime" && value)
      setRangeTimes(
        result.map(
          (v, index) => v.slice(11) || rangeTimes[index],
        ) as RangeDraft,
      );
    if (advance && endpoint === 0) {
      changeEndpoint(1);
      advancingRange.current = true;
      rangeFocus(1);
      advancingRange.current = false;
    }
    if (
      submit &&
      !confirm &&
      result.every(Boolean) &&
      (endpoint === 1 || !advance) &&
      emit(ordered)
    )
      setOpen(false);
    return true;
  };
  const parseEndpoint = (text: string) =>
    text.trim() ? (parse ? parse(text) : parsePickerText(text, precision)) : "";
  const pendingRange = rangeEdits
    .map((text, endpoint) =>
      text === null ? rangeDraft[endpoint] : parseEndpoint(text),
    )
    .filter((value): value is string => !!value)
    .sort();
  const canApplyRange =
    pendingRange.length === 2 &&
    pendingRange.every((value, index) =>
      dateOk(value, index ? pendingRange[0] : undefined),
    );
  const commitRangeText = (endpoint: RangeEndpoint, advance: boolean) => {
    const text = rangeEdits[endpoint];
    if (text === null || advancingRange.current) return;
    const value = parseEndpoint(text);
    if (
      value === null ||
      !updateRange(endpoint, value, advance && !!value, true)
    ) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    if (value && advance) {
      setActive(value.slice(0, 10));
      if (endpoint === 0) setView(clamp(value.slice(0, 10)));
    }
  };
  const nextValue = (values: readonly string[]): Value =>
    mode === "single"
      ? (values[0] ?? "")
      : mode === "multiple"
        ? values
        : values.length === 2
          ? [values[0], values[1]]
          : null;
  const choose = (d: string) => {
    const v = candidateValue(d);
    if (isRange) {
      if (updateRange(rangeEndpoint, v, true, true)) {
        setInvalid(false);
        setActive(d);
        setHover(undefined);
      }
      return;
    }
    if (!dateOk(v)) return;
    const next =
      mode === "multiple"
        ? draft.includes(v)
          ? draft.filter((x) => x !== v)
          : [...draft, v].sort()
        : [v];
    setDraft(next);
    setActive(d);
    setHover(undefined);
    setLastChosen(v);
    if (!confirm && emit(nextValue(next)) && mode !== "multiple")
      setOpen(false);
  };
  const navigate = (diff: number) => {
    const v = monthMove(view, diff);
    setView(v);
    setActive(startOf(clamp(v), precision));
  };
  const pageOk = (diff: number) => {
    const v = monthMove(view, diff);
    if (v === view) return false;
    const a = dayGrid
      ? v.slice(0, 7) + "-01"
      : precision === "year"
        ? String(Math.floor(Number(v.slice(0, 4)) / 10) * 10 || 1).padStart(
            4,
            "0",
          ) + "-01-01"
        : v.slice(0, 4) + "-01-01";
    const b = dayGrid
      ? periodEnd(a, "month")
      : precision === "year"
        ? String(
            Math.min(9999, Math.floor(Number(v.slice(0, 4)) / 10) * 10 + 9),
          ).padStart(4, "0") + "-12-31"
        : v.slice(0, 4) + "-12-31";
    return a <= last && b >= first;
  };
  const usable = (v: string) =>
    dateOk(
      candidateValue(v),
      isRange && rangeEndpoint === 1 ? rangeDraft[0] || undefined : undefined,
    );
  const isCell = (cell: (typeof cells)[number]) =>
    cell && (!isRange || !cell.outside) && usable(cell.key);
  const tabCell = cells.some((c) => c?.key === active && isCell(c))
    ? active
    : cells.find(isCell)?.key;
  const tabPanel = panels.findIndex((panel) =>
    panel.cells.some((c) => c?.key === tabCell && isCell(c)),
  );
  const keydown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    key: string,
  ) => {
    const delta = (
      {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -cols,
        ArrowDown: cols,
        Home: -1,
        End: 1,
        PageUp: -1,
        PageDown: 1,
      } as Record<string, number>
    )[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    const move = (source: string, amount: number) =>
      dayGrid
        ? addDays(source, amount * (precision === "week" ? 7 : 1))
        : monthMove(
            source,
            amount *
              (precision === "year" ? 12 : precision === "quarter" ? 3 : 1),
          );
    let next = event.key.startsWith("Page")
      ? startOf(monthMove(key, delta * navStep), precision)
      : event.key === "Home" || event.key === "End"
        ? ((groups.find((g) => g.some((c) => c?.key === key)) ?? [])
            .filter(isCell)
            .at(event.key === "Home" ? 0 : -1)?.key ?? key)
        : move(key, delta);
    for (let i = 0; i < 366 && parseCalendarDate(next); i++) {
      if (usable(next)) {
        if (next !== key) {
          focusNext.current = true;
          setActive(next);
          if (
            !isRange ||
            (!isSamePeriod(next, view) &&
              !(panels.length === 2 && isSamePeriod(next, nextView)))
          )
            setView(next);
        }
        return;
      }
      const further = move(next, delta);
      if (further === next) return;
      next = further;
    }
  };
  const valueInBand = (key: string) => {
    const range = isRange
      ? inProgress && hover
        ? [rangeDraft[0], hover].sort()
        : values
      : [];
    return (
      range.length === 2 &&
      key > range[0].slice(0, 10) &&
      key < range[1].slice(0, 10)
    );
  };
  const rangeLabel = (endpoint: RangeEndpoint) => {
    const [cnUnit, enUnit] = {
      date: ["日期", "date"],
      datetime: ["日期时间", "date and time"],
      week: ["周", "week"],
      month: ["月份", "month"],
      quarter: ["季度", "quarter"],
      year: ["年份", "year"],
    }[precision];
    return zh
      ? (endpoint ? "结束" : "开始") + cnUnit
      : (endpoint ? "End " : "Start ") + enUnit;
  };
  const weekdays = zh
    ? ["一", "二", "三", "四", "五", "六", "日"]
    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const weekView = isRange && precision === "week";
  const rangeTimeChange = (endpoint: RangeEndpoint, next: string) => {
    if (!next) return;
    if (!rangeDraft[endpoint]) {
      setRangeTimes((prev) => updateEndpoint(prev, endpoint, next));
      return;
    }
    // Do not reorder or submit when only editing a time; Apply validates the complete pair.
    setRangeTimes((prev) => updateEndpoint(prev, endpoint, next));
    setRangeDraft((prev) =>
      updateEndpoint(prev, endpoint, prev[endpoint].slice(0, 10) + "T" + next),
    );
  };
  const cssVars = cn("mt-date-picker", className);
  const validateText = (text: string) => {
    if (text.trim() === "") return emit("");
    const p = parse ? parse(text) : parsePickerText(text, precision);
    return !!p && emit(p);
  };
  return (
    <div
      className={cssVars}
      data-size={size}
      data-status={invalid ? "error" : status}
    >
      {name && (
        <input
          type="hidden"
          name={name}
          disabled={disabled}
          value={
            mode === "single"
              ? (selected[0] ?? "")
              : JSON.stringify(current ?? blank)
          }
        />
      )}
      <Popover.Root
        open={liveOpen}
        triggerId={isRange && rangeEndpoint === 1 ? endTriggerId : triggerId}
        onOpenChange={(next, details) => {
          if (
            mode !== "multiple" &&
            !next &&
            details.reason === "trigger-press"
          ) {
            // Repositioning the caret is not a request to close the calendar.
            details.cancel();
            return;
          }
          requestOpen(next);
        }}
        modal={false}
      >
        <span className="mt-date-field" ref={rangeFieldRef}>
          {mode === "single" ? (
            <Popover.Trigger
              id={triggerId}
              nativeButton={false}
              role="combobox"
              disabled={disabled || readOnly}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter")
                  event.preventBaseUIHandler();
                if (event.key === "ArrowDown" && !disabled && !readOnly) {
                  event.preventDefault();
                  if (liveOpen) initialCell.current?.focus();
                  else {
                    focusCalendarOnOpen.current = true;
                    requestOpen(true);
                  }
                }
                if (event.key === "Enter" && editing !== null) {
                  event.preventDefault();
                  setInvalid(!validateText(inputRef.current?.value ?? editing));
                }
                if (event.key === "Escape" && !liveOpen) {
                  setEditing(null);
                  setInvalid(false);
                }
              }}
              onKeyUp={(event) => {
                if (event.key === " ") event.preventBaseUIHandler();
              }}
              render={
                <input
                  ref={inputRef}
                  className="mt-input mt-date-text"
                  type="text"
                  disabled={disabled}
                  readOnly={readOnly}
                  aria-label={inputLabel}
                  aria-invalid={invalid || status === "error" || undefined}
                  aria-describedby={invalid ? noteId : undefined}
                  value={editing ?? shown}
                  placeholder={
                    placeholder ??
                    {
                      date: "YYYY-MM-DD",
                      week: "YYYY-Www",
                      month: "YYYY-MM",
                      quarter: "YYYY-Qn",
                      year: "YYYY",
                      datetime: "YYYY-MM-DD HH:mm",
                    }[precision]
                  }
                  onChange={(event) => {
                    const next = event.target.value;
                    setEditing(next);
                    setInvalid(false);
                    if (next.length >= 4) validateText(next);
                  }}
                  onBlur={(event) => {
                    if (editing !== null && !validateText(event.target.value))
                      setInvalid(true);
                  }}
                />
              }
            />
          ) : isRange ? (
            <div className="mt-date-range-inputs">
              {([0, 1] as const).map((endpoint) => {
                const field = (liveOpen ? rangeDraft : selected)[endpoint];
                const endpointName = rangeLabel(endpoint);
                return (
                  <React.Fragment key={endpoint}>
                    {endpoint === 1 && (
                      <ArrowRight
                        size={14}
                        className="mt-date-range-arrow"
                        aria-hidden="true"
                      />
                    )}
                    <Popover.Trigger
                      id={endpoint ? endTriggerId : triggerId}
                      nativeButton={false}
                      role="combobox"
                      disabled={disabled || readOnly}
                      onKeyDown={(event) => {
                        if (["Enter", " ", "ArrowDown"].includes(event.key))
                          event.preventBaseUIHandler();
                        if (event.key === "Enter") {
                          event.preventDefault();
                          commitRangeText(endpoint, true);
                        } else if (
                          event.key === "ArrowDown" &&
                          !disabled &&
                          !readOnly
                        ) {
                          event.preventDefault();
                          if (liveOpen) initialCell.current?.focus();
                          else {
                            focusCalendarOnOpen.current = true;
                            requestOpen(true);
                          }
                        }
                      }}
                      onKeyUp={(event) => {
                        if (event.key === " ") event.preventBaseUIHandler();
                      }}
                      render={
                        <input
                          ref={endpoint ? endRef : startRef}
                          className="mt-input mt-date-text"
                          type="text"
                          disabled={disabled}
                          readOnly={readOnly}
                          aria-label={inputLabel + " · " + endpointName}
                          aria-invalid={
                            (invalid && rangeEndpoint === endpoint) ||
                            status === "error" ||
                            undefined
                          }
                          aria-describedby={
                            invalid && rangeEndpoint === endpoint
                              ? noteId
                              : undefined
                          }
                          data-active={
                            (liveOpen && rangeEndpoint === endpoint) ||
                            undefined
                          }
                          value={
                            rangeEdits[endpoint] ??
                            (field ? display(field) : "")
                          }
                          placeholder={placeholder ?? endpointName}
                          onFocus={() => changeEndpoint(endpoint)}
                          onClick={() => {
                            changeEndpoint(endpoint);
                            if (!liveOpen) requestOpen(true, endpoint);
                          }}
                          onChange={(event) => {
                            const text = event.target.value;
                            if (!liveOpen) requestOpen(true, endpoint);
                            setRangeEdits((edits) =>
                              updateEndpoint(edits, endpoint, text),
                            );
                            setInvalid(false);
                          }}
                          onBlur={() => commitRangeText(endpoint, false)}
                        />
                      }
                    />
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <Popover.Trigger
              id={triggerId}
              className="mt-date-text mt-date-display"
              disabled={disabled || readOnly}
              aria-label={inputLabel}
              title={shown}
            >
              {shown || <span>{placeholder ?? inputLabel}</span>}
            </Popover.Trigger>
          )}
          {clearable && selected.length > 0 && !disabled && !readOnly ? (
            <button
              type="button"
              className="mt-date-action"
              aria-label={t("清除日期", "Clear date")}
              onClick={() => {
                if (emit(blank)) {
                  setDraft([]);
                  setRangeDraft(["", ""]);
                  setOpen(false);
                  if (isRange) rangeFocus(rangeEndpoint);
                  else inputRef.current?.focus();
                }
              }}
            >
              <CalendarDays
                className="mt-date-calendar-icon"
                size={15}
                aria-hidden="true"
              />
              <ClearMark className="mt-date-clear-icon" />
            </button>
          ) : (
            <span className="mt-date-decoration" aria-hidden="true">
              <CalendarDays size={15} />
            </span>
          )}
        </span>
        <FloatingSurface
          width={dualPeriod ? 620 : isRange ? 464 : 352}
          anchor={isRange ? rangeFieldRef : undefined}
          popupClassName="mt-date-popup"
          sticky
          side={placement}
          align="start"
          label={inputLabel + " · " + t("日历", "Calendar")}
          initialFocus={() => {
            if (mode === "multiple") return initialCell.current;
            const moveFocus = focusCalendarOnOpen.current;
            focusCalendarOnOpen.current = false;
            return moveFocus ? initialCell.current : false;
          }}
        >
          <div className="mt-date-panel" ref={panelRef}>
            <div
              className={cn(
                "mt-date-panel-body",
                isRange &&
                  precision === "datetime" &&
                  "mt-date-panel-body--timed",
              )}
            >
              <div
                className="mt-date-calendars"
                onPointerLeave={() => setHover(undefined)}
              >
                {panels.map((panel, panelIndex) => (
                  <div
                    key={panelIndex}
                    className={cn(
                      "mt-date-calendar",
                      isRange && "mt-date-calendar--range",
                    )}
                  >
                    <div className="mt-date-navigation">
                      <div className="mt-date-navigation-actions">
                        {panelIndex === 0 && (
                          <>
                            {isRange && dayGrid && (
                              <Button
                                variant="ghost"
                                iconOnly
                                aria-label={t("上一年", "Previous year")}
                                disabled={!pageOk(-12)}
                                onClick={() => navigate(-12)}
                              >
                                <ChevronsLeft size={16} />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              iconOnly
                              aria-label={t("上一页", "Previous period")}
                              disabled={!pageOk(-navStep)}
                              onClick={() => navigate(-navStep)}
                            >
                              <ChevronLeft size={16} />
                            </Button>
                          </>
                        )}
                      </div>
                      <span aria-live="polite">{panel.caption}</span>
                      <div className="mt-date-navigation-actions">
                        {panelIndex === panels.length - 1 && (
                          <>
                            <Button
                              variant="ghost"
                              iconOnly
                              aria-label={t("下一页", "Next period")}
                              disabled={!pageOk(navStep)}
                              onClick={() => navigate(navStep)}
                            >
                              <ChevronRight size={16} />
                            </Button>
                            {isRange && dayGrid && (
                              <Button
                                variant="ghost"
                                iconOnly
                                aria-label={t("下一年", "Next year")}
                                disabled={!pageOk(12)}
                                onClick={() => navigate(12)}
                              >
                                <ChevronsRight size={16} />
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                    <div
                      role="grid"
                      aria-label={
                        t("可选日期", "Available dates") +
                        (isRange ? " · " + panel.caption : "")
                      }
                      aria-multiselectable={mode !== "single" || undefined}
                    >
                      {dayGrid && (precision !== "week" || weekView) && (
                        <div
                          role="row"
                          className="mt-date-row"
                          style={{
                            gridTemplateColumns: `repeat(${weekView ? 8 : 7},minmax(0,1fr))`,
                          }}
                        >
                          {weekView && (
                            <span role="columnheader">{t("周", "Wk")}</span>
                          )}
                          {weekdays.map((day) => (
                            <span key={day} role="columnheader">
                              {day}
                            </span>
                          ))}
                        </div>
                      )}
                      {panel.groups.map((group, i) => (
                        <div
                          key={i}
                          role="row"
                          className="mt-date-row"
                          style={{
                            gridTemplateColumns: `repeat(${panel.cols},minmax(0,1fr))`,
                          }}
                        >
                          {group.map((c, index) => {
                            if (!c) return <span key={index} />;
                            if (isRange && c.outside)
                              return (
                                <span
                                  key={c.key}
                                  className="mt-date-outside-cell"
                                  aria-hidden="true"
                                >
                                  {c.label}
                                </span>
                              );
                            const picked = values.some(
                              (v) => v.slice(0, 10) === c.key,
                            );
                            const preview =
                              inProgress && hover?.slice(0, 10) === c.key;
                            return (
                              <button
                                key={c.key}
                                type="button"
                                role="gridcell"
                                className={cn(
                                  "mt-date-cell",
                                  weekView && "mt-date-week-cell",
                                )}
                                aria-label={c.key}
                                aria-selected={picked}
                                disabled={!usable(c.key)}
                                tabIndex={
                                  tabCell === c.key && tabPanel === panelIndex
                                    ? 0
                                    : -1
                                }
                                ref={
                                  tabCell === c.key && tabPanel === panelIndex
                                    ? initialCell
                                    : undefined
                                }
                                data-outside={c.outside || undefined}
                                data-in-range={valueInBand(c.key) || undefined}
                                data-range-start={
                                  (isRange &&
                                    picked &&
                                    values[0]?.slice(0, 10) === c.key) ||
                                  undefined
                                }
                                data-range-end={
                                  (isRange &&
                                    picked &&
                                    values[1]?.slice(0, 10) === c.key) ||
                                  undefined
                                }
                                data-range-preview={preview || undefined}
                                aria-current={
                                  c.key === today ? "date" : undefined
                                }
                                onKeyDown={(e) => keydown(e, c.key)}
                                onClick={() => choose(c.key)}
                                onPointerEnter={() => setHover(c.key)}
                              >
                                {cellRender?.(c.key, c.label) ??
                                  (weekView ? (
                                    <>
                                      <span
                                        aria-hidden="true"
                                        className="mt-date-week-number"
                                      >
                                        {String(c.label).slice(-2)}
                                      </span>
                                      {Array.from(
                                        { length: 7 },
                                        (_, offset) => {
                                          const day = addDays(c.key, offset);
                                          return (
                                            <span
                                              key={offset}
                                              aria-hidden="true"
                                            >
                                              {parseCalendarDate(day)
                                                ? Number(day.slice(-2))
                                                : ""}
                                            </span>
                                          );
                                        },
                                      )}
                                    </>
                                  ) : (
                                    c.label
                                  ))}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {precision === "datetime" &&
                (isRange ? (
                  <div className="mt-date-range-times">
                    {([0, 1] as const).map((endpoint) => (
                      <label key={endpoint}>
                        {endpoint
                          ? t("结束时间", "End time")
                          : t("开始时间", "Start time")}
                        <input
                          className="mt-input"
                          type="time"
                          step={60}
                          value={rangeTimes[endpoint]}
                          onChange={(e) =>
                            rangeTimeChange(endpoint, e.target.value)
                          }
                        />
                      </label>
                    ))}
                  </div>
                ) : (
                  <label className="mt-date-time">
                    {t("时间", "Time")}{" "}
                    <input
                      className="mt-input"
                      type="time"
                      value={time}
                      onChange={(e) => {
                        const next = e.target.value;
                        if (!next) return;
                        setTime(next);
                        if (
                          confirm &&
                          lastChosen &&
                          draft.includes(lastChosen)
                        ) {
                          const edited = lastChosen.slice(0, 10) + "T" + next;
                          setDraft(
                            [
                              ...new Set(
                                draft.map((d) =>
                                  d === lastChosen ? edited : d,
                                ),
                              ),
                            ].sort(),
                          );
                          setLastChosen(edited);
                        }
                      }}
                    />
                  </label>
                ))}
            </div>
            {props.presets?.length ? (
              <div className="mt-date-presets">
                {props.presets.map((preset, i) => (
                  <Button
                    key={i}
                    variant="ghost"
                    onClick={() => {
                      const v =
                        typeof preset.value === "function"
                          ? preset.value()
                          : preset.value;
                      const choices = asList(v);
                      if (
                        !choices.every((d, index) =>
                          dateOk(
                            d,
                            mode === "range" && index === 1
                              ? choices[0]
                              : undefined,
                          ),
                        )
                      )
                        return;
                      const next =
                        mode === "multiple" || mode === "range"
                          ? [...choices].sort()
                          : choices;
                      if (isRange) {
                        setRangeDraft([next[0] ?? "", next[1] ?? ""]);
                        setRangeEdits([null, null]);
                        if (precision === "datetime")
                          setRangeTimes([
                            next[0]?.slice(11) || "00:00",
                            next[1]?.slice(11) || "00:00",
                          ]);
                      } else setDraft(next);
                      if (next.length) {
                        setView(clamp(next[0].slice(0, 10)));
                        setActive(next[0].slice(0, 10));
                      }
                      if (
                        !confirm &&
                        emit(nextValue(next)) &&
                        mode !== "multiple"
                      )
                        setOpen(false);
                    }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            ) : null}
            {footer}
            {confirm && (
              <div className="mt-date-footer">
                <Button variant="ghost" onClick={() => setOpen(false)}>
                  {t("取消", "Cancel")}
                </Button>
                <Button
                  variant="solid"
                  disabled={
                    mode === "range"
                      ? !canApplyRange
                      : mode === "single" && !draft.length
                  }
                  onClick={() => {
                    if (emit(nextValue(isRange ? pendingRange : values)))
                      setOpen(false);
                  }}
                >
                  {t("确定", "Apply")}
                </Button>
              </div>
            )}
          </div>
        </FloatingSurface>
      </Popover.Root>
      {invalid && (
        <span id={noteId} role="alert" className="mt-error">
          {t("此日期不可选", "This date is unavailable")}
        </span>
      )}
    </div>
  );
}
