import { useState } from "react";
import { Button, Card, Spin } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [loading, setLoading] = useState(true);
  return <>
    <Button onClick={() => setLoading(value => !value)}>切换加载</Button>
    <Spin spinning={loading} description="正在同步项目">
      <Card><p>这里是受保护的内容。</p><Button>保存</Button></Card>
    </Spin>
  </>;
}
