import { themeTokenReference } from "./theme-token-reference.generated";

type Role = readonly [part: string, token: string, use: string, avoid: string, against?: string];
const roles = new Map(themeTokenReference.map(([name, defaults]) => [name, defaults]));
const textRoles: readonly Role[] = [
  ["正文", "--mt-text", "应用显式设置的文章正文与标题", "作为 mtone 控件的默认字色"],
  ["组件正文", "--mt-fg-text", "控件标签、已选值、搜索输入", "用作浅底、焦点或错误提示"],
  ["次级文字", "--mt-fg-secondary", "表头、说明", "用作禁用色或未选择提示"],
  ["辅助文字", "--mt-muted", "时间戳、非关键计数与辅助信息", "用于密集表头或重要说明而不核对背景"],
  ["淡化文字", "--mt-fg-dimmed", "单选 Select 展开时暂时淡化已选值", "用于实际搜索词、占位符、禁用控件或一直可见的正文"],
  ["占位符", "--mt-placeholder-color", "输入框未填写时的提示", "用于已选值，或代替字段标签"],
  ["禁用文字", "--mt-fg-disabled", "真正不可操作的按钮、输入、标签页和文字", "用于只读值或可操作元素；不要再叠整体透明度"],
];
const feedback: readonly [string, readonly Role[]][] = [
  ["成功", [
    ["文字", "--mt-alert-success-fg", "成功 Alert 的标题与说明", "品牌绿或主按钮", "--mt-alert-success-bg"],
    ["图标", "--mt-status-success-icon", "成功 Toast 和 Result 的状态图标", "普通装饰图标或成功正文"],
    ["边框", "--mt-alert-success-border", "成功 Alert 的分组装饰边", "唯一的成功信号或表单验证边", "--mt-alert-success-bg"],
    ["浅底", "--mt-alert-success-bg", "成功 Alert 的低强调底色", "实色操作按钮的填充"],
    ["补充文字", "--mt-success-text", "成功 Progress 的数值说明", "任意背景上的通用绿字"],
    ["补充边框", "--mt-toast-success-border", "成功 Toast 的容器装饰边", "需要独立辨认状态的边界"],
  ]],
  ["警告", [
    ["文字", "--mt-alert-warning-fg", "警告 Alert、默认 GlobalNotice 的说明", "操作品牌色或任意黄字", "--mt-alert-warning-bg"],
    ["图标", "--mt-result-warning", "警告 Result 的状态图标", "用作字段边框或正文"],
    ["边框", "--mt-alert-warning-border", "警告提醒容器的装饰边", "代替字段验证边线", "--mt-alert-warning-bg"],
    ["浅底", "--mt-alert-warning-bg", "警告提醒容器的低强调底色", "焦点、选中行或按钮填充"],
    ["字段边框", "--mt-field-warning-border", "可提交但需要注意的字段", "提醒面板的装饰边；不要只靠颜色"],
    ["填充式字段内侧", "--mt-field-warning-border", "填充式 Input 的警告边与内侧填充的对比", "不要沿用白底对比度，也不要省略警告文字", "--mt-hover"],
    ["独立状态", "--mt-warning", "Typography 警告字色、Icon 与部分徽标的警告色", "默认 Alert 文字或品牌黄"],
  ]],
  ["错误", [
    ["文字", "--mt-alert-error-fg", "错误 Alert 的标题与说明", "删除按钮的前景或填充", "--mt-alert-error-bg"],
    ["图标", "--mt-status-error-icon", "失败 Result 与错误 Toast 的状态图标", "红色品牌标记或删除操作"],
    ["边框", "--mt-alert-error-border", "错误 Alert 的容器装饰边", "字段输入错误的边线", "--mt-alert-error-bg"],
    ["浅底", "--mt-alert-error-bg", "错误 Alert 的低强调底色", "危险按钮或选中状态"],
    ["字段边框", "--mt-field-error-border", "无效输入的边线，搭配错误文案", "只凭红边表示错误"],
    ["独立文字", "--mt-status-error-text", "如列表、树的失败说明", "删除或不可逆动作的提示色"],
    ["补充边框", "--mt-toast-error-border", "失败 Toast 的容器装饰边", "独立的错误状态指示器"],
  ]],
];

type Mode = "light" | "dark";
function color(token: string, mode: Mode) {
  const defaults = roles.get(token);
  return (mode === "dark" ? defaults?.find(([, context]) => context === "深色") : undefined)?.[0] ?? defaults?.find(([, context]) => !context)?.[0] ?? "";
}

function luminance(value: string) {
  if (value.toLowerCase() === "white") value = "#ffffff";
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return NaN;
  let hex = value.slice(1);
  if (hex.length === 3) hex = [...hex].map((digit) => digit + digit).join("");
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
    const channel = parseInt(hex.slice(2 * index, 2 * index + 2), 16) / 255;
    return sum + weight * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  }, 0);
}

function Contrast({ token, against, mode }: { token: string; against: string; mode: Mode }) {
  const value = color(token, mode);
  const other = color(against, mode);
  const a = luminance(value), b = luminance(other);
  return <span className="design-contrast-pair">
    <span aria-hidden="true" className="design-color-swatch" style={{ background: value }} />
    <span><code>{value}</code> · {Number.isFinite(a + b) ? ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2) + ":1" : "未计算"}</span>
  </span>;
}

function RoleTable({ name, entries }: { name: string; entries: readonly Role[] }) {
  return <div className="design-color-table-scroll" role="region" aria-label={name} tabIndex={0}>
    <table className="mt-native-table design-color-table" aria-label={name}>
      <thead><tr><th scope="col">角色与变量</th><th scope="col">用途 / 反例</th><th scope="col">对比基准</th><th scope="col">浅色</th><th scope="col">深色</th></tr></thead>
      <tbody>{entries.map(([part, token, use, avoid, against = "--mt-bg"]) => <tr key={token + against}>
        <th scope="row">{part}<br /><code>{token}</code></th>
        <td>{use}<br /><span className="design-color-avoid">不用：{avoid}</span></td>
        <td><code>{against}</code></td>
        <td><Contrast token={token} against={against} mode="light" /></td>
        <td><Contrast token={token} against={against} mode="dark" /></td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export function TextColorRoles() {
  return <RoleTable name="文字角色对比度" entries={textRoles} />;
}

export function FeedbackColorRoles() {
  return <>
    <p>先选语义，再选颜色。状态文字、图标、边框和浅底是不同用途；反馈色不复用品牌、破坏性操作或装饰色，即使数值相近。以下为默认主题的配对值，自定义背景、半透明和叠层须重新测量。</p>
    <p>普通文字以 4.5:1 为基准；用于识别状态的图标和必要边界以 3:1 为基准。装饰边与浅底的比值是参考，不是合规声明。用图标形状或文字标明状态，不要只靠颜色；禁用态不以普通文字阈值验收。</p>
    {feedback.map(([name, entries]) => <section key={name}>
      <h3>{name}</h3>
      <RoleTable name={`${name}反馈配色`} entries={entries} />
    </section>)}
  </>;
}
