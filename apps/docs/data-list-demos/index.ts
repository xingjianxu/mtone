import type { DocSection } from "../doc-section";
import LocalDataListDemo from "./local";
import localSource from "./local.tsx?raw";
import DataListItemSlotsDemo from "./item-slots";
import itemSlotsSource from "./item-slots.tsx?raw";
import RemoteDataListDemo from "./remote";
import remoteSource from "./remote.tsx?raw";

const packageSource = (source: string) =>
  source.replace(
    'from "../../../packages/mtone/src";',
    'from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";',
  );

export const dataListDocSections = [
  {
    id: "local-data",
    title: "本地搜索、筛选与批量操作",
    note: "将 DataList.Selection 与 DataList.Search 组合在 Toolbar 中，支持跨页保留勾选、行展开详情和批量处理。",
    Demo: LocalDataListDemo,
    source: packageSource(localSource),
  },
  {
    id: "item-slots",
    title: "条目插槽与窄容器",
    note: "DataList.Item 是 renderItem 内的可选布局。不传的区域不占位；空间不足时，右侧信息移到正文下方，行操作保留在右侧。可切换行详情的显示模式；切换只影响示例中「详情：…」区域，条目正文不变。",
    Demo: DataListItemSlotsDemo,
    source: packageSource(itemSlotsSource),
  },
  {
    id: "remote-data",
    title: "服务端分页与异步加载",
    note: "由应用管理查询参数、页码、总数、加载和错误状态，快速切换条件时自动忽略过期请求。",
    Demo: RemoteDataListDemo,
    source: packageSource(remoteSource),
  },
] satisfies DocSection[];
