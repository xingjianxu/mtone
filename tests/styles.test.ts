import { execFileSync } from "node:child_process";
import {readFileSync, readdirSync} from 'node:fs';import {it,expect} from 'vitest';
it('does not ship preflight or unscoped host element rules',()=>{const css=readFileSync('packages/mtone/dist/styles.css','utf8');expect(css).not.toMatch(/(?:^|})\s*(?:body|h1|button|input|small)\s*[{,]/);expect(css).not.toContain('box-sizing:border-box;border:0 solid');expect(css).toContain('.mt-table');expect(css).toContain('.mt-modal');});

it('uses neutral gray sidebar states while preserving focus indicators', () => {
  const docs = readFileSync('apps/docs/site.css', 'utf8');
  const library = readFileSync('packages/mtone/src/styles.css', 'utf8');
  const libraryRule = library.slice(library.indexOf('.mt-nav-item.mt-active')).split('}')[0];
  expect(docs).not.toContain('.docs-sidebar nav a[aria-current="page"]');
  expect(library).toContain('.mt-nav-item.mt-active::before');
  expect(libraryRule).toContain('background: var(--mt-nav-selected, var(--mt-selected-bg, var(--_mt-original-nav-bg, #e5e5e5)))');
  expect(libraryRule).toContain('color: var(--mt-nav-current-text, var(--mt-selected-text, var(--_mt-original-nav-text, #262626)))');
  expect(library).toContain('.mt-nav-item:focus-visible');
  expect(docs).toContain('a:focus-visible');
});

it('applies the accent action palette to modern filled Buttons', () => {
  const css = readFileSync('packages/mtone/src/styles.css', 'utf8');
  const rule = css.slice(css.indexOf('.mt-btn[data-tone="accent"] {')).split('}')[0];
  expect(rule).toContain('--_mt-btn-tone-fill: var(--mt-action-emphasis-bg, #2563ad)');
  expect(rule).toContain('--_mt-btn-tone-fill-ink: var(--mt-action-emphasis-ink, #fff)');
  expect(rule).toContain('--_mt-btn-tone-hover: var(--mt-action-emphasis-hover-bg, #205898)');
  expect(css).not.toContain('.mt-btn-blue');
  expect(css).toContain('.mt-btn:focus-visible');
});

it('keeps shared focus tokens and allows the Input forced-colors fallback', () => {
  const files = ['styles.css', 'interactive.css', 'data.css'];
  for (const file of files) {
    const css = readFileSync(`packages/mtone/src/${file}`, 'utf8');
    for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (rule[1].includes(':focus') && /outline:.*solid/.test(rule[2])) {
        if (rule[2].includes('Highlight')) {
          expect(rule[2]).toContain('outline: 1px solid Highlight');
        } else {
          expect(rule[2]).toContain('var(--mt-focus, #93b4dc)');
        }
        expect(rule[2]).not.toContain('--mt-primary');
      }
    }
  }
  const css = readFileSync('packages/mtone/src/styles.css', 'utf8');
  expect(css).toContain('.mt-chip,');
  expect(css).toContain(':is(.mt-number-group, .mt-select-multiple, .mt-select-inline-search):not(:has(input:disabled)):focus-within');
  expect(css).toContain('.mt-number-group .mt-number-input:focus-visible');
  expect(css).toContain('.mt-select-multiple .mt-combobox-input:focus-visible');
  const docs = readFileSync('apps/docs/site.css', 'utf8');
  expect(docs).not.toContain('outline: 2px solid #779482');
  expect(docs).toContain('outline: 1px solid var(--mt-focus, #93b4dc)');
});
it('keeps semantic error borders separate from the blue focus ring', () => {
  const css = readFileSync('packages/mtone/src/styles.css', 'utf8');
  const errorRule = css.slice(css.indexOf('.mt-input[aria-invalid="true"]')).split('}')[0];
  expect(errorRule).toContain('border-color: var(--mt-input-error, var(--mt-field-error-border, #c66660))');
  expect(errorRule).not.toContain('--mt-focus');
  expect(readFileSync('packages/mtone/src/theme.css', 'utf8')).toContain('--mt-focus: #93b4dc');
});
it('keeps toast icons centered on the first text row with compact spacing', () => {
  const css = readFileSync('packages/mtone/src/toast.css', 'utf8');
  expect(css).toContain('grid-template-columns: 18px minmax(0, 1fr)');
  expect(css).toContain('align-self: center');
  expect(css).toContain('padding: 10px 36px 10px 12px');
  const title = css.slice(css.indexOf('.mt-toast-title {')).split('}')[0];
  expect(title).toContain('margin: 0');
  expect(title).toContain('font-size: inherit');
});
it('keeps the topbar at 48px and both layout footers at 42px',()=>{
 const css=readFileSync('packages/mtone/src/layout.css','utf8');
 expect(css).toContain('var(--mt-layout-header-height, 48px)');
 expect(css).not.toContain('var(--mt-layout-header-height, 64px)');
 expect(css).toContain('height: var(--mt-layout-footer-height, 42px)');
 const sider=css.slice(css.indexOf('.mt-layout-sider .mt-sidebar-footer {')).split('}')[0];
 expect(sider).toContain('height: var(--mt-layout-footer-height, 42px)');
 expect(sider).toContain('padding: 6px 12px');
});

