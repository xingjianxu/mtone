import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ActionBar,
  Button,
  MtoneProvider,
  type ActionBarPlacement,
} from "../../packages/mtone/src";
import "../../packages/mtone/src/styles.css";

function Fixture() {
  const [placement, setPlacement] = useState<ActionBarPlacement>("center");
  const [offset, setOffset] = useState<number>();
  const [open, setOpen] = useState(false);
  return (
    <MtoneProvider theme="dark" locale="en">
      {(["left", "center", "right"] as const).map((side) => (
        <Button
          key={side}
          onClick={() => {
            setPlacement(side);
            setOpen(true);
          }}
        >
          {side}
        </Button>
      ))}
      <Button onClick={() => setOpen(false)}>Hide</Button>
      <Button onClick={() => setOffset(40)}>Custom offset</Button>
      <ActionBar
        open={open}
        onClose={() => setOpen(false)}
        placement={placement}
        offset={offset}
        closeOnEscape
        keepMounted
        transition={{ type: "slide", duration: 350, exitDuration: 500 }}
        aria-label="Batch commands"
      >
        <span>Four documents selected</span>
        <ActionBar.Divider />
        <input aria-label="Draft" />
        <Button>Archive selected documents</Button>
        <Button>Move selected documents</Button>
        <ActionBar.CloseButton />
      </ActionBar>
    </MtoneProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
