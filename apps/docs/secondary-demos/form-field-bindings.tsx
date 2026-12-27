import { useState } from "react";
import {
  Button,
  Cascader,
  DatePicker,
  Form,
  Input,
  TreeSelect,
} from "../../../packages/mtone/src";

export default function Demo() {
  const [result, setResult] = useState("");
  const [entries, setEntries] = useState("");
  return (
    <Form
      initialValues={{ dueDate: "", count: 1, owner: null, region: [] }}
      style={{ display: "grid", gap: 12, width: "100%", maxWidth: 460 }}
      onSubmit={(event) => {
        setEntries(
          JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
        );
      }}
      onFinish={(values) => setResult(JSON.stringify(values))}
      onFinishFailed={() => setResult("请检查必填项。")}
      onReset={() => {
        setResult("");
        setEntries("");
      }}
    >
      <Form.Item name="dueDate" label="交付日期" required>
        <DatePicker panelDate="2026-11-01" />
      </Form.Item>
      <Form.Item name="count" label="数量">
        <Input.Number min={0} step={1} />
      </Form.Item>
      <Form.Item name="owner" label="负责人">
        <TreeSelect
          items={[
            { id: 0, label: "林同学" },
            { id: 1, label: "徐同学" },
          ]}
          allowClear
        />
      </Form.Item>
      <Form.Item name="region" label="地区">
        <Cascader
          options={[
            {
              value: "zhejiang",
              label: "浙江",
              children: [{ value: "hangzhou", label: "杭州" }],
            },
          ]}
          allowClear
        />
      </Form.Item>
      <div style={{ display: "flex", gap: 8 }}>
        <Button type="submit" variant="solid">
          提交示例
        </Button>
        <Button type="reset">重置表单</Button>
      </div>
      {result && (
        <p style={{ overflowWrap: "anywhere" }}>
          托管结果 <output aria-label="托管结果">{result}</output>
        </p>
      )}
      {entries && (
        <p style={{ overflowWrap: "anywhere" }}>
          原生 FormData <output aria-label="原生 FormData">{entries}</output>
        </p>
      )}
    </Form>
  );
}
