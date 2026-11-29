import React from "react";
import { Button, type MtoneAccent } from "../../../packages/mtone/src";

const colors = [
  ["neutral", "中性"],
  ["blue", "蓝色"],
  ["red", "红色"],
  ["magenta", "洋红"],
  ["purple", "紫色"],
  ["teal", "青色"],
  ["green", "绿色"],
  ["orange", "橙色"],
  ["coral", "珊瑚色"],
] as const satisfies readonly (readonly [MtoneAccent, string])[];

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      {colors.map(([color, label]) => (
        <div key={color} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button color={color} variant="solid">{label}</Button>
          <Button color={color} variant="outline">{label}</Button>
          <Button color={color} variant="soft">{label}</Button>
        </div>
      ))}
    </div>
  );
}
