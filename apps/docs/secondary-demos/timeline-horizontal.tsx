import { Timeline } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Timeline
      orientation="horizontal"
      mode="alternate"
      items={[
        { time: "周一", title: "启动", content: "确定目标" },
        { time: "周二", title: "研究", content: "对比可行方案" },
        { time: "周三", title: "交付", content: "提供第一版", tone: "primary" },
        {
          time: "周五",
          title: "复盘",
          content: "汇总优化建议",
          tone: "success",
        },
      ]}
    />
  );
}
