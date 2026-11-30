import { useState } from "react";
import { Button, Tag } from "../../../packages/mtone/src";

export default function TagControlSizes() {
  const [selected, setSelected] = useState({ sm: false, md: true, lg: false });
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <Button size={size} variant="outline">{size}</Button>
          <Tag size={size} sizeScale="control" closable onClose={(event) => event.preventDefault()}>
            表单尺寸
          </Tag>
          <Tag.Checkable size={size} sizeScale="control" checked={selected[size]} onCheckedChange={(checked) => setSelected((previous) => ({ ...previous, [size]: checked }))}>
            可切换
          </Tag.Checkable>
          <Tag size={size}>紧凑</Tag>
        </div>
      ))}
    </div>
  );
}
