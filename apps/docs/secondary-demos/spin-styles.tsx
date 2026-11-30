import { Spin } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return <Spin percent={55} description="已同步 55%"
    classNames={{ description: "sync-progress-label" }}
    styles={({ size }) => ({
      indicator: { color: "var(--mt-accent-blue-ink, #2563eb)" },
      description: { fontWeight: size === "md" ? 600 : 400 },
    })}
  />;
}
