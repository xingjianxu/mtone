import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import * as M from "../packages/mtone/src";

it("renders named arbitrary content in a themed portal with reusable subparts", () => {
  const close = vi.fn();
  const { container } = render(
    <M.MtoneProvider locale="en" themePreset={M.mtoneOriginalTheme}>
      <M.ActionBar
        open
        onClose={close}
        aria-label="Bulk editing"
        classNames={{ divider: "custom-divider" }}
      >
        <input aria-label="Action value" />
        <M.ActionBar.Divider />
        <M.ActionBar.CloseButton />
      </M.ActionBar>
    </M.MtoneProvider>,
  );
  const bar = screen.getByRole("group", { name: "Bulk editing" });
  expect(container).not.toContainElement(bar);
  expect(bar.closest("[data-mt-theme-preset]")).toHaveAttribute(
    "data-mt-theme-preset",
    "original",
  );
  expect(
    within(bar).getByRole("textbox", { name: "Action value" }),
  ).toBeVisible();
  expect(within(bar).getByRole("separator")).toHaveAttribute(
    "aria-orientation",
    "vertical",
  );
  expect(bar.querySelector(".custom-divider")).not.toBeNull();
  fireEvent.click(within(bar).getByRole("button", { name: "Close actions" }));
  expect(close).toHaveBeenCalledOnce();
  expect(bar).toBeVisible(); // controlled: the application decides whether to close
});

it("does not intercept Escape by default, and gives the foremost opt-in bar the first claim", () => {
  const first = vi.fn();
  const second = vi.fn();
  const { rerender } = render(<M.ActionBar open onClose={first} />);
  fireEvent.keyDown(document.body, { key: "Escape" });
  expect(first).not.toHaveBeenCalled();

  rerender(
    <>
      <M.ActionBar open closeOnEscape onClose={first} zIndex={950} />
      <M.ActionBar open closeOnEscape onClose={second} zIndex={900} />
    </>,
  );
  fireEvent.keyDown(document.body, { key: "Escape", isComposing: true });
  expect(first).not.toHaveBeenCalled();
  const prevent = (event: Event) => event.preventDefault();
  document.body.addEventListener("keydown", prevent, { once: true });
  fireEvent.keyDown(document.body, { key: "Escape" });
  expect(first).not.toHaveBeenCalled();
  fireEvent.keyDown(document.body, { key: "Escape" });
  expect(first).toHaveBeenCalledOnce();
  expect(second).not.toHaveBeenCalled();
});

it.each([undefined, "display-none"] as const)(
  "keeps uncontrolled fields when hidden in %s mode",
  (keepMountedMode) => {
    const demo = (open: boolean) => (
      <M.ActionBar
        open={open}
        withinPortal={false}
        keepMounted
        keepMountedMode={keepMountedMode}
        transition="none"
      >
        <input aria-label="Draft" defaultValue="initial" />
      </M.ActionBar>
    );
    const { rerender } = render(demo(true));
    const input = screen.getByRole("textbox", { name: "Draft" });
    fireEvent.change(input, { target: { value: "retained draft" } });
    rerender(demo(false));
    expect(screen.queryByRole("textbox", { name: "Draft" })).toBeNull();
    expect(input).toBeInTheDocument();
    rerender(demo(true));
    expect(screen.getByRole("textbox", { name: "Draft" })).toBe(input);
    expect(input).toHaveValue("retained draft");
  },
);

it("mounts into an explicit ref host and unmounts by default; inline rendering also works", () => {
  const ref = { current: null as HTMLDivElement | null };
  const demo = (open: boolean, withinPortal = true) => (
    <>
      <div ref={ref} data-testid="custom host" />
      <M.ActionBar open={open} withinPortal={withinPortal} container={ref}>
        <span>Commands</span>
      </M.ActionBar>
    </>
  );
  const rendered = render(demo(false));
  expect(screen.queryByText("Commands")).toBeNull();
  act(() => rendered.rerender(demo(true)));
  const commands = screen.getByText("Commands");
  expect(screen.getByTestId("custom host")).toContainElement(commands);
  rendered.rerender(demo(false));
  expect(commands).not.toBeInTheDocument();
  rendered.rerender(demo(true, false));
  expect(rendered.container).toContainElement(screen.getByText("Commands"));
  expect(screen.getByTestId("custom host")).not.toContainElement(
    screen.getByText("Commands"),
  );
});

it("allows a custom close button to veto the request and respects an active overlay", () => {
  const close = vi.fn();
  render(
    <>
      <div role="dialog" aria-label="Editor">
        <input aria-label="Editor field" />
      </div>
      <M.ActionBar
        open
        closeOnEscape
        onClose={close}
        aria-labelledby="bar-title"
      >
        <span id="bar-title">Document commands</span>
        <M.ActionBar.CloseButton onClick={(event) => event.preventDefault()} />
      </M.ActionBar>
    </>,
  );
  const bar = screen.getByRole("group", { name: "Document commands" });
  expect(bar).not.toHaveAttribute("aria-label");
  fireEvent.click(within(bar).getByRole("button", { name: "关闭操作栏" }));
  fireEvent.keyDown(screen.getByRole("textbox", { name: "Editor field" }), {
    key: "Escape",
  });
  expect(close).not.toHaveBeenCalled();
  fireEvent.keyDown(bar, { key: "Escape" });
  expect(close).toHaveBeenCalledOnce();
});
