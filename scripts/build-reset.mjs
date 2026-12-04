import { readFileSync, writeFileSync } from "node:fs";

const source = new URL("../packages/mtone/src/", import.meta.url);
const css = ["ui-font.css", "reset.css"]
  .map((file) => readFileSync(new URL(file, source), "utf8"))
  .join("\n");
writeFileSync(new URL("../packages/mtone/dist/reset.css", import.meta.url), css);
