import * as React from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { cn } from "./classnames";
import { useMtone } from "./theme-provider";
import { resolveAccentColor, type MtoneAccent } from "./accent-colors";
import { useFieldsetDisabled } from "./fieldset-context";

export type TagSize = "sm" | "md" | "lg";
export type TagSizeScale = "compact" | "control";
export type TagVariant = "filled" | "solid" | "outlined";
export type TagTone =
  MtoneAccent | "success" | "processing" | "error" | "warning" | "info";
export type TagSlot = "root" | "content" | "icon" | "close";
type SlotNames = Partial<Record<TagSlot, string>>;
type SlotStyles = Partial<Record<TagSlot, React.CSSProperties>>;

export interface TagProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "onClose"
> {
  tone?: TagTone;
  variant?: TagVariant;
  size?: TagSize;
  sizeScale?: TagSizeScale;
  color?: string;
  icon?: React.ReactNode;
  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
  disabled?: boolean;
  closable?: boolean;
  closeIcon?: React.ReactNode;
  closeLabel?: string;
  onClose?: React.MouseEventHandler<HTMLButtonElement>;
  classNames?: SlotNames;
  styles?: SlotStyles;
}

const statusColors = {
  success: "var(--mt-success)",
  processing: "var(--mt-action-emphasis-bg)",
  error: "var(--mt-status-error-text)",
  warning: "var(--mt-warning)",
  info: "var(--mt-result-info)",
};

function toneColor(tone: TagTone) {
  return Object.hasOwn(statusColors, tone)
    ? statusColors[tone as keyof typeof statusColors]
    : resolveAccentColor(tone);
}

function TagIcon({
  icon,
  className,
  style,
}: {
  icon: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return icon == null ? null : (
    <span
      aria-hidden="true"
      className={cn("mt-tag-icon", className)}
      style={style}
    >
      {icon}
    </span>
  );
}

function TagBase({
  children,
  tone = "neutral",
  variant = "filled",
  size = "md",
  sizeScale = "compact",
  color,
  icon,
  href,
  target,
  rel,
  disabled,
  closable = false,
  closeIcon,
  closeLabel,
  onClose,
  className,
  classNames,
  style,
  styles,
  ...props
}: TagProps) {
  const { locale } = useMtone();
  const isDisabled = useFieldsetDisabled(disabled);
  const [closed, setClosed] = React.useState(false);
  if (closed) return null;
  const hasColor = color != null || tone !== "neutral";
  const bodyProps = {
    className: cn("mt-tag-content", classNames?.content),
    style: styles?.content,
  };
  const body = (
    <>
      <TagIcon icon={icon} className={classNames?.icon} style={styles?.icon} />
      <span className="mt-tag-label">{children}</span>
    </>
  );
  return (
    <span
      {...props}
      data-size={size}
      data-size-scale={sizeScale}
      data-tone={tone}
      data-variant={variant}
      data-colored={hasColor || undefined}
      aria-disabled={isDisabled || undefined}
      className={cn(
        "mt-tag",
        classNames?.root,
        className,
      )}
      style={
        {
          ...styles?.root,
          ...(hasColor ? { "--mt-tag-color": color ?? toneColor(tone) } : {}),
          ...style,
        } as React.CSSProperties
      }
    >
      {href && !isDisabled ? (
        <a
          {...bodyProps}
          href={href}
          target={target}
          rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
        >
          {body}
        </a>
      ) : (
        <span {...bodyProps}>{body}</span>
      )}
      {closable && (
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          disabled={isDisabled}
          aria-label={
            closeLabel ?? (locale === "zh" ? "移除标签" : "Remove tag")
          }
          className={cn("mt-tag-close", classNames?.close)}
          style={styles?.close}
          onClick={(event) => {
            event.stopPropagation();
            onClose?.(event);
            if (!event.defaultPrevented) setClosed(true);
          }}
        >
          <TagIcon icon={closeIcon ?? <X size={12} />} />
        </Button>
      )}
    </span>
  );
}

export interface TagCheckableProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "color"
> {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: TagSize;
  sizeScale?: TagSizeScale;
  icon?: React.ReactNode;
}

function TagCheckable({
  checked,
  onCheckedChange,
  size = "md",
  sizeScale = "compact",
  icon,
  disabled,
  onClick,
  children,
  className,
  ...props
}: TagCheckableProps) {
  const isDisabled = useFieldsetDisabled(disabled);
  return (
    <button
      {...props}
      type="button"
      disabled={isDisabled}
      aria-pressed={checked}
      className={cn("mt-tag", "mt-tag-checkable", className)}
      data-size={size}
      data-size-scale={sizeScale}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onCheckedChange?.(!checked);
      }}
    >
      <TagIcon icon={icon} />
      <span className="mt-tag-label">{children}</span>
    </button>
  );
}

export const Tag = Object.assign(TagBase, { Checkable: TagCheckable });
