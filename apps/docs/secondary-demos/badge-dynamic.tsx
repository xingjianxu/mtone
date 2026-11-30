import { useState } from "react";
import { Badge, Button } from "../../../packages/mtone/src";

export default function Demo() {
  const [count, setCount] = useState(98);
  return (
    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
      <Badge count={count} label={count + " 条未读消息"}>
        <a href="#/components/Badge?section=dynamic">消息中心</a>
      </Badge>
      <Button onClick={() => setCount((value) => Math.max(value - 1, 0))}>少一条</Button>
      <Button onClick={() => setCount((value) => value + 1)}>多一条</Button>
      <Button onClick={() => setCount(0)}>全部已读</Button>
    </div>
  );
}
