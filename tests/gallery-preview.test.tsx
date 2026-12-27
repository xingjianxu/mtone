import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { componentDocs } from "../apps/docs/catalog";
import {
  GalleryPreview,
  galleryPreviewNames,
} from "../apps/docs/gallery-preview";
import { MtoneProvider, ShortcutsProvider } from "../packages/mtone/src";

describe("gallery previews", () => {
  it("registers exactly the documented names, including family sections and the optional editor", () => {
    expect([...galleryPreviewNames].sort()).toEqual(
      componentDocs.map(({ name }) => name).sort(),
    );
  });

  it.each(galleryPreviewNames)("renders a compact preview for %s", (name) => {
    const { container } = render(
      <MtoneProvider>
        <GalleryPreview name={name} />
      </MtoneProvider>,
    );
    const preview = container.querySelector("[data-gallery-preview]");
    expect(preview).toHaveAttribute("data-gallery-preview", name);
    expect(preview?.firstElementChild).toBeTruthy();
    expect(preview?.querySelector("[data-gallery-preview-missing]")).toBeNull();
  });

  it("keeps the gallery Spotlight from taking over the document search shortcut", () => {
    render(
      <ShortcutsProvider>
        <MtoneProvider>
          <GalleryPreview name="Spotlight" />
        </MtoneProvider>
      </ShortcutsProvider>,
    );
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "查找文档" }));
    expect(
      screen.getByRole("dialog", { name: "查找文档" }),
    ).toBeInTheDocument();
  });
});
