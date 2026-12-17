import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, test, expect, vi } from "vitest";
import {
  Button,
  Input,
  Form,
  Tag,
  MtoneProvider,
} from "../packages/mtone/src/basic";
import { Alert } from "../packages/mtone/src/alert";
describe("foundation", () => {
  it("blocks loading button action", () => {
    const fn = vi.fn();
    render(
      <Button loading onClick={fn}>
        Save
      </Button>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(fn).not.toHaveBeenCalled();
  });
  it("connects label and error to input", () => {
    render(
      <Form.Item label="Name" error="Required">
        <Input />
      </Form.Item>,
    );
    expect(screen.getByLabelText("Name")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Name")).toHaveAccessibleDescription(
      "Required",
    );
  });
  it("invokes Tag closing", () => {
    const fn = vi.fn();
    render(<Tag closable onClose={fn}>Work</Tag>);
    fireEvent.click(screen.getByRole("button"));
    expect(fn).toHaveBeenCalledOnce();
  });
  it("applies tokens without a density mode", () => {
    render(
      <MtoneProvider tokens={{ "--mt-fg-text": "red" }}>
        <Button>Go</Button>
      </MtoneProvider>,
    );
    const scope = screen.getByRole("button").closest(".mt-scope");
    expect(scope).toHaveStyle({ "--mt-fg-text": "red" });
    expect(scope).not.toHaveAttribute("data-density");
  });
});

it('renders blue buttons and preserves disabled/loading behavior', () => {
  const fn = vi.fn();
  const { rerender } = render(<Button variant="solid" tone="accent" onClick={fn}>启用两步验证</Button>);
  expect(screen.getByRole('button')).toHaveClass('mt-btn-solid');
  expect(screen.getByRole('button')).toHaveAttribute('data-tone', 'accent');
  fireEvent.click(screen.getByRole('button'));
  expect(fn).toHaveBeenCalledOnce();
  rerender(<Button variant="solid" tone="accent" disabled onClick={fn}>启用两步验证</Button>);
  expect(screen.getByRole('button')).toBeDisabled();
  fireEvent.click(screen.getByRole('button'));
  rerender(<Button variant="solid" tone="accent" loading onClick={fn}>启用两步验证</Button>);
  expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  fireEvent.click(screen.getByRole('button'));
  expect(fn).toHaveBeenCalledOnce();
});


it("exports Tag and a distinct notification Badge", async () => {
  const api = await import("../packages/mtone/src");
  expect(api).toHaveProperty("Tag");
  expect(api.Badge).not.toBe(api.Tag);
  expect(api.Badge).toHaveProperty("Ribbon");
});
it.each(["neutral", "blue", "green", "orange", "red", "purple"] as const)("preserves Tag %s tone and native attributes", (tone) => {
  render(<Tag tone={tone} title="label" className="custom" data-testid="tag">Work</Tag>);
  expect(screen.getByTestId("tag")).toHaveClass("mt-tag", "custom");
  expect(screen.getByTestId("tag")).toHaveAttribute("data-tone", tone);
  expect(screen.getByTestId("tag")).toHaveAttribute("title", "label");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("Input and Input.Search share single-line styling while Input.TextArea remains multiline", () => {
  const { container } = render(<><Input aria-label="plain" /><Input.Search aria-label="search" /><Input.TextArea aria-label="multiline" /></>);
  expect(container.querySelector('[aria-label="plain"]')).toHaveClass("mt-input-control");
  expect(container.querySelector('[aria-label="search"]')).toHaveClass("mt-input-control");
  expect(container.querySelector('[aria-label="multiline"]')).not.toHaveClass("mt-input-control");
});

it("keeps Alert close accessible, icon-only, and non-submitting", () => {
  const close = vi.fn();
  const submit = vi.fn((event) => event.preventDefault());
  render(<form onSubmit={submit}><Alert title="Notice" onClose={close}>Details</Alert></form>);
  const button = screen.getByRole("button", { name: "Close" });
  expect(button).toHaveClass("mt-icon-btn");
  fireEvent.click(button);
  expect(close).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
});

it.each(["zh", "en"] as const)("keeps the closable Tag removable by the application in %s", (locale) => {
  const remove = vi.fn();
  const submit = vi.fn((event) => event.preventDefault());
  render(
    <MtoneProvider locale={locale}>
      <form onSubmit={submit}>
        <Tag title="Active condition" data-testid="filter-tag" closable onClose={(event) => { event.preventDefault(); remove(); }}>
          分类：设计
        </Tag>
      </form>
    </MtoneProvider>,
  );
  const trigger = screen.getByRole("button", { name: locale === "zh" ? "移除标签" : "Remove tag" });
  const tag = screen.getByTestId("filter-tag");
  expect(trigger).toHaveClass("mt-icon-btn");
  expect(tag).toHaveAttribute("title", "Active condition");
  expect(tag).not.toHaveAttribute("variant");
  fireEvent.click(trigger);
  expect(remove).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
  expect(screen.getByText("分类：设计")).toBeInTheDocument();
});

it("exports only Tag for filtering and omits the optional remove button when unused", async () => {
  const api = await import("../packages/mtone/src");
  expect(api).not.toHaveProperty("FilterChip");
  expect(api).not.toHaveProperty("FilterBar");
  render(<Tag>Status: open</Tag>);
  expect(screen.getByText("Status: open")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it.each(["filled", "solid", "outlined"] as const)("provides matching size presets for %s Tag", (variant) => {
  const { rerender } = render(<Tag variant={variant} data-testid="sized-tag">设计评审</Tag>);
  expect(screen.getByTestId("sized-tag")).toHaveAttribute("data-size", "md");
  for (const size of ["sm", "md", "lg"] as const) {
    rerender(<Tag variant={variant} size={size} data-testid="sized-tag">设计评审</Tag>);
    expect(screen.getByTestId("sized-tag")).toHaveAttribute("data-size", size);
    expect(screen.getByTestId("sized-tag")).not.toHaveAttribute("size");
    expect(screen.getByTestId("sized-tag")).toHaveTextContent("设计评审");
  }
});
