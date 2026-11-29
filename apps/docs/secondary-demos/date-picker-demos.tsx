import React from "react";
import { DatePicker } from "../../../packages/mtone/src";
import type { DocSection } from "../doc-section";

type PickerProps = React.ComponentProps<typeof DatePicker>;

function example(
  id: string,
  title: string,
  props: PickerProps,
  compact = true,
  note?: string,
): DocSection {
  const attributes = Object.entries(props)
    .map(
      ([key, value]) =>
        `      ${key}=${typeof value === "string" ? JSON.stringify(value) : `{${JSON.stringify(value)}}`}`,
    )
    .join("\n");
  return {
    id,
    title,
    compact,
    note,
    Demo: () => <DatePicker {...props} />,
    source: `import { DatePicker } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <DatePicker
${attributes}
    />
  );
}`,
  };
}

export const datePickerDocSections: readonly DocSection[] = [
  {
    id: "precisions",
    title: "选择粒度",
    children: [
      example("precision-date", "日期", {
        label: "交付日期",
        precision: "date",
        defaultValue: "2026-11-18",
      }),
      example("precision-week", "周", {
        label: "发布周",
        precision: "week",
        defaultValue: "2026-11-16",
      }),
      example("precision-month", "月", {
        label: "账单月份",
        precision: "month",
        defaultValue: "2026-11-01",
      }),
      example("precision-quarter", "季度", {
        label: "计划季度",
        precision: "quarter",
        defaultValue: "2026-10-01",
      }),
      example("precision-year", "年", {
        label: "预算年度",
        precision: "year",
        defaultValue: "2026-01-01",
      }),
      example("precision-datetime", "日期时间", {
        label: "预约时间",
        precision: "datetime",
        defaultValue: "2026-11-18T09:30",
      }),
    ],
  },
  {
    id: "selection-modes",
    title: "选择模式",
    children: [
      example("mode-single", "单选", {
        mode: "single",
        precision: "datetime",
        label: "会议开始时间",
        defaultValue: "2026-11-18T09:30",
      }),
      example("mode-range", "范围", {
        mode: "range",
        precision: "datetime",
        label: "维护时段",
        defaultValue: ["2026-11-18T09:30", "2026-11-18T11:00"],
      }),
      example(
        "mode-multiple",
        "多选：可编辑标签",
        {
          mode: "multiple",
          precision: "datetime",
          label: "提醒时间",
          defaultValue: ["2026-11-18T09:30", "2026-11-20T14:00", "2026-11-22T10:00"],
        },
        false,
        "点击空白处添加时间；点击标签文字修改这一项。标签上的 × 移除单项，右侧圆形 × 清空全部。",
      ),
    ],
  },
  {
    id: "range-precisions",
    title: "范围选择粒度",
    children: [
      example("range-date", "日期范围", {
        mode: "range",
        precision: "date",
        label: "项目周期",
        defaultValue: ["2026-11-07", "2026-12-15"],
      }),
      example("range-week", "周范围", {
        mode: "range",
        precision: "week",
        label: "迭代周",
        defaultValue: ["2026-11-02", "2026-12-07"],
      }),
      example("range-month", "月份范围", {
        mode: "range",
        precision: "month",
        label: "账单月份",
        defaultValue: ["2026-11-01", "2027-02-01"],
      }),
      example("range-quarter", "季度范围", {
        mode: "range",
        precision: "quarter",
        label: "计划季度",
        defaultValue: ["2026-10-01", "2027-04-01"],
      }),
      example("range-year", "年份范围", {
        mode: "range",
        precision: "year",
        label: "预算年度",
        defaultValue: ["2026-01-01", "2032-01-01"],
      }),
      example("range-datetime", "日期时间范围", {
        mode: "range",
        precision: "datetime",
        label: "维护时段",
        defaultValue: ["2026-11-18T09:30", "2026-11-18T11:00"],
      }),
    ],
  },
];
