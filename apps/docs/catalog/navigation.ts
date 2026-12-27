import type { CatalogEntry } from "../catalog";

/** 导航切换 */
export const navigation: CatalogEntry[] = [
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
];
