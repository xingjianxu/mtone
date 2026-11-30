import { Collapse } from "../../../packages/mtone/src";

export default function Demo() {
  const permissions = (
    <Collapse
      variant="borderless"
      headingLevel={4}
      items={[
        { value: "read", label: "读取权限", content: "允许查看内容。" },
        { value: "edit", label: "编辑权限", content: "允许修改内容。" },
      ]}
    />
  );
  return (
    <Collapse
      defaultValue={["workspace"]}
      items={[
        { value: "workspace", label: "工作区权限", content: permissions },
      ]}
    />
  );
}
