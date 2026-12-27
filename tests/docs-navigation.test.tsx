import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { DocsApp, parseRoute } from "../apps/docs/docs-app";
import { docsIndex } from "../apps/docs/docs-index";
import { exampleIndex } from "../apps/docs/examples-index";
import { sidebarGroups, pageCount } from "../apps/docs/docs-groups";
import { apiHref, searchSite } from "../apps/docs/docs-search";
import { apiSectionId } from "../apps/docs/doc-section";
import { componentDocs } from "../apps/docs/catalog";
import { componentDocHref } from "../apps/docs/component-navigation";

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

test("all canonical component, child demo and API links resolve against the same taxonomy", () => {
  expect(docsIndex).toHaveLength(componentDocs.length);
  expect(pageCount).toBe(102);
  const pages = new Set(sidebarGroups.flatMap(({ members }) => members.map(({ name }) => name)));
  const children = docsIndex.filter(({ name }) => !pages.has(name));
  expect(children).toHaveLength(29);
  for (const { name, href } of docsIndex) {
    expect(href).toBe(componentDocHref(name));
    expect(parseRoute(href).kind, href).toBe("component");
  }
  for (const item of children) {
    expect(
      exampleIndex.some(({ href }) => href === item.href),
      item.name,
    ).toBe(true);
    const route = parseRoute(item.href);
    expect(parseRoute(apiHref(item))).toEqual({ ...route, section: apiSectionId(item.name) });
    if (item.category === "AI 界面") expect(parseRoute(`#/components/${item.name}`)).toEqual(route);
  }
  for (const { owner, href } of exampleIndex) {
    expect(parseRoute(href), href).toMatchObject({ kind: "component", name: owner });
  }
});

test("exact names rank first, guides, examples and bounded API groups reach their targets", () => {
  for (const name of ["Select", "Input", "Table", "Button", "AiMessage", "Input.Number"]) {
    expect(searchSite(name.toLowerCase())[0]?.href).toBe(componentDocHref(name));
  }
  for (const [query, href] of [
    ["快速开始", "#/start"],
    ["reset.css", "#/start?section=css-reset"],
    ["主题与样式", "#/theme"],
    ["颜色预设", "#/theme/color-presets"],
    ["Input.Password", "#/components/Input?section=input-password"],
    ["Popover.Menu", "#/components/Popover?section=menu"],
    ["Typography.Code", "#/components/Typography?section=Code"],
    ["Input.Number API", "#/components/Input?section=api-Input-Number"],
  ])
    expect(searchSite(query)[0]?.href, query).toBe(href);
  const results = searchSite("onValueChange").filter(({ group }) => group === "API");
  expect(results.length).toBeGreaterThan(1);
  expect(results.length).toBeLessThanOrEqual(12);
  expect(new Set(results.map(({ href }) => href)).size).toBe(results.length);
});

test("a legacy child URL focuses its demo, links directly to the API, and returns", async () => {
  window.location.hash = "#/components/AiMessage";
  render(<DocsApp />);
  expect(document.getElementById("ai-message")).toHaveFocus();
  fireEvent.click(screen.getByRole("link", { name: "查看 AiMessage API" }));
  await waitFor(() => expect(document.getElementById("api-AiMessage")).toHaveFocus());
  fireEvent.click(screen.getByRole("link", { name: "返回 AiMessage 示例" }));
  await waitFor(() => expect(document.getElementById("ai-message")).toHaveFocus());
});

test("invalid sections explain recovery and API filters keep row and column headings", () => {
  window.location.hash = "#/components/Button?section=bogus";
  render(<DocsApp />);
  expect(screen.getByText(/找不到章节/)).toHaveFocus();
  const input = screen.getByRole("searchbox", { name: "筛选 Button 属性" });
  fireEvent.change(input, { target: { value: "onpressedchange" } });
  expect(screen.getAllByRole("rowheader")).toHaveLength(1);
  expect(screen.getByRole("rowheader", { name: /onPressedChange/ })).toBeVisible();
  expect(screen.getByRole("columnheader", { name: "类型 / 默认值" })).toBeVisible();
});

test("Escape restores focus after opening the menu and disables the background only while open", () => {
  window.location.hash = "#/start";
  const { container } = render(<DocsApp />);
  const menu = screen.getByRole("button", { name: "打开导航" });
  fireEvent.click(menu);
  expect(container.querySelector(".content-layout")).toHaveAttribute("inert");
  screen.getByRole("link", { name: "主题与样式" }).focus();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(menu).toHaveFocus();
  expect(container.querySelector(".content-layout")).not.toHaveAttribute("inert");
});

test("each lazy family has the same section IDs, order and code as the complete registry", async () => {
  const { loadDemoFamily } = await import("../apps/docs/demo-loaders");
  const { composeSections } = await import("../apps/docs/compose-sections");
  const { docSections } = await import("../apps/docs/demo-sections");
  for (const { members } of sidebarGroups) {
    for (const { name } of members) {
      const source = await loadDemoFamily(name);
      const current = composeSections(source, name)[name];
      // The bound React functions get a new identity for each composition.
      expect(JSON.stringify(current), name).toEqual(JSON.stringify(docSections[name]));
    }
  }
});
