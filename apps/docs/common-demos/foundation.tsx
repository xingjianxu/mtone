import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Info,
  LayoutGrid,
  List,
  Search,
} from "lucide-react";
import { useId, useRef, useState } from "react";
import {
  Container,
  HoverMarquee,
  Icon,
  Link,
  NavItem,
  NavSubmenu,
  Pagination,
  ScrollLayout,
  Sidebar,
  TableOfContents,
  Title,
} from "../../../packages/mtone/src";
import type { DocSection } from "../doc-section";

function source(imports: string, body: string, extra?: string) {
  return [
    extra,
    `import { ${imports} } from "@bixlab/mtone";`,
    'import "@bixlab/mtone/styles.css";',
    "",
    "export default function Demo() {",
    body.trimEnd(),
    "}",
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}

function IconSizes() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <Icon icon={Search} size="sm" label="小号，14 像素" />
      <Icon icon={Search} size="md" label="中号，16 像素" />
      <Icon icon={Search} size="lg" label="大号，20 像素" />
      <Icon icon={Search} size={28} label="自定义 28 像素" />
    </div>
  );
}

function IconStatuses() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <span>
        <Icon icon={Check} tone="success" /> 已完成
      </span>
      <span>
        <Icon icon={CircleAlert} tone="warning" /> 待确认
      </span>
      <span>
        <Icon icon={Info} tone="muted" /> 草稿
      </span>
    </div>
  );
}

function MarqueeLink() {
  return (
    <div style={{ inlineSize: 200, maxInlineSize: "100%" }}>
      <HoverMarquee>
        <Link href="#/components/Typography?section=Link">
          跨平台界面组件设计与排版实践指南{" "}
          <ArrowUpRight size={14} aria-hidden />
        </Link>
      </HoverMarquee>
    </div>
  );
}

function HeadingDividers() {
  return (
    <section style={{ width: "100%" }}>
      <Title level={2}>项目简介</Title>
      <p>二级标题默认有分隔线。</p>
      <Title level={2} divider={false}>
        变更记录
      </Title>
      <p>在内容紧凑时，可以关闭默认分隔线。</p>
      <Title level={3} divider>
        待处理事项
      </Title>
      <p>也可以为三级标题显式开启分隔线。</p>
    </section>
  );
}

function ContainerColumns() {
  const demoBox = {
    background: "var(--mt-subtle)",
    border: "1px solid var(--mt-border)",
  };
  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      <Container maxWidth="32ch" paddingInline={12} style={demoBox}>
        <p>文章正文按字符宽度限制行长，容器水平居中。</p>
      </Container>
      <Container maxWidth="none" paddingInline={12} style={demoBox}>
        <p>数据工作区不限制最大宽度，使用父容器可用空间。</p>
      </Container>
    </div>
  );
}

function FooterOnly() {
  return (
    <ScrollLayout
      style={{ blockSize: 176, width: "100%" }}
      bordered={false}
      footer={<div style={{ padding: 8 }}>共 8 项审阅记录</div>}
      contentProps={{ role: "region", "aria-label": "审阅记录", tabIndex: 0 }}
    >
      <ol style={{ margin: 0, padding: "8px 32px" }}>
        {Array.from({ length: 8 }, (_, index) => (
          <li key={index}>第 {index + 1} 项审阅记录</li>
        ))}
      </ol>
    </ScrollLayout>
  );
}

const views = [
  { name: "概览", Glyph: LayoutGrid },
  { name: "变更记录", Glyph: List },
] as const;

function ControlledSubmenu() {
  const [expanded, setExpanded] = useState(true);
  const [active, setActive] = useState<string>(views[0].name);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 12,
        alignItems: "flex-start",
        width: "100%",
      }}
    >
      <Sidebar collapsible style={{ maxWidth: "100%" }}>
        <NavSubmenu
          label="项目导航"
          icon={<LayoutGrid size={16} />}
          expanded={expanded}
          onExpandedChange={setExpanded}
        >
          {views.map(({ name, Glyph }) => (
            <NavItem
              key={name}
              icon={<Glyph size={16} />}
              active={active === name}
              onClick={() => setActive(name)}
            >
              {name}
            </NavItem>
          ))}
        </NavSubmenu>
      </Sidebar>
      <p aria-live="polite">当前视图：{active}</p>
    </div>
  );
}

