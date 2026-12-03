import { useState, type CSSProperties } from "react";
import { RefreshCw } from "lucide-react";
import { BorderBeam, Button } from "../../../packages/mtone/src";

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

export default function Demo() {
  const [duration, setDuration] = useState(6);
  const [size, setSize] = useState(100);
  const [width, setWidth] = useState(1);
  const [count, setCount] = useState(1);
  const [hoverOnly, setHoverOnly] = useState(false);
  const [color, setColor] = useState<"default" | "warm" | "blue">("default");
  const [showDetails, setShowDetails] = useState(false);
  const ink =
    color === "warm"
      ? [
          { color: "#ec5b54", percent: 0 },
          { color: "#fca45c", percent: 100 },
        ]
      : color === "blue"
        ? "#518cff"
        : undefined;
  const common = { duration, size, lineWidth: width, hoverOnly, color: ink };
  return (
    <div style={{ display: "grid", gap: 18, width: "100%" }}>
      <div style={controls}>
        <label>
          每圈 {duration} 秒{" "}
          <input
            type="range"
            min={2}
            max={14}
            value={duration}
            onChange={(e) => setDuration(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          光束 {size}px{" "}
          <input
            type="range"
            min={24}
            max={150}
            value={size}
            onChange={(e) => setSize(e.currentTarget.valueAsNumber)}
          />
        </label>
        <label>
          线宽{" "}
          <select
            value={width}
            onChange={(e) => setWidth(Number(e.currentTarget.value))}
          >
            <option value={1}>1px</option>
            <option value={2}>2px</option>
            <option value={3}>3px</option>
          </select>
        </label>
        <label>
          浅色示例束数{" "}
          <select
            value={count}
            onChange={(e) => setCount(Number(e.currentTarget.value))}
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
            <option value={4}>4</option>
          </select>
        </label>
        <label>
          颜色{" "}
          <select
            value={color}
            onChange={(e) => setColor(e.currentTarget.value as typeof color)}
          >
            <option value="default">蓝紫渐变</option>
            <option value="warm">暖色渐变</option>
            <option value="blue">纯蓝</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={hoverOnly}
            onChange={(e) => setHoverOnly(e.currentTarget.checked)}
          />{" "}
          悬停／聚焦显示
        </label>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
          gap: 16,
        }}
      >
        <BorderBeam count={count} {...common}>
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
          items={[{}, { size: Math.round(size * 0.8) }]}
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
    </div>
  );
}
