import * as React from "react";
import { Accordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "./classnames";

export type CollapseSlot =
  | "root"
  | "item"
  | "header"
  | "trigger"
  | "title"
  | "indicator"
  | "extra"
  | "panel"
  | "content";
type Slots<T, K extends CollapseSlot = CollapseSlot> = Partial<Record<K, T>>;
type ItemSlot = Exclude<CollapseSlot, "root">;

export type CollapseMountStrategy = "lazy" | "always" | "unmount";

export interface CollapseItem {
  value: string;
  label: React.ReactNode;
  content?: React.ReactNode;
  icon?: React.ReactNode;
  extra?: React.ReactNode;
  disabled?: boolean;
  trigger?: "header" | "icon";
  triggerLabel?: string;
  showIndicator?: boolean;
  keepMounted?: boolean;
  mountStrategy?: CollapseMountStrategy;
  classNames?: Slots<string, ItemSlot>;
  styles?: Slots<React.CSSProperties, ItemSlot>;
}
export interface CollapseProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  items: readonly CollapseItem[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: string[]) => void;
  accordion?: boolean;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "bordered" | "borderless" | "ghost" | "filled" | "separated";
  radius?: number | string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  indicatorPlacement?: "start" | "end";
  showIndicator?: boolean;
  indicatorSize?: number;
  indicatorRotation?: boolean;
  trigger?: "header" | "icon";
  renderIndicator?: (state: {
    open: boolean;
    disabled: boolean;
    item: CollapseItem;
  }) => React.ReactNode;
  keepMounted?: boolean;
  mountStrategy?: CollapseMountStrategy;
  animated?: boolean;
  transitionDuration?: number;
  arrowNavigation?: boolean;
  loopFocus?: boolean;
  classNames?: Slots<string>;
  styles?: Slots<React.CSSProperties>;
}
type PanelConfig = Pick<
  CollapseProps,
  | "classNames"
  | "styles"
  | "headingLevel"
  | "showIndicator"
  | "renderIndicator"
  | "indicatorSize"
  | "indicatorRotation"
  | "trigger"
  | "mountStrategy"
>;

function normalizeValues(
  values: readonly string[] | undefined,
  single: boolean,
) {
  return values && [...new Set(values)].slice(0, single ? 1 : undefined);
}

