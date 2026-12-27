import React, { useId } from "react";
import { Check, LoaderCircle, Minus } from "lucide-react";
import { Checkbox as BCheckbox } from "@base-ui/react/checkbox";
import { Switch as BSwitch } from "@base-ui/react/switch";
import { Radio as BRadio } from "@base-ui/react/radio";
import { RadioGroup as BRadioGroup } from "@base-ui/react/radio-group";
import { Slider as BSlider } from "@base-ui/react/slider";
import { useToolbarControlSize } from "./toolbar-slot";
import { useFieldsetDisabled } from "./fieldset-context";
import type { ControlSize } from "./size";
import type { Option } from "./interaction-types";
import { cn } from "./classnames";

interface Common {
  className?: string;
  disabled?: boolean;
  name?: string;
  label?: string;
}
interface ValueProps<T> {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
}

export interface CheckboxProps extends Common {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  indeterminate?: boolean;
  children?: React.ReactNode;
}
export function Checkbox({
  label,
  children,
  className,
  ...props
}: CheckboxProps) {
  props = { ...props, disabled: useFieldsetDisabled(props.disabled) };
  return (
    <label className={cn("mt-check-label", className)}>
      <BCheckbox.Root className="mt-checkbox" {...props}>
        <BCheckbox.Indicator className="mt-check-indicator" aria-hidden="true">
          {props.indeterminate ? (
            <Minus size={12} strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Check size={12} strokeWidth={1.5} aria-hidden="true" />
          )}
        </BCheckbox.Indicator>
      </BCheckbox.Root>
      {label ?? children}
    </label>
  );
}
export type SwitchSlot = "root" | "content" | "thumb";
export interface SwitchStyleState {
  checked: boolean;
  disabled: boolean;
  readOnly: boolean;
  loading: boolean;
  size: ControlSize;
}
type SwitchSlots<T> = Partial<Record<SwitchSlot, T>>;
type SwitchSlotOption<T> = SwitchSlots<T> | ((state: SwitchStyleState) => SwitchSlots<T>);

export interface SwitchProps extends Omit<
  BSwitch.Root.Props,
  "children" | "className" | "style" | "render" | "nativeButton"
> {
  /** Visible label outside the switch, kept unchanged as the switch toggles. */
  label?: React.ReactNode;
  children?: React.ReactNode;
  /** Class for the label wrapper. Use slotClassNames.root for the switch track. */
  className?: string;
  style?: React.CSSProperties;
  size?: ControlSize;
  onContent?: React.ReactNode;
  offContent?: React.ReactNode;
  loading?: boolean;
  slotClassNames?: SwitchSlotOption<string>;
  slotStyles?: SwitchSlotOption<React.CSSProperties>;
}

export const Switch = React.forwardRef<HTMLElement, SwitchProps>(function Switch({
  label,
  children,
  className,
  style,
  size: requestedSize = "md",
  onContent,
  offContent,
  loading = false,
  disabled: disabledProp,
  readOnly = false,
  autoFocus = false,
  slotClassNames,
  slotStyles,
  onClick,
  "aria-labelledby": labelledBy,
  ...props
}, ref) {
  const disabled = useFieldsetDisabled(disabledProp);
  const size = useToolbarControlSize(requestedSize);
  const labelId = useId();
  const outsideLabel = label ?? children;
  const root = React.useRef<HTMLElement>(null);
  React.useImperativeHandle(ref, () => root.current!, []);
  React.useEffect(() => {
    if (autoFocus && !disabled) root.current?.focus();
  }, [autoFocus, disabled]);

  return (
    <label
      className={cn("mt-check-label", className)}
      style={style}
      onClick={(event) => {
        if (loading || readOnly) event.preventDefault();
      }}
    >
      <BSwitch.Root
        {...props}
        ref={root}
        disabled={disabled}
        readOnly={readOnly || loading}
        aria-busy={loading || undefined}
        aria-disabled={loading || disabled || undefined}
        aria-labelledby={labelledBy ?? (outsideLabel != null && !props["aria-label"] ? labelId : undefined)}
        data-size={size}
        data-loading={loading ? "" : undefined}
        onClick={(event) => {
          if (!disabled && !loading) onClick?.(event);
        }}
        render={(rootProps, state) => {
          const styleState = { checked: state.checked, disabled: state.disabled, readOnly, loading, size };
          const classes = typeof slotClassNames === "function" ? slotClassNames(styleState) : slotClassNames;
          const styles = typeof slotStyles === "function" ? slotStyles(styleState) : slotStyles;
          return (
            <span {...rootProps} className={cn("mt-switch", classes?.root)} style={styles?.root}>
              {(onContent != null || offContent != null) && (
                <span className={cn("mt-switch-content", classes?.content)} style={styles?.content} aria-hidden="true">
                  <span data-state="on" style={{ visibility: state.checked ? undefined : "hidden" }}>{onContent}</span>
                  <span data-state="off" style={{ visibility: state.checked ? "hidden" : undefined }}>{offContent}</span>
                </span>
              )}
              <BSwitch.Thumb className={cn("mt-switch-thumb", classes?.thumb)} style={styles?.thumb} aria-hidden="true">
                {loading && <LoaderCircle className="mt-switch-spinner" />}
              </BSwitch.Thumb>
            </span>
          );
        }}
      />
      {outsideLabel != null && <span id={labelId}>{outsideLabel}</span>}
    </label>
  );
});
/**
 * Measure the checked Base UI radio instead of maintaining a second value.
 * The checked radio paints its own background until this layer is positioned.
 */
