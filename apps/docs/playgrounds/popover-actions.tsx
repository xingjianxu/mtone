import { useState } from "react";
import {
  Button,
  Popover,
  type PopoverProps,
} from "../../../packages/mtone/src";

export default function Demo({
  withTitle = true,
  width = 0,
  ...props
}: Pick<PopoverProps, "side" | "align" | "unstyled"> & {
  withTitle?: boolean;
  width?: number;
} = {}) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  return (
    <div>
      <Popover
        {...props}
        open={open}
        onOpenChange={setOpen}
        width={width || undefined}
        title={withTitle ? "项目详情" : undefined}
        label="项目详情"
        trigger={<Button>打开示例</Button>}
        content={
          <div>
            <p>将当前项目置顶，方便再次打开。</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <Button onClick={() => setOpen(false)}>取消</Button>
              <Button
                variant="solid"
                onClick={() => {
                  setPinned((wasPinned) => !wasPinned);
                  setOpen(false);
                }}
              >
                {pinned ? "取消置顶" : "置顶"}
              </Button>
            </div>
          </div>
        }
      />
      <p role="status">{pinned ? "项目已置顶" : "项目未置顶"}</p>
    </div>
  );
}
