import { useEffect, useState } from "react";
import { Button, Spin } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [loading]);
  return <Spin fullscreen spinning={loading} description="正在更新工作区" size="lg">
    <Button onClick={() => setLoading(true)}>开始全屏加载</Button>
  </Spin>;
}
