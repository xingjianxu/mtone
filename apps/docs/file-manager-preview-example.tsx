import { FileManager, Typography, type FileManagerEntry } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const entries: FileManagerEntry[] = [
  {
    id: "release",
    parentId: null,
    kind: "file",
    name: "发布记录.txt",
    size: 120,
  },
  {
    id: "notes",
    parentId: null,
    kind: "file",
    name: "会议纪要.txt",
    size: 280,
  },
];
const contents: Record<string, string> = {
  release: "新版加入文件预览。发布前请核对文档目录、示例代码和迁移说明。",
  notes: "本周整理项目文档。后续由设计组补充验收清单。",
};

export default function FileManagerPreviewExample() {
  return (
    <FileManager
      rootLabel="团队文档"
      entries={entries}
      renderPreview={(entry) => (
        <Typography.Paragraph>{contents[entry.id]}</Typography.Paragraph>
      )}
    />
  );
}
