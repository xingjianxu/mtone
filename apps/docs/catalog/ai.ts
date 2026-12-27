import type { CatalogEntry } from "../catalog";

/** AI 界面 */
export const ai: CatalogEntry[] = [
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
