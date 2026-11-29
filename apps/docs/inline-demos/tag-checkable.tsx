import { useState } from "react";
import { Bookmark, Star } from "lucide-react";
import { Tag, TagToggleGroup } from "../../../packages/mtone/src";

export default function Demo() {
  const [checked, setChecked] = useState(false);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div>
        <Tag.Checkable
          checked={checked}
          onCheckedChange={setChecked}
          icon={<Bookmark size={12} />}
        >
          收藏
        </Tag.Checkable>
      </div>
      <TagToggleGroup
        aria-label="单选场景"
        selectionMode="single"
        defaultValue={["team"]}
        expandable={false}
        options={[
          { value: "team", label: "团队", icon: <Star size={12} /> },
          { value: "public", label: "公开" },
        ]}
      />
      <TagToggleGroup
        aria-label="多选标签"
        defaultValue={[1]}
        expandable={false}
        options={[
          { value: 1, label: "设计" },
          { value: 2, label: "研发" },
          { value: 3, label: "不可选", disabled: true },
        ]}
      />
    </div>
  );
}
