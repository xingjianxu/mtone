import { useState } from "react";
import {
  AiChat,
  AiCheckpoint,
  AiConfirmation,
  AiContext,
  AiFileTree,
  AiInlineCitation,
  AiMessage,
  AiModelSelector,
  AiPlan,
  AiPromptInput,
  AiQueue,
  AiReasoning,
  AiSources,
  AiStackTrace,
  AiSubagent,
  AiSuggestion,
  AiTask,
  AiTerminal,
  AiTestResults,
  AiTool,
  Button,
  formatShortcut,
  Kbd,
  MtoneProvider,
  MtoneScope,
  ShortcutsProvider,
  ThemeModeSwitch,
  type AiPromptAttachment,
  type MtoneTheme,
  useShortcut,
} from "../../../packages/mtone/src";
import type { DocSection } from "../doc-section";
import rawDemos from "./ai.tsx?raw";

// Use the rendered examples themselves as source, with only their own public imports.
function demoSource(name: string, imports: string, stateful: boolean) {
  const declaration = "function " + name + "() {";
  const start = rawDemos.indexOf(declaration);
  const end = rawDemos.indexOf("\n// End example", start);
  if (start < 0 || end < 0) throw new Error("Missing demo source: " + name);
  return [
    ...(stateful ? ['import { useState } from "react";'] : []),
    `import { ${imports} } from "@bixlab/mtone";`,
    'import "@bixlab/mtone/styles.css";',
    "",
    rawDemos
      .slice(start, end)
      .replace(declaration, "export default function Demo() {"),
  ].join("\n");
}

function AiChatDemo() {
  const [messages, setMessages] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  return (
    <AiChat
      aria-label="示例会话"
      style={{ height: 280, width: "100%" }}
      empty={<p>还没有消息，输入第一条消息开始。</p>}
      footer={
        <AiPromptInput
          aria-label="首条消息"
          value={draft}
          onValueChange={setDraft}
          onSubmit={({ text }) => {
            setMessages((previous) => [...previous, text]);
            setDraft("");
          }}
        />
      }
    >
      {messages.map((text, index) => (
        <AiMessage from="user" key={index}>
          {text}
        </AiMessage>
      ))}
    </AiChat>
  );
}
// End example

function AiMessageDemo() {
  const [failed, setFailed] = useState(true);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <AiMessage from="system">新会话已就绪。</AiMessage>
      <AiMessage from="user" name="访客">
        生成会议摘要
      </AiMessage>
      <AiMessage
        from="assistant"
        status={failed ? "error" : "idle"}
        actions={
          failed && (
            <Button size="sm" onClick={() => setFailed(false)}>
              重试
            </Button>
          )
        }
      >
        {failed ? "摘要暂未生成。" : "摘要已生成（模拟）。"}
      </AiMessage>
    </div>
  );
}
// End example

function AiPromptInputDemo() {
  const [files, setFiles] = useState<AiPromptAttachment[]>([
    { id: "example", name: "meeting.txt", size: 600 },
  ]);
  const [submitted, setSubmitted] = useState("");
  return (
    <div style={{ width: "100%" }}>
      <AiPromptInput
        aria-label="带附件的消息"
        accept=".txt,.md"
        attachments={files}
        onFilesSelect={(selected) =>
          setFiles(
            selected.map(({ name, size, lastModified }, index) => ({
              id: [index, name, size, lastModified].join(":"),
              name,
              size,
            })),
          )
        }
        onAttachmentRemove={(id) =>
          setFiles((previous) => previous.filter((file) => file.id !== id))
        }
        onSubmit={({ attachments }) =>
          setSubmitted(
            "收到附件：" +
              (attachments.map(({ name }) => name).join("、") || "无"),
          )
        }
      />
      <p role="status">{submitted}</p>
    </div>
  );
}
// End example

function AiSuggestionDemo() {
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState("");
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <AiSuggestion prompt="请提取待办事项" onSelect={setDraft}>
          提取待办
        </AiSuggestion>
        <AiSuggestion prompt="请为会议纪要拟一个标题" onSelect={setDraft}>
          拟写标题
        </AiSuggestion>
      </div>
      <AiPromptInput
        aria-label="建议草稿"
        value={draft}
        onValueChange={setDraft}
        onSubmit={({ text }) => {
          setSent(text);
          setDraft("");
        }}
      />
      <span role="status">{sent && "已发送：" + sent}</span>
    </div>
  );
}
// End example

