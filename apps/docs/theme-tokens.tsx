import React from "react";
import { Button, MtoneProvider } from "../../packages/mtone/src";
import { CodeBlock } from "./code-block";
import { ThemeVariableIndex } from "./theme-variable-index";

// Some role-specific variables are optional overrides. Match the component
// paint expressions so the samples also show their effective defaults.
type ColorRole = readonly [label: string, token: string, fallback?: string];

const semanticColors = [
  ["正文（显式使用）", "--mt-text"],
  ["组件默认文字", "--mt-fg-text"],
  ["次要文字", "--mt-fg-secondary"],
  ["淡化文字", "--mt-fg-dimmed"],
  ["弱文字与辅助信息", "--mt-muted"],
  ["禁用文字", "--mt-fg-disabled"],
  ["输入占位提示", "--mt-placeholder-color"],
  ["控件附属图标", "--mt-control-icon"],
  ["控件附属图标交互态", "--mt-control-icon-hover"],
  ["页面与浮层底色", "--mt-bg"],
  ["轻底色", "--mt-subtle"],
  ["边框", "--mt-border"],
  ["普通悬停底色", "--mt-hover"],
  ["选项悬停底色", "--mt-option-hover-bg", "var(--mt-hover, #f1f1ef)"],
  ["主操作底色", "--mt-primary"],
  ["主操作前景", "--mt-on-primary"],
  ["键盘焦点", "--mt-focus"],
  ["选中背景", "--mt-selected-bg"],
  ["选中文字", "--mt-selected-text"],
  ["开启状态底色", "--mt-toggle-on-bg", "var(--mt-primary, #37352f)"],
  ["开启状态前景", "--mt-toggle-on-ink", "var(--mt-on-primary, #fff)"],
  ["表单警告边框", "--mt-field-warning-border"],
  ["表单错误边框", "--mt-field-error-border"],
  ["成功反馈图标", "--mt-status-success-icon"],
  ["失败反馈图标", "--mt-status-error-icon"],
] satisfies readonly ColorRole[];

const advancedColors = [
  ["信息提示底色", "--mt-alert-info-bg"],
  ["成功提示底色", "--mt-alert-success-bg"],
  ["警告提示底色", "--mt-alert-warning-bg"],
  ["错误提示底色", "--mt-alert-error-bg"],
  ["危险操作文字", "--mt-danger-text"],
  ["加载或操作失败的提示文字", "--mt-status-error-text"],
  ["侧栏当前项标记", "--mt-nav-current-indicator", "var(--mt-blue, #2383e2)"],
  ["日历当天文字", "--mt-calendar-today-ink", "var(--mt-blue, #2383e2)"],
  ["拖放目标边缘", "--mt-drop-target-edge", "var(--mt-indicator, #5378aa)"],
  [
    "通知默认图标",
    "--mt-toast-default-icon-ink",
    "var(--mt-indicator, #5378aa)",
  ],
  ["中性按钮文字", "--mt-action-neutral-text", "var(--mt-fg-text, #494742)"],
  ["中性按钮边框", "--mt-action-neutral-border", "var(--mt-border, #e9e9e7)"],
  ["中性按钮底色", "--mt-action-neutral-bg", "var(--mt-bg, #fff)"],
  ["中性按钮悬停底色", "--mt-action-neutral-hover-bg", "var(--mt-subtle, #f7f7f5)"],
  ["中性浅底按钮底色", "--mt-action-neutral-subtle-bg", "var(--mt-subtle, #f7f7f5)"],
  ["中性浅底按钮悬停底色", "--mt-action-neutral-subtle-hover-bg", "var(--mt-hover, #f1f1ef)"],
  ["中性实色按钮底色", "--mt-action-neutral-filled-bg", "var(--mt-primary, #37352f)"],
  ["中性实色按钮前景", "--mt-action-neutral-filled-ink", "var(--mt-on-primary, #fff)"],
  ["中性实色按钮悬停底色", "--mt-action-neutral-filled-hover-bg", "var(--mt-solid-hover, #53514c)"],
  ["强调操作文字与描边", "--mt-action-emphasis-text", "var(--mt-accent-blue, #2563ad)"],
  ["强调实色按钮底色", "--mt-action-emphasis-bg", "#2563ad"],
  ["强调实色按钮前景", "--mt-action-emphasis-ink", "#fff"],
  ["强调实色按钮悬停底色", "--mt-action-emphasis-hover-bg", "#205898"],
  ["强调实色按钮按下底色", "--mt-action-emphasis-pressed-bg", "#18538f"],
  ["危险实色按钮底色", "--mt-action-danger-filled-bg", "#b6403b"],
  ["危险实色按钮前景", "--mt-action-danger-filled-ink", "#fff"],
  ["危险实色按钮悬停底色", "--mt-action-danger-filled-hover-bg", "#9e3632"],
  ["危险实色按钮按下底色", "--mt-action-danger-filled-pressed-bg", "#872c28"],
  ["删除等危险操作底色", "--mt-action-danger-bg"],
  ["弹窗遮罩", "--mt-dialog-backdrop", "#0005"],
  ["提示气泡底色", "--mt-tooltip-bg"],
  ["提示气泡前景", "--mt-tooltip-fg"],
  ["视频播放区域底色", "--mt-media-stage-bg", "#151515"],
  [
    "音频播放进度与控件",
    "--mt-media-playback-accent",
    "var(--mt-accent-blue, #4c75a1)",
  ],
] satisfies readonly ColorRole[];

