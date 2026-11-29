import React from "react";
import { createRoot } from "react-dom/client";
import { Timeline, MtoneProvider } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";
const items = [
  { time: "09:30", title: "First", content: "Short", tone: "primary" as const },
  {
    time: "10:00",
    title: "Second",
    content: "Long".repeat(80),
    loading: true,
    rail: "dashed" as const,
  },
  {
    time: "11:00",
    title: "Third",
    content: "Last",
    color: "rebeccapurple",
    variant: "filled" as const,
  },
];
function App() {
  const [reverse, setReverse] = React.useState(false);
  return (
    <MtoneProvider>
      <button onClick={() => setReverse(!reverse)}>Reverse</button>
      <main style={{ display: "grid", gap: 30, minWidth: 0 }}>
        <Timeline data-testid="vertical" items={items} reverse={reverse} />
        <Timeline data-testid="alternate" items={items} mode="alternate" />
        <Timeline
          data-testid="offset"
          items={items}
          mode="alternate"
          timeWidth="30%"
        />
        <Timeline
          data-testid="horizontal"
          items={items}
          orientation="horizontal"
          mode="alternate"
        />
        <Timeline
          data-testid="explicit"
          items={[{ content: "Right", placement: "end" }, { content: "Left" }]}
        />
        <div dir="rtl">
          <Timeline data-testid="rtl" items={items} />
        </div>
      </main>
    </MtoneProvider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
