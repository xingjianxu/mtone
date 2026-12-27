import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { docSections } from "../apps/docs/docs-app";

if (!window.PointerEvent)
  window.PointerEvent = MouseEvent as typeof PointerEvent;

test("BorderBeam uses the shared playground toolbar and keeps its deep link", async () => {
  const user = userEvent.setup();
  const section = docSections.BorderBeam[0];
  expect(section).toMatchObject({ id: "playground", playground: true });
  const Demo = section.Demo!;
  const { container } = render(<Demo />);
  const toolbar = within(
    screen.getByRole("group", { name: "BorderBeam 示例设置" }),
  );
  const preview = container.querySelector(".docs-playground-preview")!;
  const layers = () => [
    ...preview.querySelectorAll<HTMLElement>(".mt-border-beam"),
  ];
  const source = () =>
    container.querySelector(".component-demo-source pre code")?.textContent;
  expect(layers()).toHaveLength(3);
  expect(container.querySelectorAll(".component-demo-source")).toHaveLength(1);
  fireEvent.click(screen.getByText("查看代码"));
  await waitFor(() => expect(source()).toContain("BorderBeam"));

  const count = toolbar.getByRole("combobox", { name: "浅色示例束数" });
  count.focus();
  await user.keyboard("{ArrowDown}");
  await user.click(
    await screen.findByRole("option", { name: "浅色示例束数：3 束" }),
  );
  fireEvent.click(toolbar.getByRole("button", { name: "悬停／聚焦显示" }));
  expect(layers()).toHaveLength(5);
  expect(layers().every((layer) => layer.hasAttribute("data-hover-only"))).toBe(
    true,
  );
  expect(source()).toContain("count={3}");
  expect(source()).toContain("hoverOnly");

  fireEvent.click(toolbar.getByRole("button", { name: "更多设置" }));
  const duration = screen.getByRole("textbox", { name: "每圈时长（秒）" });
  fireEvent.keyDown(duration, { key: "ArrowUp" });
  expect(layers()[0].style.getPropertyValue("--mt-beam-duration")).toBe("7s");
  expect(source()).toContain("duration={7}");

  fireEvent.click(toolbar.getByRole("button", { name: "重置" }));
  expect(layers()).toHaveLength(3);
  expect(layers()[0].style.getPropertyValue("--mt-beam-duration")).toBe("6s");
  expect(layers()[0]).not.toHaveAttribute("data-hover-only");
  expect(
    screen.queryByRole("textbox", { name: "每圈时长（秒）" }),
  ).not.toBeInTheDocument();
  expect(source()).not.toContain("count={3}");
});
