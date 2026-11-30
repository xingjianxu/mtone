import * as React from "react";
import { Accordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "./basic";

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
  variant?: "bordered" | "borderless" | "ghost";
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  indicatorPlacement?: "start" | "end";
  showIndicator?: boolean;
  renderIndicator?: (state: {
    open: boolean;
    disabled: boolean;
    item: CollapseItem;
  }) => React.ReactNode;
  keepMounted?: boolean;
  animated?: boolean;
  classNames?: Slots<string>;
  styles?: Slots<React.CSSProperties>;
}
type PanelConfig = Pick<
  CollapseProps,
  "classNames" | "styles" | "headingLevel" | "showIndicator" | "renderIndicator"
>;

function CollapseRow({
  item,
  config,
}: {
  item: CollapseItem;
  config: PanelConfig;
}) {
  const titleId = React.useId();
  const iconOnly = item.trigger === "icon";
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
                          size={16}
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
        keepMounted={item.keepMounted}
      >
        <div className={classes("content")} style={style("content")}>
          {item.content}
        </div>
      </Accordion.Panel>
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
  headingLevel,
  indicatorPlacement = "start",
  showIndicator,
  renderIndicator,
  keepMounted = false,
  animated = true,
  className,
  style,
  classNames,
  styles,
  ...props
}: CollapseProps) {
  const normalize = (values: readonly string[] | undefined) =>
    values && [...new Set(values)].slice(0, accordion ? 1 : undefined);
  const config = {
    classNames,
    styles,
    headingLevel,
    showIndicator,
    renderIndicator,
  };
  return (
    <Accordion.Root<string>
      {...props}
      className={cn("mt-collapse", classNames?.root, className)}
      style={{ ...styles?.root, ...style }}
      disabled={disabled}
      multiple={!accordion}
      value={normalize(value)}
      defaultValue={normalize(defaultValue)}
      onValueChange={
        onValueChange
          ? (next) => onValueChange(normalize(next) ?? [])
          : undefined
      }
      keepMounted={keepMounted}
      data-size={size}
      data-variant={variant}
      data-indicator={indicatorPlacement}
      data-animated={animated || undefined}
    >
      {items.map((item) => (
        <CollapseRow item={item} key={item.value} config={config} />
      ))}
    </Accordion.Root>
  );
}
