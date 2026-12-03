import { useState, type CSSProperties } from "react";
import { RefreshCw } from "lucide-react";
import {
  BorderBeam,
  Button,
  type BorderBeamColor,
} from "../../../packages/mtone/src";
import {
  choice,
  demoCode,
  flag,
  jsxAttrs,
  number,
  playground,
} from "../playgrounds/frame";

const panel = (dark?: boolean): CSSProperties => ({
  padding: 20,
  minWidth: 0,
  border: `1px solid ${dark ? "#3c424d" : "#d9dee6"}`,
  borderRadius: 12,
  background: dark ? "#1c2027" : "#fff",
  color: dark ? "#f1f4fa" : "#242932",
  display: "grid",
  gap: 12,
});
const controls: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px 18px",
  alignItems: "center",
};

const fields = {
  count: choice("浅色示例束数", "1", [
    ["1", "1 束"],
    ["2", "2 束"],
    ["3", "3 束"],
    ["4", "4 束"],
  ]),
  color: choice("颜色", "default", [
    ["default", "蓝紫渐变"],
    ["warm", "暖色渐变"],
    ["blue", "纯蓝"],
  ]),
  hoverOnly: flag("悬停／聚焦显示"),
  duration: number("每圈时长（秒）", 6, 2, 14, true),
  size: number("光束长度（px）", 100, 24, 150, true),
  lineWidth: number("线宽（px）", 1, 1, 3, true),
};
type Config = { [K in keyof typeof fields]: (typeof fields)[K]["initial"] };

const colors: Record<Config["color"], BorderBeamColor | undefined> = {
  default: undefined,
  warm: [
    { color: "#ec5b54", percent: 0 },
    { color: "#fca45c", percent: 100 },
  ],
  blue: "#518cff",
};

function BeamPreview({ count, color, ...options }: Config) {
  const [showDetails, setShowDetails] = useState(false);
  const common = { ...options, color: colors[color] };
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
        gap: 16,
      }}
    >
      <BorderBeam count={Number(count)} {...common}>
        <article style={panel(false)}>
          <div style={controls}>
            <RefreshCw size={18} aria-hidden="true" />
            <strong>工作区同步</strong>
          </div>
          <span>同步文档与设置</span>
          <div>
            <Button
              size="sm"
              onClick={() => setShowDetails((open) => !open)}
              aria-expanded={showDetails}
            >
              查看详情
            </Button>
          </div>
          {showDetails && <small>文档与设置保持同步。</small>}
        </article>
      </BorderBeam>
      <BorderBeam
        {...common}
        items={[{}, { size: Math.round(options.size * 0.8) }]}
        outset={0}
      >
        <article style={{ ...panel(true), overflow: "hidden" }}>
          <div style={controls}>
            <RefreshCw size={18} aria-hidden="true" />
            <strong>工作区同步</strong>
          </div>
          <span>深色容器 · 双束 · 不外扩</span>
          <small>光束跟随容器圆角。</small>
        </article>
      </BorderBeam>
    </div>
  );
}

export default playground(
  "BorderBeam",
  fields,
  (config) => <BeamPreview {...config} />,
  {
    code: ({ count, color, hoverOnly, duration, size, lineWidth }) => {
      const ink = colors[color];
      const attrs = jsxAttrs({
        count: count === "1" ? undefined : Number(count),
        color:
          typeof ink === "string" || ink === undefined
            ? ink
            : "{" + JSON.stringify(ink) + "}",
        hoverOnly,
        duration: duration === 6 ? undefined : duration,
        size: size === 100 ? undefined : size,
        lineWidth: lineWidth === 1 ? undefined : lineWidth,
      });
      return demoCode(
        ["BorderBeam"],
        [
          "return (",
          `  <BorderBeam${attrs}>`,
          '    <article style={{ padding: 24, borderRadius: 12, border: "1px solid var(--mt-border)" }}>',
          "      工作区同步",
          "    </article>",
          "  </BorderBeam>",
          ");",
        ].join("\n"),
        "@bixlab/mtone",
        'import "@bixlab/mtone/styles.css";',
      );
    },
  },
);
