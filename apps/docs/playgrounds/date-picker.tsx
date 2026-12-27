import { useMemo, useState, useSyncExternalStore } from "react";
import {
  DatePicker,
  type DatePickerPrecision,
  type DatePickerRange,
} from "../../../packages/mtone/src";
import {
  datePickerExampleSettings,
  type DatePickerExampleMode,
} from "../date-picker-navigation";
import { choice, demoCode, flag, jsxAttrs, playground } from "./frame";

type Value = string | DatePickerRange | readonly string[] | null;

const label: Record<DatePickerExampleMode, string> = {
  single: "日期",
  range: "日期范围",
  multiple: "多个日期",
};

function DatePickerSample({
  mode,
  limit,
  ...props
}: {
  mode: DatePickerExampleMode;
  limit: boolean;
  precision: DatePickerPrecision;
  confirm: boolean;
  disabled: boolean;
  clearable: boolean;
}) {
  const [value, setValue] = useState<Value | undefined>(undefined);
  const shared = {
    ...props,
    panelDate: "2026-11-18",
    min: limit ? "2026-11-01" : undefined,
    max: limit ? "2026-11-30" : undefined,
    label: label[mode],
    onValueChange: setValue,
  };
  return (
    <div style={{ maxWidth: 380, overflowWrap: "anywhere" }}>
      {mode === "range" ? (
        <DatePicker {...shared} mode="range" />
      ) : mode === "multiple" ? (
        <DatePicker {...shared} mode="multiple" />
      ) : (
        <DatePicker {...shared} />
      )}
      <p role="status">
        {value === undefined ? (
          "选定日期后，这里会显示 onValueChange 返回的值。"
        ) : (
          <>
            返回值 <code>{JSON.stringify(value)}</code>
          </>
        )}
      </p>
    </div>
  );
}

function buildPlayground(
  mode: DatePickerExampleMode,
  precision: DatePickerPrecision,
) {
  return playground(
    "DatePicker",
    {
      mode: choice("选择方式", mode, [
        ["single", "单选"],
        ["range", "范围"],
        ["multiple", "多选"],
      ]),
      precision: choice("粒度", precision, [
        ["date", "日期"],
        ["week", "周"],
        ["month", "月"],
        ["quarter", "季度"],
        ["year", "年"],
        ["datetime", "日期时间"],
      ]),
      confirm: flag("确认后提交", precision === "datetime"),
      clearable: flag("可清空", true, true),
      disabled: flag("禁用", false, true),
      limit: flag("限 2026 年 11 月", false, true),
    },
    (props) => <DatePickerSample {...props} />,
    {
      remountOn: ["mode", "precision"],
      code: ({ mode, precision, confirm, clearable, disabled, limit }) =>
        demoCode(
          ["DatePicker"],
          [
            "const [value, setValue] = useState<string | readonly string[] | null>();",
            "return (",
            "  <div>",
            `    <DatePicker${jsxAttrs({
              label: label[mode],
              mode: mode === "single" ? undefined : mode,
              precision: precision === "date" ? undefined : precision,
              confirm: confirm
                ? true
                : precision === "datetime"
                  ? "{false}"
                  : undefined,
              clearable: clearable ? undefined : "{false}",
              disabled,
              min: limit ? "2026-11-01" : undefined,
              max: limit ? "2026-11-30" : undefined,
              panelDate: "2026-11-18",
              onValueChange: "{setValue}",
            })} />`,
            '    <p role="status">{value === undefined ? "选定日期后显示返回值。" : JSON.stringify(value)}</p>',
            "  </div>",
            ");",
          ].join("\n"),
          "@bixlab/mtone",
          'import { useState } from "react";',
        ),
    },
  );
}

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function linkedSection() {
  const match = /^#\/components\/DatePicker\?section=([a-z-]+)$/.exec(
    window.location.hash,
  );
  return match?.[1] ?? "";
}

export function DatePickerPlayground() {
  const section = useSyncExternalStore(subscribe, linkedSection, () => "");
  const settings = datePickerExampleSettings(section);
  const mode = settings?.mode ?? "single";
  const precision = settings?.precision ?? "date";
  const Playground = useMemo(
    () => buildPlayground(mode, precision),
    [mode, precision],
  );
  return <Playground key={settings ? section : "default"} />;
}
