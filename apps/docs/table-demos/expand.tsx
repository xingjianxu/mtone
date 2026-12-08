import { useState } from "react";
import { DataTable, RadioGroup } from "../../../packages/mtone/src";
import type { DataTableColumn } from "../../../packages/mtone/src";

type Row = {
  key: number;
  title: string;
  category: string;
  score: number;
};
const initial: Row[] = Array.from({ length: 18 }, (_, i) => ({
  key: i + 1,
  title: ["组件规范", "研究笔记", "阅读清单", "会议记录"][i % 4] + ` ${i + 1}`,
  category: ["设计", "研究", "阅读"][i % 3],
  score: 60 + ((i * 7) % 40),
}));
const basic: DataTableColumn<Row>[] = [
  { key: "title", title: "标题", dataIndex: "title", width: 240 },
  { key: "category", title: "分类", dataIndex: "category", width: 140 },
  { key: "score", title: "完成度", dataIndex: "score", width: 120 },
];
export default function Demo() {
  const [mode, setMode] = useState<"collapsed" | "expanded" | "always">(
    "collapsed",
  );

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <RadioGroup
        label="详情显示"
        variant="segmented"
        value={mode}
        onValueChange={(value) => setMode(value as typeof mode)}
        options={[
          { value: "collapsed", label: "默认收起" },
          { value: "expanded", label: "默认展开" },
          { value: "always", label: "始终展开" },
        ]}
      />
      <DataTable
        key={mode}
        dataSource={initial.slice(0, 3)}
        columns={basic}
        expandable={{
          defaultExpandAllRows: mode === "expanded",
          alwaysExpandRows: mode === "always",
          showExpandAll: true,
          rowExpandable: (row) => row.key !== 3,
          expandedRowRender: (row) => (
            <DataTable
              dataSource={[{ ...row, title: `${row.title} · 子记录` }]}
              columns={basic}
              size="small"
            />
          ),
        }}
      />
    </div>
  );
}
