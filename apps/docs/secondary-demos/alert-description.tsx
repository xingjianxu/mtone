import { Bell } from "lucide-react";
import { Alert } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <Alert
        tone="error"
        data-testid="alert-first-line"
        title="项目提醒"
        description="文档将在下午同步。"
      />
      <Alert
        data-testid="alert-custom-icon"
        style={{ maxInlineSize: 230 }}
        title="这是一个可以折行的长标题，状态图标仍对齐首行"
        icon={<Bell size={18} />}
        description="也可以为提示放置自定义图标。"
      />
      <Alert
        data-testid="alert-body-icon"
        style={
          {
            maxInlineSize: 180,
            "--mt-alert-line-height": "18px",
            "--mt-alert-padding": "4px 8px",
          } as React.CSSProperties
        }
        description="没有标题的紧凑提示，图标对齐正文首行。"
      />
    </div>
  );
}
