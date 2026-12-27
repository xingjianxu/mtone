import { useToolbarControlSize } from "./toolbar-slot";
import { FormControlResetContext, registerFormControl, type FormControlAttributes } from "./form-control";
import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { ArrowRight, CalendarDays, X } from "lucide-react";
import { ClearMark } from "./clear-mark";
import { cn } from "./classnames";
import { useMtone } from "./theme-provider";
import { useFieldsetDisabled } from "./fieldset-context";
import { DatePickerPopup } from "./date-picker-popup";
import { addDays, parseCalendarDate } from "./calendar-model";
import {
  buildPickerPanel,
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
export interface DatePickerCommonProps extends FormControlAttributes {
  /** ID of the primary date input or the add-date trigger. */
  id?: string;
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

const emptyDates: readonly string[] = Object.freeze([]);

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
    size: requestedSize = "md",
    status,
    cellRender,
    footer,
    format,
    parse,
    placeholder,
  } = props;
  const size = useToolbarControlSize(requestedSize);
  const mode = props.mode ?? "single";
  const isRange = mode === "range";
  const isMultiple = mode === "multiple";
  const dualPeriod = isRange && precision !== "datetime";
  const disabled = useFieldsetDisabled(props.disabled);
  const zh = useMtone().locale === "zh";
  const t = (zhText: string, en: string) => (zh ? zhText : en);
  const inputLabel = label ?? t("选择日期", "Choose date");
  const blank = mode === "range" ? null : mode === "multiple" ? emptyDates : "";
  const controlled = props.value !== undefined;
  type Value = string | DatePickerRange | readonly string[] | null;
  const initialValue = React.useRef(props.defaultValue ?? blank);
  const [local, setLocal] = React.useState<Value>(initialValue.current);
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
  const generatedTriggerId = React.useId();
  const triggerId = props.id ?? generatedTriggerId;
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
  const [chipEdit, setChipEdit] = React.useState<{
    id: string;
    original: string;
    value: string;
  } | null>(null);
  const addRef = React.useRef<HTMLButtonElement>(null);
  const restoreAddFocus = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!open && restoreAddFocus.current) {
      restoreAddFocus.current = false;
      addRef.current?.focus();
    }
  });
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
  const clearDraftState = React.useCallback(() => {
    setOpen(false);
    setChipEdit(null);
    setEditing(null);
    setInvalid(false);
    setDraft(emptyDates);
    setRangeDraft(["", ""]);
    setRangeEdits([null, null]);
    setRangeEndpoint(0);
    setHover(undefined);
    restoreAddFocus.current = false;
    focusCalendarOnOpen.current = false;
    focusNext.current = false;
  }, []);
  const resetCount = React.useContext(FormControlResetContext);
  const previousResetCount = React.useRef(resetCount);
  React.useLayoutEffect(() => {
    if (previousResetCount.current === resetCount) return;
    previousResetCount.current = resetCount;
    clearDraftState();
  }, [resetCount, clearDraftState]);
  React.useEffect(() => {
    const owner = rangeFieldRef.current?.closest("form");
    if (!owner) return;
    const reset = (event: Event) => {
      // Read cancellation after React and native reset listeners have run.
      queueMicrotask(() => {
        if (event.defaultPrevented || rangeFieldRef.current?.closest("form") !== owner) return;
        if (!controlled) setLocal(initialValue.current);
        clearDraftState();
      });
    };
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [controlled, clearDraftState]);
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
    // Form.Item can validate during the change callback, before the next layout effect.
    inputRef.current?.setCustomValidity("");
    startRef.current?.setCustomValidity("");
    endRef.current?.setCustomValidity("");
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
  const resetPanel = (endpoint = rangeEndpoint, item?: string) => {
    const initial = item ?? (isRange ? selected[endpoint] ?? selected[0] : selected[0]);
    const candidate =
      initial?.slice(0, 10) ??
      panelDate ??
      today;
    const d = clamp(parseCalendarDate(candidate) ? candidate : today);
    setView(d);
    setActive(startOf(d, precision));
    setDraft(selected);
    setRangeDraft([selected[0] ?? "", selected[1] ?? ""]);
    setRangeTimes([
      selected[0]?.slice(11) || "00:00",
      selected[1]?.slice(11) || "00:00",
    ]);
    setHover(undefined);
    setTime(initial?.slice(11) || "00:00");
    setLastChosen(selected[0]);
  };
  const requestOpen = (next: boolean, endpoint = rangeEndpoint) => {
    if (next && (disabled || readOnly)) return;
    if (next && !open) resetPanel(endpoint);
    setOpen(next);
  };
  const openMulti = (trigger?: Element) => {
    if (disabled || readOnly) return;
    const original = trigger?.getAttribute("data-mt-date-edit");
    if (trigger?.id && original && selected.includes(original)) {
      setChipEdit({ id: trigger.id, original, value: original });
      resetPanel(rangeEndpoint, original);
    } else {
      setChipEdit(null);
      resetPanel();
    }
    setOpen(true);
  };
  const liveOpen = open && !disabled && !readOnly;
  const editingChip = isMultiple ? chipEdit : null;
  const isDuplicateEdit = (v: string) =>
    !!editingChip && v !== editingChip.original && selected.includes(v);
  const applyChipEdit = () => {
    if (!editingChip || !selected.includes(editingChip.original) ||
        !dateOk(editingChip.value) || isDuplicateEdit(editingChip.value)) return;
    if (editingChip.original === editingChip.value) {
      setOpen(false);
      return;
    }
    const replacement = selected.map((v) =>
      v === editingChip.original ? editingChip.value : v,
    ).sort();
    if (emit(replacement)) {
      restoreAddFocus.current = true;
      setOpen(false);
    }
  };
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
  const firstPanel = buildPickerPanel(view, precision, zh);
  const isSamePeriod = (a: string, b: string) =>
    dayGrid
      ? a.slice(0, 7) === b.slice(0, 7)
      : precision === "year"
        ? Math.floor(Number(a.slice(0, 4)) / 10) ===
          Math.floor(Number(b.slice(0, 4)) / 10)
        : a.slice(0, 4) === b.slice(0, 4);
  const panels =
    dualPeriod && wide && !isSamePeriod(view, nextView)
      ? [firstPanel, buildPickerPanel(nextView, precision, zh)]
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
  const rangeValueOk = (
    endpoint: RangeEndpoint,
    value: string,
    fields: RangeDraft,
  ) => {
    if (!value) return true;
    const pair = updateEndpoint(fields, endpoint, value);
    if (!dateOk(value, endpoint === 1 ? pair[0] || undefined : undefined))
      return false;
    if (!pair.every(Boolean)) return true;
    const ordered = [...pair].sort();
    return ordered.every((v, index) =>
      dateOk(v, index ? ordered[0] : undefined),
    );
  };
  const parseField = (text: string) => {
    if (!text.trim()) return "";
    return parse ? parse(text) || null : parsePickerText(text, precision);
  };
  const rangeTextInvalid = ([0, 1] as const).map((endpoint) => {
    const text = rangeEdits[endpoint];
    if (text === null) return false;
    const value = parseField(text);
    return value === null || !rangeValueOk(endpoint, value, rangeDraft);
  });
  const parsedSingle = editing === null ? "" : parseField(editing);
  const singleTextInvalid =
    parsedSingle === null || (!!parsedSingle && !dateOk(parsedSingle));
  const invalidMessage = t("此日期不可选", "This date is unavailable");
  const externalError = props["aria-invalid"] === true || props["aria-invalid"] === "true";
  const hasExternalDescription = externalError && !!props["aria-describedby"];
  const describe = (invalid: boolean) =>
    [props["aria-describedby"], invalid && !hasExternalDescription ? noteId : undefined].filter(Boolean).join(" ") || undefined;
  const showError =
    !disabled &&
    !readOnly &&
    invalid &&
    (singleTextInvalid || rangeTextInvalid.some(Boolean));

  // Validate the visible inputs, not the hidden fields that serialize values.
  React.useLayoutEffect(() => {
    const message = (invalidText: boolean) =>
      !disabled && !readOnly && invalidText ? invalidMessage : "";
    inputRef.current?.setCustomValidity(message(singleTextInvalid));
    startRef.current?.setCustomValidity(message(rangeTextInvalid[0]));
    endRef.current?.setCustomValidity(message(rangeTextInvalid[1]));
  });

  const updateRange = (
    endpoint: RangeEndpoint,
    value: string,
    advance: boolean,
    submit: boolean,
  ) => {
    if (!rangeValueOk(endpoint, value, rangeDraft)) return false;
    const pair = updateEndpoint(rangeDraft, endpoint, value);
    const ordered = [...pair].sort() as RangeDraft;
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
      !rangeTextInvalid[endpoint ? 0 : 1] &&
      (endpoint === 1 || !advance) &&
      emit(ordered)
    )
      setOpen(false);
    return true;
  };
  const pendingRange = rangeEdits
    .map((text, endpoint) =>
      text === null ? rangeDraft[endpoint] : parseField(text),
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
    const value = parseField(text);
    if (
      value === null ||
      !updateRange(endpoint, value, advance && !!value, true)
    ) {
      setInvalid(true);
      return;
    }
    setInvalid(rangeTextInvalid[endpoint ? 0 : 1]);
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
        setInvalid(rangeTextInvalid[rangeEndpoint ? 0 : 1]);
        setActive(d);
        setHover(undefined);
      }
      return;
    }
    if (!dateOk(v) || isDuplicateEdit(v)) return;
    if (editingChip) {
      setChipEdit({ ...editingChip, value: v });
      setActive(d);
      return;
    }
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
    !isDuplicateEdit(candidateValue(v)) && dateOk(
      candidateValue(v),
      isRange && rangeEndpoint === 1 ? rangeDraft[0] || undefined : undefined,
    );
  const isCell = (cell: (typeof cells)[number]) =>
    cell &&
    (!(isRange || precision === "year") || !cell.outside) &&
    usable(cell.key);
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
    const value = parseField(text);
    return value !== null && emit(value);
  };
  const cancelRangeText = () => {
    if (!isRange) return;
    setRangeEdits([null, null]);
    setInvalid(false);
  };
  return (
    <div
      className={cssVars}
      data-size={size}
      data-status={showError || externalError ? "error" : status}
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
        triggerId={isRange && rangeEndpoint === 1 ? endTriggerId : editingChip?.id ?? triggerId}
        onOpenChange={(next, details) => {
          if (isMultiple && next) {
            openMulti(details.trigger);
            return;
          }
          if (
            mode !== "multiple" &&
            !next &&
            details.reason === "trigger-press"
          ) {
            // Repositioning the caret is not a request to close the calendar.
            details.cancel();
            return;
          }
          if (!next && details.reason === "escape-key") cancelRangeText();
          requestOpen(next);
        }}
        modal={false}
      >
        <span
          className={cn("mt-date-field", isMultiple && "mt-date-field--multiple")}
          data-open={liveOpen || undefined}
          ref={rangeFieldRef}
        >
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
                  required={props.required}
                  aria-label={inputLabel}
                  aria-labelledby={props["aria-labelledby"]}
                  aria-invalid={(showError && singleTextInvalid) || status === "error" || props["aria-invalid"]}
                  aria-describedby={describe(showError && singleTextInvalid)}
                  aria-busy={props["aria-busy"]}
                  onInvalid={() => setInvalid(true)}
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
                    if (parse || next.length >= 4 || !next.trim())
                      validateText(next);
                  }}
                  onBlur={(event) => {
                    if (editing !== null && !validateText(event.target.value))
                      setInvalid(true);
                    props.onBlur?.(event);
                  }}
                />
              }
            />
          ) : isRange ? (
            <div className="mt-date-range-inputs">
              {([0, 1] as const).map((endpoint) => {
                const field = (liveOpen ? rangeDraft : selected)[endpoint];
                const endpointName = rangeLabel(endpoint);
                const endpointLabelId = `${endTriggerId}-label-${endpoint}`;
                return (
                  <React.Fragment key={endpoint}>
                    {props["aria-labelledby"] && <span id={endpointLabelId} hidden>{endpointName}</span>}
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
                        } else if (event.key === "Escape" && !liveOpen) {
                          cancelRangeText();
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
                          required={props.required}
                          aria-label={inputLabel + " · " + endpointName}
                          aria-labelledby={props["aria-labelledby"] ? `${props["aria-labelledby"]} ${endpointLabelId}` : undefined}
                          aria-invalid={(showError && rangeTextInvalid[endpoint]) || status === "error" || props["aria-invalid"]}
                          aria-describedby={describe(showError && rangeTextInvalid[endpoint])}
                          aria-busy={props["aria-busy"]}
                          data-active={
                            (liveOpen && rangeEndpoint === endpoint) ||
                            undefined
                          }
                          value={
                            rangeEdits[endpoint] ??
                            (field ? display(field) : "")
                          }
                          placeholder={placeholder ?? endpointName}
                          onInvalid={() => setInvalid(true)}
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
                          }}
                          onBlur={(event) => {
                            commitRangeText(endpoint, false);
                            props.onBlur?.(event);
                          }}
                        />
                      }
                    />
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <span className="mt-date-chips" role="group" aria-label={inputLabel}
              onClick={(event) => {
                if (event.target === event.currentTarget) addRef.current?.click();
              }}
            >
              {[...new Set(selected)].map((value) => {
                const text = display(value);
                return (
                  <span className="mt-chip" key={value}>
                    {disabled || readOnly ? <span>{text}</span> : (
                      <Popover.Trigger
                        id={triggerId + "-edit-" + value}
                        className="mt-date-chip-label"
                        data-mt-date-edit={value}
                        aria-label={t("编辑", "Edit") + " " + text}
                        title={text}
                      >
                        {text}
                      </Popover.Trigger>
                    )}
                    {!disabled && !readOnly && (
                      <button
                        type="button"
                        className="mt-chip-remove"
                        aria-label={t("移除", "Remove") + " " + text}
                        onClick={() => {
                          const next = selected.filter((item) => item !== value);
                          if (emit(next)) {
                            setDraft(next);
                            restoreAddFocus.current = true;
                            setOpen(false);
                          }
                        }}
                      >
                        <X size={12} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                );
              })}
              <Popover.Trigger
                id={triggerId}
                ref={addRef}
                className="mt-date-chip-add"
                disabled={disabled || readOnly}
                aria-label={inputLabel}
                aria-labelledby={props["aria-labelledby"]}
                aria-invalid={status === "error" || props["aria-invalid"]}
                aria-describedby={describe(false)}
                aria-busy={props["aria-busy"]}
                onBlur={props.onBlur}
                title={t("添加日期", "Add date")}
              >
                {!selected.length && (
                  <span className="mt-date-placeholder">{placeholder ?? inputLabel}</span>
                )}
              </Popover.Trigger>
            </span>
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
                  else if (isMultiple) addRef.current?.focus();
                  else inputRef.current?.focus();
                }
              }}
            >
              {!isMultiple && <CalendarDays
                className="mt-date-calendar-icon mt-control-icon"
                size={15}
                aria-hidden="true"
              />}
              <ClearMark className={isMultiple ? undefined : "mt-date-clear-icon"} />
            </button>
          ) : (
            <span className="mt-date-decoration" aria-hidden="true">
              <CalendarDays className="mt-control-icon" size={15} />
            </span>
          )}
        </span>
        <DatePickerPopup
          surface={{
            anchor: isRange || isMultiple ? rangeFieldRef : undefined,
            side: placement,
            label: inputLabel + " · " + t("日历", "Calendar"),
            initialFocus: () => {
              if (mode === "multiple") return initialCell.current;
              const moveFocus = focusCalendarOnOpen.current;
              focusCalendarOnOpen.current = false;
              return moveFocus ? initialCell.current : false;
            },
          }}
          panelRef={panelRef}
          panels={panels}
          precision={precision}
          mode={editingChip ? "single" : mode}
          zh={zh}
          navStep={navStep}
          today={today}
          tabCell={tabCell}
          tabPanel={tabPanel}
          initialCell={initialCell}
          getCellState={(key) => {
            const picked = editingChip
              ? editingChip.value.slice(0, 10) === key
              : values.some((v) => v.slice(0, 10) === key);
            return {
              selected: picked,
              disabled: !usable(key),
              inRange: valueInBand(key),
              rangeStart: isRange && picked && values[0]?.slice(0, 10) === key,
              rangeEnd: isRange && picked && values[1]?.slice(0, 10) === key,
              preview: inProgress && hover?.slice(0, 10) === key,
            };
          }}
          cellRender={cellRender}
          pageOk={pageOk}
          navigate={navigate}
          keydown={keydown}
          choose={choose}
          onHover={setHover}
          times={
            precision !== "datetime"
              ? []
              : isRange
                ? ([0, 1] as const).map((endpoint) => ({
                    label: endpoint
                      ? t("结束时间", "End time")
                      : t("开始时间", "Start time"),
                    value: rangeTimes[endpoint],
                    onChange: (next: string) => rangeTimeChange(endpoint, next),
                  }))
                : [
                    {
                      label: t("时间", "Time"),
                      value: time,
                      onChange: (next: string) => {
                        setTime(next);
                        if (editingChip) {
                          setChipEdit({
                            ...editingChip,
                            value: editingChip.value.slice(0, 10) + "T" + next,
                          });
                          return;
                        }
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
                      },
                    },
                  ]
          }
          presets={editingChip ? undefined : props.presets?.map((preset) => ({
            label: preset.label,
            choose: () => {
              const choices = asList(
                typeof preset.value === "function"
                  ? preset.value()
                  : preset.value,
              );
              if (
                !choices.every((d, index) =>
                  dateOk(d, isRange && index === 1 ? choices[0] : undefined),
                )
              )
                return;
              const next = mode === "single" ? choices : [...choices].sort();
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
              if (!confirm && emit(nextValue(next)) && mode !== "multiple")
                setOpen(false);
            },
          }))}
          footer={footer}
          confirmation={
            editingChip
              ? {
                  disabled: !selected.includes(editingChip.original) ||
                    !dateOk(editingChip.value) || isDuplicateEdit(editingChip.value),
                  cancel: () => setOpen(false),
                  apply: applyChipEdit,
                }
              : confirm
              ? {
                  disabled: isRange
                    ? !canApplyRange
                    : mode === "single" && !draft.length,
                  cancel: () => {
                    cancelRangeText();
                    setOpen(false);
                  },
                  apply: () => {
                    if (emit(nextValue(isRange ? pendingRange : values)))
                      setOpen(false);
                  },
                }
              : undefined
          }
        />
      </Popover.Root>
      {showError && !hasExternalDescription && (
        <span id={noteId} role="alert" className="mt-error">
          {invalidMessage}
        </span>
      )}
    </div>
  );
}

registerFormControl(DatePicker, ({ mode }) => ({
  empty: mode === "range" ? null : mode === "multiple" ? emptyDates : "",
  labelledBy: true,
  trackReset: true,
  getDraftError(field) {
    // A rejected draft leaves the committed date unchanged. Surface its error
    // when Form validates the field so submission cannot silently use that date.
    for (const input of field.querySelectorAll<HTMLInputElement>("input.mt-date-text")) {
      if (input.validity.customError) return input.validationMessage || undefined;
    }
    return undefined;
  },
}));
