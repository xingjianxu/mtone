import type { ReactNode } from "react";
import { DemoSource } from "./code-block";

export type DemoPanelSurface = "framed" | "plain";

type DemoPanelProps = {
  children: ReactNode;
  code?: string;
  variant?: "standard" | "playground";
  surface?: DemoPanelSurface;
};

/** Shared document-only shell. Scenarios and interactive state belong to each demo. */
export function DemoPanel({
  children,
  code,
  variant = "standard",
  surface = "framed",
}: DemoPanelProps) {
  const stage =
    variant === "playground"
      ? "component-demo-stage example-stage component-demo-stage--playground"
      : "component-demo-stage example-stage";

  return (
    <div className="component-demo-card" data-demo-panel={variant} data-demo-surface={surface === "plain" ? surface : undefined}>
      <div className={stage}>{children}</div>
      {code && <DemoSource code={code} />}
    </div>
  );
}
