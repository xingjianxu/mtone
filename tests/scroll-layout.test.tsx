import React from "react";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import * as M from "../packages/mtone/src";

const { ScrollLayout } = M;

test("does not export internal ScrollLayout building blocks", () => {
  for (const name of ["ScrollLayoutFrame", "ScrollLayoutSlot", "ScrollLayoutViewport"]) {
    expect(M).not.toHaveProperty(name);
  }
});

test("renders one column in header, content, footer order and forwards attributes", () => {
  const ref = React.createRef<HTMLDivElement>();
  render(
    <ScrollLayout
      ref={ref}
      role="group"
      aria-label="Settings panel"
      className="custom"
      style={{ height: 300 }}
      header={<strong>Toolbar</strong>}
      footer={<button>Save</button>}
      contentProps={{ role: "region", "aria-label": "Settings", tabIndex: 0, className: "scroll-area" }}
    >
      <input aria-label="Setting" />
    </ScrollLayout>,
  );
  const root = screen.getByLabelText("Settings panel");
  expect(ref.current).toBe(root);
  expect(root).toHaveClass("mt-scroll-layout", "custom");
  expect(root).toHaveStyle({ height: "300px" });
  expect(Array.from(root.children, (node) => node.className)).toEqual([
    "mt-scroll-layout-header", "mt-scroll-layout-content scroll-area", "mt-scroll-layout-footer",
  ]);
  const region = screen.getByRole("region", { name: "Settings" });
  expect(region).toHaveAttribute("tabindex", "0");
  expect(region).toContainElement(screen.getByRole("textbox", { name: "Setting" }));
  expect(root).not.toHaveAttribute("footer");
});

test("omitted, null and conditional slots reserve no wrapper and do not remount content", () => {
  const ref = React.createRef<HTMLDivElement>();
  const body = <input aria-label="Draft" defaultValue="Original" />;
  const { rerender } = render(<ScrollLayout ref={ref}>{body}</ScrollLayout>);
  const node = screen.getByRole<HTMLInputElement>("textbox", { name: "Draft" });
  node.value = "Edited";
  expect(ref.current?.children).toHaveLength(1);
  expect(node.parentElement).not.toHaveAttribute("tabindex");

  rerender(<ScrollLayout ref={ref} header={0} footer={null}>{body}</ScrollLayout>);
  expect(ref.current?.children).toHaveLength(2);
  expect(ref.current?.firstElementChild).toHaveTextContent("0");
  expect(screen.getByRole("textbox", { name: "Draft" })).toBe(node);
  expect(node).toHaveValue("Edited");

  rerender(<ScrollLayout ref={ref} header={false} footer={<button>Save</button>}>{body}</ScrollLayout>);
  expect(ref.current?.children).toHaveLength(2);
  expect(ref.current?.lastElementChild).toContainElement(screen.getByRole("button", { name: "Save" }));
  expect(screen.getByRole("textbox", { name: "Draft" })).toBe(node);
});

test("frame and slot dividers default on and can be configured independently", () => {
  const { rerender } = render(<ScrollLayout aria-label="Panel" header="Head" footer="Foot">Body</ScrollLayout>);
  const root = screen.getByLabelText("Panel");
  const head = root.querySelector(".mt-scroll-layout-header");
  const foot = root.querySelector(".mt-scroll-layout-footer");
  expect(root).toHaveAttribute("data-bordered");
  expect(head).toHaveAttribute("data-divider");
  expect(foot).toHaveAttribute("data-divider");
  rerender(<ScrollLayout aria-label="Panel" bordered={false} divider={{ header: false }} header="Head" footer="Foot">Body</ScrollLayout>);
  expect(root).not.toHaveAttribute("data-bordered");
  expect(head).not.toHaveAttribute("data-divider");
  expect(foot).toHaveAttribute("data-divider");
  rerender(<ScrollLayout aria-label="Panel" divider={false} header="Head" footer="Foot">Body</ScrollLayout>);
  expect(root).toHaveAttribute("data-bordered");
  expect(head).not.toHaveAttribute("data-divider");
  expect(foot).not.toHaveAttribute("data-divider");
  rerender(<ScrollLayout aria-label="Panel" divider={{ header: true, footer: true }}>Body</ScrollLayout>);
  expect(root.children).toHaveLength(1);
  expect(root.querySelector("[data-divider]")).toBeNull();
});
