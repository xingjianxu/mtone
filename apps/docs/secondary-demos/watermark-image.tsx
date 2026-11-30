import { useState } from "react";
import { Button, Watermark } from "../../../packages/mtone/src";

const logo =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 36"><rect x="2" y="3" width="92" height="30" rx="7" fill="#41659e" fill-opacity=".16"/><path d="M14 26V10l8 9 8-9v16m9 0V10m-5 0h10" fill="none" stroke="#41659e" stroke-width="2" stroke-opacity=".6"/><path d="M54 14h30m-30 8h23" stroke="#41659e" stroke-width="2" stroke-opacity=".5"/></svg>',
  );

export default function Demo() {
  const [broken, setBroken] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <Watermark
      image={broken ? "data:image/png;base64,AA==" : logo}
      content="图片不可用"
      width={96}
      height={36}
      gap={[44, 28]}
      onImageError={() => setFailed(true)}
    >
      <article
        style={{ minHeight: 200, padding: 24, background: "var(--mt-subtle)" }}
      >
        <Button
          onClick={() => {
            setFailed(false);
            setBroken(!broken);
          }}
        >
          {broken ? "恢复图片水印" : "模拟图片加载失败"}
        </Button>
        {failed && <p role="status">已改用文字水印</p>}
      </article>
    </Watermark>
  );
}
