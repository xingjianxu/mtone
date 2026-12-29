import { useRef, useState } from "react";
import { CalendarDays, FileText, Folder, Pin, UserRound } from "lucide-react";
import {
  Avatar,
  AvatarGroup,
  BorderBeam,
  Button,
  Card,
  DataList,
  DocumentCard,
  DocumentList,
  Empty,
  Image,
  ImageGroup,
  ImagePreview,
  InlineList,
  List,
  ListItem,
  PropertyItem,
  PropertyList,
  Table,
  Tag,
  Tree,
} from "../../../packages/mtone/src";
import type { DocSection } from "../doc-section";
import rawExamples from "./data.tsx?raw";

// Each copied example is the actual rendered function, plus only its own imports.
function source(name: string, imports: string, extra?: string) {
  const start = "// example:" + name + "\n";
  const index = rawExamples.indexOf(start);
  if (index < 0) throw new Error("Missing demo source: " + name);
  const implementation = rawExamples
    .slice(index + start.length)
    .split("// end-example")[0]
    .trim();
  return [
    extra,
    "import { " + imports + ' } from "@bixlab/mtone";',
    'import "@bixlab/mtone/styles.css";',
    "",
    implementation.replace("function " + name, "export default function Demo"),
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}

// example:CardDensity
function CardDensity() {
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <Card
        size="small"
        title="研究进度"
        extra={<Tag tone="green">进行中</Tag>}
      >
        整理访谈记录与数据字典。
      </Card>
      <Card size="small" variant="borderless" title="补充说明">
        低层级内容可省掉外框。
      </Card>
    </div>
  );
}
// end-example

// example:CardPastelNotes
function CardPastelNotes() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 12 }}>
      <Card hoverable background="yellow" title="书单 · 近期想读">《设计心理学》《置身事内》</Card>
      <Card hoverable title="关于界面的几点思考">减少装饰，把视觉权重留给文字本身。</Card>
      <Card hoverable background="blue" title="快捷键备忘">⌘ + K 全局搜索</Card>
      <Card hoverable background="green" title="周末清单">轻薄防风外套、充电线</Card>
      <Card hoverable background="pink" title="灵感速记">把好想法先记录下来。</Card>
    </div>
  );
}
// end-example

// example:PropertyLinks
function PropertyLinks() {
  return (
    <PropertyList>
      <PropertyItem label="上线时间">
        <time dateTime="2026-12-05">12 月 5 日</time>
      </PropertyItem>
      <PropertyItem label="源码地址">
        <a href="https://github.com/xingjianxu/mtone">GitHub 仓库</a>
      </PropertyItem>
      <PropertyItem label="维护状态">
        <Tag tone="green">维护中</Tag>
      </PropertyItem>
      <PropertyItem label="下次更新">待确定</PropertyItem>
    </PropertyList>
  );
}
// end-example

// example:PropertyRichLabel
function PropertyRichLabel() {
  return (
    <PropertyList>
      <PropertyItem
        label={
          <span
            style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
          >
            <CalendarDays size={14} aria-hidden="true" />
            截止时间
          </span>
        }
      >
        <time dateTime="2026-12-12">12 月 12 日</time>
      </PropertyItem>
      <PropertyItem label="发布渠道">
        <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <Tag>文档站</Tag>
          <Tag>npm</Tag>
        </span>
      </PropertyItem>
    </PropertyList>
  );
}
// end-example

// example:NativeOrderedList
function NativeOrderedList() {
  return (
    <List as="ol" type="A" start={3} aria-label="审核步骤">
      <ListItem>核对材料</ListItem>
      <ListItem>提交审核</ListItem>
      <ListItem>确认归档</ListItem>
    </List>
  );
}
// end-example

// example:ListItemAction
function ListItemAction() {
  const [pinned, setPinned] = useState(false);
  return (
    <List aria-label="收藏文档">
      <ListItem>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <FileText size={16} aria-hidden="true" />
          设计规范
          <Button
            size="sm"
            variant="ghost"
            aria-pressed={pinned}
            icon={<Pin size={14} aria-hidden="true" />}
            onClick={() => setPinned(!pinned)}
          >
            置顶
          </Button>
        </span>
      </ListItem>
    </List>
  );
}
// end-example

// example:InlineListParts
function InlineListParts() {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <InlineList aria-label="标签与值">
        <InlineList.Item label="作者">张三</InlineList.Item>
        <InlineList.Item leading={<CalendarDays />}>今天</InlineList.Item>
      </InlineList>
      <InlineList aria-label="可点击链接、状态与时间">
        <InlineList.Link href="https://github.com/xingjianxu/mtone">查看源码</InlineList.Link>
        <InlineList.Status tone="green">已通过</InlineList.Status>
        <InlineList.Time dateTime="2026-12-05">12 月 5 日</InlineList.Time>
      </InlineList>
      <InlineList aria-label="独立配置组内分隔符">
        <InlineList.Group separator={InlineList.separators.slash}>
          <InlineList.Item label="作者">张三</InlineList.Item>
          <InlineList.Item label="审核人">李四</InlineList.Item>
        </InlineList.Group>
        <InlineList.Status>已关闭</InlineList.Status>
      </InlineList>
    </div>
  );
}
// end-example

