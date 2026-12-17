import React from "react";
import { createRoot } from "react-dom/client";
import { DataTable, Button, MtoneProvider } from "../../packages/mtone/src";
import type { DataTableColumn, DataTableRef } from "../../packages/mtone/src";
import ToolbarTable from "../../apps/docs/inline-demos/toolbar-table";
import RemoteTableSearch from "../../apps/docs/table-demos/remote-search";
import { DataTableExample } from "../../apps/docs/table-example";
import "../../packages/mtone/dist/styles.css";
type Row = {
  key: number;
  name: string;
  city: string;
  age: number;
  children?: Row[];
};
const rows: Row[] = Array.from({ length: 24 }, (_, i) => ({
  key: i,
  name: `Person ${i}`,
  city: i % 2 ? "Paris" : "London",
  age: 20 + i,
}));
const columns: DataTableColumn<Row>[] = [
  { key: "name", title: "Name", dataIndex: "name", width: 180 },
  { key: "city", title: "City", dataIndex: "city", width: 180 },
  { key: "age", title: "Age", dataIndex: "age", width: 100 },
];
function Demo() {
  const [selection, setSelection] = React.useState<React.Key[]>([]),
    [treeSelection, setTreeSelection] = React.useState<React.Key[]>([]),
    [radio, setRadio] = React.useState(false);
  const virtual = React.useRef<DataTableRef>(null);
  return (
    <MtoneProvider locale="en">
      <main
        style={{
          maxWidth: 900,
          minWidth: 0,
          margin: "auto",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 24,
        }}
      >
        <section data-testid="fixed">
          <h2>Fixed columns, header and summary</h2>
          <DataTable
            dataSource={rows}
            bordered
            scroll={{ x: 1100, y: 230 }}
            columns={[
              { ...columns[0], fixed: "left" },
              { ...columns[1], width: 400 },
              { ...columns[2], width: 400 },
              {
                key: "action",
                title: "Action",
                width: 120,
                fixed: "right",
                render: (_, row) => <span>Open {row.key}</span>,
              },
            ]}
            summary={(data) => (
              <DataTable.Summary fixed>
                <DataTable.Summary.Row>
                  <DataTable.Summary.Cell index={0}>Total</DataTable.Summary.Cell>
                  <DataTable.Summary.Cell index={1} colSpan={3}>
                    {data.length} records
                  </DataTable.Summary.Cell>
                </DataTable.Summary.Row>
              </DataTable.Summary>
            )}
          />
        </section>
        {(
          [
            "default",
            "radio",
            "actions",
            "fixed",
            "fixed-viewport",
            "empty",
            "intrinsic",
            "explicit",
            "virtual",
          ] as const
        ).map((kind) => (
          <section data-testid={`column-width-${kind}`} key={kind}>
            <DataTable
              dataSource={kind === "empty" ? [] : rows.slice(0, 3)}
              bordered
              columns={
                kind === "explicit"
                  ? [{ ...columns[0], width: undefined }, columns[1], columns[2]]
                  : kind === "intrinsic"
                    ? [{ ...columns[0], width: 1050 }, columns[1], columns[2]]
                    : columns
              }
              rowSelection={{
                type: kind === "radio" ? "radio" : "checkbox",
                selections: kind === "actions",
                fixed:
                  kind === "fixed" ||
                  kind === "empty" ||
                  kind === "virtual" ||
                  kind === "intrinsic",
                columnWidth: kind === "explicit" ? 88 : undefined,
                columnTitle:
                  kind === "explicit"
                    ? (original) => (
                        <span style={{ display: "inline-flex", gap: 4 }}>
                          {original} Pick
                        </span>
                      )
                    : undefined,
              }}
              scroll={
                kind === "fixed" || kind === "empty" || kind === "virtual"
                  ? { x: 1100, y: 120 }
                  : kind === "fixed-viewport"
                    ? { y: 120 }
                    : kind === "intrinsic"
                      ? { x: "max-content" }
                      : undefined
              }
              virtual={kind === "virtual"}
            />
          </section>
        ))}
        <section data-testid="controls">
          <h2>Filter and selection</h2>
          <Button
            onClick={() => {
              setRadio((v) => !v);
              setSelection([]);
            }}
          >
            Toggle radio
          </Button>
          <Button>Outside filter</Button>
          <output aria-label="Selected keys">{selection.join(",")}</output>
          <DataTable
            dataSource={rows}
            rowSelection={{
              selectedRowKeys: selection,
              onChange: setSelection,
              selections: true,
              type: radio ? "radio" : "checkbox",
              preserveSelectedRowKeys: true,
              getCheckboxProps: (r) => ({ disabled: r.key === 2 }),
            }}
            pagination={{
              defaultPageSize: 4,
              pageSizeOptions: [4, 8],
              showSizeChanger: true,
              showQuickJumper: true,
            }}
            columns={[
              { ...columns[0], sortable: true, filterable: true },
              {
                ...columns[1],
                filters: [
                  { text: "Paris", value: "Paris" },
                  { text: "London", value: "London" },
                ],
                filterSearch: true,
                onFilter: (v, r) => r.city === v,
              },
              columns[2],
            ]}
          />
        </section>
        <section data-testid="tree">
          <h2>Tree and association</h2>
          <output aria-label="Tree selected keys">
            {treeSelection.join(",")}
          </output>
          <DataTable
            dataSource={[
              {
                ...rows[0],
                name: "Parent",
                children: [
                  { ...rows[1], name: "Child one" },
                  { ...rows[2], name: "Child two" },
                ],
              },
              rows[3],
            ]}
            columns={columns}
            rowSelection={{ checkStrictly: false, onChange: setTreeSelection }}
          />
        </section>
        {(["small", "middle", "large"] as const).flatMap(size =>
          ([false, true] as const).map(rtl => (
            <section key={`${size}-${rtl}`} data-testid={`tree-align-${size}-${rtl}`} dir={rtl ? "rtl" : "ltr"}>
              <DataTable
                direction={rtl ? "rtl" : "ltr"}
                size={size}
                dataSource={[{ ...rows[0], name: "Parent", children: [{ ...rows[1], name: "Child one" }] }, rows[2]]}
                columns={columns}
                rowSelection={size === "large" ? undefined : { selections: size === "small" }}
                expandable={{ defaultExpandAllRows: true }}
                scroll={size === "small" ? { x: 700, y: 150 } : undefined}
              />
            </section>
          )),
        )}
        <section data-testid="expanded">
          <h2>Expansion</h2>
          <DataTable
            dataSource={rows.slice(0, 3)}
            columns={columns}
            expandable={{
              showExpandAll: true,
              expandedRowRender: (r) => <p>Details for {r.name}</p>,
              rowExpandable: (r) => r.key !== 2,
            }}
          />
        </section>
        {([false, true] as const).map((virtual) => (
          <section key={String(virtual)} data-testid={`always-expanded-${virtual}`}>
            <DataTable
              virtual={virtual}
              scroll={virtual ? { x: 600, y: 220 } : undefined}
              dataSource={rows.slice(0, 3)}
              columns={[DataTable.EXPAND_COLUMN, ...columns]}
              expandable={{
                alwaysExpandRows: true,
                showExpandAll: true,
                expandRowByClick: true,
                expandedRowRender: (r) => <p>Notes for {r.name}</p>,
                rowExpandable: (r) => r.key !== 2,
              }}
            />
          </section>
        ))}
        <section data-testid="merged">
          <h2>Grouped headers and merged cells</h2>
          <DataTable
            dataSource={rows.slice(0, 4)}
            bordered
            columns={[
              {
                ...columns[0],
                onCell: (_, i) => ({ rowSpan: i === 0 ? 2 : i === 1 ? 0 : 1 }),
              },
              { title: "Details", children: [columns[1], columns[2]] },
            ]}
            summary={(data) => (
              <DataTable.Summary>
                <DataTable.Summary.Row>
                  <DataTable.Summary.Cell index={0} colSpan={2}>
                    Combined total
                  </DataTable.Summary.Cell>
                  <DataTable.Summary.Cell index={2}>
                    {data.reduce((s, r) => s + r.age, 0)}
                  </DataTable.Summary.Cell>
                </DataTable.Summary.Row>
              </DataTable.Summary>
            )}
          />
        </section>
        <section data-testid="virtual">
          <h2>Virtual rows</h2>
          <Button onClick={() => virtual.current?.scrollTo({ key: 500 })}>
            Scroll to 500
          </Button>
          <Button onClick={() => virtual.current?.scrollTo({ top: 0 })}>
            Virtual top
          </Button>
          <DataTable
            ref={virtual}
            virtual
            dataSource={Array.from({ length: 1000 }, (_, i) => ({
              ...rows[i % 24],
              key: i,
              name: `Virtual ${i}`,
            }))}
            columns={[{ ...columns[0], fixed: "left" }, columns[1], columns[2]]}
            scroll={{ x: 700, y: 240 }}
          />
        </section>
        <section data-testid="responsive">
          <h2>Responsive</h2>
          <DataTable
            dataSource={rows.slice(0, 2)}
            columns={[
              columns[0],
              { ...columns[1], responsive: ["lg"] },
              columns[2],
            ]}
          />
        </section>
        <section data-testid="dark">
          <h2>Dark tokens</h2>
          <MtoneProvider
            locale="en"
            tokens={{
              "--mt-bg": "#202020",
              "--mt-fg-text": "#ededed",
              "--mt-muted": "#aaaaaa",
              "--mt-subtle": "#292929",
              "--mt-hover": "#333333",
              "--mt-border": "#444444",
              "--mt-focus": "#a1bbdd",
              "--mt-primary": "#ededed",
            }}
          >
            <DataTable
              dataSource={rows.slice(0, 3)}
              columns={columns}
              rowSelection={{}}
            />
          </MtoneProvider>
        </section>
        {(["left", "center", "right"] as const).flatMap((align) =>
          (["ltr", "rtl"] as const).map((direction) => (
            <section
              key={align + direction}
              data-testid={"selection-" + align + "-" + direction}
            >
              <DataTable
                dataSource={rows.slice(0, 3)}
                columns={columns}
                direction={direction}
                size={align === "right" ? "large" : "small"}
                rowSelection={{ selections: true, align, fixed: true }}
                scroll={{ x: 1100, y: 160 }}
              />
            </section>
          )),
        )}
        <section data-testid="toolbar-query"><ToolbarTable /></section>
        <section data-testid="remote-toolbar-query"><RemoteTableSearch /></section>
        <section data-testid="composition">
          <h2>Editing and drag demos</h2>
          <DataTableExample />
        </section>
      </main>
    </MtoneProvider>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
