import { useState } from "react";
import { Button, Result } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [retried, setRetried] = useState(false);
  return (
    <Result
      status={retried ? "success" : "error"}
      title={retried ? "提交成功" : "提交失败"}
      subTitle={retried ? "修改已保存。" : "检查下方问题，修改后可重新提交。"}
      extra={
        <Button onClick={() => setRetried(!retried)}>
          {retried ? "重置示例" : "重新提交"}
        </Button>
      }
    >
      {!retried && (
        <ul>
          <li>提交标题不能为空。</li>
          <li>请上传一个有效的文件。</li>
        </ul>
      )}
    </Result>
  );
}
