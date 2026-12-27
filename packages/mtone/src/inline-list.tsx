import * as React from "react";
import { cn } from "./classnames";
import { useMtone } from "./theme-provider";
import { type Tone } from "./basic";
import { Link, type LinkProps } from "./typography";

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
      } else if (React.isValidElement<{ children?: React.ReactNode; label?: React.ReactNode }>(node) &&
          (node.type === InlineListGroup || node.type === InlineListItem) &&
          entries(node.props.children).length === 0 && entries(node.props.label).length === 0) {
        return;
      } else if (typeof node !== "string" || node.trim() !== "") {
        result.push({ key, node });
      }
    });
  };
  visit(children, "");
  return result;
}

export interface InlineListItemProps extends React.ComponentPropsWithoutRef<"span"> {
  label?: React.ReactNode;
  labelSeparator?: React.ReactNode;
  leading?: React.ReactNode;
}

const InlineListItem = React.forwardRef<HTMLSpanElement, InlineListItemProps>(
  function InlineListItem({ label, labelSeparator, leading, children, className, ...props }, ref) {
    const { locale } = useMtone();
    const hasLabel = entries(label).length > 0;
    const punctuation = labelSeparator === undefined ? (locale === "zh" ? "：" : ": ") : labelSeparator;
    return (
      <span {...props} ref={ref} className={cn("mt-inline-list-part", className)}>
        {entries(leading).length > 0 && <span className="mt-inline-list-leading" aria-hidden="true" inert>{leading}</span>}
        {hasLabel && <span className="mt-inline-list-label">{label}{punctuation}</span>}
        <span className="mt-inline-list-value">{children}</span>
      </span>
    );
  },
);

export type InlineListLinkProps = LinkProps;

const InlineListLink = React.forwardRef<HTMLAnchorElement, InlineListLinkProps>(
  function InlineListLink({ className, underline, ...props }, ref) {
    return <Link {...props} ref={ref} underline={underline}
      className={cn("mt-inline-list-link", underline === undefined && "mt-inline-list-link-hover", className)} />;
  },
);

export interface InlineListStatusProps extends React.ComponentPropsWithoutRef<"span"> {
  tone?: Tone;
}

const InlineListStatus = React.forwardRef<HTMLSpanElement, InlineListStatusProps>(
  function InlineListStatus({ children, className, tone = "neutral", ...props }, ref) {
    return <span {...props} ref={ref} className={cn("mt-inline-list-status", tone === "neutral" ? "mt-inline-list-status-neutral" : `mt-tone-${tone}`, className)}>
      <span className="mt-inline-list-status-dot" aria-hidden="true" />{children}
    </span>;
  },
);

export type InlineListTimeProps = React.ComponentPropsWithoutRef<"time">;

const InlineListTime = React.forwardRef<HTMLTimeElement, InlineListTimeProps>(
  function InlineListTime({ className, ...props }, ref) {
    return <time {...props} ref={ref} className={cn("mt-inline-list-time", className)} />;
  },
);

const SeparatorContext = React.createContext<React.ReactNode>(separators.dot);

// Keep the measurements stable: toggling separator visibility does not change layout.
function observeLineEnds(list: HTMLSpanElement) {
  const items = [...list.children];
  const marks = items.map((item) => item.querySelector(":scope > .mt-inline-list-separator"));
  if (!marks.some(Boolean)) return;
  const update = () => {
    const { direction, flexDirection, writingMode } = getComputedStyle(list);
    const vertical = !writingMode.startsWith("horizontal");
    let reverse = direction === "rtl";
    if (flexDirection === "row-reverse") reverse = !reverse;
    if (writingMode === "sideways-lr") reverse = !reverse;
    // Baseline-aligned items can have different block-start positions on the same
    // line. Detect the reset along the inline axis instead of comparing their tops.
    const bounds = items.map((item) => {
      const rect = item.getBoundingClientRect();
      const low = vertical ? rect.top : rect.left;
      const high = vertical ? rect.bottom : rect.right;
      return reverse ? { start: -high, end: -low } : { start: low, end: high };
    });
    marks.forEach((mark, index) => {
      if (mark) mark.toggleAttribute("data-line-end", bounds[index + 1].start + 0.5 < bounds[index].end);
    });
  };
  update();
  if (typeof ResizeObserver === "undefined") return;
  const observer = new ResizeObserver(update);
  observer.observe(list);
  items.forEach((item) => observer.observe(item));
  return () => observer.disconnect();
}

function InlineListBody({ className, children, separator = separators.dot, group = false, containerRef: ref, ...nativeProps }:
  InlineListProps & { group?: boolean; containerRef?: React.Ref<HTMLSpanElement> }) {
  const list = React.useRef<HTMLSpanElement>(null);
  const bindList = React.useCallback((node: HTMLSpanElement | null) => {
    list.current = node;
    if (typeof ref === "function") return ref(node);
    if (ref) ref.current = node;
  }, [ref]);
  React.useLayoutEffect(() => {
    if (list.current) return observeLineEnds(list.current);
  });
  const items = entries(children);
  if (!items.length) return null;
  const showSeparator = entries(separator).length > 0;
  return (
    <SeparatorContext.Provider value={separator}>
      <span role="list" {...nativeProps} ref={bindList} className={cn("mt-inline-list", group && "mt-inline-list-group", className)}>
        {items.map(({ key, node }, index) => (
          <span key={key} role="listitem" className="mt-inline-list-item">
            <span className="mt-inline-list-content">{node}</span>
            {showSeparator && index < items.length - 1 && (
              <span className="mt-inline-list-separator" aria-hidden="true" inert>{separator}</span>
            )}
          </span>
        ))}
      </span>
    </SeparatorContext.Provider>
  );
}

const InlineListRoot = React.forwardRef<HTMLSpanElement, InlineListProps>(
  function InlineList(props, ref) {
    return <InlineListBody {...props} containerRef={ref} />;
  },
);

export type InlineListGroupProps = InlineListProps;

const InlineListGroup = React.forwardRef<HTMLSpanElement, InlineListGroupProps>(
  function InlineListGroup({ separator, ...props }, ref) {
    const inherited = React.useContext(SeparatorContext);
    return <InlineListBody {...props} containerRef={ref} group separator={separator === undefined ? inherited : separator} />;
  },
);

export const InlineList = Object.assign(InlineListRoot, {
  separators, Item: InlineListItem, Link: InlineListLink, Status: InlineListStatus,
  Time: InlineListTime, Group: InlineListGroup,
});
