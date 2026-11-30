import { useState } from "react";
import {
  ActionBar,
  Button,
  type ActionBarPlacement,
} from "../../../packages/mtone/src";

export default function Demo() {
  const [placement, setPlacement] = useState<ActionBarPlacement>();
  return (
    <>
      {(["left", "center", "right"] as const).map((side) => (
        <Button
          key={side}
          onClick={() =>
            setPlacement((current) => (current === side ? undefined : side))
          }
        >
          {{ left: "左下", center: "底部居中", right: "右下" }[side]}
        </Button>
      ))}
      <ActionBar
        open={placement !== undefined}
        placement={placement}
        offset={24}
        onClose={() => setPlacement(undefined)}
        aria-label="位置预览"
      >
        <span>距离底边 24px</span>
        <ActionBar.CloseButton />
      </ActionBar>
    </>
  );
}
