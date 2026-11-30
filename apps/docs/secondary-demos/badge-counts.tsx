import { Clock } from "lucide-react";
import { Avatar, Badge, Button } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 24 }}>
      <Badge count={5}><Avatar name="林可" /></Badge>
      <Badge count={120} />
      <Badge count={18} max={9} size="lg" tone="blue" />
      <Badge count={0} showZero size="sm" tone="neutral" />
      <Badge dot label="有新消息" offset={{ inline: 3, block: 3 }}><Button>消息</Button></Badge>
      <Badge indicator={<Clock size={14} color="var(--mt-accent-orange)" />} label="稍后处理">
        <Avatar name="陈悦" />
      </Badge>
    </div>
  );
}
