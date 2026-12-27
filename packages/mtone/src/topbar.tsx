import * as React from "react";
import { cn } from "./classnames";
import { useMtone } from "./theme-provider";
import { Breadcrumb, useBreadcrumbs } from "./navigation";

export interface TopbarProps extends React.HTMLAttributes<HTMLElement> {
  /** Use a neutral wrapper when composing inside an existing application shell. */
  as?: "header" | "div";
  ref?: React.Ref<HTMLElement>;
  /** Leading navigation. Omit to read BreadcrumbProvider, or pass null to hide it. */
  breadcrumb?: React.ReactNode;
  /** Compact contextual status, displayed next to the breadcrumb. */
  status?: React.ReactNode;
  /** Optional controls centered across the full bar, independently of side widths. */
  center?: React.ReactNode;
  /** Trailing page or application actions. */
  extra?: React.ReactNode;
}

/** Single-row header. Routing, status updates and actions belong to the host. */
export function Topbar(props: TopbarProps) {
  return <TopbarFrame {...props} />;
}

export function TopbarFrame({
  as = "header",
  breadcrumb,
  status,
  center,
  extra,
  pageActions,
  children,
  className,
  ...props
}: TopbarProps & { pageActions?: { left: React.ReactNode; center: React.ReactNode; right: React.ReactNode } }) {
  const scopedItems = useBreadcrumbs();
  const { locale } = useMtone();
  const leadingBreadcrumb = breadcrumb === undefined && scopedItems.length > 0
    ? <Breadcrumb items={scopedItems} aria-label={locale === "zh" ? "面包屑导航" : "Breadcrumb"} />
    : breadcrumb;
  const hasCenter =
    center != null && typeof center !== "boolean" && center !== "";
  return React.createElement(
    as,
    {
      ...props,
      className: cn(
        "mt-topbar",
        "mt-layout-header",
        hasCenter && "mt-topbar-with-center",
        pageActions && "mt-topbar-with-route-slots",
        className,
      ),
    },
    <div className="mt-layout-header-main">
      {leadingBreadcrumb}
      {status != null && <span className="mt-topbar-status">{status}</span>}
      {children}
      {pageActions?.left}
    </div>,
    (hasCenter || pageActions != null) && (
      <div className="mt-topbar-center">{center}{pageActions?.center}</div>
    ),
    (extra != null || pageActions != null) && (
      <div className="mt-layout-header-extra">{pageActions?.right}{extra}</div>
    ),
  );
}
