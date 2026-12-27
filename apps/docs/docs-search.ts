import { apiSectionId, componentSectionHref } from "./doc-section";
import { docsIndex, type DocIndexEntry } from "./docs-index";
import { exampleIndex } from "./examples-index";
import { isTypographySection } from "./typography-navigation";

const guides = [
  ["快速开始", "#/start", "安装主包，导入组件样式 styles.css。"],
  ["可选 CSS Reset", "#/start?section=css-reset", "全局重置 reset.css 与字体。"],
  ["配合 AI 编程", "#/start?section=ai-coding", "已安装版本、llms.txt 与 llms-full.txt。"],
  ["安装块编辑器", "#/start?section=editor", "独立包 @bixlab/mtone-blockeditor。"],
  ["主题与样式", "#/theme", "主题预设、变量、明暗模式与局部作用域。"],
  ["颜色预设", "#/theme/color-presets", "可复用色相与主题颜色。"],
  ["设计语言", "#/design-language", "文字层级、语义颜色、组件边界与可访问性。"],
  ["应用示例", "#/showcase", "体验使用内存数据的知识库。"],
] as const;

export type SearchResult = { label: string; description: string; href: string; group: string };
type Match = SearchResult & { score: number };

function scoreName(name: string, q: string) {
  const lower = name.toLowerCase();
  return lower === q ? 0 : lower.startsWith(q) ? 1 : lower.includes(q) ? 3 : 4;
}

function componentMatches(q: string) {
  return docsIndex
    .flatMap((item) => {
      const score = scoreName(item.name, q);
      if (score === 4 && !`${item.category} ${item.description}`.toLowerCase().includes(q)) return [];
      return [{ item, score }];
    })
    .sort((a, b) => a.score - b.score);
}

export function searchComponents(query: string) {
  return componentMatches(query.trim().toLowerCase()).map(({ item }) => item);
}

export function apiHref(item: DocIndexEntry) {
  const owner = item.sidebarParent ?? (isTypographySection(item.name) ? "Typography" : item.name);
  return componentSectionHref(owner, owner === item.name ? "props" : apiSectionId(item.name));
}

export function searchSite(query: string): SearchResult[] {
  const q = query.trim().toLowerCase();
  const matches: Match[] = componentMatches(q).map(({ item, score }) => ({
    group: item.category,
    label: item.name,
    description: item.description,
    href: item.href,
    score,
  }));
  for (const [label, href, description] of guides) {
    if (`${label} ${description}`.toLowerCase().includes(q))
      matches.push({ group: "文档", label, href, description, score: scoreName(label, q) });
  }
  if (!q) return matches;

  const examples: Match[] = [];
  for (const { owner, title, href } of exampleIndex) {
    if (q === owner.toLowerCase()) continue;
    const qualified = `${owner}.${title.split(" ")[0]}`;
    if (![title, qualified, `${owner} ${title}`].some((text) => text.toLowerCase().includes(q))) continue;
    const label = title.startsWith(owner) ? title : `${owner} · ${title}`;
    examples.push({ group: "示例", label, href, description: "跳到示例", score: 2 });
  }
  // Group common names like onValueChange by component. Never emit a separate
  // action for every row of a large API table.
  const api: Match[] = [];
  for (const item of docsIndex) {
    const names = item.propNames.filter((name) => name.toLowerCase().includes(q));
    if (names.length || q === `${item.name.toLowerCase()} api`) {
      api.push({
        group: "API",
        label: `${item.name} API`,
        href: apiHref(item),
        score: 2,
        description: names.length ? names.slice(0, 3).join("、") : "属性、类型与默认值",
      });
    }
  }
  const seen = new Set<string>();
  return [...matches, ...examples.slice(0, 12), ...api.slice(0, 12)]
    .sort((a, b) => a.score - b.score)
    .filter(({ href }) => {
      if (seen.has(href)) return false;
      seen.add(href);
      return true;
    });
}