// example:InlineListSuperscript
function InlineListSuperscript() {
  return (
    <InlineList aria-label="论文元信息">
      <span>Alice<sup>*</sup></span>
      <span>PLOS ONE</span>
      <time dateTime="2026-01">2026-01</time>
    </InlineList>
  );
}
// end-example

// example:InlineListWrapping
function InlineListWrapping() {
  return (
    <div style={{ display: "grid", gap: 10, width: "100%", maxWidth: 220 }}>
      <InlineList
        aria-label="可换行的活动元信息"
        separator={InlineList.separators.pipe}
      >
        <span>已合并的变更</span>
        <span>由维护者审核</span>
        <span>今天 09:30</span>
        <span>文档站</span>
      </InlineList>
      <InlineList aria-label="资源链接" separator={InlineList.separators.none}>
        <a href="https://github.com/xingjianxu/mtone">源码</a>
        <a href="https://www.npmjs.com/package/@bixlab/mtone">安装</a>
      </InlineList>
    </div>
  );
}
// end-example

// example:DataListEmpty
function DataListEmpty() {
  const records = [{ id: "notes", title: "研究笔记" }];
  const [items, setItems] = useState<typeof records>([]);
  return (
    <DataList
      aria-label="当前收藏"
      items={items}
      getKey={(item) => item.id}
      getLabel={(item) => item.title}
      renderItem={(item) => (
        <DataList.Item
          title={item.title}
          trailing={
            <Button size="sm" onClick={() => setItems([])}>
              移除
            </Button>
          }
        />
      )}
      empty={
        <Empty
          title="尚无收藏"
          action={
            <Button size="sm" onClick={() => setItems(records)}>
              加入示例文档
            </Button>
          }
        />
      }
    />
  );
}
// end-example

// example:DocumentListSelection
function DocumentListSelection() {
  const [selection, setSelection] = useState("尚未打开文档");
  return (
    <div style={{ width: "100%", display: "grid", gap: 8 }}>
      <DocumentList
        items={[
          {
            id: "schedule",
            title: "项目日程",
            icon: <CalendarDays size={16} aria-hidden="true" />,
            updatedAt: "今天",
            onClick: () => setSelection("当前打开：项目日程"),
          },
          {
            id: "notes",
            title: "评审记录",
            description: "最近一次设计评审",
            updatedAt: "昨天",
            onClick: () => setSelection("当前打开：评审记录"),
          },
        ]}
      />
      <output>{selection}</output>
    </div>
  );
}
// end-example

// example:DocumentCardOpen
function DocumentCardOpen() {
  const [opened, setOpened] = useState(false);
  return (
    <div style={{ width: "100%", display: "grid", gap: 8 }}>
      <DocumentCard
        id="guide"
        title="首次使用指南"
        description="安装、配置与常见问题"
        updatedAt="12 月 5 日"
        icon={<Folder size={20} aria-hidden="true" />}
        onClick={() => setOpened(true)}
      />
      <output>{opened ? "已打开「首次使用指南」" : "点击文档标题打开"}</output>
    </div>
  );
}
// end-example

// example:TableReport
function TableReport() {
  return (
    <Table bordered striped style={{ width: "100%" }}>
      <caption>设计评审进度</caption>
      <thead>
        <tr>
          <th scope="col">模块</th>
          <th scope="col">通过项</th>
          <th scope="col">待确认</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">表单</th>
          <td>8</td>
          <td>1</td>
        </tr>
        <tr>
          <th scope="row">列表</th>
          <td>5</td>
          <td>2</td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">合计</th>
          <td>13</td>
          <td>3</td>
        </tr>
      </tfoot>
    </Table>
  );
}
// end-example

// example:TreeHoverSwitcher
function TreeHoverSwitcher() {
  return (
    <Tree
      aria-label="项目目录"
      expandIconOnHover
      items={[
        {
          id: "notes",
          label: "项目笔记",
          icon: <Folder size={14} aria-hidden="true" />,
          children: [
            {
              id: "minutes",
              label: "会议纪要",
              icon: <FileText size={14} aria-hidden="true" />,
            },
          ],
        },
        {
          id: "readme",
          label: "项目说明",
          icon: <FileText size={14} aria-hidden="true" />,
        },
      ]}
    />
  );
}
// end-example

