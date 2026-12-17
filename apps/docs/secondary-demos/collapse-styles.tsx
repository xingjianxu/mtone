import { Collapse, Input } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Collapse
      defaultValue={["draft"]}
      keepMounted
      styles={{ content: { background: "var(--mt-subtle)" } }}
      items={[
        {
          value: "draft",
          label: "编辑草稿",
          content: <Input aria-label="草稿标题" defaultValue="项目笔记" />,
          styles: { title: { color: "var(--mt-selected-text, var(--mt-fg-text))" } },
        },
      ]}
    />
  );
}
