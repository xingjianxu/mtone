import type { ComponentPropsWithRef, HTMLAttributes } from "react";
import { cn } from "./classnames";

// Internal building blocks also support semantic roots and slot styling in Sidebar.
type FrameProps =
  | (ComponentPropsWithRef<"div"> & { as?: "div" })
  | (HTMLAttributes<HTMLElement> & { as: "aside"; unframed?: boolean });

export function ScrollLayoutFrame(frame: FrameProps) {
  if (frame.as === "aside") {
    const { as: _as, unframed, className, ...props } = frame;
    return <aside {...props} className={cn(!unframed && "mt-scroll-layout", className)} />;
  }
  const { as: _as, className, ...props } = frame;
  return <div {...props} className={cn("mt-scroll-layout", className)} />;
}

export function ScrollLayoutSlot({
  placement,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { placement: "header" | "footer" }) {
  return <div {...props} className={cn(`mt-scroll-layout-${placement}`, className)} />;
}

export function ScrollLayoutViewport({
  className,
  ...props
}: Omit<ComponentPropsWithRef<"div">, "dangerouslySetInnerHTML">) {
  return <div {...props} className={cn("mt-scroll-layout-content", className)} />;
}
