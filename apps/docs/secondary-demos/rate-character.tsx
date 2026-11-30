import { Heart } from "lucide-react";
import type { CSSProperties } from "react";
import { Rate } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "var(--mt-space-12)",
      }}
    >
      <Rate
        aria-label="喜爱程度（爱心）"
        character={<Heart fill="currentColor" strokeWidth={0} />}
        allowHalf
        defaultValue={2.5}
        style={
          {
            "--mt-rate-color": "var(--mt-accent-coral, #a65e62)",
          } as CSSProperties
        }
      />
      <Rate
        aria-label="推荐程度（文字）"
        character="好"
        count={3}
        defaultValue={2}
      />
    </div>
  );
}
