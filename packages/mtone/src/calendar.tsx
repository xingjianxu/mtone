import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";
import { cn } from "./classnames";
import { useMtone, type Locale } from "./theme-provider";
import { Select } from "./select";
import {
  addDays,
  dateKey,
  isoWeek,
  parseCalendarDate,
  setMonth,
} from "./calendar-model";
export type CalendarMode = "month" | "year";
export type CalendarRange = readonly [start: string, end: string];
export type CalendarSelectInfo = {
  source: "date" | "month" | "year" | "customize";
};
export type CalendarCellInfo = {
  type: "date" | "month";
  originNode: React.ReactElement;
  today: string;
};
export type CalendarHeaderInfo = {
  value: string;
  type: CalendarMode;
  onChange: (value: string) => void;
  onTypeChange: (mode: CalendarMode) => void;
};
export type CalendarSemanticSlot = "root" | "header" | "body" | "cell";
interface CalendarCommonProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "onSelect" | "defaultValue"
> {
  mode?: CalendarMode;
  defaultMode?: CalendarMode;
  /** Reveal the date grid when navigating, or switch ranges immediately. */
  animation?: "sweep" | "none";
  onPanelChange?: (value: string, mode: CalendarMode) => void;
  onSelect?: (value: string, info: CalendarSelectInfo) => void;
  validRange?: readonly [string, string];
  disabledDate?: (value: string) => boolean;
  disabled?: boolean;
  fullscreen?: boolean;
  showWeek?: boolean;
  locale?: Locale;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Add a screen-reader description without replacing the day's date label. */
  getDateDescription?: (date: string) => string | null | undefined;
  cellRender?: (value: string, info: CalendarCellInfo) => React.ReactNode;
  fullCellRender?: (value: string, info: CalendarCellInfo) => React.ReactNode;
  headerRender?: (info: CalendarHeaderInfo) => React.ReactNode;
  classNames?: Partial<Record<CalendarSemanticSlot, string>>;
  styles?: Partial<Record<CalendarSemanticSlot, React.CSSProperties>>;
}
type CalendarSelection<T> = {
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  onValueChange?: (value: T) => void;
};
export type CalendarProps = CalendarCommonProps &
  (
    | ({
        selectionMode?: "single";
        independentSelection?: false;
        panelDate?: never;
        defaultPanelDate?: never;
      } & CalendarSelection<string>)
    | ({
        selectionMode?: "single";
        /** Keep the nullable selected date independent from the visible month/year. */
        independentSelection: true;
        /** Controlled visible date. Update via onPanelChange to accept navigation. */
        panelDate?: string;
        defaultPanelDate?: string;
      } & CalendarSelection<string | null>)
    | ({
        selectionMode: "range";
        independentSelection?: never;
        panelDate?: never;
        /** Initial visible date, independent of selection. */
        defaultPanelDate?: string;
      } & CalendarSelection<CalendarRange | null>)
  );

function validateRange(value: CalendarRange | null | undefined, prop: string) {
  if (
    value != null &&
    (!Array.isArray(value) ||
      value.length !== 2 ||
      !parseCalendarDate(value[0]) ||
      !parseCalendarDate(value[1]) ||
      value[0] > value[1])
  )
    throw new RangeError(
      `Calendar ${prop} must be null or an ordered pair of YYYY-MM-DD dates`,
    );
}

