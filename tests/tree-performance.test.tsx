import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Tree } from "../packages/mtone/src/tree";
import * as model from "../packages/mtone/src/tree-model";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test.each([1_000, 10_000])("reuses visible rows and check state when scrolling %s nodes", (size) => {
  const flatten = vi.spyOn(model, "flattenTree");
  const conduct = vi.spyOn(model, "conductTreeChecks");
  const normalize = vi.spyOn(model, "normalizeTree");
  const nodes = [{ uuid: 0, text: "Folder", nodes: Array.from({ length: size - 1 }, (_, index) => ({
    uuid: index + 1,
    text: `Document ${index + 1}`,
  })) }];
  const tree = () => (
    <Tree
      treeData={nodes}
      fieldNames={{ key: "uuid", title: "text", children: "nodes" }}
      defaultExpandAll
      checkable
      defaultCheckedKeys={[0]}
      height={300}
      labelMarquee={false}
    />
  );
  const view = render(tree());
  flatten.mockClear();
  normalize.mockClear();
  conduct.mockClear();
  // An equivalent new mapping object is common in parent re-renders.
  view.rerender(tree());
  const viewport = view.getByRole("tree");
  const started = performance.now();
  for (let i = 1; i <= 30; i++) {
    viewport.scrollTop = i * 34;
    fireEvent.scroll(viewport);
  }
  const calls = [normalize.mock.calls.length, flatten.mock.calls.length, conduct.mock.calls.length];
  if (process.env.MTONE_TREE_BENCHMARK) {
    console.info(`Tree ${size} nodes: ${(performance.now() - started).toFixed(1)} ms, normalize/flatten/conduct calls ${calls.join("/")}`);
  }
  expect(view.queryAllByRole("treeitem")).toHaveLength(16);
  expect(calls).toEqual([0, 0, 0]);
  const firstVisible = view.getAllByRole("treeitem")[0];
  expect(firstVisible).toHaveAttribute("aria-checked", "true");
  fireEvent.keyDown(firstVisible, { key: "End" });
  expect(view.getByRole("treeitem", { name: `Document ${size - 1}` })).toHaveFocus();
  expect(flatten).not.toHaveBeenCalled();
  expect(conduct).not.toHaveBeenCalled();
});
