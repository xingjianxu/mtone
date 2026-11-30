import { Accordion } from "../../../packages/mtone/src";

const items = [
  {
    value: "one",
    label: "标题与内容",
    content: "可将外观设为分组线、透明、填充、连框或独立卡片。",
  },
  {
    value: "two",
    label: "分组详情",
    content: "每个面板都使用相同的交互与主题变量。",
  },
];

export default function Demo() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
        gap: "var(--mt-space-16)",
      }}
    >
      <Accordion
        defaultValue={["one"]}
        variant="ghost"
        size="sm"
        items={items}
      />
      <Accordion
        defaultValue={["one"]}
        variant="filled"
        size="md"
        items={items}
      />
      <Accordion
        defaultValue={["one"]}
        variant="separated"
        size="lg"
        radius={8}
        items={items}
      />
    </div>
  );
}
