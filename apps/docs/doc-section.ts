import type { DemoPanelSurface } from "./demo-panel";
import type { ComponentType } from "react";

export interface OutlineEntry {
  id: string;
  title: string;
  /** Existing section anchor whose children can be listed directly. */
  hideHeading?: boolean;
  children?: readonly OutlineEntry[];
}

export interface DocSection extends OutlineEntry {
  Demo?: ComponentType;
  /** Can share a row with an adjacent compact demo in the same group. */
  compact?: boolean;
  playground?: boolean;
  /** The interactive demo renders its own DemoPanel so its live code stays in sync. */
  ownsPanel?: boolean;
  /** Skip a second frame if this example already carries its own boundary. */
  panelSurface?: DemoPanelSurface;
  source?: string;
  sourceDependencies?: readonly string[];
  note?: string;
  relatedLink?: { href: string; label: string };
  children?: readonly DocSection[];
}

/** Register a factory playground that renders its own shared panel. */
export function playgroundDemo(Demo: NonNullable<DocSection["Demo"]>) {
  return { Demo, playground: true, ownsPanel: true } as const;
}

export function componentSectionHref(name: string, id: string) {
  const legacy = name === "Typography" ? /^typography-([a-z]+)$/.exec(id)?.[1] : undefined;
  const section = legacy ? legacy[0].toUpperCase() + legacy.slice(1) : id;
  return `#/components/${name}?section=${section}`;
}

export function focusDocSection(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.focus({ preventScroll: true });
  // Scroll after focusing so browser focus scrolling cannot replace the
  // explicit alignment, including on an initial mobile deep link.
  section.scrollIntoView?.({ block: "start", behavior: "instant" });
}

export function apiSectionId(name: string) {
  return `api-${name.replaceAll(".", "-")}`;
}
