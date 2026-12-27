import { WatermarkPortalLayer } from "./watermark";
import * as React from "react";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { X } from "lucide-react";
import { cn } from "./classnames";
import { MtoneScope, useMtone } from "./theme-provider";
import { Skeleton } from "./skeleton";

export type DrawerPlacement = "top" | "right" | "bottom" | "left";
export type DrawerSize = "sm" | "md" | "lg" | number | (string & {});
export type DrawerSlot =
  | "root"
  | "mask"
  | "viewport"
  | "panel"
  | "header"
  | "title"
  | "description"
  | "extra"
  | "body"
  | "footer"
  | "resizeHandle"
  | "close";
export interface DrawerResizeOptions {
  min?: number;
  max?: number;
  onResizeStart?: () => void;
  onResize?: (size: number) => void;
  onResizeEnd?: () => void;
}
export interface DrawerMaskOptions {
  enabled?: boolean;
  blur?: boolean;
  dismissible?: boolean;
}
export interface DrawerCloseButtonOptions {
  icon?: React.ReactNode;
  disabled?: boolean;
  position?: "start" | "end";
  label?: string;
}
export type DrawerChangeDetails = BaseDrawer.Root.ChangeEventDetails;
type SlotValues<T> = Partial<Record<DrawerSlot, T>>;
type StyleProps<T> =
  | SlotValues<T>
  | ((info: { placement: DrawerPlacement; open: boolean }) => SlotValues<T>);
export interface DrawerProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  extra?: React.ReactNode;
  trigger?: React.ReactElement;
  placement?: DrawerPlacement;
  size?: DrawerSize;
  resizable?: boolean | DrawerResizeOptions;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, details: DrawerChangeDetails) => void;
  onClose?: (details: DrawerChangeDetails) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  mask?: boolean | DrawerMaskOptions;
  keyboard?: boolean;
  closeButton?: boolean | DrawerCloseButtonOptions;
  modal?: BaseDrawer.Root.Props["modal"];
  initialFocus?: BaseDrawer.Popup.Props["initialFocus"];
  finalFocus?: BaseDrawer.Popup.Props["finalFocus"];
  container?: BaseDrawer.Portal.Props["container"] | false;
  unmountOnClose?: boolean;
  forceRender?: boolean;
  loading?: boolean;
  push?: boolean | { distance?: number | string };
  zIndex?: number;
  className?: string;
  style?: React.CSSProperties;
  classNames?: StyleProps<string>;
  styles?: StyleProps<React.CSSProperties>;
  renderPanel?: (content: React.ReactNode) => React.ReactNode;
}

const placements = {
  left: { swipe: "left", vertical: false, sign: 1 },
  right: { swipe: "right", vertical: false, sign: -1 },
  top: { swipe: "up", vertical: true, sign: 1 },
  bottom: { swipe: "down", vertical: true, sign: -1 },
} as const;
const presets = { sm: 256, md: 378, lg: 736 };
const drawerLayer = React.createContext(1198);
const emptyResize = {};
const cssLength = (value: string | number) =>
  typeof value === "number"
    ? `${Math.max(0, Number.isFinite(value) ? value : 0)}px`
    : value;

const resizeRange = (options: DrawerResizeOptions, available = Infinity) => {
  const max = Math.min(
    available,
    Number.isFinite(options.max) ? Math.max(0, options.max!) : Infinity,
  );
  const min = Math.min(
    max,
    Number.isFinite(options.min) ? Math.max(0, options.min!) : 160,
  );
  return { min, max };
};

