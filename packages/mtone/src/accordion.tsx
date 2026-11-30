import { Collapse, type CollapseItem, type CollapseProps } from "./collapse";

export type AccordionItem = CollapseItem;
export type AccordionProps = Omit<CollapseProps, "accordion"> & {
  /** Allow more than one panel to be open at the same time. */
  multiple?: boolean;
};

export function Accordion({
  multiple = false,
  indicatorPlacement = "end",
  arrowNavigation = true,
  mountStrategy,
  keepMounted,
  ...props
}: AccordionProps) {
  return (
    <Collapse
      {...props}
      accordion={!multiple}
      indicatorPlacement={indicatorPlacement}
      arrowNavigation={arrowNavigation}
      mountStrategy={
        mountStrategy ??
        (keepMounted === undefined
          ? "lazy"
          : keepMounted
            ? "always"
            : "unmount")
      }
    />
  );
}
