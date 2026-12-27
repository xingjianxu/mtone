import * as React from "react";
import { cn } from "./classnames";

export type FloatingHintSide = "top" | "bottom" | "left" | "right";
export type FloatingHintAlign = "start" | "center" | "end";

// Only map common layout options. Each Base UI primitive owns its interactions.
export function floatingHintPositioner({
  side,
  align,
  offset,
  className,
  zIndex,
  style,
}: {
  side: FloatingHintSide;
  align: FloatingHintAlign;
  offset: number;
  className?: string;
  zIndex?: number;
  style?: React.CSSProperties;
}) {
  return {
    side,
    align,
    sideOffset: offset,
    className: cn("mt-positioner", className),
    style: zIndex === undefined ? style : { zIndex, ...style },
  };
}

export function FloatingHintArrowGraphic({
  kind,
}: {
  kind: "tooltip" | "hover-card";
}) {
  const tooltip = kind === "tooltip";
  const size = tooltip ? 10 : 12;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {tooltip ? (
        <path d="M0 9L5 1L10 9Z" fill="currentColor" />
      ) : (
        <path d="M0 7 6 1 12 7" />
      )}
    </svg>
  );
}
