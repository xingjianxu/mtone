import type { CatalogEntry } from "./catalog";
import { useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  CircleCheck,
  FileText,
  Folder,
  Layers,
  Plus,
  Search,
  Settings,
  Star,
} from "lucide-react";
import * as M from "../../packages/mtone/src";
import "./gallery-preview.css";

const options = [
  { value: "design", label: "设计" },
  { value: "research", label: "研究" },
];
const documents = [
  { id: "guide", title: "设计指南", updatedAt: "今天" },
  { id: "notes", title: "研究笔记", updatedAt: "昨天" },
];
const nodes = [
  {
    id: "docs",
    label: "项目资料",
    children: [{ id: "guide", label: "设计指南" }],
  },
];
const menuItems = [
  { key: "open", label: "打开文档" },
  { key: "copy", label: "复制链接" },
];
const tabs = [
  { value: "overview", label: "概览", content: "文档已归档" },
  { value: "changes", label: "变更", content: "无待处理变更" },
];
const collapseItems = [
  { value: "access", label: "访问权限", content: "仅团队成员可见" },
  { value: "archive", label: "归档规则", content: "停用项目可归档" },
];
const places = [
  { value: "east", label: "华东", children: [{ value: "hz", label: "杭州" }] },
];
const note = "仅团队成员可见";
const image = {
  src: import.meta.env.BASE_URL + "block-editor-media/publish-flow.svg",
  alt: "流程示意图",
};
const aiSteps = [
  { id: "read", title: "读取目录", status: "completed" },
  { id: "write", title: "整理提纲", status: "running" },
] as const;

function Row({ children }: { children: ReactNode }) {
  return <div className="gallery-sample-row">{children}</div>;
}

function Surface({ children }: { children: ReactNode }) {
  return <div className="gallery-sample-surface">{children}</div>;
}

/* Layout thumbnails preserve the visible regions without mounting a second application shell. */
function LayoutThumbnail({
  name,
  nav = false,
  header = "工作区",
  footer,
  split = false,
}: {
  name: string;
  nav?: boolean;
  header?: string;
  footer?: string;
  split?: boolean;
}) {
  return (
    <figure aria-label={name} className="gallery-sample-layout">
      <div className="gallery-sample-layout-header">
        <Layers size={14} aria-hidden /> {header}
      </div>
      <div className="gallery-sample-layout-body">
        {nav && <span className="gallery-sample-layout-nav">概览</span>}
        <span>{split ? "文档列表" : "项目资料"}</span>
        {split && <span className="gallery-sample-layout-nav">预览</span>}
      </div>
      {footer && <div className="gallery-sample-layout-footer">{footer}</div>}
    </figure>
  );
}

