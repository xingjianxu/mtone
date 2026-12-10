import { Button, HoverCard } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      <HoverCard
        trigger={<Button>作者预览</Button>}
        title="mtone"
        withArrow
        content={
          <>
            <p style={{ margin: "0 0 8px" }}>
              卡片打开后，可将鼠标移入，也可用 Tab 浏览卡内链接。按 Escape
              返回触发按钮。
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href="#/components/Button">Button 文档</a>
              <a href="#/components/Popover">Popover 文档</a>
            </div>
          </>
        }
      />
    </div>
  );
}
