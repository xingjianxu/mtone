import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DocsApp } from "../apps/docs/docs-app";

const paletteRoute = "#/theme/color-presets";

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("the direct color presets route exposes all eight tokens and is the current navigation item", () => {
  window.location.hash = paletteRoute;
  render(<DocsApp />);

  expect(screen.getByRole("heading", { level: 1, name: "颜色预设" })).toBeVisible();
  expect(document.title).toBe("颜色预设 · mtone");
  const navigation = screen.getByRole("navigation", { name: "文档导航" });
  expect(within(navigation).getByRole("link", { name: "颜色预设" })).toHaveAttribute("aria-current", "page");
  expect(within(navigation).getByRole("link", { name: "主题与样式" })).not.toHaveAttribute("aria-current");

  const palette = within(screen.getByRole("list", { name: "共享颜色预设" }));
  expect(palette.getAllByRole("listitem")).toHaveLength(8);
  for (const key of ["neutral", "blue", "green", "orange", "red", "purple", "teal", "coral"]) {
    expect(palette.getByText(`--mt-accent-${key}`)).toBeVisible();
  }
});

test.each(["#/theme", "#/components/Tabs?section=indicator-color"])(
  "the %s guide links to the central color presets page",
  async (hash) => {
    window.location.hash = hash;
    render(<DocsApp />);
    const link = within(screen.getByRole("main")).getByRole("link", { name: "颜色预设" });
    expect(link).toHaveAttribute("href", paletteRoute);

    window.location.hash = paletteRoute;
    fireEvent(window, new HashChangeEvent("hashchange"));
    const heading = await screen.findByRole("heading", { name: "颜色预设", level: 1 });
    expect(heading).toBeVisible();
    expect(heading).toHaveFocus();
  },
);

test("the color presets page is only a hue palette", () => {
  window.location.hash = paletteRoute;
  render(<DocsApp />);
  expect(screen.getByRole("list", { name: "共享颜色预设" })).toBeVisible();
  expect(screen.queryByRole("region", { name: "语义颜色" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "局部主操作" })).not.toBeInTheDocument();
});

test("theme guide consolidates role colors and documents shared geometry separately", () => {
  window.location.hash = "#/theme";
  render(<DocsApp />);
  const table = within(screen.getByRole("table", { name: "常用语义颜色" }));
  const roles = [
    ["导航选中背景", "--mt-nav-selected"],
    ["导航选中文字", "--mt-nav-current-text"],
    ["侧栏当前项标记", "--mt-nav-current-indicator"],
  ];
  const rows = table.getAllByRole("row");
  const first = rows.indexOf(table.getByText(roles[0][1]).closest("tr")!);
  expect(first).toBeGreaterThan(0);
  roles.forEach(([label, token], offset) => {
    const row = within(rows[first + offset]);
    expect(row.getByRole("cell", { name: label })).toBeVisible();
    expect(row.getByRole("cell", { name: token })).toBeVisible();
  });
  for (const token of ["--mt-bg", "--mt-focus", "--mt-select-surface", "--mt-media-stage-bg"]) {
    expect(table.getByText(token)).toBeVisible();
  }
  expect(screen.queryByRole("list", { name: "共享颜色预设" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "局部主操作" })).toBeVisible();
  const geometry = within(screen.getByRole("table", { name: "尺寸与间距变量" }));
  for (const token of ["--mt-height", "--mt-control-height-sm", "--mt-radius", "--mt-space-8", "--mt-option-row-gap"]) {
    expect(geometry.getByText(token)).toBeVisible();
  }
});

test("switches only the demo's named design and mode", () => {
  window.location.hash = "#/theme";
  render(<DocsApp />);
  const preview = screen.getByRole("region", { name: "主题预览" });
  const presetGroup = within(screen.getByRole("group", { name: "主题方案" }));
  const modeGroup = within(screen.getByRole("group", { name: "预览模式" }));
  expect(preview).toHaveAttribute("data-mt-theme-preset", "azure");
  fireEvent.click(presetGroup.getByRole("button", { name: "苔绿（自定义示例）" }));
  expect(preview.style.getPropertyValue("--mt-height")).toBe("36px");
  fireEvent.click(modeGroup.getByRole("button", { name: "深色" }));
  expect(preview.style.getPropertyValue("--mt-nav-selected")).toBe("#31463a");
  expect(document.documentElement.getAttribute("data-mt-theme-preset")).toBeNull();
  fireEvent.click(presetGroup.getByRole("button", { name: "原调（Original）" }));
  expect(preview).toHaveAttribute("data-mt-theme-preset", "original");
  expect(preview.style.getPropertyValue("--mt-height")).toBe("");
  expect(preview).toHaveAttribute("data-mt-theme", "dark");
});
