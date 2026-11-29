import React from "react";
import { DatePicker } from "../../../packages/mtone/src";
import type { DocSection } from "../doc-section";

type PickerProps = React.ComponentProps<typeof DatePicker>;

function example(id: string, title: string, props: PickerProps, compact = true): DocSection {
  const attributes = Object.entries(props)
    .map(([key, value]) => `      ${key}=${typeof value === "string" ? JSON.stringify(value) : `{${JSON.stringify(value)}}`}`)
    .join("\n");
  return {
    id,
    title,
    compact,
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
      example("precision-date", "日期", { label: "交付日期", precision: "date", defaultValue: "2026-11-18" }),
      example("precision-week", "周", { label: "发布周", precision: "week", defaultValue: "2026-11-16" }),
      example("precision-month", "月", { label: "账单月份", precision: "month", defaultValue: "2026-11-01" }),
      example("precision-quarter", "季度", { label: "计划季度", precision: "quarter", defaultValue: "2026-10-01" }),
      example("precision-year", "年", { label: "预算年度", precision: "year", defaultValue: "2026-01-01" }),
      example("precision-datetime", "日期时间", { label: "预约时间", precision: "datetime", defaultValue: "2026-11-18T09:30" }),
    ],
  },
  {
    id: "selection-modes",
    title: "选择模式",
    children: [
      example("mode-single", "单选", {
        mode: "single", precision: "datetime", label: "会议开始时间", defaultValue: "2026-11-18T09:30",
      }),
      example("mode-range", "范围", {
        mode: "range", precision: "datetime", label: "维护时段",
        defaultValue: ["2026-11-18T09:30", "2026-11-18T11:00"],
      }),
      example("mode-multiple", "多选", {
        mode: "multiple", precision: "datetime", label: "提醒时间",
        defaultValue: ["2026-11-18T09:30", "2026-11-20T14:00"],
      }, false),
    ],
  },
];
