import { useState } from "react";
import { Button, Drawer } from "../../../packages/mtone/src";

export default function Demo() {
  const [loading, setLoading] = useState(true);
  return (
    <Drawer
      title="账户资料"
      loading={loading}
      trigger={<Button>查看加载状态</Button>}
      extra={
        <Button size="sm" onClick={() => setLoading((v) => !v)}>
          {loading ? "显示内容" : "显示加载状态"}
        </Button>
      }
    >
      <p>这里是异步获取完成后的正文。加载不影响关闭和标题栏操作。</p>
    </Drawer>
  );
}
