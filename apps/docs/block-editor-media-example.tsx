import * as React from "react";
import { Switch } from "@bixlab/mtone";
import { BlockEditor } from "@bixlab/mtone-blockeditor";
import "@bixlab/mtone/styles.css";
import "@bixlab/mtone-blockeditor/styles.css";
import { uploadSample } from "./block-editor-demo-upload";

export default function BlockEditorMediaExample({
  mediaBase = "https://xingjianxu.github.io/mtone/block-editor-media/",
}: { mediaBase?: string } = {}) {
  const [readOnly, setReadOnly] = React.useState(false);
  const asset = (filename: string) => new URL(filename, mediaBase).href;
  return (
    <div style={{ inlineSize: "100%", display: "grid", gap: 10 }}>
      <Switch
        label="媒体只读预览"
        checked={readOnly}
        onCheckedChange={setReadOnly}
      />
      <p>选择本地文件只会预览本站示例资源，不会上传你的文件。</p>
      <BlockEditor
        label="媒体块示例正文"
        uploadFile={(file) => uploadSample(file, mediaBase)}
        initialContent={[
          {
            type: "video",
            props: {
              url: asset("sample.webm"),
              caption: "两秒测试画面",
              width: 75,
            },
          },
          {
            type: "audio",
            props: { url: asset("chime.mp3"), caption: "发布提示音" },
          },
          {
            type: "file",
            props: {
              url: asset("release-notes.txt"),
              name: "发布清单.txt",
              caption: "文本附件",
            },
          },
          { type: "paragraph", content: "在此输入 / 插入更多内容。" },
        ]}
        readOnly={readOnly}
      />
    </div>
  );
}
