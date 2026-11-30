import { useRef } from "react";
import { Button, Switch } from "../../../packages/mtone/src";

export default function Demo() {
  const control = useRef<HTMLElement>(null);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
      <Switch label="小号" size="sm" defaultChecked />
      <Switch label="中号" size="md" defaultChecked />
      <Switch ref={control} label="大号，自定义滑块" size="lg" defaultChecked
        slotStyles={({ checked }) => ({
          thumb: { boxShadow: checked ? "0 1px 4px rgb(0 0 0 / 35%)" : undefined },
        })}
      />
      <Button onClick={() => control.current?.focus()}>聚焦大号开关</Button>
    </div>
  );
}
