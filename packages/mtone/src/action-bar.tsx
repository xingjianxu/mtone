"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button, type ButtonProps } from "./button";
import { MtoneScope, useMtone } from "./theme-provider";
import { cn } from "./classnames";
import { Divider, type DividerProps } from "./divider";
import { useMotionPresence } from "./motion-presence";

export type ActionBarPlacement = "left" | "center" | "right";
export type ActionBarPositionWithin = "viewport" | "container";
export type ActionBarWidth = "fit" | "fill";
export type ActionBarPart = "root" | "divider" | "closeButton";
type Offset = number | string;
export interface ActionBarOffset {
  top?: Offset;
  bottom?: Offset;
  left?: Offset;
  right?: Offset;
}
export type ActionBarMotion = "pop" | "slide" | "fade" | "none";
export interface ActionBarTransition {
  /** Defaults to pop. Supply hiddenStyles to define a custom transition. */
  type?: ActionBarMotion;
  duration?: number;
  exitDuration?: number;
  easing?: string;
  hiddenStyles?: { opacity?: number; transform?: string };
  origin?: string;
}
export interface ActionBarProps extends React.ComponentPropsWithoutRef<"div"> {
  open: boolean;
  onClose?: () => void;
  placement?: ActionBarPlacement;
  /** Container positioning uses the nearest positioned ancestor or an explicit positioned portal host. */
  positionWithin?: ActionBarPositionWithin;
  /** Fit the content or fill the available width between horizontal insets. */
  width?: ActionBarWidth;
  /** Physical offsets in pixels or CSS lengths. A top offset overrides the default bottom offset. */
  offset?: Offset | ActionBarOffset;
  closeOnEscape?: boolean;
  keepMounted?: boolean;
  keepMountedMode?: "activity" | "display-none";
  withinPortal?: boolean;
  container?:
    HTMLElement | ShadowRoot | React.RefObject<HTMLElement | ShadowRoot | null>;
  zIndex?: number;
  radius?: React.CSSProperties["borderRadius"];
  shadow?: React.CSSProperties["boxShadow"];
  withBorder?: boolean;
  transition?: ActionBarMotion | ActionBarTransition;
  classNames?: Partial<Record<ActionBarPart, string>>;
  styles?: Partial<Record<ActionBarPart, React.CSSProperties>>;
}

const escapeStacks = new WeakMap<Document, Array<{ zIndex: number }>>();
const ActionBarContext = React.createContext<
  Pick<ActionBarProps, "onClose" | "classNames" | "styles">
>({});
const px = (value?: Offset) =>
  typeof value === "number" ? `${Number.isFinite(value) ? value : 0}px` : value;
const durationMs = (value: number | undefined, fallback: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, value)
    : fallback;

const DividerPart = React.forwardRef<
  HTMLHRElement | HTMLDivElement,
  Omit<DividerProps, "orientation">
>(function ActionBarDivider({ className, style, ...props }, ref) {
  const bar = React.useContext(ActionBarContext);
  return (
    <Divider
      {...props}
      ref={ref}
      orientation="vertical"
      className={cn(
        "mt-action-bar-divider",
        bar.classNames?.divider,
        className,
      )}
      style={{ ...bar.styles?.divider, ...style }}
    />
  );
});

const CloseButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function ActionBarCloseButton(
    { className, style, children, onClick, ...props },
    ref,
  ) {
    const bar = React.useContext(ActionBarContext);
    const { locale } = useMtone();
    return (
      <Button
        type="button"
        variant="ghost"
        size="small"
        iconOnly
        {...props}
        ref={ref}
        aria-label={
          props["aria-label"] ??
          (props["aria-labelledby"]
            ? undefined
            : locale === "zh"
              ? "关闭操作栏"
              : "Close actions")
        }
        className={cn(
          "mt-action-bar-close",
          bar.classNames?.closeButton,
          className,
        )}
        style={{ ...bar.styles?.closeButton, ...style }}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) bar.onClose?.();
        }}
      >
        {children ?? <X size={16} aria-hidden="true" />}
      </Button>
    );
  },
);

