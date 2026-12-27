import { componentDocs } from "./catalog";
import { ListExample } from "./list-example";
import { ChevronRight } from "lucide-react";
import * as M from "../../packages/mtone/src";

export function InlineListExample() {
  return (
    <M.InlineList aria-label="事项元信息">
      <M.InlineList.Group aria-label="参与者">
        <M.InlineList.Item label="作者">
          <M.InlineList.Link href="https://github.com/xingjianxu">xingjianxu</M.InlineList.Link>
        </M.InlineList.Item>
        <M.InlineList.Item label="审核人">李四</M.InlineList.Item>
      </M.InlineList.Group>
      <M.InlineList.Status>已关闭</M.InlineList.Status>
      <M.InlineList.Time dateTime="2026-12-05T09:30:00+08:00">3 小时前</M.InlineList.Time>
    </M.InlineList>
  );
}

export function InlineListSeparatorsExample() {
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <M.InlineList aria-label="斜线" separator={M.InlineList.separators.slash}>
        <span>项目</span>
        <span>文档</span>
        <span>已归档</span>
      </M.InlineList>
      <M.InlineList aria-label="图标" separator={<ChevronRight />}>
        <span>草稿</span>
        {null}
        <span>审核</span>
        <span>发布</span>
      </M.InlineList>
    </div>
  );
}

export const listDocSections = {
  List: [
    {
      id: "native-list",
      title: "原生无序与有序列表",
      Demo: ListExample,
      source: componentDocs.find((doc) => doc.name === "List")!.code,
    },
  ],
  InlineList: [
    {
      id: "composition",
      title: "组合示例：事项元信息",
      Demo: InlineListExample,
      source: componentDocs.find((doc) => doc.name === "InlineList")!.code,
    },
    {
      id: "separators",
      title: "文字与图标分隔符",
      Demo: InlineListSeparatorsExample,
      source: `import { InlineList } from "@bixlab/mtone";
import { ChevronRight } from "lucide-react";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <InlineList aria-label="斜线" separator={InlineList.separators.slash}>
        <span>项目</span><span>文档</span><span>已归档</span>
      </InlineList>
      <InlineList aria-label="图标" separator={<ChevronRight />}>
        <span>草稿</span>{null}<span>审核</span><span>发布</span>
      </InlineList>
    </div>
  );
}`,
    },
  ],
};
