import React from "react";
import { SplitterLayout } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div
      style={{
        display: "grid",
        gap: 12,
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
      }}
    >
      {(["default", "line", "quiet"] as const).map((variant) => (
        <div key={variant}>
          <p>
            <code>{variant}</code>
          </p>
          <SplitterLayout
            separatorVariant={variant}
            bordered
            style={{ height: 110 }}
            aria-label={variant}
          >
            <SplitterLayout.Panel defaultSize="40%" min="20%">
              侧栏
            </SplitterLayout.Panel>
            <SplitterLayout.Panel min="20%">内容</SplitterLayout.Panel>
          </SplitterLayout>
        </div>
      ))}
    </div>
  );
}
