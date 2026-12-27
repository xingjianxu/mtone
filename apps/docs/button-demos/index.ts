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

export const buttonDocSections = [
  {
    id: "button-variants",
    compact: true,
    title: "主操作、次要操作与危险操作",
    note: "用 solid 突出一组中最重要的动作，次要动作可用 outline 或 ghost。切换「危险」查看不可逆操作的色调。",
    Demo: VariantsDemo,
    source: variantsSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "button-sizes",
    compact: true,
    title: "图标与尺寸",
    note: "保存图标放在文字前，下载图标放在文字后。用 leftSection 和 rightSection 指定位置，两者随阅读方向互换。未指定图标尺寸时，sm、md、lg 分别采用 14、16、20px。",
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
    id: "button-state",
    compact: true,
    title: "加载与禁用",
    Demo: StateDemo,
    source: stateSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "button-toggle",
    title: "开关按钮组合",
    note: "保持收藏、置顶等操作的按钮名称，通过按下态背景、图标和 aria-pressed 表示切换结果。",
    Demo: ToggleDemo,
    source: toggleSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
  {
    id: "button-palette",
    title: "颜色预设",
    note: "用 color 选配色；用 tone 表达强调或危险。两者同时传入时，color 优先。",
    Demo: PaletteDemo,
    source: paletteSource.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
] satisfies readonly DocSection[];
