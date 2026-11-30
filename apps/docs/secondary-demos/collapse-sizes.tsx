import { Collapse } from "../../../packages/mtone/src";

export default function Demo() {
  const sizes = ["sm", "md", "lg"] as const;
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {sizes.map((size) => (
        <Collapse
          key={size}
          size={size}
          items={[{ value: size, label: size, content: "折叠面板内容" }]}
        />
      ))}
    </div>
  );
}