export function Calendar(calendarProps: CalendarProps) {
  const {
    selectionMode,
    value: _value,
    defaultValue: _defaultValue,
    onChange: _onChange,
    onValueChange: _onValueChange,
    independentSelection,
    panelDate,
    defaultPanelDate,
    mode,
    defaultMode = "month",
    animation = "sweep",
    onPanelChange,
    onSelect,
    validRange,
    disabledDate,
    disabled = false,
    fullscreen = true,
    showWeek = false,
    locale,
    weekStartsOn,
    getDateDescription,
    cellRender,
    fullCellRender,
    headerRender,
    classNames,
    styles,
    className,
    style,
    ...props
  } = calendarProps;
  const rangeMode = calendarProps.selectionMode === "range";
  const browseOnly = rangeMode || independentSelection;
  const value = rangeMode ? undefined : calendarProps.value;
  const defaultValue = rangeMode ? undefined : calendarProps.defaultValue;
  const provider = useMtone();
  const zh = (locale ?? provider.locale) === "zh";
  const start = weekStartsOn ?? (zh ? 1 : 0);
  const now = new Date();
  const today = `${now.getFullYear().toString().padStart(4, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  if (rangeMode) {
    validateRange(calendarProps.value, "value");
    validateRange(calendarProps.defaultValue, "defaultValue");
  }
  if (defaultPanelDate !== undefined && !parseCalendarDate(defaultPanelDate))
    throw new RangeError(
      "Calendar defaultPanelDate must be a valid YYYY-MM-DD date",
    );
  if (panelDate !== undefined && !parseCalendarDate(panelDate))
    throw new RangeError("Calendar panelDate must be a valid YYYY-MM-DD date");
  if (
    value !== undefined &&
    !(independentSelection && value === null) &&
    !parseCalendarDate(value ?? "")
  )
    throw new RangeError("Calendar value must be a valid YYYY-MM-DD date");
  if (
    defaultValue !== undefined &&
    !(independentSelection && defaultValue === null) &&
    !parseCalendarDate(defaultValue ?? "")
  )
    throw new RangeError(
      "Calendar defaultValue must be a valid YYYY-MM-DD date",
    );
  if (
    validRange &&
    (!parseCalendarDate(validRange[0]) ||
      !parseCalendarDate(validRange[1]) ||
      validRange[0] > validRange[1])
  )
    throw new RangeError(
      "Calendar validRange must be an ordered pair of YYYY-MM-DD dates",
    );
  const clamp = (v: string) =>
    validRange
      ? v < validRange[0]
        ? validRange[0]
        : v > validRange[1]
          ? validRange[1]
          : v
      : v;
  const [local, setLocal] = React.useState<string | null>(() =>
    independentSelection && defaultValue == null
      ? null
      : clamp(defaultValue ?? today),
  );
  const [localRange, setLocalRange] = React.useState<CalendarRange | null>(
    () => (rangeMode ? (calendarProps.defaultValue ?? null) : null),
  );
  const range = rangeMode
    ? calendarProps.value === undefined
      ? localRange
      : calendarProps.value
    : null;
  const [anchor, setAnchor] = React.useState<string | null>(null);
  const [rangeBlocked, setRangeBlocked] = React.useState(false);
  const selectedDate = value === undefined ? local : value;
  const current = rangeMode ? (range?.[0] ?? today) : (selectedDate ?? today);
  const [localMode, setLocalMode] = React.useState(defaultMode);
  const type = mode ?? localMode;
  const controlledView = panelDate !== undefined ? clamp(panelDate) : undefined;
  const [localView, setView] = React.useState(() =>
    clamp(panelDate ?? defaultPanelDate ?? current),
  );
  const view = controlledView ?? localView;
  const [focus, setFocus] = React.useState(() => view);
  const gridFocused = React.useRef(false);
  const followSelection = browseOnly ? undefined : current;
  React.useEffect(() => {
    pending.current = gridFocused.current;
    // Independent panels do not jump when a selected date is changed or cleared.
    setView((prev) => clamp(followSelection ?? prev));
    setFocus((prev) => clamp(controlledView ?? followSelection ?? prev));
  }, [followSelection, controlledView, validRange?.[0], validRange?.[1]]);
  React.useEffect(() => {
    setAnchor(null);
    setRangeBlocked(false);
  }, [rangeMode, range?.[0], range?.[1]]);
  const root = React.useRef<HTMLDivElement>(null);
  const pending = React.useRef(false);
  React.useLayoutEffect(() => {
    if (pending.current || gridFocused.current) {
      root.current
        ?.querySelector<HTMLButtonElement>(
          `button[data-date="${focus}"]:not(:disabled), button.mt-calendar-day[tabindex="0"]`,
        )
        ?.focus();
      pending.current = false;
    }
  }, [focus, view, type, disabledDate, disabled]);
  const body = React.useRef<HTMLTableSectionElement>(null);
  const descriptionPrefix = React.useId();
  const panel = view.slice(0, type === "month" ? 7 : 4);
  const previousPanel = React.useRef({ type, panel });
  React.useLayoutEffect(() => {
    const previous = previousPanel.current;
    previousPanel.current = { type, panel };
    const grid = body.current;
    if (
      animation !== "sweep" ||
      previous.type !== type ||
      previous.panel === panel ||
      typeof grid?.animate !== "function" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;

    // Animate only the painted rows, without duplicating grid cells or moving
    // the header. Cleanup cancels the current sweep before a newer one starts.
    const edge =
      panel > previous.panel ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
    const sweep = grid.animate(
      [{ clipPath: edge }, { clipPath: "inset(0 0 0 0)" }],
      { duration: 180, easing: "cubic-bezier(0.2, 0.65, 0.35, 1)" },
    );
    return () => sweep.cancel();
  }, [animation, panel, type]);
  const date = parseCalendarDate(view)!;
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const unavailable = (v: string) =>
    !parseCalendarDate(v) ||
    disabled ||
    Boolean(validRange && (v < validRange[0] || v > validRange[1])) ||
    Boolean(disabledDate?.(v));
  const browse = (next: string, nextMode = type) => {
    if (type !== nextMode && mode === undefined) setLocalMode(nextMode);
    if (next.slice(0, type === "month" ? 7 : 4) !== panel || nextMode !== type)
      onPanelChange?.(next, nextMode);
    if (controlledView === undefined) setView(next);
    if (
      controlledView === undefined ||
      next.slice(0, nextMode === "month" ? 7 : 4) ===
        controlledView.slice(0, nextMode === "month" ? 7 : 4)
    )
      setFocus(next);
  };
  const emit = (
    v: string,
    source: CalendarSelectInfo["source"],
    nextMode = type,
  ) => {
    if (!parseCalendarDate(v) || disabled) return;
    let next = clamp(v);
    if (calendarProps.selectionMode === "range") {
      if (source === "date") {
        if (unavailable(v)) return;
        if (anchor === null || unavailable(anchor)) {
          setAnchor(v);
          setRangeBlocked(false);
        } else {
          const interval: CalendarRange =
            anchor <= v ? [anchor, v] : [v, anchor];
          // Endpoints are already valid. Check interior days only when needed.
          if (disabledDate) {
            for (let day = interval[0]; day < interval[1];) {
              day = addDays(day, 1);
              if (day < interval[1] && disabledDate(day)) {
                setRangeBlocked(true);
                return;
              }
            }
          }
          setAnchor(null);
          setRangeBlocked(false);
          if (interval[0] !== range?.[0] || interval[1] !== range?.[1]) {
            if (calendarProps.value === undefined) setLocalRange(interval);
            calendarProps.onChange?.(interval);
            calendarProps.onValueChange?.(interval);
          }
        }
        onSelect?.(v, { source });
      }
      browse(next, nextMode);
      return;
    }
    if (calendarProps.independentSelection) {
      if (source === "date") {
        if (unavailable(v)) return;
        if (next !== selectedDate) {
          if (calendarProps.value === undefined) setLocal(next);
          calendarProps.onChange?.(next);
          calendarProps.onValueChange?.(next);
        }
        onSelect?.(next, { source });
      }
      browse(next, nextMode);
      return;
    }
    if (unavailable(next)) {
      if (source !== "month" && source !== "year") return;
      const candidate = monthCandidate(next);
      if (!candidate) return;
      next = candidate;
    }
    if (value === undefined) setLocal(next);
    if (next !== current) {
      calendarProps.onChange?.(next);
      calendarProps.onValueChange?.(next);
    }
    onSelect?.(next, { source });
    if (
      next.slice(0, type === "month" ? 7 : 4) !==
        view.slice(0, type === "month" ? 7 : 4) ||
      nextMode !== type
    )
      onPanelChange?.(next, nextMode);
    if (value === undefined) {
      setView(next);
      setFocus(next);
    }
  };
  const changeMode = (next: CalendarMode) => {
    if (disabled || next === type) return;
    if (mode === undefined) setLocalMode(next);
    onPanelChange?.(view, next);
  };
  const navigate = (delta: number) =>
    emit(
      setMonth(
        view,
        year + (type === "year" ? delta : 0),
        month + (type === "month" ? delta : 0),
      ),
      type === "year" ? "year" : "month",
    );
  const monthNames = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat(zh ? "zh-CN" : "en-US", {
      month: "short",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(2024, i, 1))),
  );
  const first = `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}-01`;
  const gridStart = addDays(
    first,
    -((parseCalendarDate(first)!.getUTCDay() - start + 7) % 7),
  );
  const values =
    type === "month"
      ? Array.from({ length: 42 }, (_, i) => addDays(gridStart, i))
      : Array.from({ length: 12 }, (_, i) => setMonth(view, year, i));
  const monthCandidate = (v: string) => {
    const d = parseCalendarDate(v);
    if (!d) return null;
    if (browseOnly) {
      // Year cells are navigational only; a wholly disabled month can still be viewed.
      if (disabled) return null;
      const next = clamp(v);
      return next.slice(0, 7) === v.slice(0, 7) ? next : null;
    }
    let candidate = setMonth(current, d.getUTCFullYear(), d.getUTCMonth());
    candidate = clamp(candidate);
    if (candidate.slice(0, 7) !== v.slice(0, 7)) return null;
    if (!unavailable(candidate)) return candidate;
    for (let n = 1; n <= 31; n++) {
      const day = `${v.slice(0, 7)}-${String(n).padStart(2, "0")}`;
      if (parseCalendarDate(day) && !unavailable(day)) return day;
    }
    return null;
  };
  const focusValue =
    values.find((v) =>
      type === "month"
        ? !unavailable(v) && v === focus
        : Boolean(monthCandidate(v)) && v.slice(0, 7) === focus.slice(0, 7),
    ) ??
    values.find((v) =>
      type === "month" ? !unavailable(v) : Boolean(monthCandidate(v)),
    );
  const key = (event: React.KeyboardEvent<HTMLButtonElement>, v: string) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let next: string | undefined;
    const d = parseCalendarDate(v)!;
    const delta = type === "year" ? 3 : 7;
    if (event.key === "Escape" && rangeMode && anchor !== null) {
      event.preventDefault();
      event.stopPropagation();
      setAnchor(null);
      setRangeBlocked(false);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      emit(
        type === "year" ? (monthCandidate(v) ?? v) : v,
        type === "year" ? "month" : "date",
        browseOnly && type === "year" ? "month" : type,
      );
      return;
    }
    const shifts: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -delta,
      ArrowDown: delta,
    };
    if (event.key in shifts)
      next =
        type === "month"
          ? addDays(v, shifts[event.key])
          : setMonth(
              v,
              d.getUTCFullYear(),
              d.getUTCMonth() + shifts[event.key],
            );
    if (event.key === "Home" || event.key === "End") {
      const offset =
        type === "month"
          ? (d.getUTCDay() - start + 7) % 7
          : d.getUTCMonth() % 3;
      const shift = event.key === "Home" ? -offset : delta - 1 - offset;
      next =
        type === "month"
          ? addDays(v, shift)
          : setMonth(v, d.getUTCFullYear(), d.getUTCMonth() + shift);
    }
    if (event.key === "PageUp" || event.key === "PageDown") {
      const n = event.key === "PageUp" ? -1 : 1;
      next = setMonth(
        v,
        d.getUTCFullYear() + (type === "year" || event.shiftKey ? n : 0),
        d.getUTCMonth() + (type === "month" && !event.shiftKey ? n : 0),
      );
    }
    if (!next) return;
    event.preventDefault();
    next = clamp(next);
    const direction = next < v ? -1 : 1;
    let attempts = 0;
    while (
      (type === "month" ? unavailable(next) : !monthCandidate(next)) &&
      attempts++ < 366
    ) {
      const nd = parseCalendarDate(next);
      if (!nd) return;
      const candidate = clamp(
        type === "month"
          ? addDays(next, direction)
          : setMonth(next, nd.getUTCFullYear(), nd.getUTCMonth() + direction),
      );
      if (candidate === next || !parseCalendarDate(candidate)) return;
      next = candidate;
    }
    if (type === "month" ? unavailable(next) : !monthCandidate(next)) return;
    if (browseOnly) browse(next);
    else {
      setFocus(next);
      setView(next);
    }
    pending.current = true;
  };
  const cell = (v: string) => {
    const d = parseCalendarDate(v);
    if (!d) return <td role="gridcell" key={v} />;
    const off = type === "month" ? unavailable(v) : !monthCandidate(v);
    const rangeStart =
      rangeMode && type === "month" && v === (anchor ?? range?.[0]);
    const rangeEnd =
      rangeMode && type === "month" && anchor === null && v === range?.[1];
    const inRange =
      rangeMode &&
      type === "month" &&
      anchor === null &&
      range !== null &&
      v >= range[0] &&
      v <= range[1];
    const selected = rangeMode
      ? rangeStart || inRange
      : type === "month"
        ? selectedDate === v
        : selectedDate?.slice(0, 7) === v.slice(0, 7);
    const description = type === "month" ? getDateDescription?.(v) : undefined;
    const descriptionId = description ? `${descriptionPrefix}-${v}` : undefined;
    const originNode = (
      <span className="mt-calendar-number">
        {type === "month" ? d.getUTCDate() : monthNames[d.getUTCMonth()]}
      </span>
    );
    const info: CalendarCellInfo = {
      type: type === "month" ? "date" : "month",
      originNode,
      today,
    };
    return (
      <td
        role="gridcell"
        aria-selected={selected}
        key={v}
        className={cn("mt-calendar-cell", classNames?.cell)}
        style={styles?.cell}
      >
        <button
          type="button"
          data-date={v}
          disabled={off}
          tabIndex={!off && v === focusValue ? 0 : -1}
          aria-label={type === "month" ? v : v.slice(0, 7)}
          aria-describedby={descriptionId}
          aria-current={v === today ? "date" : undefined}
          data-selected={selected || undefined}
          data-range-start={rangeStart || undefined}
          data-range-end={rangeEnd || undefined}
          data-in-range={(inRange && !rangeStart && !rangeEnd) || undefined}
          data-outside={
            (type === "month" && d.getUTCMonth() !== month) || undefined
          }
          className="mt-calendar-day"
          onKeyDown={(e) => key(e, v)}
          onClick={() =>
            emit(
              type === "year" ? (monthCandidate(v) ?? v) : v,
              type === "year" ? "month" : "date",
              browseOnly && type === "year" ? "month" : type,
            )
          }
        >
          {fullCellRender ? (
            fullCellRender(v, info)
          ) : (
            <>
              {originNode}
              {cellRender && (
                <span className="mt-calendar-content">
                  {cellRender(v, info)}
                </span>
              )}
            </>
          )}
        </button>
        {descriptionId && (
          <span hidden id={descriptionId}>
            {description}
          </span>
        )}
      </td>
    );
  };
  const columns = type === "month" ? 7 : 3;
  const minYear = validRange
    ? Number(validRange[0].slice(0, 4))
    : Math.max(1, year - 100);
  const maxYear = validRange
    ? Number(validRange[1].slice(0, 4))
    : Math.min(9999, year + 100);
  const navDisabled = (n: number) => {
    const next = setMonth(
      view,
      year + (type === "year" ? n : 0),
      month + (type === "month" ? n : 0),
    );
    return disabled || clamp(next) === view;
  };
  return (
    <div
      {...props}
      ref={root}
      onFocusCapture={(event) => {
        gridFocused.current = (event.target as HTMLElement).classList.contains(
          "mt-calendar-day",
        );
        props.onFocusCapture?.(event);
      }}
      onBlurCapture={(event) => {
        if (
          !event.relatedTarget ||
          !root.current?.contains(event.relatedTarget as Node)
        )
          gridFocused.current = false;
        props.onBlurCapture?.(event);
      }}
      className={cn(
        "mt-calendar",
        !fullscreen && "mt-calendar-mini",
        className,
        classNames?.root,
      )}
      style={{ ...styles?.root, ...style }}
      data-mode={type}
      data-selection-mode={selectionMode}
    >
      <div
        className={cn("mt-calendar-header", classNames?.header)}
        style={styles?.header}
      >
        {headerRender ? (
          headerRender({
            value: view,
            type,
            onChange: (v) => emit(v, "customize"),
            onTypeChange: changeMode,
          })
        ) : (
          <>
            <Button
              size="sm"
              aria-label={
                zh
                  ? `上一${type === "month" ? "月" : "年"}`
                  : `Previous ${type}`
              }
              disabled={navDisabled(-1)}
              onClick={() => navigate(-1)}
            >
              <ChevronLeft size={14} />
            </Button>
            <Select
              label={zh ? "年份" : "Year"}
              value={String(year)}
              disabled={disabled}
              options={Array.from(
                { length: maxYear - minYear + 1 },
                (_, i) => ({
                  value: String(minYear + i),
                  label: String(minYear + i),
                }),
              )}
              onValueChange={(v) =>
                v && emit(setMonth(view, Number(v), month), "year")
              }
            />
            {type === "month" && (
              <Select
                label={zh ? "月份" : "Month"}
                value={String(month)}
                disabled={disabled}
                options={monthNames.map((label, i) => ({
                  value: String(i),
                  label,
                  disabled: validRange
                    ? `${year}-${String(i + 1).padStart(2, "0")}` <
                        validRange[0].slice(0, 7) ||
                      `${year}-${String(i + 1).padStart(2, "0")}` >
                        validRange[1].slice(0, 7)
                    : false,
                }))}
                onValueChange={(v) =>
                  v !== null && emit(setMonth(view, year, Number(v)), "month")
                }
              />
            )}
            <Button
              size="sm"
              aria-label={
                zh ? `下一${type === "month" ? "月" : "年"}` : `Next ${type}`
              }
              disabled={navDisabled(1)}
              onClick={() => navigate(1)}
            >
              <ChevronRight size={14} />
            </Button>
            <span className="mt-calendar-modes">
              {(["month", "year"] as const).map((m) => (
                <Button
                  key={m}
                  size="sm"
                  variant={type === m ? "soft" : "ghost"}
                  aria-pressed={type === m}
                  disabled={disabled}
                  onClick={() => changeMode(m)}
                >
                  {zh
                    ? m === "month"
                      ? "月"
                      : "年"
                    : m === "month"
                      ? "Month"
                      : "Year"}
                </Button>
              ))}
            </span>
          </>
        )}
      </div>
      {rangeMode && (
        <div className="mt-calendar-range-status" role="status">
          {rangeBlocked
            ? zh
              ? "范围内有不可选日期，请选择另一日期。"
              : "This range includes unavailable dates. Choose another date."
            : anchor
              ? zh
                ? `已选 ${anchor}，请选择另一端日期。`
                : `${anchor} selected. Choose the other date.`
              : range
                ? zh
                  ? `已选 ${range[0]} 至 ${range[1]}`
                  : `Selected ${range[0]} to ${range[1]}`
                : zh
                  ? "请选择起止日期。"
                  : "Choose two dates for the range."}
        </div>
      )}
      <table
        role="grid"
        aria-multiselectable={rangeMode && type === "month" ? true : undefined}
        aria-label={
          zh
            ? `${year}年${type === "month" ? `${month + 1}月` : ""}`
            : `${type === "month" ? monthNames[month] + " " : ""}${year}`
        }
        className={cn("mt-calendar-body", classNames?.body)}
        style={styles?.body}
      >
        <thead>
          {type === "month" && (
            <tr>
              {showWeek && <th scope="col">{zh ? "周" : "Week"}</th>}
              {Array.from({ length: 7 }, (_, i) => (
                <th scope="col" key={i}>
                  {new Intl.DateTimeFormat(zh ? "zh-CN" : "en-US", {
                    weekday: "short",
                    timeZone: "UTC",
                  }).format(new Date(Date.UTC(2024, 0, 7 + ((start + i) % 7))))}
                </th>
              ))}
            </tr>
          )}
        </thead>
        <tbody ref={body}>
          {Array.from({ length: values.length / columns }, (_, row) => (
            <tr key={row}>
              {showWeek && type === "month" && (
                <th scope="row" className="mt-calendar-week">
                  {isoWeek(addDays(values[row * columns], (4 - start + 7) % 7))}
                </th>
              )}
              {values.slice(row * columns, row * columns + columns).map(cell)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
