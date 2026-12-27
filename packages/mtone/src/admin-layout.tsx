import * as React from "react";
import { createPortal } from "react-dom";
import { ButtonSizeContext } from "./button-size-context";
import { readBoolean, useLayoutPreference } from "./layout-persistence";
import { cn } from "./classnames";
import { Sidebar, type SidebarProps } from "./navigation";
import { SidebarResize, type SidebarResizeOptions } from "./sidebar-resize";
import { Topbar, TopbarFrame, type TopbarProps } from "./topbar";

export type { SidebarResizeOptions } from "./sidebar-resize";

export type AdminLayoutProps = React.HTMLAttributes<HTMLDivElement> & {
  hasSider?: boolean;
  fullHeight?: boolean;
  sidebarResize?: boolean | SidebarResizeOptions;
  /** Optional banner above the sidebar and main area, outside their scroll regions. */
  notice?: React.ReactNode;
};
export type AdminLayoutSiderProps = Omit<
  SidebarProps,
  "header" | "footer" | "collapsePlacement"
> & {
  logo?: React.ReactNode;
  version?: React.ReactNode;
  collapsedLogo?: React.ReactNode;
  width?: number;
  collapsedWidth?: number;
  breakpoint?: number;
  onBreakpoint?: (broken: boolean) => void;
};
function AdminLayoutSider({
  logo,
  version,
  collapsedLogo,
  width = 240,
  collapsedWidth = 52,
  breakpoint,
  onBreakpoint,
  collapsed,
  defaultCollapsed = false,
  storageKey,
  onCollapsedChange,
  collapsible = false,
  className,
  style,
  ...props
}: AdminLayoutSiderProps) {
  const [internal, setInternal] = useLayoutPreference(
    "admin-sider-collapse", collapsed === undefined ? storageKey : undefined, defaultCollapsed, readBoolean,
  );
  const [responsiveCollapsed, setResponsiveCollapsed] = React.useState<boolean>();
  const setInternalRef = React.useRef(setInternal);
  setInternalRef.current = setInternal;
  const previousBreakpoint = React.useRef<number | undefined>(undefined);
  const callbacks = React.useRef({
    onBreakpoint,
    onCollapsedChange,
    collapsed,
  });
  callbacks.current = { onBreakpoint, onCollapsedChange, collapsed };
  const update = (next: boolean) => {
    if (collapsed === undefined) {
      setResponsiveCollapsed(undefined);
      setInternal(next);
    }
    onCollapsedChange?.(next);
  };
  React.useEffect(() => {
    if (!collapsible || !breakpoint || typeof window.matchMedia !== "function") {
      setResponsiveCollapsed(undefined);
      return;
    }
    const media = window.matchMedia(`(max-width: ${breakpoint - 0.02}px)`);
    const notify = (matches: boolean, initial = false) => {
      callbacks.current.onBreakpoint?.(matches);
      // A wide initial viewport must not erase defaultCollapsed.
      if (!initial || matches) {
        if (callbacks.current.collapsed === undefined) {
          if (storageKey) setResponsiveCollapsed(matches || undefined);
          else setInternalRef.current(matches, false);
        }
        callbacks.current.onCollapsedChange?.(matches);
      }
    };
    const initial =
      previousBreakpoint.current === undefined ||
      previousBreakpoint.current === breakpoint;
    previousBreakpoint.current = breakpoint;
    notify(media.matches, initial);
    const listener = (event: MediaQueryListEvent) => notify(event.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [breakpoint, collapsible, storageKey]);
  const safeWidth = Number.isFinite(width) ? Math.max(40, width) : 240;
  const safeCollapsedWidth = Number.isFinite(collapsedWidth)
    ? Math.max(40, collapsedWidth)
    : 52;
  return (
    <Sidebar
      {...props}
      collapsible={collapsible}
      storageKey={storageKey}
      collapsed={collapsed ?? responsiveCollapsed ?? internal}
      onCollapsedChange={update}
      collapsePlacement="footer"
      footer={version != null ? (small) => (small ? null : version) : undefined}
      header={(small) => (small ? (collapsedLogo ?? logo) : logo)}
      className={cn("mt-layout-sider", className)}
      style={
        {
          "--mt-layout-sider-width": `${safeWidth}px`,
          "--mt-layout-sider-collapsed-width": `${safeCollapsedWidth}px`,
          ...style,
        } as React.CSSProperties
      }
    />
  );
}
export type AdminLayoutHeaderActionsPlacement = "left" | "center" | "right";
type HeaderActionTargets = Record<AdminLayoutHeaderActionsPlacement, HTMLDivElement | null>;
type HeaderActionsScope = {
  targets: HeaderActionTargets;
  refs: Record<AdminLayoutHeaderActionsPlacement, React.RefCallback<HTMLDivElement>>;
};

const HeaderActionsContext = React.createContext<HeaderActionsScope | null>(null);
const emptyTargets: HeaderActionTargets = { left: null, center: null, right: null };

export type AdminLayoutHeaderProps = TopbarProps;
export type AdminLayoutHeaderActionsProps = {
  children?: React.ReactNode;
  /** Left, center or right region of the same layout's Header. Defaults to right. */
  placement?: AdminLayoutHeaderActionsPlacement;
};

function AdminLayoutHeader(props: AdminLayoutHeaderProps) {
  const refs = React.useContext(HeaderActionsContext)?.refs;
  if (!refs) return <Topbar {...props} />;
  const { extra } = props;
  const hasExtra = extra != null && typeof extra !== "boolean" && extra !== "";
  return (
    <TopbarFrame {...props} pageActions={{
      left: <div className="mt-admin-header-actions" data-placement="left" ref={refs.left} />,
      center: <div className="mt-admin-header-actions" data-placement="center" ref={refs.center} />,
      right: <div className="mt-admin-header-actions" data-placement="right"
        data-with-extra={hasExtra || undefined} ref={refs.right} />,
    }} />
  );
}

/** Portals route-owned actions into the nearest AdminLayout.Header on the client. */
function AdminLayoutHeaderActions({ children, placement = "right" }: AdminLayoutHeaderActionsProps) {
  const target = React.useContext(HeaderActionsContext)?.targets[placement];
  if (!target) return null;
  return createPortal(
    <ButtonSizeContext.Provider value="sm">{children}</ButtonSizeContext.Provider>,
    target,
  );
}
export type AdminLayoutContentProps = React.HTMLAttributes<HTMLElement> & {
  as?: "main" | "section" | "div";
};
function AdminLayoutContent({
  as: Element = "main",
  className,
  ...props
}: AdminLayoutContentProps) {
  return <Element {...props} className={cn("mt-layout-content", className)} />;
}
function AdminLayoutFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return <footer {...props} className={cn("mt-layout-footer", className)} />;
}
function containsSider(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some(
    (child) =>
      React.isValidElement(child) &&
      (child.type === AdminLayoutSider ||
        (child.type === React.Fragment &&
          containsSider(
            (child.props as { children?: React.ReactNode }).children,
          ))),
  );
}
function collectLayoutChildren(children: React.ReactNode, path = ""): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child, i) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return [child];
    const key = `${path}/${child.key ?? i}`;
    return child.type === React.Fragment
      ? collectLayoutChildren(child.props.children, key)
      : [React.cloneElement(child, { key })];
  });
}
function AdminLayoutRoot({
  hasSider,
  fullHeight = false,
  sidebarResize,
  className,
  children,
  notice,
  ...props
}: AdminLayoutProps) {
  const [targets, setTargets] = React.useState(emptyTargets);
  const refs = React.useMemo(() => {
    const forPlacement = (placement: AdminLayoutHeaderActionsPlacement): React.RefCallback<HTMLDivElement> =>
      (target) => setTargets((current) => current[placement] === target
        ? current : { ...current, [placement]: target });
    return { left: forPlacement("left"), center: forPlacement("center"), right: forPlacement("right") };
  }, []);
  const actionsScope = React.useMemo(() => ({ targets, refs }), [targets, refs]);
  const showNotice = notice != null && typeof notice !== "boolean" && notice !== "";
  const detectedSider = hasSider ?? containsSider(children);
  const parts = sidebarResize && detectedSider ? collectLayoutChildren(children) : [];
  const siders = parts.filter((child): child is React.ReactElement<AdminLayoutSiderProps> =>
    React.isValidElement(child) && child.type === AdminLayoutSider);
  const sider = siders.length === 1 ? siders[0] : undefined;
  const resize = sidebarResize && sider;
  return (
    <HeaderActionsContext.Provider value={actionsScope}>
      <div
        {...props}
        className={cn(
          "mt-layout",
          detectedSider && "mt-layout-has-sider",
          resize && "mt-layout-sidebar-resizable",
          fullHeight && "mt-layout-full-height",
          showNotice && "mt-layout-with-notice",
          className,
        )}
      >
        {showNotice && <div className="mt-layout-notice">{notice}</div>}
        {resize ? (
          <SidebarResize layout="admin" options={sidebarResize}
            sidebar={sider} collapsibleSidebar={sider}
            position={parts.indexOf(sider) === 0 ? "before" : "after"}
            defaultWidth={Number.isFinite(sider.props.width) ? Math.max(40, sider.props.width!) : undefined}
            collapsedWidth={Number.isFinite(sider.props.collapsedWidth) ? Math.max(40, sider.props.collapsedWidth!) : undefined}>
            {parts.filter((child) => child !== sider)}
          </SidebarResize>
        ) : children}
      </div>
    </HeaderActionsContext.Provider>
  );
}
/** Compose nested layouts with the familiar AdminLayout.Sider/Header/Content/Footer API. */
export const AdminLayout = Object.assign(AdminLayoutRoot, {
  Sider: AdminLayoutSider,
  Header: AdminLayoutHeader,
  HeaderActions: AdminLayoutHeaderActions,
  Content: AdminLayoutContent,
  Footer: AdminLayoutFooter,
});
