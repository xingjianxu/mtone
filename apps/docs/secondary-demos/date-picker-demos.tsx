import type { DocSection } from "../doc-section";
import ReminderTimes from "./date-picker-reminders";
import remindersSource from "./date-picker-reminders.tsx?raw";
import ConfirmRange from "./date-picker-confirm-range";
import confirmSource from "./date-picker-confirm-range.tsx?raw";

const packageSource = (source: string) =>
  source.replace(
    'from "../../../packages/mtone/src";',
    'from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";',
  );

export const datePickerDocSections: readonly DocSection[] = [
  {
    id: "mode-multiple",
    title: "修改和移除多选标签",
    note: "点击空白处添加时间，点击标签文字编辑。使用标签上的移除按钮删除一项，使用字段右侧的清空按钮移除全部。",
    Demo: ReminderTimes,
    source: packageSource(remindersSource),
  },
  {
    id: "confirm-range",
    title: "确认后提交范围",
    note: "先后选择起止日期，观察已提交范围仍保留。点击「确定」提交，按 Escape 关闭并放弃草稿。",
    Demo: ConfirmRange,
    source: packageSource(confirmSource),
  },
];
