import { useLayoutEffect, useRef, useState } from "react";
import { Button, DataTable, Input } from "../../../packages/mtone/src";

type Document = { id: string; title: string };

function TitleCell({
  title,
  save,
}: {
  title: string;
  save: (value: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const returnFocus = useRef(false);
  useLayoutEffect(() => {
    if (editing) field.current?.focus();
    else if (returnFocus.current) trigger.current?.focus();
  }, [editing]);

  const close = () => {
    returnFocus.current = true;
    setEditing(false);
  };

  return editing ? (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const next = String(
          new FormData(event.currentTarget).get("title"),
        ).trim();
        if (!next) {
          field.current?.focus();
          return;
        }
        save(next);
        close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) close();
      }}
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 6,
      }}
    >
      <Input
        ref={field}
        name="title"
        aria-label="文档名称"
        defaultValue={title}
        required
      />
      <Button size="sm" type="submit">
        保存
      </Button>
      <Button size="sm" onClick={close}>
        取消
      </Button>
    </form>
  ) : (
    <Button
      variant="ghost"
      ref={trigger}
      onClick={() => setEditing(true)}
      aria-label={`编辑 ${title}`}
    >
      {title}
    </Button>
  );
}

export default function Demo() {
  const [rows, setRows] = useState<Document[]>([
    { id: "guide", title: "开发指南" },
    { id: "notes", title: "发布笔记" },
  ]);
  return (
    <DataTable
      data={rows}
      rowKey="id"
      columns={[
        {
          title: "文档名称",
          key: "title",
          render: (_, row) => (
            <TitleCell
              title={row.title}
              save={(title) =>
                setRows((previous) =>
                  previous.map((item) =>
                    item.id === row.id ? { ...item, title } : item,
                  ),
                )
              }
            />
          ),
        },
      ]}
    />
  );
}