function AiModelSelectorDemo() {
  const [model, setModel] = useState("basic");
  return (
    <AiModelSelector
      modelLabel="摘要模型"
      value={model}
      onValueChange={setModel}
      models={[
        { value: "basic", label: "基础" },
        { value: "review", label: "审阅" },
        { value: "preview", label: "预览（暂不可用）", disabled: true },
      ]}
    />
  );
}
// End example

function AiPlanDemo() {
  const [complete, setComplete] = useState(false);
  return (
    <AiPlan
      title="生成会议纪要"
      status={complete ? "completed" : "error"}
      items={[
        { id: "read", title: "整理会议议题", status: "completed" },
        {
          id: "summary",
          title: "合并摘要",
          status: complete ? "completed" : "error",
        },
      ]}
    >
      {!complete && (
        <Button size="sm" onClick={() => setComplete(true)}>
          重试失败步骤
        </Button>
      )}
    </AiPlan>
  );
}
// End example

function AiReasoningDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <div>
        <Button size="sm" onClick={() => setOpen(!open)}>
          {open ? "隐藏说明" : "显示说明"}
        </Button>
      </div>
      <AiReasoning
        open={open}
        onOpenChange={setOpen}
        status="completed"
        text="将纪要按议题、决议和待办事项分别整理。"
      />
    </div>
  );
}
// End example

function AiTaskDemo() {
  return (
    <AiTask
      title="校对会议纪要"
      defaultOpen
      status="error"
      steps={[
        { id: "title", title: "检查标题", status: "completed" },
        {
          id: "date",
          title: "校对会议日期",
          status: "error",
          description: "原始记录缺少日期。",
        },
      ]}
    >
      <p>请补齐日期后再校对。</p>
    </AiTask>
  );
}
// End example

function AiQueueDemo() {
  const [finished, setFinished] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  return (
    <AiQueue
      defaultOpen
      items={[
        {
          id: "one",
          title: "核对目录",
          status: finished ? "completed" : "running",
        },
        {
          id: "two",
          title: "生成索引",
          status: cancelled ? "cancelled" : "pending",
        },
      ]}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Button size="sm" disabled={finished} onClick={() => setFinished(true)}>
          完成核对
        </Button>
        <Button
          size="sm"
          disabled={cancelled}
          onClick={() => setCancelled(true)}
        >
          取消索引
        </Button>
      </div>
    </AiQueue>
  );
}
// End example

function AiSubagentDemo() {
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <AiSubagent
        name="目录校对"
        status="running"
        description="逐项核对标题。"
      />
      <AiSubagent
        name="页码校对"
        status="cancelled"
        defaultOpen
        result="改为人工校对。"
      />
    </div>
  );
}
// End example

function AiToolDemo() {
  return (
    <AiTool
      name="读取会议摘要"
      status="error"
      defaultOpen
      input={'{ "file": "minutes.txt" }'}
      output="未找到摘要文件。"
    />
  );
}
// End example

function AiCheckpointDemo() {
  const [restored, setRestored] = useState(false);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <AiCheckpoint label="最早版本" description="旧快照已过期" disabled />
      <AiCheckpoint
        label="编辑前版本"
        description="保留最近一次草稿"
        restoreLabel="恢复草稿"
        onRestore={() => setRestored(true)}
      />
      <span role="status">{restored && "已恢复演示草稿。"}</span>
    </div>
  );
}
// End example

function AiConfirmationDemo() {
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<"pending" | "approved" | "rejected">(
    "pending",
  );
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <AiConfirmation
        title="生成示例摘要？"
        description="仅更新示例内的审批状态，不执行外部操作。"
        state={state}
        busy={busy}
        onConfirm={() => setBusy(true)}
        onReject={() => setState("rejected")}
      />
      {busy && (
        <div>
          <Button
            size="sm"
            onClick={() => {
              setState("approved");
              setBusy(false);
            }}
          >
            模拟审批完成
          </Button>
        </div>
      )}
    </div>
  );
}
// End example

function AiSourcesDemo() {
  return (
    <AiSources
      label="核对使用的资料"
      sources={[
        { id: "notes", title: "会议记录", description: "内部示例，仅展示名称" },
        {
          id: "agenda",
          title: "会议议题",
          description: "内部示例，仅展示名称",
        },
      ]}
    />
  );
}
// End example

function AiInlineCitationDemo() {
  return (
    <p>
      议题顺序沿用
      <AiInlineCitation source={{ id: "agenda", title: "会议议程" }} />，
      日期以原始记录{" "}
      <AiInlineCitation
        index={2}
        source={{
          id: "notes",
          title: "原始记录",
          description: "内部资料，无公开地址",
        }}
      />{" "}
      为准。
    </p>
  );
}
// End example

