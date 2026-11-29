import React from "react";
import {
  Button,
  RadioGroup,
  type ButtonTone,
  type ButtonVariant,
} from "../../../packages/mtone/src";

const variants: ButtonVariant[] = [
  "solid",
  "outline",
  "dashed",
  "soft",
  "ghost",
  "link",
];
const tones: { value: ButtonTone; label: string }[] = [
  { value: "neutral", label: "中性" },
  { value: "accent", label: "强调" },
  { value: "danger", label: "危险" },
];

export default function Demo() {
  const [tone, setTone] = React.useState<ButtonTone>("neutral");
  return (
    <div style={{ display: "grid", justifyItems: "start", gap: 12 }}>
      <RadioGroup
        variant="segmented"
        label="按钮色调"
        options={tones}
        value={tone}
        onValueChange={(value) => {
          const option = tones.find((item) => item.value === value);
          if (option) setTone(option.value);
        }}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {variants.map((variant) => (
          <Button key={variant} variant={variant} tone={tone}>
            {variant}
          </Button>
        ))}
      </div>
    </div>
  );
}
