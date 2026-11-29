import { Timeline } from "../../packages/mtone/src";

export function TimelineExample({ compact = false }: { compact?: boolean }) {
  return (
    <Timeline
      mode={compact ? "start" : "alternate"}
      items={[
        {
          time: "09:00",
          title: "创建项目",
          content: "初始化工作区",
          tone: "primary",
        },
        { time: "10:30", title: "代码审查通过", tone: "success" },
        { time: "现在", title: "正在运行测试", loading: true, tone: "info" },
      ]}
    />
  );
}
