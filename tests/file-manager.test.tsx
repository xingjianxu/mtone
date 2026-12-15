import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import {
  FileManager,
  MtoneProvider,
  type FileManagerProps,
} from "../packages/mtone/src";

if (!window.PointerEvent)
  window.PointerEvent = MouseEvent as typeof PointerEvent;

const entries = [
  { id: "a", parentId: null, kind: "folder", name: "Reports" },
  { id: "b", parentId: "a", kind: "folder", name: "Nested" },
  { id: "c", parentId: null, kind: "file", name: "Cover.png" },
  { id: "d", parentId: "a", kind: "file", name: "Budget.csv" },
] as const;
function Manager(props: Partial<FileManagerProps> = {}) {
  return (
    <MtoneProvider locale="en">
      <FileManager entries={entries} {...props} />
    </MtoneProvider>
  );
}
test("searches the current folder and clears it on navigation", async () => {
  const user = userEvent.setup();
  const { container } = render(<Manager />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "Budget" },
  });
  expect(screen.getByRole("searchbox")).toHaveValue("Budget");
  expect(screen.getByText("No matching files")).toBeVisible();
  const tree = container.querySelector('[role="tree"]') as HTMLElement;
  await user.click(within(tree).getByText("Reports"));
  expect(screen.getByRole("searchbox")).toHaveValue("");
  expect(screen.getByText("Budget.csv")).toBeVisible();
  expect(screen.queryByText("Cover.png")).toBeNull();
});
test("does not expose unavailable writes and opens previews only on request", async () => {
  const user = userEvent.setup();
  render(<Manager renderPreview={() => <div>Preview content</div>} />);
  expect(screen.queryByRole("button", { name: "Upload" })).toBeNull();
  expect(screen.queryByText("Preview content")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Cover.png" }));
  expect(screen.getByText("Preview content")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Close preview" }));
  expect(screen.queryByText("Preview content")).toBeNull();
});
test("confirms removal and sends only selected visible entries", async () => {
  const user = userEvent.setup();
  const remove = vi.fn(async () => {});
  render(<Manager onDelete={remove} />);
  await user.click(screen.getByRole("checkbox", { name: "Select Cover.png" }));
  await user.click(screen.getByRole("button", { name: "Delete" }));
  expect(remove).not.toHaveBeenCalled();
  await user.click(
    within(screen.getByRole("alertdialog")).getByRole("button", {
      name: "Delete",
    }),
  );
  expect(remove).toHaveBeenCalledWith([entries[2]]);
});
test("does not offer a selected folder or its descendants as a move destination", async () => {
  const user = userEvent.setup();
  render(
    <Manager
      onMove={vi.fn()}
      entries={[
        ...entries,
        { id: "other", parentId: null, name: "Other", kind: "folder" },
      ]}
    />,
  );
  await user.click(screen.getByRole("checkbox", { name: "Select Reports" }));
  await user.click(screen.getByRole("button", { name: "Move" }));
  const dialog = screen.getByRole("dialog");
  const destination = within(dialog).getByRole("combobox", {
    name: "Destination",
  });
  expect(destination).toHaveClass("mt-select");
  await user.click(destination);
  expect(await screen.findByRole("option", { name: "Other" })).toBeVisible();
  expect(screen.queryByRole("option", { name: "Reports" })).toBeNull();
  expect(screen.queryByRole("option", { name: /Nested$/ })).toBeNull();
});

test("removes hidden selections and does not expose disallowed actions", async () => {
  const user = userEvent.setup();
  render(
    <Manager
      onDelete={vi.fn()}
      onDownload={vi.fn()}
      can={(action, entry) => action !== "delete" || entry?.id !== "c"}
    />,
  );
  await user.click(screen.getByRole("checkbox", { name: "Select Cover.png" }));
  expect(screen.getByRole("button", { name: "Download" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "Reports" },
  });
  expect(screen.queryByRole("button", { name: "Download" })).toBeNull();
});
test("does not offer orphaned or circular directories as navigation targets", () => {
  render(
    <Manager
      entries={[
        ...entries,
        { id: "cycle", parentId: "cycle", kind: "folder", name: "Cycle" },
        { id: "orphan", parentId: "absent", kind: "folder", name: "Orphan" },
      ]}
      defaultFolderId="cycle"
    />,
  );
  expect(screen.queryByText("Cycle")).toBeNull();
  expect(screen.queryByText("Orphan")).toBeNull();
  expect(screen.getByText("Cover.png")).toBeVisible();
});

test("defers a responsive layout change until after ResizeObserver delivery", () => {
  const callbacks = new Map<Element, ResizeObserverCallback>();
  const raf = vi
    .spyOn(window, "requestAnimationFrame")
    .mockImplementation(() => 1);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(target: Element) {
        callbacks.set(target, this.callback);
      }
      unobserve(target: Element) {
        callbacks.delete(target);
      }
      disconnect() {}
    },
  );
  try {
    const { container } = render(<Manager />);
    const root = container.querySelector(".mt-file-manager")!;
    const resize = callbacks.get(root)!;
    act(() =>
      resize(
        [{ target: root, contentRect: { width: 390 } } as ResizeObserverEntry],
        {} as ResizeObserver,
      ),
    );
    expect(root).not.toHaveAttribute("data-compact");
    const flush = raf.mock.calls.at(-1)?.[0];
    expect(flush).toBeTypeOf("function");
    act(() => flush?.(1));
    expect(root).toHaveAttribute("data-compact");
  } finally {
    raf.mockRestore();
    vi.unstubAllGlobals();
  }
});

