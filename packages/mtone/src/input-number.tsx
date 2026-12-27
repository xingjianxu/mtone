import React from "react";
import { NumberField } from "@base-ui/react/number-field";
import { cn } from "./classnames";
import { useMtone } from "./theme-provider";
import { useFieldsetDisabled } from "./fieldset-context";

import { registerFormControl, type FormControlAttributes } from "./form-control";

export interface InputNumberProps extends FormControlAttributes {
  /** ID of the visible numeric input. */
  id?: string;
  name?: string;
  label?: string;
  className?: string;
  disabled?: boolean;
  value?: number | null;
  onValueChange?: (value: number | null) => void;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  /** Minimum width of the numeric area in digit widths; defaults to 2. */
  minDigits?: number;
}
export function InputNumber({
  label, className, minDigits = 2, onBlur,
  "aria-labelledby": labelledBy, "aria-describedby": describedBy,
  "aria-invalid": invalid, "aria-busy": busy, ...props
}: InputNumberProps) {
  props = { ...props, disabled: useFieldsetDisabled(props.disabled) };
  const { locale } = useMtone();
  const floor = Number.isFinite(minDigits) ? Math.max(1, Math.ceil(minDigits)) : 2;
  return (
    <NumberField.Root className={cn("mt-number", className)} {...props}>
      <NumberField.Group className="mt-number-group">
        <NumberField.Decrement
          aria-label={locale === "zh" ? "减少" : "Decrease"}
          className="mt-number-step"
        >
          −
        </NumberField.Decrement>
        <NumberField.Input className="mt-number-input" aria-label={label}
          {...(labelledBy === undefined ? {} : { "aria-labelledby": labelledBy })}
          aria-describedby={describedBy}
          {...(invalid === undefined ? {} : { "aria-invalid": invalid })}
          aria-busy={busy}
          onBlur={onBlur}
          render={(inputProps) => (
            <input
              {...inputProps}
              style={{
                ...inputProps.style,
                "--_mt-number-min-digits": floor,
                "--_mt-number-digits": Math.max(floor, String(inputProps.value ?? "").length),
              } as React.CSSProperties}
            />
          )}
        />
        <NumberField.Increment
          aria-label={locale === "zh" ? "增加" : "Increase"}
          className="mt-number-step"
        >
          +
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  );
}

registerFormControl(InputNumber, { empty: null, labelledBy: true });
