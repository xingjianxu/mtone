import React, { useState } from "react";
import { X } from "lucide-react";
import { Dialog as BDialog } from "@base-ui/react/dialog";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { WatermarkPortalLayer } from "./watermark";
import { cn } from "./classnames";
import { MtoneScope, useMtone } from "./theme-provider";
import { runConfirmTransaction } from "./confirm-transaction";
import type { OpenProps } from "./interaction-types";

interface DialogFrameProps extends OpenProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  trigger?: React.ReactElement;
  className?: string;
}
export interface DialogProps extends DialogFrameProps {
  /** Whether outside clicks are blocked from dismissing the dialog. Does not change focus trapping, scroll locking, Escape, or the close button. @default true */
  modal?: boolean;
}
export function Dialog({
  modal = true,
  title,
  description,
  children,
  footer,
  trigger,
  className,
  ...props
}: DialogProps) {
  const { locale } = useMtone();
  const hasTitle =
    title !== null && title !== undefined && title !== false && title !== "";
  return (
    <BDialog.Root {...props} modal={true} disablePointerDismissal={modal}>
      {trigger && <BDialog.Trigger render={trigger} />}
      <BDialog.Portal>
        <MtoneScope>
          <BDialog.Backdrop className="mt-backdrop" />
          <BDialog.Popup
            className={cn("mt-modal", "mt-modal-dialog", className)}
          >
            <div className="mt-modal-header">
              <BDialog.Title
                className={cn(
                  "mt-dialog-title",
                  !hasTitle && "mt-modal-title-hidden",
                )}
              >
                {hasTitle ? title : locale === "zh" ? "对话框" : "Dialog"}
              </BDialog.Title>
              <BDialog.Close
                className="mt-dialog-close"
                aria-label={locale === "zh" ? "关闭" : "Close"}
              >
                <X size={18} aria-hidden="true" />
              </BDialog.Close>
            </div>
            {description && (
              <BDialog.Description className="mt-dialog-description">
                {description}
              </BDialog.Description>
            )}
            <div className="mt-dialog-body">{children}</div>
            {footer && <div className="mt-dialog-footer">{footer}</div>}
            <WatermarkPortalLayer />
          </BDialog.Popup>
        </MtoneScope>
      </BDialog.Portal>
    </BDialog.Root>
  );
}

export interface ConfirmDialogProps extends DialogFrameProps {
  onConfirm?: () => void | Promise<void>;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}
export function ConfirmDialog({
  title,
  description,
  children,
  trigger,
  confirmText,
  cancelText,
  onConfirm,
  danger,
  open,
  defaultOpen,
  onOpenChange,
}: ConfirmDialogProps) {
  const { locale } = useMtone();
  const [localOpen, setOpen] = useState(defaultOpen ?? false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const change = (v: boolean) => {
    setOpen(v);
    onOpenChange?.(v);
  };
  const confirm = () =>
    runConfirmTransaction({
      invoke: () => {
        setError(false);
        return onConfirm?.();
      },
      alwaysPending: true,
      onPending: () => setPending(true),
      onFinish: () => setPending(false),
      onResolve: () => change(false),
      onReject: () => setError(true),
    });
  return (
    <AlertDialog.Root open={open ?? localOpen} onOpenChange={change}>
      {trigger && <AlertDialog.Trigger render={trigger} />}
      <AlertDialog.Portal>
        <MtoneScope>
          <AlertDialog.Backdrop className="mt-backdrop" />
          <AlertDialog.Popup className="mt-modal">
            <AlertDialog.Title className="mt-dialog-title">
              {title}
            </AlertDialog.Title>
            {description && (
              <AlertDialog.Description className="mt-dialog-description">
                {description}
              </AlertDialog.Description>
            )}
            {children}
            {error && (
              <p role="alert">
                {locale === "zh"
                  ? "操作失败，请重试。"
                  : "Something went wrong. Please try again."}
              </p>
            )}
            <div className="mt-dialog-footer">
              <AlertDialog.Close className="mt-action" disabled={pending}>
                {cancelText ?? (locale === "zh" ? "取消" : "Cancel")}
              </AlertDialog.Close>
              <button
                className={cn(
                  "mt-action",
                  "mt-action-primary",
                  danger ? "mt-action-danger" : "",
                )}
                disabled={pending}
                onClick={confirm}
              >
                {pending
                  ? "…"
                  : (confirmText ?? (locale === "zh" ? "确认" : "Confirm"))}
              </button>
            </div>
            <WatermarkPortalLayer />
          </AlertDialog.Popup>
        </MtoneScope>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
