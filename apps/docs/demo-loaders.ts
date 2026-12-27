import type { DocSection } from "./doc-section";

type DemoFamily = {
  pages: string[];
  load: () => Promise<Record<string, readonly DocSection[]>>;
};

const shared: DemoFamily = {
  pages: [],
  async load() {
    const [inline, secondary] = await Promise.all([
      import("./inline-demo-registry"),
      import("./secondary-demo-registry"),
    ]);
    return { ...inline.inlineDocSections, ...secondary.secondaryDocSections };
  },
};

export const demoFamilies: DemoFamily[] = [
  shared,
  { pages: ["Input"], load: async () => ({ Input: (await import("./input-demos")).inputDocSections }) },
  { pages: ["Button"], load: async () => ({ Button: (await import("./button-demos")).buttonDocSections }) },
  {
    pages: ["DataTable"],
    load: async () => ({ DataTable: (await import("./table-example")).dataTableDocSections }),
  },
  {
    pages: ["DataList"],
    load: async () => ({ DataList: (await import("./data-list-demos")).dataListDocSections }),
  },
  {
    pages: ["FileManager"],
    load: async () => ({ FileManager: (await import("./file-manager-demos")).fileManagerDocSections }),
  },
  {
    pages: ["BlockEditor"],
    load: async () => ({ BlockEditor: (await import("./block-editor-demos")).blockEditorDocSections }),
  },
  { pages: ["List", "InlineList"], load: async () => (await import("./list-demos")).listDocSections },
  { pages: ["AiChat", "AiPlan", "AiSources"], load: async () => (await import("./ai-demos")).aiDocSections },
];

export function loadDemoFamily(name: string) {
  return (demoFamilies.find(({ pages }) => pages.includes(name)) ?? shared).load();
}
