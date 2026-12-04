import type { ComponentPropsWithRef, ReactNode } from "react";
import { ScrollLayoutFrame, ScrollLayoutSlot, ScrollLayoutViewport } from "./scroll-layout-parts";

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
