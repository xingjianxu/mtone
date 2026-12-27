import { readFileSync } from "node:fs";
import { defineConfig, runnerImport } from "vite";
import { fileURLToPath } from "node:url";
import { highlightCode } from "../../packages/mtone/src/typography-highlight";
import { source as syntaxExample } from "./typography-code-sample";
import { docsIndex } from "./docs-index";
import { componentDocs } from "./catalog";
import { componentDocHref } from "./component-navigation";
import { componentLlmsPath, formatComponentLlms, rootLlmsPaths } from "./llms-reference";
import packageInfo from "../../packages/mtone/package.json";
const syntaxSamplePath = fileURLToPath(new URL("./typography-code-sample.ts", import.meta.url));

const docsSite = "https://xingjianxu.github.io/mtone/";
const rootReferences = new Map<string, URL>(rootLlmsPaths.map((filename) => [
  filename,
  new URL(`../../packages/mtone/${filename}`, import.meta.url),
]));
const componentReferences = new Map(componentDocs.map((doc) => [
  componentLlmsPath(doc.name),
  formatComponentLlms(doc, docsSite + componentDocHref(doc.name), packageInfo.version),
]));

const resolve = { alias: [
    { find: /^@bixlab\/mtone$/, replacement: fileURLToPath(new URL("../../packages/mtone/src/index.ts", import.meta.url)) },
    { find: /^@bixlab\/mtone-blockeditor$/, replacement: fileURLToPath(new URL("../../packages/mtone-blockeditor/src/index.ts", import.meta.url)) },
    { find: /^@bixlab\/mtone-blockeditor\/styles\.css$/, replacement: fileURLToPath(new URL("../../packages/mtone-blockeditor/src/styles.css", import.meta.url)) },
  ] };

export default defineConfig({
  resolve,
  plugins: [{
    name: "mtone-docs-index",
    apply: "build",
    enforce: "pre",
    async load(id) {
      if (id === fileURLToPath(new URL("./docs-index.ts", import.meta.url))) {
        return `export const docsIndex = ${JSON.stringify(docsIndex)};`;
      }
      if (id !== fileURLToPath(new URL("./examples-index.ts", import.meta.url))) return;
      const { module } = await runnerImport<typeof import("./examples-index")>(id, {
        configFile: false, resolve,
        // Example modules may import CSS. The index only reads their metadata.
        plugins: [{
          name: "mtone-index-skip-css",
          enforce: "pre",
          resolveId(path) { if (path.endsWith(".css")) return "\0empty-style"; },
          load(path) { if (path === "\0empty-style") return 'export default ""'; },
        }],
      });
      return `export const exampleIndex = ${JSON.stringify(module.exampleIndex)};`;
    },
  }, {
    name: "mtone-typography-syntax-sample",
    async load(id) {
      if (id !== syntaxSamplePath) return;
      const tokens = await highlightCode(syntaxExample, "tsx");
      return `export const source = ${JSON.stringify(syntaxExample)}; export const tokens = ${JSON.stringify(tokens)};`;
    },
  }, {
    name: "mtone-llms",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split("?", 1)[0];
        if (!pathname?.startsWith(server.config.base) || (req.method !== "GET" && req.method !== "HEAD")) return next();
        const filename = pathname.slice(server.config.base.length);
        const rootReference = rootReferences.get(filename);
        const reference = rootReference ? readFileSync(rootReference) : componentReferences.get(filename);
        if (reference === undefined) return next();
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.end(req.method === "HEAD" ? undefined : reference);
      });
    },
    generateBundle() {
      for (const [fileName, reference] of rootReferences) {
        this.emitFile({ type: "asset", fileName, source: readFileSync(reference) });
      }
      for (const [fileName, source] of componentReferences) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  }],
  build: {
    rollupOptions: {
      input: {
        docs: fileURLToPath(new URL("./index.html", import.meta.url)),
        showcase: fileURLToPath(new URL("./showcase.html", import.meta.url)),
      },
    },
  },
});
