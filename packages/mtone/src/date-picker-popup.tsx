import type * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "./button";
import { cn } from "./classnames";
import { addDays, parseCalendarDate } from "./calendar-model";
import type {
  buildPickerPanel,
  DatePickerPrecision,
} from "./date-picker-model";
import { FloatingSurface } from "./floating-surface";

type TimeField = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};
type CellState = {
  selected: boolean;
  disabled: boolean;
  inRange: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  preview: boolean;
};
type PopupProps = {
  surface: Pick<
    React.ComponentProps<typeof FloatingSurface>,
    "anchor" | "side" | "label" | "initialFocus"
  >;
  panelRef: React.Ref<HTMLDivElement>;
  panels: readonly ReturnType<typeof buildPickerPanel>[];
  precision: DatePickerPrecision;
  mode: "single" | "multiple" | "range";
  zh: boolean;
  navStep: number;
  today: string;
  tabCell: string | undefined;
  tabPanel: number;
  initialCell: React.Ref<HTMLButtonElement>;
  getCellState: (key: string) => CellState;
  cellRender?: (
    value: string,
    defaultLabel: React.ReactNode,
  ) => React.ReactNode;
  pageOk: (diff: number) => boolean;
  navigate: (diff: number) => void;
  keydown: (event: React.KeyboardEvent<HTMLButtonElement>, key: string) => void;
  choose: (key: string) => void;
  onHover: (key: string | undefined) => void;
  times: readonly TimeField[];
  presets?: readonly { label: React.ReactNode; choose: () => void }[];
  footer?: React.ReactNode;
  confirmation?: { disabled: boolean; cancel: () => void; apply: () => void };
};

/** The same calendar grid and time controls render every DatePicker mode. */
export function DatePickerPopup({
  surface,
  panelRef,
  panels,
  precision,
  mode,
  zh,
  navStep,
  today,
  tabCell,
  tabPanel,
  initialCell,
  getCellState,
  cellRender,
  pageOk,
  navigate,
  keydown,
  choose,
  onHover,
  times,
  presets,
  footer,
  confirmation,
}: PopupProps) {
  const isRange = mode === "range";
  const weekView = precision === "week";
  const dayGrid = weekView || precision === "date" || precision === "datetime";
  // Day hints remain selectable in single/multiple; decade hints are always decorative.
  const outsideAsHint = isRange || precision === "year";
  const t = (cnText: string, enText: string) => (zh ? cnText : enText);
  const weekdays = zh
    ? ["一", "二", "三", "四", "五", "六", "日"]
    : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const actions = confirmation && (
    <div className="mt-date-footer">
      <Button variant="ghost" onClick={confirmation.cancel}>
        {t("取消", "Cancel")}
      </Button>
      <Button
        variant="solid"
        disabled={confirmation.disabled}
        onClick={confirmation.apply}
      >
        {t("确定", "Apply")}
      </Button>
    </div>
  );
  return (
    <FloatingSurface
      {...surface}
      width={times.length ? 464 : isRange ? 620 : 352}
      popupClassName="mt-date-popup"
      sticky
      align="start"
    >
      <div className="mt-date-panel" ref={panelRef}>
        <div
          className={cn(
            "mt-date-panel-body",
            times.length > 0 && "mt-date-panel-body--timed",
          )}
        >
          <div
            className="mt-date-calendars"
            onPointerLeave={() => onHover(undefined)}
          >
            {panels.map((panel, panelIndex) => (
              <div key={panelIndex} className="mt-date-calendar">
                <div className="mt-date-navigation">
                  <div className="mt-date-navigation-actions">
                    {panelIndex === 0 && (
                      <>
                        {dayGrid && (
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
                        {dayGrid && (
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
                        if (outsideAsHint && c.outside)
                          return (
                            <span
                              key={c.key}
                              className="mt-date-outside-cell"
                              aria-hidden="true"
                            >
                              {c.label}
                            </span>
                          );
                        const state = getCellState(c.key);
                        const custom = cellRender?.(c.key, c.label);
                        return (
                          <button
                            key={c.key}
                            type="button"
                            role="gridcell"
                            className={cn(
                              "mt-date-cell",
                              weekView && custom == null && "mt-date-week-cell",
                            )}
                            aria-label={c.key}
                            aria-selected={state.selected}
                            disabled={state.disabled}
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
                            data-in-range={state.inRange || undefined}
                            data-range-start={state.rangeStart || undefined}
                            data-range-end={state.rangeEnd || undefined}
                            data-range-preview={state.preview || undefined}
                            aria-current={c.key === today ? "date" : undefined}
                            onKeyDown={(e) => keydown(e, c.key)}
                            onClick={() => choose(c.key)}
                            onPointerEnter={() => onHover(c.key)}
                          >
                            {custom ??
                              (weekView ? (
                                <>
                                  <span
                                    aria-hidden="true"
                                    className="mt-date-week-number"
                                  >
                                    {String(c.label).slice(-2)}
                                  </span>
                                  {Array.from({ length: 7 }, (_, offset) => {
                                    const day = addDays(c.key, offset);
                                    return (
                                      <span key={offset} aria-hidden="true">
                                        {parseCalendarDate(day)
                                          ? Number(day.slice(-2))
                                          : ""}
                                      </span>
                                    );
                                  })}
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

          {times.length > 0 && (
            <div className="mt-date-times" data-count={times.length}>
              {times.map((field) => (
                <label key={field.label}>
                  {field.label}
                  <input
                    className="mt-input"
                    type="time"
                    step={60}
                    value={field.value}
                    onChange={(event) => {
                      if (event.target.value)
                        field.onChange(event.target.value);
                    }}
                  />
                </label>
              ))}
              {actions}
            </div>
          )}
        </div>
        {!!presets?.length && (
          <div className="mt-date-presets">
            {presets.map((preset, index) => (
              <Button key={index} variant="ghost" onClick={preset.choose}>
                {preset.label}
              </Button>
            ))}
          </div>
        )}
        {footer}
        {times.length === 0 && actions}
      </div>
    </FloatingSurface>
  );
}