test("resolves an initial folder when entries arrive, then falls back when that folder is removed", () => {
  const onFolderChange = vi.fn();
  const { rerender } = render(
    <Manager
      entries={[]}
      defaultFolderId="a"
      onFolderChange={onFolderChange}
    />,
  );
  expect(onFolderChange).not.toHaveBeenCalled();
  rerender(
    <Manager
      entries={entries}
      defaultFolderId="a"
      onFolderChange={onFolderChange}
    />,
  );
  expect(screen.getByText("Budget.csv")).toBeVisible();
  expect(screen.queryByText("Cover.png")).toBeNull();
  expect(onFolderChange).not.toHaveBeenCalled();
  rerender(
    <Manager
      entries={[entries[2]]}
      defaultFolderId="a"
      onFolderChange={onFolderChange}
    />,
  );
  expect(screen.getByText("Cover.png")).toBeVisible();
  expect(onFolderChange).toHaveBeenCalledExactlyOnceWith(null);
});

test("uses standard mtone search and checkboxes and preserves mixed selection across views", async () => {
  const user = userEvent.setup();
  render(<Manager />);
  const search = screen.getByRole("searchbox");
  expect(search.closest(".mt-input-search")).not.toBeNull();
  const row = screen.getByRole("checkbox", { name: "Select Cover.png" });
  const all = screen.getByRole("checkbox", { name: "Select visible items" });
  expect(row).toHaveClass("mt-checkbox");
  row.focus();
  await user.keyboard(" ");
  expect(all).toHaveAttribute("aria-checked", "mixed");
  await user.click(screen.getByRole("radio", { name: "Grid view" }));
  expect(
    screen.getByRole("checkbox", { name: "Select Cover.png" }),
  ).toBeChecked();
  expect(
    screen.getByRole("checkbox", { name: "Select visible items" }),
  ).toHaveAttribute("aria-checked", "mixed");
  await user.click(
    screen.getByRole("checkbox", { name: "Select visible items" }),
  );
  expect(
    screen.getByRole("checkbox", { name: "Select Reports" }),
  ).toBeChecked();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "Cover" },
  });
  expect(
    screen.getByRole("checkbox", { name: "Select visible items" }),
  ).not.toBeChecked();
});

