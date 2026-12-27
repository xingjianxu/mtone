import * as React from "react";
import { AlertCircle, CheckCircle, Info, TriangleAlert, X } from "lucide-react";
import { Button } from "./button";
import { cn } from "./classnames";
import { useMtone } from "./theme-provider";

export type AlertTone = "info" | "success" | "warning" | "error";
export type AlertVariant = "outlined" | "filled";
export type AlertSlot =
  "root" | "icon" | "container" | "title" | "description" | "action" | "close";

export interface AlertDefaults {
  icons?: Partial<Record<AlertTone, React.ReactNode>>;
  closeIcon?: React.ReactNode;
  showIcon?: boolean;
  variant?: AlertVariant;
}

export interface AlertCloseOptions extends React.AriaAttributes {
  closeIcon?: React.ReactNode;
  disabled?: boolean;
  onClose?: React.MouseEventHandler<HTMLButtonElement>;
  afterClose?: () => void;
}

export interface AlertStyleContext {
  tone: AlertTone;
  variant: AlertVariant;
  banner: boolean;
  showIcon: boolean;
  closable: boolean;
  hasDescription: boolean;
}

type AlertSlotValues<T> = Partial<Record<AlertSlot, T>>;
export type AlertSlotConfig<T> =
  AlertSlotValues<T> | ((context: AlertStyleContext) => AlertSlotValues<T>);

export interface AlertProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "title" | "onClose"
> {
  tone?: AlertTone;
  variant?: AlertVariant;
  banner?: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  showIcon?: boolean;
  titleAlign?: "start" | "center" | "end";
  closable?: boolean | AlertCloseOptions;
  /** Existing app-owned dismissal. Use closable for automatic collapse. */
  onClose?: () => void;
  classNames?: AlertSlotConfig<string>;
  styles?: AlertSlotConfig<React.CSSProperties>;
}

const icons = {
  info: Info,
  success: CheckCircle,
  warning: TriangleAlert,
  error: AlertCircle,
};

