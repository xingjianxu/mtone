import React from "react";
import { Button } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Button variant="blue">blue</Button>
      <Button variant="solid">solid</Button>
      <Button variant="outline">outline</Button>
      <Button variant="soft">soft</Button>
      <Button variant="ghost">ghost</Button>
    </div>
  );
}
