import * as React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import {
  Text,
  Title,
  Paragraph,
  Link,
  Typography,
} from "../packages/mtone/src/typography";
describe("Typography", () => {
  it("retains inline muted Text and semantic headings", () => {
    render(
      <>
        <Text muted>Muted</Text>
        <Title level={3}>Heading</Title>
        <Link href="/docs">Docs</Link>
      </>,
    );
    expect(screen.getByText("Muted").tagName).toBe("SPAN");
    expect(screen.getByText("Muted")).toHaveClass("mt-muted");
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
      "Heading",
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "/docs");
    expect(Typography.Text).toBe(Text);
  });
  it("adds a heading divider by default only to h2 and supports explicit overrides", () => {
    const ref = React.createRef<HTMLHeadingElement>();
    render(
      <>
        <Title>Default h1</Title>
        {([1, 2, 3, 4, 5, 6] as const).map((level) => (
          <Typography.Title key={level} level={level}>
            Heading {level}
          </Typography.Title>
        ))}
        <Title level={2} divider={false} underline>
          Underlined text
        </Title>
        <Title level={3} divider copyable className="consumer" ref={ref}>
          Divided heading
        </Title>
      </>,
    );
    const dividerClass = "mt-typography-title-divider";
    expect(screen.getByRole("heading", { name: "Default h1" })).not.toHaveClass(
      dividerClass,
    );
    for (const level of [1, 3, 4, 5, 6]) {
      expect(
        screen.getByRole("heading", { name: `Heading ${level}`, level }),
      ).not.toHaveClass(dividerClass);
    }
    const h2 = screen.getByRole("heading", { name: "Heading 2", level: 2 });
    expect(h2).toHaveClass(dividerClass);
    expect(h2.querySelector("u")).toBeNull();
    const off = screen.getByRole("heading", {
      name: "Underlined text",
      level: 2,
    });
    expect(off).not.toHaveClass(dividerClass);
    expect(off.querySelector("u")).toHaveTextContent("Underlined text");
    const on = screen.getByRole("heading", {
      name: "Divided heading",
      level: 3,
    });
    expect(on).toHaveClass(dividerClass, "consumer");
    expect(on).not.toHaveAttribute("divider");
    expect(ref.current).toBe(on);
    expect(on.querySelector('button[aria-label="复制"]')).not.toBeNull();
  });
  it("edits, commits and cancels plain text", () => {
    const onChange = vi.fn();
    render(<Paragraph editable={{ onChange }}>Original</Paragraph>);
    fireEvent.click(screen.getByRole("button", { name: "编辑" }));
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Updated" },
    });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("Updated");
    expect(screen.getByText("Updated")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "编辑" }));
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Cancel" },
    });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    expect(screen.getByText("Updated")).toBeVisible();
  });
  it("reports clipboard success and failure", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined),
      onCopy = vi.fn(),
      onError = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    render(<Text copyable={{ onCopy, onError }}>Copy me</Text>);
    fireEvent.click(screen.getByRole("button", { name: "复制" }));
    await waitFor(() => expect(onCopy).toHaveBeenCalled());
    expect(writeText).toHaveBeenCalledWith("Copy me");
  });
  it("expands and collapses and disables actions", () => {
    const { rerender } = render(
      <Paragraph ellipsis={{ rows: 2, expandable: true }}>Long</Paragraph>,
    );
    fireEvent.click(screen.getByRole("button", { name: "展开" }));
    expect(screen.getByRole("button", { name: "收起" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    rerender(
      <Text disabled copyable editable>
        Disabled
      </Text>,
    );
    expect(screen.getByRole("button", { name: "复制" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "编辑" })).toBeDisabled();
  });
});

describe("Typography interaction boundaries", () => {
  it("keeps controlled text and expansion controlled", () => {
    const changed = vi.fn(),
      expanded = vi.fn();
    render(
      <Paragraph
        editable={{ text: "Controlled", onChange: changed }}
        ellipsis={{
          expanded: false,
          expandable: true,
          onExpandedChange: expanded,
        }}
      >
        Ignored
      </Paragraph>,
    );
    fireEvent.click(screen.getByRole("button", { name: "展开" }));
    expect(expanded).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "展开" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    fireEvent.click(screen.getByRole("button", { name: "编辑" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "New" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(changed).toHaveBeenCalledWith("New");
    expect(screen.getByText("Controlled")).toBeVisible();
  });
  it("does not commit during composition or on Shift Enter", () => {
    const changed = vi.fn();
    render(<Text editable={{ onChange: changed }}>中文</Text>);
    fireEvent.click(screen.getByRole("button", { name: "编辑" }));
    const field = screen.getByRole("textbox");
    fireEvent.compositionStart(field);
    fireEvent.keyDown(field, { key: "Enter" });
    fireEvent.compositionEnd(field);
    fireEvent.keyDown(field, { key: "Enter", shiftKey: true });
    expect(changed).not.toHaveBeenCalled();
    fireEvent.blur(field);
    expect(changed).toHaveBeenCalledTimes(1);
  });
  it("announces clipboard failure and never reports success", async () => {
    const onCopy = vi.fn(),
      onError = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("Denied")) },
    });
    render(<Text copyable={{ onCopy, onError }}>No</Text>);
    fireEvent.click(screen.getByRole("button", { name: "复制" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("复制失败"),
    );
    expect(onError).toHaveBeenCalled();
    expect(onCopy).not.toHaveBeenCalled();
  });
  it("opts into a Link underline without forwarding the prop as an anchor attribute", () => {
    const { rerender } = render(<Link href="/docs">Docs link</Link>);
    const link = screen.getByRole("link", { name: "Docs link" });
    expect(link).not.toHaveAttribute("data-underline");
    for (const underline of ["solid", "dotted", "dashed", "double", "wavy"] as const) {
      rerender(<Link href="/docs" underline={underline}>Docs link</Link>);
      expect(link).toHaveAttribute("data-underline", underline);
      expect(link).not.toHaveAttribute("underline");
    }
    rerender(<Link href="/docs" underline="none">Docs link</Link>);
    expect(link).not.toHaveAttribute("data-underline");
  });

  it("supports formatting, refs and disabled links", () => {
    const ref = React.createRef<HTMLHeadingElement>(),
      click = vi.fn();
    render(
      <>
        <Title
          ref={ref}
          level={6}
          strong
          italic
          underline
          delete
          mark
          code
          keyboard
        >
          Format
        </Title>
        <Link disabled href="/bad" onClick={click}>
          Disabled link
        </Link>
      </>,
    );
    expect(ref.current?.tagName).toBe("H6");
    for (const tag of ["strong", "em", "u", "del", "mark", "code", "kbd"])
      expect(ref.current?.querySelector(tag)).not.toBeNull();
    const link = screen.getByText("Disabled link");
    fireEvent.click(link);
    expect(click).not.toHaveBeenCalled();
    expect(link).not.toHaveAttribute("href");
  });
});

it("resets composition after blur and preserves destination focus", async () => {
  render(
    <>
      <Text editable>Text</Text>
      <button>Next</button>
    </>,
  );
  fireEvent.click(screen.getByRole("button", { name: "编辑" }));
  fireEvent.compositionStart(screen.getByRole("textbox"));
  const next = screen.getByRole("button", { name: "Next" });
  next.focus();
  await new Promise((resolve) => setTimeout(resolve, 30));
  expect(next).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "编辑" }));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Saved" } });
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
  expect(screen.getByText("Saved")).toBeVisible();
});

