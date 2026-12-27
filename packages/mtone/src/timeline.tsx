import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "./classnames";
import { resolveAccentColor, type MtoneAccent } from "./accent-colors";

export type TimelinePlacement = "start" | "end";
export type TimelineVariant = "outlined" | "filled";
export type TimelineRail = "solid" | "dashed" | "none";
export type TimelineTone =
  MtoneAccent | "primary" | "info" | "success" | "warning" | "error";
export type TimelineSemantic =
  "root" | "item" | "rail" | "icon" | "time" | "title" | "content";
type TimelineItemSemantic = Exclude<TimelineSemantic, "root">;

export interface TimelineItem extends Omit<
  React.HTMLAttributes<HTMLLIElement>,
  "title" | "children" | "content" | "color"
> {
  key?: React.Key;
  time?: React.ReactNode;
  title?: React.ReactNode;
  content?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: TimelineTone;
  color?: string;
  loading?: boolean;
  placement?: TimelinePlacement;
  variant?: TimelineVariant;
  rail?: TimelineRail;
  classNames?: Partial<Record<TimelineItemSemantic, string>>;
  styles?: Partial<Record<TimelineItemSemantic, React.CSSProperties>>;
}

export interface TimelineProps extends Omit<
  React.HTMLAttributes<HTMLOListElement>,
  "children"
> {
  items?: readonly TimelineItem[];
  mode?: TimelinePlacement | "alternate";
  orientation?: "vertical" | "horizontal";
  reverse?: boolean;
  variant?: TimelineVariant;
  /** Time column width in vertical layouts. Numbers are CSS pixels. */
  timeWidth?: number | string;
  classNames?: Partial<Record<TimelineSemantic, string>>;
  styles?: Partial<Record<TimelineSemantic, React.CSSProperties>>;
}

const semanticTones = {
  neutral: "var(--mt-muted)",
  primary: "var(--mt-action-emphasis-bg)",
  info: "var(--mt-result-info)",
  success: "var(--mt-status-success-icon)",
  warning: "var(--mt-warning)",
  error: "var(--mt-status-error-icon)",
} as const;

function colorFor(tone: TimelineTone) {
  return Object.hasOwn(semanticTones, tone)
    ? semanticTones[tone as keyof typeof semanticTones]
    : resolveAccentColor(tone);
}

export const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(
  function Timeline(
    {
      items = [],
      mode = "start",
      orientation = "vertical",
      reverse = false,
      variant = "outlined",
      timeWidth,
      classNames = {},
      styles = {},
      className,
      style,
      ...props
    },
    ref,
  ) {
    const rows = items.map((item, index) => ({ item, key: item.key ?? index }));
    if (reverse) rows.reverse();
    const balanced =
      mode === "alternate" ||
      rows.some(({ item }) => item.placement && item.placement !== mode);
    const timed = rows.some(({ item }) => item.time != null);

    return (
      <ol
        role="list"
        {...props}
        ref={ref}
        className={cn("mt-timeline", classNames.root, className)}
        data-mode={mode}
        data-balanced={balanced || undefined}
        data-orientation={orientation}
        data-variant={variant}
        data-timed={timed || undefined}
        data-custom-width={timeWidth !== undefined || undefined}
        style={
          {
            ...styles.root,
            ...(timeWidth !== undefined && {
              "--mt-timeline-time-width":
                typeof timeWidth === "number"
                  ? `${Math.max(0, timeWidth)}px`
                  : timeWidth,
            }),
            ...style,
          } as React.CSSProperties
        }
      >
        {rows.map(({ item, key }, index) => {
          const {
            time,
            title,
            content,
            icon,
            tone = "neutral",
            color,
            loading,
            placement,
            variant: itemVariant = variant,
            rail = "solid",
            classNames: localNames,
            styles: localStyles,
            className: itemClass,
            style: itemStyle,
            key: _key,
            ...itemProps
          } = item;
          const side =
            placement ??
            (mode === "alternate" ? (index % 2 ? "end" : "start") : mode);
          const slotClass = (slot: TimelineItemSemantic, base: string) =>
            cn(base, classNames[slot], localNames?.[slot]);
          const slotStyle = (slot: TimelineItemSemantic) =>
            localStyles?.[slot]
              ? { ...styles[slot], ...localStyles[slot] }
              : styles[slot];
          return (
            <li
              {...itemProps}
              key={key}
              className={cn(slotClass("item", "mt-timeline-item"), itemClass)}
              data-placement={side}
              data-variant={itemVariant}
              aria-busy={loading || undefined}
              style={
                {
                  ...slotStyle("item"),
                  "--mt-timeline-color": color ?? colorFor(tone),
                  ...itemStyle,
                } as React.CSSProperties
              }
            >
              {rail !== "none" && index < rows.length - 1 && (
                <span
                  aria-hidden="true"
                  data-rail={rail}
                  className={slotClass("rail", "mt-timeline-tail")}
                  style={slotStyle("rail")}
                />
              )}
              <span
                aria-hidden="true"
                className={slotClass("icon", "mt-timeline-icon")}
                style={slotStyle("icon")}
              >
                {icon !== undefined ? (
                  icon
                ) : loading ? (
                  <LoaderCircle className="mt-timeline-spinner" size={14} />
                ) : (
                  <span className="mt-timeline-dot" />
                )}
              </span>
              {time != null && (
                <div
                  className={slotClass("time", "mt-timeline-time")}
                  style={slotStyle("time")}
                >
                  {time}
                </div>
              )}
              <div className="mt-timeline-details">
                {title != null && (
                  <div
                    className={slotClass("title", "mt-timeline-title")}
                    style={slotStyle("title")}
                  >
                    {title}
                  </div>
                )}
                {content != null && (
                  <div
                    className={slotClass("content", "mt-timeline-content")}
                    style={slotStyle("content")}
                  >
                    {content}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  },
);
