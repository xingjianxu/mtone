import { Rate, Text } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "var(--mt-space-8)",
      }}
    >
      <Rate aria-label="平均评分" readOnly value={4.5} allowHalf />
      <Text muted>4.5 / 5</Text>
    </div>
  );
}
