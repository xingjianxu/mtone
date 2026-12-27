import React from "react";
import { createRoot } from "react-dom/client";
import {
  AiReasoning,
  Button,
  Dialog,
  Input,
  LoadingOverlay,
  MtoneProvider,
  NavGroup,
  NavItem,
  NavSubmenu,
  Popover,
  Select,
  ToastProvider,
  useToast,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

function Fixture() {
  const [current, setCurrent] = React.useState("First");
  const [busy, setBusy] = React.useState(false);
  const toast = useToast();
  return (
    <main style={{ padding: 24 }}>
      <NavGroup label="Navigation">
        {["First", "Second"].map((label) => (
          <NavItem
            key={label}
            active={current === label}
            onClick={() => setCurrent(label)}
          >
            {label}
          </NavItem>
        ))}
        <NavSubmenu label="Submenu">
          <NavItem>Child</NavItem>
        </NavSubmenu>
      </NavGroup>
      <AiReasoning title="Reasoning" text="Reasoning body" />
      <Dialog title="Dialog body" trigger={<Button>Open dialog</Button>} />
      <Popover
        trigger={<Button>Open popover</Button>}
        title="Popover body"
        content={<Button>Action</Button>}
      />
      <Popover
        unstyled
        trigger={<Button>Open unstyled</Button>}
        content={<Button>Custom surface</Button>}
      />
      <Select
        label="Color"
        options={[
          { value: "blue", label: "Blue" },
          { value: "red", label: "Red" },
        ]}
      />
      <Input aria-label="Clearable input" defaultValue="Clear this" allowClear />
      <Button onClick={() => toast.success({ title: "Saved" })}>
        Show toast
      </Button>
      <Button onClick={() => setBusy((v) => !v)}>Toggle loading</Button>
      <div style={{ position: "relative", height: 100 }}>
        <LoadingOverlay visible={busy} />
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <MtoneProvider
    locale="en"
    theme={new URLSearchParams(window.location.search).has("dark") ? "dark" : "light"}
  >
    <ToastProvider>
      <Fixture />
    </ToastProvider>
  </MtoneProvider>,
);