// example:ImageFits
function ImageFits() {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 64"><rect width="180" height="64" fill="#bfdbfe"/><circle cx="90" cy="32" r="25" fill="#2563eb"/></svg>';
  const src = "data:image/svg+xml," + encodeURIComponent(svg);
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      <figure style={{ margin: 0 }}>
        <Image
          src={src}
          alt="完整的圆形图案"
          width={100}
          height={76}
          fit="contain"
          preview={false}
        />
        <figcaption>contain</figcaption>
      </figure>
      <figure style={{ margin: 0 }}>
        <Image
          src={src}
          alt="裁切后的圆形图案"
          width={100}
          height={76}
          fit="cover"
          preview={false}
        />
        <figcaption>cover</figcaption>
      </figure>
    </div>
  );
}
// end-example

// example:ImageGroupSelected
function ImageGroupSelected() {
  const [current, setCurrent] = useState(0);
  const items = [
    { color: "#2563eb", alt: "蓝色样本" },
    { color: "#0f766e", alt: "绿色样本" },
  ].map(({ color, alt }) => ({
    alt,
    src:
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="280" height="200"><rect width="100%" height="100%" fill="' +
          color +
          '"/></svg>',
      ),
  }));
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <ImageGroup
        items={items}
        thumbnailWidth={84}
        thumbnailHeight={60}
        current={current}
        onCurrentChange={setCurrent}
      />
      <output>
        当前第 {current + 1} 张：{items[current].alt}
      </output>
    </div>
  );
}
// end-example

// example:ImagePreviewSecondaryEntry
function ImagePreviewSecondaryEntry() {
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(1);
  const items = ["#2563eb", "#7c3aed"].map((color, index) => ({
    alt: "配色方案 " + (index + 1),
    src:
      "data:image/svg+xml," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="320"><rect width="100%" height="100%" fill="' +
          color +
          '"/></svg>',
      ),
  }));
  return (
    <>
      <Button
        ref={opener}
        onClick={() => {
          setCurrent(1);
          setOpen(true);
        }}
      >
        从第 2 张预览
      </Button>
      <ImagePreview
        items={items}
        open={open}
        onOpenChange={setOpen}
        current={current}
        onCurrentChange={setCurrent}
        closeOnBackdrop={false}
        returnFocus={opener}
      />
    </>
  );
}
// end-example

// example:BorderBeamFocusable
function BorderBeamFocusable() {
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <BorderBeam hoverOnly duration={5} lineWidth={1.5} color="#6366f1">
        <Button onClick={() => setCount(count + 1)}>运行检查</Button>
      </BorderBeam>
      <output>已运行 {count} 次</output>
    </div>
  );
}
// end-example

// example:AvatarFallback
function AvatarFallback() {
  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <Avatar name="林" alt="林老师" size="lg" src="data:image/png,invalid" />
      <Avatar
        aria-label="匿名用户"
        icon={<UserRound size={18} aria-hidden="true" />}
        size="lg"
        shape="square"
      />
      <Avatar name="设计" size={{ xs: 24, md: 36 }} />
    </div>
  );
}
// end-example

// example:AvatarGroupOverflow
function AvatarGroupOverflow() {
  return (
    <AvatarGroup
      aria-label="项目成员"
      size="md"
      shape="square"
      side="bottom"
      max={{ count: 2, style: { fontVariantNumeric: "tabular-nums" } }}
    >
      <Avatar name="林一" />
      <Avatar name="王宁" />
      <Avatar name="张晓" />
      <Avatar name="陈远" />
    </AvatarGroup>
  );
}
// end-example

const stateImport = 'import { useState } from "react";';

