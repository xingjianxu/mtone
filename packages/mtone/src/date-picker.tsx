import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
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
  const [open, setOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [invalid, setInvalid] = React.useState(false);
  const [draft, setDraft] = React.useState<readonly string[]>([]);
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
    return true;
  };
  const resetPanel = () => {
    const candidate = selected[0]?.slice(0, 10) ?? panelDate ?? today;
    const d = clamp(parseCalendarDate(candidate) ? candidate : today);
    setView(d);
    setActive(startOf(d, precision));
    setDraft(selected);
    setHover(undefined);
    setTime(selected[0]?.slice(11) || "00:00");
    setLastChosen(selected[0]);
  };
  const requestOpen = (next: boolean) => {
    if (next && (disabled || readOnly)) return;
    if (next) resetPanel();
    setOpen(next);
  };
  const liveOpen = open && !disabled && !readOnly;
  React.useLayoutEffect(() => {
    if (focusNext.current) {
      initialCell.current?.focus();
      focusNext.current = false;
    }
  }, [active, view]);
  const date = parseCalendarDate(view)!;
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const dayGrid =
    precision === "date" || precision === "datetime" || precision === "week";
  const decade = Math.floor(year / 10) * 10;
  const count = precision === "year" ? 120 : 12;
  const periodStart = view.slice(0, 7) + "-01";
  const prefix = String(year).padStart(4, "0");
  const offset = (parseCalendarDate(periodStart)!.getUTCDay() + 6) % 7;
  const monthCaption = new Intl.DateTimeFormat(zh ? "zh-CN" : "en", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
  const cells = dayGrid
    ? Array.from({ length: precision === "week" ? 6 : 42 }, (_, i) => {
        const d = addDays(
          periodStart,
          (precision === "week" ? i * 7 : i) - offset,
        );
        return parseCalendarDate(d)
          ? {
              key: d,
              label:
                precision === "week"
                  ? formatPickerValue(d, "week")
                  : Number(d.slice(-2)),
            }
          : null;
      })
    : Array.from(
        {
          length: precision === "year" ? 10 : precision === "quarter" ? 4 : 12,
        },
        (_, i) => {
          if (precision === "year") {
            const y = decade + i;
            return y
              ? { key: String(y).padStart(4, "0") + "-01-01", label: y }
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
  const cols =
    precision === "week" ? 1 : dayGrid ? 7 : precision === "year" ? 5 : 4;
  const groups = Array.from(
    { length: Math.ceil(cells.length / cols) },
    (_, i) => cells.slice(i * cols, (i + 1) * cols),
  );
  const candidateValue = (d: string) =>
    precision === "datetime" ? d + "T" + time : d;
  const inProgress = mode === "range" && draft.length === 1;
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
    if (!dateOk(v, inProgress ? draft[0] : undefined)) return;
    const next =
      mode === "multiple"
        ? draft.includes(v)
          ? draft.filter((x) => x !== v)
          : [...draft, v].sort()
        : inProgress
          ? [draft[0], v].sort()
          : [v];
    setDraft(next);
    setActive(d);
    setHover(undefined);
    setLastChosen(v);
    if (
      !confirm &&
      (mode !== "range" || next.length === 2) &&
      emit(nextValue(next)) &&
      mode !== "multiple"
    )
      setOpen(false);
  };
  const navigate = (diff: number) => {
    const v = monthMove(view, diff);
    setView(v);
    setActive(startOf(clamp(v), precision));
  };
  const navStep = dayGrid ? 1 : count;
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
    dateOk(candidateValue(v), inProgress ? draft[0] : undefined);
  const tabCell = cells.some((c) => c?.key === active && usable(c.key))
    ? active
    : cells.find((c) => c && usable(c.key))?.key;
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
            .filter((c) => c && usable(c.key))
            .at(event.key === "Home" ? 0 : -1)?.key ?? key)
        : move(key, delta);
    for (let i = 0; i < 366 && parseCalendarDate(next); i++) {
      if (usable(next)) {
        if (next !== key) {
          focusNext.current = true;
          setActive(next);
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
    const range =
      mode === "range"
        ? inProgress && hover
          ? [draft[0], hover].sort()
          : draft
        : [];
    return (
      range.length === 2 &&
      key > range[0].slice(0, 10) &&
      key < range[1].slice(0, 10)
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
        triggerId={triggerId}
        onOpenChange={(next, details) => {
          if (
            mode === "single" &&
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
        <span className="mt-date-field">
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
                  setOpen(false);
                  inputRef.current?.focus();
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
          width={352}
          popupClassName="mt-date-popup"
          sticky
          side={placement}
          align="start"
          label={inputLabel + " · " + t("日历", "Calendar")}
          initialFocus={() => {
            if (mode !== "single") return initialCell.current;
            const moveFocus = focusCalendarOnOpen.current;
            focusCalendarOnOpen.current = false;
            return moveFocus ? initialCell.current : false;
          }}
        >
          <div className="mt-date-panel">
            <div className="mt-date-navigation">
              <Button
                variant="ghost"
                iconOnly
                aria-label={t("上一页", "Previous period")}
                disabled={!pageOk(-navStep)}
                onClick={() => navigate(-navStep)}
              >
                <ChevronLeft size={16} />
              </Button>
              <span aria-live="polite">
                {dayGrid
                  ? monthCaption
                  : precision === "year"
                    ? decade + " – " + (decade + 9)
                    : year}
              </span>
              <Button
                variant="ghost"
                iconOnly
                aria-label={t("下一页", "Next period")}
                disabled={!pageOk(navStep)}
                onClick={() => navigate(navStep)}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
            <div
              role="grid"
              aria-label={t("可选日期", "Available dates")}
              aria-multiselectable={mode !== "single" || undefined}
            >
              {dayGrid && precision !== "week" && (
                <div
                  role="row"
                  className="mt-date-row"
                  style={{ gridTemplateColumns: "repeat(7,minmax(0,1fr))" }}
                >
                  {(zh
                    ? ["一", "二", "三", "四", "五", "六", "日"]
                    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
                  ).map((day) => (
                    <span key={day} role="columnheader">
                      {day}
                    </span>
                  ))}
                </div>
              )}
              {groups.map((group, i) => (
                <div
                  key={i}
                  role="row"
                  className="mt-date-row"
                  style={{
                    gridTemplateColumns: "repeat(" + cols + ",minmax(0,1fr))",
                  }}
                >
                  {group.map((c, index) =>
                    c ? (
                      <button
                        key={c.key}
                        type="button"
                        role="gridcell"
                        className="mt-date-cell"
                        aria-label={c.key}
                        aria-selected={draft.some(
                          (d) => d.slice(0, 10) === c.key,
                        )}
                        disabled={!usable(c.key)}
                        tabIndex={tabCell === c.key ? 0 : -1}
                        ref={tabCell === c.key ? initialCell : undefined}
                        data-outside={
                          (dayGrid &&
                            precision !== "week" &&
                            c.key.slice(0, 7) !== periodStart.slice(0, 7)) ||
                          undefined
                        }
                        data-in-range={valueInBand(c.key) || undefined}
                        aria-current={c.key === today ? "date" : undefined}
                        onKeyDown={(e) => keydown(e, c.key)}
                        onClick={() => choose(c.key)}
                        onPointerEnter={() => setHover(c.key)}
                      >
                        {cellRender?.(c.key, c.label) ?? c.label}
                      </button>
                    ) : (
                      <span key={index} />
                    ),
                  )}
                </div>
              ))}
            </div>
            {precision === "datetime" && (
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
                    if (confirm && lastChosen && draft.includes(lastChosen)) {
                      const edited = lastChosen.slice(0, 10) + "T" + next;
                      setDraft(
                        [
                          ...new Set(
                            draft.map((d) => (d === lastChosen ? edited : d)),
                          ),
                        ].sort(),
                      );
                      setLastChosen(edited);
                    }
                  }}
                />
              </label>
            )}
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
                      setDraft(next);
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
                      ? draft.length !== 2
                      : mode === "single" && !draft.length
                  }
                  onClick={() => {
                    if (emit(nextValue(draft))) setOpen(false);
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
