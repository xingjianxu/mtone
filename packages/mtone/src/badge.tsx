import * as React from "react";
import { resolveAccentColor, type MtoneAccent } from "./accent-colors";
import { cn } from "./classnames";
import type { ControlSize } from "./size";

export type BadgePlacement = "top-start" | "top-end" | "bottom-start" | "bottom-end";
export type BadgeStatus = "success" | "processing" | "neutral" | "error" | "warning";
export type BadgeSlot = "root" | "indicator" | "content";
type SlotStyles = Partial<Record<BadgeSlot, React.CSSProperties>>;
type SlotClassNames = Partial<Record<BadgeSlot, string>>;
interface BadgeBase extends Omit<React.HTMLAttributes<HTMLElement>, "color" | "title"> {
  tone?: MtoneAccent;
  color?: string;
  textColor?: string;
  title?: string | false;
  classNames?: SlotClassNames;
  styles?: SlotStyles;
}

export interface BadgeProps extends BadgeBase {
  count?: number;
  max?: number;
  showZero?: boolean;
  dot?: boolean;
  indicator?: React.ReactNode;
  size?: ControlSize;
  placement?: BadgePlacement;
  offset?: { inline?: number; block?: number };
  label?: string;
  animated?: boolean;
}

export interface BadgeStatusProps extends BadgeBase {
  status?: BadgeStatus;
  size?: ControlSize;
  animated?: boolean;
  label?: string;
}

export interface BadgeRibbonProps extends BadgeBase {
  label: React.ReactNode;
  children: React.ReactNode;
  placement?: "start" | "end";
  offset?: number;
}

const statusColor: Record<BadgeStatus, string> = {
  success: "var(--mt-status-success-icon, #448361)",
  processing: "var(--mt-accent-blue, #2563ad)",
  neutral: "var(--mt-accent-neutral, #62605b)",
  error: "var(--mt-status-error-icon, #b44c4c)",
  warning: "var(--mt-warning, #9f6b2e)",
};

function badgeStyle(
  tone: MtoneAccent | undefined,
  color: string | undefined,
  textColor: string | undefined,
  fallback: string,
  style?: React.CSSProperties,
  override?: React.CSSProperties,
) {
  return {
    "--mt-badge-bg": color ?? (tone ? resolveAccentColor(tone) : fallback),
    "--mt-badge-ink": textColor,
    ...style,
    ...override,
  } as React.CSSProperties;
}

function BadgeRoot({
  count, max = 99, showZero = false, dot = false, indicator,
  size = "md", placement = "top-end", offset, label, animated = true,
  tone, color, textColor, className, classNames, styles, style, title,
  children, ...rest
}: BadgeProps) {
  const anchored = children != null && children !== false;
  const number = typeof count === "number" && Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : undefined;
  const limit = Number.isFinite(max) ? Math.max(0, Math.trunc(max)) : 99;
  const visibleCount = number !== undefined && (number > 0 || showZero);
  const visible = indicator != null && indicator !== false || (dot && number === undefined) || visibleCount;
  const kind = indicator != null && indicator !== false ? "custom" : dot ? "dot" : "count";
  const displayed = number !== undefined && number > limit ? `${limit}+` : number;
  const accessible = label ?? (kind === "count" ? String(number) : undefined);
  const tooltip = title === false || !visible ? undefined : title ?? (kind === "count" ? String(number) : undefined);
  return (
    <span {...rest}
      className={cn("mt-badge", className, classNames?.root)}
      data-placement={placement} data-size={size} data-anchored={anchored || undefined}
      title={anchored ? tooltip : undefined}
      style={badgeStyle(tone, color, textColor, "var(--mt-accent-red, #b43e38)", {
        "--mt-badge-offset-inline": offset?.inline === undefined ? undefined : `${offset.inline}px`,
        "--mt-badge-offset-block": offset?.block === undefined ? undefined : `${offset.block}px`,
        ...style,
      } as React.CSSProperties, styles?.root)}
    >
      {children}
      {visible && <span
        className={cn("mt-badge-indicator", classNames?.indicator)}
        style={styles?.indicator}
        data-kind={kind}
        role={accessible ? "img" : undefined}
        aria-label={accessible}
        aria-hidden={(kind === "dot" && !accessible) || undefined}
        title={!anchored ? tooltip : undefined}
      >
        {kind !== "dot" && <span
          key={kind === "count" && animated ? displayed : undefined}
          className={cn("mt-badge-content", classNames?.content)}
          style={styles?.content}
          data-animated={kind === "count" && animated || undefined}
        >{kind === "custom" ? indicator : displayed}</span>}
      </span>}
    </span>
  );
}

function Status({
  status = "neutral", size = "md", animated = true, label, children,
  color, tone, textColor, title, style, className, classNames, styles, ...rest
}: BadgeStatusProps) {
  return (
    <span {...rest} className={cn("mt-badge-status", className, classNames?.root)}
      data-size={size} data-status={status} data-animated={animated || undefined}
      style={badgeStyle(tone, color, textColor, statusColor[status], style, styles?.root)}
      title={title || undefined}
    >
      <span className={cn("mt-badge-status-dot", classNames?.indicator)} style={styles?.indicator}
        role={label ? "img" : undefined} aria-label={label} aria-hidden={!label || undefined} />
      {children != null && <span className={classNames?.content} style={styles?.content}>{children}</span>}
    </span>
  );
}

function Ribbon({
  label, children, placement = "end", offset, color, tone, textColor, title,
  style, className, classNames, styles, ...rest
}: BadgeRibbonProps) {
  return (
    <div {...rest} className={cn("mt-badge-ribbon", className, classNames?.root)}
      data-placement={placement}
      style={badgeStyle(tone, color, textColor, "var(--mt-accent-blue, #2563ad)", {
        "--mt-ribbon-offset": offset === undefined ? undefined : `${offset}px`,
        ...style,
      } as React.CSSProperties, styles?.root)}
    >
      {children}
      <span className={cn("mt-badge-ribbon-indicator", classNames?.indicator)} style={styles?.indicator} title={title || undefined}>
        <span className={classNames?.content} style={styles?.content}>{label}</span>
      </span>
    </div>
  );
}

export const Badge = Object.assign(BadgeRoot, { Status, Ribbon });