it('uses border color only for all bordered input focus surfaces', () => {
  const css = readFileSync('packages/mtone/src/styles.css', 'utf8');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selector]) =>
    selector.includes(':is(.mt-input, .mt-select)') &&
    selector.includes(':is(.mt-number-group, .mt-select-multiple, .mt-select-inline-search)') &&
    selector.includes(':focus-within')
  );
  const colorRule = rules.find(([, , declarations]) =>
    declarations.includes('border-color: var(--mt-focus, #93b4dc)')
  );
  expect(colorRule?.[1] ?? '').toContain(':not([aria-invalid="true"])');
  expect(rules.some(([, , declarations]) => declarations.includes('outline: none'))).toBe(true);
  for (const [, , declarations] of rules) {
    expect(declarations).not.toMatch(/border-width|padding|height|box-shadow/);
  }
});

it('uses border-box standard single-line surfaces without fixing multiline chips', () => {
 const css=readFileSync('packages/mtone/src/interactive.css','utf8');
 const select=css.slice(css.indexOf('.mt-select {')).split('}')[0];
 expect(select).toContain('height: var(--_mt-select-height, var(--mt-height, var(--mt-control-height-md, 32px)));');
 const group=css.slice(css.lastIndexOf('.mt-number-group {')).split('}')[0];
 expect(group).toContain('height: var(--mt-height, var(--mt-control-height-md, 32px))');
 expect(css.slice(css.indexOf('.mt-number-input {')).split('}')[0]).toContain('line-height: var(--mt-control-line-height, 20px)');
 const step=css.slice(css.indexOf('.mt-number-step {')).split('}')[0];
 expect(step).toContain('height: calc(var(--mt-height, var(--mt-control-height-md, 32px)) - 2px)');
 const multi=css.slice(css.indexOf('.mt-select-multiple {')).split('}')[0];
 expect(multi).toContain('flex-wrap: wrap');
 expect(multi).toContain('min-height: var(--_mt-select-height, var(--mt-height, var(--mt-control-height-md, 32px)));');
 expect(multi).not.toMatch(/^\s*height:/m);
 const base=readFileSync('packages/mtone/src/styles.css','utf8');
 expect(base).not.toContain(".mt-tag-filter");
});

it('reserves menu icon columns for all grouped rows of popup and inline menus with rendered icons', () => {
  const css = readFileSync('packages/mtone/src/interactive.css', 'utf8');
  const icon = css.slice(css.indexOf('.mt-menu-icon {')).split('}')[0];
  expect(icon).toContain('display: none');
  expect(icon).toContain('flex: 0 0 16px');
  const selector = ':is(.mt-menu-popup, .mt-inline-menu):has(.mt-menu-icon:not(:empty)) .mt-menu-icon';
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  expect(rules.find(([, rule]) => rule.trim().endsWith(selector))?.[2] ?? '').toContain('display: inline-flex');
});

it('keeps single and multiple Select highlights background-only, including forced colors', () => {
  const css = readFileSync('packages/mtone/src/styles.css', 'utf8');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const optionRules = rules.filter((rule) => rule[1].includes('.mt-option[data-highlighted]'));
  expect(optionRules).toHaveLength(1);
  expect(optionRules[0][2]).not.toMatch(/outline|border|box-shadow/);
  expect(optionRules[0][2]).toContain('background: Highlight');
  expect(optionRules[0][2]).toContain('color: HighlightText');
  const interactive = readFileSync('packages/mtone/src/interactive.css', 'utf8');
  expect(interactive).toContain('background: var(--mt-hover, #f1f1ef)');
});

