import * as React from "react";
import { cn } from "./basic";

export type ListProps =
  | (React.ComponentPropsWithRef<"ul"> & { as?: "ul" })
  | (React.ComponentPropsWithRef<"ol"> & { as: "ol" });

const orderedMarkers = { "1": "decimal", a: "lower-alpha", A: "upper-alpha", i: "lower-roman", I: "upper-roman" } as const;

/** A styled native unordered or ordered list. */
export function List(props: ListProps) {
  if (props.as === "ol") {
    const { as: _, className, ...native } = props;
    return <ol {...native} data-mt-list-marker={native.type && orderedMarkers[native.type]} className={cn("mt-native-list", className)} />;
  }
  const { as: _, className, ...native } = props;
  return <ul {...native} className={cn("mt-native-list", className)} />;
}

export type ListItemProps = React.ComponentPropsWithRef<"li">;

export function ListItem({ className, ...props }: ListItemProps) {
  return <li {...props} className={cn("mt-native-list-item", className)} />;
}
