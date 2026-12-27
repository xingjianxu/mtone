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
    id: "item-slots",
    title: "条目插槽与窄容器",
    note: "DataList.Item 是 renderItem 内的可选布局。不传的区域不占位；空间不足时，右侧信息移到正文下方，行操作保留在右侧。可切换行详情的显示模式；切换只影响示例中「详情：…」区域，条目正文不变。",
    Demo: DataListItemSlotsDemo,
    source: packageSource(itemSlotsSource),
  },
  {
    id: "local-data",
    title: "本地搜索、筛选与批量操作",
    note: "将 DataList.Selection 与 DataList.Search 组合在 Toolbar 中，支持跨页保留勾选、行展开详情和批量处理。",
    Demo: LocalDataListDemo,
    source: packageSource(localSource),
  },
  {
    id: "data-loading",
    title: "分页与增量加载",
    children: [
      {
        id: "remote-data",
        title: "服务端分页与异步加载",
        note: "输入立即回显，查询和页码由应用一起更新；300ms 防抖后请求，切换条件时取消旧请求。",
        Demo: RemoteDataListDemo,
        source: packageSource(remoteSource),
      },
      {
        id: "load-more",
        title: "滚动加载更多",
        note: "向下滚动到列表末尾，观察新条目追加。应用保存加载状态和剩余页码。",
        Demo: List5,
        source: packageSource(List5Source),
      },
    ],
  },
  {
    id: "list-layout",
    title: "分组、行高与横向布局",
    children: [
      {
        id: "sticky",
        title: "分组与吸顶",
        note: "滚动有分组的列表，观察当前组名固定在顶部并随分组交替。",
        Demo: List3,
        source: packageSource(List3Source),
      },
      {
        id: "variable-height",
        title: "可变行高",
        note: "点击「切换首行高度」，再滚动列表，观察其他条目的位置随首行高度更新。",
        Demo: List2,
        source: packageSource(List2Source),
      },
      {
        id: "horizontal",
        title: "横向滚动",
        note: "横向滚动查看剩余字段。与每项内容自然换行的列表对比后再选择。",
        Demo: List4,
        source: packageSource(List4Source),
      },
    ],
  },
  {
    id: "virtual",
    title: "虚拟滚动与定位（一万条记录）",
    note: "使用跳转按钮定位到第 5000 条，观察条目和定位结果。",
    Demo: List1,
    source: packageSource(List1Source),
  },
  {
    id: "sorting",
    title: "受控拖拽排序",
    note: "可用键盘激活上移和下移按钮，排序后焦点留在原操作上，并播报新位置。",
    Demo: List6,
    source: packageSource(List6Source),
  },
] satisfies DocSection[];
