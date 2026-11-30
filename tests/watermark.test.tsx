import { act, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Dialog, Drawer, Watermark } from "../packages/mtone/src";

afterEach(() => vi.unstubAllGlobals());

it("lays out multiline themed text and leaves children interactive", () => {
  const { container } = render(
    <Watermark
      content={[
        "内部资料",
        {
          text: "谢绝外传",
          font: { fontSize: 20, fontWeight: "bold", color: "#345" },
        },
      ]}
      gap={[20, 30]}
      offset={[9, 7]}
      rotate={0}
      width={120}
      height={70}
      zIndex={2}
    >
      <button>操作</button>
    </Watermark>,
  );
  const overlay = container.querySelector("[data-mt-watermark-overlay]")!;
  expect(overlay).toHaveAttribute("aria-hidden", "true");
  expect(overlay).toHaveStyle({ zIndex: 2 });
  const pattern = overlay.querySelector("pattern")!;
  expect(pattern).toHaveAttribute("x", "9");
  expect(pattern).toHaveAttribute("y", "7");
  expect(pattern).toHaveAttribute("width", "280");
  expect(pattern).toHaveAttribute("height", "200");
  const lines = Array.from(overlay.querySelectorAll("text"));
  expect(lines.map((node) => node.textContent)).toEqual([
    "内部资料",
    "谢绝外传",
  ]);
  expect(lines[1]).toHaveAttribute("font-size", "20");
  expect(lines[1]).toHaveAttribute("font-weight", "bold");
  expect(lines[1]).toHaveAttribute("fill", "#345");
  expect(screen.getByRole("button", { name: "操作" })).toBeEnabled();
});

it("uses a loaded watermark image and falls back when a new image fails", () => {
  class ImageFixture {
    static instances: ImageFixture[] = [];
    onload: null | (() => void) = null;
    onerror: null | (() => void) = null;
    constructor() {
      ImageFixture.instances.push(this);
    }
  }
  vi.stubGlobal("Image", ImageFixture);
  const { container, rerender } = render(
    <Watermark image="/logo.png" content="fallback" />,
  );
  expect(container.querySelector("text")).toHaveTextContent("fallback");
  act(() => ImageFixture.instances[0].onload?.());
  expect(container.querySelector("image")).toHaveAttribute("href", "/logo.png");
  const fail = vi.fn();
  rerender(
    <Watermark image="/not-found.png" content="fallback" onImageError={fail} />,
  );
  expect(container.querySelector("image")).not.toBeInTheDocument();
  act(() => ImageFixture.instances[1].onerror?.());
  expect(container.querySelector("text")).toHaveTextContent("fallback");
  expect(fail).toHaveBeenCalledWith("/not-found.png");
});

it("restores a manually removed or hidden layer but not a React removal", async () => {
  const onRemove = vi.fn();
  const { container, rerender } = render(
    <Watermark content="Protected" onRemove={onRemove} />,
  );
  const overlay = container.querySelector("[data-mt-watermark-overlay]")!;
  overlay.remove();
  await waitFor(() => expect(onRemove).toHaveBeenCalledTimes(1));
  expect(container.querySelector("[data-mt-watermark-overlay]")).toBe(overlay);
  overlay.setAttribute("hidden", "");
  await waitFor(() => expect(onRemove).toHaveBeenCalledTimes(2));
  expect(overlay).not.toHaveAttribute("hidden");
  overlay.setAttribute("height", "0");
  await waitFor(() => expect(onRemove).toHaveBeenCalledTimes(3));
  expect(overlay).toHaveAttribute("height", "100%");
  overlay.remove();
  rerender(
    <Watermark enabled={false} content="Protected" onRemove={onRemove} />,
  );
  await act(async () => {});
  expect(onRemove).toHaveBeenCalledTimes(3);
  expect(
    container.querySelector("[data-mt-watermark-overlay]"),
  ).not.toBeInTheDocument();
});

it("inherits in portaled Dialog and Drawer, and permits nested opt-out", async () => {
  const { rerender } = render(
    <Watermark content="For review">
      <Dialog open title="Dialog">
        <button>Confirm</button>
      </Dialog>
    </Watermark>,
  );
  expect(
    within(screen.getByRole("dialog", { name: "Dialog" })).getByRole("button", {
      name: "Confirm",
    }),
  ).toBeEnabled();
  expect(
    screen.getByRole("dialog", { name: "Dialog" }).querySelector("text"),
  ).toHaveTextContent("For review");
  rerender(
    <Watermark content="For review">
      <Drawer open title="Drawer">
        Drawer body
      </Drawer>
    </Watermark>,
  );
  expect(
    (await screen.findByRole("dialog", { name: "Drawer" })).querySelector(
      "text",
    ),
  ).toHaveTextContent("For review");
  rerender(
    <Watermark content="For review">
      <Watermark content="Local" inherit={false}>
        <Drawer open title="Private drawer" />
      </Watermark>
    </Watermark>,
  );
  expect(
    (
      await screen.findByRole("dialog", { name: "Private drawer" })
    ).querySelector("[data-mt-watermark-overlay]"),
  ).not.toBeInTheDocument();
});

it("keeps large positive offsets from repeating back into the leading gutter", () => {
  const { container } = render(
    <Watermark
      content={{ text: "Offset", font: { fontSize: "20", fontStyle: "none" } }}
      gap={[20, 40]}
      offset={[160, 80]}
    />,
  );
  const overlay = container.querySelector("[data-mt-watermark-overlay]")!;
  const paint = overlay.querySelector(":scope > rect")!;
  expect(paint).toHaveAttribute("x", "150");
  expect(paint).toHaveAttribute("y", "60");
  expect(overlay.querySelector("text")).toHaveAttribute("font-size", "20");
  expect(overlay.querySelector("text")).toHaveAttribute("font-style", "normal");
});
