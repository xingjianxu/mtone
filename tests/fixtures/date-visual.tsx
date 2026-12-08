import React from "react";
import { createRoot } from "react-dom/client";
import { DatePicker } from "../../packages/mtone/src/data";
import { MtoneProvider } from "../../packages/mtone/src/basic";
import "../../packages/mtone/dist/styles.css";

const precisions = ["date", "week", "month", "quarter", "year", "datetime"] as const;
const modes = ["single", "range", "multiple"] as const;

function DateForm() {
  const [submitted, setSubmitted] = React.useState("not submitted");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
      }}
    >
      <button type="submit">Save visits</button>
      <DatePicker
        label="Visit time"
        name="visit"
        precision="datetime"
        defaultValue="2000-01-01T09:00"
      />
      <DatePicker
        mode="range"
        label="Visit window"
        name="window"
        defaultValue={["2000-01-21", "2000-01-25"]}
      />
      <output aria-label="Submitted dates">{submitted}</output>
    </form>
  );
}

createRoot(document.getElementById("root")!).render(
  <MtoneProvider>
    <div id="capture" style={{ width: 280, padding: 8, background: "white" }}>
      <DatePicker label="Choose date" defaultValue="2026-02-01" clearable panelDate="2026-02-01" />
      <DatePicker
        label="With presets and footer"
        precision="datetime"
        panelDate="2026-02-01"
        defaultValue="2026-02-01T09:30"
        presets={[{ label: "Morning", value: "2026-02-01T09:30" }]}
        footer={<div style={{ minHeight: 72 }}>Additional footer content</div>}
      />
      <DatePicker
        label="Editable reminders"
        mode="multiple"
        precision="datetime"
        defaultValue={["2026-02-05T09:30", "2026-02-08T09:30", "2026-02-12T10:00"]}
      />
      {precisions.flatMap((precision) =>
        modes.map((mode) => {
          const label = `${precision}-${mode}`;
          const props = { label, precision, confirm: true, panelDate: "2026-02-01" };
          if (mode === "range") return <DatePicker key={label} {...props} mode="range" />;
          if (mode === "multiple") return <DatePicker key={label} {...props} mode="multiple" />;
          return <DatePicker key={label} {...props} />;
        }),
      )}
    </div>
    <DateForm />
  </MtoneProvider>,
);
