import { useState } from "react";
import { Rate, Text, type RateTooltip } from "../../../packages/mtone/src";

const labels = ["不满意", "一般", "还不错", "满意", "非常满意"];
const hints: readonly (string | RateTooltip)[] = [
  ...labels.slice(0, 4),
  {
    content: (
      <>
        <strong>非常满意</strong>
        <br />
        体验超出预期
      </>
    ),
    accessibleText: "非常满意，体验超出预期",
    side: "top",
    trigger: "hover",
  },
];

export default function Demo() {
  const [value, setValue] = useState(3);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "var(--mt-space-8)",
      }}
    >
      <Rate
        aria-label="带评价文案的评分"
        value={value}
        onChange={setValue}
        tooltips={hints}
      />
      <Text muted>{labels[Math.ceil(value) - 1] ?? "尚未评分"}</Text>
    </div>
  );
}
