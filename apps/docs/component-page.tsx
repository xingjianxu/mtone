import React, { useLayoutEffect, useMemo, useState } from "react";
import { Copy, Check } from "lucide-react";
import * as M from "../../packages/mtone/src";
import { componentDocs, type ComponentDoc } from "./catalog";
import { componentDocHref, nestedComponentDoc } from "./component-navigation";
import { componentLlmsPath } from "./llms-reference";
import { DemoPanel } from "./demo-panel";
import { ComponentChoices } from "./component-choices";
import {
  standaloneTypographySections,
  isTypographySection,
  typographySectionId,
} from "./typography-navigation";
import {
  apiSectionId,
  componentSectionHref,
  focusDocSection,
  type DocSection,
  type OutlineEntry,
} from "./doc-section";

function CopyControl({ name, copy }: { name: string; copy: () => Promise<void> }) {
  const [status, setStatus] = useState("");
  React.useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(""), 3500);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <span className="component-copy">
      <button
        type="button"
        className="component-copy-button"
        aria-label={name}
        onClick={async () => {
          setStatus("");
          try {
            await copy();
            setStatus("已复制");
          } catch {
            setStatus("复制失败，请手动复制");
          }
        }}
      >
        {status === "已复制" ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      </button>
      <span className="component-copy-status" role="status">
        {status}
      </span>
    </span>
  );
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
  return (
    <span className="component-reference">
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} llms.txt`}>
        llms.txt
      </a>
      <CopyControl name={`复制 ${name} llms.txt 内容`} copy={() => copyLlms(href)} />
    </span>
  );
}

function ImportLine({ code, name }: { code: string; name: string }) {
  return (
    <div className="component-import">
      <code>{code}</code>
      <CopyControl name="复制导入语句" copy={() => navigator.clipboard.writeText(code)} />
      <ComponentReference name={name} />
    </div>
  );
}
function DocDemo({ item, level, owner }: { item: DocSection; level: number; owner: string }) {
  const Heading = level === 2 ? "h2" : level === 3 ? "h3" : "h4";
  const nested = nestedComponentDoc(
    owner,
    item.id.startsWith("typography-")
      ? standaloneTypographySections.find(({ name }) => typographySectionId(name) === item.id)?.name
      : item.id,
  );
  return (
    <section
      className={
        item.id === "common-uses" || item.id.startsWith("common-uses-")
          ? "component-doc-section component-common-demos"
          : "component-doc-section"
      }
    >
      <Heading className={item.hideHeading ? "sr-only" : undefined} id={item.id} tabIndex={-1}>
        {item.title}
      </Heading>
      {nested && (
        <div className="component-reference-section">
          <a className="docs-inline-link" href={componentSectionHref(owner, apiSectionId(nested.name))}>
            查看 {nested.name} API
          </a>
          <ComponentReference name={nested.name} />
        </div>
      )}
      {item.note && <p>{item.note}</p>}
      {item.relatedLink && (
        <p>
          另见：
          <a className="docs-inline-link" href={item.relatedLink.href}>
            {item.relatedLink.label}
          </a>
          。
        </p>
      )}
      {item.Demo &&
        (item.ownsPanel ? (
          <item.Demo />
        ) : (
          <DemoPanel
            variant={item.playground ? "playground" : "standard"}
            surface={item.panelSurface}
            code={item.source}
            codeDependencies={item.sourceDependencies}
          >
            <item.Demo />
          </DemoPanel>
        ))}
      {item.children && <DocDemos items={item.children} level={level + 1} owner={owner} />}
    </section>
  );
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
      rows.push(
        <div className="component-doc-pair" key={item.id}>
          <DocDemo item={item} level={level} owner={owner} />
          <DocDemo item={next} level={level} owner={owner} />
        </div>,
      );
      index++;
    } else {
      rows.push(<DocDemo key={item.id} item={item} level={level} owner={owner} />);
    }
  }
  return <>{rows}</>;
}

const outlineOffset = () => (document.querySelector(".topbar")?.getBoundingClientRect().bottom ?? 68) + 32;

function hasDemoSection(sections: readonly DocSection[], target: string): boolean {
  return sections.some(({ id, children }) => id === target || (children && hasDemoSection(children, target)));
}

function outlineItems(entries: readonly OutlineEntry[], level = 2): M.TableOfContentsItem[] {
  return entries.flatMap(({ id, title, children, hideHeading }) =>
    hideHeading
      ? outlineItems(children ?? [], level)
      : [{ id, label: title, level }, ...outlineItems(children ?? [], level + 1)],
  );
}

function PropsTable({ doc }: { doc: ComponentDoc }) {
  const [query, setQuery] = useState("");
  const rows = doc.props.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));
  if (!doc.props.length) return <p>此组件无额外配置属性。</p>;
  return (
    <>
      {doc.props.length >= 8 && (
        <label className="props-filter">
          <input
            type="search"
            aria-label={`筛选 ${doc.name} 属性`}
            placeholder="按属性名筛选"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span role="status">
            {rows.length} / {doc.props.length}
          </span>
        </label>
      )}
      {rows.length ? (
        <div className="props-scroll">
          <table role="table" aria-label={`${doc.name} API`} className="props-table component-props">
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">
                  属性
                </th>
                <th role="columnheader" scope="col">
                  类型 / 默认值
                </th>
                <th role="columnheader" scope="col">
                  说明
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {rows.map((prop) => (
                <tr role="row" key={prop.name}>
                  <th role="rowheader" scope="row">
                    <code>{prop.name}</code>
                  </th>
                  <td role="cell">
                    <code>{prop.type}</code>
                    {prop.default !== undefined && <small>默认值　{prop.default}</small>}
                  </td>
                  <td role="cell">{prop.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>没有匹配的属性，清除筛选后可查看全部。</p>
      )}
    </>
  );
}

export type PageProps = { name: string; section?: string; focusTitle?: boolean };

export function ComponentPage({
  name,
  section,
  focusTitle,
  sections,
}: PageProps & { sections: readonly DocSection[] }) {
  const doc = componentDocs.find((item) => item.name === name)!;
  const apiChildren = useMemo(
    () =>
      name === "Typography"
        ? standaloneTypographySections
        : componentDocs
            .filter((item) => item.sidebarParent === name)
            .map((item) => ({ name: item.name, label: item.name })),
    [name],
  );

  const items = useMemo(
    () =>
      outlineItems([
        ...sections,
        {
          id: "props",
          title: "API",
          children: apiChildren.map(({ name }) => ({ id: apiSectionId(name), title: `${name} API` })),
        },
        ...(doc.notes.length ? [{ id: "notes", title: "使用注意" }] : []),
      ]),
    [sections, apiChildren, doc.notes.length],
  );
  const target =
    name === "Typography" && section && isTypographySection(section) ? typographySectionId(section) : section;
  const fallbackActiveId =
    target === "usage" && !items.some(({ id }) => id === target) ? sections[0]?.id : target;
  const unknownSection =
    fallbackActiveId &&
    !items.some(({ id }) => id === fallbackActiveId) &&
    !hasDemoSection(sections, fallbackActiveId);
  // Distinct legacy URLs can select different presets of the same demo.
  const requestedHash = typeof window !== "undefined" ? window.location.hash : "";
  useLayoutEffect(() => {
    if (unknownSection) focusDocSection("section-missing");
    else if (fallbackActiveId) focusDocSection(fallbackActiveId);
    else if (focusTitle)
      document.querySelector<HTMLElement>("#main-content > h1")?.focus({ preventScroll: true });
  }, [name, requestedHash, fallbackActiveId, unknownSection, focusTitle]);
  const reference =
    nestedComponentDoc(doc.name, section) ??
    componentDocs.find(
      (item) => apiSectionId(item.name) === section && apiChildren.some((child) => child.name === item.name),
    ) ??
    doc;
  const importCode = `import { ${reference.importNames.join(", ")} } from "${reference.packageName ?? "@bixlab/mtone"}";`;
  return (
    <>
      <h1 tabIndex={-1}>{doc.name}</h1>
      <p className="lead">{doc.description}</p>
      <ImportLine key={reference.name} code={importCode} name={reference.name} />
      <nav
        className="component-shortcuts"
        aria-label="页面快捷跳转"
        onClick={(event) => {
          if (
            !fallbackActiveId ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          if ((event.target as HTMLElement).closest("a")?.hash === window.location.hash)
            focusDocSection(fallbackActiveId);
        }}
      >
        {sections[0] && <a href={componentSectionHref(name, sections[0].id)}>示例</a>}
        <a href={componentSectionHref(name, "props")}>API</a>
        {doc.notes.length > 0 && <a href={componentSectionHref(name, "notes")}>使用注意</a>}
      </nav>
      {unknownSection && (
        <p role="status" tabIndex={-1} id="section-missing">
          找不到章节「{section}」。请从本页目录选择示例或 API。
        </p>
      )}
      <ComponentChoices name={name} />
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
            if (
              event.defaultPrevented ||
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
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
        <PropsTable doc={doc} />
      </section>
      {apiChildren.map(({ name, label }) => {
        const child = componentDocs.find((item) => item.name === name)!;
        return (
          <section key={name} id={apiSectionId(name)} tabIndex={-1} aria-label={`${name} 属性与接口`}>
            <h3>{label} · 属性与接口</h3>
            <a className="docs-inline-link" href={componentDocHref(name)}>
              返回 {name} 示例
            </a>
            <PropsTable doc={child} />
            {child.notes.length > 0 && (
              <ul className="notes">
                {child.notes.map((note, index) => (
                  <li key={index}>{note}</li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
      {doc.notes.length > 0 && (
        <section id="notes" tabIndex={-1}>
          <h2>使用注意</h2>
          <ul className="notes">
            {doc.notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </section>
      )}
      <a className="back-gallery" href="#/gallery">
        ← 返回组件总览
      </a>
    </>
  );
}
