import { createRef } from "react";
import { defaultBlockSpecs } from "@blocknote/core";
import { createReactBlockSpec, createReactInlineContentSpec } from "@blocknote/react";
import { act, render, screen, within } from "@testing-library/react";
import { beforeAll, expect, expectTypeOf, test, vi } from "vitest";
import {
  BlockEditor,
  getBlockEditorStats,
  type BlockEditorBlock,
  type BlockEditorRef,
} from "../packages/mtone-blockeditor/src";

const project = createReactBlockSpec(
  { type: "projectCard", propSchema: { projectId: { default: "" } }, content: "inline" },
  { render: ({ block, contentRef }) => <aside aria-label={`Project ${block.props.projectId}`}><div ref={contentRef} /></aside> },
)();
const blockSpecs = { projectCard: project };
const inlineContentSpecs = {
  projectTag: createReactInlineContentSpec(
    { type: "projectTag", propSchema: { name: { default: "" } }, content: "none" },
    { render: ({ inlineContent }) => <span>#{inlineContent.props.name}</span> },
  ),
};

beforeAll(() => {
  const viewport = document.createElement("meta");
  viewport.name = "viewport";
  viewport.content = "width=device-width, initial-scale=1, interactive-widget=resizes-content";
  document.head.append(viewport);
  for (const target of [HTMLElement.prototype, Range.prototype]) {
    target.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
  }
});

test("registers a local custom block and round-trips typed JSON with built-ins and inline nodes", async () => {
  type SavedBlock = BlockEditorBlock<typeof inlineContentSpecs, typeof blockSpecs>;
  const ref = createRef<BlockEditorRef<typeof inlineContentSpecs, typeof blockSpecs>>();
  const onChange = vi.fn<(blocks: SavedBlock[]) => void>();
  const { rerender } = render(
    <BlockEditor
      ref={ref}
      label="Editable project"
      blockSpecs={blockSpecs}
      inlineContentSpecs={inlineContentSpecs}
      initialContent={[{ id: "start", type: "paragraph", content: "Ordinary paragraph" }]}
      onChange={onChange}
      renderExtensions={(editor) => {
        expectTypeOf(editor.document).toEqualTypeOf<SavedBlock[]>();
        return null;
      }}
    />,
  );
  const editable = await screen.findByRole("textbox", { name: "Editable project" });
  const editor = ref.current!.getEditor();
  expect(editor.schema.blockSpecs.projectCard).toBeDefined();
  act(() => editor.insertBlocks([{
    id: "project-one",
    type: "projectCard",
    props: { projectId: "P-1" },
    content: ["Summary ", { type: "projectTag", props: { name: "active" } }],
  }], "start", "after"));
  expect(within(editable).getByRole("complementary", { name: "Project P-1" })).toHaveTextContent("Summary #active");
  const saved = editor.document;
  const snapshot = saved.find((block) => block.type === "projectCard");
  expectTypeOf(snapshot?.props.projectId).toEqualTypeOf<string | undefined>();
  expect(snapshot).toMatchObject({ id: "project-one", props: { projectId: "P-1" } });
  expect(onChange).toHaveBeenCalledWith(saved);
  expect(getBlockEditorStats(saved).blockCount).toBe(saved.length);
  rerender(<>
    <BlockEditor label="Read project" readOnly documentKey="reader"
      blockSpecs={blockSpecs} inlineContentSpecs={inlineContentSpecs} initialContent={saved} />
    <BlockEditor label="Stock editor" />
  </>);
  const reader = await screen.findByRole("textbox", { name: "Read project" });
  expect(reader).toHaveAttribute("contenteditable", "false");
  expect(within(reader).getByRole("complementary", { name: "Project P-1" })).toHaveTextContent("Summary #active");
  expect(within(reader).getByText("Ordinary paragraph")).toBeVisible();
  expect(within(screen.getByRole("textbox", { name: "Stock editor" })).queryByRole("complementary")).toBeNull();
});

test.each([
  ["paragraph", defaultBlockSpecs.paragraph],
  ["wrongName", project],
])("rejects an overridden builtin or mismatched config: %s", (name, spec) => {
  expect(() => render(<BlockEditor blockSpecs={{ [name]: spec }} />)).toThrow(`Invalid BlockEditor block spec: ${name}`);
});
