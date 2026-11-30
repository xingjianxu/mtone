import { Watermark } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Watermark content="内部预览">
      <article
        style={{ minHeight: 200, padding: 24, background: "var(--mt-subtle)" }}
      >
        <h3>团队知识库</h3>
        <p>水印重复覆盖正文，可正常选中和复制这里的文字。</p>
      </article>
    </Watermark>
  );
}
