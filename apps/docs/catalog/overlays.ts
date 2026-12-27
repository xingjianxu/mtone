import type { CatalogEntry } from "../catalog";

/** 弹层与菜单 */
export const overlays: CatalogEntry[] = [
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
    name: "HoverCard",
    description: "悬停或键盘聚焦触发元素时展示的富内容预览卡片。预览浮层淡入淡出。",
    importNames: ["HoverCard", "Button"],
    code: `import { Button, HoverCard } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <HoverCard trigger={<Button>作者</Button>} title="mtone" withArrow content={<a href="/author">作者资料</a>} />;
}`,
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
];
