import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { DatePicker, MtoneProvider } from "../packages/mtone/src";
import {
  parsePickerText,
  formatPickerValue,
} from "../packages/mtone/src/date-picker-model";

it("translates displayed week, quarter, and minute values without timezone conversion", () => {
  expect(parsePickerText("2020-W53", "week")).toBe("2020-12-28");
  expect(parsePickerText("2021-W53", "week")).toBeNull();
  expect(formatPickerValue("2024-07-01", "quarter")).toBe("2024-Q3");
  expect(parsePickerText("2024-02-29 23:59", "datetime")).toBe(
    "2024-02-29T23:59",
  );
  expect(parsePickerText("2025-02-29", "date")).toBeNull();
});

it("keeps range selection in a draft until confirmed", () => {
  const change = vi.fn();
  render(
    <MtoneProvider locale="en">
      <DatePicker
        mode="range"
        label="Window"
        panelDate="2026-02-01"
        confirm
        onValueChange={change}
      />
    </MtoneProvider>,
  );
  fireEvent.click(
    screen.getByRole("combobox", { name: "Window · Start date" }),
  );
  const popup = within(screen.getByRole("dialog"));
  fireEvent.click(popup.getByRole("gridcell", { name: "2026-02-12" }));
  fireEvent.click(popup.getByRole("gridcell", { name: "2026-02-05" }));
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(popup.getByRole("button", { name: "Apply" }));
  expect(change).toHaveBeenCalledWith(["2026-02-05", "2026-02-12"]);
});

it("disables unavailable days in the grid and skips them with arrows", () => {
  const change = vi.fn();
  render(
    <MtoneProvider locale="en">
      <DatePicker
        label="Ship"
        defaultValue="2026-02-05"
        min="2026-02-01"
        max="2026-02-28"
        disabledDate={(d) => d === "2026-02-06"}
        onValueChange={change}
      />
    </MtoneProvider>,
  );
  fireEvent.click(screen.getByRole("combobox", { name: "Ship" }));
  const popup = within(screen.getByRole("dialog"));
  const from = popup.getByRole("gridcell", { name: "2026-02-05" });
  const next = popup.getByRole("gridcell", { name: "2026-02-07" });
  expect(popup.getByRole("gridcell", { name: "2026-02-06" })).toBeDisabled();
  expect(popup.getByRole("button", { name: "Previous period" })).toBeDisabled();
  fireEvent.keyDown(from, { key: "ArrowRight" });
  expect(next).toHaveFocus();
  fireEvent.click(next);
  expect(change).toHaveBeenCalledWith("2026-02-07");
});

