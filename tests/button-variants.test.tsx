import React from "react";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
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
  const variants = ["blue", "solid", "outline", "soft", "ghost"];
  expect(screen.getAllByRole("button")).toHaveLength(variants.length);
  for (const variant of variants) {
    expect(screen.getByRole("button", { name: variant, exact: true })).toHaveClass(
      `mt-btn-${variant}`,
    );
  }
  expect(buttonDocSections.some(({ id }) => id === "icon-only")).toBe(true);
});
