import { useState } from "react";
import {
  ActionBar,
  Button,
  RadioGroup,
  type ActionBarMotion,
} from "../../../packages/mtone/src";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<ActionBarMotion>("slide");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <RadioGroup
        aria-label="入退场方式"
        value={type}
        onValueChange={(value) => setType(value as ActionBarMotion)}
        options={[
          { value: "slide", label: "滑入" },
          { value: "pop", label: "缩放" },
          { value: "fade", label: "淡入" },
          { value: "none", label: "无动效" },
        ]}
        variant="segmented"
      />
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>
        切换动画预览
      </Button>
      <ActionBar
        open={open}
        onClose={() => setOpen(false)}
        transition={{
          type,
          duration: 320,
          exitDuration: 180,
          easing: "ease-in-out",
        }}
        aria-label="动画预览"
      >
        <span>动画：{type}</span>
        <ActionBar.CloseButton />
      </ActionBar>
    </div>
  );
}
