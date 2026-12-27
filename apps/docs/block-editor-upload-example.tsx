import * as React from "react";
import { BlockEditor } from "@bixlab/mtone-blockeditor";
import "@bixlab/mtone/styles.css";
import "@bixlab/mtone-blockeditor/styles.css";
import { uploadSample } from "./block-editor-demo-upload";

export default function BlockEditorUploadExample({
  mediaBase = "https://xingjianxu.github.io/mtone/block-editor-media/",
}: { mediaBase?: string } = {}) {
  return (
    <div style={{ inlineSize: "100%", display: "grid", gap: 10 }}>
      <p>
        可粘贴截图、将文件拖进正文，也可通过 /
        打开上传面板。本示例只显示本站资源，不会发送本地文件。
      </p>
      <BlockEditor
        label="上传示例正文"
        initialContent={[
          {
            type: "paragraph",
            content: "在这里粘贴截图、拖入文件，或输入 / 来添加文件。",
          },
        ]}
        uploadFile={(file) => uploadSample(file, mediaBase)}
      />
    </div>
  );
}
