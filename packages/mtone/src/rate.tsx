import { useToolbarControlSize } from "./toolbar-slot";
import { normalizeControlSize, type ControlSize } from "./size";
import { useFieldsetDisabled } from "./fieldset-context";
import * as React from "react";
import { Star } from "lucide-react";
import { Tooltip as BTooltip } from "@base-ui/react/tooltip";
import { cn } from "./classnames";
import { MtoneScope, useMtone } from "./theme-provider";
import type { TooltipProps } from "./tooltip";

export interface RateCharacterInfo {
  /** Zero-based character index. */
  index: number;
  /** Committed, normalized value (hover never changes this). */
  value: number;
  /** Value currently painted, including a pointer preview. */
  displayValue: number;
  count: number;
  disabled: boolean;
  readOnly: boolean;
}

/** Rating hint for one character, shown for both its half and full value. */
export interface RateTooltip extends Pick<
  TooltipProps,
  "side" | "align" | "offset"
> {
  /** Display-only content, without interactive elements. */
  content: React.ReactNode;
  /** Plain score description for rich content; strings do not need this. */
  accessibleText?: string;
  /** Defaults to both pointer preview and keyboard focus. */
  trigger?: "hover" | "focus" | "both";
}
export interface RateProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "onChange" | "defaultValue" | "children"
> {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  count?: number;
  allowHalf?: boolean;
  allowClear?: boolean;
  disabled?: boolean;
  /** Display the full-strength score without accepting user changes. */
  readOnly?: boolean;
  keyboard?: boolean;
  autoFocus?: boolean;
  size?: ControlSize | "small" | "medium" | "large";
  /** Display-only content; do not supply links, inputs or other interactive nodes. */
  character?: React.ReactNode | ((info: RateCharacterInfo) => React.ReactNode);
  tooltips?: readonly (string | RateTooltip | null | undefined)[];
  /** undefined means pointer preview ended. */
  onHoverChange?: (value: number | undefined) => void;
}

function normalize(value: number, count: number, step: number) {
  if (!Number.isFinite(value))
    throw new RangeError("Rate value must be finite");
  return Math.round(Math.max(0, Math.min(count, value)) / step) * step;
}

function normalizeTooltip(
  hint: NonNullable<RateProps["tooltips"]>[number],
): RateTooltip | undefined {
  return typeof hint === "string" ? { content: hint } : (hint ?? undefined);
}

function hasTooltipContent(hint: RateTooltip | undefined) {
  const content = hint?.content;
  return (
    content != null &&
    typeof content !== "boolean" &&
    (typeof content !== "string" || content.trim() !== "")
  );
}

function tooltipText(hint: RateTooltip | undefined): string | undefined {
  const text =
    hint?.accessibleText ??
    (typeof hint?.content === "string" ? hint.content : undefined);
  return text?.trim() || undefined;
}

type Preview = { value: number; count: number; step: number; selected: number };

