import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdminLayout } from "../packages/mtone/src/admin-layout";
import { Button } from "../packages/mtone/src/basic";
import { Toolbar } from "../packages/mtone/src/toolbar";

const RouteContext = React.createContext("unknown");

function Wiki() {
  const [count, setCount] = React.useState(0);
  const page = React.useContext(RouteContext);
  return (
    <>
      <AdminLayout.HeaderActions>
        <Toolbar end={
          <>
            <Button onClick={() => setCount(count + 1)}>Create {page}</Button>
            <Button size="md">Edit</Button>
            <button>Custom</button>
          </>
        } />
        <Button size="lg">Standalone size</Button>
      </AdminLayout.HeaderActions>
      <p>Created {count}</p>
      <Button>Body</Button>
    </>
  );
}

describe("AdminLayout.HeaderActions", () => {
  it("renders before extra, keeps route context and local state, and clears on navigation", () => {
    function App() {
      const [route, setRoute] = React.useState(true);
      return (
        <AdminLayout>
          <AdminLayout.Header extra={<Button>Account</Button>}>Workspace</AdminLayout.Header>
          <AdminLayout.Content>
            <button onClick={() => setRoute(false)}>Leave Wiki</button>
            {route && <RouteContext.Provider value="Wiki"><Wiki /></RouteContext.Provider>}
          </AdminLayout.Content>
        </AdminLayout>
      );
    }
    render(<React.StrictMode><App /></React.StrictMode>);
    const header = within(screen.getByRole("banner"));
    const create = header.getByRole("button", { name: "Create Wiki" });
    expect(header.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Create Wiki", "Edit", "Custom", "Standalone size", "Account",
    ]);
    expect(create).toHaveClass("mt-size-sm");
    expect(header.getByRole("button", { name: "Edit" })).toHaveClass("mt-size-sm");
    expect(header.getByRole("button", { name: "Standalone size" })).toHaveClass("mt-size-lg");
    expect(header.getByRole("button", { name: "Account" })).toHaveClass("mt-size-md");
    expect(header.getByRole("button", { name: "Custom" })).not.toHaveClass("mt-btn");
    expect(screen.getByRole("button", { name: "Body" })).toHaveClass("mt-size-md");
    fireEvent.click(create);
    expect(screen.getByText("Created 1")).toBeInTheDocument();
    expect(header.getByRole("button", { name: "Create Wiki" })).toBe(create);
    fireEvent.click(screen.getByRole("button", { name: "Leave Wiki" }));
    expect(header.getAllByRole("button").map((button) => button.textContent)).toEqual(["Account"]);
  });

  it("composes all three positions without replacing the native slots", () => {
    render(
      <AdminLayout>
        <AdminLayout.Header breadcrumb={<span>Path</span>} status="Ready"
          center={<span>Global center</span>} extra={<span>Global right</span>}>
          <span>Global left</span>
        </AdminLayout.Header>
        <AdminLayout.Content>
          <AdminLayout.HeaderActions placement="left"><Button>Page left</Button></AdminLayout.HeaderActions>
          <AdminLayout.HeaderActions placement="center"><Button>Page center</Button></AdminLayout.HeaderActions>
          <AdminLayout.HeaderActions><Button>Page right</Button></AdminLayout.HeaderActions>
        </AdminLayout.Content>
      </AdminLayout>,
    );
    const header = screen.getByRole("banner");
    expect(header.querySelector(".mt-layout-header-main")).toHaveTextContent("PathReadyGlobal leftPage left");
    expect(header.querySelector(".mt-topbar-center")).toHaveTextContent("Global centerPage center");
    expect(header.querySelector(".mt-layout-header-extra")).toHaveTextContent("Page rightGlobal right");
    for (const name of ["Page left", "Page center", "Page right"]) {
      expect(within(header).getByRole("button", { name })).toHaveClass("mt-size-sm");
    }
  });

  it("keeps nested layouts independent when the inner header uses a div", () => {
    render(
      <AdminLayout>
        <AdminLayout.Header aria-label="Outer" />
        <AdminLayout.Content>
          <AdminLayout.HeaderActions><Button>Outer action</Button></AdminLayout.HeaderActions>
          <AdminLayout>
            <AdminLayout.Header as="div" data-testid="nested-header" />
            <AdminLayout.Content as="section">
              <AdminLayout.HeaderActions><Button>Nested action</Button></AdminLayout.HeaderActions>
            </AdminLayout.Content>
          </AdminLayout>
        </AdminLayout.Content>
      </AdminLayout>,
    );
    expect(within(screen.getByRole("banner", { name: "Outer" })).getByRole("button")).toHaveTextContent("Outer action");
    expect(within(screen.getByTestId("nested-header")).getByRole("button")).toHaveTextContent("Nested action");
  });
});