it('keeps Splitter forced-color rules inside a valid top-level media query', () => {
  const css = readFileSync('packages/mtone/src/splitter.css', 'utf8');
  expect(css).not.toMatch(/>\s*@media/);
  const forcedColors = css.match(/@media \(forced-colors: active\)\s*\{((?:[^{}]*\{[^{}]*\}\s*)+)\}/)?.[1];
  expect(forcedColors).toBeDefined();
  const separator = forcedColors?.match(/\.mt-splitter\s*>\s*\.mt-splitter-separator\s*\{([^{}]*)\}/)?.[1];
  const grip = forcedColors?.match(/\.mt-splitter\s*>\s*\.mt-splitter-separator\s*>\s*\.mt-splitter-grip\s*\{([^{}]*)\}/)?.[1];
  expect(separator).toMatch(/(?:^|;)\s*border:\s*1px solid ButtonText\s*;/);
  expect(grip).toMatch(/(?:^|;)\s*background:\s*ButtonText\s*;/);
  expect(grip).toMatch(/(?:^|;)\s*forced-color-adjust:\s*none\s*;/);
});

it('reserves wider horizontal breadcrumb padding only for full interactive items', () => {
  const css = readFileSync('packages/mtone/src/styles.css', 'utf8');
  expect(css).toMatch(/:is\(a, button\)\.mt-breadcrumb-content:not\(\.mt-breadcrumb-menu-arrow\)\s*\{\s*padding-inline:\s*6px;/);
  const base = css.slice(css.indexOf('.mt-breadcrumb-content {')).split('}')[0];
  expect(base).toContain('padding: 0 2px');
});

it('keeps breadcrumb hover neutral and underline-free without removing keyboard focus', () => {
  const css = readFileSync('packages/mtone/src/styles.css', 'utf8');
  const rule = css.slice(css.indexOf('.mt-breadcrumb a:hover {')).split('}')[0];
  expect(rule).toContain('text-decoration: none');
  expect(rule).toContain('color: var(--mt-fg-text, #494742)');
  expect(rule).toContain('background: var(--mt-hover, #f1f1ef)');
  expect(css).toContain('.mt-breadcrumb a:focus-visible');
});

it('spaces consecutive NavGroup items like sidebar menus without widening group boundaries', () => {
  const css = readFileSync('packages/mtone/src/styles.css', 'utf8');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const spacing = rules.find((rule) => rule[1].includes('.mt-nav-item-row') &&
    rule[1].includes('.mt-nav-group') && rule[2].trim() === 'margin-top: var(--mt-option-row-gap);');
  expect(spacing).toBeDefined();
  const nav = document.createElement('div');
  nav.innerHTML = ['mt-nav-group', 'mt-sidebar-content'].map((parent) =>
    `<div class="${parent}"><button class="mt-nav-item">First</button><button class="mt-nav-item">Plain sibling</button><div class="mt-nav-item-row">Action row</div><div class="mt-nav-submenu">Submenu</div></div>`
  ).join('');
  expect([...nav.querySelectorAll(spacing![1].trim())].map((row) => row.textContent)).toEqual([
    'Plain sibling', 'Action row', 'Submenu', 'Plain sibling', 'Action row', 'Submenu',
  ]);
  const showcase = readFileSync('apps/docs/app-showcase.css', 'utf8');
  const item = showcase.slice(showcase.indexOf('.showcase .showcase-sidebar .mt-nav-item {')).split('}')[0];
  expect(item).not.toContain('margin-bottom');
  expect(showcase).toMatch(/\.showcase \.showcase-sidebar \.mt-nav-item \+ \.mt-nav-item\s*\{\s*margin-top: var\(--mt-option-row-gap\);\s*\}/);
});

it("paints a single themed adjacent NavGroup divider without layout or pointer effects", () => {
  const css = readFileSync("packages/mtone/src/styles.css", "utf8");
  const boundary = ".mt-nav-group + .mt-nav-group:not([data-no-divider])::before";
  const rule = css.split(boundary + " {")[1]?.split("}")[0] ?? "";
  expect(rule).toContain("position: absolute");
  expect(rule).toContain("1px solid var(--mt-border, #e9e9e7)");
  expect(rule).toContain("pointer-events: none");
  expect(css).toContain("@media (forced-colors: active) {\n  " + boundary);
  const rail = css.split(".mt-nav-group-collapsed + .mt-nav-group-collapsed {")[1]?.split("}")[0];
  expect(rail).toContain("padding-top: 9px");
  expect(rail).not.toContain("border-top");
});

it.each([
  ['interactive.css', '.mt-option + .mt-option'],
  ['interactive.css', '.mt-menu-item + .mt-menu-item'],
  ['mentions.css', '.mt-mentions-option + .mt-mentions-option'],
  ['cascader.css', '.mt-cascader-option + .mt-cascader-option'],
  ['spotlight.css', '.mt-spotlight-option + .mt-spotlight-option'],
  ['table-of-contents.css', '.mt-toc-item + .mt-toc-item'],
])('separates adjacent rounded list rows without padding the first row: %s %s', (file, selector) => {
  const css = readFileSync(`packages/mtone/src/${file}`, 'utf8');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const rule = rules.find((entry) => entry[1].trim().split(/,\s*/).includes(selector));
  expect(rule, selector).toBeDefined();
  expect(rule?.[2].trim()).toBe('margin-top: var(--mt-option-row-gap);');
});

it('shares the 3px option-row token with BlockEditor, including older mtone peers', () => {
  const theme = readFileSync('packages/mtone/src/theme.css', 'utf8');
  const editor = readFileSync('packages/mtone-blockeditor/src/styles.css', 'utf8');
  const settings = readFileSync('packages/mtone/src/settings-dialog.css', 'utf8');
  expect(theme).toContain('--mt-option-row-gap: 3px;');
  expect(editor).toMatch(/\.mt-block-editor-option \+ \.mt-block-editor-option\s*\{\s*margin-block-start: var\(--mt-option-row-gap, 3px\);/);
  expect(settings).toMatch(/\.mt-settings-dialog-results\s*\{[^}]*gap: var\(--mt-option-row-gap\);/);
});

it('paints hover feedback on the circular field clear mark rather than the Input action', () => {
  const mark = readFileSync('packages/mtone/src/clear-mark.css', 'utf8');
  const input = readFileSync('packages/mtone/src/input.css', 'utf8');
  expect(mark).toMatch(/\.mt-clear-mark\s*\{[^}]*width:\s*12px;[^}]*height:\s*12px;/);
  const theme = readFileSync('packages/mtone/src/theme.css', 'utf8');
  expect(theme).toContain('--mt-control-icon: #8a8a8a;');
  expect(theme).toContain('--mt-control-icon-hover: #7c7c7c;');
  expect(mark).toMatch(/\.mt-clear-mark\s*\{[^}]*background-color:\s*var\(--mt-control-icon\)/);
  expect(mark).toMatch(/button:is\(:hover, :focus-visible\):not\(:disabled\)\s*>\s*\.mt-clear-mark\s*\{[^}]*background-color:\s*var\(--mt-control-icon-hover\)/);
  expect(mark).toMatch(/\.mt-clear-mark\s*\{[^}]*transition:\s*background-color 120ms ease-out;/);
  expect(input).toContain('.mt-input-action:hover:not(:disabled, :has(> .mt-clear-mark))');
});

it("the theme variable index is current with shipped component CSS and fallback values", () => {
  expect(() => execFileSync(process.execPath, ["apps/docs/theme-token-inventory.mjs", "--check"])).not.toThrow();
});

it("does not read application prose or a retired foreground token from component CSS or JSX", () => {
  for (const root of ["packages/mtone/src", "packages/mtone-blockeditor/src"]) {
    for (const file of readdirSync(root, { recursive: true, encoding: "utf8" })) {
      if (!/\.(?:css|tsx?)$/.test(file)) continue;
      const source = readFileSync(`${root}/${file}`, "utf8");
      expect(source, file).not.toMatch(/var\(\s*--mt-text\s*[,)]/);
      expect(source, file).not.toMatch(/--mt-fg(?![\w-])/);
    }
  }
});
