import { useState, type Key } from "react";
import { Archive, FolderInput, Trash2 } from "lucide-react";
import {
  ActionBar,
  Button,
  DataTable,
  Tooltip,
  TooltipProvider,
  type ActionBarProps,
} from "../../../packages/mtone/src";

const documents = [
  { id: "design", name: "设计规范", owner: "张琳" },
  { id: "roadmap", name: "产品路线图", owner: "陈雨" },
  { id: "launch", name: "发布清单", owner: "周明" },
];

export type ActionBarUsageProps = Omit<ActionBarProps, "open" | "onClose"> & {
  icons?: boolean;
};

export default function Demo({
  icons = false,
  ...barProps
}: ActionBarUsageProps = {}) {
  const [selected, setSelected] = useState<Key[]>([]);
  const [activity, setActivity] = useState("");
  const actions = [
    { label: "移动", icon: FolderInput, tone: "neutral" },
    { label: "归档", icon: Archive, tone: "neutral" },
    { label: "删除", icon: Trash2, tone: "danger" },
  ] as const;
  return (
    <div style={barProps.positionWithin === "container" ? { position: "relative", paddingBottom: 128 } : undefined}>
      <DataTable
        data={documents}
        rowKey="id"
        pagination={false}
        columns={[
          { title: "文档", dataIndex: "name" },
          { title: "负责人", dataIndex: "owner" },
        ]}
        rowSelection={{ selectedRowKeys: selected, onChange: setSelected }}
      />
      <ActionBar
        {...barProps}
        open={selected.length > 0}
        onClose={() => setSelected([])}
        aria-label="文档批量操作"
      >
        <span role="status">已选 {selected.length} 项</span>
        <ActionBar.Divider />
        <TooltipProvider delay={250} closeDelay={100}>
          {actions.map(({ label, icon: Icon, tone }) => {
            const button = (
              <Button
                key={label}
                size="sm"
                variant="ghost"
                tone={tone}
                iconOnly={icons}
                aria-label={icons ? label : undefined}
                onClick={() => {
                  setActivity(
                    `已执行「${label}」：${selected.length} 项（示例）`,
                  );
                  setSelected([]);
                }}
              >
                {icons ? <Icon size={16} aria-hidden="true" /> : label}
              </Button>
            );
            return icons ? (
              <Tooltip key={label} content={label}>
                {button}
              </Tooltip>
            ) : (
              button
            );
          })}
        </TooltipProvider>
        <ActionBar.CloseButton aria-label="清空文档选择" />
      </ActionBar>
      {activity && <output>{activity}</output>}
    </div>
  );
}
