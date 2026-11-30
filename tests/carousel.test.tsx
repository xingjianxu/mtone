import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, test, vi } from "vitest";
import * as M from "../packages/mtone/src";

const slides = [
  <a key="one" href="#one">
    First
  </a>,
  <a key="two" href="#two">
    Second
  </a>,
  <span key="three">Third</span>,
];

test("switches with arrows, indicators, keyboard and ref; inactive content is inert", () => {
  const ref = createRef<M.CarouselHandle>();
  render(
    <M.Carousel ref={ref} aria-label="Gallery" arrows>
      {slides}
    </M.Carousel>,
  );
  const gallery = screen.getByRole("region", { name: "Gallery" });
  expect(screen.getByText("Second").closest("[data-active]")).toBeNull();
  expect(screen.getByText("Second").closest("[inert]")).not.toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "上一张" }));
  expect(gallery).toHaveAttribute("data-index", "2");
  fireEvent.keyDown(gallery, { key: "ArrowRight" });
  expect(gallery).toHaveAttribute("data-index", "0");
  fireEvent.click(screen.getByRole("button", { name: "跳转到第 2 张" }));
  expect(gallery).toHaveAttribute("data-index", "1");
  act(() => ref.current?.goTo(2, { animate: false }));
  expect(gallery).toHaveAttribute("data-index", "2");
  expect(gallery.querySelector("[data-carousel-motion]")).toBeNull();
});

test("supports controlled selection and non-looping boundaries", () => {
  const change = vi.fn();
  const { rerender } = render(
    <M.Carousel current={0} onCurrentChange={change} loop={false} arrows>
      {slides}
    </M.Carousel>,
  );
  expect(screen.getByRole("button", { name: "上一张" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "下一张" }));
  expect(change).toHaveBeenCalledWith(1);
  expect(screen.getByRole("region")).toHaveAttribute("data-index", "0");
  rerender(
    <M.Carousel current={2} loop={false} arrows>
      {slides}
    </M.Carousel>,
  );
  expect(screen.getByRole("button", { name: "下一张" })).toBeDisabled();
  expect(screen.getByRole("region")).toHaveAttribute("data-index", "2");
});

test("autoplays only when enabled and pauses on hover or explicit pause", () => {
  vi.useFakeTimers();
  try {
    render(
      <M.Carousel autoplay={{ interval: 1000, progress: true }} duration={0}>
        {slides}
      </M.Carousel>,
    );
    const gallery = screen.getByRole("region");
    act(() => vi.advanceTimersByTime(1000));
    expect(gallery).toHaveAttribute("data-index", "1");
    fireEvent.mouseEnter(gallery);
    act(() => vi.advanceTimersByTime(2000));
    expect(gallery).toHaveAttribute("data-index", "1");
    fireEvent.mouseLeave(gallery);
    fireEvent.click(screen.getByRole("button", { name: "暂停播放" }));
    act(() => vi.advanceTimersByTime(2000));
    expect(gallery).toHaveAttribute("data-index", "1");
  } finally {
    vi.useRealTimers();
  }
});

test("can wait for motion to settle, and allows an immediate imperative change", () => {
  vi.useFakeTimers();
  const settled = vi.fn();
  const ref = createRef<M.CarouselHandle>();
  try {
    render(
      <M.Carousel
        ref={ref}
        waitForAnimation
        onSettledChange={settled}
        duration={300}
      >
        {slides}
      </M.Carousel>,
    );
    act(() => ref.current?.next());
    act(() => ref.current?.next());
    expect(screen.getByRole("region")).toHaveAttribute("data-index", "1");
    expect(settled).not.toHaveBeenCalled();
    act(() => ref.current?.goTo(2, { animate: false }));
    act(() => vi.advanceTimersByTime(300));
    expect(settled.mock.calls).toEqual([[2]]);
  } finally {
    vi.useRealTimers();
  }
});

test("can place the indicator bars over dark media without changing selection", () => {
  const { rerender } = render(<M.Carousel>{slides}</M.Carousel>);
  const indicators = screen.getByRole("group", { name: "选择幻灯片" });
  expect(indicators).toHaveAttribute("data-tone", "auto");
  rerender(
    <M.Carousel indicatorTone="inverse" current={1}>
      {slides}
    </M.Carousel>,
  );
  expect(indicators).toHaveAttribute("data-tone", "inverse");
  expect(screen.getByRole("button", { name: "跳转到第 2 张" })).toHaveAttribute(
    "aria-current",
    "true",
  );
});
