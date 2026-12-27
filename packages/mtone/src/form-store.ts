export type FormValues = Record<string, unknown>;
export interface FormRule {
  required?: boolean;
  type?:
    "string" | "number" | "boolean" | "array" | "email" | "url" | "integer";
  min?: number;
  max?: number;
  len?: number;
  pattern?: RegExp;
  whitespace?: boolean;
  message?: string;
  validator?: (
    rule: FormRule,
    value: unknown,
    values: FormValues,
  ) => void | string | Promise<void | string>;
}
export interface FormFieldError {
  name: string;
  errors: string[];
}
export interface FormValidationError {
  values: FormValues;
  errorFields: FormFieldError[];
  outOfDate: boolean;
}
// Private registration policy: a single Select can have a genuine "" option.
export const emptyStringIsValue = Symbol("emptyStringIsValue");
export const getDraftError = Symbol("getDraftError");
export interface FieldRegistration {
  [emptyStringIsValue]?: boolean;
  [getDraftError]?: () => string | undefined;
  rules?: FormRule[];
  initialValue?: unknown;
}
export interface FormInstance {
  getFieldValue(name: string): unknown;
  getFieldsValue(): FormValues;
  setFieldValue(name: string, value: unknown): void;
  setFieldsValue(values: FormValues): void;
  getFieldError(name: string): string[];
  getFieldsError(names?: string[]): FormFieldError[];
  isFieldValidating(name: string): boolean;
  validateFields(names?: string[]): Promise<FormValues>;
  resetFields(names?: string[]): void;
  subscribe(listener: () => void): () => void;
  getSnapshot(): number;
  register(name: string, config: FieldRegistration): () => void;
  /** Updates reset defaults; only absent values are initialized, never edited values. */
  setInitialValues(values: FormValues): void;
}
interface Field {
  token: symbol;
  rules: FormRule[];
  emptyStringIsValue: boolean;
  getDraftError?: () => string | undefined;
  epoch: number;
  resetCount: number;
  validating: boolean;
  errors: string[];
}
const own = (value: object, key: string) =>
  Object.prototype.hasOwnProperty.call(value, key);

async function validateRule(
  name: string,
  rule: FormRule,
  value: unknown,
  values: FormValues,
  preserveEmptyString: boolean,
): Promise<string | undefined> {
  const failure = (message: string) => rule.message ?? message;
  const missing = value == null || (!preserveEmptyString && value === "") ||
    (Array.isArray(value) && value.length === 0);
  if (missing && rule.required) return failure(`${name} is required`);
  if (!missing) {
    if (rule.whitespace && typeof value === "string" && value.trim() === "")
      return failure(`${name} cannot be blank`);
    let typeValid = true;
    switch (rule.type) {
      case "string":
        typeValid = typeof value === "string";
        break;
      case "number":
        typeValid = typeof value === "number" && Number.isFinite(value);
        break;
      case "integer":
        typeValid = typeof value === "number" && Number.isInteger(value);
        break;
      case "boolean":
        typeValid = typeof value === "boolean";
        break;
      case "array":
        typeValid = Array.isArray(value);
        break;
      case "email":
        typeValid =
          typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        break;
      case "url": {
        try {
          const url = new URL(typeof value === "string" ? value : "");
          typeValid = !!url.protocol && !!url.hostname;
        } catch {
          typeValid = false;
        }
        break;
      }
    }
    if (!typeValid) return failure(`${name} must be ${rule.type}`);
    const size =
      typeof value === "number"
        ? value
        : typeof value === "string" || Array.isArray(value)
          ? value.length
          : undefined;
    if (rule.len !== undefined && size !== rule.len)
      return failure(`${name} must have length ${rule.len}`);
    if (
      rule.min !== undefined &&
      (size === undefined || !Number.isFinite(size) || size < rule.min)
    )
      return failure(`${name} must be at least ${rule.min}`);
    if (
      rule.max !== undefined &&
      (size === undefined || !Number.isFinite(size) || size > rule.max)
    )
      return failure(`${name} must be at most ${rule.max}`);
    // Clone to avoid stateful /g or /y patterns changing subsequent validation results.
    if (
      rule.pattern &&
      (typeof value !== "string" ||
        !new RegExp(rule.pattern.source, rule.pattern.flags).test(value))
    )
      return failure(`${name} has an invalid format`);
  }
  if (rule.validator) {
    try {
      const result = await rule.validator(rule, value, { ...values });
      if (typeof result === "string") return failure(result);
    } catch (error) {
      return failure(
        error instanceof Error
          ? error.message
          : typeof error === "string"
            ? error
            : `${name} is invalid`,
      );
    }
  }
  return undefined;
}

