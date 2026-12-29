import { useState } from "react";
import { Folder, Home, Search, Plus } from "lucide-react";
import * as M from "../../packages/mtone/src";
import { focusDocSection } from "./doc-section";
import { componentDocGroups } from "./catalog";
import { componentDocHref } from "./component-navigation";
import { FeedbackColorRoles, TextColorRoles } from "./design-color-roles";
import "./design-language.css";

export const designLanguageHref = "#/design-language";
export const designLanguageSections = [
  ["quiet", "Quiet UI 对比"],
  ["color", "配色与对比"],
  ["feedback", "成功、警告与错误"],
  ["type", "排版与密度"],
  ["surfaces", "表面与动作"],
  ["states", "交互状态与动效"],
  ["components", "组件使用与例外"],
] as const;

const sections = Object.fromEntries(designLanguageSections);
const roleSamples = [
  ["正文", "--mt-text", "项目详情"],
  ["组件文字", "--mt-fg-text", "项目列表"],
  ["次文字", "--mt-fg-secondary", "负责人"],
  ["弱文字", "--mt-muted", "更新于今天"],
  ["禁用文字", "--mt-fg-disabled", "不可编辑"],
] as const;
const componentLink = (name: string, text = name) =>
  <a className="docs-inline-link" href={componentDocHref(name)}>{text}</a>;

const adjusted = new Set([
  "AiActivity", "AiChat", "AiEvidence", "BlockEditor", "Breadcrumb", "Button",
  "Card", "Cascader", "DataList", "DataTable", "DatePicker", "InlineList", "Input",
  "Pagination", "Select", "Toast", "Toolbar", "Tree", "TreeSelect",
]);
const scopeExceptions = new Set([
  "BorderBeam", "Dialog", "Drawer", "HoverCard", "Image", "PageLayout",
  "ScrollLayout", "SplitterLayout", "Typography", "Watermark",
]);
const coverage = (name: string) =>
  adjusted.has(name) ? "本轮有调整" : scopeExceptions.has(name) ? "保留组件专用规则" : "沿用公共主题";

function DesignHeading({ id }: { id: (typeof designLanguageSections)[number][0] }) {
  return <h2 id={`design-language-${id}`} tabIndex={-1}>{sections[id]}</h2>;
}

function QuietComparison() {
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [active, setActive] = useState("projects");
  return <>
    <div className="design-language-example" role="group" aria-label="A/B 对比模式">
      {(["light", "dark"] as const).map(value => <M.Button key={value}
        variant={mode === value ? "solid" : "outline"} aria-pressed={mode === value}
        onClick={() => setMode(value)}>{value === "light" ? "浅色" : "深色"}</M.Button>)}
    </div>
    <div className="design-quiet-comparison">
      {([M.mtoneAzureTheme, M.mtoneQuietTheme] as const).map((preset, index) =>
        <M.MtoneScope key={preset.id} theme={mode} themePreset={preset}
          role="region" aria-label={index ? "B Quiet UI" : "A 澄蓝"} className="design-quiet-sample">
          <strong>{index ? "B · Quiet UI" : "A · 澄蓝（默认）"}</strong>
          <M.Sidebar>
            <M.NavGroup label="工作区" divider={false}>
              <M.NavItem icon={<Home />} active={active === "home"} onClick={() => setActive("home")}>概览</M.NavItem>
              <M.NavItem icon={<Folder />} active={active === "projects"} onClick={() => setActive("projects")}>项目资料库</M.NavItem>
            </M.NavGroup>
          </M.Sidebar>
          <M.Card title="项目资料库" extra={<M.Button size="sm" variant="solid" leftSection={<Plus />}>新建</M.Button>}>
            <div className="design-quiet-controls">
              <M.Input aria-label="搜索项目" placeholder="搜索项目" prefix={<Search />} />
              <M.Select label="状态" defaultValue="all" options={[{ value: "all", label: "全部" }, { value: "active", label: "进行中" }]} />
            </div>
            <M.Table bordered highlightOnHover>
              <thead><tr><th scope="col">项目名称</th><th scope="col">状态</th></tr></thead>
              <tbody>
                <tr><td>组件文档</td><td><M.Status tone="blue">进行中</M.Status></td></tr>
                <tr><td>资料归档</td><td><M.Status tone="green">已完成</M.Status></td></tr>
              </tbody>
            </M.Table>
            <div className="design-quiet-actions"><M.Button variant="outline" size="sm">导出</M.Button><M.Button variant="ghost" size="sm">筛选</M.Button></div>
          </M.Card>
        </M.MtoneScope>
      )}
    </div>
    <p>两个示例使用同一组实际组件和状态，不改变控件高度。数据的普通状态推荐 Status（圆点＋文字），Tag 保留分类和强调语义，不由主题自动转换。Quiet UI 仅在显式启用时生效：</p>
    <pre className="design-quiet-usage"><code>{'import { MtoneProvider, mtoneQuietTheme } from "@bixlab/mtone";\n<MtoneProvider theme="system" themePreset={mtoneQuietTheme}>…</MtoneProvider>'}</code></pre>
    <ul className="notes">
      <li>形状：<code>--mt-radius-control</code> 6px、<code>--mt-radius-panel</code> 8px、<code>--mt-radius-overlay</code> 10px；独立图片、圆形图标和无边框区域保留专用规则。</li>
      <li>边界：<code>--mt-border-control</code> 辨认输入/选择控件，<code>--mt-border-divider</code> 用于内容分隔；不代替错误或警告边线。<code>--mt-surface-navigation</code> 区分侧栏和正文。</li>
      <li>字色：正文仍显式使用 <code>--mt-text</code>，组件默认 <code>--mt-fg-text</code>；叶导航项选中与表头可使用适度字重，父级字重仍由 NavSubmenu 现有选项控制。</li>
      <li>键盘：<code>--mt-focus-keyboard</code> 为已有 1px 焦点边界或轮廓提供对比充分的蓝色，鼠标焦点、错误、禁用和选中状态保留独立角色。控件边界对正文白底/深底的对比度为 3.16:1 / 4.10:1，键盘焦点为 4.47:1 / 9.20:1；自定义主题仍需实测相邻颜色。<code>--mt-motion-interaction-duration</code> 140ms，仅用于原有短过渡，减少动态效果模式不新增动效。</li>
    </ul>
  </>;
}

