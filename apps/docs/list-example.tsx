import { List, ListItem, Link, Icon } from "../../packages/mtone/src";
import { FileText } from "lucide-react";

export function ListExample({ compact = false }: { compact?: boolean }) {
  return (
    <div className="demo-stack">
      <List aria-label="基础列表">
        <ListItem>设计规范</ListItem>
        <ListItem><Link href="#/components/DataList">数据列表文档</Link></ListItem>
        <ListItem><Icon icon={FileText} /> 项目归档</ListItem>
      </List>
      {!compact && (
        <div>
          <div>有序列表 · 项间距 8px</div>
          <List as="ol" start={3} gap={8} aria-label="有序步骤">
            <ListItem>整理资料</ListItem>
            <li>提交审核</li>
          </List>
        </div>
      )}
    </div>
  );
}
