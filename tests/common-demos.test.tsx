import React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MtoneProvider } from "../packages/mtone/src";
import { DocsApp, docSections, parseRoute } from "../apps/docs/docs-app";
import { commonDemos } from "../apps/docs/common-demos/registry";
import type { DocSection } from "../apps/docs/doc-section";
import { componentDocHref } from "../apps/docs/component-navigation";
import { isTypographySection, typographySectionId } from "../apps/docs/typography-navigation";

afterEach(cleanup);

const walk = (sections: readonly DocSection[]): DocSection[] =>
  sections.flatMap((section) => [section, ...walk(section.children ?? [])]);

test("every audited addition has copyable source and lands under its canonical page or subsection", () => {
  for (const [name, demos] of Object.entries(commonDemos)) {
    const route = parseRoute(componentDocHref(name));
    expect(route.kind, name).toBe("component");
    if (route.kind !== "component") throw new Error(name);
    const all = walk(docSections[route.name]);
    const anchor = route.section && isTypographySection(route.section)
      ? typographySectionId(route.section)
      : route.section;
    const routed = anchor ? all.find((entry) => entry.id === anchor)?.children ?? [] : docSections[route.name];
    const additions = walk(routed);
    expect(new Set(all.map((entry) => entry.id)).size, name).toBe(all.length);
    for (const demo of demos) {
      expect(demo.Demo, demo.id).toBeDefined();
      expect(demo.source, demo.id).toContain("@bixlab/mtone");
      expect(demo.source, demo.id).toContain("export default");
      expect(demo.source, demo.id).not.toContain("packages/mtone/src");
      expect(additions.find(({ id }) => id === demo.id), demo.id).toBe(demo);
    }
  }
  expect(Object.values(commonDemos).flat().length).toBeGreaterThanOrEqual(20);
});

test("pairs the two compact input comparisons while preserving their source and existing playground", () => {
  window.location.hash = "#/components/Input?section=common-search-value-sizes";
  const { container } = render(<DocsApp />);
  const group = container.querySelector("#common-uses")?.closest("section") as HTMLElement;
  const pair = group.querySelector(".component-doc-pair") as HTMLElement;
  expect(pair).toBeInTheDocument();
  expect(pair.querySelector("#common-search-placeholder-sizes")).toBeInTheDocument();
  expect(pair.querySelector("#common-search-value-sizes")).toBeInTheDocument();
  expect(within(pair).getAllByRole("textbox")).toHaveLength(6);
  expect(pair.querySelectorAll("details.component-demo-source")).toHaveLength(2);
  expect(screen.getByRole("group", { name: "Input 示例设置" })).toBeInTheDocument();
});

test("all added previews render with a real component provider", () => {
  for (const demos of Object.values(commonDemos)) {
    for (const { id, Demo } of demos) {
      expect(Demo, id).toBeDefined();
      if (!Demo) throw new Error(id);
      const html = renderToStaticMarkup(<MtoneProvider locale="zh"><Demo /></MtoneProvider>);
      expect(html, id).toMatch(/<div[^>]*>.+<\/div>/s);
    }
  }
});