function SemanticSwatch({
  paint,
  theme,
}: {
  paint: string;
  theme: "light" | "dark";
}) {
  const chip = React.useRef<HTMLSpanElement>(null);
  const [value, setValue] = React.useState("");
  React.useLayoutEffect(() => {
    if (!chip.current) return;
    const color = getComputedStyle(chip.current).backgroundColor;
    const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
    setValue(
      rgb
        ? `#${rgb
            .slice(1)
            .map((channel) => Number(channel).toString(16).padStart(2, "0"))
            .join("")
            .toUpperCase()}`
        : color,
    );
  }, [paint, theme]);

  return (
    <span className="semantic-swatch">
      <span
        ref={chip}
        data-mt-theme={theme}
        aria-hidden="true"
        style={{ backgroundColor: paint }}
      />
      <code>{value}</code>
    </span>
  );
}

function SemanticColorTable({
  label,
  rows,
}: {
  label: string;
  rows: readonly ColorRole[];
}) {
  return (
    <div className="props-scroll">
      <table className="props-table" aria-label={label}>
        <thead>
          <tr>
            <th scope="col">用途</th>
            <th scope="col">变量</th>
            <th scope="col">浅色</th>
            <th scope="col">深色</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([usage, token, fallback]) => {
            const paint = fallback
              ? `var(${token}, ${fallback})`
              : `var(${token})`;
            return (
              <tr key={token}>
                <td>{usage}</td>
                <td>
                  <code>{token}</code>
                </td>
                {(["light", "dark"] as const).map((theme) => (
                  <td key={theme}>
                    <SemanticSwatch paint={paint} theme={theme} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const geometry = [
  ["--mt-button-input-height-sm", "26px", "Button 和单行 Input 的小尺寸外框高度。"],
  ["--mt-control-height-xs", "24px", "保留给使用此变量的既有应用；不再控制 Input。"],
  ["--mt-control-height-sm", "28px", "Select、Tabs、DatePicker 等的小尺寸。"],
  ["--mt-control-height-md", "32px", "标准控件高度，例如 Button、Input、Tabs、DatePicker。"],
  ["--mt-control-height-lg", "36px", "Button、Input、Tabs、DatePicker 等的大尺寸。"],
  [
    "--mt-control-line-height",
    "20px",
    "单行 Button、Input、Tabs、Select 等控件的文字行高。",
  ],
  ["--mt-inline-height-sm", "18px", "紧凑 Tag、Tag.Checkable 的小尺寸最小高度。"],
  ["--mt-inline-height-md", "20px", "紧凑 Tag、Tag.Checkable 的标准尺寸最小高度。"],
  ["--mt-inline-height-lg", "24px", "紧凑 Tag、Tag.Checkable 的大尺寸最小高度。"],
  ["--mt-radius", "4px", "基础控件圆角，不影响卡片和浮层的独立圆角。"],
  ["--mt-option-height", "28px", "下拉菜单和 Select 中选项行的最小高度。"],
  [
    "--mt-option-row-gap",
    "3px",
    "导航、菜单、选择列表及编辑器提及建议的相邻选项间距。",
  ],
  ["--mt-button-padding-inline", "9px", "标准 Button 文字左右的内边距。"],
  ["--mt-toolbar-padding-block", "8px", "Toolbar 上下内边距。"],
  ["--mt-toolbar-padding-inline", "12px", "Toolbar 左右内边距。"],
  ["--mt-toolbar-gap", "8px", "Toolbar 分组及控件的内部间隔。"],
  ["--mt-page-layout-section-gap", "16px", "无边框 PageLayout 顶层、栏目和正文部分之间的间隔。"],
  ["--mt-card-body-padding", "8px", "Card 正文区域留白。"],
  ["--mt-card-body-padding-sm", "6px", "小尺寸 Card 正文区域留白。"],
  ["--mt-check-card-body-padding", "8px", "CheckCard 正文区域留白。"],
  ["--mt-check-card-body-padding-sm", "6px", "小尺寸 CheckCard 正文区域留白。"],
  ["--mt-collapse-body-padding", "8px", "Collapse 展开内容区域留白，不影响标题。"],
  ["--mt-collapse-body-padding-sm", "6px", "小尺寸 Collapse 展开内容区域留白。"],
  ["--mt-panel-body-padding", "8px", "Panel 标签页内容留白，不影响标签栏。"],
  ["--mt-hover-card-body-padding", "8px", "HoverCard 正文区域留白。"],
  ["--mt-layout-content-padding-block", "12px", "AdminLayout.Content、AppLayout.Content 和有边框 PageLayout 正文的上下留白。"],
  ["--mt-app-layout-content-padding", "上下 12px，左右 clamp(12px, 3%, 32px)", "AppLayout 主区专属覆盖；设置后优先于共享正文留白。"],
  [
    "--mt-layout-header-height",
    "48px",
    "Topbar 与 AdminLayout 品牌行及内容顶栏的对齐高度。",
  ],
  [
    "--mt-layout-footer-height",
    "42px",
    "AdminLayout 主体与侧栏底部的对齐高度。",
  ],
] as const;

export function ThemeTokens() {
  return (
    <>
      <section aria-labelledby="selection-surfaces-heading">
        <h2 id="selection-surfaces-heading">语义颜色</h2>
        <p>
          按界面用途而非色值选用变量，修改选中背景不会连带影响键盘焦点或信息提示。
        </p>
        <SemanticColorTable label="常用语义颜色" rows={semanticColors} />
        <p>
          应用正文显式使用 <code>--mt-text</code>；mtone 组件默认字色使用 <code>--mt-fg-text</code>，不读取正文变量。<code>--mt-fg-secondary</code> 显示表头、标签与说明，
          <code>--mt-muted</code> 显示时间、计数等辅助信息。<code>--mt-fg-dimmed</code> 用于单选下拉展开时暂时淡化已选值。<code>--mt-fg-disabled</code> 只用于真正禁用的控件。
          升级时，将旧的 <code>--mt-fg</code> 覆写迁移到 <code>--mt-fg-text</code>。选中与状态文字仍用各自的颜色。
        </p>
        <p>
          <code>--mt-placeholder-color</code> 仅用于输入框或选择控件的占位提示，不改变已输入或已选中的值。
          自定义时，建议与控件底色保持至少 4.5:1 的对比度。
        </p>
        <p>
          上方色块对应默认「澄蓝」主题。同时覆盖 <code>--mt-selected-bg</code> 和{" "}
          <code>--mt-selected-text</code>{" "}
          可统一调整已选中的导航、日期／月份、分页、项选择以及当前目录章节。
          轻量目录只使用选中文字色，保持透明背景。
          两个变量不改变悬停、键盘焦点、开关状态或 DatePicker 的范围端点。
        </p>
        <p>
          <code>--mt-control-icon</code> 与 <code>--mt-control-icon-hover</code>{" "}
          用于输入控件自带的日历、箭头和清除等图标。线形图标用它们做描边；圆形清除图标用它们做底色，叉仍为白色。
          可在主题下分别覆盖两色，不影响选中对勾、校验反馈或自定义图标。
        </p>
        <details className="theme-token-advanced">
          <summary>高级颜色覆盖</summary>
          <SemanticColorTable label="高级语义颜色" rows={advancedColors} />
          <p>
            未设置高级变量时，组件会自动回退至基础语义色。编写新主题时建议直接使用上述角色名称。
          </p>
        </details>
      </section>

      <section aria-labelledby="geometry-heading">
        <h2 id="geometry-heading">尺寸与间距</h2>
        <div className="props-scroll">
          <table className="props-table" aria-label="尺寸与间距变量">
            <thead>
              <tr>
                <th scope="col">变量</th>
                <th scope="col">默认</th>
                <th scope="col">用途</th>
              </tr>
            </thead>
            <tbody>
              {geometry.map(([token, value, usage]) => (
                <tr key={token}>
                  <td>
                    <code>{token}</code>
                  </td>
                  <td>{value}</td>
                  <td>{usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          行内高度与表单控件高度可独立配置。仅想调高紧凑标签时，在主题预设的 <code>tokens</code> 或{" "}
          <code>MtoneProvider</code> 的 <code>tokens</code> 中覆盖对应的行内高度变量，
          不会改变 <code>sizeScale="control"</code> 的标签或其他表单控件。
        </p>
        <CodeBlock
          code={`<MtoneProvider tokens={{ "--mt-inline-height-md": "22px" }}>
  <Tag>紧凑标签</Tag>
  <Tag sizeScale="control">仍与表单控件等高</Tag>
</MtoneProvider>`}
        />
        <p>
          仅需调整选项行间距时，优先覆盖 <code>--mt-option-row-gap</code>，不会改动其他用途的留白。
        </p>
      </section>
      <ThemeVariableIndex />
      <section aria-labelledby="role-overrides-heading">
        <h2 id="role-overrides-heading">按用途局部覆盖</h2>
        <p>
          在 <code>MtoneProvider</code> 的 <code>tokens</code> 中仅覆盖特定角色变量，即可只改变对应控件的外观（含所属浮层），不影响其他组件。
        </p>
        <div className="theme-samples">
          <div className="theme-sample">
            <Button variant="solid" tone="accent">默认主操作</Button>
          </div>
          <MtoneProvider
            tokens={{
              "--mt-action-emphasis-bg": "#4a557d",
              "--mt-action-emphasis-hover-bg": "#3d496c",
            }}
          >
            <div className="theme-sample">
              <Button variant="solid" tone="accent">局部主操作</Button>
            </div>
          </MtoneProvider>
        </div>
        <CodeBlock
          code={`<MtoneProvider tokens={{
  "--mt-action-emphasis-bg": "#4a557d",
  "--mt-action-emphasis-hover-bg": "#3d496c",
}}>
  <Button variant="solid" tone="accent">局部主操作</Button>
</MtoneProvider>`}
        />
      </section>
    </>
  );
}
