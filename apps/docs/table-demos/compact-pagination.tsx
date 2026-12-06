import { useState } from "react";
import { Button, DataTable, Select, type PaginationSize } from "../../../packages/mtone/src";

const tasks = Array.from({ length: 42 }, (_, index) => ({
  key: index + 1,
  title: ["设计规范", "审核记录", "测试用例"][index % 3] + ` ${index + 1}`,
  status: index % 2 ? "已完成" : "进行中",
}));

export default function CompactPagination() {
  const [narrow, setNarrow] = useState(false);
  const [size, setSize] = useState<PaginationSize>("md");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 8, width: "100%", justifyItems: "start" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Button toggle pressed={narrow} onPressedChange={setNarrow}>窄容器</Button>
        <Select label="分页尺寸" value={size}
          options={["sm", "md", "lg"].map((value) => ({ label: value, value }))}
          onValueChange={(value) => {
            if (value === "sm" || value === "md" || value === "lg") setSize(value);
          }} />
      </div>
      <div style={{ width: narrow ? 234 : 740, maxWidth: "100%" }}>
        <DataTable
          dataSource={tasks}
          columns={[
            { title: "任务", key: "title", dataIndex: "title" },
            { title: "状态", key: "status", dataIndex: "status" },
          ]}
          pagination={{
            size,
            defaultPageSize: 5,
            showSizeChanger: true,
            pageSizeOptions: [5, 10, 20],
            showQuickJumper: true,
          }}
        />
      </div>
    </div>
  );
}
