import { Check, CircleAlert } from "lucide-react";
import { Timeline } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Timeline
      items={[
        {
          time: "09:00",
          title: "版本已构建",
          icon: <Check size={16} />,
          tone: "success",
        },
        {
          time: "10:30",
          title: "发现一条告警",
          icon: <CircleAlert size={16} />,
          tone: "warning",
          rail: "dashed",
          styles: { title: { fontWeight: 700 } },
        },
        {
          time: "11:20",
          title: "等待上线",
          color: "#9471bd",
          variant: "filled",
          content: "这个圆点使用自定义 CSS 颜色。",
        },
      ]}
    />
  );
}
