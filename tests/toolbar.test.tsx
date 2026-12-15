import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, expectTypeOf, test, vi } from "vitest";
import { Button, ButtonGroup, DataList, DataTable, Input, RadioGroup, Select, Switch, Toolbar, type DataTableToolbarVariant, type ToolbarProps } from "../packages/mtone/src";

test("groups standalone controls without managing their state or native tab order", async () => {
  const user = userEvent.setup();
  const onExport = vi.fn();
  const ref = React.createRef<HTMLDivElement>();
  const { container } = render(<>
    <Toolbar
      aria-label="Project controls"
      title="Independent toolbar"
      dir="rtl"
      className="custom"
      style={{ marginBlockEnd: 7 }}
      ref={ref}
      search={<input aria-label="Search projects" />}
      start={<button type="button">Filter</button>}
      end={<button type="button" onClick={onExport}>Export</button>}
    />
    <button type="button">Outside</button>
  </>);
  const group = screen.getByRole("group", { name: "Project controls" });
  expect(group).toBe(ref.current);
  expect(group).toHaveAttribute("dir", "rtl");
  expect(group).toHaveAttribute("title", "Independent toolbar");
  expect(group).toHaveClass("custom");
  expect(group.style.marginBlockEnd).toBe("7px");
  expect(group).toHaveAttribute("data-background", "gray");
  expect(group).toHaveAttribute("data-control-style", "borderless");
  expect(container.querySelector("table")).toBeNull();
  expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
  const search = within(group).getByRole("textbox", { name: "Search projects" });
  await user.tab();
  expect(search).toHaveFocus();
  await user.keyboard("roadmap");
  expect(search).toHaveValue("roadmap");
  await user.tab();
  expect(within(group).getByRole("button", { name: "Filter" })).toHaveFocus();
  await user.tab();
  expect(within(group).getByRole("button", { name: "Export" })).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(onExport).toHaveBeenCalledOnce();
  await user.tab();
  expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
});

test("supports gray and white surfaces, optional slots and an optional accessible name", () => {
  expectTypeOf<ToolbarProps["background"]>().toEqualTypeOf<"white" | "gray" | undefined>();
  const { container } = render(<>
    <p id="page-controls-label">Page controls</p>
    <Toolbar aria-labelledby="page-controls-label" background="gray" end={<button type="button">Publish</button>} />
    <Toolbar data-testid="unnamed" start={0} />
    <Toolbar data-testid="custom-role" aria-label="Header commands" role="region" search={false} end={null} />
  </>);
  const group = screen.getByRole("group", { name: "Page controls" });
  expect(group).toHaveAttribute("data-background", "gray");
  expect(group.querySelector(".mt-toolbar-search, .mt-toolbar-start")).toBeNull();
  expect(within(group).getByRole("button", { name: "Publish" })).toBeVisible();
  expect(screen.getByTestId("unnamed")).not.toHaveAttribute("role");
  expect(screen.getByTestId("unnamed")).toHaveTextContent("0");
  expect(screen.getByRole("region", { name: "Header commands" })).toBe(screen.getByTestId("custom-role"));
  expect(container.querySelector("#page-controls-label")).toBeVisible();
});

test("defaults to gray borderless controls and honors explicit appearance opt-outs", async () => {
  expectTypeOf<ToolbarProps["controlStyle"]>().toEqualTypeOf<"default" | "borderless" | undefined>();
  const user = userEvent.setup();
  const select = vi.fn();
  render(<>
    <Toolbar
      aria-label="Quiet controls"
      start={<>
        <Button disabled>Unavailable</Button>
        <Select label="Labels" options={[{ value: "bug", label: "Bug" }]} onValueChange={select} />
      </>}
      end={<ButtonGroup connected><Button>List</Button><Button>Compact</Button></ButtonGroup>}
    />
    <Toolbar aria-label="Explicit gray" background="gray" />
    <Toolbar aria-label="Regular gray" controlStyle="default" />
    <Toolbar aria-label="Regular white" background="white" />
    <Toolbar aria-label="White with borderless requested" background="white" controlStyle="borderless" />
  </>);

  const toolbar = screen.getByRole("group", { name: "Quiet controls" });
  expect(toolbar).toHaveAttribute("data-background", "gray");
  expect(toolbar).toHaveAttribute("data-control-style", "borderless");
  expect(screen.getByRole("group", { name: "Explicit gray" })).toHaveAttribute("data-control-style", "borderless");
  const regularGray = screen.getByRole("group", { name: "Regular gray" });
  expect(regularGray).toHaveAttribute("data-background", "gray");
  expect(regularGray).toHaveAttribute("data-control-style", "default");
  for (const name of ["Regular white", "White with borderless requested"]) {
    const white = screen.getByRole("group", { name });
    expect(white).toHaveAttribute("data-background", "white");
    expect(white).toHaveAttribute("data-control-style", "default");
  }
  expect(within(toolbar).getByRole("button", { name: "Unavailable" })).toBeDisabled();
  const trigger = within(toolbar).getByRole("combobox", { name: "Labels" });
  await user.tab();
  expect(trigger).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await user.click(await screen.findByRole("option", { name: "Bug" }));
  expect(select).toHaveBeenCalledWith("bug");
  expect(within(toolbar).getByRole("button", { name: "List" }).closest(".mt-button-group")).toHaveClass("mt-button-group-connected");
});

