import { Kbd } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <p lang="ar" dir="rtl">
      اضغط على{" "}
      <Kbd.Group dir="ltr" separator="+">
        <Kbd>Ctrl</Kbd>
        <Kbd>B</Kbd>
      </Kbd.Group>{" "}
      للتنسيق.
    </p>
  );
}
