import React from "react";
import { Button, Dialog, Switch } from "@bixlab/mtone";
import {
  BlockEditor,
  getBlockEditorStats,
  type BlockEditorBlock,
  type BlockEditorInput,
  type BlockEditorRef,
} from "@bixlab/mtone-blockeditor";
import "@bixlab/mtone/styles.css";
import "@bixlab/mtone-blockeditor/styles.css";

const initialContent: readonly BlockEditorInput[] = [
  { type: "heading", props: { level: 1 }, content: "产品发布周记" },
  {
    type: "paragraph",
    content:
      "这里是一篇可直接编辑的文档。输入 / 添加块，或选择正文后调整样式。",
  },
  { type: "heading", props: { level: 2 }, content: "发布前检查" },
  { type: "checkListItem", props: { checked: true }, content: "整理本周变更" },
  {
    type: "checkListItem",
    content: "核对文档和演示",
    children: [{ type: "paragraph", content: "检查对外链接。" }],
  },
  { type: "quote", content: "先把关键信息写清楚。" },
];

export default function BlockEditorExample() {
  const editorRef = React.useRef<BlockEditorRef>(null);
  const [readOnly, setReadOnly] = React.useState(false);
  const [borderless, setBorderless] = React.useState(false);
  const [saved, setSaved] =
    React.useState<readonly BlockEditorInput[]>(initialContent);
  const [copy, setCopy] = React.useState(0);
  const draft = React.useRef<readonly BlockEditorInput[]>(initialContent);
  const [stats, setStats] = React.useState(() =>
    getBlockEditorStats(initialContent),
  );
  const update = (blocks: BlockEditorBlock[]) => {
    draft.current = blocks;
    setStats(getBlockEditorStats(blocks));
  };
  return (
    <div style={{ inlineSize: "100%", display: "grid", gap: 10 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <Switch
          label="只读预览"
          checked={readOnly}
          onCheckedChange={setReadOnly}
        />
        <Switch
          label="无边框"
          checked={borderless}
          onCheckedChange={setBorderless}
        />
        <Button
          type="button"
          onClick={() => {
            setSaved(draft.current);
            setCopy((revision) => revision + 1);
          }}
        >
          保留当前草稿
        </Button>
        <Button
          type="button"
          disabled={readOnly}
          onClick={() => editorRef.current?.focus()}
        >
          聚焦正文
        </Button>
        <Dialog
          title="草稿快照"
          trigger={<Button type="button">打开草稿快照</Button>}
        >
          <BlockEditor
            documentKey={copy}
            initialContent={saved}
            label="草稿正文"
          />
        </Dialog>
      </div>
      <BlockEditor
        ref={editorRef}
        label="发布周记正文"
        initialContent={initialContent}
        onChange={update}
        readOnly={readOnly}
        borderless={borderless}
      />
      <output
        aria-live="off"
        aria-label="文档统计"
        style={{ color: "var(--mt-muted)" }}
      >
        {stats.wordCount} 字 / 词 · {stats.characterCount} 字符 ·{" "}
        {stats.nonWhitespaceCharacterCount} 非空白字符 · {stats.blockCount} 块
      </output>
    </div>
  );
}
