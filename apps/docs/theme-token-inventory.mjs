import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";

const project = fileURLToPath(new URL("../../", import.meta.url));
const entries = ["packages/mtone/src", "packages/mtone-blockeditor/src"];
// Migration-only inputs are kept out of the active token reference.
// Public stock roles can be used directly by apps even when no component reads them.
const appThemeRoles = new Set(["--mt-text", "--mt-fg-secondary", "--mt-fg-disabled"]);
const deprecatedHeightAliases = new Set(["--mt-height", "--mt-height-sm", "--mt-height-lg"]);
const scaleNames = /^(--mt-accent-(?!neutral$)[a-z]+)$/;

// These are derived sizing, direction and paint values set by the components,
// not inherited theme inputs. Prefer the corresponding component props.
const implementation = /^(--mt-(?:audio-progress|avatar-size(?:-[a-z]+)?|badge-(?:bg|ink|offset-(?:block|inline))|beam-.+|blockquote-(?:color|icon-size)|carousel-(?:duration|easing|shift-[xy]|x-direction)|card-group-.+|code-token-(?:light|dark)|container-(?:max-width|padding-inline)|drawer-(?:layer|push|size)|input-height|loading-overlay-(?:blur|color|opacity)|marquee-.+|page-layout-max-width|ribbon-offset|select-popup-search-width|swatch(?:-ink)?|tag-color|tabs-(?:gap|indicator-color)|timeline-(?:color|time-width)|toast-(?:limit|offset|total)|layout-sider-(?:collapsed-)?width|app-layout-sidebar-width))$/;

// Preserve nested fallbacks (and commas in rgb(), calc(), or font lists).
function variableUses(value) {
  const result = [];
  for (const match of value.matchAll(/var\(\s*(--mt-[a-z0-9-]+)\s*([,)])/g)) {
    let fallback = "";
    if (match[2] === ",") {
      const start = match.index + match[0].length;
      let depth = 1, quote = "", i = start;
      for (; i < value.length && depth; i++) {
        const c = value[i];
        if (quote) {
          if (c === "\\") i++;
          else if (c === quote) quote = "";
        } else if (c === "'" || c === '"') quote = c;
        else if (c === "(") depth++;
        else if (c === ")") depth--;
      }
      if (!depth) fallback = value.slice(start, i - 1).trim();
    }
    result.push([match[1], fallback]);
  }
  return result;
}

const compact = (value) => value.replace(/\s+/g, " ").trim();
export function buildThemeTokenReference(root = project) {
  const uses = new Map(), declared = new Map();
  const record = (name, fallback, component, property) => {
    if (implementation.test(name) || scaleNames.test(name) || deprecatedHeightAliases.has(name)) return;
    const item = uses.get(name) ?? { fallbacks: new Set(), scopes: new Set(), properties: new Set() };
    if (fallback) item.fallbacks.add(compact(fallback));
    if (component) item.scopes.add(component);
    if (property && !property.startsWith("--")) item.properties.add(property);
    uses.set(name, item);
  };

  for (const entry of entries) {
    const editor = entry.includes("blockeditor");
    const dir = join(root, entry);
    for (const file of readdirSync(dir).sort()) {
      if (!/\.(css|tsx?)$/.test(file) || file.includes(".generated.")) continue;
      const source = readFileSync(join(dir, file), "utf8");
      const component = editor ? "BlockEditor" : basename(file).replace(/\.(?:css|tsx?)$/, "");
      if (!file.endsWith(".css")) {
        for (const [name, fallback] of variableUses(source)) record(name, fallback, component, "");
        continue;
      }
      postcss.parse(source, { from: file }).walkDecls((d) => {
        const shared = file === "theme.css" || file === "ui-font.css";
        if (/^--mt-[a-z0-9-]+$/.test(d.prop)) {
          const selector = d.parent?.selector ?? "";
          const mode = selector.includes('data-mt-theme="dark"') || d.parent?.parent?.params?.includes("dark") ? "深色"
            : selector.includes('data-mt-theme="light"') ? "浅色" : "";
          const preset = selector.includes('data-mt-theme-preset="quiet"') && selector.includes('data-mt-theme-preset="azure"') ? "澄蓝 / Quiet" : selector.includes('data-mt-theme-preset="quiet"') && !selector.includes(":not(") ? "Quiet" : selector.includes('data-mt-theme-preset="azure"') ? "澄蓝" : "";
          const context = shared ? [preset, mode].filter(Boolean).join(" · ") : "组件内";
          const set = declared.get(d.prop) ?? new Map();
          const value = compact(d.value);
          const labels = set.get(value) ?? new Set();
          if (context) labels.add(context);
          set.set(value, labels);
          declared.set(d.prop, set);
          if (shared && appThemeRoles.has(d.prop)) record(d.prop);
        }

        // For the aggregate sheet, keep the nearest component selector instead
        // of labeling unrelated modules merely "styles".
        const aggregateScope = d.parent?.selector?.match(/\.mt-([a-z0-9-]+)/)?.[1] ?? "基础组件";
        for (const [name, fallback] of variableUses(d.value)) {
          record(name, fallback, shared ? undefined : file === "styles.css" && !editor ? aggregateScope : component, d.prop);
        }
      });
    }
  }

  return [...uses].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([name, item]) => {
    const authored = [...(declared.get(name) ?? [])].map(([value, labels]) => [value, [...labels].join(" / ")]);
    return [name, authored, [...item.fallbacks], [...item.scopes], [...item.properties]];
  });
}

export function renderThemeTokenReference(rows) {
  return "// Generated by node apps/docs/theme-token-inventory.mjs. Do not edit.\n" +
    "export type ThemeTokenRow = readonly [name: string, defaults: readonly (readonly [string, string])[], fallbacks: readonly string[], scopes: readonly string[], properties: readonly string[]];\n" +
    "export const themeTokenReference: readonly ThemeTokenRow[] = [\n" +
    rows.map((row) => "  " + JSON.stringify(row) + ",").join("\n") + "\n];\n";
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rows = buildThemeTokenReference();
  const destination = new URL("./theme-token-reference.generated.ts", import.meta.url);
  const content = renderThemeTokenReference(rows);
  if (process.argv.includes("--check")) {
    if (readFileSync(destination, "utf8") !== content) {
      throw new Error("Theme variable reference is outdated. Run node apps/docs/theme-token-inventory.mjs.");
    }
  } else {
    writeFileSync(destination, content);
    console.log(`Generated ${rows.length} public theme variable entries`);
  }
}
