import React from "react";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DataTable, Divider, Rate, RadioGroup, Select, type DataTableProps } from "../packages/mtone/src";

const rows = [{ id: "row", label: "Example" }];

test.each([
  [undefined, "md"], ["sm", "sm"], ["md", "md"], ["lg", "lg"],
  ["small", "sm"], ["medium", "md"], ["large", "lg"],
] as const)("Divider, Rate and DataTable resolve size %s to %s", (size, expected) => {
  const { container } = render(<>
    <Divider size={size} />
    <Rate size={size} />
    <DataTable size={size} data={rows} rowKey="id" columns={[{ key: "label", dataIndex: "label", title: "Label" }]} />
  </>);
  expect(screen.getByRole("separator")).toHaveAttribute("data-size", expected);
  expect(screen.getByRole("slider")).toHaveClass(`mt-rate-${expected}`);
  expect(container.querySelector(`.mt-table-size-${expected}`)).toBeInTheDocument();
});

test("DataTable still accepts its middle alias", () => {
  const size: DataTableProps<(typeof rows)[number]>["size"] = "middle";
  const { container } = render(<DataTable size={size} data={rows} rowKey="id"
    columns={[{ key: "label", dataIndex: "label", title: "Label" }]} />);
  expect(container.querySelector(".mt-table-size-md")).toBeInTheDocument();
});


const options = [{ value: "a", label: "Alpha" }];

test.each(["default", "segmented"] as const)("RadioGroup sizes the %s variant without changing the selection", (variant) => {
  const { rerender } = render(<RadioGroup variant={variant} label="Density" options={options} defaultValue="a" />);
  expect(screen.getByRole("radiogroup")).toHaveAttribute("data-size", "md");
  for (const size of ["sm", "lg", "md"] as const) {
    rerender(<RadioGroup variant={variant} label="Density" options={options} defaultValue="a" size={size} />);
    expect(screen.getByRole("radiogroup")).toHaveAttribute("data-size", size);
    expect(screen.getByRole("radio", { name: "Alpha" })).toBeChecked();
  }
});

test("Select marks its size on all built-in trigger modes but leaves a custom trigger alone", () => {
  const { container } = render(<>
    <Select label="Plain" options={options} />
    <Select label="Inline" options={options} searchable size="sm" />
    <Select label="Popup" options={options} searchable="popup" size="lg" />
    <Select label="Multi" options={options} mode="multiple" size="sm" />
    <Select label="Tags" options={options} mode="tags" size="lg" />
    <Select label="Custom" options={options} searchable="popup" size="lg" trigger={<button>Custom</button>} />
  </>);
  expect(container.querySelector(".mt-select-intrinsic")).toHaveAttribute("data-size", "md");
  expect(container.querySelector(".mt-select-inline-search")).toHaveAttribute("data-size", "sm");
  expect(screen.getByRole("button", { name: "Popup" })).toHaveAttribute("data-size", "lg");
  expect(screen.getByRole("combobox", { name: "Multi" }).closest(".mt-select-multiple")).toHaveAttribute("data-size", "sm");
  expect(screen.getByRole("combobox", { name: "Tags" }).closest(".mt-select-multiple")).toHaveAttribute("data-size", "lg");
  expect(screen.getByRole("button", { name: "Custom" })).not.toHaveAttribute("data-size");
});
