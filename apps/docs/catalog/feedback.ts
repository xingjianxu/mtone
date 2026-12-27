import type { CatalogEntry } from "../catalog";

/** 状态反馈 */
export const feedback: CatalogEntry[] = [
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
];
