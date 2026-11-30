import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import * as M from "../packages/mtone/src";

const items = [
  { value: "a", label: "Alpha", content: <input aria-label="Stateful" /> },
  { value: "b", label: "Beta", content: "Beta content", keepMounted: true },
  { value: "c", label: "Gamma", disabled: true },
];

test("defaults to single open, can be controlled, and can opt into multiple panels", () => {
  const { rerender, unmount } = render(
    <M.Accordion items={items} defaultValue={["a", "b"]} animated={false} />,
  );
  const alpha = screen.getByRole("button", { name: "Alpha" });
  const beta = screen.getByRole("button", { name: "Beta" });
  expect(alpha).toHaveAttribute("aria-expanded", "true");
  expect(beta).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(beta);
  expect(alpha).toHaveAttribute("aria-expanded", "false");
  expect(beta).toHaveAttribute("aria-expanded", "true");
  rerender(
    <M.Accordion
      items={items}
      multiple
      animated={false}
      defaultValue={["a", "b"]}
    />,
  );
  fireEvent.click(alpha);
  expect(beta).toHaveAttribute("aria-expanded", "true");
  unmount();

  const changed = vi.fn();
  render(<M.Accordion items={items} value={[]} onValueChange={changed} />);
  const trigger = screen.getByRole("button", { name: "Alpha" });
  fireEvent.click(trigger);
  expect(changed).toHaveBeenCalledWith(["a"]);
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("supports lazy retention, eager retention and resetting on close", () => {
  const { container, unmount } = render(
    <M.Accordion items={items} animated={false} />,
  );
  const trigger = screen.getByRole("button", { name: "Alpha" });
  expect(container.querySelector("input")).toBeNull();
  expect(container).toHaveTextContent("Beta content");
  fireEvent.click(trigger);
  fireEvent.change(screen.getByRole("textbox", { name: "Stateful" }), {
    target: { value: "saved" },
  });
  fireEvent.click(trigger);
  expect(screen.queryByRole("textbox", { name: "Stateful" })).toBeNull();
  expect(container.querySelector("input")).toHaveValue("saved");
  fireEvent.click(trigger);
  expect(screen.getByRole("textbox", { name: "Stateful" })).toHaveValue(
    "saved",
  );
  unmount();

  const reset = render(
    <M.Accordion
      items={items}
      mountStrategy="unmount"
      animated={false}
      defaultValue={["a"]}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Alpha" }));
  expect(reset.container.querySelector("input")).toBeNull();
});

test("keeps extra actions independent, supports icon-only triggering and scopes optional arrow navigation", () => {
  const action = vi.fn();
  const { container } = render(
    <M.Accordion
      arrowNavigation
      headingLevel={2}
      variant="separated"
      radius={12}
      indicatorSize={19}
      indicatorRotation={false}
      transitionDuration={321}
      items={[
        {
          ...items[0],
          trigger: "icon",
          extra: <button onClick={action}>Action</button>,
        },
        items[2],
        {
          ...items[1],
          content: (
            <M.Accordion items={[{ value: "nested", label: "Nested" }]} />
          ),
        },
      ]}
    />,
  );
  const alpha = screen.getByRole("button", { name: "Alpha" });
  const beta = screen.getByRole("button", { name: "Beta" });
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
  fireEvent.click(screen.getByText("Alpha"));
  fireEvent.click(screen.getByRole("button", { name: "Action" }));
  expect(action).toHaveBeenCalledOnce();
  expect(alpha).toHaveAttribute("aria-expanded", "false");
  alpha.focus();
  fireEvent.keyDown(alpha, { key: "ArrowDown" });
  expect(beta).toHaveFocus();
  fireEvent.keyDown(beta, { key: "ArrowDown" });
  expect(alpha).toHaveFocus();
  expect(container.firstChild).toHaveAttribute("data-variant", "separated");
  expect(container.firstChild).toHaveStyle(
    "--_mt-collapse-radius: 12px; --_mt-collapse-duration: 321ms",
  );
  expect(alpha.querySelector("svg")).toHaveAttribute("width", "19");
});

test("keyboard navigation skips disabled and isolates nested groups", () => {
  render(
    <M.Accordion
      defaultValue={["parent"]}
      items={[
        {
          value: "parent",
          label: "Parent",
          content: (
            <M.Accordion
              loopFocus={false}
              items={[
                { value: "inner1", label: "Inner first" },
                { value: "inner2", label: "Inner last" },
              ]}
            />
          ),
        },
        { value: "outer", label: "Outer last" },
      ]}
    />,
  );
  const parent = screen.getByRole("button", { name: "Parent" });
  const outer = screen.getByRole("button", { name: "Outer last" });
  const innerFirst = screen.getByRole("button", { name: "Inner first" });
  const innerLast = screen.getByRole("button", { name: "Inner last" });
  innerFirst.focus();
  fireEvent.keyDown(innerFirst, { key: "ArrowUp" });
  expect(innerFirst).toHaveFocus();
  fireEvent.keyDown(innerFirst, { key: "End" });
  expect(innerLast).toHaveFocus();
  fireEvent.keyDown(innerLast, { key: "ArrowDown" });
  expect(innerLast).toHaveFocus();
  parent.focus();
  fireEvent.keyDown(parent, { key: "ArrowDown" });
  expect(outer).toHaveFocus();
});
