import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "./classnames";
import { type MtoneTheme, useMtone } from "./theme-provider";
import { RadioGroup } from "./selection-controls";

export interface ThemeModeSwitchProps {
  value: MtoneTheme;
  onValueChange: (value: MtoneTheme) => void;
  label?: string;
  disabled?: boolean;
  animated?: boolean;
  className?: string;
}

const modes = [
  { value: "light", zh: "浅色", en: "Light", Icon: Sun },
  { value: "dark", zh: "深色", en: "Dark", Icon: Moon },
  { value: "system", zh: "跟随系统", en: "System", Icon: Monitor },
] as const;

/** A controlled three-way color scheme selector. Apply and persist the value in the app. */
export function ThemeModeSwitch({
  value, onValueChange, label, disabled, animated, className,
}: ThemeModeSwitchProps) {
  const { locale } = useMtone();
  const zh = locale === "zh";
  return (
    <RadioGroup
      variant="segmented"
      label={label ?? (zh ? "颜色主题" : "Color scheme")}
      className={cn("mt-theme-mode-switch", className)}
      value={value}
      onValueChange={(next) => {
        if (next === "light" || next === "dark" || next === "system") onValueChange(next);
      }}
      disabled={disabled}
      animated={animated}
      options={modes.map(({ value: mode, zh: zhLabel, en, Icon }) => {
        const name = zh ? zhLabel : en;
        return {
          value: mode,
          label: (
            <span className="mt-theme-mode-icon" title={name}>
              <Icon size={14} aria-hidden="true" />
              <span className="mt-theme-mode-name">{name}</span>
            </span>
          ),
        };
      })}
    />
  );
}
