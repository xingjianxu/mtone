import type { CatalogEntry } from "../catalog";

/** 布局容器 */
export const layout: CatalogEntry[] = [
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
];
