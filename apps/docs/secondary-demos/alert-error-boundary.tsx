import { useState } from "react";
import { Alert, Button } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

function Preview({ failed }: { failed: boolean }) {
  if (failed) throw new Error("演示错误");
  return <p>预览正常显示。</p>;
}

export default function Demo() {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "flex", gap: 8 }}>
        <Button onClick={() => setFailed(true)}>模拟错误</Button>
        <Button
          onClick={() => {
            setFailed(false);
            setAttempt((value) => value + 1);
          }}
        >
          重试
        </Button>
      </div>
      <Alert.ErrorBoundary
        resetKey={attempt}
        title="无法显示预览"
        description="点击重试恢复预览。"
      >
        <Preview failed={failed} />
      </Alert.ErrorBoundary>
    </div>
  );
}
