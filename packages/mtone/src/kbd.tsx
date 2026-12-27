import * as React from "react";
import { cn } from "./classnames";

export type KbdProps = React.ComponentPropsWithoutRef<"kbd">;

export interface KbdGroupProps extends React.ComponentPropsWithoutRef<"span"> {
  /** Optional content rendered between keys or groups. */
  separator?: React.ReactNode;
}

const KbdKey = React.forwardRef<HTMLElement, KbdProps>(function KbdKey(
  { className, ...props },
  ref,
) {
  return <kbd {...props} ref={ref} className={cn("mt-kbd", className)} />;
});

const KbdGroup = React.forwardRef<HTMLSpanElement, KbdGroupProps>(
  function KbdGroup({ className, children, separator, ...props }, ref) {
    return (
      <span {...props} ref={ref} className={cn("mt-kbd-group", className)}>
        {separator == null
          ? children
          : React.Children.toArray(children).map((child, index) => (
              <React.Fragment
                key={React.isValidElement(child) ? child.key : index}
              >
                {index > 0 && (
                  <span className="mt-kbd-separator">{separator}</span>
                )}
                {child}
              </React.Fragment>
            ))}
      </span>
    );
  },
);

export const Kbd = Object.assign(KbdKey, { Group: KbdGroup });
