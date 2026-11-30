import { useState } from "react";
import { Alert, Button, MtoneProvider } from "@bixlab/mtone";
import { Bell } from "lucide-react";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [read, setRead] = useState(false);
  return (
    <MtoneProvider alert={{ icons: { info: <Bell size={16} /> } }}>
      <Alert
        title={read ? "已标记为已读" : "发现一条未读消息"}
        titleAlign="center"
        description="也可只对齐标题，不改变正文与右侧操作的位置。"
        styles={({ tone }) => ({
          title: { textDecoration: tone === "info" ? "underline" : undefined },
          description: { fontSize: 12 },
        })}
        action={
          <Button
            size="small"
            variant="ghost"
            onClick={() => setRead(true)}
            disabled={read}
          >
            标记已读
          </Button>
        }
      />
    </MtoneProvider>
  );
}
