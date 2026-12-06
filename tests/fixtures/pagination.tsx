import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { DataList, DataTable, MtoneProvider, Pagination, type PaginationSize } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const rows = Array.from({ length: 70 }, (_, index) => ({
  key: index + 1,
  name: `Record ${index + 1}`,
}));

function Fixture() {
  const [page, setPage] = useState(4);
  const [size, setSize] = useState<PaginationSize>();
  return (
    <MtoneProvider locale="en" theme="light">
      <select aria-label="Fixture size" value={size ?? ""} onChange={(event) => {
        const value = event.target.value;
        setSize(value === "sm" || value === "md" || value === "lg" ? value : undefined);
      }}>
        <option value="">Default</option>
        <option value="sm">Small</option>
        <option value="md">Medium</option>
        <option value="lg">Large</option>
      </select>
      <section data-testid="standalone" style={{ width: 740 }}>
        <Pagination size={size} page={page} pageSize={10} total={70} onPageChange={setPage} />
      </section>
      <section data-testid="table" style={{ width: 740 }}>
        <DataTable dataSource={rows} columns={[{ key: "name", dataIndex: "name", title: "Name" }]}
          pagination={{ size, defaultCurrent: 4, defaultPageSize: 10, showSizeChanger: true, showQuickJumper: true }} />
      </section>
      <section data-testid="list" style={{ width: 740 }}>
        <DataList items={rows} getKey={(row) => row.key}
          renderItem={(row) => <span>{row.name}</span>} pagination={{ size, pageSize: 10 }} />
      </section>
    </MtoneProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
