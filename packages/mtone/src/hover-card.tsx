import React from "react";
import { PreviewCard } from "@base-ui/react/preview-card";
import { MtoneScope } from "./basic";
import { FloatingOwnerContext, isWithinFloatingOwner } from "./floating-owner";
import {
  FloatingHintArrowGraphic,
  floatingHintPositioner,
  type FloatingHintAlign,
  type FloatingHintSide,
} from "./tooltip-floating";

export interface HoverCardProps {
  /** Use a focusable element; custom components must forward refs and props. */
  trigger: React.ReactElement;
  content: React.ReactNode;
  title?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  side?: FloatingHintSide;
  align?: FloatingHintAlign;
  sideOffset?: number;
  width?: React.CSSProperties["width"];
  withArrow?: boolean;
  disabled?: boolean;
}

/** Supplemental rich preview. Essential actions and forms belong in Popover. */
export function HoverCard({
  trigger,
  content,
  title,
  open,
  defaultOpen = false,
  onOpenChange,
  openDelay = 300,
  closeDelay = 150,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  width = 280,
  withArrow = false,
  disabled = false,
}: HoverCardProps) {
  const owner = React.useId();
  const ancestors = React.useContext(FloatingOwnerContext);
  const owners = React.useMemo(() => [...ancestors, owner], [ancestors, owner]);
  const triggerRef = React.useRef<HTMLAnchorElement>(null);
  const blurTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(
    () => () => clearTimeout(blurTimer.current),
    [disabled, open],
  );
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  React.useEffect(() => {
    if (disabled) setInternalOpen(false);
  }, [disabled]);
  const changeOpen = (next: boolean) => {
    if (disabled) return;
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  return (
    <FloatingOwnerContext.Provider value={owners}>
      <PreviewCard.Root
        open={!disabled && (open ?? internalOpen)}
        onOpenChange={(next, details) => {
          if (
            !next &&
            details.reason === "trigger-focus" &&
            isWithinFloatingOwner(
              triggerRef.current?.ownerDocument.activeElement ?? null,
              owner,
            )
          ) {
            details.cancel();
            return;
          }
          changeOpen(next);
        }}
      >
        <PreviewCard.Trigger
          ref={triggerRef}
          render={trigger}
          delay={openDelay}
          closeDelay={closeDelay}
        />
        <PreviewCard.Portal>
          <MtoneScope
            onBlurCapture={(event) => {
              const doc = event.currentTarget.ownerDocument;
              clearTimeout(blurTimer.current);
              blurTimer.current = setTimeout(() => {
                const active = doc.activeElement;
                if (
                  // Closing a child portal can briefly leave focus on body
                  // before its trigger is restored. Real outside focus or
                  // pointer dismissals still close the preview.
                  active && active !== doc.body && active !== triggerRef.current &&
                  !isWithinFloatingOwner(active, owner)
                )
                  changeOpen(false);
              }, 0);
            }}
          >
            <PreviewCard.Positioner
              {...floatingHintPositioner({ side, align, offset: sideOffset })}
            >
              <PreviewCard.Popup
                className="mt-popup mt-popover mt-hover-card"
                style={{ width }}
              >
                {withArrow && (
                  <PreviewCard.Arrow className="mt-floating-arrow mt-hover-card-arrow">
                    <FloatingHintArrowGraphic kind="hover-card" />
                  </PreviewCard.Arrow>
                )}
                <div className="mt-hover-card-content">
                  {title && <div className="mt-popup-title">{title}</div>}
                  {content}
                </div>
              </PreviewCard.Popup>
            </PreviewCard.Positioner>
          </MtoneScope>
        </PreviewCard.Portal>
      </PreviewCard.Root>
    </FloatingOwnerContext.Provider>
  );
}
