import List1 from "./virtual";
import List1Source from "./virtual.tsx?raw";
import List2 from "./variable-height";
import List2Source from "./variable-height.tsx?raw";
import List3 from "./sticky";
import List3Source from "./sticky.tsx?raw";
import List4 from "./horizontal";
import List4Source from "./horizontal.tsx?raw";
import List5 from "./load-more";
import List5Source from "./load-more.tsx?raw";
import List6 from "./sorting";
import List6Source from "./sorting.tsx?raw";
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
    note: "输入立即回显，查询和页码由应用一起更新；300ms 防抖后请求，切换条件时取消旧请求。",
    Demo: RemoteDataListDemo,
    source: packageSource(remoteSource),
  },
  {
    id: "virtual",
    title: "虚拟滚动与定位（一万条记录）",
    Demo: List1,
    source: packageSource(List1Source),
  },
  {
    id: "variable-height",
    title: "可变行高",
    Demo: List2,
    source: packageSource(List2Source),
  },
  {
    id: "sticky",
    title: "分组与吸顶",
    Demo: List3,
    source: packageSource(List3Source),
  },
  {
    id: "horizontal",
    title: "横向滚动",
    Demo: List4,
    source: packageSource(List4Source),
  },
  {
    id: "load-more",
    title: "滚动加载更多",
    Demo: List5,
    source: packageSource(List5Source),
  },
  {
    id: "sorting",
    title: "受控拖拽排序",
    Demo: List6,
    source: packageSource(List6Source),
  },
] satisfies DocSection[];
