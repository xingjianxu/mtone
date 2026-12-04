import type { ComponentPropsWithRef, HTMLAttributes, ReactNode } from "react";
import { cn } from "./basic";

export interface ScrollLayoutProps extends Omit<ComponentPropsWithRef<"div">, "dangerouslySetInnerHTML"> {
  /** Optional in-flow row above the scrolling content. */
  header?: ReactNode;
  /** Optional in-flow row below the scrolling content. */
  footer?: ReactNode;
  /** Attributes for the content viewport, e.g. tabIndex and an accessible label. */
  contentProps?: Omit<ComponentPropsWithRef<"div">, "children" | "dangerouslySetInnerHTML">;
}

const hasSlot = (node: ReactNode) => node != null && typeof node !== "boolean";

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

export function ScrollLayout({
  header,
  footer,
  children,
  contentProps,
  ...props
}: ScrollLayoutProps) {
  return (
    <ScrollLayoutFrame {...props}>
      {hasSlot(header) && <ScrollLayoutSlot placement="header">{header}</ScrollLayoutSlot>}
      <ScrollLayoutViewport {...contentProps}>{children}</ScrollLayoutViewport>
      {hasSlot(footer) && <ScrollLayoutSlot placement="footer">{footer}</ScrollLayoutSlot>}
    </ScrollLayoutFrame>
  );
}
