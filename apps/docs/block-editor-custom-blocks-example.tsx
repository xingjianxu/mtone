import * as React from "react";
import { createReactBlockSpec } from "@blocknote/react";
import { Button, Dialog, Switch, Tag } from "@bixlab/mtone";
import {
  BlockEditor,
  type BlockEditorImageRenderProps,
  type BlockEditorInput,
  type BlockEditorRef,
} from "@bixlab/mtone-blockeditor";
import "@bixlab/mtone/styles.css";
import "@bixlab/mtone-blockeditor/styles.css";

const blockSpecs = {
  projectCard: createReactBlockSpec(
    { type: "projectCard", propSchema: { projectId: { default: "" } }, content: "inline" },
    {
      render: ({ block, contentRef }) => (
        <section aria-label={`项目 ${block.props.projectId}`}
          style={{ padding: "8px 12px", border: "1px solid var(--mt-border)", borderRadius: 6 }}>
          <Tag>{block.props.projectId}</Tag>
          <div ref={contentRef} style={{ marginTop: 4 }} />
        </section>
      ),
    },
  )(),
};

export default function BlockEditorCustomBlocksExample({
  overviewImage = "https://xingjianxu.github.io/mtone/block-editor-media/publish-flow.svg",
}: { overviewImage?: string } = {}) {
  const editorRef = React.useRef<BlockEditorRef<{}, typeof blockSpecs>>(null);
  const [readOnly, setReadOnly] = React.useState(true);
  const [preview, setPreview] = React.useState<BlockEditorImageRenderProps | null>(null);
  const [initial] = React.useState<readonly BlockEditorInput<{}, typeof blockSpecs>[]>(() => [
    { type: "paragraph", content: "普通段落保留原样；项目卡片是新增块类型。" },
    { type: "projectCard", props: { projectId: "WIKI-01" }, content: "整理文档目录与发布范围。" },
    { type: "image", props: {
      url: overviewImage,
      alt: "发布流程",
      caption: "阅览时点击图片打开应用提供的查看器。",
    } },
  ]);

  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <Switch label="阅览模式" checked={readOnly} onCheckedChange={setReadOnly} />
        <Button disabled={readOnly} onClick={() => {
          const editor = editorRef.current?.getEditor();
          const after = editor?.document.at(-1);
          if (editor && after) editor.insertBlocks([
            { type: "projectCard", props: { projectId: "WIKI-02" }, content: "记录本次变更。" },
          ], after, "after");
        }}>插入项目卡片</Button>
      </div>
      <BlockEditor ref={editorRef} label="自定义块示例正文" readOnly={readOnly}
        initialContent={initial} blockSpecs={blockSpecs}
        renderImage={(image) => (
          <button type="button" aria-label={`查看大图：${image.alt}`}
            style={{ display: "block", maxWidth: "100%", border: 0, padding: 0, background: "transparent", cursor: "zoom-in" }}
            onClick={() => setPreview(image)}>
            <img src={image.src} alt={image.alt} style={{ display: "block", width: "100%", maxWidth: 480 }} />
          </button>
        )}
      />
      <Dialog title="图片查看器" open={preview !== null} onOpenChange={(open) => { if (!open) setPreview(null); }}>
        {preview && <img src={preview.src} alt={preview.alt} style={{ display: "block", maxWidth: "100%" }} />}
      </Dialog>
    </div>
  );
}
