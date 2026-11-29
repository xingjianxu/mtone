import React from "react";
import { Splitter } from "../../../packages/mtone/src";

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
          <Splitter
            separatorVariant={variant}
            bordered
            style={{ height: 110 }}
            aria-label={variant}
          >
            <Splitter.Panel defaultSize="40%" min="20%">
              侧栏
            </Splitter.Panel>
            <Splitter.Panel min="20%">内容</Splitter.Panel>
          </Splitter>
        </div>
      ))}
    </div>
  );
}
