import { createElement } from "react";
import { componentDocs } from "../catalog";
import { isTypographySection } from "../typography-navigation";
import { aiDemoId } from "../component-navigation";
import { playgroundDemo, type DocSection } from "../doc-section";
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
  Partial<Pick<DocSection, "title" | "note" | "relatedLink">>
> = {
  Input: { note: "先尝试输入、清空或改变尺寸。搜索、密码、多行输入、验证码和数字输入各有独立示例。" },
  Button: { note: "先试保存按钮，再调整外观与色调，观察主次关系和图标随尺寸的变化。" },
  DatePicker: {
    title: "选择方式与日期粒度",
    note: "选定一个日期并查看返回值。组合选择方式与粒度，可以对比字符串、日期范围和数组。周、月、季度和年使用该时段的起始日期，日期时间不带时区。",
  },
  Select: {
    note: "先从固定选项选择一项，再切换到多选或标签。单选支持框内搜索和浮层搜索，标签模式允许添加新选项。",
  },
  Tree: { note: "展开目录并选中节点。打开「复选框」体验勾选，使用更多设置调整容器高度和父子勾选关系。" },
  DataTable: { note: "试点列头排序、展开列筛选，或切换分页。复杂表格可以从下方的最小数据与列定义开始。" },
  DataList: { note: "用列表展示结构各异的条目。尝试选择或分页，再参考下方的条目插槽与空状态示例。" },
  Dialog: { note: "打开表单，用保存提交，或用取消和 Escape 放弃。关闭后可继续从打开按钮操作。切换「仅显式关闭」对照点按遮罩的行为。" },
  Drawer: { note: "打开侧边详情，在保留原页面位置的同时查看额外内容。对照不同遮罩设置、Escape 选项和关闭后的焦点。" },
  Popover: { note: "点击触发器在原位显示项目详情，点外侧或按 Escape 关闭。需要提交，见下方的浮层表单。" },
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
  owner?: string,
): Record<string, readonly DocSection[]> {
  const result = { ...base };
  for (const doc of componentDocs) {
    if (owner && owner !== (doc.sidebarParent ?? doc.name)) continue;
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
          ...playgroundDemo(BoundDemo),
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
            ...playgroundDemo(BoundDemo),
            source: undefined,
          }
        : section,
    );
  }
  return result;
}
