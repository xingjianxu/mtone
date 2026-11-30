import { Button, Result } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <Result
      status="403"
      headingLevel={3}
      title="无权访问此页面"
      subTitle="请向工作区管理员申请访问权限。"
      extra={<Button>返回首页</Button>}
    />
  );
}
