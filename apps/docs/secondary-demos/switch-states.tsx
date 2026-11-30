import { Check, X } from "lucide-react";
import { Switch } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
      <Switch label="基础开关" defaultChecked />
      <Switch label="关闭文字" onContent="开启" offContent="关闭" />
      <Switch label="图标开关" onContent={<Check size={12} />} offContent={<X size={12} />} defaultChecked />
      <Switch label="正在保存" loading defaultChecked />
      <Switch label="不可编辑" disabled />
    </div>
  );
}
