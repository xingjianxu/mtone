import type { PageProps } from "./component-page";
import packageInfo from "../../packages/mtone/package.json";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Search, Menu, X, ArrowUpRight, ArrowRight, Layers, BookOpen } from "lucide-react";
import * as M from "../../packages/mtone/src";
import { docsIndex } from "./docs-index";
import { groups, entriesByName, pageCount, sidebarGroups } from "./docs-groups";
import { searchComponents } from "./docs-search";
import { DocsSpotlight } from "./docs-spotlight";
import { parseRoute } from "./docs-routes";
import { focusDocSection } from "./doc-section";
import { fullLlmsPath, globalLlmsPath } from "./llms-reference";
import { ShowcasePage } from "./showcase-page";
import { ThemeSelect, useThemePreference } from "./theme-preference";
import { ThemePlayground } from "./theme-playground";
import { CodeBlock } from "./code-block";
import { ColorPresets, colorPresetsHeading, colorPresetsHref } from "./color-presets";
import { ThemeTokens } from "./theme-tokens";
import { DesignLanguage, designLanguageHref } from "./design-language";
const llmsHref = import.meta.env.BASE_URL + globalLlmsPath;
const llmsFullHref = import.meta.env.BASE_URL + fullLlmsPath;

function Start() {
  return (
    <>
      <div className="eyebrow">GETTING STARTED</div>
      <h1 tabIndex={-1}>快速开始</h1>
      <p className="lead">
        安装主包后，在应用入口导入一次样式即可使用。需要块编辑器时，再安装独立包 @bixlab/mtone-blockeditor。
      </p>
      <section>
        <h2>安装</h2>
        <p>
          主包 {packageInfo.version} 面向 React 与 ReactDOM {packageInfo.peerDependencies.react}，提供 ESM 与
          TypeScript 类型。文档站跟随 master，可能领先于 npm，请核对本地安装的版本。
        </p>
        <CodeBlock code={"npm install @bixlab/mtone"} />
      </section>
      <section>
        <h2>引入样式与组件</h2>
        <CodeBlock
          code={
            'import { Button } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function App() {\n  return <Button onClick={() => console.log("create")}>新建文档</Button>;\n}'
          }
        />
      </section>
      <section id="provider" tabIndex={-1}>
        <h2>按需设置主题与语言</h2>
        <CodeBlock
          code={
            'import { Button, MtoneProvider } from "@bixlab/mtone";\nimport "@bixlab/mtone/styles.css";\n\nexport default function App() {\n  return (\n    <MtoneProvider locale="zh" theme="system" tokens={{ "--mt-radius": "6px" }}>\n      <Button onClick={() => console.log("create")}>新建文档</Button>\n    </MtoneProvider>\n  );\n}'
          }
        />
        <p>
          全局导入一次样式即可。组件默认使用中文与 32px 单行控件基准，需要切换主题、语言或自定义变量时再包裹{" "}
          <code>MtoneProvider</code>。
        </p>
      </section>
      <section id="editor" tabIndex={-1}>
        <h2>可选块编辑器</h2>
        <p>
          独立包有自己的版本和样式。先引入主包样式，再引入编辑器样式。查看
          <a className="docs-inline-link" href="#/components/BlockEditor">
            初始化与保存示例
          </a>
          。
        </p>
        <CodeBlock code="npm install @bixlab/mtone-blockeditor" />
        <CodeBlock
          code={'import "@bixlab/mtone/styles.css";\nimport "@bixlab/mtone-blockeditor/styles.css";'}
        />
      </section>
      <section id="css-reset" tabIndex={-1}>
        <h2>可选 CSS Reset</h2>
        <p>
          应用没有全局 reset 时，可以在入口显式导入一次。已有 Tailwind Preflight 或自有 reset
          时，不需要再导入。组件样式不依赖这个入口。
        </p>
        <CodeBlock
          code={'import "@bixlab/mtone/reset.css"; // 可选\nimport "@bixlab/mtone/styles.css"; // 组件样式'}
        />
        <p>
          Reset 统一盒模型、清除 body 默认外边距，并让原生表单控件继承页面字体。默认字体依次为{" "}
          <code>
            Inter, -apple-system, BlinkMacSystemFont, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif
          </code>
          ，不会联网加载字体，也不修改标题、列表或焦点轮廓。
        </p>
        <p>
          组件默认使用同一套字体，不依赖 reset。要统一覆盖组件（包括弹出的菜单和选项）及 reset 的默认字体，请在{" "}
          <code>:root</code> 上设置 <code>--mt-ui-font</code>；仅覆盖页面正文时，可以改 <code>html</code> 的{" "}
          <code>font-family</code>。使用级联层时，请预先声明层顺序，例如{" "}
          <code>@layer mtone-defaults, mtone-reset, components, utilities;</code>。
        </p>
      </section>
      <section id="ai-coding" tabIndex={-1}>
        <h2>配合 AI 编程</h2>
        <p>
          <a href={llmsHref} target="_blank" rel="noopener noreferrer">
            查看 llms.txt 索引
          </a>
          ，按组件查阅参考，或将
          <a href={llmsFullHref} target="_blank" rel="noopener noreferrer">
            完整参考 llms-full.txt
          </a>
          提供给 AI 编程工具。其中汇总了安装方式、组件导出、常用属性与示例。
        </p>
        <CodeBlock
          code={
            "先读取 node_modules/@bixlab/mtone/llms-full.txt 和 dist/index.d.ts。旧版本若没有 llms-full.txt，请读取该版本的 llms.txt。使用已安装版本的 mtone 组件实现一个设置页，导入 styles.css，复用组件，不猜测其他 UI 库的 API。最后执行类型检查并验证键盘交互。"
          }
        />
        <p>
          文档站跟随仓库最新主分支，可能比 npm 版本更新。请优先读取已安装包内的 <code>llms-full.txt</code> 和{" "}
          <code>dist/index.d.ts</code>；没有 <code>llms-full.txt</code> 的旧版本可查看包内的{" "}
          <code>llms.txt</code>。
        </p>
      </section>
      <section>
        <h2>包含范围</h2>
        <p>
          基于 Base UI、Lucide
          图标与预编译样式提供常用交互组件。表格、树、上传等组件的具体能力边界详见各自组件页。
        </p>
        <M.Alert title="范围说明">
          主包不包含块编辑器（独立发布为
          @bixlab/mtone-blockeditor）、后端接口或持久化存储；上传与表单提交需由应用接入自己的服务。
        </M.Alert>
      </section>
    </>
  );
}
function Theme() {
  return (
    <>
      <div className="eyebrow">THEMING & STYLES</div>
      <h1 tabIndex={-1}>主题与样式</h1>
      <p className="lead">通过 Provider、主题预设与语义 CSS 变量统一调整外观，无需逐个覆盖组件样式。</p>
      <section>
        <h2>明暗模式与主题变量</h2>
        <CodeBlock
          code={
            '<MtoneProvider\n  locale="zh"\n  theme="system"\n  tokens={{ "--mt-primary": "#466751", "--mt-radius": "6px" }}\n>\n  <main style={{ background: "var(--mt-bg)" }}>\n    <Button>保存</Button>\n  </main>\n</MtoneProvider>'
          }
        />
        <p>
          <code>theme</code> 支持 <code>light</code>、<code>dark</code> 与 <code>system</code>
          （实时跟随系统设置）；未指定时默认浅色。
          <code>themePreset</code> 决定配色与圆角间距，默认采用「澄蓝」，也可切回「原调」或传入自定义预设。
          弹窗、下拉菜单等浮层会自动继承所属作用域的主题。Provider 本身不填充页面背景，可在应用容器上使用{" "}
          <code>background: var(--mt-bg)</code>。
        </p>
        <p>
          所有单行控件默认采用统一的 32px 基准高度，可按需使用组件自身的 <code>size</code> 变体或覆盖 CSS 变量。
        </p>
      </section>
      <ThemePlayground />
      <section>
        <h2>组件动效</h2>
        <p>
          侧栏选中高亮和弹层原地淡入淡出，Toast 入场轻移而退场只淡出。子菜单和 AI
          面板按内容高度展开或收起；不支持内容高度插值的浏览器中，原生 AI
          证据面板直接切换。快速切换时，浮层与遮罩从当前状态继续过渡；键盘操作和焦点不受影响。
        </p>
      </section>
      <section>
        <h2>同页混用明暗区域</h2>
        <p>
          使用 <code>MtoneScope</code> 为页面中的局部区域指定独立的明暗模式或预设。
        </p>
        <div className="theme-samples">
          {(["light", "dark"] as const).map((theme) => (
            <M.MtoneScope key={theme} theme={theme} className="theme-sample">
              <strong>{theme === "light" ? "浅色" : "深色"}</strong>
              <M.Button variant="solid">保存</M.Button>
              <M.Select
                label="显示选项"
                placeholder="选择一项"
                options={[
                  { value: "all", label: "全部内容" },
                  { value: "starred", label: "仅收藏" },
                ]}
              />
            </M.MtoneScope>
          ))}
        </div>
        <CodeBlock code={'<MtoneScope theme="dark">\n  <Button variant="solid">保存</Button>\n</MtoneScope>'} />
      </section>
      <ThemeTokens />
      <p>
        需要为指示线或点缀元素直接选择色相？查看
        <a className="docs-inline-link" href={colorPresetsHref}>
          颜色预设
        </a>
        。
      </p>
      <section>
        <h2>样式边界与无障碍</h2>
        <ul className="notes">
          <li>
            组件样式不默认引入全局 CSS Reset；需要时由应用显式导入 <code>@bixlab/mtone/reset.css</code>。
          </li>
          <li>
            优先通过 <code>tokens</code> 或语义 CSS 变量定制样式，避免依赖不稳定的内部类名覆盖。
          </li>
          <li>
            控件高度请用 <code>--mt-control-height-sm/md/lg</code>。旧的 <code>--mt-height</code> 和 DatePicker
            的 <code>--mt-height-sm/lg</code> 仅保留显式覆盖兼容；新样式请迁移到语义名称。
          </li>
          <li>
            页面主体上下默认各 12px。设置 <code>--mt-layout-content-padding-block</code> 可调整
            AdminLayout.Content、AppLayout.Content 默认样式与有边框 PageLayout 的正文；左右边距不受影响。
          </li>
          <li>
            浮层默认 <code>z-index</code> 位于 1200–1300 区间，请与应用自身层级协调。
          </li>
          <li>
            纯图标按钮请提供 <code>aria-label</code>，输入框提供可见或无障碍标签，并保留键盘焦点样式。
          </li>
        </ul>
      </section>
    </>
  );
}
type Pages = {
  GalleryPreview: React.ComponentType<{ name: string }>;
  ComponentPage: React.ComponentType<PageProps>;
};

