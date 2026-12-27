import React from "react";
import { Download, Save } from "lucide-react";
import { Button } from "../../../packages/mtone/src";

const sizes = ["sm", "md", "lg"] as const;

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      {sizes.map((size) => (
        <Button key={size} size={size} leftSection={<Save aria-hidden="true" />}>
          保存 {size}
        </Button>
      ))}
      <Button rightSection={<Download aria-hidden="true" />}>下载</Button>
    </div>
  );
}
