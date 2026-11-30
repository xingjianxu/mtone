import { Rocket } from "lucide-react";
import { Button, Result } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <Result
      status="info"
      title="工作区已准备就绪"
      subTitle="替换默认图标，并调整标题和操作区。"
      icon={<Rocket aria-hidden="true" />}
      styles={{
        icon: { color: "var(--mt-result-info)" },
        title: { fontWeight: 700 },
      }}
      extra={<Button>打开工作区</Button>}
    />
  );
}
