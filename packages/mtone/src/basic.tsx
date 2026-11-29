import { List, ListItem } from "./list";
import { useFieldsetDisabled } from "./fieldset-context";
import { FloatingOwnerContext } from "./floating-owner";
import { Card } from "./card";
import type { MtoneAccent } from "./accent-colors";
import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import {
  ChevronDown,
  LoaderCircle,
  Pin,
  Star,
  X,
  FileText,
  Inbox,
  Info,
  CheckCircle,
  TriangleAlert,
  AlertCircle,
} from "lucide-react";
export const cn = (...v: (string | false | null | undefined)[]) =>
  v.filter(Boolean).join(" ");
export type Locale = "zh" | "en";
export type Tokens = React.CSSProperties &
  Record<`--mt-${string}`, string | number>;
export type MtoneTheme = "light" | "dark" | "system";
/** A named design with optional mode-specific overrides of Original. */
export interface MtoneThemePreset {
  readonly id: string;
  readonly name: string;
  readonly tokens?: Tokens;
  readonly light?: Tokens;
  readonly dark?: Tokens;
}

/** mtone's built-in light and dark palettes and compact sizing, defined in CSS. */
export const mtoneOriginalTheme: MtoneThemePreset = Object.freeze({
  id: "original",
  name: "Original",
});
/** Default design. Its light and dark palette is resolved by the bundled CSS. */
export const mtoneAzureTheme: MtoneThemePreset = Object.freeze({
  id: "azure",
  name: "澄蓝",
});


const darkModeQuery = "(prefers-color-scheme: dark)";
const lightSnapshot = () => false;
function systemIsDark() {
  return typeof window !== "undefined" && (window.matchMedia?.(darkModeQuery).matches ?? false);
}
function subscribeSystemMode(notify: () => void) {
  const query = window.matchMedia?.(darkModeQuery);
  query?.addEventListener?.("change", notify);
  return () => query?.removeEventListener?.("change", notify);
}
const noSubscription = () => () => {};

type Context = {
  theme: MtoneTheme;
  themePreset: MtoneThemePreset;
  locale: Locale;
  tokens?: Tokens;
};
const MtoneContext = React.createContext<Context>({
  locale: "zh",
  theme: "light",
  themePreset: mtoneAzureTheme,
});
export const useMtone = () => React.useContext(MtoneContext);
export interface MtoneScopeProps extends React.ComponentPropsWithRef<"div"> {
  /** Inherits the surrounding mtone theme when omitted. */
  theme?: MtoneTheme;
  /** Inherits the current named design when omitted. */
  themePreset?: MtoneThemePreset;
}
export function MtoneScope({
  children,
  className,
  style,
  theme,
  themePreset,
  ...props
}: MtoneScopeProps) {
  const inherited = useMtone();
  const mode = theme ?? inherited.theme;
  const preset = themePreset ?? inherited.themePreset;
  const c = React.useMemo(
    () => mode === inherited.theme && preset === inherited.themePreset
      ? inherited
      : { ...inherited, theme: mode, themePreset: preset },
    [inherited, mode, preset],
  );
  const watchSystem = mode === "system" && Boolean(preset.light || preset.dark);
  const osDark = React.useSyncExternalStore(
    watchSystem ? subscribeSystemMode : noSubscription,
    watchSystem ? systemIsDark : lightSnapshot,
    lightSnapshot,
  );
  const resolvedMode = mode === "system" ? (osDark ? "dark" : "light") : mode;
  const floatingOwners = React.useContext(FloatingOwnerContext);
  return (
    <div
      {...props}
      className={cn("mt-scope", className)}
      data-mt-theme={c.theme}
      data-mt-theme-preset={preset.id}
      data-mt-theme-preset-boundary={themePreset ? "" : undefined}
      data-mt-floating-owners={
        floatingOwners.length ? floatingOwners.join(" ") : undefined
      }
      style={{ ...preset.tokens, ...preset[resolvedMode], ...c.tokens, ...style }}
    >
      <MtoneContext.Provider value={c}>{children}</MtoneContext.Provider>
    </div>
  );
}
export type MtoneProviderProps = Partial<Context> & {
  children: React.ReactNode;
};

export function MtoneProvider({
  children,
  locale = "zh",
  tokens,
  theme,
  themePreset,
}: MtoneProviderProps) {
  const inherited = useMtone();
  const resolvedTheme = theme ?? inherited.theme;
  const preset = themePreset ?? inherited.themePreset;
  const value = React.useMemo(
    () => ({ locale, tokens, theme: resolvedTheme, themePreset: preset }),
    [locale, tokens, resolvedTheme, preset],
  );
  return (
    <MtoneContext.Provider value={value}>
      <MtoneScope themePreset={themePreset}>{children}</MtoneScope>
    </MtoneContext.Provider>
  );
}
/** Visual treatment of an opt-in pressed Button. */
export type ButtonToggleOptions =
  | { mode: "background" }
  | { mode: "icon"; preset: "star" | "pin"; offIcon?: never; onIcon?: never }
  | {
      mode: "icon";
      preset?: never;
      offIcon: React.ReactNode;
      onIcon: React.ReactNode;
    };

