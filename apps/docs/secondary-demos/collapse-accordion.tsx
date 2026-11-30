import { useState } from "react";
import { Collapse } from "../../../packages/mtone/src";

export default function Demo() {
  const [value, setValue] = useState(["one"]);
  return (
    <Collapse
      accordion
      value={value}
      onValueChange={setValue}
      items={[
        { value: "one", label: "接入", content: "先为调用方配置访问权限。" },
        { value: "two", label: "验收", content: "完成检查后可以交付。" },
      ]}
    />
  );
}
