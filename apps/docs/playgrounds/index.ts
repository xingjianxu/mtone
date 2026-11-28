import { createElement } from "react";
import { componentDocs } from "../catalog";
import { isTypographySection } from "../typography-navigation";
import { aiDemoId } from "../component-navigation";
import type { DocSection } from "../doc-section";
import type { PlaygroundComponent } from "./frame";
import { aiPlaygrounds } from "./ai";
import { basicPlaygrounds } from "./basic";
import { dataPlaygrounds } from "./data";
import { formPlaygrounds } from "./forms";
import { layoutPlaygrounds } from "./layout";
import { overlayPlaygrounds } from "./overlays";

const previews: Record<string, PlaygroundComponent> = {
  ...aiPlaygrounds,
  ...basicPlaygrounds,
  ...dataPlaygrounds,
  ...formPlaygrounds,
  ...layoutPlaygrounds,
  ...overlayPlaygrounds,
};

function bindDefaultCode(Demo: PlaygroundComponent, defaultCode: string) {
  return function BoundPlayground() {
    return createElement(Demo, { defaultCode });
  };
}

const playgroundMeta: Record<
  string,
  Pick<DocSection, "note" | "relatedLink">
> = {
  Menu: {
    note: "Menu 渲染内联菜单内容，不含触发按钮或外层浮层。",
    relatedLink: {
      label: "需要带触发按钮的下拉菜单，见 Popover.Menu",
      href: "#/components/Popover?section=menu",
    },
  },
  GlobalNotice: {
    relatedLink: {
      label: "在 AdminLayout 中展示跨页面持续通知",
      href: "#/components/AdminLayout?section=global-notice",
    },
  },
  Table: {
    note: "用于直接编写语义化原生表格（thead / tbody / tr / th / td）。需要排序、筛选、分页或行选择时请使用 DataTable。",
  },
};

export function withPlaygrounds(
  base: Record<string, readonly DocSection[]>,
): Record<string, readonly DocSection[]> {
  const result = { ...base };
  for (const doc of componentDocs) {
    const Demo = previews[doc.name];
    if (!Demo || isTypographySection(doc.name)) continue;
    const BoundDemo = bindDefaultCode(Demo, doc.code);
    if (!doc.sidebarParent) {
      const id = doc.name === "Tree" ? "playground" : "interactive";
      const title = "交互示例";
      const previous = base[doc.name] ?? [];
      result[doc.name] = [
        {
          id,
          title,
          Demo: BoundDemo,
          playground: true,
          ...playgroundMeta[doc.name],
        },
        ...previous.filter((section) => section.id !== id),
      ];
      continue;
    }
    // Render documented subcomponents directly as interactive playgrounds
    // at their canonical anchor, avoiding redundant static + nested demos.
    const id =
      doc.sidebarSection ??
      (doc.category === "AI 界面" ? aiDemoId(doc.name) : undefined);
    if (!id) continue;
    const sections = result[doc.sidebarParent] ?? [];
    result[doc.sidebarParent] = sections.map((section) =>
      section.id === id
        ? {
            ...section,
            Demo: BoundDemo,
            playground: true,
            source: undefined,
          }
        : section,
    );
  }
  return result;
}
