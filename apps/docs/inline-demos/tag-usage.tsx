import { Tag } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Tag>常规标签</Tag>
      <Tag href="#/theme/color-presets">链接标签</Tag>
      <Tag href="#/theme/color-presets" disabled>
        禁用链接
      </Tag>
      <Tag tone="coral" closable closeLabel="移除可关闭标签">
        可关闭
      </Tag>
      <Tag closable onClose={(event) => event.preventDefault()}>
        阻止关闭
      </Tag>
    </div>
  );
}
