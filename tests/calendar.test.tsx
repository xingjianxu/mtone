import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Calendar, MtoneProvider } from "../packages/mtone/src";
test("renders six weeks and selects dates with source", () => {
  const select = vi.fn();
  render(<Calendar defaultValue="2024-02-15" locale="en" onSelect={select} />);
  expect(screen.getAllByRole("gridcell")).toHaveLength(42);
  fireEvent.click(screen.getByRole("button", { name: "2024-02-29" }));
  expect(select).toHaveBeenCalledWith("2024-02-29", { source: "date" });
  expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent(
    "29",
  );
});
test("controlled value refuses changes while notifying consumer", () => {
  const change = vi.fn();
  render(<Calendar value="2024-02-15" onChange={change} />);
  fireEvent.click(screen.getByRole("button", { name: "2024-02-16" }));
  expect(change).toHaveBeenCalledWith("2024-02-16");
  expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent(
    "15",
  );
});
test("range and disabled dates prevent selection", () => {
  const select = vi.fn();
  render(
    <Calendar
      defaultValue="2024-02-15"
      validRange={["2024-02-10", "2024-02-20"]}
      disabledDate={(d) => d === "2024-02-16"}
      onSelect={select}
    />,
  );
  expect(screen.getByRole("button", { name: "2024-02-09" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "2024-02-16" }));
  expect(select).not.toHaveBeenCalled();
});
test("keyboard changes focus not selection until Enter", () => {
  const change = vi.fn();
  render(<Calendar defaultValue="2024-02-28" locale="en" onChange={change} />);
  const button = screen.getByRole("button", { name: "2024-02-28" });
  button.focus();
  fireEvent.keyDown(button, { key: "ArrowRight" });
  expect(screen.getByRole("button", { name: "2024-02-29" })).toHaveFocus();
  expect(change).not.toHaveBeenCalled();
  fireEvent.keyDown(document.activeElement!, { key: "Enter" });
  expect(change).toHaveBeenCalledWith("2024-02-29");
});
test("year view displays twelve months and clamps leap day on navigation", () => {
  const change = vi.fn();
  render(
    <Calendar
      defaultValue="2024-02-29"
      defaultMode="year"
      locale="en"
      onChange={change}
    />,
  );
  expect(screen.getAllByRole("gridcell")).toHaveLength(12);
  fireEvent.click(screen.getByRole("button", { name: "Next year" }));
  expect(change).toHaveBeenCalledWith("2025-02-28");
});
test("custom renders and provider locale", () => {
  render(
    <MtoneProvider locale="en">
      <Calendar
        defaultValue="2024-02-15"
        cellRender={(d) => (d === "2024-02-15" ? <span>Meeting</span> : null)}
        showWeek
      />
    </MtoneProvider>,
  );
  expect(screen.getByText("Meeting")).toBeInTheDocument();
  expect(
    screen.getByRole("columnheader", { name: "Week" }),
  ).toBeInTheDocument();
});
test("custom header receives guarded navigation", () => {
  const change = vi.fn();
  render(
    <Calendar
      defaultValue="2024-02-15"
      onChange={change}
      validRange={["2024-02-01", "2024-02-29"]}
      headerRender={({ onChange }) => (
        <button onClick={() => onChange("2025-01-01")}>Custom</button>
      )}
    />,
  );
  fireEvent.click(screen.getByText("Custom"));
  expect(change).toHaveBeenCalledWith("2024-02-29");
});
test("supports extreme years without invalid date containers", () => {
  const { rerender } = render(<Calendar value="0001-01-01" locale="en" />);
  expect(screen.getAllByRole("gridcell")).toHaveLength(42);
  rerender(<Calendar value="9999-12-31" locale="en" />);
  expect(screen.getAllByRole("gridcell")).toHaveLength(42);
  expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
});
test("keyboard can traverse disabled days without selecting them", () => {
  const change = vi.fn();
  render(
    <Calendar
      defaultValue="2024-02-15"
      disabledDate={(d) => d === "2024-02-16"}
      onChange={change}
    />,
  );
  const b = screen.getByRole("button", { name: "2024-02-15" });
  b.focus();
  fireEvent.keyDown(b, { key: "ArrowRight" });
  expect(screen.getByRole("button", { name: "2024-02-17" })).toHaveFocus();
});
test("controlled rejected next-month selection retains displayed month", () => {
  render(<Calendar value="2024-02-15" locale="en" />);
  fireEvent.click(screen.getByRole("button", { name: "2024-03-01" }));
  expect(screen.getByRole("grid")).toHaveAttribute("aria-label", "Feb 2024");
});
test("navigation can enter a month when corresponding day is disabled", () => {
  render(
    <Calendar
      defaultValue="2024-02-15"
      disabledDate={(d) => d === "2024-03-15"}
      locale="en"
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Next month" }));
  expect(screen.getByRole("grid")).toHaveAttribute("aria-label", "Mar 2024");
});
test("all-disabled keyboard navigation terminates without change", () => {
  const change = vi.fn();
  render(
    <Calendar
      defaultValue="2024-02-15"
      disabledDate={() => true}
      onChange={change}
    />,
  );
  expect(screen.getAllByRole("gridcell")).toHaveLength(42);
  expect(change).not.toHaveBeenCalled();
});
test("invalid input and reversed ranges fail clearly", () => {
  expect(() => render(<Calendar value="2024-02-30" />)).toThrow(RangeError);
  expect(() =>
    render(<Calendar validRange={["2024-03-01", "2024-02-01"]} />),
  ).toThrow(RangeError);
});
test("extreme year with week numbers and disabled initial value remain usable", () => {
  const { rerender } = render(<Calendar value="9999-12-31" showWeek />);
  expect(screen.getAllByRole("gridcell")).toHaveLength(42);
  rerender(
    <Calendar
      defaultValue="2024-02-15"
      disabledDate={(d) => d === "2024-02-15"}
    />,
  );
  expect(
    document.querySelectorAll('.mt-calendar-day[tabindex="0"]'),
  ).toHaveLength(1);
});
test("controlled external update preserves grid focus but never steals external focus", () => {
  const { rerender } = render(<Calendar value="2024-02-15" />);
  screen.getByRole("button", { name: "2024-02-15" }).focus();
  rerender(<Calendar value="2024-03-15" />);
  expect(screen.getByRole("button", { name: "2024-03-15" })).toHaveFocus();
  const outside = document.createElement("button");
  document.body.append(outside);
  outside.focus();
  rerender(<Calendar value="2024-04-15" />);
  expect(outside).toHaveFocus();
  outside.remove();
});
test("controlled mode can reject change", () => {
  const panel = vi.fn();
  render(
    <Calendar
      value="2024-02-15"
      mode="month"
      locale="en"
      onPanelChange={panel}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Year" }));
  expect(screen.getAllByRole("gridcell")).toHaveLength(42);
  expect(panel).toHaveBeenCalledWith("2024-02-15", "year");
});
test("Home End and shift PageDown follow configured week and year", () => {
  render(<Calendar defaultValue="2024-02-15" weekStartsOn={1} />);
  let b = screen.getByRole("button", { name: "2024-02-15" });
  b.focus();
  fireEvent.keyDown(b, { key: "Home" });
  expect(screen.getByRole("button", { name: "2024-02-12" })).toHaveFocus();
  fireEvent.keyDown(document.activeElement!, { key: "End" });
  expect(screen.getByRole("button", { name: "2024-02-18" })).toHaveFocus();
  fireEvent.keyDown(document.activeElement!, {
    key: "PageDown",
    shiftKey: true,
  });
  expect(screen.getByRole("button", { name: "2025-02-18" })).toHaveFocus();
});
test("dynamic disabledDate moves grid focus to available fallback", () => {
  const { rerender } = render(<Calendar value="2024-02-15" />);
  screen.getByRole("button", { name: "2024-02-15" }).focus();
  rerender(
    <Calendar value="2024-02-15" disabledDate={(d) => d === "2024-02-15"} />,
  );
  expect(document.activeElement).not.toBe(
    screen.getByRole("button", { name: "2024-02-15" }),
  );
  expect(document.activeElement).toHaveClass("mt-calendar-day");
});
test("year keyboard skips a fully disabled month", () => {
  render(
    <Calendar
      defaultValue="2024-02-15"
      defaultMode="year"
      disabledDate={(d) => d.startsWith("2024-03")}
    />,
  );
  const b = screen.getByRole("button", { name: "2024-02" });
  b.focus();
  fireEvent.keyDown(b, { key: "ArrowRight" });
  expect(screen.getByRole("button", { name: "2024-04" })).toHaveFocus();
});

test("does not reclaim grid focus after intentional blur to body", () => {
  const { rerender } = render(<Calendar value="2024-02-15" />);
  const b = screen.getByRole("button", { name: "2024-02-15" });
  b.focus();
  b.blur();
  expect(document.body).toHaveFocus();
  rerender(<Calendar value="2024-05-15" />);
  expect(document.body).toHaveFocus();
});

test("sweeps only between time ranges and replaces in-progress motion", () => {
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ cancel }));
  const original = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "animate",
  );
  Object.defineProperty(HTMLElement.prototype, "animate", {
    value: animate,
    configurable: true,
  });
  try {
    const change = vi.fn();
    const { rerender } = render(
      <Calendar defaultValue="2024-02-15" locale="en" onChange={change} />,
    );
    expect(animate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "2024-02-16" }));
    expect(animate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(animate).toHaveBeenNthCalledWith(
      1,
      [{ clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0)" }],
      expect.objectContaining({ duration: 180 }),
    );
    expect(animate.mock.contexts[0]).toBe(
      screen.getByRole("grid").querySelector("tbody"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenNthCalledWith(
      2,
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      expect.objectContaining({ duration: 180 }),
    );
    fireEvent.click(screen.getByRole("button", { name: /^Year$/ }));
    expect(animate).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Next year" }));
    expect(animate).toHaveBeenCalledTimes(3);
    rerender(
      <Calendar
        defaultValue="2024-02-15"
        locale="en"
        animation="none"
        onChange={change}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Next year" }));
    expect(animate).toHaveBeenCalledTimes(3);
    expect(change).toHaveBeenLastCalledWith("2026-02-16");
  } finally {
    if (original)
      Object.defineProperty(HTMLElement.prototype, "animate", original);
    else delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  }
});

test("commits a reversed cross-month range only after picking both days", () => {
  const change = vi.fn();
  const valueChange = vi.fn();
  const select = vi.fn();
  render(
    <Calendar
      selectionMode="range"
      defaultPanelDate="2024-03-15"
      locale="en"
      onChange={change}
      onValueChange={valueChange}
      onSelect={select}
    />,
  );
  const pick = (name: string) =>
    fireEvent.click(screen.getByRole("button", { name }));
  expect(screen.getByRole("grid")).toHaveAttribute(
    "aria-multiselectable",
    "true",
  );
  pick("2024-03-04");
  expect(select).toHaveBeenCalledWith("2024-03-04", { source: "date" });
  expect(change).not.toHaveBeenCalled();
  pick("Previous month");
  expect(select).toHaveBeenCalledTimes(1);
  expect(change).not.toHaveBeenCalled();
  pick("2024-02-27");
  expect(change).toHaveBeenCalledExactlyOnceWith(["2024-02-27", "2024-03-04"]);
  expect(valueChange).toHaveBeenCalledExactlyOnceWith([
    "2024-02-27",
    "2024-03-04",
  ]);
  expect(screen.getByRole("button", { name: "2024-02-27" })).toHaveAttribute(
    "data-range-start",
  );
  expect(screen.getByRole("button", { name: "2024-02-29" })).toHaveAttribute(
    "data-in-range",
  );
  expect(screen.getByRole("button", { name: "2024-03-04" })).toHaveAttribute(
    "data-range-end",
  );
  expect(screen.getAllByRole("gridcell", { selected: true })).toHaveLength(7);
});

test("blocks invalid ranges and can cancel a draft or select a single-day range", () => {
  const change = vi.fn();
  render(
    <Calendar
      selectionMode="range"
      defaultPanelDate="2024-02-15"
      locale="en"
      validRange={["2024-02-10", "2024-02-25"]}
      disabledDate={(d) => d === "2024-02-16"}
      onChange={change}
    />,
  );
  const day = (name: string) => screen.getByRole("button", { name });
  expect(day("2024-02-09")).toBeDisabled();
  expect(day("2024-02-16")).toBeDisabled();
  fireEvent.keyDown(day("2024-02-14"), { key: "Enter" });
  fireEvent.keyDown(day("2024-02-18"), { key: " " });
  expect(change).not.toHaveBeenCalled();
  expect(screen.getByRole("status")).toHaveTextContent(
    "includes unavailable dates",
  );
  fireEvent.keyDown(day("2024-02-18"), { key: "Escape" });
  expect(
    screen.queryByRole("gridcell", { selected: true }),
  ).not.toBeInTheDocument();
  fireEvent.click(day("2024-02-19"));
  fireEvent.click(day("2024-02-19"));
  expect(change).toHaveBeenCalledExactlyOnceWith(["2024-02-19", "2024-02-19"]);
  expect(day("2024-02-19")).toHaveAttribute("data-range-start");
  expect(day("2024-02-19")).toHaveAttribute("data-range-end");
});

test("year view navigates without committing and a controlled value may decline or clear the range", () => {
  const change = vi.fn();
  const panel = vi.fn();
  const renderRange = (value: readonly [string, string] | null) => (
    <Calendar
      selectionMode="range"
      defaultMode="year"
      locale="en"
      defaultPanelDate="2024-02-01"
      value={value}
      onChange={change}
      onPanelChange={panel}
    />
  );
  const { rerender } = render(renderRange(["2024-02-23", "2024-02-25"]));
  fireEvent.click(screen.getByRole("button", { name: "2024-02" }));
  expect(panel).toHaveBeenCalledWith("2024-02-01", "month");
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "2024-02-14" }));
  fireEvent.click(screen.getByRole("button", { name: "2024-02-18" }));
  expect(change).toHaveBeenCalledExactlyOnceWith(["2024-02-14", "2024-02-18"]);
  expect(screen.getByRole("button", { name: "2024-02-23" })).toHaveAttribute(
    "data-range-start",
  );
  expect(
    screen.getByRole("button", { name: "2024-02-14" }),
  ).not.toHaveAttribute("data-range-start");
  rerender(renderRange(null));
  expect(
    screen.queryByRole("gridcell", { selected: true }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("grid", { name: "Feb 2024" })).toBeInTheDocument();
});

