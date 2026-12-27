import * as React from "react";
import { Switch } from "@bixlab/mtone";
import { BlockEditor, type BlockEditorInput } from "@bixlab/mtone-blockeditor";
import "@bixlab/mtone/styles.css";
import "@bixlab/mtone-blockeditor/styles.css";

const richerContent: readonly BlockEditorInput[] = [
  {
    type: "heading",
    props: { level: 3 },
    content: "提交前检查",
  },
  {
    type: "paragraph",
    content: [
      { type: "text", text: "运行 ", styles: {} },
      { type: "text", text: "npm run build", styles: { code: true } },
      {
        type: "text",
        text: "，并核对发布清单。",
        styles: { textColor: "blue", backgroundColor: "teal" },
      },
    ],
  },
  {
    type: "table",
    content: {
      type: "tableContent",
      headerRows: 1,
      rows: [{ cells: ["检查项", "状态"] }, { cells: ["文档", "已更新"] }],
    },
  },
  {
    type: "codeBlock",
    props: { language: "typescript" },
    content: "const release = { ready: true };\nconsole.log(release);",
  },
  { type: "divider" },
  {
    type: "toggleListItem",
    content: "展开发布记录",
    children: [{ type: "paragraph", content: "文档与构建产物已经核对。" }],
  },
  {
    type: "callout",
    props: { tone: "tip" },
    content: "正式发布前，从干净项目安装一次。",
  },
];

export default function BlockEditorFormatsExample({
  flowImage = "https://xingjianxu.github.io/mtone/block-editor-media/publish-flow.svg",
}: { flowImage?: string } = {}) {
  const [readOnly, setReadOnly] = React.useState(false);
  return (
    <div style={{ inlineSize: "100%", display: "grid", gap: 10 }}>
      <Switch label="仅阅读" checked={readOnly} onCheckedChange={setReadOnly} />
      <BlockEditor
        label="格式示例正文"
        initialContent={[
          ...richerContent,
          {
            type: "image",
            props: {
              url: flowImage,
              alt: "草稿、审核、发布的流程图",
              caption: "发布流程",
            },
          },
        ]}
        readOnly={readOnly}
      />
    </div>
  );
}
