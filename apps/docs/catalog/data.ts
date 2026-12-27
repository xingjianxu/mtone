import type { CatalogEntry } from "../catalog";

/** 数据展示 */
export const data: CatalogEntry[] = [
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
    description: "为已有的原生表格结构添加边框、隔行条纹和悬停高亮。需要按数据列排序、筛选或分页时使用 DataTable。",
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
      "按数据列排序、筛选、分页或选行，支持固定列和虚拟滚动。已有原生表格结构时使用 Table。",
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
    name: "FileManager",
    description: "可嵌入业务页面的文件管理器。默认目录树与列表，支持网格、按需预览及调用方提供的文件操作。",
    importNames: ["FileManager"],
    code: `import { FileManager, type FileManagerEntry } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const entries: FileManagerEntry[] = [
  { id: "docs", parentId: null, kind: "folder", name: "项目文档" },
  { id: "roadmap", parentId: null, kind: "file", name: "项目计划.pdf", size: 1264844 },
  { id: "draft", parentId: "docs", kind: "file", name: "发布草案.md", size: 720 },
];

export default function Demo() {
  return <FileManager entries={entries} rootLabel="项目资料" />;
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
  "name": "Calendar",
  "description": "在页面上浏览日程或自定义日期单元格。要在表单中填写日期或时间，请使用 DatePicker。",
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
];
