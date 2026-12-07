import * as React from "react";
import { createRoot } from "react-dom/client";
import { Quote } from "lucide-react";
import { Link, MtoneProvider, Typography } from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";
import "../../apps/docs/site.css";
const long = "Typography 保持紧凑且清晰的文字层级。".repeat(20);
createRoot(document.getElementById("root")!).render(
  <MtoneProvider>
    <main style={{ padding: 24, width: 320, "--docs-accent-link": "#537260" } as React.CSSProperties}>
      <Typography.Title level={2}>Typography</Typography.Title>
      <Typography.Paragraph
        data-testid="clamp"
        ellipsis={{ rows: 2, expandable: true }}
      >
        {long}
      </Typography.Paragraph>
      <Typography.Text data-testid="single" ellipsis style={{ width: 180 }}>
        {long}
      </Typography.Text>
      <Typography.Paragraph editable>Editable text</Typography.Paragraph>
      <Typography.Text data-testid="underline-text" underline>Underlined text</Typography.Text>{" "}
      <Typography.Link data-testid="danger-link" type="danger" href="#end">
        Next link
      </Typography.Link>
      <p>
        {(["solid", "dotted", "dashed", "double", "wavy"] as const).map((line) => (
          <React.Fragment key={line}>
            <Typography.Link data-testid={`underline-${line}`} href="#end" underline={line}>
              {line}
            </Typography.Link>{" "}
          </React.Fragment>
        ))}
        <Link data-testid="standalone-link" href="#end" type="warning" underline="dotted">
          Standalone
        </Link>{" "}
        <Typography.Link data-testid="disabled-link" disabled href="#end" underline="solid">
          Disabled
        </Typography.Link>
      </p>
      <Typography.Blockquote data-testid="quote-default" cite="— 设计笔记">
        让内容成为主角。
      </Typography.Blockquote>
      <Typography.Blockquote
        data-testid="quote-icon"
        icon={<Quote />}
        color="#448361"
        cite="— mtone"
        style={{ marginTop: 28 }}
      >
        引用块的图标保持紧凑，并为上方的图标预留空间。
      </Typography.Blockquote>
      <Typography.Blockquote
        data-testid="quote-rtl"
        dir="rtl"
        icon={<Quote />}
        style={{ marginTop: 28 }}
      >
        اقتباس باللغة العربية
      </Typography.Blockquote>
      <div
        data-testid="title-divider-examples"
        style={{ width: "100%", marginBlockStart: 24 }}
      >
        <Typography.Title level={2} data-testid="divider-default">
          Section heading
        </Typography.Title>
        <Typography.Title level={2} divider={false} data-testid="divider-off">
          Section heading
        </Typography.Title>
        <Typography.Title level={3} divider data-testid="divider-on">
          A longer section heading that wraps at narrow widths
        </Typography.Title>
      </div>
    </main>
  </MtoneProvider>,
);
