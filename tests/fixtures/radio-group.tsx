import React from "react";
import { createRoot } from "react-dom/client";
import { MtoneProvider, RadioGroup } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const options = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];
createRoot(document.getElementById("root")!).render(
  <MtoneProvider locale="en">
    <RadioGroup label="Standard" options={options} defaultValue="a" />
    <RadioGroup label="Segmented" variant="segmented" options={options} defaultValue="a" />
    <RadioGroup label="Still" variant="segmented" animated={false} options={options} defaultValue="a" />
  </MtoneProvider>,
);
