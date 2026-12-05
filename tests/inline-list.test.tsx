import React from "react";
import { expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InlineList } from "../packages/mtone/src";

it("renders a compact list, skips absent content, and preserves zero and fragment order", () => {
  render(
    <p>
      <InlineList aria-label="Issue information" className="custom">
        <a href="#issue">mtone #293</a>
        {null}{false}{undefined}{"  "}
        <>{0}<time>3h ago</time></>
      </InlineList>
    </p>,
  );
  const list = screen.getByRole("list", { name: "Issue information" });
  const items = within(list).getAllByRole("listitem");
  expect(list).toHaveClass("mt-inline-list", "custom");
  expect(items.map((item) => item.querySelector(".mt-inline-list-content")?.textContent))
    .toEqual(["mtone #293", "0", "3h ago"]);
  const dots = list.querySelectorAll(".mt-inline-list-separator");
  expect(dots).toHaveLength(2);
  for (const dot of dots) {
    expect(dot).toHaveTextContent("·");
    expect(dot).toHaveAttribute("aria-hidden", "true");
  }
  expect(items.at(-1)?.querySelector(".mt-inline-list-separator")).not.toBeInTheDocument();
});

it.each(Object.entries(InlineList.separators))("supports the %s preset", (_preset, delimiter) => {
  render(<InlineList separator={delimiter}>{"A"}{"B"}</InlineList>);
  const separator = screen.getByRole("list").querySelector(".mt-inline-list-separator");
  if (delimiter === null) expect(separator).toBeNull();
  else expect(separator).toHaveTextContent(delimiter);
});

it("accepts custom text and decorative icons while preserving link keyboard order", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <InlineList separator={<svg role="img" aria-label="Separator icon"><circle r="2" /></svg>}>
      <a href="#first">First</a>
      <a href="#second">Second</a>
    </InlineList>,
  );
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(screen.getByRole("list").querySelector("svg")).toBeInTheDocument();
  expect(screen.getByRole("list").querySelector(".mt-inline-list-separator")).toHaveAttribute("inert");
  await user.tab();
  expect(screen.getByRole("link", { name: "First" })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole("link", { name: "Second" })).toHaveFocus();
  rerender(<InlineList separator="→">{"A"}{"B"}</InlineList>);
  expect(screen.getByRole("list").querySelector(".mt-inline-list-separator")).toHaveTextContent("→");
});

it("renders no list when empty and no separator around a lone item", () => {
  const { rerender } = render(<InlineList>{null}{[]}{false}</InlineList>);
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
  rerender(<InlineList><span>Only one</span></InlineList>);
  expect(screen.getByRole("listitem")).toHaveTextContent("Only one");
  expect(screen.getByRole("list").querySelector(".mt-inline-list-separator")).toBeNull();
});
