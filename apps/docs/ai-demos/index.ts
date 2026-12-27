import type { DocSection } from "../doc-section";
import { componentDocs } from "../catalog";
import { aiDemoId } from "../component-navigation";
import { aiExamples } from "./examples";
import IntegratedChat from "./integrated-chat";
import integratedSource from "./integrated-chat.tsx?raw";

export { aiExamples };

const docs = componentDocs.filter((doc) => doc.category === "AI 界面");
const componentSection = (doc: (typeof docs)[number]): DocSection => ({
  id: aiDemoId(doc.name),
  title: `${doc.name} · ${doc.demoLabel}`,
  note: doc.description,
  Demo: aiExamples[doc.name],
  source: doc.code,
});
const integrated: DocSection = {
  id: "integrated-chat",
  title: "完整对话流组合",
  note: "发送一条消息，观察回复逐步生成。可点击停止结束本次生成。示例在当前页面模拟流式响应，接入应用时由请求层负责取消与保存。",
  Demo: IntegratedChat,
  source: integratedSource.replace(
    'from "../../../packages/mtone/src";',
    'from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";',
  ),
};

export const aiDocSections: Record<string, readonly DocSection[]> =
  Object.fromEntries(
    docs
      .filter((doc) => !doc.sidebarParent)
      .map((doc) => [
        doc.name,
        [
          ...docs
            .filter((child) => child.sidebarParent === doc.name)
            .map(componentSection),
          ...(doc.name === "AiChat" ? [integrated] : []),
        ],
      ]),
  );
