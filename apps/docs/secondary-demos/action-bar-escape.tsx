import { useState } from "react";
import { ActionBar, Button } from "../../../packages/mtone/src";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>
        切换操作栏
      </Button>
      <ActionBar
        open={open}
        closeOnEscape
        onClose={() => setOpen(false)}
        aria-label="快捷键预览"
      >
        <span>
          按 <kbd>Esc</kbd> 或点击关闭按钮
        </span>
        <ActionBar.CloseButton />
      </ActionBar>
    </>
  );
}
