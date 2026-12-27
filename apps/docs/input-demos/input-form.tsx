import React, { useState } from "react";
import { Button, Input, Form } from "../../../packages/mtone/src";

export default function Demo() {
  const [result, setResult] = useState("尚未提交");
  return (
    <Form
      initialValues={{ name: "" }}
      onFinish={({ name }) => setResult(`已提交 ${String(name)}`)}
      onFinishFailed={() => setResult("请填写名称")}
      onReset={() => setResult("已重置")}
    >
      <Form.Item name="name" label="名称" required>
        <Input placeholder="必填名称" allowClear />
      </Form.Item>
      <div style={{ display: "flex", gap: 8 }}>
        <Button type="submit" variant="solid">保存</Button>
        <Button type="reset">重置</Button>
      </div>
      <p role="status">{result}</p>
    </Form>
  );
}
