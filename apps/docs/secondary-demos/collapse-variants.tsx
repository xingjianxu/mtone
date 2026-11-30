import { Collapse } from "../../../packages/mtone/src";

export default function Demo() {
  const variants = ["bordered", "borderless", "ghost"] as const;
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {variants.map((variant) => (
        <Collapse
          key={variant}
          aria-label={variant}
          variant={variant}
          defaultValue={["first"]}
          items={[
            {
              value: "first",
              label: {
                bordered: "有边框",
                borderless: "无外框",
                ghost: "透明",
              }[variant],
              content: "面板正文",
            },
            { value: "second", label: "第二项", content: "可独立展开。" },
          ]}
        />
      ))}
    </div>
  );
}