export type ButtonVariant = "solid" | "outline" | "dashed" | "soft" | "ghost" | "link";
export type ButtonTone = "neutral" | "accent" | "danger";

export type ButtonSize = "small" | "normal" | "large" | "sm" | "md" | "lg";

const buttonSizeClass = {
  small: "sm", normal: "md", large: "lg",
  sm: "sm", md: "md", lg: "lg",
} as const satisfies Record<ButtonSize, string>;
const ButtonSizeContext = React.createContext<ButtonSize>("normal");

export type ButtonProps = Omit<
  React.ComponentPropsWithoutRef<typeof BaseButton>,
  "className"
> & {
  className?: string;
  /** Visual style, independent of tone. */
  variant?: ButtonVariant;
  tone?: ButtonTone;
  /** Shared palette override for this button; does not change the action tone. */
  color?: MtoneAccent;
  size?: ButtonSize;
  /** Square icon-only mode. Provide aria-label or aria-labelledby for its accessible name. */
  iconOnly?: boolean;
  loading?: boolean;
  /** Opt into a persistent pressed state. True uses background mode. */
  toggle?: boolean | ButtonToggleOptions;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  icon?: React.ReactNode;
  /** Content before the label (inline start). When omitted, icon is used. */
  leftSection?: React.ReactNode;
  /** Content after the label (inline end), including while loading. */
  rightSection?: React.ReactNode;
  /** Visual-only dropdown chevron, unless rightSection is explicitly specified. */
  preset?: "dropdown";
};

