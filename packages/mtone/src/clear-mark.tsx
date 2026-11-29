import * as React from "react";
import { X } from "lucide-react";

/** Shared artwork only. The owning field keeps the button semantics and behavior. */
export function ClearMark({ className }: { className?: string }) {
  return (
    <span
      className={className ? `mt-clear-mark ${className}` : "mt-clear-mark"}
      aria-hidden="true"
    >
      <X size={8} strokeWidth={2.5} focusable="false" aria-hidden="true" />
    </span>
  );
}
