import { useState } from "react";
import { Folder, Minus, Plus } from "lucide-react";
import { Accordion, Button } from "../../../packages/mtone/src";

export default function Demo() {
  const [count, setCount] = useState(0);
  return (
    <Accordion
      transitionDuration={260}
      renderIndicator={({ open }) =>
        open ? <Minus size={16} /> : <Plus size={16} />
      }
      items={[
        {
          value: "documents",
          label: (
            <span>
              项目文档{" "}
              <small style={{ color: "var(--mt-muted)" }}>最近更新</small>
            </span>
          ),
          icon: <Folder size={16} />,
          trigger: "icon",
          extra: (
            <Button size="sm" onClick={() => setCount((value) => value + 1)}>
              更新 {count}
            </Button>
          ),
          content: "只有加减图标控制展开。更新按钮独立工作。",
        },
        {
          value: "team",
          label: "团队信息",
          showIndicator: false,
          content: "隐藏指示器后，仍可用整行标题展开。",
        },
        { value: "archive", label: "归档（禁用）", disabled: true },
      ]}
    />
  );
}
