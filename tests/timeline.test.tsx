import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Timeline } from "../packages/mtone/src";

test("renders semantic ordered items with title and content", () => {
  render(
    <Timeline
      aria-label="History"
      items={[
        { time: "Today", title: "Created", content: "by Me" },
        { content: "Saved" },
      ]}
    />,
  );
  expect(screen.getByRole("list", { name: "History" }).tagName).toBe("OL");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByText("Today")).toHaveClass("mt-timeline-time");
  expect(screen.getByText("Created")).toHaveClass("mt-timeline-title");
  expect(screen.getByText("by Me")).toHaveClass("mt-timeline-content");
});
test("reverses without mutating input and supports explicit loading", () => {
  const items = Object.freeze([
    { content: "A" },
    { content: "B" },
    { content: "Waiting", loading: true },
  ]);
  render(<Timeline items={items} reverse />);
  expect(screen.getAllByRole("listitem").map((e) => e.textContent)).toEqual([
    "Waiting",
    "B",
    "A",
  ]);
  expect(items[0].content).toBe("A");
  expect(screen.getByText("Waiting").closest("li")).toHaveAttribute(
    "aria-busy",
    "true",
  );
});
test("supports alternate, explicit placement, time and custom icon", () => {
  render(
    <Timeline
      mode="alternate"
      items={[
        { content: "First", time: "Date", icon: <b>!</b> },
        { content: "New", placement: "start" },
        { content: "End", placement: "end" },
      ]}
    />,
  );
  const rows = screen.getAllByRole("listitem");
  expect(rows.map((e) => e.getAttribute("data-placement"))).toEqual([
    "start",
    "start",
    "end",
  ]);
  expect(screen.getByText("Date")).toBeInTheDocument();
  expect(screen.getByText("!")).toBeInTheDocument();
});
test("applies horizontal, filled, semantic styles and native ref", () => {
  const ref = createRef<HTMLOListElement>();
  render(
    <Timeline
      ref={ref}
      orientation="horizontal"
      variant="filled"
      timeWidth={100}
      classNames={{ content: "custom" }}
      styles={{ title: { fontWeight: 600 } }}
      items={[{ title: "T", content: "C", color: "red", loading: true }]}
    />,
  );
  expect(ref.current).toHaveAttribute("data-orientation", "horizontal");
  expect(ref.current).toHaveAttribute("data-variant", "filled");
  expect(ref.current?.style.getPropertyValue("--mt-timeline-time-width")).toBe(
    "100px",
  );
  expect(screen.getByText("C")).toHaveClass("custom");
  expect(screen.getByText("T")).toHaveStyle({ fontWeight: 600 });
  expect(screen.getByRole("listitem")).toHaveAttribute("aria-busy", "true");
});
test("handles empty items and zero-valued content", () => {
  const { rerender } = render(<Timeline />);
  expect(screen.queryByRole("listitem")).toBeNull();
  rerender(<Timeline items={[{ title: 0, content: 0, icon: null }]} />);
  expect(screen.getAllByText("0")).toHaveLength(2);
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
});

test("combines theme tones, marker variants and item-specific semantic styling", () => {
  render(
    <Timeline
      classNames={{ rail: "global-rail", title: "global-title" }}
      items={[
        {
          title: "Colored",
          tone: "success",
          variant: "filled",
          rail: "dashed",
          classNames: { rail: "item-rail", title: "item-title" },
          styles: { title: { fontWeight: 700 } },
        },
        {
          title: "Custom",
          tone: "error",
          color: "rebeccapurple",
          rail: "none",
        },
        { title: "Last" },
      ]}
    />,
  );
  const [colored, custom, last] = screen.getAllByRole("listitem");
  expect(colored.style.getPropertyValue("--mt-timeline-color")).toBe(
    "var(--mt-status-success-icon)",
  );
  expect(custom.style.getPropertyValue("--mt-timeline-color")).toBe(
    "rebeccapurple",
  );
  expect(colored).toHaveAttribute("data-variant", "filled");
  expect(colored.querySelector(".mt-timeline-tail")).toHaveClass(
    "global-rail",
    "item-rail",
  );
  expect(colored.querySelector(".mt-timeline-tail")).toHaveAttribute(
    "data-rail",
    "dashed",
  );
  expect(custom.querySelector(".mt-timeline-tail")).toBeNull();
  expect(last.querySelector(".mt-timeline-tail")).toBeNull();
  expect(screen.getByText("Colored")).toHaveClass("global-title", "item-title");
  expect(screen.getByText("Colored")).toHaveStyle({ fontWeight: 700 });
});

test("retains logical placements while overriding the time-column width", () => {
  render(
    <Timeline
      mode="alternate"
      timeWidth="25%"
      items={[
        { time: "12:00", title: "First", rail: "none" },
        { time: "13:00", title: "Second", rail: "dashed" },
        { title: "Third" },
      ]}
    />,
  );
  const list = screen.getByRole("list");
  expect(list.style.getPropertyValue("--mt-timeline-time-width")).toBe("25%");
  const [first, second, third] = screen.getAllByRole("listitem");
  expect(first).toHaveAttribute("data-placement", "start");
  expect(second).toHaveAttribute("data-placement", "end");
  expect(first.querySelector(".mt-timeline-tail")).toBeNull();
  expect(second.querySelector(".mt-timeline-tail")).toHaveAttribute(
    "data-rail",
    "dashed",
  );
  expect(third.querySelector(".mt-timeline-tail")).toBeNull();
});
