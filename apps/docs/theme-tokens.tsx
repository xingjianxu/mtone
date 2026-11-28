import React from "react";
import { Button, MtoneProvider } from "../../packages/mtone/src";
import { CodeBlock } from "./code-block";

// Some role-specific variables are optional overrides. Match the component
// paint expressions so the samples also show their effective defaults.
const semanticColors = [
  ["正文", "--mt-fg"],
  ["次要文字", "--mt-muted"],
  ["页面与浮层底色", "--mt-bg"],
  ["轻底色", "--mt-subtle"],
  ["边框", "--mt-border"],
  ["普通悬停底色", "--mt-hover"],
  ["主操作底色", "--mt-primary"],
  ["主操作前景", "--mt-on-primary"],
  ["键盘焦点", "--mt-focus"],
  ["信息提示底色", "--mt-alert-info-bg"],
  ["成功提示底色", "--mt-alert-success-bg"],
  ["警告提示底色", "--mt-alert-warning-bg"],
  ["错误提示底色", "--mt-alert-error-bg"],
  ["表单警告边框", "--mt-input-warning"],
  ["表单错误边框", "--mt-input-error"],
  ["危险操作文字", "--mt-danger-text"],
  ["导航选中背景", "--mt-nav-selected"],
  ["导航选中文字", "--mt-nav-current-text"],
  ["侧栏当前项标记", "--mt-nav-current-indicator", "var(--mt-blue, #2383e2)"],
  ["列表选中与设置定位底色", "--mt-select-surface"],
  ["选中文字", "--mt-select-ink", "var(--mt-fg, #37352f)"],
  ["开启状态底色", "--mt-toggle-on-bg", "var(--mt-primary, #37352f)"],
  ["开启状态前景", "--mt-toggle-on-ink", "var(--mt-on-primary, #fff)"],
  ["日历当天文字", "--mt-calendar-today-ink", "var(--mt-blue, #2383e2)"],
  ["拖放目标边缘", "--mt-drop-target-edge", "var(--mt-indicator, #5378aa)"],
  [
    "通知默认图标",
    "--mt-toast-default-icon-ink",
    "var(--mt-indicator, #5378aa)",
  ],
  ["强调操作底色（Button 的 blue 变体）", "--mt-action-emphasis-bg", "#2783de"],
  ["强调操作悬停底色", "--mt-action-emphasis-hover-bg", "#2276c9"],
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
] as const;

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

const geometry = [
  ["--mt-height", "32px", "标准控件高度，例如 Button、Input、Tabs。"],
  ["--mt-control-height-xs", "24px", "紧凑 Input 的高度。"],
  ["--mt-control-height-sm", "28px", "Button 与 Tabs 小尺寸。"],
  ["--mt-control-height-lg", "36px", "Button、Input、Tabs 大尺寸。"],
  [
    "--mt-control-line-height",
    "20px",
    "单行 Button、Input、Tabs、Select 等控件的文字行高。",
  ],
  ["--mt-radius", "4px", "基础控件圆角，不影响卡片和浮层的独立圆角。"],
  ["--mt-option-height", "28px", "下拉菜单和 Select 中选项行的最小高度。"],
  [
    "--mt-option-row-gap",
    "3px",
    "导航、菜单、选择列表及编辑器提及建议的相邻选项间距。",
  ],
  ["--mt-button-padding-inline", "9px", "标准 Button 文字左右的内边距。"],
  ["--mt-card-body-padding", "16px", "Card 区域留白，默认使用 --mt-space-16。"],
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
const scale = [2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 40, 48] as const;

export function ThemeTokens() {
  return (
    <>
      <section aria-labelledby="selection-surfaces-heading">
        <h2 id="selection-surfaces-heading">语义颜色</h2>
        <p>
          根据用途而非颜色值使用这些变量。数字相同不代表用途相同：换选中背景，不应该连带改掉键盘焦点或信息提示。
        </p>
        <div className="props-scroll">
          <table className="props-table" aria-label="常用语义颜色">
            <thead>
              <tr>
                <th scope="col">用途</th>
                <th scope="col">变量</th>
                <th scope="col">浅色</th>
                <th scope="col">深色</th>
              </tr>
            </thead>
            <tbody>
              {semanticColors.map(([label, token, fallback]) => {
                const paint = fallback
                  ? `var(${token}, ${fallback})`
                  : `var(${token})`;
                return (
                  <tr key={token}>
                    <td>{label}</td>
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
        <p>
          色块展示默认澄蓝主题。选中背景、选中文字、键盘焦点和操作开启态可各自覆盖；
          视频播放区域默认保持深色，不跟随页面底色。
        </p>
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
              {[
                ...geometry,
                ...scale.map(
                  (step) =>
                    [
                      `--mt-space-${step}`,
                      `${step}px`,
                      "共享排版间距，用于内边距、外边距及元素间隔。",
                    ] as const,
                ),
              ].map(([token, value, usage]) => (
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
          间距变量尾数指默认像素值，主题可以替换它。只想改选项之间的距离时，优先覆盖
          <code>--mt-option-row-gap</code>
          ，不用改整个间距档位。组件显式传入的尺寸、拖动几何和响应式断点保持各自控制。
        </p>
      </section>
      <section aria-labelledby="role-overrides-heading">
        <h2 id="role-overrides-heading">只覆盖一个用途</h2>
        <p>
          这里仅覆盖强调按钮的底色，不改变共享的蓝色、键盘焦点和信息提示。用{" "}
          <code>tokens</code> 可以让 mtone 的浮层也收到相同覆盖。
          未设置新的角色变量时，组件仍按原先的方式读取 <code>--mt-blue</code>、
          <code>--mt-indicator</code> 等旧变量。
        </p>
        <div className="theme-samples">
          <div className="theme-sample">
            <Button variant="blue">默认主操作</Button>
          </div>
          <MtoneProvider
            tokens={{
              "--mt-action-emphasis-bg": "#4a557d",
              "--mt-action-emphasis-hover-bg": "#3d496c",
            }}
          >
            <div className="theme-sample">
              <Button variant="blue">局部主操作</Button>
            </div>
          </MtoneProvider>
        </div>
        <CodeBlock
          code={`<MtoneProvider tokens={{
  "--mt-action-emphasis-bg": "#4a557d",
  "--mt-action-emphasis-hover-bg": "#3d496c",
}}>
  <Button variant="blue">局部主操作</Button>
</MtoneProvider>`}
        />
      </section>
    </>
  );
}
