import type * as React from "react";
import { cn } from "./classnames";

export const Skeleton = ({
  className,
  ...p
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div aria-hidden="true" {...p} className={cn("mt-skeleton", className)} />
);
