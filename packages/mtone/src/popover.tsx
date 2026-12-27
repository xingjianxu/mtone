import type React from "react";
import { Popover as BPopover } from "@base-ui/react/popover";
import { Button } from "./button";
import { useMtone } from "./theme-provider";
import { FloatingSurface, type FloatingLayoutProps } from "./floating-surface";
import type { OpenProps } from "./interaction-types";
import { PopoverMenu } from "./menu";

export interface PopoverProps
  extends OpenProps, Omit<FloatingLayoutProps, "align"> {
  trigger: string | React.ReactElement;
  content: React.ReactNode;
  title?: React.ReactNode;
  /** Accessible name. Overrides the visible title when supplied. */
  label?: string;
  side?: "top" | "bottom" | "left" | "right";
  align?: FloatingLayoutProps["align"] | "center";
  /** Remove the Popup frame, padding and background, keeping positioning and focus. */
  unstyled?: boolean;
}
function PopoverFrame({
  trigger,
  content,
  title,
  label,
  side = "bottom",
  align = "center",
  width,
  unstyled,
  initialFocus,
  ...props
}: PopoverProps & { initialFocus?: BPopover.Popup.Props["initialFocus"] }) {
  const { locale } = useMtone();
  const hasTitle = title != null && title !== false && title !== "";
  const popupLabel =
    label ?? (hasTitle ? undefined : locale === "zh" ? "浮层内容" : "Popover content");
  const triggerElement =
    typeof trigger === "string" ? (
      <Button preset="dropdown" style={{ width: "fit-content", maxWidth: "100%" }}>
        {trigger}
      </Button>
    ) : trigger;
  return (
    <BPopover.Root {...props} modal={false}>
      <BPopover.Trigger render={triggerElement} />
      <FloatingSurface
        side={side}
        align={align}
        width={width}
        unstyled={unstyled}
        initialFocus={initialFocus}
        label={popupLabel}
      >
        {hasTitle && (label !== undefined ? (
          <h2 className="mt-popup-title">{title}</h2>
        ) : (
          <BPopover.Title className="mt-popup-title">{title}</BPopover.Title>
        ))}
        {content}
      </FloatingSurface>
    </BPopover.Root>
  );
}
function PopoverRoot(props: PopoverProps) {
  return <PopoverFrame {...props} />;
}

export const Popover = Object.assign(PopoverRoot, { Menu: PopoverMenu });
