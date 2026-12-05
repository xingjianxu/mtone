import * as React from "react";
import { cn } from "./basic";

export interface InlineListProps extends React.ComponentPropsWithoutRef<"span"> {
  /** A preset, literal text, or a decorative icon. Pass null for no separator. */
  separator?: React.ReactNode;
}

const separators = Object.freeze({
  dot: "·",
  bullet: "•",
  slash: "/",
  pipe: "|",
  dash: "–",
  none: null,
} as const);

type Entry = { key: string; node: React.ReactNode };

function entries(children: React.ReactNode): Entry[] {
  const result: Entry[] = [];
  const visit = (nodes: React.ReactNode, path: string) => {
    React.Children.toArray(nodes).forEach((node, index) => {
      const key = path + JSON.stringify(React.isValidElement(node) ? node.key ?? index : index);
      if (React.isValidElement<{ children?: React.ReactNode }>(node) && node.type === React.Fragment) {
        visit(node.props.children, key + "/");
      } else if (typeof node !== "string" || node.trim() !== "") {
        result.push({ key, node });
      }
    });
  };
  visit(children, "");
  return result;
}

const InlineListRoot = React.forwardRef<HTMLSpanElement, InlineListProps>(
  function InlineList({ className, children, separator = separators.dot, ...props }, ref) {
    const items = entries(children);
    if (!items.length) return null;
    const showSeparator = entries(separator).length > 0;
    return (
      <span role="list" {...props} ref={ref} className={cn("mt-inline-list", className)}>
        {items.map(({ key, node }, index) => (
          <span key={key} role="listitem" className="mt-inline-list-item">
            <span className="mt-inline-list-content">{node}</span>
            {showSeparator && index < items.length - 1 && (
              <span className="mt-inline-list-separator" aria-hidden="true" inert>{separator}</span>
            )}
          </span>
        ))}
      </span>
    );
  },
);

export const InlineList = Object.assign(InlineListRoot, { separators });
