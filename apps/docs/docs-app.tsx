import packageInfo from "../../packages/mtone/package.json";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Copy,
  Check,
  Layers,
  BookOpen,
} from "lucide-react";
import * as M from "../../packages/mtone/src";
import { componentCategories, componentDocGroups, componentDocs, type ComponentDoc } from "./catalog";
import { withPlaygrounds } from "./playgrounds";
import { withCommonDemos } from "./common-demos/registry";
import { blockEditorDocSections } from "./block-editor-demos";
import { ComponentExample } from "./examples";
import { standaloneTypographySections, focusTypographySection, isTypographySection, typographySectionId, handleTypographyNavigation } from "./typography-navigation";
import { componentSectionHref, focusDocSection, type DocSection, type OutlineEntry } from "./doc-section";
import { inputDocSections } from "./input-demos";
import { buttonDocSections } from "./button-demos";
import { dataTableDocSections } from "./table-example";
import { dataListDocSections } from "./data-list-demos";
import { secondaryDocSections } from "./secondary-demo-registry";
import { inlineDocSections } from "./inline-demo-registry";
import { aiDocSections } from "./ai-demos";
import { componentDocHref, nestedComponentDoc } from "./component-navigation";
import { componentLlmsPath, fullLlmsPath, globalLlmsPath } from "./llms-reference";
import { ShowcasePage } from "./showcase-page";
import { ThemeSelect, useThemePreference } from "./theme-preference";
import { ThemePlayground } from "./theme-playground";
import { CodeBlock } from "./code-block";
import { DemoPanel } from "./demo-panel";
import { ColorPresets, colorPresetsHeading, colorPresetsHref } from "./color-presets";
import { ThemeTokens } from "./theme-tokens";
import { DesignLanguage, designLanguageHref, designLanguageSections } from "./design-language";
export type Route =
  | { kind: "gallery" | "showcase" | "start" | "theme" | "color-presets" | "not-found" }
  | { kind: "design-language"; section?: string }
  | { kind: "component"; name: string; section?: string };
