import { Button, Drawer } from "../../../packages/mtone/src";

const docs = [
  {
    name: "设计规范",
    owner: "设计组",
    text: "组件样式、间距与排版的维护记录。",
  },
  { name: "发布指引", owner: "工程组", text: "记录版本、验收和文档部署流程。" },
];

export default function Demo() {
  return (
    <ul style={{ display: "grid", gap: 8, paddingInlineStart: 20 }}>
      {docs.map((doc) => (
        <li key={doc.name}>
          {doc.name} · {doc.owner}{" "}
          <Drawer
            title={doc.name}
            description={doc.owner}
            trigger={<Button size="sm">查看{doc.name}</Button>}
          >
            <p>{doc.text}</p>
          </Drawer>
        </li>
      ))}
    </ul>
  );
}
