import React from "react";
import { createRoot } from "react-dom/client";
import { CircleCheck, Search } from "lucide-react";
import { Button, Icon, MtoneProvider } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

createRoot(document.getElementById("root")!).render(
  <>
    <MtoneProvider theme="light">
      <p data-testid="inline" style={{ color: "rgb(9, 50, 75)" }}>
        <Icon icon={Search} size="sm" /> Search
      </p>
      <div data-testid="flex" style={{ display: "flex", width: 8 }}>
        <Icon icon={Search} size={23} />
      </div>
      <Icon icon={CircleCheck} tone="success" label="Saved, light" />
      <Button iconOnly aria-label="Search">
        <Icon icon={Search} />
      </Button>
    </MtoneProvider>
    <MtoneProvider theme="dark">
      <Icon icon={CircleCheck} tone="success" label="Saved, dark" />
      <div style={{ "--mt-icon-size-lg": "22px" } as React.CSSProperties}>
        <Icon icon={Search} size="lg" label="Custom large" />
      </div>
    </MtoneProvider>
  </>,
);