function PaginationSizes() {
  const [page, setPage] = useState(3);
  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      {(["sm", "md", "lg"] as const).map((size, index) => (
        <div key={size}>
          <span>{size}{size === "md" ? "（默认）" : ""} · {[31, 37, 45][index]}px</span>
          <div style={{ border: "1px solid var(--mt-border)", borderRadius: "var(--mt-radius)" }}>
            <Pagination size={size} total={120} page={page} onPageChange={setPage} />
          </div>
        </div>
      ))}
    </div>
  );
}

function LocalPagination() {
  const [page, setPage] = useState(1);
  const pageSize = 4;
  const entries = Array.from(
    { length: 13 },
    (_, index) => "任务 " + (index + 1),
  );
  const rows = entries.slice((page - 1) * pageSize, page * pageSize);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <ul
        aria-label="本页任务"
        aria-live="polite"
        style={{ minHeight: 96, margin: 0, paddingInlineStart: 24 }}
      >
        {rows.map((title) => (
          <li key={title}>{title}</li>
        ))}
      </ul>
      <Pagination
        total={entries.length}
        pageSize={pageSize}
        page={page}
        onPageChange={setPage}
      />
    </div>
  );
}

function ManualContents() {
  const prefix = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const items = [
    { id: prefix + "-overview", label: "部署概览", level: 2 },
    { id: prefix + "-requirements", label: "运行要求", level: 3 },
    { id: prefix + "-rollback", label: "回滚策略", level: 2 },
  ];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, width: "100%" }}>
      <TableOfContents
        title="预设目录"
        items={items}
        listStyle="nested"
        scrollContainer={() => scroller.current}
        offset={8}
        style={{ flex: "1 1 132px" }}
      />
      <div
        ref={scroller}
        role="region"
        aria-label="部署文档"
        tabIndex={0}
        style={{
          flex: "3 1 240px",
          minWidth: 0,
          height: 184,
          overflow: "auto",
          paddingInline: 12,
          border: "1px solid var(--mt-border)",
        }}
      >
        <h4 id={items[0].id}>部署概览</h4>
        <p style={{ minHeight: 72 }}>在预览环境查看更新，再发布到正式环境。</p>
        <h4 id={items[1].id}>运行要求</h4>
        <p style={{ minHeight: 72 }}>部署前核对依赖版本与配置参数。</p>
        <h4>内部备注（不纳入目录）</h4>
        <p style={{ minHeight: 72 }}>并非所有正文标题都需要在目录显示。</p>
        <h4 id={items[2].id}>回滚策略</h4>
        <p style={{ minHeight: 72 }}>
          恢复最近一次验证过的版本，并核对运行状态。
        </p>
      </div>
    </div>
  );
}

