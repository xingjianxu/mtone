import { useEffect, useRef, useState } from "react";
import { Button, Spin } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = (duration: number) => {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => setLoading(false), duration);
  };
  return <>
    <Button onClick={() => run(120)}>快速请求</Button>{" "}
    <Button onClick={() => run(1400)}>较慢请求</Button>
    <div style={{ minHeight: 48, paddingTop: 8 }}>
      <Spin spinning={loading} delay={300} description="正在同步" />
    </div>
  </>;
}
