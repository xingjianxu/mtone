import { useState } from "react";
import { Carousel, RadioGroup } from "../../../packages/mtone/src";

export default function Demo() {
  const [placement, setPlacement] = useState<
    "top" | "bottom" | "start" | "end"
  >("bottom");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <RadioGroup
        label="指示器位置"
        variant="segmented"
        value={placement}
        onValueChange={(value) => setPlacement(value as typeof placement)}
        options={[
          { value: "top", label: "上" },
          { value: "bottom", label: "下" },
          { value: "start", label: "起始侧" },
          { value: "end", label: "末尾侧" },
        ]}
      />
      <Carousel aria-label="位置示例" dotPlacement={placement}>
        {["最近浏览", "本周推荐", "团队动态"].map((item, index) => (
          <article
            key={item}
            style={{
              display: "grid",
              placeItems: "center",
              minHeight: 132,
              padding: 28,
              fontWeight: 600,
              background: index % 2 ? "var(--mt-hover)" : "var(--mt-subtle)",
            }}
          >
            {item}
          </article>
        ))}
      </Carousel>
    </div>
  );
}
