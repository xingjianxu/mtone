import type { CatalogEntry } from "../catalog";

/** 表单输入 */
export const forms: CatalogEntry[] = [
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
  "name": "AutoComplete",
  "description": "允许自由输入的自动补全输入框，支持分组建议、自定义过滤与远程联想。建议浮层淡入淡出，输入和高亮即时更新。",
  "importNames": [
    "AutoComplete"
  ],
  "code": `import { AutoComplete } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <AutoComplete aria-label="邮箱" options={[{ value: "alice@example.com", label: "Alice" }]} allowClear onChange={(value) => console.log(value)} />;
}`,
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
    name: "Select",
    description: "从已有选项中选择一项或多项。允许用户新增标签时使用 tags 模式。",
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
    code: `import { CascaderPanel } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <CascaderPanel aria-label="地区面板" options={[{ value: "zhejiang", label: "浙江", children: [{ value: "hangzhou", label: "杭州" }] }]} multiple searchable />;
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
  "name": "Questionnaire",
  "description": "逐题作答的多步问卷组件，支持单选、多选、自由文本、「其他」自定义选项与必答校验。",
  "importNames": [
    "Questionnaire"
  ],
  "code": `import { Questionnaire } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <Questionnaire
      items={[
        { id: "topic", type: "single", title: "选择主题", required: true,
          choices: [{ value: "docs", label: "文档" }], other: { label: "其他" } },
        { id: "notes", type: "text", title: "还有什么建议？" },
      ]}
      onSubmit={(answers) => console.log(answers)}
    />
  );
}`,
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
    name: "BlockEditor",
    packageName: "@bixlab/mtone-blockeditor",
    description: "编辑和展示富文本块内容，支持媒体、提及和自定义块。需单独安装 @bixlab/mtone-blockeditor。",
    importNames: ["BlockEditor", "getBlockEditorStats"],
    code: `import { useState } from "react";
import { BlockEditor, getBlockEditorStats, type BlockEditorInput } from "@bixlab/mtone-blockeditor";
import "@bixlab/mtone/styles.css";
import "@bixlab/mtone-blockeditor/styles.css";

export default function Demo() {
  // 此示例在页面内存中保留草稿，刷新后重新初始化。
  const [draft, setDraft] = useState<readonly BlockEditorInput[]>([
    { type: "heading", props: { level: 1 }, content: "会议笔记" },
  ]);

  return <>
    <BlockEditor documentKey="meeting-draft" label="会议笔记" initialContent={draft} onChange={setDraft} />
    <output>当前文档包含 {getBlockEditorStats(draft).blockCount} 个内容块</output>
  </>;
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
];
