import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { DataList, DataTable, MtoneProvider, Pagination } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const rows = Array.from({ length: 70 }, (_, index) => ({
  key: index + 1,
  name: `Record ${index + 1}`,
}));

function Fixture() {
  const [page, setPage] = useState(4);
  return (
    <MtoneProvider locale="en" theme="light">
      <section data-testid="standalone" style={{ width: 670 }}>
        <Pagination page={page} pageSize={10} total={70} onPageChange={setPage} />
      </section>
      <section data-testid="table" style={{ width: 670 }}>
        <DataTable dataSource={rows} columns={[{ key: "name", dataIndex: "name", title: "Name" }]}
          pagination={{ defaultCurrent: 4, defaultPageSize: 10, showSizeChanger: true, showQuickJumper: true }} />
      </section>
      <section data-testid="list" style={{ width: 234 }}>
        <DataList items={rows} getKey={(row) => row.key}
          renderItem={(row) => <span>{row.name}</span>} pagination={{ pageSize: 10 }} />
      </section>
    </MtoneProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
