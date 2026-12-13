# mtone

Compact, ready-styled React components for knowledge and content applications. Base UI supplies interaction primitives; mtone supplies a cohesive warm-neutral visual system and high-level APIs. Tailwind builds the distributed CSS. Lucide supplies icons.

## Install @bixlab/mtone

```bash
npm install @bixlab/mtone
```

```tsx
import { MtoneProvider, Button, Select } from '@bixlab/mtone';
import '@bixlab/mtone/styles.css';

export function App() {
  return <MtoneProvider locale="zh">
    <Button variant="solid">新建</Button>
    <Select label="知识库" options={[{value:'notes',label:'研究笔记'}]} />
  </MtoneProvider>;
}
```

One package, no component-copy CLI, no Tailwind setup in the consuming application. React/ReactDOM ^19.2.0 are peer dependencies. ESM only. The install command above uses published npm releases. To try an unreleased checkout, build and pack it locally with `npm ci`, `npm run build -w @bixlab/mtone`, and `npm pack -w @bixlab/mtone`, then install the generated `.tgz` in your application.

### Optional document reset

If your app does not already load a reset, you can add one global import in the app entry:

```ts
import '@bixlab/mtone/reset.css'; // optional
import '@bixlab/mtone/styles.css'; // component styles
```

The reset sets border-box sizing, removes the body margin, and makes native form controls inherit the page font. Its default document stack is `'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif`; it does not download any fonts. Heading, list, and focus defaults are left alone. Skip the reset if you use Tailwind Preflight or your own reset.

Components use the same default UI font stack with or without the reset. Without the reset, the application still owns its document font. To override the component font (including popups), set `--mt-ui-font` on `:root` in your app CSS. The reset uses that token, too; set `font-family` on `html` instead if you only want to override document text. When using cascade layers, declare `@layer mtone-defaults, mtone-reset, components, utilities;` before any of those layers first appear, using your actual app layer names.

## Develop

```bash
npm ci
npm run build
npm run dev
npm test
npm run typecheck
```

Node 24 recommended. The documentation app lives in `apps/docs`; its static build is `dist/docs`. It consumes the precompiled library stylesheet, so run build after editing library CSS. Components are in `packages/mtone/src`.

## Scope

Buttons, forms, selection controls, navigation, directory tree, tabs, menus, lists, table, status and property displays, dialogs/drawers, feedback and upload. No block editor or backend. See [API](https://github.com/xingjianxu/mtone/blob/master/docs/API.md), [coverage](https://github.com/xingjianxu/mtone/blob/master/docs/COVERAGE.md) and [verification](https://github.com/xingjianxu/mtone/blob/master/docs/VERIFICATION.md).

Default style: text #37352F, muted #787774, border #E9E9E7, subtle surface #F7F7F5, white canvas, 14px text, 34px standard controls, 4px radius. CSS is precompiled, prefixed and contains no Tailwind Preflight. Existing applications remain light by default. Since 0.7.0, set `theme="dark"` or `theme="system"` on `MtoneProvider`; system mode follows the operating system without reloading. `MtoneScope` can override the mode locally and mtone popups follow their trigger context. The library leaves preference storage to the application. To migrate from the two density modes, remove the `density` prop from `MtoneProvider`; explicit component size options are unchanged.

## License

MIT © 2026 Xingjian Xu. See [LICENSE](LICENSE).

## AI coding reference

The package ships two text files, exposed as `@bixlab/mtone/llms.txt`
(index) and `@bixlab/mtone/llms-full.txt` (complete reference). Find them beside
`package.json` under `node_modules/@bixlab/mtone/`. If an older release ships
only `llms.txt`, use that file as its reference.

Provide the installed complete reference and `dist/index.d.ts` to your AI
coding tool as context; loading is tool-specific, not automatic. The
[live index](https://xingjianxu.github.io/mtone/llms.txt) and
[live complete reference](https://xingjianxu.github.io/mtone/llms-full.txt)
follow master and may be newer than your installed npm version.

The same generator creates both files from the component catalog. The docs
site serves the exact same files. Prefer installed declarations for complete
API signatures, and type-check/test generated application code.
