import React from "react";
import {
  Avatar,
  Button,
  ConfirmDialog,
  ContextMenu,
  Dialog,
  Empty,
  FloatingWindow,
  HoverCard,
  Input,
  LoadingOverlay,
  Menu,
  Popover,
  Progress,
  Skeleton,
  Spinner,
  ToastProvider,
  useToast,
} from "../../../packages/mtone/src";
import type { DocSection } from "../doc-section";

function MemberPreview() {
  return (
    <HoverCard
      width={250}
      withArrow
      title="林晓"
      trigger={<Button variant="ghost">林晓 · 项目负责人</Button>}
      content={
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar name="林晓" />
          <div>
            设计团队
            <br />
            负责组件规范与评审
          </div>
        </div>
      }
    />
  );
}

function ViewPreferences() {
  const [archived, setArchived] = React.useState(false);
  const [view, setView] = React.useState("list");
  return (
    <div>
      <Menu
        label="视图偏好"
        items={[
          {
            type: "checkbox",
            key: "archived",
            label: "显示归档",
            checked: archived,
            onCheckedChange: setArchived,
          },
          { type: "divider", key: "separator" },
          {
            type: "radio-group",
            key: "view",
            label: "布局",
            value: view,
            onValueChange: setView,
            children: [
              { key: "list", label: "列表" },
              { key: "grid", label: "网格" },
            ],
          },
        ]}
      />
      <p role="status">
        {view === "list" ? "列表视图" : "网格视图"} ·{" "}
        {archived ? "显示" : "隐藏"}归档
      </p>
    </div>
  );
}

function RowContext() {
  const [status, setStatus] = React.useState("尚未执行操作");
  return (
    <div>
      {["设计评审", "项目周报"].map((name) => {
        const items = [
          { key: "rename", label: "重命名" },
          { key: "archive", label: "移动到归档" },
        ];
        const select = (key: string) =>
          setStatus((key === "rename" ? "重命名：" : "归档：") + name);
        return (
          <ContextMenu key={name} items={items} onSelect={select}>
            <div
              style={{
                display: "flex",
                gap: 12,
                alignItems: "center",
                justifyContent: "space-between",
                padding: 8,
                borderBlockEnd: "1px solid var(--mt-border)",
              }}
            >
              <span>{name}</span>
              <Popover.Menu
                label={name + "的操作"}
                items={items}
                onSelect={select}
                trigger={
                  <Button size="sm" aria-label={name + "的操作"}>
                    操作
                  </Button>
                }
              />
            </div>
          </ContextMenu>
        );
      })}
      <p role="status">{status}</p>
    </div>
  );
}

function DialogForm() {
  const formId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("项目周报");
  return (
    <div>
      <p role="status">当前名称：{name}</p>
      <Dialog
        title="修改文档名称"
        open={open}
        onOpenChange={setOpen}
        trigger={<Button>编辑名称</Button>}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button variant="solid" tone="accent" type="submit" form={formId}>
              保存
            </Button>
          </>
        }
      >
        <form
          id={formId}
          onSubmit={(event) => {
            event.preventDefault();
            setName(String(new FormData(event.currentTarget).get("name")));
            setOpen(false);
          }}
        >
          <Input
            aria-label="文档名称"
            name="name"
            defaultValue={name}
            required
          />
        </form>
      </Dialog>
    </div>
  );
}

function ConfirmAsync() {
  const [status, setStatus] = React.useState("尚未归档");
  const attempt = React.useRef(0);
  return (
    <div>
      <ConfirmDialog
        title="归档当前项目？"
        description="归档后仍可在历史记录中查找。"
        trigger={<Button>归档项目</Button>}
        confirmText="确认归档"
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 450));
          if (attempt.current++ === 0) {
            throw new Error("归档失败，请重试");
          }
          setStatus("项目已归档");
        }}
      />
      <p role="status">{status}</p>
    </div>
  );
}

