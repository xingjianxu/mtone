import type { ComponentPropsWithRef, ReactNode } from "react";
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

export function ScrollLayout({
  header,
  footer,
  children,
  contentProps,
  className,
  ...props
}: ScrollLayoutProps) {
  const { className: contentClassName, ...viewportProps } = contentProps ?? {};
  return (
    <div {...props} className={cn("mt-scroll-layout", className)}>
      {hasSlot(header) && <div className="mt-scroll-layout-header">{header}</div>}
      <div {...viewportProps} className={cn("mt-scroll-layout-content", contentClassName)}>
        {children}
      </div>
      {hasSlot(footer) && <div className="mt-scroll-layout-footer">{footer}</div>}
    </div>
  );
}