describe("Typography.Code", () => {
  it("renders semantic inline code without a wrapper and retains Text's code option", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <p>
        Use <Typography.Code ref={ref} className="custom-code" title="Command">npm test</Typography.Code>.
        <Text code>npm run typecheck</Text>
      </p>,
    );
    const inline = screen.getByText("npm test");
    expect(inline.tagName).toBe("CODE");
    expect(inline.parentElement?.tagName).toBe("P");
    expect(inline).toHaveClass("custom-code");
    expect(inline).toHaveAttribute("title", "Command");
    expect(ref.current).toBe(inline);
    expect(screen.getByText("npm run typecheck").tagName).toBe("CODE");
  });

  it("forwards native attributes and ref to the block's pre element and preserves whitespace", () => {
    const ref = React.createRef<HTMLPreElement>();
    const source = "\nconst options = {\n  strict: true,\n};\n";
    render(
      <Typography.Code block ref={ref} aria-label="Example options" tabIndex={-1}>
        {source}
      </Typography.Code>,
    );
    const pre = screen.getByLabelText("Example options");
    expect(pre.tagName).toBe("PRE");
    expect(pre).toHaveAttribute("tabindex", "-1");
    expect(ref.current).toBe(pre);
    expect(pre.children).toHaveLength(1);
    expect(pre.firstElementChild?.tagName).toBe("CODE");
    expect(pre.firstElementChild?.textContent).toBe(source);
  });
});
