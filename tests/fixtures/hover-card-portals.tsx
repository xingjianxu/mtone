import React from "react";
import { createRoot } from "react-dom/client";
import {
  HoverCard,
  Popover,
  MtoneProvider,
  Button,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";
const keyboard = new URLSearchParams(location.search).has("keyboard");
createRoot(document.getElementById("root")!).render(
  <MtoneProvider>
    <main style={{ padding: 24 }}>
      <HoverCard
        defaultOpen={!keyboard}
        trigger={<Button>Nested preview</Button>}
        openDelay={0}
        content={
          <>
            <p>Parent preview content</p>
            <Popover
              defaultOpen={!keyboard}
              trigger={<Button>Nested popup</Button>}
              content={
                <>
                  <button>Nested portal action</button>
                  {keyboard && <button>Nested second action</button>}
                </>
              }
            />
          </>
        }
      />
      <button style={{ display: "block", marginTop: 300 }}>
        Outside nested preview
      </button>
    </main>
  </MtoneProvider>,
);
