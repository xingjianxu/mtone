import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BorderBeam } from "../packages/mtone/src/index";

const layer = ".mt-border-beam";
const style = (node: Element, key: string) =>
  (node as HTMLElement).style.getPropertyValue("--mt-beam-" + key);

describe("BorderBeam", () => {
  it("decorates without adding a layout wrapper or replacing the host ref", () => {
    const ref = React.createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    const { container, unmount } = render(
      <BorderBeam>
        <button ref={ref} onClick={onClick}>
          Continue
        </button>
      </BorderBeam>,
    );
    const button = screen.getByRole("button", { name: "Continue" });
    expect(container.firstElementChild).toBe(button);
    expect(ref.current).toBe(button);
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
    const effect = button.querySelector(layer)!;
    expect(effect.getAttribute("aria-hidden")).toBe("true");
    expect(style(effect, "duration")).toBe("6s");
    expect(style(effect, "width")).toBe("1px");
    expect(style(effect, "size")).toBe("100px");
    unmount();
    expect(ref.current).toBe(null);
  });

  it("supports CSS lengths, equally spaced beams and per-beam overrides", () => {
    const { container, rerender } = render(
      <BorderBeam
        count={3}
        duration={9}
        color="red"
        lineWidth={2}
        outset="0.25rem"
        size="4rem"
      >
        <section />
      </BorderBeam>,
    );
    const layers = () => [...container.querySelectorAll(layer)];
    expect(layers().map((l) => style(l, "delay"))).toEqual([
      "0s",
      "-3s",
      "-6s",
    ]);
    expect(style(layers()[0], "size")).toBe("4rem");
    expect(style(layers()[0], "inset")).toBe("calc(-1 * 0.25rem)");
    rerender(
      <BorderBeam
        count={4}
        duration={4}
        lineWidth={2}
        items={[
          {
            color: [
              { color: "red", percent: 100 },
              { color: "blue", percent: 0 },
            ],
            outset: 0,
            lineWidth: "3px",
          },
          {},
        ]}
        hoverOnly
      >
        <section />
      </BorderBeam>,
    );
    expect(layers()).toHaveLength(2);
    expect(style(layers()[0], "gradient")).toBe(
      "linear-gradient(90deg, transparent 0%, red 18%, blue 100%)",
    );
    expect(style(layers()[0], "width")).toBe("3px");
    expect(style(layers()[1], "width")).toBe("2px");
    expect(style(layers()[1], "delay")).toBe("-2s");
    expect(layers()[0].hasAttribute("data-hover-only")).toBe(true);
  });

  it("keeps invalid children and disables the effect with an empty item array", () => {
    const { container, rerender } = render(<BorderBeam>plain text</BorderBeam>);
    expect(container.textContent).toBe("plain text");
    rerender(
      <BorderBeam items={[]}>
        <article>Empty</article>
      </BorderBeam>,
    );
    expect(container.querySelectorAll(layer)).toHaveLength(0);
    rerender(
      <BorderBeam count={NaN} duration={Infinity}>
        <article>Defaults</article>
      </BorderBeam>,
    );
    expect(container.querySelectorAll(layer)).toHaveLength(1);
    expect(style(container.querySelector(layer)!, "duration")).toBe("6s");
  });

  it("keeps the decoration attached when the host replaces its text", async () => {
    const { rerender } = render(
      <BorderBeam>
        <article>Before</article>
      </BorderBeam>,
    );
    rerender(
      <BorderBeam>
        <article>After</article>
      </BorderBeam>,
    );
    const host = screen.getByText("After");
    await waitFor(() => expect(host.querySelector(layer)).toBeTruthy());
    expect(host.textContent).toBe("After");
  });

  it("supports custom DOM hosts with React 19 ref cleanup", () => {
    const cleanup = vi.fn();
    const ref = vi.fn(() => cleanup);
    const Host = (props: React.ComponentPropsWithRef<"article">) => (
      <article {...props} />
    );
    const { container, unmount } = render(
      <BorderBeam>
        <Host ref={ref} />
      </BorderBeam>,
    );
    expect(container.querySelector("article " + layer)).toBeTruthy();
    expect(ref).toHaveBeenCalledWith(container.firstElementChild);
    unmount();
    expect(cleanup).toHaveBeenCalledOnce();
  });
});
