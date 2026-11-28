import React from "react";
import { createRoot } from "react-dom/client";
import { MtoneProvider, MtoneScope, RadioGroup, Select, Slider, mtoneOriginalTheme } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const options = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];
createRoot(document.getElementById("root")!).render(
  <MtoneProvider locale="en">
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, max-content)", gap: 12, alignItems: "start" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} data-testid={size} style={{ display: "grid", justifyItems: "start", gap: 8, width: 240 }}>
          <Select label={`Plain ${size}`} options={options} size={size} />
          <Select label={`Inline ${size}`} options={options} size={size} searchable />
          <Select label={`Popup ${size}`} options={options} size={size} searchable="popup" />
          <Select label={`Multi ${size}`} options={options} size={size} mode="multiple" defaultValue={["a"]} />
          <Select label={`Tags ${size}`} options={options} size={size} mode="tags" />
          <RadioGroup label={`Radio ${size}`} options={options} size={size} />
          <RadioGroup label={`Segment ${size}`} options={options} size={size} variant="segmented" />
        </div>
      ))}
    </div>
    <MtoneScope theme="light" data-testid="slider-azure-light"><Slider label="Azure light" defaultValue={50} /></MtoneScope>
    <MtoneScope theme="dark" data-testid="slider-azure-dark"><Slider label="Azure dark" defaultValue={50} /></MtoneScope>
    <MtoneScope theme="light" themePreset={mtoneOriginalTheme} data-testid="slider-original-light"><Slider label="Original light" defaultValue={50} /></MtoneScope>
  </MtoneProvider>,
);
