import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { AdminLayout, Button, PageLayout, Sidebar, SplitterLayout, Tabs, Topbar } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

function Fixture() {
  const [saved, setSaved] = useState(false);
  return (
    <div data-mt-theme="dark" style={{ background: "var(--mt-bg)", width: "min(100%, 920px)" }}>
      <Button data-testid="outside-button">Save draft</Button>
      <AdminLayout hasSider>
        <AdminLayout.Sider width={180} breakpoint={0}>Menu</AdminLayout.Sider>
        <AdminLayout.Content style={{ padding: 10 }}>
          <PageLayout
            aria-label="Project"
            title={<span>ProjectActivityForTeamsWithLongNames</span>}
            subtitle="Workspace"
            icon={<span aria-hidden="true" style={{ display: "block", width: 22, height: 22 }}>▸</span>}
            actions={<><Button onClick={() => setSaved(true)}>Save draft</Button><Button>Share update</Button><Button style={{ fontSize: 18 }}>Review 项目交付历史</Button></>}
            description="Latest activity"
            extra={saved ? "Saved" : "Unsaved"}
            tabs={<Tabs items={[
              { value: "today", label: "Today", content: "Daily activity" },
              { value: "week", label: "Week", content: "Weekly activity" },
            ]} />}
          ><div>Project tasks</div></PageLayout>
        </AdminLayout.Content>
      </AdminLayout>
    </div>
  );
}

function MaxWidthFixture() {
  const cases = [
    ["default", undefined], ["sm", "sm"], ["md", "md"], ["lg", "lg"], ["custom", 840],
  ] as const;
  return (
    // The parent is deliberately not centered in the viewport.
    <div data-testid="layout-parent" style={{
      marginInlineStart: 24, marginInlineEnd: 48, paddingInline: 12, maxInlineSize: 1350,
    }}>
      {cases.map(([testId, maxWidth]) => (
        <PageLayout
          key={testId}
          data-testid={testId}
          maxWidth={maxWidth}
          title="ProjectActivityForTeamsWithLongNames"
          actions={<Button>Share project</Button>}
          tabs={<Tabs items={[{ value: "today", label: "Today", content: "Daily activity" }]} />}
        >
          Project tasks
        </PageLayout>
      ))}
    </div>
  );
}

function SidebarFixture() {
  const query = new URLSearchParams(window.location.search);
  const narrow = query.has("narrow");
  return (
    <div dir={query.has("rtl") ? "rtl" : undefined} style={{ width: narrow ? 360 : 1100, maxWidth: "100%" }}>
      {([
        ["left-full", {}],
        ["right-main", { sidebarPosition: "right", headerSpan: "main" }],
        ["left-header", { headerSpan: "header" }],
        ["right-header", { sidebarPosition: "right", headerSpan: "header" }],
        ["left-header-no-tabs", { headerSpan: "header" }],
      ] as const).map(([id, options]) => (
        <PageLayout {...options} bordered={false} key={id}
          data-testid={id}
          maxWidth={840}
          style={id.startsWith("right") ? { "--mt-page-layout-sidebar-width": "200px" } as React.CSSProperties : undefined}
          title="Project overview"
          actions={<Button>Share</Button>}
          description="Latest progress"
          extra="Updated today"
          tabs={id.endsWith("no-tabs") ? undefined : <Tabs items={[{ value: "recent", label: "Recent", content: null }]} />}
          sidebar={<Sidebar aria-label="Filters"><Button>Open filters</Button></Sidebar>}
        >
          Project tasks
        </PageLayout>
      ))}
    </div>
  );
}

