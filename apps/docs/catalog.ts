import { basic } from "./catalog/basic.ts";
import { layout } from "./catalog/layout.ts";
import { navigation } from "./catalog/navigation.ts";
import { forms } from "./catalog/forms.ts";
import { data } from "./catalog/data.ts";
import { overlays } from "./catalog/overlays.ts";
import { feedback } from "./catalog/feedback.ts";
import { ai } from "./catalog/ai.ts";
import { configuration } from "./catalog/configuration.ts";

/** Public component reference, maintained alongside the source and generated llms.txt. */
export type PropDoc = {
  name: string;
  type: string;
  default?: string;
  description: string;
};
/** Group by primary use; lists are in reading order, with base components before variants.
 * Keep companion utilities together (e.g. Card/CardGroup and Popover/Menu).
 * This is the shared taxonomy for sidebar, catalog categories, and category search.
 */
const taxonomy = {
  基础组件: [
    "Button",
    "ButtonGroup",
    "Icon",
    "Kbd",
    "Typography",
    "Title",
    "Text",
    "Paragraph",
    "Link",
    "Blockquote",
    "HoverMarquee",
  ],
  布局容器: [
    "AppLayout",
    "AdminLayout",
    "PageLayout",
    "ScrollLayout",
    "Container",
    "Topbar",
    "Toolbar",
    "SectionGroup",
    "Panel",
    "SplitterLayout",
    "Divider",
    "Affix",
    "Collapse",
    "Accordion",
  ],
  导航切换: [
    "Sidebar",
    "NavGroup",
    "NavItem",
    "NavSubmenu",
    "Tabs",
    "Breadcrumb",
    "Pagination",
    "TableOfContents",
  ],
  表单输入: [
    "Input",
    "Input.Number",
    "AutoComplete",
    "MentionInput",
    "Select",
    "TreeSelect",
    "Cascader",
    "CascaderPanel",
    "Transfer",
    "Checkbox",
    "RadioGroup",
    "Switch",
    "TagToggleGroup",
    "CheckCard",
    "Slider",
    "Rate",
    "DatePicker",
    "Upload",
    "Form",
    "Fieldset",
    "SettingRow",
    "Questionnaire",
    "BlockEditor",
  ],
  数据展示: [
    "Card",
    "CardGroup",
    "PropertyList",
    "PropertyItem",
    "List",
    "ListItem",
    "InlineList",
    "DataList",
    "DocumentList",
    "DocumentCard",
    "Table",
    "DataTable",
    "Tree",
    "FileManager",
    "Timeline",
    "Calendar",
    "Carousel",
    "Image",
    "ImageGroup",
    "ImagePreview",
    "BorderBeam",
    "Watermark",
    "Avatar",
    "AvatarGroup",
    "Badge",
    "Tag",
  ],
  弹层与菜单: [
    "Tooltip",
    "HoverCard",
    "Popover",
    "Popconfirm",
    "Menu",
    "ContextMenu",
    "Menubar",
    "Dialog",
    "ConfirmDialog",
    "Drawer",
    "SettingsDialog",
    "FloatingWindow",
    "ActionBar",
    "Spotlight",
  ],
  状态反馈: [
    "Alert",
    "GlobalNotice",
    "ToastProvider",
    "Status",
    "Progress",
    "Spin",
    "Spinner",
    "LoadingOverlay",
    "Skeleton",
    "Empty",
    "Result",
  ],
  "AI 界面": [
    "AiChat",
    "AiMessage",
    "AiPromptInput",
    "AiSuggestion",
    "AiModelSelector",
    "AiPlan",
    "AiReasoning",
    "AiTask",
    "AiQueue",
    "AiSubagent",
    "AiTool",
    "AiCheckpoint",
    "AiConfirmation",
    "AiSources",
    "AiInlineCitation",
    "AiContext",
    "AiFileTree",
    "AiStackTrace",
    "AiTerminal",
    "AiTestResults",
  ],
  全局配置: ["MtoneProvider", "MtoneScope", "ThemeModeSwitch", "ShortcutsProvider"],
} as const;
export type ComponentCategory = keyof typeof taxonomy;
type DocumentedComponentName = (typeof taxonomy)[ComponentCategory][number];
export const componentCategories = Object.keys(taxonomy) as ComponentCategory[];
const categoryByName = new Map<string, ComponentCategory>();
for (const category of componentCategories) {
  for (const name of taxonomy[category]) {
    if (categoryByName.has(name)) throw new Error("Duplicate taxonomy entry: " + name);
    categoryByName.set(name, category);
  }
}
export type ComponentDoc = {
  name: string;
  category: ComponentCategory;
  description: string;
  importNames: string[];
  packageName?: string;
  code: string;
  props: PropDoc[];
  notes: string[];
  sidebarParent?: string;
  sidebarSection?: string;
  demoLabel?: string;
};
export type CatalogEntry = Omit<ComponentDoc, "category"> & { name: DocumentedComponentName };
const componentReferences: CatalogEntry[] = [
  ...basic,
  ...layout,
  ...navigation,
  ...forms,
  ...data,
  ...overlays,
  ...feedback,
  ...ai,
  ...configuration,
];

export const componentDocs: ComponentDoc[] = componentReferences.map((doc) => ({
  ...doc,
  category: categoryByName.get(doc.name)!,
}));

const docsByName = new Map(componentDocs.map((doc) => [doc.name, doc]));
if (docsByName.size !== componentDocs.length) throw new Error("Duplicate component reference");
for (const name of categoryByName.keys()) {
  if (!docsByName.has(name)) throw new Error("Missing component reference: " + name);
}
for (const { name, sidebarParent } of componentDocs) {
  if (sidebarParent && (!docsByName.has(sidebarParent) || docsByName.get(sidebarParent)?.sidebarParent))
    throw new Error("Invalid parent for " + name);
}

export const componentDocGroups = componentCategories.map((label) => ({
  label,
  members: taxonomy[label].map((name) => docsByName.get(name)!),
}));

export function familyDocHref(name: string): string | undefined {
  const doc = docsByName.get(name);
  return doc?.sidebarParent && doc.sidebarSection
    ? `#/components/${doc.sidebarParent}?section=${doc.sidebarSection}`
    : undefined;
}