function DrawerResizeHandle({
  options,
  size,
  onSizeChange,
  placement,
  viewport,
  panel,
  className,
  style,
}: {
  options: DrawerResizeOptions;
  size: number | string;
  onSizeChange: (size: number) => void;
  placement: DrawerPlacement;
  viewport: React.RefObject<HTMLDivElement | null>;
  panel: React.RefObject<HTMLDivElement | null>;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { locale } = useMtone();
  const { vertical, sign } = placements[placement];
  const drag = React.useRef<{ id: number; start: number; size: number } | null>(
    null,
  );
  const [geometry, setGeometry] = React.useState({ size: 0, available: 0 });
  const axisSize = (rect?: DOMRect) =>
    rect?.[vertical ? "height" : "width"] ?? 0;
  React.useLayoutEffect(() => {
    const update = () => {
      const size = axisSize(panel.current?.getBoundingClientRect());
      const available = axisSize(viewport.current?.getBoundingClientRect());
      setGeometry((old) =>
        old.size === size && old.available === available
          ? old
          : { size, available },
      );
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    if (panel.current) observer.observe(panel.current);
    if (viewport.current) observer.observe(viewport.current);
    return () => observer.disconnect();
  }, [panel, viewport, vertical]);
  const { min, max } = resizeRange(options, geometry.available || Infinity);
  const pixels =
    geometry.size ||
    Math.min(max, Math.max(min, typeof size === "number" ? size : 378));
  const resize = (requested: number) => {
    const { min, max } = resizeRange(
      options,
      axisSize(viewport.current?.getBoundingClientRect()) || Infinity,
    );
    const next = Math.min(max, Math.max(min, Math.round(requested)));
    setGeometry((old) => ({ ...old, size: next }));
    onSizeChange(next);
    options.onResize?.(next);
  };
  const position = (e: React.PointerEvent) =>
    vertical ? e.clientY : e.clientX;
  const finish = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    options.onResizeEnd?.();
  };
  return (
    <div
      role="separator"
      aria-label={locale === "zh" ? "调整抽屉尺寸" : "Resize drawer"}
      aria-orientation={vertical ? "horizontal" : "vertical"}
      aria-valuemin={min}
      aria-valuemax={Number.isFinite(max) ? max : undefined}
      aria-valuenow={Math.round(pixels)}
      tabIndex={0}
      className={cn("mt-drawer-resize", className)}
      style={style}
      onPointerDown={(e) => {
        if (e.button !== 0 || drag.current) return;
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        drag.current = {
          id: e.pointerId,
          start: position(e),
          size: axisSize(panel.current?.getBoundingClientRect()) || pixels,
        };
        options.onResizeStart?.();
      }}
      onTouchStart={(e) => e.stopPropagation()}
      onPointerMove={(e) => {
        const state = drag.current;
        if (state?.id === e.pointerId)
          resize(state.size + sign * (position(e) - state.start));
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
      onKeyDown={(e) => {
        const positive = e.key === (vertical ? "ArrowDown" : "ArrowRight");
        const negative = e.key === (vertical ? "ArrowUp" : "ArrowLeft");
        const boundary =
          e.key === "Home"
            ? min
            : e.key === "End" && Number.isFinite(max)
              ? max
              : undefined;
        if (!positive && !negative && boundary === undefined) return;
        e.preventDefault();
        e.stopPropagation();
        options.onResizeStart?.();
        resize(
          boundary ??
            pixels + sign * (positive ? 1 : -1) * (e.shiftKey ? 32 : 8),
        );
        options.onResizeEnd?.();
      }}
    />
  );
}

export function Drawer({
  title,
  description,
  children,
  footer,
  extra,
  trigger,
  placement = "right",
  size = "md",
  resizable = false,
  open,
  defaultOpen = false,
  onOpenChange,
  onClose,
  onOpenChangeComplete,
  mask = true,
  keyboard = true,
  closeButton = true,
  modal,
  initialFocus,
  finalFocus,
  container,
  unmountOnClose = true,
  forceRender = false,
  loading = false,
  push = true,
  zIndex,
  className,
  style,
  classNames,
  styles,
  renderPanel,
}: DrawerProps) {
  const { locale } = useMtone();
  const zh = locale === "zh";
  const parentLayer = React.useContext(drawerLayer);
  const layer = zIndex ?? parentLayer + 2;
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const visible = open ?? internalOpen;
  const [visited, setVisited] = React.useState(visible);
  if (visible && !visited) setVisited(true);
  const [inline, setInline] = React.useState<HTMLDivElement | null>(null);
  const viewport = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const [resized, setResized] = React.useState<{
    base: DrawerSize;
    placement: DrawerPlacement;
    size: number;
  }>();
  const resolvedSize =
    resized?.base === size && resized.placement === placement && resizable
      ? resized.size
      : typeof size === "string" && Object.hasOwn(presets, size)
        ? presets[size as keyof typeof presets]
        : size;
  const resizeOptions = typeof resizable === "object" ? resizable : emptyResize;
  const bounds = resizable ? resizeRange(resizeOptions) : undefined;
  const sizeCss = cssLength(resolvedSize);
  const constrainedSize = bounds
    ? `clamp(${bounds.min}px, ${sizeCss}, ${Number.isFinite(bounds.max) ? `${bounds.max}px` : "100%"})`
    : sizeCss;
  const backdrop = typeof mask === "object" ? mask : undefined;
  const hasMask = mask !== false && backdrop?.enabled !== false;
  const dismissible = backdrop?.dismissible ?? hasMask;
  const closeConfig = typeof closeButton === "object" ? closeButton : undefined;
  const pushDistance =
    push === false
      ? 0
      : typeof push === "object"
        ? (push.distance ?? 180)
        : 180;
  const hasTitle =
    title !== undefined && title !== null && title !== false && title !== "";
  const hasHeader =
    hasTitle || Boolean(description) || Boolean(extra) || closeButton !== false;
  const state = { placement, open: visible };
  const classes =
    typeof classNames === "function" ? classNames(state) : classNames;
  const slotStyles = typeof styles === "function" ? styles(state) : styles;
  const close = closeButton !== false && (
    <BaseDrawer.Close
      className={cn("mt-drawer-close", classes?.close)}
      style={slotStyles?.close}
      disabled={closeConfig?.disabled}
      aria-label={closeConfig?.label ?? (zh ? "关闭" : "Close")}
    >
      {closeConfig?.icon ?? <X size={18} aria-hidden="true" />}
    </BaseDrawer.Close>
  );

  return (
    <drawerLayer.Provider value={layer}>
      <BaseDrawer.Root
        open={visible}
        modal={modal ?? hasMask}
        swipeDirection={placements[placement].swipe}
        disablePointerDismissal={!dismissible}
        onOpenChange={(next, details) => {
          if (!next && !keyboard && details.reason === "escape-key") {
            details.cancel();
            return;
          }
          onOpenChange?.(next, details);
          if (details.isCanceled) return;
          if (open === undefined) setInternalOpen(next);
          if (!next) onClose?.(details);
        }}
        onOpenChangeComplete={onOpenChangeComplete}
      >
        {trigger && <BaseDrawer.Trigger render={trigger} />}
        {container === false && (
          <div className="mt-drawer-inline-host" ref={setInline} />
        )}
        {(container !== false || inline) && (
          <BaseDrawer.Portal
            className={cn("mt-drawer-root", classes?.root)}
            data-local={
              (container !== undefined && container !== null) || undefined
            }
            container={container === false ? inline : container}
            keepMounted={
              (!visited && forceRender) || (visited && !unmountOnClose)
            }
            style={
              {
                "--mt-drawer-layer": layer,
                ...slotStyles?.root,
              } as React.CSSProperties
            }
          >
            <MtoneScope className="mt-drawer-scope">
              {hasMask && (
                <BaseDrawer.Backdrop
                  className={cn(
                    "mt-backdrop",
                    "mt-drawer-backdrop",
                    classes?.mask,
                  )}
                  data-blur={backdrop?.blur || undefined}
                  style={slotStyles?.mask}
                  forceRender
                />
              )}
              <BaseDrawer.Viewport
                className={cn("mt-drawer-viewport", classes?.viewport)}
                data-placement={placement}
                ref={viewport}
                style={slotStyles?.viewport}
              >
                <BaseDrawer.Popup
                  className={cn("mt-drawer", className, classes?.panel)}
                  ref={panel}
                  data-placement={placement}
                  initialFocus={initialFocus}
                  finalFocus={finalFocus}
                  style={
                    {
                      "--mt-drawer-size": constrainedSize,
                      "--mt-drawer-push": cssLength(pushDistance),
                      ...slotStyles?.panel,
                      ...style,
                    } as React.CSSProperties
                  }
                >
                  {resizable && (
                    <DrawerResizeHandle
                      options={resizeOptions}
                      size={resolvedSize}
                      onSizeChange={(next) =>
                        setResized({ base: size, placement, size: next })
                      }
                      placement={placement}
                      viewport={viewport}
                      panel={panel}
                      className={classes?.resizeHandle}
                      style={slotStyles?.resizeHandle}
                    />
                  )}
                  <BaseDrawer.Content className="mt-drawer-content">
                    {(renderPanel ?? ((node) => node))(
                      <>
                        {hasHeader ? (
                          <div
                            className={cn("mt-drawer-header", classes?.header)}
                            style={slotStyles?.header}
                          >
                            {closeConfig?.position === "start" && close}
                            <div className="mt-drawer-heading">
                              <BaseDrawer.Title
                                className={cn(
                                  "mt-drawer-title",
                                  !hasTitle && "mt-modal-title-hidden",
                                  classes?.title,
                                )}
                                style={slotStyles?.title}
                              >
                                {hasTitle ? title : zh ? "抽屉" : "Drawer"}
                              </BaseDrawer.Title>
                              {description && (
                                <BaseDrawer.Description
                                  className={cn(
                                    "mt-drawer-description",
                                    classes?.description,
                                  )}
                                  style={slotStyles?.description}
                                >
                                  {description}
                                </BaseDrawer.Description>
                              )}
                            </div>
                            {extra && (
                              <div
                                className={cn(
                                  "mt-drawer-extra",
                                  classes?.extra,
                                )}
                                style={slotStyles?.extra}
                              >
                                {extra}
                              </div>
                            )}
                            {closeConfig?.position !== "start" && close}
                          </div>
                        ) : (
                          <BaseDrawer.Title className="mt-modal-title-hidden">
                            {zh ? "抽屉" : "Drawer"}
                          </BaseDrawer.Title>
                        )}
                        <div
                          className={cn(
                            "mt-dialog-body",
                            "mt-drawer-body",
                            classes?.body,
                          )}
                          style={slotStyles?.body}
                          aria-busy={loading || undefined}
                        >
                          {loading ? (
                            <div
                              className="mt-drawer-loading"
                              role="status"
                              aria-label={zh ? "加载中" : "Loading"}
                            >
                              {[72, 96, 84, 62].map((width) => (
                                <Skeleton
                                  key={width}
                                  style={{ inlineSize: `${width}%` }}
                                />
                              ))}
                            </div>
                          ) : (
                            children
                          )}
                        </div>
                        {footer && (
                          <div
                            className={cn(
                              "mt-dialog-footer",
                              "mt-drawer-footer",
                              classes?.footer,
                            )}
                            style={slotStyles?.footer}
                          >
                            {footer}
                          </div>
                        )}
                      </>,
                    )}
                  </BaseDrawer.Content>
                  <WatermarkPortalLayer />
                </BaseDrawer.Popup>
              </BaseDrawer.Viewport>
            </MtoneScope>
          </BaseDrawer.Portal>
        )}
      </BaseDrawer.Root>
    </drawerLayer.Provider>
  );
}
