import type { CatalogEntry } from "../catalog";

/** 全局配置 */
export const configuration: CatalogEntry[] = [
  {
    name: "MtoneProvider",
    description: "应用级配置上下文，统一设置明暗主题、主题预设（澄蓝 / 原调 / 自定义）、界面语言与 CSS 变量。",
    importNames: ["MtoneProvider", "mtoneAzureTheme", "mtoneOriginalTheme", "Button"],
    code: 'import { MtoneProvider, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <MtoneProvider locale="zh" theme="system" tokens={{"--mt-primary":"#446c52"}}><Button variant="solid">保存</Button></MtoneProvider>\n  );\n}',
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "locale",
        type: '"zh" | "en"',
        description: "内置控件文案语言。",
        default: "zh",
      },
      {
        name: "theme",
        type: 'MtoneTheme ("light" | "dark" | "system")',
        description: "浅色、深色或实时跟随设备设置；省略时继承上层主题。",
        default: "最外层为 light",
      },
      {
        name: "themePreset",
        type: "MtoneThemePreset",
        description: "独立于明暗模式的设计预设。显式传入 mtoneOriginalTheme 可切回原调。",
        default: "继承上层；最外层为 mtoneAzureTheme（澄蓝）",
      },
      {
        name: "tokens",
        type: "Tokens",
        description:
          "CSS 自定义属性与 CSSProperties。组件默认字色由 --mt-fg-text 控制；--mt-text 只供应用正文显式读取。可覆盖 --mt-fg-secondary、--mt-muted、--mt-fg-disabled 等语义色。",
      },
      {
        name: "alert",
        type: "AlertDefaults",
        description: "配置子树内 Alert 的状态图标、关闭图标及 showIcon / variant 默认值；实例可覆写。",
      },
    ],
    notes: [
      "默认采用浅色「澄蓝」主题与中文界面；传入 theme=\"system\" 可实时跟随操作系统明暗模式。",
      "组件库内置预编译 CSS，无需宿主配置 Tailwind；弹窗与下拉浮层会自动继承所在 Provider 的主题上下文。",
      "主题通过 CSS 变量生效（非 Shadow DOM 隔离）；浮层默认 z-index 为 1200–1300。",
    ],
  },
  {
    name: "MtoneScope",
    description: "在页面局部区域覆盖明暗模式或主题预设的作用域容器，内部浮层自动继承该作用域。",
    importNames: ["MtoneScope", "MtoneProvider", "Button"],
    code: 'import { MtoneScope, MtoneProvider, Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function Demo() {\n  return (\n    <MtoneProvider tokens={{"--mt-primary":"#446c52"}}><MtoneScope theme="dark"><Button variant="solid">主题作用域</Button></MtoneScope></MtoneProvider>\n  );\n}',
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "组件内容。",
      },
      {
        name: "theme",
        type: 'MtoneTheme ("light" | "dark" | "system")',
        description: "仅覆盖此作用域及其浮层的颜色模式。",
        default: "继承上层主题",
      },
      {
        name: "themePreset",
        type: "MtoneThemePreset",
        description: "覆盖当前区域及其浮层的设计预设，例如 mtoneOriginalTheme。",
        default: "继承上层；最外层为 mtoneAzureTheme",
      },
      {
        name: "原生属性",
        type: "HTMLAttributes",
        description:
          "支持对应元素的 className、style 与适用的 DOM 属性；以 TypeScript 定义为准。",
      },
    ],
    notes: [
      "适合在浅色页面中嵌入深色预览区或局部换肤；未显式覆盖的语言与主题变量仍自动继承外层 MtoneProvider。",
    ],
  },
  {
    name: "ThemeModeSwitch",
    description: "受控的浅色、深色和跟随系统三态切换，不读写偏好存储。",
    importNames: ["ThemeModeSwitch", "MtoneProvider"],
    code: `import { useState } from "react";
import { MtoneProvider, ThemeModeSwitch, type MtoneTheme } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [mode, setMode] = useState<MtoneTheme>("system");
  return (
    <MtoneProvider theme={mode}>
      <ThemeModeSwitch value={mode} onValueChange={setMode} />
    </MtoneProvider>
  );
}`,
    props: [
      { name: "value", type: '"light" | "dark" | "system"', description: "必填，应用当前使用的明暗模式。" },
      { name: "onValueChange", type: "(value: MtoneTheme) => void", description: "必填；请求切换时触发。应用负责更新 value 和主题，也可自行保存偏好。" },
      { name: "label", type: "string", description: "可访问组名，默认由 MtoneProvider 的界面语言决定。" },
      { name: "disabled", type: "boolean", default: "false", description: "禁用交互；继承 Fieldset 禁用状态。" },
      { name: "animated", type: "boolean", default: "true", description: "默认使用 RadioGroup 的滑动高亮；设为 false 可关闭。" },
      { name: "className", type: "string", description: "附加到组容器的样式类。" },
    ],
    notes: ["组件不读取或写入 localStorage，不会自行修改 MtoneProvider。Tab 聚焦当前模式，方向键切换。"],
  },
  {
    name: "ShortcutsProvider",
    description: "全局键盘快捷键管理方案，配合 useShortcut 绑定操作、ShortcutScope 控制作用域优先级、formatShortcut 生成平台按键标签。",
    importNames: ["ShortcutsProvider", "ShortcutScope", "useShortcut", "formatShortcut"],
    code: `import { Button, ShortcutsProvider, useShortcut, formatShortcut } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

const shortcut = "Shift+F2";

function Search({ onOpen }: { onOpen: () => void }) {
  useShortcut(shortcut, onOpen);
  return (
    <Button onClick={onOpen} rightSection={<kbd>{formatShortcut(shortcut)}</kbd>}>
      打开搜索
    </Button>
  );
}

export default function Demo() {
  return <ShortcutsProvider><Search onOpen={() => console.log("打开搜索")} /></ShortcutsProvider>;
}`,
    props: [
      { name: "ShortcutsProvider.children", type: "ReactNode", description: "包裹需要注册快捷键的应用树；推荐每个应用使用一个根 Provider。嵌套 Provider 复用同一个监听。" },
      { name: "ShortcutScope.children", type: "ReactNode", description: "定义快捷键的作用域，可嵌套；仅影响作用域内注册的动作。" },
      { name: "ShortcutScope.active", type: "boolean", default: "true", description: "设为 false 时暂停此作用域及其后代的快捷键。" },
      { name: "ShortcutScope.priority", type: "number", default: "0", description: "多个有效作用域匹配同一快捷键时，优先级较高者优先；同级优先最深的作用域。" },
      { name: "useShortcut(shortcut, callback, options?)", type: "(shortcut: string | readonly string[] | false, callback: (event: KeyboardEvent) => void, options?: ShortcutOptions) => void", description: "在 Provider 内显式注册。字符串数组表示任选一组按键，不是按键序列；false 禁用。" },
      { name: "options.enabled", type: "boolean", default: "true", description: "控制当前快捷键是否启用。" },
      { name: "options.allowInInputs", type: "boolean", default: "false", description: "默认跳过 input、textarea、select 和可编辑内容；设为 true 才在其中响应。" },
      { name: "options.preventDefault", type: "boolean", default: "true", description: "命中后阻止浏览器的默认动作；设为 false 时保留默认动作。" },
      { name: "formatShortcut(shortcut, platform?)", type: "(shortcut: string, platform?: 'mac' | 'other') => string", description: "生成平台对应的显示文字，不注册事件。可指定平台给 SSR 或测试使用。" },
    ],
    notes: [
      "Mod+K 在 macOS 自动映射为 Meta+K，在其他平台映射为 Ctrl+K；也支持显式指定 Ctrl、Meta、Alt、Shift 组合键（不支持多步按键序列）。",
      "默认忽略输入框、中文输入法组合及长按重复事件；绑定快捷键时请同时保留可见的等价点击入口。",
      "同一作用域重复注册同一快捷键时会在开发环境提示；Menu 的 shortcut 仅作文案展示，可结合 formatShortcut 与 useShortcut 统一管理。",
    ],
  },
];
