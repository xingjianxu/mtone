import React from "react";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import {
  AutoComplete,
  Cascader,
  DatePicker,
  Input,
  MentionInput,
  MtoneProvider,
  Select,
  TreeSelect,
} from "../packages/mtone/src";

const options = [{ value: "alpha", label: "Alpha" }];
const fields = [
  ["Input", <Input allowClear defaultValue="Alpha" />, "Clear input"],
  ["Search", <Input.Search allowClear defaultValue="Alpha" />, "Clear input"],
  ["AutoComplete", <AutoComplete allowClear defaultValue="Alpha" />, "Clear"],
  [
    "Select",
    <Select options={options} clearable defaultValue="alpha" />,
    "Clear selection",
  ],
  [
    "Select multiple",
    <Select
      options={options}
      mode="multiple"
      clearable
      defaultValue={["alpha"]}
    />,
    "Clear selection",
  ],
  ["DatePicker", <DatePicker defaultValue="2026-02-01" />, "Clear date"],
  [
    "TreeSelect",
    <TreeSelect
      allowClear
      items={[{ id: "alpha", label: "Alpha" }]}
      defaultValue="alpha"
    />,
    "Clear selection",
  ],
  [
    "Cascader",
    <Cascader allowClear options={options} defaultValue={["alpha"]} />,
    "Clear selection",
  ],
  ["MentionInput", <MentionInput allowClear defaultValue="Alpha" />, "Clear"],
] as const;

it.each(fields)(
  "%s uses the same decorative clear mark",
  async (_, field, name) => {
    render(<MtoneProvider locale="en">{field}</MtoneProvider>);
    const button = await screen.findByRole("button", { name });
    const mark = button.querySelector(".mt-clear-mark");
    expect(mark).toHaveAttribute("aria-hidden", "true");
    expect(mark?.querySelector("svg.lucide-x")).toBeInTheDocument();
  },
);

it("does not replace the individual remove icon on a Select tag", () => {
  render(
    <MtoneProvider locale="en">
      <Select
        options={options}
        mode="multiple"
        clearable
        defaultValue={["alpha"]}
      />
    </MtoneProvider>,
  );
  const remove = screen.getByRole("button", { name: "Remove Alpha" });
  expect(remove.querySelector(".mt-clear-mark")).toBeNull();
  expect(remove.querySelector("svg.lucide-x")).toBeInTheDocument();
});
