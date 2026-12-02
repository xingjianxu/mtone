import React from "react";
import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import * as Mtone from "../packages/mtone/src";

test("renders a standalone Topbar with crumb, status and a right action", () => {
  const { Topbar, Breadcrumb, Button, Tag } = Mtone;
  expect(Topbar).toBeTypeOf("function");
  render(
    <Topbar
      breadcrumb={
        <Breadcrumb
          items={[{ label: "Notes", href: "/notes" }, { label: "Spec" }]}
        />
      }
      status={<Tag>Saved · v18</Tag>}
      extra={<Button>Record version</Button>}
    />,
  );
  const bar = screen.getByRole("banner");
  expect(within(bar).getByRole("link", { name: "Notes" })).toHaveAttribute(
    "href",
    "/notes",
  );
  expect(within(bar).getByText("Saved · v18")).toBeInTheDocument();
  expect(
    within(bar).getByRole("button", { name: "Record version" }),
  ).toBeInTheDocument();
});

test("AdminLayout.Header renders the same Topbar while retaining the older contract", () => {
  const { AdminLayout } = Mtone;
  const { container } = render(
    <AdminLayout.Header
      id="admin-header"
      breadcrumb="Path"
      extra={<button>Settings</button>}
    >
      Details
    </AdminLayout.Header>,
  );
  expect(screen.getByRole("banner")).toHaveClass(
    "mt-topbar",
    "mt-layout-header",
  );
  expect(screen.getByRole("banner")).toHaveAttribute("id", "admin-header");
  expect(container.querySelector(".mt-layout-header-main")).toHaveTextContent(
    "PathDetails",
  );
  expect(container.querySelector(".mt-layout-header-extra")).toHaveTextContent(
    "Settings",
  );
});

test("a page-local Topbar inside AppLayout is not a global banner", () => {
  const { AppLayout, Topbar } = Mtone;
  render(
    <AppLayout navigation={<a href="/notes">Notes</a>}>
      <Topbar as="div" breadcrumb="Page heading" />
      <p>Body</p>
    </AppLayout>,
  );
  expect(screen.queryByRole("banner")).not.toBeInTheDocument();
  expect(
    within(screen.getByRole("main")).getByText("Page heading"),
  ).toBeInTheDocument();
});

test("renders optional center controls between the separate leading and trailing regions", () => {
  const { Topbar } = Mtone;
  render(
    <Topbar
      breadcrumb="Notes"
      center={<button>Preview</button>}
      extra={<button>Share</button>}
    />,
  );
  const bar = screen.getByRole("banner");
  expect(bar).toHaveClass("mt-topbar-with-center");
  expect(
    within(bar).getByRole("button", { name: "Preview" }).parentElement,
  ).toHaveClass("mt-topbar-center");
  expect(
    within(bar).getByRole("button", { name: "Share" }).parentElement,
  ).toHaveClass("mt-layout-header-extra");
});

test("a layout header follows the current breadcrumb scope as route data changes", () => {
  const { AdminLayout, BreadcrumbProvider } = Mtone;
  const shell = (label: string) => (
    <BreadcrumbProvider items={[{ label: "Projects", href: "/projects" }, { label }]}>
      <AdminLayout.Header extra={<button>Settings</button>} />
    </BreadcrumbProvider>
  );
  const { rerender } = render(shell("Loading project"));
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
  expect(within(header).getByText("Loading project").closest("[aria-current]")).toHaveAttribute("aria-current", "page");
  rerender(shell("Workspace redesign"));
  expect(screen.getByRole("banner")).toBe(header);
  expect(within(header).queryByText("Loading project")).not.toBeInTheDocument();
  expect(within(header).getByText("Workspace redesign").closest("[aria-current]")).toHaveAttribute("aria-current", "page");
});

test("explicit header content including null wins, and AppLayout adds no header", () => {
  const { AdminLayout, AppLayout, BreadcrumbProvider, Topbar } = Mtone;
  render(
    <BreadcrumbProvider items={[{ label: "Automatic route" }]}>
      <AdminLayout.Header breadcrumb="Custom title" />
      <AdminLayout.Header breadcrumb={null} aria-label="Suppressed" />
      <AppLayout navigation={<span>Projects</span>}>Body</AppLayout>
      <Topbar as="div" aria-label="Local header" />
    </BreadcrumbProvider>,
  );
  expect(screen.getByText("Custom title")).toBeInTheDocument();
  expect(within(screen.getByRole("banner", { name: "Suppressed" })).queryByRole("navigation")).not.toBeInTheDocument();
  expect(screen.getAllByRole("banner")).toHaveLength(2);
  expect(within(screen.getByLabelText("Local header")).getByText("Automatic route")).toBeInTheDocument();
  expect(screen.getAllByText("Automatic route")).toHaveLength(1);
});

test("breadcrumb hooks isolate nested and sibling scopes, and an empty scope hides its ancestors", () => {
  const { BreadcrumbProvider, Topbar, useBreadcrumbs } = Mtone;
  function ReadPath({ label }: { label: string }) {
    const items = useBreadcrumbs();
    return <output aria-label={label}>{items.map((item) => item.label).join(" / ") || "None"}</output>;
  }
  render(
    <>
      <ReadPath label="Unscoped" />
      <BreadcrumbProvider items={[{ label: "Outer" }]}>
        <ReadPath label="Outer scope" />
        <BreadcrumbProvider items={[{ label: "Inner" }]}><ReadPath label="Inner scope" /></BreadcrumbProvider>
        <BreadcrumbProvider items={[]}><Topbar as="div" /><ReadPath label="Empty scope" /></BreadcrumbProvider>
        <ReadPath label="Restored scope" />
      </BreadcrumbProvider>
      <BreadcrumbProvider items={[{ label: "Sibling" }]}><ReadPath label="Sibling scope" /></BreadcrumbProvider>
    </>,
  );
  expect(screen.getByLabelText("Unscoped")).toHaveTextContent("None");
  expect(screen.getByLabelText("Outer scope")).toHaveTextContent("Outer");
  expect(screen.getByLabelText("Inner scope")).toHaveTextContent("Inner");
  expect(screen.getByLabelText("Empty scope")).toHaveTextContent("None");
  expect(screen.getByLabelText("Restored scope")).toHaveTextContent("Outer");
  expect(screen.getByLabelText("Sibling scope")).toHaveTextContent("Sibling");
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});

test("the route demo replaces the current title and takes users back through the ancestor", async () => {
  const { default: RouteDemo } = await import("../apps/docs/secondary-demos/breadcrumb-from-route");
  const { fireEvent } = await import("@testing-library/react");
  render(<RouteDemo />);
  const path = screen.getByRole("navigation");
  expect(within(path).getByText("项目").closest("[aria-current]")).toHaveAttribute("aria-current", "page");
  fireEvent.click(screen.getByRole("button", { name: "打开组件库重构" }));
  expect(within(path).getByText("组件库重构").closest("[aria-current]")).toHaveAttribute("aria-current", "page");
  fireEvent.click(screen.getByRole("button", { name: "打开文档站改版" }));
  expect(within(path).queryByText("组件库重构")).not.toBeInTheDocument();
  expect(within(path).getByText("文档站改版").closest("[aria-current]")).toHaveAttribute("aria-current", "page");
  fireEvent.click(within(path).getByRole("button", { name: "项目" }));
  expect(within(path).getByText("项目").closest("[aria-current]")).toHaveAttribute("aria-current", "page");
});
