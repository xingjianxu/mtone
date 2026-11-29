import React from "react";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Button } from "../packages/mtone/src";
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

it("keeps shape and tone independent without changing legacy Button styling", () => {
  render(
    <>
      <Button variant="dashed" tone="accent">
        Add
      </Button>
      <Button variant="link" tone="danger" type="button">
        Remove
      </Button>
      <Button variant="blue" danger>
        Legacy
      </Button>
      <Button variant="blue" danger tone="neutral">
        Override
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
  expect(screen.getByRole("button", { name: "Legacy" })).toHaveClass(
    "mt-btn-blue",
    "mt-danger",
  );
  const override = screen.getByRole("button", { name: "Override" });
  expect(override).toHaveClass("mt-btn-solid");
  expect(override).not.toHaveClass("mt-btn-blue");
  expect(override).not.toHaveClass("mt-danger");
  expect(override).toHaveAttribute("data-tone", "neutral");
});
