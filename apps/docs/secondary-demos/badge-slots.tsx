import { Badge, Card } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "start", paddingInline: 6 }}>
      <Badge count={5} color="#ddecff" textColor="#183a67" styles={{ indicator: { borderRadius: 4 }, content: { fontWeight: 700 } }} />
      <Badge.Ribbon label="进阶" color="#7452ad" textColor="white" styles={{ content: { letterSpacing: 2 } }}>
        <Card title="自定义外观">独立控制飘带文字样式。</Card>
      </Badge.Ribbon>
    </div>
  );
}
