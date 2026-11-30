import { Button, Drawer } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {(
        [
          ["top", "顶部"],
          ["right", "右侧"],
          ["bottom", "底部"],
          ["left", "左侧"],
        ] as const
      ).map(([placement, label]) => (
        <Drawer
          key={placement}
          title={label + "抽屉"}
          placement={placement}
          trigger={<Button>{label}</Button>}
        >
          同一个抽屉可以从任意一侧打开。
        </Drawer>
      ))}
    </div>
  );
}
