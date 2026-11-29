import { Timeline } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Timeline
      mode="end"
      timeWidth="25%"
      variant="filled"
      items={[
        { time: "2026-11-10", title: "开始开发", tone: "primary" },
        { time: "2026-11-16", title: "通过评审", tone: "success" },
        { time: "2026-11-18", title: "公开发布", tone: "coral" },
      ]}
    />
  );
}
