import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CircleCheck, Search } from "lucide-react";
import { expect, it } from "vitest";
import { Button, Icon } from "../packages/mtone/src";

it("applies the default, preset, and numeric Lucide sizes", () => {
  const { container } = render(
    <>
      <Icon icon={Search} />
      <Icon icon={Search} size="sm" />
      <Icon icon={Search} size="lg" />
      <Icon icon={Search} size={24} />
    </>,
  );
  const icons = [...container.querySelectorAll("svg")];
  expect(icons.map((icon) => icon.getAttribute("width"))).toEqual([
    "16",
    "14",
    "20",
    "24",
  ]);
  expect(icons.map((icon) => icon.getAttribute("height"))).toEqual([
    "16",
    "14",
    "20",
    "24",
  ]);
  expect(icons.map((icon) => icon.getAttribute("data-icon-size"))).toEqual([
    "md",
    "sm",
    "lg",
    null,
  ]);
});

it("uses decoration by default and names only a labelled status image", () => {
  const { container } = render(
    <>
      <Icon icon={Search} label="  " />
      <Icon icon={CircleCheck} label="保存成功" tone="success" />
    </>,
  );
  expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  const icon = screen.getByRole("img", { name: "保存成功" });
  expect(icon).toHaveAttribute("data-tone", "success");
  expect(icon).toHaveAttribute("focusable", "false");
  expect(icon).not.toHaveAttribute("tabindex");
  expect(screen.getAllByRole("img")).toHaveLength(1);
});

it("lets an icon-only Button provide the sole name and tab stop", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Icon icon={CircleCheck} label="保存成功" />
      <Button iconOnly aria-label="搜索">
        <Icon icon={Search} />
      </Button>
    </>,
  );
  await user.tab();
  expect(screen.getByRole("button", { name: "搜索" })).toHaveFocus();
  expect(screen.queryByRole("img", { name: "搜索" })).not.toBeInTheDocument();
});