test("rejects invalid ISO range props", () => {
  expect(() =>
    render(
      <Calendar selectionMode="range" value={["2024-02-20", "2024-02-10"]} />,
    ),
  ).toThrow(RangeError);
  expect(() =>
    render(
      <Calendar
        selectionMode="range"
        defaultValue={["2024-02-30", "2024-03-01"]}
      />,
    ),
  ).toThrow(RangeError);
});

test("keeps month navigation disabled when a range Calendar is disabled", () => {
  render(
    <Calendar
      selectionMode="range"
      defaultMode="year"
      disabled
      defaultPanelDate="2024-02-01"
      locale="en"
    />,
  );
  expect(screen.getByRole("button", { name: "2024-02" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Next year" })).toBeDisabled();
});

test("independent single selection can be empty and survives panel browsing", () => {
  const change = vi.fn();
  const panelChange = vi.fn();
  const select = vi.fn();
  render(
    <Calendar
      independentSelection
      defaultPanelDate="2024-02-15"
      locale="en"
      onChange={change}
      onSelect={select}
      onPanelChange={panelChange}
    />,
  );
  expect(screen.queryAllByRole("gridcell", { selected: true })).toHaveLength(0);
  fireEvent.click(screen.getByRole("button", { name: "2024-02-16" }));
  expect(change).toHaveBeenCalledOnce();
  expect(change).toHaveBeenCalledWith("2024-02-16");
  expect(select).toHaveBeenCalledWith("2024-02-16", { source: "date" });
  expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent(
    "16",
  );
  fireEvent.click(screen.getByRole("button", { name: "Next month" }));
  expect(panelChange).toHaveBeenCalledWith("2024-03-16", "month");
  expect(screen.getByRole("button", { name: "2024-03-15" })).toBeVisible();
  expect(screen.queryAllByRole("gridcell", { selected: true })).toHaveLength(0);
  expect(change).toHaveBeenCalledOnce();
  expect(select).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
  expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent(
    "16",
  );
});

test("independent Calendar supports controlled panel date and clearing selection", () => {
  const change = vi.fn();
  const panelChange = vi.fn();
  const props = {
    independentSelection: true,
    locale: "en",
    onChange: change,
    onPanelChange: panelChange,
  } as const;
  const { rerender } = render(
    <Calendar {...props} value="2024-02-16" panelDate="2024-02-15" />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Next month" }));
  expect(panelChange).toHaveBeenCalledWith("2024-03-15", "month");
  expect(change).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "2024-02-15" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "2024-03-15" })).toBeNull();
  rerender(<Calendar {...props} value="2024-02-16" panelDate="2024-03-15" />);
  expect(screen.getByRole("button", { name: "2024-03-15" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "2024-03-15" }));
  expect(change).toHaveBeenCalledWith("2024-03-15");
  rerender(<Calendar {...props} value="2024-03-15" panelDate="2024-03-15" />);
  expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent(
    "15",
  );
  rerender(<Calendar {...props} value={null} panelDate="2024-03-15" />);
  expect(screen.queryAllByRole("gridcell", { selected: true })).toHaveLength(0);
  expect(screen.getByRole("button", { name: "2024-03-15" })).toBeVisible();
});

test("Calendar describes days accessibly without changing their date names", () => {
  const seed = {
    defaultValue: "2024-02-15",
    getDateDescription: (date: string) =>
      date === "2024-02-15" ? "2 meetings" : undefined,
  };
  const { rerender } = render(
    <>
      <Calendar {...seed} />
      <Calendar {...seed} />
    </>,
  );
  const described = screen.getAllByRole("button", { name: "2024-02-15" });
  expect(described).toHaveLength(2);
  expect(described[0]).toHaveAccessibleDescription("2 meetings");
  expect(described[1]).toHaveAccessibleDescription("2 meetings");
  expect(described[0].getAttribute("aria-describedby")).not.toBe(
    described[1].getAttribute("aria-describedby"),
  );
  for (const empty of screen.getAllByRole("button", { name: "2024-02-16" }))
    expect(empty).not.toHaveAttribute("aria-describedby");
  rerender(<Calendar {...seed} mode="year" />);
  expect(screen.getByRole("button", { name: "2024-02" })).not.toHaveAttribute(
    "aria-describedby",
  );
});

test("independent keyboard browsing and year drilldown do not select dates", () => {
  const change = vi.fn();
  const panelChange = vi.fn();
  render(
    <Calendar
      independentSelection
      defaultValue={null}
      defaultPanelDate="2024-02-29"
      defaultMode="year"
      locale="en"
      onChange={change}
      onPanelChange={panelChange}
    />,
  );
  const feb = screen.getByRole("button", { name: "2024-02" });
  feb.focus();
  fireEvent.keyDown(feb, { key: "Enter" });
  const last = screen.getByRole("button", { name: "2024-02-29" });
  expect(last).toHaveFocus();
  fireEvent.keyDown(last, { key: "ArrowRight" });
  expect(screen.getByRole("button", { name: "2024-03-01" })).toHaveFocus();
  expect(panelChange).toHaveBeenLastCalledWith("2024-03-01", "month");
  expect(change).not.toHaveBeenCalled();
  fireEvent.keyDown(document.activeElement!, { key: "Enter" });
  expect(change).toHaveBeenCalledWith("2024-03-01");
});
