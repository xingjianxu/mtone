import React from "react";
import { createRoot } from "react-dom/client";
import { ChevronRight } from "lucide-react";
import { InlineList, MtoneProvider } from "../../packages/mtone/src";
import "../../packages/mtone/dist/reset.css";
import "../../packages/mtone/dist/styles.css";

const baseline = () => <span data-baseline="" style={{ display: "inline-block", width: 0, height: 0 }} />;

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
    <div data-testid="group-width" style={{ width: 520, fontSize: 16 }}>
      <InlineList aria-label="Grouped metadata" separator={<ChevronRight />}>
        <InlineList.Group aria-label="Authors">
          <InlineList.Item label="By"><InlineList.Link href="#author">Author</InlineList.Link></InlineList.Item>
          <InlineList.Item label="Review">Li</InlineList.Item>
        </InlineList.Group>
        <InlineList.Status>Closed</InlineList.Status>
        <InlineList.Time dateTime="2026-12-05">3 hours ago</InlineList.Time>
      </InlineList>
    </div>
    {(["ltr", "rtl"] as const).map((dir) => (
      <div key={dir} dir={dir} data-testid={`baseline-width-${dir}`}
        style={{ width: 520, fontSize: 16, lineHeight: 1.4 }}>
        <InlineList aria-label={`Publication ${dir}`}>
          <span>Alice{baseline()}<sup>*</sup></span>
          <span>PLOS ONE{baseline()}</span>
          <time dateTime="2026-01">2026-01{baseline()}</time>
        </InlineList>
      </div>
    ))}
  </MtoneProvider>,
);