test("uses the table surface only for implicit Toolbar appearance inside DataTable's slot", () => {
  expectTypeOf<DataTableToolbarVariant>().toEqualTypeOf<"classic" | "separated">();
  function WrappedToolbar() {
    return <Toolbar aria-label="In table" end={<Toolbar aria-label="Nested toolbar" />} />;
  }
  render(<>
    <Toolbar aria-label="Standalone" />
    <DataList items={[]} getKey={() => 0} toolbar={<Toolbar aria-label="In list" />} renderItem={() => null} />
    <DataTable
      dataSource={[]}
      columns={[]}
      toolbarVariant="classic"
      toolbar={<Toolbar aria-label="Classic table" />}
    />
    <DataTable
      dataSource={[{ key: 1, name: "Row" }]}
      columns={[{ title: "Name", dataIndex: "name", render: () => <Toolbar aria-label="In cell" /> }]}
      toolbar={<>
        <WrappedToolbar />
        <Toolbar aria-label="Explicit gray in table" background="gray" />
        <Toolbar aria-label="Explicit borderless in table" controlStyle="borderless" />
        <Toolbar aria-label="Explicit standard in table" controlStyle="default" />
      </>}
    />
  </>);
  const get = (name: string) => screen.getByRole("group", { name });
  expect(get("In table")).toHaveAttribute("data-background", "white");
  expect(get("In table")).toHaveAttribute("data-control-style", "default");
  for (const name of ["Standalone", "In list", "Classic table", "Nested toolbar", "In cell", "Explicit gray in table", "Explicit borderless in table"]) {
    expect(get(name)).toHaveAttribute("data-background", "gray");
    expect(get(name)).toHaveAttribute("data-control-style", "borderless");
  }
  expect(get("Explicit standard in table")).toHaveAttribute("data-background", "gray");
  expect(get("Explicit standard in table")).toHaveAttribute("data-control-style", "default");
});

test.each([undefined, "sm", "md", "lg"] as const)(
  "uniformly prioritizes the toolbar control size (%s) over child sizes",
  (size) => {
    expectTypeOf<ToolbarProps["size"]>().toEqualTypeOf<"sm" | "md" | "lg" | undefined>();
    const expected = size ?? "sm";
    const options = [{ value: "a", label: "A" }];
    const WrappedSearch = () => <Input.Search aria-label="Find" controlSize="lg" />;
    render(<>
      <Toolbar aria-label="Work" size={size}
        search={<WrappedSearch />}
        start={<div><Select size="lg" label="Pick" options={options} /><RadioGroup label="Mode" variant="segmented" size="lg" options={options} /></div>}
        end={<><ButtonGroup size="lg"><Button size="lg">Apply</Button><Button size="sm">Cancel</Button></ButtonGroup><Switch size="lg" label="Enabled" /><button type="button">Native</button></>} />
      <Button size="lg">Outside</Button>
      <Input aria-label="Outside input" controlSize="lg" />
    </>);
    const group = screen.getByRole("group", { name: "Work" });
    expect(group).toHaveAttribute("data-size", expected);
    expect(group).not.toHaveAttribute("size");
    expect(within(group).getByRole("textbox", { name: "Find" }).closest(".mt-input-wrap")).toHaveClass("mt-input-size-" + expected);
    expect(within(group).getByRole("combobox", { name: "Pick" })).toHaveAttribute("data-size", expected);
    expect(within(group).getByRole("radiogroup", { name: "Mode" })).toHaveAttribute("data-size", expected);
    expect(within(group).getByRole("switch", { name: "Enabled" })).toHaveAttribute("data-size", expected);
    for (const name of ["Apply", "Cancel"]) {
      expect(within(group).getByRole("button", { name })).toHaveClass("mt-size-" + expected);
    }
    expect(within(group).getByRole("button", { name: "Native" })).not.toHaveAttribute("class");
    expect(screen.getByRole("button", { name: "Outside" })).toHaveClass("mt-size-lg");
    expect(screen.getByRole("textbox", { name: "Outside input" }).closest(".mt-input-wrap")).toHaveClass("mt-input-size-lg");
  },
);

test("uses the nearest toolbar size and updates existing focused inputs in place", () => {
  const renderBars = (size: "md" | "lg") => <Toolbar size={size}
    search={<Input aria-label="Search nested" defaultValue="Keep" />}
    end={<Toolbar end={<Button size="lg">Nested</Button>} />} />;
  const { rerender } = render(renderBars("md"));
  const input = screen.getByRole("textbox", { name: "Search nested" });
  input.focus();
  rerender(renderBars("lg"));
  expect(screen.getByRole("textbox", { name: "Search nested" })).toBe(input);
  expect(input).toHaveFocus();
  expect(input).toHaveValue("Keep");
  expect(input.closest(".mt-input-wrap")).toHaveClass("mt-input-size-lg");
  expect(screen.getByRole("button", { name: "Nested" })).toHaveClass("mt-size-sm");
});
