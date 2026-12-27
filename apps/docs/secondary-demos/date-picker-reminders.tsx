import { DatePicker } from "../../../packages/mtone/src";

const initialReminders = [
  "2026-11-18T09:30",
  "2026-11-20T14:00",
  "2026-11-22T10:00",
];

export default function Demo() {
  return (
    <DatePicker
      mode="multiple"
      precision="datetime"
      label="提醒时间"
      defaultValue={initialReminders}
    />
  );
}
