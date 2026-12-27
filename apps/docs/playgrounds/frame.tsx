import { useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { Button, Input, Select, Switch } from "../../../packages/mtone/src";

import { DemoPanel } from "../demo-panel";
import { PlaygroundFrame } from "./toolbar-frame";

type Value = boolean | number | string;
type Settings = Record<string, Value>;
type Choice = readonly [string, string];

export type PlaygroundComponent = React.ComponentType<{ defaultCode?: string }>;

/** Format JSX attributes cleanly, skipping undefined / false / default values. */
export function jsxAttrs(
  props: Record<string, boolean | number | string | undefined>,
): string {
  const parts: string[] = [];
  for (const [key, val] of Object.entries(props)) {
    if (val === undefined || val === false) continue;
    if (val === true) parts.push(key);
    else if (typeof val === "number") parts.push(`${key}={${val}}`);
    else if (val.startsWith("{") && val.endsWith("}"))
      parts.push(`${key}=${val}`);
    else parts.push(`${key}=${JSON.stringify(val)}`);
  }
  return parts.length ? " " + parts.join(" ") : "";
}

/** Wrap a JSX snippet into a standalone copyable example. */
export function demoCode(
  imports: readonly string[],
  body: string,
  pkg = "@bixlab/mtone",
  extraImports = "",
): string {
  const lines = [
    `import { ${imports.join(", ")} } from "${pkg}";`,
    ...(extraImports ? [extraImports] : []),
    "",
    "export default function Demo() {",
    ...body.split("\n").map((line) => `  ${line}`),
    "}",
  ];
  return lines.join("\n");
}

interface Field<T extends Value, C extends Settings = Settings> {
  label: string;
  initial: T;
  choices?: readonly Choice[];
  min?: number;
  max?: number;
  step?: number;
  when?: (config: C) => boolean;
  disabled?: (config: C) => boolean;
  advanced?: boolean;
  hidden?: boolean;
}
type Fields = Record<string, Field<Value>>;
type Inferred<F extends Fields> = { [K in keyof F]: F[K]["initial"] };

export const flag = (
  label: string,
  initial = false,
  advanced = false,
): Field<boolean> => ({ label, initial, advanced });
export const number = (
  label: string,
  initial: number,
  min: number,
  max: number,
  advanced = false,
  step = 1,
): Field<number> => ({ label, initial, min, max, step, advanced });
export const text = (
  label: string,
  initial: string,
  advanced = false,
): Field<string> => ({ label, initial, advanced });
export function choice<const T extends string>(
  label: string,
  initial: NoInfer<T>,
  choices: readonly (T | readonly [T, string])[],
  advanced = false,
): Field<T> {
  return {
    label,
    initial,
    choices: choices.map((c) => (typeof c === "string" ? [c, c] : c)),
    advanced,
  };
}
export const sizes = ["sm", "md", "lg"] as const;
export const sides = ["top", "bottom", "left", "right"] as const;
export const alignments = ["start", "center", "end"] as const;

const narrowViewport = "(max-width: 760px)";
const desktopSnapshot = () => false;
function getNarrowViewport() {
  return window.matchMedia?.(narrowViewport).matches ?? false;
}
function subscribeNarrowViewport(refresh: () => void) {
  const viewport = window.matchMedia?.(narrowViewport);
  viewport?.addEventListener?.("change", refresh);
  return () => viewport?.removeEventListener?.("change", refresh);
}

function Control({
  field,
  value,
  update,
  disabled,
  popover,
}: {
  field: Field<Value>;
  value: Value;
  update: (v: Value) => void;
  disabled: boolean;
  popover: boolean;
}) {
  const id = useId();
  if (typeof value === "boolean") {
    return popover ? (
      <Switch
        label={field.label}
        checked={value}
        disabled={disabled}
        onCheckedChange={update}
      />
    ) : (
      <Button
        toggle
        pressed={value}
        variant="outline"
        disabled={disabled}
        onPressedChange={update}
      >
        {field.label}
      </Button>
    );
  }
  if (field.choices) {
    return (
      <div className="docs-playground-control">
        {popover && <span id={id}>{field.label}</span>}
        <Select
          label={field.label}
          value={String(value)}
          disabled={disabled}
          options={field.choices.map(([value, label]) => ({
            value,
            label: popover ? label : `${field.label}：${label}`,
          }))}
          onValueChange={(next) => {
            if (next !== null) update(next);
          }}
        />
      </div>
    );
  }
  return (
    <div className="docs-playground-control">
      <span id={id}>{field.label}</span>
      {typeof value === "number" ? (
        <Input.Number
          label={field.label}
          aria-labelledby={id}
          value={value}
          disabled={disabled}
          min={field.min}
          max={field.max}
          step={field.step}
          onValueChange={(v) => {
            if (v !== null) update(v);
          }}
        />
      ) : (
        <Input
          aria-labelledby={id}
          value={value}
          disabled={disabled}
          onChange={(event) => update(event.target.value)}
        />
      )}
    </div>
  );
}

export function playground<F extends Fields>(
  name: string,
  fields: F,
  render: (config: Inferred<F>) => ReactNode,
  options?: {
    remountOn?: readonly (keyof F)[];
    actions?: (apply: (patch: Partial<Inferred<F>>) => void) => ReactNode;
    code?: (config: Inferred<F>) => string;
  },
): PlaygroundComponent {
  const entries = Object.entries(fields);
  const defaults = Object.fromEntries(
    entries.map(([key, field]) => [key, field.initial]),
  ) as Settings;
  return function Playground({ defaultCode }: { defaultCode?: string }) {
    const [values, setValues] = useState(defaults);
    const [resetCount, setResetCount] = useState(0);
    const narrow = useSyncExternalStore(
      subscribeNarrowViewport,
      getNarrowViewport,
      desktopSnapshot,
    );
    const visible = entries.filter(
      ([, field]) => !field.hidden && (!field.when || field.when(values)),
    );
    const primary = visible.filter(([, field]) => !field.advanced);
    const shown = new Set(
      (narrow ? primary.slice(0, 2) : primary).map(([key]) => key),
    );
    const controls = (advanced: boolean) =>
      visible
        .filter(([key]) => shown.has(key) !== advanced)
        .map(([key, field]) => (
          <Control
            key={key}
            field={field}
            value={values[key]}
            popover={advanced}
            disabled={field.disabled?.(values) ?? false}
            update={(value) =>
              setValues((current) => ({ ...current, [key]: value }))
            }
          />
        ));
    const extraActions = options?.actions?.((patch) => {
      setValues((current) => ({ ...current, ...patch }) as Settings);
      setResetCount((n) => n + 1);
    });
    const advanced = controls(true);
    const key = JSON.stringify([
      resetCount,
      ...(options?.remountOn?.map((k) => values[String(k)]) ?? []),
    ]);
    const configuredCode = options?.code?.(values as Inferred<F>);
    return (
      <DemoPanel
        variant="playground"
        code={configuredCode ?? defaultCode}
        codeKind={configuredCode === undefined ? "baseline" : "configuration"}
      >
        <PlaygroundFrame
          name={name}
          start={controls(false)}
          advanced={
            advanced.length || extraActions ? (
              <>
                {advanced}
                {extraActions}
              </>
            ) : undefined
          }
          onReset={() => {
            setValues(defaults);
            setResetCount((n) => n + 1);
          }}
        >
          <div className="docs-playground-sample" key={key}>
            {render(values as Inferred<F>)}
          </div>
        </PlaygroundFrame>
      </DemoPanel>
    );
  };
}
