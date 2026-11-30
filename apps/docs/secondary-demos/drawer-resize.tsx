import { useState } from "react";
import { Button, Drawer } from "../../../packages/mtone/src";

export default function Demo() {
  const [pixels, setPixels] = useState(360);
  return (
    <Drawer
      title="调整预览区域"
      size={360}
      resizable={{ min: 240, max: 680, onResize: setPixels }}
      trigger={<Button>打开可调尺寸抽屉</Button>}
    >
      <p role="status">当前宽度：{pixels}px</p>
      <p>拖动内侧边缘，或聚焦边缘后使用方向键调整宽度。</p>
    </Drawer>
  );
}
