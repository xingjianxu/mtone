import TopbarExample from "./inline-demos/topbar-usage";
import AppLayoutExample from "./inline-demos/app-layout-usage";
import NavGroupExample from "./inline-demos/nav-group-usage";
import HoverMarqueeExample from "./inline-demos/hover-marquee-usage";
import NavSubmenuExample from "./secondary-demos/nav-submenu-usage";
import ContainerExample from "./secondary-demos/container-usage";
import PageLayoutExample from "./secondary-demos/page-layout-usage";
import CheckCardExample from "./secondary-demos/check-card-usage";
import { CardGroupExample } from "./card-group-example";
import QuestionnaireExample from "./secondary-demos/questionnaire-usage";
import { aiExamples } from "./ai-demos/examples";
import { InputExample } from "./input-example";
import { ListExample } from "./list-example";
import LocalDataListDemo from "./data-list-demos/local";
import { BreadcrumbExample } from "./breadcrumb-example";
import { ProgressExamples } from "./ProgressExamples";
import { FieldsetExample } from "./fieldset-example";
import { LoadingOverlayExample } from "./loading-overlay-example";
import { HoverCardExample } from "./hover-card-example";
import { MenubarExample } from "./menubar-example";
import { TypographyExample } from "./typography-example";
import { TransferExample } from "./transfer-example";
import { TreeSelectExample } from "./tree-select-example";
import { CascaderExample } from "./cascader-example";
import { AutoCompleteExample } from "./auto-complete-example";
import { TabsExample } from "./tabs-example";
import { TableOfContentsExample } from "./table-of-contents-example";
import { ImageExample } from "./image-example";
import { TreeExample } from "./tree-example";
import { TimelineExample } from "./timeline-example";
import { AffixExample } from "./affix-example";
import { ResultExample } from "./result-example";
import { AvatarExample } from "./avatar-example";
import { PopconfirmExample } from "./popconfirm-example";
import { RateExample } from "./rate-example";
import { CalendarExample } from "./calendar-example";
import { MentionsExample } from "./mentions-example";
import TableNative from "./inline-demos/table-native";
import { DataTableExample } from "./table-example";
import { SplitterExample } from "./splitter-example";
import { CardExample } from "./card-example";
import { FormExample, FormItemExample } from "./form-example";
import { SpotlightExample } from "./spotlight-example";
import { ToastAction } from "./toast-example";
import { AdminLayoutExample } from "./admin-layout-example";
import React, { useState } from "react";
import * as M from "../../packages/mtone/src";
import { ChevronDown, ChevronRight, BookOpen, FileText, Folder, Plus, Search, Star } from "lucide-react";

const options = [
  { value: "design", label: "产品设计" },
  { value: "research", label: "研究笔记" },
  { value: "engineering", label: "技术文档" },
];
const rowStyle: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
  alignItems: "center",
};
const stackStyle: React.CSSProperties = {
  display: "grid",
  gap: 12,
  width: "100%",
  maxWidth: 460,
};

/** A local-only upload adapter: no file bytes are sent to any server. */
const simulateUpload: M.UploadAdapter = (_file, { signal, onProgress }) =>
  new Promise<void>((resolve, reject) => {
    let progress = 0;
    const abort = () => {
      clearInterval(timer);
      reject(new DOMException("Cancelled", "AbortError"));
    };
    const timer = setInterval(() => {
      progress += 20;
      onProgress(progress);
      if (progress >= 100) {
        clearInterval(timer);
        signal.removeEventListener("abort", abort);
        resolve();
      }
    }, 220);
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
  });

export function ComponentExample({
  name,
  compact = false,
}: {
  name: string;
  compact?: boolean;
}) {
  // A keyed inner component resets each demonstration when its document changes.
  return <ExampleBody key={name} name={name} compact={compact} />;
}

