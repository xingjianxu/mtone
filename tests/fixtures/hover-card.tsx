import React from "react";
import { createRoot } from "react-dom/client";
import { HoverCard, MtoneProvider, Button } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";
createRoot(document.getElementById("root")!).render(
  <MtoneProvider>
    <main style={{ padding: 24 }}>
      {new URLSearchParams(location.search).has("keyboard") ? (
        <>
          <button>Before preview</button>
          <HoverCard
            trigger={<a href="#author">Author profile</a>}
            openDelay={0}
            content={
              <>
                <button disabled>Disabled action</button>
                <button hidden>Hidden action</button>
                <a href="#research">Research area</a>
                <button tabIndex={-1}>Programmatic only</button>
                <button>Copy profile</button>
                <button>More details</button>
              </>
            }
          />
          <button>After preview</button>
          <HoverCard
            trigger={<Button>Text only</Button>}
            openDelay={0}
            content="No actions"
          />
          <button>After text preview</button>
        </>
      ) : (
        <>
          <HoverCard
            trigger={<Button>Preview</Button>}
            openDelay={150}
            closeDelay={150}
            withArrow
            width={280}
            content={
              <>
                <p>Rich preview</p>
                <a href="#details">Details</a>
              </>
            }
          />
          <button style={{ display: "block", marginTop: 300 }}>Outside</button>
        </>
      )}
    </main>
  </MtoneProvider>,
);
