import { useState } from "react";
import { Folder, Minus, Plus } from "lucide-react";
import { Collapse, Button } from "../../../packages/mtone/src";

export default function Demo() {
  const [count, setCount] = useState(0);
  return (
    <Collapse
      indicatorPlacement="end"
      renderIndicator={({ open }) =>
        open ? <Minus size={16} /> : <Plus size={16} />
      }
      items={[
        {
          value: "activity",
          label: "活动记录",
          icon: <Folder size={16} />,
          trigger: "icon",
          extra: (
            <Button size="sm" onClick={() => setCount(count + 1)}>
              刷新 {count}
            </Button>
          ),
          content: "只点右侧加减图标才展开。",
        },
        {
          value: "plain",
          label: "不显示箭头",
          showIndicator: false,
          content: "整行标题仍可切换。",
        },
        {
          value: "disabled",
          label: "暂不可用",
          disabled: true,
          content: "这项禁止交互。",
        },
      ]}
    />
  );
}
