import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { DemoSource } from "../apps/docs/code-block";
import { formPlaygrounds } from "../apps/docs/playgrounds/forms";
import { flag, playground } from "../apps/docs/playgrounds/frame";
import { blockEditorDocSections } from "../apps/docs/block-editor-demos";
import { fileManagerDocSections } from "../apps/docs/file-manager-demos";

if (!window.PointerEvent)
  window.PointerEvent = MouseEvent as typeof PointerEvent;

async function openSource(container: HTMLElement) {
  const source = container.querySelector("details.component-demo-source")!;
  const code = () => source.querySelector("pre")?.textContent;
  expect(code()).toBeUndefined();
  fireEvent.click(source.querySelector("summary")!);
  await waitFor(() => expect(code()).toBeTruthy());
  return { source, code };
}

test("Cascader changes the copied configuration when toggling multiple and resets it", async () => {
  const { container } = render(<formPlaygrounds.Cascader />);
  const { source, code } = await openSource(container);
  const toggle = screen.getByRole("button", { name: /^多选$/ });
  const preview = container.querySelector(".docs-playground-preview")!;
  expect(source).toHaveAttribute("data-source-kind", "configuration");
  expect(code()).not.toMatch(/<Cascader\b[^>]*\bmultiple/);
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(code()).toMatch(/<Cascader\b[^>]*\bmultiple/);
  expect(
    within(preview as HTMLElement).getByRole("combobox"),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /^重置$/ }));
  expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(code()).not.toMatch(/<Cascader\b[^>]*\bmultiple/);
});

test("moving narrow settings into the popup keeps explicit false values in Transfer code", async () => {
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  try {
    const { container } = render(<formPlaygrounds.Transfer />);
    const { code } = await openSource(container);
    expect(screen.getByRole("button", { name: "搜索框" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "单向移动" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "分页" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "更多设置" }));
    fireEvent.click(screen.getByRole("switch", { name: "分页" }));
    fireEvent.click(screen.getByRole("switch", { name: /^全选$/ }));
    expect(code()).toContain("pagination={{ pageSize: 3 }}");
    expect(code()).toContain("showSelectAll={false}");
    fireEvent.click(screen.getByRole("button", { name: /^重置$/ }));
    expect(screen.queryByRole("switch", { name: "分页" })).toBeNull();
    expect(code()).not.toContain("pagination=");
    expect(code()).not.toContain("showSelectAll=");
  } finally {
    vi.unstubAllGlobals();
  }
});

test("fixed examples are labeled and clipboard failure provides manual selection", async () => {
  const code =
    'import { Button } from "@bixlab/mtone";\nexport default function Demo() { return <Button>保存</Button>; }';
  const Example = playground("示例", { active: flag("启用") }, ({ active }) => (
    <output>{String(active)}</output>
  ));
  const { container } = render(<Example defaultCode={code} />);
  const source = await openSource(container);
  expect(source.source).toHaveAttribute("data-source-kind", "baseline");
  expect(screen.getByText("调整预览不会改变这份示例。")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "启用" }));
  expect(source.code()).toBe(code);
  const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: vi
        .fn()
        .mockRejectedValue(
          new DOMException("Permission denied", "NotAllowedError"),
        ),
    },
  });
  try {
    fireEvent.click(
      within(source.source as HTMLElement).getByRole("button", {
        name: "复制代码",
      }),
    );
    const selectButton = await screen.findByRole("button", {
      name: "选中代码",
    });
    fireEvent.click(selectButton);
    expect(window.getSelection()?.toString()).toBe(code);
  } finally {
    window.getSelection()?.removeAllRanges();
    if (clipboard) Object.defineProperty(navigator, "clipboard", clipboard);
    else Reflect.deleteProperty(navigator, "clipboard");
  }
});

test("example files for the editor and file manager are standalone and distinct", () => {
  const sections = [...blockEditorDocSections, ...fileManagerDocSections];
  expect(new Set(sections.map(({ source }) => source)).size).toBe(
    sections.length,
  );
  for (const { id, source } of sections) {
    expect(source, id).toContain("export default");
    expect(source, id).toContain('import "@bixlab/mtone/styles.css"');
    expect(source, id).not.toMatch(/from ["']\.|import\.meta\.env/);
  }
  for (const { id, source, sourceDependencies } of blockEditorDocSections) {
    expect(source, id).toContain(
      'import "@bixlab/mtone-blockeditor/styles.css"',
    );
    expect(sourceDependencies, id).toContain("@bixlab/mtone-blockeditor");
  }
});

test("a source disclosure identifies direct dependencies when opened", async () => {
  const { container } = render(
    <DemoSource
      code="export default function Demo() {}"
      dependencies={["@blocknote/react@0.57.0"]}
    />,
  );
  await openSource(container);
  expect(screen.getByText(/@blocknote\/react@0.57.0/)).toBeInTheDocument();
});
