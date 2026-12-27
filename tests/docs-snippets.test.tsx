import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { expect, it, vi } from "vitest";
import { componentDocs } from "../apps/docs/catalog";
import { docSections } from "../apps/docs/docs-app";
import type { DocSection } from "../apps/docs/doc-section";

const shown = vi.hoisted(() => [] as string[]);

// Read the same code prop the panel receives, without mounting its preview.
vi.mock("../apps/docs/demo-panel", () => ({
  DemoPanel({ code }: { code?: string }) {
    if (code) shown.push(code);
    return null;
  },
}));

const packages = {
  "@bixlab/mtone": "packages/mtone",
  "@bixlab/mtone-blockeditor": "packages/mtone-blockeditor",
};
const workspacePackages = Object.entries(packages).map(([pkg, dir]) => {
  const { exports } = JSON.parse(
    readFileSync(resolve(dir, "package.json"), "utf8"),
  );
  const styles = Object.entries(exports as Record<string, string>).filter(
    ([key]) => key.endsWith(".css"),
  );
  return { pkg, dir, styles };
});

it("checks directory examples and visible default demo code as consumer TSX", () => {
  const prebuilt = workspacePackages.every(
    ({ dir, styles }) =>
      existsSync(resolve(dir, "dist/index.d.ts")) &&
      styles.every(([, entry]) => existsSync(resolve(dir, entry))),
  );
  if (process.env.MTONE_DOCS_PREBUILT === "1") {
    expect(
      prebuilt,
      "Run npm run build:docs before checking shipped declarations",
    ).toBe(true);
  }
  const requireFromTest = createRequire(import.meta.url);
  const cssModules = workspacePackages.flatMap(({ pkg, styles }) =>
    styles.map(([key]) => {
      const specifier = pkg + key.slice(1);
      if (prebuilt) requireFromTest.resolve(specifier);
      return `declare module "${specifier}";`;
    }),
  );
  const inputs = new Map<string, string>();
  const samples: string[] = [];
  const virtualPath = (label: string) => resolve("tests/.docs-snippets", label);
  inputs.set(virtualPath("css.d.ts"), cssModules.join("\n"));
  const signature = virtualPath("component.d.ts");
  inputs.set(
    signature,
    'export type RenderableDemo = import("react").JSXElementConstructor<any>;',
  );

  function add(label: string, code: string | undefined) {
    expect(code?.trim(), `Missing copyable code for ${label}`).toBeTruthy();
    expect(
      inputs.has(virtualPath(label)),
      `Duplicate code label ${label}`,
    ).toBe(false);
    inputs.set(virtualPath(label), code!);
    samples.push(virtualPath(label));
  }

  for (const { name, code } of componentDocs) add(`catalog/${name}.tsx`, code);
  function addSections(page: string, sections: readonly DocSection[]) {
    for (const { id, Demo, source, ownsPanel, children } of sections) {
      if (Demo) {
        const label = `pages/${page}/${id}`;
        if (ownsPanel) {
          shown.length = 0;
          renderToStaticMarkup(<Demo />);
          expect(
            shown.length,
            `Missing playground code for ${label}`,
          ).toBeGreaterThan(0);
          shown.forEach((code, index) =>
            add(`${label}-${index + 1}.tsx`, code),
          );
        } else {
          add(`${label}.tsx`, source);
        }
      }
      if (children) addSections(page, children);
    }
  }
  for (const [page, sections] of Object.entries(docSections))
    addSections(page, sections);

  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    noUncheckedSideEffectImports: true,
    types: ["react", "react-dom", ...(prebuilt ? [] : ["node"])],
    // A fresh checkout can run npm test before it has the optional editor
    // build. The targeted job requires both declarations and uses package resolution.
    paths: prebuilt
      ? undefined
      : Object.fromEntries(
          workspacePackages.map(({ pkg, dir }) => [
            pkg,
            [resolve(dir, "src/index.ts")],
          ]),
        ),
  };
  const host = ts.createCompilerHost(options);
  const originalReadFile = host.readFile.bind(host);
  const originalFileExists = host.fileExists.bind(host);
  host.readFile = (file) => inputs.get(file) ?? originalReadFile(file);
  host.fileExists = (file) => inputs.has(file) || originalFileExists(file);
  const program = ts.createProgram([...inputs.keys()], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  expect(ts.formatDiagnostics(diagnostics, host)).toBe("");
  const checker = program.getTypeChecker();
  const declaration = program.getSourceFile(signature)!.statements[0];
  if (!ts.isTypeAliasDeclaration(declaration)) throw new Error("Missing demo component signature");
  const renderableDemo = checker.getTypeFromTypeNode(declaration.type);
  const missingExports = samples.filter((file) => {
    const source = program.getSourceFile(file)!;
    const module = checker.getSymbolAtLocation(source);
    return !module || !checker.getExportsOfModule(module).some((entry) => {
      if (entry.name !== "default" && !/^[A-Z]/.test(entry.name)) return false;
      const entity = entry.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(entry) : entry;
      if (!(entity.flags & ts.SymbolFlags.Value)) return false;
      const type = checker.getTypeOfSymbolAtLocation(entity, source);
      return !(type.flags & ts.TypeFlags.Any) && checker.isTypeAssignableTo(type, renderableDemo);
    });
  });
  expect(missingExports, "Each copyable demo exports a React component").toEqual([]);
  const count = samples.length;
  const resolution = prebuilt
    ? "built package declarations"
    : "workspace sources";
  console.info(`Compiled ${count} examples against ${resolution}.`);
}, 30_000);
