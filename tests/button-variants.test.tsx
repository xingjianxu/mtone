import React from "react";
import { render, screen } from "@testing-library/react";
import { expect, expectTypeOf, it } from "vitest";
import { Button, type ButtonProps } from "../packages/mtone/src";
import { docSections } from "../apps/docs/docs-app";

it("shows every Button variant at once in the second documentation demo", () => {
  const buttonDocSections = docSections.Button;
  expect(buttonDocSections[0].id).toBe("interactive");
  const section = buttonDocSections[1];
  expect(section.id).toBe("button-variants");
  expect(section.source).toContain('from "@bixlab/mtone"');

  const Demo = section.Demo;
  if (!Demo) throw new Error("Missing Button variants demo");
  render(<Demo />);
  const variants = ["solid", "outline", "dashed", "soft", "ghost", "link"];
  expect(screen.getAllByRole("button")).toHaveLength(variants.length);
  for (const variant of variants) {
    expect(screen.getByRole("button", { name: variant })).toHaveClass(
      `mt-btn-${variant}`,
    );
  }
  expect(screen.getByRole("radio", { name: "中性" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  expect(screen.getByRole("radio", { name: "强调" })).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: "危险" })).toBeInTheDocument();
  expect(buttonDocSections.some(({ id }) => id === "icon-only")).toBe(true);
});

it("keeps shape and tone independent without exposing the removed Button API", () => {
  expectTypeOf<"blue" extends NonNullable<ButtonProps["variant"]> ? true : false>().toEqualTypeOf<false>();
  expectTypeOf<"danger" extends keyof ButtonProps ? true : false>().toEqualTypeOf<false>();
  render(
    <>
      <Button variant="dashed" tone="accent">
        Add
      </Button>
      <Button variant="link" tone="danger" type="button">
        Remove
      </Button>
      <Button variant="solid" tone="danger">
        Delete
      </Button>
      <Button variant="solid" tone="neutral">
        Neutral
      </Button>
    </>,
  );

  expect(screen.getByRole("button", { name: "Add" })).toHaveClass(
    "mt-btn-dashed",
  );
  expect(screen.getByRole("button", { name: "Add" })).toHaveAttribute(
    "data-tone",
    "accent",
  );
  expect(screen.getByRole("button", { name: "Remove" })).toHaveClass(
    "mt-btn-link",
  );
  expect(screen.getByRole("button", { name: "Remove" })).toHaveAttribute(
    "type",
    "button",
  );
  const filledDanger = screen.getByRole("button", { name: "Delete" });
  expect(filledDanger).toHaveClass("mt-btn-solid");
  expect(filledDanger).toHaveAttribute("data-tone", "danger");
  const neutral = screen.getByRole("button", { name: "Neutral" });
  expect(neutral).toHaveClass("mt-btn-solid");
  expect(neutral).toHaveAttribute("data-tone", "neutral");
});

it("applies a shared color without replacing the semantic tone or shape", () => {
  render(<Button variant="outline" tone="accent" color="magenta">Preview</Button>);
  const button = screen.getByRole("button", { name: "Preview" });
  expect(button).toHaveAttribute("data-color", "magenta");
  expect(button).toHaveAttribute("data-tone", "accent");
  expect(button).not.toHaveAttribute("color");
  expect(button).toHaveClass("mt-btn-outline");
});
