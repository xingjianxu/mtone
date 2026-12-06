import { useState } from "react";
import { Button, DataTable } from "../../../packages/mtone/src";

const tasks = Array.from({ length: 42 }, (_, index) => ({
  key: index + 1,
  title: ["设计规范", "审核记录", "测试用例"][index % 3] + ` ${index + 1}`,
  status: index % 2 ? "已完成" : "进行中",
}));

export default function CompactPagination() {
  const [narrow, setNarrow] = useState(false);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%", justifyItems: "start" }}>
      <Button toggle pressed={narrow} onPressedChange={setNarrow}>窄容器</Button>
      <div style={{ width: narrow ? 234 : 670, maxWidth: "100%" }}>
        <DataTable
          dataSource={tasks}
          columns={[
            { title: "任务", key: "title", dataIndex: "title" },
            { title: "状态", key: "status", dataIndex: "status" },
          ]}
          pagination={{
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