function hasButtonSection(section: React.ReactNode) {
  return section != null && typeof section !== "boolean" && section !== "";
}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "outline",
      tone,
      color,
      size,
      iconOnly,
      loading,
      toggle,
      pressed,
      defaultPressed = false,
      onPressedChange,
      onClick,
      icon,
      leftSection,
      rightSection,
      preset,
      children,
      className,
      disabled,
      ...props
    },
    ref,
  ) {
    const groupSize = React.useContext(ButtonSizeContext);
    const [localPressed, setLocalPressed] = React.useState(defaultPressed);
    const isPressed = pressed ?? localPressed;
    const effectiveDisabled = useFieldsetDisabled(disabled) || loading;
    const mode = toggle === true ? "background" : toggle ? toggle.mode : undefined;
    const iconToggle =
      toggle && typeof toggle === "object" && toggle.mode === "icon"
        ? toggle
        : undefined;
    const Preset =
      iconToggle?.preset === "star"
        ? Star
        : iconToggle?.preset === "pin"
          ? Pin
          : undefined;
    const leading = loading ? (
      <LoaderCircle className="mt-spin" size={14} aria-hidden="true" />
    ) : iconToggle ? (
      Preset ? (
        <Preset className="mt-btn-toggle-preset" size={14} fill={isPressed ? "currentColor" : "none"} />
      ) : isPressed ? (
        iconToggle.onIcon
      ) : (
        iconToggle.offIcon
      )
    ) : leftSection === undefined ? (
      icon
    ) : (
      leftSection
    );
    const trailing =
      rightSection === undefined && preset === "dropdown" ? (
        <ChevronDown size={14} aria-hidden="true" />
      ) : (
        rightSection
      );
    return (
      <BaseButton
        {...props}
        ref={ref}
        disabled={effectiveDisabled}
        aria-busy={loading || undefined}
        data-tone={tone}
        data-color={color}
        {...(mode ? { "aria-pressed": isPressed, "data-toggle-mode": mode } : {})}
        onClick={
          mode
            ? (event) => {
                if (effectiveDisabled) return;
                onClick?.(event);
                if (event.defaultPrevented) return;
                const next = !isPressed;
                if (pressed === undefined) setLocalPressed(next);
                onPressedChange?.(next);
              }
            : onClick
        }
        className={cn(
          "mt-btn",
          `mt-btn-${variant}`,
          `mt-size-${buttonSizeClass[size ?? groupSize]}`,
          iconOnly && "mt-icon-btn",
          className,
        )}
      >
        {iconToggle ? (
          <span className="mt-btn-section mt-btn-section-start" aria-hidden="true">
            {leading}
          </span>
        ) : hasButtonSection(leftSection) ? (
          <span className="mt-btn-section mt-btn-section-start">{leading}</span>
        ) : (
          leading
        )}
        {children}
        {hasButtonSection(trailing) && (
          <span className="mt-btn-section mt-btn-section-end">{trailing}</span>
        )}
      </BaseButton>
    );
  },
);
export type ButtonGroupProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Join adjacent buttons, keeping only the outside corners rounded. */
  connected?: boolean;
  /** Default size for Buttons without their own size, including composed triggers. */
  size?: ButtonSize;
};
export function ButtonGroup({
  className,
  connected = false,
  size,
  ...p
}: ButtonGroupProps) {
  const inheritedSize = React.useContext(ButtonSizeContext);
  return (
    <ButtonSizeContext.Provider value={size ?? inheritedSize}>
      <div role="group" {...p} className={cn("mt-button-group", connected && "mt-button-group-connected", className)} />
    </ButtonSizeContext.Provider>
  );
}
export { Input } from "./input";
export type { InputProps, InputSearchProps, InputPasswordProps, InputTextAreaProps, InputOTPProps, InputNumberProps, InputVariant, InputControlSize } from "./input";
export { Form } from "./form";
export type { FormProps, FormFieldProps, FormRule, FormInstance, FormValues, FormValidationError, FormValidateTrigger } from "./form";
export type Tone = "neutral" | "blue" | "green" | "orange" | "red" | "purple";
export type TagSize = "sm" | "md" | "lg";
export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  variant?: "default" | "filter";
  size?: TagSize;
  onRemove?: () => void;
}
export function Tag({
  children,
  tone = "neutral",
  variant = "default",
  size = "md",
  onRemove,
  className,
  ...p
}: TagProps) {
  const { locale } = useMtone();
  if (variant === "filter") {
    return (
      <span {...p} data-size={size} className={cn("mt-tag-filter", `mt-tone-${tone}`, className)}>
        <span className="mt-tag-filter-label">{children}</span>
        {onRemove && (
          <Button
            iconOnly
            size="sm"
            variant="ghost"
            aria-label={locale === "zh" ? "移除筛选" : "Remove filter"}
            onClick={onRemove}
          >
            <X size={12} aria-hidden="true" />
          </Button>
        )}
      </span>
    );
  }
  return (
    <span {...p} data-size={size} className={cn("mt-tag", `mt-tone-${tone}`, className)}>
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={locale === "zh" ? "移除标签" : "Remove tag"}
        >
          <X size={11} />
        </button>
      )}
    </span>
  );
}
export const Status = ({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: Tone;
}) => (
  <span className={cn("mt-status", `mt-tone-${tone}`)}>
    <i />
    {children}
  </span>
);
export { Avatar, AvatarGroup } from "./avatar";
export type { AvatarProps, AvatarGroupProps, AvatarSize, AvatarBreakpoint } from "./avatar";
export { Progress } from "./progress";
export type { ProgressProps, ProgressType, ProgressStatus, ProgressColor } from "./progress";
export { Text } from "./typography";
export { Divider } from "./divider";
export type { DividerProps } from "./divider";
export { Card } from "./card";
export type { CardProps, CardTokens, CardSemantic, CardTabItem, CardMetaProps, CardMetaSemantic, CardGridProps } from "./card";
export { List, ListItem } from "./list";
export type { ListProps, ListItemProps, ListSortHandleProps, ListHandle, ListScrollTarget } from "./list";
export type DocumentItem = {
  id: string;
  title: string;
  description?: string;
  updatedAt?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
};
export function DocumentList({ items }: { items: DocumentItem[] }) {
  return (
    <List>
      {items.map((x) => (
        <ListItem
          key={x.id}
          icon={x.icon || <FileText size={16} />}
          description={x.description}
          actions={<small>{x.updatedAt}</small>}
        >
          <button className="mt-link" type="button" onClick={x.onClick}>
            {x.title}
          </button>
        </ListItem>
      ))}
    </List>
  );
}
export function DocumentCard({
  title,
  description,
  icon,
  updatedAt,
  onClick,
}: DocumentItem) {
  return (
    <Card>
      <div className="mt-doc-icon">{icon || <FileText size={20} />}</div>
      <button type="button" className="mt-link" onClick={onClick}>
        {title}
      </button>
      <p className="mt-muted">{description}</p>
      <small>{updatedAt}</small>
    </Card>
  );
}
export const PropertyList = ({ children }: { children: React.ReactNode }) => (
  <dl className="mt-properties">{children}</dl>
);
export const PropertyItem = ({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);
export function Alert({
  tone = "info",
  title,
  children,
  onClose,
}: {
  tone?: "info" | "success" | "warning" | "error";
  title?: React.ReactNode;
  children?: React.ReactNode;
  onClose?: () => void;
}) {
  const Icon = {
    info: Info,
    success: CheckCircle,
    warning: TriangleAlert,
    error: AlertCircle,
  }[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("mt-alert", `mt-alert-${tone}`)}
    >
      <Icon size={16} />
      <div>
        {title && <strong>{title}</strong>}
        {children && <div>{children}</div>}
      </div>
      {onClose && (
        <Button iconOnly aria-label="Close" variant="ghost" onClick={onClose}>
          <X size={14} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
export function Empty({
  title,
  description,
  action,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  const { locale } = useMtone();
  return (
    <div className="mt-empty">
      <Inbox size={28} />
      <strong>{title || (locale === "zh" ? "暂无内容" : "No content")}</strong>
      {description && <span>{description}</span>}
      {action}
    </div>
  );
}
export const Skeleton = ({
  className,
  ...p
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div aria-hidden="true" {...p} className={cn("mt-skeleton", className)} />
);
export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span className="mt-spinner" role="status" aria-label={label}>
      <LoaderCircle size={16} className="mt-spin" />
    </span>
  );
}
