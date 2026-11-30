import { Badge, Card } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))", gap: 20, paddingInline: 6 }}>
      <Badge.Ribbon label="推荐">
        <Card title="快速开始">默认放在逻辑结束端。</Card>
      </Badge.Ribbon>
      <Badge.Ribbon label="新" placement="start" tone="purple" offset={-7}>
        <Card title="组件库">让飘带与卡片上缘相交。</Card>
      </Badge.Ribbon>
    </div>
  );
}
