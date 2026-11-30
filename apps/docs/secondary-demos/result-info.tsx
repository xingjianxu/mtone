import { Button, Result } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <Result
      status="info"
      title="审核中"
      subTitle="审核通过后，系统会发出通知。"
      extra={<Button>查看进度</Button>}
    />
  );
}