function AdminContentFixture() {
  const query = new URLSearchParams(window.location.search);
  const mode = query.get("admin-content");
  const sidebar = !query.has("no-sidebar");
  const layout = (
    <PageLayout
      bordered={false}
      data-testid="fill-page"
      title="Project overview"
      tabs={<Tabs items={[{ value: "today", label: "Today", content: "Daily activity" }]} />}
      sidebar={sidebar ? <Sidebar aria-label="Departments">Design</Sidebar> : undefined}
      sidebarResize={query.has("resize")}
      maxWidth={840}
    >
      <div style={mode === "long" ? { minHeight: 680 } : undefined}>Project tasks</div>
    </PageLayout>
  );
  if (mode === "standalone") return <div style={{ height: 430 }}>{layout}</div>;
  return (
    <AdminLayout fullHeight style={{ height: 430, "--mt-layout-header-height": "64px" } as React.CSSProperties}>
      <AdminLayout.Header>Workspace</AdminLayout.Header>
      <AdminLayout.Content data-testid="admin-content" style={{ padding: "12px 18px 20px" }}>
        {mode === "multiple" ? <><p>Another block</p>{layout}</> :
          mode === "wrapped" ? <div>{layout}</div> : layout}
      </AdminLayout.Content>
      {!query.has("no-footer") && <AdminLayout.Footer>Workspace footer</AdminLayout.Footer>}
    </AdminLayout>
  );
}

function ResizableFixture() {
  const resize = { defaultWidth: 220, minWidth: 170, maxWidth: 340 };
  return (
    <div style={{ maxWidth: 900, display: "grid", gap: 20 }}>
      <AdminLayout aria-label="Resizable admin" data-testid="resizable-admin" sidebarResize={resize} fullHeight
        style={{ height: 245 }} notice={<p>Admin notice</p>}>
        <AdminLayout.Sider collapsible breakpoint={620} aria-label="Admin navigation" logo="Workspace">
          <input aria-label="Sidebar draft" />
        </AdminLayout.Sider>
        <AdminLayout>
          <AdminLayout.Header>Workspace header</AdminLayout.Header>
          <AdminLayout.Content><input aria-label="Main draft" /></AdminLayout.Content>
        </AdminLayout>
      </AdminLayout>
      {(["left", "right"] as const).map((position) => (
        <PageLayout key={position} dir={position === "right" ? "rtl" : "ltr"}
          data-testid={`resizable-page-${position}`} title={`Page ${position}`}
          sidebarResize={resize} sidebarPosition={position} headerSpan={position === "right" ? "main" : "full"}
          tabs={<button>Page tab</button>}
          sidebar={<Sidebar collapsible aria-label={`Page ${position} navigation`}><button>Filter</button></Sidebar>}>
          <input aria-label={`Page ${position} draft`} />
        </PageLayout>
      ))}
      <div data-testid="standalone-sidebar" style={{ height: 140 }}>
        <SplitterLayout>
          <SplitterLayout.Panel defaultSize={220} min={170} max={340}><Sidebar aria-label="Standalone navigation">Menu</Sidebar></SplitterLayout.Panel>
          <SplitterLayout.Panel><p>Standalone content</p></SplitterLayout.Panel>
        </SplitterLayout>
      </div>
    </div>
  );
}

function BorderedFixture() {
  const query = new URLSearchParams(window.location.search);
  const narrow = query.has("narrow");
  return (
    <div dir={query.has("rtl") ? "rtl" : "ltr"} data-mt-theme="dark">
      {(["header", "main", "full"] as const).map((headerSpan) => (
        <div key={headerSpan} style={{ width: narrow ? 355 : 840, height: 420, maxWidth: "100%" }}>
          <PageLayout
            data-testid={`frame-${headerSpan}`}
            headerSpan={headerSpan}
            sidebarPosition={query.has("right") ? "right" : "left"}
            sidebarResize={query.has("double-edge") ? { separatorBordered: true } : query.has("resize")}
            sidebar={<Sidebar collapsible aria-label="Framed navigation"><Button>Open</Button></Sidebar>}
            topbar={<Topbar as="div">Workspace path</Topbar>}
            title="Frame title"
            tabs={<Tabs items={[{ value: "first", label: "Recent", content: null }]} />}>
            Short content
          </PageLayout>
        </div>
      ))}
    </div>
  );
}

const query = new URLSearchParams(window.location.search);
createRoot(document.getElementById("root")!).render(
  query.has("framed") ? <BorderedFixture /> : query.has("resizable") ? <ResizableFixture /> : query.has("admin-content") ? <AdminContentFixture /> : query.has("sidebar") ? <SidebarFixture /> : query.has("max-width") ? <MaxWidthFixture /> : <Fixture />,
);