function CalendarThumbnail() {
  return (
    <table className="gallery-sample-calendar">
      <caption>11 月 18 日 · 设计评审</caption>
      <thead>
        <tr>
          {["一", "二", "三", "四", "五", "六", "日"].map((day) => (
            <th scope="col" key={day}>
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {[16, 17, 18, 19, 20, 21, 22].map((day) => (
            <td key={day} aria-current={day === 18 ? "date" : undefined}>
              {day}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

function ThemeExample() {
  const [theme, setTheme] = useState<M.MtoneTheme>("system");
  return <M.ThemeModeSwitch value={theme} onValueChange={setTheme} />;
}

function PaginationExample() {
  const [page, setPage] = useState(1);
  return (
    <M.Pagination
      total={30}
      pageSize={10}
      size="sm"
      page={page}
      onPageChange={setPage}
    />
  );
}

function AiModelExample() {
  const [model, setModel] = useState("fast");
  return (
    <M.AiModelSelector
      value={model}
      onValueChange={setModel}
      models={[
        { value: "fast", label: "快速" },
        { value: "review", label: "审阅" },
      ]}
    />
  );
}

function ImagePreviewExample() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  return (
    <>
      <M.Button ref={opener} onClick={() => setOpen(true)}>
        预览图片
      </M.Button>
      <M.ImagePreview
        items={[image]}
        open={open}
        onOpenChange={setOpen}
        returnFocus={opener}
      />
    </>
  );
}

function ToastExample() {
  const toast = M.useToast();
  return (
    <M.Button onClick={() => toast.success({ title: "示例已保存" })}>
      显示通知
    </M.Button>
  );
}

function FormExample() {
  const [saved, setSaved] = useState(false);
  return (
    <M.Form onFinish={() => setSaved(true)}>
      <M.Form.Item name="project" label="项目名称" required>
        <M.Input placeholder="输入名称" />
      </M.Form.Item>
      <Row>
        <M.Button type="submit" size="sm">
          保存
        </M.Button>
        {saved && <output>已保存</output>}
      </Row>
    </M.Form>
  );
}

function AffixExample() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={scroller}
      className="gallery-sample-scroll"
      tabIndex={0}
      role="region"
      aria-label="滚动以固定标题"
    >
      <M.Affix target={() => scroller.current}>
        <div className="gallery-sample-layout-header">固定标题</div>
      </M.Affix>
      <M.List gap={6}>
        <M.ListItem>项目背景</M.ListItem>
        <M.ListItem>设计草案</M.ListItem>
        <M.ListItem>评审记录</M.ListItem>
        <M.ListItem>后续安排</M.ListItem>
      </M.List>
    </div>
  );
}

// Each entry supplies a compact, independent gallery sample. Full examples and
// their code belong to the component pages, so browsing never mounts them.
const previews = {
  Button: () => (
    <Row>
      <M.Button variant="solid" toggle={{ mode: "icon", preset: "star" }}>
        收藏
      </M.Button>
      <M.Button variant="outline" toggle>
        标记
      </M.Button>
    </Row>
  ),
  ButtonGroup: () => (
    <Row>
      <M.ButtonGroup connected aria-label="筛选视图">
        <M.Button toggle defaultPressed>
          项目
        </M.Button>
        <M.Button toggle>归档</M.Button>
      </M.ButtonGroup>
    </Row>
  ),
  Icon: () => (
    <Row>
      <M.Icon icon={CircleCheck} tone="success" />
      已保存
    </Row>
  ),
  Kbd: () => (
    <Row>
      <M.Kbd.Group separator="+">
        <M.Kbd>Ctrl</M.Kbd>
        <M.Kbd>K</M.Kbd>
      </M.Kbd.Group>
      搜索
    </Row>
  ),
  Typography: () => (
    <div>
      <M.Title level={4}>项目笔记</M.Title>
      <M.Text muted>标题与正文</M.Text>
    </div>
  ),
  Title: () => <M.Title level={4}>文档标题</M.Title>,
  Text: () => (
    <Row>
      <M.Text strong>强调</M.Text>
      <M.Text muted>辅助信息</M.Text>
    </Row>
  ),
  Paragraph: () => <M.Paragraph>用简短的段落说明这份文档的目标。</M.Paragraph>,
  Link: () => (
    <M.Link href="#/start" underline="solid">
      阅读快速开始
    </M.Link>
  ),
  Blockquote: () => <M.Blockquote>先把重要的事情写清楚。</M.Blockquote>,
  HoverMarquee: () => (
    <M.HoverMarquee>这是一段可在悬停时滚动的项目进展摘要</M.HoverMarquee>
  ),

  AppLayout: () => <LayoutThumbnail name="应用布局" nav header="知识库" />,
  AdminLayout: () => (
    <LayoutThumbnail
      name="后台布局"
      nav
      header="团队管理"
      footer="待处理 2 项"
    />
  ),
  PageLayout: () => (
    <LayoutThumbnail name="页面布局" header="项目详情" footer="版本记录" />
  ),
  ScrollLayout: () => (
    <M.ScrollLayout
      header={<span className="gallery-sample-slot">阅读记录</span>}
      footer={<span className="gallery-sample-slot">共 2 项</span>}
      contentProps={{ className: "gallery-sample-slot" }}
    >
      设计指南
      <br />
      研究笔记
    </M.ScrollLayout>
  ),
  Container: () => (
    <M.Container maxWidth={190} paddingInline={10}>
      <Surface>居中内容</Surface>
    </M.Container>
  ),
  Topbar: () => <LayoutThumbnail name="顶部栏" header="工作区 / 概览" />,
  Toolbar: () => (
    <M.Toolbar
      aria-label="项目操作"
      start={<M.Input.Search aria-label="搜索项目" placeholder="搜索" />}
    />
  ),
  SectionGroup: () => (
    <M.SectionGroup>
      <M.SectionGroup.Section title="项目成员">设计团队</M.SectionGroup.Section>
    </M.SectionGroup>
  ),
  Panel: () => (
    <M.Panel
      label="输出面板"
      items={[
        {
          value: "output",
          label: "输出",
          content: <span className="gallery-sample-slot">编译完成</span>,
        },
      ]}
    />
  ),
  SplitterLayout: () => (
    <LayoutThumbnail name="可调整分栏" header="阅读工作区" split />
  ),
  Divider: () => (
    <div>
      <M.Text>项目概要</M.Text>
      <M.Divider />
      <M.Text muted>更新记录</M.Text>
    </div>
  ),
  Affix: () => <AffixExample />,
  Collapse: () => (
    <M.Collapse defaultValue={["access"]} items={collapseItems.slice(0, 1)} />
  ),
  Accordion: () => (
    <M.Accordion defaultValue={["access"]} items={collapseItems} />
  ),

  Sidebar: () => (
    <M.Sidebar aria-label="工作空间导航">
      <M.NavItem active icon={<Folder size={14} />}>
        项目资料
      </M.NavItem>
      <M.NavItem icon={<Star size={14} />}>我的收藏</M.NavItem>
    </M.Sidebar>
  ),
  NavGroup: () => (
    <M.NavGroup label="工作空间">
      <M.NavItem active>项目资料</M.NavItem>
      <M.NavItem>研究笔记</M.NavItem>
    </M.NavGroup>
  ),
  NavItem: () => (
    <M.NavItem active icon={<Star size={14} />}>
      收藏夹
    </M.NavItem>
  ),
  NavSubmenu: () => (
    <M.NavSubmenu label="文档" defaultExpanded>
      <M.NavItem active>快速开始</M.NavItem>
    </M.NavSubmenu>
  ),
  Tabs: () => <M.Tabs label="文档视图" items={tabs} size="sm" />,
  Breadcrumb: () => (
    <M.Breadcrumb
      items={[{ label: "组件总览", href: "#/gallery" }, { label: "导航" }]}
    />
  ),
  Pagination: () => <PaginationExample />,
  TableOfContents: () => (
    <M.TableOfContents
      aria-label="文章目录"
      observe={false}
      items={[
        { id: "gallery", label: "组件总览", level: 2 },
        { id: "start", label: "快速开始", level: 2 },
      ]}
      getHref={({ id }) => "#/" + id}
    />
  ),

  Input: () => <M.Input aria-label="文档名称" placeholder="输入文档名称" />,
  "Input.Number": () => (
    <M.Input.Number label="数量" defaultValue={3} min={0} />
  ),
  AutoComplete: () => (
    <M.AutoComplete
      aria-label="邮箱地址"
      placeholder="输入邮箱地址"
      options={[{ value: "team@example.com", label: "team@example.com" }]}
    />
  ),
  MentionInput: () => (
    <M.MentionInput
      rows={1}
      aria-label="项目参与人"
      placeholder="输入 @ 提及成员"
      options={[{ value: "lin", label: "林同学" }]}
    />
  ),
  Select: () => (
    <M.Select label="项目分类" options={options} defaultValue="design" />
  ),
  TreeSelect: () => (
    <M.TreeSelect aria-label="项目资料" items={nodes} defaultValue="guide" />
  ),
  Cascader: () => (
    <M.Cascader
      aria-label="地区"
      options={places}
      defaultValue={["east", "hz"]}
    />
  ),
  CascaderPanel: () => (
    <M.CascaderPanel
      aria-label="地区面板"
      options={places}
      defaultValue={["east", "hz"]}
    />
  ),
  Transfer: () => (
    <Row>
      <Surface>
        待选
        <br />
        草稿
      </Surface>
      <ArrowRight size={14} aria-hidden />
      <Surface>
        已选
        <br />
        设计稿
      </Surface>
    </Row>
  ),
  Checkbox: () => <M.Checkbox label="订阅团队动态" defaultChecked />,
  RadioGroup: () => (
    <M.RadioGroup
      variant="segmented"
      label="项目分类"
      options={options}
      defaultValue="design"
    />
  ),
  Switch: () => <M.Switch label="自动保存" defaultChecked />,
  TagToggleGroup: () => (
    <M.TagToggleGroup aria-label="项目分类" options={options} />
  ),
  CheckCard: () => (
    <M.CheckCard title="每周简报" description="汇总项目进展" defaultChecked />
  ),
  Slider: () => <M.Slider label="音量" defaultValue={40} />,
  Rate: () => <M.Rate aria-label="内容评分" defaultValue={3.5} allowHalf />,
  DatePicker: () => <M.DatePicker label="交付日期" defaultValue="2026-11-18" />,
  Upload: () => (
    <M.Upload upload={async () => {}} accept=".txt,.pdf" multiple={false}>
      <span>模拟上传 · 文件仅留在本页</span>
    </M.Upload>
  ),
  Form: () => <FormExample />,
  Fieldset: () => (
    <M.Fieldset legend="访问权限">
      <M.Checkbox label="允许评论" defaultChecked />
    </M.Fieldset>
  ),
  SettingRow: () => (
    <M.SettingRow.Group>
      <M.SettingRow
        title="自动保存"
        description="保留草稿"
        control={(attrs) => <M.Switch {...attrs} defaultChecked />}
      />
    </M.SettingRow.Group>
  ),
  Questionnaire: () => (
    <Surface>
      <strong>想了解哪项内容？</strong>
      <M.RadioGroup
        variant="segmented"
        label="问卷主题"
        options={options}
        defaultValue="design"
      />
    </Surface>
  ),
  BlockEditor: () => (
    <Surface>
      <strong>会议记录</strong>
      <M.List>
        <M.ListItem>核对本周待办</M.ListItem>
      </M.List>
      <M.Text muted>独立编辑器包</M.Text>
    </Surface>
  ),

  Card: () => (
    <M.Card title="发布记录">
      <M.Tag tone="green">已发布</M.Tag>
    </M.Card>
  ),
  CardGroup: () => (
    <M.CardGroup columns={2} gap={8}>
      <M.Card title="草稿">3 份</M.Card>
      <M.Card title="归档">8 份</M.Card>
    </M.CardGroup>
  ),
  PropertyList: () => (
    <M.PropertyList>
      <M.PropertyItem label="类型">文档</M.PropertyItem>
      <M.PropertyItem label="状态">
        <M.Tag tone="green">已审阅</M.Tag>
      </M.PropertyItem>
    </M.PropertyList>
  ),
  PropertyItem: () => (
    <M.PropertyList>
      <M.PropertyItem label="所有者">设计团队</M.PropertyItem>
    </M.PropertyList>
  ),
  List: () => (
    <M.List as="ol">
      <M.ListItem>整理资料</M.ListItem>
      <M.ListItem>核对引用</M.ListItem>
    </M.List>
  ),
  ListItem: () => (
    <M.List>
      <M.ListItem>项目摘要</M.ListItem>
    </M.List>
  ),
  InlineList: () => (
    <M.InlineList>
      <span>草稿</span>
      <span>设计团队</span>
      <span>今天</span>
    </M.InlineList>
  ),
  DataList: () => (
    <M.DataList
      items={documents}
      getKey={(item) => item.id}
      renderItem={(item) => (
        <M.DataList.Item
          title={item.title}
          trailing={<M.Text muted>{item.updatedAt}</M.Text>}
        />
      )}
    />
  ),
  DocumentList: () => <M.DocumentList items={documents} />,
  DocumentCard: () => (
    <M.DocumentCard
      {...documents[0]}
      icon={<FileText size={16} aria-hidden />}
      onClick={() => {
        window.location.hash = "#/components/DocumentList?section=cards";
      }}
    />
  ),
  Table: () => (
    <M.Table aria-label="项目进度">
      <thead>
        <tr>
          <th scope="col">项目</th>
          <th scope="col">进度</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>设计</td>
          <td>已完成</td>
        </tr>
        <tr>
          <td>研究</td>
          <td>进行中</td>
        </tr>
      </tbody>
    </M.Table>
  ),
  DataTable: () => (
    <M.DataTable
      columns={[
        { key: "title", dataIndex: "title", title: "文档" },
        { key: "updatedAt", dataIndex: "updatedAt", title: "更新" },
      ]}
      data={documents}
      rowKey="id"
      pagination={false}
    />
  ),
  Tree: () => (
    <M.Tree
      aria-label="项目目录"
      items={nodes}
      defaultExpandedKeys={["docs"]}
      defaultSelectedKeys={["guide"]}
    />
  ),
  FileManager: () => (
    <Surface>
      <div className="gallery-sample-layout-header">项目资料</div>
      <Row>
        <Folder size={15} aria-hidden />
        设计
      </Row>
      <Row>
        <FileText size={15} aria-hidden />
        计划.pdf
      </Row>
    </Surface>
  ),
  Timeline: () => (
    <M.Timeline
      orientation="horizontal"
      items={[
        { time: "10:00", title: "提交稿件" },
        { time: "11:30", title: "完成审阅", tone: "green" },
      ]}
    />
  ),
  Calendar: () => <CalendarThumbnail />,
  Carousel: () => (
    <M.Carousel aria-label="精选内容" dots>
      <Surface>本周动态</Surface>
      <Surface>团队推荐</Surface>
    </M.Carousel>
  ),
  Image: () => <M.Image {...image} height={78} />,
  ImageGroup: () => (
    <M.ImageGroup
      items={[image, image]}
      thumbnailWidth={70}
      thumbnailHeight={48}
    />
  ),
  ImagePreview: () => <ImagePreviewExample />,
  BorderBeam: () => (
    <M.BorderBeam>
      <Surface>工作区同步</Surface>
    </M.BorderBeam>
  ),
  Watermark: () => (
    <M.Watermark content="内部资料">
      <Surface>文档正文</Surface>
    </M.Watermark>
  ),
  Avatar: () => (
    <Row>
      <M.Avatar name="林" />
      <M.Avatar name="陈" />
    </Row>
  ),
  AvatarGroup: () => (
    <M.AvatarGroup items={[{ name: "林" }, { name: "陈" }, { name: "王" }]} />
  ),
  Badge: () => (
    <Row>
      <M.Badge count={8} label="8 条未读">
        <Surface>收件箱</Surface>
      </M.Badge>
    </Row>
  ),
  Tag: () => (
    <Row>
      <M.Tag>待处理</M.Tag>
      <M.Tag tone="green">已归档</M.Tag>
    </Row>
  ),

  Tooltip: () => (
    <M.Tooltip content="搜索团队文档">
      <M.Button iconOnly aria-label="搜索">
        <Search size={16} />
      </M.Button>
    </M.Tooltip>
  ),
  HoverCard: () => (
    <M.HoverCard
      title="林同学"
      trigger={<M.Button>作者资料</M.Button>}
      content="维护文档与设计指南"
    />
  ),
  Popover: () => (
    <Row>
      <M.Popover trigger="查看说明" content={note} />
      <M.Popover.Menu trigger="文档操作" items={menuItems} />
    </Row>
  ),
  Popconfirm: () => (
    <M.Popconfirm title="归档这份示例？" trigger={<M.Button>归档</M.Button>} />
  ),
  Menu: () => <M.Menu label="文档操作" items={menuItems} />,
  ContextMenu: () => (
    <M.ContextMenu items={menuItems}>
      <Surface>右键查看操作</Surface>
    </M.ContextMenu>
  ),
  Menubar: () => (
    <M.Menubar
      aria-label="编辑器菜单"
      menus={[
        { key: "file", label: "文件", items: menuItems },
        { key: "edit", label: "编辑", items: [{ key: "undo", label: "撤销" }] },
      ]}
    />
  ),
  Dialog: () => (
    <M.Dialog title="新建文档" trigger={<M.Button>打开对话框</M.Button>}>
      <M.Input aria-label="文档名称" />
    </M.Dialog>
  ),
  ConfirmDialog: () => (
    <M.ConfirmDialog
      title="归档这份示例？"
      trigger={<M.Button>确认提示</M.Button>}
      onConfirm={() => {}}
    />
  ),
  Drawer: () => (
    <M.Drawer title="项目详情" trigger={<M.Button>打开侧栏</M.Button>}>
      {note}
    </M.Drawer>
  ),
  SettingsDialog: () => (
    <M.SettingsDialog
      title="工作区设置"
      trigger={
        <M.Button leftSection={<Settings size={14} />}>打开设置</M.Button>
      }
      categories={[
        {
          value: "general",
          label: "通用",
          content: <M.Switch label="自动保存" defaultChecked />,
        },
      ]}
    />
  ),
  FloatingWindow: () => (
    <M.FloatingWindow
      title="项目备注"
      trigger={<M.Button>打开浮动窗口</M.Button>}
    >
      记录项目待办。
    </M.FloatingWindow>
  ),
  ActionBar: () => (
    <div className="gallery-sample-action-bar">
      <M.ActionBar
        open
        withinPortal={false}
        positionWithin="container"
        offset={4}
        transition="none"
        closeOnEscape={false}
      >
        <M.Button size="sm" toggle>
          固定
        </M.Button>
        <M.Button size="sm" toggle>
          标记
        </M.Button>
      </M.ActionBar>
    </div>
  ),
  Spotlight: () => (
    <M.Spotlight
      shortcut={false}
      title="查找文档"
      trigger={<M.Button leftSection={<Search size={14} />}>查找文档</M.Button>}
      actions={documents.map((item) => ({
        id: item.id,
        label: item.title,
        onSelect: () => {},
      }))}
    />
  ),

  Alert: () => <M.Alert tone="warning" title="还有修改待保存" />,
  GlobalNotice: () => (
    <M.GlobalNotice title="维护提醒">请先保存修改。</M.GlobalNotice>
  ),
  ToastProvider: () => (
    <M.ToastProvider>
      <ToastExample />
    </M.ToastProvider>
  ),
  Status: () => (
    <Row>
      <M.Status tone="green">已同步</M.Status>
      <M.Status tone="orange">待处理</M.Status>
    </Row>
  ),
  Progress: () => <M.Progress value={64} />,
  Spin: () => <M.Spin size="sm" description="正在加载…" />,
  Spinner: () => (
    <Row>
      <M.Spinner label="正在同步" />
      <M.Text muted>正在同步</M.Text>
    </Row>
  ),
  LoadingOverlay: () => (
    <div className="gallery-sample-loading">
      <Surface>项目资料</Surface>
      <M.LoadingOverlay label="正在读取" visible />
    </div>
  ),
  Skeleton: () => (
    <div className="gallery-sample-skeleton">
      <M.Skeleton style={{ height: 20, width: "58%" }} />
      <M.Skeleton style={{ height: 12 }} />
      <M.Skeleton style={{ height: 12, width: "80%" }} />
    </div>
  ),
  Empty: () => <M.Empty title="还没有文档" />,
  Result: () => (
    <M.Result
      status="success"
      title="保存成功"
      styles={{ icon: { marginBottom: 4 }, root: { padding: "6px 4px" } }}
    />
  ),

  AiChat: () => (
    <M.AiChat aria-label="项目讨论" style={{ height: 88 }}>
      <M.AiMessage from="assistant">已整理两条待办。</M.AiMessage>
    </M.AiChat>
  ),
  AiMessage: () => (
    <M.AiMessage from="assistant" status="streaming">
      正在整理记录。
    </M.AiMessage>
  ),
  AiPromptInput: () => (
    <M.AiPromptInput aria-label="草稿消息" onSubmit={() => {}} />
  ),
  AiSuggestion: () => (
    <M.AiSuggestion prompt="整理项目要点">
      <Plus size={14} aria-hidden />
      整理项目要点
    </M.AiSuggestion>
  ),
  AiModelSelector: () => <AiModelExample />,
  AiPlan: () => (
    <M.AiPlan
      title="整理文档"
      status="running"
      items={[aiSteps[1]]}
      defaultOpen
    />
  ),
  AiReasoning: () => (
    <M.AiReasoning defaultOpen status="completed" text="比对标题与发布日期。" />
  ),
  AiTask: () => (
    <M.AiTask title="核对版本" status="running" steps={[...aiSteps]} />
  ),
  AiQueue: () => <M.AiQueue items={[aiSteps[0]]} />,
  AiSubagent: () => <M.AiSubagent name="文档校对" status="completed" />,
  AiTool: () => <M.AiTool name="检索文档" status="completed" />,
  AiCheckpoint: () => (
    <M.AiCheckpoint label="整理前" description="草稿检查点" />
  ),
  AiConfirmation: () => (
    <M.AiConfirmation title="保存示例摘要？" state="approved" />
  ),
  AiSources: () => (
    <M.AiSources defaultOpen sources={[{ id: "guide", title: "设计指南" }]} />
  ),
  AiInlineCitation: () => (
    <M.Text>
      参考设计指南{" "}
      <M.AiInlineCitation
        index={1}
        source={{ id: "guide", title: "设计指南" }}
      />
    </M.Text>
  ),
  AiContext: () => <M.AiContext usedTokens={4200} maxTokens={8000} />,
  AiFileTree: () => (
    <M.AiFileTree
      items={[
        { id: "src", name: "src", children: [{ id: "ts", name: "main.tsx" }] },
      ]}
      defaultExpandedIds={["src"]}
    />
  ),
  AiStackTrace: () => (
    <M.AiStackTrace
      defaultOpen
      message="缺少项目名称"
      frames={[{ file: "project.ts", line: 24 }]}
    />
  ),
  AiTerminal: () => (
    <M.AiTerminal status="success" output={"$ npm test\nPASS 3 tests"} />
  ),
  AiTestResults: () => (
    <M.AiTestResults
      results={[{ id: "saved", name: "保存标题", status: "passed" }]}
    />
  ),

  MtoneProvider: () => (
    <M.MtoneProvider locale="en">
      <Row>
        <M.Button variant="solid" toggle>
          Save
        </M.Button>
        <M.Select
          label="Category"
          options={[{ value: "docs", label: "Docs" }]}
        />
      </Row>
    </M.MtoneProvider>
  ),
  MtoneScope: () => (
    <M.MtoneScope theme="dark">
      <Surface>
        <M.Button toggle>局部深色</M.Button>
      </Surface>
    </M.MtoneScope>
  ),
  ThemeModeSwitch: () => <ThemeExample />,
  ShortcutsProvider: () => (
    <Row>
      <M.Kbd.Group separator="+">
        <M.Kbd>Ctrl</M.Kbd>
        <M.Kbd>S</M.Kbd>
      </M.Kbd.Group>
      保存草稿
    </Row>
  ),
} satisfies Record<CatalogEntry["name"], () => ReactNode>;

export const galleryPreviewNames = Object.keys(previews);

export function GalleryPreview({ name }: { name: string }) {
  const Preview = Object.hasOwn(previews, name) ? previews[name as keyof typeof previews] : undefined;
  return (
    <div className="gallery-sample" data-gallery-preview={name}>
      {Preview ? (
        <Preview />
      ) : (
        <span data-gallery-preview-missing>请打开组件页查看示例。</span>
      )}
    </div>
  );
}
