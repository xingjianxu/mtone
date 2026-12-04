import React, { useState } from "react";
import { Button, ScrollLayout, Switch } from "../../../packages/mtone/src";
import { demoCode, flag, playground } from "../playgrounds/frame";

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

function Preview({
  hasHeader, hasFooter, bordered, headerDivider, footerDivider,
}: Record<"hasHeader" | "hasFooter" | "bordered" | "headerDivider" | "footerDivider", boolean>) {
  const [saved, setSaved] = useState(false);
  return (
      <ScrollLayout
        role="group"
        aria-label="通知面板"
        style={{ blockSize: 300 }}
        bordered={bordered}
        divider={{ header: headerDivider, footer: footerDivider }}
        header={hasHeader && (
          <div style={bar}><strong>通知设置</strong></div>
        )}
        footer={hasFooter && (
          <div style={bar}>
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
  );
}

export default playground("ScrollLayout", {
  hasHeader: flag("显示头部", true),
  hasFooter: flag("显示底部", true),
  bordered: flag("显示外框", true),
  headerDivider: { ...flag("头部分隔线", true), disabled: (values) => values.hasHeader === false },
  footerDivider: { ...flag("底部分隔线", true), disabled: (values) => values.hasFooter === false },
}, (values) => <Preview {...values} />, {
  code: ({ hasHeader, hasFooter, bordered, headerDivider, footerDivider }) => demoCode(
    ["ScrollLayout"],
    [
      "return (",
      "  <ScrollLayout",
      "    style={{ blockSize: 300 }}",
      ...(bordered ? [] : ["    bordered={false}"]),
      ...(headerDivider && footerDivider ? [] : [`    divider={{ header: ${headerDivider}, footer: ${footerDivider} }}`]),
      ...(hasHeader ? ["    header={<strong>通知设置</strong>}"] : []),
      ...(hasFooter ? ['    footer={<button type="button">保存设置</button>}'] : []),
      '    contentProps={{ role: "region", "aria-label": "通知列表", tabIndex: 0 }}',
      "  >",
      "    {Array.from({ length: 12 }, (_, i) => <p key={i}>通知 {i + 1}</p>)}",
      "  </ScrollLayout>",
      ");",
    ].join("\n"),
    "@bixlab/mtone",
    'import "@bixlab/mtone/styles.css";',
  ),
});
