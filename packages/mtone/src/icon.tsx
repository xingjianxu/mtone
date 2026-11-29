import * as React from "react";
import type { LucideIcon } from "lucide-react";

const iconSizes = { sm: 14, md: 16, lg: 20 } as const;
export type IconSize = keyof typeof iconSizes | number;
export type IconTone =
  "inherit" | "muted" | "accent" | "success" | "warning" | "danger";

export interface IconProps {
  icon: LucideIcon;
  size?: IconSize;
  tone?: IconTone;
  /** Only set a label when the icon conveys meaning on its own. */
  label?: string;
  className?: string;
}

export function Icon({
  icon: Glyph,
  size = "md",
  tone = "inherit",
  label,
  className,
}: IconProps) {
  const name = label?.trim();
  const preset = typeof size === "string" ? size : undefined;
  const pixels = typeof size === "number" ? size : iconSizes[size];

  return (
    <Glyph
      className={className ? `mt-icon ${className}` : "mt-icon"}
      size={pixels}
      style={
        preset === undefined
          ? ({ "--_mt-icon-size": `${pixels}px` } as React.CSSProperties)
          : undefined
      }
      data-icon-size={preset}
      data-tone={tone}
      focusable="false"
      role={name ? "img" : undefined}
      aria-label={name || undefined}
      aria-hidden={name ? undefined : true}
    />
  );
}
