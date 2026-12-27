import * as React from "react";
import { cn } from "./classnames";
import { DataTableToolbarContext, ToolbarSizeContext } from "./toolbar-slot";
import type { ControlSize } from "./size";

export interface ToolbarProps extends Omit<React.ComponentPropsWithoutRef<"div">, "children"> {
  /** Overrides the size of supported descendant controls. Defaults to sm. */
  size?: ControlSize;
  /** Search or another control that takes the full first row in a narrow toolbar. */
  search?: React.ReactNode;
  /** Controls aligned at the logical start, after search when present. */
  start?: React.ReactNode;
  /** Controls aligned at the logical end. */
  end?: React.ReactNode;
  /** Theme surface. Defaults to gray except in a separated DataTable toolbar. */
  background?: "white" | "gray";
  /** Gray surfaces default to borderless Button and Select chrome; white stays standard. */
  controlStyle?: "default" | "borderless";
}

const hasSlot = (node: React.ReactNode) =>
  node != null && typeof node !== "boolean" && node !== "";

/** Standalone presentation for search, filters and actions. */
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
  function Toolbar({
    search, start, end, background, controlStyle, size = "sm", className, role, ...props
  }, ref) {
    const separated = React.useContext(DataTableToolbarContext);
    const surface = background ?? (separated && controlStyle === undefined ? "white" : "gray");
    const chrome = surface === "gray" ? (controlStyle ?? "borderless") : "default";
    const named = props["aria-label"]?.trim() || props["aria-labelledby"]?.trim();
    return (
      <div
        {...props}
        ref={ref}
        className={cn("mt-toolbar", className)}
        data-background={surface}
        data-size={size}
        data-control-style={chrome}
        role={role ?? (named ? "group" : undefined)}
      >
        <DataTableToolbarContext.Provider value={false}>
          <ToolbarSizeContext.Provider value={size}>
            <div className="mt-toolbar-layout">
              {hasSlot(search) && <div className="mt-toolbar-search">{search}</div>}
              {hasSlot(start) && <div className="mt-toolbar-start">{start}</div>}
              {hasSlot(end) && <div className="mt-toolbar-end">{end}</div>}
            </div>
          </ToolbarSizeContext.Provider>
        </DataTableToolbarContext.Provider>
      </div>
    );
  },
);
