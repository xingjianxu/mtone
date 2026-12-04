import React, { useState } from "react";
import { Button, Checkbox, ScrollLayout, Switch } from "../../../packages/mtone/src";
import "@bixlab/mtone/styles.css";

const settings = [
  "站内通知", "邮件摘要", "评论提醒", "项目变更", "每周周报", "截止日期",
  "附件更新", "文档提及", "任务分配", "进度更新", "审阅提醒", "月度报告",
];

const bar: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: 8,
  padding: "8px 12px",
  background: "var(--mt-subtle, #f7f7f5)",
};
const line = "1px solid var(--mt-border, #e9e9e7)";

export default function ScrollLayoutPanel() {
  const [hasHeader, setHeader] = useState(true);
  const [hasFooter, setFooter] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Checkbox checked={hasHeader} onCheckedChange={setHeader}>显示头部</Checkbox>
        <Checkbox checked={hasFooter} onCheckedChange={setFooter}>显示底部</Checkbox>
      </div>
      <ScrollLayout
        role="group"
        aria-label="通知面板"
        style={{ blockSize: 300, border: line, borderRadius: 6 }}
        header={hasHeader && (
          <div style={{ ...bar, borderBlockEnd: line }}><strong>通知设置</strong></div>
        )}
        footer={hasFooter && (
          <div style={{ ...bar, borderBlockStart: line }}>
            <span role="status">{saved ? "已保存" : "未保存"}</span>
            <Button size="sm" tone="accent" variant="solid" onClick={() => setSaved(true)}>保存设置</Button>
          </div>
        )}
        contentProps={{ role: "region", "aria-label": "通知列表", tabIndex: 0 }}
      >
        {settings.map((item, i) => (
          <div key={item} style={{ ...bar, background: "transparent", minHeight: 46, borderBlockEnd: line }}>
            <Switch label={item} defaultChecked={i % 3 === 0} onCheckedChange={() => setSaved(false)} />
          </div>
        ))}
      </ScrollLayout>
    </div>
  );
}
