import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Kbd } from "../packages/mtone/src";

describe("Kbd", () => {
  it("renders native keyboard input and forwards a ref and props", () => {
    const ref = createRef<HTMLElement>();
    render(
      <Kbd ref={ref} className="custom" title="Command" aria-label="Command">
        ⌘
      </Kbd>,
    );
    expect(ref.current).toBe(screen.getByLabelText("Command"));
    expect(ref.current?.tagName).toBe("KBD");
    expect(ref.current?.className).toBe("mt-kbd custom");
    expect(ref.current?.tabIndex).toBe(-1);
  });

  it("supports chords, sequences and native direction without registering shortcuts", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Kbd.Group ref={ref} dir="rtl" separator="，" data-testid="sequence">
        <Kbd.Group separator="+">
          <Kbd>Ctrl</Kbd>
          {false}
          <Kbd>B</Kbd>
        </Kbd.Group>
        <Kbd.Group>
          <Kbd>Ctrl</Kbd>
          {"+"}
          <Kbd>K</Kbd>
        </Kbd.Group>
      </Kbd.Group>,
    );
    const sequence = screen.getByTestId("sequence");
    expect(ref.current).toBe(sequence);
    expect(sequence.dir).toBe("rtl");
    expect(sequence.textContent?.replace(/\s/g, "")).toBe("Ctrl+B，Ctrl+K");
    expect(sequence.querySelectorAll(".mt-kbd-separator")).toHaveLength(2);
  });
});
