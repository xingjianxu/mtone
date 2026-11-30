import { ArrowLeft } from "lucide-react";
import { Button, Drawer } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Drawer
      title="自定义样式"
      closeButton={{
        position: "start",
        icon: <ArrowLeft size={16} aria-hidden />,
        label: "返回",
      }}
      styles={({ placement }) => ({
        header: { background: "var(--mt-subtle)" },
        body: { padding: placement === "bottom" ? 16 : 24 },
      })}
      renderPanel={(content) => (
        <div style={{ display: "contents" }}>{content}</div>
      )}
      trigger={<Button>自定义关闭键和样式</Button>}
    >
      关闭按钮位于标题的起始侧；标题栏和正文分别定制。
    </Drawer>
  );
}