it("supports multi-select, quick presets and dates with distinct range times", () => {
  const changes = vi.fn();
  const { unmount } = render(
    <MtoneProvider locale="en">
      <DatePicker
        mode="multiple"
        label="Pick days"
        panelDate="2026-02-01"
        presets={[
          { label: "Pinned", value: () => ["2026-02-06", "2026-02-03"] },
        ]}
        onValueChange={changes}
      />
    </MtoneProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Pick days" }));
  fireEvent.click(screen.getByRole("button", { name: "Pinned" }));
  expect(changes).toHaveBeenLastCalledWith(["2026-02-03", "2026-02-06"]);
  fireEvent.click(screen.getByRole("gridcell", { name: "2026-02-03" }));
  expect(changes).toHaveBeenLastCalledWith(["2026-02-06"]);
  unmount();
  render(
    <MtoneProvider locale="en">
      <DatePicker
        mode="range"
        precision="datetime"
        label="Window"
        panelDate="2026-02-01"
        onValueChange={changes}
      />
    </MtoneProvider>,
  );
  fireEvent.click(
    screen.getByRole("combobox", { name: "Window · Start date and time" }),
  );
  fireEvent.change(screen.getByLabelText("Start time"), {
    target: { value: "12:30" },
  });
  fireEvent.click(screen.getByRole("gridcell", { name: "2026-02-05" }));
  fireEvent.click(screen.getByRole("gridcell", { name: "2026-02-06" }));
  fireEvent.change(screen.getByLabelText("End time"), {
    target: { value: "18:30" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(changes).toHaveBeenLastCalledWith([
    "2026-02-05T12:30",
    "2026-02-06T18:30",
  ]);
});

it("opens on input click without stealing focus or exposing an icon button", () => {
  render(<DatePicker label="Dispatch" panelDate="2026-02-01" />);
  const input = screen.getByLabelText("Dispatch");
  input.focus();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  fireEvent.click(input);
  expect(input).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("dialog")).toHaveAttribute("data-open");
  expect(input).toHaveFocus();
  fireEvent.click(input);
  expect(screen.getByRole("dialog")).toHaveAttribute("data-open");
  expect(input).toHaveFocus();
});

it("does not open from read-only or disabled inputs", () => {
  render(
    <>
      <DatePicker label="Read only" readOnly />
      <DatePicker label="Unavailable" disabled />
    </>,
  );
  fireEvent.click(screen.getByLabelText("Read only"));
  fireEvent.click(screen.getByLabelText("Unavailable"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("clears the date from the shared trailing icon without opening the calendar", () => {
  render(
    <MtoneProvider locale="en">
      <DatePicker label="Dispatch" defaultValue="2026-02-01" />
    </MtoneProvider>,
  );
  const input = screen.getByRole("combobox", { name: "Dispatch" });
  const clear = screen.getByRole("button", { name: "Clear date" });
  expect(clear.querySelector(".mt-date-calendar-icon")).toBeInTheDocument();
  expect(clear.querySelector(".mt-date-clear-icon")).toBeInTheDocument();
  fireEvent.click(clear);
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(input).toHaveAttribute("aria-expanded", "false");
  expect(
    screen.queryByRole("button", { name: "Clear date" }),
  ).not.toBeInTheDocument();
});

it("edits range endpoints separately and exposes adjacent periods", () => {
  const change = vi.fn();
  render(
    <MtoneProvider locale="en">
      <DatePicker
        mode="range"
        label="Window"
        panelDate="2026-02-01"
        onValueChange={change}
      />
    </MtoneProvider>,
  );
  const start = screen.getByRole("combobox", { name: "Window · Start date" });
  const end = screen.getByRole("combobox", { name: "Window · End date" });
  fireEvent.click(start);
  expect(screen.getAllByRole("grid")).toHaveLength(2);
  expect(screen.getByRole("gridcell", { name: "2026-03-04" })).toBeEnabled();
  fireEvent.change(start, { target: { value: "2026-02-04" } });
  fireEvent.keyDown(start, { key: "Enter" });
  expect(end).toHaveFocus();
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("gridcell", { name: "2026-03-04" }));
  expect(change).toHaveBeenLastCalledWith(["2026-02-04", "2026-03-04"]);
  expect(end).toHaveValue("2026-03-04");
});

it("uses both years in range month mode and connects the range across them", () => {
  render(
    <DatePicker
      mode="range"
      precision="month"
      label="Plan"
      defaultValue={["2026-11-01", "2027-02-01"]}
    />,
  );
  fireEvent.click(screen.getByRole("combobox", { name: "Plan · 开始月份" }));
  expect(screen.getAllByRole("grid")).toHaveLength(2);
  expect(screen.getByRole("gridcell", { name: "2026-12-01" })).toHaveAttribute(
    "data-in-range",
  );
  expect(screen.getByRole("gridcell", { name: "2027-01-01" })).toHaveAttribute(
    "data-in-range",
  );
  expect(screen.getByRole("gridcell", { name: "2027-02-01" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

it.each(["single", "multiple", "range"] as const)(
  "shares the full week grid and year navigation in %s mode",
  (mode) => {
    const props = {
      label: "Release",
      precision: "week" as const,
      panelDate: "2026-02-01",
      confirm: true,
    };
    render(
      <MtoneProvider locale="en">
        {mode === "range" ? (
          <DatePicker {...props} mode="range" />
        ) : mode === "multiple" ? (
          <DatePicker {...props} mode="multiple" />
        ) : (
          <DatePicker {...props} />
        )}
      </MtoneProvider>,
    );
    const trigger =
      mode === "range"
        ? screen.getByRole("combobox", { name: "Release · Start week" })
        : screen.getByRole(mode === "single" ? "combobox" : "button", {
            name: "Release",
          });
    fireEvent.click(trigger);
    const dialog = within(screen.getByRole("dialog"));
    const grid = within(dialog.getAllByRole("grid")[0]);
    expect(grid.getAllByRole("columnheader")).toHaveLength(8);
    const week = grid.getByRole("gridcell", { name: "2026-02-02" });
    expect(week.querySelector(".mt-date-week-number")).toHaveTextContent("06");
    expect(week.children).toHaveLength(8);
    fireEvent.click(week);
    expect(week).toHaveAttribute("aria-selected", "true");
    expect(dialog.getByRole("button", { name: "Next year" })).toBeEnabled();
  },
);

it("retains a custom week cell as the full row label", () => {
  render(
    <DatePicker
      precision="week"
      label="Release"
      panelDate="2026-02-01"
      cellRender={(date, label) =>
        date === "2026-02-02" ? <span>Custom {label}</span> : undefined
      }
    />,
  );
  fireEvent.click(screen.getByRole("combobox", { name: "Release" }));
  const week = screen.getByRole("gridcell", { name: "2026-02-02" });
  expect(week).toHaveTextContent("Custom 2026-W06");
  expect(week).not.toHaveClass("mt-date-week-cell");
});

it("edits one datetime chip using the common calendar and rejects duplicates", () => {
  const changes = vi.fn();
  render(
    <MtoneProvider locale="en">
      <DatePicker mode="multiple" precision="datetime" label="Reminders"
        defaultValue={["2026-02-05T09:30", "2026-02-08T09:30"]}
        onValueChange={changes} />
    </MtoneProvider>,
  );
  const edit = () => fireEvent.click(screen.getByRole("button", { name: "Edit 2026-02-05 09:30" }));
  edit();
  const popup = () => within(screen.getByRole("dialog"));
  expect(popup().getByLabelText("Time")).toHaveValue("09:30");
  expect(popup().getByRole("gridcell", { name: "2026-02-08" })).toBeDisabled();
  fireEvent.click(popup().getByRole("gridcell", { name: "2026-02-06" }));
  fireEvent.click(popup().getByRole("button", { name: "Cancel" }));
  expect(changes).not.toHaveBeenCalled();
  edit();
  fireEvent.change(popup().getByLabelText("Time"), { target: { value: "18:00" } });
  fireEvent.click(popup().getByRole("button", { name: "Apply" }));
  expect(changes).toHaveBeenCalledExactlyOnceWith(["2026-02-05T18:00", "2026-02-08T09:30"]);
  expect(screen.getByRole("button", { name: "Edit 2026-02-05 18:00" })).toBeVisible();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("removes a date chip or clears all without opening the calendar", () => {
  const change = vi.fn();
  render(
    <MtoneProvider locale="en">
      <DatePicker mode="multiple" label="Days" name="days"
        defaultValue={["2026-02-05", "2026-02-08"]} onValueChange={change} />
    </MtoneProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Remove 2026-02-05" }));
  expect(change).toHaveBeenLastCalledWith(["2026-02-08"]);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.querySelector('input[name="days"]')).toHaveValue('["2026-02-08"]');
  fireEvent.click(screen.getByRole("button", { name: "Clear date" }));
  expect(change).toHaveBeenLastCalledWith([]);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("blocks native submission for invalid single text and submits only corrected or cleared values", () => {
  const submit = vi.fn();
  const change = vi.fn();
  const { container } = render(
    <form onSubmit={(event) => {
      event.preventDefault();
      submit(new FormData(event.currentTarget).get("visit"));
    }}>
      <DatePicker
        label="Visit"
        name="visit"
        precision="datetime"
        defaultValue="2000-01-01T09:00"
        onValueChange={change}
      />
      <input aria-label="Required reference" required defaultValue="ref" />
      <button>Save</button>
    </form>,
  );
  const form = container.querySelector("form")!;
  const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Visit" });
  fireEvent.change(input, { target: { value: "2000-01-01 25:00" } });
  expect(input.validity.customError).toBe(true);
  act(() => form.requestSubmit());
  expect(submit).not.toHaveBeenCalled();
  expect(change).not.toHaveBeenCalled();
  expect(input).toHaveAttribute("aria-invalid", "true");
  fireEvent.blur(input);
  expect(new FormData(form).get("visit")).toBe("2000-01-01T09:00");
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(submit).not.toHaveBeenCalled();

  fireEvent.change(input, { target: { value: "2000-01-01 12:30" } });
  expect(input.validity.customError).toBe(false);
  act(() => form.requestSubmit());
  expect(submit).toHaveBeenLastCalledWith("2000-01-01T12:30");

  fireEvent.change(input, { target: { value: "" } });
  act(() => form.requestSubmit());
  expect(submit).toHaveBeenLastCalledWith("");
  fireEvent.change(screen.getByLabelText("Required reference"), { target: { value: "" } });
  act(() => form.requestSubmit());
  expect(submit).toHaveBeenCalledTimes(2);
});

it("marks only the invalid range endpoint and clears its native error after correction", () => {
  const { container } = render(
    <form>
      <MtoneProvider locale="en">
        <DatePicker
          mode="range"
          label="Window"
          name="window"
          defaultValue={["2000-01-21", "2000-01-25"]}
        />
      </MtoneProvider>
    </form>,
  );
  const form = container.querySelector("form")!;
  const start = screen.getByRole<HTMLInputElement>("combobox", { name: "Window · Start date" });
  const end = screen.getByRole<HTMLInputElement>("combobox", { name: "Window · End date" });
  fireEvent.change(end, { target: { value: "2000-02-31" } });
  fireEvent.blur(end);
  fireEvent.focus(start);
  expect(start.validity.customError).toBe(false);
  expect(end.validity.customError).toBe(true);
  expect(end).toHaveAttribute("aria-invalid", "true");
  act(() => expect(form.checkValidity()).toBe(false));

  fireEvent.change(end, { target: { value: "2000-02-25" } });
  fireEvent.blur(end);
  expect(form.checkValidity()).toBe(true);
  expect(new FormData(form).get("window")).toBe(JSON.stringify(["2000-01-21", "2000-02-25"]));
});

it("resets all uncontrolled date modes and closes pending input without callbacks", async () => {
  const change = vi.fn();
  render(
    <MtoneProvider locale="en">
      <form aria-label="Schedule">
        <DatePicker label="Single" name="single" defaultValue="2026-02-01" onValueChange={change} />
        <DatePicker label="Range" name="range" mode="range"
          defaultValue={["2026-02-01", "2026-02-07"]} onValueChange={change} />
        <DatePicker label="Multiple" name="multiple" mode="multiple"
          defaultValue={["2026-02-04", "2026-02-05"]} onValueChange={change} />
      </form>
    </MtoneProvider>,
  );
  const form = screen.getByRole<HTMLFormElement>("form", { name: "Schedule" });
  for (const button of screen.getAllByRole("button", { name: "Clear date" })) fireEvent.click(button);
  expect(Object.fromEntries(new FormData(form))).toEqual({ single: "", range: "null", multiple: "[]" });
  fireEvent.click(screen.getByRole("combobox", { name: "Range · Start date" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  change.mockClear();
  await act(async () => form.reset());
  expect(change).not.toHaveBeenCalled();
  expect(screen.getByRole("combobox", { name: "Single" })).toHaveValue("2026-02-01");
  expect(screen.getByRole("combobox", { name: "Range · Start date" })).toHaveValue("2026-02-01");
  expect(screen.getByRole("combobox", { name: "Range · End date" })).toHaveValue("2026-02-07");
  expect(screen.getByRole("button", { name: "Edit 2026-02-04" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(Object.fromEntries(new FormData(form))).toEqual({
    single: "2026-02-01", range: '["2026-02-01","2026-02-07"]', multiple: '["2026-02-04","2026-02-05"]',
  });
});

it("honors canceled native reset and leaves controlled dates to the parent", async () => {
  const change = vi.fn();
  render(
    <MtoneProvider locale="en">
      <form aria-label="Pinned dates" onReset={event => event.preventDefault()}>
        <DatePicker label="Editable" name="editable" defaultValue="2026-02-01" />
      </form>
      <form aria-label="Controlled dates">
        <DatePicker label="Fixed" name="fixed" value="2026-02-04" onValueChange={change} />
        <DatePicker label="Disabled" name="disabled" disabled defaultValue="2026-02-06" />
      </form>
    </MtoneProvider>,
  );
  const pinned = screen.getByRole<HTMLFormElement>("form", { name: "Pinned dates" });
  const controlled = screen.getByRole<HTMLFormElement>("form", { name: "Controlled dates" });
  const editable = screen.getByRole("combobox", { name: "Editable" });
  fireEvent.change(editable, { target: { value: "2026-02-12" } });
  await act(async () => {
    pinned.reset();
    controlled.reset();
  });
  expect(editable).toHaveValue("2026-02-12");
  expect(new FormData(pinned).get("editable")).toBe("2026-02-12");
  expect(Object.fromEntries(new FormData(controlled))).toEqual({ fixed: "2026-02-04" });
  expect(change).not.toHaveBeenCalled();
});
