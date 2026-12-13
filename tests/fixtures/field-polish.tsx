import React from "react";
import { createRoot } from "react-dom/client";
import {
  AutoComplete, Button, Cascader, DatePicker, Input, MtoneProvider, Select, TreeSelect,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const longLabel = "A very long selected value that must never push the trailing arrow beyond the field";
const options = [{ value: "alpha", label: longLabel }, { value: "beta", label: "Beta" }];
const theme = new URLSearchParams(location.search).get("theme") === "dark" ? "dark" : "light";

function Sample({ name, children, style }: { name: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return <section data-sample={name} style={{ display: "grid", gap: 4, minWidth: 0, ...style }}>
    <button type="button">Before {name}</button>
    {children}
  </section>;
}

createRoot(document.getElementById("root")!).render(
  <MtoneProvider locale="en" theme={theme}>
    <main style={{ width: 240, padding: 12, display: "grid", gap: 10 }}>
      <Sample name="Button"><Button variant="outline">Plain button</Button></Sample>
      <Sample name="Filled"><Button variant="solid" tone="accent">Filled button</Button></Sample>
      <Sample name="Input"><Input aria-label="Compact input" controlSize="sm" /></Sample>
      <Sample name="Borderless"><Input aria-label="Borderless input" variant="borderless" /></Sample>
      <Sample name="Search"><Input.Search aria-label="Search input" /></Sample>
      <Sample name="AutoComplete"><AutoComplete aria-label="Suggestions" options={options} defaultValue="Beta" allowClear /></Sample>
      <Sample name="Select"><Select label="Choice" options={options} defaultValue="alpha" size="sm" /></Sample>
      <Sample name="Cascader"><Cascader aria-label="Cascade" options={[]} size="sm" /></Sample>
      <Sample name="TreeSelect"><TreeSelect aria-label="Tree choice" items={[]} size="sm" /></Sample>
      <Sample name="DatePicker"><DatePicker label="Date" defaultValue="2026-12-13" clearable /></Sample>
      <Sample name="Error"><Cascader aria-label="Error cascade" options={[]} status="error" /></Sample>
      <Sample name="Disabled"><Select label="Disabled choice" options={options} disabled /></Sample>
      <Sample name="Custom" style={{
        "--mt-focus": "#006b49",
        "--mt-focus-keyboard": "#5821a2",
        "--mt-control-icon": "#8a3566",
        "--mt-control-icon-hover": "#6c254d",
      } as React.CSSProperties}>
        <Input.Search aria-label="Custom search" prefix={<svg data-custom-icon style={{ color: "#b45139" }} />} />
        <Select label="Custom choice" options={options} />
      </Sample>
      <Sample name="Legacy" style={{ "--mt-focus": "#006b49" } as React.CSSProperties}>
        <Select label="Legacy choice" options={options} />
      </Sample>
    </main>
  </MtoneProvider>,
);
