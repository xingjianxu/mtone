import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "./classnames";
import { MtoneScope, useMtone } from "./theme-provider";
import { SpinIndicator } from "./spin-indicator";

export type SpinSize = "sm" | "md" | "lg";
export type SpinMode = "standalone" | "embedded" | "fullscreen";
export type SpinSlot = "root" | "container" | "backdrop" | "feedback" | "indicator" | "description";
export interface SpinState {
  mode: SpinMode;
  size: SpinSize;
  spinning: boolean;
  percent?: number | "auto";
}
type SlotOverrides<T> = Partial<Record<SpinSlot, T>>;
type SlotConfig<T> = SlotOverrides<T> | ((state: SpinState) => SlotOverrides<T>);

export interface SpinProps extends React.ComponentPropsWithRef<"div"> {
  spinning?: boolean;
  delay?: number;
  size?: SpinSize;
  fullscreen?: boolean;
  indicator?: React.ReactNode;
  description?: React.ReactNode;
  percent?: number | "auto";
  label?: string;
  blockInteraction?: boolean;
  classNames?: SlotConfig<string>;
  styles?: SlotConfig<React.CSSProperties>;
}

const IndicatorContext = React.createContext<React.ReactNode>(undefined);
function SpinProvider({ indicator, children }: { indicator: React.ReactNode; children: React.ReactNode }) {
  return <IndicatorContext.Provider value={indicator}>{children}</IndicatorContext.Provider>;
}

function SpinRoot({
  spinning = true, delay = 0, size = "md", fullscreen = false,
  indicator, description, percent, label, blockInteraction = true,
  children, className, style, classNames, styles, ref,
  "aria-label": ariaLabel, ...props
}: SpinProps) {
  const inheritedIndicator = React.useContext(IndicatorContext);
  const { locale } = useMtone();
  const hasChildren = children != null && typeof children !== "boolean";
  const mode = fullscreen ? "fullscreen" : hasChildren ? "embedded" : "standalone";
  const duration = Number.isFinite(delay) ? Math.max(0, delay) : 0;
  const [ready, setReady] = React.useState(false);
  const [host, setHost] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => {
    if (fullscreen) setHost(document.body);
  }, [fullscreen]);
  React.useEffect(() => {
    setReady(false);
    if (!spinning || duration === 0) return;
    const timer = window.setTimeout(() => setReady(true), duration);
    return () => window.clearTimeout(timer);
  }, [spinning, duration]);
  const visible = spinning && (duration === 0 || ready);
  const determinate = typeof percent === "number" && Number.isFinite(percent)
    ? Math.max(0, Math.min(100, percent))
    : undefined;
  const progress = determinate ?? (percent === "auto" ? "auto" : undefined);
  const context: SpinState = { mode, size, spinning, percent: progress };
  const classes = typeof classNames === "function" ? classNames(context) : classNames;
  const slotStyles = typeof styles === "function" ? styles(context) : styles;
  const slot = (name: SpinSlot) => ({
    className: cn("mt-spin-" + name, classes?.[name]),
    style: slotStyles?.[name],
  });

  const userIndicator = indicator === undefined ? inheritedIndicator : indicator;
  const accessibleLabel = ariaLabel ?? label ??
    (typeof description === "string" && description.trim() ? description : locale === "zh" ? "加载中" : "Loading");
  const feedback = (
    <div
      {...slot("feedback")}
      role={progress === undefined ? "status" : "progressbar"}
      aria-label={accessibleLabel}
      aria-valuemin={progress === undefined ? undefined : 0}
      aria-valuemax={progress === undefined ? undefined : 100}
      aria-valuenow={determinate}
    >
      <span {...slot("indicator")} aria-hidden="true">
        {userIndicator !== undefined ? userIndicator : progress === undefined
          ? <SpinIndicator size="100%" />
          : <svg className={progress === "auto" ? "mt-spin" : undefined} width="100%" height="100%" viewBox="0 0 32 32">
              <circle className="mt-spin-track" cx="16" cy="16" r="13" fill="none" />
              <circle className="mt-spin-arc" data-empty={determinate === 0 ? "" : undefined} cx="16" cy="16" r="13" fill="none" pathLength="100" transform="rotate(-90 16 16)" strokeDasharray={`${determinate ?? 28} 100`} />
            </svg>}
      </span>
      {description != null && <div {...slot("description")}>{description}</div>}
    </div>
  );
  const active = visible && (!fullscreen || host !== null);
  const content = hasChildren
    ? <div {...slot("container")} aria-busy={spinning} inert={active && blockInteraction ? true : undefined}>{children}</div>
    : null;
  const rootProps = {
    ...props,
    ref,
    ...slot("root"),
    className: cn(slot("root").className, className),
    style: { ...slotStyles?.root, ...style },
    "data-mode": mode,
    "data-size": size,
    "data-blocking": blockInteraction ? "" : undefined,
  };
  if (fullscreen) {
    return <>
      {content}
      {visible && host && createPortal(<MtoneScope {...rootProps}>
        <div {...slot("backdrop")} aria-hidden="true" />
        {feedback}
      </MtoneScope>, host)}
    </>;
  }
  if (!visible && !hasChildren) return null;
  return <div {...rootProps}>
    {content}
    {visible && hasChildren && <div {...slot("backdrop")} aria-hidden="true" />}
    {visible && feedback}
  </div>;
}

export const Spin = Object.assign(SpinRoot, { Provider: SpinProvider });
