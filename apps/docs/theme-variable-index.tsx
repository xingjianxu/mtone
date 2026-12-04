import React, { useState } from "react";
import { themeTokenReference, type ThemeTokenRow } from "./theme-token-reference.generated";

const groups = [
  ["布局、导航与滚动", /^--mt-(?:app-layout|layout|page-layout|nav|panel|tabs|toolbar|spotlight|affix|divider)-/],
  ["字体与控件", /^--mt-(?:ui-font$|font-|control-|block-editor-|height(?:-|$)|inline-height-|icon-size-|button-|action-|option-|switch-|toggle-|input-|radius$|mark-)/],
  ["提示、反馈与浮层", /^--mt-(?:alert|dialog|modal|overlay|shadow|toast|status|result|progress|spin|tooltip|field|error|warning|danger|success)-|^--mt-(?:warning|danger|success)$/],
  ["卡片、头像与标记", /^--mt-(?:card|check-card|avatar|badge|timeline|rate)-/],
  ["表格、列表与选项", /^--mt-(?:calendar|select|data|table|list|choice|drop-target|mentions)-/],
  ["媒体与动效", /^--mt-(?:audio|media|image|carousel|motion)-/],
  ["共享颜色与其他", /.*/],
] as const;

const scopeLabels: Record<string, string> = {
  "app-layout": "AppLayout",
  "page-layout": "PageLayout",
  layout: "AdminLayout / Topbar",
  reset: "可选 CSS Reset",
  btn: "Button",
  "button-group": "ButtonGroup",
  "nav-item": "导航",
  "nav-item-row": "导航",
  interactive: "交互控件",
  scope: "组件主题作用域",
  data: "Table / DataTable",
  "data-list": "DataList",
  "tag-select": "TagToggleGroup",
};

function scopeName(scope: string) {
  return scopeLabels[scope] ?? scope.replace(/(^|-)([a-z])/g, (_, _dash, letter) => letter.toUpperCase());
}

function groupFor(name: string) {
  return groups.find(([, pattern]) => pattern.test(name))?.[0];
}

function ReferenceTable({ name, rows }: { name: string; rows: readonly ThemeTokenRow[] }) {
  return (
    <div className="props-scroll">
      <table className="props-table theme-variable-table" aria-label={name}>
        <thead>
          <tr>
            <th scope="col">变量</th>
            <th scope="col">内置值与回退</th>
            <th scope="col">使用范围</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([token, defaults, fallbacks, scopes, properties]) => (
            <tr key={token}>
              <td><code>{token}</code></td>
              <td>
                {defaults.length === 0 && fallbacks.length === 0 && "随组件状态或主题而定"}
                {defaults.map(([value, context]) => (
                  <div key={value}>
                    {context && <small>{context}：</small>}<code>{value}</code>
                  </div>
                ))}
                {fallbacks.filter((value) => !defaults.some(([authored]) => authored === value)).map((value) => (
                  <div key={value}><small>回退：</small><code>{value}</code></div>
                ))}
              </td>
              <td>
                {scopes.length ? [...new Set(scopes.map(scopeName))].join("、") : "共享主题；用于其他语义变量的回退"}
                {properties.length > 0 && <small>{properties.join("、")}</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ThemeVariableIndex() {
  const [query, setQuery] = useState("");
  const keywords = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = keywords.length === 0 ? themeTokenReference : themeTokenReference.filter((row) =>
    keywords.every((keyword) => [
      row[0], groupFor(row[0]), ...row[3].map(scopeName), ...row[4],
    ].join(" ").toLowerCase().includes(keyword)),
  );

  return (
    <section aria-labelledby="theme-variable-index-heading">
      <h2 id="theme-variable-index-heading">语义变量索引</h2>
      <p>
        按变量名、组件或用途分组查询。内置值可能随配色、深浅模式或组件尺寸而变化；
        「回退」表示未设该变量时组件使用的值。标为「组件内」的内置值应在组件自身覆盖，而非只设在祖先上。
      </p>
      <p>
        显式组件属性可能优先于 CSS 变量。固定像素值不作为主题接口；颜色预设和组件内部状态不列在本索引中。
      </p>
      <label className="theme-variable-search">
        <span>搜索语义变量</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="例如 layout-content、Timeline"
        />
      </label>
      <p role="status">显示 {matches.length} / {themeTokenReference.length} 个语义变量</p>
      {groups.map(([name]) => {
        const rows = matches.filter(([token]) => groupFor(token) === name);
        if (!rows.length) return null;
        return (
          <details key={name} className="theme-token-advanced" open={keywords.length > 0 ? true : undefined}>
            <summary>{name}（{rows.length}）</summary>
            <ReferenceTable name={name} rows={rows} />
          </details>
        );
      })}
    </section>
  );
}
