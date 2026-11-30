import { Badge } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
      <Badge.Status status="success">成功</Badge.Status>
      <Badge.Status status="processing">同步中</Badge.Status>
      <Badge.Status status="neutral">未开始</Badge.Status>
      <Badge.Status status="warning">需检查</Badge.Status>
      <Badge.Status status="error">失败</Badge.Status>
      <Badge.Status tone="magenta">主题色</Badge.Status>
      <Badge.Status color="#0790ab">自定义色</Badge.Status>
    </div>
  );
}
