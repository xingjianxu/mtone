# mtone

Compact, ready-styled React components for knowledge and content applications. mtone combines Base UI interactions, a warm-neutral visual system, and Lucide icons. Tailwind builds the distributed stylesheet.

## Install @bixlab/mtone

```bash
npm install @bixlab/mtone
```

```tsx
import { Button } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export function App() {
  return <Button variant="solid">新建文档</Button>;
}
```

Import the precompiled stylesheet once in your application entry point. The package provides ESM and TypeScript declarations and requires React and ReactDOM `^19.2.0`. Use `MtoneProvider` when you need a different locale, theme, or token values. See the [theme guide](docs/THEMES.md).

### Optional BlockEditor

Install `npm install @bixlab/mtone @bixlab/mtone-blockeditor` to add block editing. Import `BlockEditor` from `@bixlab/mtone-blockeditor` and load both packages’ styles. The editor has its own releases and requires a compatible mtone peer. See the [BlockEditor package guide](packages/mtone-blockeditor/README.md).

### Package versions

The documentation site follows `master`, which may be ahead of npm. For your installed release, check the bundled `dist/index.d.ts` and `llms-full.txt`. Releases with only `llms.txt` use that file as their reference. To try a repository checkout, run `npm ci`, `npm run build -w @bixlab/mtone`, and `npm pack -w @bixlab/mtone`, then install the generated `.tgz` in the consuming application.

### Optional document reset

If your app does not already load a reset, you can add one global import in the app entry:

```ts
import '@bixlab/mtone/reset.css'; // optional
import '@bixlab/mtone/styles.css'; // component styles
```

The reset sets border-box sizing, removes the body margin, and makes native form controls inherit the page font. Its default document stack is `'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif`; it does not download any fonts. Heading, list, and focus defaults are left alone. Skip the reset if you use Tailwind Preflight or your own reset.

Components use the same default UI font stack with or without the reset. Without the reset, the application still owns its document font. To override the component font (including popups), set `--mt-ui-font` on `:root` in your app CSS. The reset uses that token, too; set `font-family` on `html` instead if you only want to override document text. When using cascade layers, declare `@layer mtone-defaults, mtone-reset, components, utilities;` before any of those layers first appear, using your actual app layer names.

## Explore

- Explore component previews, examples, and APIs in the [Component Gallery](https://xingjianxu.github.io/mtone/#/gallery).
- Search, filter, switch views, and edit document details in the interactive [App Showcase](https://xingjianxu.github.io/mtone/showcase.html). Edits use ordinary text and stay in page memory until you leave or refresh.

## Develop

```bash
npm ci
npm run build
npm run dev
npm run typecheck
```

Node 24 recommended. The documentation app lives in `apps/docs`; its static build is `dist/docs`. It consumes the precompiled library stylesheet, so run build after editing library CSS. Components are in `packages/mtone/src`.

Choose checks based on the files you changed. See the [CI guide](docs/CONTRIBUTING-CI.md).

## Scope

The main package covers controls, forms, navigation, layouts, data views, overlays, feedback, and AI interface components. The app owns its data, backend integrations, uploads, and persistence. See the [API guide](docs/API.md) and [component coverage](docs/COVERAGE.md). The [verification report](docs/VERIFICATION.md) records the historical 0.1.0 checks.

The default single-line control height is 32px, with independent size variants and token customization. To migrate an earlier version that used `MtoneProvider.density`, remove that prop. See the [migration guide](docs/MIGRATION.md).

The default Azure (澄蓝) design uses warm neutrals and blue selection states. The default mode is light. Set `theme="dark"` or `theme="system"` on `MtoneProvider` to support dark mode. System mode follows the operating system without reloading. A nested `MtoneScope` can change the mode locally, and mtone popups inherit their trigger's context. The application owns preference storage. See the [theme guide](docs/THEMES.md).

## Documentation website

The documentation includes a searchable component gallery and pages grouped by component family. Use the examples to try the behavior, then open the API summary for defaults and limitations.

```bash
npm run build:docs
```

Production assets use the GitHub Pages `/mtone/` base. Component URLs use hash routes such as `#/components/Button`, so refreshing a deep link works on static hosting. See the [deployment instructions](docs/DEPLOYMENT.md) and [documentation workflow](.github/workflows/docs.yml).

## npm releases

GitHub Actions uses trusted publishing (OIDC), without a stored npm token. See [release setup and workflow](docs/RELEASING.md). Manual workflow runs validate only; stable GitHub Releases publish after checks and the configured environment approval.

## License

MIT © 2026 Xingjian Xu. See [LICENSE](LICENSE).
