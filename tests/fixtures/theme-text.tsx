import React from "react";
import { createRoot } from "react-dom/client";
import {
  Blockquote, Button, Card, DataTable, Dialog, Input, Link, MtoneProvider, MtoneScope, Popover, Select,
  Tabs, Tag, Typography, mtoneOriginalTheme, type Tokens,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

if (new URLSearchParams(location.search).has("reset")) {
  await import("../../packages/mtone/dist/reset.css");
}

function TextRoles() {
  return (
    <div>
      <span data-color-role="text" style={{ color: "var(--mt-text)" }}>正文 Body</span>{" "}
      <Typography.Text data-color-role="fg-text">组件 Component</Typography.Text>{" "}
      <span data-color-role="fg-secondary" style={{ color: "var(--mt-fg-secondary)" }}>说明 Secondary</span>{" "}
      <span data-color-role="muted" style={{ color: "var(--mt-muted)" }}>昨天 Metadata</span>{" "}
      <button disabled data-color-role="fg-disabled" style={{ color: "var(--mt-fg-disabled)", background: "transparent" }}>
        禁用 Disabled
      </button>
    </div>
  );
}

const localTokens: Tokens = {
  "--mt-fg-text": "#182736",
  "--mt-fg-secondary": "#304050",
  "--mt-fg-dimmed": "#536475",
  "--mt-muted": "#485868",
  "--mt-fg-disabled": "#607080",
  "--mt-text": "#d400d4",
  "--mt-placeholder-color": "#526272",
  "--mt-error-text": "#972724",
};

function Surfaces() {
  return (
    <>
      <Card data-surface="card"><TextRoles /></Card>
      <Blockquote data-surface="subtle"><TextRoles /></Blockquote>
      <Tag.Checkable checked data-surface="selected">Selected label</Tag.Checkable>
      <Input aria-label="Input sample" placeholder="Hint" />
      <Link href="#content">Enabled link</Link>
      <Button disabled variant="solid" tone="accent">Disabled action</Button>
      <Input disabled aria-label="Disabled field" defaultValue="Saved" />
      <Input disabled aria-label="Disabled decorated" prefix="@" defaultValue="Saved" />
      <Typography.Text type="secondary" disabled>Disabled secondary label</Typography.Text>
      <Tabs variant="attached" label="Sample tabs" items={[{ value:"a", label:"Active tab", content:"Active" }, { value:"b", label:"Disabled tab", content:"Disabled", disabled:true }]} />
      <DataTable data={[{ id:"1", value:"Demo" }]} columns={[{key:"value",title:"Column sample"}]} rowKey="id" />
    </>
  );
}

function PortalSample({ custom = false }: { custom?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const label = custom ? "Custom" : "Stock";
  return (
    <MtoneProvider theme="system" tokens={custom ? localTokens : undefined}>
      <div data-theme-case={label.toLowerCase()}>
        <button onClick={() => setOpen(true)}>Open {label} dialog</button>
        <Dialog title={`${label} dialog`} open={open} onOpenChange={setOpen} description="Muted description">
          <TextRoles />
          {custom && (
            <>
              <Typography.Text type="secondary">Secondary sample</Typography.Text>
              <Typography.Text type="danger">Legacy error color</Typography.Text>
              <Input aria-label="Custom input" placeholder="Custom hint" />
            </>
          )}
        </Dialog>
      </div>
    </MtoneProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <>
    <MtoneProvider theme="system">
      <main data-theme-case="system"><Surfaces />
        <Popover.Menu trigger={<Button>Open shortcuts</Button>}
          items={[{ key: "open", label: "Open file", shortcut: "Ctrl+O" }]} />
      </main>
      <MtoneScope theme="light" data-theme-case="nested-light"><Surfaces /></MtoneScope>
      <MtoneScope theme="dark" themePreset={mtoneOriginalTheme} data-theme-case="nested-dark"><Surfaces /></MtoneScope>
    </MtoneProvider>
    <MtoneProvider locale="en" theme="light" themePreset={mtoneOriginalTheme} tokens={localTokens}>
      <div data-theme-case="interaction">
        <span style={{ color: "var(--mt-text)" }}>Opt-in prose</span>
        <Select label="Scoped select" searchable defaultValue="alpha"
          options={[{ value: "alpha", label: "Alpha" }, { value: "beta", label: "Beta" }]} />
        <Button toggle pressed>Toggle sample</Button>
        <Card title="Collapsible card" collapsible>Panel text</Card>
      </div>
    </MtoneProvider>
    <PortalSample />
    <PortalSample custom />
  </>,
);
