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
  note: "组合 AiChat、AiMessage、AiPromptInput、AiModelSelector、AiSuggestion 与 AiSources，演示流式回复与停止生成。",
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
          ...(doc.name === "AiChat" ? [integrated] : []),
          ...docs
            .filter((child) => child.sidebarParent === doc.name)
            .map(componentSection),
        ],
      ]),
  );