export const dataCommonDemos: Record<string, readonly DocSection[]> = {
  Card: [
    {
      id: "card-pastel-notes",
      title: "便签背景与悬浮反馈",
      note: "将鼠标移到卡片上：hoverable 自动增加阴影和 2px 上浮，减少动态效果时仅保留阴影。背景色与状态反馈色独立，明暗主题自动适配。",
      Demo: CardPastelNotes,
      source: source("CardPastelNotes", "Card"),
    },
    {
      id: "common-card-density",
      title: "小尺寸卡片与无边框说明",
      Demo: CardDensity,
      source: source("CardDensity", "Card, Tag"),
      compact: true,
    },
  ],
  PropertyList: [
    {
      id: "common-property-metadata",
      title: "日期、链接与状态属性",
      Demo: PropertyLinks,
      source: source("PropertyLinks", "PropertyList, PropertyItem, Tag"),
      compact: true,
    },
  ],
  PropertyItem: [
    {
      id: "common-property-rich-label",
      title: "带图标的属性名与多个值",
      Demo: PropertyRichLabel,
      source: source(
        "PropertyRichLabel",
        "PropertyList, PropertyItem, Tag",
        'import { CalendarDays } from "lucide-react";',
      ),
      compact: true,
    },
  ],
  List: [
    {
      id: "native-ordered-list",
      title: "有序列表与起始编号",
      Demo: NativeOrderedList,
      source: source("NativeOrderedList", "List, ListItem"),
      compact: true,
    },
  ],
  ListItem: [
    {
      id: "common-list-item-action",
      title: "条目操作与独立的选中状态",
      note: "只有操作按钮响应点击，条目本身不承担按钮语义。",
      Demo: ListItemAction,
      source: source(
        "ListItemAction",
        "Button, List, ListItem",
        stateImport + '\nimport { FileText, Pin } from "lucide-react";',
      ),
      compact: true,
    },
  ],
  InlineList: [
    {
      id: "inline-list-parts",
      title: "Item、Link、Status、Time 与 Group",
      Demo: InlineListParts,
      source: source("InlineListParts", "InlineList", 'import { CalendarDays } from "lucide-react";'),
      compact: true,
    },
    {
      id: "inline-list-superscript",
      title: "通讯作者上标与文字基线",
      note: "星号保持上标，作者、刊物和月份按同一文字基线对齐。",
      Demo: InlineListSuperscript,
      source: source("InlineListSuperscript", "InlineList"),
      compact: true,
    },
    {
      id: "common-inline-list-wrap",
      title: "窄容器换行与无分隔符",
      Demo: InlineListWrapping,
      source: source("InlineListWrapping", "InlineList"),
      compact: true,
    },
  ],
  DataList: [
    {
      id: "common-data-list-empty",
      title: "空状态引导与条目移除",
      Demo: DataListEmpty,
      source: source("DataListEmpty", "Button, DataList, Empty", stateImport),
      compact: true,
    },
  ],
  DocumentList: [
    {
      id: "common-document-list-select",
      title: "文档入口与自定义文件图标",
      Demo: DocumentListSelection,
      source: source(
        "DocumentListSelection",
        "DocumentList",
        stateImport + '\nimport { CalendarDays } from "lucide-react";',
      ),
      compact: true,
    },
  ],
  DocumentCard: [
    {
      id: "common-document-card-open",
      title: "带文件图标的独立文档入口",
      Demo: DocumentCardOpen,
      source: source(
        "DocumentCardOpen",
        "DocumentCard",
        stateImport + '\nimport { Folder } from "lucide-react";',
      ),
      compact: true,
    },
  ],
  Table: [
    {
      id: "common-table-report",
      title: "原生表格标题、行表头和合计",
      Demo: TableReport,
      source: source("TableReport", "Table"),
      compact: true,
    },
  ],
  Tree: [
    {
      id: "common-tree-hover-switcher",
      title: "节点图标悬停切换",
      note: "悬停目录时，文件夹图标换成展开按钮，不新增一列；方向键仍可展开。",
      Demo: TreeHoverSwitcher,
      source: source(
        "TreeHoverSwitcher",
        "Tree",
        'import { FileText, Folder } from "lucide-react";',
      ),
      compact: true,
    },
  ],
  Image: [
    {
      id: "common-image-fits",
      title: "完整显示与裁切铺满",
      Demo: ImageFits,
      source: source("ImageFits", "Image"),
      compact: true,
    },
  ],
  ImageGroup: [
    {
      id: "common-image-group-selected",
      title: "图片组与外部索引状态",
      Demo: ImageGroupSelected,
      source: source("ImageGroupSelected", "ImageGroup", stateImport),
      compact: true,
    },
  ],
  ImagePreview: [
    {
      id: "common-image-preview-entry",
      title: "从指定图片进入，显式关闭预览",
      note: "遮罩不关闭预览；使用关闭按钮或 Escape 返回触发按钮。",
      Demo: ImagePreviewSecondaryEntry,
      source: source(
        "ImagePreviewSecondaryEntry",
        "Button, ImagePreview",
        'import { useRef, useState } from "react";',
      ),
      compact: true,
    },
  ],
  BorderBeam: [
    {
      id: "common-border-beam-focus",
      title: "只在悬停或键盘聚焦时显示",
      note: "光束不改变按钮的交互，减少动态效果模式下自动隐藏。",
      Demo: BorderBeamFocusable,
      source: source("BorderBeamFocusable", "BorderBeam, Button", stateImport),
      compact: true,
    },
  ],
  Avatar: [
    {
      id: "common-avatar-fallback",
      title: "图片失败、匿名图标和响应式尺寸",
      Demo: AvatarFallback,
      source: source(
        "AvatarFallback",
        "Avatar",
        'import { UserRound } from "lucide-react";',
      ),
      compact: true,
    },
  ],
  AvatarGroup: [
    {
      id: "common-avatar-group-overflow",
      title: "方形头像组与溢出成员",
      Demo: AvatarGroupOverflow,
      source: source("AvatarGroupOverflow", "Avatar, AvatarGroup"),
      compact: true,
    },
  ],
};
