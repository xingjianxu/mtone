import { Alert } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <Alert title="新的协作邀请" showIcon={false} />
      <Alert tone="success" title="备份完成" variant="filled" />
      <Alert tone="warning" title="空间即将用完" />
      <Alert tone="error" title="同步失败" variant="filled" />
    </div>
  );
}
