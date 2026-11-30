import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { dataPlaygrounds } from "../apps/docs/playgrounds/data";
import { expect, test } from "vitest";
import { docSections, parseRoute, searchDocs } from "../apps/docs/docs-app";

test("replaces standalone filter docs with an interactive Tag section", () => {
  for (const name of ["FilterChip", "FilterBar"]) {
    expect(parseRoute(`#/components/${name}`)).toEqual({ kind: "not-found" });
    expect(searchDocs(name).map((doc) => doc.name)).not.toContain(name);
    expect(docSections[name]).toBeUndefined();
  }
  expect(parseRoute("#/components/Tag?section=filter")).toEqual({
    kind: "component", name: "Tag", section: "filter",
  });
  const section = docSections.Tag.find(({ id }) => id === "filter")!;
  expect(section.title).toBe("筛选标签");
  expect(section.source).not.toContain('variant="filter"');
  expect(section.source).toContain('closable');
  expect(section.source).toContain('gap: 8');
  const Demo = section.Demo!;
  render(<Demo />);
  const results = within(screen.getByRole("list", { name: "筛选结果" }));
  expect(results.getByText("图标规范")).toBeInTheDocument();
  expect(screen.getByText("分类：设计").closest(".mt-tag")).toHaveAttribute("data-variant", "filled");
  expect(results.queryByText("接口清单")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "添加筛选" }));
  expect(screen.getByText("状态：进行中")).toBeInTheDocument();
  expect(results.queryByText("图标规范")).not.toBeInTheDocument();

  fireEvent.click(screen.getAllByRole("button", { name: "移除筛选" })[0]);
  expect(screen.queryByText("分类：设计")).not.toBeInTheDocument();
  expect(results.getByText("接口清单")).toBeInTheDocument();
});

test("Tag playground offers only supported appearances and keeps size settings", async () => {
  const user = userEvent.setup();
  const Demo = dataPlaygrounds.Tag;
  const { container } = render(<Demo />);
  const sample = container.querySelector(".docs-playground-sample") as HTMLElement;
  expect(within(sample).getByText("设计评审")).toBeVisible();
  await user.click(screen.getByRole("combobox", { name: "外观" }));
  await screen.findByRole("option", { name: "外观：描边" });
  expect(screen.queryByRole("option", { name: "外观：筛选" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("option", { name: "外观：描边" }));
  const label = within(sample).getByText("设计评审");
  expect(label.closest(".mt-tag")).toHaveAttribute("data-variant", "outlined");
  expect(label.closest(".mt-tag")).toHaveAttribute("data-size", "md");
  await user.click(screen.getByRole("combobox", { name: "尺寸" }));
  await user.click(await screen.findByRole("option", { name: "尺寸：lg" }));
  expect(label.closest(".mt-tag")).toHaveAttribute("data-size", "lg");
  await user.click(screen.getByRole("combobox", { name: "高度体系" }));
  await user.click(await screen.findByRole("option", { name: "高度体系：表单控件" }));
  expect(label.closest(".mt-tag")).toHaveAttribute("data-size-scale", "control");
  expect(label.closest(".mt-tag")).toHaveAttribute("data-variant", "outlined");
});


test("follows feature examples for Tag while preserving the interactive filter", () => {
  const sections = docSections.Tag.map(({ id }) => id);
  expect(sections.slice(0, 6)).toEqual([
    "interactive", "usage", "colors", "dynamic", "checkable", "status-icons",
  ]);
  expect(sections).toContain("control-sizes");
  expect(sections).toContain("filter");
});