export function DocsShell(pages: Pages) {
  return (
    <M.ShortcutsProvider>
      <DocsBody {...pages} />
    </M.ShortcutsProvider>
  );
}

function DocsBody({ ComponentPage, GalleryPreview }: Pages) {
  const preference = useThemePreference();
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  const [query, setQuery] = useState("");
  const [mobile, setMobile] = useState(false);
  const sidebarScrollRef = useRef<HTMLDivElement>(null);
  const sidebarAlignmentHash = useRef<string | null>(window.location.hash);
  const menuRef = useRef<HTMLButtonElement>(null);
  const menuDestination = useRef("");
  const [focusTitle, setFocusTitle] = useState(false);
  const results = searchComponents(query).filter((doc) => query.trim() || !doc.sidebarParent);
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
  function dismissMenu() {
    setMobile(false);
    menuRef.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!mobile) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissMenu();
    };
    const desktop = window.matchMedia?.("(min-width: 761px)");
    const resize = () => {
      if (desktop?.matches) setMobile(false);
    };
    window.addEventListener("keydown", close);
    desktop?.addEventListener?.("change", resize);
    return () => {
      window.removeEventListener("keydown", close);
      desktop?.removeEventListener?.("change", resize);
    };
  }, [mobile]);
  useEffect(() => {
    const change = () => {
      const nextRoute = parseRoute(window.location.hash);
      setFocusTitle(menuDestination.current === window.location.hash);
      menuDestination.current = "";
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
    if (route.kind === "start" && route.section) {
      focusDocSection(route.section);
    } else if (route.kind === "design-language") {
      if (route.section) focusDocSection(`design-language-${route.section}`);
      else document.getElementById("design-language-title")?.focus({ preventScroll: true });
    } else if (route.kind === "color-presets") {
      document.getElementById(colorPresetsHeading)?.focus({ preventScroll: true });
    } else if (focusTitle && route.kind !== "component") {
      document.querySelector<HTMLElement>("#main-content > h1")?.focus({ preventScroll: true });
    }
  }, [route, focusTitle]);
  if (route.kind === "showcase") return <ShowcasePage preference={preference} />;
  const doc = route.kind === "component" ? entriesByName.get(route.name) : undefined;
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
            <DocsSpotlight
              onOpen={() => setMobile(false)}
              navigate={(href) => {
                const nextRoute = parseRoute(href);
                if (
                  nextRoute.kind === "component" &&
                  (route.kind !== "component" || route.name !== nextRoute.name)
                ) {
                  sidebarAlignmentHash.current = href;
                }
                window.location.hash = href;
              }}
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
              ref={menuRef}
              aria-controls="docs-sidebar"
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
          <button className="nav-backdrop" aria-label="关闭导航" tabIndex={-1} onClick={dismissMenu} />
        )}
        <aside id="docs-sidebar" className={`docs-sidebar ${mobile ? "is-open" : ""}`}>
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
                const link = (event.target as HTMLElement).closest("a");
                if (!link || !mobile) return;
                if (link.hash === window.location.hash || link.target === "_blank") dismissMenu();
                else if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                  menuDestination.current = link.hash;
                  setMobile(false);
                }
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
                <M.NavItem
                  href="./showcase.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<Layers size={15} aria-hidden="true" />}
                >
                  应用示例
                </M.NavItem>
                <M.NavItem href="#/theme" active={route.kind === "theme"}>
                  主题与样式
                </M.NavItem>
                <M.NavItem href={designLanguageHref} active={route.kind === "design-language"}>
                  设计语言
                </M.NavItem>
                <M.NavItem href={colorPresetsHref} active={route.kind === "color-presets"}>
                  颜色预设
                </M.NavItem>
                <M.NavItem href={llmsHref} target="_blank" rel="noopener noreferrer">
                  llms.txt
                </M.NavItem>
              </M.NavGroup>
              {sidebarGroups.map(({ label, members }) => (
                <M.NavGroup key={label} label={label}>
                  {members.map((docItem) => (
                    <M.NavItem
                      key={docItem.name}
                      href={docItem.href}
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
        <div inert={mobile} className={`content-layout ${doc ? "component-content-layout" : ""}`}>
          <main id="main-content" tabIndex={-1}>
            {route.kind === "gallery" ? (
              <>
                <div className="eyebrow">COMPONENT GALLERY</div>
                <h1 tabIndex={-1}>组件总览</h1>
                <p className="lead">按分类浏览组件。打开组件页，试用示例、复制代码或查阅 API。</p>
                <div className="intro-actions">
                  <a className="primary-link" href="#/start">
                    快速开始 <ArrowRight size={15} />
                  </a>
                  <a href="./showcase.html" target="_blank" rel="noopener noreferrer">
                    查看应用示例 <ArrowRight size={15} />
                  </a>
                  <span>
                    {pageCount} 个主页面，含 {docsIndex.length} 个组件与子组件条目
                  </span>
                </div>
                <div className="gallery-filter">
                  <Search size={16} />
                  <input
                    aria-label="筛选组件总览"
                    placeholder="按名称、分类或描述筛选组件"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                {results.length === 0 && (
                  <M.Empty title="没有匹配的组件" description="试试其他名称或清除搜索条件。" />
                )}
                {groups.map((g) => {
                  const entries = results.filter((d) => d.category === g);
                  return (
                    entries.length > 0 && (
                      <section key={g}>
                        <h2>
                          {g}
                          <span className="section-count">{entries.length}</span>
                        </h2>
                        <div className="gallery-grid">
                          {entries.map((d) => (
                            <article className="gallery-card" key={d.name}>
                              <div className="gallery-preview">
                                <React.Suspense fallback={null}>
                                  <GalleryPreview name={d.name} />
                                </React.Suspense>
                              </div>
                              <a className="gallery-card-title" href={d.href}>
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
              <React.Suspense fallback={<p role="status">正在加载 {doc.name} 示例…</p>}>
                <ComponentPage
                  key={doc.name}
                  name={doc.name}
                  focusTitle={focusTitle}
                  section={route.kind === "component" ? route.section : undefined}
                />
              </React.Suspense>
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
                <h1 tabIndex={-1}>页面未找到</h1>
                <p>这个组件或文档路径不存在。</p>
                <a href="#/gallery">返回组件总览</a>
              </>
            )}
            <footer className="docs-footer">
              mtone · 有样式的组件，无多余的噪音。
              <a href="https://github.com/xingjianxu/mtone/issues">反馈问题 ↗</a>
            </footer>
          </main>
        </div>
      </M.ToastProvider>
    </M.MtoneProvider>
  );
}
