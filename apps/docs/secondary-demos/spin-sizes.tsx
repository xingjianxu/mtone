import { Spin } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
    <Spin size="sm" label="小号加载" /><Spin size="md" label="中号加载" /><Spin size="lg" label="大号加载" />
  </div>;
}
