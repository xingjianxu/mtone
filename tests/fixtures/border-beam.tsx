import { useState } from "react";
import { createRoot } from "react-dom/client";
import { BorderBeam } from "../../packages/mtone/src";
import "../../packages/mtone/src/styles.css";
import type { CSSProperties } from "react";

const style: CSSProperties = {
  border: "2px solid #aaa",
  borderRadius: 20,
  width: 280,
  height: 148,
  padding: 16,
  boxSizing: "border-box",
};
function App() {
  const [clicks, setClicks] = useState(0);
  return (
    <>
      <button>Outside</button>
      <main
        style={{ display: "grid", gap: 24, margin: 24, justifyItems: "start" }}
      >
        <BorderBeam>
          <article id="first" style={style}>
            Automatic border inset
          </article>
        </BorderBeam>
        <BorderBeam
          hoverOnly
          duration={4}
          count={2}
          lineWidth={3}
          outset={0}
          size={65}
          color="#558cff"
        >
          <article
            id="hover"
            style={{
              ...style,
              overflow: "hidden",
              position: "absolute",
              top: 52,
              left: 360,
            }}
          >
            <button onClick={() => setClicks((n) => n + 1)}>
              Click {clicks}
            </button>
          </article>
        </BorderBeam>
        <article id="baseline" style={style}>
          Reference
        </article>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