/** Compact star rating, exposed as one keyboard-focusable slider. */
export const Rate = React.forwardRef<HTMLSpanElement, RateProps>(function Rate(
  {
    value,
    defaultValue = 0,
    onChange,
    count = 5,
    allowHalf = false,
    allowClear = true,
    disabled = false,
    readOnly = false,
    keyboard = true,
    autoFocus = false,
    size: requestedSize = "md",
    character,
    tooltips,
    onHoverChange,
    className,
    style,
    dir,
    tabIndex = 0,
    onKeyDown,
    onFocus,
    onBlur,
    onPointerLeave,
    onPointerCancel,
    ...rest
  },
  forwardedRef,
) {
  const size = useToolbarControlSize(requestedSize);
  disabled = useFieldsetDisabled(disabled);
  const inactive = disabled || readOnly;
  if (!Number.isInteger(count) || count < 1)
    throw new RangeError("Rate count must be a positive integer");
  const { locale } = useMtone();
  const step = allowHalf ? 0.5 : 1;
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const selected = normalize(
    value === undefined ? innerValue : value,
    count,
    step,
  );
  const [preview, setPreview] = React.useState<Preview>();
  const previewRef = React.useRef<Preview | undefined>(undefined);
  const [focused, setFocused] = React.useState(false);
  const [tooltipDismissed, setTooltipDismissed] = React.useState(false);
  const popup = React.useRef<HTMLDivElement>(null);
  const tooltipId = React.useId();
  const root = React.useRef<HTMLSpanElement | null>(null);
  const hoverCallback = React.useRef(onHoverChange);
  hoverCallback.current = onHoverChange;
  const hover =
    !inactive &&
    preview?.count === count &&
    preview.step === step &&
    preview.selected === selected
      ? preview.value
      : undefined;
  const displayValue = hover ?? selected;
  const hoverIndex = Math.ceil(hover ?? 0) - 1;
  const selectedIndex = Math.ceil(selected) - 1;
  const hoverHint = normalizeTooltip(tooltips?.[hoverIndex]);
  const selectedHint = normalizeTooltip(tooltips?.[selectedIndex]);
  const showHoverHint =
    hasTooltipContent(hoverHint) && hoverHint?.trigger !== "focus";
  const showFocusHint =
    focused &&
    hasTooltipContent(selectedHint) &&
    selectedHint?.trigger !== "hover";
  const tooltip = showHoverHint
    ? hoverHint
    : showFocusHint
      ? selectedHint
      : undefined;
  const tooltipIndex = showHoverHint ? hoverIndex : selectedIndex;
  const tooltipOpen = !inactive && !tooltipDismissed && tooltip !== undefined;
  const selectedHintText = tooltipText(selectedHint);
  const hintAnchor = React.useCallback(
    () => root.current?.children.item(tooltipIndex) ?? root.current,
    [tooltipIndex],
  );
  const setRoot = React.useCallback(
    (node: HTMLSpanElement | null) => {
      root.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );
  const clearPreview = React.useCallback(() => {
    if (previewRef.current === undefined) return;
    previewRef.current = undefined;
    setPreview(undefined);
    hoverCallback.current?.(undefined);
  }, []);
  React.useEffect(() => {
    clearPreview();
  }, [inactive, count, step, selected, clearPreview]);
  React.useEffect(() => {
    if (autoFocus && !inactive) root.current?.focus();
  }, [autoFocus, inactive]);

  function isRtl() {
    // Computed style includes ancestors and stylesheet direction, not just this prop.
    return (
      root.current &&
      (getComputedStyle(root.current).direction === "rtl" || dir === "rtl")
    );
  }
  function pointValue(
    index: number,
    element: HTMLElement,
    clientX: number,
    syntheticClick = false,
  ) {
    if (!allowHalf || syntheticClick) return index + 1;
    const bounds = element.getBoundingClientRect();
    if (!bounds.width) return index + 1;
    const half = isRtl()
      ? clientX > bounds.left + bounds.width / 2
      : clientX < bounds.left + bounds.width / 2;
    return index + (half ? 0.5 : 1);
  }
  function commit(next: number) {
    if (inactive) return;
    next = normalize(next, count, step);
    clearPreview();
    setTooltipDismissed(false);
    if (next === selected) return;
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  }
  function handleKeyDown(event: React.KeyboardEvent<HTMLSpanElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || inactive) return;
    if (event.key === "Escape" && tooltipOpen) {
      event.preventDefault();
      clearPreview();
      setTooltipDismissed(true);
      return;
    }
    if (!keyboard || event.altKey || event.ctrlKey || event.metaKey) return;
    let next: number;
    const min = allowClear ? 0 : step;
    switch (event.key) {
      case "ArrowRight":
        next = selected + (isRtl() ? -step : step);
        break;
      case "ArrowLeft":
        next = selected + (isRtl() ? step : -step);
        break;
      case "ArrowUp":
        next = selected + step;
        break;
      case "ArrowDown":
        next = selected - step;
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = count;
        break;
      case "Delete":
      case "Backspace":
        if (!allowClear) return;
        next = 0;
        break;
      default:
        return;
    }
    event.preventDefault();
    commit(Math.max(min, next));
  }
  return (
    <BTooltip.Provider>
      <BTooltip.Root
        open={tooltipOpen}
        onOpenChange={(open) => {
          if (!open) setTooltipDismissed(true);
        }}
      >
        <span
          {...rest}
          ref={setRoot}
          role="slider"
          className={cn(
            "mt-rate",
            `mt-rate-${normalizeControlSize(size)}`,
            className,
          )}
          style={style}
          dir={dir}
          tabIndex={inactive ? -1 : tabIndex}
          aria-label={
            rest["aria-label"] ??
            (rest["aria-labelledby"]
              ? undefined
              : locale === "zh"
                ? "评分"
                : "Rating")
          }
          aria-valuemin={0}
          aria-valuemax={count}
          aria-valuenow={selected}
          aria-valuetext={
            rest["aria-valuetext"] ??
            `${selected} / ${count}${selectedHintText ? `${locale === "zh" ? "，" : ", "}${selectedHintText}` : ""}`
          }
          aria-describedby={
            [rest["aria-describedby"], tooltipOpen ? tooltipId : undefined]
              .filter(Boolean)
              .join(" ") || undefined
          }
          aria-orientation="horizontal"
          aria-disabled={disabled || undefined}
          aria-readonly={(readOnly && !disabled) || undefined}
          data-readonly={readOnly || undefined}
          data-disabled={disabled || undefined}
          data-preview={hover}
          onKeyDown={handleKeyDown}
          onFocus={(event) => {
            setFocused(true);
            setTooltipDismissed(false);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            clearPreview();
            onBlur?.(event);
          }}
          onPointerLeave={(event) => {
            if (!(
              event.relatedTarget instanceof Node &&
              popup.current?.contains(event.relatedTarget)
            ))
              clearPreview();
            onPointerLeave?.(event);
          }}
          onPointerCancel={(event) => {
            clearPreview();
            onPointerCancel?.(event);
          }}
        >
          {Array.from({ length: count }, (_, index) => {
            const fill = Math.max(0, Math.min(1, displayValue - index));
            const content =
              typeof character === "function"
                ? character({
                    index,
                    value: selected,
                    displayValue,
                    count,
                    disabled,
                    readOnly,
                  })
                : character;
            return (
              <span
                key={index}
                className="mt-rate-character"
                aria-hidden="true"
                data-fill={fill}
                data-previewed={hoverIndex === index || undefined}
                onPointerMove={(event) => {
                  if (inactive || event.pointerType === "touch") return;
                  setTooltipDismissed(false);
                  const next = pointValue(
                    index,
                    event.currentTarget,
                    event.clientX,
                  );
                  if (previewRef.current?.value === next) return;
                  const updated = { value: next, count, step, selected };
                  previewRef.current = updated;
                  setPreview(updated);
                  onHoverChange?.(next);
                }}
                onClick={(event) => {
                  if (inactive) return;
                  root.current?.focus({ preventScroll: true });
                  const next = pointValue(
                    index,
                    event.currentTarget,
                    event.clientX,
                    event.detail === 0,
                  );
                  commit(allowClear && next === selected ? 0 : next);
                }}
              >
                <span className="mt-rate-glyph">
                  <span className="mt-rate-empty">
                    {content ??
                      (typeof character !== "function" && character == null ? (
                        <Star
                          className="mt-rate-default-star"
                          strokeWidth={1.5}
                        />
                      ) : null)}
                  </span>
                  <span
                    className="mt-rate-fill"
                    style={{ width: `${fill * 100}%` }}
                  >
                    <span className="mt-rate-filled-character">
                      {content ??
                        (typeof character !== "function" &&
                        character == null ? (
                          <Star
                            className="mt-rate-default-star"
                            fill="currentColor"
                            strokeWidth={1.5}
                          />
                        ) : null)}
                    </span>
                  </span>
                </span>
              </span>
            );
          })}
        </span>
        <BTooltip.Portal>
          <MtoneScope>
            <BTooltip.Positioner
              anchor={hintAnchor}
              side={tooltip?.side ?? "top"}
              align={tooltip?.align ?? "center"}
              sideOffset={tooltip?.offset ?? 0}
              collisionPadding={8}
              className="mt-positioner"
            >
              <BTooltip.Popup
                ref={popup}
                id={tooltipId}
                className="mt-tooltip mt-rate-tooltip"
                role="tooltip"
                onPointerLeave={(event) => {
                  if (!(
                    event.relatedTarget instanceof Node &&
                    root.current?.contains(event.relatedTarget)
                  ))
                    clearPreview();
                }}
              >
                {tooltip?.content}
              </BTooltip.Popup>
            </BTooltip.Positioner>
          </MtoneScope>
        </BTooltip.Portal>
      </BTooltip.Root>
    </BTooltip.Provider>
  );
});