export function parseRoute(hash: string): Route {
  if (hash === "#/components/PageLayout?section=topbar")
    return { kind: "component", name: "PageLayout", section: "sidebar" };
  if (hash === "#/components/Panel?section=tab-placement")
    return { kind: "component", name: "Panel", section: "ide" };
  const typography = hash.match(/^#\/components\/Typography\?section=([A-Za-z]+)$/);
  if (typography && isTypographySection(typography[1]))
    return { kind: "component", name: "Typography", section: typography[1] };
  if (typography && !isTypographySection(typography[1]) && !/^(usage|props|notes)$/.test(typography[1])) return { kind: "not-found" };
  const legacyTypography = hash.match(/^#\/components\/([A-Za-z]+)$/);
  if (legacyTypography && standaloneTypographySections.some(({ name }) => name === legacyTypography[1]))
    return { kind: "component", name: "Typography", section: legacyTypography[1] };
  if (!hash || hash === "#" || hash === "#/" || hash === "#/gallery")
    return { kind: "gallery" };
  if (hash === "#/showcase" || hash === "#/apps") return { kind: "showcase" };
  if (hash === "#/start") return { kind: "start" };
  if (hash === colorPresetsHref) return { kind: "color-presets" };
  if (hash === "#/theme") return { kind: "theme" };
  if (hash === designLanguageHref) return { kind: "design-language" };
  const designSection = hash.match(/^#\/design-language\?section=([a-z]+)$/)?.[1];
  if (designSection && designLanguageSections.some(([id]) => id === designSection))
    return { kind: "design-language", section: designSection };
  const m = hash.match(/^#\/components\/([A-Za-z]+)(?:\?section=([A-Za-z][A-Za-z0-9-]*))?$/);
  return m && componentDocs.some((d) => d.name === m[1] && !d.sidebarSection)
    ? { kind: "component", name: m[1], ...(m[2] ? { section: m[2] } : {}) }
    : { kind: "not-found" };
}
export function searchDocs(query: string) {
  const q = query.trim().toLowerCase();
  return componentDocs.filter((d) =>
    `${d.name} ${d.category} ${d.description}`.toLowerCase().includes(q),
  );
}
const groups = componentCategories;
const sidebarGroups = componentDocGroups.map(({ label, members }) => ({
  label,
  members: members.filter((doc) =>
    !doc.sidebarParent && !isTypographySection(doc.name),
  ),
}));
export { componentDocHref };
const llmsHref = import.meta.env.BASE_URL + globalLlmsPath;
const llmsFullHref = import.meta.env.BASE_URL + fullLlmsPath;

function CopyControl({ name, copy }: { name: string; copy: () => Promise<void> }) {
  const [status, setStatus] = useState("");
  return <>
    <button type="button" className="component-copy-button" aria-label={name} onClick={async () => {
      setStatus("");
      try {
        await copy();
        setStatus("已复制");
      } catch {
        setStatus("复制失败，请手动复制");
      }
    }}>{status === "已复制" ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}</button>
    <span className="sr-only" role="status">{status}</span>
  </>;
}

async function fetchLlmsText(href: string) {
  const response = await fetch(href);
  if (!response.ok || !/^text\/plain(?:;|$)/i.test(response.headers.get("Content-Type") ?? "")) {
    throw new Error("The reference is not available as plain text");
  }
  return response.text();
}

async function copyLlms(href: string) {
  const clipboard = navigator.clipboard;
  if (typeof ClipboardItem !== "undefined" && typeof clipboard?.write === "function") {
    // Schedule the clipboard write in the click gesture; Safari requires this
    // even when the plain-text asset is still being loaded.
    const data = fetchLlmsText(href).then((text) => new Blob([text], { type: "text/plain" }));
    void data.catch(() => undefined); // The browser may reject permission before consuming the data.
    await clipboard.write([new ClipboardItem({ "text/plain": data })]);
  } else {
    if (!clipboard?.writeText) throw new Error("Clipboard unavailable");
    await clipboard.writeText(await fetchLlmsText(href));
  }
}

function ComponentReference({ name }: { name: string }) {
  const href = import.meta.env.BASE_URL + componentLlmsPath(name);
  return <span className="component-reference">
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} llms.txt`}>llms.txt</a>
    <CopyControl name={`复制 ${name} llms.txt 内容`} copy={() => copyLlms(href)} />
  </span>;
}

function ImportLine({ code, name }: { code: string; name: string }) {
  return <div className="component-import">
    <code>{code}</code>
    <CopyControl name="复制导入语句" copy={() => navigator.clipboard.writeText(code)} />
    <ComponentReference name={name} />
  </div>;
}
function DocDemo({ item, level, owner }: { item: DocSection; level: number; owner: string }) {
  const Heading = level === 2 ? "h2" : level === 3 ? "h3" : "h4";
  const nested = nestedComponentDoc(owner, item.id.startsWith("typography-")
    ? standaloneTypographySections.find(({ name }) => typographySectionId(name) === item.id)?.name
    : item.id);
  return <section className={item.id === "common-uses" || item.id.startsWith("common-uses-")
    ? "component-doc-section component-common-demos" : "component-doc-section"}>
    <Heading id={item.id} tabIndex={-1}>{item.title}</Heading>
    {nested && <div className="component-reference-section"><ComponentReference name={nested.name} /></div>}
    {item.note && <p>{item.note}</p>}
    {item.relatedLink && <p>另见：<a className="docs-inline-link" href={item.relatedLink.href}>{item.relatedLink.label}</a>。</p>}
    {item.Demo && (item.ownsPanel ? <item.Demo /> : (
      <DemoPanel variant={item.playground ? "playground" : "standard"} surface={item.panelSurface} code={item.source}>
        <item.Demo />
      </DemoPanel>
    ))}
    {item.children && <DocDemos items={item.children} level={level + 1} owner={owner} />}
  </section>;
}
function isCompactDemo(item: DocSection | undefined) {
  return item?.compact && item.Demo && !item.playground && !item.children?.length;
}

function DocDemos({ items, level, owner }: { items: readonly DocSection[]; level: number; owner: string }) {
  const rows: React.ReactNode[] = [];
  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    const next = items[index + 1];
    if (next && isCompactDemo(item) && isCompactDemo(next)) {
      rows.push(<div className="component-doc-pair" key={item.id}>
        <DocDemo item={item} level={level} owner={owner} />
        <DocDemo item={next} level={level} owner={owner} />
      </div>);
      index++;
    } else {
      rows.push(<DocDemo key={item.id} item={item} level={level} owner={owner} />);
    }
  }
  return <>{rows}</>;
}

export const docSections = withCommonDemos(withPlaygrounds({
  ...inlineDocSections,
  ...secondaryDocSections,
  ...aiDocSections,
  Input: inputDocSections,
  Button: buttonDocSections,
  DataTable: dataTableDocSections,
  DataList: dataListDocSections,
  FileManager: [{
    id: "file-manager-workspace",
    playground: true,
    title: "浏览、预览与文件操作",
    note: "用分段单选切换视图，勾选「仅允许网格视图」可隐藏切换控件。也可试用窄容器或上传 retry- 开头的文件体验重试。",
    Demo: () => <ComponentExample name="FileManager" />,
    source: componentDocs.find((doc) => doc.name === "FileManager")!.code,
  }],
  List: [{
    id: "native-list",
    title: "原生无序与有序列表",
    Demo: () => <ComponentExample name="List" />,
    source: componentDocs.find((doc) => doc.name === "List")!.code,
  }],
  InlineList: [{
    id: "composition",
    title: "组合示例：事项元信息",
    Demo: () => <ComponentExample name="InlineList" />,
    source: componentDocs.find((doc) => doc.name === "InlineList")!.code,
  }, {
    id: "separators",
    title: "文字与图标分隔符",
    Demo: () => <ComponentExample name="InlineListSeparators" />,
    source: `import { InlineList } from "@bixlab/mtone";
import { ChevronRight } from "lucide-react";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <InlineList aria-label="斜线" separator={InlineList.separators.slash}>
        <span>项目</span><span>文档</span><span>已归档</span>
      </InlineList>
      <InlineList aria-label="图标" separator={<ChevronRight />}>
        <span>草稿</span>{null}<span>审核</span><span>发布</span>
      </InlineList>
    </div>
  );
}`,
  }],
  BlockEditor: blockEditorDocSections,
}));

const outlineOffset = () => (document.querySelector(".topbar")?.getBoundingClientRect().bottom ?? 68) + 32;

function outlineItems(entries: readonly OutlineEntry[], level = 2): M.TableOfContentsItem[] {
  return entries.flatMap(({ id, title, children }) => [
    { id, label: title, level },
    ...outlineItems(children ?? [], level + 1),
  ]);
}

function ComponentPage({ doc, section }: { doc: ComponentDoc; section?: string }) {
  const sections = docSections[doc.name] ?? [];
  const apiChildren = doc.name === "Typography"
    ? standaloneTypographySections
    : componentDocs.filter((item) => item.sidebarParent === doc.name)
        .map((item) => ({ name: item.name, label: item.name }));

  const items = useMemo(() => outlineItems([
    ...(docSections[doc.name] ?? []),
    { id: "props", title: "API" },
    ...(doc.notes.length ? [{ id: "notes", title: "使用注意" }] : []),
  ]), [doc.name, doc.notes.length]);
  const fallbackActiveId =
    doc.name === "Typography" && section && isTypographySection(section)
      ? typographySectionId(section)
      : section;
  const reference = nestedComponentDoc(doc.name, section) ?? doc;
  const importCode = `import { ${reference.importNames.join(", ")} } from "${reference.packageName ?? "@bixlab/mtone"}";`;
  return (
    <>
      <h1>{doc.name}</h1>
      <p className="lead">{doc.description}</p>
      <ImportLine key={reference.name} code={importCode} name={reference.name} />
      <aside className="component-outline">
        <M.TableOfContents
          aria-label="本页目录"
          title={null}
          items={items}
          listStyle="nested"
          indent={14}
          collapseBelow={1110}
          observe={false}
          offset={outlineOffset}
          fallbackActiveId={fallbackActiveId}
          highlightLastAtEnd
          getHref={({ id }) => componentSectionHref(doc.name, id)}
          onItemClick={({ id }, event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (window.location.hash === componentSectionHref(doc.name, id)) {
              // No hashchange will fire. Let the TOC close its mobile disclosure
              // before measuring and scrolling to the target.
              queueMicrotask(() => focusDocSection(id));
            }
          }}
        />
      </aside>
      <DocDemos items={sections} level={2} owner={doc.name} />
      <section id="props" tabIndex={-1}>
        <h2>API</h2>
        <div className="props-scroll">
          <table className="props-table">
            <thead>
              <tr>
                <th>属性</th>
                <th>类型 / 默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              {doc.props.map((p) => (
                <tr key={p.name}>
                  <td>
                    <code>{p.name}</code>
                  </td>
                  <td>
                    <code>{p.type}</code>
                    {p.default && <small>默认：{p.default}</small>}
                  </td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {doc.props.length === 0 && <p>此组件无额外配置属性。</p>}
      </section>
      {apiChildren.map(({ name, label }) => {
        const child = componentDocs.find((item) => item.name === name)!;
        return (
          <section key={name} aria-label={`${name} 属性与接口`}>
            <h3>{label} · 属性与接口</h3>
            <div className="props-scroll">
              <table className="props-table">
                <thead><tr><th>属性</th><th>类型 / 默认值</th><th>说明</th></tr></thead>
                <tbody>{child.props.map((prop) => <tr key={prop.name}>
                  <td><code>{prop.name}</code></td>
                  <td><code>{prop.type}</code>{prop.default && <small>默认：{prop.default}</small>}</td>
                  <td>{prop.description}</td>
                </tr>)}</tbody>
              </table>
            </div>
            {child.notes.length > 0 && (
              <ul className="notes">{child.notes.map((note, index) => <li key={index}>{note}</li>)}</ul>
            )}
          </section>
        );
      })}
      {doc.notes.length > 0 && <section id="notes" tabIndex={-1}>
        <h2>使用注意</h2>
        <ul className="notes">
          {doc.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </section>}
      <a className="back-gallery" href="#/gallery">
        ← 返回组件总览
      </a>
    </>
  );
}
function Start() {
  return (
    <>
      <div className="eyebrow">GETTING STARTED</div>
      <h1>快速开始</h1>
      <p className="lead">开箱即用的 React 组件库，安装并导入样式即可使用，无需配置 Tailwind 或复制源码。</p>
      <section>
        <h2>安装</h2>
        <p>
          通过 npm 安装主包即可使用全部内置组件（要求 React 与 ReactDOM ^19.2.0，提供 ESM 与 TypeScript 类型）。
        </p>
        <CodeBlock code={"npm install @bixlab/mtone"} />
      </section>
      <section>
        <h2>引入样式与组件</h2>
        <CodeBlock
          code={
            'import { Button, MtoneProvider } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function App() {\n  return (\n    <MtoneProvider locale="zh">\n      <Button onClick={() => console.log("create")}>新建文档</Button>\n    </MtoneProvider>\n  );\n}'
          }
        />
        <p>全局导入一次样式即可。组件默认使用中文与 32px 单行控件基准，需要切换主题、语言或自定义变量时再包裹 <code>MtoneProvider</code>。</p>
      </section>
      <section id="css-reset">
        <h2>可选 CSS Reset</h2>
        <p>应用没有全局 reset 时，可以在入口显式导入一次。已有 Tailwind Preflight 或自有 reset 时，不需要再导入。组件样式不依赖这个入口。</p>
        <CodeBlock code={'import "@bixlab/mtone/reset.css"; // 可选\nimport "@bixlab/mtone/styles.css"; // 组件样式'} />
        <p>Reset 统一盒模型、清除 body 默认外边距，并让原生表单控件继承页面字体。默认字体依次为 <code>Inter, -apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif</code>，不会联网加载字体，也不修改标题、列表或焦点轮廓。</p>
        <p>组件默认使用同一套字体，不依赖 reset。要统一覆盖组件（包括弹出的菜单和选项）及 reset 的默认字体，请在 <code>:root</code> 上设置 <code>--mt-ui-font</code>；仅覆盖页面正文时，可以改 <code>html</code> 的 <code>font-family</code>。使用级联层时，请预先声明层顺序，例如 <code>@layer mtone-defaults, mtone-reset, components, utilities;</code>。</p>
      </section>
      <section id="ai-coding">
        <h2>配合 AI 编程</h2>
        <p>
          <a href={llmsHref} target="_blank" rel="noopener noreferrer">查看 llms.txt 索引</a>
          ，按组件查阅参考，或将
          <a href={llmsFullHref} target="_blank" rel="noopener noreferrer">完整参考 llms-full.txt</a>
          提供给 AI 编程工具。其中汇总了安装方式、组件导出、常用属性与示例。
        </p>
        <CodeBlock code={'先读取 node_modules/@bixlab/mtone/llms-full.txt 和 dist/index.d.ts。旧版本若没有 llms-full.txt，请读取该版本的 llms.txt。使用已安装版本的 mtone 组件实现一个设置页，导入 styles.css，复用组件，不猜测其他 UI 库的 API。最后执行类型检查并验证键盘交互。'} />
        <p>
          文档站跟随仓库最新主分支，可能比 npm 版本更新。请优先读取已安装包内的 <code>llms-full.txt</code> 和 <code>dist/index.d.ts</code>；没有 <code>llms-full.txt</code> 的旧版本可查看包内的 <code>llms.txt</code>。
        </p>
      </section>
      <section>
        <h2>包含范围</h2>
        <p>
          基于 Base UI、Lucide 图标与预编译样式提供常用交互组件。表格、树、上传等组件的具体能力边界详见各自组件页。
        </p>
        <M.Alert title="范围说明">
          主包不包含块编辑器（独立发布为 @bixlab/mtone-blockeditor）、后端接口或持久化存储；上传与表单提交需由应用接入自己的服务。
        </M.Alert>
      </section>
    </>
  );
}
function Theme() {
  return (
    <>
      <div className="eyebrow">THEMING & STYLES</div>
      <h1>主题与样式</h1>
      <p className="lead">
        通过 Provider、主题预设与语义 CSS 变量统一调整外观，无需逐个覆盖组件样式。
      </p>
      <section>
        <h2>明暗模式与主题变量</h2>
        <CodeBlock
          code={
            '<MtoneProvider\n  locale="zh"\n  theme="system"\n  tokens={{ "--mt-primary": "#466751", "--mt-radius": "6px" }}\n>\n  <main style={{ background: "var(--mt-bg)" }}>\n    <Button>保存</Button>\n  </main>\n</MtoneProvider>'
          }
        />
        <p>
          <code>theme</code> 支持 <code>light</code>、<code>dark</code> 与 <code>system</code>（实时跟随系统设置）；未指定时默认浅色。
          <code>themePreset</code> 决定配色与圆角间距，默认采用「澄蓝」，也可切回「原调」、启用 Quiet UI 或传入自定义预设。
          弹窗、下拉菜单等浮层会自动继承所属作用域的主题。Provider 本身不填充页面背景，可在应用容器上使用 <code>background: var(--mt-bg)</code>。
        </p>
        <p>
          所有单行控件默认采用统一的 32px 基准高度，可按需使用组件自身的 <code>size</code> 变体或覆盖 CSS 变量。
        </p>
      </section>
      <ThemePlayground />
      <section>
        <h2>组件动效</h2>
        <p>侧栏选中高亮和弹层原地淡入淡出，Toast 入场轻移而退场只淡出。子菜单和 AI 面板按内容高度展开或收起；不支持内容高度插值的浏览器中，原生 AI 证据面板直接切换。快速切换时，浮层与遮罩从当前状态继续过渡；键盘操作和焦点不受影响。</p>
      </section>
      <section>
        <h2>同页混用明暗区域</h2>
        <p>使用 <code>MtoneScope</code> 为页面中的局部区域指定独立的明暗模式或预设。</p>
        <div className="theme-samples">
          {(["light", "dark"] as const).map((theme) => (
            <M.MtoneScope key={theme} theme={theme} className="theme-sample">
              <strong>{theme === "light" ? "浅色" : "深色"}</strong>
              <M.Button variant="solid">保存</M.Button>
              <M.Select
                label="显示选项"
                placeholder="选择一项"
                options={[{ value: "all", label: "全部内容" }, { value: "starred", label: "仅收藏" }]}
              />
            </M.MtoneScope>
          ))}
        </div>
        <CodeBlock code={'<MtoneScope theme="dark">\n  <Button variant="solid">保存</Button>\n</MtoneScope>'} />
      </section>
      <ThemeTokens />
      <p>需要为指示线或点缀元素直接选择色相？查看<a className="docs-inline-link" href={colorPresetsHref}>颜色预设</a>。</p>
      <section>
        <h2>样式边界与无障碍</h2>
        <ul className="notes">
          <li>组件样式不默认引入全局 CSS Reset；需要时由应用显式导入 <code>@bixlab/mtone/reset.css</code>。</li>
          <li>优先通过 <code>tokens</code> 或语义 CSS 变量定制样式，避免依赖不稳定的内部类名覆盖。</li>
          <li>控件高度请用 <code>--mt-control-height-sm/md/lg</code>。旧的 <code>--mt-height</code> 和 DatePicker 的 <code>--mt-height-sm/lg</code> 仅保留显式覆盖兼容；新样式请迁移到语义名称。</li>
          <li>页面主体上下默认各 12px。设置 <code>--mt-layout-content-padding-block</code> 可调整 AdminLayout.Content、AppLayout.Content 默认样式与有边框 PageLayout 的正文；左右边距不受影响。</li>
          <li>浮层默认 <code>z-index</code> 位于 1200–1300 区间，请与应用自身层级协调。</li>
          <li>纯图标按钮请提供 <code>aria-label</code>，输入框提供可见或无障碍标签，并保留键盘焦点样式。</li>
        </ul>
      </section>
    </>
  );
}
export function DocsApp() {
  return <M.ShortcutsProvider><DocsBody /></M.ShortcutsProvider>;
}

function DocsBody() {
  const preference = useThemePreference();
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  const [query, setQuery] = useState("");
  const [mobile, setMobile] = useState(false);
  const sidebarScrollRef = useRef<HTMLDivElement>(null);
  const sidebarAlignmentHash = useRef<string | null>(window.location.hash);
  const results = searchDocs(query).filter((doc) => query.trim() || !doc.sidebarParent);
  useLayoutEffect(() => {
    // Align on initial load or after Spotlight, not on ordinary sidebar navigation.
    const align = sidebarAlignmentHash.current === window.location.hash;
    sidebarAlignmentHash.current = null;
    const sidebar = sidebarScrollRef.current;
    if (!align || route.kind !== "component" || !sidebar) return;
    const current = sidebar.querySelector('nav a[aria-current="page"]');
    if (!current) return;
    const row = current.getBoundingClientRect();
    const viewportTop = sidebar.getBoundingClientRect().top + sidebar.clientTop;
    // Move only this scrollport; scrollIntoView can also move the main page.
    sidebar.scrollTop += row.top + row.height / 2 - viewportTop - sidebar.clientHeight / 2;
  }, [route]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobile(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  useEffect(() => {
    const change = () => {
      const nextRoute = parseRoute(window.location.hash);
      setRoute(nextRoute);
      setMobile(false);
      setQuery("");
      if (!("section" in nextRoute) || !nextRoute.section) window.scrollTo?.(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = `${route.kind === "component" ? route.name : route.kind === "gallery" ? "组件总览" : route.kind === "showcase" ? "应用示例" : route.kind === "start" ? "快速开始" : route.kind === "theme" ? "主题与样式" : route.kind === "design-language" ? "设计语言" : route.kind === "color-presets" ? "颜色预设" : "页面未找到"} · mtone`;
  }, [route]);
  useEffect(() => {
    if (route.kind === "component" && route.section) {
      if (route.name === "Typography" && isTypographySection(route.section)) focusTypographySection(route.section);
      else focusDocSection(route.section);
    } else if (route.kind === "design-language") {
      if (route.section) focusDocSection(`design-language-${route.section}`);
      else document.getElementById("design-language-title")?.focus({ preventScroll: true });
    } else if (route.kind === "color-presets") {
      document.getElementById(colorPresetsHeading)?.focus({ preventScroll: true });
    }
  }, [route]);
  if (route.kind === "showcase") return <ShowcasePage preference={preference} />;
  const doc =
    route.kind === "component"
      ? componentDocs.find((d) => d.name === route.name)
      : undefined;
  return (
    <M.MtoneProvider theme={preference.theme}>
      <M.ToastProvider>
        <a
          className="skip-link"
          href="#main-content"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("main-content")?.focus();
          }}
        >
          跳到主要内容
        </a>
        <header className="topbar">
          <a href="#/gallery" className="brand">
            <span className="brand-mark">m</span> mtone <small>{packageInfo.version}</small>
          </a>
          <div className="top-actions">
            <M.Spotlight
              title="搜索组件"
              placeholder="按名称、分类或描述搜索组件…"
              nothingFound="没有匹配的组件，试试其他关键词。"
              limit={componentDocs.length + 1}
              actions={[{
                id: "design-language",
                label: "设计语言",
                description: "文字层级、语义颜色、组件边界与可访问性。",
                group: "文档",
                onSelect: () => { window.location.hash = designLanguageHref; },
              }, ...groups.flatMap((group) =>
                componentDocs.filter((item) => item.category === group).map((item) => ({
                  id: item.name,
                  label: item.name,
                  description: item.description,
                  keywords: item.category,
                  group,
                  onSelect: () => {
                    setMobile(false);
                    const href = componentDocHref(item.name);
                    const nextRoute = parseRoute(href);
                    if (nextRoute.kind === "component" &&
                      (route.kind !== "component" || route.name !== nextRoute.name)) {
                      sidebarAlignmentHash.current = href;
                    }
                    window.location.hash = href;
                  },
                })),
              )]}
              filter={(value, action) =>
                `${action.label} ${action.group} ${action.description}`.toLowerCase().includes(value.trim().toLowerCase())
              }
              onOpenChange={(open) => { if (open) setMobile(false); }}
              trigger={
                <button className="docs-search-trigger" aria-label="搜索组件" aria-keyshortcuts="Control+k Meta+k">
                  <Search size={15} aria-hidden="true" />
                  <span className="docs-search-label">搜索组件…</span>
                  <kbd aria-hidden="true">Ctrl / ⌘ K</kbd>
                </button>
              }
            />
            <ThemeSelect {...preference} />
            <a
              href="https://github.com/xingjianxu/mtone"
              className="docs-repo-link"
              aria-label="GitHub"
              target="_blank"
              rel="noreferrer"
            >
              <span>GitHub</span> <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <button
              className="mobile-menu"
              aria-label={mobile ? "关闭导航" : "打开导航"}
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </header>
        {mobile && (
          <button
            className="nav-backdrop"
            aria-label="关闭导航"
            onClick={() => setMobile(false)}
          />
        )}
        <aside className={`docs-sidebar ${mobile ? "is-open" : ""}`}>
          <M.ScrollLayout
            className="docs-sidebar-layout"
            bordered={false}
            divider={{ header: false, footer: true }}
            contentProps={{ ref: sidebarScrollRef, className: "docs-sidebar-scrollport" }}
            footer={<div className="sidebar-foot">BASE UI · TAILWIND · LUCIDE</div>}
          >
            <nav
              aria-label="文档导航"
              onClick={(event) => {
                if ((event.target as HTMLElement).closest("a")) setMobile(false);
              }}
            >
              <M.NavGroup label="开始使用">
                <M.NavItem
                  href="#/start"
                  active={route.kind === "start"}
                  icon={<BookOpen size={15} aria-hidden="true" />}
                >
                  快速开始
                </M.NavItem>
                <M.NavItem
                  href="#/gallery"
                  active={route.kind === "gallery"}
                  icon={<Layers size={15} aria-hidden="true" />}
                >
                  组件总览
                </M.NavItem>
                <M.NavItem href="./showcase.html" target="_blank" rel="noopener noreferrer" icon={<Layers size={15} aria-hidden="true" />}>
                  应用示例
                </M.NavItem>
                <M.NavItem
                  href="#/theme"
                  active={route.kind === "theme"}
                >
                  主题与样式
                </M.NavItem>
                <M.NavItem href={designLanguageHref} active={route.kind === "design-language"}>设计语言</M.NavItem>
                <M.NavItem href={colorPresetsHref} active={route.kind === "color-presets"}>
                  颜色预设
                </M.NavItem>
                <M.NavItem href={llmsHref} target="_blank" rel="noopener noreferrer">llms.txt</M.NavItem>
              </M.NavGroup>
              {sidebarGroups.map(({ label, members }) => (
                <M.NavGroup key={label} label={label}>
                  {members.map((docItem) => (
                    <M.NavItem
                      key={docItem.name}
                      href={componentDocHref(docItem.name)}
                      active={doc?.name === docItem.name || doc?.sidebarParent === docItem.name}
                    >
                      {docItem.name}
                    </M.NavItem>
                  ))}
                </M.NavGroup>
              ))}
            </nav>
          </M.ScrollLayout>
        </aside>
        <div className={`content-layout ${doc ? "component-content-layout" : ""}`}>
          <main id="main-content" tabIndex={-1}>
            {route.kind === "gallery" ? (
              <>
                <div className="eyebrow">COMPONENT GALLERY</div>
                <h1>组件总览</h1>
                <p className="lead">
                  按分类浏览全部组件，进入任意组件页即可通过交互工具栏试调参数、查看代码与 API。
                </p>
                <div className="intro-actions">
                  <a className="primary-link" href="#/start">
                    快速开始 <ArrowRight size={15} />
                  </a>
                  <a href="./showcase.html" target="_blank" rel="noopener noreferrer">查看应用示例 <ArrowRight size={15} /></a>
                  <span>
                    共 {componentDocs.length} 个组件与子组件
                  </span>
                </div>
                <div className="gallery-filter">
                  <Search size={16} />
                  <input
                    aria-label="筛选组件总览"
                    placeholder="按名称或描述筛选组件"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                {results.length === 0 && (
                  <M.Empty
                    title="没有匹配的组件"
                    description="试试其他名称或清除搜索条件。"
                  />
                )}
                {groups.map((g) => {
                  const entries = results.filter((d) => d.category === g);
                  return (
                    entries.length > 0 && (
                      <section key={g}>
                        <h2>
                          {g}
                          <span className="section-count">
                            {entries.length}
                          </span>
                        </h2>
                        <div className="gallery-grid">
                          {entries.map((d) => (
                            <article className="gallery-card" key={d.name}>
                              <div className="gallery-preview">
                                <ComponentExample name={d.name} compact />
                              </div>
                              <a
                                className="gallery-card-title"
                                href={componentDocHref(d.name)}
                              >
                                <strong>{d.name}</strong>
                                <ArrowUpRight size={15} />
                              </a>
                              <p>{d.description}</p>
                            </article>
                          ))}
                        </div>
                      </section>
                    )
                  );
                })}
              </>

            ) : doc ? (
              <ComponentPage key={doc.name} doc={doc} section={route.kind === "component" ? route.section : undefined} />
            ) : route.kind === "start" ? (
              <Start />
            ) : route.kind === "theme" ? (
              <Theme />
            ) : route.kind === "design-language" ? (
              <DesignLanguage />
            ) : route.kind === "color-presets" ? (
              <ColorPresets />
            ) : (
              <>
                <h1>页面未找到</h1>
                <p>这个组件或文档路径不存在。</p>
                <a href="#/gallery">返回组件总览</a>
              </>
            )}
            <footer className="docs-footer">
              mtone · 有样式的组件，无多余的噪音。
              <a href="https://github.com/xingjianxu/mtone/issues">
                反馈问题 ↗
              </a>
            </footer>
          </main>
        </div>
      </M.ToastProvider>
    </M.MtoneProvider>
  );
}
