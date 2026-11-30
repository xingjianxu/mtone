import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import * as M from "../packages/mtone/src";

const items = [
  {
    value: "a",
    label: "Overview",
    content: <input aria-label="First field" />,
  },
  { value: "b", label: "Rules", content: "Rule summary" },
  { value: "c", label: "Archived", content: "Old items", disabled: true },
];

test("expands multiple items and supports an independent accordion mode", () => {
  const { unmount } = render(<M.Collapse items={items} defaultValue={["a"]} />);
  const overview = screen.getByRole("button", { name: "Overview" });
  const rules = screen.getByRole("button", { name: "Rules" });
  expect(overview).toHaveAttribute("aria-expanded", "true");
  expect(rules).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByRole("button", { name: "Archived" })).toBeDisabled();
  fireEvent.click(rules);
  expect(rules).toHaveAttribute("aria-expanded", "true");
  expect(overview).toHaveAttribute("aria-expanded", "true");
  unmount();

  render(<M.Collapse items={items} accordion defaultValue={["a"]} />);
  fireEvent.click(screen.getByRole("button", { name: "Rules" }));
  expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  expect(screen.getByRole("button", { name: "Rules" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

test("keeps extras independent and lets the chevron be the only trigger", () => {
  const action = vi.fn();
  render(
    <M.Collapse
      items={[
        {
          ...items[0],
          trigger: "icon",
          extra: <button onClick={action}>Settings</button>,
        },
      ]}
    />,
  );
  const trigger = screen.getByRole("button", { name: "Overview" });
  fireEvent.click(screen.getByText("Overview"));
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(screen.getByRole("button", { name: "Settings" }));
  expect(action).toHaveBeenCalledOnce();
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
});

test("requests controlled changes and supports lazy and persistent bodies", () => {
  const change = vi.fn();
  const controlled = render(
    <M.Collapse items={items} value={[]} onValueChange={change} />,
  );
  expect(screen.queryByRole("textbox", { name: "First field" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Overview" }));
  expect(change).toHaveBeenCalledWith(["a"]);
  expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  controlled.unmount();

  const { container } = render(
    <M.Collapse
      items={items}
      keepMounted
      classNames={{ panel: "custom-panel" }}
    />,
  );
  expect(container.querySelector(".custom-panel input")).not.toBeNull();
  expect(screen.queryByRole("textbox", { name: "First field" })).toBeNull();
});
