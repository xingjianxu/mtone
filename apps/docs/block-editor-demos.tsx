import React, { lazy, Suspense } from "react";
import mentionsSource from "./block-editor-mentions-example.tsx?raw";
import customBlocksSource from "./block-editor-custom-blocks-example.tsx?raw";
import editorSource from "./block-editor-example.tsx?raw";
import type { DocSection } from "./doc-section";

const CustomBlocksExample = lazy(() => import("./block-editor-custom-blocks-example"));

const DraftExample = lazy(() => import("./block-editor-example"));

const FormatsExample = lazy(() =>
  import("./block-editor-example").then(({ BlockEditorFormatsExample }) => ({
    default: BlockEditorFormatsExample,
  })),
);

const MediaExample = lazy(() =>
  import("./block-editor-example").then(({ BlockEditorMediaExample }) => ({
    default: BlockEditorMediaExample,
  })),
);

const UploadExample = lazy(() =>
  import("./block-editor-example").then(({ BlockEditorUploadExample }) => ({
    default: BlockEditorUploadExample,
  })),
);

const MentionsExample = lazy(() =>
  import("./block-editor-example").then(({ BlockEditorMentionsExample }) => ({
    default: BlockEditorMentionsExample,
  })),
);

export const blockEditorDocSections: readonly DocSection[] = [
  {
    id: "draft-workflow",
    title: "草稿与文档统计",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <DraftExample />
      </Suspense>
    ),
    source: editorSource,
  },
  {
    id: "formats",
    title: "表格、代码与内容块",
    note: "展示表格行列菜单、Shiki 代码语法高亮、折叠块与提示块等富文本结构。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <FormatsExample />
      </Suspense>
    ),
    source: editorSource,
  },
  {
    id: "media",
    title: "视频、音频与附件",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <MediaExample />
      </Suspense>
    ),
    source: editorSource,
  },
  {
    id: "upload",
    title: "文件上传与嵌入链接",
    note: "传入 uploadFile 回调后开启文件上传、正文粘贴与拖放上传。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <UploadExample />
      </Suspense>
    ),
    source: editorSource,
  },
  {
    id: "custom-blocks",
    title: "图片渲染插槽与自定义块",
    note: "阅览时点击图片打开自定义查看器；切到编辑模式可插入项目卡片。业务块与内置块可保存在同一份文档。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <CustomBlocksExample />
      </Suspense>
    ),
    source: customBlocksSource.replace(
      'import overviewImage from "./block-editor-image.svg?no-inline";',
      'const overviewImage = "/images/publish-flow.svg"; // 替换为应用的图片路径',
    ),
  },
  {
    id: "native-extensions",
    title: "原生扩展：异步 @ 提及",
    note: "在正文中输入 @lin，使用方向键和回车选择候选，只读模式也会保留已插入的提及节点。",
    Demo: () => (
      <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <MentionsExample />
      </Suspense>
    ),
    source: mentionsSource,
  },
];
