import { Kbd } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <p
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "var(--mt-space-4, 4px)",
      }}
    >
      <span>依次按下</span>{" "}
      <span style={{ display: "inline-flex", alignItems: "center" }}>
        <Kbd.Group separator="+">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </Kbd.Group>
        <span>，</span>
      </span>{" "}
      <Kbd.Group separator="+">
        <Kbd>Ctrl</Kbd>
        <Kbd>S</Kbd>
      </Kbd.Group>{" "}
      <span>打开快捷键设置。</span>
    </p>
  );
}
