import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  AiChat, AiConfirmation, AiInlineCitation, AiMessage, AiModelSelector,
  AiPlan, AiPromptInput, AiTerminal, Button, MtoneProvider,
} from "../../packages/mtone/src";
import "../../packages/mtone/dist/styles.css";

function Demo() {
  const [dark, setDark] = React.useState(false);
  const [locale, setLocale] = React.useState<"en" | "zh">("en");
  const [messages, setMessages] = React.useState(
    Array.from({ length: 12 }, (_, i) => `Message ${i + 1}`),
  );
  const [approved, setApproved] = React.useState(false);
  const [value, setValue] = React.useState("");
  const append = (text: string) => setMessages(rows => [...rows, text]);
  return <MtoneProvider locale={locale} theme={dark ? "dark" : "light"}>
    <main style={{ maxWidth: 700, padding: 12, background: "var(--mt-bg)", color: "var(--mt-fg-text)" }}>
      <Button type="button" onClick={() => setDark(!dark)}>Toggle theme</Button>
      <Button type="button" onClick={() => append("Stream update")}>Append</Button>
      <Button type="button" onClick={() => setLocale(locale === "en" ? "zh" : "en")}>Toggle language</Button>
      <AiChat aria-label="Agent conversation" style={{ height: 360 }} footer={
        <AiPromptInput value={value} onValueChange={setValue} onSubmit={({ text }) => {
          append(text); setValue("");
        }} toolbar={
          <AiModelSelector models={[{ value: "fast", label: "Fast model" }]}
            value="fast" onValueChange={() => {}} />
        } />
      }>
        {messages.map((text, i) => (
          <AiMessage key={i} from={i % 2 ? "assistant" : "user"}>{text}</AiMessage>
        ))}
        <AiMessage from="assistant" status="streaming">实时输出 / Streaming reply</AiMessage>
        <AiMessage from="assistant" status="error">回复未完成 / Incomplete reply</AiMessage>
      </AiChat>
      <AiPlan status="running" items={[
        { id: "one", title: "校对引用 / Cross-check references", status: "completed" },
        { id: "two", title: "生成摘要 / Generate a summary with a long localized title", status: "error" },
      ]} />
      <AiConfirmation title="Confirm summary" state={approved ? "approved" : "pending"}
        onConfirm={() => setApproved(true)} onReject={() => {}} />
      <AiInlineCitation source={{ id: "safe", title: "Reference", url: "https://example.test" }} />
      <AiTerminal label="Build output" output={"x".repeat(180)} status="success" />
      <AiTerminal label="Test output" output="Exit code 1" status="error" />
    </main>
  </MtoneProvider>;
}
createRoot(document.getElementById("root")!).render(<Demo />);