export function DesignLanguage() {
  return (
    <article className="design-language">
      <div className="eyebrow">DESIGN LANGUAGE</div>
      <h1 id="design-language-title" tabIndex={-1}>设计语言</h1>
      <p className="lead">保留紧凑尺寸，让文字、主操作和当前状态更容易辨认。</p>
      <nav aria-label="设计语言目录" className="design-language-index">
        {designLanguageSections.map(([id, label]) => {
          const href = `${designLanguageHref}?section=${id}`;
          return <a key={id} className="docs-inline-link" href={href} onClick={() => {
            if (window.location.hash === href) focusDocSection(`design-language-${id}`);
          }}>{label}</a>;
        })}
      </nav>

      <section>
        <DesignHeading id="quiet" />
        <QuietComparison />
      </section>

      <section>
        <DesignHeading id="color" />
        <p>优先用语义变量说明文字的职责，而不是指定一串固定灰度。浅色主题下的正文保持暖灰近黑，不用纯黑；应用显式使用正文色，mtone 组件默认使用较柔和的界面文字色。占位、错误、链接和品牌色仍有自己的角色；禁用色不用于可操作的控件或必须阅读的提示。</p>
        <div className="design-language-colors">
          {(["light", "dark"] as const).map((theme) => (
            <M.MtoneScope key={theme} theme={theme} className="design-language-color-sample">
              <strong>{theme === "light" ? "浅色" : "深色"}</strong>
              <dl>
                {roleSamples.map(([label, variable, sample]) => (
                  <div key={variable}>
                    <dt><span style={{ color: `var(${variable}, var(--mt-muted))` }}>{sample}</span></dt>
                    <dd>{label} · <code>{variable}</code></dd>
                  </div>
                ))}
              </dl>
            </M.MtoneScope>
          ))}
        </div>
        <TextColorRoles />
        <p>普通正文以 4.5:1 为最低对比基准；需要用于辨认控件或状态的图标和边界，按相邻颜色验收。半透明色、选中底色和深色模式都应单独检查。<a className="docs-inline-link" href="#/theme">查看主题变量和覆盖方式</a>。</p>
      </section>

      <section>
        <DesignHeading id="feedback" />
        <div className="design-language-feedback-demo" aria-label="反馈配色示例">
          <M.Alert tone="success" title="保存成功" description="你的修改已保存。" />
          <M.Alert tone="warning" title="仍有未提交的修改" description="离开页面前请先保存草稿。" />
          <M.Alert tone="error" title="保存失败" description="请检查连接后再试。" />
        </div>
        <FeedbackColorRoles />
      </section>

      <section>
        <DesignHeading id="type" />
        <p>先用字号、字重和行间距建立主次，避免用鲜艳颜色代替层级。应用页面可从 14px 正文、13px 紧凑标签、12px 次级元信息开始；控件默认的 32px 是独立的尺寸合同。数字与日期按列对齐，适合比较的数字可用等宽字形。</p>
        <div className="design-language-example">
          <span className="design-language-main">项目进度</span>
          <span className="design-language-secondary">设计组</span>
          <span className="design-language-muted">12 / 15 条</span>
        </div>
      </section>

      <section>
        <DesignHeading id="surfaces" />
        <p>一个内容区域只保留一条主边界。有边框的组件放入文档演示时，不再套一圈演示边框；浮层保留自身边界与轻阴影，模态才用遮罩。每组操作只用一个最重要的实底按钮。Card 可通过 hoverable 启用 2px 上浮和阴影，减少动态效果时仅保留阴影；便签 background 预设属于装饰色，不能代替成功、警告、错误等反馈色。</p>
        <div className="design-language-example" aria-label="主次操作示例">
          <M.Button variant="solid" tone="accent">新建项目</M.Button>
          <M.Button variant="ghost">筛选</M.Button>
          <M.Button variant="ghost">导出</M.Button>
        </div>
        <p>见 <a className="docs-inline-link" href="#/components/DataTable?section=toolbar">DataTable 工具栏样板</a>。表格保留边框，底部分页不包在框内。</p>
      </section>

      <section>
        <DesignHeading id="states" />
        <p>悬停是临时反馈，选中表示持续状态，键盘焦点表示当前可以操作的位置。不能只靠颜色区分状态；保留选择标记、可访问名称和文字反馈。边线变化不改变控件尺寸，错误样式不能被焦点状态掩盖。</p>
        <div className="design-language-example" aria-label="键盘与选择示例">
          <M.Input aria-label="项目名称" placeholder="输入项目名称" />
          <M.Select label="显示范围" defaultValue="all" options={[
            { value: "all", label: "全部项目" }, { value: "mine", label: "我负责的" },
          ]} />
        </div>
        <p>可按 Tab 检查焦点，用方向键选择选项。浮层应保留 Escape、焦点返回与嵌套顺序；在减少动态效果模式下，动效不得成为理解信息的前提。</p>
      </section>

      <section>
        <DesignHeading id="components" />
        <ul className="notes">
          <li>单行控件：{componentLink("Button")}、{componentLink("Input")}、{componentLink("Select")} 等使用同一高度基准，不强制压缩多行或换行内容。</li>
          <li>数据与导航：简单语义用 {componentLink("List")} / {componentLink("Table")}；需要搜索、分页或虚拟化时选 {componentLink("DataList")} / {componentLink("DataTable")}。</li>
          <li>容器与反馈：{componentLink("ScrollLayout")} 的边框用于区分固定头尾和正文；{componentLink("Dialog")}、{componentLink("Popover")}、{componentLink("Toast")} 根据用途选择层级，不为普通卡片添加遮罩。</li>
          <li>内容：{componentLink("BlockEditor")} 保留阅读/无边框约定、代码与媒体的独立样式；{componentLink("AiChat")}、{componentLink("AiActivity")} 和 {componentLink("AiEvidence")} 让正文优先，状态仍要可辨认。</li>
          <li>保留品牌、媒体、语法高亮及系统强制颜色的例外。优先用变量覆盖，不把规则写成全局替换颜色、去框或关闭焦点。</li>
        </ul>
        <details className="design-language-component-index">
          <summary>按组件查看本轮适用范围</summary>
          <p>“沿用公共主题”表示本轮不单独修改该组件，不等同于单独进行过视觉验收。</p>
          <ul className="design-language-index-groups">
            {componentDocGroups.map(({ label, members }) => <li key={label}>
              <strong>{label}</strong>
              <ul>
                {members.map(({ name }) => <li key={name}>
                  {componentLink(name)} <span>· {coverage(name)}</span>
                </li>)}
              </ul>
            </li>)}
          </ul>
        </details>
        <p>提交样式改动前，核对明暗和自定义主题、长中英文、窄屏、鼠标和键盘，并检查实际安装的包版本。官网可能早于 npm 更新。</p>
      </section>
    </article>
  );
}
