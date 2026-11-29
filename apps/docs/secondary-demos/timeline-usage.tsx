import { useState } from "react";
import { Button, Timeline } from "../../../packages/mtone/src";

export default function Demo() {
  const [reverse, setReverse] = useState(false);
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <Button toggle pressed={reverse} onPressedChange={setReverse}>
          倒序
        </Button>
      </div>
      <Timeline
        reverse={reverse}
        items={[
          { key: "created", time: "09:00", title: "创建项目" },
          {
            key: "approved",
            time: "10:30",
            title: "审查通过",
            tone: "success",
          },
          {
            key: "testing",
            time: "11:00",
            title: "回归测试中",
            tone: "info",
            loading: true,
          },
        ]}
      />
    </div>
  );
}