test("uses a standard mtone name input and submits creation with Enter", async () => {
  const user = userEvent.setup();
  const onCreateFolder = vi.fn();
  render(<Manager onCreateFolder={onCreateFolder} />);
  await user.click(screen.getByRole("button", { name: "New folder" }));
  const input = screen.getByRole("textbox", { name: "Name" });
  expect(input).toHaveClass("mt-input-control");
  await user.type(input, "Archive{Enter}");
  expect(onCreateFolder).toHaveBeenCalledExactlyOnceWith("Archive", null);
});

test.each(["list", "grid"] as const)(
  "locks to the allowed %s view without showing a view picker",
  (only) => {
    const onViewChange = vi.fn();
    const { container } = render(
      <Manager
        allowedViews={[only, only]}
        defaultView={only === "list" ? "grid" : "list"}
        onViewChange={onViewChange}
      />,
    );
    expect(container.querySelector(".mt-file-manager")).toHaveAttribute(
      "data-view",
      only,
    );
    expect(
      screen.queryByRole("radiogroup", { name: "File view" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Grid view" }),
    ).not.toBeInTheDocument();
    expect(onViewChange).not.toHaveBeenCalled();
  },
);

test("uses one segmented radio group and retains selection and admissible view across restriction changes", async () => {
  const user = userEvent.setup();
  const onViewChange = vi.fn();
  const { rerender, container } = render(
    <Manager allowedViews={[]} onViewChange={onViewChange} />,
  );
  const group = screen.getByRole("radiogroup", { name: "File view" });
  expect(group).toHaveClass("mt-segmented");
  const listView = within(group).getByRole("radio", { name: "List view" });
  expect(listView).toBeChecked();
  await user.click(screen.getByRole("checkbox", { name: "Select Cover.png" }));
  listView.focus();
  await user.keyboard("{ArrowRight}");
  expect(within(group).getByRole("radio", { name: "Grid view" })).toBeChecked();
  expect(onViewChange).toHaveBeenCalledExactlyOnceWith("grid");
  rerender(<Manager allowedViews={["list"]} onViewChange={onViewChange} />);
  expect(container.querySelector(".mt-file-manager")).toHaveAttribute(
    "data-view",
    "list",
  );
  expect(
    screen.queryByRole("radiogroup", { name: "File view" }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("checkbox", { name: "Select Cover.png" }),
  ).toBeChecked();
  rerender(
    <Manager allowedViews={["grid", "list"]} onViewChange={onViewChange} />,
  );
  const restored = screen.getByRole("radiogroup", { name: "File view" });
  expect(
    within(restored)
      .getAllByRole("radio")
      .map((r) => r.querySelector("svg")?.getAttribute("aria-label")),
  ).toEqual(["Grid view", "List view"]);
  expect(
    within(restored).getByRole("radio", { name: "List view" }),
  ).toBeChecked();
  expect(onViewChange).toHaveBeenCalledTimes(1);
});

test("honors an allowed initial grid even when list is also available", () => {
  render(<Manager defaultView="grid" />);
  expect(screen.getByRole("radio", { name: "Grid view" })).toBeChecked();
});

test.each([
  ["en", "File view", "List view", "Grid view"],
  ["zh", "文件视图", "列表视图", "网格视图"],
] as const)(
  "shows only labeled list and grid icons in %s",
  (locale, groupName, listName, gridName) => {
    render(
      <MtoneProvider locale={locale}>
        <FileManager entries={entries} />
      </MtoneProvider>,
    );
    const group = screen.getByRole("radiogroup", { name: groupName });
    for (const label of [listName, gridName]) {
      const option = within(group).getByRole("radio", { name: label });
      expect(option.textContent).toBe("");
      expect(within(option).getByRole("img", { name: label })).toBeVisible();
      expect(within(option).getByTitle(label)).toBeVisible();
    }
  },
);
