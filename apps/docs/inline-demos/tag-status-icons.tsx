import { CircleCheck, Clock3, FileText, Minus, XCircle } from "lucide-react";
import { Tag } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Tag tone="success" icon={<CircleCheck size={12} />}>
        完成
      </Tag>
      <Tag tone="processing" icon={<Clock3 size="1em" />}>
        处理中
      </Tag>
      <Tag tone="error" icon={<XCircle size={12} />}>
        失败
      </Tag>
      <Tag tone="warning">需处理</Tag>
      <Tag
        tone="info"
        icon={<FileText size={12} />}
        closable
        closeIcon={<Minus size={12} />}
        closeLabel="移除说明标签"
      >
        说明
      </Tag>
    </div>
  );
}
