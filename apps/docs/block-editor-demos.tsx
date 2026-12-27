import { lazy, Suspense } from "react";
import mentionsSource from "./block-editor-mentions-example.tsx?raw";
import customBlocksSource from "./block-editor-custom-blocks-example.tsx?raw";
import draftSource from "./block-editor-example.tsx?raw";
import formatsSource from "./block-editor-formats-example.tsx?raw";
import mediaSource from "./block-editor-media-example.tsx?raw";
import uploadSource from "./block-editor-upload-example.tsx?raw";
import uploadSampleSource from "./block-editor-demo-upload.ts?raw";
import type { DocSection } from "./doc-section";

const DraftExample = lazy(() => import("./block-editor-example"));
const FormatsExample = lazy(() => import("./block-editor-formats-example"));
const MediaExample = lazy(() => import("./block-editor-media-example"));
const UploadExample = lazy(() => import("./block-editor-upload-example"));
const CustomBlocksExample = lazy(
  () => import("./block-editor-custom-blocks-example"),
);
const MentionsExample = lazy(() => import("./block-editor-mentions-example"));

const mediaPath = import.meta.env.BASE_URL + "block-editor-media/";
const dependencies = ["@bixlab/mtone", "@bixlab/mtone-blockeditor"];
const extensionDependencies = [...dependencies, "@blocknote/react@0.57.0"];

function standaloneUploadExample(source: string) {
  return source.replace(
    'import { uploadSample } from "./block-editor-demo-upload";',
    uploadSampleSource.trim(),
  );
}

export const blockEditorDocSections: readonly DocSection[] = [
  {
    id: "draft-workflow",
    title: "草稿、文档切换与统计",
    note: "输入内容查看统计，保留草稿后打开新快照。快照使用 documentKey 加载，草稿保存在本示例的页面内存，刷新或卸载后清空。切换只读开关可预览正在编辑的内容。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <DraftExample />
      </Suspense>
    ),
    source: draftSource,
    sourceDependencies: dependencies,
  },
  {
    id: "formats",
    title: "富文本结构与只读预览",
    note: "编辑表格、代码、折叠块或提示块，再打开「仅阅读」切换到阅读态。可将示例代码中的流程图地址替换为应用的图片地址。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <FormatsExample
          flowImage={
            new URL(mediaPath + "publish-flow.svg", window.location.href).href
          }
        />
      </Suspense>
    ),
    source: formatsSource,
    sourceDependencies: dependencies,
  },
  {
    id: "media",
    title: "视频、音频与附件",
    note: "对照内嵌播放器与附件链接。复制后的示例默认引用文档站的资源，可通过 mediaBase 提供自己的资源目录。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <MediaExample
          mediaBase={new URL(mediaPath, window.location.href).href}
        />
      </Suspense>
    ),
    source: standaloneUploadExample(mediaSource),
    sourceDependencies: dependencies,
  },
  {
    id: "upload",
    title: "模拟文件上传与嵌入链接",
    note: "输入 / 添加附件，也可粘贴或拖入本地文件。uploadFile 仅模拟延迟并返回示例资源，接入真实应用时应替换为自己的上传服务。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <UploadExample
          mediaBase={new URL(mediaPath, window.location.href).href}
        />
      </Suspense>
    ),
    source: standaloneUploadExample(uploadSource),
    sourceDependencies: dependencies,
  },
  {
    id: "custom-blocks",
    title: "图片渲染插槽与自定义块",
    note: "阅览时点击图片打开自定义查看器。切到编辑模式可插入项目卡片，业务块与内置块可保存在同一份文档。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <CustomBlocksExample
          overviewImage={
            new URL(mediaPath + "publish-flow.svg", window.location.href).href
          }
        />
      </Suspense>
    ),
    source: customBlocksSource,
    sourceDependencies: extensionDependencies,
  },
  {
    id: "native-extensions",
    title: "原生扩展与异步提及",
    note: "在正文中输入 @lin，使用方向键和回车选择候选。只读模式也会保留已插入的提及节点。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <MentionsExample />
      </Suspense>
    ),
    source: mentionsSource,
    sourceDependencies: extensionDependencies,
  },
];
