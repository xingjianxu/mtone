import { useRef, useState } from "react";
import { Button, FileManager, type FileManagerEntry } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const initial: FileManagerEntry[] = [
  { id: "docs", parentId: null, kind: "folder", name: "项目文档" },
  {
    id: "notes",
    parentId: null,
    kind: "file",
    name: "会议纪要.txt",
    size: 280,
  },
];

export default function FileManagerUploadExample() {
  const [entries, setEntries] = useState(initial);
  const [revision, setRevision] = useState(0);
  const failures = useRef(new WeakSet<File>());
  return (
    <div>
      <Button
        style={{ marginBlockEnd: 8 }}
        onClick={() => {
          failures.current = new WeakSet();
          setEntries(initial);
          setRevision((current) => current + 1);
        }}
      >
        恢复示例数据
      </Button>
      <FileManager
        key={revision}
        rootLabel="项目资料"
        entries={entries}
        onUpload={(file, { parentId, signal, onProgress }) =>
          new Promise<void>((resolve, reject) => {
            let progress = 0;
            const cleanup = () => {
              clearInterval(timer);
              signal.removeEventListener("abort", abort);
            };
            const abort = () => {
              cleanup();
              reject(new DOMException("Cancelled", "AbortError"));
            };
            const timer = setInterval(() => {
              progress += 25;
              onProgress(progress);
              if (progress < 100) return;
              cleanup();
              if (
                file.name.startsWith("retry-") &&
                !failures.current.has(file)
              ) {
                failures.current.add(file);
                reject(new Error("模拟上传失败，可重试"));
                return;
              }
              setEntries((current) => [
                ...current,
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
            }, 180);
            if (signal.aborted) abort();
            else signal.addEventListener("abort", abort, { once: true });
          })
        }
      />
    </div>
  );
}