/** A controlled, nonmodal action group fixed at a viewport edge. */
const ActionBarRoot = React.forwardRef<HTMLDivElement, ActionBarProps>(
  function ActionBar(
    {
      open,
      onClose,
      placement = "center",
      positionWithin = "viewport",
      width = "fit",
      offset,
      closeOnEscape = false,
      keepMounted = false,
      keepMountedMode = "activity",
      withinPortal = true,
      container,
      zIndex = 1050,
      radius,
      shadow,
      withBorder = true,
      transition = "pop",
      classNames,
      styles,
      style,
      children,
      className,
      role = "group",
      ...props
    },
    forwardedRef,
  ) {
    const { locale } = useMtone();
    const usePortal =
      withinPortal && (positionWithin === "viewport" || container != null);
    const settings =
      typeof transition === "string" ? { type: transition } : transition;
    const motion = settings.type ?? "pop";
    const enter = motion === "none" ? 0 : durationMs(settings.duration, 200);
    const exit =
      motion === "none" ? 0 : durationMs(settings.exitDuration, enter);
    const present = useMotionPresence(open, exit);
    const parked = !present && keepMounted;
    const anchor = React.useRef<HTMLSpanElement>(null);
    const node = React.useRef<HTMLDivElement | null>(null);
    const [host, setHost] = React.useState<HTMLElement | ShadowRoot | null>(
      null,
    );
    const close = React.useRef(onClose);
    close.current = onClose;

    // Resolve a ref target after its owner has committed; never flash into body while unresolved.
    React.useEffect(() => {
      const next = !usePortal
        ? null
        : container
          ? "current" in container
            ? container.current
            : container
          : (anchor.current?.ownerDocument.body ?? null);
      setHost(next);
    });

    React.useEffect(() => {
      if (!open || !closeOnEscape || !onClose) return;
      const bar = node.current;
      if (!bar) return;
      const doc = bar.ownerDocument;
      const stack = escapeStacks.get(doc) ?? [];
      escapeStacks.set(doc, stack);
      const entry = { zIndex };
      stack.push(entry);
      function onKeyDown(event: KeyboardEvent) {
        if (
          event.key !== "Escape" ||
          event.isComposing ||
          event.defaultPrevented ||
          event.repeat
        )
          return;
        const top = stack.reduce((current, item) =>
          item.zIndex >= current.zIndex ? item : current,
        );
        if (top !== entry) return;
        const target = event.target as Element | null;
        const focusedOverlay = target?.closest?.(
          "[role=dialog], [role=alertdialog], [role=menu], [role=listbox]",
        );
        if (focusedOverlay && !focusedOverlay.contains(bar!)) return;
        event.preventDefault();
        close.current?.();
      }
      doc.addEventListener("keydown", onKeyDown);
      return () => {
        stack.splice(stack.indexOf(entry), 1);
        doc.removeEventListener("keydown", onKeyDown);
      };
    }, [open, closeOnEscape, Boolean(onClose), usePortal, host, zIndex]);

    const insets = typeof offset === "object" ? offset : { bottom: offset };
    const centered =
      placement === "center" &&
      insets.left === undefined &&
      insets.right === undefined;
    const edge =
      insets.left !== undefined
        ? "left"
        : insets.right !== undefined
          ? "right"
          : placement;
    const rootStyle = {
      "--_mt-action-bar-enter": `${enter}ms`,
      "--_mt-action-bar-exit": `${exit}ms`,
      "--_mt-action-bar-easing": settings.easing,
      "--_mt-action-bar-x": px(edge === "right" ? insets.right : insets.left),
      "--_mt-action-bar-fill-opposite": px(edge === "left" ? insets.right : insets.left),
      "--_mt-action-bar-y": px(insets.top ?? insets.bottom),
      "--_mt-action-bar-hidden-opacity": settings.hiddenStyles?.opacity,
      "--_mt-action-bar-hidden-transform": settings.hiddenStyles?.transform,
      transformOrigin: settings.origin,
      right:
        width === "fit" && insets.left !== undefined && insets.right !== undefined
          ? px(insets.right)
          : undefined,
      borderRadius: radius,
      boxShadow: shadow,
      zIndex,
      ...styles?.root,
      ...style,
      ...(parked && keepMountedMode === "display-none"
        ? { display: "none" }
        : {}),
    } as React.CSSProperties;
    const setNode = React.useCallback(
      (value: HTMLDivElement | null) => {
        node.current = value;
        if (typeof forwardedRef === "function") return forwardedRef(value);
        if (forwardedRef) forwardedRef.current = value;
      },
      [forwardedRef],
    );

    let content = (present || keepMounted) && (
      <div
        {...props}
        ref={setNode}
        role={role}
        aria-label={
          props["aria-label"] ??
          (props["aria-labelledby"]
            ? undefined
            : locale === "zh"
              ? "批量操作"
              : "Actions")
        }
        aria-hidden={open ? props["aria-hidden"] : true}
        inert={open ? props.inert : true}
        data-position-within={positionWithin}
        data-width={width}
        data-placement={centered ? "center" : edge}
        data-edge={insets.top === undefined ? "bottom" : "top"}
        data-motion={motion}
        data-state={open ? "open" : "closed"}
        data-border={withBorder ? "" : undefined}
        className={cn("mt-action-bar", classNames?.root, className)}
        style={rootStyle}
      >
        <ActionBarContext.Provider value={{ onClose, classNames, styles }}>
          {children}
        </ActionBarContext.Provider>
      </div>
    );
    if (keepMounted && keepMountedMode === "activity") {
      content = (
        <React.Activity mode={parked ? "hidden" : "visible"}>
          {content}
        </React.Activity>
      );
    }

    return usePortal ? (
      <>
        <span hidden ref={anchor} />
        {host &&
          (present || keepMounted) &&
          createPortal(<MtoneScope>{content}</MtoneScope>, host)}
      </>
    ) : (
      content
    );
  },
);

export const ActionBar = Object.assign(ActionBarRoot, {
  Divider: DividerPart,
  CloseButton,
});
