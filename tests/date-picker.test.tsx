import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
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
  fireEvent.click(screen.getByRole("button", { name: "Window" }));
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
  fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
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
  fireEvent.click(screen.getByRole("button", { name: "Window" }));
  const time = screen.getByLabelText("Time");
  fireEvent.change(time, { target: { value: "12:30" } });
  fireEvent.click(screen.getByRole("gridcell", { name: "2026-02-05" }));
  fireEvent.click(screen.getByRole("gridcell", { name: "2026-02-06" }));
  fireEvent.change(time, { target: { value: "18:30" } });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(changes).toHaveBeenLastCalledWith([
    "2026-02-05T12:30",
    "2026-02-06T18:30",
  ]);
});
