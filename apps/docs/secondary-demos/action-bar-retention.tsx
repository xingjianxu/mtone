import { useState } from "react";
import { ActionBar, Button, Input } from "../../../packages/mtone/src";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>
        切换并保留草稿
      </Button>
      <ActionBar
        open={open}
        keepMounted
        onClose={() => setOpen(false)}
        aria-label="草稿预览"
      >
        <Input aria-label="批量备注草稿" placeholder="输入后关闭再打开" />
        <ActionBar.CloseButton />
      </ActionBar>
    </>
  );
}
