import { useId, useState } from "react";
import { Button, Dialog, Input } from "../../../packages/mtone/src";

export default function Demo({
  title = "编辑文档",
  modal = true,
  description = true,
  footer = true,
}: {
  title?: string;
  modal?: boolean;
  description?: boolean;
  footer?: boolean;
} = {}) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("项目文档");
  const id = useId();

  return (
    <div>
      <Dialog
        title={title}
        modal={modal}
        description={description ? "修改项目文档信息。" : undefined}
        trigger={<Button>打开示例</Button>}
        open={open}
        onOpenChange={setOpen}
        footer={
          footer ? (
            <>
              <Button onClick={() => setOpen(false)}>取消</Button>
              <Button variant="solid" tone="accent" type="submit" form={id}>
                保存
              </Button>
            </>
          ) : undefined
        }
      >
        <form
          id={id}
          onSubmit={(event) => {
            event.preventDefault();
            const name = String(
              new FormData(event.currentTarget).get("name"),
            ).trim();
            if (!name) return;
            setSaved(name);
            setOpen(false);
          }}
        >
          <Input
            aria-label="文档名称"
            name="name"
            defaultValue={saved}
            required
          />
          {!footer && (
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <Button onClick={() => setOpen(false)}>取消</Button>
              <Button variant="solid" tone="accent" type="submit">
                保存
              </Button>
            </div>
          )}
        </form>
      </Dialog>
      <p role="status">当前名称 {saved}</p>
    </div>
  );
}