function AlertRoot({
  tone: toneProp,
  variant: variantProp,
  banner = false,
  title,
  titleAlign = "start",
  description,
  children,
  action,
  icon,
  showIcon: showIconProp,
  closable,
  onClose,
  role,
  ref,
  className,
  style,
  classNames: slotClasses,
  styles: slotStyles,
  ...props
}: AlertProps) {
  const { alert: defaults, locale } = useMtone();
  const tone = toneProp ?? (banner ? "warning" : "info");
  const variant = variantProp ?? defaults?.variant ?? "outlined";
  const showIcon = showIconProp ?? defaults?.showIcon ?? true;
  const allowClose = closable ?? Boolean(onClose);
  const body = description ?? children;
  const hasDescription = React.Children.toArray(body).length > 0;
  const config: AlertCloseOptions =
    typeof closable === "object" ? closable : {};
  const {
    closeIcon,
    disabled,
    onClose: onRequestClose,
    afterClose,
    ...aria
  } = config;
  const context = {
    tone,
    variant,
    banner,
    showIcon,
    closable: Boolean(allowClose),
    hasDescription,
  };
  const classNames =
    typeof slotClasses === "function" ? slotClasses(context) : slotClasses;
  const styles =
    typeof slotStyles === "function" ? slotStyles(context) : slotStyles;
  const slot = (part: AlertSlot) => ({
    className: cn(`mt-alert-${part}`, classNames?.[part]),
    style: styles?.[part],
  });

  const element = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => element.current!);
  const animation = React.useRef<Animation | null>(null);
  const completion = React.useRef<(() => void) | null>(null);
  const dismissalRequested = React.useRef(false);
  const [phase, setPhase] = React.useState<"open" | "closing" | "closed">(
    "open",
  );
  React.useEffect(
    () => () => {
      const current = animation.current;
      animation.current = null;
      current?.cancel();
    },
    [],
  );
  React.useEffect(() => {
    if (phase !== "closed") return;
    const complete = completion.current;
    completion.current = null;
    complete?.();
  }, [phase]);

  function dismiss(event: React.MouseEvent<HTMLButtonElement>) {
    if (disabled || dismissalRequested.current) return;
    onRequestClose?.(event);
    if (event.defaultPrevented) return;
    onClose?.();
    if (closable === undefined) return; // legacy callback leaves visibility to caller

    dismissalRequested.current = true;
    completion.current = afterClose ?? null;
    const node = element.current;
    const view = node?.ownerDocument.defaultView;
    if (
      !node?.animate ||
      !view ||
      view.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setPhase("closed");
      return;
    }

    const css = view.getComputedStyle(node);
    const durationToken = css
      .getPropertyValue("--mt-motion-fade-duration")
      .trim();
    const duration = /^\d+(?:\.\d+)?m?s$/.test(durationToken)
      ? Number.parseFloat(durationToken) *
        (durationToken.endsWith("ms") ? 1 : 1000)
      : 120;
    if (duration === 0) {
      setPhase("closed");
      return;
    }
    const from = {
      blockSize: css.blockSize,
      minBlockSize: "0px",
      paddingBlockStart: css.paddingBlockStart,
      paddingBlockEnd: css.paddingBlockEnd,
      borderBlockStartWidth: css.borderBlockStartWidth,
      borderBlockEndWidth: css.borderBlockEndWidth,
      opacity: css.opacity,
    };
    const current = node.animate(
      [
        from,
        {
          blockSize: "0px",
          minBlockSize: "0px",
          paddingBlockStart: "0px",
          paddingBlockEnd: "0px",
          borderBlockStartWidth: "0px",
          borderBlockEndWidth: "0px",
          opacity: 0,
        },
      ],
      { duration, easing: "ease-out", fill: "forwards" },
    );
    animation.current = current;
    setPhase("closing");
    const finish = () => {
      if (animation.current !== current) return;
      setPhase("closed");
    };
    void current.finished.then(finish, finish);
  }

  if (phase === "closed") return null;
  const DefaultIcon = icons[tone];
  const customCloseIcon = closeIcon ?? defaults?.closeIcon;
  const closeText =
    typeof customCloseIcon === "string" ? customCloseIcon : undefined;

  return (
    <div
      {...props}
      ref={element}
      role={role ?? (tone === "error" ? "alert" : "status")}
      className={cn(
        "mt-alert",
        `mt-alert-${tone}`,
        `mt-alert-${variant}`,
        banner && "mt-alert-banner",
        classNames?.root,
        className,
      )}
      style={{ ...styles?.root, ...style }}
      data-closing={phase === "closing" ? "" : undefined}
      inert={phase === "closing" ? true : props.inert}
    >
      {showIcon && (
        <span {...slot("icon")} aria-hidden="true">
          {icon ?? defaults?.icons?.[tone] ?? <DefaultIcon size={16} />}
        </span>
      )}
      <div {...slot("container")}>
        {React.Children.toArray(title).length > 0 && (
          <div {...slot("title")} data-align={titleAlign}>
            {title}
          </div>
        )}
        {hasDescription && <div {...slot("description")}>{body}</div>}
      </div>
      {action != null && <div {...slot("action")}>{action}</div>}
      {allowClose && (
        <Button
          {...slot("close")}
          {...aria}
          aria-label={
            aria["aria-label"] ??
            (aria["aria-labelledby"]
              ? undefined
              : closeText ||
                (locale === "zh" && closable !== undefined
                  ? "关闭提示"
                  : "Close"))
          }
          type="button"
          size={closeText ? "small" : "normal"}
          iconOnly={!closeText}
          variant="ghost"
          disabled={disabled || phase !== "open"}
          onClick={dismiss}
        >
          {customCloseIcon ?? <X size={14} aria-hidden="true" />}
        </Button>
      )}
    </div>
  );
}

export interface AlertErrorBoundaryProps {
  children: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Change the key to retry rendering the children. */
  resetKey?: unknown;
  onError?: (error: unknown, info: React.ErrorInfo) => void;
  /** Opt in to displaying the underlying error and stack. */
  showErrorDetails?: boolean;
}

interface BoundaryState {
  failed: boolean;
  error: unknown;
  resetKey: unknown;
}

class AlertBoundary extends React.Component<
  AlertErrorBoundaryProps,
  BoundaryState
> {
  state: BoundaryState = {
    failed: false,
    error: undefined,
    resetKey: this.props.resetKey,
  };

  static getDerivedStateFromError(error: unknown) {
    return { failed: true, error };
  }

  static getDerivedStateFromProps(
    props: AlertErrorBoundaryProps,
    state: BoundaryState,
  ) {
    if (!Object.is(props.resetKey, state.resetKey)) {
      return { failed: false, error: undefined, resetKey: props.resetKey };
    }
    return null;
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    this.props.onError?.(error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { error } = this.state;
    const { description, showErrorDetails, title } = this.props;
    const detail =
      showErrorDetails && error instanceof Error ? error.stack : undefined;
    return (
      <AlertErrorFallback
        title={title ?? (showErrorDetails ? String(error) : undefined)}
        description={description ?? (detail ? <pre>{detail}</pre> : undefined)}
      />
    );
  }
}

function AlertErrorFallback({
  title,
  description,
}: Pick<AlertProps, "title" | "description">) {
  const { locale } = useMtone();
  return (
    <AlertRoot
      tone="error"
      title={
        title ?? (locale === "zh" ? "内容加载失败" : "Content failed to render")
      }
      description={description}
    />
  );
}

export const Alert = Object.assign(AlertRoot, { ErrorBoundary: AlertBoundary });
