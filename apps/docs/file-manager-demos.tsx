import Browse from "./file-manager-example";
import browseSource from "./file-manager-example.tsx?raw";
import Preview from "./file-manager-preview-example";
import previewSource from "./file-manager-preview-example.tsx?raw";
import Views from "./file-manager-views-example";
import viewsSource from "./file-manager-views-example.tsx?raw";
import Operations from "./file-manager-operations-example";
import operationsSource from "./file-manager-operations-example.tsx?raw";
import Upload from "./file-manager-upload-example";
import uploadSource from "./file-manager-upload-example.tsx?raw";
import type { DocSection } from "./doc-section";

export const fileManagerDocSections: readonly DocSection[] = [
  {
    id: "file-manager-workspace",
    title: "浏览目录和查找文件",
    note: "点击目录或用搜索查找当前目录内的文件。列表和网格共用同一份条目。",
    Demo: Browse,
    source: browseSource,
  },
  {
    id: "file-manager-preview",
    title: "按需打开只读预览",
    note: "打开文件名查看内容，再用 Escape 关闭。应用通过 renderPreview 提供内容，示例从本地映射读取纯文本。",
    Demo: Preview,
    source: previewSource,
  },
  {
    id: "file-manager-views",
    title: "窄容器与视图限制",
    note: "勾选「仅允许网格视图」观察切换器隐藏。窄容器会把目录收进抽屉。「重置参数」恢复两个显示选项。",
    Demo: Views,
    source: viewsSource,
  },
  {
    id: "file-manager-operations",
    title: "在应用中维护文件变更",
    note: "试用新建、重命名、移动或删除。变更保存在本示例的内存中。「恢复示例数据」同时清除选择与操作反馈。",
    Demo: Operations,
    source: operationsSource,
  },
  {
    id: "file-manager-upload",
    title: "模拟上传、取消与重试",
    note: "选择名为 retry- 开头的文件可触发首次失败，点击「重试」即可继续。示例只模拟进度，关闭上传弹框可取消任务。「恢复示例数据」移除已添加的条目。",
    Demo: Upload,
    source: uploadSource,
  },
];
