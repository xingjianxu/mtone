import { useId, useState } from "react";
import { Button, Drawer, Input } from "../../../packages/mtone/src";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("");
  const id = useId();
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <Drawer
        title="新建知识库"
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="solid">新建知识库</Button>}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button variant="solid" type="submit" form={id}>
              创建
            </Button>
          </>
        }
      >
        <form
          id={id}
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(
              String(new FormData(event.currentTarget).get("name") ?? ""),
            );
            setOpen(false);
          }}
        >
          <label>
            知识库名称 <Input name="name" required placeholder="请输入名称" />
          </label>
        </form>
      </Drawer>
      {saved && <div role="status">已创建：{saved}</div>}
    </div>
  );
}
