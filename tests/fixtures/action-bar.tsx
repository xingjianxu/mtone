import { useRef, useState } from "react";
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
  const host = useRef<HTMLDivElement>(null);
  const [showScoped, setShowScoped] = useState(false);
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
      <Button onClick={() => { setOpen(false); setShowScoped(true); }}>Show positioned examples</Button>
      <div data-testid="local-host" ref={host} style={{ position: "relative", marginLeft: 70, width: 480, maxWidth: "calc(100% - 70px)", height: 220 }}>
        <ActionBar open={showScoped} positionWithin="container" transition="none" aria-label="Local fit">
          <Button>Local</Button>
        </ActionBar>
        <ActionBar open={showScoped} positionWithin="container" container={host} width="fill" offset={{ top: 12, left: 20, right: 28 }} transition="none" aria-label="Local fill">
          <Button>Local</Button>
        </ActionBar>
      </div>
      <ActionBar open={showScoped} width="fill" placement="right" offset={{ top: 14, right: 22 }} transition="none" aria-label="Viewport fill">
        <Button>Viewport</Button>
      </ActionBar>
    </MtoneProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
