import { createRef } from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeAll, expect, test, vi } from "vitest";
import {
  BlockEditor,
  type BlockEditorInput,
  type BlockEditorRef,
} from "../packages/mtone-blockeditor/src";

const content = [
  {
    id: "diagram",
    type: "image",
    props: { url: "https://example.com/diagram.png", alt: "Diagram", caption: "Figure caption" },
  },
] satisfies BlockEditorInput[];

beforeAll(() => {
  const viewport = document.createElement("meta");
  viewport.name = "viewport";
  viewport.content = "width=device-width, initial-scale=1, interactive-widget=resizes-content";
  document.head.append(viewport);
  for (const target of [HTMLElement.prototype, Range.prototype]) {
    target.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
  }
});

test("only customizes the reading surface and retains the native image block while switching modes", async () => {
  const onClick = vi.fn();
  const onChange = vi.fn();
  const ref = createRef<BlockEditorRef>();
  const renderImage = vi.fn(() => <button onClick={onClick}>Open custom viewer</button>);
  const { rerender } = render(
    <BlockEditor ref={ref} initialContent={content} renderImage={renderImage} onChange={onChange} />,
  );
  expect(screen.getByRole("img", { name: "Diagram" })).toBeInTheDocument();
  expect(renderImage).not.toHaveBeenCalled();
  const editor = ref.current!.getEditor();

  rerender(<BlockEditor ref={ref} readOnly renderImage={renderImage} onChange={onChange} />);
  const custom = await screen.findByRole("button", { name: "Open custom viewer" });
  expect(custom.closest("figure")).toHaveClass("mt-block-editor-image");
  expect(renderImage).toHaveBeenCalledWith({
    id: "diagram",
    src: "https://example.com/diagram.png",
    alt: "Diagram",
    caption: "Figure caption",
    readOnly: true,
  });
  custom.focus();
  fireEvent.click(custom);
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(custom).toHaveFocus();
  expect(editor.document[0]).toMatchObject(content[0]);
  expect(onChange).not.toHaveBeenCalled();
  const html = editor.blocksToFullHTML();
  expect(html).toContain("https://example.com/diagram.png");
  expect(html).toContain("Figure caption");
  expect(html).not.toContain("Open custom viewer");

  rerender(<BlockEditor ref={ref} renderImage={renderImage} onChange={onChange} />);
  const image = await screen.findByRole("img", { name: "Diagram" });
  expect(screen.queryByRole("button", { name: "Open custom viewer" })).not.toBeInTheDocument();
  fireEvent.click(image);
  await waitFor(() => expect(screen.getByRole("textbox")).toHaveFocus());
  expect(ref.current!.getEditor()).toBe(editor);
});

test("undefined falls back, null hides the image, and unsafe URLs never enter the slot", async () => {
  const renderImage = vi.fn(({ id }: { id: string }) => id === "hidden" ? null : undefined);
  const unsafe = { ...content[0], id: "unsafe", props: { url: "javascript:alert(1)", alt: "Unsafe" } };
  const hidden = { ...content[0], id: "hidden", props: { ...content[0].props, alt: "Hidden" } };
  const { container } = render(
    <BlockEditor readOnly initialContent={[...content, hidden, unsafe]} renderImage={renderImage} />,
  );
  // BlockNote's additional node view portals can mount after the first image.
  await waitFor(() => {
    expect(container.querySelector('[data-id="unsafe"] figure')).toBeInTheDocument();
    expect(renderImage.mock.calls.map(([image]) => image.id)).toEqual(
      expect.arrayContaining(["diagram", "hidden"]),
    );
  });
  expect(screen.getByRole("img", { name: "Diagram" })).toBeInTheDocument();
  expect(screen.queryByRole("img", { name: "Hidden" })).not.toBeInTheDocument();
  expect(screen.queryByRole("img", { name: "Unsafe" })).not.toBeInTheDocument();
  expect(renderImage.mock.calls.some(([image]) => image.id === "unsafe")).toBe(false);
});

test("separate editors keep separate read-only renderers and untouched default previews", async () => {
  const { rerender } = render(
    <>
      <BlockEditor label="First" initialContent={content} readOnly renderImage={() => "First preview"} />
      <BlockEditor label="Second" initialContent={content} readOnly />
    </>,
  );
  const first = within(screen.getByRole("textbox", { name: "First" }));
  const second = within(screen.getByRole("textbox", { name: "Second" }));
  expect(await first.findByText("First preview")).toBeInTheDocument();
  expect(second.getByRole("img", { name: "Diagram" })).toBeInTheDocument();

  rerender(
    <>
      <BlockEditor label="First" readOnly renderImage={() => "Updated preview"} />
      <BlockEditor label="Second" readOnly />
    </>,
  );
  expect(await first.findByText("Updated preview")).toBeInTheDocument();
  expect(first.queryByText("First preview")).not.toBeInTheDocument();
  expect(second.getByRole("img", { name: "Diagram" })).toBeInTheDocument();
});

test("a nested editor gets its own slot scope", () => {
  const renderImage = vi.fn(() =>
    <BlockEditor label="Nested" initialContent={content} readOnly />,
  );
  render(
    <BlockEditor label="Outer" initialContent={content} readOnly renderImage={renderImage} />,
  );
  const outer = screen.getByRole("textbox", { name: "Outer" });
  const nested = within(outer).getByRole("textbox", { name: "Nested" });
  expect(within(nested).getByRole("img", { name: "Diagram" })).toBeInTheDocument();
});
