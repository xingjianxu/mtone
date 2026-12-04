import React from "react";
import { createRoot } from "react-dom/client";
import { House } from "lucide-react";
import {
  AdminLayout,
  MtoneProvider,
  NavGroup,
  NavItem,
  Sidebar,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

function SidebarTabsFixture() {
  const icon = <House size={16} aria-hidden="true" />;
  return (
    <>
    <AdminLayout hasSider style={{ height: 320 }}>
      <AdminLayout.Sider aria-label="Tabbed Admin" width={240} breakpoint={560}
        logo="Team identity" collapsedLogo={icon} version="Fixture version" collapsible
        tabs={{
          label: "Local categories",
          items: [
            { value: "work", label: "Workspace", content: <NavGroup label="General">
              <NavItem icon={icon} active>Dashboard</NavItem>
              {Array.from({ length: 24 }, (_, index) => <NavItem icon={icon} key={index}>Work item {index + 1}</NavItem>)}
            </NavGroup> },
            { value: "projects", label: "Projects", content: <NavGroup label="Projects nav"><NavItem icon={icon}>Project inbox</NavItem></NavGroup> },
            { value: "favorites", label: "Favorites", content: <NavItem icon={icon}>Starred</NavItem> },
          ],
        }} />
      <AdminLayout.Content>Main page</AdminLayout.Content>
    </AdminLayout>
    <Sidebar aria-label="Standalone plain sidebar" style={{ width: 240, height: 220 }}
      header="Plain sidebar header" footer="Plain sidebar footer" collapsible>
      {Array.from({ length: 20 }, (_, index) => <NavItem key={index}>Plain item {index + 1}</NavItem>)}
    </Sidebar>
    <Sidebar aria-label="Footer-only sidebar" style={{ width: 240, height: 220 }}
      footer="Footer without a heading">
      {Array.from({ length: 20 }, (_, index) => <NavItem key={index}>Footer item {index + 1}</NavItem>)}
    </Sidebar>
    <Sidebar aria-label="Standalone tabbed sidebar" style={{ width: 240, height: 220 }}
      header="Team identity" footer="Fixture version"
      tabs={{
        label: "Standalone categories",
        items: [
          { value: "activity", label: "Activity", content: <NavGroup label="Activity">
            {Array.from({ length: 14 }, (_, index) => <NavItem key={index}>Activity {index + 1}</NavItem>)}
          </NavGroup> },
          { value: "saved", label: "Saved", content: <NavItem>Saved notes</NavItem> },
        ],
      }} />
    </>
  );
}

const tabbed = new URLSearchParams(location.search).has("tabs");
createRoot(document.getElementById("root")!).render(tabbed ? (
  <MtoneProvider theme="light"><SidebarTabsFixture /></MtoneProvider>
) : (
  <MtoneProvider>
    <div style={{ width: 180 }}>
      <Sidebar aria-label="Library" collapsible>
        <NavItem icon={<House size={16} aria-hidden="true" />} active>
          Overview
        </NavItem>
        <NavItem
          icon={<House size={16} aria-hidden="true" />}
          style={{ fontSize: 18 }}
        >
          A navigation label long enough to wrap in the expanded sidebar
        </NavItem>
        <NavGroup label="Projects">
          <NavItem>Current</NavItem>
          <NavItem disabled>Archived</NavItem>
        </NavGroup>
      </Sidebar>
    </div>
    <Sidebar aria-label="Grouped" style={{ width: 180 }}>
      <NavGroup label="Personal">
        <NavItem>Inbox</NavItem>
      </NavGroup>
      <NavGroup label="Shared">
        <NavItem>Team</NavItem>
      </NavGroup>
    </Sidebar>
    <AdminLayout hasSider style={{ height: 240 }}>
      <AdminLayout.Sider aria-label="Admin" collapsible>
        <NavGroup label="General">
          <NavItem>Dashboard</NavItem>
        </NavGroup>
        <NavGroup label="Permissions">
          <NavItem>Members</NavItem>
        </NavGroup>
      </AdminLayout.Sider>
      <AdminLayout.Content>Content</AdminLayout.Content>
    </AdminLayout>
  </MtoneProvider>
));
