import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import {
  FileManager,
  MtoneProvider,
  type FileManagerProps,
} from "../packages/mtone/src";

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
  render(<Manager onMove={vi.fn()} />);
  await user.click(screen.getByRole("checkbox", { name: "Select Reports" }));
  await user.click(screen.getByRole("button", { name: "Move" }));
  const dialog = screen.getByRole("dialog");
  expect(within(dialog).queryByRole("option", { name: "Reports" })).toBeNull();
  expect(within(dialog).queryByRole("option", { name: /Nested$/ })).toBeNull();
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
