import type { ComponentPropsWithRef, ReactNode } from "react";
import { ScrollLayoutFrame, ScrollLayoutSlot, ScrollLayoutViewport } from "./scroll-layout-parts";

export interface ScrollLayoutProps extends Omit<ComponentPropsWithRef<"div">, "dangerouslySetInnerHTML"> {
  /** Optional in-flow row above the scrolling content. */
  header?: ReactNode;
  /** Optional in-flow row below the scrolling content. */
  footer?: ReactNode;
  /** Draw the outer frame. Defaults to true. */
  bordered?: boolean;
  /** Toggle both separators or override individual slots. Unspecified slots default to true. */
  divider?: boolean | { header?: boolean; footer?: boolean };
  /** Attributes for the content viewport, e.g. tabIndex and an accessible label. */
  contentProps?: Omit<ComponentPropsWithRef<"div">, "children" | "dangerouslySetInnerHTML">;
}

const hasSlot = (node: ReactNode) => node != null && typeof node !== "boolean";

export function ScrollLayout({
  header,
  footer,
  children,
  contentProps,
  bordered = true,
  divider = true,
  ...props
}: ScrollLayoutProps) {
  const hasDivider = (slot: "header" | "footer") =>
    typeof divider === "boolean" ? divider : divider[slot] ?? true;
  return (
    <ScrollLayoutFrame {...props} data-bordered={bordered ? "" : undefined}>
      {hasSlot(header) && (
        <ScrollLayoutSlot placement="header" data-divider={hasDivider("header") ? "" : undefined}>
          {header}
        </ScrollLayoutSlot>
      )}
      <ScrollLayoutViewport {...contentProps}>{children}</ScrollLayoutViewport>
      {hasSlot(footer) && (
        <ScrollLayoutSlot placement="footer" data-divider={hasDivider("footer") ? "" : undefined}>
          {footer}
        </ScrollLayoutSlot>
      )}
    </ScrollLayoutFrame>
  );
}
