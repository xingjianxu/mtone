import { useState } from "react";
import { Button, FileManager, type FileManagerEntry } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const dates = ["2026-12-10T08:00:00Z", "2026-12-08T08:00:00Z"];
const initial: FileManagerEntry[] = [
  { id: "requirements", parentId: null, kind: "folder", name: "需求文档" },
  { id: "design", parentId: null, kind: "folder", name: "设计稿" },
  {
    id: "plan",
    parentId: null,
    kind: "file",
    name: "项目计划.pdf",
    size: 1264844,
    updatedAt: dates[0],
  },
  {
    id: "budget",
    parentId: null,
    kind: "file",
    name: "预算表.xlsx",
    size: 250880,
    updatedAt: dates[1],
  },
  {
    id: "cover",
    parentId: null,
    kind: "file",
    name: "封面.png",
    size: 524288,
    updatedAt: dates[0],
  },
  {
    id: "draft",
    parentId: "requirements",
    kind: "file",
    name: "需求草案.md",
    size: 720,
    updatedAt: dates[1],
  },
];
export default function FileManagerOperationsExample() {
  const [entries, setEntries] = useState(initial);
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  return (
    <div>
      <Button
        style={{ marginBlockEnd: 8 }}
        onClick={() => {
          setEntries(initial);
          setMessage("");
          setRevision((current) => current + 1);
        }}
      >
        恢复示例数据
      </Button>
      <FileManager
        key={revision}
        rootLabel="项目资料"
        entries={entries}
        onCreateFolder={(name, parentId) =>
          setEntries((list) => [
            ...list,
            { id: crypto.randomUUID(), parentId, kind: "folder", name },
          ])
        }
        onRename={(item, name) =>
          setEntries((list) =>
            list.map((entry) =>
              entry.id === item.id ? { ...entry, name } : entry,
            ),
          )
        }
        onMove={(items, parentId) => {
          const ids = new Set(items.map((x) => x.id));
          setEntries((list) =>
            list.map((entry) =>
              ids.has(entry.id) ? { ...entry, parentId } : entry,
            ),
          );
        }}
        onDelete={(items) => {
          const removed = new Set(items.map((x) => x.id));
          setEntries((list) => {
            let changed = true;
            while (changed) {
              changed = false;
              for (const entry of list)
                if (
                  !removed.has(entry.id) &&
                  entry.parentId !== null &&
                  removed.has(entry.parentId)
                ) {
                  removed.add(entry.id);
                  changed = true;
                }
            }
            return list.filter((entry) => !removed.has(entry.id));
          });
        }}
        onDownload={(items) =>
          setMessage(`模拟下载：${items.map((x) => x.name).join("、")}`)
        }
      />
      {message && <p role="status">{message}</p>}
    </div>
  );
}
