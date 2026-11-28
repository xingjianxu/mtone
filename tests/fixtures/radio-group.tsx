import React from "react";
import { createRoot } from "react-dom/client";
import { MtoneProvider, RadioGroup, ThemeModeSwitch, type MtoneTheme } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

const options = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];
const variableSizes = [{ value: "a", label: "Alpha" }, { value: "b", label: "Much wider beta label" }];

function Fixture() {
  const [controlled, setControlled] = React.useState("b");
  const [mode, setMode] = React.useState<MtoneTheme>("dark");
  const [wider, setWider] = React.useState(false);
  const [direction, setDirection] = React.useState<"horizontal" | "vertical">("vertical");
  return (
    <MtoneProvider locale="en">
      <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
        <RadioGroup label="Standard" options={options} defaultValue="a" />
        <RadioGroup label="Segmented" variant="segmented" options={variableSizes} defaultValue="a" />
        <RadioGroup label="Fading" variant="segmented" animation="fade" options={options} defaultValue="a" />
        <RadioGroup label="Still" variant="segmented" animation="slide" animated={false} options={options} defaultValue="a" />
        <RadioGroup label="Empty" variant="segmented" options={options} />
        <div dir="rtl">
          <RadioGroup label="Vertical controlled" variant="segmented" size="lg" orientation={direction}
            options={[
              { value: "a", label: wider ? "Alpha considerably wider than before" : "Alpha" },
              { value: "b", label: "Initially checked disabled", disabled: true },
            ]}
            value={controlled} onValueChange={setControlled} />
        </div>
        <button onClick={() => setWider(true)}>Widen label</button>
        <button onClick={() => setDirection("horizontal")}>Change orientation</button>
        <ThemeModeSwitch value={mode} onValueChange={setMode} />
      </div>
    </MtoneProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