function SegmentIndicator() {
  const indicator = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    const highlight = indicator.current;
    const root = highlight?.parentElement;
    if (!root || !highlight) return;

    const measure = () => {
      const checked = root.querySelector<HTMLElement>(
        ":scope > .mt-segment[data-checked]",
      );
      if (!checked || !checked.offsetWidth || !checked.offsetHeight) {
        root.removeAttribute("data-segment-positioned");
        return;
      }
      highlight.style.transform = `translate(${checked.offsetLeft}px, ${checked.offsetTop}px)`;
      highlight.style.width = `${checked.offsetWidth}px`;
      highlight.style.height = `${checked.offsetHeight}px`;
      highlight.toggleAttribute("data-disabled", checked.hasAttribute("data-disabled"));
      root.setAttribute("data-segment-positioned", "");
    };

    const resize =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    const observe = () => {
      resize?.disconnect();
      resize?.observe(root);
      for (const segment of root.querySelectorAll(":scope > .mt-segment")) {
        resize?.observe(segment);
      }
    };
    measure();
    observe();
    const mutation = new MutationObserver((records) => {
      if (records.some(({ type, target }) => type === "childList" && target === root)) {
        observe();
      }
      if (records.some(({ target }) =>
        target === root ||
        (target instanceof HTMLElement && target.parentElement === root && target.matches(".mt-segment")),
      )) {
        measure();
      }
    });
    mutation.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "dir", "data-checked", "data-disabled"],
    });
    return () => {
      mutation.disconnect();
      resize?.disconnect();
      root.removeAttribute("data-segment-positioned");
    };
  }, []);
  return <span ref={indicator} className="mt-segment-indicator" aria-hidden="true" />;
}

export interface RadioGroupProps extends Common, ValueProps<string> {
  options: Option[];
  /** Visual treatment; both modes use the same radio semantics and form behavior. */
  variant?: "default" | "segmented";
  /** Use a sliding highlight, a cross-fade, or immediate selection. Standard radios use fade instead of slide. */
  animation?: "slide" | "fade" | "none";
  /** Set to false to disable animation regardless of the chosen mode. Defaults to true. */
  animated?: boolean;
  size?: ControlSize;
  /** Defaults to vertical for standard radios and horizontal for segments. */
  orientation?: "horizontal" | "vertical";
}
export function RadioGroup({
  options,
  label,
  className,
  variant = "default",
  animation = variant === "segmented" ? "slide" : "fade",
  animated = true,
  size: requestedSize = "md",
  orientation = variant === "segmented" ? "horizontal" : "vertical",
  ...props
}: RadioGroupProps) {
  props = { ...props, disabled: useFieldsetDisabled(props.disabled) };
  const size = useToolbarControlSize(requestedSize);
  const segmented = variant === "segmented";
  const motion = !animated ? "none" : !segmented && animation === "slide" ? "fade" : animation;
  return (
    <BRadioGroup
      aria-label={label}
      data-animation={motion}
      data-animated={motion !== "none" ? "" : undefined}
      data-size={size}
      className={cn(segmented ? "mt-segmented" : "mt-radio-group", `mt-${orientation}`, className)}
      {...props}
    >
      {motion === "slide" && <SegmentIndicator />}
      {options.map((option) => {
        const radio = (
          <BRadio.Root
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={segmented ? "mt-segment" : "mt-radio"}
          >
            {segmented ? option.label : (
              <BRadio.Indicator className="mt-radio-indicator" keepMounted aria-hidden="true" />
            )}
          </BRadio.Root>
        );
        return segmented ? radio : (
          <label className="mt-check-label" key={option.value}>
            {radio}
            {option.label}
          </label>
        );
      })}
    </BRadioGroup>
  );
}

export interface SliderProps extends Common, ValueProps<number> {
  min?: number;
  max?: number;
  step?: number;
}
export function Slider({ label, className, ...props }: SliderProps) {
  props = { ...props, disabled: useFieldsetDisabled(props.disabled) };
  return (
    <BSlider.Root className={cn("mt-slider", className)} {...props}>
      <BSlider.Control className="mt-slider-control">
        <BSlider.Track className="mt-slider-track">
          <BSlider.Indicator className="mt-slider-indicator" />
          <BSlider.Thumb className="mt-slider-thumb" aria-label={label} />
        </BSlider.Track>
      </BSlider.Control>
    </BSlider.Root>
  );
}
