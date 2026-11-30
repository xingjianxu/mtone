import { Button, Result } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <Result
      status="500"
      headingLevel={3}
      title="服务暂时不可用"
      subTitle="请稍后再试，或联系支持团队。"
      extra={<Button>返回首页</Button>}
    />
  );
}
