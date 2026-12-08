import React from "react";
import { createRoot } from "react-dom/client";
import {
  Calendar,
  MtoneProvider,
  type CalendarRange,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";
function Fixture() {
  const [value, setValue] = React.useState("2024-02-15");
  const [filter, setFilter] = React.useState<string | null>("2024-02-15");
  const [panelDate, setPanelDate] = React.useState("2024-02-15");
  const [range, setRange] = React.useState<CalendarRange | null>(null);
  return (
    <MtoneProvider locale="en">
      <main style={{ maxWidth: 900, margin: "0 auto" }}>
        <h1>Calendar regression</h1>
        <section data-testid="basic">
          <Calendar
            value={value}
            onChange={setValue}
            showWeek
            cellRender={(date, info) =>
              info.type === "date" && date === "2024-02-15" ? (
                <span>
                  Team meeting{" "}
                  <span style={{ display: "block" }}>
                    UnbrokenLongEventContentWithoutSpacesMustNotExpandTheGrid
                  </span>
                </span>
              ) : null
            }
          />
          <output data-testid="value">{value}</output>
        </section>
        <section data-testid="card" style={{ maxWidth: 320 }}>
          <Calendar
            fullscreen={false}
            defaultValue="2024-02-15"
            validRange={["2024-02-10", "2024-03-20"]}
            disabledDate={(date) => date === "2024-02-16"}
          />
        </section>
        <section data-testid="no-animation">
          <Calendar
            animation="none"
            fullscreen={false}
            defaultValue="2024-02-15"
          />
        </section>
        <section data-testid="controlled">
          <Calendar fullscreen={false} value="2024-02-15" />
        </section>
        <section data-testid="custom">
          <Calendar
            fullscreen={false}
            defaultValue="2024-02-15"
            headerRender={({ onChange }) => (
              <button onClick={() => onChange("2024-03-12")}>
                Custom March
              </button>
            )}
            fullCellRender={(date) => <span>{date}</span>}
          />
        </section>
        <section data-testid="range" style={{ maxWidth: 380 }}>
          <Calendar
            selectionMode="range"
            value={range}
            onValueChange={setRange}
            defaultPanelDate="2024-02-15"
            validRange={["2024-02-01", "2024-04-30"]}
            disabledDate={(date) => date === "2024-03-08"}
            fullscreen={false}
            animation="none"
          />
          <span data-testid="range-value">{range?.join(" to ") ?? "None"}</span>
        </section>
        <section data-testid="independent">
          <Calendar
            independentSelection
            value={filter}
            onValueChange={setFilter}
            panelDate={panelDate}
            onPanelChange={setPanelDate}
            getDateDescription={(date) =>
              date === "2024-02-15" ? "2 meetings" : undefined
            }
            animation="none"
          />
          <button type="button" onClick={() => setFilter(null)}>
            Clear date filter
          </button>
          <output data-testid="calendar-filter">{filter ?? "None"}</output>
        </section>
        <section data-testid="chinese">
          <Calendar fullscreen={false} locale="zh" defaultValue="2024-02-15" />
        </section>
      </main>
    </MtoneProvider>
  );
}
createRoot(document.getElementById("root")!).render(<Fixture />);
