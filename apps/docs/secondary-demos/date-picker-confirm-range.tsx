import { useState } from "react";
import { DatePicker, type DatePickerRange } from "../../../packages/mtone/src";

export default function Demo() {
  const [range, setRange] = useState<DatePickerRange | null>(null);
  return (
    <div>
      <DatePicker
        mode="range"
        label="维护时段"
        panelDate="2026-11-18"
        confirm
        value={range}
        onValueChange={setRange}
      />
      <p role="status">
        {range ? `已提交 ${range.join(" 至 ")}` : "尚未提交范围"}
      </p>
    </div>
  );
}
