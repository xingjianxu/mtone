import type { CatalogEntry } from "../catalog";

/** 基础组件 */
export const basic: CatalogEntry[] = [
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
];
