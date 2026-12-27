import React from "react";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import { ComponentChoices } from "../apps/docs/component-choices";
import SortableList from "../apps/docs/data-list-demos/sorting";
import EditCell from "../apps/docs/table-demos/edit-cell";
import DialogActions from "../apps/docs/playgrounds/dialog-actions";
import PopoverActions from "../apps/docs/playgrounds/popover-actions";
import { AppShowcase } from "../apps/docs/app-showcase";

afterEach(cleanup);

test("selection alternatives link to the matching component guide", async () => {
  const user = userEvent.setup();
  render(<ComponentChoices name="Select" />);
  await user.click(screen.getByText("如何选择输入与选择组件"));
  expect(screen.getByRole("link", { name: "TreeSelect" })).toHaveAttribute(
    "href",
    "#/components/TreeSelect",
  );
  expect(screen.getByRole("link", { name: "AutoComplete" })).toBeVisible();
  expect(screen.queryByRole("link", { name: "Select" })).toBeNull();
});

test("the standalone showcase describes the components used by the application", async () => {
  const user = userEvent.setup();
  render(<AppShowcase />);
  await user.click(screen.getByText("用到哪些组件"));
  expect(screen.getByRole("link", { name: "AdminLayout" })).toHaveAttribute(
    "href",
    "./index.html#/components/AdminLayout",
  );
  expect(screen.getByRole("link", { name: "ConfirmDialog" })).toBeVisible();
});

test("the Popover choice updates the result and returns focus to its trigger", async () => {
  const user = userEvent.setup();
  render(<PopoverActions />);
  const open = screen.getByRole("button", { name: "打开示例" });
  await user.click(open);
  await user.click(screen.getByRole("button", { name: "置顶" }));
  expect(screen.getByRole("status")).toHaveTextContent("项目已置顶");
  await waitFor(() => expect(open).toHaveFocus());
});

test("keyboard list reordering announces the new position and preserves focus at the boundary", async () => {
  const user = userEvent.setup();
  render(<SortableList />);
  const up = screen.getByRole("button", { name: "研究笔记上移" });
  up.focus();
  await user.keyboard("{Enter}");
  const list = screen.getByRole("list", { name: "排序列表" });
  expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent(
    "研究笔记",
  );
  expect(screen.getByRole("status")).toHaveTextContent(
    "「研究笔记」已移至第 1 项，共 3 项。",
  );
  expect(up).toHaveAttribute("aria-disabled", "true");
  expect(up).toHaveFocus();
});

test("the basic DataTable edit updates one row and returns keyboard focus", async () => {
  const user = userEvent.setup();
  render(<EditCell />);
  await user.click(screen.getByRole("button", { name: "编辑 开发指南" }));
  const input = screen.getByRole("textbox", { name: "文档名称" });
  expect(input).toHaveFocus();
  await user.clear(input);
  await user.type(input, "新手指南{Enter}");
  expect(screen.getByRole("button", { name: "编辑 新手指南" })).toHaveFocus();
  expect(screen.getByRole("button", { name: "编辑 发布笔记" })).toBeVisible();
});

test("the Dialog demo discards cancelled edits and shows the saved title after submit", async () => {
  const user = userEvent.setup();
  render(<DialogActions />);
  const open = screen.getByRole("button", { name: "打开示例" });
  await user.click(open);
  let dialog = screen.getByRole("dialog");
  await user.type(
    within(dialog).getByRole("textbox", { name: "文档名称" }),
    "草稿",
  );
  await user.click(within(dialog).getByRole("button", { name: "取消" }));
  expect(screen.getByRole("status")).toHaveTextContent(/^当前名称 项目文档$/);
  await user.click(open);
  dialog = screen.getByRole("dialog");
  const input = within(dialog).getByRole("textbox", { name: "文档名称" });
  expect(input).toHaveValue("项目文档");
  await user.clear(input);
  await user.type(input, "项目发布说明");
  await user.click(within(dialog).getByRole("button", { name: "保存" }));
  expect(screen.getByRole("status")).toHaveTextContent(
    /^当前名称 项目发布说明$/,
  );
});
