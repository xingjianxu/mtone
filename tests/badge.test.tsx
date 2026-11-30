import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import * as M from "../packages/mtone/src";

test("handles overflow, exact accessible counts, hidden zero and dot precedence", () => {
  const { rerender } = render(<M.Badge count={120} />);
  expect(screen.getByRole("img", { name: "120" })).toHaveTextContent("99+");
  rerender(<M.Badge count={0} />);
  expect(screen.queryByText("0")).not.toBeInTheDocument();
  rerender(<M.Badge count={0} showZero />);
  expect(screen.getByText("0")).toBeVisible();
  rerender(<M.Badge dot count={0} />);
  expect(document.querySelector("[data-kind=dot]")).toBeNull();
  rerender(<M.Badge dot label="未读"><button>收件箱</button></M.Badge>);
  expect(screen.getByRole("button", { name: "收件箱" })).toBeVisible();
  expect(screen.getByRole("img", { name: "未读" })).toBeVisible();
});

test("supports custom indicators, independent status and logical ribbon placement", () => {
  render(<>
    <M.Badge indicator={<span>新</span>} classNames={{ indicator: "custom-indicator" }} />
    <M.Badge.Status status="processing">同步中</M.Badge.Status>
    <M.Badge.Ribbon label="精选" placement="start"><article>卡片</article></M.Badge.Ribbon>
  </>);
  expect(screen.getByText("新").closest("[data-kind=custom]")).toHaveClass("custom-indicator");
  expect(screen.getByText("同步中").closest("[data-status]")).toHaveAttribute("data-status", "processing");
  expect(screen.getByText("精选").closest("[data-placement]")).toHaveAttribute("data-placement", "start");
  expect(screen.getByRole("article")).toBeVisible();
});
