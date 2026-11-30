import { useState } from "react";
import { Button, Dialog, Drawer, Watermark } from "../../../packages/mtone/src";

export default function Demo() {
  const [open, setOpen] = useState<"dialog" | "drawer" | "plain" | null>(null);

  return (
    <Watermark content="仅供团队使用" gap={[42, 28]}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          alignItems: "center",
          minHeight: 160,
          padding: 24,
          background: "var(--mt-subtle)",
        }}
      >
        <Button onClick={() => setOpen("dialog")}>打开带水印的对话框</Button>
        <Button onClick={() => setOpen("drawer")}>打开带水印的抽屉</Button>
        <Watermark inherit={false}>
          <Button onClick={() => setOpen("plain")}>
            打开不继承水印的对话框
          </Button>
          <Dialog
            title="无水印预览"
            open={open === "plain"}
            onOpenChange={(isOpen) => !isOpen && setOpen(null)}
          >
            <p>此处不继承外层水印。</p>
          </Dialog>
        </Watermark>
      </div>
      <Dialog
        title="评审详情"
        open={open === "dialog"}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
      >
        <p style={{ minHeight: "110vh" }}>
          对话框在 Portal 中渲染，但仍会显示水印。
        </p>
      </Dialog>
      <Drawer
        title="附件详情"
        open={open === "drawer"}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
      >
        <p>抽屉继承同样的水印内容和配置。</p>
      </Drawer>
    </Watermark>
  );
}
