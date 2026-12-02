import { readFileSync } from "node:fs";
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import * as Mtone from "../packages/mtone/src";

test("separates application navigation, account actions, and page content without a global header", async () => {
  const action = vi.fn();
  const { AppLayout, NavItem, PageLayout } = Mtone;
  expect(AppLayout).toBeTypeOf("function");
  const { container } = render(
    <AppLayout
      brand="Workspace"
      navigation={<NavItem active>Projects</NavItem>}
      navigationLabel="Primary"
      account={{
        name: "Xu",
        description: "Personal",
        items: [{ key: "settings", label: "Settings", onSelect: action }],
      }}
    >
      <PageLayout title="Projects">Project list</PageLayout>
    </AppLayout>,
  );
  const nav = screen.getByRole("navigation", { name: "Primary" });
  expect(within(nav).getByRole("button", { name: "Projects" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("main")).toHaveTextContent("Project list");
  expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  expect(container.querySelector(".mt-layout-header")).toBeNull();
  const account = screen.getByRole("button", { name: "Xu" });
  expect(nav.contains(account)).toBe(false);
  expect(screen.getByRole("complementary").contains(account)).toBe(true);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  fireEvent.click(account);
  fireEvent.click(await screen.findByRole("menuitem", { name: "Settings" }));
  expect(action).toHaveBeenCalledTimes(1);
});

test("omits empty account chrome and supports a custom footer and a non-main content wrapper", () => {
  const { AppLayout } = Mtone;
  const { rerender, container } = render(
    <AppLayout navigation="Pages">Body</AppLayout>,
  );
  expect(container.querySelector(".mt-sidebar-footer")).toBeNull();
  expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: /sidebar|侧边栏/i }),
  ).not.toBeInTheDocument();
  rerender(
    <AppLayout
      navigation="Pages"
      contentAs="section"
      contentLabel="Preview"
      sidebarFooter={<button>Switch workspace</button>}
      account={{ name: "Xu" }}
    >
      Body
    </AppLayout>,
  );
  expect(screen.queryByRole("main")).not.toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Preview" })).toHaveTextContent(
    "Body",
  );
  expect(
    screen.getByRole("button", { name: "Switch workspace" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Xu")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Xu" })).not.toBeInTheDocument();
});

test.each([false, true])(
  "optionally collapses AppLayout to icon navigation (resizable: %s)",
  async (resizable) => {
    const { AppLayout, NavItem, MtoneProvider } = Mtone;
    const selectPage = vi.fn();
    const accountAction = vi.fn();
    const { container } = render(
      <MtoneProvider locale="en">
        <AppLayout
          sidebarResize={resizable}
          sidebarCollapsible
          brand="Workspace"
          navigation={
            <NavItem icon={<svg aria-hidden="true" />} onClick={selectPage}>
              Projects
            </NavItem>
          }
          sidebarFooter={<button>Switch workspace</button>}
          account={{
            name: "Xu",
            items: [
              { key: "profile", label: "Profile", onSelect: accountAction },
            ],
          }}
        >
          Body
        </AppLayout>
      </MtoneProvider>,
    );
    expect(screen.queryByRole("separator") !== null).toBe(resizable);
    const complementary = screen.getByRole("complementary");
    const collapse = screen.getByRole("button", { name: "Collapse sidebar" });
    fireEvent.click(collapse);
    expect(complementary).toHaveAttribute("data-collapsed", "true");
    const expand = screen.getByRole("button", { name: "Expand sidebar" });
    expect(expand).toBe(collapse);
    expect(expand).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    expect(selectPage).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Xu" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Profile" }));
    expect(accountAction).toHaveBeenCalledOnce();
    expect(container.querySelector("[data-sidebar-collapsed]") !== null).toBe(
      resizable,
    );
    fireEvent.click(expand);
    expect(complementary).toHaveAttribute("data-collapsed", "false");
    expect(screen.getByRole("main")).toHaveTextContent("Body");
  },
);

test("opts into Splitter separator borders without adding an outer frame", () => {
  const { AppLayout } = Mtone;
  const { container, rerender } = render(
    <AppLayout navigation="Pages" sidebarResize>
      Body
    </AppLayout>,
  );
  const separator = screen.getByRole("separator");
  expect(separator).not.toHaveClass("mt-splitter-separator-bordered");
  rerender(
    <AppLayout navigation="Pages" sidebarResize={{ separatorBordered: true }}>
      Body
    </AppLayout>,
  );
  expect(screen.getByRole("separator")).toHaveClass(
    "mt-splitter-separator-bordered",
  );
  expect(container.querySelector(".mt-splitter")).not.toHaveClass(
    "mt-splitter-bordered",
  );
});

test.each([false, true])(
  "opts into the inset frame on the existing scroll container (resizable: %s)",
  (sidebarResize) => {
    const { AppLayout } = Mtone;
    const subject = (contentFrame?: "inset" | "flush") => (
      <AppLayout navigation="Pages" sidebarResize={sidebarResize} contentFrame={contentFrame}>
        <button>Preserve focus</button>
      </AppLayout>
    );
    const { rerender, container } = render(subject());
    const root = container.querySelector(".mt-app-layout");
    const main = screen.getByRole("main");
    expect(root).toHaveAttribute("data-content-frame", "flush");
    screen.getByRole("button", { name: "Preserve focus" }).focus();
    rerender(subject("inset"));
    expect(root).toHaveAttribute("data-content-frame", "inset");
    expect(screen.getByRole("main")).toBe(main);
    expect(screen.getByRole("button", { name: "Preserve focus" })).toHaveFocus();
    expect(root).not.toHaveAttribute("contentframe");
    expect(screen.queryByRole("separator") !== null).toBe(sidebarResize);
    rerender(subject("flush"));
    expect(root).toHaveAttribute("data-content-frame", "flush");
  },
);

test("the inset surface has a scoped sideways shadow without a vertical inset", () => {
  const css = readFileSync("packages/mtone/src/app-layout.css", "utf8");
  const marker = '> .mt-app-layout-content {';
  const inset = css.slice(css.indexOf(marker) + marker.length).split("}")[0];
  expect(inset).not.toMatch(/margin-block|border-block/);
  expect(inset).toMatch(/box-shadow:\s*var\(--_mt-app-layout-shadow-x\) 0 8px -3px/);
  expect(inset).toContain("var(--mt-shadow-light");
});