interface FormStoreSubscriptions {
  subscribeField(name: string, listener: () => void): () => void;
  getFieldSnapshot(name: string): number;
  getFieldResetCount(name: string): number;
  hasFields(): boolean;
}

const stores = new WeakMap<FormInstance, FormStoreSubscriptions>();

export function getFormStoreSubscriptions(form: FormInstance) {
  return stores.get(form);
}

export function createFormStore(initialValues: FormValues = {}): FormInstance {
  let baseline: FormValues = { ...initialValues };
  let values: FormValues = { ...initialValues };
  const fieldDefaults = new Map<string, unknown>();
  const fields = new Map<string, Field>();
  const listeners = new Set<() => void>();
  const fieldListeners = new Map<string, { version: number; listeners: Set<() => void> }>();
  const validating = new Set<string>();
  let version = 0;
  let revision = 0;
  const publish = (changed: Iterable<string>) => {
    version++;
    const notify = new Set(listeners);
    for (const name of new Set(changed)) {
      const subscription = fieldListeners.get(name);
      if (!subscription) continue;
      subscription.version = version;
      for (const listener of subscription.listeners) notify.add(listener);
    }
    for (const listener of notify) listener();
  };
  const invalidate = () => {
    revision++;
    const changed = [...validating];
    for (const name of changed) {
      const field = fields.get(name);
      if (field) field.validating = false;
    }
    validating.clear();
    return changed;
  };
  const getFieldsError = (names = [...fields.keys()]): FormFieldError[] =>
    [...new Set(names)].map((name) => ({
      name,
      errors: [...(fields.get(name)?.errors ?? [])],
    }));
  const setFieldsValue = (next: FormValues) => {
    const changed = invalidate();
    values = { ...values, ...next };
    const names = Object.keys(next);
    for (const name of names) {
      const field = fields.get(name);
      if (field) field.errors = [];
    }
    publish([...changed, ...names]);
  };
  const store: FormInstance = {
    getFieldValue: (name) => (own(values, name) ? values[name] : undefined),
    getFieldsValue: () => ({ ...values }),
    setFieldValue: (name, value) => setFieldsValue({ [name]: value }),
    setFieldsValue,
    getFieldError: (name) => [...(fields.get(name)?.errors ?? [])],
    getFieldsError,
    isFieldValidating: (name) => fields.get(name)?.validating ?? false,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => version,
    register(name, config) {
      const changed = invalidate();
      const previous = fields.get(name);
      if (!fieldDefaults.has(name) && own(config, "initialValue"))
        fieldDefaults.set(name, config.initialValue);
      if (!own(values, name)) {
        if (own(baseline, name)) values = { ...values, [name]: baseline[name] };
        else if (fieldDefaults.has(name))
          values = { ...values, [name]: fieldDefaults.get(name) };
      }
      const field: Field = {
        token: Symbol(name),
        get rules() {
          return config.rules ?? [];
        },
        get emptyStringIsValue() {
          return config[emptyStringIsValue] === true;
        },
        getDraftError: config[getDraftError],
        epoch: 0,
        resetCount: previous?.resetCount ?? 0,
        validating: false,
        errors: previous?.errors ?? [],
      };
      fields.set(name, field);
      publish([...changed, name]);
      return () => {
        if (fields.get(name)?.token !== field.token) return;
        const changed = invalidate();
        fields.delete(name);
        publish([...changed, name]);
      };
    },
    setInitialValues(next) {
      const changed = invalidate();
      baseline = { ...next };
      for (const name of Object.keys(next)) {
        if (own(values, name)) continue;
        values = { ...values, [name]: next[name] };
        changed.push(name);
      }
      publish(changed);
    },
    resetFields(names) {
      const changed = invalidate();
      const targets = names
        ? [...new Set(names)]
        : [
            ...new Set([
              ...Object.keys(values),
              ...Object.keys(baseline),
              ...fieldDefaults.keys(),
              ...fields.keys(),
            ]),
          ];
      const next = { ...values };
      for (const name of targets) {
        if (own(baseline, name))
          Object.defineProperty(next, name, {
            value: baseline[name],
            enumerable: true,
            configurable: true,
            writable: true,
          });
        else if (fieldDefaults.has(name))
          Object.defineProperty(next, name, {
            value: fieldDefaults.get(name),
            enumerable: true,
            configurable: true,
            writable: true,
          });
        else delete next[name];
        const field = fields.get(name);
        if (field) {
          field.errors = [];
          field.resetCount++;
        }
      }
      values = next;
      publish([...changed, ...targets]);
    },
    async validateFields(names) {
      const snapshot = { ...values };
      const startedRevision = revision;
      const targets = [...new Set(names ?? [...fields.keys()])].flatMap(
        (name) => {
          const field = fields.get(name);
          if (!field) return [];
          field.epoch++;
          field.validating = true;
          validating.add(name);
          return [{ name, field, epoch: field.epoch }];
        },
      );
      if (targets.length) publish(targets.map(({ name }) => name));
      const stale = (target: (typeof targets)[number]) =>
        revision !== startedRevision ||
        fields.get(target.name) !== target.field ||
        target.field.epoch !== target.epoch;
      const results = await Promise.all(
        targets.map(async (target) => {
          let error = stale(target) ? undefined : target.field.getDraftError?.();
          const preserveEmptyString = target.field.emptyStringIsValue;
          for (const rule of target.field.rules) {
            if (error !== undefined || stale(target)) break;
            error = await validateRule(
              target.name,
              rule,
              own(snapshot, target.name) ? snapshot[target.name] : undefined,
              snapshot,
              preserveEmptyString,
            );
            if (error !== undefined) break;
          }
          if (!stale(target)) {
            target.field.errors = error === undefined ? [] : [error];
            target.field.validating = false;
            validating.delete(target.name);
            publish([target.name]);
          }
          return {
            name: target.name,
            errors: error === undefined ? [] : [error],
          };
        }),
      );
      const outOfDate = revision !== startedRevision || targets.some(stale);
      const errorFields = results.filter((result) => result.errors.length > 0);
      if (outOfDate || errorFields.length)
        throw {
          values: snapshot,
          errorFields,
          outOfDate,
        } satisfies FormValidationError;
      return snapshot;
    },
  };
  stores.set(store, {
    subscribeField(name, listener) {
      let subscription = fieldListeners.get(name);
      if (!subscription) {
        subscription = { version, listeners: new Set() };
        fieldListeners.set(name, subscription);
      }
      const subscribed = subscription;
      subscribed.listeners.add(listener);
      return () => {
        subscribed.listeners.delete(listener);
        if (subscribed.listeners.size === 0) fieldListeners.delete(name);
      };
    },
    getFieldSnapshot: name => fieldListeners.get(name)?.version ?? version,
    getFieldResetCount: name => fields.get(name)?.resetCount ?? 0,
    hasFields: () => fields.size > 0,
  });
  return store;
}