function FloatingMemo() {
  const [count, setCount] = React.useState(0);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <FloatingWindow
        title="临时记事"
        initialSize={{ width: 360, height: 220 }}
        storageKey="mtone-docs-interactive-memo"
        trigger={<Button>打开记事窗口</Button>}
      >
        <textarea
          aria-label="临时笔记"
          placeholder="输入后最小化窗口…"
          rows={4}
          style={{ boxSizing: "border-box", width: "100%", resize: "vertical" }}
        />
      </FloatingWindow>
      <Button onClick={() => setCount(count + 1)}>背景操作（{count}）</Button>
    </div>
  );
}

function Actions() {
  const toast = useToast();

  function exportReport(succeeds: boolean) {
    const task = new Promise<string>((resolve, reject) => {
      setTimeout(() => {
        if (succeeds) resolve("项目周报.csv");
        else reject(new Error("导出失败"));
      }, 750);
    });

    toast.promise(task, {
      loading: { type: "loading", title: "正在导出" },
      success: (file) => ({ type: "success", title: "导出成功：" + file }),
      error: { type: "error", title: "导出失败，请重试" },
    });
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Button onClick={() => exportReport(true)}>模拟成功</Button>
      <Button onClick={() => exportReport(false)}>模拟失败</Button>
    </div>
  );
}

function PromiseToast() {
  return (
    <ToastProvider>
      <Actions />
    </ToastProvider>
  );
}

function InlineSpinner() {
  const [running, setRunning] = React.useState(true);
  const [copies, setCopies] = React.useState(0);
  const row = {
    display: "flex",
    flexWrap: "wrap" as const,
    alignItems: "center",
    gap: 10,
  };
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={row}>
        <span>项目周报</span>
        {running ? (
          <Spinner label="正在同步项目周报" />
        ) : (
          <span role="status">同步已完成</span>
        )}
        <Button size="sm" onClick={() => setRunning(!running)}>
          {running ? "模拟完成" : "重新同步"}
        </Button>
      </div>
      <div style={row}>
        <span>评审记录</span>
        <Button size="sm" onClick={() => setCopies(copies + 1)}>
          创建副本（{copies}）
        </Button>
      </div>
    </div>
  );
}

function OverlayProgress() {
  const [progress, setProgress] = React.useState(25);
  const uploading = progress < 100;
  return (
    <div>
      <Button
        onClick={() =>
          setProgress(uploading ? Math.min(progress + 25, 100) : 25)
        }
      >
        {uploading ? "推进上传进度" : "重新开始"}
      </Button>
      <div
        style={{
          position: "relative",
          marginTop: 12,
          minHeight: 96,
          padding: 12,
          border: "1px solid var(--mt-border)",
          borderRadius: 6,
        }}
      >
        <p>{uploading ? "等待附件上传完成" : "附件已就绪"}</p>
        <LoadingOverlay
          visible={uploading}
          label="正在上传附件"
          loader={
            <div style={{ width: 144, maxWidth: "100%" }}>
              <Progress label="附件上传进度" value={progress} showInfo />
            </div>
          }
        />
      </div>
    </div>
  );
}

