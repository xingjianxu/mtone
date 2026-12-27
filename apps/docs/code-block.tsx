import React, { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Typography } from "../../packages/mtone/src";
import "./code-block.css";

export function CodeBlock({
  code,
  language,
  highlight = true,
  note,
}: {
  code: string;
  language?: string;
  highlight?: boolean;
  note?: React.ReactNode;
}) {
  const preview = useRef<HTMLDivElement>(null);
  const request = useRef(0);
  const [copy, setCopy] = useState<{
    code: string;
    status: "success" | "error";
  }>();
  const status = copy?.code === code ? copy.status : undefined;
  return (
    <div ref={preview} className="code-box">
      <div className="code-head">
        <span>{language?.toUpperCase() ?? "代码"}</span>
        <button
          type="button"
          onClick={async () => {
            const attempt = ++request.current;
            setCopy(undefined);
            try {
              await navigator.clipboard.writeText(code);
              if (request.current === attempt)
                setCopy({ code, status: "success" });
            } catch {
              if (request.current === attempt)
                setCopy({ code, status: "error" });
            }
          }}
          aria-label="复制代码"
        >
          {status === "success" ? (
            <Check size={14} aria-hidden="true" />
          ) : (
            <Copy size={14} aria-hidden="true" />
          )}{" "}
          {status === "success" ? "已复制" : "复制"}
        </button>
      </div>
      {note && <div className="demo-source-note">{note}</div>}
      {status === "error" && (
        <div className="demo-source-note">
          复制失败，请手动选择代码。
          <button
            type="button"
            onClick={() => {
              const block = preview.current?.querySelector("pre");
              const selection = window.getSelection();
              if (!block || !selection) return;
              block.focus();
              const range = document.createRange();
              range.selectNodeContents(block);
              selection.removeAllRanges();
              selection.addRange(range);
            }}
          >
            选中代码
          </button>
        </div>
      )}
      <Typography.Code
        block
        language={highlight ? language : undefined}
        tabIndex={0}
      >
        {code}
      </Typography.Code>
      <span className="sr-only" role="status">
        {status === "success"
          ? "已复制"
          : status === "error"
            ? "复制失败，请手动选择代码"
            : ""}
      </span>
    </div>
  );
}

export type DemoSourceKind = "example" | "configuration" | "baseline";

const sourceLabel: Record<DemoSourceKind, string> = {
  example: "示例源代码",
  configuration: "当前配置代码",
  baseline: "基础代码",
};

export function DemoSource({
  code,
  kind = "example",
  dependencies,
}: {
  code: string;
  kind?: DemoSourceKind;
  dependencies?: readonly string[];
}) {
  const [hasOpened, setHasOpened] = useState(false);
  const needsStyles =
    !code.includes('import "@bixlab/mtone/styles.css"') &&
    !code.includes("import '@bixlab/mtone/styles.css'");
  const note = (kind !== "example" ||
    needsStyles ||
    !!dependencies?.length) && (
    <>
      {kind === "baseline" && <div>调整预览不会改变这份示例。</div>}
      {kind === "configuration" && (
        <div>代码随工具栏参数更新。运行时会从示例数据重新开始。</div>
      )}
      {!!dependencies?.length && <div>所需依赖　{dependencies.join("、")}</div>}
      {needsStyles && (
        <div>
          在应用入口导入 <code>@bixlab/mtone/styles.css</code>。
        </div>
      )}
    </>
  );
  return (
    <details
      className="component-demo-source"
      data-source-kind={kind}
      onToggle={(event) => {
        if (event.currentTarget.open) setHasOpened(true);
      }}
    >
      <summary>
        <span>查看代码</span>
        <span className="demo-source-kind">{sourceLabel[kind]}</span>
      </summary>
      {hasOpened && <CodeBlock code={code} language="tsx" note={note} />}
    </details>
  );
}