function ExampleBody({ name, compact }: { name: string; compact: boolean }) {
  const [text, setText] = useState("设计规范");
  const [checked, setChecked] = useState(true);
  const [value, setValue] = useState<string | null>("design");
  const [number, setNumber] = useState<number | null>(40);
  const [date, setDate] = useState("2026-11-15");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [visible, setVisible] = useState(true);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<React.Key[]>([]);
  const output = notice ? (
    <M.Text role="status" muted>
      {notice}
    </M.Text>
  ) : null;
  const documents: M.DocumentItem[] = [
    {
      id: "guide",
      title: "知识库使用指南",
      description: "从一个想法开始",
      updatedAt: "今天",
      onClick: () => setNotice("已选择：知识库使用指南"),
    },
    {
      id: "notes",
      title: "项目研究笔记",
      description: "值得保留的观察",
      updatedAt: "昨天",
      onClick: () => setNotice("已选择：项目研究笔记"),
    },
  ];
  const menuItems: M.MenuItem[] = [
    { key: "open", label: "打开文档", icon: <FileText size={14} /> },
    { key: "favorite", label: "加入收藏", shortcut: "⌘D" },
    { key: "disabled", label: "不可用操作", disabled: true },
    { key: "delete", label: "移至回收站（演示）", danger: true },
  ];
  const field = (
    <M.Form.Item
      label="名称"
      description="示例仅修改当前页面，不保存到服务器。"
    >
      <M.Input value={text} onChange={(e) => setText(e.target.value)} />
    </M.Form.Item>
  );
  const properties = (
    <M.PropertyList>
      <M.PropertyItem label="类型">文档</M.PropertyItem>
      <M.PropertyItem label="标签">
        <M.Tag tone="green">研究</M.Tag>
      </M.PropertyItem>
      <M.PropertyItem label="负责人">
        <M.Avatar name="林" />
      </M.PropertyItem>
    </M.PropertyList>
  );

  const AiExample = aiExamples[name];
  if (AiExample) return <AiExample />;

  switch (name) {
    case "SplitterLayout":
      return <SplitterExample />;
    case "Spotlight":
      return <SpotlightExample />;
    case "Container":
      return <ContainerExample />;
    case "Topbar":
      return <TopbarExample />;
    case "AppLayout":
      return <AppLayoutExample />;
    case "PageLayout":
      return <PageLayoutExample />;
    case "Toolbar":
      return (
        <div style={{ width: 240, maxWidth: "100%" }}>
          <M.Toolbar aria-label="项目操作" background="gray"
            search={<M.Input.Search aria-label="搜索项目" placeholder="搜索" />}
            end={<M.Button variant="solid">新建</M.Button>} />
        </div>
      );
    case "AdminLayout":
      return <AdminLayoutExample compact={compact} />;
    case "Button":
      return (
        <div style={stackStyle}>
          <div style={rowStyle}>
            {(["solid", "outline", "dashed", "soft", "ghost", "link"] as const).map(
              (variant) => (
                <M.Button
                  key={variant}
                  variant={variant}
                  onClick={() => setNotice(`点击了 ${variant}`)}
                >
                  {variant}
                </M.Button>
              ),
            )}
            <M.Button
              tone="danger"
              onClick={() => setNotice("危险操作样式演示，未删除任何内容")}
            >
              删除
            </M.Button>
            <M.Button
              variant="solid" tone="accent"
              onClick={() =>
                setNotice("两步验证按钮样式演示，不会更改安全设置")
              }
            >
              启用两步验证
            </M.Button>
            <M.Button variant="solid" tone="accent" loading>
              保存中
            </M.Button>
            <M.Button variant="solid" tone="accent" disabled>
              不可用
            </M.Button>
            <M.Button disabled>不可用</M.Button>
          </div>
          {output}
        </div>
      );
    case "ButtonGroup":
      return (
        <div style={stackStyle}>
          <M.ButtonGroup aria-label="文档操作">
            <M.Button onClick={() => setNotice("已选择新建")}>新建</M.Button>
            <M.Button onClick={() => setNotice("已选择复制")}>复制</M.Button>
            <M.Button onClick={() => setNotice("已选择归档")}>归档</M.Button>
          </M.ButtonGroup>
          <M.ButtonGroup connected aria-label="相连文档操作">
            <M.Button onClick={() => setNotice("已选择复制")}>复制</M.Button>
            <M.Button onClick={() => setNotice("已选择粘贴")}>粘贴</M.Button>
            <M.Button onClick={() => setNotice("已选择归档")}>归档</M.Button>
          </M.ButtonGroup>
          <M.ButtonGroup connected aria-label="危险操作">
            <M.Button tone="danger" variant="solid" onClick={() => setNotice("删除示例")}>删除</M.Button>
            <M.Button tone="danger" variant="solid" onClick={() => setNotice("永久删除示例")}>永久删除</M.Button>
          </M.ButtonGroup>
          <M.ButtonGroup connected aria-label="导出文档">
            <M.Button onClick={() => setNotice("已选择导出 PDF")}>导出 PDF</M.Button>
            <M.Popover.Menu
              trigger={<M.Button iconOnly aria-label="更多导出格式"><ChevronDown size={14} /></M.Button>}
              items={[
                { key: "markdown", label: "导出 Markdown", onSelect: () => setNotice("已选择导出 Markdown") },
                { key: "html", label: "导出 HTML", onSelect: () => setNotice("已选择导出 HTML") },
              ]}
            />
          </M.ButtonGroup>
          {output}
        </div>
      );
    case "CheckCard":
      return <CheckCardExample />;
    case "Questionnaire":
      return <QuestionnaireExample />;
    case "Input":
      return <InputExample compact={compact} />;
    case "TableOfContents":
      return <TableOfContentsExample compact={compact} />;
    case "Image":
    case "ImageGroup":
    case "ImagePreview":
      return <ImageExample compact={compact} variant={name} />;
    case "Timeline":
      return <TimelineExample compact={compact} />;
    case "Rate":
      return <RateExample compact={compact} />;
    case "Affix":
      return <AffixExample compact={compact} />;
    case "Result":
      return <ResultExample compact={compact} />;
    case "Calendar":
      return <CalendarExample compact={compact} />;
    case "Transfer": return <TransferExample compact={compact} />;
    case "TreeSelect": return <TreeSelectExample compact={compact} />;
    case "CascaderPanel": return <CascaderExample panelOnly />;
    case "Cascader": return <CascaderExample compact={compact} />;
    case "AutoComplete": return <AutoCompleteExample compact={compact} />;
    case "MentionInput":
      return <MentionsExample compact={compact} />;
    case "Fieldset":
      return <FieldsetExample />;
    case "Form":
      return compact ? (
        <FormExample />
      ) : (
        <div style={stackStyle}>
          <FormExample />
          <section>
            <h4>Form.Item · 字段校验</h4>
            <FormItemExample />
          </section>
        </div>
      );
    case "Checkbox":
      return (
        <div style={stackStyle}>
          <M.Checkbox
            label="接收更新提醒"
            checked={checked}
            onCheckedChange={setChecked}
          />
          <M.Checkbox label="部分选中" indeterminate />
          <M.Checkbox label="不可用" disabled />
          <M.Text muted>{checked ? "提醒已开启" : "提醒已关闭"}</M.Text>
        </div>
      );
    case "Switch":
      return (
        <div style={rowStyle}>
          <M.Switch
            label="自动保存（演示）"
            checked={checked}
            onCheckedChange={setChecked}
          />
          <M.Text muted>{checked ? "已开启" : "已关闭"}</M.Text>
        </div>
      );
    case "RadioGroup":
      return (
        <M.RadioGroup
          label="文档分类"
          options={options}
          value={value ?? "design"}
          onValueChange={setValue}
        />
      );
    case "Select":
      return (
        <div style={stackStyle}>
          <M.Select
            label="选择知识库"
            options={options}
            value={value}
            onValueChange={setValue}
          />
          <M.Text muted>选中值：{value ?? "无"}</M.Text>
        </div>
      );
    case "TagToggleGroup":
      return <M.TagToggleGroup aria-label="主题" defaultValue={["design"]} options={[{value:"design",label:"设计"},{value:"research",label:"研究"},{value:"development",label:"开发"}]} />;
    case "Slider":
      return (
        <div style={stackStyle}>
          <M.Slider
            label="完成进度"
            min={0}
            max={100}
            step={5}
            value={number ?? 0}
            onValueChange={setNumber}
          />
          <M.Text muted>{number}%</M.Text>
        </div>
      );
    case "Input.Number":
      return (
        <div style={stackStyle}>
          <M.Input.Number
            label="每页数量"
            min={1}
            max={100}
            value={number}
            onValueChange={setNumber}
          />
          <M.Text muted>允许 1–100；当前值：{number ?? "空"}</M.Text>
        </div>
      );
    case "DatePicker":
      return (
        <div style={stackStyle}>
          <M.DatePicker
            label="截止日期"
            value={date}
            onValueChange={setDate}
            clearable
          />
          <M.Text muted>日历由浏览器提供，当前值：{date || "未选择"}</M.Text>
        </div>
      );
    case "Sidebar":
      return (
        <M.Sidebar
          collapsible
          aria-label="工作空间导航"
          style={{ maxWidth: 240 }}
        >
          <M.NavGroup label="工作空间">
            <M.NavItem
              active={value === "design"}
              icon={<Folder size={15} />}
              onClick={() => setValue("design")}
            >
              产品设计
            </M.NavItem>
            <M.NavItem
              active={value === "research"}
              icon={<BookOpen size={15} />}
              onClick={() => setValue("research")}
            >
              研究笔记
            </M.NavItem>
          </M.NavGroup>
        </M.Sidebar>
      );
    case "NavSubmenu":
      return <NavSubmenuExample />;
    case "NavGroup":
      return <NavGroupExample />;
    case "NavItem":
      return (
        <div style={{ width: 220 }}>
          <M.NavItem
            active={checked}
            icon={<Star size={15} />}
            onClick={() => setChecked(!checked)}
          >
            收藏夹
          </M.NavItem>
        </div>
      );
    case "Breadcrumb":
      return <BreadcrumbExample />;
    case "Tree":
      return <TreeExample compact={compact} />;
    case "Tabs":
      return <TabsExample compact={compact} />;
    case "Pagination":
      return (
        <div style={stackStyle}>
          <M.Pagination
            total={85}
            pageSize={10}
            page={page}
            onPageChange={setPage}
          />
          <M.Text muted>当前第 {page} 页</M.Text>
        </div>
      );
    case "Menubar":
      return <MenubarExample />;
    case "Menu":
      return (
        <div style={{ ...stackStyle, justifyItems: "start" }}>
          <M.Menu
            label="文档操作"
            items={[
              { type: "group", key: "documents", label: "文档操作", children: menuItems },
              { type: "divider", key: "divider" },
              { type: "group", key: "sharing", label: "共享与导出", children: [
                { key: "export", label: "导出", children: [
                  { key: "PDF", label: "PDF" },
                  { key: "Markdown", label: "Markdown" },
                  { key: "Word", label: "Word（不可用）", disabled: true },
                ] },
                { key: "share", label: "共享", children: [
                  { key: "copy-link", label: "复制链接" },
                  { key: "invite", label: "邀请成员" },
                ] },
              ] },
            ]}
            onSelect={setNotice}
          />
          {output}
        </div>
      );
    case "ContextMenu":
      return (
        <div style={stackStyle}>
          <M.ContextMenu items={menuItems} onSelect={setNotice}>
            <div
              tabIndex={0}
              style={{
                padding: 32,
                border: "1px dashed var(--mt-border)",
                borderRadius: 4,
              }}
            >
              在这里点击右键或使用键盘菜单键
            </div>
          </M.ContextMenu>
          {output}
        </div>
      );
    case "HoverCard":
      return <HoverCardExample />;
    case "Popover":
      return (
        <div style={{ ...stackStyle, justifyItems: "start" }}>
          <M.Popover
            title="文档信息"
            trigger={<M.Button>查看信息</M.Button>}
            content={<div style={{ minWidth: 180 }}>{properties}</div>}
          />
          <M.Popover.Menu
            trigger={<M.Button>文档操作</M.Button>}
            items={menuItems}
            onSelect={setNotice}
          />
          <M.Popover.Menu
            trigger={<M.Button>右对齐菜单，宽度 240px</M.Button>}
            width={240}
            align="right"
            items={menuItems}
            onSelect={setNotice}
          />
          {output}
        </div>
      );
    case "Tooltip":
      return (
        <M.Tooltip content="搜索当前知识库">
          <M.Button iconOnly aria-label="搜索">
            <Search size={16} />
          </M.Button>
        </M.Tooltip>
      );
    case "CardGroup":
      return <CardGroupExample />;
    case "Card":
      return <CardExample />;
    case "HoverMarquee":
      return <HoverMarqueeExample />;
    case "Blockquote":
      return <M.Typography.Blockquote cite="— mtone 设计笔记">让内容成为主角，用一致的间距建立层次。</M.Typography.Blockquote>;
    case "Typography":
    case "Text":
    case "Title":
    case "Paragraph":
    case "Link":
      if (compact) {
        if (name === "Title") return <M.Typography.Title level={3}>清晰的标题</M.Typography.Title>;
        if (name === "Text") return <M.Typography.Text muted>简洁的辅助文字</M.Typography.Text>;
        if (name === "Paragraph") return <M.Typography.Paragraph>让内容清晰、有层次，用一致的间距组织正文。</M.Typography.Paragraph>;
        if (name === "Link") return <M.Typography.Link href="#/components/Typography?section=Link">阅读文档</M.Typography.Link>;
        return <div><M.Typography.Title level={3}>内容与层次</M.Typography.Title><M.Typography.Text muted>标题、文本、段落、链接与引用</M.Typography.Text></div>;
      }
      return <TypographyExample />;
    case "Divider":
      return (
        <div style={{ width: "100%" }}>
          <M.Text>默认分隔</M.Text>
          <M.Divider />
          <M.Divider titlePlacement="start">基本信息</M.Divider>
          <M.Divider variant="dashed">虚线标题</M.Divider>
          <M.Divider variant="dotted" titlePlacement="end" plain>
            更多内容
          </M.Divider>
          <M.Divider size="sm" />
          <M.Divider size="lg" />
          <span>编辑</span>
          <M.Divider orientation="vertical" />
          <span>归档</span>
        </div>
      );
    case "InlineList":
      return (
        <M.InlineList aria-label="事项元信息">
          <M.InlineList.Group aria-label="参与者">
            <M.InlineList.Item label="作者">
              <M.InlineList.Link href="https://github.com/xingjianxu">xingjianxu</M.InlineList.Link>
            </M.InlineList.Item>
            <M.InlineList.Item label="审核人">李四</M.InlineList.Item>
          </M.InlineList.Group>
          <M.InlineList.Status>已关闭</M.InlineList.Status>
          <M.InlineList.Time dateTime="2026-12-05T09:30:00+08:00">3 小时前</M.InlineList.Time>
        </M.InlineList>
      );
    case "InlineListSeparators":
      return (
        <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
          <M.InlineList aria-label="斜线" separator={M.InlineList.separators.slash}>
            <span>项目</span><span>文档</span><span>已归档</span>
          </M.InlineList>
          <M.InlineList aria-label="图标" separator={<ChevronRight />}>
            <span>草稿</span>{null}<span>审核</span><span>发布</span>
          </M.InlineList>
        </div>
      );
    case "DataList":
      return compact ? (
        <M.DataList
          aria-label="文档管理预览"
          items={documents.slice(0, 2)}
          getKey={(item) => item.id}
          renderItem={(item) => <M.Text>{item.title}</M.Text>}
        />
      ) : <LocalDataListDemo />;
    case "List":
      return <ListExample compact={compact} />;
    case "ListItem":
      return (
        <M.List>
          <M.ListItem
            icon={<FileText size={16} />}
            description="今天更新"
            actions={<M.Tag>设计</M.Tag>}
          >
            组件规范
          </M.ListItem>
          <M.ListItem icon={<FileText size={16} />} description="昨天更新">
            研究笔记
          </M.ListItem>
        </M.List>
      );
    case "DocumentList":
      return (
        <div style={stackStyle}>
          <M.DocumentList items={documents} />
          {output}
        </div>
      );
    case "DocumentCard":
      return (
        <div style={stackStyle}>
          <M.DocumentCard {...documents[0]} />
          {output}
        </div>
      );
    case "Table":
      return <TableNative compact={compact} />;
    case "DataTable":
      return <DataTableExample compact={compact} />;
    case "Tag": {
      return (
        <div style={rowStyle}>
          {(
            ["neutral", "blue", "green", "orange", "red", "purple"] as const
          ).map((tone) => (
            <M.Tag key={tone} tone={tone}>
              {tone}
            </M.Tag>
          ))}
          {visible ? (
            <M.Tag closable onClose={() => setVisible(false)}>可移除</M.Tag>
          ) : (
            <M.Button onClick={() => setVisible(true)}>恢复标签</M.Button>
          )}
        </div>
      );
    }
    case "Status":
      return (
        <div style={rowStyle}>
          <M.Status>未开始</M.Status>
          <M.Status tone="orange">进行中</M.Status>
          <M.Status tone="green">已完成</M.Status>
        </div>
      );
    case "Popconfirm":
      return <PopconfirmExample compact={compact} />;
    case "Avatar":
      return <AvatarExample compact={compact} />;
    case "AvatarGroup":
      return (
        <M.AvatarGroup
          items={[
            { name: "林" },
            { name: "陈" },
            { name: "王" },
            { name: "李" },
            { name: "周" },
          ]}
          max={3}
        />
      );
    case "Progress":
      return <ProgressExamples compact={compact} />;
    case "PropertyList":
    case "PropertyItem":
      return properties;
    case "Dialog":
      return (
        <div style={{ display: "grid", gap: 12 }}>
        {!compact && <M.Checkbox checked={checked} onCheckedChange={setChecked} label="阻止点击对话框外部关闭（modal）" />}
        <M.Dialog
          modal={checked}
          title="新建知识库"
          description="此示例只更新当前页面状态。"
          open={open}
          onOpenChange={setOpen}
          trigger={<M.Button>打开弹窗</M.Button>}
          footer={
            <>
              <M.Button onClick={() => setOpen(false)}>取消</M.Button>
              <M.Button variant="solid" onClick={() => setOpen(false)}>
                完成
              </M.Button>
            </>
          }
        >
          {field}
        </M.Dialog>
        </div>
      );
    case "Drawer":
      return (
        <div style={rowStyle}>
          <M.Drawer placement="left" title="左侧抽屉" trigger={<M.Button>从左侧打开</M.Button>}>
            {properties}
          </M.Drawer>
          <M.Drawer title="右侧抽屉" trigger={<M.Button>从右侧打开</M.Button>}>
            {properties}
          </M.Drawer>
        </div>
      );
    case "FloatingWindow":
      return (
        <M.FloatingWindow title="项目备注" trigger={<M.Button>打开浮动窗口</M.Button>}>
          <M.Text>记录项目待办和更新。</M.Text>
        </M.FloatingWindow>
      );
    case "ConfirmDialog":
      return (
        <div style={stackStyle}>
          <M.ConfirmDialog
            title="确认归档这份示例文档？"
            description="这是本地演示，不会修改真实文档。"
            trigger={<M.Button tone="danger">归档文档</M.Button>}
            confirmText="确认归档"
            onConfirm={() => setNotice("已确认示例操作")}
          />
          {output}
        </div>
      );
    case "GlobalNotice":
      return <M.GlobalNotice title="维护提醒">请提前保存正在编辑的内容。</M.GlobalNotice>;
    case "Alert":
      return (
        <div style={stackStyle}>
          {visible ? (
            <M.Alert
              tone="success"
              title="保存成功"
              onClose={() => setVisible(false)}
            >
              你可以关闭这条提示。
            </M.Alert>
          ) : (
            <M.Button onClick={() => setVisible(true)}>重新显示</M.Button>
          )}
          <M.Alert tone="warning" title="请检查内容">
            这是状态样式演示。
          </M.Alert>
        </div>
      );
    case "ToastProvider":
      return (
        <M.ToastProvider timeout={3500} limit={3}>
          <ToastAction compact={compact} />
        </M.ToastProvider>
      );
    case "Empty":
      return (
        <div style={stackStyle}>
          <M.Empty
            title="还没有文档"
            description="创建第一份文档，记录新的想法。"
            action={
              <M.Button
                icon={<Plus size={14} />}
                onClick={() => setNotice("点击了新建入口（演示）")}
              >
                新建文档
              </M.Button>
            }
          />
          {output}
        </div>
      );
    case "Skeleton":
      return (
        <div style={stackStyle} aria-label="内容加载占位">
          <M.Skeleton style={{ height: 24, width: "45%" }} />
          <M.Skeleton style={{ height: 14, width: "100%" }} />
          <M.Skeleton style={{ height: 14, width: "75%" }} />
        </div>
      );
    case "LoadingOverlay":
      return <LoadingOverlayExample />;
    case "Spinner":
      return (
        <div style={rowStyle}>
          <M.Spinner label="正在加载文档" />
          <M.Text muted>正在加载文档…</M.Text>
        </div>
      );
    case "Upload": {
      return (
        <div style={stackStyle}>
          <M.Upload
            upload={simulateUpload}
            accept=".pdf,.txt,image/*"
            maxSize={5 * 1024 * 1024}
          />
          <M.Text muted>
            模拟上传：文件不会发送到服务器。支持 PDF、TXT、图片，单文件最大 5
            MB。
          </M.Text>
        </div>
      );
    }
    case "ShortcutsProvider":
      return <M.Text>在应用中注册快捷键，按场景切换作用域。</M.Text>;
    case "MtoneProvider":
      return (
        <div style={stackStyle}>
          <M.MtoneProvider
            locale="en"

            tokens={{ "--mt-primary": "#436653" }}
          >
            <div style={rowStyle}>
              <M.Button variant="solid">Save changes</M.Button>
              <M.Select label="Category" options={options} />
              <M.Empty />
            </div>
          </M.MtoneProvider>
          <M.Text muted>局部使用英文和自定义主题。</M.Text>
        </div>
      );
    case "MtoneScope":
      return (
        <M.MtoneScope
          style={{
            padding: 16,
            border: "1px solid var(--mt-border)",
            borderRadius: 4,
          }}
        >
          <M.Text>此区域继承当前 Provider 的主题。</M.Text>
          <M.Divider />
          <M.Button>局部区域按钮</M.Button>
        </M.MtoneScope>
      );
    default:
      return (
        <M.Alert tone="error" title="未找到此组件的示例">
          请返回组件目录选择已实现的组件。
        </M.Alert>
      );
  }
}