function SkeletonProfile() {
  const [loading, setLoading] = React.useState(true);
  return (
    <div>
      <Button onClick={() => setLoading(!loading)}>
        {loading ? "显示资料" : "显示骨架"}
      </Button>
      <div
        aria-label="成员资料"
        aria-busy={loading}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          minHeight: 52,
        }}
      >
        {loading ? (
          <>
            <Skeleton style={{ width: 40, height: 40, borderRadius: "50%" }} />
            <div style={{ display: "grid", gap: 6 }}>
              <Skeleton style={{ width: 64, height: 14 }} />
              <Skeleton style={{ width: 120, height: 12 }} />
            </div>
          </>
        ) : (
          <>
            <Avatar name="林晓" size={40} />
            <div>
              林晓
              <br />
              项目负责人
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EmptyResults() {
  const [query, setQuery] = React.useState("月度");
  const documents = ["项目周报", "评审记录"];
  const results = documents.filter((name) => name.includes(query));
  return (
    <div>
      <Input
        aria-label="搜索项目文档"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {results.length === 0 ? (
        <Empty
          title="找不到匹配的文档"
          description="试试更短的关键词，或清除搜索条件。"
          action={<Button onClick={() => setQuery("")}>清除条件</Button>}
        />
      ) : (
        <ul>
          {results.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function source(names: string, example: string, helpers = "") {
  return (
    'import React from "react";\nimport { ' +
    names +
    ' } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\n' +
    helpers +
    (helpers ? "\n\n" : "") +
    "export default function Demo() {\n" +
    example +
    "\n}"
  );
}

export const feedbackCommonDemos: Record<string, readonly DocSection[]> = {
  HoverCard: [
    {
      id: "common-member-preview",
      title: "团队成员预览",
      note: "鼠标悬停或键盘聚焦姓名，显示只读成员资料；必要操作不放在预览里。",
      Demo: MemberPreview,
      compact: true,
      source: source(
        "Avatar, Button, HoverCard",
        `  return (
    <HoverCard
      width={250}
      withArrow
      title="林晓"
      trigger={<Button variant="ghost">林晓 · 项目负责人</Button>}
      content={
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar name="林晓" />
          <div>设计团队<br />负责组件规范与评审</div>
        </div>
      }
    />
  );`,
      ),
    },
  ],
  Menu: [
    {
      id: "common-view-preferences",
      title: "复选项与单选视图",
      note: "视图只能选择一个，归档记录可独立显示；不影响菜单的普通操作。",
      Demo: ViewPreferences,
      compact: true,
      source: source(
        "Menu",
        `  const [archived, setArchived] = React.useState(false);
  const [view, setView] = React.useState("list");
  return (
    <div>
      <Menu label="视图偏好" items={[
        { type: "checkbox", key: "archived", label: "显示归档", checked: archived, onCheckedChange: setArchived },
        { type: "divider", key: "separator" },
        { type: "radio-group", key: "view", label: "布局", value: view, onValueChange: setView,
          children: [{ key: "list", label: "列表" }, { key: "grid", label: "网格" }] },
      ]} />
      <p role="status">{view === "list" ? "列表视图" : "网格视图"} · {archived ? "显示" : "隐藏"}归档</p>
    </div>
  );`,
      ),
    },
  ],
  ContextMenu: [
    {
      id: "common-row-context",
      title: "表行上下文操作",
      note: "右击不同记录执行各自的操作；同样的命令也可从行内按钮调用。",
      Demo: RowContext,
      compact: true,
      source: source(
        "Button, ContextMenu, Popover",
        `  const [status, setStatus] = React.useState("尚未执行操作");
  return (
    <div>
      {["设计评审", "项目周报"].map((name) => {
        const items = [
          { key: "rename", label: "重命名" },
          { key: "archive", label: "移动到归档" },
        ];
        const select = (key: string) => setStatus(
          (key === "rename" ? "重命名：" : "归档：") + name,
        );
        return (
          <ContextMenu key={name} items={items} onSelect={select}>
            <div style={{ display: "flex", gap: 12, alignItems: "center",
              justifyContent: "space-between", padding: 8, borderBlockEnd: "1px solid var(--mt-border)" }}>
              <span>{name}</span>
              <Popover.Menu label={name + "的操作"} items={items} onSelect={select}
                trigger={<Button size="sm" aria-label={name + "的操作"}>操作</Button>} />
            </div>
          </ContextMenu>
        );
      })}
      <p role="status">{status}</p>
    </div>
  );`,
      ),
    },
  ],
  Dialog: [
    {
      id: "common-dialog-form",
      title: "受控表单与页脚提交",
      note: "保存使用表单校验；取消不会提交更改。",
      Demo: DialogForm,
      compact: true,
      source: source(
        "Button, Dialog, Input",
        `  const formId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("项目周报");
  return (
    <div>
      <p role="status">当前名称：{name}</p>
      <Dialog
        title="修改文档名称"
        open={open}
        onOpenChange={setOpen}
        trigger={<Button>编辑名称</Button>}
        footer={<>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button variant="solid" tone="accent" type="submit" form={formId}>保存</Button>
        </>}
      >
        <form id={formId} onSubmit={(event) => {
          event.preventDefault();
          setName(String(new FormData(event.currentTarget).get("name")));
          setOpen(false);
        }}>
          <Input aria-label="文档名称" name="name" defaultValue={name} required />
        </form>
      </Dialog>
    </div>
  );`,
      ),
    },
  ],
  ConfirmDialog: [
    {
      id: "common-confirm-async",
      title: "异步确认与重试",
      note: "第一次模拟归档失败，不关闭确认框；重试成功后才更新状态。",
      Demo: ConfirmAsync,
      compact: true,
      source: source(
        "Button, ConfirmDialog",
        `  const [status, setStatus] = React.useState("尚未归档");
  const attempt = React.useRef(0);
  return (
    <div>
      <ConfirmDialog
        title="归档当前项目？"
        description="归档后仍可在历史记录中查找。"
        trigger={<Button>归档项目</Button>}
        confirmText="确认归档"
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 450));
          if (attempt.current++ === 0) {
            throw new Error("归档失败，请重试");
          }
          setStatus("项目已归档");
        }}
      />
      <p role="status">{status}</p>
    </div>
  );`,
      ),
    },
  ],
  FloatingWindow: [
    {
      id: "common-floating-memo",
      title: "可最小化的临时记事",
      note: "输入内容后用标题栏最小化，再从角落恢复；同时仍可操作背景。",
      Demo: FloatingMemo,
      compact: true,
      source: source(
        "Button, FloatingWindow",
        `  const [count, setCount] = React.useState(0);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <FloatingWindow
        title="临时记事"
        initialSize={{ width: 360, height: 220 }}
        storageKey="mtone-docs-interactive-memo"
        trigger={<Button>打开记事窗口</Button>}
      >
        <textarea aria-label="临时笔记" placeholder="输入后最小化窗口…" rows={4}
          style={{ boxSizing: "border-box", width: "100%", resize: "vertical" }} />
      </FloatingWindow>
      <Button onClick={() => setCount(count + 1)}>背景操作（{count}）</Button>
    </div>
  );`,
      ),
    },
  ],
  ToastProvider: [
    {
      id: "common-toast-promise",
      title: "异步任务状态",
      note: "同一条通知从处理中变为成功或失败；按钮可分别模拟两种结果。",
      Demo: PromiseToast,
      compact: true,
      source: source(
        "Button, ToastProvider, useToast",
        `  return <ToastProvider><Actions /></ToastProvider>;`,
        `function Actions() {
  const toast = useToast();

  function exportReport(succeeds: boolean) {
    const task = new Promise<string>((resolve, reject) => {
      setTimeout(() => {
        if (succeeds) resolve("项目周报.csv");
        else reject(new Error("导出失败"));
      }, 750);
    });

    toast.promise(task, {
      loading: { type: "loading", title: "正在导出" },
      success: (file) => ({ type: "success", title: "导出成功：" + file }),
      error: { type: "error", title: "导出失败，请重试" },
    });
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Button onClick={() => exportReport(true)}>模拟成功</Button>
      <Button onClick={() => exportReport(false)}>模拟失败</Button>
    </div>
  );
}`,
      ),
    },
  ],
  Spinner: [
    {
      id: "common-inline-spinner",
      title: "仅标记正在同步的记录",
      note: "局部状态只属于正在同步的文件，不遮罩或禁用同一列表里的其他操作。",
      Demo: InlineSpinner,
      compact: true,
      source: source(
        "Button, Spinner",
        `  const [running, setRunning] = React.useState(true);
  const [copies, setCopies] = React.useState(0);
  const row = { display: "flex", flexWrap: "wrap" as const, alignItems: "center", gap: 10 };
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={row}>
        <span>项目周报</span>
        {running ? <Spinner label="正在同步项目周报" /> : <span role="status">同步已完成</span>}
        <Button size="sm" onClick={() => setRunning(!running)}>{running ? "模拟完成" : "重新同步"}</Button>
      </div>
      <div style={row}>
        <span>评审记录</span>
        <Button size="sm" onClick={() => setCopies(copies + 1)}>创建副本（{copies}）</Button>
      </div>
    </div>
  );`,
      ),
    },
  ],
  LoadingOverlay: [
    {
      id: "common-overlay-progress",
      title: "遮罩里的确定进度",
      note: "任务可报告进度时，用自定义 loader 展示百分比。进度更新控制放在遮罩外，本例不会上传文件。",
      Demo: OverlayProgress,
      compact: true,
      source: source(
        "Button, LoadingOverlay, Progress",
        `  const [progress, setProgress] = React.useState(25);
  const uploading = progress < 100;
  return (
    <div>
      <Button onClick={() => setProgress(uploading ? Math.min(progress + 25, 100) : 25)}>
        {uploading ? "推进上传进度" : "重新开始"}
      </Button>
      <div style={{ position: "relative", marginTop: 12, minHeight: 96, padding: 12,
        border: "1px solid var(--mt-border)", borderRadius: 6 }}>
        <p>{uploading ? "等待附件上传完成" : "附件已就绪"}</p>
        <LoadingOverlay visible={uploading} label="正在上传附件"
          loader={<div style={{ width: 144, maxWidth: "100%" }}>
            <Progress label="附件上传进度" value={progress} showInfo />
          </div>} />
      </div>
    </div>
  );`,
      ),
    },
  ],
  Skeleton: [
    {
      id: "common-skeleton-profile",
      title: "资料卡加载占位",
      note: "用头像和文字占位匹配最终布局，通过 aria-busy 标明区域加载。",
      Demo: SkeletonProfile,
      compact: true,
      source: source(
        "Avatar, Button, Skeleton",
        `  const [loading, setLoading] = React.useState(true);
  return (
    <div>
      <Button onClick={() => setLoading(!loading)}>{loading ? "显示资料" : "显示骨架"}</Button>
      <div aria-label="成员资料" aria-busy={loading} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52 }}>
        {loading ? <>
          <Skeleton style={{ width: 40, height: 40, borderRadius: "50%" }} />
          <div style={{ display: "grid", gap: 6 }}>
            <Skeleton style={{ width: 64, height: 14 }} />
            <Skeleton style={{ width: 120, height: 12 }} />
          </div>
        </> : <><Avatar name="林晓" size={40} /><div>林晓<br />项目负责人</div></>}
      </div>
    </div>
  );`,
      ),
    },
  ],
  Empty: [
    {
      id: "common-empty-results",
      title: "搜索无结果与清除条件",
      note: "用空状态说明当前筛选结果，并提供直接恢复的操作。",
      Demo: EmptyResults,
      compact: true,
      source: source(
        "Button, Empty, Input",
        `  const [query, setQuery] = React.useState("月度");
  const documents = ["项目周报", "评审记录"];
  const results = documents.filter((name) => name.includes(query));
  return (
    <div>
      <Input aria-label="搜索项目文档" value={query} onChange={(event) => setQuery(event.target.value)} />
      {results.length === 0 ? <Empty title="找不到匹配的文档"
        description="试试更短的关键词，或清除搜索条件。"
        action={<Button onClick={() => setQuery("")}>清除条件</Button>} />
        : <ul>{results.map((name) => <li key={name}>{name}</li>)}</ul>}
    </div>
  );`,
      ),
    },
  ],
};
