import { useState } from "react";
import { Button, Spin } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [percent, setPercent] = useState(25);
  return <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
    <Button onClick={() => setPercent(value => value >= 100 ? 0 : value + 25)}>增加进度</Button>
    <Spin percent={percent} description={`已处理 ${percent}%`} />
    <Spin percent="auto" description="处理时长未知" />
  </div>;
}