export const foundationCommonDemos: Record<string, readonly DocSection[]> = {
  Icon: [
    {
      id: "common-icon-size-comparison",
      title: "尺寸档位与自定义像素",
      compact: true,
      Demo: IconSizes,
      source: source(
        "Icon",
        `  return (
    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
      <Icon icon={Search} size="sm" label="小号，14 像素" />
      <Icon icon={Search} size="md" label="中号，16 像素" />
      <Icon icon={Search} size="lg" label="大号，20 像素" />
      <Icon icon={Search} size={28} label="自定义 28 像素" />
    </div>
  );`,
        'import { Search } from "lucide-react";',
      ),
    },
    {
      id: "common-icon-status-row",
      title: "用颜色和文字表示状态",
      note: "有相邻文字时保留图标默认的装饰性，不重复朗读状态。",
      compact: true,
      Demo: IconStatuses,
      source: source(
        "Icon",
        `  return (
    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
      <span><Icon icon={Check} tone="success" /> 已完成</span>
      <span><Icon icon={CircleAlert} tone="warning" /> 待确认</span>
      <span><Icon icon={Info} tone="muted" /> 草稿</span>
    </div>
  );`,
        'import { Check, CircleAlert, Info } from "lucide-react";',
      ),
    },
  ],
  Title: [
    {
      id: "common-title-dividers",
      title: "控制标题分隔线",
      note: "divider 控制占满整行的分隔线，不是文字下划线。",
      Demo: HeadingDividers,
      source: source(
        "Title",
        `  return (
    <section style={{ width: "100%" }}>
      <Title level={2}>项目简介</Title>
      <p>二级标题默认有分隔线。</p>
      <Title level={2} divider={false}>变更记录</Title>
      <p>在内容紧凑时，可以关闭默认分隔线。</p>
      <Title level={3} divider>待处理事项</Title>
      <p>也可以为三级标题显式开启分隔线。</p>
    </section>
  );`,
      ),
    },
  ],
  HoverMarquee: [
    {
      id: "common-marquee-link",
      title: "带链接的溢出标题",
      note: "有可交互子项时自动使用 single 模式，不克隆链接；可按 Tab 聚焦原链接。",
      compact: true,
      Demo: MarqueeLink,
      source: source(
        "HoverMarquee, Link",
        `  return (
    <div style={{ inlineSize: 200, maxInlineSize: "100%" }}>
      <HoverMarquee>
        <Link href="/docs/typography">
          跨平台界面组件设计与排版实践指南 <ArrowUpRight size={14} aria-hidden />
        </Link>
      </HoverMarquee>
    </div>
  );`,
        'import { ArrowUpRight } from "lucide-react";',
      ),
    },
  ],
  Container: [
    {
      id: "common-container-reading-and-fluid",
      title: "阅读宽度与全宽工作区",
      note: "maxWidth 可使用 CSS 长度；设为 none 时仍保留 paddingInline。",
      Demo: ContainerColumns,
      source: source(
        "Container",
        `  const demoBox = { background: "var(--mt-subtle)", border: "1px solid var(--mt-border)" };
  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      <Container maxWidth="32ch" paddingInline={12} style={demoBox}>
        <p>文章正文按字符宽度限制行长，容器水平居中。</p>
      </Container>
      <Container maxWidth="none" paddingInline={12} style={demoBox}>
        <p>数据工作区不限制最大宽度，使用父容器可用空间。</p>
      </Container>
    </div>
  );`,
      ),
    },
  ],
  ScrollLayout: [
    {
      id: "common-scroll-layout-footer-only",
      title: "嵌入侧栏的无外框列表",
      note: "省略 header，保留 footer；关闭外框后仍默认绘制底栏分隔线。可用键盘滚动中间区域。",
      Demo: FooterOnly,
      source: source(
        "ScrollLayout",
        `  return (
    <ScrollLayout
      style={{ blockSize: 176, width: "100%" }}
      bordered={false}
      footer={<div style={{ padding: 8 }}>共 8 项审阅记录</div>}
      contentProps={{ role: "region", "aria-label": "审阅记录", tabIndex: 0 }}
    >
      <ol style={{ margin: 0, padding: "8px 32px" }}>
        {Array.from({ length: 8 }, (_, index) => <li key={index}>第 {index + 1} 项审阅记录</li>)}
      </ol>
    </ScrollLayout>
  );`,
      ),
    },
  ],
  NavSubmenu: [
    {
      id: "common-nav-submenu-controlled",
      title: "受控展开与当前视图",
      note: "展开状态和当前项独立维护；折叠侧栏后，可以从图标栏弹出同一组导航项。",
      Demo: ControlledSubmenu,
      source: source(
        "NavItem, NavSubmenu, Sidebar",
        `  const views = [
    { name: "概览", Glyph: LayoutGrid },
    { name: "变更记录", Glyph: List },
  ];
  const [expanded, setExpanded] = useState(true);
  const [active, setActive] = useState(views[0].name);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-start", width: "100%" }}>
      <Sidebar collapsible style={{ maxWidth: "100%" }}>
        <NavSubmenu label="项目导航" icon={<LayoutGrid size={16} />} expanded={expanded} onExpandedChange={setExpanded}>
          {views.map(({ name, Glyph }) => (
            <NavItem key={name} icon={<Glyph size={16} />} active={active === name} onClick={() => setActive(name)}>
              {name}
            </NavItem>
          ))}
        </NavSubmenu>
      </Sidebar>
      <p aria-live="polite">当前视图：{active}</p>
    </div>
  );`,
        'import { useState } from "react";\nimport { LayoutGrid, List } from "lucide-react";',
      ),
    },
  ],
  Pagination: [
    {
      id: "pagination-sizes",
      title: "三档分页尺寸",
      note: "sm / md / lg 的控件为 24 / 32 / 36px。默认 md；分隔线计入单行栏高，窄容器换行可自然增高。",
      Demo: PaginationSizes,
      source: source(
        "Pagination",
        `  const [page, setPage] = useState(3);
  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      {(["sm", "md", "lg"] as const).map((size, index) => (
        <div key={size}>
          <span>{size}{size === "md" ? "（默认）" : ""} · {[31, 37, 45][index]}px</span>
          <div style={{ border: "1px solid var(--mt-border)", borderRadius: "var(--mt-radius)" }}>
            <Pagination size={size} total={120} page={page} onPageChange={setPage} />
          </div>
        </div>
      ))}
    </div>
  );`,
        'import { useState } from "react";',
      ),
    },
    {
      id: "common-pagination-local-list",
      title: "为列表做客户端分页",
      note: "Pagination 只管理导航呈现，应用根据页码对数据切片。翻到最后一页可观察不足一页的情况。",
      Demo: LocalPagination,
      source: source(
        "Pagination",
        `  const [page, setPage] = useState(1);
  const pageSize = 4;
  const entries = Array.from({ length: 13 }, (_, index) => "任务 " + (index + 1));
  const rows = entries.slice((page - 1) * pageSize, page * pageSize);
  return (
    <div style={{ display: "grid", gap: 8, width: "100%" }}>
      <ul aria-label="本页任务" aria-live="polite" style={{ minHeight: 96, margin: 0, paddingInlineStart: 24 }}>
        {rows.map((title) => <li key={title}>{title}</li>)}
      </ul>
      <Pagination total={entries.length} pageSize={pageSize} page={page} onPageChange={setPage} />
    </div>
  );`,
        'import { useState } from "react";',
      ),
    },
  ],
  TableOfContents: [
    {
      id: "common-toc-manual-items",
      title: "由应用提供目录条目",
      note: "用 items 显式指定顺序与层级，仅收录需要展示的章节。点击条目滚动右侧正文。",
      Demo: ManualContents,
      source: source(
        "TableOfContents",
        `  const prefix = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const items = [
    { id: prefix + "-overview", label: "部署概览", level: 2 },
    { id: prefix + "-requirements", label: "运行要求", level: 3 },
    { id: prefix + "-rollback", label: "回滚策略", level: 2 },
  ];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, width: "100%" }}>
      <TableOfContents
        title="预设目录"
        items={items}
        listStyle="nested"
        scrollContainer={() => scroller.current}
        offset={8}
        style={{ flex: "1 1 132px" }}
      />
      <div
        ref={scroller}
        role="region"
        aria-label="部署文档"
        tabIndex={0}
        style={{ flex: "3 1 240px", minWidth: 0, height: 184, overflow: "auto", paddingInline: 12, border: "1px solid var(--mt-border)" }}
      >
        <h4 id={items[0].id}>部署概览</h4>
        <p style={{ minHeight: 72 }}>在预览环境查看更新，再发布到正式环境。</p>
        <h4 id={items[1].id}>运行要求</h4>
        <p style={{ minHeight: 72 }}>部署前核对依赖版本与配置参数。</p>
        <h4>内部备注（不纳入目录）</h4>
        <p style={{ minHeight: 72 }}>并非所有正文标题都需要在目录显示。</p>
        <h4 id={items[2].id}>回滚策略</h4>
        <p style={{ minHeight: 72 }}>恢复最近一次验证过的版本，并核对运行状态。</p>
      </div>
    </div>
  );`,
        'import { useId, useRef } from "react";',
      ),
    },
  ],
};
