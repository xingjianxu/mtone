import React from "react";
import { createRoot } from "react-dom/client";
import { ChevronRight } from "lucide-react";
import { InlineList, MtoneProvider } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

createRoot(document.getElementById("root")!).render(
  <MtoneProvider theme="light">
    <p style={{ width: "145px", fontSize: 16 }}>
      <InlineList aria-label="Metadata" separator={<ChevronRight role="img" aria-label="Decoration" />}>
        <a href="#issue">Project issue</a>
        {null}
        <span>A colleague</span>
        <time>3 hours ago</time>
      </InlineList>
    </p>
    <InlineList aria-label="Keyboard" separator={<button type="button">Decorative button</button>}>
      <a href="#first">First</a><a href="#second">Second</a>
    </InlineList>
    <div dir="rtl">
      <InlineList aria-label="Right to left" separator={InlineList.separators.slash}>
        <span>ראשון</span><span>שני</span>
      </InlineList>
    </div>
  </MtoneProvider>,
);
