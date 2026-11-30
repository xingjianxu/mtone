import { Button, Result } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <Result
      status="warning"
      title="存储空间不足"
      subTitle="请先删除不用的文件，再重新上传。"
      extra={<Button>管理文件</Button>}
    />
  );
}
