import { Timeline } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Timeline
      mode="alternate"
      items={[
        { time: "09:00", title: "初始化项目" },
        { time: "09:30", title: "完成设计", content: "两侧交替展示" },
        {
          time: "10:30",
          title: "完成测试",
          placement: "end",
          content: "单项指定结束侧",
        },
      ]}
    />
  );
}