function RetainedContent({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  const [hasOpened, setHasOpened] = React.useState(open);
  if (open && !hasOpened) setHasOpened(true);
  return open || hasOpened ? children : null;
}

function CollapseRow({
  item,
  config,
}: {
  item: CollapseItem;
  config: PanelConfig;
}) {
  const titleId = React.useId();
  const iconOnly = (item.trigger ?? config.trigger) === "icon";
  const mountStrategy =
    item.mountStrategy ??
    (item.keepMounted === undefined
      ? config.mountStrategy
      : item.keepMounted
        ? "always"
        : "unmount");
  const showIndicator =
    iconOnly || (item.showIndicator ?? config.showIndicator ?? true);
  const style = (slot: ItemSlot) => ({
    ...config.styles?.[slot],
    ...item.styles?.[slot],
  });
  const classes = (slot: ItemSlot) =>
    cn(
      `mt-collapse-${slot}`,
      config.classNames?.[slot],
      item.classNames?.[slot],
    );
  const Heading = `h${config.headingLevel ?? 3}` as
    "h2" | "h3" | "h4" | "h5" | "h6";
  const title = (
    <span id={titleId} className={classes("title")} style={style("title")}>
      {item.icon != null && (
        <span className="mt-collapse-title-icon" aria-hidden="true">
          {item.icon}
        </span>
      )}
      <span>{item.label}</span>
    </span>
  );
  return (
    <Accordion.Item
      value={item.value}
      disabled={item.disabled}
      className={classes("item")}
      style={style("item")}
    >
      <div
        className={classes("header")}
        style={style("header")}
        data-trigger={iconOnly ? "icon" : "header"}
      >
        <Accordion.Header render={<Heading className="mt-collapse-heading" />}>
          {iconOnly && title}
          <Accordion.Trigger
            type="button"
            className={classes("trigger")}
            style={style("trigger")}
            data-trigger={iconOnly ? "icon" : "header"}
            data-collapse-trigger=""
            aria-label={item.triggerLabel}
            aria-labelledby={item.triggerLabel ? undefined : titleId}
            render={(buttonProps, state) => {
              const custom = config.renderIndicator?.({
                open: state.open,
                disabled: state.disabled,
                item,
              });
              return (
                <button {...buttonProps}>
                  {!iconOnly && title}
                  {showIndicator && (
                    <span
                      className={classes("indicator")}
                      style={style("indicator")}
                      aria-hidden="true"
                    >
                      {custom == null || custom === false ? (
                        <ChevronDown
                          size={config.indicatorSize ?? 16}
                          data-no-rotation={
                            config.indicatorRotation === false || undefined
                          }
                          className="mt-collapse-chevron"
                        />
                      ) : (
                        custom
                      )}
                    </span>
                  )}
                </button>
              );
            }}
          />
        </Accordion.Header>
        {item.extra != null && (
          <div className={classes("extra")} style={style("extra")}>
            {item.extra}
          </div>
        )}
      </div>
      <Accordion.Panel
        className={classes("panel")}
        style={style("panel")}
        keepMounted={
          mountStrategy ? mountStrategy !== "unmount" : item.keepMounted
        }
        render={(panelProps, state) => {
          const content = (
            <div className={classes("content")} style={style("content")}>
              {item.content}
            </div>
          );
          return (
            <div {...panelProps}>
              {mountStrategy === "lazy" ? (
                <RetainedContent open={state.open}>{content}</RetainedContent>
              ) : (
                content
              )}
            </div>
          );
        }}
      />
    </Accordion.Item>
  );
}

export function Collapse({
  items,
  value,
  defaultValue,
  onValueChange,
  accordion = false,
  disabled,
  size = "md",
  variant = "bordered",
  radius,
  headingLevel,
  indicatorPlacement = "start",
  showIndicator,
  indicatorSize,
  indicatorRotation,
  trigger,
  renderIndicator,
  keepMounted = false,
  mountStrategy,
  animated = true,
  transitionDuration,
  arrowNavigation = false,
  loopFocus = true,
  onKeyDown,
  className,
  style,
  classNames,
  styles,
  ...props
}: CollapseProps) {
  // Treat the initial values as a snapshot, not as a changing Base UI default.
  const [initial] = React.useState(() =>
    normalizeValues(defaultValue, accordion),
  );
  const config = {
    classNames,
    styles,
    headingLevel,
    showIndicator,
    indicatorSize,
    indicatorRotation,
    trigger,
    renderIndicator,
    mountStrategy,
  };
  const styleVars = {
    "--_mt-collapse-radius":
      typeof radius === "number" ? `${radius}px` : radius,
    "--_mt-collapse-duration":
      transitionDuration === undefined
        ? undefined
        : `${Math.max(0, transitionDuration)}ms`,
    "--_mt-collapse-fade-duration":
      transitionDuration === undefined
        ? undefined
        : `${Math.max(0, transitionDuration)}ms`,
  } as React.CSSProperties;

  const navigate: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    onKeyDown?.(event);
    if (
      !arrowNavigation ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const target = event.target;
    if (
      !(target instanceof HTMLElement) ||
      !target.matches("[data-collapse-trigger]") ||
      target.closest("[data-collapse-root]") !== event.currentTarget
    )
      return;
    const triggers = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        ":scope > .mt-collapse-item > .mt-collapse-header > .mt-collapse-heading > button[data-collapse-trigger]:not(:disabled)",
      ),
    );
    const index = triggers.indexOf(target as HTMLButtonElement);
    if (index < 0) return;
    let next: number;
    switch (event.key) {
      case "Home":
        next = 0;
        break;
      case "End":
        next = triggers.length - 1;
        break;
      case "ArrowDown":
        next = index + 1;
        break;
      case "ArrowUp":
        next = index - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (loopFocus) next = (next + triggers.length) % triggers.length;
    triggers[next]?.focus();
  };
  return (
    <Accordion.Root<string>
      {...props}
      className={cn("mt-collapse", classNames?.root, className)}
      style={{ ...styleVars, ...styles?.root, ...style }}
      onKeyDown={navigate}
      disabled={disabled}
      multiple={!accordion}
      value={normalizeValues(value, accordion)}
      defaultValue={initial}
      onValueChange={
        onValueChange
          ? (next) => onValueChange(normalizeValues(next, accordion) ?? [])
          : undefined
      }
      keepMounted={keepMounted}
      data-collapse-root=""
      data-size={size}
      data-variant={variant}
      data-indicator={indicatorPlacement}
      data-animated={(animated && transitionDuration !== 0) || undefined}
    >
      {items.map((item) => (
        <CollapseRow item={item} key={item.value} config={config} />
      ))}
    </Accordion.Root>
  );
}
