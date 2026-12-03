import type { ReactNode } from "react";
import { DemoSource } from "./code-block";

type DemoPanelProps = {
  children: ReactNode;
  code?: string;
  variant?: "standard" | "playground";
};

/** Shared document-only shell. Scenarios and interactive state belong to each demo. */
export function DemoPanel({
  children,
  code,
  variant = "standard",
}: DemoPanelProps) {
  const stage =
    variant === "playground"
      ? "component-demo-stage example-stage component-demo-stage--playground"
      : "component-demo-stage example-stage";

  return (
    <div className="component-demo-card" data-demo-panel={variant}>
      <div className={stage}>{children}</div>
      {code && <DemoSource code={code} />}
    </div>
  );
}
