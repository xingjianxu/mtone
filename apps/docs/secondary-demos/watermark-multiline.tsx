import { Watermark } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Watermark
      content={[
        "项目工作区",
        { text: "仅供团队使用", font: { fontSize: 13, fontStyle: "italic" } },
      ]}
      font={{ fontSize: 18, fontWeight: 600 }}
      gap={[48, 32]}
    >
      <article
        style={{ minHeight: 200, padding: 24, background: "var(--mt-subtle)" }}
      >
        <h3>阶段评审</h3>
        <p>水印可以同时展示文档归属和使用限制。</p>
      </article>
    </Watermark>
  );
}
