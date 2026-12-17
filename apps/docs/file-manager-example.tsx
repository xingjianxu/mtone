import { useRef, useState } from "react";
import {
  Button,
  Checkbox,
  FileManager,
  type FileManagerEntry,
} from "../../packages/mtone/src";
import { PlaygroundFrame } from "./playgrounds/toolbar-frame";
import cover from "./block-editor-image.svg";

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
export function FileManagerExample({ compact = false }: { compact?: boolean }) {
  const [entries, setEntries] = useState(initial);
  const [narrow, setNarrow] = useState(false);
  const [gridOnly, setGridOnly] = useState(false);
  const [message, setMessage] = useState("");
  const failures = useRef(new WeakSet<File>());
  if (compact)
    return <FileManager rootLabel="项目资料" entries={initial.slice(0, 4)} />;
  return (
    <PlaygroundFrame
      name="FileManager"
      onReset={() => {
        setNarrow(false);
        setGridOnly(false);
      }}
      start={
        <>
          <Button aria-pressed={narrow} onClick={() => setNarrow((v) => !v)}>
            窄容器演示
          </Button>
          <Checkbox
            checked={gridOnly}
            onCheckedChange={setGridOnly}
            label="仅允许网格视图"
          />
        </>
      }
    >
      <p>示例只在当前页面模拟操作，不向服务器发送文件。</p>
      <div style={{ maxInlineSize: narrow ? 390 : undefined }}>
        <FileManager
          rootLabel="项目资料"
          entries={entries}
          allowedViews={gridOnly ? ["grid"] : undefined}
          renderThumbnail={(item) =>
            item.id === "cover" ? <img src={cover} alt="" /> : undefined
          }
          renderPreview={(item) =>
            item.id === "cover" ? (
              <img src={cover} alt="示例封面" />
            ) : (
              <p>示例未提供此文件的预览内容。</p>
            )
          }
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
          onUpload={(file, { parentId, signal, onProgress }) =>
            new Promise<void>((resolve, reject) => {
              let progress = 0;
              const abort = () => {
                clearInterval(timer);
                signal.removeEventListener("abort", abort);
                reject(new DOMException("Cancelled", "AbortError"));
              };
              const timer = setInterval(() => {
                progress += 25;
                onProgress(progress);
                if (progress >= 100) {
                  clearInterval(timer);
                  signal.removeEventListener("abort", abort);
                  if (
                    file.name.startsWith("retry-") &&
                    !failures.current.has(file)
                  ) {
                    failures.current.add(file);
                    reject(new Error("模拟上传失败，可重试"));
                  } else {
                    setEntries((list) => [
                      ...list,
                      {
                        id: crypto.randomUUID(),
                        parentId,
                        kind: "file",
                        name: file.name,
                        size: file.size,
                        mimeType: file.type,
                      },
                    ]);
                    resolve();
                  }
                }
              }, 180);
              if (signal.aborted) abort();
              else signal.addEventListener("abort", abort, { once: true });
            })
          }
        />
      </div>
      {message && <p role="status">{message}</p>}
    </PlaygroundFrame>
  );
}
