import { Button, Result } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <Result
      status="success"
      title="提交成功"
      subTitle="你的修改已保存，接下来可以查看发布记录。"
      extra={<Button>查看发布记录</Button>}
    />
  );
}
