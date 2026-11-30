import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Tag, TagToggleGroup } from "../packages/mtone/src";

test("supports links, icons, semantic styling and independent cancellable closing", () => {
  const onClose = vi.fn((event: React.MouseEvent<HTMLButtonElement>) =>
    event.preventDefault(),
  );
  const { rerender } = render(
    <Tag
      variant="outlined"
      tone="success"
      href="/docs"
      target="_blank"
      icon={<svg data-testid="leading" />}
      closable
      closeIcon={<svg data-testid="closing" />}
      closeLabel="Remove docs"
      onClose={onClose}
      classNames={{ content: "custom-body" }}
    >
      Docs
    </Tag>,
  );
  const link = screen.getByRole("link", { name: "Docs" });
  const close = screen.getByRole("button", { name: "Remove docs" });
  expect(link).toHaveAttribute("href", "/docs");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
  expect(link).toHaveClass("custom-body");
  expect(link).toContainElement(screen.getByTestId("leading"));
  expect(link).not.toContainElement(close);
  expect(close).toContainElement(screen.getByTestId("closing"));
  fireEvent.click(close);
  expect(onClose).toHaveBeenCalledOnce();
  expect(link).toBeVisible();
  rerender(
    <Tag variant="outlined" href="/docs" closable closeLabel="Remove docs">
      Docs
    </Tag>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Remove docs" }));
  expect(screen.queryByRole("link", { name: "Docs" })).not.toBeInTheDocument();
});

test("disabled tags cannot navigate or close", () => {
  const onClose = vi.fn();
  render(
    <Tag href="/docs" closable disabled closeLabel="Remove" onClose={onClose}>
      Docs
    </Tag>,
  );
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Remove" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Remove" }));
  expect(onClose).not.toHaveBeenCalled();
});

test("supports checkable standalone tags and numeric single-select groups", () => {
  const change = vi.fn();
  render(
    <>
      <Tag.Checkable checked={false} onCheckedChange={change} icon={<svg />}>
        Saved
      </Tag.Checkable>
      <TagToggleGroup
        selectionMode="single"
        defaultValue={[1]}
        options={[
          { value: 1, label: "One" },
          {
            value: 2,
            label: "Two",
            icon: <svg data-testid="group-icon" />,
            className: "custom-option",
          },
        ]}
      />
    </>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Saved" }));
  expect(change).toHaveBeenCalledWith(true);
  expect(screen.getByRole("button", { name: "Saved" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  const two = screen.getByRole("button", { name: "Two" });
  expect(two).toHaveClass("custom-option");
  expect(two).toContainElement(screen.getByTestId("group-icon"));
  fireEvent.click(two);
  expect(two).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "One" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  fireEvent.click(two);
  expect(two).toHaveAttribute("aria-pressed", "false");
});

test("uses compact sizing unless control sizing is selected for either Tag", () => {
  const { rerender } = render(<><Tag data-testid="tag">标签</Tag><Tag.Checkable checked={false}>可选</Tag.Checkable></>);
  expect(screen.getByTestId("tag")).toHaveAttribute("data-size-scale", "compact");
  expect(screen.getByRole("button", { name: "可选" })).toHaveAttribute("data-size-scale", "compact");
  for (const size of ["sm", "md", "lg"] as const) {
    rerender(<><Tag data-testid="tag" sizeScale="control" size={size}>标签</Tag><Tag.Checkable checked={false} sizeScale="control" size={size}>可选</Tag.Checkable></>);
    for (const element of [screen.getByTestId("tag"), screen.getByRole("button", { name: "可选" })]) {
      expect(element).toHaveAttribute("data-size-scale", "control");
      expect(element).toHaveAttribute("data-size", size);
      expect(element).not.toHaveAttribute("sizescale");
    }
  }
});
