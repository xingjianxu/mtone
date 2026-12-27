import { Inbox } from "lucide-react";
import type * as React from "react";
import { useMtone } from "./theme-provider";

export function Empty({
  title,
  description,
  action,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  const { locale } = useMtone();
  return (
    <div className="mt-empty">
      <Inbox size={28} />
      <strong>{title || (locale === "zh" ? "暂无内容" : "No content")}</strong>
      {description && <span>{description}</span>}
      {action}
    </div>
  );
}
