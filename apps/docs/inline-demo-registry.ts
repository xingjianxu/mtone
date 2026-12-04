import ScrollLayoutPanel from "./inline-demos/scroll-layout-panel";
import ScrollLayoutPanelSource from "./inline-demos/scroll-layout-panel.tsx?raw";
import BorderBeamPlayground from "./inline-demos/border-beam-playground";
import TagControlSizes from "./inline-demos/tag-control-sizes";
import TagControlSizesSource from "./inline-demos/tag-control-sizes.tsx?raw";
import TagDemo4 from "./inline-demos/tag-status-icons";
import TagDemoRaw4 from "./inline-demos/tag-status-icons.tsx?raw";
import TagDemo3 from "./inline-demos/tag-checkable";
import TagDemoRaw3 from "./inline-demos/tag-checkable.tsx?raw";
import TagDemo2 from "./inline-demos/tag-removable";
import TagDemoRaw2 from "./inline-demos/tag-removable.tsx?raw";
import TagDemo1 from "./inline-demos/tag-colors";
import TagDemoRaw1 from "./inline-demos/tag-colors.tsx?raw";
import TagDemo0 from "./inline-demos/tag-usage";
import TagDemoRaw0 from "./inline-demos/tag-usage.tsx?raw";
import { playgroundDemo, type DocSection } from "./doc-section";
import { popoverMenuPlayground } from "./playgrounds/overlays";
import PanelIde from "./inline-demos/panel-ide";
import PanelIdeSource from "./inline-demos/panel-ide.tsx?raw";
import PanelStandalone from "./inline-demos/panel-standalone";
import PanelStandaloneSource from "./inline-demos/panel-standalone.tsx?raw";
import SelectIntrinsic from "./inline-demos/select-intrinsic";
import SelectIntrinsicSource from "./inline-demos/select-intrinsic.tsx?raw";
import SelectPopupSearch from "./inline-demos/select-popup-search";
import SelectPopupSearchSource from "./inline-demos/select-popup-search.tsx?raw";
import ShortcutsUsage from "./inline-demos/shortcuts-usage";
import ShortcutsUsageSource from "./inline-demos/shortcuts-usage.tsx?raw";
import ToolbarTable from "./inline-demos/toolbar-table";
import ToolbarTableSource from "./inline-demos/toolbar-table.tsx?raw";
import ToolbarList from "./inline-demos/toolbar-list";
import ToolbarListSource from "./inline-demos/toolbar-list.tsx?raw";
import ToolbarNarrow from "./inline-demos/toolbar-narrow";
import ToolbarNarrowSource from "./inline-demos/toolbar-narrow.tsx?raw";
import PopoverControlled from "./inline-demos/popover-controlled";
import PopoverControlledSource from "./inline-demos/popover-controlled.tsx?raw";
import PopoverCard from "./inline-demos/popover-card";
import PopoverCardSource from "./inline-demos/popover-card.tsx?raw";
import SidebarSectionGroup from "./inline-demos/sidebar-section-group";
import SidebarSectionGroupRaw from "./inline-demos/sidebar-section-group.tsx?raw";
import SidebarResizeDemo from "./inline-demos/sidebar-resize";
import SidebarResizeDemoRaw from "./inline-demos/sidebar-resize.tsx?raw";
import RadioGroupIconOnly from "./inline-demos/radiogroup-icon-only";
import RadioGroupIconOnlyRaw from "./inline-demos/radiogroup-icon-only.tsx?raw";
import TooltipTriggers from "./inline-demos/tooltip-triggers";
import TooltipTriggersSource from "./inline-demos/tooltip-triggers.tsx?raw";
import TooltipDisabled from "./inline-demos/tooltip-disabled";
import TooltipDisabledSource from "./inline-demos/tooltip-disabled.tsx?raw";
import TooltipContainer from "./inline-demos/tooltip-container";
import TooltipContainerSource from "./inline-demos/tooltip-container.tsx?raw";
import DocumentCardUsage from "./inline-demos/document-card-usage";
import DocumentCardUsageRaw from "./inline-demos/document-card-usage.tsx?raw";
import TagToggleDisclosure from "./inline-demos/tag-select-disclosure";
import TagToggleDisclosureSource from "./inline-demos/tag-select-disclosure.tsx?raw";
import TagFilter from "./inline-demos/tag-filter";
import TagFilterRaw from "./inline-demos/tag-filter.tsx?raw";
import PropertyItemUsage from "./inline-demos/property-item-usage";
import PropertyItemUsageRaw from "./inline-demos/property-item-usage.tsx?raw";
import UploadDragAndDrop from "./inline-demos/upload-drag-and-drop";
import UploadDragAndDropRaw from "./inline-demos/upload-drag-and-drop.tsx?raw";
import ToastCustom from "./inline-demos/toast-custom";
import ToastCustomRaw from "./inline-demos/toast-custom.tsx?raw";

