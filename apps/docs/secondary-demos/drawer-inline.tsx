import { Button, Drawer } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div
      style={{
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        minHeight: 200,
        padding: 16,
        border: "1px dashed var(--mt-border)",
      }}
    >
      <Drawer
        title="容器内抽屉"
        trigger={<Button>在这里打开</Button>}
        container={false}
        modal={false}
        size="60%"
        mask={{ enabled: false }}
      >
        抽屉只占示例容器，不覆盖整个页面。
      </Drawer>
    </div>
  );
}
