import type { DocSection } from "../doc-section";
import VariantsDemo from "./button-variants";
import variantsSource from "./button-variants.tsx?raw";
import PaletteDemo from "./button-palette";
import paletteSource from "./button-palette.tsx?raw";
import IconOnlyDemo from "./icon-only";
import iconOnlySource from "./icon-only.tsx?raw";
import ToggleDemo from "./button-toggle";
import toggleSource from "./button-toggle.tsx?raw";
import SizesDemo from "./button-sizes";
import sizesSource from "./button-sizes.tsx?raw";
import StateDemo from "./button-state";
import stateSource from "./button-state.tsx?raw";
import SectionsDemo from "./button-sections";
import sectionsSource from "./button-sections.tsx?raw";

export const buttonDocSections = [
  {
    id: "button-variants",
    compact: true,
    title: "按钮变体",
    Demo: VariantsDemo,
    source: variantsSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "button-sizes",
    compact: true,
    title: "图标与尺寸",
    note: "通过 leftSection 或 rightSection 传入图标。未指定尺寸的 mtone Icon 和 Lucide 图标随按钮变化：sm 14px、md 16px、lg 20px。",
    Demo: SizesDemo,
    source: sizesSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "icon-only",
    compact: true,
    title: "纯图标按钮",
    note: "使用 iconOnly 与 leftSection（或 rightSection）放入图标，并通过 aria-label 或 aria-labelledby 提供可访问名称。",
    Demo: IconOnlyDemo,
    source: iconOnlySource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "button-toggle",
    compact: true,
    title: "开关按钮组合",
    note: "保持按钮名称不变，通过按下态背景或图标变化表示状态切换（如收藏、置顶与书签）。",
    Demo: ToggleDemo,
    source: toggleSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "button-state",
    compact: true,
    title: "加载与禁用",
    Demo: StateDemo,
    source: stateSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "button-sections",
    compact: true,
    title: "左右图标",
    note: "前置图标用 leftSection，后置图标用 rightSection；children 留给按钮正文。两侧按逻辑方向排列，RTL 时自动互换。",
    Demo: SectionsDemo,
    source: sectionsSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "button-palette",
    title: "颜色预设",
    note: "用 color 选配色；用 tone 表达强调或危险。两者同时传入时，color 优先。",
    Demo: PaletteDemo,
    source: paletteSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
] satisfies readonly DocSection[];
