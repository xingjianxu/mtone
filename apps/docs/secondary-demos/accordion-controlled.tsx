import { useState } from "react";
import { Accordion, Button } from "../../../packages/mtone/src";

export default function Demo() {
  const [value, setValue] = useState<string[]>(["plan"]);
  return (
    <>
      <Button onClick={() => setValue(["plan", "ship"])}>展开全部</Button>{" "}
      <Button variant="ghost" onClick={() => setValue([])}>
        收起全部
      </Button>
      <Accordion
        multiple
        value={value}
        onValueChange={setValue}
        style={{ marginTop: "var(--mt-space-8)" }}
        items={[
          {
            value: "plan",
            label: "准备发布",
            content: "核对变更记录和定向检查。",
          },
          { value: "ship", label: "发布和验证", content: "确认文档站已更新。" },
        ]}
      />
    </>
  );
}
