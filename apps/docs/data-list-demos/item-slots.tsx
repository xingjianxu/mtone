import React, { useState } from "react";
import { Button, DataList, Progress, Select, Tag, Text, type DataListItemChildrenDisplay } from "../../../packages/mtone/src";
import { FolderClosed, MoreHorizontal } from "lucide-react";

const projects = [
  { id: "wiki", name: "校园知识库", description: "统一管理团队文档、项目笔记和共享资料。", progress: 70 },
  { id: "archive", name: "归档资料" },
];

export default function DataListItemSlotsDemo() {
  const [compact, setCompact] = useState(false);
  const [childrenDisplay, setChildrenDisplay] = useState<DataListItemChildrenDisplay>("always");
  const [notice, setNotice] = useState("");
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Button size="sm" aria-pressed={compact} onClick={() => setCompact(!compact)}>窄容器预览</Button>
        <Select
          size="sm"
          label="附加内容显示方式"
          value={childrenDisplay}
          options={[
            { value: "always", label: "始终显示" },
            { value: "expanded", label: "默认展开" },
            { value: "collapsed", label: "默认收起" },
          ]}
          onValueChange={(value) => {
            if (value === "always" || value === "expanded" || value === "collapsed") setChildrenDisplay(value);
          }}
        />
      </div>
      <div style={{ maxWidth: compact ? 340 : 760, marginBlock: 12 }}>
        <DataList
          aria-label="项目列表"
          items={projects}
          getKey={(item) => item.id}
          getLabel={(item) => item.name}
          selection={{ defaultSelectedKeys: ["wiki"] }}
          expansion={{
            isExpandable: (item) => item.progress !== undefined,
            renderDetail: () => <Text muted>详情：团队本周已完成 7 个整理任务。</Text>,
          }}
          renderItem={(item) => item.progress === undefined ? (
            <DataList.Item title={item.name} />
          ) : (
            <DataList.Item
              key={childrenDisplay}
              childrenDisplay={childrenDisplay}
              leading={<FolderClosed size={24} aria-hidden="true" />}
              title={item.name}
              description={item.description}
              meta="负责人：徐老师 · 更新于今天 14:20"
              trailing={<><Tag>进行中</Tag><div>4 位成员</div></>}
            >
              <Progress label="整理进度" value={item.progress} showInfo />
            </DataList.Item>
          )}
          renderActions={(item) => (
            <Button
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`查看 ${item.name} 的操作`}
              onClick={() => setNotice(`行操作：${item.name}`)}
            >
              <MoreHorizontal aria-hidden="true" />
            </Button>
          )}
        />
      </div>
      <Text role="status" muted>{notice}</Text>
    </div>
  );
}
