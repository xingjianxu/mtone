import { useState } from "react";
import {
  Button,
  Checkbox,
  FileManager,
  type FileManagerEntry,
} from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const entries: FileManagerEntry[] = [
  { id: "design", parentId: null, kind: "folder", name: "设计稿" },
  {
    id: "plan",
    parentId: null,
    kind: "file",
    name: "项目计划.pdf",
    size: 1264844,
  },
  {
    id: "draft",
    parentId: "design",
    kind: "file",
    name: "页面草图.png",
    size: 18260,
  },
];

export default function FileManagerViewsExample() {
  const [narrow, setNarrow] = useState(false);
  const [gridOnly, setGridOnly] = useState(false);
  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 8,
          marginBlockEnd: 8,
        }}
      >
        <Button aria-pressed={narrow} onClick={() => setNarrow(!narrow)}>
          窄容器演示
        </Button>
        <Checkbox
          checked={gridOnly}
          onCheckedChange={setGridOnly}
          label="仅允许网格视图"
        />
        <Button
          onClick={() => {
            setNarrow(false);
            setGridOnly(false);
          }}
        >
          重置参数
        </Button>
      </div>
      <div style={{ maxInlineSize: narrow ? 390 : undefined }}>
        <FileManager
          rootLabel="项目资料"
          entries={entries}
          allowedViews={gridOnly ? ["grid"] : undefined}
        />
      </div>
    </div>
  );
}
