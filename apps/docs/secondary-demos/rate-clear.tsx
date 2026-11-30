import { Rate, Text } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: "var(--mt-space-8)" }}>
      <div>
        <Rate aria-label="可清除评分" defaultValue={3} />{" "}
        <Text muted>可清除</Text>
      </div>
      <div>
        <Rate aria-label="不可清除评分" defaultValue={3} allowClear={false} />{" "}
        <Text muted>不可清除</Text>
      </div>
    </div>
  );
}
