import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Button, Drawer } from "../packages/mtone/src";

test("opens from the bottom with configurable geometry, header actions, and close behavior", () => {
  const change = vi.fn();
  render(
    <Drawer
      title="抽屉"
      defaultOpen
      placement="bottom"
      size={260}
      extra={<Button>保存</Button>}
      closeButton={{ position: "start", disabled: true, label: "关闭面板" }}
      keyboard={false}
      onOpenChange={change}
    >
      内容
    </Drawer>,
  );
  const drawer = screen.getByRole("dialog", { name: "抽屉" });
  expect(drawer).toHaveAttribute("data-placement", "bottom");
  expect(drawer.style.getPropertyValue("--mt-drawer-size")).toBe("260px");
  expect(screen.getByRole("button", { name: "保存" })).toBeVisible();
  expect(screen.getByRole("button", { name: "关闭面板" })).toBeDisabled();
  fireEvent.keyDown(drawer, { key: "Escape" });
  expect(change).not.toHaveBeenCalled();
});

test("supports inline mounting, loading and semantic slots", () => {
  const { container } = render(
    <Drawer
      title="抽屉"
      defaultOpen
      container={false}
      mask={false}
      loading
      classNames={{ body: "drawer-test-body" }}
    >
      实际内容
    </Drawer>,
  );
  const drawer = screen.getByRole("dialog", { name: "抽屉" });
  expect(container).toContainElement(drawer);
  expect(container.querySelector(".drawer-test-body")).toHaveAttribute(
    "aria-busy",
    "true",
  );
  expect(screen.getByRole("status")).toBeVisible();
  expect(screen.queryByText("实际内容")).not.toBeInTheDocument();
  expect(document.querySelector(".mt-drawer-backdrop")).toBeNull();
});

test("resizes with the keyboard, clamps bounds, and reports callbacks", () => {
  const resize = vi.fn();
  const start = vi.fn();
  const end = vi.fn();
  render(
    <Drawer
      title="抽屉"
      defaultOpen
      placement="left"
      size={260}
      resizable={{
        min: 230,
        max: 270,
        onResize: resize,
        onResizeStart: start,
        onResizeEnd: end,
      }}
    >
      内容
    </Drawer>,
  );
  const handle = screen.getByRole("separator", { name: "调整抽屉尺寸" });
  fireEvent.keyDown(handle, { key: "ArrowRight" });
  expect(handle).toHaveAttribute("aria-valuenow", "268");
  fireEvent.keyDown(handle, { key: "ArrowRight", shiftKey: true });
  expect(handle).toHaveAttribute("aria-valuenow", "270");
  expect(resize.mock.calls).toEqual([[268], [270]]);
  expect(start).toHaveBeenCalledTimes(2);
  expect(end).toHaveBeenCalledTimes(2);
});

test("can retain mounted state, and unmounts on dismissal by default", async () => {
  const { unmount } = render(
    <Drawer title="保留" unmountOnClose={false} trigger={<Button>打开</Button>}>
      <input aria-label="表单字段" defaultValue="起始值" />
    </Drawer>,
  );
  fireEvent.click(screen.getByRole("button", { name: "打开" }));
  fireEvent.change(screen.getByRole("textbox", { name: "表单字段" }), {
    target: { value: "修改值" },
  });
  fireEvent.click(screen.getByRole("button", { name: "关闭" }));
  expect(
    screen.queryByRole("dialog", { name: "保留" }),
  ).not.toBeInTheDocument();
  expect(screen.getByLabelText("表单字段")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "打开" }));
  expect(screen.getByRole("textbox", { name: "表单字段" })).toHaveValue(
    "修改值",
  );
  unmount();
  render(
    <Drawer title="卸载" defaultOpen>
      <input aria-label="清除字段" />
    </Drawer>,
  );
  fireEvent.click(screen.getByRole("button", { name: "关闭" }));
  expect(screen.queryByLabelText("清除字段")).not.toBeInTheDocument();
});
