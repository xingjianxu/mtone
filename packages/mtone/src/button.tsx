import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { ChevronDown, LoaderCircle, Pin, Star } from "lucide-react";
import { useToolbarControlSize } from "./toolbar-slot";
import { ButtonSizeContext } from "./button-size-context";
import { useFieldsetDisabled } from "./fieldset-context";
import { Icon, type IconSize } from "./icon";
import type { MtoneAccent } from "./accent-colors";
import { cn } from "./classnames";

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
/** Apply the resolved Button tier to a direct mtone Icon, or mark a direct
 * Lucide icon whose implicit default would be indistinguishable from size={24}. */
function prepareButtonIcons(nodes: React.ReactNode, buttonSize: Exclude<IconSize, number>) {
  const mark = (node: React.ReactNode) => {
    if (!React.isValidElement<{
      size?: unknown;
      width?: unknown;
      height?: unknown;
      "data-mt-button-icon"?: string;
    }>(node) || typeof node.type === "string" || node.type === React.Fragment) return node;
    const { size, width, height } = node.props;
    if (size != null || width != null || height != null) return node;
    if (node.type === Icon) return React.cloneElement(node, { size: buttonSize });
    return React.cloneElement(node, { "data-mt-button-icon": "auto" });
  };
  return Array.isArray(nodes) ? React.Children.map(nodes, mark) : mark(nodes);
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
    const controlSize = buttonSizeClass[useToolbarControlSize(size ?? groupSize)];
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
          `mt-size-${controlSize}`,
          iconOnly && "mt-icon-btn",
          className,
        )}
      >
        {iconToggle ? (
          <span className="mt-btn-section mt-btn-section-start" aria-hidden="true">
            {prepareButtonIcons(leading, controlSize)}
          </span>
        ) : hasButtonSection(leftSection) ? (
          <span className="mt-btn-section mt-btn-section-start">{prepareButtonIcons(leading, controlSize)}</span>
        ) : (
          prepareButtonIcons(leading, controlSize)
        )}
        {iconOnly ? prepareButtonIcons(children, controlSize) : children}
        {hasButtonSection(trailing) && (
          <span className="mt-btn-section mt-btn-section-end">{prepareButtonIcons(trailing, controlSize)}</span>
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
