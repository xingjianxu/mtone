import { Tag } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {(["blue", "teal", "coral", "magenta"] as const).map((tone) => (
          <Tag key={tone} tone={tone}>
            {tone}
          </Tag>
        ))}
        <Tag color="#895ab1">自定义紫色</Tag>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Tag size="sm" variant="filled" tone="blue">
          浅底 · sm
        </Tag>
        <Tag size="md" variant="outlined" tone="blue">
          描边 · md
        </Tag>
        <Tag size="lg" variant="solid" tone="blue">
          实心 · lg
        </Tag>
      </div>
    </div>
  );
}
