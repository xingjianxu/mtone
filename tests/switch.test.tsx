import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "../packages/mtone/src/interactive";
if (!window.PointerEvent) window.PointerEvent = MouseEvent as typeof PointerEvent;

describe("Switch", () => {
  it("renders state content and a stable accessible name", async () => {
    const user = userEvent.setup();
    render(<Switch label="同步" size="lg" onContent="ON" offContent={<svg data-testid="off-icon" />} />);
    const control = screen.getByRole("switch", { name: "同步" });
    expect(control).toHaveAttribute("data-size", "lg");
    expect(screen.getByTestId("off-icon").closest("[aria-hidden]")).toBeTruthy();
    expect(screen.getByText("ON")).not.toBeVisible();
    await user.click(control);
    expect(screen.getByRole("switch", { name: "同步" })).toBeChecked();
    expect(screen.getByText("ON")).toBeVisible();
    expect(screen.getByTestId("off-icon")).not.toBeVisible();
  });

  it("blocks pointer and keyboard changes while loading without losing the submitted value", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onClick = vi.fn();
    const { container, rerender } = render(
      <form><Switch label="同步" name="sync" defaultChecked loading onCheckedChange={onCheckedChange} onClick={onClick} /></form>
    );
    const control = screen.getByRole("switch", { name: "同步" });
    expect(control).toHaveAttribute("aria-busy", "true");
    expect(control).toHaveAttribute("aria-disabled", "true");
    await user.click(control);
    control.focus();
    await user.keyboard("[Space][Enter]");
    expect(control).toBeChecked();
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(new FormData(container.querySelector("form")!).get("sync")).toBe("on");
    rerender(<form><Switch label="同步" name="sync" defaultChecked onCheckedChange={onCheckedChange} onClick={onClick} /></form>);
    await user.click(control);
    expect(control).not.toBeChecked();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onCheckedChange.mock.calls[0][0]).toBe(false);
  });

  it("supports controlled state, focus methods, and state-aware semantic styling", async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLElement>();
    const onCheckedChange = vi.fn();
    const view = (checked: boolean) => (
      <Switch label="同步" checked={checked} onCheckedChange={onCheckedChange}
        ref={ref} autoFocus
        slotClassNames={({ checked }) => ({ root: "switch-root", content: "switch-content", thumb: checked ? "thumb-on" : "thumb-off" })}
        slotStyles={{ content: { fontWeight: 700 } }} onContent="开" offContent="关" />
    );
    const { rerender } = render(view(false));
    const control = screen.getByRole("switch", { name: "同步" });
    expect(ref.current).toBe(control);
    expect(control).toHaveFocus();
    expect(control).toHaveClass("switch-root");
    expect(control.querySelector(".switch-content")).toHaveStyle({ fontWeight: "700" });
    expect(control.querySelector(".thumb-off")).toBeInTheDocument();
    ref.current?.blur();
    expect(control).not.toHaveFocus();
    ref.current?.focus();
    await user.keyboard("[Space]");
    expect(onCheckedChange.mock.calls[0][0]).toBe(true);
    expect(control).not.toBeChecked();
    rerender(view(true));
    expect(control.querySelector(".thumb-on")).toBeInTheDocument();
    expect(control).toBeChecked();
  });
});
