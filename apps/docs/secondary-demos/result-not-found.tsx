import { Button, Result } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <Result
      status="404"
      headingLevel={3}
      title="未找到页面"
      subTitle="链接可能已失效，或者页面已移动。"
      extra={<Button>返回文档</Button>}
    />
  );
}
