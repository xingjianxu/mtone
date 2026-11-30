import { act, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import * as M from "../packages/mtone/src";

describe("Spin", () => {
  test("keeps Spinner compatible and renders a localized standalone status", () => {
    render(<><M.Spinner label="Legacy" /><M.Spin description="加载项目" size="lg" /></>);
    expect(screen.getByRole("status", { name: "Legacy" })).toHaveClass("mt-spinner");
    expect(screen.getByRole("status", { name: "加载项目" })).toBeVisible();
    expect(screen.getByText("加载项目")).toBeVisible();
  });
  test("cancels short loads and blocks embedded actions only once painted", () => {
    vi.useFakeTimers();
    try {
      const child = <button>保存</button>;
      const { rerender, container } = render(<M.Spin delay={120}>{child}</M.Spin>);
      expect(screen.queryByRole("status")).toBeNull();
      expect(container.querySelector(".mt-spin-container")).toHaveAttribute("aria-busy", "true");
      expect(container.querySelector(".mt-spin-container")).not.toHaveAttribute("inert");
      act(() => vi.advanceTimersByTime(50));
      rerender(<M.Spin delay={120} spinning={false}>{child}</M.Spin>);
      act(() => vi.advanceTimersByTime(200));
      expect(screen.queryByRole("status")).toBeNull();
      rerender(<M.Spin delay={120}>{child}</M.Spin>);
      act(() => vi.advanceTimersByTime(120));
      expect(screen.getByRole("status")).toBeVisible();
      expect(container.querySelector(".mt-spin-container")).toHaveAttribute("inert");
      rerender(<M.Spin delay={120} spinning={false}>{child}</M.Spin>);
      expect(container.querySelector(".mt-spin-container")).not.toHaveAttribute("inert");
    } finally { vi.useRealTimers(); }
  });
  test("reports determinate and indeterminate progress and applies slots", () => {
    const { rerender } = render(<M.Spin percent={145} label="导入" classNames={({ mode }) => ({ indicator: `slot-${mode}` })} />);
    expect(screen.getByRole("progressbar", { name: "导入" })).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByRole("progressbar").querySelector(".slot-standalone")).not.toBeNull();
    rerender(<M.Spin percent="auto" label="导入" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  });
  test("inherits default indicators locally and renders fullscreen outside the source container", () => {
    const { container } = render(<M.Spin.Provider indicator={<i data-testid="default-icon" />}><M.Spin fullscreen label="屏幕加载" /><M.Spin indicator={<i data-testid="own-icon" />} /></M.Spin.Provider>);
    const feedback = screen.getByRole("status", { name: "屏幕加载" });
    expect(feedback.closest("[data-mode=fullscreen]")).not.toBeNull();
    expect(container).not.toContainElement(feedback);
    expect(feedback.querySelector("[data-testid=default-icon]")).not.toBeNull();
    expect(container.querySelector("[data-testid=own-icon]")).not.toBeNull();
  });
});

test("a nonblocking embedded indicator leaves descendants interactive and allows no visual glyph", () => {
  const { container } = render(
    <M.Spin indicator={null} blockInteraction={false} description="正在加载">
      <button>编辑名称</button>
    </M.Spin>,
  );
  expect(screen.getByRole("status", { name: "正在加载" })).toBeVisible();
  expect(container.querySelector(".mt-spin-indicator")).toBeEmptyDOMElement();
  expect(container.querySelector(".mt-spin-container")).not.toHaveAttribute("inert");
  expect(screen.getByRole("button", { name: "编辑名称" })).toBeEnabled();
});
