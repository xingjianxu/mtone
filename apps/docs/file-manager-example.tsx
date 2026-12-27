import { FileManager, type FileManagerEntry } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const entries: FileManagerEntry[] = [
  { id: "docs", parentId: null, kind: "folder", name: "项目文档" },
  {
    id: "roadmap",
    parentId: null,
    kind: "file",
    name: "项目计划.pdf",
    size: 1264844,
  },
  {
    id: "draft",
    parentId: "docs",
    kind: "file",
    name: "发布草案.md",
    size: 720,
  },
];

export function FileManagerExample({
  compact = false,
}: { compact?: boolean } = {}) {
  return (
    <FileManager
      rootLabel="项目资料"
      entries={entries}
      allowedViews={compact ? ["list"] : undefined}
    />
  );
}

export default FileManagerExample;
