"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface BorderBeamGradient {
  color: string;
  percent: number;
}

export type BorderBeamColor = string | readonly BorderBeamGradient[];
type Length = number | string;

export interface BorderBeamItem {
  color?: BorderBeamColor;
  lineWidth?: Length;
  outset?: Length;
  size?: Length;
}

export interface BorderBeamProps extends BorderBeamItem {
  children?: React.ReactNode;
  /** Seconds per loop. */
  duration?: number;
  /** Number of evenly spaced beams; ignored when items is supplied. */
  count?: number;
  items?: readonly BorderBeamItem[];
  /** Reveal on pointer hover or when the host contains keyboard focus. */
  hoverOnly?: boolean;
  /** Classes and styles for the decorative layers, not the host. */
  className?: string;
  style?: React.CSSProperties;
}

const positive = (n: number | undefined, fallback: number) =>
  typeof n === "number" && Number.isFinite(n) && n > 0 ? n : fallback;

function length(v: Length | undefined, fallback: number, signed = false) {
  if (typeof v === "string" && v.trim()) return v.trim();
  return `${typeof v === "number" && Number.isFinite(v) && (signed || v >= 0) ? v : fallback}px`;
}

function gradient(color: BorderBeamColor | undefined) {
  const fade = 82;
  if (typeof color === "string") {
    return color.trim()
      ? `linear-gradient(90deg, transparent, ${color} ${fade}%, ${color})`
      : undefined;
  }
  const stops = color
    ?.filter((stop) => stop.color.trim() && Number.isFinite(stop.percent))
    .map((stop) => ({ ...stop, at: Math.min(100, Math.max(0, stop.percent)) }))
    .sort((a, b) => b.at - a.at);
  if (!stops?.length) return undefined;
  // Author stops run head to tail. CSS paints the trail from left to right.
  const cssStops = stops
    .map(({ color: ink, at }) => `${ink} ${100 - (at * fade) / 100}%`)
    .join(", ");
  return `linear-gradient(90deg, transparent 0%, ${cssStops})`;
}

const unsupportedHost =
  /^(area|audio|br|canvas|col|embed|hr|iframe|img|input|link|meta|object|option|param|script|select|source|style|table|tbody|td|textarea|tfoot|th|thead|tr|track|video|wbr)$/;

function useBorderInsets(host: HTMLElement | null) {
  const [insets, setInsets] = React.useState("0px");
  React.useEffect(() => {
    if (!host) return;
    const win = host.ownerDocument.defaultView;
    if (!win) return;
    const measure = () => {
      const css = win.getComputedStyle(host);
      const sides = [
        css.borderTopWidth,
        css.borderRightWidth,
        css.borderBottomWidth,
        css.borderLeftWidth,
      ];
      setInsets(
        sides.map((value) => `${-(parseFloat(value) || 0)}px`).join(" "),
      );
    };
    measure();
    const resize =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    const mutation =
      typeof MutationObserver === "function"
        ? new MutationObserver(measure)
        : null;
    resize?.observe(host);
    mutation?.observe(host, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    return () => {
      resize?.disconnect();
      mutation?.disconnect();
    };
  }, [host]);
  return insets;
}

function usePortalOutlet(host: HTMLElement | null, enabled: boolean) {
  const [outlet, setOutlet] = React.useState<{
    host: HTMLElement;
    element: HTMLSpanElement;
  } | null>(null);
  React.useEffect(() => {
    if (!host || !enabled) {
      setOutlet(null);
      return;
    }
    const element = host.ownerDocument.createElement("span");
    element.className = "mt-border-beam-outlet";
    element.setAttribute("aria-hidden", "true");
    host.append(element);
    setOutlet({ host, element });
    // React may replace textContent on the host; restore the decorative outlet only.
    const observer =
      typeof MutationObserver === "function"
        ? new MutationObserver(() => {
            if (element.parentNode !== host) host.append(element);
          })
        : null;
    observer?.observe(host, { childList: true });
    return () => {
      observer?.disconnect();
      element.remove();
    };
  }, [host, enabled]);
  return enabled && outlet?.host === host ? outlet.element : null;
}

export function BorderBeam({
  children,
  duration,
  count,
  items,
  hoverOnly,
  className,
  style,
  color,
  lineWidth,
  outset,
  size,
}: BorderBeamProps) {
  const [host, setHost] = React.useState<HTMLElement | null>(null);
  const single =
    React.isValidElement<{ ref?: React.Ref<HTMLElement> }>(children) &&
    children.type !== React.Fragment
      ? children
      : null;
  const originalRef = single?.props.ref;
  const ref = React.useCallback(
    (node: HTMLElement | null) => {
      if (!node) return;
      const canHost =
        node.namespaceURI === "http://www.w3.org/1999/xhtml" &&
        !unsupportedHost.test(node.localName);
      setHost(canHost ? node : null);
      const cleanup =
        typeof originalRef === "function" ? originalRef(node) : undefined;
      if (originalRef && typeof originalRef !== "function")
        originalRef.current = node;
      return () => {
        setHost(null);
        if (typeof cleanup === "function") cleanup();
        else if (typeof originalRef === "function") originalRef(null);
        else if (originalRef) originalRef.current = null;
      };
    },
    [originalRef],
  );
  const automaticInsets = useBorderInsets(host);
  const seconds = positive(duration, 6);
  const total = Math.min(
    64,
    items?.length ?? Math.max(1, Math.floor(positive(count, 1))),
  );
  const sharedGradient = gradient(color);
  const outlet = usePortalOutlet(host, total > 0);

  return (
    <>
      {single ? React.cloneElement(single, { ref }) : children}
      {single &&
        outlet &&
        createPortal(
          Array.from({ length: total }, (_, index) => {
            const item = items?.[index];
            const itemOutset = item?.outset ?? outset;
            const css = {
              "--mt-beam-duration": `${seconds}s`,
              "--mt-beam-delay": `${(-seconds * index) / total}s`,
              "--mt-beam-width": length(item?.lineWidth ?? lineWidth, 1),
              "--mt-beam-size": length(item?.size ?? size, 100),
              "--mt-beam-inset":
                itemOutset == null
                  ? automaticInsets
                  : `calc(-1 * ${length(itemOutset, 0, true)})`,
              "--mt-beam-gradient": gradient(item?.color) ?? sharedGradient,
              ...style,
            } as React.CSSProperties;
            return (
              <span
                key={index}
                aria-hidden="true"
                data-hover-only={hoverOnly || undefined}
                className={
                  className ? `mt-border-beam ${className}` : "mt-border-beam"
                }
                style={css}
              >
                <span className="mt-border-beam-light" />
              </span>
            );
          }),
          outlet,
        )}
    </>
  );
}
