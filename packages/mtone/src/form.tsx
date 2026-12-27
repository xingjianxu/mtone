"use client";
import React from "react";
import {
  createFormStore,
  emptyStringIsValue,
  getDraftError,
  getFormStoreSubscriptions,
  type FormInstance,
  type FormRule,
  type FormValues,
  type FormValidationError,
} from "./form-store";
import {
  FormControlResetContext,
  emptyList,
  getFormControlBinding,
} from "./form-control";
export type {
  FormInstance,
  FormRule,
  FormValues,
  FormValidationError,
} from "./form-store";
export type FormValidateTrigger =
  "onChange" | "onBlur" | ("onChange" | "onBlur")[] | false;
const Context = React.createContext<{
  form: FormInstance;
  validateTrigger: FormValidateTrigger;
  onValuesChange?: (changed: FormValues, values: FormValues) => void;
} | null>(null);
const emptySubscribe = () => () => {};
const emptySnapshot = () => 0;
function useForm(): [FormInstance] {
  const [form] = React.useState(() => createFormStore());
  return [form];
}
export interface FormFieldProps {
  label: React.ReactNode;
  error?: React.ReactNode;
  description?: React.ReactNode;
  required?: boolean;
  children: React.ReactElement;
  /** Flat field key. Omit to retain manual error/controlled-value behavior. */
  name?: string;
  rules?: FormRule[];
  initialValue?: unknown;
  validateTrigger?: FormValidateTrigger;
  valuePropName?: string;
  trigger?: string;
  getValueFromEvent?: (...args: any[]) => unknown;
}
function FormField({
  label,
  error,
  description,
  required,
  children,
  name,
  rules,
  initialValue,
  validateTrigger,
  valuePropName = "value",
  trigger: triggerProp,
  getValueFromEvent,
}: FormFieldProps) {
  const context = React.useContext(Context);
  const form = name !== undefined ? context?.form : undefined;
  const subscriptions = form && getFormStoreSubscriptions(form);
  const subscribe = React.useCallback(
    (listener: () => void) =>
      subscriptions && name !== undefined
        ? subscriptions.subscribeField(name, listener)
        : (form?.subscribe ?? emptySubscribe)(listener),
    [form, name, subscriptions],
  );
  const getSnapshot = React.useCallback(
    () =>
      subscriptions && name !== undefined
        ? subscriptions.getFieldSnapshot(name)
        : (form?.getSnapshot ?? emptySnapshot)(),
    [form, name, subscriptions],
  );
  React.useSyncExternalStore(subscribe, getSnapshot, emptySnapshot);
  const generatedId = React.useId();
  const fieldRef = React.useRef<HTMLDivElement>(null);
  const child = children as React.ReactElement<Record<string, any>>;
  const inputId = child.props.id || generatedId;
  const valueType = (
    child.type as unknown as {
      formValueType?:
        string | ((props: Readonly<{ mode?: unknown }>) => string);
    }
  ).formValueType;
  const kind =
    typeof valueType === "function" ? valueType(child.props) : valueType;
  const binding = getFormControlBinding(child.type as object, child.props);
  const trigger =
    triggerProp ?? (binding || kind ? "onValueChange" : "onChange");
  const preserveEmptyString =
    kind === "select-single" && valuePropName === "value";
  const requiredByRule = rules?.some((rule) => rule.required) ?? false;
  const requiredValue = requiredByRule || (required ?? child.props.required);
  const rulesRef = React.useRef({
    rules,
    requiredValue,
    requiredByRule,
    preserveEmptyString,
    binding,
  });
  rulesRef.current = {
    rules,
    requiredValue,
    requiredByRule,
    preserveEmptyString,
    binding,
  };
  // Registration lifetime is independent of inline rule-array identities.
  React.useEffect(() => {
    if (!form || name === undefined) return;
    return form.register(name, {
      get rules() {
        const latest = rulesRef.current;
        return latest.requiredValue && !latest.requiredByRule
          ? [{ required: true }, ...(latest.rules ?? [])]
          : (latest.rules ?? []);
      },
      get [emptyStringIsValue]() {
        return rulesRef.current.preserveEmptyString;
      },
      [getDraftError]: () =>
        fieldRef.current
          ? rulesRef.current.binding?.getDraftError?.(fieldRef.current)
          : undefined,
      initialValue,
    });
  }, [form, name]);
  const messages = form && name !== undefined ? form.getFieldError(name) : [];
  const managedError = messages.length ? messages.join(" ") : undefined;
  const shownError = error !== undefined ? error : managedError;
  const invalid = !!shownError;
  const busy =
    form && name !== undefined ? form.isFieldValidating(name) : false;
  const help = shownError || description;
  const helpId = `${generatedId}-help`;
  const labelId = `${generatedId}-label`;
  const props: Record<string, any> = {
    id: inputId,
    required: requiredValue,
    "aria-invalid": invalid || child.props["aria-invalid"] || false,
    ...(binding?.labelledBy &&
    child.props.label == null &&
    child.props["aria-label"] == null
      ? { "aria-labelledby": child.props["aria-labelledby"] ?? labelId }
      : {}),
    "aria-describedby":
      [child.props["aria-describedby"], help ? helpId : undefined]
        .filter(Boolean)
        .join(" ") || undefined,
    "aria-busy": busy || undefined,
  };
  if (form && name !== undefined) {
    const value = form.getFieldValue(name);
    const fallback =
      trigger === "onValueChange"
        ? kind === "array" ||
          (kind !== "select-single" && Array.isArray(initialValue))
          ? emptyList
          : null
        : "";
    props[valuePropName] =
      value ??
      (valuePropName === "checked"
        ? false
        : binding && valuePropName === "value"
          ? binding.empty
          : fallback);
    props.name = name;
    const modes = validateTrigger ?? context?.validateTrigger ?? "onChange";
    const shouldValidate = (mode: "onChange" | "onBlur") =>
      modes !== false &&
      (Array.isArray(modes) ? modes.includes(mode) : modes === mode);
    const validate = () => {
      void form.validateFields([name]).catch(() => {});
    };
    props[trigger] = (...args: any[]) => {
      const event = args[0];
      const next = getValueFromEvent
        ? getValueFromEvent(...args)
        : event?.target
          ? event.target[valuePropName]
          : event;
      form.setFieldValue(name, next);
      child.props[trigger]?.(...args);
      context?.onValuesChange?.({ [name]: next }, form.getFieldsValue());
      if (trigger !== "onBlur" && shouldValidate("onChange")) validate();
    };
    const changeHandler = props[trigger];
    props.onBlur = (...args: any[]) => {
      if (trigger === "onBlur") changeHandler(...args);
      else child.props.onBlur?.(...args);
      if (shouldValidate("onBlur")) validate();
    };
  }
  const control = React.cloneElement(child, props);
  return (
    <div ref={fieldRef} className="mt-field" data-field-name={name}>
      <label id={labelId} htmlFor={inputId}>
        {label}
        {requiredValue && <span aria-hidden="true"> *</span>}
      </label>
      {binding?.trackReset && subscriptions && name !== undefined ? (
        <FormControlResetContext.Provider
          value={subscriptions.getFieldResetCount(name)}
        >
          {control}
        </FormControlResetContext.Provider>
      ) : (
        control
      )}
      {help && (
        <div
          id={helpId}
          className={`mt-help${invalid ? " mt-error" : ""}`}
          aria-live="polite"
        >
          {help}
        </div>
      )}
    </div>
  );
}
export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  form?: FormInstance;
  initialValues?: FormValues;
  validateTrigger?: FormValidateTrigger;
  onFinish?: (values: FormValues) => void;
  onFinishFailed?: (error: FormValidationError) => void;
  onValuesChange?: (changed: FormValues, values: FormValues) => void;
}
function FormRoot({
  form: supplied,
  initialValues,
  validateTrigger = "onChange",
  onFinish,
  onFinishFailed,
  onValuesChange,
  className,
  onSubmit,
  onReset,
  noValidate,
  children,
  ...props
}: FormProps) {
  const [local] = useForm();
  const form = supplied ?? local;
  const initialised = React.useRef<FormInstance | null>(null);
  if (initialised.current !== form) {
    form.setInitialValues(initialValues ?? {});
    initialised.current = form;
  }
  const subscriptions = getFormStoreSubscriptions(form);
  const hasFields = React.useCallback(
    () => subscriptions?.hasFields() ?? form.getFieldsError().length > 0,
    [form, subscriptions],
  );
  const hasManagedFields = React.useSyncExternalStore(
    form.subscribe,
    hasFields,
    () => false,
  );
  const managed = !!supplied || !!onFinish || hasManagedFields;
  const context = React.useMemo(
    () => ({ form, validateTrigger, onValuesChange }),
    [form, validateTrigger, onValuesChange],
  );
  const revision = React.useRef(0);
  React.useEffect(
    () => () => {
      revision.current++;
    },
    [],
  );
  return (
    <Context.Provider value={context}>
      <form
        {...props}
        className={["mt-form", className].filter(Boolean).join(" ")}
        noValidate={noValidate ?? (managed || undefined)}
        onReset={(event) => {
          onReset?.(event);
          if (!event.defaultPrevented && managed) {
            revision.current++;
            form.resetFields();
          }
        }}
        onSubmit={(event) => {
          onSubmit?.(event);
          if (!managed || event.defaultPrevented) return;
          event.preventDefault();
          const attempt = ++revision.current;
          void form.validateFields().then(
            (values) => {
              if (attempt === revision.current) onFinish?.(values);
            },
            (error: FormValidationError) => {
              if (attempt !== revision.current || error.outOfDate) return;
              onFinishFailed?.(error);
            },
          );
        }}
      >
        {children}
      </form>
    </Context.Provider>
  );
}
export const Form = Object.assign(FormRoot, { useForm, Item: FormField });