function AiContextDemo() {
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <AiContext label="简短会话" usedTokens={240} maxTokens={8000} />
      <AiContext label="长会话" usedTokens={7600} maxTokens={8000} />
    </div>
  );
}
// End example

function AiFileTreeDemo() {
  return (
    <AiFileTree
      label="示例工作区"
      defaultExpandedIds={["drafts"]}
      defaultSelectedId="summary"
      items={[
        {
          id: "drafts",
          name: "drafts",
          kind: "folder",
          children: [
            { id: "summary", name: "summary.md" },
            { id: "archive", name: "archive.md", disabled: true },
          ],
        },
        { id: "index", name: "index.md" },
      ]}
    />
  );
}
// End example

function AiStackTraceDemo() {
  return (
    <AiStackTrace
      label="查看两层堆栈"
      message="无法读取示例配置"
      frames={[
        {
          file: "src/config.ts",
          line: 12,
          column: 3,
          functionName: "parseConfig",
        },
        { file: "src/index.ts", line: 8, functionName: "main" },
      ]}
    />
  );
}
// End example

function AiTerminalDemo() {
  const [failed, setFailed] = useState(false);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <AiTerminal
        label="示例构建输出"
        status={failed ? "error" : "running"}
        output={failed ? "构建未完成：缺少配置文件。" : "正在读取示例配置…"}
      />
      <div>
        <Button size="sm" onClick={() => setFailed(!failed)}>
          {failed ? "返回运行中" : "模拟构建失败"}
        </Button>
      </div>
    </div>
  );
}
// End example

function AiTestResultsDemo() {
  const [finished, setFinished] = useState(false);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <AiTestResults
        defaultOpen
        results={[
          {
            id: "first",
            name: "解析草稿",
            status: finished ? "passed" : "running",
          },
          {
            id: "second",
            name: "同步归档",
            status: "skipped",
            details: "离线示例不执行同步。",
          },
        ]}
      />
      <div>
        <Button size="sm" disabled={finished} onClick={() => setFinished(true)}>
          完成示例测试
        </Button>
      </div>
    </div>
  );
}
// End example

function MtoneProviderDemo() {
  const [locale, setLocale] = useState<"zh" | "en">("zh");
  return (
    <MtoneProvider locale={locale} theme="system">
      <div style={{ display: "grid", gap: 8 }}>
        <div>
          <Button
            size="sm"
            onClick={() => setLocale(locale === "zh" ? "en" : "zh")}
          >
            {locale === "zh" ? "切到 English" : "Switch to 中文"}
          </Button>
        </div>
        <AiChat aria-label={locale === "zh" ? "语言示例" : "Locale example"}>
          <AiMessage from="assistant" status="streaming">
            {locale === "zh" ? "正在整理草稿。" : "Preparing your draft."}
          </AiMessage>
        </AiChat>
      </div>
    </MtoneProvider>
  );
}
// End example

function MtoneScopeDemo() {
  const panel = {
    padding: 12,
    borderRadius: 6,
    background: "var(--mt-bg)",
    color: "var(--mt-fg-text)",
  };
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
        gap: 8,
        width: "100%",
      }}
    >
      <MtoneScope theme="light">
        <div style={panel}>
          <p>浅色区域</p>
          <Button variant="solid">保存</Button>
        </div>
      </MtoneScope>
      <MtoneScope theme="dark">
        <div style={panel}>
          <p>深色区域</p>
          <Button variant="solid">保存</Button>
        </div>
      </MtoneScope>
    </div>
  );
}
// End example

function ThemeModeSwitchDemo() {
  const [mode, setMode] = useState<MtoneTheme>("system");
  return (
    <MtoneScope theme={mode}>
      <div
        style={{
          display: "grid",
          gap: 8,
          padding: 12,
          background: "var(--mt-bg)",
          color: "var(--mt-fg-text)",
        }}
      >
        <div>
          <ThemeModeSwitch
            label="预览主题"
            value={mode}
            onValueChange={setMode}
          />
        </div>
        <div>
          <Button variant="solid">预览操作</Button>
        </div>
      </div>
    </MtoneScope>
  );
}
// End example

function ShortcutsProviderDemo() {
  function Counter() {
    const keys = ["Shift+F4", "Shift+F9"];
    const [focused, setFocused] = useState(false);
    const [count, setCount] = useState(0);
    const increment = () => setCount((previous) => previous + 1);
    useShortcut(keys, increment, { enabled: focused });
    return (
      <div
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocused(false);
          }
        }}
      >
        <p>
          聚焦按钮后，按 <Kbd>{formatShortcut(keys[0])}</Kbd> 或{" "}
          <Kbd>{formatShortcut(keys[1])}</Kbd>。
        </p>
        <Button size="sm" onClick={increment}>
          增加计数
        </Button>
        <p role="status">计数：{count}</p>
      </div>
    );
  }
  return (
    <ShortcutsProvider>
      <Counter />
    </ShortcutsProvider>
  );
}
// End example

