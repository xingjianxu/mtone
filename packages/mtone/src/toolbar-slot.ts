import * as React from "react";
import type { ControlSize } from "./size";

/** Opts Toolbars into DataTable's separated appearance within its toolbar slot. */
export const DataTableToolbarContext = React.createContext(false);

/** Avoid an empty framed seam for statically empty Toolbar slots. */
export function hasToolbarContent(node: React.ReactNode): boolean {
  if (node == null || typeof node === "boolean") return false;
  if (typeof node === "string") return node.trim().length > 0;
  if (Array.isArray(node)) return node.some(hasToolbarContent);
  if (
    React.isValidElement<{ children?: React.ReactNode }>(node) &&
    node.type === React.Fragment
  ) {
    return hasToolbarContent(node.props.children);
  }
  return true;
}

/** A Toolbar deliberately overrides local sizes on its descendant controls. */
export const ToolbarSizeContext = React.createContext<ControlSize | undefined>(
  undefined,
);

export function useToolbarControlSize<T extends string | undefined>(
  fallback: T,
): ControlSize | T {
  return React.useContext(ToolbarSizeContext) ?? fallback;
}
