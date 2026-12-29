import { readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";
const root = new URL("../", import.meta.url);
const args = process.argv.slice(2);
const checkBuilt = args.length === 1 && args[0] === "--check-built";
if (args.length && !checkBuilt) {
  throw new Error("Usage: node scripts/generate-llms.mjs [--check-built]");
}
const pkg = JSON.parse(readFileSync(new URL("packages/mtone/package.json", root), "utf8"));
async function loadDocsSource(path) {
  const source = readFileSync(new URL(path, root), "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
  return import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
}
const { componentDocs, componentDocGroups, familyDocHref } = await loadDocsSource("apps/docs/catalog.ts");
const { componentLlmsLines, componentLlmsPath, fullLlmsPath, globalLlmsPath } = await loadDocsSource("apps/docs/llms-reference.ts");
const site = "https://xingjianxu.github.io/mtone/";
const versionNotice = "This file describes this package checkout, not necessarily the latest published npm release. Package version: " + pkg.version + ".";
const lines = [
"# mtone",
"",
"> Ready-styled React UI library built on Base UI, Tailwind CSS and Lucide icons. Install one package, not individual copied components.",
"",
versionNotice + " Prefer the llms-full.txt and dist/index.d.ts bundled with your installed version over the live website, which follows master.",
"",
"## Setup",
"",
"- Package: " + pkg.name + " (ESM; React and ReactDOM " + pkg.peerDependencies.react + ").",
"- Install: npm install @bixlab/mtone",
'- Named imports: import { Button, MtoneProvider } from "@bixlab/mtone";',
'- Import precompiled CSS once: import "@bixlab/mtone/styles.css";',
'- Optional document reset: import "@bixlab/mtone/reset.css"; only if the app does not already load a reset or Preflight. Independently sets border-box, body margin 0, an Inter/system/CJK fallback stack on html, and font inheritance for native controls. No font download. Components use that same stack even without the reset, without setting the document font. Set --mt-ui-font on :root to override for components, popups and the opt-in reset; declare mtone-defaults and mtone-reset before app cascade layers.',
"- Consumers do not need to install/configure Tailwind or copy component source. Base UI and Lucide are package dependencies.",
'- Optional provider: <MtoneProvider locale="zh"><Button>保存</Button></MtoneProvider>. Locale: zh | en. Default single-line controls use a unified 32px baseline; density is no longer a provider prop. Independent size variants and CSS token customization remain available. Provider tokens are CSS custom properties.',
'- Color theme: <MtoneProvider theme="system">…</MtoneProvider> follows the OS in real time. Use light or dark to override. Without an explicit theme, top-level providers remain light; nested MtoneScope can override and floats inherit their React scope. The library does not store the choice.',
'- Theme presets: Azure (澄蓝), exported as mtoneAzureTheme, is the default. Set themePreset={mtoneOriginalTheme} to opt into the previous Original (原调) palette. Azure uses a pale-blue selection surface, deep-blue selected ink and deep-blue on-state controls in light mode; dark mode uses a contrast-matched counterpart. Pass themePreset={{ id, name, tokens, light, dark }} to MtoneProvider or MtoneScope. Shared tokens apply in both modes, mode-specific overrides follow theme, and Provider tokens win as local overrides. Optional mtoneQuietTheme keeps Azure state colors, compact heights and row gaps, with 6/8/10px control/panel/overlay radii, distinct control borders and dividers, navigation surface and keyboard-focus colors, and 140ms paint transitions. Use themePreset={mtoneQuietTheme} on MtoneProvider or MtoneScope; default Azure remains unchanged. Use Status (dot + text) for routine row metadata, not a global Tag conversion. Prefer semantic variables --mt-radius-control, --mt-radius-panel, --mt-radius-overlay, --mt-border-control, --mt-border-divider, --mt-surface-navigation and --mt-focus-keyboard; preserve explicit component overrides. See https://xingjianxu.github.io/mtone/#/design-language?section=quiet. Defaults retain a 32px control height, 4px radius and a shared 3px compact option-row gap. See https://xingjianxu.github.io/mtone/#/theme for semantic colors, shared control sizes and spacing tokens, and an interactive example.',
"- Interactive components need a client boundary in React Server Component frameworks.",
"",
"## AI coding guidance",
"",
"- Read the installed dist/index.d.ts for the complete authoritative signatures. This reference lists curated public props, not every inherited HTML/Base UI prop.",
"- Use documented mtone APIs rather than inferring props from other libraries or underlying engines. Do not import private src paths.",
"- Pair controlled values/open state with the documented change callbacks; defaultValue/defaultOpen are for uncontrolled initial state.",
"- Give controls accessible labels and icon-only buttons aria-label. Keep keyboard/focus behavior intact. Text-entry and pointer focus use --mt-focus (#93B4DC in light mode). For button-backed Select, TreeSelect, Cascader and existing focus outlines on Buttons and form actions, --mt-focus-keyboard can override the stronger 1px keyboard edge without changing layout. Filled buttons use their own foreground as the default outline. Select option highlights remain background-only in all modes.",
"- Built-in control affordances use --mt-control-icon (#8A8A8A) and --mt-control-icon-hover (#7C7C7C) for the normal and interactive states. These paint input icons or the fill of circular clear marks, not selection, status, or user-supplied icons. Override them with scoped theme tokens.",
"- Shared theme accents: use --mt-accent-neutral/blue/green/orange/red/purple/teal/coral with CSS var() or override the matching keys via MtoneProvider tokens. Tabs indicatorColor accepts these preset names or a CSS color for the selected line only.",
"- Semantic colors select a purpose, not a hue: --mt-selected-bg for selected surfaces, --mt-focus for keyboard focus, --mt-alert-info-bg for an info surface. New role overrides limit changes to that purpose and preserve legacy CSS fallbacks when unset; existing hue presets remain public.",
"- Text roles: --mt-fg-text is the default component foreground; use --mt-text explicitly for application prose. Rename old --mt-fg overrides to --mt-fg-text. Use --mt-fg-secondary for supporting labels and descriptions, --mt-muted for low-emphasis metadata, --mt-fg-disabled only for inactive controls. Do not use --mt-text for component defaults. Keep placeholder, selected, link and feedback colors separate.",
"- Select text: closed committed values and actual queries use --mt-fg-text; open committed values in standard single Select use --mt-fg-dimmed; empty prompts are based on --mt-placeholder-color. Typography secondary and table headers use --mt-fg-secondary; disabled Button, Input, Tabs labels and Typography use --mt-fg-disabled.",
"- Feedback colors are semantic: keep text, status icons, borders and tinted surfaces distinct. Alert success/warning/error use --mt-alert-{success,warning,error}-{fg,border,bg}; representative status icons use --mt-status-success-icon, --mt-result-warning (Result), or --mt-status-error-icon. Input validation uses --mt-field-warning-border and --mt-field-error-border. Do not merge them with brand, destructive action or decorative paint by value.",
"- Selected surfaces: use --mt-selected-bg and --mt-selected-text together for selected navigation and choice items. Azure defaults are #E9F2FF / #2561AD in light mode and #24384F / #BCD9FF in dark mode. Original still defaults to neutral navigation when not overridden. These are separate from focus and toggle state. Legacy selection names still work as component-scoped overrides.",
"- Dialog modal defaults true: outside clicks do not close; false allows outside dismissal. Both retain focus trapping, backdrop and scroll lock. Escape and close button remain available.",
"- Use Tag for content labels with optional removal, and Status for a state indicator. BlockEditor is documented separately and belongs to the optional @bixlab/mtone-blockeditor package, not this npm package. Upload requires an application service; examples are not backend persistence. DatePicker uses a theme-aware calendar popup and date strings; it does not convert time zones.",
"- Toast notifications need ToastProvider; useToast exposes add, success, error, info, update, promise and close (verify installed declarations before use).",
"- Do not assume the live docs match an older npm package. Type-check generated code and run interaction tests.",
"",
"## Documentation",
"",
"- [Getting started](" + site + "#/start): installation and AI usage",
"- [Theme and styling](" + site + "#/theme): color modes and tokens",
"- [Design language](" + site + "#/design-language): text roles, action hierarchy, focus and surfaces",
"- [Feedback colors](" + site + "#/design-language?section=feedback): uses, counterexamples and light/dark contrast",
"- [Shared color presets](" + site + "#/theme/color-presets): hue presets and scoped palette overrides",
"- [Component gallery](" + site + "#/gallery): independent component examples",
"- [Application showcase](" + site + "showcase.html): interactive in-memory demo, not a backend",
"- [Source repository](https://github.com/xingjianxu/mtone): current code and migration notes",
"- [Migration guide](https://github.com/xingjianxu/mtone/blob/master/docs/MIGRATION.md): version-specific changes",
"",
"## Components",
""
];
for (const doc of componentDocs) {
  const [blank, docLink, ...details] = componentLlmsLines(doc, site + (familyDocHref(doc.name) ?? "#/components/" + doc.name));
  lines.push("### " + doc.name, blank, docLink,
    `- [${doc.name} plain-text reference](${site}${componentLlmsPath(doc.name)})`,
    ...details);
}
const index = [
  "# mtone",
  "",
  "> Compact, ready-styled React components powered by Base UI, Tailwind CSS and Lucide.",
  "",
  versionNotice,
  "For your installed version, read `@bixlab/mtone/llms-full.txt` and `dist/index.d.ts`. The links below point to the live website, which follows master.",
  "",
  "## Start here",
  "",
  `- [Complete AI reference](${site}${fullLlmsPath}): setup, usage rules, public props and examples`,
  `- [Getting started](${site}#/start): install and import mtone`,
  `- [Design language](${site}#/design-language): visual rules and exceptions`,
  `- [Theme and styling](${site}#/theme): semantic tokens and scoped overrides`,
  `- [Color system](${site}#/design-language?section=color): text roles, uses and light/dark contrast`,
  `- [Feedback colors](${site}#/design-language?section=feedback): success, warning and error text, icons, borders and surfaces`,
  `- [Component gallery](${site}#/gallery): browse all components`,
  "- [Migration guide](https://github.com/xingjianxu/mtone/blob/master/docs/MIGRATION.md): version-specific changes",
  "",
  "## Common component references",
  "",
  "The complete reference links to each component's plain-text file.",
  "",
];
const commonComponents = new Set([
  "Button", "Typography", "AdminLayout", "PageLayout", "Toolbar", "Tabs",
  "Input", "Select", "Form", "BlockEditor", "Card", "DataList", "DataTable", "Tree",
  "Menu", "Dialog", "HoverCard", "Alert", "ToastProvider", "AiChat", "AiMessage",
  "AiPromptInput", "MtoneProvider", "MtoneScope",
]);
for (const { label, members } of componentDocGroups) {
  const links = members.filter(({ name }) => commonComponents.has(name))
    .map(({ name }) => `- [${name}](${site}${componentLlmsPath(name)})`);
  if (links.length) index.push(`### ${label}`, "", ...links, "");
}

for (const [filename, text] of [[globalLlmsPath, index.join("\n")], [fullLlmsPath, lines.join("\n")]]) {
  const source = new URL(`packages/mtone/${filename}`, root);
  if (!checkBuilt) {
    writeFileSync(source, text);
    continue;
  }
  const expected = Buffer.from(text);
  if (!expected.equals(readFileSync(source))) {
    throw new Error(`packages/mtone/${filename} differs from the generated reference`);
  }
  if (!expected.equals(readFileSync(new URL(`dist/docs/${filename}`, root)))) {
    throw new Error(`dist/docs/${filename} differs from packages/mtone/${filename}`);
  }
}
console.log(`${checkBuilt ? "Verified" : "Generated"} llms.txt and llms-full.txt for ${componentDocs.length} documented exports`);
