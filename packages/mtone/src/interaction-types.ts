import type * as React from "react";

export interface Option {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface OpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
