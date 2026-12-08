import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, expectTypeOf, test, vi } from "vitest";
import { DataTable, Table, type DataTableColumn, type DataTableProps, type DataTableSortOrder, type TableProps } from "../packages/mtone/src";

test("Table renders the supplied native table markup and forwards attributes, events and ref", () => {
  const ref = React.createRef<HTMLTableElement>();
  const clicked = vi.fn();
  const { container } = render(
    <Table ref={ref} id="budget" aria-label="Budget" className="custom-table" onClick={clicked}
      bordered striped highlightOnHover>
      <caption>Quarterly budget</caption>
      <thead><tr><th scope="col">Item</th><th scope="col">Value</th></tr></thead>
      <tbody><tr><th scope="row">Hosting</th><td>42</td></tr></tbody>
      <tfoot><tr><td colSpan={2}>All expenses recorded</td></tr></tfoot>
    </Table>,
  );
  const table = screen.getByRole("table", { name: "Budget" });
  expect(table).toBeInstanceOf(HTMLTableElement);
  expect(table).toBe(ref.current);
  expect(table).toBe(container.firstElementChild);
  expect(table).toHaveAttribute("id", "budget");
  expect(table).toHaveClass("mt-native-table", "custom-table");
  expect(table).toHaveAttribute("data-bordered");
  expect(table).toHaveAttribute("data-striped");
  expect(table).toHaveAttribute("data-highlight-on-hover");
  expect(table.querySelector("caption")).toHaveTextContent("Quarterly budget");
  expect(within(table).getByRole("columnheader", { name: "Item" })).toHaveAttribute("scope", "col");
  expect(within(table).getByRole("rowheader", { name: "Hosting" })).toHaveAttribute("scope", "row");
  expect(within(table).getByRole("cell", { name: "All expenses recorded" })).toHaveAttribute("colspan", "2");
  fireEvent.click(table);
  expect(clicked).toHaveBeenCalledOnce();
});

test("native styling variants are opt-in and advanced APIs belong only to DataTable", () => {
  const { container } = render(<Table><tbody><tr><td>Basic row</td></tr></tbody></Table>);
  const table = container.firstElementChild!;
  for (const flag of ["bordered", "striped", "highlight-on-hover"]) {
    expect(table).not.toHaveAttribute(`data-${flag}`);
  }
  for (const name of ["Column", "ColumnGroup", "Summary", "EXPAND_COLUMN", "SELECTION_COLUMN", "SELECTION_ALL", "SELECTION_INVERT", "SELECTION_NONE"]) {
    expect(Table).not.toHaveProperty(name);
    expect(DataTable).toHaveProperty(name);
  }
  expectTypeOf<TableProps>().toExtend<React.ComponentPropsWithoutRef<"table">>();
  expectTypeOf<DataTableProps<{ key: string }>["columns"]>().toEqualTypeOf<DataTableColumn<{ key: string }>[] | undefined>();
  expectTypeOf<DataTableSortOrder>().toEqualTypeOf<"ascend" | "descend" | null>();
});

test("DataTable toolbar search filters before pagination, composes with column filters and clears to page one", () => {
  const rows = [{ id: 1, name: "Alan", group: "red" }, { id: 2, name: "Alba", group: "blue" }, { id: 3, name: "Alice", group: "red" }, { id: 4, name: "Bob", group: "red" }];
  const onChange = vi.fn();
  const onTableChange = vi.fn();
  render(<DataTable data={rows} rowKey="id"
    columns={[{ dataIndex: "name", title: "Name", sortable: true }, { dataIndex: "group", title: "Group" }]}
    filters={{ group: "red" }} sort={{ key: "name", direction: "desc" }}
    pagination={{ pageSize: 1, defaultCurrent: 3 }}
    search={{ match: (row, query) => row.name.toLowerCase().includes(query.toLowerCase()) }}
    toolbar={<DataTable.Search label="Query table" />} onChange={onChange} onTableChange={onTableChange}
  />);
  expect(screen.getByRole("cell", { name: "Alan" })).toBeVisible();
  fireEvent.change(screen.getByLabelText("Query table"), { target: { value: "  Al " } });
  expect(screen.getByRole("cell", { name: "Alice" })).toBeVisible();
  expect(screen.queryByRole("cell", { name: "Alba" })).toBeNull();
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, query: "  Al " }));
  expect(onTableChange.mock.lastCall?.[3]).toEqual({ action: "filter", currentDataSource: [rows[2], rows[0]] });
  fireEvent.change(screen.getByLabelText("Query table"), { target: { value: "" } });
  expect(screen.getByRole("cell", { name: "Bob" })).toBeVisible();
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, query: "" }));
});

test("manual DataTable search leaves supplied rows alone and reports controlled query with page one", () => {
  const match = vi.fn(() => false);
  const change = vi.fn();
  const page = vi.fn();
  const state = vi.fn();
  const rows = [{ id: 1, name: "Server result" }];
  render(<DataTable data={rows} rowKey="id" columns={[{ dataIndex: "name", title: "Name" }]} manual
    pagination={{ current: 3, pageSize: 1, total: 5, onPageChange: page }}
    search={{ value: "old", onChange: change, match }}
    toolbar={<DataTable.Search label="Remote query" />} onChange={state}
  />);
  const input = screen.getByLabelText("Remote query");
  fireEvent.change(input, { target: { value: "new" } });
  expect(input).toHaveValue("old");
  expect(change).toHaveBeenCalledExactlyOnceWith("new");
  expect(page).toHaveBeenCalledExactlyOnceWith(1);
  expect(state).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ query: "new", page: 1 }));
  expect(match).not.toHaveBeenCalled();
  expect(screen.getByRole("cell", { name: "Server result" })).toBeVisible();
});

test("DataTable matches nested descendants without removing their ancestor", () => {
  type Row = { id: string; name: string; children?: Row[] };
  const rows: Row[] = [{ id: "p", name: "Parent", children: [{ id: "c", name: "Child match" }, { id: "s", name: "Sibling" }] }];
  render(<DataTable data={rows} rowKey="id" columns={[{ dataIndex: "name" }]}
    search={{ defaultValue: "match", match: (row, query) => row.name.includes(query) }}
    expandable={{ defaultExpandAllRows: true }} toolbar={<DataTable.Search label="Tree query" />}
  />);
  expect(screen.getByLabelText("Tree query")).toHaveValue("match");
  expect(screen.getByRole("cell", { name: /Parent/ })).toBeVisible();
  expect(screen.getByRole("cell", { name: "Child match" })).toBeVisible();
  expect(screen.queryByRole("cell", { name: "Sibling" })).toBeNull();
});
