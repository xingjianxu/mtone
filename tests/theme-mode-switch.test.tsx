import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { MtoneProvider, ThemeModeSwitch } from "../packages/mtone/src";

if (!window.PointerEvent) window.PointerEvent = MouseEvent as typeof PointerEvent;
test("ThemeModeSwitch requests an accessible, controlled change without persisting it", async () => {
  const changed = vi.fn();
  const user = userEvent.setup();
  const root = document.documentElement.getAttribute("data-mt-theme");
  const stored = localStorage.length;
  const ui = (value: "system" | "light") => (
    <MtoneProvider locale="en" theme="dark">
      <ThemeModeSwitch value={value} onValueChange={changed} />
    </MtoneProvider>
  );
  const { rerender } = render(ui("system"));
  expect(screen.getByRole("radiogroup", { name: "Color scheme" })).toHaveClass("mt-segmented");
  const system = screen.getByRole("radio", { name: "System" });
  const light = screen.getByRole("radio", { name: "Light" });
  expect(system).toBeChecked();
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(changed).toHaveBeenLastCalledWith("light");
  expect(system).toBeChecked();
  rerender(ui("light"));
  expect(light).toBeChecked();
  expect(document.documentElement.getAttribute("data-mt-theme")).toBe(root);
  expect(localStorage.length).toBe(stored);
});
