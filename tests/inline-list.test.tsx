import React from "react";
import { expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InlineList, MtoneProvider } from "../packages/mtone/src";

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

it("composes the five parts without turning a label or an inner link into separate list entries", async () => {
  render(
    <MtoneProvider locale="zh">
      <InlineList aria-label="Details" separator={InlineList.separators.pipe}>
        <InlineList.Group aria-label="People">
          <InlineList.Item label="作者" leading={<svg aria-label="Decoration" role="img" />}>
            <InlineList.Link href="#author">Author</InlineList.Link>
          </InlineList.Item>
          <InlineList.Item label="计数" labelSeparator={null}>{0}</InlineList.Item>
          <InlineList.Item>{null}</InlineList.Item>
        </InlineList.Group>
        <InlineList.Status tone="green">Closed</InlineList.Status>
        <InlineList.Time dateTime="2026-12-05">Yesterday</InlineList.Time>
        <InlineList.Group>{false}</InlineList.Group>
      </InlineList>
    </MtoneProvider>,
  );
  const list = screen.getByRole("list", { name: "Details" });
  const group = within(list).getByRole("list", { name: "People" });
  expect(list.children).toHaveLength(3);
  expect(group.children).toHaveLength(2);
  expect(group).toHaveTextContent("作者：Author");
  expect(group).toHaveTextContent("计数0");
  expect(group.querySelector(".mt-inline-list-separator")).toHaveTextContent("|");
  expect(screen.queryByRole("img")).toBeNull();
  expect(screen.getByText("Closed")).toHaveClass("mt-tone-green");
  expect(screen.getByText("Yesterday").tagName).toBe("TIME");
  expect(screen.getByText("Yesterday")).toHaveAttribute("datetime", "2026-12-05");
  await userEvent.tab();
  expect(screen.getByRole("link", { name: "Author" })).toHaveFocus();
});

it("localizes the title separator and allows an independent group delimiter", () => {
  render(
    <MtoneProvider locale="en">
      <InlineList separator={null}>
        <InlineList.Group separator="/">
          <InlineList.Item label="Author">Xingjian</InlineList.Item>
          <InlineList.Item label="Reviewer" labelSeparator=" → ">Li</InlineList.Item>
        </InlineList.Group>
        <InlineList.Link href="#inactive" disabled>Disabled</InlineList.Link>
      </InlineList>
    </MtoneProvider>,
  );
  expect(screen.getByText("Author:", { exact: true })).toBeInTheDocument();
  expect(screen.getByText("Reviewer →")).toBeInTheDocument();
  const separators = document.querySelectorAll(".mt-inline-list-separator");
  expect(separators).toHaveLength(1);
  expect(separators[0]).toHaveTextContent("/");
  expect(screen.getByText("Disabled")).not.toHaveAttribute("href");
});

it("sets and clears refs even when an initially empty list gains content", () => {
  const ref = React.createRef<HTMLSpanElement>();
  const { rerender } = render(<InlineList ref={ref}>{null}</InlineList>);
  expect(ref.current).toBeNull();
  rerender(<InlineList ref={ref}>Visible</InlineList>);
  expect(ref.current).toBe(screen.getByRole("list"));
  rerender(<InlineList ref={ref}>{null}</InlineList>);
  expect(ref.current).toBeNull();
});
