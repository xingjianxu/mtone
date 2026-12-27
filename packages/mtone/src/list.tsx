import * as React from "react";
import { cn } from "./classnames";

type ListSpacing = {
  /** Block-axis space between direct items only. Numbers are pixels. */
  gap?: number | string;
};

export type ListProps = ListSpacing & (
  | (React.ComponentPropsWithRef<"ul"> & { as?: "ul" })
  | (React.ComponentPropsWithRef<"ol"> & { as: "ol" })
);

function listSpacing(gap: ListProps["gap"], style?: React.CSSProperties) {
  if (gap === undefined) return { style };
  return {
    "data-mt-list-gap": "",
    style: {
      ...style,
      "--_mt-native-list-gap": typeof gap === "number" ? `${gap}px` : gap,
    } as React.CSSProperties,
  };
}

const orderedMarkers = { "1": "decimal", a: "lower-alpha", A: "upper-alpha", i: "lower-roman", I: "upper-roman" } as const;

/** A styled native unordered or ordered list. */
export function List(props: ListProps) {
  if (props.as === "ol") {
    const { as: _, className, gap, style, ...native } = props;
    return <ol {...native} {...listSpacing(gap, style)} data-mt-list-marker={native.type && orderedMarkers[native.type]} className={cn("mt-native-list", className)} />;
  }
  const { as: _, className, gap, style, ...native } = props;
  return <ul {...native} {...listSpacing(gap, style)} className={cn("mt-native-list", className)} />;
}

export type ListItemProps = React.ComponentPropsWithRef<"li">;

export function ListItem({ className, ...props }: ListItemProps) {
  return <li {...props} className={cn("mt-native-list-item", className)} />;
}