export const aiCommonDemos: Record<string, readonly DocSection[]> = {
  AiChat: [
    {
      id: "common-empty-composer",
      title: "空会话与首条消息",
      note: "空态占位在发送后自动让位给消息列表；示例仅回显输入。",
      Demo: AiChatDemo,
      source: demoSource(
        "AiChatDemo",
        "AiChat, AiMessage, AiPromptInput",
        true,
      ),
    },
  ],
  AiMessage: [
    {
      id: "common-roles-and-retry",
      title: "系统消息与重试",
      note: "应用通过 actions 插槽提供重试；组件不自行发送请求。",
      Demo: AiMessageDemo,
      source: demoSource("AiMessageDemo", "AiMessage, Button", true),
    },
  ],
  AiPromptInput: [
    {
      id: "common-attachments",
      title: "附件草稿与清除",
      note: "允许选择及移除文本附件，示例只保存文件名、大小等元数据，不读取或上传文件。",
      Demo: AiPromptInputDemo,
      source: demoSource(
        "AiPromptInputDemo",
        "AiPromptInput, type AiPromptAttachment",
        true,
      ),
    },
  ],
  AiSuggestion: [
    {
      id: "common-fill-draft",
      title: "建议填入草稿而不发送",
      note: "多条建议复用同一个受控输入框；用户仍可修改草稿后再发送。",
      Demo: AiSuggestionDemo,
      source: demoSource(
        "AiSuggestionDemo",
        "AiPromptInput, AiSuggestion",
        true,
      ),
    },
  ],
  AiModelSelector: [
    {
      id: "common-model-only",
      title: "仅选模型与不可用选项",
      note: "不传 efforts 时只显示模型选择；disabled 可标记单个不可用选项。",
      compact: true,
      Demo: AiModelSelectorDemo,
      source: demoSource("AiModelSelectorDemo", "AiModelSelector", true),
    },
  ],
  AiPlan: [
    {
      id: "common-progress-retry",
      title: "计划失败后继续",
      note: "更新步骤状态即可同步更新计数和进度；重试为本地模拟。",
      compact: true,
      Demo: AiPlanDemo,
      source: demoSource("AiPlanDemo", "AiPlan, Button", true),
    },
  ],
  AiReasoning: [
    {
      id: "common-controlled-explanation",
      title: "由应用控制公开说明",
      note: "使用 open 和 onOpenChange 做双向同步；内容是应用提供的公开摘要。",
      compact: true,
      Demo: AiReasoningDemo,
      source: demoSource("AiReasoningDemo", "AiReasoning, Button", true),
    },
  ],
  AiTask: [
    {
      id: "common-failed-step",
      title: "失败步骤与处理建议",
      note: "任务可显示每个步骤的说明，并用子内容呈现下一步建议。",
      compact: true,
      Demo: AiTaskDemo,
      source: demoSource("AiTaskDemo", "AiTask", false),
    },
  ],
  AiQueue: [
    {
      id: "common-queue-state-changes",
      title: "队列推进与取消",
      note: "演示运行项转为已完成，以及等待项取消后更新分组。",
      compact: true,
      Demo: AiQueueDemo,
      source: demoSource("AiQueueDemo", "AiQueue, Button", true),
    },
  ],
  AiSubagent: [
    {
      id: "common-parallel-agents",
      title: "并行子代理状态",
      note: "在同一区域呈现多个独立任务；各卡片可单独折叠。",
      compact: true,
      Demo: AiSubagentDemo,
      source: demoSource("AiSubagentDemo", "AiSubagent", false),
    },
  ],
  AiTool: [
    {
      id: "common-failed-call",
      title: "调用失败与参数回显",
      note: "参数和输出以纯文本展示，便于核对失败原因；示例不执行工具。",
      compact: true,
      Demo: AiToolDemo,
      source: demoSource("AiToolDemo", "AiTool", false),
    },
  ],
  AiCheckpoint: [
    {
      id: "common-checkpoint-history",
      title: "检查点历史与不可恢复状态",
      note: "可以并列不同历史检查点；不可恢复时禁用恢复按钮。",
      compact: true,
      Demo: AiCheckpointDemo,
      source: demoSource("AiCheckpointDemo", "AiCheckpoint", true),
    },
  ],
  AiConfirmation: [
    {
      id: "common-busy-approval",
      title: "审批处理中与最终结果",
      note: "busy 期间禁止重复决策；应用在处理完成后再更新审批状态。",
      compact: true,
      Demo: AiConfirmationDemo,
      source: demoSource("AiConfirmationDemo", "AiConfirmation, Button", true),
    },
  ],
  AiSources: [
    {
      id: "common-collapsed-sources",
      title: "默认收起与自定义标题",
      note: "引用列表可保持折叠，让回答正文优先获得空间。",
      compact: true,
      Demo: AiSourcesDemo,
      source: demoSource("AiSourcesDemo", "AiSources", false),
    },
  ],
  AiInlineCitation: [
    {
      id: "common-unlinked-citation",
      title: "无链接引用标签",
      note: "没有地址的内部资料使用文本标签，不会生成链接或触发导航。",
      compact: true,
      Demo: AiInlineCitationDemo,
      source: demoSource("AiInlineCitationDemo", "AiInlineCitation", false),
    },
  ],
  AiContext: [
    {
      id: "common-context-limits",
      title: "接近上限与最简用量",
      note: "仅使用 Token 数即可渲染用量；分项统计与费用可按需提供。",
      compact: true,
      Demo: AiContextDemo,
      source: demoSource("AiContextDemo", "AiContext", false),
    },
  ],
  AiFileTree: [
    {
      id: "common-uncontrolled-workspace",
      title: "工作区初始选择与禁用文件",
      note: "用默认值初始化展开和选择，无需在应用维护受控选中状态。",
      compact: true,
      Demo: AiFileTreeDemo,
      source: demoSource("AiFileTreeDemo", "AiFileTree", false),
    },
  ],
  AiStackTrace: [
    {
      id: "common-stack-with-summary",
      title: "错误摘要与延迟展开堆栈",
      note: "错误摘要始终可读；排查细节可在需要时展开。",
      compact: true,
      Demo: AiStackTraceDemo,
      source: demoSource("AiStackTraceDemo", "AiStackTrace", false),
    },
  ],
  AiTerminal: [
    {
      id: "common-terminal-statuses",
      title: "运行中与错误输出",
      note: "终端为纯文本输出区域；状态及文本由应用提供，不会执行命令。",
      compact: true,
      Demo: AiTerminalDemo,
      source: demoSource("AiTerminalDemo", "AiTerminal, Button", true),
    },
  ],
  AiTestResults: [
    {
      id: "common-test-running-and-skipped",
      title: "测试进行中与跳过",
      note: "更新运行中用例为通过时，汇总会同步变化；跳过用例可单独说明原因。",
      compact: true,
      Demo: AiTestResultsDemo,
      source: demoSource("AiTestResultsDemo", "AiTestResults, Button", true),
    },
  ],
  MtoneProvider: [
    {
      id: "common-localized-content",
      title: "应用级语言与状态文案",
      note: "语言由应用控制，未指定自定义文案的组件会使用相应语言。",
      compact: true,
      Demo: MtoneProviderDemo,
      source: demoSource(
        "MtoneProviderDemo",
        "AiChat, AiMessage, Button, MtoneProvider",
        true,
      ),
    },
  ],
  MtoneScope: [
    {
      id: "common-side-by-side-modes",
      title: "同一页面局部明暗对照",
      note: "左右区域可各用独立主题；背景与文字使用各自作用域的主题变量。",
      Demo: MtoneScopeDemo,
      source: demoSource("MtoneScopeDemo", "Button, MtoneScope", false),
    },
  ],
  ThemeModeSwitch: [
    {
      id: "common-scoped-theme-control",
      title: "仅切换预览区域的主题",
      note: "把受控选择接到 MtoneScope，切换区域外观而不改变整个站点。",
      compact: true,
      Demo: ThemeModeSwitchDemo,
      source: demoSource(
        "ThemeModeSwitchDemo",
        "Button, MtoneScope, ThemeModeSwitch, type MtoneTheme",
        true,
      ),
    },
  ],
  ShortcutsProvider: [
    {
      id: "common-alternative-shortcuts",
      title: "同一个操作绑定两组按键",
      note: "数组表示任选一组组合键，不是按键序列；使用 formatShortcut 生成当前平台的按键标签。",
      Demo: ShortcutsProviderDemo,
      source: demoSource(
        "ShortcutsProviderDemo",
        "Button, formatShortcut, Kbd, ShortcutsProvider, useShortcut",
        true,
      ),
    },
  ],
};
