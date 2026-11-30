import { Kbd } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <p>
      依次按下{" "}
      <Kbd.Group separator="，">
        <Kbd.Group separator="+">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </Kbd.Group>
        <Kbd.Group separator="+">
          <Kbd>Ctrl</Kbd>
          <Kbd>S</Kbd>
        </Kbd.Group>
      </Kbd.Group>{" "}
      打开快捷键设置。
    </p>
  );
}
