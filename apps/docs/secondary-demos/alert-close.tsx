import { useState } from "react";
import { Alert, Button } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [key, setKey] = useState(0);
  const [closed, setClosed] = useState(false);

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <Alert
        key={key}
        data-testid="alert-animated-close"
        tone="success"
        title="文件已同步"
        style={{ "--mt-motion-fade-duration": "320ms" } as React.CSSProperties}
        closable={{ closeIcon: "知道了", afterClose: () => setClosed(true) }}
      />
      <Alert title="任务仍在运行" closable={{ disabled: true }} />
      <Button
        style={{ justifySelf: "start" }}
        onClick={() => {
          setClosed(false);
          setKey((value) => value + 1);
        }}
      >
        恢复提示
      </Button>
      <span aria-live="polite" data-testid="alert-close-result">{closed && "关闭动画已结束"}</span>
    </div>
  );
}
