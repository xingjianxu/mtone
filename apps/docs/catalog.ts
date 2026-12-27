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
  "基础组件": [
    "Button", "ButtonGroup", "Icon", "Kbd", "Typography", "Title", "Text",
    "Paragraph", "Link", "Blockquote", "HoverMarquee",
  ],
  "布局容器": [
    "AppLayout", "AdminLayout", "PageLayout", "ScrollLayout", "Container",
    "Topbar", "Toolbar", "SectionGroup", "Panel", "SplitterLayout",
    "Divider", "Affix", "Collapse", "Accordion",
  ],
  "导航切换": [
    "Sidebar", "NavGroup", "NavItem", "NavSubmenu",
    "Tabs", "Breadcrumb", "Pagination", "TableOfContents",
  ],
  "表单输入": [
    "Input", "Input.Number", "AutoComplete", "MentionInput",
    "Select", "TreeSelect", "Cascader", "CascaderPanel", "Transfer",
    "Checkbox", "RadioGroup", "Switch", "TagToggleGroup", "CheckCard",
    "Slider", "Rate", "DatePicker", "Upload",
    "Form", "Fieldset", "SettingRow", "Questionnaire", "BlockEditor",
  ],
  "数据展示": [
    "Card", "CardGroup", "PropertyList", "PropertyItem",
    "List", "ListItem", "InlineList", "DataList", "DocumentList", "DocumentCard",
    "Table", "DataTable", "Tree", "FileManager",
    "Timeline", "Calendar",
    "Carousel", "Image", "ImageGroup", "ImagePreview", "BorderBeam", "Watermark", "Avatar", "AvatarGroup", "Badge", "Tag",
  ],
  "弹层与菜单": [
    "Tooltip", "HoverCard", "Popover", "Popconfirm",
    "Menu", "ContextMenu", "Menubar",
    "Dialog", "ConfirmDialog", "Drawer", "SettingsDialog",
    "FloatingWindow", "ActionBar", "Spotlight",
  ],
  "状态反馈": [
    "Alert", "GlobalNotice", "ToastProvider",
    "Status", "Progress", "Spin", "Spinner", "LoadingOverlay", "Skeleton",
    "Empty", "Result",
  ],
  "AI 界面": [
    "AiChat", "AiMessage", "AiPromptInput", "AiSuggestion", "AiModelSelector",
    "AiPlan", "AiReasoning", "AiTask", "AiQueue",
    "AiSubagent", "AiTool", "AiCheckpoint", "AiConfirmation", "AiSources",
    "AiInlineCitation", "AiContext", "AiFileTree", "AiStackTrace", "AiTerminal",
    "AiTestResults",
  ],
  "全局配置": [
    "MtoneProvider", "MtoneScope", "ThemeModeSwitch", "ShortcutsProvider",
  ],
} as const;
export type ComponentCategory = keyof typeof taxonomy;
type DocumentedComponentName = (typeof taxonomy)[ComponentCategory][number];
export const componentCategories = Object.keys(taxonomy) as ComponentCategory[];
const categoryByName = new Map<string, ComponentCategory>();
for (const category of componentCategories) {
  for (const name of taxonomy[category]) categoryByName.set(name, category);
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
const componentReferences: (Omit<ComponentDoc, "category"> & { name: DocumentedComponentName })[] = [
  {
    name: "BlockEditor",
    packageName: "@bixlab/mtone-blockeditor",
    description: "基于 BlockNote 的富文本块编辑器（独立可选包 @bixlab/mtone-blockeditor），集成 mtone 工具栏、菜单与主题。内置斜杠菜单与文档中的原生 @ 提及示例采用短淡入淡出，列表结果即时更新。",
    importNames: ["BlockEditor", "getBlockEditorStats"],
    code: `import { BlockEditor, getBlockEditorStats, type BlockEditorBlock } from "@bixlab/mtone-blockeditor";
import "@bixlab/mtone/styles.css";
import "@bixlab/mtone-blockeditor/styles.css";

export default function Demo() {
  const save = (blocks: BlockEditorBlock[]) => {
    localStorage.setItem("meeting-draft", JSON.stringify(blocks));
    console.log(getBlockEditorStats(blocks));
  };

  return <BlockEditor
    documentKey="meeting-draft"
    label="会议笔记"
    initialContent={[{ type: "heading", props: { level: 1 }, content: "会议笔记" }]}
    onChange={save}
  />;
}`,
    props: [
      { name: "initialContent", type: "readonly BlockEditorInput[]", description: "仅在创建该文档时读取。支持正文、标题、列表、待办、引用、分割线、代码、表格、折叠、提示块、图片、视频、音频和附件。默认空段落；通过 blockSpecs 注册后也可载入对应自定义块。" },
      { name: "documentKey", type: "string | number", description: "换文档时修改键；新文档单独读取 initialContent，旧撤销历史不保留。" },
      { name: "onChange", type: "(blocks: BlockEditorBlock[]) => void", description: "内容改变时返回 BlockNote JSON。由应用决定怎样保存、验证和重新加载。" },
      { name: "ref", type: "React.Ref<BlockEditorRef>", description: "挂载后 ref.current?.getEditor() 返回当前原生 BlockNote 实例；切换 documentKey 后重新读取。focus() 只聚焦可编辑正文。" },
      { name: "inlineContentSpecs", type: "Record<string, InlineContentSpec>", description: "可选。在创建文档时追加原生行内节点定义，保留内置块、文字、链接和格式；更新定义要切换 documentKey。同一份 JSON 在编辑和只读时须使用同一套定义。" },
      { name: "blockSpecs", type: "BlockSpecs（BlockNote）", description: "可选。创建文档时添加通过 createReactBlockSpec 等 API 构建的新类型；键须与 config.type 一致，不能覆盖内置块。编辑与阅览须注册同一套定义；修改定义后切换 documentKey。注册不自动添加斜杠菜单项。" },
      { name: "renderImage", type: "(image: BlockEditorImageRenderProps) => ReactNode", description: "可选。仅在阅览态为有效图片提供 { id, src, alt, caption, readOnly: true }，可定制图片主体。返回 undefined 保留默认渲染，返回 null 隐藏图片。不改变块数据、编辑态或 HTML 导出。" },
      { name: "renderExtensions", type: "(editor: BlockEditorInstance) => ReactNode", description: "可选。在 BlockNote 视图上下文内挂载原生控制器，仅编辑模式挂载。示例使用 SuggestionMenuController 异步查找，独立定制候选列表与文档中的行内渲染。" },
      { name: "getBlockEditorStats（独立导出）", type: "(blocks: readonly BlockEditorInput[]) => BlockEditorStats", description: "不是组件属性。可用初始内容或 onChange 返回的块，也接受自定义块；返回 wordCount、characterCount、nonWhitespaceCharacterCount、blockCount。不需要挂载编辑器，不修改输入。" },
      { name: "readOnly", type: "boolean", default: "false", description: "显示不可编辑正文。不为左侧块操作列留宽度：有边框时正文距外缘 8px，无边框时为 0px。代码使用 Typography.Code 高亮。不替代应用权限校验。" },
      { name: "borderless", type: "boolean", default: "阅览 true / 编辑 false", description: "移除外框，左外缘留白从 8px 缩为 0px。阅览默认无边框，传 false 恢复；编辑保留块操作按钮和点击区；无边框时正文聚焦不画外框，内部控件仍保留键盘焦点样式。" },
      { name: "fillHeight", type: "boolean", default: "false", description: "开启后填满具有明确高度的父容器；内容超出则自然撑开。父容器高度未确定时仍使用正文 15rem 最小高度。" },
      { name: "uploadFile", type: "(file: File) => Promise<string>", description: "可选。由宿主上传图片、视频、音频或附件，返回可持久访问的直接 HTTP(S) 地址。提供回调后显示「上传」和「嵌入链接」；在创建文档时提供回调还会启用正文内粘贴文件和拖放上传。" },
      { name: "uploadImage", type: "(file: File) => Promise<string>", description: "可选。仅是自定义图片面板的旧版回调，不支持正文粘贴或拖放。两者同时提供时优先使用 uploadFile。" },
      { name: "label / locale / className", type: "string / 'zh' | 'en' / string", description: "正文的无障碍名称、界面语言和外层样式。语言未指定时继承 mtone，主题同步继承。" },
    ],
    notes: [
      "需单独安装：npm install @bixlab/mtone @bixlab/mtone-blockeditor。主包不包含、也不依赖编辑器。",
      "使用时需同时导入主包与编辑器两份 CSS；在 Next.js 等 SSR 框架中建议使用客户端动态导入（ssr: false）。",
      "选中文字弹出格式工具栏，键入 / 插入内容块；支持表格行列操作、Shiki 代码高亮、图片说明以及视频、音频与附件块。",
      "行内代码、独立代码块和高亮预览共用同一套系统等宽字体；行内字号随正文，独立代码块保持 13px。",
      "传入 uploadFile 回调后可启用文件上传、正文粘贴与拖放上传；文件存储、大小校验与权限控制由宿主服务负责。",
      "正文以 BlockNote JSON 格式存取。readOnly 仅控制界面展示，不能替代服务端权限校验；切勿自行销毁 ref.current?.getEditor() 实例。",
      "接入原生扩展（inlineContentSpecs / renderExtensions）时，需确保编辑与只读模式使用同一套节点定义，并在更新定义时切换 documentKey。",
    ],
  },
  {
    name: "CheckCard",
    description: "以卡片形式呈现单选或多选项；独立使用为复选框，配合 CheckCard.Group 管理选项组，搭配 CardGroup 实现响应式列布局。选中时背景和标记轻微淡变。",
    importNames: ["CheckCard", "CardGroup"],
    code: `import { CheckCard, CardGroup } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <CheckCard.Group legend="选择工作区视图" defaultValue="overview">
      <CardGroup columns={{ xs: 1, sm: 2, md: 3 }} gap={12}>
        <CheckCard value="overview" title="概览" />
        <CheckCard value="projects" title="项目" />
        <CheckCard value="notes" title="笔记" />
      </CardGroup>
    </CheckCard.Group>
  );
}`,
    props: [
      { name: "checked / defaultChecked", type: "boolean", default: "false", description: "独立卡片的受控选中状态或非受控初始状态。放入 Group 时由组管理。" },
      { name: "onChange", type: "(checked: boolean) => void", description: "独立卡片切换时触发；组内选择使用 Group 的 onChange。" },
      { name: "value", type: "string", description: "独立使用时为表单值；组内每张卡片指定唯一的 value。" },
      { name: "name / form", type: "string", description: "独立卡片的表单字段名与可选关联表单 ID。组内由 Group 提供字段名，Group 的 form 可关联外部表单。" },
      { name: "required", type: "boolean", default: "false", description: "独立复选框设为必选；组级必选使用单选 Group 的 required。" },
      { name: "title / description", type: "ReactNode", description: "卡片标题与辅助说明。无可读标题时用 aria-label 或 aria-labelledby 为输入控件命名。" },
      { name: "avatar / cover / children", type: "ReactNode", description: "头像、封面和自定义内容。按钮、链接等独立交互放入 extra，而非选择区域。" },
      { name: "extra", type: "ReactNode", description: "独立操作区。此区域不会切换卡片的选中状态；在表单中使用 type=button 防止无意提交。" },
      { name: "disabled / loading", type: "boolean", default: "false", description: "禁止选择；loading 显示加载状态。extra 中操作的禁用状态由调用方管理。" },
      { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "卡片尺寸，未设置时继承 Group 的尺寸。" },
      { name: "bordered", type: "boolean", default: "true", description: "是否展示卡片边框，未设置时继承 Group 的设置。" },
      { name: "CheckCard.Group.multiple", type: "boolean", default: "false", description: "默认渲染单选卡片；设为 true 后渲染多选卡片。" },
      { name: "CheckCard.Group.value / defaultValue", type: "string | readonly string[]", description: "受控值或非受控初始值。单选用字符串，多选用字符串数组。" },
      { name: "CheckCard.Group.onChange", type: "((value: string) => void) | ((value: string[]) => void)", description: "单选收到选中的字符串，多选收到选中项数组；受控用法需要在回调中更新 value。" },
      { name: "CheckCard.Group.legend / name / form", type: "ReactNode / string / string", description: "可见组名、表单字段名与可选关联表单 ID。单选未指定 name 时生成独立的内部名称。同一表单中的独立单选组应使用不同的 name。" },
      { name: "CheckCard.Group.options / children", type: "readonly CheckCardOption[] / ReactNode", description: "可用 options 提供带字符串 value 的卡片数据，或通过 children 自定义组合。两者同时提供时优先渲染 children。" },
      { name: "CheckCard.Group.required", type: "boolean", default: "false", description: "仅单选 Group 支持，要求在该组选择一项。" },
      { name: "CheckCard.Group.disabled / loading / size / bordered", type: "boolean / boolean / 'sm' | 'md' | 'lg' / boolean", description: "禁用组内选择、显示整组加载状态，或设置组内卡片的默认尺寸和边框。" },
    ],
    notes: [
      "CheckCard.Group 负责选择状态，CardGroup 负责响应式列数与间距；将 CardGroup 放进 CheckCard.Group 内即可同时获得两种能力。",
      "底层使用原生单选框与复选框，支持 Tab、空格和方向键切换；请为组提供 legend，为每张卡片提供清晰标题。",
      "提交原生表单时请指定 name 与 value；多选模式可用 FormData.getAll(name) 读取全部选中值。",
    ],
  },
{
  "name": "Questionnaire",
  "description": "逐题作答的多步问卷组件，支持单选、多选、自由文本、「其他」自定义选项与必答校验。",
  "importNames": [
    "Questionnaire"
  ],
  "code": "import { Questionnaire } from \"@bixlab/mtone\";\n\n<Questionnaire\n  items={[\n    { id: \"topic\", type: \"single\", title: \"选择主题\", required: true,\n      choices: [{ value: \"docs\", label: \"文档\" }], other: { label: \"其他\" } },\n    { id: \"notes\", type: \"text\", title: \"还有什么建议？\" },\n  ]}\n  onSubmit={(answers) => console.log(answers)}\n/>",
  "props": [
    {
      "name": "items",
      "type": "readonly QuestionnaireItem[]",
      "description": "有序问题：id、title、description、required；type 为 single、multiple 或 text。选项题传 choices；单选可传 other。"
    },
    {
      "name": "answers / defaultAnswers",
      "type": "QuestionnaireAnswers",
      "description": "按问题 id 索引的受控或初始答案。"
    },
    {
      "name": "onAnswersChange",
      "type": "(answers: QuestionnaireAnswers) => void",
      "description": "输入、选项变化或显式跳过时收到完整草稿。"
    },
    {
      "name": "onSubmit",
      "type": "(answers: QuestionnaireAnswers) => void | Promise<void>",
      "description": "末题通过校验时收到有效答案；异步失败后可重试。"
    },
    {
      "name": "submitLabel",
      "type": "ReactNode",
      "description": "最终提交按钮内容。"
    }
  ],
  "notes": [
    "答案结构为 { type: \"choice\", value }、{ type: \"choices\", values } 或 { type: \"text\", value }；文本答案会自动去除首尾空白。",
    "必答题不可跳过；选答题留空或跳过会清除本题草稿，返回上一题保留已填内容。",
    "每题 id 在问卷内必须唯一，选项 value 在本题内必须唯一；重新开始新问卷时请更换组件 key。",
    "数据提交、持久化与条件跳题逻辑由调用方在 onSubmit 中实现。",
  ]
},
{
  "name": "TreeSelect",
  "description": "在紧凑下拉框中选择树形数据，支持单选、多选级联勾选、关键词搜索与异步展开子节点。整个弹出层淡入淡出，不逐项播放动画。",
  "importNames": [
    "TreeSelect"
  ],
  "code": `import { TreeSelect } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const items = [{ id: "resources", label: "资源", children: [
  { id: "design", label: "设计规范" },
  { id: "notes", label: "研究笔记" },
] }];

export default function Demo() {
  return (
    <TreeSelect items={items} aria-label="选择资源" searchable allowClear
      onValueChange={(value, nodes) => console.log(value, nodes)} />
  );
}`,
  "props": [
    {
      "name": "items",
      "type": "TreeItem[]",
      "description": "树形选项；每个节点的 id 在整棵树中唯一。"
    },
    {
      "name": "multiple",
      "type": "boolean",
      "description": "开启复选框多选；默认单选。",
      "default": "false"
    },
    {
      "name": "value / defaultValue",
      "type": "TreeKey | null | TreeKey[]",
      "description": "受控值或初始值；单选为空时用 null，多选用数组。"
    },
    {
      "name": "onValueChange",
      "type": "(value: TreeKey | null, nodes: TreeItem[]) => void | (value: TreeKey[], nodes: TreeItem[]) => void",
      "description": "按 multiple 使用对应签名；nodes 是当前已选且能在 items 中找到的节点。"
    },
    {
      "name": "checkStrictly",
      "type": "boolean",
      "description": "多选时独立勾选；默认父子联动。",
      "default": "false"
    },
    {
      "name": "showCheckedStrategy",
      "type": "\"all\" | \"parent\" | \"leaf\"",
      "description": "仅控制联动多选标签展示；独立勾选不合并标签，回调始终返回全部勾选键。",
      "default": "\"all\""
    },
    {
      "name": "maxTagCount",
      "type": "number",
      "description": "最大可见标签数，其余显示计数；默认全部显示。"
    },
    {
      "name": "renderValue",
      "type": "(node: TreeItem) => ReactNode",
      "description": "自定义单选值和多选标签内容；未知键回退显示键文本。"
    },
    {
      "name": "searchable",
      "type": "boolean",
      "description": "显示弹层搜索输入框。",
      "default": "false"
    },
    {
      "name": "searchValue / defaultSearchValue / onSearchChange",
      "type": "string / string / (value: string) => void",
      "description": "受控或非受控搜索词；关闭时请求清空搜索。"
    },
    {
      "name": "filterNode",
      "type": "(query: string, node: TreeItem) => boolean",
      "description": "自定义节点匹配；默认匹配 textValue 或文本 label，保留祖先。"
    },
    {
      "name": "open / defaultOpen / onOpenChange",
      "type": "boolean / boolean / (open: boolean) => void",
      "description": "受控或非受控弹层状态。",
      "default": "false"
    },
    {
      "name": "placeholder / searchPlaceholder / emptyContent",
      "type": "string / string / ReactNode",
      "description": "未选择提示、搜索提示与空结果内容；默认跟随语言设置。"
    },
    {
      "name": "allowClear / onClear",
      "type": "boolean / () => void",
      "description": "显示清空按钮及清空回调。",
      "default": "false"
    },
    {
      "name": "disabled / readOnly",
      "type": "boolean / boolean",
      "description": "禁用或只读均不打开弹层、不允许修改；继承 Fieldset 禁用。",
      "default": "false"
    },
    {
      "name": "expandedKeys / defaultExpandedKeys",
      "type": "TreeKey[]",
      "description": "受控或初始展开键；搜索时自动展开匹配路径。"
    },
    {
      "name": "defaultExpandAll",
      "type": "boolean",
      "description": "初始展开全部已提供节点。",
      "default": "false"
    },
    {
      "name": "onExpand",
      "type": "(keys: TreeKey[], info: { expanded: boolean; node: TreeItem }) => void",
      "description": "非搜索状态下的展开变化。"
    },
    {
      "name": "loadData",
      "type": "(node: TreeItem) => Promise<unknown>",
      "description": "异步加载分支，应用需更新 items；搜索时不触发。"
    },
    {
      "name": "loadedKeys / onLoad",
      "type": "TreeKey[] / (keys: TreeKey[], info: { node: TreeItem }) => void",
      "description": "受控已加载键和加载完成通知。"
    },
    {
      "name": "onLoadError",
      "type": "(error: unknown, node: TreeItem) => void",
      "description": "异步加载失败通知。"
    },
    {
      "name": "showLine / showIcon",
      "type": "boolean / boolean",
      "description": "树连接线和节点图标；图标来自节点 icon。",
      "default": "false"
    },
    {
      "name": "titleRender",
      "type": "(node: TreeItem) => ReactNode",
      "description": "自定义树节点标题。"
    },
    {
      "name": "height / virtual",
      "type": "number / boolean",
      "description": "树列表按内容自适应；超过 height（默认 256px）时在列表内滚动，搜索框不随列表滚动。virtual 默认 true。"
    },
    {
      "name": "size",
      "type": "\"sm\" | \"md\" | \"lg\"",
      "description": "触发器高度为 24 / 32 / 34px。",
      "default": "\"md\""
    },
    {
      "name": "status",
      "type": "\"error\" | \"warning\"",
      "description": "校验边框状态。"
    },
    {
      "name": "placement",
      "type": "\"bottom-start\" | \"bottom-end\" | \"top-start\" | \"top-end\"",
      "description": "弹层的方向与逻辑对齐。",
      "default": "\"bottom-start\""
    },
    {
      "name": "dropdownWidth",
      "type": "CSSProperties[\"width\"]",
      "description": "指定弹层宽度；默认跟随触发器，最小 180px 且受视口约束。"
    },
    {
      "name": "prefix",
      "type": "ReactNode",
      "description": "触发器前缀内容。"
    },
    {
      "name": "name / id",
      "type": "string / string",
      "description": "隐藏表单字段名与触发按钮 ID。"
    },
    {
      "name": "className / style",
      "type": "string / CSSProperties",
      "description": "外层容器样式。"
    },
    {
      "name": "aria-label / aria-labelledby",
      "type": "string / string",
      "description": "控件可访问名称。"
    },
    {
      "name": "required / aria-describedby / aria-invalid / aria-busy / onBlur",
      "type": "boolean / string / AriaAttributes / FocusEventHandler",
      "description": "作用于可见触发器。required 标注必填状态，具名 Form.Item 执行必填校验。"
    },
    {
      "name": "ref",
      "type": "Ref<HTMLButtonElement>",
      "description": "触发按钮引用，可调用 focus()。"
    }
  ],
  "notes": [
    "可直接放入具名 Form.Item。表单保留键类型，清空单选为 null，清空多选为 []。原生 FormData 使用字符串。",
    "TreeKey 为 string | number（数字 1 与字符串 \"1\" 视为不同键）。单选 value 为键或 null，多选为键数组；节点 id 在整棵树中须唯一。",
    "多选默认父子联动；disabled、disableCheckbox 或 checkable={false} 节点会阻断勾选传导。筛选状态下勾选父节点仍按完整 items 计算。",
    "异步节点需标记 isLeaf={false}，并在 loadData 中拉取数据后不可变更新 items；搜索期间不会触发 loadData。",
    "尚未出现在 items 中的选中键会暂时以键文本显示，待异步数据加载后自动匹配节点标题。",
    "支持上下键移动焦点、左右键展开或收起、Enter / 空格选择、Escape 关闭；虚拟树适用于固定行高的单行节点。",
  ]
},
{
  "name": "Fieldset",
  "description": "使用原生 fieldset 与 legend 对相关表单控件分组，支持外观变体与整组统一禁用。",
  "importNames": [
    "Fieldset"
  ],
  "code": "import { Fieldset, Form, Input, Button } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Fieldset legend=\"个人信息\">\n    <div style={{ display: \"grid\", gap: 10 }}>\n      <Form.Item label=\"姓名\"><Input /></Form.Item>\n      <Form.Item label=\"邮箱\"><Input type=\"email\" /></Form.Item>\n      <Button>保存</Button>\n    </div>\n  </Fieldset>;\n}",
  "props": [
    {
      "name": "legend",
      "type": "ReactNode",
      "description": "分组标题，渲染为原生 legend；省略时可使用 aria-label 命名。"
    },
    {
      "name": "variant",
      "type": "\"default\" | \"filled\" | \"unstyled\"",
      "default": "\"default\"",
      "description": "默认细边框、浅灰填充或无边框。"
    },
    {
      "name": "radius",
      "type": "CSSProperties[\"borderRadius\"]",
      "default": "6px",
      "description": "自定义圆角，数字按像素处理。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "统一禁用内部表单控件；嵌套分组无法覆盖祖先禁用。"
    },
    {
      "name": "原生属性 / ref",
      "type": "FieldsetHTMLAttributes<HTMLFieldSetElement> / Ref<HTMLFieldSetElement>",
      "description": "支持 name、form、className、style、aria-* 等原生属性。"
    }
  ],
  "notes": [
    "Fieldset 负责语义分组与整组禁用，不替代 Form 的数据管理与校验；内部布局由调用方自由编排。",
    "遵循原生 fieldset 语义：第一个 legend 内的控件不受本组 disabled 影响。",
    "mtone 内置表单控件均会自动继承分组禁用状态，并关闭已打开的下拉浮层；第三方自定义控件需自行传递 disabled。",
  ]
},
{
  "name": "LoadingOverlay",
  "description": "覆盖在局部内容区域之上的加载遮罩，支持透明度、背景模糊、圆角与自定义加载指示器。仅视觉延迟约 120ms 后淡入，短加载不会闪屏；关闭时立即恢复交互。",
  "importNames": [
    "LoadingOverlay"
  ],
  "code": "import { useState } from \"react\";\nimport { Button, Input, LoadingOverlay } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [loading, setLoading] = useState(false);\n  return <>\n    <div style={{ position: \"relative\", borderRadius: 6 }}>\n      <div aria-busy={loading} style={{ padding: 16 }}>\n        <Input aria-label=\"项目名称\" disabled={loading} />\n      </div>\n      <LoadingOverlay visible={loading} label=\"正在保存\" blur={1} />\n    </div>\n    <Button onClick={() => setLoading(value => !value)}>切换加载</Button>\n  </>;\n}",
  "props": [
    {
      "name": "visible",
      "type": "boolean",
      "description": "控制显示；隐藏时卸载整个遮罩，无退出延迟。",
      "default": "false"
    },
    {
      "name": "label",
      "type": "string",
      "description": "可选的可见提示文字，同时用作状态名称；省略或空白时可访问名称为 Loading。"
    },
    {
      "name": "loader",
      "type": "ReactNode",
      "description": "替换加载图标；null 隐藏图标。自定义内容由 status 容器承载，请勿重复添加 status/live 语义。",
      "default": "Spinner"
    },
    {
      "name": "overlayColor",
      "type": "string",
      "description": "遮罩背景颜色，不改变加载内容颜色。",
      "default": "var(--mt-bg, #fff)"
    },
    {
      "name": "opacity",
      "type": "number",
      "description": "仅背景透明度，限制在 0–1；非有限数字回退为 0.75。",
      "default": "0.75"
    },
    {
      "name": "blur",
      "type": "number",
      "description": "背景模糊像素数；负数和非有限数字回退为 0。",
      "default": "0"
    },
    {
      "name": "radius",
      "type": "CSSProperties[\"borderRadius\"]",
      "description": "遮罩圆角；数字为 px，也支持 CSS 值。",
      "default": "inherit"
    },
    {
      "name": "zIndex",
      "type": "number",
      "description": "局部堆叠层级，非有限数字回退为 10；不会逃离父堆叠上下文。",
      "default": "10"
    },
    {
      "name": "className / style",
      "type": "string / CSSProperties",
      "description": "根元素样式；style 可覆盖默认设置，修改 pointerEvents 或定位可能影响遮罩行为。"
    },
    {
      "name": "ref / div attributes",
      "type": "Ref<HTMLDivElement> / HTMLAttributes<HTMLDivElement>",
      "description": "透传到根 div；children 不受支持，使用 loader 自定义内容。"
    }
  ],
  "notes": [
    "父容器需设置定位（如 position: relative）并具有明确尺寸；遮罩使用绝对定位且默认继承父容器圆角。",
    "遮罩仅拦截指针事件，不会自动禁用下层键盘焦点；需要阻止操作时，请为内容区设置 aria-busy、inert 或禁用内部控件。",
    "默认使用 Spinner；可通过 label 自定义读屏文本，按布局需要调整 zIndex。",
  ]
},
  {
    name: "Panel",
    description: "IDE 风格的可折叠标签面板，可独立使用，也可与 SplitterLayout 组合实现多区域停靠与调宽。",
    importNames: ["Panel"],
    code: 'import { Panel } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Panel label="工作区" items={[{ value: "output", label: "输出", content: <code>编译完成</code> }]} />;\n}',
    props: [
      { name: "storageKey", type: "string", description: "可选。同一浏览器刷新后恢复非受控折叠和选中标签；未设置时不写入本地存储。" },
      { name: "items", type: "Pick<TabItem, 'value' | 'label' | 'content' | 'disabled' | 'icon'>[]", description: "标签数据。已访问的标签内容在切换和收起后保持挂载。" },
      { name: "label", type: "string", description: "标签列表的无障碍名称。" },
      { name: "value / defaultValue / onValueChange", type: "string / string / (value: string) => void", description: "受控或非受控的选中标签。" },
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "标签项含边框的高度为 28px、32px 或 36px；横向标签栏随之调整。不会改变展开时的外部分栏尺寸。" },
      { name: "tabPlacement", type: '"top" | "bottom" | "left" | "right"', default: '"top"', description: "标签栏相对内容的物理方位，与 Panel 的外部停靠无关。左右为纵向标签栏。" },
      { name: "actions", type: "ReactNode", description: "标签栏末端的附加操作，收起时仍可操作。" },
      { name: "collapsed / defaultCollapsed / onCollapsedChange", type: "boolean / boolean / (collapsed: boolean) => void", default: "defaultCollapsed: false", description: "受控或非受控的收起状态，收起后只显示标签栏。" },
      { name: "collapseOnTabClick", type: "boolean", default: "true", description: "再次激活已选中的展开标签时收起；收起时激活任一可用标签会展开。设为 false 时，激活标签只改变选中项。" },
      { name: "原生属性", type: "ComponentPropsWithRef<'div'>", description: "支持 className、style 和原生属性；ref 指向根 div。" },
    ],
    notes: [
      "上、下标签栏复用 Tabs 的滑动下划线，左右侧栏保留选中背景，仅做颜色过渡。",
      "Panel 聚焦面板标签切换与收起；与 SplitterLayout 组合时可实现拖拽调宽，双击分隔条或聚焦后按 Enter 可快速收起与恢复。",
      "侧边标签位支持图标与文字提示；收起面板时会保留当前选中标签及已访问面板的内部状态。",
      "支持键盘方向键浏览标签、Enter 或空格激活，窄宽度下可通过溢出菜单切换。",
    ],
  },
  {
    name: "HoverMarquee",
    description: "在宽度受限的容器内，悬停或聚焦时自动横向滚动查看溢出的单行文本。",
    importNames: ["HoverMarquee"],
    code: 'import { HoverMarquee } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <div style={{ inlineSize: "100%", maxInlineSize: "15rem", minInlineSize: 0 }}>\n      <HoverMarquee>面向多模态教学数据的人工智能实验记录、阶段性研究报告与后续模型评估计划及数据整理说明</HoverMarquee>\n    </div>\n  );\n}',
    props: [
      { name: "children", type: "ReactNode", description: "单行文本或 JSX 行内内容；含链接等可交互控件时自动使用 single 模式。" },
      { name: "mode", type: '"loop" | "single"', default: '"loop"', description: "loop 使用不可交互的副本无缝循环，适用于文本或非交互行内内容；single 只保留一份原内容，悬停时向左滚到末尾并停住，不倒退、不克隆控件，键盘聚焦时停止动画。" },
      { name: "tabIndex", type: "number", description: "默认仅内容溢出时可通过 Tab 聚焦；可覆盖。" },
      { name: "原生属性", type: "ComponentPropsWithRef<'span'>", description: "支持 className、style、ARIA 属性，ref 指向外层 span。" },
    ],
    notes: [
      "仅在内容实际溢出时启用滚动；循环模式在末尾短暂停顿后无缝回到开头，移开鼠标与焦点后恢复省略显示。",
      "不支持悬停的设备可触屏横向滑动查看全文；键盘操作可使用方向键。",
    ],
  },
  {
    name: "HoverCard",
    description: "悬停或键盘聚焦触发元素时展示的富内容预览卡片。预览浮层淡入淡出。",
    importNames: ["HoverCard", "Button"],
    code: '<HoverCard trigger={<Button>作者</Button>} title="mtone" withArrow content={<a href="/author">作者资料</a>} />',
    props: [
      { name: "trigger", type: "ReactElement", description: "必填，可聚焦触发元素；自定义组件需要传递 ref 和事件属性" },
      { name: "content / title", type: "ReactNode", description: "卡片内容（content 必填）和可选标题" },
      { name: "open / defaultOpen", type: "boolean", default: "false", description: "受控开关 / 非受控初始开关" },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "交互请求开关时触发" },
      { name: "openDelay / closeDelay", type: "number", default: "300 / 150", description: "打开和关闭延迟，毫秒" },
      { name: "side", type: '"top" | "bottom" | "left" | "right"', default: '"bottom"', description: "首选方向，空间不足时自动避让" },
      { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "相对触发元素的逻辑对齐方式" },
      { name: "sideOffset", type: "number", default: "6", description: "浮层与触发元素的间距，像素" },
      { name: "width", type: "CSSProperties[width]", default: "280", description: "卡片宽度，受可用视口宽度限制，不强制匹配触发宽度" },
      { name: "withArrow / disabled", type: "boolean", default: "false", description: "显示箭头 / 禁用预览但保留触发元素原本行为" },
    ],
    notes: [
      "内置悬停安全区域与开闭延迟，鼠标移入卡片时保持显示；按 Escape 或点击外部关闭，且不会自动抢占焦点。",
      "预览打开时，Tab 从触发项进入第一个可聚焦的卡内元素，离开最后一项后继续页面顺序；从第一项按 Shift+Tab 回到触发项。卡片关闭或没有可聚焦内容时不增加 Tab 停留点。",
      "从卡内按 Escape 关闭并返回触发项；子浮层优先处理自己的键盘操作。",
      "适合补充信息预览，不适合放置表单或关键操作（需要交互确认请使用 Popover）。",
      "请传入可聚焦的 trigger 元素，并确保卡片中的信息不是完成核心任务的唯一入口。",
    ],
  },
  {
    name: "Cascader",
    description:
      "多级路径选择器，支持单选、多选父子联动、关键词搜索、异步加载与独立面板。整个弹出层淡入淡出，不延迟各级选项切换。",
    importNames: ["Cascader"],
    code: `import { Cascader } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <Cascader aria-label="地区" options={[{ value: "zhejiang", label: "浙江", children: [{ value: "hangzhou", label: "杭州" }] }]} searchable allowClear onValueChange={(path) => console.log(path)} />;
}`,
    props: [
      {
        name: "options",
        type: "CascaderOption[]",
        description: "树形数据；同一父节点下 value 必须唯一",
      },
      {
        name: "value / defaultValue",
        type: "CascaderPath | CascaderPath[]",
        description: "单选为完整值路径；multiple 时为路径数组",
        default: "[]",
      },
      {
        name: "multiple",
        type: "boolean",
        description: "多选：父节点联动已加载、未禁用的叶节点",
        default: "false",
      },
      {
        name: "onValueChange",
        type: "(value, optionPath | optionPaths) => void",
        description:
          "单选回传路径及选项路径，多选回传路径数组及选项路径数组；清除回传 []",
      },
      {
        name: "changeOnSelect",
        type: "boolean",
        description:
          "单选允许选择非叶节点；选择父级保持面板打开。多选不改变叶路径值模型",
        default: "false",
      },
      {
        name: "expandTrigger",
        type: '"click" | "hover"',
        description: "鼠标展开方式；键盘始终可用",
        default: "click",
      },
      {
        name: "searchable",
        type: "boolean",
        description: "在面板顶部显示搜索框，默认按完整路径的各词匹配",
        default: "false",
      },
      {
        name: "searchValue / defaultSearchValue / onSearchChange",
        type: "string / string / (value:string)=>void",
        description: "受控或非受控搜索词；弹层关闭时请求清空搜索",
        default: "空字符串",
      },
      {
        name: "filterOption",
        type: "(query:string, path:CascaderOption[])=>boolean",
        description: "替换本地搜索匹配逻辑；仅处理已加载的可选路径",
      },
      {
        name: "loadOptions",
        type: "(path:CascaderOption[])=>Promise<CascaderOption[]>",
        description:
          "展开 isLeaf:false 的未加载分支时加载子项；失败可重试，空数组表示无子项",
      },
      {
        name: "onLoadError",
        type: "(error:unknown, path:CascaderOption[])=>void",
        description: "异步加载失败回调",
      },
      {
        name: "renderOption",
        type: "(option:CascaderOption, path:CascaderOption[])=>ReactNode",
        description: "自定义每行内容；不替换行交互",
      },
      {
        name: "emptyContent / loadingText / loadErrorText",
        type: "ReactNode",
        description: "空结果、加载中、加载失败文案",
        default: "本地化文案",
      },
      {
        name: "searchPlaceholder",
        type: "string",
        description: "搜索框提示文字",
        default: "本地化文案",
      },
      {
        name: "disabled / readOnly",
        type: "boolean",
        description: "禁用或只读；不允许修改值。弹出式 Cascader 不打开弹层",
        default: "false",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open:boolean)=>void",
        description: "仅 Cascader：控制弹层",
        default: "false",
      },
      {
        name: "placeholder / allowClear / onClear",
        type: "string / boolean / ()=>void",
        description: "仅 Cascader：提示文字、清除按钮及清除回调",
        default: "本地化提示 / false",
      },
      {
        name: "size / status",
        type: '"sm" | "md" | "lg" / "error" | "warning"',
        description: "仅 Cascader：高度 24 / 32 / 34px，及校验状态",
        default: "md",
      },
      {
        name: "placement",
        type: '"bottom-start" | "bottom-end" | "top-start" | "top-end"',
        description: "仅 Cascader：弹层位置",
        default: "bottom-start",
      },
      {
        name: "showCheckedStrategy",
        type: '"parent" | "leaf"',
        description:
          "仅 Cascader：多选标签合并父级或展示叶级，不改变回调的叶路径数组",
        default: "parent",
      },
      {
        name: "maxTagCount",
        type: "number",
        description: "仅 Cascader：最大可见标签数，其余显示计数",
        default: "3",
      },
      {
        name: "renderValue",
        type: "(options:CascaderOption[], path:CascaderPath)=>ReactNode",
        description:
          "仅 Cascader：单选值和多选标签渲染；不存在的路径 options 为空",
      },
      {
        name: "prefix / name / id",
        type: "ReactNode / string / string",
        description:
          "仅 Cascader：前缀、JSON 序列化值的隐藏表单字段名、触发按钮 ID",
      },
      {
        name: "required / aria-describedby / aria-invalid / aria-busy / onBlur",
        type: "boolean / string / AriaAttributes / FocusEventHandler",
        description: "作用于 Cascader 的可见触发器。required 标注必填状态，具名 Form.Item 执行必填校验。",
      },
      {
        name: "ref",
        type: "Ref<HTMLButtonElement>",
        description: "仅 Cascader：触发按钮的原生引用",
      },
      {
        name: "className / style / aria-label / aria-labelledby",
        type: "string / CSSProperties / string / string",
        description: "外层样式与可访问名称",
      },
    ],
    notes: [
      "路径类型为 (string | number)[]（单选如 [\"east\", \"hangzhou\"]，多选为路径数组）；数字与同名字符串视为不同值。",
      "富文本 label 建议补充 textValue 供搜索与读屏使用；禁用节点及其子节点均不可选。",
      "搜索与多选父子联动均基于当前已加载的 options；异步分支需标记 isLeaf={false} 并在 loadOptions 中更新选项树。",
      "支持方向键在同级与层级间移动、Enter / 空格选择、Escape 关闭。",
      "可直接放入具名 Form.Item。单选保存一条路径，多选保存路径数组，清空返回 []。原生 FormData 以 JSON 字符串提交。",
    ],
  },
  {
    sidebarParent: "Cascader",
    sidebarSection: "panel",
    name: "CascaderPanel",
    description:
      "常驻页面的级联选择面板，复用 Cascader 的单选、多选联动、搜索与异步加载交互。",
    importNames: ["CascaderPanel"],
    code: '<CascaderPanel aria-label="地区面板" options={[{value:"zhejiang",label:"浙江",children:[{value:"hangzhou",label:"杭州"}]}]} multiple searchable />',
    props: [
      {
        name: "options",
        type: "CascaderOption[]",
        description: "树形数据；同一父节点下 value 必须唯一",
      },
      {
        name: "value / defaultValue",
        type: "CascaderPath | CascaderPath[]",
        description: "单选为完整值路径；multiple 时为路径数组",
        default: "[]",
      },
      {
        name: "multiple",
        type: "boolean",
        description: "多选：父节点联动已加载、未禁用的叶节点",
        default: "false",
      },
      {
        name: "onValueChange",
        type: "(value, optionPath | optionPaths) => void",
        description:
          "单选回传路径及选项路径，多选回传路径数组及选项路径数组；清除回传 []",
      },
      {
        name: "changeOnSelect",
        type: "boolean",
        description:
          "单选允许选择非叶节点；选择父级保持面板打开。多选不改变叶路径值模型",
        default: "false",
      },
      {
        name: "expandTrigger",
        type: '"click" | "hover"',
        description: "鼠标展开方式；键盘始终可用",
        default: "click",
      },
      {
        name: "searchable",
        type: "boolean",
        description: "在面板顶部显示搜索框，默认按完整路径的各词匹配",
        default: "false",
      },
      {
        name: "searchValue / defaultSearchValue / onSearchChange",
        type: "string / string / (value:string)=>void",
        description: "受控或非受控搜索词；弹层关闭时请求清空搜索",
        default: "空字符串",
      },
      {
        name: "filterOption",
        type: "(query:string, path:CascaderOption[])=>boolean",
        description: "替换本地搜索匹配逻辑；仅处理已加载的可选路径",
      },
      {
        name: "loadOptions",
        type: "(path:CascaderOption[])=>Promise<CascaderOption[]>",
        description:
          "展开 isLeaf:false 的未加载分支时加载子项；失败可重试，空数组表示无子项",
      },
      {
        name: "onLoadError",
        type: "(error:unknown, path:CascaderOption[])=>void",
        description: "异步加载失败回调",
      },
      {
        name: "renderOption",
        type: "(option:CascaderOption, path:CascaderOption[])=>ReactNode",
        description: "自定义每行内容；不替换行交互",
      },
      {
        name: "emptyContent / loadingText / loadErrorText",
        type: "ReactNode",
        description: "空结果、加载中、加载失败文案",
        default: "本地化文案",
      },
      {
        name: "searchPlaceholder",
        type: "string",
        description: "搜索框提示文字",
        default: "本地化文案",
      },
      {
        name: "disabled / readOnly",
        type: "boolean",
        description: "禁用或只读；不允许修改值。弹出式 Cascader 不打开弹层",
        default: "false",
      },
      {
        name: "className / style / aria-label / aria-labelledby",
        type: "string / CSSProperties / string / string",
        description: "外层样式与可访问名称",
      },
    ],
    notes: [
      "与 Cascader 共用选项结构与选择逻辑，但不包含触发输入框、标签展示、清空按钮与浮层定位属性。",
    ],
  },
{
  "name": "Transfer",
  "description": "双栏穿梭选择框，支持搜索过滤、分页、单向移动与自定义列表渲染。",
  "importNames": [
    "Transfer"
  ],
  "code": `import { Transfer } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <Transfer items={[{ key: "a", label: "资料 A" }, { key: "b", label: "资料 B" }]} defaultTargetKeys={[]} showSearch onChange={(keys) => console.log(keys)} />;
}`,
  "props": [
    {
      "name": "items",
      "type": "TransferItem[]",
      "description": "完整数据；唯一字符串 key、label、可选 description/searchText/disabled。富内容使用 searchText 提供搜索与移除名称。"
    },
    {
      "name": "targetKeys / defaultTargetKeys",
      "type": "string[]",
      "description": "目标项受控或非受控；顺序按 keys。缺失数据的目标 key 保留，不显示。",
      "default": "[]"
    },
    {
      "name": "onChange",
      "type": "(keys, direction, movedKeys) => void",
      "description": "移动后通知；right 移入，left 移回。"
    },
    {
      "name": "selectedKeys / defaultSelectedKeys",
      "type": "string[]",
      "description": "两侧复选状态，不是已移入目标的值。",
      "default": "[]"
    },
    {
      "name": "onSelectChange",
      "type": "(sourceKeys, targetKeys) => void",
      "description": "选中状态变更通知，移动后清除移动项选中状态。"
    },
    {
      "name": "showSearch / filterOption / onSearch",
      "type": "boolean / (query,item,direction)=>boolean / (direction,query)=>void",
      "description": "两侧独立过滤，默认 label 字符串或 searchText，富节点无 searchText 时按 key。",
      "default": "false"
    },
    {
      "name": "pagination",
      "type": "boolean | {pageSize?:number}",
      "description": "默认每页10条；全选仅当前过滤后的页，搜索重置页码；renderList 时关闭内置分页。",
      "default": "false"
    },
    {
      "name": "oneWay",
      "type": "boolean",
      "description": "右侧显示逐项移除而不是复选框。",
      "default": "false"
    },
    {
      "name": "disabled / loading",
      "type": "boolean",
      "description": "禁用所有选择、移动和搜索；loading 显示提示，已有数据仍可见。",
      "default": "false"
    },
    {
      "name": "showSelectAll",
      "type": "boolean",
      "description": "显示全选；只影响当前可见且可用项，保留隐藏选中项。",
      "default": "true"
    },
    {
      "name": "titles / panelLabels / operationLabels",
      "type": "[ReactNode,ReactNode] / [string,string] / [string,string]",
      "description": "显示标题、可访问区域名称、移入/移回按钮名称；缺省随 MtoneProvider locale。"
    },
    {
      "name": "searchPlaceholder / emptyContent",
      "type": "string / ReactNode",
      "description": "搜索占位与空列表内容。"
    },
    {
      "name": "height",
      "type": "number | string",
      "description": "每侧列表高度。",
      "default": "220"
    },
    {
      "name": "status",
      "type": "\"error\" | \"warning\"",
      "description": "边框反馈状态，不自动校验。"
    },
    {
      "name": "renderItem",
      "type": "(item,direction)=>ReactNode",
      "description": "自定义项目内容；不要嵌套交互控件到复选标签内。"
    },
    {
      "name": "renderList / footer",
      "type": "(context: TransferListContext)=>ReactNode",
      "description": "自定义列表或页脚；context含direction、过滤items、该侧selectedKeys、disabled、select(keys,boolean) 与 remove(keys)，过滤未知/禁用/异侧项；remove 只对目标侧生效。"
    },
    {
      "name": "ref / ...divProps",
      "type": "HTMLDivElement / HTMLAttributes",
      "description": "根节点 ref、className、style、aria 属性。"
    }
  ],
  "notes": [
    "勾选行使用主题选中背景和文字变量。未勾选时悬停使用独立色。未配置 Provider 时沿用浅色暖灰前景和 4px 圆角。",
    "每个选项的 key 必须唯一且稳定，items 应包含左右两栏的完整数据。",
    "搜索和分页不会清除已隐藏项的勾选状态，移动按钮会转移当前侧全部已勾选项；分页下的全选仅作用于当前页。",
    "容器窄于 480px 时自动转为上下排列；自定义 renderList 需自行维护键盘与无障碍交互。",
  ]
},
{
  "name": "AutoComplete",
  "description": "允许自由输入的自动补全输入框，支持分组建议、自定义过滤与远程联想。建议浮层淡入淡出，输入和高亮即时更新。",
  "importNames": [
    "AutoComplete"
  ],
  "code": "<AutoComplete aria-label=\"邮箱\" options={[{value:\"alice@example.com\",label:\"Alice\"}]} allowClear onChange={setValue} />",
  "props": [
    {
      "name": "options",
      "type": "(AutoCompleteOption | AutoCompleteGroup)[]",
      "default": "[]",
      "description": "候选项或分组"
    },
    {
      "name": "value / defaultValue",
      "type": "string",
      "default": "空字符串",
      "description": "受控值或初始值"
    },
    {
      "name": "onChange",
      "type": "(value:string)=>void",
      "default": "—",
      "description": "文字变化"
    },
    {
      "name": "onSelect",
      "type": "(value:string, option:AutoCompleteOption)=>void",
      "default": "—",
      "description": "鼠标或键盘确认候选"
    },
    {
      "name": "onSearch",
      "type": "(query:string)=>void",
      "default": "—",
      "description": "输入搜索回调"
    },
    {
      "name": "open / defaultOpen / onOpenChange",
      "type": "boolean / boolean / (open:boolean)=>void",
      "default": "false",
      "description": "弹层状态"
    },
    {
      "name": "filterOption",
      "type": "false | (query,option)=>boolean",
      "default": "内置包含匹配",
      "description": "false 表示应用过滤"
    },
    {
      "name": "autoHighlight / backfill",
      "type": "boolean",
      "default": "false",
      "description": "自动首项高亮 / 键盘临时回填"
    },
    {
      "name": "allowClear / onClear",
      "type": "boolean / ()=>void",
      "default": "false",
      "description": "清除按钮及回调"
    },
    {
      "name": "loading / notFoundContent",
      "type": "boolean / ReactNode",
      "default": "false / 本地化空状态",
      "description": "加载状态和无结果内容"
    },
    {
      "name": "size / status",
      "type": "sm | md | lg / error | warning",
      "default": "md",
      "description": "高度24/32/34px和校验状态"
    },
    {
      "name": "prefix / suffix",
      "type": "ReactNode",
      "default": "—",
      "description": "输入前后装饰"
    },
    {
      "name": "placement / popupWidth",
      "type": "top | bottom / number",
      "default": "bottom / 跟随输入",
      "description": "浮层方向/像素宽度"
    },
    {
      "name": "popupClassName / popupStyle",
      "type": "string / CSSProperties",
      "default": "—",
      "description": "浮层样式"
    },
    {
      "name": "ref",
      "type": "Ref<HTMLInputElement>",
      "default": "—",
      "description": "原生输入引用"
    },
    {
      "name": "原生 input 属性",
      "type": "InputHTMLAttributes",
      "default": "—",
      "description": "name/form/id/required/disabled/readOnly/aria 等；className/style 属于输入容器"
    }
  ],
  "notes": [
    "允许输入任意不在候选列表中的文本；选中候选项时回填其 value，候选 value 在列表内须唯一。",
    "默认按 value、字符串 label 与 keywords 忽略大小写匹配；远程搜索请设 filterOption={false} 并由应用处理防抖与竞态。",
    "onSearch 仅在用户输入时触发，onChange 覆盖输入、选择与清空；disabled 或 readOnly 时自动关闭候选列表。",
  ]
},
{
  "name": "TableOfContents",
  "description": "自动采集页面标题、随滚动高亮当前章节并支持点击跳转的页内目录。",
  "importNames": [
    "TableOfContents"
  ],
  "code": "import { useCallback, useRef } from \"react\";\nimport { TableOfContents } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const article = useRef<HTMLElement>(null);\n  const getArticle = useCallback(() => article.current, []);\n  return <div style={{ display: \"flex\", gap: 24 }}>\n    <TableOfContents root={getArticle} offset={56} style={{ width: 180 }} />\n    <article ref={article}>\n      <h2 id=\"overview\">概览</h2><p>内容</p>\n      <h3 id=\"details\">详细说明</h3><p>内容</p>\n      <h2 id=\"usage\">使用方式</h2><p>内容</p>\n    </article>\n  </div>;\n}",
  "props": [
    {
      "name": "root",
      "type": "HTMLElement | null | (() => HTMLElement | null)",
      "default": "document",
      "description": "采集标题的作用域，不含作用域元素自身。建议 getter 配合 ref，避免采集页面其他标题；显式 null 表示作用域尚未准备好。"
    },
    {
      "name": "scrollContainer",
      "type": "HTMLElement | null | (() => HTMLElement | null)",
      "default": "window",
      "description": "实际包含文章的垂直滚动容器；null 回退为 window。"
    },
    {
      "name": "selector",
      "type": "string",
      "default": "\"h2, h3, h4\"",
      "description": "在 root 中匹配标题的 CSS 选择器；无效选择器显示空目录。"
    },
    {
      "name": "title",
      "type": "ReactNode",
      "default": "\"目录\"",
      "description": "目录标题，null 隐藏。"
    },
    {
      "name": "initialItems",
      "type": "TableOfContentsItem[]",
      "default": "[]",
      "description": "SSR 和首次渲染使用的 { id, label, level } 列表；挂载后由真实 DOM 采集结果替换，不是受控 items。"
    },
    {
      "name": "items",
      "type": "readonly TableOfContentsItem[]",
      "description": "显式提供有序的 { id, label, level }，替代 DOM 采集；活动项仍按 root 中同名 ID 的元素计算。"
    },
    {
      "name": "listStyle",
      "type": "\"flat\" | \"nested\"",
      "default": "\"flat\"",
      "description": "flat 保持原有平铺并缩进样式；nested 按 level 组织为真正的嵌套列表。"
    },
    {
      "name": "getHref",
      "type": "(item: TableOfContentsItem) => string | undefined",
      "description": "返回自定义链接时由浏览器原生导航，不执行内置滚动；返回 undefined 时仍按默认页内滚动。"
    },
    {
      "name": "fallbackActiveId",
      "type": "string",
      "description": "没有标题越过高亮阈值时优先选中的可用目标 ID；同一位置有多个标题时也优先匹配此 ID。未指定时初始选择首项。"
    },
    {
      "name": "highlightLastAtEnd",
      "type": "boolean",
      "default": "false",
      "description": "可滚动容器滚到末尾时高亮最后一个有效目标。"
    },
    {
      "name": "collapseBelow",
      "type": "number",
      "description": "在该视口宽度（CSS px）及以下使用原生可折叠目录；较宽时保持展开。正常激活链接时收起，修饰点击不收起。"
    },
    {
      "name": "observe",
      "type": "boolean",
      "default": "true",
      "description": "自动刷新 DOM 增删、文本及相关属性变化；关闭后通过 ref.refresh() 重新采集。"
    },
    {
      "name": "offset",
      "type": "number | (() => number)",
      "default": "0",
      "description": "跳转与激活判定距离滚动容器顶部的像素偏移，可避开固定工具栏；也可用 getter 在跳转或测量时读取当前位置。"
    },
    {
      "name": "behavior",
      "type": "ScrollBehavior",
      "default": "\"smooth\"",
      "description": "点击目录时的滚动方式；系统偏好减少动画时改为 auto。"
    },
    {
      "name": "indent",
      "type": "number",
      "default": "12",
      "description": "每级缩进像素。平铺模式以最小层级为基准，最多缩进 12 级；嵌套模式按实际深度缩进。"
    },
    {
      "name": "variant",
      "type": "\"default\" | \"subtle\"",
      "default": "\"default\"",
      "description": "default 使用灰底活动项；subtle 使用细侧边标记。"
    },
    {
      "name": "emptyContent",
      "type": "ReactNode",
      "default": "null",
      "description": "没有匹配标题时的内容。"
    },
    {
      "name": "getLabel",
      "type": "(element: HTMLElement) => string",
      "default": "textContent.trim()",
      "description": "读取目录标题；空白标签不显示。"
    },
    {
      "name": "getLevel",
      "type": "(element: HTMLElement) => number",
      "default": "标题级别或 1",
      "description": "读取标题层级，默认从 h1-h6 标签读取；可与自定义 selector 搭配。"
    },
    {
      "name": "renderLabel",
      "type": "(item: TableOfContentsItem, active: boolean) => ReactNode",
      "description": "自定义链接内部显示内容，不应包含嵌套交互控件。"
    },
    {
      "name": "onActiveChange",
      "type": "(id: string | null) => void",
      "description": "活动标题改变时触发；没有可用标题时为 null。"
    },
    {
      "name": "onItemClick",
      "type": "(item: TableOfContentsItem, event: MouseEvent<HTMLAnchorElement>) => void",
      "description": "点击目录项时触发；event.preventDefault() 取消内置导航，便于自行接入路由。"
    },
    {
      "name": "ref",
      "type": "Ref<TableOfContentsHandle>",
      "description": "暴露 refresh() 手动重新采集标题；不是 nav DOM ref。"
    },
    {
      "name": "className / style / aria-label",
      "type": "HTMLAttributes<HTMLElement>",
      "description": "其余属性传给 nav；aria-label 默认“目录”，可按页面语言设置。"
    }
  ],
  "notes": [
    "当前目录章节使用主题选中颜色；subtle 外观保留透明背景，只替换文字和指示线色。",
    "支持自动扫描 root 内的标题或直接传入 items；需要可分享的固定锚点时，建议为标题显式设置唯一 id。",
    "默认跳转不会改动 location.hash（兼容 hash 路由），按住 Ctrl/Cmd 点击保留原生链接行为。",
    "通过 aria-current=\"location\" 标记当前章节，跳转后自动将焦点移至目标标题；在 React 外部动态改动 DOM 后可调用 ref.current?.refresh()。",
  ]
},
{
  "name": "Image",
  "description": "支持加载占位、失败回退图与模态大图灯箱预览的图片组件。预览和遮罩淡入淡出。",
  "importNames": [
    "Image"
  ],
  "code": "import { Image } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Image src=\"/photo-small.jpg\" previewSrc=\"/photo-large.jpg\" alt=\"山间湖泊\" width={240} height={160} fallback=\"/placeholder.jpg\" />;\n}",
  "props": [
    {
      "name": "src",
      "type": "string",
      "description": "图片地址，必填。"
    },
    {
      "name": "alt",
      "type": "string",
      "description": "图片替代文本，也作为预览按钮和标题的说明。"
    },
    {
      "name": "width / height",
      "type": "number | string",
      "description": "图片和外层尺寸，建议显式设置以避免布局跳动。"
    },
    {
      "name": "fit",
      "type": "CSSProperties[\"objectFit\"]",
      "description": "缩略图适配方式；预览始终 contain。",
      "default": "cover"
    },
    {
      "name": "fallback",
      "type": "string",
      "description": "主图失败后尝试一次备用地址；备用图失败则显示错误内容。"
    },
    {
      "name": "placeholder / errorContent",
      "type": "ReactNode",
      "description": "自定义加载占位或失败内容，不应包含交互控件。",
      "default": "加载图标 / 本地化错误提示"
    },
    {
      "name": "preview",
      "type": "boolean",
      "description": "是否允许点击打开预览。",
      "default": "true"
    },
    {
      "name": "previewSrc",
      "type": "string",
      "description": "独立大图地址；缺省使用 src。"
    },
    {
      "name": "open / defaultOpen",
      "type": "boolean",
      "description": "受控打开状态或非受控初始状态。",
      "default": "false"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "description": "请求打开或关闭时调用；受控模式需由使用方更新 open。"
    },
    {
      "name": "wrapperClassName",
      "type": "string",
      "description": "外层样式类。"
    },
    {
      "name": "className / style / 原生 img 属性",
      "type": "ImgHTMLAttributes<HTMLImageElement>",
      "description": "传给内部 img；支持 loading、srcSet、onLoad、onError 等。"
    }
  ],
  "notes": [
    "大图预览支持 100%–500% 缩放、90° 旋转、水平/垂直翻转、放大后拖拽平移与一键重置。",
    "支持 Escape 关闭、左右方向键切图及关闭后焦点恢复；切换图片或重新打开会重置变换状态。",
    "图片组请使用 ImageGroup 并传入显式 items 数组；自定义独立预览入口请使用受控的 ImagePreview。",
  ]
},
{
    sidebarParent: "Image",
    sidebarSection: "groups",
  "name": "ImageGroup",
  "description": "渲染多张缩略图并在同一个灯箱预览器中前后切换。",
  "importNames": [
    "ImageGroup"
  ],
  "code": "import { ImageGroup } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <ImageGroup items={[{src:\"/one.jpg\",alt:\"山谷\"},{src:\"/two.jpg\",alt:\"海岸\"}]} thumbnailWidth={120} thumbnailHeight={90} />;\n}",
  "props": [
    {
      "name": "items",
      "type": "readonly ImageItem[]；ImageItem = { src: string; alt?: string; previewSrc?: string; fallback?: string; crossOrigin?; referrerPolicy? }",
      "description": "必填；数组顺序就是展示及切换顺序。空数组不显示预览。"
    },
    {
      "name": "open / defaultOpen",
      "type": "boolean",
      "description": "受控打开状态或非受控初始状态。",
      "default": "false"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "description": "请求打开或关闭时调用；受控模式需由使用方更新 open。"
    },
    {
      "name": "current / defaultCurrent",
      "type": "number",
      "description": "受控索引或非受控初始索引，从 0 开始；超界索引会限制到有效范围。",
      "default": "0"
    },
    {
      "name": "onCurrentChange",
      "type": "(index: number) => void",
      "description": "点击缩略图或请求切换时调用；受控模式需更新 current。"
    },
    {
      "name": "thumbnailWidth / thumbnailHeight",
      "type": "number | string",
      "description": "缩略图尺寸。",
      "default": "120 / 90"
    },
    {
      "name": "className / style / 原生 div 属性",
      "type": "HTMLAttributes<HTMLDivElement>",
      "description": "传给外层缩略图容器。"
    }
  ],
  "notes": [
    "点击任意缩略图从该张打开预览，到达首尾时停止切换；关闭后焦点返回对应的缩略图按钮。",
  ]
},
{
    sidebarParent: "Image",
    sidebarSection: "controlled",
  "name": "ImagePreview",
  "description": "独立的受控大图预览器，可由任意按钮或自定义入口触发，不渲染缩略图。",
  "importNames": [
    "ImagePreview"
  ],
  "code": "import { useState } from \"react\";\nimport { Button, ImagePreview } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [open, setOpen] = useState(false);\n  return <><Button onClick={() => setOpen(true)}>打开图片</Button><ImagePreview items={[{src:\"/photo.jpg\",alt:\"山间湖泊\"}]} open={open} onOpenChange={setOpen} /></>;\n}",
  "props": [
    {
      "name": "items",
      "type": "readonly ImageItem[]；ImageItem = { src: string; alt?: string; previewSrc?: string; fallback?: string; crossOrigin?; referrerPolicy? }",
      "description": "必填；空数组不显示预览。"
    },
    {
      "name": "open",
      "type": "boolean",
      "description": "必填，受控打开状态。"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "description": "必填；关闭请求需由使用方更新 open。"
    },
    {
      "name": "current / defaultCurrent",
      "type": "number",
      "description": "受控索引或非受控初始索引，从 0 开始；超界会限制到有效范围。",
      "default": "0"
    },
    {
      "name": "onCurrentChange",
      "type": "(index: number) => void",
      "description": "请求切换图片时调用。"
    },
    {
      "name": "returnFocus",
      "type": "RefObject<HTMLElement | null>",
      "description": "关闭后的焦点目标；缺省由底层对话框恢复先前焦点。"
    },
    {
      "name": "closeOnBackdrop",
      "type": "boolean",
      "description": "是否允许点击外侧遮罩或画布空白关闭；点击图片或拖动不会关闭。",
      "default": "true"
    },
    {
      "name": "className",
      "type": "string",
      "description": "传给预览对话框。"
    }
  ],
  "notes": [
    "通过 open / onOpenChange 与 current / onCurrentChange 控制显示与当前索引；关闭后自动重置缩放与位置。",
  ]
},
{
  "name": "Timeline",
  "description": "展示按顺序排列的事件，支持语义色、自定义节点、连接线、纵横布局及窄屏堆叠。",
  "importNames": [
    "Timeline"
  ],
  "code": "import { Timeline } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Timeline items={[{ time: \"09:00\", title: \"已创建\", tone: \"success\" }, { time: \"09:30\", title: \"处理中\", loading: true }]} />;\n}",
  "props": [
    {
      "name": "items",
      "type": "readonly TimelineItem[]",
      "description": "节点可设置 time、title、content、icon、tone、color、loading、placement、variant、rail 及单项语义样式。",
      "default": "[]"
    },
    {
      "name": "mode",
      "type": "\"start\" | \"end\" | \"alternate\"",
      "description": "排列使用逻辑方向；单个节点可用 placement 覆盖。",
      "default": "start"
    },
    {
      "name": "orientation",
      "type": "\"vertical\" | \"horizontal\"",
      "description": "横向在宽度不足时于组件内滚动。",
      "default": "vertical"
    },
    {
      "name": "variant",
      "type": "\"outlined\" | \"filled\"",
      "description": "默认圆点外观；节点自己的 variant 优先。",
      "default": "outlined"
    },
    {
      "name": "reverse",
      "type": "boolean",
      "description": "倒序展示，不修改输入数组。",
      "default": "false"
    },
    {
      "name": "timeWidth",
      "type": "number | string",
      "description": "纵向时间列宽，支持 px 和百分比。交错时还可改变轴线偏移；窄容器时将时间移到正文上方。",
      "default": "常规 120px；交错默认居中"
    },
    {
      "name": "classNames / styles",
      "type": "Partial<Record<TimelineSemantic, string / CSSProperties>>",
      "description": "root/item/rail/icon/time/title/content 样式；单项可覆盖除 root 外的部位。"
    },
    {
      "name": "原生属性 / ref",
      "type": "HTMLAttributes<HTMLOListElement> / Ref<HTMLOListElement>",
      "description": "支持 ol 属性；节点支持 li 属性。"
    }
  ],
  "notes": [
    "time 放时间，title 放事件名称，content 放详情。",
    "tone 支持 neutral / primary / info / success / warning / error 和共享色盘；color 接受任意 CSS 颜色并覆盖 tone。icon 为装饰，不可放交互元素。",
    "loading 标记 aria-busy 并显示加载图标，可自定义 icon。rail 支持 solid / dashed / none，描述节点到下一可见节点的连接。实线与虚线使用相同的主题边框色和线宽，两端避开节点；末项不画线。"
  ]
},
{
 name: "Affix", description: "将操作栏或按钮固定在视口或指定滚动容器的顶部/底部，同时保留原位置占位。",
 importNames: ["Affix", "Button"],
 code: 'import { Affix, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() { return <Affix offsetTop={16}><Button>保存</Button></Affix>; }',
 props: [
 { name: "offsetTop", type: "number", default: "0（未提供 offsetBottom 时）", description: "到目标顶部的像素偏移，同时提供时优先于 offsetBottom。" },
 { name: "offsetBottom", type: "number", description: "到目标底部的像素偏移；仅在未指定 offsetTop 时生效。" },
 { name: "target", type: "() => Window | HTMLElement | null", default: "() => window", description: "滚动目标；null 暂不固定，重新渲染后重新解析。容器按边框内的可视区域计算。" },
 { name: "onChange", type: "(affixed: boolean) => void", description: "仅固定状态变化时调用，不在初始未固定状态调用。" },
 { name: "children", type: "ReactNode", description: "被固定的内容，应参与常规文档流。" },
 { name: "ref / className / style / HTML 属性", type: "HTMLDivElement / string / CSSProperties", description: "作用于外层占位容器；固定时高度由内容测量值管理。" }
 ],
 notes: [
   "底层使用 position: fixed 实现，请避免将其放在设置了 transform、filter 或 perspective 的祖先容器中。",
   "仅支持垂直滚动监听；可通过 --mt-affix-z-index 调整层叠顺序（默认 10），小屏下注意避免遮挡主体内容。",
 ]
},

{
  "name": "Result",
  "description": "用于展示操作成功、失败、警告或常见 HTTP 状态（403 / 404 / 500）的结果反馈页。",
  "importNames": [
    "Result",
    "Button"
  ],
  "code": "import { Result, Button } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Result status=\"success\" title=\"保存成功\" subTitle=\"你的修改已保存。\" extra={<Button>继续编辑</Button>} />;\n}",
  "props": [
    {
      "name": "status",
      "type": "\"success\" | \"error\" | \"info\" | \"warning\" | \"403\" | \"404\" | \"500\"",
      "default": "info",
      "description": "状态决定默认图标与配色。403 / 404 / 500 显示主题化状态图示，不会自动填充业务标题。"
    },
    {
      "name": "title / subTitle",
      "type": "ReactNode",
      "description": "标题和辅助说明；支持富文本与数字 0，未传入不渲染该区域。"
    },
    {
      "name": "headingLevel",
      "type": "1 | 2 | 3 | 4 | 5 | 6",
      "description": "可选。把标题渲染为对应级别的原生 h1–h6；不传时保留普通文本容器。"
    },
    {
      "name": "icon",
      "type": "ReactNode",
      "description": "覆盖默认图标；null 或 false 隐藏图标。"
    },
    {
      "name": "extra / children",
      "type": "ReactNode",
      "description": "操作区与详细内容区，传入本库 Button 等内容。"
    },
    {
      "name": "classNames / styles",
      "type": "Partial<Record<ResultSemantic, string | CSSProperties>> | callback",
      "description": "分别传 class 字符串或样式对象；语义键 root/icon/title/subTitle/extra/body。回调接收 { props }，status 已解析默认值。"
    },
    {
      "name": "ref / 原生 div 属性",
      "type": "Ref<HTMLDivElement> / HTMLAttributes<HTMLDivElement>",
      "description": "转发 ref、id、aria-*、role 等；原生 title 属性由 ReactNode 标题取代。className 与 root 类合并，style 覆盖 styles.root。"
    }
  ],
  "notes": [
    "Result 为静态反馈布局，不会主动抢占焦点；动态出现的结果可显式添加 role=\"status\" 或 aria-live。",
    "使用 headingLevel 适配页面大纲。通过 --mt-result-icon-size、--mt-result-title-size、--mt-result-subtitle-size、--mt-result-actions-gap 可在作用域内统一调整尺寸和操作区间距。",
  ]
},
{
  "name": "Popconfirm",
  "description": "锚定在触发元素旁边的轻量确认浮层，支持异步确认、失败重试与边界避让。确认浮层淡入淡出。",
  "importNames": [
    "Popconfirm",
    "Button"
  ],
  "code": "import { Popconfirm, Button } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Popconfirm trigger={<Button tone=\"danger\">移除</Button>} title=\"确认移除？\" description=\"请核对后再执行。\" onConfirm={() => Promise.resolve()} />;\n}",
  "props": [
    {
      "name": "trigger",
      "type": "ReactElement",
      "description": "必填；触发元素，应是可聚焦按钮，并转发 ref、事件和 aria 属性。"
    },
    {
      "name": "title / description",
      "type": "ReactNode | (() => ReactNode)",
      "description": "确认标题必填，可选补充说明。"
    },
    {
      "name": "icon",
      "type": "ReactNode",
      "description": "标题前图标；null 隐藏。",
      "default": "问号图标"
    },
    {
      "name": "open / defaultOpen / onOpenChange",
      "type": "boolean / boolean / (open: boolean) => void",
      "description": "受控或非受控显示状态。受控模式由父组件更新 open。",
      "default": "false"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "description": "禁用触发和确认，并隐藏浮层。",
      "default": "false"
    },
    {
      "name": "placement",
      "type": "\"top\" | \"topLeft\" | \"topRight\" | \"bottom\" | \"bottomLeft\" | \"bottomRight\" | \"left\" | \"leftTop\" | \"leftBottom\" | \"right\" | \"rightTop\" | \"rightBottom\"",
      "description": "十二个锚定方向。",
      "default": "top"
    },
    {
      "name": "arrow / autoAdjustOverflow",
      "type": "boolean",
      "description": "箭头和屏幕边缘自动翻转/平移避让。",
      "default": "true / true"
    },
    {
      "name": "okText / cancelText / showCancel",
      "type": "ReactNode / ReactNode / boolean",
      "description": "按钮文本及是否显示取消。",
      "default": "确定 / 取消 / true（英文为 OK / Cancel）"
    },
    {
      "name": "okButtonProps / cancelButtonProps",
      "type": "Omit<ButtonProps, \"onClick\" | \"children\">",
      "description": "复用 mtone Button；确认默认为 solid，小尺寸。"
    },
    {
      "name": "onConfirm",
      "type": "(event: MouseEvent<HTMLButtonElement>) => void | boolean | Promise<void | boolean>",
      "description": "确认回调；返回 false 或 resolve(false) 保持打开，其他成功结果关闭；Promise 自动进入 loading。"
    },
    {
      "name": "onCancel",
      "type": "(event: MouseEvent<HTMLButtonElement>) => void",
      "description": "仅点击取消按钮触发；preventDefault() 可保持打开。Escape/外部点击仅请求 onOpenChange(false)。"
    },
    {
      "name": "onConfirmError / errorText",
      "type": "(error: unknown) => void / ReactNode",
      "description": "同步抛错或 Promise 拒绝时保持打开并显示错误提示，可自定义文案和错误处理。"
    },
    {
      "name": "onPopupClick / className / style",
      "type": "MouseEventHandler<HTMLDivElement> / string / CSSProperties",
      "description": "浮层点击事件及样式。"
    }
  ],
  "notes": [
    "异步 onConfirm 执行期间会禁用按钮并阻止外部点击或 Escape 关闭，防止重复提交；默认聚焦更安全的取消按钮。",
    "确认失败时显示本地化错误提示，可通过 onConfirmError 与 errorText 自定义反馈并允许重试。",
  ]
},
{
  "name": "Rate",
  "description": "紧凑的星级评分控件，支持半星、键盘调节、只读展示、评价文案与自定义标记。",
  "importNames": [
    "Rate"
  ],
  "code": "import { useState } from \"react\";\nimport { Rate } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [value, setValue] = useState(3.5);\n  return <Rate aria-label=\"体验评分\" value={value} onChange={setValue} allowHalf\n    tooltips={[\"不满意\", \"一般\", \"还不错\", \"满意\", \"非常满意\"]} />;\n}",
  "props": [
    {
      "name": "value / defaultValue",
      "type": "number",
      "default": "defaultValue=0",
      "description": "受控或非受控评分。有限数值会限制到 [0, count]，按 1 或 0.5 四舍五入；非有限值抛出 RangeError。"
    },
    {
      "name": "onChange",
      "type": "(value: number) => void",
      "description": "用户提交不同分数时回调；悬停、程序改值和边界处重复按键不触发。受控时父组件需更新 value。"
    },
    {
      "name": "count",
      "type": "number",
      "default": "5",
      "description": "字符数量，必须为正整数，否则抛出 RangeError。"
    },
    {
      "name": "allowHalf",
      "type": "boolean",
      "default": "false",
      "description": "允许 0.5 步长。指针命中字符前半区域选半星；从右向左时前半区域在右侧。"
    },
    {
      "name": "allowClear",
      "type": "boolean",
      "default": "true",
      "description": "再次点击相同分数或用 Home/Delete/Backspace 清零；false 时交互最低分为一个步长，但允许初始或受控值为 0。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "禁用点击、悬停预览、键盘与自动聚焦，移出 Tab 序列并弱化外观。"
    },
    {
      "name": "readOnly",
      "type": "boolean",
      "default": "false",
      "description": "仅展示当前评分，禁止所有评分交互、移出 Tab 序列，但保留正常星色。"
    },
    {
      "name": "keyboard",
      "type": "boolean",
      "default": "true",
      "description": "方向键增减，Home/End 跳到边界，Delete/Backspace 在允许时清除。false 仅关闭内置快捷键，不影响指针操作或 Tab 聚焦。"
    },
    {
      "name": "size",
      "type": "'sm' | 'md' | 'lg'",
      "default": "'md'",
      "description": "字符尺寸分别为 16 / 20 / 24px，仍接受 small / medium / large 别名。窄容器中按完整字符换行，不压缩命中区域。"
    },
    {
      "name": "character",
      "type": "React.ReactNode | ((info: RateCharacterInfo) => React.ReactNode)",
      "description": "替换默认实心星形；info 包括从 0 开始的 index、已提交 value、包含悬停的 displayValue、count、disabled、readOnly。仅放纯展示内容。"
    },
    {
      "name": "tooltips",
      "type": "readonly (string | RateTooltip | null | undefined)[]",
      "description": "按字符顺序设置提示。字符串直接作为文案；RateTooltip 支持 content、accessibleText、side、align、offset 与 trigger（hover / focus / both，默认 both），空项不显示。提示定位到当前字符，Escape 关闭；纯文案或 accessibleText 加入已提交分数的 aria-valuetext。半星与整颗共用文案。"
    },
    {
      "name": "onHoverChange",
      "type": "(value: number | undefined) => void",
      "description": "预览分数改变时触发；离开、取消、失焦或提交后回调 undefined。触屏不产生悬停预览。"
    },
    {
      "name": "autoFocus",
      "type": "boolean",
      "default": "false",
      "description": "启用时聚焦根元素（disabled 或 readOnly 时不聚焦）。"
    },
    {
      "name": "ref",
      "type": "React.Ref<HTMLSpanElement>",
      "description": "根元素引用，支持 focus()、blur() 和 DOM 测量。"
    },
    {
      "name": "dir / tabIndex / onFocus / onBlur / onKeyDown",
      "type": "原生 span 属性与事件",
      "description": "支持继承 RTL；消费者 onKeyDown.preventDefault() 可阻止内置快捷键。aria-label、aria-labelledby、aria-valuetext 可自定义。"
    },
    {
      "name": "className / style",
      "type": "string / React.CSSProperties",
      "description": "根元素样式。可设置 --mt-rate-color、--mt-rate-empty-color、--mt-rate-stroke-color、--mt-rate-size、--mt-rate-gap；默认已选及悬停预览为亮黄色，未选星星为中性描边，支持半星。"
    }
  ],
  "notes": [
    "以单个 slider 控件支持键盘方向键与 0 分/半星调节；同一页面有多个评分控件时建议分别设置 aria-label。",
    "自定义 character 应为纯展示图标或字符，避免嵌入可交互元素；接入表单时通过 value / onChange 绑定。",
  ]
},
{
  "name": "Calendar",
  "description": "月历与年度概览视图，支持单选、日期范围选择、时间扫页、紧凑卡片模式及自定义单元格。",
  "importNames": [
    "Calendar"
  ],
  "code": "import { useState } from \"react\";\nimport { Calendar } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [value, setValue] = useState(\"2026-11-16\");\n  return <Calendar aria-label=\"项目日历\" value={value} onChange={setValue}\n    cellRender={(date, info) => info.type === \"date\" && date === \"2026-11-16\" ? \"版本计划\" : null} />;\n}",
  "props": [
    {
      "name": "selectionMode",
      "type": "\"single\" | \"range\"",
      "description": "默认单选；范围模式点选两个日期，高亮起止和中间日期。月／年视图仍由 mode 控制。",
      "default": "single"
    },
    {
      "name": "value / defaultValue",
      "type": "string | CalendarRange | null（按选择模式区分）",
      "description": "受控值 / 非受控初始值。单选为 YYYY-MM-DD；范围为升序 [开始日期, 结束日期]；范围或独立单选用 null 清空。",
      "default": "普通单选为当天；范围和独立单选为 null"
    },
    {
      "name": "independentSelection",
      "type": "boolean（仅单选）",
      "description": "打开后，翻月、翻年与年视图进入月份只改变面板；只有点选日期才更新当前选择。",
      "default": "false"
    },
    {
      "name": "panelDate",
      "type": "string",
      "description": "独立单选的受控面板日期（YYYY-MM-DD）。用 onPanelChange 接收导航，value 与 panelDate 可分别控制。"
    },
    {
      "name": "defaultPanelDate",
      "type": "string",
      "description": "范围或独立单选的初始面板日期，不会预选。省略时优先展示已选日期或范围起点所在月，否则展示当天。"
    },
    {
      "name": "onChange / onValueChange",
      "type": "(value: string | CalendarRange | null) => void（按选择模式区分）",
      "description": "选择变化时触发；范围模式只在完成两端选择时提交。两个回调都提供时都会调用。"
    },
    {
      "name": "mode / defaultMode",
      "type": "\"month\" | \"year\"",
      "description": "受控面板模式 / 非受控初始面板模式。",
      "default": "month"
    },
    {
      "name": "animation",
      "type": "\"sweep\" | \"none\"",
      "description": "切换显示月份或年份时，仅网格沿时间方向揭开。设为 none 可立即切换；视图粒度切换和同一范围内的日期选择不触发。",
      "default": "sweep"
    },
    {
      "name": "onPanelChange",
      "type": "(date: string, mode: CalendarMode) => void",
      "description": "头部导航、跨面板选择或模式切换时触发；独立单选和范围模式的键盘跨月／跨年导航也会通知面板变化，但不会提交选择。"
    },
    {
      "name": "onSelect",
      "type": "(date: string, info: { source: \"date\" | \"month\" | \"year\" | \"customize\" }) => void",
      "description": "选择事件及触发来源。范围模式及独立单选只通知已接受的日期点选，翻月、翻年不触发。"
    },
    {
      "name": "validRange",
      "type": "readonly [string, string]",
      "description": "包含首尾日期的可选范围。"
    },
    {
      "name": "disabledDate",
      "type": "(date: string) => boolean",
      "description": "返回 true 的日期不可选择，绘制禁用状态。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "description": "禁用日历交互。",
      "default": "false"
    },
    {
      "name": "fullscreen",
      "type": "boolean",
      "description": "完整月历或紧凑卡片布局，并非浏览器全屏 API。",
      "default": "true"
    },
    {
      "name": "showWeek",
      "type": "boolean",
      "description": "月视图显示每一行周四所属的 ISO 周编号，与 weekStartsOn 独立。",
      "default": "false"
    },
    {
      "name": "locale",
      "type": "\"zh\" | \"en\"",
      "description": "覆盖 Provider 的中英文文案。",
      "default": "MtoneProvider locale"
    },
    {
      "name": "weekStartsOn",
      "type": "0 | 1 | 2 | 3 | 4 | 5 | 6",
      "description": "每周起始日，0 为周日。中文默认 1（周一），英文默认 0（周日）。"
    },
    {
      "name": "getDateDescription",
      "type": "(date: string) => string | null | undefined",
      "description": "为月视图的日期按钮添加读屏描述（如日程摘要），保留日期名称。返回空值不添加描述。"
    },
    {
      "name": "cellRender / fullCellRender",
      "type": "(date: string, info: CalendarCellInfo) => React.ReactNode",
      "description": "追加内容 / 替换内部内容；info 包含 type、originNode、today。"
    },
    {
      "name": "headerRender",
      "type": "(info: CalendarHeaderInfo) => React.ReactNode",
      "description": "自定义头部，参数包含 value、type、onChange(date)、onTypeChange(mode)。"
    },
    {
      "name": "classNames / styles",
      "type": "Partial<Record<CalendarSemanticSlot, string>> / Partial<Record<CalendarSemanticSlot, React.CSSProperties>>",
      "description": "语义部位 root、header、body、cell 的样式覆盖。"
    },
    {
      "name": "原生 div 属性",
      "type": "React.HTMLAttributes<HTMLDivElement>",
      "description": "支持 aria-label、className、style 等；onChange/onSelect 改用上述日期回调。"
    }
  ],
  "notes": [
    "选中日期与月份使用主题的选中背景和文字色；今天以独立描边标识，即使已选中仍保留。",
    "所有日期值与回调均采用 YYYY-MM-DD 字符串（与 DatePicker 一致），不接受 Date 或 Dayjs 对象；无效日期或倒置 validRange 会抛出错误。",
    "支持方向键移动焦点、Home / End 跳转行首尾、PageUp / PageDown 切月、Shift + PageUp / PageDown 切年、Enter / 空格选择。",
    "cellRender 在日期数字后追加内容，fullCellRender 替换整个单元格内部；渲染内容中请勿嵌套按钮、链接或输入框。",
    "范围选择可跨月、逆序或同日起止，不能跨越不可选日期；Esc 取消未完成的选择。年视图中选月份只定位月视图，不提交范围。",
  ]
},
{
  "name": "MentionInput",
  "description": "纯文本提及输入框，支持多触发符（如 @ / #）、光标定位候选、键盘选择与异步搜索。建议浮层淡入淡出，过滤和高亮即时更新。",
  "importNames": [
    "MentionInput",

    "getMentions"
  ],
  "code": "import { useState } from \"react\";\nimport { MentionInput, getMentions } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [value, setValue] = useState(\"\");\n  return (\n    <>\n      <MentionInput\n        aria-label=\"评论\"\n        value={value}\n        onChange={setValue}\n        options={[{ value: \"alice\", label: \"Alice\" }, { value: \"bob\", label: \"Bob\" }]}\n        placeholder=\"输入 @ 提及成员\"\n        allowClear\n        autoSize={{ minRows: 2, maxRows: 5 }}\n      />\n      <p>{getMentions(value).length} 个提及</p>\n    </>\n  );\n}",
  "props": [
    {
      "name": "value / defaultValue",
      "type": "string",
      "description": "受控值 / 初始纯文本；value 为受控时需在 onChange 中更新。",
      "default": "defaultValue: \"\""
    },
    {
      "name": "onChange",
      "type": "(value: string) => void",
      "description": "文本编辑、选择和清空后返回字符串，不是 textarea 的 ChangeEvent。"
    },
    {
      "name": "options",
      "type": "MentionOption[]",
      "description": "候选项 { value: string; label?: ReactNode; key?: React.Key; disabled?: boolean; className?: string; style?: CSSProperties }；value 是插入文本，label 只用于显示。",
      "default": "[]"
    },
    {
      "name": "prefix",
      "type": "string | string[]",
      "description": "触发符，可用 @、# 或多字符符号；必须位于文本开始、空白或 split 之后，因此不会在邮箱内部触发。",
      "default": "\"@\""
    },
    {
      "name": "split",
      "type": "string",
      "description": "选择后追加的分隔符，右侧已有相同分隔符则不重复添加；也用于查询边界判断。",
      "default": "\" \""
    },
    {
      "name": "onSearch",
      "type": "(text: string, prefix: string) => void",
      "description": "候选打开或有效查询变化时通知；不内置请求、缓存或取消。异步数据由调用方处理，并防止过期响应覆盖。"
    },
    {
      "name": "onSelect",
      "type": "(option: MentionOption, prefix: string) => void",
      "description": "选择候选项后的通知，替代原生 textarea 的 onSelect；不返回 DOM 事件。"
    },
    {
      "name": "filterOption",
      "type": "false | ((input: string, option: MentionOption) => boolean)",
      "description": "默认按 option.value 忽略大小写包含匹配；false 关闭本地过滤，适用于服务端筛选。"
    },
    {
      "name": "validateSearch",
      "type": "(text: string, split: string) => boolean",
      "description": "控制查询是否有效；默认遇到空白或 split 关闭候选。自定义校验替换默认查询校验，但不改变触发符边界。"
    },
    {
      "name": "loading / notFoundContent",
      "type": "boolean / ReactNode",
      "description": "加载中不允许选择；空候选内容可自定义，默认文案随 MtoneProvider locale 切换。",
      "default": "loading: false"
    },
    {
      "name": "placement",
      "type": "\"top\" | \"bottom\"",
      "description": "相对光标的优先位置；可用空间不足时自动翻转并约束到视口。",
      "default": "\"bottom\""
    },
    {
      "name": "getPopupContainer",
      "type": "() => HTMLElement",
      "description": "返回弹层挂载节点；默认 document.body。建议使用未受 transform / filter / perspective 影响的容器。"
    },
    {
      "name": "popupRender",
      "type": "(menu: React.ReactElement) => ReactNode",
      "description": "包装完整候选弹层；保留传入 menu 以维持关联 id、角色和定位。"
    },
    {
      "name": "onPopupScroll",
      "type": "React.UIEventHandler<HTMLDivElement>",
      "description": "候选弹层滚动事件，可由应用加载更多项；没有内置虚拟列表。"
    },
    {
      "name": "size / status",
      "type": "\"sm\" | \"md\" | \"lg\" / \"error\" | \"warning\"",
      "description": "mtone 尺寸与验证状态；error 也设置 aria-invalid。",
      "default": "size: \"md\""
    },
    {
      "name": "autoSize",
      "type": "boolean | { minRows?: number; maxRows?: number }",
      "description": "按内容调整高度，达到 maxRows 后滚动；默认最小行数取 rows。",
      "default": "false"
    },
    {
      "name": "allowClear",
      "type": "boolean | { clearIcon?: ReactNode; label?: string; tabIndex?: number }",
      "description": "显示有可访问名称的清空按钮；禁用或只读时隐藏。",
      "default": "false"
    },
    {
      "name": "onClear",
      "type": "() => void",
      "description": "清空按钮点击后通知，同时触发 onChange(\"\")。"
    },
    {
      "name": "className / style",
      "type": "string / React.CSSProperties",
      "description": "根包装元素样式；textarea 样式使用 classNames.textarea / styles.textarea。"
    },
    {
      "name": "classNames / styles",
      "type": "Partial<Record<MentionInputSemantic, string>> / Partial<Record<MentionInputSemantic, React.CSSProperties>>",
      "description": "静态语义样式对象，键为 root、textarea、popup、option、clear；不支持回调形式。"
    },
    {
      "name": "ref",
      "type": "React.Ref<MentionInputRef>",
      "description": "提供 nativeElement: HTMLTextAreaElement | null、focus(options?: FocusOptions)、blur()。"
    },
    {
      "name": "native textarea attributes",
      "type": "Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, \"value\" | \"defaultValue\" | \"onChange\" | \"onSelect\" | \"prefix\" | \"children\">",
      "description": "支持 id、name、rows、placeholder、disabled、readOnly、maxLength、required、onFocus/onBlur、aria-label 等。务必提供 label 或 aria-label。",
      "default": "rows: 3"
    },
    {
      "name": "getMentions(value, config?)",
      "type": "(value: string, config?: { prefix?: string | string[]; split?: string }) => { prefix: string; value: string }[]",
      "description": "单独导出的解析函数，不是静态方法；使用相同边界规则，不检查候选成员资格或服务端权限。"
    }
  ],
  "notes": [
    "基于原生 textarea 的纯文本补全，并非富文本标签编辑器；插入后替换光标前的触发词且受 maxLength 限制。",
    "支持上下键循环选择、Enter 插入、Escape 关闭，中文输入法组合期间不会误触发；远程候选请设 filterOption={false} 并由应用处理防抖与过期响应。",
    "支持直接绑定 Form.Item 的 value / onChange；getMentions 仅用于解析文本中的提及，不能替代业务权限校验。",
  ]
},
{
  "name": "SplitterLayout",
  "description": "可拖拽调整尺寸的分栏容器，支持横向/纵向分割、折叠面板与布局持久化。",
  "importNames": [
    "SplitterLayout"
  ],
  "code": "import { useState } from \"react\";\nimport { SplitterLayout } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [sizes, setSizes] = useState<Array<number | `${number}%` | `${number}px`>>([\"30%\", \"70%\"]);\n  return (\n    <SplitterLayout bordered style={{ height: 280 }} sizes={sizes} onResize={setSizes}>\n      <SplitterLayout.Panel id=\"navigation\" label=\"导航\" min=\"15%\" collapsible>\n        <div style={{ padding: 12 }}>导航内容</div>\n      </SplitterLayout.Panel>\n      <SplitterLayout.Panel id=\"content\" label=\"正文\" min=\"30%\" collapsible>\n        <div style={{ padding: 12 }}>正文内容</div>\n      </SplitterLayout.Panel>\n    </SplitterLayout>\n  );\n}",
  "props": [
    { "name": "storageKey", "type": "string", "description": "可选。交互完成后在同一浏览器保存分栏布局；受控 sizes 优先，不读写记忆。请为动态面板提供稳定 id。" },
    {
      "name": "children",
      "type": "SplitterLayout.Panel elements",
      "description": "面板直接子元素，可使用 Fragment 和条件渲染；支持多个面板及在面板内嵌套另一个 SplitterLayout。"
    },
    {
      "name": "orientation",
      "type": "'horizontal' | 'vertical'",
      "default": "'horizontal'",
      "description": "横向并排或纵向堆叠。容器必须有可测量的宽高。"
    },
    {
      "name": "bordered",
      "type": "boolean",
      "default": "false",
      "description": "显示一圈主题外框，仅作用于 SplitterLayout 根元素，不改变内部拖动分隔条。"
    },
    {
      "name": "separatorBordered",
      "type": "boolean",
      "default": "false",
      "description": "为每个拖动分隔条的两侧添加 1px 边线：横向分栏画左右两边，纵向分栏画上下两边。与 bordered 外框独立。"
    },
    {
      "name": "separatorVariant",
      "type": "'default' | 'line' | 'quiet'",
      "default": "'default'",
      "description": "default 保留分隔条和常显手柄；line 是 1px 居中细线与常显手柄；quiet 默认只显示浅灰细线，悬停、拖动、键盘聚焦时细线加深并显示三点；触屏常显手柄。line 和 quiet 忽略 separatorBordered，不影响外框与拖动区域。"
    },
    {
      "name": "sizes",
      "type": "SplitterLayoutSize[]",
      "description": "整个布局的受控大小，按面板顺序一一对应；数量必须与面板数一致。数值为 px，字符串仅支持明确的 % 或 px。"
    },
    {
      "name": "onResize",
      "type": "(sizes: number[]) => void",
      "description": "用户拖动、键盘或折叠交互中的大小请求，数组值为像素。受控时父组件接受并更新 sizes；不在首次挂载、容器变化或受控值同步时触发。"
    },
    {
      "name": "onResizeStart / onResizeEnd",
      "type": "(sizes: number[]) => void",
      "description": "交互开始/结束回调；结束在后续帧报告最终接受/约束后的像素大小，无变化的交互也会结束。"
    },
    {
      "name": "onCollapse",
      "type": "(collapsed: boolean[], sizes: number[]) => void",
      "description": "实际折叠状态变化回调（包括程序更新受控值），初次挂载不触发；数组按面板顺序对应。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "禁用整个布局的交互调整。"
    },
    {
      "name": "lazy",
      "type": "boolean",
      "default": "false",
      "description": "拖拽期间显示分隔条预览，释放时调整面板，避免每次移动都重排重内容。"
    },
    {
      "name": "onDraggerDoubleClick",
      "type": "(index: number) => void",
      "description": "鼠标双击/触屏双击分隔条通知，index 为分隔条索引，同时执行内建折叠循环；Enter 执行循环但不触发此指针通知。不是取消默认行为的回调。旧版自行重置 sizes 的处理器需避免与内建循环竞争。"
    },
    {
      "name": "SplitterLayout.Panel.id",
      "type": "string",
      "description": "稳定且唯一的面板标识。动态增删、重排时应显式提供，不要用会变化的位置作为标识。"
    },
    {
      "name": "SplitterLayout.Panel.label",
      "type": "string",
      "description": "面板的可访问名称，建议使用内容含义，如导航、编辑区、预览。"
    },
    {
      "name": "SplitterLayout.Panel.defaultSize",
      "type": "SplitterLayoutSize",
      "description": "非受控初始大小。后续更改不会替代受控 sizes；重置可更新受控数组或重新挂载。"
    },
    {
      "name": "SplitterLayout.Panel.min / max",
      "type": "SplitterLayoutSize",
      "description": "面板最小/最大大小约束。默认 min 为 0，可折叠面板默认为 10%；max 默认 100%。数字为 px，字符串仅支持明确的 % 或 px。"
    },
    {
      "name": "SplitterLayout.Panel.resizable",
      "type": "boolean",
      "default": "true",
      "description": "是否允许调整此面板。"
    },
    {
      "name": "SplitterLayout.Panel.collapsible",
      "type": "boolean",
      "default": "false",
      "description": "允许分隔条循环折叠此面板，无额外按钮。相邻两侧均可折叠时依次收起前一个、恢复初始比例、收起后一个、再收起前一个；仅一侧可折叠则在收起/恢复之间切换。配合 min 明确展开后的最小尺寸。"
    },
    {
      "name": "SplitterLayout.Panel.collapsedSize",
      "type": "SplitterLayoutSize",
      "default": "0",
      "description": "折叠后的大小，可以保留窄栏而不是完全隐藏。"
    },
    {
      "name": "SplitterLayout.Panel.groupResizeBehavior",
      "type": "'preserve-relative-size' | 'preserve-pixel-size'",
      "default": "'preserve-relative-size'",
      "description": "容器尺寸改变时优先保留相对比例，或尽量保留像素大小；仍受约束影响。至少一个面板必须保留相对大小，全部设为 preserve-pixel-size 会报错。"
    },
    {
      "name": "原生属性 / className / style",
      "type": "HTMLAttributes<HTMLDivElement>",
      "description": "根节点和 Panel 支持适用的原生属性及样式；SplitterLayout 的 onResize 是布局回调而非 DOM UIEvent。不要覆盖内部必需的布局样式。"
    }
  ],
  "notes": [
    "双击分隔条或聚焦后按 Enter 可循环折叠与恢复相邻可折叠面板；若需一侧完全收起，请确保另一侧未限制过小的 max 尺寸。",
    "数值尺寸单位为 px，百分比请传带 % 的字符串（如 \"30%\"）；受控 sizes 为完整面板数组，需在 onResize 中同步更新。",
    "直接子节点须为 SplitterLayout.Panel（允许 Fragment）；传入 storageKey 可在同源浏览器本地记住拖拽比例。",
    "拖动过程中按 Escape 可撤销本次调整；尺寸为 0 的面板仍保持挂载，但会自动设置 inert 防止误交互。",
  ]
},
{
  "name": "Spotlight",
  "description": "支持快捷键呼出、关键词检索与分组导航的全局命令面板。窗口淡入淡出，顶部位置不随搜索结果改变。",
  "importNames": [
    "Spotlight"
  ],
  "code": "import { useState } from \"react\";\nimport { Search, Plus } from \"lucide-react\";\nimport { Button, Spotlight } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [drafts, setDrafts] = useState(0);\n  return (\n    <>\n      <Spotlight\n        shortcut={false}\n        trigger={<Button icon={<Search size={16} />}>快捷操作</Button>}\n        actions={[\n          { id: \"create\", label: \"新建草稿\", group: \"操作\", keywords: [\"new\", \"create\"], icon: <Plus size={16} />, onSelect: () => setDrafts(n => n + 1) },\n          { id: \"publish\", label: \"发布\", group: \"操作\", disabled: true },\n        ]}\n        nothingFound=\"未找到操作\"\n      />\n      <p role=\"status\">草稿数：{drafts}</p>\n    </>\n  );\n}",
  "props": [
    {
      "name": "actions",
      "type": "SpotlightAction[]",
      "description": "动作列表；id 与 label 必填。支持 description、keywords(string|string[])、group、icon、rightSection、disabled 和 onSelect。"
    },
    {
      "name": "trigger",
      "type": "ReactElement",
      "description": "触发元素，建议使用 Button；省略时可通过快捷键或受控 open 打开。"
    },
    {
      "name": "open / defaultOpen",
      "type": "boolean",
      "description": "受控打开状态或非受控初始状态。",
      "default": "false（defaultOpen）"
    },
    {
      "name": "onOpenChange",
      "type": "(open: boolean) => void",
      "description": "请求打开或关闭时调用。"
    },
    {
      "name": "query / defaultQuery",
      "type": "string",
      "description": "受控搜索内容或非受控初始查询。",
      "default": "\"\"（defaultQuery）"
    },
    {
      "name": "onQueryChange",
      "type": "(query: string) => void",
      "description": "查询变化或关闭时请求重置查询。"
    },
    {
      "name": "shortcut",
      "type": "string | false",
      "description": "配合 Ctrl 或 Meta 的单个 KeyboardEvent.key 值，false 禁用。在 ShortcutsProvider 内共享监听；在 Provider 外保留独立监听。不要传 \"Mod+K\"。",
      "default": "\"k\""
    },
    {
      "name": "enableInInputs",
      "type": "boolean",
      "description": "是否允许快捷键在外部输入和可编辑内容中触发；面板自己的搜索框始终允许切换。",
      "default": "false"
    },
    {
      "name": "title",
      "type": "string",
      "description": "面板标题，默认按 Provider locale 选择。",
      "default": "快捷操作 / Command palette"
    },
    {
      "name": "placeholder",
      "type": "string",
      "description": "搜索输入提示，同时用于输入可访问名称。",
      "default": "搜索操作或页面… / Search actions or pages…"
    },
    {
      "name": "nothingFound",
      "type": "ReactNode",
      "description": "过滤后无结果时显示的内容。",
      "default": "没有找到相关操作 / No actions found"
    },
    {
      "name": "limit",
      "type": "number",
      "description": "最多显示的匹配项数量；向下取整，负数按 0，非有限值回退 20。",
      "default": "20"
    },
    {
      "name": "filter",
      "type": "(query: string, action: SpotlightAction) => boolean",
      "description": "替换默认匹配逻辑；不负责排序或异步请求。"
    },
    {
      "name": "onActionSelect",
      "type": "(action: SpotlightAction) => void",
      "description": "执行可用动作时的统一回调，在动作自身 onSelect 之后调用。"
    },
    {
      "name": "closeOnSelect",
      "type": "boolean",
      "description": "选择可用动作后请求关闭面板。",
      "default": "true"
    },
    {
      "name": "resetQueryOnClose",
      "type": "boolean",
      "description": "组件请求关闭时将查询重置为空字符串。",
      "default": "true"
    },
    {
      "name": "className",
      "type": "string",
      "description": "附加到面板的类名。"
    },
    {
      "name": "action.onSelect",
      "type": "() => void",
      "description": "动作选择回调；与 id、label 一起定义在 actions 中。"
    }
  ],
  "notes": [
    "默认绑定 Ctrl / Cmd + K 呼出，自动忽略输入框与可编辑区域内的按键；如需自定义快捷键，可设 shortcut={false} 并配合 ShortcutsProvider 使用。",
    "默认按 label、description 与 keywords 忽略大小写匹配；连续相同 group 的动作会自动归组，每个 action.id 须唯一。",
    "支持上下键循环选择、Home / End 定位首尾、Enter 执行、Escape 关闭；选中后默认先关闭再触发 action.onSelect。",
  ]
},
  {
    name: "AppLayout",
    description: "无全局顶栏的应用外壳布局，左侧提供导航栏与底部账户入口，右侧直接展示主内容区。",
    importNames: ["AppLayout"],
    code: 'import { AppLayout, NavItem, PageLayout } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function App() {\n  return (\n    <AppLayout fullHeight brand="mtone" navigation={<NavItem href="/projects" active>项目</NavItem>}\n      account={{ name: "工作区成员", description: "个人工作区", items: [{ key: "profile", label: "个人资料", onSelect: () => console.log("profile") }] }}>\n      <PageLayout title="项目">项目列表</PageLayout>\n    </AppLayout>\n  );\n}',
    props: [
      { name: "brand", type: "ReactNode", description: "左侧顶部品牌插槽，省略时不占位。" },
      { name: "navigation / navigationLabel", type: "ReactNode / string", description: "导航内容及无障碍名称，推荐组合 NavGroup 与 NavItem。路由和选中状态由应用控制。" },
      { name: "sidebarWidth", type: "number", default: "240", description: "侧栏目标宽度（px）。启用拖拽时用作初始宽度，sidebarResize.defaultWidth 可覆盖；未启用拖拽或容器宽度小于 640px 时，展开的侧栏最多占布局宽度的 40%。" },
      { name: "sidebarResize", type: "boolean | SidebarResizeOptions", default: "false", description: "显示 SplitterLayout，可用鼠标拖动或键盘调宽。选项包括 defaultWidth、minWidth（默认 160px）、maxWidth（默认 480px）、记忆宽度的 storageKey 及开启手柄两侧边线的 separatorBordered。窄容器或收起时不显示手柄。" },
      { name: "sidebarCollapsible", type: "boolean", default: "false", description: "显示收起按钮。收起后是 52px 的图标栏，保留导航和底部账户入口；再次展开时恢复原宽度。图标和可访问名称由 NavItem 或 NavSubmenu 提供。" },
      { name: "account", type: "AppLayoutAccount", description: "侧栏底部账户：name、可选 description、装饰性 avatar、MenuEntry[] items 及 menuLabel。菜单优先从底部账户入口向上打开；不传菜单项时只显示资料。真实操作由应用处理。" },
      { name: "sidebarFooter", type: "ReactNode", description: "可选自定义侧栏底部内容，和 account 同传时位于账户入口之上，收起时隐藏。" },
      { name: "fullHeight", type: "boolean", default: "false", description: "使用 100dvh，导航及主内容独立滚动，品牌和账户区留在侧栏两端。嵌套时也可直接通过 style.height 指定有界高度。" },
      { name: "contentFrame", type: '"flush" | "inset"', default: '"flush"', description: "flush 保持原有贴边外观。inset 保持主区上下及远离侧栏的一边贴边，靠侧栏的一边保留圆角、浅边线和极轻的侧向阴影。不改变主区正文内边距或侧栏拖拽设置。" },
      { name: "contentAs / contentLabel", type: '"main" | "section" | "div" / string', default: '"main" / —', description: "主内容语义元素及可选无障碍名称。放入已有 main 时可改为 section 或 div。" },
      { name: "children", type: "ReactNode", description: "右侧主内容，可组合不带 tabs 的 PageLayout。根元素还接受标准 div 属性、className、style 和 ref。" },
    ],
    notes: [
      "适合不需要全局顶栏的现代工作台；需要顶部全局导航栏与页脚时请使用 AdminLayout。",
      "侧栏拖拽调宽（sidebarResize）与图标收起（sidebarCollapsible）可独立启用；收起为图标窄栏时会隐藏品牌文字与自定义底部内容，建议为每个 NavItem 提供 icon。",
      "可通过 --mt-app-layout-content-padding 调整主内容区内边距；账户菜单与退出逻辑由调用方传入。",
    ],
  },
  {
    name: "PageLayout",
    description: "单页内容结构容器，统一编排页面顶栏、标题、操作按钮、标签页、页面侧栏与最大宽度。",
    importNames: ["PageLayout"],
    code: 'import { PageLayout } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <PageLayout title="项目总览" maxWidth="md">本周有 3 项任务待处理。</PageLayout>;\n}',
    props: [
      { name: "title", type: "ReactNode", description: "必填标题，渲染在语义标题元素中。" },
      { name: "bordered", type: "boolean", default: "true", description: "默认使用边框布局，可设为 false 恢复无框布局。外框和相邻区域共用细分隔线；分栏时侧栏撑满剩余列高，窄容器仍上下堆叠。没有可用高度的父容器时，随正文自然增长。" },
      { name: "topbar", type: "ReactNode", description: "标题上方的可选顶栏。可传入 Topbar（页面内建议 as=\"div\"）或自定义内容；随 headerSpan 对齐，省略时不占空间。" },
      { name: "headingLevel", type: "1 | 2 | 3 | 4 | 5 | 6", default: "1", description: "标题级别；嵌入时按页面结构调整。" },
      { name: "subtitle", type: "ReactNode", description: "标题下方的简短补充。" },
      { name: "icon", type: "ReactNode", description: "标题前的图标。" },
      { name: "actions", type: "ReactNode", description: "标题行的操作，空间不足时自然换行。" },
      { name: "description", type: "ReactNode", description: "标题行下方的补充内容。" },
      { name: "extra", type: "ReactNode", description: "与描述同组的附加信息。" },
      { name: "tabs", type: "ReactNode", description: "可选，可传入完整 Tabs。省略时不占空间。" },
      { name: "sidebar", type: "ReactNode", description: "页面级侧栏插槽，可传入 Sidebar 或自定义内容。省略时保持原有单栏结构。" },
      { name: "sidebarPosition", type: '"left" | "right"', default: '"left"', description: "侧栏位于主栏的物理左侧或右侧。空间不足时，左侧栏改排在主栏前，右侧栏排在主栏后。" },
      { name: "sidebarResize", type: "boolean | SidebarResizeOptions", default: "false", description: "可选。复用 SplitterLayout 的指针和方向键调宽；defaultWidth / minWidth / maxWidth 是像素，默认 240 / 160 / 480。窄容器继续上下排列；直接传入的 Sidebar 折叠后隐藏手柄，展开恢复宽度。设置 storageKey 可记住拖拽宽度。PageLayout 使用默认 SplitterLayout 样式，拖动分隔条两侧各保留 1px 边框，独立于页面外框。" },
      { name: "headerSpan", type: '"full" | "header" | "main"', default: '"full"', description: "full：页头和标签页均跨整页；header：页头跨整页，标签页与正文留在主栏；main：页头和标签页均留在主栏。页头包含顶栏、标题、图标、副标题、操作、描述和附加信息。无侧栏时忽略。" },
      { name: "maxWidth", type: '"sm" | "md" | "lg" | "xl" | number', description: "可选。sm 为 720px、md 为 960px、lg 为 1200px、xl 为 1440px，也可传入正数像素值。设置后整个布局在父容器内居中，容器窄时随父容器收缩；省略时保持原有铺满行为。" },
      { name: "bodyPadding", type: "boolean", default: "true", description: "边框布局的正文左右默认留白 16px。设为 false 仅让正文水平贴边，适合全宽表格与画布；不改变页头、标签页、分隔线及纵向间距。无框布局维持原有留白。" },
      { name: "children", type: "ReactNode", description: "正文。" },
      { name: "HTML div 属性", type: 'Omit<ComponentPropsWithRef<"div">, "title">', description: "className、style、ref 等传给根元素。" },
    ],
    notes: [
      "默认边框布局中，页头、主区正文及顶部线形 Tabs 使用相同的 16px 水平对齐线。上下间距按各区域原设定保留，分隔线维持通栏。",
      "maxWidth 会统一约束页头、标签页、侧栏与正文宽度，不影响外层 AdminLayout 的侧栏和顶栏。",
      "作为 AdminLayout.Content 的唯一直接子元素时，默认自动撑满主内容区高度，宽屏侧栏同步延伸到底部。",
      "容器可用宽度达到 640px 时左右分栏（侧栏默认 240px，可通过 --mt-page-layout-sidebar-width 调整），更窄时自动转为上下堆叠。",
      "仅负责单页内部布局，不管理路由、侧栏折叠或标签页状态。",
    ],
  },
  {
    name: "ScrollLayout",
    description: "单列容器。头部和底部可选；容器高度受限时只有中间内容滚动，头尾占位、不覆盖内容。",
    importNames: ["ScrollLayout"],
    code: `import { ScrollLayout } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <ScrollLayout
      style={{ blockSize: 280 }}
      header={<h2>通知设置</h2>}
      footer={<button type="button">保存设置</button>}
      contentProps={{ role: "region", "aria-label": "通知列表", tabIndex: 0 }}
    >
      {Array.from({ length: 12 }, (_, index) => <p key={index}>通知 {index + 1}</p>)}
    </ScrollLayout>
  );
}`,
    props: [
      { name: "header", type: "ReactNode", description: "可选头部，随内容撑开，不参与中间滚动。省略、null 或 false 不占位。" },
      { name: "footer", type: "ReactNode", description: "可选底部，随内容撑开，不参与中间滚动。省略、null 或 false 不占位。" },
      { name: "children", type: "ReactNode", description: "中间内容。容器有限高且内容溢出时，此区域可滚动。" },
      { name: "bordered", type: "boolean", default: "true", description: "显示 1px 主题外框；设为 false 可关闭，不影响分隔线。" },
      { name: "divider", type: "boolean | { header?: boolean; footer?: boolean }", default: "true", description: "整体开关，或独立控制头部和底部分隔线。对象中未设置的项默认开启；没有对应插槽时不绘制也不占位。" },
      { name: "contentProps", type: 'Omit<ComponentPropsWithRef<"div">, "children" | "dangerouslySetInnerHTML">', description: "传给滚动区域，可设置 className、style、ref 或键盘可访问属性。" },
      { name: "HTML div 属性", type: 'Omit<ComponentPropsWithRef<"div">, "dangerouslySetInnerHTML">', description: "className、style、ref 等传给根元素。" },
    ],
    notes: [
      "通过 blockSize、maxBlockSize 或父级 flex/grid 分配的空间限制高度。没有高度约束时，内容、头部和底部按文档流自然撑开。",
      "默认绘制外框和存在的插槽分隔线，颜色取主题的 --mt-border。不添加内边距或固定头尾高度，也不处理视口固定、侧栏或多列。",
      "只含静态文本的滚动区可通过 contentProps 设置 tabIndex: 0、role: region 和 aria-label，方便键盘进入。",
    ],
  },
  {
    name: "Container",
    description: "在父容器内水平居中并限制最大内容宽度，窄屏下自动收缩。",
    importNames: ["Container"],
    code: 'import { Container } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Container maxWidth="md" paddingInline={24}>项目详情</Container>;\n}',
    props: [
      { name: "maxWidth", type: '"sm" | "md" | "lg" | "xl" | "none" | number | string', default: '"md"', description: "最大宽度：sm 720px、md 960px、lg 1200px、xl 1440px。也接受正数像素、CSS 尺寸（如 65ch）或 none（不限宽）。" },
      { name: "paddingInline", type: "number | string", default: "16", description: "行内方向每侧的内边距；数字为像素，也可传 CSS 长度或 0。" },
      { name: "HTML div 属性", type: 'ComponentPropsWithRef<"div">', description: "children、className、style、ref 等均传给根元素。" },
    ],
    notes: [
      "maxWidth 包含左右内边距，基于父容器宽度收缩而非视口断点。",
      "仅负责限宽与居中留白；需要组合页头、操作区、标签页或侧栏时请使用 PageLayout。",
    ],
  },
  {
    name: "Topbar",
    description: "单行页面顶栏，左侧展示面包屑与状态，可选居中控件，右侧放置常用操作。",
    importNames: ["Topbar", "Breadcrumb", "Tag", "Button"],
    code: 'import { Breadcrumb, Button, Tag, Topbar } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Topbar\n    breadcrumb={<Breadcrumb items={[{ label: "笔记", href: "/notes" }, { label: "产品架构与设计规范" }]} />}\n    status={<Tag tone="green">已保存 · v18</Tag>}\n    extra={<Button variant="solid">记录版本</Button>}\n  />;\n}',
    props: [
      { name: "breadcrumb", type: "ReactNode", description: "左侧路径或标题。省略时读取最近的 BreadcrumbProvider；传入任意 ReactNode（包括 null 或 false）时优先使用显式值。" },
      { name: "status", type: "ReactNode", description: "紧跟路径的可选状态。推荐传入简短 Tag 或文本。" },
      { name: "children", type: "ReactNode", description: "左侧追加内容；保留 AdminLayout.Header 的组合用法。" },
      { name: "center", type: "ReactNode", description: "可选控件插槽，相对整条顶栏居中，不受左右操作宽度差异影响。窄栏时最多占可用宽度的 40%，过宽内容可横向滚动；省略时仍是两栏。" },
      { name: "extra", type: "ReactNode", description: "右侧操作。可组合 Button、Tooltip、Avatar 和 Popover.Menu。" },
      { name: "as", type: '"header" | "div"', default: '"header"', description: "根元素。页面内不需要头部地标时可用 as=\"div\"。" },
      { name: "HTML 属性", type: "HTMLAttributes<HTMLElement>", description: "className、style、aria 属性与 ref 传给根元素。" },
    ],
    notes: [
      "AdminLayout.Header 内部直接复用 Topbar；默认高度 48px，可通过 --mt-layout-header-height 调整。",
      "路径过长时自动省略，右侧保持单行；窄容器下建议将次要操作收入 Popover.Menu。",
      "Topbar 用于页面标题与面包屑栏；通用筛选与批量操作栏请使用 Toolbar。",
    ],
  },
  {
    name: "Toolbar",
    description: "通用工具栏容器，有序排列搜索框、筛选控件与操作按钮，可独立使用或嵌入表格与列表。",
    importNames: ["Toolbar"],
    code: 'import { Button, Input, Toolbar } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Toolbar size="md" aria-label="项目操作" search={<Input.Search aria-label="搜索项目" placeholder="搜索项目" />} start={<Button>筛选</Button>} end={<Button>新建</Button>} />;\n}',
    props: [
      { name: "size", type: '"sm" | "md" | "lg"', default: '"sm"', description: "统一覆盖三个插槽内支持尺寸档位的 mtone 交互控件，即使控件自己传入了尺寸。嵌套工具栏取最近一层的尺寸。" },
      { name: "search", type: "ReactNode", description: "可选搜索控件，空间不足时独占第一行。" },
      { name: "start", type: "ReactNode", description: "可选起始侧控件，例如筛选、分类或状态。" },
      { name: "end", type: "ReactNode", description: "可选末端控件，例如导出、视图切换或新建。在窄容器内可换行，沿逻辑末端对齐。" },
      { name: "background", type: '"white" | "gray"', default: '"gray"', description: "独立使用、嵌入 DataList 或经典 DataTable 时默认浅灰；分层 DataTable 默认 white，即当前主题底色。显式外观优先。" },
      { name: "controlStyle", type: '"default" | "borderless"', default: '"borderless"', description: "灰底默认无边框：独立按钮和 Select 悬停有灰色反馈。显式传入 default 恢复标准控件样式；white 始终使用标准样式。ButtonGroup 和键盘焦点样式不变。" },
      { name: "原生属性 / ref", type: "div 原生属性（不含 children）/ HTMLDivElement", description: "支持 className、style、ref 和可访问名称；有 aria-label 或 aria-labelledby 时默认作为 group。内容通过三个插槽传入。" },
    ],
    notes: [
      "尺寸覆盖适用于 Button（含 ButtonGroup 内的按钮）、Input（含 Search、Password、TextArea、OTP）、Select、RadioGroup、Switch、AutoComplete、Cascader、DatePicker、TreeSelect、MentionInput、TagToggleGroup、Pagination 与 Rate。Button 和单行 Input 在 sm 档的外框均为 26px；其他控件沿用各自的档位高度。不缩放原生或第三方节点，也不改工具栏间距。",
      "基于自身容器宽度自适应排布（而非仅依赖视口宽度），start 与 end 自动适配 RTL 方向。",
      "嵌入 DataTable 时，未指定 background 和 controlStyle 的 Toolbar 随 toolbarVariant 切换；显式外观、独立 Toolbar 和 DataList 不受影响。",
      "只有列表时，可使用 DataList 的 toolbar 槽共用外框；工具栏同时控制列表与卡片视图时可独立放置，保留焦点且不再为列表叠一层外框。",
    ],
  },
  {
    name: "AdminLayout",
    description:
      "经典后台管理骨架布局，组合左侧导航栏、顶部操作栏、独立滚动主内容区与可选页脚。",
    importNames: ["AdminLayout"],
    code: 'import { useState } from "react";\nimport { Box, BookOpen, Home, Settings } from "lucide-react";\nimport { AdminLayout, BreadcrumbProvider, NavItem, Button, Card } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [collapsed, setCollapsed] = useState(false);\n  const libraryLabel = "知识库";\n  const path = [{ label: libraryLabel, icon: <BookOpen /> }, { label: "设计规范" }];\n  return (\n    <AdminLayout hasSider style={{ height: 480 }}>\n      <AdminLayout.Sider\n        collapsible\n        collapsed={collapsed}\n        onCollapsedChange={setCollapsed}\n        width={240}\n        collapsedWidth={52}\n        version="v1.0.0"\n        breakpoint={768}\n        logo={<strong>mtone</strong>}\n        collapsedLogo={<Box size={22} aria-label="mtone" />}\n        aria-label="主导航"\n      >\n        <NavItem icon={<Home size={16} />}>首页</NavItem>\n        <NavItem icon={<BookOpen size={16} />} active>{libraryLabel}</NavItem>\n      </AdminLayout.Sider>\n      <AdminLayout>\n        <BreadcrumbProvider items={path}>\n          <AdminLayout.Header\n            extra={<Button iconOnly aria-label="设置"><Settings size={16} /></Button>}\n          />\n        </BreadcrumbProvider>\n        <AdminLayout.Content>\n          <h1>设计规范</h1>\n          <Card>这里是独立滚动的主体内容。</Card>\n        </AdminLayout.Content>\n      </AdminLayout>\n    </AdminLayout>\n  );\n}',
    props: [
      { name: "AdminLayout.Sider.storageKey", type: "string", description: "可选。保存非受控的手动折叠和标签选择；断点自动折叠不覆盖已记住的手动偏好。" },
      {
        name: "AdminLayout.Sider.version",
        type: "ReactNode",
        description:
          "底部左侧的应用版本文字/内容；默认不显示，收起时隐藏。折叠按钮固定在底部右侧。",
      },
      {
        name: "AdminLayout.hasSider",
        type: "boolean",
        description:
          "是否采用横向布局。省略时自动识别直接子元素中的 AdminLayout.Sider；包装组件内的 Sider 请显式指定。",
      },
      {
        name: "AdminLayout.fullHeight",
        type: "boolean",
        default: "false",
        description:
          "占满视口高度（100dvh）；嵌入页面时可改用 style.height 指定有限高度。",
      },
      {
        name: "AdminLayout.sidebarResize",
        type: "boolean | SidebarResizeOptions",
        default: "false",
        description: "对一个直接的 AdminLayout.Sider（可放在 Fragment 中）启用 SplitterLayout 调宽。默认初始宽度继承 Sider.width；可传 defaultWidth / minWidth / maxWidth（像素，下限 160、上限 480）；设置 storageKey 可记住拖拽宽度；separatorBordered 可为手柄两侧加边线。折叠和窄容器隐藏手柄，不影响通知或断点规则。",
      },
      {
        name: "AdminLayout.Sider.tabs",
        type: "SidebarTabsOptions",
        description: "透传 Sidebar 顶部标签配置；侧栏宽屏时显示标签，收起时保持当前面板图标导航。",
      },
      {
        name: "AdminLayout.Sider.collapsible",
        type: "boolean",
        default: "false",
        description: "启用复用自 Sidebar 的收起/展开按钮和图标窄栏。",
      },
      {
        name: "AdminLayout.Sider.collapsed",
        type: "boolean",
        description: "受控收起状态；搭配 onCollapsedChange 由父组件更新。",
      },
      {
        name: "AdminLayout.Sider.defaultCollapsed",
        type: "boolean",
        default: "false",
        description: "非受控模式的初始收起状态。",
      },
      {
        name: "AdminLayout.Sider.onCollapsedChange",
        type: "(collapsed: boolean) => void",
        description:
          "点击收起按钮或响应式断点请求改变状态时调用；受控模式不会自行覆盖 collapsed。",
      },
      {
        name: "AdminLayout.Sider.logo / collapsedLogo",
        type: "ReactNode",
        description: "顶部品牌插槽；collapsedLogo 用于窄栏中的简化标识。",
      },
      {
        name: "AdminLayout.Sider.width / collapsedWidth",
        type: "number",
        default: "240 / 52",
        description: "展开/收起宽度，单位 px，最小 40px；本版不支持零宽隐藏。",
      },
      {
        name: "AdminLayout.Sider.breakpoint",
        type: "number",
        description:
          "可选视口断点（px），例如 768。低于断点请求收起，恢复宽屏请求展开；未设置时不自动响应。",
      },
      {
        name: "AdminLayout.Sider.onBreakpoint",
        type: "(broken: boolean) => void",
        description: "监听断点状态；true 表示视口低于设定断点。",
      },
      {
        name: "AdminLayout.Sider.collapseLabel / expandLabel",
        type: "string",
        default: "收起侧边栏 / 展开侧边栏",
        description: "继承 Sidebar 的切换按钮可访问名称。",
      },
      {
        name: "notice",
        type: "ReactNode",
        description: "可选全宽通知插槽，位于外层布局的侧栏与主栏上方。可放入 GlobalNotice；不随应用内容区切换或滚动。",
      },
      {
        name: "AdminLayout.Header.breadcrumb",
        type: "ReactNode",
        description: "顶部左侧插槽；省略时从 BreadcrumbProvider 渲染路径，显式传值优先，传 null 隐藏。",
      },
      {
        name: "AdminLayout.Header.status",
        type: "ReactNode",
        description: "可选，紧跟面包屑的状态插槽（与 Topbar 相同）。",
      },
      {
        name: "AdminLayout.Header.center",
        type: "ReactNode",
        description: "可选，控件相对整个顶栏居中（与 Topbar 相同）。",
      },
      {
        name: "AdminLayout.Header.extra",
        type: "ReactNode",
        description:
          "顶部最右侧的全局操作插槽，可组合 Button、Popover.Menu、Avatar 等；不会继承 HeaderActions 的 sm 默认值。",
      },
      {
        name: "AdminLayout.HeaderActions",
        type: '{ children?: ReactNode; placement?: "left" | "center" | "right" }',
        default: "right",
        description: "由子页面声明，在客户端渲染到最近一层 AdminLayout.Header。left 在面包屑、状态和左侧内容之后；center 在现有居中内容之后并共同居中；right 在 extra 之前。卸载自动清除，未放进 Toolbar 的内部 Button 默认 sm、显式 size 优先；放进 Toolbar 的控件以 Toolbar.size 为准。",
      },
      {
        name: "AdminLayout.Header.children",
        type: "ReactNode",
        description: "顶部左侧补充内容；请使用单行内容。",
      },
      {
        name: "AdminLayout.Content.as",
        type: '"main" | "section" | "div"',
        default: "main",
        description:
          "主体语义标签。一个页面通常只使用一个 main；嵌入其他主体时改为 section 或 div。",
      },
      {
        name: "children / className / style / 原生属性",
        type: "ReactNode / string / CSSProperties / HTMLAttributes",
        description:
          "各区域均可嵌套内容和覆盖样式；默认不生成主体 Footer，显式组合 AdminLayout.Footer 时显示，默认高度 42px。",
      },
    ],
    notes: [
      "HeaderActions 需与同一层 AdminLayout 的一个 Header 配合，无需在子路由重复渲染 Header；嵌套布局不会借用外层 Header。保留挂载的页面需要自行条件渲染，隐藏页面不会自动卸载。",
      "顶栏 Toolbar 保持单行，建议窄栏保留主要动作，次要动作放入 Popover.Menu；不自动改写用户的操作内容或尺寸。",
      "跨页面常驻通知请传入外层 AdminLayout 的 notice 插槽，避免切换子页面时重复卸载或闪烁。",
      "顶栏默认高 48px（--mt-layout-header-height），底栏默认高 42px（--mt-layout-footer-height）；设置 fullHeight 或固定高度后，侧栏与主内容区各自独立滚动。",
      "侧栏默认宽 240px、收起窄栏 52px，内部复用 Sidebar 与 32px 导航项；breakpoint 按浏览器视口宽度自动收起为图标窄栏。",
      "受控折叠时须在 onCollapsedChange 中同步更新状态；路由、数据加载与权限控制由应用自行实现。",
    ],
  },
  {
    name: "Button",
    description: "用按钮触发操作。每组操作只突出一个主动作，纯图标按钮要提供可访问名称。",
    importNames: ["Button"],
    code: "import React from \"react\";\nimport { ArrowRight, Download, Image, Plus } from \"lucide-react\";\nimport { Button } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return (\n    <div style={{ display: \"flex\", gap: 8, flexWrap: \"wrap\" }}>\n      <Button leftSection={<Image aria-hidden=\"true\" />}>图库</Button>\n      <Button\n        variant=\"solid\"\n        rightSection={<Download aria-hidden=\"true\" />}\n      >\n        下载\n      </Button>\n      <Button\n        variant=\"soft\"\n        leftSection={<Image aria-hidden=\"true\" />}\n        rightSection={<ArrowRight aria-hidden=\"true\" />}\n      >\n        查看图库\n      </Button>\n      <Button iconOnly aria-label=\"添加文档\" leftSection={<Plus aria-hidden=\"true\" />} />\n    </div>\n  );\n}",
    props: [
      {
        name: "variant",
        type: "ButtonVariant",
        description: "外观：solid 实色、outline 实线、dashed 虚线、soft 浅底、ghost 无底无框、link 链接式文字。",
        default: "outline",
      },
      {
        name: "tone",
        type: 'ButtonTone',
        description: "neutral（中性）、accent（强调）或 danger（危险）；各主题可覆盖对应语义颜色。适用于任意外观。",
        default: "neutral",
      },
      {
        name: "color",
        type: "MtoneAccent",
        description: "可选共享色盘：neutral、blue、green、orange、red、purple、teal、coral、magenta。传入时配色优先于 tone；表达强调或危险操作时，建议只传 tone，保留主题语义。",
      },
      {
        name: "size",
        type: 'ButtonSize',
        description: "small / normal / large 分别高 26 / 32 / 36px；接受旧别名 sm / md / lg。未设置时继承 ButtonGroup，组外为 normal；AdminLayout.HeaderActions 内默认为 sm。",
        default: "normal",
      },
      {
        name: "iconOnly",
        type: "boolean",
        default: "false",
        description: "仅图标的等宽高模式；必须通过 aria-label 或 aria-labelledby 提供操作名称。复用 Button 的尺寸、变体、加载与切换行为。",
      },
      {
        name: "loading",
        type: "boolean",
        description: "显示加载图标并禁用点击。",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "兼容旧用法；新代码请用 leftSection。只有未传 leftSection 时才读取 icon。",
      },
      {
        name: "leftSection",
        type: "ReactNode",
        description: "文字前的内容，可放图标或装饰；优先于 icon，传 null 可隐藏旧图标。",
      },
      {
        name: "preset",
        type: '"dropdown"',
        description: "仅外观；在文字后显示 14px 装饰箭头，不打开菜单或添加菜单 ARIA 属性。",
      },
      {
        name: "rightSection",
        type: "ReactNode",
        description: "文字后的内容，可放图标或装饰；加载期间仍显示。显式设置时优先于 preset，传 null 可隐藏预设箭头。",
      },
      {
        name: "toggle",
        type: "boolean | ButtonToggleOptions",
        default: "false",
        description: '设为 true 或 { mode: "background" } 时用背景显示按下状态；{ mode: "icon", preset: "star" | "pin" } 用轮廓/实心图标显示状态；亦可用 { mode: "icon", offIcon, onIcon } 自定义一对图标。',
      },
      {
        name: "pressed",
        type: "boolean",
        description: "开关按钮的受控按下状态；须配合 onPressedChange 更新。",
      },
      {
        name: "defaultPressed",
        type: "boolean",
        default: "false",
        description: "非受控开关按钮初始是否按下。",
      },
      {
        name: "onPressedChange",
        type: "(pressed: boolean) => void",
        description: "开关按钮请求切换时调用；禁用、加载或 onClick 调用 preventDefault() 时不调用。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用按钮。",
      },
      {
        name: "onClick",
        type: "MouseEventHandler",
        description: "点击回调。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
    ],
    notes: [
      "link 只改变外观，仍是原生 button。导航请使用带 href 的链接。",
      "默认高度 32px（可通过 --mt-control-height-md 调整）；纯图标按钮使用 iconOnly 保持正方形，并必须提供 aria-label 或 aria-labelledby。",
      "前置图标用 leftSection，后置图标用 rightSection；children 放按钮正文。纯图标按钮也优先用图标槽，并通过 iconOnly 与 aria-label 或 aria-labelledby 保留可访问名称。",
      "直接传给图标槽的 mtone Icon 或 Lucide 图标未指定尺寸时，随 Button 的 sm / md / lg 使用 14 / 16 / 20px。显式尺寸优先；旧 icon 属性和纯图标按钮的直属图标仍兼容。",
      "开启 toggle 后自动管理 aria-pressed；建议保持按钮文案不变，通过按下态外观或 toggle.mode=\"icon\" 图标切换表达状态。",
      "loading 状态会显示加载图标并禁用点击；强调操作用 tone=\"accent\"，危险操作用 tone=\"danger\"。",
      "系统启用减少动效时，停用按钮背景与按下态的颜色过渡。",
    ],
  },
  {
    name: "Icon",
    description: "统一 Lucide 图标的尺寸、行内对齐、主题色与无障碍语义。",
    importNames: ["Icon"],
    code: `import { CircleCheck, Search } from "lucide-react";
import { Button, Icon } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
      <span><Icon icon={Search} size="sm" tone="muted" /> 搜索文档</span>
      <Icon icon={CircleCheck} tone="success" label="保存成功" />
      <Button iconOnly size="sm" variant="ghost" aria-label="搜索">
        <Icon icon={Search} />
      </Button>
    </div>
  );
}`,
    props: [
      { name: "icon", type: "LucideIcon", description: "传入按需导入的 Lucide 图标组件，例如 icon={Search}。" },
      { name: "size", type: '"sm" | "md" | "lg" | number', default: "md", description: "预设为 14 / 16 / 20px，也接受自定义像素值。省略 size 的直属 Button 图标随按钮档位，在其它位置默认 md。显式 size 优先，预设可通过 --mt-icon-size-sm、--mt-icon-size-md、--mt-icon-size-lg 定制。" },
      { name: "tone", type: '"inherit" | "muted" | "accent" | "success" | "warning" | "danger"', default: "inherit", description: "继承文字色，或随 mtone 明暗主题应用指定语义色。" },
      { name: "label", type: "string", description: "只在图标独立传达含义时提供。省略或为空时默认忽略装饰图标。" },
      { name: "className", type: "string", description: "SVG 的自定义类名。" },
    ],
    notes: [
      "图标不进入 Tab 顺序，在 flex 容器中不被缩小。纯图标操作使用 Button iconOnly，在按钮上设置 aria-label，图标不重复标注。",
    ],
  },
  {
    name: "Kbd",
    description: "用键帽显示按键、组合键与连续按键，可与按钮、输入框和提示搭配。",
    importNames: ["Kbd"],
    code: `import { Kbd } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <p>
      按 <Kbd>Esc</Kbd> 退出，或按{" "}
      <Kbd.Group separator="+"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></Kbd.Group>{" "}
      打开搜索。
    </p>
  );
}`,
    props: [
      { name: "Kbd.children", type: "ReactNode", description: "要显示的按键文字或符号；渲染为原生 <kbd>。可传入原生属性、className 与 ref。" },
      { name: "Kbd.Group.children", type: "ReactNode", description: "一个或多个键帽、文本或嵌套分组；渲染为原生 <span>。可传入 className、dir 和 ref。" },
      { name: "Kbd.Group.separator", type: "ReactNode", default: "省略", description: "可选分隔符，自动放在每两个直接子项之间。例如用 + 表示同时按，用顿号表示先后按。不指定时也可手写分隔符。" },
    ],
    notes: [
      "组合键与说明文字需要垂直居中时，可在示例行使用 flex、align-items: center 和 flex-wrap: wrap，让完整的按键组合在窄屏换行。",
      "Kbd 只显示按键，不绑定快捷键。需要响应键盘时使用 useShortcut；已用 formatShortcut 格式化的文本也可以直接作为 Kbd 的内容。",
      "默认跟随所在区域的明暗主题与文本方向。如果 RTL 段落中的快捷键应保留从左到右的顺序，给 Kbd.Group 加 dir=\"ltr\"。",
    ],
  },
  {
    name: "ButtonGroup",
    description: "将一组关联按钮组织为操作组，支持常规间距排列或连体边框组合。",
    importNames: ["ButtonGroup", "Button", "Popover"],
    code: "import { useState } from \"react\";\nimport { ChevronDown } from \"lucide-react\";\nimport { ButtonGroup, Button, Popover } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [message, setMessage] = useState(\"\");\n  return (\n    <div>\n      <ButtonGroup connected aria-label=\"导出文档\">\n        <Button onClick={() => setMessage(\"已选择导出 PDF\")}>导出 PDF</Button>\n        <Popover.Menu\n          trigger={<Button iconOnly aria-label=\"更多导出格式\"><ChevronDown size={14} /></Button>}\n          items={[\n            { key: \"markdown\", label: \"导出 Markdown\", onSelect: () => setMessage(\"已选择导出 Markdown\") },\n            { key: \"html\", label: \"导出 HTML\", onSelect: () => setMessage(\"已选择导出 HTML\") },\n          ]}\n        />\n      </ButtonGroup>\n      <p role=\"status\">{message}</p>\n    </div>\n  );\n}",
    props: [
      { name: "size", type: "ButtonSize", description: "未单独设置尺寸的 Button 会继承，含 Popover.Menu 的 Button 触发器；支持 small / normal / large 与 sm / md / lg，外层未设置时为 normal。" },
      { name: "connected", type: "boolean", default: "false", description: "相连样式：移除间距、共享边框，仅保留外侧圆角。" },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "原生属性",
        type: "HTMLAttributes",
        description:
          "支持对应元素的 className、style 与适用的 DOM 属性；以 TypeScript 定义为准。",
      },
    ],
    notes: [
      "常规模式按钮间距 4px；开启 connected 后合并相邻边框，常用于工具切换或主按钮 + Popover.Menu 分割菜单。",
      "在 ButtonGroup 上设置 size 可统一子按钮尺寸，子按钮显式传入 size 时优先；置于 Toolbar 内时，统一由 Toolbar.size 决定。请使用 aria-label 为操作组命名。",
    ],
  },
  {
  "name": "Input",
  "description": "紧凑输入框家族，包含基础单行输入及 Search、Password、TextArea、OTP 子组件。",
  "importNames": [
    "Input"
  ],
  "code": "import { Input } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <div style={{ display: \"grid\", gap: 12 }}>\n    <Input placeholder=\"标题\" aria-label=\"标题\" allowClear showCount maxLength={40} />\n    <Input.Search placeholder=\"搜索\" aria-label=\"搜索\" searchButton=\"搜索\" onSearch={value => console.log(value)} />\n    <Input.Password aria-label=\"密码\" autoComplete=\"new-password\" />\n    <Input.TextArea aria-label=\"备注\" autoSize={{ minRows: 2, maxRows: 5 }} />\n    <Input.Number label=\"数量\" min={0} max={1000} />\n    <Input.OTP aria-label=\"验证码\" length={6} />\n  </div>;\n}",
  "props": [
    {
      "name": "value / defaultValue",
      "type": "string | number | readonly string[]",
      "description": "原生受控值或初始值；不要在生命周期内切换受控模式。"
    },
    {
      "name": "onChange",
      "type": "React.ChangeEventHandler<HTMLInputElement>",
      "description": "接收原生输入事件，清除按钮也触发值为空的 change。"
    },
    {
      "name": "prefix / suffix",
      "type": "ReactNode",
      "description": "输入框内前后缀；切换内容不会重建输入节点。"
    },
    {
      "name": "allowClear / onClear / clearLabel",
      "type": "boolean / () => void / string",
      "description": "显示清除按钮、清除通知与按钮可访问名称；禁用或只读时不显示。默认清除图标为灰底白叉，与其他表单组件一致。"
    },
    {
      "name": "controlSize",
      "type": "'sm' | 'md' | 'lg'",
      "description": "视觉尺寸。原生数字 size 属性仍保持原义。",
      "default": "md"
    },
    {
      "name": "variant",
      "type": "'outlined' | 'filled' | 'borderless' | 'underlined'",
      "description": "外观变体。",
      "default": "outlined"
    },
    {
      "name": "status",
      "type": "'error' | 'warning'",
      "description": "校验状态；错误会设置 aria-invalid。"
    },
    {
      "name": "showCount / countCharacters",
      "type": "boolean / (value: string) => number",
      "description": "显示字符数，默认按 JS 字符串长度计数；自定义计数不改变原生 maxLength 截断规则。"
    },
    {
      "name": "className / style / wrapperClassName",
      "type": "string / CSSProperties / string",
      "description": "className/style 保留在原生 input；wrapperClassName 设置外层容器。"
    },
    {
      "name": "disabled / readOnly / ref / 原生属性",
      "type": "HTMLInputElement attributes",
      "description": "继承 Fieldset 禁用；ref 指向原生 input，可调用 focus/select/setSelectionRange。"
    },
    {
      "name": "Input.Search: onSearch / searchButton / loading",
      "type": "(value: string) => void / ReactNode / boolean",
      "description": "Enter 或可选搜索按钮触发搜索；loading/disabled 阻止提交，输入法组合期间不提交。输入变化和清除只触发 onChange，不自动搜索。"
    },
    {
      "name": "Input.Password: visible / defaultVisible / onVisibleChange",
      "type": "boolean / boolean / (visible: boolean) => void",
      "description": "受控或非受控的密码显示状态；默认隐藏。"
    },
    {
      "name": "Input.TextArea: autoSize",
      "type": "boolean | { minRows?: number; maxRows?: number }",
      "description": "内容与容器宽度变化时自动调整高度，默认关闭；启用时默认至少2行，达到最大行数后滚动。"
    },
    {
      "name": "Input.TextArea: 通用属性",
      "type": "TextareaHTMLAttributes + InputAppearance",
      "description": "支持 variant/status/controlSize/showCount/countCharacters 和原生 textarea 属性；ref 为 HTMLTextAreaElement，不支持 prefix/suffix/allowClear。"
    },
    {
      "name": "Input.OTP: value / defaultValue / onValueChange / onComplete",
      "type": "string / string / (value: string) => void / (value: string) => void",
      "description": "连续字符串模型；值变化通知 onValueChange，填满时通知 onComplete，不发送或验证验证码。"
    },
    {
      "name": "Input.OTP: length / mask / separator",
      "type": "number / boolean / ReactNode",
      "description": "默认6格，限制1–32；mask 使用原生密码显示，separator 在格间显示装饰。"
    },
    {
      "name": "Input.OTP: inputMode / name / form / disabled / readOnly",
      "type": "native attributes",
      "description": "inputMode 默认 numeric，仅作为键盘提示，不限制内容；name 通过隐藏字段提交整串值。"
    },
    {
      "name": "Input.OTP: controlSize / ref / aria-label",
      "type": "'sm' | 'md' | 'lg' / Ref<HTMLInputElement> / string",
      "description": "ref 指向第一格；为验证码组提供可访问名称。"
    }
  ],
  "notes": [
    "默认单行外框高度 32px（sm 为 26px、lg 为 36px；含 Search、Password），聚焦时呈现 1px 蓝色细边框，不引起布局抖动。",
    "原生 size、type、name、form、aria-* 与 ref 均透传到实际输入元素；className 与 style 作用于原生输入框而非外层包装器。",
    "Input.OTP 支持整段粘贴、方向键移动与退格前移（自动忽略空白字符）；Search 与 Password 继承基础输入属性，TextArea 与 OTP 遵循各自原生属性。",
  ]
},
{
  "name": "Form",
  "description": "轻量表单状态与校验容器，支持同步/异步规则校验、受控提交及原生表单行为。",
  "importNames": [
    "Form",

    "Input",
    "Button"
  ],
  "code": "import { useState } from \"react\";\nimport { Form, Input, Button } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [form] = Form.useForm();\n  const [message, setMessage] = useState(\"\");\n  return (\n    <Form form={form} initialValues={{ email: \"\" }}\n      onFinish={values => setMessage(`本地提交成功：${values.email}`)}\n      onFinishFailed={() => setMessage(\"请检查字段错误\")}\n    >\n      <Form.Item name=\"email\" label=\"邮箱\" rules={[\n        { required: true, message: \"请输入邮箱\" },\n        { type: \"email\", message: \"请输入有效邮箱\" },\n      ]}>\n        <Input type=\"email\" />\n      </Form.Item>\n      <Button type=\"submit\" variant=\"solid\" tone=\"accent\">提交</Button>\n      <Button type=\"reset\">重置</Button>\n      <p role=\"status\">{message}</p>\n    </Form>\n  );\n}",
  "props": [
    {
      "name": "form",
      "type": "FormInstance",
      "description": "传入 Form.useForm() 获得的实例；省略时创建内部实例。"
    },
    {
      "name": "initialValues",
      "type": "Record<string, unknown>",
      "description": "初始值及 resetFields 的恢复值；一次初始化，优先于字段 initialValue。"
    },
    {
      "name": "validateTrigger",
      "type": "\"onChange\" | \"onBlur\" | (\"onChange\" | \"onBlur\")[] | false",
      "description": "字段自动校验时机；false 仅关闭自动校验，提交和手动校验仍执行。",
      "default": "\"onChange\""
    },
    {
      "name": "onFinish",
      "type": "(values: FormValues) => void",
      "description": "所有托管字段校验通过后的提交回调。"
    },
    {
      "name": "onFinishFailed",
      "type": "(error: FormValidationError) => void",
      "description": "非过期的提交校验失败回调，包含 values、errorFields、outOfDate。"
    },
    {
      "name": "onValuesChange",
      "type": "(changed: FormValues, values: FormValues) => void",
      "description": "控件交互更新值时触发，提供改变的字段和值快照。"
    },
    {
      "name": "onSubmit / onReset",
      "type": "FormEventHandler",
      "description": "原生事件回调最先执行；preventDefault 可取消对应内建处理。"
    },
    {
      "name": "noValidate",
      "type": "boolean",
      "description": "托管时默认由规则引擎校验，避免浏览器原生校验拦截提交；可显式覆盖。",
      "default": "托管表单默认 true"
    },
    {
      "name": "children / className / style / 原生属性",
      "type": "ReactNode / string / CSSProperties / FormHTMLAttributes",
      "description": "支持原生 form 属性。"
    },
    {
      "name": "Form.useForm()",
      "type": "() => [FormInstance]",
      "description": "创建生命周期稳定的表单实例，遵守 React Hook 使用规则。"
    },
    {
      "name": "Form.Item",
      "type": "(props: FormFieldProps) => ReactElement",
      "description": "配置单个字段，关联标签、状态、帮助信息与校验。"
    },
    {
      "name": "form.getFieldValue / getFieldsValue",
      "type": "(name: string) => unknown / () => FormValues",
      "description": "读取单个字段或全部当前值。"
    },
    {
      "name": "form.setFieldValue / setFieldsValue",
      "type": "(name: string, value: unknown) => void / (values: FormValues) => void",
      "description": "设置单个或合并多个字段值，不触发 onValuesChange 或自动校验。"
    },
    {
      "name": "form.getFieldError / getFieldsError",
      "type": "(name: string) => string[] / (names?: string[]) => {name: string; errors: string[]}[]",
      "description": "读取单个或多个字段的规则错误。"
    },
    {
      "name": "form.isFieldValidating",
      "type": "(name: string) => boolean",
      "description": "读取字段是否正在校验。"
    },
    {
      "name": "form.validateFields",
      "type": "(names?: string[]) => Promise<FormValues>",
      "description": "校验全部注册字段或指定字段；失败或过期时拒绝，必须处理 Promise。"
    },
    {
      "name": "form.resetFields",
      "type": "(names?: string[]) => void",
      "description": "恢复全部或指定字段的初始值，清除错误与校验中状态。"
    },
    {
      "name": "Form.Item: label",
      "type": "ReactNode",
      "description": "必填；字段可访问标签。"
    },
    {
      "name": "Form.Item: children",
      "type": "ReactElement",
      "description": "必填；单个可接收注入值、事件、id 与 ARIA 属性的控件。"
    },
    {
      "name": "Form.Item: name",
      "type": "string",
      "description": "Form 中的扁平字段 key。省略时保持手动模式。"
    },
    {
      "name": "Form.Item: rules",
      "type": "FormRule[]",
      "description": "同步/异步规则，按顺序遇到首错停止。"
    },
    {
      "name": "Form.Item: initialValue",
      "type": "unknown",
      "description": "字段初始值，优先级低于 Form.initialValues；只用于初始化/重置。"
    },
    {
      "name": "Form.Item: validateTrigger",
      "type": "\"onChange\" | \"onBlur\" | (\"onChange\" | \"onBlur\")[] | false",
      "description": "覆盖此字段的自动校验时机。",
      "default": "继承 Form"
    },
    {
      "name": "Form.Item: valuePropName",
      "type": "string",
      "description": "绑定到子控件的值属性，例如 checked。",
      "default": "\"value\""
    },
    {
      "name": "Form.Item: trigger",
      "type": "string",
      "description": "取值事件名；同名子控件事件仍会调用。",
      "default": "文本 Input 使用 onChange。Select、Input.OTP、Input.Number、DatePicker、TreeSelect 和 Cascader 自动使用 onValueChange"
    },
    {
      "name": "Form.Item: getValueFromEvent",
      "type": "(...args: any[]) => unknown",
      "description": "自定义从控件事件参数中提取字段值。"
    },
    {
      "name": "Form.Item: description",
      "type": "ReactNode",
      "description": "没有错误时显示的辅助说明。"
    },
    {
      "name": "Form.Item: error",
      "type": "ReactNode",
      "description": "显式错误展示，优先于规则错误；不参与提交校验。"
    },
    {
      "name": "Form.Item: required",
      "type": "boolean",
      "description": "控制必填标记与校验。rules.required 始终生效。未显式设置时继承子控件的 required。用 required={false} 可取消子控件继承的必填。",
      "default": "从 rules.required 或子控件推断"
    },
    {
      "name": "Form.Item rules: rule.required / whitespace",
      "type": "boolean",
      "description": "必填检查 / 拒绝纯空白字符串。"
    },
    {
      "name": "Form.Item rules: rule.type",
      "type": "\"string\" | \"number\" | \"boolean\" | \"array\" | \"email\" | \"url\" | \"integer\"",
      "description": "值类型或基础格式规则，不隐式转换类型。"
    },
    {
      "name": "Form.Item rules: rule.min / max / len",
      "type": "number",
      "description": "字符串/数组长度或数值下限、上限、相等值。"
    },
    {
      "name": "Form.Item rules: rule.pattern",
      "type": "RegExp",
      "description": "字符串正则检查。"
    },
    {
      "name": "Form.Item rules: rule.message",
      "type": "string",
      "description": "覆盖规则失败的错误文案。"
    },
    {
      "name": "Form.Item rules: rule.validator",
      "type": "(rule: FormRule, value: unknown, values: FormValues) => void | string | Promise<void | string>",
      "description": "返回 void 表示通过，返回错误字符串或抛错表示失败；支持异步。"
    }
  ],
  "notes": [
    "通过 Form.Item 与 Form.useForm() 管理扁平字段（如 \"user.email\" 视为完整键名，不会展开为嵌套对象）；托管字段请勿同时传入 value 或 defaultValue。",
    "initialValues 仅在表单初始化时生效；动态回填数据请调用 setFieldsValue，多选 Select 建议初始值设为 []。",
    "校验规则按顺序执行并在首个错误处停止。非必填空值会跳过内建类型与格式检查，但仍会执行自定义 validator；要求勾选 Checkbox 等约束请使用自定义 validator。",
    "异步 validator 可返回 Promise；值变更或重置会使旧校验失效，手动调用 validateFields 时需捕获并忽略 outOfDate 错误。",
    "日期、数字、树键和级联路径直接使用具名 Form.Item。托管提交保留原始类型，原生 FormData 按各控件的规则返回字符串。需要立即查看组合用法时打开 #/components/Form?section=field-bindings。",
    "自动向子控件注入 id、required、aria-invalid、aria-describedby 与 aria-busy；Checkbox 等非 value 控件可配置 valuePropName=\"checked\" 与 trigger=\"onCheckedChange\"。",
    "用户交互触发 onValuesChange，编程式 setFieldValue / resetFields 不触发该回调；type=\"reset\" 按钮可一键恢复初始值与校验状态。",
  ]
},
  {
    name: "Checkbox",
    description: "多选复选框，支持选中、未选、半选（indeterminate）与禁用状态。",
    importNames: ["Checkbox"],
    code: 'import { Checkbox } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Checkbox label="自动保存" defaultChecked />\n  );\n}',
    props: [
      {
        name: "label",
        type: "string",
        description: "提供可访问名称。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用交互。",
      },
      {
        name: "name",
        type: "string",
        description: "表单字段名称。",
      },
      {
        name: "className",
        type: "string",
        description: "附加样式类。",
      },
      {
        name: "checked",
        type: "boolean",
        description: "受控勾选值。",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        description: "非受控初始值。",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        description: "勾选变化回调。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "indeterminate",
        type: "boolean",
        description: "不确定状态，适合部分选中。",
      },
    ],
    notes: [
      "请提供 label 或可读子节点，确保复选框拥有明确的可访问名称。",
    ],
  },
  {
    name: "Switch",
    description: "用于开启或关闭单一设置的即时开关，支持文字或图标、加载态与表单提交。",
    importNames: ["Switch"],
    code: 'import { Switch } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Switch label="自动保存" defaultChecked onContent="开" offContent="关" />;\n}',
    props: [
      { name: "label", type: "ReactNode", description: "开关外部的固定标签，也是默认的可访问名称；children 可作后备标签。" },
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "轨道高度分别为 16、18、22px；内嵌内容较宽时自动扩宽。" },
      { name: "checked / defaultChecked", type: "boolean", description: "分别用于受控状态与非受控初始状态。" },
      { name: "onContent / offContent", type: "ReactNode", description: "开启或关闭时的内嵌文字或图标，不影响可访问名称。" },
      { name: "disabled / readOnly", type: "boolean", description: "禁用会退出交互及原生表单提交；只读保留当前值和聚焦能力。" },
      { name: "loading", type: "boolean", default: "false", description: "滑块显示加载图标，阻止重复切换，保留已选状态和表单值。" },
      { name: "onCheckedChange", type: "(checked: boolean, details) => void", description: "实际请求切换时触发，第二个参数包含原生事件。" },
      { name: "onClick", type: "MouseEventHandler<HTMLSpanElement>", description: "点击开关本体的事件；加载或禁用时不触发。" },
      { name: "autoFocus / ref", type: "boolean / Ref<HTMLElement>", description: "自动聚焦，或通过 ref 调用 focus() / blur()。" },
      { name: "name / form / required", type: "string / string / boolean", description: "原生表单字段名、关联表单与必选约束。" },
      { name: "value / uncheckedValue", type: "string", description: '原生表单提交值；开启默认 "on"，关闭默认不提交。' },
      { name: "slotClassNames / slotStyles", type: "slots | (state: SwitchStyleState) => slots", description: "分别为 root（轨道）、content（内容）、thumb（滑块）提供类名或样式，支持按状态计算。" },
      { name: "className / style", type: "string / CSSProperties", description: "外层标签的样式；轨道请用 root 插槽。" },
    ],
    notes: [
      "请提供 label、children、aria-label 或 aria-labelledby；内嵌状态内容仅作装饰。可用空格或 Enter 切换。",
      "可用 root 的 slotStyles 或作用域 CSS 覆盖 --mt-switch-track-height、--mt-switch-track-min-width、--mt-switch-thumb-size、--mt-switch-track-padding 等尺寸变量；主题沿用 --mt-toggle-on-bg 与 --mt-toggle-on-ink。",
    ],
  },
  {
    name: "RadioGroup",
    description: "从一组互斥选项中单选其一，支持传统单选列表与分段按钮两种外观。",
    importNames: ["RadioGroup"],
    code: 'import { RadioGroup } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <RadioGroup label="显示方式" defaultValue="list" options={[{value:"list",label:"列表"},{value:"table",label:"表格"}]} />\n  );\n}',
    props: [
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "普通模式调整圆点和文字尺寸，分段模式调整按钮高度；不改变选中行为。" },
      {
        name: "label",
        type: "string",
        description: "提供可访问名称。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用交互。",
      },
      {
        name: "name",
        type: "string",
        description: "表单字段名称。",
      },
      {
        name: "className",
        type: "string",
        description: "附加样式类。",
      },
      {
        name: "options",
        type: "Option[]",
        description:
          "必填；每项含 value、label，可设置 disabled。value 必须唯一。",
      },
      {
        name: "value",
        type: "string",
        description: "受控值；提供后需在回调中更新。",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "非受控初始值。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "值变化回调。",
      },
      {
        name: "variant",
        type: '"default" | "segmented"',
        default: "default",
        description: "default 显示单选圆点，segmented 显示紧凑分段按钮。",
      },
      {
        name: "animation",
        type: '"slide" | "fade" | "none"',
        default: 'segmented: "slide"；default: "fade"',
        description: "分段高亮随选中项滑动并调整大小，也可改为淡入淡出或立即切换。普通圆点收到 slide 时按 fade 处理。",
      },
      {
        name: "animated",
        type: "boolean",
        default: "true",
        description: "设为 false 时无条件关闭动画，覆盖 animation。",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        description: "普通单选默认纵向排列，分段按钮默认横向排列；两者都可覆盖。",
      },
    ],
    notes: [
      "普通单选与分段按钮（variant=\"segmented\"）共用同一套 options、value 与表单接口，可按需禁用单项。",
      "纯图标分段单选应为装饰图标添加 aria-hidden，并提供视觉隐藏的文字名称；支持 Tab 聚焦与方向键切换。",
    ],
  },
  {
    name: "Select",
    description: "带下拉浮层的选择器，支持单选、多选、自定义标签、框内/浮层搜索与选项分组。整个下拉层淡入淡出，搜索和高亮即时更新。",
    importNames: ["Select"],
    code: 'import { Select } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const options = [{value:"design",label:"设计"},{value:"code",label:"开发"}];\n  return (\n    <>\n      <Select label="类别" placeholder="选择类别" options={options} />\n      <Select label="分类" searchable clearable defaultValue="design" options={options} />\n      <Select label="切换分类" searchable="popup" popupTitle="分类" options={options} />\n      <Select mode="multiple" label="标签" clearable defaultValue={["design"]} options={options} />\n    </>\n  );\n}',
    props: [
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "触发器高度分别为 28 / 32 / 36px；多选、标签模式可因换行增高。浮层选项随尺寸调整；自定义触发器自行定义尺寸。" },
      {
        name: "label",
        type: "string",
        description: "提供可访问名称。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用交互。",
      },
      {
        name: "name",
        type: "string",
        description: "表单字段名称。",
      },
      {
        name: "className",
        type: "string",
        description: "附加样式类；可通过 CSS width 设置固定宽度或铺满容器。普通 clearable 单选铺满时还应给其清除按钮外层设 100% 宽。",
      },
      { name: "mode", type: '"single" | "multiple" | "tags"', default: '"single"', description: "单选值为 string | null，多选与标签模式均为可搜索的 string[]；只有 tags 可以创建自定义值。" },
      { name: "searchable / searchPlaceholder", type: 'boolean | "popup" / string', description: '仅单选使用。true 在可见选择框内搜索，下拉只显示选项；"popup" 用按钮打开带独立搜索框的浮层。框内搜索未输入时，显式 searchPlaceholder 优先于空值的 placeholder；已有选中项则优先显示已选标签。浮层搜索的 searchPlaceholder 设置独立搜索框提示。' },
      { name: "trigger / popupWidth / popupTitle", type: "ReactElement | string / number | string / ReactNode", description: "仅 searchable=\"popup\" 使用。SelectPopupSearchProps 支持可选的自定义触发器、宽度和标题。宽度默认 320px（数字为 px）且受视口限制。省略触发器时使用标准 Select；省略标题时用 label 或本地化默认标题。" },
      { name: "renderOption", type: "(option: SelectOption) => ReactNode", description: "自定义选项行的内容，如图标或说明；不替换选项节点、键盘和禁用行为，不更改 value、搜索或已选显示。内容不应包含独立交互控件。" },
      { name: "showClearOption", type: "boolean", default: "false", description: "可清空、非必填的单选可在下拉首项提供清除操作。与点 × 等价，返回 null，不加入业务选项值。未传时可通过 clearOptionLabel 启用。显式传 false 始终关闭。" },
      { name: "clearOptionLabel", type: "string", default: "全部", description: "首项清除文案，例如「全部状态」。传入文案也会开启此功能，除非显式关闭 showClearOption。" },
      { name: "clearable", type: "boolean", default: "false", description: "标准触发器有可清除的选中值时，桌面悬停或键盘聚焦清除按钮会在箭头原位显示 ×；无悬停的触屏可直接点 ×。自定义浮层触发器保留原外观，清除按钮单独显示。清除不打开下拉；单选变为 null，多选与标签模式保留已选禁用项。" },
      { name: "emptyContent", type: "ReactNode", description: "替换空列表或搜索无结果的默认提示。" },
      { name: "required / form", type: "boolean / string", description: "原生必填校验、可选外部表单 ID；多选与标签模式通过重复 name 提交已选值。" },
      {
        name: "options",
        type: "readonly (SelectOption | SelectOptionGroup)[]",
        description:
          "必填。选项包含唯一字符串 value、可渲染 label、可选 disabled 和 searchText；分组为 { label, options }，可与未分组选项混用。",
      },
      {
        name: "placeholder",
        type: "string",
        description: "未选择时的提示。",
      },
      {
        name: "value",
        type: "string | null / string[]",
        description: "受控值；提供后需在回调中更新。",
      },
      {
        name: "defaultValue",
        type: "string | null / string[]",
        description: "非受控初始值。",
      },
      {
        name: "onValueChange",
        type: "((value: string | null) => void) / ((value: string[]) => void)",
        description: "值变化回调。",
      },
      {
        name: "open",
        type: "boolean",
        description: "受控开关。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "非受控初始开关。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "开关变化回调。",
      },
    ],
    notes: [
      "默认单行高度 32px；普通单选按占位符与最长选项自动定宽，切换选项不跳宽；需要固定或铺满宽度时通过 className / style 指定。",
      "未选择时单选值为 null、多选与标签模式为 []；空字符串可作为合法显式选项值。",
      "普通单选与可搜索单选展开时，默认触发框中的已选文字使用 --mt-fg-dimmed，空占位符基于 --mt-placeholder-color；关闭即恢复，不改变背景、图标和选项样式。",
      "searchable={true} 启用框内搜索，searchable=\"popup\" 启用独立触发器与浮层顶部搜索框；展开时，单选的已选标签用 --mt-fg-dimmed 暂时淡化，占位文字仍由占位色控制；两者都不作为搜索词。输入后显示正常字色的查询，背景保持不变。浮层搜索仅淡化默认触发框文字。输入搜索不会直接改变已选值。框内搜索用鼠标或 Enter 确认后，收起列表、显示已选项，恢复当前主题的普通底色并保留选择框的焦点边框，不显示输入光标。按 ↓ 可重新打开完整候选列表，按 Tab 移到下一控件；Escape 取消搜索并恢复已选项。",
      "mode=\"tags\" 按 Enter 或点击「创建」添加自定义标签（不会按逗号拆分或在失焦时误创建），仅更新已选数组而不修改原 options。",
      "多选与标签模式的下拉层按内容自适应宽度（上限 320px），并保留已选中的禁用标签。",
    ],
  },
  {
    name: "TagToggleGroup",
    description: "将多选选项平铺为可点击标签，支持可选颜色标记、全选按钮以及空间不足时的展开/收起。选中时背景和标记轻微淡变。",
    importNames: ["TagToggleGroup"],
    code: `import { TagToggleGroup } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <TagToggleGroup aria-label="主题" defaultValue={["design"]} options={[
    { value: "design", label: "产品设计", markerColor: "blue" },
    { value: "research", label: "用户研究" },
  ]} />;
}`,
    props: [
      { name: "selectionMode", type: '"single" | "multiple"', default: "multiple", description: "单选始终最多一个；再次点击清空。仅多选支持全选。"},
      { name: "size", type: '"sm" | "md" | "lg"', default: "md", description: "选项、全选及折叠按钮共用主题控件高度，默认 28 / 32 / 36px。"},
      { name: "classNames / styles", type: "Partial<Record<TagToggleGroupSlot, string / CSSProperties>>", description: "root、viewport、options、option、trigger 的样式；单项也可定制 className / style。"},

      { name: "options", type: "readonly TagToggleGroupOption<V>[]", description: "每项包含唯一的字符串或数值 value、label，以及可选的 icon、disabled、markerColor、className 和 style。markerColor 接受共享色盘名称或 CSS 颜色，不设置时不占位。" },
      { name: "value / defaultValue", type: "readonly (string | number)[]", description: "受控值或初始选中值。" },
      { name: "onValueChange", type: "(value: (string | number)[]) => void", description: "标签切换时返回选中的值。" },
      { name: "disabled", type: "boolean", description: "禁用整个控件，亦继承 Fieldset 禁用。" },
      { name: "selectAll", type: "boolean", default: "false", description: "在第一位显示全选按钮；选择或取消所有可用选项，包括折叠隐藏的选项，保留禁用选项的选中状态。" },
      { name: "selectAllLabel", type: "string", default: "全选", description: "全选按钮文字。" },
      { name: "expandable", type: "boolean", default: "true", description: "选项超出一行时折叠；关闭后始终换行展示。" },
      { name: "expanded / defaultExpanded", type: "boolean", description: "受控展开状态或初始展开状态，默认折叠。" },
      { name: "onExpandedChange", type: "(expanded: boolean) => void", description: "请求切换展开状态时触发。" },
      { name: "expandLabel / collapseLabel", type: "string", description: "展开与收起按钮文字，默认「展开」与「收起」。" },
    ],
    notes: [
      "折叠后只显示当前尺寸的一行；收起多余行不会清除已选项，建议为整组提供 aria-label。",
    ],
  },
  {
    name: "Slider",
    description: "通过拖动滑轨或键盘方向键在连续区间内调整单个数值。",
    importNames: ["Slider"],
    code: 'import { Slider } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Slider label="数量" defaultValue={20} min={0} max={100} step={5} />\n  );\n}',
    props: [
      {
        name: "label",
        type: "string",
        description: "提供可访问名称。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用交互。",
      },
      {
        name: "name",
        type: "string",
        description: "表单字段名称。",
      },
      {
        name: "className",
        type: "string",
        description: "附加样式类。",
      },
      {
        name: "value",
        type: "number",
        description: "受控值；提供后需在回调中更新。",
      },
      {
        name: "defaultValue",
        type: "number",
        description: "非受控初始值。",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        description: "值变化回调。",
      },
      {
        name: "min / max",
        type: "number",
        description: "数值下限与上限。",
      },
      {
        name: "step",
        type: "number",
        description: "步进大小。",
      },
    ],
    notes: [
      "澄蓝主题以蓝色表示已滑动段和滑块描边；原调主题保留中性色，未滑动轨道保持不变。",
      "仅支持单值调节，暂不支持双滑块区间选择。",
    ],
  },
  {
    name: "Input.Number",
    sidebarParent: "Input",
    sidebarSection: "input-number",
    description: "带增减步进按钮的数字输入框，支持范围限制、步长控制和随数字内容调宽。",
    importNames: ["Input"],
    code: 'import { Input } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Input.Number label="数量" defaultValue={20} min={0} max={100} step={5} />\n  );\n}',
    props: [
      {
        name: "label",
        type: "string",
        description: "提供可访问名称。",
      },
      {
        name: "aria-labelledby / aria-describedby / aria-invalid / aria-busy / onBlur",
        type: "AriaAttributes / FocusEventHandler",
        description: "转发到实际数字输入框，用于关联外部标题、说明、校验状态与失焦处理。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用交互。",
      },
      {
        name: "name",
        type: "string",
        description: "表单字段名称。",
      },
      {
        name: "id / required",
        type: "string / boolean",
        description: "实际输入框 ID 与必填约束。",
      },
      {
        name: "className",
        type: "string",
        description: "附加样式类。",
      },
      {
        name: "value",
        type: "number | null",
        description: "受控值；提供后需在回调中更新。",
      },
      {
        name: "defaultValue",
        type: "number",
        description: "非受控初始值。",
      },
      {
        name: "onValueChange",
        type: "(value: number | null) => void",
        description: "值变化回调。",
      },
      {
        name: "min / max",
        type: "number",
        description: "数值下限与上限。",
      },
      {
        name: "minDigits",
        type: "number",
        default: "2",
        description: "数字区至少保留多少位数字的宽度；内容更长时自动扩大，不限制数值位数。",
      },
      {
        name: "step",
        type: "number",
        description: "步进大小。",
      },
    ],
    notes: [
      "默认外框高度 32px（含边框），减号与加号分列两侧。",
      "可直接放入具名 Form.Item，表单保留数值类型。0 是有效数值，清空返回 null。",
      "最小值和最大值独立于显示宽度。",
    ],
  },
  {
    name: "DatePicker",
    description: "在表单中选择日期、时间或范围，支持多选。需要浏览日程或自定义日期单元格时使用 Calendar。",
    importNames: ["DatePicker"],
    code: `import { DatePicker } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <DatePicker label="交付日期" defaultValue="2026-11-18" />
      <DatePicker mode="range" label="项目周期" confirm
        presets={[{ label: "11 月", value: ["2026-11-01", "2026-11-30"] }]} />
      <DatePicker precision="datetime" label="预约时间" />
    </div>
  );
}`,
    props: [
      { name: "mode", type: '"single" | "range" | "multiple"', default: "single", description: "单选、选择起止端点或多选。范围可分别输入开始值和结束值，或在日历面板选择；多选以标签显示，点空白处新增，点标签编辑一项。" },
      { name: "precision", type: '"date" | "week" | "month" | "quarter" | "year" | "datetime"', default: "date", description: "选择的粒度；日期时间精确到分钟。" },
      { name: "value / defaultValue", type: "string | readonly [string, string] | readonly string[] | null", description: "受控或初始值。单选为空字符串，范围为空时使用 null，多选为空数组。" },
      { name: "onValueChange", type: "mode-dependent callback", description: "用户提交值时调用。范围返回排序后的两个端点，多选返回排序后的数组。" },
      { name: "min / max", type: "string", description: "含端点的日历日期边界（YYYY-MM-DD）。周、月、季度和年只要与边界相交即可选中。" },
      { name: "disabledDate", type: "(date: string, info: { from?: string; precision: DatePickerPrecision }) => boolean", description: "禁用具体日期或某个粒度的起始日期；范围的第二次选择可读取此前选定的端点。" },
      { name: "confirm", type: "boolean", description: "开启后，面板中的选择须按确定才提交。日期时间默认开启。单选文本输入仍可直接提交。" },
      { name: "presets", type: "readonly DatePickerPreset<T>[]", description: "快捷选项，值形状与模式一致，可用函数按点击时计算。" },
      { name: "format / parse", type: "(value: string) => string / (text: string) => string | null", description: "自定义显示与单选、范围端点的文本解析；回调仍使用标准字符串。" },
      { name: "cellRender / footer", type: "((value: string, defaultLabel: ReactNode) => ReactNode) / ReactNode", description: "自定义单元格内容和附加页脚。" },
      { name: "panelDate", type: "string", description: "无选中值时的初始面板日期，默认今天。" },
      { name: "label / placeholder / name / className", type: "string", description: "可访问名称、占位文案、表单名称或根样式类。范围与多选用 JSON 序列化提交。" },
      { name: "id / required", type: "string / boolean", description: "主输入框或添加日期按钮的 ID。单选和范围输入支持原生必填，托管 Form.Item 支持三种模式。" },
      { name: "aria-labelledby / aria-describedby / aria-invalid / aria-busy / onBlur", type: "AriaAttributes / FocusEventHandler", description: "转发到可见日期控件。范围输入保留起止端点各自的名称。" },
      { name: "clearable / disabled / readOnly", type: "boolean", description: "清除按钮默认启用；禁用继承 Fieldset，只读不提交变更。" },
      { name: "size / status / placement", type: '"sm" | "md" | "lg" / "error" | "warning" / "top" | "bottom"', description: "默认中号 32px，支持校验色和浮层方向。" },
    ],
    notes: [
      "默认外框高 32px。普通单面板默认宽 352px，范围双面板和日期时间面板按内容加宽；窄屏自动收缩。高度随内容展开，只有视口放不下时才滚动。",
      "可直接放入具名 Form.Item。托管和原生表单都检查单选与范围端点的无效手输，原生提交会聚焦到出错的输入。仅设置 status 不会改变校验。",
      "原生表单重置恢复非受控初始日期并清理编辑状态。受控值由调用方决定，Form.resetFields() 也会清理托管日期的草稿。重置不触发 onValueChange。",
      "日期为 YYYY-MM-DD。周、月、季度和年使用该周期的开始日期（周从周一开始）。日期时间使用 YYYY-MM-DDTHH:mm，不做时区转换。",
      "单选点击输入框打开日历，仍可直接键入日期；按 ↓ 可进入日历，Esc 关闭。有日期且可清除时，右侧图标悬停或键盘聚焦显示清除按钮，触屏直接显示清除图标。",
      "三种模式使用同一套日历布局：周面板显示周号和七天，按整周选择；选项行之间留有少量间距，范围高亮在同一行内连续。日期时间的时分在宽屏位于日历右侧，窄屏移到下方；取消和确定置于时分栏底部。可用方向键、Home/End、PageUp/PageDown 浏览，Enter/空格选择。",
      "多选标签可分别编辑和移除。编辑保留原日期和时分供调整，须确定才提交；取消或 Esc 保留原值，重复值不会提交。右侧圆形清除按钮清空全部。",
      "范围保持完整、排序后的起止对，当前端点用主题强调色的直线标记。日、周对照两个月，月、季度对照两年，年份对照两个十年；窄屏只展示一组，可继续翻页。日期时间范围使用单日历和独立的起止时分，不支持秒。",
    ],
  },
  {
    name: "Sidebar",
    description: "应用侧边导航栏，支持顶部标签页切换、展开与 52px 图标窄栏折叠。",
    importNames: ["Sidebar", "NavItem"],
    code: 'import { Sidebar, NavItem } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Sidebar collapsible><NavItem active>我的知识库</NavItem><NavItem>最近访问</NavItem></Sidebar>\n  );\n}',
    props: [
      { name: "storageKey", type: "string", description: "可选。记住非受控的折叠状态和当前标签；如需记住宽度，请在管理尺寸的 SplitterLayout 或 sidebarResize 上另设 storageKey。" },
      {
        name: "footer",
        type: "ReactNode | ((collapsed: boolean) => ReactNode)",
        description: "可选底部内容。",
      },
      {
        name: "collapsePlacement",
        type: '"header" | "footer"',
        default: "header",
        description:
          "折叠按钮位置；AdminLayout.Sider 使用 footer，独立 Sidebar 保持原默认。",
      },
      {
        name: "header",
        type: "ReactNode | ((collapsed: boolean) => ReactNode)",
        description:
          "可选品牌头部，与已有折叠按钮同排；AdminLayout.Sider 的 logo 通过该插槽复用。",
      },
      {
        name: "tabs",
        type: "SidebarTabsOptions",
        description: "可选顶部标签。items 为只读数组；每项包含唯一 value、label、content，可选 disabled 与 icon。tabs 可指定可访问 label、value / defaultValue / onValueChange。非空 items 代替 children；省略或为空则沿用原内容。",
      },
      {
        name: "collapsible",
        type: "boolean",
        default: "false",
        description: "启用内置收起/展开按钮；未启用时保持原有容器行为。",
      },
      {
        name: "collapsed",
        type: "boolean",
        description: "受控收起状态；搭配 onCollapsedChange 更新。",
      },
      {
        name: "defaultCollapsed",
        type: "boolean",
        default: "false",
        description: "非受控模式的初始收起状态。",
      },
      {
        name: "onCollapsedChange",
        type: "(collapsed: boolean) => void",
        description: "点击切换按钮时触发。",
      },
      {
        name: "collapseLabel / expandLabel",
        type: "string",
        default: "收起侧边栏 / 展开侧边栏",
        description: "切换按钮的可访问名称和提示，可本地化。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "原生属性",
        type: "HTMLAttributes",
        description:
          "支持对应元素的 className、style 与适用的 DOM 属性；以 TypeScript 定义为准。",
      },
    ],
    notes: [
      "收起后转为 52px 图标窄栏：NavItem 自动在悬停或聚焦时以气泡提示名称，NavGroup 隐藏标题文字并保留分组线；建议为每项提供 icon。",
      "顶部标签页使用紧凑 Tabs；为侧栏设置有限高度后仅中间列表区域滚动，收起时隐藏标签栏并在展开时恢复。",
      "不内置路由、持久化或响应式断点；需要拖拽调宽时可放入 SplitterLayout.Panel，或使用 AdminLayout / PageLayout 的 sidebarResize。",
      "非导航信息（如版本、成员）可配合 SectionGroup 分区；层级文档目录可直接嵌入 Tree。",
    ],
  },
  {
    name: "SettingRow",
    description: "设置项行布局：左侧呈现标题、快捷键与说明文字，右侧对齐任意设置控件。",
    importNames: ["SettingRow", "Switch", "Input", "Select"],
    code: "import React from \"react\";\nimport { Input, Select, SettingRow, Switch } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const title = React.useId();\n  return <div style={{ width: \"100%\", maxWidth: 640 }}>\n    <h3 id={title} style={{ margin: \"0 0 12px\" }}>编辑器设置</h3>\n    <SettingRow.Group aria-labelledby={title}>\n      <SettingRow title=\"只读模式\" shortcut=\"Ctrl+Shift+G\"\n        description=\"打开后锁定编辑器，仍可搜索内容。\"\n        control={a11y => <Switch {...a11y} />} />\n      <SettingRow title=\"拼写检查\" description=\"输入时标记可能的拼写错误。\"\n        control={a11y => <Switch {...a11y} defaultChecked />} />\n      <SettingRow title=\"光标上下文行数\" description=\"光标与编辑器边缘之间至少保留的行数。\"\n        control={a11y => <Input.Number {...a11y} defaultValue={3} />} />\n      <SettingRow title=\"Tab 空格数\" description=\"按下 Tab 时插入指定数量的空格。\"\n        control={a11y => <Select {...a11y} defaultValue=\"4\" options={[2, 4, 8].map(value => ({\n          value: String(value),\n          label: `${value} 个空格`,\n        }))} />} />\n    </SettingRow.Group>\n  </div>;\n}\n",
    props: [
      { name: "title", type: "ReactNode", description: "设置标题，作为控件可访问名称的来源。" },
      { name: "description", type: "ReactNode", description: "标题下方的可选说明。" },
      { name: "shortcut", type: "ReactNode", description: "标题旁的可选快捷键提示，只展示、不注册快捷键。" },
      { name: "control", type: "ReactNode | (attributes: SettingRowControlProps) => ReactNode", description: "控件插槽；使用函数时将收到的 aria-labelledby 和 aria-describedby 展开到实际控件。" },
      { name: "SettingRow.Group", type: "HTMLAttributes<HTMLDivElement>", description: "默认 role=group，直接放入多行以共享底色和行间细线；可用 aria-label 或 aria-labelledby 命名。" },
    ],
    notes: [
      "窄容器下右侧控件会自动换行并靠尾对齐；组件仅负责排版，设置状态与控件无障碍名称由调用方管理。",
    ],
  },
  {
    name: "SettingsDialog",
    description: "带左侧分类导航与关键词检索的设置对话框，支持快速搜索并定位到目标设置项。沿用 Dialog 的淡入淡出。",
    importNames: ["SettingsDialog", "SettingRow", "Button", "Switch", "Input", "Select"],
    code: "import React from \"react\";\nimport {\n  Button,\n  Input,\n  Select,\n  SettingRow,\n  SettingsDialog,\n  Switch,\n  type SettingsDialogSearchEntry,\n} from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nconst searchIndex = [\n  {\n    category: \"general\",\n    id: \"settings-auto-save\",\n    label: \"自动保存\",\n    keywords: [\"草稿\", \"autosave\"],\n  },\n  {\n    category: \"general\",\n    id: \"settings-notifications\",\n    label: \"通知\",\n    keywords: [\"提醒\"],\n  },\n  {\n    category: \"editor\",\n    id: \"settings-context\",\n    label: \"光标上下文行数\",\n    keywords: [\"光标\", \"cursor\"],\n  },\n  {\n    category: \"editor\",\n    id: \"settings-spaces\",\n    label: \"Tab 空格数\",\n    keywords: [\"缩进\", \"indent\"],\n  },\n  {\n    category: \"privacy\",\n    id: \"settings-analytics\",\n    label: \"使用情况统计\",\n    keywords: [\"匿名\", \"analytics\"],\n  },\n] satisfies readonly SettingsDialogSearchEntry[];\n\nexport default function Demo() {\n  return (\n    <SettingsDialog\n      title=\"应用设置\"\n      trigger={<Button>打开设置</Button>}\n      searchIndex={searchIndex}\n      categories={[\n        {\n          value: \"general\",\n          label: \"常规\",\n          content: (\n            <SettingRow.Group aria-label=\"常规设置\">\n              <SettingRow\n                id=\"settings-auto-save\"\n                title=\"自动保存\"\n                description=\"编辑时自动保存草稿。\"\n                control={(props) => <Switch {...props} defaultChecked />}\n              />\n              <SettingRow\n                id=\"settings-notifications\"\n                title=\"通知\"\n                description=\"在任务完成时发送提醒。\"\n                control={(props) => <Switch {...props} />}\n              />\n            </SettingRow.Group>\n          ),\n        },\n        {\n          value: \"editor\",\n          label: \"编辑器\",\n          content: (\n            <SettingRow.Group aria-label=\"编辑器设置\">\n              <SettingRow\n                id=\"settings-context\"\n                title=\"光标上下文行数\"\n                control={(props) => <Input.Number {...props} defaultValue={3} />}\n              />\n              <SettingRow\n                id=\"settings-spaces\"\n                title=\"Tab 空格数\"\n                control={(props) => (\n                  <Select\n                    {...props}\n                    defaultValue=\"4\"\n                    options={[2, 4, 8].map((value) => ({\n                      value: String(value),\n                      label: `${value} 个空格`,\n                    }))}\n                  />\n                )}\n              />\n            </SettingRow.Group>\n          ),\n        },\n        {\n          value: \"privacy\",\n          label: \"隐私\",\n          content: (\n            <SettingRow\n              id=\"settings-analytics\"\n              title=\"使用情况统计\"\n              description=\"发送匿名使用数据。\"\n              control={(props) => <Switch {...props} />}\n            />\n          ),\n        },\n      ]}\n    />\n  );\n}\n",
    props: [
      { name: "categories", type: "readonly SettingsDialogCategory[]", description: "依次传入各分类的唯一 value、label、可选 icon 和 content。" },
      { name: "value / defaultValue", type: "string", description: "受控或非受控的当前分类；未提供或找不到对应分类时使用第一项。" },
      { name: "onValueChange", type: "(value: string) => void", description: "请求切换到另一分类时触发。" },
      { name: "categoriesLabel", type: "string", description: "为分类导航提供自定义的可访问名称。" },
      { name: "searchIndex", type: "readonly SettingsDialogSearchEntry[]", description: "启用内建搜索。每条由 category（分类 value）、id（分类内容中的元素 ID）、label（设置名称）和可选 keywords 组成。" },
      { name: "search", type: "ReactNode | (context: SettingsDialogSearchContext) => ReactNode", description: "自定义搜索入口，优先于 searchIndex；可以使用 selectCategory 切换分类。" },
      { name: "Dialog 属性", type: "Omit<DialogProps, 'children'>", description: "沿用 Dialog 的 title、description、trigger、open、defaultOpen、onOpenChange、footer、modal 和 className。" },
    ],
    notes: [
      "宽屏下分类与详情双栏独立滚动；窄屏（≤ 600px）自动切换为分类列表与详情页两级视图。",
      "窗口打开期间已访问的分类保持挂载，切回时保留未保存状态；为目标行设置 id 与 tabIndex={-1} 即可在搜索命中后自动滚动并短暂高亮。",
    ],
  },
  {
    name: "SectionGroup",
    description: "通过区块标题、右侧操作与细分隔线组织结构化内容分组。",
    importNames: ["SectionGroup", "Tag"],
    code: 'import { SectionGroup, Tag } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <SectionGroup>\n      <SectionGroup.Section title="版本发布" actions={<Tag>8</Tag>}>mtone 0.9.0</SectionGroup.Section>\n      <SectionGroup.Section title="部署">文档站已上线</SectionGroup.Section>\n    </SectionGroup>\n  );\n}',
    props: [
      { name: "dividers", type: "boolean", default: "true", description: "在各区块之间绘制分隔线。不在首尾画线；关闭后保留间距。" },
      { name: "children", type: "ReactNode", description: "将 SectionGroup.Section 作为直接子项。" },
      { name: "Section.title", type: "ReactNode", description: "区块标题，作为该区块的可访问名称。" },
      { name: "Section.actions", type: "ReactNode", description: "标题行末端的独立操作，可放图标、按钮或多个控件。" },
      { name: "Section.headingLevel", type: "2 | 3 | 4 | 5 | 6", default: "3", description: "根据页面结构选择原生标题级别。" },
      { name: "Section.children", type: "ReactNode", description: "正文区域，可放任意组件。" },
    ],
    notes: [
      "面向静态或信息展示分区（导航链接请使用 NavGroup）；通过 hidden 或条件渲染隐藏区块时分隔线会自动适配。",
    ],
  },
  {
    name: "NavItem",
    description: "侧栏与导航列表的单个条目，支持当前页高亮、图标、原生链接及尾部独立操作。选中背景及侧边指示线原地渐变，不改变布局。",
    importNames: ["NavItem"],
    code: 'import { NavItem } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <NavItem active onClick={() => console.log("navigation")}>我的知识库</NavItem>\n  );\n}',
    props: [
      {
        name: "active",
        type: "boolean",
        description: "设置当前项样式和 aria-current。",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "前置图标。",
      },
      {
        name: "actions",
        type: "NavItemAction | readonly NavItemAction[]",
        description: "一个或多个尾部操作：{ content: ReactNode, visibility?: 'always' | 'hover' | 'active' }。默认 always；hover 在悬停、行内键盘聚焦和无悬停设备上显示；导航本身无法通过 Tab 聚焦时操作仍可见。active 只在当前项显示。",
      },
      {
        name: "href",
        type: "string",
        description: "提供时渲染原生链接，支持 target、rel、键盘和浏览器原生打开行为。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用时阻止激活；链接移除实际 href 和 Tab 停靠点。",
      },
      {
        name: "onClick",
        type: "MouseEventHandler",
        description: "由应用执行导航。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "原生属性",
        type: "ButtonHTMLAttributes | AnchorHTMLAttributes",
        description:
          "支持对应元素的 className、style 与适用的 DOM 属性；以 TypeScript 定义为准。",
      },
    ],
    notes: [
      "当前页采用主题选中态底色（--mt-nav-selected，默认取 --mt-selected-bg）与起始侧指示竖标。悬停当前项或其尾部操作时，整行保留选中底色；未选中项仍显示普通悬停底色。默认行高 32px，长标题单行省略并保留完整可访问名称。",
      "传入 href 渲染为原生链接，否则为按钮；尾部 actions 按钮独立于导航点击，并在 Sidebar 图标窄栏中自动隐藏。",
    ],
  },
  {
    name: "NavSubmenu",
    description: "带一层子菜单的侧栏导航项：宽栏内联展开，图标窄栏中侧向弹出。行内子菜单按高度过渡，箭头平滑翻转；图标模式的浮层淡入淡出。",
    importNames: ["NavSubmenu", "NavItem", "Sidebar"],
    code: 'import { NavSubmenu, NavItem, Sidebar } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Sidebar collapsible><NavSubmenu label="账单与许可" defaultExpanded><NavItem active>用量</NavItem><NavItem>许可</NavItem></NavSubmenu></Sidebar>;\n}',
    props: [
      { name: "label", type: "ReactNode", description: "必填分支名称，窄栏下仍作为按钮的可访问名称。" },
      { name: "children", type: "ReactNode", description: "必填子导航，使用 NavItem。" },
      { name: "icon", type: "ReactNode", description: "可选图标；窄栏中省略时显示圆形占位。" },
      { name: "defaultExpanded", type: "boolean", default: "false", description: "非受控内联初始状态。" },
      { name: "expanded", type: "boolean", description: "受控内联状态，不控制窄栏弹出层。" },
      { name: "onExpandedChange", type: "(expanded: boolean) => void", description: "用户切换内联展开状态时调用。" },
      { name: "disabled", type: "boolean", default: "false", description: "禁用分支触发按钮。" },
      { name: "boldWhenChildActive", type: "boolean", default: "false", description: "子 NavItem 选中时将本级标题字重设为 500；默认保持常规字重，不影响子项高亮。" },
    ],
    notes: [
      "仅支持一层子导航（静态分组请使用 NavGroup）；当前页状态标记在子 NavItem 的 active 上。",
      "当外层 Sidebar 或 AdminLayout.Sider 收起时，子项自动转为可键盘操作的侧向浮层。",
    ],
  },
  {
    name: "NavGroup",
    description: "以可选分组标题与顶部细分隔线组织一组 NavItem，支持在标题右侧放置操作按钮。组内选中高亮原地淡入淡出，不移动整行。",
    importNames: ["NavGroup", "NavItem", "Button"],
    code: `import { useState } from "react";
import { NavGroup, NavItem, Button } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [viewCount, setViewCount] = useState(0);
  return (
    <nav aria-label="工作空间">
      <NavGroup label="个人空间">
        <NavItem active>工作笔记</NavItem>
        <NavItem>阅读记录</NavItem>
      </NavGroup>
      <NavGroup label="保存的视图" actions={<Button iconOnly size="sm" variant="ghost" aria-label="新增视图" onClick={() => setViewCount((count) => count + 1)}>+</Button>}>
        <NavItem>保存的视图：{viewCount}</NavItem>
      </NavGroup>
      <NavGroup label="工具" divider={false}>
        <NavItem>设置</NavItem>
      </NavGroup>
    </nav>
  );
}`,
    props: [
      {
        name: "label",
        type: "ReactNode",
        description: "可选分组标题。",
      },
      {
        name: "divider",
        type: "boolean",
        default: "true",
        description: "仅在前一个兄弟元素也是 NavGroup 时绘制组前分隔线。设为 false 只隐藏这一条线，不改变间距。",
      },
      {
        name: "actions",
        type: "ReactNode",
        description: "标题行末端的独立操作。可传入一个控件，或用片段组合多个控件；无标题时仍可单独显示。收起的 Sidebar 隐藏此操作区。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
    ],
    notes: [
      "相邻分组默认以装饰细线分隔（可用 divider={false} 关闭）；同组导航项间距可通过 --mt-option-row-gap 统一调整。",
      "标题右侧的 actions 按钮与导航项点击相互独立，建议使用 size=\"sm\"、variant=\"ghost\" 的纯图标按钮并提供 aria-label。",
    ],
  },
  {
      "name": "Breadcrumb",
      "description": "紧凑的层级路径导航，支持图标、节点下拉菜单与自定义分隔符。",
      "importNames": [
        "Breadcrumb", "BreadcrumbProvider", "useBreadcrumbs"
      ],
      "code": "import { Home } from \"lucide-react\";\nimport { Breadcrumb } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Breadcrumb separator=\"/\" items={[\n    { label: \"首页\", icon: <Home size={14} />, href: \"#/\" },\n    { label: \"组件\", href: \"#/components\", menu: {\n      items: [{ key: \"menu\", label: \"Menu\", onSelect: () => { window.location.hash = \"/components/Menu\"; } }],\n      align: \"left\"\n    } },\n    { label: \"Breadcrumb\" }\n  ]} />;\n}",
      "props": [
        {
          "name": "BreadcrumbProvider.items",
          "type": "readonly BreadcrumbItem[]",
          "description": "应用拥有的当前路径，从根到当前页。路由更改或动态标题加载后传入新数组。最近的 Provider 覆盖外层，空数组清空该作用域。"
        },
        {
          "name": "useBreadcrumbs()",
          "type": "() => readonly BreadcrumbItem[]",
          "description": "读取当前作用域路径；无 Provider 返回空数组。可配合 Breadcrumb 自行渲染。"
        },
        {
          "name": "items",
          "type": "readonly BreadcrumbItem[]",
          "description": "必填。保留 label/href 用法；可指定 key、icon、aria-label、disabled、onClick、target、rel、separator 和 menu。"
        },
        {
          "name": "separator",
          "type": "ReactNode",
          "default": "ChevronRight 图标",
          "description": "全局分隔符；每项 separator 覆盖其后的分隔符，null/false/空字符串隐藏。最后一项不显示后置分隔符。"
        },
        {
          "name": "items[].icon / aria-label",
          "type": "ReactNode / string",
          "description": "icon 显示在文字前并对辅助技术隐藏。直接传入的 SVG 图标统一显示为 14px，无需设置图标自身的 size。纯图标请传 label={null} 和可访问 aria-label；复杂图文菜单也建议提供 aria-label。"
        },
        {
          "name": "items[].menu",
          "type": "Omit<PopoverMenuProps, 'trigger'>",
          "description": "复用本库 Popover.Menu：items、onSelect、open/defaultOpen/onOpenChange、width、align。支持分组、禁用及二级菜单；默认内容自适应宽度。空菜单不渲染按钮。"
        },
        {
          "name": "items[].onClick",
          "type": "MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>",
          "description": "非末项有 href 时绑定链接；否则渲染操作按钮，可由应用路由处理。末项保持当前位置的非交互文本。"
        },
        {
          "name": "items[].disabled",
          "type": "boolean",
          "default": "false",
          "description": "禁用该项的链接、操作和菜单。"
        },
        {
          "name": "aria-label / className / style",
          "type": "原生 nav 属性",
          "default": "aria-label=\"Breadcrumb\"",
          "description": "导航可访问名称和外层样式；其余原生 nav 属性透传。"
        }
      ],
      "notes": [
        "省略 Topbar 或 AdminLayout.Header 的 breadcrumb 时自动使用该路径；null/false 禁用。Breadcrumb 明确接收 items，并且 AppLayout 不会自动添加顶栏。",
        "根据路由已有的匹配层级生成 items；动态名称从路由加载数据补齐。库不读取 URL、不解析路由，也不维护额外的路径表。",
        "最后一项自动标记 aria-current=\"page\"；未传 href、onClick 或 menu 的祖先项渲染为纯文本。",
        "节点同时包含链接与 menu 时，文字链接与下拉箭头相互独立；菜单交互复用 Popover.Menu，请勿在 label 内嵌套交互元素。",
      ]
  },
  {
    name: "Tree",
    description:
      "紧凑层级树，支持单/多选、级联勾选、目录模式、搜索高亮、异步加载、拖放与虚拟滚动。",
    importNames: ["Tree", "moveTreeItem", "getTreeNodeInfo"],
    code: 'import { useState } from "react";\nimport { Tree, type TreeKey } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [checked, setChecked] = useState<TreeKey[]>([]);\n  return <Tree label="资料目录" checkable defaultExpandAll\n    checkedKeys={checked}\n    onCheck={keys => setChecked(Array.isArray(keys) ? keys : keys.checked)}\n    items={[{id:"root",label:"知识库",children:[\n      {id:"notes",label:"工作笔记"},{id:"ideas",label:"灵感"}\n    ]}]} />;\n}',
    props: [
      {
        name: "items",
        type: "TreeItem[]",
        description:
          "原有数据格式：id、label、children；可含 disabled、disableCheckbox、checkable、selectable、isLeaf、icon 及自定义字段。",
        default: "[]",
      },
      {
        name: "treeData",
        type: "TreeNode[] | Record<string, unknown>[]",
        description:
          "key、title、children 数据格式；提供时优先于 items。标准化后的事件节点仍使用 id / label。",
      },
      {
        name: "fieldNames",
        type: "{ key?: string; title?: string; children?: string }",
        description:
          "映射输入数据字段。items 默认 id / label / children，treeData 默认 key / title / children。",
      },
      {
        name: "value / defaultValue",
        type: "string",
        description:
          "保留原有单选受控值或初始值；数字键、多选或清空选择请用 selectedKeys。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "原有单选回调；仅为字符串节点键触发。",
      },
      {
        name: "selectedKeys / defaultSelectedKeys",
        type: "TreeKey[]",
        description:
          "受控或初始选中列表；selectedKeys 优先于 value，空数组可清空选择。",
      },
      {
        name: "multiple / selectable",
        type: "boolean",
        description:
          "multiple 开启多选，selectable 控制是否可选择；勾选与选择互相独立。",
        default: "false / true",
      },
      {
        name: "onSelect",
        type: "(keys: TreeKey[], info) => void",
        description:
          "info 含 selected、node、selectedNodes、event；受控时应用需更新 selectedKeys。",
      },
      {
        name: "expanded / defaultExpanded",
        type: "string[]",
        description:
          "保留原有受控或初始展开 ID；新版 expandedKeys / defaultExpandedKeys 优先。",
      },
      {
        name: "onExpandedChange",
        type: "(ids: string[]) => void",
        description:
          "保留原有展开回调，仅包含字符串键；混合或数字键请使用 onExpand。",
      },
      {
        name: "expandedKeys / defaultExpandedKeys",
        type: "TreeKey[]",
        description: "受控或初始展开节点；空数组折叠全部。",
      },
      {
        name: "defaultExpandAll / defaultExpandParent / autoExpandParent",
        type: "boolean",
        description:
          "分别控制初始全部展开、初始展开祖先、每次根据展开键派生祖先展开。默认值只在挂载时生效，不随异步数据重新应用。",
        default: "false / true / false",
      },
      {
        name: "onExpand",
        type: "(keys: TreeKey[], info: { expanded: boolean; node: TreeItem }) => void",
        description: "用户展开 / 折叠时回调。受控时应用需更新展开键。",
      },
      {
        name: "checkable / checkStrictly",
        type: "boolean",
        description: "开启复选框；checkStrictly=true 关闭父子关联。",
        default: "false / false",
      },
      {
        name: "checkedKeys",
        type: "TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] }",
        description:
          "受控勾选。非严格模式根据 checked 列表派生父子全选和半选；严格模式支持显式 halfChecked。",
      },
      {
        name: "defaultCheckedKeys",
        type: "TreeKey[]",
        description: "非受控初始勾选列表。",
        default: "[]",
      },
      {
        name: "onCheck",
        type: "(keys: TreeCheckedKeys, info) => void",
        description:
          "严格模式返回 { checked, halfChecked }，否则返回全选键数组。info 含 checked、node、checkedNodes、halfCheckedKeys、event。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用整棵树的选择、勾选、展开及拖放交互。",
        default: "false",
      },
      {
        name: "blockNode / showLine",
        type: "boolean",
        description: "整行占宽或仅内容占宽；showLine 显示子节点的层级连线，顶层节点左侧不绘制独立短线。",
        default: "true / false",
      },
      {
        name: "showIcon",
        type: "boolean",
        description:
          "控制节点图标。默认保留原有节点 icon；目录模式默认显示文件夹 / 文件图标。根 icon 需配合 showIcon。",
      },
      {
        name: "expandIconOnHover",
        type: "boolean",
        default: "false",
        description: "开启后节点图标与展开箭头共用一列，不留第二个空位。同层标题保持对齐；有图标的分支在悬停或键盘聚焦时淡入箭头，无图标的分支直接显示箭头，叶节点不增加展开操作。触屏直接显示展开控件，并尊重减少动态效果设置。",
      },
      {
        name: "icon / switcherIcon",
        type: "ReactNode | (info: TreeNodeInfo) => ReactNode",
        description:
          "根级节点图标或展开图标；info 含 node、expanded、selected、checked、loading。节点自身 icon 优先，节点 icon 函数接收 TreeItem。",
      },
      {
        name: "switcherLoadingIcon",
        type: "ReactNode",
        description: "自定义加载图标。",
      },
      {
        name: "titleRender",
        type: "(node: TreeItem) => ReactNode",
        description: "自定义行内标题内容，支持图标、徽标和链接；节点字符串 label 仍提供默认可访问名称。",
      },
      {
        name: "labelMarquee",
        type: "boolean",
        default: "true",
        description: "普通文本和 JSX 自定义标题都默认在标题区域溢出时支持悬停滚动。普通文本和非交互 JSX 无缝向左循环；含交互控件的 JSX 保留单个原节点，向左滚到末尾后停住。标题内控件保持可访问，行尾 actions 不移动。可在 Tree 或单个节点关闭。",
      },
      {
        name: "indent",
        type: "number",
        default: "20",
        description: "每层新增的逻辑缩进（px），同时调整节点、引导线和连接线；负值按 0，无效值回退到 20。",
      },
      {
        name: "gap",
        type: "number",
        default: "2",
        description: "相邻行间距（px）。接受有限非负数（可含小数）；设为 0 取消间距，无效值回退到 2。普通和虚拟列表一致，不改变单行的高度或命中区域。",
      },
      {
        name: "endContent",
        type: "(info: TreeNodeInfo) => ReactNode",
        description: "在行的逻辑末端独立显示计数或简短状态；标题省略不会压缩此区域。info 含 node、expanded、selected、checked、loading。",
      },
      {
        name: "actions",
        type: "(info: TreeNodeInfo) => TreeAction | readonly TreeAction[] | null | undefined",
        description: "为可用节点渲染独立的末端按钮或菜单。TreeAction 含 content 和可选 visibility：hover（默认，行悬停或进入键盘焦点时显示，无悬停设备也可用）、always（常显）、active（节点已选中时显示）。隐藏不占位，显示时标题按剩余宽度省略，操作不选择、展开或拖动节点；请为纯图标按钮提供可访问名称。",
      },
      {
        name: "filterTreeNode",
        type: "(node: TreeItem) => boolean",
        description: "高亮返回 true 的节点，不删除其他节点或自动展开祖先。",
      },
      {
        name: "loadData",
        type: "(node: TreeItem) => Promise<unknown>",
        description:
          "展开未加载分支时调用，同一节点并发去重。Promise 返回值不直接作为 children，应用必须不可变更新 items / treeData。叶节点应设置 isLeaf=true。",
      },
      {
        name: "loadedKeys / defaultLoadedKeys",
        type: "TreeKey[]",
        description:
          "受控或初始加载成功键；提供 loadedKeys 后需在 onLoad 中更新以防后续重复加载。",
      },
      {
        name: "onLoad / onLoadError",
        type: "(keys, { node }) => void / (error, node) => void",
        description:
          "加载成功或失败回调。失败显示错误提示并允许通过展开控件重试。",
      },
      {
        name: "height / itemHeight / virtual",
        type: "number / number / boolean",
        description:
          "正数 height 开启定高滚动；默认虚拟化，只挂载可见附近行。itemHeight 控制所有模式的实际行高，默认 32px，最小 24px，不包含 gap。非正数或非有限值回退到默认值；virtual=false 保留滚动容器但渲染全部节点。",
        default: "— / 32 / true",
      },
      {
        name: "draggable",
        type: "boolean | (node: TreeItem) => boolean",
        description: "启用原生拖放，可按节点决定是否允许拖动。整行预览随鼠标移动，悬停时只绘制落点提示，不移动其他行；有效落下后才过渡到新位置。",
        default: "false",
      },
      {
        name: "showDragHandle",
        type: "boolean",
        description:
          "在可拖动节点悬停、键盘聚焦时和拖动预览中显示左侧六点句柄。默认隐藏，不影响整行拖动。需启用 draggable。",
        default: "false",
      },
      {
        name: "allowReparent",
        type: "boolean",
        description:
          "默认只允许同一父节点下排序。开启后，目标行中间可追加为子节点，边缘可插到目标节点前后（允许跨父节点）。isLeaf=true 不接收子节点。有效落点悬停约 450ms 时可展开折叠分支。",
        default: "false",
      },
      {
        name: "allowDrop",
        type: "({ dragNode, dropNode, dropPosition, targetParentKey, targetIndex }) => boolean",
        description:
          "可限制落点。dropPosition=-1 / 0 / 1 分别表示目标前 / 内 / 后；自身及后代始终禁止。",
      },
      {
        name: "onDrop",
        type: "(info: TreeDropInfo) => void",
        description:
          "info 含 event、node、dragNode、dragNodesKeys、dropPosition、dropToGap 和目标位置。targetParentKey 在根层为 null；targetIndex 是移除拖动节点之后，从 0 开始的目标列表插入位置。应用按结果更新数据，组件不自动移动节点。",
      },
      {
        name: "getTreeNodeInfo（独立导出）",
        type: "(items: readonly TreeItem[], key: TreeKey) => TreeNodeLocation | undefined",
        description:
          "从 @bixlab/mtone 导入的纯查询，不是 Tree 属性。返回 node、parent（根层为 null）、path（根节点到当前节点，包含自身）和 index（同级从 0 计数）。键找不到时返回 undefined。可传 moveTreeItem 返回的新 items 查询排序后的位置；使用 id / label / children 格式。",
      },
      {
        name: "moveTreeItem（独立导出）",
        type: "(items: TreeItem[], info: { dragNode: { id: TreeKey }; targetParentKey: TreeKey | null; targetIndex: number }) => TreeItem[]",
        description:
          "从 @bixlab/mtone 导入的纯函数，不是 Tree 属性。onDrop 中可直接使用 setItems(current => moveTreeItem(current, info))。不修改原数据或拖动节点；位置无效或顺序未变时返回原数组。使用 id / label / children 的 items 格式，不直接修改映射前的 treeData。",
      },
      {
        name: "onDragStart / onDragEnd / onDragOver / onDragLeave",
        type: "({ event, node }) => void",
        description: "原生拖放阶段回调。",
      },
      {
        name: "onDragEnter",
        type: "({ event, node, expandedKeys }) => void",
        description:
          "有效目标进入回调。allowReparent 下悬停展开仍遵循 expandedKeys / onExpand 的受控约定。",
      },
      {
        name: "onRightClick / onDoubleClick",
        type: "({ event, node }) => void / (event, node) => void",
        description: "节点右键或双击回调。",
      },
      {
        name: "directory / expandAction",
        type: 'boolean / false | "click" | "doubleClick"',
        description:
          "设置 directory 开启目录模式；默认点击展开，false 禁用标题触发展开但保留箭头 / 方向键。",
        default: 'false / "click"',
      },
      {
        name: "label / className / style",
        type: "string / string / CSSProperties",
        description: "可访问名称、根类名与样式；支持其余不冲突的 div 属性。",
      },
      {
        name: "ref",
        type: "React.Ref<TreeRef>",
        description:
          "暴露 nativeElement、focus()、scrollTo({ key, align?, offset?, autoExpand? })；align 为 top / bottom / auto。autoExpand 只在非受控展开模式生效。",
      },
    ],
    notes: [
      "节点键为全局唯一的 string | number；支持 items 或 treeData 数据结构，但请勿混用受控与非受控属性。",
      "级联勾选遇到 disabled、disableCheckbox 或 checkable={false} 节点时停止传导；设 checkStrictly 可完全解除父子联动。",
      "支持方向键、Home / End、Enter、Space 及首字母定位；目录模式多选支持 Ctrl / Cmd 追加与 Shift 范围选择。",
      "异步分支需标记 isLeaf={false}，由 loadData 返回数据并不可变更新树；拖放通过原生 HTML 事件回调 onDrop，可配合 moveTreeItem 更新节点顺序。",
      "虚拟滚动适用于固定行高的单行节点；侧栏文档树可组合 directory 与 expandAction={false}，将点击选中标题与点击箭头展开分离。",
    ],
  },
  {
    name: "Tabs",
    description: "多风格标签页切换控件，支持线型、卡片、可编辑卡片、顶部贴合、多方向排列与溢出导航。",
    importNames: ["Tabs"],
    code: 'import { Tabs } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Tabs items={[{value:"all",label:"全部",content:"全部文档"},{value:"saved",label:"收藏",content:"收藏文档"}]} />;\n}',
    props: [
      { name: "storageKey", type: "string", description: "可选。记住非受控的选中标签；已移除或禁用的标签不会恢复，不保存标签顺序或内容。" },
      {
        name: "items",
        type: "TabItem[]",
        description:
          "必填；value、label、content，另可设 disabled、icon、closable、closeLabel、forceRender、destroyOnHidden。",
      },
      {
        name: "value / defaultValue",
        type: "string",
        description: "受控/初始值；省略时选择首个未禁用项。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "用户切换及非受控有效回退时触发。",
      },
      {
        name: "placement",
        type: '"top" | "bottom" | "start" | "end"',
        description: "默认 top；start/end 为逻辑方向。",
      },
      {
        name: "variant",
        type: '"line" | "card" | "editable-card" | "attached"',
        description: "默认 line。attached 的顶部选中项与内容区相接；bottom/start/end 保留指定位置并使用 line 样式。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "small" | "medium" | "large"',
        default: '"md"',
        description: "标签项外高（含边框）：sm 28px、md 32px、lg 36px，适用于全部变体和位置。旧值 small、medium、large 保留原字号和 32px 外高。尺寸可实时切换，不会重置选中项。",
      },
      {
        name: "indicatorColor",
        type: "TabsIndicatorColor",
        default: "currentColor",
        description: "使用 line 样式时的选中指示线颜色，包含 attached 在非顶部位置的线型回退。支持主题预设 neutral/blue/green/orange/red/purple/teal/coral/magenta，或任意有效 CSS 颜色；不改变基准线和文字颜色。",
      },
      {
        name: "centered / gap",
        type: "boolean / number",
        description: "居中排列（溢出时回到起点）；间隔单位 px，最小 0。默认线型为 6px，card/editable-card 和顶部 attached 为 4px。",
      },
      {
        name: "extraStart / extraEnd",
        type: "ReactNode",
        description: "导航栏前后附加内容。",
      },
      {
        name: "activateOnFocus",
        type: "boolean",
        description: "默认 false，方向键移动焦点不立即切换。",
      },
      {
        name: "destroyOnHidden",
        type: "boolean",
        description: "默认 true，卸载隐藏面板；false 保留已访问面板状态。",
      },
      {
        name: "onEdit",
        type: '(action: "add" | "remove", value?: string) => void',
        description: "仅请求增删；缺少回调时编辑按钮禁用。",
      },
      {
        name: "hideAdd / addIcon",
        type: "boolean / ReactNode",
        description: "编辑卡片隐藏或自定义新增按钮图标。",
      },
      {
        name: "label / addLabel / moreLabel",
        type: "string",
        description: "标签列表、新增和更多按钮的可访问名称，默认随语言切换。",
      },
      {
        name: "onTabClick",
        type: "(value: string, event: MouseEvent<HTMLButtonElement>) => void",
        description: "点击标签回调。",
      },
      {
        name: "reorderable / onOrderChange",
        type: "boolean / (values: string[]) => void",
        description:
          "默认关闭；请求重排后的完整键列表，禁用标签不可作为拖动源/目标。",
      },
      {
        name: "ref / 原生属性",
        type: "Ref<HTMLDivElement> / HTMLAttributes<HTMLDivElement>",
        description: "根节点ref、className、style、dir和ARIA等。",
      },
    ],
    notes: [
      "每项 value 须唯一；默认 destroyOnHidden={true} 隐藏时卸载面板，设为 false 或在单项设置 forceRender 可保留面板状态。",
      "editable-card 模式的增删与 reorderable 拖拽排序仅发出回调（onEdit / onOrderChange），items 列表需由应用更新。",
      "线型下划线会滑到新选中的标签并匹配长度，可通过 indicatorColor 使用共享颜色预设或自定义 CSS 颜色。卡片样式只过渡颜色，不改变标签大小。标签过多时保留滚动与「更多」溢出菜单。",
      "默认方向键仅移动焦点、Enter / Space 激活（可设 activateOnFocus 自动激活）；请勿在标签 label 中嵌套交互按钮。",
    ],
  },
  {
    name: "Pagination",
    description: "受控分页导航。支持 sm、md、lg，默认 md；窄容器自动显示当前页和总页数。",
    importNames: ["Pagination"],
    code: 'import { useState } from "react";\nimport { Pagination } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [page, setPage] = useState(1);\n  return (\n    <Pagination total={80} pageSize={10} page={page} onPageChange={setPage} />\n  );\n}',
    props: [
      { name: "size", type: '"sm" | "md" | "lg"', default: "md", description: "控件高分别为 24 / 32 / 36px；单行栏高分别为 31 / 37 / 45px，与同尺寸的普通数据行近似对齐。" },
      {
        name: "total",
        type: "number",
        description: "必填；记录总数。",
      },
      {
        name: "pageSize",
        type: "number",
        description: "每页记录数。",
        default: "10",
      },
      {
        name: "page",
        type: "number",
        description: "必填；从 1 开始的当前页。",
      },
      {
        name: "onPageChange",
        type: "(page: number) => void",
        description: "必填；应用更新当前页。",
      },
      {
        name: "className",
        type: "string",
        description: "附加样式类。",
      },
    ],
    notes: [
      "当前页使用主题选中背景和文字色。按分页栏自身宽度切换完整页码或「上一页 / 当前页与总页数 / 下一页」，空间不足时允许换行。",
      "DataTable、DataList 使用 pagination.size 共享三档，分隔线计入栏高，换行时允许自然增高。可通过 --mt-pagination-control-height 覆盖控件高度，--mt-pagination-padding-block 覆盖上下留白（默认 3 / 2 / 4px）。",
      "仅负责页码展示与翻页回调，数据切片或接口拉取由应用在 onPageChange 中处理。",
    ],
  },
  {
    name: "Menubar",
    description: "桌面应用式顶部菜单栏，协调多个下拉命令菜单并支持分组、子菜单、复选/单选项与键盘导航。菜单浮层淡入淡出，选项的键盘高亮即时更新。",
    importNames: ["Menubar"],
    code: 'import { Menubar } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Menubar aria-label="编辑器菜单" menus={[{key:"file",label:"文件",items:[{key:"new",label:"新建"},{key:"export",label:"导出",children:[{key:"pdf",label:"PDF"},{key:"md",label:"Markdown"}]}]},{key:"edit",label:"编辑",items:[{key:"undo",label:"撤销"}]}]} onSelect={(itemKey, menuKey) => console.log(menuKey, itemKey)} />;\n}',
    props: [
      { name: "menus", type: "MenubarMenu[]", description: "必填；每个顶层菜单包含唯一 key、label、items: MenuEntry[]，可选 icon、disabled、width、align。items 与 Menu 共用，支持分组、分隔线、多级子菜单、复选项与单选组。" },
      { name: "openKey / defaultOpenKey", type: "string | null", default: "null", description: "受控打开的顶层菜单 key / 非受控初始 key；null 表示全部关闭。受控时配合 onOpenChange 更新。" },
      { name: "onOpenChange", type: "(key: string | null) => void", description: "请求打开、切换或关闭顶层菜单时调用。" },
      { name: "onSelect", type: "(itemKey: string, menuKey: string) => void", description: "普通叶子命令选中后调用；先执行条目自己的 onSelect。展开子菜单和切换勾选项不触发此回调。" },
      { name: "trigger", type: "'click' | 'hover'", default: "click", description: "默认点击打开；已有菜单打开时，悬停其他标签可切换。hover 允许直接悬停打开，点击与键盘仍可用。" },
      { name: "loop", type: "boolean", default: "true", description: "顶层方向键导航是否首尾循环。" },
      { name: "disabled", type: "boolean", default: "false", description: "禁用整条菜单栏；单个菜单也可设置 disabled。" },
      { name: "width", type: "CSSProperties['width']", description: "顶层浮层默认按内容宽度（最小 160px），不跟随标签；可指定 px 或 CSS 宽度。单个菜单 width 优先，子菜单独立按内容宽度。" },
      { name: "align", type: "'start' | 'end' | 'left' | 'right'", default: "start", description: "顶层浮层首选对齐边；单个菜单 align 优先。start/end 随 RTL 变化，left/right 是物理左右，受视口碰撞处理约束。" },
      { name: "HTML div attributes", type: "HTMLAttributes<HTMLDivElement>", description: "支持 aria-label、className、style 等根元素属性；不接受 children，通过 menus 定义菜单。" },
    ],
    notes: [
      "同一时刻仅展开一个顶层菜单，整条菜单栏作为一个 Tab 停靠点，可用左右方向键切换菜单、Enter / 向下键进入、Escape 退出。",
      "单一按钮下拉菜单请使用 Popover.Menu，页面内常驻列表请使用 Menu。",
      "支持 type=\"checkbox\" 复选项与 type=\"radio-group\" 单选组，二者通过自身回调处理状态变更且默认不关闭菜单；shortcut 仅作快捷键文案展示。",
    ],
  },
  {
    name: "Menu",
    description: "不带触发按钮与外层浮层的内联操作菜单，支持分组、多级子菜单、复选与单选项。由 Popover.Menu、Menubar 或 ContextMenu 承载时，只有浮层淡入淡出。",
    importNames: ["Menu"],
    code: 'import { Menu } from "@bixlab/mtone";\nimport { FileText } from "lucide-react";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Menu label="文档操作" items={[{type:"group",key:"files",label:"文档",children:[{key:"open",label:"打开",icon:<FileText />},{key:"export",label:"导出",children:[{key:"pdf",label:"PDF"},{key:"markdown",label:"Markdown"}]}]},{type:"divider",key:"divider"},{key:"delete",label:"移至回收站",danger:true}]} onSelect={(key) => console.log(key)} />\n  );\n}',
    props: [
      {
        name: "items",
        type: "MenuEntry[]",
        description: "必填；普通项 key、label，可选 icon、shortcut、disabled、danger、onSelect、children（非空时为子菜单）；也支持 group 分组、divider 分隔线、checkbox 复选项、radio-group 单选组。",
      },
      {
        name: "label",
        type: "string",
        description: "菜单的可访问名称，默认随语言显示为“菜单”或 Menu；同一页面有多个菜单时分别命名。",
      },
      {
        name: "className",
        type: "string",
        description: "菜单容器的附加样式类。",
      },
      {
        name: "onSelect",
        type: "(key: string) => void",
        description: "普通叶子命令选中时调用；先执行条目的 onSelect。打开子菜单或切换复选/单选项不触发。",
      },
    ],
    notes: [
      "仅渲染菜单列表本身；需要点击或悬停触发的下拉菜单请使用 Popover.Menu。",
      "同一面板内任一项带有左侧图标时，所有条目自动对齐图标列；全部无图标时自动收起该列。",
      "支持复选与单选组（通过各自回调更新，不触发外层 onSelect）；shortcut 仅显示提示文本，实际快捷键需配合 ShortcutsProvider 绑定。",
    ],
  },
  {
    name: "ContextMenu",
    description: "在指定区域内点击鼠标右键弹出的上下文操作菜单。菜单浮层淡入淡出。",
    importNames: ["ContextMenu"],
    code: 'import { ContextMenu } from "@bixlab/mtone";\nimport { Copy } from "lucide-react";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <ContextMenu items={[{key:"copy",label:"复制",icon:<Copy />},{key:"paste",label:"粘贴",shortcut:"⌘V"}]} onSelect={(key) => console.log(key)}><div style={{padding:24}}>在此区域点击右键</div></ContextMenu>\n  );\n}',
    props: [
      { name: "width", type: "CSSProperties['width']", description: "主面板宽度；默认按内容，最小160px，受可用视口约束，子菜单独立按内容宽度。右键菜单不提供trigger左右对齐属性。" },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "items",
        type: "MenuEntry[]",
        description:
          "必填；普通项 key、label，可选 icon、shortcut、disabled、danger、onSelect、children（非空时为子菜单）；分组 {type: 'group', key, label, children}；分隔线 {type: 'divider', key}；复选项 type: 'checkbox'；单选组 type: 'radio-group'。",
      },
      {
        name: "onSelect",
        type: "(key: string) => void",
        description: "选中叶子项时调用；展开子菜单不触发。先执行项自己的 onSelect，再执行此回调。",
      },
      {
        name: "open",
        type: "boolean",
        description: "受控开关。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "非受控初始开关。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "开关变化回调。",
      },
    ],
    notes: [
      "children 即右键触发区域，菜单数据结构（分组、分隔线、子菜单与图标对齐）与 Menu 一致。",
    ],
  },
  {
    name: "Popover",
    description: "锚定在触发元素旁的非模态浮层，支持自定义内容以及内置的 Popover.Menu 操作菜单。弹层淡入淡出；unstyled 由调用方控制样式及动效。",
    importNames: ["Popover"],
    code: 'import { Popover } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <>\n      <Popover trigger="查看说明" title="提示" content="这里放置相关内容。" />\n      <Popover.Menu trigger="文档操作" items={[{ key: "open", label: "打开文档" }]} onSelect={(key) => console.log(key)} />\n    </>\n  );\n}',
    props: [
      {
        name: "trigger",
        type: "string | ReactElement",
        description: "必填；字符串使用 Button 的 dropdown 预设，自定义触发器可传 React 元素。",
      },
      {
        name: "content",
        type: "ReactNode",
        description: "必填；浮层内容。",
      },
      {
        name: "title",
        type: "ReactNode",
        description: "浮层标题。",
      },
      {
        name: "label",
        type: "string",
        description: "浮层的可访问名称，优先于可见 title。无 title 和 label 时默认使用浮层内容 / Popover content。",
      },
      {
        name: "width",
        type: "number | string",
        description: "浮层宽度，数字为 px；默认随内容而非触发按钮，且自动约束在视口内。",
      },
      {
        name: "align",
        type: '"start" | "center" | "end" | "left" | "right"',
        default: "center",
        description: "沿边对齐。上下浮层的 start/end 随布局方向，left/right 为物理边；左右浮层用 start/end 对齐上/下边。",
      },
      {
        name: "unstyled",
        type: "boolean",
        default: "false",
        description: "移除 Popover 自身的背景、边框、阴影和内边距，但保留定位、键盘操作和开关行为。仅在内容自行绘制外观时启用；省略此属性则保留默认外壳。",
      },
      {
        name: "side",
        type: '"top" | "bottom" | "left" | "right"',
        description: "优先显示位置。",
        default: "bottom",
      },
      {
        name: "open",
        type: "boolean",
        description: "受控开关。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "非受控初始开关。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "开关变化回调。",
      },
      {
        name: "Popover.Menu.items / label / onSelect",
        type: "MenuEntry[] / string / (key: string) => void",
        description: "操作浮层的必填条目、可访问名称及普通叶子命令选择回调；条目定义与内联 Menu 相同。",
      },
      {
        name: "Popover.Menu.trigger / triggerMode",
        type: 'string | ReactElement / "click" | "hover"',
        description: "必填触发器及触发方式（默认 click）；hover 仍支持点击、键盘与触屏。",
      },
      {
        name: "Popover.Menu.width / align",
        type: 'CSSProperties["width"] / "start" | "end" | "left" | "right"',
        description: "菜单面板默认随内容且最小 160px；对齐默认为 start。子菜单独立定宽。",
      },
      {
        name: "Popover.Menu.side",
        type: '"top" | "bottom" | "left" | "right"',
        default: '"bottom"',
        description: "菜单优先打开的方向；空间不足时可翻转。",
      },
      {
        name: "Popover.Menu.open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "菜单浮层的受控开关、非受控初始开关及变更回调。",
      },
    ],
    notes: [
      "普通 Popover 渲染为非模态 dialog，支持内部 Tab 操作与 Escape 关闭恢复焦点；自定义触发元素需转发 ref 与事件属性。",
      "Popover.Menu 专为操作菜单设计，保留标准菜单键盘导航、分组、子菜单与点击关闭，支持点击或悬停触发（triggerMode）。",
      "Popover.Menu 默认随内容定宽（最小 160px）且左对齐（align=\"start\"）；需要自定义无边框卡片浮层时可在 Popover 上开启 unstyled。",
    ],
  },
  {
    name: "Tooltip",
    description: "悬停或聚焦触发元素时显示的简短文字说明，支持箭头、多触发方式与 TooltipProvider 共享延迟。",
    importNames: ["Tooltip", "TooltipProvider"],
    code: `import { Button, Tooltip, TooltipProvider } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <TooltipProvider delay={250}>
      <Tooltip content="复制当前链接" side="top">
        <Button>复制链接</Button>
      </Tooltip>
    </TooltipProvider>
  );
}`,
    props: [
      { name: "children", type: "ReactElement", description: "必填；单个触发元素，自定义元素需转发 ref 和 DOM 属性。" },
      { name: "content", type: "ReactNode", description: "必填；简短说明，不要放交互控件。" },
      { name: "trigger", type: '"hover" | "focus" | "click" | "contextMenu"', default: '"hover"', description: "默认支持悬停和键盘聚焦；focus 仅聚焦，click 点按切换，contextMenu 支持右键、菜单键或 Shift+F10。" },
      { name: "open / defaultOpen / onOpenChange", type: "boolean / boolean / (open: boolean) => void", description: "受控状态、非受控初值和变化通知。使用 open 时在回调中更新状态。" },
      { name: "delay / closeDelay", type: "number", default: "600 / 0 ms", description: "鼠标悬停打开与离开的延迟；省略时继承 TooltipProvider 的设置。" },
      { name: "side / align", type: '"top" | "bottom" | "left" | "right" / "start" | "center" | "end"', default: '"top" / "center"', description: "优先显示方向与对齐方式；开启避让时可按可用空间调整。" },
      { name: "offset / alignOffset", type: "number", default: "6 / 0 px", description: "沿主轴离开触发元素的距离与沿对齐轴的偏移。" },
      { name: "avoidCollisions", type: "boolean", default: "true", description: "空间不足时自动调整首选方向或对齐方式；false 关闭全部避让。" },
      { name: "shift", type: "boolean", description: "省略时保留默认避让规则；true 启用沿对齐轴移动，false 仅允许翻转方向。avoidCollisions 为 false 时不生效。" },
      { name: "arrow / arrowPadding", type: "boolean / number", default: "true / 5 px", description: "默认显示箭头，传入 arrow={false} 可隐藏；arrowPadding 调整箭头距提示边缘的最小间距。" },
      { name: "tone", type: '"default" | MtoneAccent', default: '"default"', description: "使用默认配色或 mtone 的色调预设。" },
      { name: "classNames / styles", type: "各部位 CSS 类 / CSSProperties", description: "可为 trigger、positioner、popup 与 arrow 指定独立样式。" },
      { name: "disabled / wrapDisabledTrigger", type: "boolean", default: "false", description: "前者禁用提示但不禁用触发元素；后者可包装原生 disabled 元素，使其提示仍可用。" },
      { name: "container", type: "HTMLElement | ShadowRoot | ref", description: "Portal 挂载容器，默认挂载到文档 body；自定义容器的 overflow 可能裁切内容。" },
      { name: "keepMounted", type: "boolean", default: "false", description: "关闭时仍保留浮层 DOM；默认关闭后卸载。" },
      { name: "zIndex", type: "number", description: "为此提示覆盖浮层层级，不改变应用的全局层级。" },
      { name: "TooltipProvider.delay / closeDelay / timeout", type: "number", description: "可选；共享悬停延迟，timeout 控制相邻提示快速切换的时间窗口，单位毫秒。" },
    ],
    notes: [
      "Tooltip 仅用于补充说明，不能替代控件名称（纯图标按钮仍须设置 aria-label），也不应放置交互控件或唯一关键信息。",
      "默认显示箭头；空间不足时会自动翻转避让。使用 TooltipProvider 包裹一组提示可在相邻元素间平滑切换。",
    ],
  },
{
  "name": "CardGroup",
  "description": "排列多个独立卡片的网格容器，支持响应式列数、自定义间距、跨列、纵向排列与分隔线。",
  "importNames": [
    "CardGroup",
    "Card"
  ],
  "code": "import { Card, CardGroup } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return (\n    <CardGroup columns={{ xs: 2, md: 3 }} gap={{ xs: 12, md: 20 }} divided>\n      <CardGroup.Item span={{ xs: 2, md: 3 }}>\n        <Card title=\"概览\">跨满当前整行</Card>\n      </CardGroup.Item>\n      <Card title=\"资料\">待整理 12 项</Card>\n      <Card title=\"笔记\">已阅读 20 项</Card>\n      <Card title=\"收藏\">常用资源</Card>\n    </CardGroup>\n  );\n}",
  "props": [
    {
      "name": "direction",
      "type": "\"horizontal\" | \"vertical\"",
      "default": "horizontal",
      "description": "horizontal 使用多列网格；vertical 固定单列并忽略 columns。"
    },
    {
      "name": "columns",
      "type": "number | Partial<Record<\"xs\" | \"sm\" | \"md\" | \"lg\" | \"xl\" | \"xxl\", number>>",
      "default": "{ xs: 1, sm: 2, lg: 3 }",
      "description": "网格列数。数字应用于全部断点；对象按视口断点逐级继承，未定义的初始值为 1。有效值取整并限制为 1–24。"
    },
    {
      "name": "gap",
      "type": "CardGroupResponsive",
      "default": "12",
      "description": "行列间距（px），支持数字或相同断点对象。有效值必须有限且非负，未定义的初始值为 12。"
    },
    {
      "name": "divided",
      "type": "boolean",
      "default": "false",
      "description": "在相邻行列的间距中显示分隔线，跟随当前列数与跨列布局调整。"
    },
    {
      "name": "CardGroup.Item.span",
      "type": "CardGroupResponsive",
      "default": "1",
      "description": "占用列数，可响应式配置；自动限制为当前总列数，不会撑出网格。"
    },
    {
      "name": "children / className / style / 原生属性",
      "type": "ReactNode / string / CSSProperties / HTMLAttributes<HTMLDivElement>",
      "description": "根节点与 Item 支持原生 div 属性。普通子元素自动包裹为 Item；显式 Item 可设置 span 或 hidden。"
    }
  ],
  "notes": [
    "CardGroup 用于排列多张独立 Card；单张 Card 内部划分格子请使用 Card.Grid。CardGroup.Item 为静态子组件。",
    "响应式断点按浏览器视口宽度生效（xs 0 / sm 576 / md 768 / lg 992 / xl 1200 / xxl 1600px），默认手机单列。",
    "隐藏单项时请使用 CardGroup.Item 的 hidden 属性（而非仅用 CSS display: none），以便分隔线行列计算保持准确。",
  ]
},
  {
    "name": "Card",
    "description": "结构化内容卡片容器，支持标题栏、封面图、标签页、折叠收起、底部操作、加载占位与内嵌网格。",
    "importNames": [
      "Card",
      "Button",
      "Avatar"
    ],
    "code": "import { useState } from \"react\";\nimport { Card, Button, Avatar } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  const [tab, setTab] = useState(\"overview\");\n  const [loading, setLoading] = useState(false);\n  return (\n    <Card\n      title=\"知识库\"\n      htmlTitle=\"原生悬浮提示使用 htmlTitle\"\n      extra={<Button size=\"sm\" onClick={() => setLoading(!loading)}>切换加载</Button>}\n      loading={loading}\n      tabList={[{key:\"overview\",label:\"概览\"},{key:\"notes\",label:\"笔记\"}]}\n      activeTabKey={tab}\n      onTabChange={setTab}\n      actions={[<Button key=\"save\" variant=\"ghost\" onClick={() => alert(\"本地示例\")}>收藏</Button>]}\n    >\n      {tab === \"overview\" ? <Card.Meta avatar={<Avatar name=\"林\" />} title=\"设计知识\" description=\"记录可复用的经验。\" /> : <p>这是笔记内容。</p>}\n    </Card>\n  );\n}",
    "props": [
{"name": "collapsible", "type": "boolean", "default": "false", "description": "在标题左侧显示收起/展开按钮。默认不折叠。"},
{"name": "collapsed", "type": "boolean", "description": "受控折叠状态；搭配 onCollapsedChange 更新。"},
{"name": "defaultCollapsed", "type": "boolean", "default": "false", "description": "非受控初始折叠状态，仅 collapsible 启用时生效。"},
{"name": "onCollapsedChange", "type": "(collapsed: boolean) => void", "description": "用户点击折叠按钮时请求切换状态；受控模式由父组件接受更新。"},
{"name": "collapseLabel", "type": "string", "description": "折叠按钮可访问名称；默认按状态与 locale 显示收起卡片/展开卡片（英文对应 Collapse card/Expand card）。"},
      {
        "name": "children",
        "type": "ReactNode",
        "description": "卡片主体；tabList 项未指定 content 时也用作该标签页主体。"
      },
      {
        "name": "title / extra",
        "type": "ReactNode",
        "description": "可见标题与标题栏尾部区域；无内容时不生成空标题栏。"
      },
      {
        "name": "htmlTitle",
        "type": "string",
        "description": "原生 HTML title 悬浮提示。旧 Card title 原生提示用法需迁移到此属性。"
      },
      {
        "name": "cover",
        "type": "ReactNode",
        "description": "独立封面区域，可放图片或其他内容；图片请提供合适的 alt。"
      },
      {
        "name": "actions",
        "type": "ReactNode[]",
        "description": "底部操作区域；请使用 Button 或链接等有语义的交互元素。"
      },
      {
        "name": "loading / loadingLabel",
        "type": "boolean / string",
        "description": "loading 默认 false，使用 Skeleton 显示加载态；loadingLabel 提供可访问的加载提示。"
      },
      {
        "name": "size",
        "type": "\"medium\" | \"small\"",
        "description": "默认 medium；紧凑风格提供较小 padding 的 small 变体。"
      },
      {
        "name": "variant",
        "type": "\"outlined\" | \"borderless\"",
        "description": "默认 outlined；borderless 隐藏可见边框并保留外框几何。"
      },
      {
        "name": "hoverable",
        "type": "boolean",
        "description": "默认 false，仅增加悬浮视觉反馈，不添加按钮语义、键盘操作或点击处理。"
      },
      {
        "name": "type",
        "type": "\"inner\"",
        "description": "可选嵌套卡片样式；不设置时为普通卡片。"
      },
      {
        "name": "tabList",
        "type": "{ key: string; label: ReactNode; disabled?: boolean; content?: ReactNode }[]",
        "description": "复用 mtone Tabs。每项 key 应唯一；有 content 时显示该项内容，否则显示 children。"
      },
      {
        "name": "activeTabKey / defaultActiveTabKey",
        "type": "string",
        "description": "分别为受控值与非受控初始值；默认选中第一个可用标签。"
      },
      {
        "name": "onTabChange",
        "type": "(key: string) => void",
        "description": "标签切换回调；受控模式下需由父组件更新 activeTabKey。"
      },
      {
        "name": "tabBarExtraContent",
        "type": "ReactNode",
        "description": "标签页区域的附加内容，和顶部 extra 独立。"
      },
      {
        "name": "tabProps",
        "type": "{ className?: string }",
        "description": "传给复用的 mtone Tabs 的样式类；值与回调通过 Card 的标签属性控制。"
      },
      {
        "name": "classNames / styles",
        "type": "object | ({ props: CardProps }) => object",
        "description": "分区 className / CSSProperties；键为 root、header、title、extra、cover、body、actions、tabs。"
      },
      {
        "name": "tokens",
        "type": "CardTokens",
        "description": "单张卡片主题 token：bodyPadding、bodyPaddingSM、headerPadding、headerPaddingSM、headerHeight、headerHeightSM、headerFontSize、headerFontSizeSM、headerBg、actionsBg、actionsPadding、borderRadius、gridMinWidth。尺寸数字按 px 处理，也支持 CSS 长度字符串。"
      },
      {
        "name": "Card.Meta",
        "type": "avatar?: ReactNode; title?: ReactNode; description?: ReactNode; htmlTitle?: string",
        "description": "元信息布局；支持原生 div 属性，以及 root、section、avatar、title、description 分区 classNames/styles（对象或 ({props}) => 对象）。"
      },
      {
        "name": "Card.Grid",
        "type": "hoverable?: boolean + HTMLAttributes<HTMLDivElement>",
        "description": "卡片网格项，hoverable 默认 true；作为 Card 的直接子元素使用以启用响应式网格布局。"
      },
      {
        "name": "原生属性",
        "type": "Omit<HTMLAttributes<HTMLDivElement>, \"title\">",
        "description": "支持根节点 className、style、aria-* 与适用 DOM 事件。title 已改为可见标题；原生提示使用 htmlTitle。"
      }
    ],
    "notes": [
      "开启 collapsible 后，收起卡片仍保留标题栏与 extra 操作，正文区域隐藏但不卸载以保留内部表单状态。",
      "标题栏直接接标签栏时，默认只保留标签栏下方的分隔线；卡片外框不变，仍可通过 styles.header 自定义。",
      "Card.Grid 用于单张卡片内部划分网格；多张独立卡片的响应式排列请使用 CardGroup。Card.Meta 与 Card.Grid 均为静态子组件。",
      "需要原生悬浮提示时请使用 htmlTitle（title 用于渲染可见标题栏）；交互入口请使用卡片内的按钮或链接，避免把整张卡片 div 当作按钮。",
    ]
  },
  {
  "name": "Typography",
  "description": "排版组件集合，包含 Title、Text、Paragraph、Link、Blockquote 与 Code，统一字阶并支持复制、行内编辑、省略展开与代码高亮。",
  "importNames": [
    "Typography"
  ],
  "code": "import { Typography } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <section>\n    <Typography.Title level={2}>工作笔记</Typography.Title>\n    <Typography.Paragraph copyable>让内容清晰、有层次。</Typography.Paragraph>\n    <Typography.Text muted>更新于今天</Typography.Text>\n    <Typography.Link href=\"/docs\">查看文档</Typography.Link>\n  </section>;\n}",
  "props": [
    {"name":"Title.divider", "type":"boolean", "default":"level === 2", "description":"标题下方的整行分隔线，仅二级标题默认启用；不同于给文字添加下划线的 underline。"},
    {"name":"Code.language", "type":"string", "description":"可选语法高亮语言。仅代码块的字符串内容启用；支持当前 Shiki 依赖的所有内置语言和别名，值可在运行时指定。省略、行内、未知语言及加载失败均保持纯文本或原有子内容。"},
    {"name":"Code.block", "type":"boolean", "default":"false", "description":"Typography.Code 默认渲染行内 <code>；block 渲染 <pre><code> 并保留缩进和换行。长行在块内滚动，溢出时可用 Tab 聚焦并按左右方向键滚动。"},
    {"name":"Blockquote", "type":"BlockquoteProps", "description":"引用子组件；支持 cite 可见署名、citeUrl 来源 URL、icon、iconSize（默认 28）、color（CSS 色值）、radius（默认 4）、textWrap（默认 wrap）。它不支持 Text 的复制、编辑或省略属性；完整 API 见 Blockquote 条目。"},
    {
      "name": "muted / type",
      "type": "boolean / \"secondary\" | \"success\" | \"warning\" | \"danger\"",
      "description": "muted 保留旧版次级文字颜色；type 提供语义字色。"
    },
    {
      "name": "strong / italic / underline / delete / mark / code / keyboard",
      "type": "boolean",
      "default": "false",
      "description": "分别使用 strong/em/u/del/mark/code/kbd 语义标签，可组合使用。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "弱化文字并停用内置复制、编辑、展开按钮；不自动禁用 children 中的交互元素。"
    },
    {
      "name": "copyable",
      "type": "boolean | TypographyCopyable",
      "default": "false",
      "description": "显示复制按钮。对象支持 text: string | (() => string | Promise<string>)、onCopy(): void、onError(error: unknown): void、label?: string。默认复制完整文字而非裁切摘要。"
    },
    {
      "name": "editable",
      "type": "boolean | TypographyEditable",
      "default": "false",
      "description": "显示编辑按钮。对象支持 text?: string、editing?: boolean、onEditingChange(editing): void、onChange(text): void、onStart(): void、onCancel(): void、maxLength?: number、label?: string。"
    },
    {
      "name": "ellipsis",
      "type": "boolean | TypographyEllipsis",
      "default": "false",
      "description": "CSS 单行或多行省略。对象支持 rows?: number（默认 1）、expandable?: boolean、expanded?: boolean、defaultExpanded?: boolean、onExpandedChange(expanded): void、expandLabel?: string、collapseLabel?: string。"
    },
    {
      "name": "children / ref / 原生属性",
      "type": "ReactNode / 对应 HTML 元素 ref / HTMLAttributes",
      "description": "支持 className、style、title 与适用的 DOM 属性；Text 为 span，Title 为 heading，Paragraph 为 p。"
    }
  ],
  "notes": [
    "Typography 是命名空间对象，不可直接作为 JSX 元素渲染；Title、Text、Paragraph、Link 与 Blockquote 均支持命名空间或独立导入，Code 通过 Typography.Code 使用。",
    "Typography.Code 默认渲染行内代码，添加 block 后渲染代码块，指定 language 即可按需加载 Shiki 语法高亮并自动随主题切换配色。",
    "editable 提供纯文本行内编辑（Enter 保存、Shift+Enter 换行、Escape 取消，支持中文输入法）；copyable 使用 Clipboard API，富内容建议显式提供 copyable.text 或 editable.text。",
    "ellipsis 采用 CSS 裁切且需要容器具备明确宽度；开启 expandable 时始终显示展开/收起按钮。",
  ]
},
  {
  "name": "Blockquote",
  "description": "语义化引用块，支持署名、来源链接、装饰图标与可选左侧强调色。",
  "importNames": [
    "Blockquote",
    "Typography"
  ],
  "code": "import { Typography } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Typography.Blockquote cite=\"— mtone 设计笔记\">\n    让内容成为主角，用一致的间距建立层次。\n  </Typography.Blockquote>;\n}",
  "props": [
    {
      "name": "cite",
      "type": "ReactNode",
      "description": "可见署名，支持文本或链接；不是 HTML cite URL。"
    },
    {
      "name": "citeUrl",
      "type": "string",
      "description": "映射到原生 blockquote 的 cite 来源 URL。"
    },
    {
      "name": "icon / iconSize",
      "type": "ReactNode / number | string",
      "default": "无图标 / 28",
      "description": "装饰性图标及容器尺寸；数字为 px，字符串为 CSS 长度。图标会对屏幕阅读器隐藏，不要放置交互元素。"
    },
    {
      "name": "color",
      "type": "CSSProperties[\"color\"]",
      "default": "主题中性色",
      "description": "左边框和图标的强调色，支持 CSS 色值或 var()；不是 Mantine 调色板名称。背景保持 mtone 中性灰。"
    },
    {
      "name": "radius / textWrap",
      "type": "CSSProperties[\"borderRadius\"] / CSSProperties[\"textWrap\"]",
      "default": "4 / wrap",
      "description": "圆角与文字换行策略；radius 数字按 px，textWrap 可用 wrap/balance/pretty 等浏览器支持值。"
    },
    {
      "name": "children / ref / 原生属性",
      "type": "ReactNode / Ref<HTMLQuoteElement> / BlockquoteHTMLAttributes",
      "description": "正文支持富内容；支持 className、style、dir、aria-* 等。style 可覆盖内置样式。"
    }
  ],
  "notes": [
    "渲染原生 blockquote 并在底部 footer 中展示署名（不会自动添加破折号）；不继承 Text 的 copyable / editable / ellipsis 属性。",
  ]
},
  {
  "name": "Text",
  "description": "行内文本组件，支持语义颜色、文字修饰（加粗、斜体、标记、行内代码等）、省略、复制与行内编辑。",
  "importNames": [
    "Text"
  ],
  "code": "import { Text } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Text muted copyable>更新于今天</Text>;\n}",
  "props": [
    {
      "name": "muted / type",
      "type": "boolean / \"secondary\" | \"success\" | \"warning\" | \"danger\"",
      "description": "muted 保留旧版次级文字颜色；type 提供语义字色。"
    },
    {
      "name": "strong / italic / underline / delete / mark / code / keyboard",
      "type": "boolean",
      "default": "false",
      "description": "分别使用 strong/em/u/del/mark/code/kbd 语义标签，可组合使用。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "弱化文字并停用内置复制、编辑、展开按钮；不自动禁用 children 中的交互元素。"
    },
    {
      "name": "copyable",
      "type": "boolean | TypographyCopyable",
      "default": "false",
      "description": "显示复制按钮。对象支持 text: string | (() => string | Promise<string>)、onCopy(): void、onError(error: unknown): void、label?: string。默认复制完整文字而非裁切摘要。"
    },
    {
      "name": "editable",
      "type": "boolean | TypographyEditable",
      "default": "false",
      "description": "显示编辑按钮。对象支持 text?: string、editing?: boolean、onEditingChange(editing): void、onChange(text): void、onStart(): void、onCancel(): void、maxLength?: number、label?: string。"
    },
    {
      "name": "ellipsis",
      "type": "boolean | TypographyEllipsis",
      "default": "false",
      "description": "CSS 单行或多行省略。对象支持 rows?: number（默认 1）、expandable?: boolean、expanded?: boolean、defaultExpanded?: boolean、onExpandedChange(expanded): void、expandLabel?: string、collapseLabel?: string。"
    },
    {
      "name": "children / ref / 原生属性",
      "type": "ReactNode / 对应 HTML 元素 ref / HTMLAttributes",
      "description": "支持 className、style、title 与适用的 DOM 属性；Text 为 span，Title 为 heading，Paragraph 为 p。"
    }
  ],
  "notes": [
    "支持 muted 与语义 type 颜色，以及 strong、italic、underline、delete、mark、code、keyboard 等修饰属性。",
  ]
},
  {
  "name": "Title",
  "description": "语义化标题组件，支持 h1 至 h6 级别与可选底部分隔线。",
  "importNames": [
    "Title"
  ],
  "code": "import { Title } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <>\n    <Title level={2}>项目概览</Title>\n    <Title level={2} divider={false}>不带分隔线</Title>\n    <Title level={3} divider>带分隔线的三级标题</Title>\n  </>;\n}",
  "props": [
    {
      "name": "level",
      "type": "1 | 2 | 3 | 4 | 5 | 6",
      "default": "1",
      "description": "使用对应 h1-h6 标签。按文档结构选择标题层级。"
    },
    {
      "name": "divider",
      "type": "boolean",
      "default": "level === 2",
      "description": "在标题下方绘制横贯标题整行的 1px 中性色分隔线。仅二级标题默认启用；可显式开启或关闭。与文字下划线 underline 独立。"
    },
    {
      "name": "muted / type",
      "type": "boolean / \"secondary\" | \"success\" | \"warning\" | \"danger\"",
      "description": "muted 保留旧版次级文字颜色；type 提供语义字色。"
    },
    {
      "name": "strong / italic / underline / delete / mark / code / keyboard",
      "type": "boolean",
      "default": "false",
      "description": "分别使用 strong/em/u/del/mark/code/kbd 语义标签，可组合使用。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "弱化文字并停用内置复制、编辑、展开按钮；不自动禁用 children 中的交互元素。"
    },
    {
      "name": "copyable",
      "type": "boolean | TypographyCopyable",
      "default": "false",
      "description": "显示复制按钮。对象支持 text: string | (() => string | Promise<string>)、onCopy(): void、onError(error: unknown): void、label?: string。默认复制完整文字而非裁切摘要。"
    },
    {
      "name": "editable",
      "type": "boolean | TypographyEditable",
      "default": "false",
      "description": "显示编辑按钮。对象支持 text?: string、editing?: boolean、onEditingChange(editing): void、onChange(text): void、onStart(): void、onCancel(): void、maxLength?: number、label?: string。"
    },
    {
      "name": "ellipsis",
      "type": "boolean | TypographyEllipsis",
      "default": "false",
      "description": "CSS 单行或多行省略。对象支持 rows?: number（默认 1）、expandable?: boolean、expanded?: boolean、defaultExpanded?: boolean、onExpandedChange(expanded): void、expandLabel?: string、collapseLabel?: string。"
    },
    {
      "name": "children / ref / 原生属性",
      "type": "ReactNode / 对应 HTML 元素 ref / HTMLAttributes",
      "description": "支持 className、style、title 与适用的 DOM 属性；Text 为 span，Title 为 heading，Paragraph 为 p。"
    }
  ],
  "notes": [
    "通过 level（1–6）控制标题标签与字阶，设置 divider 可在标题下方渲染整行细分隔线。",
  ]
},
  {
  "name": "Paragraph",
  "description": "语义化正文段落，支持复制、行内纯文本编辑与多行省略展开。",
  "importNames": [
    "Paragraph"
  ],
  "code": "import { Paragraph } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Paragraph ellipsis={{ rows: 2, expandable: true }}>长段落内容……</Paragraph>;\n}",
  "props": [
    {
      "name": "muted / type",
      "type": "boolean / \"secondary\" | \"success\" | \"warning\" | \"danger\"",
      "description": "muted 保留旧版次级文字颜色；type 提供语义字色。"
    },
    {
      "name": "strong / italic / underline / delete / mark / code / keyboard",
      "type": "boolean",
      "default": "false",
      "description": "分别使用 strong/em/u/del/mark/code/kbd 语义标签，可组合使用。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "弱化文字并停用内置复制、编辑、展开按钮；不自动禁用 children 中的交互元素。"
    },
    {
      "name": "copyable",
      "type": "boolean | TypographyCopyable",
      "default": "false",
      "description": "显示复制按钮。对象支持 text: string | (() => string | Promise<string>)、onCopy(): void、onError(error: unknown): void、label?: string。默认复制完整文字而非裁切摘要。"
    },
    {
      "name": "editable",
      "type": "boolean | TypographyEditable",
      "default": "false",
      "description": "显示编辑按钮。对象支持 text?: string、editing?: boolean、onEditingChange(editing): void、onChange(text): void、onStart(): void、onCancel(): void、maxLength?: number、label?: string。"
    },
    {
      "name": "ellipsis",
      "type": "boolean | TypographyEllipsis",
      "default": "false",
      "description": "CSS 单行或多行省略。对象支持 rows?: number（默认 1）、expandable?: boolean、expanded?: boolean、defaultExpanded?: boolean、onExpandedChange(expanded): void、expandLabel?: string、collapseLabel?: string。"
    },
    {
      "name": "children / ref / 原生属性",
      "type": "ReactNode / 对应 HTML 元素 ref / HTMLAttributes",
      "description": "支持 className、style、title 与适用的 DOM 属性；Text 为 span，Title 为 heading，Paragraph 为 p。"
    }
  ],
  "notes": [
    "适合展示长段说明文字，配合 ellipsis={{ rows: 2, expandable: true }} 实现多行折叠与展开。",
  ]
},
  {
  "name": "Link",
  "description": "默认无下划线的语义化链接，支持自定义线型、语义状态色及禁用态。",
  "importNames": [
    "Link"
  ],
  "code": "import { Link } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Link href=\"https://example.com\" target=\"_blank\">查看资料</Link>;\n}",
  "props": [
    {
      "name": "href / target / rel / ref / 原生属性",
      "type": "AnchorHTMLAttributes<HTMLAnchorElement> / Ref<HTMLAnchorElement>",
      "description": "原生 a 链接。target=\"_blank\" 且未传 rel 时添加 noopener noreferrer。"
    },
    {
      "name": "muted / type",
      "type": "boolean / TypographyTone",
      "description": "次级或语义字色，type 为 secondary/success/warning/danger。"
    },
    {
      "name": "disabled",
      "type": "boolean",
      "default": "false",
      "description": "移除 href，从 Tab 顺序移除，阻止自身点击，并设置 aria-disabled。"
    },
    {
      "name": "underline",
      "type": "'none' | 'solid' | 'dotted' | 'dashed' | 'double' | 'wavy'",
      "default": "none",
      "description": "默认无下划线，悬停也不会自动出现。可选择实线、点线、虚线、双线或波浪线，下划线偏移为 5px。悬停时背景与字色保持不变，已启用的下划线随文字着色。正文中若链接和普通文字难以区分，建议显式开启下划线。"
    }
  ],
  "notes": [
    "Link 与 Typography.Link 的 API 相同。除自己的 underline 线型属性外，不继承 Text 的编辑或文字修饰属性；禁用链接内请勿放置其他交互元素。",
  ]
},
  {
    name: "Divider",
    description: "水平或垂直分隔线，支持内嵌标题、对齐位置、实线/虚线/点线样式与间距规格。",
    importNames: ["Divider"],
    code: 'import { Divider } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <div><Divider titlePlacement="start">基本信息</Divider><p>内容</p><Divider variant="dashed" plain>更多</Divider><span>编辑</span><Divider orientation="vertical" /><span>归档</span></div>;\n}',
    props: [
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        default: '"horizontal"',
        description: "分隔方向；默认无标题时保留原 hr 元素。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "水平分隔线的标题，支持文字和图标；垂直模式忽略。",
      },
      {
        name: "titlePlacement",
        type: '"start" | "center" | "end"',
        default: '"center"',
        description: "标题的逻辑位置，支持 RTL。",
      },
      {
        name: "variant",
        type: '"solid" | "dashed" | "dotted"',
        default: '"solid"',
        description: "线型。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: "水平上下间距分别为 8、12、20px，不影响垂直模式；仍接受 small / medium / large 别名。",
      },
      {
        name: "plain",
        type: "boolean",
        default: "false",
        description: "标题使用普通字重和次要文字色。",
      },
      {
        name: "titleClassName / titleStyle",
        type: "string / CSSProperties",
        description: "标题样式。",
      },
      {
        name: "className / style / ref",
        type: "DOM 属性 / CSSProperties / Ref<HTMLHRElement | HTMLDivElement>",
        description: "根元素属性与引用，无标题为 hr，有标题为 div。",
      },
    ],
    notes: [
      "仅作视觉与结构分隔，不参与键盘焦点；请勿在分隔线标题中放置交互控件。",
      "垂直分隔线默认高 1em、左右间距 8px，可通过 style 覆盖。",
    ],
  },
  {
    name: "List",
    description: "原生语义列表的轻量包装：默认 ul，可切换为 ol。只呈现直接传入的条目。",
    importNames: ["List", "ListItem"],
    code: `import { List, ListItem } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <List as="ol" start={3} gap={8} aria-label="审核步骤">
      <ListItem>核对材料</ListItem>
      <ListItem>提交审核</ListItem>
    </List>
  );
}`,
    props: [
      { name: "as", type: '"ul" | "ol"', default: "ul", description: "渲染原生无序列表或有序列表；ol 转发 start、reversed、type 等原生属性。" },
      { name: "gap", type: "number | string", default: "不改变原生间距", description: "相邻直属条目的块轴间距。数字按 px，也支持 CSS 长度或变量；第一项前、最后一项后不加间距，不影响嵌套列表。" },
      { name: "children", type: "ReactNode", description: "直接传入 ListItem 或原生 li；条目可以包含文本、链接、组件或嵌套列表。" },
      { name: "原生属性 / ref", type: "原生 ul / ol 属性", description: "转发 className、style、ARIA 属性和对应元素的 DOM ref。" },
    ],
    notes: [
      "List 不管理数据。虚拟滚动、分组吸顶、拖拽重排、加载和分页使用 DataList。",
    ],
  },
  {
    name: "InlineList",
    description: "紧凑展示作者、状态、时间等行内元信息。支持五个可组合子组件、文字或图标分隔符，普通文字与节点仍可混用。",
    importNames: ["InlineList"],
    code: `import { InlineList } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <InlineList aria-label="事项元信息">
      <InlineList.Group aria-label="参与者">
        <InlineList.Item label="作者">
          <InlineList.Link href="https://github.com/xingjianxu">xingjianxu</InlineList.Link>
        </InlineList.Item>
        <InlineList.Item label="审核人">李四</InlineList.Item>
      </InlineList.Group>
      <InlineList.Status>已关闭</InlineList.Status>
      <InlineList.Time dateTime="2026-12-05T09:30:00+08:00">3 小时前</InlineList.Time>
    </InlineList>
  );
}`,
    props: [
      { name: "children", type: "ReactNode", description: "支持文字、组件、数组和 Fragment。跳过空值、布尔值及空白字符串，保留数字 0。" },
      { name: "separator", type: "ReactNode", default: "·", description: "支持字符、图标与 InlineList.separators.dot / bullet / slash / pipe / dash / none。传 null 不显示；分隔符不参与键盘焦点。" },
      { name: "InlineList.Item", type: "InlineListItemProps", description: "children 是值；label 可选，labelSeparator 默认按 mtone locale 使用中文全角冒号或英文冒号加空格，可替换或用 null 隐藏。leading 是可选装饰图标，不接收焦点。" },
      { name: "InlineList.Link", type: "InlineListLinkProps", description: "复用 Link 的 href、target、disabled、underline 等；默认仅在悬停或键盘聚焦时加下划线，可用 underline 覆盖。" },
      { name: "InlineList.Status", type: "InlineListStatusProps", description: "紧凑圆点与状态文字；tone 可用 neutral（默认）、blue、green、orange、red、purple。" },
      { name: "InlineList.Time", type: "InlineListTimeProps", description: "原生 time 语义。dateTime 提供机器可读的时间，children 决定显示文字；不会自动计算或刷新相对时间。" },
      { name: "InlineList.Group", type: "InlineListGroupProps", description: "多个子项优先整体换行；如果这组比整行还宽，组内也可以换行。separator 默认继承父列表，可独立覆盖，null 隐藏组内分隔符。" },
      { name: "原生属性 / ref", type: "原生元素属性", description: "各子组件支持 className 等原生属性，并转发对应元素的 ref。" },
    ],
    notes: [
      "项内冒号与项间分隔符独立。同排文字按基线对齐，支持原生上标；分隔符只显示在同一行的相邻项之间。",
      "链接、状态和时间既可直接作为列表项，也可作为 Item 的值；Group 不自带背景或边框。",
    ],
  },
  {
    name: "FileManager",
    description: "可嵌入业务页面的文件管理器。默认目录树与列表，支持网格、按需预览及调用方提供的文件操作。",
    importNames: ["FileManager"],
    code: `import { FileManager, type FileManagerEntry } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const entries: FileManagerEntry[] = [
  { id: "docs", parentId: null, kind: "folder", name: "项目资料" },
  { id: "plan", parentId: "docs", kind: "file", name: "项目计划.pdf", size: 1024 },
];

export default function Demo() {
  // 省略 allowedViews 时可切换列表和网格；["grid"] 只显示网格。
  return <FileManager entries={entries} rootLabel="文件" defaultFolderId="docs" allowedViews={["grid"]} />;
}`,
    notes: [
      "视图切换使用分段 RadioGroup 的列表与网格图标，保留可读名称和悬停提示；仅允许一种视图时不显示切换器。搜索、文本字段、排序、目标目录与多选也使用 mtone 标准控件。",
      "宽布局的文件列表无独立外框，直接占满列表区域，保留表头和行分隔线。",
      "新建文件夹与上传按钮的图标跟随默认 sm 工具栏：宽屏带文字、窄屏仅显示图标，默认图标均为 14px。",
      "组件不管理真实文件系统。没有提供操作回调时，不暴露对应操作；上传关闭会取消未完成的任务。",
    ],
    props: [
      { name: "entries", type: "readonly FileManagerEntry[]", description: "调用方维护完整的已知条目。每条有唯一 id、parentId、kind 和 name；根目录的子项 parentId 为 null。可附加 size（字节）、updatedAt（ISO 时间戳）和 mimeType。" },
      { name: "rootLabel / defaultFolderId / defaultView", type: "string / string | null / 'list' | 'grid'", description: "根目录名称、初始目录和初始视图；默认根目录以及列表。初始目录可以随数据加载而恢复。宿主宽度低于 680px 时使用单列和目录抽屉。" },
      { name: "allowedViews", type: "readonly FileManagerView[]", description: "指定允许的视图与切换项的顺序。默认或传入空数组时开放列表、网格；重复项只显示一次。初始或当前视图不再可用时切换到第一个允许的视图。" },
      { name: "onFolderChange / onViewChange", type: "(folderId: string | null) => void / (view: FileManagerView) => void", description: "通知目录和用户主动切换视图；由允许项变化引起的回退不触发 onViewChange。搜索只匹配当前目录内的文件名，切换目录或搜索会清除选择。" },
      { name: "renderPreview / renderThumbnail", type: "(entry: FileManagerEntry) => ReactNode", description: "由调用方提供预览和缩略图，不自动访问文件地址。预览按需打开，容器不足 1000px 时使用抽屉。" },
      { name: "onCreateFolder / onRename", type: "(name, parentId) / (entry, name) => void | Promise<unknown>", description: "提供创建或重命名动作。操作成功后由调用方更新 entries。" },
      { name: "onMove / onDelete / onDownload", type: "(entries, parentId) / (entries) / (entries) => void | Promise<unknown>", description: "提供移动、删除或下载。仅在相应回调可用时显示操作。删除需确认；移动不能将目录移到自身或其子目录。" },
      { name: "onUpload / uploadAccept / uploadMaxSize", type: "(file: File, context: UploadContext & { parentId: string | null }) => Promise<unknown> / string / number", description: "逐文件上传并反馈进度；可重试传输失败，关闭上传窗口会取消未完成任务。文件类型、字节上限和存储由调用方决定。" },
      { name: "can / canMoveTo", type: "(action, entry) => boolean / (parentId, entries) => boolean", description: "控制动作是否可用和可选移动目标。创建与上传传入当前文件夹（根为 null）。服务端仍须独立验证权限和文件限制。" },
    ],
  },
  {
    name: "DataList",
    description: "数据驱动的列表：按需启用虚拟滚动、分组、拖拽、加载、搜索、筛选、分页、跨页勾选和详情。",
    importNames: ["DataList"],
    code: `import { DataList, Toolbar } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const records = [
  { id: "guide", title: "知识库使用指南" },
  { id: "notes", title: "研究笔记" },
];

export default function Demo() {
  return (
    <DataList
      aria-label="文档列表"
      items={records}
      getKey={(item) => item.id}
      getLabel={(item) => item.title}
      renderItem={(item) => <DataList.Item title={item.title} />}
      search={{ match: (item, query) => item.title.includes(query) }}
      selection={{}}
      toolbar={
        <Toolbar background="gray" aria-label="文档操作"
          search={<DataList.Search placeholder="搜索文档标题" />}
          start={<DataList.Selection />} />
      }
      pagination={{ pageSize: 10 }}
    />
  );
}`,
    props: [
      { name: "items / getKey", type: "readonly T[] / (item: T) => string | number", description: "必填。提供数据与稳定唯一的条目键（字符串或有限数值）；远程模式只传当前页记录。" },
      { name: "getLabel", type: "(item: T) => string", description: "为条目选择和展开按钮提供可读名称；省略时使用键的字符串。" },
      { name: "renderItem", type: "(item: T, index: number) => ReactNode", description: "必填。仅返回行内容；index 是从 0 开始的当前页索引，不要返回 li 或 ListItem。" },
      { name: "DataList.Item", type: "DataListItemProps", description: "可在 renderItem 中直接返回；leading 放头像或图标，title / description 放标题和说明，meta 放辅助信息，trailing 放状态或数值，children 放附加内容。均接收 ReactNode，不会生成额外的 li。" },
      { name: "search", type: "DataListSearch<T>（与 DataTable 共用 ToolbarSearch<T>）", description: "配置查询状态和本地匹配，不自动渲染控件。match(item, query) 接收去掉首尾空白的查询；省略 match 不自动筛选。" },
      { name: "DataList.Search", type: "DataListSearchProps（label?: string；placeholder?: string）", description: "放在当前列表的 toolbar 内，连接 search 配置。默认可访问名称为“搜索列表”，占位符为“搜索…”，随语言设置变化。" },
      { name: "filter", type: "(item: T) => boolean", description: "额外的本地筛选条件；筛选控件放在 Toolbar 插槽中。远程模式只呈现应用提供的结果。" },
      { name: "toolbar", type: "ReactNode", description: "可选的头部内容，例如 <Toolbar background=\"gray\" search={...} start={...} end={...} />。工具栏与列表、分页共享外框；不传时不渲染工具栏。" },
      { name: "pagination", type: "DataListPagination", description: "省略时不分页。本地配置为 { mode?: 'local', page?, defaultPage?, pageSize?, onPageChange? }，默认第 1 页、每页 10 条；远程配置为 { mode: 'remote', page, pageSize, total, onPageChange }。本地和远程配置都支持 size: sm / md / lg（默认 md），窄容器仍可翻到最后一页。" },
      { name: "selection", type: "{ selectedKeys?, defaultSelectedKeys?, onChange?, getDisabled? }", description: "启用选择。使用稳定键保留跨页选择；全选或取消全选只影响当前页的可选条目。" },
      { name: "expansion", type: "{ display?, expandedKeys?, defaultExpandedKeys?, onChange?, isExpandable?, renderDetail }", description: "只控制 renderDetail(item) 的行详情。display 为 always 时始终显示、无箭头；expanded 时默认展开；collapsed（默认）时默认收起。后两种模式下可点击箭头，显式 expandedKeys 或初始 defaultExpandedKeys 优先。expanded 模式下新数据默认展开，回调返回当前提供记录中的展开键。" },
      { name: "renderActions", type: "(item: T) => ReactNode", description: "行尾操作；业务行为由应用处理，不会触发隐式选中。" },
      { name: "DataList.Selection", type: "DataListSelectionProps（children?: (ctx: DataListBatchContext) => ReactNode）", description: "放在当前列表的 toolbar 内，连接 selection 配置。提供本页全选、已选数量与清除；已有选中项时调用可选的渲染函数。ctx.clearSelection() 清除全部选中键，包括其他页。" },
      { name: "height / contentWidth", type: 'number / CSSProperties["minWidth"]', description: "滚动视口高度与内容最小宽度。内容更宽时横向滚动；非正或非有限 height 回退 240px。设置 height 后，列表视口可通过键盘聚焦。" },
      { name: "virtual / estimatedItemHeight / estimatedGroupHeight / overscan", type: "boolean / number / number / number", default: "false / 36 / 30 / 3", description: "提供 height 且 virtual=true 时按窗口挂载，使用实际行高修正初始估算；未设置 height 时渲染全部行。" },
      { name: "groupBy / renderGroup / stickyGroups", type: "(item: T) => React.Key / (key: React.Key, items: readonly T[]) => ReactNode / boolean", description: "对当前页按键分组；支持固定在滚动视口顶部的分组标题。组内按数据原来顺序展示。" },
      { name: "onReorder / DataList.SortHandle", type: "(fromIndex: number, toIndex: number) => void / DataListSortHandleProps", description: "在非虚拟行渲染中放置 DataList.SortHandle，可拖拽重排当前页同组内的连续可拖动行；回调给出 items 的原始索引，由应用更新顺序并提供键盘上移/下移操作。" },
      { name: "ref / onViewportScroll", type: "Ref<DataListHandle> / UIEventHandler<HTMLUListElement>", description: "element 访问内部 ul；scrollTo 接收像素偏移或按 key / index / group 定位，index 是当前页索引。onViewportScroll 监听内部视口滚动。" },
      { name: "onEndReached / endThreshold", type: "() => void / number", default: "— / 80", description: "提供 height 时，接近底部触发；加载期间不重复通知，数组尾部更新或离开底部后可再次触发。请求由应用负责。" },
      { name: "hoverable / loading / loadingContent / empty", type: "boolean / boolean / ReactNode / ReactNode", default: "true / false / 加载中… / 暂无数据", description: "悬停样式、加载与空内容。加载时保留已存在的条目；请求、错误和记录更新由应用处理。" },
      { name: "原生属性", type: "HTMLAttributes<HTMLElement>", description: "转发 section 根元素属性，例如 aria-label、className、style；行由 renderItem 提供。" },
    ],
    notes: [
      "仅需原生无序或有序条目时使用 List；分组吸顶和虚拟滚动属于 DataList。需要结构化多列视图时使用 DataTable。",
      "可在 toolbar 插槽中自由组合 DataList.Selection、DataList.Search 与自定义筛选/批量操作按钮。",
      "窄容器会把 trailing 移到正文下方，不隐藏信息。按钮用 renderActions，独立的行详情用 expansion.renderDetail；现有自定义 renderItem 不受影响。",
      "本地模式下搜索与筛选先于分页并自动重置回第 1 页；远程模式下由应用管理当前页数据、总数、加载与错误状态。",
    ],
  },
  {
    name: "ListItem",
    description: "原生 li 的轻量包装。链接、图标和操作按钮作为普通子内容传入。",
    importNames: ["ListItem", "List"],
    code: `import { List, ListItem } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <List as="ol"><ListItem value={2}>第二步</ListItem><ListItem>第三步</ListItem></List>;
}`,
    props: [
      { name: "children", type: "ReactNode", description: "条目正文，支持普通文本、链接和组件。" },
      { name: "原生属性 / ref", type: "原生 li 属性", description: "转发 value、className、style、ARIA 属性和 li 的 DOM ref。" },
    ],
    notes: [
      "放在 List 或原生 ul / ol 里。数据列表的行由 DataList 创建，可在其 renderItem 中用 DataList.Item 组织条目正文。",
    ],
  },
  {
    name: "DocumentList",
    description: "面向知识库与文档场景的列表容器，集中展示文档标题、摘要与更新时间。",
    importNames: ["DocumentList"],
    code: 'import { DocumentList } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <DocumentList items={[{id:"guide",title:"使用指南",description:"从一个想法开始",updatedAt:"今天",onClick:() => console.log("open guide")}]} />\n  );\n}',
    props: [
      {
        name: "items",
        type: "DocumentItem[]",
        description: "必填；文档数组。",
      },
      {
        name: "DocumentItem",
        type: "{ id: string; title: string; description?: string; updatedAt?: string; icon?: ReactNode; onClick?: () => void }",
        description: "文档记录结构；时间是应用提供的显示字符串。",
      },
    ],
    notes: [
      "不接管路由或日期格式化，点击跳转由每条记录的 onClick 处理。",
    ],
  },
  {
    sidebarParent: "DocumentList",
    sidebarSection: "cards",
    name: "DocumentCard",
    description: "展示单条文档标题、图标、摘要与更新时间的卡片组件。",
    importNames: ["DocumentCard"],
    code: 'import { DocumentCard } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <DocumentCard id="guide" title="使用指南" description="从一个想法开始" updatedAt="今天" onClick={() => console.log("open guide")} />\n  );\n}',
    props: [
      {
        name: "id",
        type: "string",
        description: "类型要求的文档标识。",
      },
      {
        name: "title",
        type: "string",
        description: "必填；文档名称。",
      },
      {
        name: "description / updatedAt",
        type: "string",
        description: "摘要与已格式化更新时间。",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "替代默认文件图标。",
      },
      {
        name: "onClick",
        type: "() => void",
        description: "点击标题回调。",
      },
    ],
    notes: [
      "适合在网格或摘要区单独展示文档入口，点击行为通过 onClick 控制。",
    ],
  },
  {
    name: "Table",
    description: "轻量的原生 HTML 表格样式封装，支持边框、隔行条纹与悬停高亮。",
    importNames: ["Table"],
    code: 'import { Table } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Table striped>\n      <caption>本周项目</caption>\n      <thead><tr><th scope="col">项目</th><th scope="col">进度</th></tr></thead>\n      <tbody><tr><th scope="row">组件文档整理</th><td>进行中</td></tr></tbody>\n    </Table>\n  );\n}',
    props: [
      { name: "bordered", type: "boolean", default: "false", description: "显示外框与单元格网格线；不开启时仍保留轻量行分隔线。" },
      { name: "striped", type: "boolean", default: "false", description: "为 tbody 的行添加隔行底色。" },
      { name: "highlightOnHover", type: "boolean", default: "false", description: "指针悬停于正文行时高亮该行。" },
      { name: "原生属性 / ref", type: "TableProps / HTMLTableElement", description: "支持原生 table 属性和 ref，根元素就是 table。用 caption、thead、tbody、tfoot、tr、th、td 描述结构。" },
    ],
    notes: [
      "直接编写 caption、thead、tbody、tr、th 与 td，保留原生表格语义；建议为表格提供 caption 或 aria-label，并在 th 上标明 scope。",
      "需要排序、筛选、分页、行选择、固定列或虚拟滚动时，请使用 DataTable。",
    ],
  },
  {
    name: "DataTable",
    description:
      "全功能数据表格，支持多列排序、树形与自定义筛选、行选择、树形展开、固定列、汇总行与虚拟滚动。",
    importNames: ["DataTable"],
    code: 'import { DataTable } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <DataTable dataSource={[{key:1,title:"设计规范",score:90},{key:2,title:"研究笔记",score:75}]} columns={[{key:"title",title:"标题",dataIndex:"title"},{key:"score",title:"完成度",dataIndex:"score",sorter:(a,b)=>a.score-b.score}]} rowSelection={{}} pagination={{defaultPageSize:10}} />;\n}',
    props: [
      { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "单元格内边距依次为 5px 8px、8px 12px、12px 16px；仍接受 small / middle / medium / large 别名。" },
      {
        name: "data / dataSource",
        type: "T[]",
        description: "数据源，dataSource 优先；保留旧 data 用法。",
        default: "[]",
      },
      {
        name: "columns / children",
        type: "DataTableColumn<T>[] / ReactNode",
        description:
          "列定义或 DataTable.Column / DataTable.ColumnGroup JSX。列支持嵌套 dataIndex、children 分组、render、width/minWidth、align、hidden、responsive、ellipsis、fixed、rowScope、shouldCellUpdate 和 onCell/onHeaderCell。",
      },
      {
        name: "rowKey",
        type: "string | ((record: T) => React.Key)",
        description: "稳定且唯一的行键，保留数字键类型。",
        default: "key",
      },
      {
        name: "column",
        type: "Partial<DataTableColumn<T>>",
        description: "所有列的共享默认配置，单列配置优先。",
      },
      {
        name: "columns[].sorter / sortOrder",
        type: "boolean | compare | {compare?, multiple?} / ascend | descend | null",
        description:
          "本地比较、多列优先级或远程排序；defaultSortOrder、sortDirections、sortIcon 可配置。sorter=true 仅报告排序意图；使用 manual 管理服务端数据。",
      },
      {
        name: "sortDirections / showSorterTooltip",
        type: "('ascend' | 'descend')[] / boolean | {title?: ReactNode, target?: 'full-header' | 'sorter-icon'}",
        description: "排序方向循环与下一步提示；单列配置优先。title 支持富文本，target 控制整块排序按钮或仅图标触发提示。",
        default: "['ascend','descend'] / true",
      },
      {
        name: "rowClassName / rowHoverable / onScroll",
        type: "string | ((record, index, indent) => string) / boolean / UIEventHandler",
        description: "行样式、悬停反馈与滚动事件；虚拟模式 onScroll 仅报告垂直滚动。direction 支持 ltr/rtl。",
        default: "— / true / —",
      },
      {
        name: "columns[].filters / onFilter",
        type: "DataTableFilterItem[] / (value, record) => boolean",
        description:
          "菜单或树形筛选项及本地匹配逻辑。默认漏斗图标在筛选生效后填实，不仅靠颜色区分；自定义 filterIcon 不受影响。支持 filterSearch、filterMultiple、filteredValue、defaultFilteredValue、filterResetToDefaultFilteredValue、filterOnClose。",
      },
      {
        name: "columns[].filterDropdown",
        type: "ReactNode | (props: DataTableFilterDropdownProps) => ReactNode",
        description:
          "自定义筛选面板，使用 selectedKeys、setSelectedKeys、confirm、clearFilters、close 管理草稿；filterDropdownProps 支持 open/onOpenChange/className/style。",
      },
      {
        name: "rowSelection",
        type: "DataTableRowSelection<T>",
        description:
          "checkbox/radio、受控/默认选择、禁选、树关联、跨页保留、自定义选择菜单与渲染、选择回调；checkStrictly=false 开启父子关联。表头批量操作使用 Popover.Menu，而非保存字段值的 Select；支持重复执行命令、键盘导航与 Escape 关闭。标准 checkbox 和 radio 列默认保持约 32px；有批量操作菜单时为约 56px，表头和各行对齐。更宽的自定义表头或单元格可用 columnWidth 指定宽度。",
      },
      {
        name: "expandable",
        type: "DataTableExpandableConfig<T>",
        description:
          "树字段、默认/受控展开键、expandedRowRender、展开图标、行点击展开、showExpandAll、forceRender、展开回调。defaultExpandAllRows 在初次渲染时展开已有详情，仍可收起；defaultExpandedRowKeys 可指定初始展开项。alwaysExpandRows 配合 expandedRowRender 始终显示符合 rowExpandable 的详情，翻页或更新数据后同样生效，不显示展开列，也不响应展开键或点击行切换。详情中可嵌套 DataTable。树形展开箭头默认置于首个可见数据列，选择列保持表头与各行复选框对齐；子节点默认每层缩进 15px，可用 indentSize 调整；expandIconColumnIndex 可覆盖箭头位置。",
      },
      {
        name: "pagination",
        type: "false | DataTablePagination",
        description:
          "支持 page/current、默认页、页容量、total、showSizeChanger、showQuickJumper、hideOnSinglePage、simple、disabled、showTotal、itemRender、placement/position 和变化回调。启用后默认每页 15 条；默认页容量选项为 10、15、20、50、100。底部分页位于表格外框之外，顶部分页仍在框内。每页条数选择器使用本库 Select，支持键盘选择、Escape 取消与禁用状态，切换条数后回到第一页。通过 size 选择 sm / md / lg（默认 md），仅改变分页栏，不改变数据行高；窄容器收敛页码，不隐藏已启用的每页条数或跳页控件。",
        default: "false",
      },
      {
        name: "scroll / sticky",
        type: "{x?, y?, scrollToFirstRowOnChange?} / boolean | object",
        description:
          "横纵滚动、固定表头和粘性布局；列 fixed 使用底层类型所支持的方向值。",
      },
      {
        name: "virtual / virtualItemHeight",
        type: "boolean / number",
        description:
          "虚拟滚动。建议明确提供数字 scroll.x 与 scroll.y；缺省虚拟视口为 1000×400，virtualItemHeight 为行高估计。",
        default: "false / 38",
      },
      {
        name: "toolbar",
        type: "ReactNode",
        description: "可选的表格工具栏，与表头共用外框、中间保留细分隔线。可放入 DataTable.Search，也可自由组合筛选与操作。",
      },
      {
        name: "search",
        type: "DataTableSearch<T>（与 DataList 共用 ToolbarSearch<T>）",
        description: "使用 value / defaultValue 控制初始或当前关键词，onChange 即时收到原始输入。非 manual 时，match(record, keyword) 收到去掉首尾空白的关键词，与列筛选叠加后再分页；不传 match 不自动筛选。工具栏输入或清空回到第 1 页，受控页码由应用更新；manual 由应用防抖、取消旧请求并请求新页。",
      },
      {
        name: "DataTable.Search",
        type: "DataTableSearchProps（label?: string；placeholder?: string）",
        description: "放入工具栏并连接 search，默认名称为“搜索表格”。清空也会即时查询。配置 search 时，DataTable 的 onChange 状态额外包含 query，可作为远程请求的统一入口；避免同时在多个回调中发请求。",
      },
      {
        name: "toolbarVariant",
        type: '"separated" | "classic"',
        default: "separated",
        description: "分层风格使用主题底色，表头保留浅灰，搜索与筛选可使用标准细描边；经典风格恢复原有浅灰同色工具栏。仅影响槽内未显式指定外观的 Toolbar。",
      },
      {
        name: "title / footer / summary",
        type: "(currentData: T[]) => ReactNode",
        description:
          "顶部、底部和汇总内容。DataTable.Summary、Row、Cell 可组成汇总表格；virtual 模式需设置 DataTable.Summary fixed。",
      },
      {
        name: "components / onRow / onHeaderRow",
        type: 'DataTableProps<T>["components"] / function / function',
        description:
          "替换表格结构或配置行属性。编辑、拖拽、额外工具提示属于应用组合，不是自动持久化功能。",
      },
      {
        name: "size / bordered / showHeader / tableLayout",
        type: "small | middle | medium | large / boolean / boolean / auto | fixed",
        description: "紧凑尺寸、边框、表头显示和布局。",
        default: "middle / false / true",
      },
      {
        name: "loading",
        type: "boolean | {spinning?, tip?, delay?, indicator?}",
        description: "加载状态、延迟与自定义指示内容。",
        default: "false",
      },
      {
        name: "empty / locale",
        type: "ReactNode / DataTableLocale",
        description:
          "自定义空态与筛选、排序、展开和选择文字（含 selectRow、selectionAll、selectionActions）；默认跟随 MtoneProvider 语言。",
      },
      {
        name: "classNames / styles",
        type: "DataTableClassNames | function / DataTableStyles | function",
        description:
          "支持 root、section、title、footer、content、pagination，以及 body/header 下的 wrapper、row、cell；className/style 配置外层。",
      },
      {
        name: "getPopupContainer",
        type: "(trigger: HTMLElement) => HTMLElement",
        description: "筛选弹层挂载容器。",
      },
      {
        name: "ref",
        type: "DataTableRef",
        description:
          "nativeElement 与 scrollTo({key?, index?, top?, offset?, align?})。虚拟模式不支持 center 对齐。",
      },
      {
        name: "onTableChange",
        type: "(pagination, filters, sorter, extra) => void",
        description:
          "新详细回调。extra 包含 action 和 currentDataSource；多列排序返回 sorter 数组。",
      },
      {
        name: "manual",
        type: "boolean",
        description:
          "禁用本地排序、筛选和分页。远程请求由应用处理，并传受控分页和 total。",
        default: "false",
      },
      {
        name: "onChange",
        type: "(state: DataTableState) => void",
        description:
          "保留旧单参数回调。state 包含 sort、文本 filters、page、pageSize；高级筛选请用 onTableChange。",
      },
      {
        name: "sort / filters",
        type: "{key, direction: asc | desc} | null / Record<string,string>",
        description:
          "旧受控单排序与文本筛选；sort=null 显式清空。旧列 sortable/filterable 继续有效。",
      },
      {
        name: "selectable / selectedKeys / onSelectionChange",
        type: "boolean / React.Key[] / (keys) => void",
        description: "旧选择接口继续可用；复杂选择推荐 rowSelection。",
      },
    ],
    notes: [
      "可通过 toolbar 插槽将 Toolbar 嵌入表格外框，并与 title 同时使用；高级交互事件统一通过 onTableChange 获取。",
      "提供 DataTable.SELECTION_COLUMN / EXPAND_COLUMN 调整特殊列顺序，以及 SELECTION_ALL / SELECTION_INVERT / SELECTION_NONE 快速配置表头选择菜单。",
      "多列排序时 sorter.multiple 数值越大的列优先级越高；单元格合并通过列 onCell 返回 rowSpan / colSpan（0 表示隐藏被合并格）。",
      "行内编辑与拖拽排序可通过 render、onRow 与 onHeaderCell 自由组合；虚拟滚动需提供明确的数值 scroll.x 与 scroll.y。",
      "每行 rowKey 必须稳定唯一；对接服务端分页与排序时请开启 manual，由应用维护请求与总条数。",
    ],
  },
  {
    name: "Collapse",
    description: "折叠或展开分组内容，默认允许多节同时展开。",
    importNames: ["Collapse"],
    code: 'import { Collapse } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Collapse defaultValue={["access"]} items={[{ value: "access", label: "访问权限", content: "仅团队成员可见。" }, { value: "archive", label: "归档规则", content: "停用项目可归档。" }]} />;\n}',
    props: [
      { name: "items", type: "readonly CollapseItem[]", description: "面板列表。每项提供唯一字符串 value、label 和 content，可附带标题 icon、独立 extra 操作与 disabled。" },
      { name: "value / defaultValue / onValueChange", type: "readonly string[] / readonly string[] / (value: string[]) => void", description: "统一用数组管理受控或非受控展开项；省略默认全部收起。" },
      { name: "accordion", type: "boolean", default: "false", description: "最多展开一项。 再次激活已展开项可收起。" },
      { name: "variant / size", type: "bordered | borderless | ghost | filled | separated / sm | md | lg", default: "bordered / md", description: "外观有连框、仅分组线、透明、展开项填充和独立卡片；三档尺寸共用 mtone 控件高度。" },
      { name: "radius", type: "number | string", default: "主题圆角", description: "数字按像素解析；也可提供 CSS 长度或主题变量。" },
      { name: "indicatorPlacement / showIndicator / indicatorSize / indicatorRotation", type: "start | end / boolean / number / boolean", default: "start / true / 16 / true", description: "控制指示器位置、可见性、默认图标尺寸和旋转；单项可覆盖 showIndicator。" },
      { name: "renderIndicator", type: "({ open, disabled, item }) => ReactNode", description: "根据展开状态提供自定义指示器；空值回退到默认图标。" },
      { name: "trigger / item.trigger / item.triggerLabel", type: "header | icon / header | icon / string", default: "header", description: "全组和单项均可选择标题或仅图标触发。仅图标触发时必须保留图标；标题无可读文字时请提供 triggerLabel。" },
      { name: "mountStrategy / item.mountStrategy", type: "lazy | always | unmount", default: "unmount", description: "首次展开才挂载并保留、首次渲染预挂载并保留、或每次收起卸载；单项可覆盖。" },
      { name: "keepMounted / item.keepMounted", type: "boolean / boolean", description: "等价于选择 always 或 unmount；同一级 mountStrategy 优先。收起后的内容不可聚焦。" },
      { name: "disabled / animated / headingLevel", type: "boolean / boolean / 2 | 3 | 4 | 5 | 6", default: "false / true / 3", description: "禁用触发器，开关动画，指定标题层级。单项可禁用。" },
      { name: "transitionDuration", type: "number", default: "200（高度过渡）", description: "以毫秒自定义内容过渡时长，设为 0 则关闭切换动画。" },
      { name: "arrowNavigation / loopFocus", type: "boolean / boolean", default: "false / true", description: "启用上下方向键及 Home / End 在同组可用标题之间移动；loopFocus 决定是否首尾循环。Tab、Enter 和 Space 始终可用。" },
      { name: "classNames / styles", type: "Partial<Record<CollapseSlot, string / CSSProperties>>", description: "支持 root、item、header、trigger、title、indicator、extra、panel、content；单项覆盖除 root 外各部位。" },
    ],
    notes: [
      "标题只放非交互内容；按钮和链接请放进 extra，操作时不会折叠。正文可嵌套另一个 Accordion 或 Collapse。",
      "Accordion 与 Collapse 使用同一套底层，区别主要在展开、挂载与指示器默认行为。受控或非受控只决定如何管理展开状态。",
    ],
  },
  {
    name: "Accordion",
    description: "默认一次展开一节的手风琴，适合常见问题、设置与分组详情。",
    importNames: ["Accordion"],
    code: 'import { Accordion } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Accordion defaultValue={["access"]} items={[{ value: "access", label: "访问权限", content: "仅团队成员可见。" }, { value: "archive", label: "归档规则", content: "停用项目可归档。" }]} />;\n}',
    props: [
      { name: "items", type: "readonly AccordionItem[]", description: "面板列表。每项提供唯一字符串 value、label 和 content，可附带标题 icon、独立 extra 操作与 disabled。" },
      { name: "value / defaultValue / onValueChange", type: "readonly string[] / readonly string[] / (value: string[]) => void", description: "统一用数组管理受控或非受控展开项；省略默认全部收起。" },
      { name: "multiple", type: "boolean", default: "false", description: "允许同时展开多项；默认最多一项。 再次激活已展开项可收起。" },
      { name: "variant / size", type: "bordered | borderless | ghost | filled | separated / sm | md | lg", default: "bordered / md", description: "外观有连框、仅分组线、透明、展开项填充和独立卡片；三档尺寸共用 mtone 控件高度。" },
      { name: "radius", type: "number | string", default: "主题圆角", description: "数字按像素解析；也可提供 CSS 长度或主题变量。" },
      { name: "indicatorPlacement / showIndicator / indicatorSize / indicatorRotation", type: "start | end / boolean / number / boolean", default: "end / true / 16 / true", description: "控制指示器位置、可见性、默认图标尺寸和旋转；单项可覆盖 showIndicator。" },
      { name: "renderIndicator", type: "({ open, disabled, item }) => ReactNode", description: "根据展开状态提供自定义指示器；空值回退到默认图标。" },
      { name: "trigger / item.trigger / item.triggerLabel", type: "header | icon / header | icon / string", default: "header", description: "全组和单项均可选择标题或仅图标触发。仅图标触发时必须保留图标；标题无可读文字时请提供 triggerLabel。" },
      { name: "mountStrategy / item.mountStrategy", type: "lazy | always | unmount", default: "lazy", description: "首次展开才挂载并保留、首次渲染预挂载并保留、或每次收起卸载；单项可覆盖。" },
      { name: "keepMounted / item.keepMounted", type: "boolean / boolean", description: "等价于选择 always 或 unmount；同一级 mountStrategy 优先。收起后的内容不可聚焦。" },
      { name: "disabled / animated / headingLevel", type: "boolean / boolean / 2 | 3 | 4 | 5 | 6", default: "false / true / 3", description: "禁用触发器，开关动画，指定标题层级。单项可禁用。" },
      { name: "transitionDuration", type: "number", default: "200（高度过渡）", description: "以毫秒自定义内容过渡时长，设为 0 则关闭切换动画。" },
      { name: "arrowNavigation / loopFocus", type: "boolean / boolean", default: "true / true", description: "启用上下方向键及 Home / End 在同组可用标题之间移动；loopFocus 决定是否首尾循环。Tab、Enter 和 Space 始终可用。" },
      { name: "classNames / styles", type: "Partial<Record<CollapseSlot, string / CSSProperties>>", description: "支持 root、item、header、trigger、title、indicator、extra、panel、content；单项覆盖除 root 外各部位。" },
    ],
    notes: [
      "标题只放非交互内容；按钮和链接请放进 extra，操作时不会折叠。正文可嵌套另一个 Accordion 或 Collapse。",
      "Accordion 与 Collapse 使用同一套底层，区别主要在展开、挂载与指示器默认行为。受控或非受控只决定如何管理展开状态。",
    ],
  },
  {
    name: "Carousel",
    description: "在同一区域轮播图片、卡片或任意内容。支持触摸滑动、方向键、自动播放与进度指示。",
    importNames: ["Carousel"],
    code: 'import { Carousel } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Carousel aria-label="精选内容" arrows><article>最新动态</article><article>本周推荐</article></Carousel>;\n}',
    props: [
      { name: "children", type: "ReactNode", description: "每个直接子节点是一张幻灯片。非当前页不会获得焦点。" },
      { name: "current / defaultCurrent / onCurrentChange", type: "number / number / (index: number) => void", default: "defaultCurrent: 0", description: "从 0 开始，支持受控和非受控模式。导航请求触发 onCurrentChange。" },
      { name: "onSettledChange", type: "(index: number) => void", description: "切换结束后调用；被下一次切换打断的过渡不通知。" },
      { name: "arrows / dots / dotPlacement", type: "boolean / boolean / top | bottom | start | end", default: "false / true / bottom", description: "箭头和分页指示器独立配置；启用箭头后，桌面悬停或键盘聚焦时半透明淡入，触屏可直接操作。start/end 跟随文字方向，不决定滑动轴。" },
      { name: "indicatorTone", type: "auto | inverse", default: "auto", description: "无底框圆角短条：当前页 22×4px，其余 12×4px，默认视觉间距 6px；auto 跟随主题，inverse 用于深色图片或自定义背景。" },
      { name: "orientation / effect", type: "horizontal | vertical / slide | fade", default: "horizontal / slide", description: "滑动轴与动画独立；键盘使用对应方向键，Home/End 跳转两端。" },
      { name: "autoplay", type: "boolean | { interval?: number; progress?: boolean }", default: "false（开启后间隔默认 3000ms）", description: "仅显式开启时自动播放。悬停、聚焦、拖拽或页面隐藏时暂停，恢复后重新计时；系统减少动态效果时不自动播放。" },
      { name: "loop / swipe / draggable", type: "boolean / boolean / boolean", default: "true / true / false", description: "首尾循环、触摸滑动、鼠标拖动可独立设置。" },
      { name: "adaptiveHeight", type: "boolean", default: "false", description: "跟随当前页高度；关闭时以最高页为准，切换不会挤动下方内容。" },
      { name: "duration / easing / waitForAnimation", type: "number / string / boolean", default: "320 / ease-in-out / false", description: "切换时长（毫秒）、缓动及动画期间是否忽略下一次带动画的导航。" },
      { name: "arrowIcons", type: "{ previous?: ReactNode; next?: ReactNode }", description: "替换箭头内容，组件保留外层按钮和可访问名称。" },
      { name: "ref", type: "Ref<CarouselHandle>", description: "提供 prev()、next() 和 goTo(index, { animate?: boolean })。" },
    ],
    notes: [
      "用 aria-label 或 aria-labelledby 为每组轮播命名。图片放入幻灯片时可用 Image；全屏浏览仍用 ImagePreview。",
      "视觉沿用主题的表面、边框、焦点和选中文字颜色，可通过 style 或 className 调整根容器。",
      "分页条可用 --mt-carousel-bar-idle、--mt-carousel-bar-active、--mt-carousel-bar-gap、--mt-carousel-bar-thickness、--mt-carousel-bar-color 和 --mt-carousel-bar-track 调整尺寸和配色。",
    ],
  },
  {
    name: "BorderBeam",
    description: "装饰性光束沿容器边缘循环移动，贴合圆角，不占空间，也不会拦截鼠标或焦点。",
    importNames: ["BorderBeam"],
    code: 'import { BorderBeam } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <BorderBeam><article style={{ padding: 24, borderRadius: 12, border: "1px solid var(--mt-border)" }}>工作区同步</article></BorderBeam>;\n}',
    props: [
      { name: "children", type: "ReactNode", description: "装饰单个容器。自定义组件应把 ref 暴露给实际 HTML 容器；无有效容器时正常渲染原内容。" },
      { name: "duration", type: "number", default: "6", description: "单圈时长（秒）；无效值回退到默认值。" },
      { name: "count", type: "number", default: "1", description: "沿边框均匀错开的光束数量，最多 64；设置 items 后忽略。" },
      { name: "items", type: "readonly BorderBeamItem[]", description: "逐束覆写 color、size、lineWidth 或 outset，未设置的字段继承共用值；空数组不显示光束。" },
      { name: "color", type: "BorderBeamColor", default: "蓝紫渐变", description: "纯 CSS 色值，或由 { color, percent } 构成的渐变色标数组。percent 的范围是 0 到 100，依次从光束头部到尾部；末尾自动淡出。" },
      { name: "size", type: "number | string", default: "100px", description: "光束长度，数值表示 px，也支持 CSS 长度；较小的容器会限制有效长度。" },
      { name: "lineWidth", type: "number | string", default: "1px", description: "光束描边宽度。" },
      { name: "outset", type: "number | string", default: "随容器边框", description: "向外偏移量，数值表示 px。裁剪溢出的容器用 outset={0} 让光束走内沿。" },
      { name: "hoverOnly", type: "boolean", default: "false", description: "只在支持悬停的设备上悬停时显示，键盘聚焦容器内部时也显示。" },
      { name: "className / style", type: "string / CSSProperties", description: "应用到装饰层，不改变容器属性。" },
    ],
    notes: [
      "浅色和深色容器均可使用。光束不替代 focus ring、错误边框或状态反馈。",
      "系统减少动态效果、强制颜色或浏览器不支持所需 CSS 时，不显示装饰，但保留原边框和交互。",
      "如果容器有特殊定位或滚动内容，请使用独立的外层容器作为光束宿主，不要给宿主显式设置 position: static。",
    ],
  },
  {
    name: "Watermark",
    description: "在文档或页面上平铺文字或图片水印，支持自定义密度、旋转及弹层继承，不阻挡内容操作。",
    importNames: ["Watermark"],
    code: 'import { Watermark } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Watermark content="内部资料"><article style={{ minHeight: 200 }}>文档正文</article></Watermark>;\n}',
    props: [
      { name: "content / image", type: "WatermarkContent / string", description: "content 可为字符串、{ text, font }，或由二者组成的只读数组；单项字体覆盖全局字体。image 接受 URL 或 data URL，成功加载后优先显示，加载失败则回退到文字。" },
      { name: "width / height", type: "number / number", default: "文字自动测量；图片 120 × 64", description: "旋转前单个水印的画布尺寸（px）。" },
      { name: "rotate / gap / offset", type: "number / readonly [number, number] / readonly [number, number]", default: "-22 / [100, 100] / 各轴间距的一半", description: "顺时针角度、水平/垂直间距、从左上角开始的水平/垂直偏移。" },
      { name: "font", type: "WatermarkFont", default: "16px、400、sans-serif、normal、center、行高 1.4 倍字号", description: "支持 color、fontSize（数值或数字字符串）、fontWeight、fontFamily、fontStyle（none 等同 normal）、textAlign、lineHeight。颜色支持 CSS 颜色（包括变量），默认随主题。" },
      { name: "opacity / zIndex", type: "number / number", default: "1 / 9", description: "整层不透明度（0–1）和局部层级；不应由水印遮挡应用的其他弹层。" },
      { name: "inherit / enabled", type: "boolean / boolean", default: "true / true", description: "后代 Dialog（包括 ConfirmDialog）与 Drawer 可继承最近的 Watermark；inherit=false 仅关闭弹层继承。enabled=false 则禁用水印。" },
      { name: "onRemove / onImageError", type: "() => void / (source: string) => void", description: "分别通知水印层被外部删除或关键属性被修改时的修复，以及图片加载失败。" },
    ],
    notes: [
      "默认裁剪内容溢出，可用 style={{ overflow: 'visible' }} 覆盖；水印本身随容器边界裁剪、不拦截指针，且不参与无障碍阅读。",
      "可覆盖 --mt-watermark-ink 定制默认文字颜色。标准 CSS 色值适用于 SVG 与主题变量；CanvasGradient / CanvasPattern 无法直接用于 SVG，需要这类复杂填充时传入自定义水印图片。",
      "水印是展示提示，不可替代权限控制或防截图。移除整个容器或使用外部 CSS 仍可隐藏它。",
    ],
  },
  {
    name: "Badge",
    description: "显示未读数、通知圆点、自定义角标与卡片飘带；可独立展示或叠在图标、头像、按钮上。",
    importNames: ["Badge"],
    code: 'import { Badge, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Badge count={128} label="128 条未读通知"><Button>收件箱</Button></Badge>;\n}',
    props: [
      { name: "count / max / showZero", type: "number / number / boolean", default: "max: 99; showZero: false", description: "显示数字；超过上限显示 99+ 等格式，默认隐藏 0。"},
      { name: "dot / indicator", type: "boolean / ReactNode", description: "dot 显示圆点，显式传入 0 时仍遵守 showZero；indicator 可替换整个角标内容，其优先级最高。"},
      { name: "children / placement / offset", type: "ReactNode / BadgePlacement / { inline?: number; block?: number }", default: "top-end", description: "有子节点时在其角落定位；否则独立显示。支持四个逻辑角落与沿逻辑边向内偏移（px）。"},
      { name: "size / tone / color / textColor", type: "sm | md | lg / MtoneAccent / string / string", default: "md", description: "三档尺寸；可使用主题色，或用 CSS 颜色覆盖背景和文字。"},
      { name: "label / title / animated", type: "string / string | false / boolean", default: "animated: true", description: "提供完整的读屏名称；数字角标默认暴露实际数量。title 为原生提示，false 关闭。数值变化可关闭动画。"},
      { name: "classNames / styles", type: "Partial<Record<BadgeSlot, string / CSSProperties>>", description: "root、indicator 与 content 的独立样式。"},
      { name: "Badge.Status", type: "BadgeStatusProps", description: "圆点与文字。status 取 success、processing、neutral、error、warning；processing 默认脉动，可禁用。"},
      { name: "Badge.Ribbon", type: "BadgeRibbonProps", description: "给卡片叠加 label 飘带；placement 为 start 或 end（默认 end），offset 调整距顶部的像素。"},
    ],
    notes: [
      "角标不是独立按钮。需要交互时使用 Button 或链接作为锚点；只显示圆点时给有含义的通知提供 label。",
      "文字分类和可关闭标签请用 Tag；既有 Status 的用法不变。当前 Badge 是新的通知组件，不兼容旧版 Badge（现 Tag）。",
    ],
  },
  {
    name: "Tag",
    description: "内容标签与筛选条件，支持多种外观、状态色、自定义颜色、图标、链接、关闭及可切换标签。",
    importNames: ["Tag"],
    code: 'import { Tag } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Tag tone="success" variant="outlined" closable>已完成</Tag>;\n}',
    props: [
      { name: "variant", type: '"filled" | "solid" | "outlined"', default: "filled", description: "浅色填充、实心和描边。"},
      { name: "size", type: '"sm" | "md" | "lg"', default: "md", description: "紧凑尺寸的最小高度默认 18 / 20 / 24px，可分别覆盖主题的 --mt-inline-height-sm、--mt-inline-height-md、--mt-inline-height-lg；表单控件尺寸默认 28 / 32 / 36px。"},
      { name: "sizeScale", type: '"compact" | "control"', default: "compact", description: "compact 保持紧凑；control 复用主题控件高度，可与同尺寸的 Button、Select 对齐。不改变外观或交互。"},
      { name: "tone / color", type: "TagTone / string", default: "neutral", description: "共享色盘或 success / processing / error / warning / info。任何 CSS color 都可覆盖 tone。"},
      { name: "icon / children", type: "ReactNode", description: "装饰图标及标签内容。"},
      { name: "href / target / rel", type: "string", description: "可导航标签；关闭按钮与链接是兄弟节点。"},
      { name: "disabled", type: "boolean", default: "false", description: "停止导航、切换和关闭，或继承 Fieldset 的禁用。"},
      { name: "closable / closeIcon / closeLabel", type: "boolean / ReactNode / string", description: "显示关闭按钮，并可自定义图标和无障碍名称。"},
      { name: "onClose", type: "(event: React.MouseEvent<HTMLButtonElement>) => void", description: "关闭回调；调用 event.preventDefault() 可保留标签。"},
      { name: "classNames / styles", type: "Partial<Record<TagSlot, string / CSSProperties>>", description: "root、content、icon 和 close 四个部位的样式。"},
      { name: "Tag.Checkable", type: "TagCheckableProps", description: "单个受控选择标签；checked / onCheckedChange，支持 icon、size、sizeScale 和 disabled。多个选项使用 TagToggleGroup。"},
    ],
    notes: [
      "标签分类与筛选标记不是未读数字角标。已应用的筛选条件用普通 Tag closable 展示和移除；从多个可见选项中筛选用 TagToggleGroup。",
      "关闭默认隐藏该 Tag；动态列表可在 onClose 从应用状态删除该项。图标仅作装饰。自定义实心颜色时应验证文字对比度。",
    ],
  },
  {
    name: "Status",
    description: "使用彩色状态点与文字共同表达运行或流程状态。",
    importNames: ["Status"],
    code: 'import { Status } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Status tone="green">已完成</Status>\n  );\n}',
    props: [
      {
        name: "tone",
        type: '"neutral" | "blue" | "green" | "orange" | "red" | "purple"',
        description: "低饱和语义颜色。",
        default: "neutral",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
    ],
    notes: [
      "请始终配合清晰文字使用，避免仅依靠颜色区分状态。",
    ],
  },
{
  "name": "Avatar",
  "description": "支持图片、自动缩放文字、图标、多种形状与响应式尺寸的头像组件。",
  "importNames": [
    "Avatar"
  ],
  "code": "import { Avatar } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Avatar name=\"张三\" size={{ xs: 24, md: 40 }} shape=\"square\" gap={4}>研究团队</Avatar>;\n}",
  "props": [
    {
      "name": "name",
      "type": "string",
      "description": "可访问名称；没有 icon 或 children 时显示前两个字符。",
      "default": "空字符串"
    },
    {
      "name": "src / srcSet / alt",
      "type": "string | ReactElement / string / string",
      "description": "图片地址或图片元素、响应式图片源及替代文本。图片元素需转发图片属性和错误事件。"
    },
    {
      "name": "icon / children",
      "type": "ReactNode",
      "description": "无图片或图片失败时优先 icon，其次 children，再次姓名缩写。"
    },
    {
      "name": "size",
      "type": "number | \"sm\" | \"md\" | \"lg\" | \"small\" | \"medium\" | \"large\" | Partial<Record<\"xs\" | \"sm\" | \"md\" | \"lg\" | \"xl\" | \"xxl\", number>>",
      "description": "像素尺寸；命名尺寸为 24 / 32 / 40px；响应式值向较大断点继承。",
      "default": "24"
    },
    {
      "name": "shape",
      "type": "\"circle\" | \"square\"",
      "description": "圆形或圆角方形。",
      "default": "circle"
    },
    {
      "name": "gap",
      "type": "number",
      "description": "文字与左右边缘的距离；超长文字自动缩小。",
      "default": "4"
    },
    {
      "name": "onError",
      "type": "(event: SyntheticEvent<HTMLImageElement>) => boolean | void",
      "description": "图片失败时触发；返回 false 保留图片、不自动回退。"
    },
    {
      "name": "crossOrigin / draggable",
      "type": "HTMLImageElement 属性",
      "description": "透传图片跨域和拖动配置。"
    },
    {
      "name": "ref / className / style / ...",
      "type": "HTMLSpanElement / 原生 span 属性",
      "description": "支持 ref 与根元素样式、事件和无障碍属性。"
    }
  ],
  "notes": [
    "默认尺寸 24px，图片加载失败自动回退至姓名首字或图标；src 变化时会重新尝试加载。",
    "响应式尺寸断点与布局一致（xs 0 / sm 576 / md 768 / lg 992 / xl 1200 / xxl 1600px）。",
  ]
},
{
    sidebarParent: "Avatar",
    sidebarSection: "groups",
  "name": "AvatarGroup",
  "description": "叠放展示多个头像，超出上限时通过可键盘操作的 +N 按钮弹出完整成员列表。",
  "importNames": [
    "AvatarGroup"
  ],
  "code": "import { AvatarGroup } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <AvatarGroup items={[{name:\"张三\"},{name:\"李四\"},{name:\"王五\"}]} max={2} size={32} />;\n}",
  "props": [
    {
      "name": "items",
      "type": "AvatarProps[]",
      "description": "头像数据；与 children 二选一。"
    },
    {
      "name": "children",
      "type": "ReactNode",
      "description": "也可通过 Avatar 子元素组合；Avatar.Group 为别名。"
    },
    {
      "name": "max",
      "type": "number | { count?: number; style?: CSSProperties }",
      "description": "最多显示的普通头像数，溢出指示另外占一个位置；style 设置溢出按钮。",
      "default": "4"
    },
    {
      "name": "size / shape",
      "type": "AvatarProps[\"size\"] / AvatarProps[\"shape\"]",
      "description": "组默认尺寸和形状，单项显式值优先。",
      "default": "24 / circle"
    },
    {
      "name": "side",
      "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
      "description": "溢出成员浮层方向，自动避让边界。",
      "default": "top"
    },
    {
      "name": "className / style / ...",
      "type": "原生 span 属性",
      "description": "组容器属性。"
    }
  ],
  "notes": [
    "支持 items 数组或子元素写法，通过 max 控制可见数量，side 控制溢出名单弹层方向。",
  ]
},
{
  "name": "Progress",
  "description": "进度指示器，支持线性条、圆形与仪表盘形态，以及状态、分段步骤、成功分段、渐变与自定义文案。",
  "importNames": [
    "Progress"
  ],
  "code": "import { Progress } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return (\n    <div style={{ display: \"grid\", gap: 16, maxWidth: 460 }}>\n      <Progress value={68} label=\"上传进度\" showInfo />\n      <Progress value={80} success={{ value: 35 }} label=\"处理进度\" showInfo />\n      <div style={{ display: \"flex\", flexWrap: \"wrap\", gap: 16 }}>\n        <Progress type=\"circle\" value={68} label=\"项目进度\" showInfo />\n        <Progress type=\"dashboard\" value={75} label=\"容量\" showInfo />\n      </div>\n    </div>\n  );\n}",
  "props": [
    {
      "name": "value",
      "type": "number",
      "description": "必填；总进度百分比，限制在 0–100，NaN 和无穷大按 0 处理。"
    },
    {
      "name": "label",
      "type": "string",
      "description": "进度条的可访问名称，不是可见标题；aria-label 可覆盖。",
      "default": "Progress"
    },
    {
      "name": "type",
      "type": "\"line\" | \"circle\" | \"dashboard\"",
      "description": "线性、圆形或带缺口的仪表盘。",
      "default": "line"
    },
    {
      "name": "status",
      "type": "\"normal\" | \"active\" | \"success\" | \"exception\"",
      "description": "状态颜色及图标；active 只为连续线性条添加动画。不会修改 value，也不会因 value=100 自动切换。",
      "default": "normal"
    },
    {
      "name": "showInfo",
      "type": "boolean",
      "description": "显示百分比、状态图标或 format 内容；各类型默认隐藏以保留旧用法。",
      "default": "false"
    },
    {
      "name": "format",
      "type": "(value: number, successValue: number) => ReactNode",
      "description": "自定义视觉信息，优先于状态图标；参数是归一化后的总进度和成功进度。配合 showInfo 使用。"
    },
    {
      "name": "size",
      "type": "\"small\" | \"medium\" | number",
      "description": "small / medium：线性高度 3 / 5px，圆环直径 64 / 100px。数字表示线性高度或圆环直径（px）。",
      "default": "medium"
    },
    {
      "name": "strokeWidth",
      "type": "number",
      "description": "覆盖线宽；线性为 px（限制 1–100），圆形/仪表盘为 100×100 画布单位（限制 1–30）。",
      "default": "线性由 size 决定；圆环 6"
    },
    {
      "name": "strokeLinecap",
      "type": "\"round\" | \"butt\" | \"square\"",
      "description": "圆环采用对应 SVG 端点；线性 round 为圆角，其余为直角。",
      "default": "round"
    },
    {
      "name": "color",
      "type": "string | { from: string; to: string }",
      "description": "填充颜色，或从左到右的线性渐变；显式颜色优先于状态色。圆环渐变沿画布方向而非圆周方向。",
      "default": "普通为 #7d9c84；异常为 #b6403b"
    },
    {
      "name": "trackColor",
      "type": "string",
      "description": "未填充轨道的 CSS 颜色；默认 #efefed，可通过 --mt-progress-track 主题变量覆盖。"
    },
    {
      "name": "success",
      "type": "{ value: number; color?: string }",
      "description": "成功分段；value 是总量的百分比，限制在 0 到当前进度之间。color 默认 #548164。"
    },
    {
      "name": "steps",
      "type": "number | { count: number; gap?: number }",
      "description": "将进度显示为完整步骤，填充数量为 Math.round(value / 100 * count)。count 向下取整并限制到 0–1000，0 或非有限值关闭步骤。gap 单位为 px，默认 2、限制 0–100；圆环会按直径换算，间隔过大时会收窄以保留步骤。"
    },
    {
      "name": "gapDegree",
      "type": "number",
      "description": "仅 dashboard：缺口角度，限制 0–295；0 为完整圆环，非有限值回退到 75。",
      "default": "75"
    },
    {
      "name": "gapPosition",
      "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
      "description": "仅 dashboard：缺口方向。",
      "default": "bottom"
    },
    {
      "name": "className / style",
      "type": "string / CSSProperties",
      "description": "应用到根元素；线性宽度默认 100%，圆形可通过 size 设置直径。"
    },
    {
      "name": "HTML div attributes",
      "type": "React.HTMLAttributes<HTMLDivElement>（不含 children / color）",
      "description": "支持 id、data-*、aria-label、aria-labelledby 和 aria-valuetext 等属性。组件固定提供 progressbar 角色及归一化后的 0–100 数值。"
    }
  ],
  "notes": [
    "默认渲染 5px 紧凑进度条；使用 format 自定义显示文案时，建议同步设置 label 与 aria-valuetext 方便读屏理解。",
    "success 分段展示在总进度 value 之内；active 流动动画仅作用于连续线性进度。",
  ]
},
  {
    name: "PropertyList",
    description: "基于语义 dl 的键值对属性列表容器，用于展示对象元信息。",
    importNames: ["PropertyList", "PropertyItem"],
    code: 'import { PropertyList, PropertyItem } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <PropertyList><PropertyItem label="类型">文档</PropertyItem><PropertyItem label="状态">进行中</PropertyItem></PropertyList>\n  );\n}',
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
    ],
    notes: [
      "使用原生定义列表语义（dl / dt / dd），适合文档详情、侧栏元信息与摘要面板。",
    ],
  },
  {
    name: "PropertyItem",
    sidebarParent: "PropertyList",
    sidebarSection: "property-item",
    description: "PropertyList 中的单条属性行，左侧显示属性名，右侧展示文本或任意组件。",
    importNames: ["PropertyItem", "PropertyList"],
    code: 'import { PropertyItem, PropertyList } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <PropertyList><PropertyItem label="负责人">张三</PropertyItem></PropertyList>\n  );\n}',
    props: [
      {
        name: "label",
        type: "ReactNode",
        description: "必填；属性名。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
    ],
    notes: [
      "应放在 PropertyList 内使用；如需行内编辑，可在 children 中直接组合输入框或选择器。",
    ],
  },
  {
    name: "Dialog",
    description: "聚焦当前任务的模态对话框，支持标题、说明、自定义底部操作与关闭行为控制。弹窗和遮罩淡入淡出，不改变焦点或弹窗位置。",
    importNames: ["Dialog", "Button"],
    code: 'import { Dialog, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Dialog modal={true} title="文档信息" description="编辑当前文档的说明" trigger={<Button>打开 Dialog</Button>}><p>这里是内容区域。</p></Dialog>\n  );\n}',
    props: [
      { name: "modal", type: "boolean", default: "true", description: "默认 true，点击外部不关闭；false 点击外部关闭。仅控制外部关闭，不影响焦点陷阱、遮罩、滚动锁定、Escape 或关闭按钮。" },
      {
        name: "title",
        type: "ReactNode",
        description: "对话框标题；传 null 隐藏可见标题，仍保留默认无障碍名称。",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "说明文本。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description: "可选触发器；也可用 open 受控打开。",
      },
      {
        name: "footer",
        type: "ReactNode",
        description: "可选页脚操作区，分隔线上下独立布局；按钮上下内边距均为 8px。",
      },
      {
        name: "className",
        type: "string",
        description: "附加面板样式类。",
      },
      {
        name: "open",
        type: "boolean",
        description: "受控开关。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "非受控初始开关。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "开关变化回调。",
      },
    ],
    notes: [
      "默认 modal={true}（点击遮罩外部不关闭），设为 false 允许点击外部关闭；两种模式均保留遮罩、焦点锁定、Escape 关闭与关闭后焦点恢复。",
      "复杂表单或异步提交流程可通过 open / onOpenChange 受控管理。",
    ],
  },
  {
    name: "Drawer",
    description: "从页面四边滑入的抽屉面板，支持尺寸调节、嵌套推移、遮罩配置、就地渲染和独立滚动正文。",
    importNames: ["Drawer", "Button"],
    code: 'import { Drawer, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Drawer title="项目属性" placement="right" size="md" resizable trigger={<Button>查看详情</Button>}><p>这里是正文。</p></Drawer>;\n}',
    props: [
      { name: "placement", type: '"top" | "right" | "bottom" | "left"', default: "right", description: "打开方向；触屏可向同一侧滑动关闭。" },
      { name: "size", type: '"sm" | "md" | "lg" | number | string', default: "md", description: "预设为 256 / 378 / 736px，或使用像素数字和 CSS 长度。左右为宽度，上下为高度，受容器尺寸约束。" },
      { name: "resizable", type: "boolean | DrawerResizeOptions", default: "false", description: "拖动靠内容侧边缘调整尺寸；配置 min、max、onResizeStart、onResize(size)、onResizeEnd。键盘方向键、Shift 和 Home/End 也可用。" },
      { name: "title / description / children", type: "ReactNode", description: "标题、说明和可滚动正文。无标题时仍提供本地化对话框名称。" },
      { name: "extra / footer / trigger", type: "ReactNode / ReactNode / ReactElement", description: "标题栏末尾操作、独立页脚与可选触发器；也可完全受控打开。" },
      { name: "open / defaultOpen / onOpenChange", type: "boolean / boolean / (open, details) => void", description: "受控、初始状态和开关请求。details.reason 指明触发器、遮罩、Escape、按钮或触屏手势等原因，可通过 details.cancel() 取消。" },
      { name: "onClose / onOpenChangeComplete", type: "(details) => void / (open: boolean) => void", description: "接受关闭请求后通知，或在打开/关闭过渡完成后通知。" },
      { name: "mask", type: "boolean | { enabled?: boolean; blur?: boolean; dismissible?: boolean }", default: "true", description: "控制遮罩显示、模糊和外部点击关闭。默认点击外部关闭；关闭遮罩时默认不拦截页面操作。" },
      { name: "closeButton / keyboard", type: 'boolean | { icon?: ReactNode; disabled?: boolean; position?: "start" | "end"; label?: string } / boolean', default: "true / true", description: "设置关闭按钮、两侧位置（默认 end）及 Escape 关闭。隐藏按钮不影响其他已启用的关闭方式。" },
      { name: "modal / initialFocus / finalFocus", type: 'boolean | "trap-focus" / boolean | ref | callback / boolean | ref | callback', description: "遮罩默认开启焦点限制和页面滚动锁；无遮罩默认非模态。可单独限制焦点或指定打开和关闭后的焦点。" },
      { name: "container", type: "HTMLElement | ShadowRoot | ref | false", description: "默认挂载到页面；指定容器或传 false 就地渲染。局部容器应设为 position: relative，并提供可用尺寸。" },
      { name: "unmountOnClose / forceRender / loading", type: "boolean / boolean / boolean", description: "关闭后卸载、首次打开前预渲染、正文骨架。默认保持 mtone 原有的关闭卸载行为，设 unmountOnClose={false} 可保留正文状态。" },
      { name: "push / zIndex", type: "boolean | { distance?: number | string } / number", description: "子抽屉打开时父抽屉向内推移，默认 180px 并随容器限制；可关闭。嵌套默认自动叠高。" },
      { name: "className / style / classNames / styles", type: "string / CSSProperties / slot map 或回调 / slot map 或回调", description: "面板样式及 root、mask、viewport、panel、header、title、description、extra、body、footer、resizeHandle、close 部位；回调接收 placement 和 open。" },
      { name: "renderPanel", type: "(content: ReactNode) => ReactNode", description: "包装面板内部结构；请保留传入节点，以保留标题、关闭键和辅助技术语义。" },
    ],
    notes: [
      "正文独立滚动，顶栏与页脚保持可见；页脚的提交按钮可通过原生 form 属性提交正文表单。",
      "新 API 不提供已弃用的 width、height、maskClosable 等别名；统一使用 size 和 mask 配置。容器用元素或 ref，不用全局 CSS 选择器。",
    ],
  },
  {
    name: "ActionBar",
    description: "在选中文档、列表或表格项时，显示停靠在视口或指定区域边缘的非模态批量操作浮栏。",
    importNames: ["ActionBar"],
    code: 'import { ActionBar, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() { return <ActionBar open aria-label="文档批量操作"><span>已选 2 项</span><ActionBar.Divider /><Button>归档</Button></ActionBar>; }',
    props: [
      { name: "open / onClose", type: "boolean / () => void", description: "受控可见性；关闭按钮和可选的 Escape 仅请求关闭，应用自己更新 open 或清空选中项。" },
      { name: "children / aria-label", type: "ReactNode / string", default: "aria-label 随 locale", description: "任意内容；根节点默认为 group，可用 aria-label 或 aria-labelledby 描述操作对象。" },
      { name: "placement / offset", type: "left | center | right / number | string | ActionBarOffset", default: "center / 32px", description: "默认停靠底部，间距为 32px。简写设置底部间距；对象可指定上、下、左、右偏移（数字单位 px），top、left 优先于相对边。" },
      { name: "positionWithin", type: "viewport | container", default: "viewport", description: "container 模式相对于最近的定位祖先（例如 position: relative）。不传 container 时原处渲染；需要门户时可传入带定位的挂载容器。" },
      { name: "width", type: "fit | fill", default: "fit", description: "fit 随内容收缩，fill 铺满定位范围内扣除两侧间距后的可用宽度，内容仍可换行。" },
      { name: "closeOnEscape", type: "boolean", default: "false", description: "启用未被其它控件处理的 Escape 关闭，在多个开启此项的操作栏中优先关闭层级最高的一个。" },
      { name: "withBorder / radius / shadow", type: "boolean / CSSProperties['borderRadius'] / CSSProperties['boxShadow']", default: "true / 主题 / 主题", description: "独立定制浮栏边框、圆角、投影，支持 CSS 值。" },
      { name: "transition", type: "ActionBarMotion | ActionBarTransition", default: "pop / 200ms", description: "支持 pop、slide、fade、none，可分别设置入退场时长、缓动、变换中心及隐藏态透明度与变换。" },
      { name: "keepMounted / keepMountedMode", type: "boolean / activity | display-none", default: "false / activity", description: "默认退场后卸载。启用后保留子项状态；activity 暂停隐藏子项 Effect，display-none 则保持 Effect。" },
      { name: "withinPortal / container / zIndex", type: "boolean / HTMLElement | ShadowRoot | RefObject / number", default: "true / 视口模式使用 body / 1050", description: "container 指定门户挂载目标，不单独改变定位范围；withinPortal=false 时在原处渲染。门户保持主题作用域，可调整层级。" },
      { name: "classNames / styles", type: "Partial<Record<ActionBarPart, string / CSSProperties>>", description: "可分别覆盖 root、divider、closeButton 部位；也支持根节点 className、style 与 ref。" },
      { name: "ActionBar.Divider / ActionBar.CloseButton", type: "DividerProps / ButtonProps", description: "分别复用竖向 Divider 与图标 Button；关闭按钮的 onClick 可通过 preventDefault 取消默认的关闭请求。" },
    ],
    notes: [
      "操作栏不包含选择状态，也不阻止操作页面其他区域。头部的常驻搜索或筛选控件请使用 Toolbar。",
      "只用图标作为操作时，应为按钮提供 aria-label；可搭配 Tooltip 给出可见说明。",
      "退场时操作栏立即停止响应指针与键盘，然后按配置卸载或隐藏。页面其他位置仍可操作。",
    ],
  },
  {
    name: "FloatingWindow",
    description: "可拖动位置、调整尺寸并最小化为角落图标的非模态浮动窗口。",
    importNames: ["FloatingWindow"],
    code: 'import { Button, FloatingWindow } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <FloatingWindow title="任务速记" trigger={<Button>打开窗口</Button>} initialSize={{ width: 360, height: 235 }}><p>整理本周的任务。</p></FloatingWindow>;\n}',
    props: [
      { name: "storageKey", type: "string", description: "可选。记住拖动或调整后的窗口位置和尺寸，重新打开时按当前视口校正。不记住打开和最小化状态。" },
      { name: "title", type: "ReactNode", description: "窗口标题，用于对话框的可访问名称。" },
      { name: "trigger", type: "ReactElement | string", description: "可选打开或恢复按钮；自定义组件需转发 ref 与触发属性。" },
      { name: "open / defaultOpen / onOpenChange", type: "boolean / boolean / (open: boolean) => void", description: "受控显示状态、非受控初始状态和显示状态回调。" },
      { name: "initialPosition", type: "{ left: number; top: number }", description: "窗口的初始视口坐标，单位 px；省略时居中。" },
      { name: "initialSize", type: "{ width: number; height: number }", default: "440 × 320", description: "窗口的初始宽高，单位 px；拖动和缩放不要求受控。" },
      { name: "minWidth / minHeight / maxWidth / maxHeight", type: "number", description: "可选尺寸限制，单位 px。默认最小 220 × 140；尺寸仍受视口约束。" },
      { name: "draggable / resizable / minimizable", type: "boolean", default: "true", description: "分别启用标题栏拖动、右下角缩放和最小化。" },
      { name: "minimizedIcon", type: "ReactNode", description: "可替换右下角恢复按钮的装饰图标。" },
      { name: "zIndex", type: "number", default: "1150", description: "按应用布局需要覆盖窗口层叠顺序。" },
      { name: "children", type: "ReactNode", description: "窗口正文；高度不足时可在窗口内滚动。" },
    ],
    notes: [
      "非模态设计：无遮罩、不锁定背景操作，按 Escape 或点击外部不会关闭（需要阻止背景操作请使用 Dialog）。",
      "支持拖动标题栏移动、拖动右下角缩放，也可聚焦控制按钮后用方向键微调（每步 8px，按住 Shift 为 24px），位置始终约束在视口内。",
      "最小化后点击角落恢复图标会保留窗口位置、尺寸与内部状态；关闭窗口则会卸载内容并恢复焦点。",
    ],
  },
  {
    name: "ConfirmDialog",
    description: "面向删除等重要或危险操作的模态确认框，支持等待异步 onConfirm 完成。弹窗和遮罩淡入淡出。",
    importNames: ["ConfirmDialog", "Button"],
    code: 'import { ConfirmDialog, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <ConfirmDialog title="移除文档？" description="这是演示，不会删除任何文件。" danger trigger={<Button tone="danger">移除文档</Button>} onConfirm={async () => { console.log("confirmed"); }} />\n  );\n}',
    props: [
      {
        name: "title",
        type: "ReactNode",
        description: "必填；对话框标题。",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "说明文本。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description: "可选触发器；也可用 open 受控打开。",
      },
      {
        name: "open",
        type: "boolean",
        description: "受控开关。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "非受控初始开关。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "开关变化回调。",
      },
      {
        name: "onConfirm",
        type: "() => void | Promise<void>",
        description: "确认操作；成功后关闭，抛错时保持打开并提示重试。",
      },
      {
        name: "confirmText / cancelText",
        type: "string",
        description: "确认和取消按钮文案。",
      },
      {
        name: "danger",
        type: "boolean",
        description: "危险确认按钮样式。",
      },
    ],
    notes: [
      "onConfirm 返回 Promise 时自动进入处理中状态并禁用按钮，避免重复提交；操作完成后自动关闭。",
    ],
  },
  {
    name: "Alert",
    description: "页面内联提示，支持主题状态、两种外观、横幅、自定义图标与操作、平滑关闭和 React 错误边界。",
    importNames: ["Alert"],
    code: 'import { Alert } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <Alert tone="success" title="已保存" description="你的更改已保存。" closable />;\n}',
    props: [
      { name: "tone", type: '"info" | "success" | "warning" | "error"', description: "提示状态。横幅未指定状态时使用 warning。", default: "info / warning（横幅）" },
      { name: "variant", type: '"outlined" | "filled"', description: "浅色描边或无可见边框的填充外观。", default: "outlined" },
      { name: "banner", type: "boolean", description: "横幅铺满可用宽度，取消圆角与左右描边。", default: "false" },
      { name: "title", type: "ReactNode", description: "标题，支持长文本折行。" },
      { name: "titleAlign", type: '"start" | "center" | "end"', description: "标题在正文列内的对齐方式。", default: "start" },
      { name: "description / children", type: "ReactNode", description: "提示正文；同时提供时 description 优先。图标对齐标题首行，无标题则对齐正文首行。" },
      { name: "showIcon / icon", type: "boolean / ReactNode", description: "默认显示状态图标；传入 icon 替换，showIcon={false} 可关闭。", default: "true / 状态图标" },
      { name: "action", type: "ReactNode", description: "右侧操作内容，与关闭按钮独立。" },
      { name: "closable", type: "boolean | AlertCloseOptions", description: "开启自动关闭。对象支持 closeIcon（图标或文字）、disabled、aria-*、onClose(event) 和动画结束并移除后的 afterClose()；在 onClose 中调用 preventDefault() 可取消。" },
      { name: "onClose", type: "() => void", description: "已有应用控制用法：未传 closable 时提供按钮，应用负责移除；新用法请使用 closable。" },
      { name: "classNames / styles", type: "AlertSlotConfig<string> / AlertSlotConfig<CSSProperties>", description: "可给 root、icon、container、title、description、action、close 指定对象样式，或按解析后的状态计算。" },
      { name: "Alert.ErrorBoundary", type: "AlertErrorBoundaryProps", description: "捕获子树渲染错误。支持 title、description、onError(error, info)、resetKey、showErrorDetails；默认不公开堆栈。" },
    ],
    notes: [
      "error 使用 role=alert，其他状态使用 role=status；可传 role 覆盖。mtone 保留默认状态图标，不沿用 Ant Design 默认隐藏图标的约定。",
      "使用 MtoneProvider 的 alert={{ icons: { info: ... }, closeIcon, showIcon, variant }} 为子树配置默认值；实例值优先。",
      "可通过 --mt-alert-radius、--mt-alert-padding、--mt-alert-line-height 及主题状态令牌定制；循环横幅组合 Carousel，不重复实现自动播放。",
      "ErrorBoundary 捕获子树渲染错误，不拦截异步请求或点击事件本身；只有显式开启 showErrorDetails 时才会展示异常文本及堆栈。",
    ],
  },
  {
    name: "GlobalNotice",
    description: "持续可见的全局顶部警示横幅，可独立使用或嵌入 AdminLayout 的 notice 插槽跨页面展示。",
    importNames: ["GlobalNotice"],
    code: `import { GlobalNotice } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <GlobalNotice title="管理员模式" actionLabel="退出管理模式" onAction={() => {/* 由应用处理 */}}>
    完成管理操作后请退出。
  </GlobalNotice>;
}`,
    props: [
      { name: "title", type: "ReactNode", description: "必填；简短通知标题。" },
      { name: "children", type: "ReactNode", description: "可选详情；窄屏可自然换行。" },
      { name: "icon", type: "ReactNode | false", description: "默认显示装饰性警示图标。设为 false 隐藏图标。" },
      { name: "onAction", type: "() => void", description: "提供时渲染操作按钮；操作请求、关闭与持久状态由应用负责。" },
      { name: "actionLabel", type: "string", description: "可选可见操作文字；没有文字时显示本地化无障碍名称的关闭按钮。" },
      { name: "actionRef", type: "Ref<HTMLButtonElement>", description: "操作按钮引用，便于错误后返回重试按钮。" },
      { name: "loading", type: "boolean", default: "false", description: "显示加载图标并禁用按钮。异步处理建议应用另外设置立即生效的请求锁。" },
      { name: "error", type: "ReactNode", description: "可选操作失败反馈，以警报语义公布；应用决定何时清除。" },
      { name: "原生 div 属性和 ref", type: "HTMLAttributes<HTMLDivElement>", description: "支持 className、style 与 DOM 属性，title 使用通知标题。" },
    ],
    notes: [
      "用于需要持续提醒的全局状态（局部静态提示请使用 Alert）；不会自动关闭，移除通知后应由应用将焦点恢复至合理控件。",
    ],
  },
  {
    name: "Empty",
    description: "数据为空或无搜索结果时的占位引导组件，支持标题、说明与下一步操作按钮。",
    importNames: ["Empty", "Button"],
    code: 'import { Empty, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Empty title="暂无文档" description="创建第一份文档开始记录。" action={<Button>新建文档</Button>} />\n  );\n}',
    props: [
      {
        name: "title",
        type: "ReactNode",
        description: "标题，默认按语言显示暂无内容。",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "补充说明。",
      },
      {
        name: "action",
        type: "ReactNode",
        description: "可选操作入口。",
      },
    ],
    notes: [],
  },
  {
    name: "Skeleton",
    description: "内容加载期间用于稳定页面布局的轻量骨架占位块。",
    importNames: ["Skeleton"],
    code: 'import { Skeleton } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Skeleton style={{width:240,height:16}} />\n  );\n}',
    props: [
      {
        name: "原生属性",
        type: "HTMLAttributes",
        description:
          "支持对应元素的 className、style 与适用的 DOM 属性；以 TypeScript 定义为准。",
      },
    ],
    notes: [
      "默认标记 aria-hidden；真实加载状态请通过可读文案或 Spinner 向辅助技术说明。",
    ],
  },
  {
    name: "Spin",
    description: "加载反馈：独立指示、局部遮罩和全屏遮罩，支持延迟、自定义指示器与进度环。",
    importNames: ["Spin"],
    code: "import { Spin } from \"@bixlab/mtone\";\nimport \"@bixlab/mtone/styles.css\";\n\nexport default function Demo() {\n  return <Spin description=\"正在加载…\" />;\n}",
    props: [
      {"name": "spinning", "type": "boolean", "description": "控制加载状态；关闭后立即隐藏反馈。", "default": "true"},
      {"name": "size", "type": "\"sm\" | \"md\" | \"lg\"", "description": "加载图标尺寸（14 / 20 / 32 px）。", "default": "md"},
      {"name": "delay", "type": "number", "description": "显示反馈前的延迟（毫秒）；延迟内完成则不显示。", "default": "0"},
      {"name": "description", "type": "ReactNode", "description": "显示在图标下方的说明，独立、局部和全屏模式均可使用。"},
      {"name": "children", "type": "ReactNode", "description": "传入内容即进入局部加载模式，覆盖层不改变内容尺寸。"},
      {"name": "fullscreen", "type": "boolean", "description": "通过 Portal 显示全屏遮罩和状态。", "default": "false"},
      {"name": "percent", "type": "number | \"auto\"", "description": "显示进度环；数字限制在 0–100，auto 循环显示且不虚报完成百分比。"},
      {"name": "indicator", "type": "ReactNode", "description": "覆盖当前指示图形；传 null 隐藏图形，保留文字和无障碍语义。"},
      {"name": "Spin.Provider indicator", "type": "ReactNode", "description": "为子树配置默认图形；可以在应用根部包裹，也可以嵌套覆写。"},
      {"name": "blockInteraction", "type": "boolean", "description": "局部模式阻止鼠标和键盘操作；全屏遮罩拦截指针。关闭后仍显示加载反馈。", "default": "true"},
      {"name": "label", "type": "string", "description": "读屏名称。优先使用 aria-label，其次使用 label 或纯文本 description。"},
      {"name": "classNames / styles", "type": "Partial<Record<SpinSlot, …>> | (state: SpinState) => …", "description": "自定义 root、container、backdrop、feedback、indicator、description 部位；回调接收 mode、size、spinning、percent。"},
    ],
    notes: [
      "局部内容在加载开始时标记 aria-busy；延迟结束后，默认通过 inert 阻止 children 的鼠标与键盘操作。全屏遮罩拦截页面指针，但仅传入 children 的区域会被设为 inert；不会自动锁定其余页面焦点或全局快捷键。",
      "已有 Spinner 保持轻量、行内、无阻塞；已有 LoadingOverlay 保持独立遮罩接口。",
    ],
  },
  {
    name: "Spinner",
    description: "带无障碍状态语义的紧凑加载旋转图标。",
    importNames: ["Spinner"],
    code: 'import { Spinner } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Spinner label="正在加载文档" />\n  );\n}',
    props: [
      {
        name: "label",
        type: "string",
        description: "可访问加载描述。",
        default: "Loading",
      },
    ],
    notes: [
      "本身不阻塞周边元素交互；需要阻止局部操作时请使用 LoadingOverlay 或禁用对应按钮。",
    ],
  },
  {
    name: "Upload",
    description: "文件上传控件，支持点击选择、自定义拖拽区、上传进度、取消与失败重试。",
    importNames: ["Upload"],
    code: 'import { Upload } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <Upload accept=".txt,.md" maxSize={1024 * 1024} upload={async (_file, {signal, onProgress}) => {\n      // 仅演示：不会发送文件到服务器\n      if (signal.aborted) throw new DOMException("Aborted", "AbortError");\n      onProgress(100);\n    }}>模拟上传：文件不会发送到服务器。</Upload>\n  );\n}',
    props: [
      {
        name: "upload",
        type: "(file: File, context: UploadContext) => Promise<unknown>",
        description: "必填；context 包含 signal 和 onProgress(percent)。",
      },
      {
        name: "accept",
        type: "string",
        description: "扩展名或 MIME 类型筛选，例如 .pdf,image/*。",
      },
      {
        name: "maxSize",
        type: "number",
        description: "最大文件字节数。",
      },
      {
        name: "multiple",
        type: "boolean",
        description: "允许多文件选择。",
        default: "true",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "禁用选择和拖拽。",
      },
      {
        name: "onChange",
        type: "(files: UploadFile[]) => void",
        description: "文件状态列表变化。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "className",
        type: "string",
        description: "附加样式类。",
      },
    ],
    notes: [
      "实际文件上传需由应用通过 upload 回调接入后端服务，并在回调中使用 AbortSignal 响应取消、调用 onProgress(0–100) 上报进度。",
      "accept 与 maxSize 仅提供客户端前置校验，服务端仍须独立验证文件类型、大小与权限。",
    ],
  },
  {
    name: "ToastProvider",
    description: "全局轻提示通知上下文，配合 useToast 支持多状态、多位置弹出、动态更新与 Promise 跟踪。通知轻滑淡入、原位淡出。",
    importNames: ["ToastProvider", "Button", "useToast"],
    code: 'import { ToastProvider, Button, useToast } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nfunction Action() {\n  const toast = useToast();\n  return <Button onClick={() => toast.success({\n    title: "更改已保存",\n    body: "文档已同步，可以继续编辑。",\n    position: "top-right",\n  })}>显示成功通知</Button>;\n}\n\nexport default function Demo() {\n  return <ToastProvider position="bottom-right" timeout={5000} limit={3}>\n    <Action />\n  </ToastProvider>;\n}',
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "Provider 包裹的应用内容；不是单条通知正文。",
      },
      {
        name: "position",
        type: "ToastPosition",
        default: "bottom-right",
        description: "Provider 默认位置，单条通知可覆盖。",
      },
      {
        name: "timeout",
        type: "number",
        default: "5000",
        description: "默认自动关闭毫秒数；0 表示持续显示直到关闭。",
      },
      {
        name: "limit",
        type: "number",
        default: "3",
        description:
          "所有位置共用的可见通知上限；新通知优先，超出上限的旧通知隐藏。",
      },
      {
        name: "useToast().add(options)",
        type: "(options: ToastOptions) => string",
        description: "添加通知并返回 id；已有相同 id 时更新。",
      },
      {
        name: "options.type",
        type: '"success" | "error" | "info" | string',
        default: "info",
        description:
          "成功、失败和普通通知预设，各有图标和风格；未知类型按普通通知显示。",
      },
      {
        name: "options.title / body",
        type: "ReactNode",
        description: "标题和正文，无需提供自定义 children。",
      },
      {
        name: "options.description",
        type: "ReactNode",
        description: "保留旧正文字段；body 提供时优先于 description。",
      },
      {
        name: "options.position",
        type: '"top-right" | "bottom-right" | "top-left" | "bottom-left" | "top-center" | "bottom-center" | "center" | "center-top"',
        description: "覆盖此条通知的位置；center-top 位于视口上方约 25% 处。",
      },
      {
        name: "options.children",
        type: "ReactNode",
        description: "可选自定义正文，用于更复杂的通知内容。",
      },
      {
        name: "options.timeout / priority",
        type: 'number / "low" | "high"',
        description:
          "单条超时和播报优先级。默认礼貌播报；仅紧急通知使用 high。",
      },
      {
        name: "options.actionProps",
        type: "ButtonHTMLAttributes",
        description: "可选操作按钮属性，含 children、onClick 等。",
      },
      {
        name: "useToast().success / error / info",
        type: "(options: ToastOptions) => string",
        description:
          "预设类型快捷方法，接受同样的 title、body、position 等选项。",
      },
      {
        name: "useToast().update(id, options)",
        type: "(id, options | (previous) => options) => void",
        description: "更新已有通知的正文、类型和位置；保留未修改的选项。",
      },
      {
        name: "useToast().close(id?)",
        type: "(id?: string) => void",
        description: "关闭指定通知；省略 id 关闭全部。",
      },
      {
        name: "useToast().promise(promise, options)",
        type: "Promise<Value>",
        description:
          "保留异步通知 API，以 loading、success、error 配置各阶段；支持标题正文与预设选项。",
      },
    ],
    notes: [
      "须在 ToastProvider 子树内调用 useToast()，建议将 ToastProvider 放在 MtoneProvider 内部以继承主题。",
      "所有位置共享同一通知队列与 limit 上限；center 与 center-top 仍为非模态提示，不会阻断页面操作。",
      "提示采用轻浮层阴影，不使用模态遮罩；仍可用 --mt-toast-shadow 覆盖阴影颜色。",
      "设 timeout: 0 的常驻通知请提供关闭或操作按钮；不要仅依赖颜色表达状态。",
    ],
  },
  {
    name: "ThemeModeSwitch",
    description: "受控的浅色、深色和跟随系统三态切换，不读写偏好存储。",
    importNames: ["ThemeModeSwitch", "MtoneProvider"],
    code: `import { useState } from "react";
import { MtoneProvider, ThemeModeSwitch, type MtoneTheme } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [mode, setMode] = useState<MtoneTheme>("system");
  return (
    <MtoneProvider theme={mode}>
      <ThemeModeSwitch value={mode} onValueChange={setMode} />
    </MtoneProvider>
  );
}`,
    props: [
      { name: "value", type: '"light" | "dark" | "system"', description: "必填，应用当前使用的明暗模式。" },
      { name: "onValueChange", type: "(value: MtoneTheme) => void", description: "必填；请求切换时触发。应用负责更新 value 和主题，也可自行保存偏好。" },
      { name: "label", type: "string", description: "可访问组名，默认由 MtoneProvider 的界面语言决定。" },
      { name: "disabled", type: "boolean", default: "false", description: "禁用交互；继承 Fieldset 禁用状态。" },
      { name: "animated", type: "boolean", default: "true", description: "默认使用 RadioGroup 的滑动高亮；设为 false 可关闭。" },
      { name: "className", type: "string", description: "附加到组容器的样式类。" },
    ],
    notes: ["组件不读取或写入 localStorage，不会自行修改 MtoneProvider。Tab 聚焦当前模式，方向键切换。"],
  },
  {
    name: "MtoneProvider",
    description: "应用级配置上下文，统一设置明暗主题、主题预设（澄蓝 / 原调 / 自定义）、界面语言与 CSS 变量。",
    importNames: ["MtoneProvider", "mtoneAzureTheme", "mtoneOriginalTheme", "Button"],
    code: 'import { MtoneProvider, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <MtoneProvider locale="zh" theme="system" tokens={{"--mt-primary":"#446c52"}}><Button variant="solid">保存</Button></MtoneProvider>\n  );\n}',
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "locale",
        type: '"zh" | "en"',
        description: "内置控件文案语言。",
        default: "zh",
      },
      {
        name: "theme",
        type: 'MtoneTheme ("light" | "dark" | "system")',
        description: "浅色、深色或实时跟随设备设置；省略时继承上层主题。",
        default: "最外层为 light",
      },
      {
        name: "themePreset",
        type: "MtoneThemePreset",
        description: "独立于明暗模式的设计预设。显式传入 mtoneOriginalTheme 可切回原调。",
        default: "继承上层；最外层为 mtoneAzureTheme（澄蓝）",
      },
      {
        name: "tokens",
        type: "Tokens",
        description:
          "CSS 自定义属性与 CSSProperties。组件默认字色由 --mt-fg-text 控制；--mt-text 只供应用正文显式读取。可覆盖 --mt-fg-secondary、--mt-muted、--mt-fg-disabled 等语义色。",
      },
      {
        name: "alert",
        type: "AlertDefaults",
        description: "配置子树内 Alert 的状态图标、关闭图标及 showIcon / variant 默认值；实例可覆写。",
      },
    ],
    notes: [
      "默认采用浅色「澄蓝」主题与中文界面；传入 theme=\"system\" 可实时跟随操作系统明暗模式。",
      "组件库内置预编译 CSS，无需宿主配置 Tailwind；弹窗与下拉浮层会自动继承所在 Provider 的主题上下文。",
      "主题通过 CSS 变量生效（非 Shadow DOM 隔离）；浮层默认 z-index 为 1200–1300。",
    ],
  },
  {
    name: "MtoneScope",
    description: "在页面局部区域覆盖明暗模式或主题预设的作用域容器，内部浮层自动继承该作用域。",
    importNames: ["MtoneScope", "MtoneProvider", "Button"],
    code: 'import { MtoneScope, MtoneProvider, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <MtoneProvider tokens={{"--mt-primary":"#446c52"}}><MtoneScope theme="dark"><Button variant="solid">主题作用域</Button></MtoneScope></MtoneProvider>\n  );\n}',
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "theme",
        type: 'MtoneTheme ("light" | "dark" | "system")',
        description: "仅覆盖此作用域及其浮层的颜色模式。",
        default: "继承上层主题",
      },
      {
        name: "themePreset",
        type: "MtoneThemePreset",
        description: "覆盖当前区域及其浮层的设计预设，例如 mtoneOriginalTheme。",
        default: "继承上层；最外层为 mtoneAzureTheme",
      },
      {
        name: "原生属性",
        type: "HTMLAttributes",
        description:
          "支持对应元素的 className、style 与适用的 DOM 属性；以 TypeScript 定义为准。",
      },
    ],
    notes: [
      "适合在浅色页面中嵌入深色预览区或局部换肤；未显式覆盖的语言与主题变量仍自动继承外层 MtoneProvider。",
    ],
  },
  {
    name: "ShortcutsProvider",
    description: "全局键盘快捷键管理方案，配合 useShortcut 绑定操作、ShortcutScope 控制作用域优先级、formatShortcut 生成平台按键标签。",
    importNames: ["ShortcutsProvider", "ShortcutScope", "useShortcut", "formatShortcut"],
    code: `import { Button, ShortcutsProvider, useShortcut, formatShortcut } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const shortcut = "Shift+F2";

function Search({ onOpen }: { onOpen: () => void }) {
  useShortcut(shortcut, onOpen);
  return (
    <Button onClick={onOpen} rightSection={<kbd>{formatShortcut(shortcut)}</kbd>}>
      打开搜索
    </Button>
  );
}

export default function Demo() {
  return <ShortcutsProvider><Search onOpen={() => console.log("打开搜索")} /></ShortcutsProvider>;
}`,
    props: [
      { name: "ShortcutsProvider.children", type: "ReactNode", description: "包裹需要注册快捷键的应用树；推荐每个应用使用一个根 Provider。嵌套 Provider 复用同一个监听。" },
      { name: "ShortcutScope.children", type: "ReactNode", description: "定义快捷键的作用域，可嵌套；仅影响作用域内注册的动作。" },
      { name: "ShortcutScope.active", type: "boolean", default: "true", description: "设为 false 时暂停此作用域及其后代的快捷键。" },
      { name: "ShortcutScope.priority", type: "number", default: "0", description: "多个有效作用域匹配同一快捷键时，优先级较高者优先；同级优先最深的作用域。" },
      { name: "useShortcut(shortcut, callback, options?)", type: "(shortcut: string | readonly string[] | false, callback: (event: KeyboardEvent) => void, options?: ShortcutOptions) => void", description: "在 Provider 内显式注册。字符串数组表示任选一组按键，不是按键序列；false 禁用。" },
      { name: "options.enabled", type: "boolean", default: "true", description: "控制当前快捷键是否启用。" },
      { name: "options.allowInInputs", type: "boolean", default: "false", description: "默认跳过 input、textarea、select 和可编辑内容；设为 true 才在其中响应。" },
      { name: "options.preventDefault", type: "boolean", default: "true", description: "命中后阻止浏览器的默认动作；设为 false 时保留默认动作。" },
      { name: "formatShortcut(shortcut, platform?)", type: "(shortcut: string, platform?: 'mac' | 'other') => string", description: "生成平台对应的显示文字，不注册事件。可指定平台给 SSR 或测试使用。" },
    ],
    notes: [
      "Mod+K 在 macOS 自动映射为 Meta+K，在其他平台映射为 Ctrl+K；也支持显式指定 Ctrl、Meta、Alt、Shift 组合键（不支持多步按键序列）。",
      "默认忽略输入框、中文输入法组合及长按重复事件；绑定快捷键时请同时保留可见的等价点击入口。",
      "同一作用域重复注册同一快捷键时会在开发环境提示；Menu 的 shortcut 仅作文案展示，可结合 formatShortcut 与 useShortcut 统一管理。",
    ],
  },
  {
    name: "AiChat",
    description: "AI 对话主容器，内置可滚动消息区、固定底部输入插槽与自动跟随最新消息能力。",
    importNames: ["AiChat"],
    code: 'import { AiChat, AiMessage } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiChat style={{ height: 180, width: "100%" }} aria-label="项目讨论">\n      <AiMessage from="user">下一步做什么？</AiMessage>\n      <AiMessage from="assistant">先把待确认事项列出来。</AiMessage>\n    </AiChat>\n  );\n}',
    props: [
      {
        name: "children / empty / footer",
        type: "ReactNode",
        description: "消息、空状态和底部区域。",
      },
      {
        name: "autoFollow",
        type: "boolean",
        description: "在阅读位置靠近底部时自动跟随消息；向上浏览时不强制跳回。",
        default: "true",
      },
      {
        name: "bottomThreshold",
        type: "number",
        description: "判断靠近底部的距离，单位 px。",
        default: "64",
      },
      {
        name: "scrollToBottomLabel",
        type: "string",
        description: "覆盖回到底部按钮的名称。",
      },
      {
        name: "className / style / aria-label",
        type: "HTMLAttributes<HTMLDivElement>",
        description: "设置对话高度、样式和可访问名称等。",
      },
    ],
    notes: [
      "为容器指定明确高度后消息区即可内部滚动。消息请求与流式状态由应用管理，消息正文不会在逐字更新时连续播报。",
    ],
    demoLabel: "对话容器",
  },
  {
    name: "AiMessage",
    description: "展示用户、助手或系统角色的消息气泡，支持流式生成态、附件与操作按钮。",
    importNames: ["AiMessage"],
    code: 'import { AiMessage, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiMessage\n      from="assistant"\n      status="streaming"\n      actions={<Button size="sm">复制（示例）</Button>}\n    >\n      正在整理记录。\n    </AiMessage>\n  );\n}',
    props: [
      {
        name: "from",
        type: '"user" | "assistant" | "system"',
        description: "必填；决定消息角色及默认显示名称。",
      },
      {
        name: "name / avatar / children / actions",
        type: "ReactNode",
        description: "自定义名称、头像、消息内容和操作。",
      },
      {
        name: "status / statusLabel",
        type: '"idle" | "streaming" | "error" / string',
        description: "消息状态与可覆盖的状态文字。",
        default: "idle",
      },
    ],
    notes: [
      "消息正文由调用方控制渲染，不会自动把纯字符串解析为 Markdown 或执行 HTML。",
      "读屏会提示生成状态变化。同一条消息从 streaming 切换到 idle 时提示生成已结束，切换到 error 时提示失败。statusLabel 用于可见状态文字。",
    ],
    demoLabel: "消息气泡",
    sidebarParent: "AiChat",
  },
  {
    name: "AiPromptInput",
    description: "对话输入框，集成 Enter 发送、Shift+Enter 换行、停止生成、附件选择与错误提示。",
    importNames: ["AiPromptInput"],
    code: 'import { useState } from "react";\nimport { AiPromptInput } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [text, setText] = useState("");\n  const [sent, setSent] = useState("");\n  return (\n    <div style={{ width: "100%" }}>\n      <AiPromptInput\n        aria-label="演示消息"\n        value={text}\n        onValueChange={setText}\n        onSubmit={(submission) => {\n          setSent(submission.text);\n          setText("");\n        }}\n      />\n      <p role="status">{sent}</p>\n    </div>\n  );\n}',
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description: "受控文本、初始文本及变化回调。",
      },
      {
        name: "onSubmit",
        type: "(submission: AiPromptSubmission) => void | Promise<void>",
        description:
          "必填；收到 text 和附件元数据。提交后的清空需要应用自行处理。",
      },
      {
        name: "status / onStop",
        type: "AiPromptStatus / () => void",
        description:
          "状态为 ready、submitted、streaming、error；忙碌时可发出停止请求。",
        default: "ready",
      },
      {
        name: "attachments / onFilesSelect / onAttachmentRemove",
        type: "readonly AiPromptAttachment[] / (files: File[]) => void / (id: string) => void",
        description: "附件由应用持有；选择文件和移除操作只回调。",
      },
      {
        name: "accept / multiple / disabled",
        type: "string / boolean / boolean",
        description: "文件类型、允许多选及禁用状态。",
        default: "— / true / false",
      },
      {
        name: "toolbar / error / placeholder",
        type: "ReactNode / ReactNode / string",
        description: "输入区的工具栏、错误提示和占位文本。",
      },
      {
        name: "submitLabel / stopLabel / attachmentLabel",
        type: "string",
        description: "自定义各按钮可访问名称。",
      },
    ],
    notes: [
      "输入法组合期间按 Enter 不会误发送；选择的附件文件会直接交给应用，不自动上传。",
    ],
    demoLabel: "输入与附件",
    sidebarParent: "AiChat",
  },
  {
    name: "AiSuggestion",
    description: "快捷建议提示词按钮，点击后将预设文本回传给应用用于填充或发送。",
    importNames: ["AiSuggestion"],
    code: 'import { useState } from "react";\nimport { AiSuggestion } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [text, setText] = useState("");\n  return (\n    <div>\n      <AiSuggestion prompt="整理项目要点" onSelect={setText}>\n        建议：整理项目\n      </AiSuggestion>\n      <p role="status">{text}</p>\n    </div>\n  );\n}',
    props: [
      {
        name: "prompt / onSelect",
        type: "string / (prompt: string) => void",
        description: "提示词及选中回调。",
      },
      {
        name: "children / ButtonProps",
        type: "ReactNode / ButtonProps",
        description: "可替换显示内容，其余按钮属性照常使用。",
      },
    ],
    notes: [
      "仅回传提示词文本，不会自动触发模型请求。",
    ],
    demoLabel: "建议提示词",
    sidebarParent: "AiChat",
  },
  {
    name: "AiModelSelector",
    description: "受控的模型与推理强度选择器，用于切换对话配置。",
    importNames: ["AiModelSelector"],
    code: 'import { useState } from "react";\nimport { AiModelSelector } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [model, setModel] = useState("fast");\n  const [effort, setEffort] = useState("normal");\n  return (\n    <AiModelSelector\n      models={[\n        { value: "fast", label: "快速（模拟）" },\n        { value: "review", label: "审阅（模拟）" },\n      ]}\n      value={model}\n      onValueChange={setModel}\n      efforts={[\n        { value: "normal", label: "常规" },\n        { value: "deep", label: "深入" },\n      ]}\n      effort={effort}\n      onEffortChange={setEffort}\n    />\n  );\n}',
    props: [
      {
        name: "models / value / onValueChange",
        type: "AiModelOption[] / string / (value: string) => void",
        description: "必填；由应用维护模型选项及选择。",
      },
      {
        name: "efforts / effort / onEffortChange",
        type: "AiModelOption[] / string / (value: string) => void",
        description: "可选推理强度；没有变化回调时该选择不可编辑。",
      },
      {
        name: "disabled / modelLabel / effortLabel",
        type: "boolean / string / string",
        description: "禁用选择器，或覆盖模型及推理强度的可访问名称。",
      },
    ],
    notes: [
      "展示的模型与推理强度列表完全由应用传入，组件本身不连接模型服务。",
    ],
    demoLabel: "模型与强度",
    sidebarParent: "AiChat",
  },
  {
    name: "AiPlan",
    description: "以可折叠步骤列表和完成进度展示多步任务计划。折叠内容平滑展开和收起。",
    importNames: ["AiPlan"],
    code: 'import { AiPlan } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiPlan\n      title="整理文档"\n      status="running"\n      items={[\n        { id: "read", title: "读取目录", status: "completed" },\n        { id: "write", title: "整理提纲", status: "running" },\n      ]}\n    />\n  );\n}',
    props: [
      {
        name: "items",
        type: "AiActivityStep[]",
        description: "必填；计划步骤及状态。",
      },
      {
        name: "title / statusLabel",
        type: "string",
        description: "可覆盖折叠标题和状态文字。",
      },
      {
        name: "status",
        type: "AiActivityStatus",
        description: "状态为 pending、running、completed、error、cancelled。",
        default: "pending",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "控制展开状态、指定初始展开状态或监听展开变化。",
      },
      {
        name: "children / 原生属性",
        type: "ReactNode / HTMLAttributes<HTMLDivElement>",
        description: "额外内容及根 div 属性。",
      },
    ],
    notes: [
      "默认展开，顶部进度统计基于 status=\"completed\" 的步骤数。",
    ],
    demoLabel: "执行计划",
  },
  {
    name: "AiReasoning",
    description: "可折叠的思考与说明展示面板，用于呈现应用提供的推理摘要。折叠内容平滑展开和收起。",
    importNames: ["AiReasoning"],
    code: 'import { AiReasoning } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiReasoning\n      defaultOpen\n      status="completed"\n      text="只比较发布时间和记录编号，结果仍需人工核对。"\n    />\n  );\n}',
    props: [
      {
        name: "text",
        type: "string",
        description: "必填；仅从调用方接收公开说明。",
      },
      {
        name: "title / statusLabel",
        type: "string",
        description: "可覆盖折叠标题和状态文字。",
      },
      {
        name: "status",
        type: "AiActivityStatus",
        description: "状态为 pending、running、completed、error、cancelled。",
        default: "pending",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "控制展开状态、指定初始展开状态或监听展开变化。",
      },
      {
        name: "children / 原生属性",
        type: "ReactNode / HTMLAttributes<HTMLDivElement>",
        description: "额外内容及根 div 属性。",
      },
    ],
    notes: [
      "默认收起，按纯文本呈现传入内容。",
    ],
    demoLabel: "公开说明",
    sidebarParent: "AiPlan",
  },
  {
    name: "AiTask",
    description: "展示单个任务的状态、过程摘要与可选子步骤明细。折叠内容平滑展开和收起。",
    importNames: ["AiTask"],
    code: 'import { AiTask } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiTask\n      title="核对版本"\n      defaultOpen\n      status="running"\n      steps={[\n        { id: "tag", title: "查看发布标签", status: "completed" },\n        { id: "file", title: "比对内容", status: "running" },\n      ]}\n    />\n  );\n}',
    props: [
      {
        name: "steps",
        type: "AiActivityStep[]",
        description: "步骤名称、说明及状态。",
      },
      {
        name: "title / statusLabel",
        type: "string",
        description: "可覆盖折叠标题和状态文字。",
      },
      {
        name: "status",
        type: "AiActivityStatus",
        description: "状态为 pending、running、completed、error、cancelled。",
        default: "pending",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "控制展开状态、指定初始展开状态或监听展开变化。",
      },
      {
        name: "children / 原生属性",
        type: "ReactNode / HTMLAttributes<HTMLDivElement>",
        description: "额外内容及根 div 属性。",
      },
    ],
    notes: [
      "默认收起，可通过 title 自定义折叠标题。",
    ],
    demoLabel: "子任务",
    sidebarParent: "AiPlan",
  },
  {
    name: "AiQueue",
    description: "按执行状态分类展示待处理与已完成的任务队列。折叠内容平滑展开和收起。",
    importNames: ["AiQueue"],
    code: 'import { AiQueue } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiQueue\n      items={[\n        { id: "first", title: "整理目录", status: "completed" },\n        { id: "second", title: "检查引用", status: "pending" },\n      ]}\n    />\n  );\n}',
    props: [
      {
        name: "items",
        type: "AiActivityStep[]",
        description:
          "必填；completed 和 cancelled 分入已结束，其余分入待完成。",
      },
      {
        name: "title / statusLabel",
        type: "string",
        description: "可覆盖折叠标题和状态文字。",
      },
      {
        name: "status",
        type: "AiActivityStatus",
        description: "状态为 pending、running、completed、error、cancelled。",
        default: "pending",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "控制展开状态、指定初始展开状态或监听展开变化。",
      },
      {
        name: "children / 原生属性",
        type: "ReactNode / HTMLAttributes<HTMLDivElement>",
        description: "额外内容及根 div 属性。",
      },
    ],
    notes: [
      "默认展开，仅负责展示队列状态。",
    ],
    demoLabel: "任务队列",
    sidebarParent: "AiPlan",
  },
  {
    name: "AiSubagent",
    description: "展示子代理的名称、运行状态、任务描述与执行结果。折叠内容平滑展开和收起。",
    importNames: ["AiSubagent"],
    code: 'import { AiSubagent } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiSubagent\n      name="文档校对"\n      status="completed"\n      defaultOpen\n      description="核对目录和页码"\n      result="发现一处需要核实的页码。"\n    />\n  );\n}',
    props: [
      {
        name: "name / description / result",
        type: "string / ReactNode / ReactNode",
        description: "name 必填，未传 title 时用作标题。",
      },
      {
        name: "title / statusLabel",
        type: "string",
        description: "可覆盖折叠标题和状态文字。",
      },
      {
        name: "status",
        type: "AiActivityStatus",
        description: "状态为 pending、running、completed、error、cancelled。",
        default: "pending",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "控制展开状态、指定初始展开状态或监听展开变化。",
      },
      {
        name: "children / 原生属性",
        type: "ReactNode / HTMLAttributes<HTMLDivElement>",
        description: "额外内容及根 div 属性。",
      },
    ],
    notes: [
      "默认收起，纯展示组件。",
    ],
    demoLabel: "子代理状态",
    sidebarParent: "AiPlan",
  },
  {
    name: "AiTool",
    description: "以纯文本折叠面板展示工具调用的输入参数、输出结果与执行状态。折叠内容平滑展开和收起。",
    importNames: ["AiTool"],
    code: 'import { AiTool } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiTool\n      name="检索示例"\n      defaultOpen\n      status="completed"\n      input={JSON.stringify({ keyword: "目录" })}\n      output="匹配到 2 条示例记录"\n    />\n  );\n}',
    props: [
      {
        name: "name / input / output",
        type: "string",
        description: "name 必填；input 和 output 为纯文本，默认标题取 name。",
      },
      {
        name: "title / statusLabel",
        type: "string",
        description: "可覆盖折叠标题和状态文字。",
      },
      {
        name: "status",
        type: "AiActivityStatus",
        description: "状态为 pending、running、completed、error、cancelled。",
        default: "pending",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "控制展开状态、指定初始展开状态或监听展开变化。",
      },
      {
        name: "children / 原生属性",
        type: "ReactNode / HTMLAttributes<HTMLDivElement>",
        description: "额外内容及根 div 属性。",
      },
    ],
    notes: [
      "默认收起，仅安全展示文本内容，不执行输入或输出。",
    ],
    demoLabel: "工具调用记录",
    sidebarParent: "AiPlan",
  },
  {
    name: "AiCheckpoint",
    description: "标记对话或任务中的历史检查点，提供恢复操作回调。",
    importNames: ["AiCheckpoint"],
    code: 'import { useState } from "react";\nimport { AiCheckpoint } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [restored, setRestored] = useState(false);\n  return (\n    <div>\n      <AiCheckpoint\n        label="整理前"\n        description="演示检查点"\n        onRestore={() => setRestored(true)}\n      />\n      {restored && <p role="status">已收到恢复请求（模拟）。</p>}\n    </div>\n  );\n}',
    props: [
      {
        name: "label / description / children",
        type: "string / ReactNode / ReactNode",
        description: "标签、说明及补充内容。",
      },
      {
        name: "onRestore / restoreLabel / disabled",
        type: "() => void / string / boolean",
        description: "点击时通知应用；未提供回调时按钮禁用。",
      },
    ],
    notes: [
      "点击恢复仅触发 onRestore 回调，状态回滚由应用实现。",
    ],
    demoLabel: "检查点",
    sidebarParent: "AiPlan",
  },
  {
    name: "AiConfirmation",
    description: "展示需要人工审批的操作卡片，支持待处理、已批准、已拒绝与处理中状态。",
    importNames: ["AiConfirmation"],
    code: 'import { useState } from "react";\nimport { AiConfirmation } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [state, setState] = useState<"pending" | "approved" | "rejected">(\n    "pending",\n  );\n  return (\n    <AiConfirmation\n      title="保存示例摘要？"\n      description="仅演示确认界面，不会保存文件。"\n      state={state}\n      onConfirm={() => setState("approved")}\n      onReject={() => setState("rejected")}\n    />\n  );\n}',
    props: [
      {
        name: "title / description / children",
        type: "string / ReactNode / ReactNode",
        description: "操作标题、必要说明及补充内容。",
      },
      {
        name: "state / busy",
        type: '"pending" | "approved" | "rejected" / boolean',
        description: "决定由调用方维护；busy 时禁用待确认按钮。",
        default: "pending / false",
      },
      {
        name: "onConfirm / onReject",
        type: "() => void",
        description: "相应决定的回调；未传的按钮禁用。",
      },
      {
        name: "confirmLabel / rejectLabel",
        type: "string",
        description: "覆盖确认或拒绝的按钮文字。",
      },
    ],
    notes: [
      "受控展示审批状态，实际授权与执行逻辑由应用在回调中处理。",
    ],
    demoLabel: "确认请求",
    sidebarParent: "AiPlan",
  },
  {
    name: "AiSources",
    description: "集中展示回答引用的资料来源列表，默认折叠并标注数量。折叠内容平滑展开和收起。",
    importNames: ["AiSources"],
    code: 'import { AiSources } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiSources\n      defaultOpen\n      sources={[\n        { id: "one", title: "项目准备说明", description: "示例来源一" },\n        { id: "two", title: "当前文档", url: "#/components/AiSources" },\n      ]}\n    />\n  );\n}',
    props: [
      {
        name: "sources",
        type: "AiSource[]",
        description: "必填；条目包含 id、title，及可选 url、description。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "初始展开来源列表。",
        default: "false",
      },
      {
        name: "label / className / style",
        type: "string / string / CSSProperties",
        description: "可覆盖显示名称及局部样式。",
      },
    ],
    notes: [
      "仅将合法的 HTTP(S)、站内路径或锚点渲染为可点击链接，其余 URL 自动降级为纯文本。",
    ],
    demoLabel: "来源列表",
  },
  {
    name: "AiInlineCitation",
    description: "嵌入正文句子中的行内引用角标，悬停或点击查看来源。",
    importNames: ["AiInlineCitation"],
    code: 'import { AiInlineCitation } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <p>\n      整理前请核对原始记录。{" "}\n      <AiInlineCitation\n        index={1}\n        source={{\n          id: "one",\n          title: "查看来源示例",\n          url: "#/components/AiSources?section=ai-sources",\n        }}\n      />\n    </p>\n  );\n}',
    props: [
      {
        name: "source",
        type: "AiSource",
        description: "必填；提供 id、title 及可选的 url、description。",
      },
      {
        name: "index",
        type: "number",
        description: "显示编号；省略时显示标题。",
      },
      {
        name: "className / style",
        type: "string / CSSProperties",
        description: "可覆盖局部样式。",
      },
    ],
    notes: [
      "仅合法链接可点击跳转，无效或缺省 URL 显示为普通文本。",
    ],
    demoLabel: "行内引用",
    sidebarParent: "AiSources",
  },
  {
    name: "AiContext",
    description: "展示上下文窗口的词元（Token）用量进度、分项统计与费用信息。",
    importNames: ["AiContext"],
    code: 'import { AiContext } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiContext\n      usedTokens={4200}\n      maxTokens={8000}\n      inputTokens={3200}\n      outputTokens={1000}\n      cost="¥0.08（模拟）"\n    />\n  );\n}',
    props: [
      {
        name: "usedTokens / maxTokens",
        type: "number",
        description: "用量必填；可选上限，用于显示进度。",
      },
      {
        name: "inputTokens / outputTokens / cost",
        type: "number / number / string",
        description: "可选输入、输出计数及应用已格式化的费用。",
      },
      {
        name: "label / className / style",
        type: "string / string / CSSProperties",
        description: "可覆盖显示名称及局部样式。",
      },
    ],
    notes: [
      "直接展示调用方传入的统计数值与格式化费用文本。",
    ],
    demoLabel: "上下文用量",
    sidebarParent: "AiSources",
  },
  {
    name: "AiFileTree",
    description: "面向 AI 工作区的文件与目录树展示控件，支持展开与文件选中回调。",
    importNames: ["AiFileTree"],
    code: 'import { useState } from "react";\nimport { AiFileTree } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  const [selected, setSelected] = useState<string | null>(null);\n  return (\n    <div>\n      <AiFileTree\n        items={[\n          {\n            id: "src",\n            name: "src",\n            kind: "folder",\n            children: [\n              { id: "main", name: "main.tsx" },\n              { id: "test", name: "main.test.tsx" },\n            ],\n          },\n        ]}\n        defaultExpandedIds={["src"]}\n        selectedId={selected}\n        onSelect={setSelected}\n      />\n      <p role="status">{selected ? "已选：" + selected : "请选择文件"}</p>\n    </div>\n  );\n}',
    props: [
      {
        name: "items",
        type: "AiFileNode[]",
        description: "必填；节点含 id、name，及可选 kind、children、disabled。",
      },
      {
        name: "selectedId / defaultSelectedId / onSelect",
        type: "string | null / string / (id: string, node: AiFileNode) => void",
        description: "受控选中键、初始键和选择回调。",
      },
      {
        name: "defaultExpandedIds",
        type: "string[]",
        description: "初始展开节点键。",
      },
      {
        name: "label / className / style",
        type: "string / string / CSSProperties",
        description: "可覆盖显示名称及局部样式。",
      },
    ],
    notes: [
      "请为每个文件节点提供稳定唯一的 id；组件不访问本地文件系统。",
    ],
    demoLabel: "文件树",
    sidebarParent: "AiSources",
  },
  {
    name: "AiStackTrace",
    description: "展示错误摘要与可折叠的代码堆栈帧列表。折叠内容平滑展开和收起。",
    importNames: ["AiStackTrace"],
    code: 'import { AiStackTrace } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiStackTrace\n      defaultOpen\n      message="Error: Missing project name"\n      frames={[\n        {\n          file: "src/project.ts",\n          line: 24,\n          column: 8,\n          functionName: "readProject",\n        },\n      ]}\n    />\n  );\n}',
    props: [
      {
        name: "message / frames",
        type: "string / AiStackFrame[]",
        description: "必填；每帧含 file，可附 line、column、functionName。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "初始展开。",
        default: "false",
      },
      {
        name: "label / className / style",
        type: "string / string / CSSProperties",
        description: "可覆盖显示名称及局部样式。",
      },
    ],
    notes: [
      "纯展示组件，不捕获全局异常。",
    ],
    demoLabel: "堆栈信息",
    sidebarParent: "AiSources",
  },
  {
    name: "AiTerminal",
    description: "以等宽纯文本区域展示命令执行输出及运行状态。",
    importNames: ["AiTerminal"],
    code: 'import { AiTerminal } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return <AiTerminal status="success" output={"$ npm test\\nPASS 3 tests"} />;\n}',
    props: [
      { name: "output", type: "string", description: "必填；显示文本输出。" },
      {
        name: "status",
        type: "AiTerminalStatus",
        description: "idle、running、success 或 error。",
        default: "idle",
      },
      {
        name: "label / className / style",
        type: "string / string / CSSProperties",
        description: "可覆盖显示名称及局部样式。",
      },
    ],
    notes: [
      "用于只读展示命令日志，并非交互式终端。",
    ],
    demoLabel: "终端输出",
    sidebarParent: "AiSources",
  },
  {
    name: "AiTestResults",
    description: "可折叠的测试结果汇总面板，展示通过、失败、跳过与运行中的用例明细。折叠内容平滑展开和收起。",
    importNames: ["AiTestResults"],
    code: 'import { AiTestResults } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <AiTestResults\n      defaultOpen\n      results={[\n        { id: "one", name: "保存标题", status: "passed", durationMs: 15 },\n        {\n          id: "two",\n          name: "空记录提示",\n          status: "failed",\n          details: "期望看到空状态提示",\n        },\n      ]}\n    />\n  );\n}',
    props: [
      {
        name: "results",
        type: "AiTestResult[]",
        description:
          "必填；每项含 id、name、status，可附 durationMs、details。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "初始展开。",
        default: "false",
      },
      {
        name: "label / className / style",
        type: "string / string / CSSProperties",
        description: "可覆盖显示名称及局部样式。",
      },
    ],
    notes: [
      "支持 passed、failed、skipped 与 running 四种状态，失败用例可展示详情信息。",
    ],
    demoLabel: "测试结果",
    sidebarParent: "AiSources",
  },
];


export const componentDocs: ComponentDoc[] = componentReferences.map((doc) => ({
  ...doc,
  category: categoryByName.get(doc.name)!,
}));

const docsByName = new Map(componentDocs.map((doc) => [doc.name, doc]));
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