const source = (raw: string) =>
  raw.replaceAll("../../../packages/mtone/src", "@bixlab/mtone").trim();

export const inlineDocSections: Readonly<
  Record<string, readonly DocSection[]>
> = {
  ScrollLayout: [{ id: "scrolling-panel", title: "可滚动的设置面板", note: "在中间滚动，并切换是否显示头尾。省略的区域不占空间。", Demo: ScrollLayoutPanel, source: source(ScrollLayoutPanelSource) }],
  BorderBeam: [{ id: "playground", title: "光束预览", note: "比较浅色单束和深色双束，在更多设置中调节速度、长度与线宽。", ...playgroundDemo(BorderBeamPlayground) }],
  ToastProvider: [
    {
      id: "update",
      title: "自定义、更新与关闭",
      note: "使用 toast.update、toast.promise 与 toast.close 动态更新或手动关闭通知。",
      Demo: ToastCustom,
      source: source(ToastCustomRaw),
    },
  ],
  Panel: [
    {
      id: "ide",
      title: "IDE 多面板工作区",
      note: "与 SplitterLayout 组合，实现可拖拽调宽与折叠停靠的工作区面板。",
      Demo: PanelIde,
      source: source(PanelIdeSource),
    },
    {
      id: "standalone",
      title: "布局状态记忆",
      note: "传入 storageKey 后，切换标签或收起面板的状态会自动保存。",
      Demo: PanelStandalone,
      source: source(PanelStandaloneSource),
    },
  ],
  TagToggleGroup: [
    {
      id: "expandable",
      title: "换行与展开",
      Demo: TagToggleDisclosure,
      source: source(TagToggleDisclosureSource),
    },
  ],
  RadioGroup: [
    {
      id: "icon-only",
      title: "纯图标分段单选",
      note: "图标本身不参与朗读，为每项提供清晰标签以确保屏幕阅读器可读出完整名称；按 Tab 聚焦已选项，方向键切换。",
      Demo: RadioGroupIconOnly,
      source: source(RadioGroupIconOnlyRaw),
    },
  ],
  Select: [
    {
      id: "intrinsic-width",
      compact: true,
      title: "内容宽度与铺满容器",
      note: "普通单选默认按占位符与最长选项定宽，切换选项不会抖动；通过 className 或 style 可设为固定宽度或铺满容器。",
      Demo: SelectIntrinsic,
      source: source(SelectIntrinsicSource),
    },
    {
      id: "popup-search",
      compact: true,
      title: "浮层搜索与自定义选项",
      note: "适合仓库切换等独立触发器场景：点击按钮打开浮层并自动聚焦搜索框，支持自定义选项图标与禁用项。",
      Demo: SelectPopupSearch,
      source: source(SelectPopupSearchSource),
    },
  ],
  Toolbar: [
    {
      id: "table",
      title: "嵌入表格顶部",
      Demo: ToolbarTable,
      source: source(ToolbarTableSource),
    },
    {
      id: "list",
      title: "嵌入列表顶部",
      Demo: ToolbarList,
      source: source(ToolbarListSource),
    },
    {
      id: "narrow",
      title: "窄容器自适应",
      note: "空间不足时自动换行或收起次要操作，避免控件挤压变形。",
      Demo: ToolbarNarrow,
      source: source(ToolbarNarrowSource),
    },
  ],
  Sidebar: [
    {
      id: "section-group",
      title: "搭配 SectionGroup 分区",
      note: "适合在侧栏中展示版本、状态、成员等非导航信息块。",
      Demo: SidebarSectionGroup,
      source: source(SidebarSectionGroupRaw),
    },
    {
      id: "resize",
      title: "与 SplitterLayout 组合调宽",
      note: "将 Sidebar 放入 SplitterLayout.Panel，即可通过拖拽或方向键调整宽度。",
      Demo: SidebarResizeDemo,
      source: source(SidebarResizeDemoRaw),
    },
  ],
  Popover: [
    {
      id: "menu",
      title: "操作菜单 Popover.Menu",
      note: "为按钮或触发元素绑定下拉操作菜单，支持点击或悬停打开、分组、子菜单与键盘导航。",
      ...playgroundDemo(popoverMenuPlayground),
    },
    {
      id: "controlled",
      compact: true,
      title: "受控表单与固定宽度",
      Demo: PopoverControlled,
      source: source(PopoverControlledSource),
    },
    {
      id: "card",
      compact: true,
      title: "卡片浮层",
      note: "默认保留外框与阴影；当内容自带完整边框外观时，可设 unstyled 去除默认浮层样式。",
      Demo: PopoverCard,
      source: source(PopoverCardSource),
    },
  ],
  Tooltip: [
    {
      id: "triggers",
      compact: true,
      title: "共享延迟与受控开关",
      note: "使用 TooltipProvider 包裹多个提示，可在相邻按钮间快速切换提示而不重复等待延迟。",
      Demo: TooltipTriggers,
      source: source(TooltipTriggersSource),
    },
    {
      id: "disabled",
      compact: true,
      title: "禁用元素包装",
      note: "开启 wrapDisabledTrigger 后，原生 disabled 按钮也能正常悬停或聚焦显示说明。",
      Demo: TooltipDisabled,
      source: source(TooltipDisabledSource),
    },
    {
      id: "container",
      title: "挂载容器与边缘避让",
      note: "通过 container 指定浮层挂载节点，空间不足时自动翻转避让。",
      Demo: TooltipContainer,
      source: source(TooltipContainerSource),
    },
  ],
  DocumentList: [
    {
      id: "cards",
      title: "DocumentCard · 文档卡片",
      note: "单条文档卡片，可独立展示在网格或摘要区域。",
      Demo: DocumentCardUsage,
      source: source(DocumentCardUsageRaw),
    },
  ],
  Tag: [
    { id: "usage", title: "基础标签与链接", Demo: TagDemo0, source: source(TagDemoRaw0) },
    { id: "colors", title: "预设色、自定义颜色与外观", Demo: TagDemo1, source: source(TagDemoRaw1) },
    { id: "dynamic", title: "动态添加与移除", Demo: TagDemo2, source: source(TagDemoRaw2) },
    { id: "checkable", title: "可切换与标签组", Demo: TagDemo3, source: source(TagDemoRaw3) },
    { id: "status-icons", title: "状态、图标和自定义关闭", Demo: TagDemo4, source: source(TagDemoRaw4) },
    { id: "control-sizes", title: "与表单控件对齐", Demo: TagControlSizes, source: source(TagControlSizesSource) },
    {
      id: "filter",
      title: "筛选标签",
      note: "使用可关闭的普通 Tag 展示当前生效的筛选条件；筛选状态由应用管理。",
      Demo: TagFilter,
      source: source(TagFilterRaw),
    },
  ],
  PropertyList: [
    {
      id: "property-item",
      title: "PropertyItem",
      note: "在 PropertyList 内展示单条属性：用 label 指定属性名，子内容放置任意值或组件。",
      Demo: PropertyItemUsage,
      source: source(PropertyItemUsageRaw),
    },
  ],
  Upload: [
    {
      id: "drag-and-drop",
      title: "自定义拖拽上传区",
      note: "传入自定义子节点，渲染带拖拽提示的上传区域。",
      Demo: UploadDragAndDrop,
      source: source(UploadDragAndDropRaw),
    },
  ],
  ShortcutsProvider: [
    {
      id: "usage",
      title: "作用域切换与优先级",
      note: "通过多个 ShortcutScope 控制同一快捷键在不同区域的响应顺序，并默认忽略输入框中的按键。",
      Demo: ShortcutsUsage,
      source: source(ShortcutsUsageSource),
    },
  ],
};
