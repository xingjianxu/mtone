import React from "react";
import { PreviewCard } from "@base-ui/react/preview-card";
import { tabbable } from "tabbable";
import { MtoneScope } from "./theme-provider";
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

function isTabNavigation(event: React.KeyboardEvent) {
  return (
    event.key === "Tab" &&
    !event.defaultPrevented &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.nativeEvent.isComposing
  );
}

function focusElement(
  element: HTMLElement | SVGElement | null,
  preventScroll = true,
) {
  if (!element?.isConnected) return false;
  element.focus({ preventScroll });
  return element.ownerDocument.activeElement === element;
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
  const popupRef = React.useRef<HTMLDivElement>(null);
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
  const isOpen = !disabled && (open ?? internalOpen);
  const onTriggerKeyDown = (event: React.KeyboardEvent) => {
    if (!isOpen || !isTabNavigation(event) || event.shiftKey) return;
    const popup = popupRef.current;
    if (popup && focusElement(tabbable(popup)[0] ?? null, false))
      event.preventDefault();
  };
  const onPopupKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isOpen || !isTabNavigation(event)) return;
    const popup = event.currentTarget;
    const active = popup.ownerDocument.activeElement;
    // React events cross portal boundaries. Only bridge focus in this popup;
    // a nested overlay gets to manage its own keys first.
    if (active?.closest(".mt-hover-card") !== popup) return;

    const stops = tabbable(popup);
    if (event.shiftKey) {
      if (active === stops[0] && focusElement(triggerRef.current))
        event.preventDefault();
    } else if (active === stops.at(-1) && focusElement(triggerRef.current)) {
      // Resume the browser's Tab from the trigger's DOM location, not the
      // body-end portal. Mask this subtree for that native Tab, including
      // when the trigger is the final stop on the page.
      popup.inert = true;
      setTimeout(() => {
        popup.inert = false;
      }, 0);
    }
  };

  return (
    <FloatingOwnerContext.Provider value={owners}>
      <PreviewCard.Root
        open={isOpen}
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
          if (!next && details.reason === "escape-key") {
            const triggerElement = triggerRef.current;
            const doc = triggerElement?.ownerDocument;
            if (doc && isWithinFloatingOwner(doc.activeElement, owner)) {
              // Let Base UI finish dismissing (and suppress reopening on
              // restored focus). Do not pull focus back from another target.
              queueMicrotask(() => {
                if (
                  doc.activeElement === doc.body ||
                  isWithinFloatingOwner(doc.activeElement, owner)
                ) {
                  focusElement(triggerElement);
                }
              });
            }
          }
          changeOpen(next);
        }}
      >
        <PreviewCard.Trigger
          ref={triggerRef}
          render={trigger}
          delay={openDelay}
          closeDelay={closeDelay}
          onKeyDown={onTriggerKeyDown}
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
                  active &&
                  active !== doc.body &&
                  active !== triggerRef.current &&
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
                ref={popupRef}
                onKeyDown={onPopupKeyDown}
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
