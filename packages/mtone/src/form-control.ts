import {
  createContext,
  type AriaAttributes,
  type FocusEventHandler,
} from "react";

export interface FormControlAttributes extends Pick<
  AriaAttributes,
  "aria-labelledby" | "aria-describedby" | "aria-invalid" | "aria-busy"
> {
  required?: boolean;
  onBlur?: FocusEventHandler<HTMLElement>;
}

interface Binding {
  empty: string | readonly unknown[] | null;
  /** Compound controls use the Form.Item label as their accessible name. */
  labelledBy?: boolean;
  trackReset?: boolean;
  getDraftError?: (field: HTMLDivElement) => string | undefined;
}

export const FormControlResetContext = createContext(0);

const bindings = new WeakMap<
  object,
  (props: Record<string, unknown>) => Binding
>();
export const emptyList: readonly unknown[] = Object.freeze([]);

export function registerFormControl(
  component: object,
  binding: Binding | ((props: Record<string, unknown>) => Binding),
) {
  bindings.set(
    component,
    typeof binding === "function" ? binding : () => binding,
  );
}

export function getFormControlBinding(
  component: object,
  props: Record<string, unknown>,
) {
  return bindings.get(component)?.(props);
}
