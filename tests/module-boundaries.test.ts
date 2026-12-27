import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import ts from "typescript";
import { expect, test } from "vitest";

const root = "packages/mtone/src";
const moduleName = (path: string) => path.replace(/\.tsx?$/, "");

function runtimeDependencyGraph() {
  const sources = readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((path) => [".ts", ".tsx"].includes(extname(path)) && !path.endsWith(".d.ts"));
  const names = new Set(sources.map(moduleName));

  return new Map(sources.map((file) => {
    // Remove type imports and type-only re-exports as the build does.
    const source = ts.transpileModule(readFileSync(join(root, file), "utf8"), {
      fileName: file,
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText;
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.ES2022, false, ts.ScriptKind.JS);
    const imports: string[] = [];
    for (const statement of ast.statements) {
      if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
      const specifier = statement.moduleSpecifier;
      if (!specifier || !ts.isStringLiteral(specifier) || !specifier.text.startsWith(".")) continue;
      const imported = moduleName(normalize(join(dirname(file), specifier.text)));
      if (names.has(imported)) imports.push(imported);
      else if (names.has(join(imported, "index"))) imports.push(join(imported, "index"));
    }
    return [moduleName(file), imports] as const;
  }));
}

test("component implementations avoid aggregate imports and static runtime cycles", () => {
  const graph = runtimeDependencyGraph();
  const seen = new Set<string>();
  const path: string[] = [];
  const cycles: string[] = [];
  function visit(name: string) {
    const start = path.indexOf(name);
    if (start >= 0) {
      cycles.push([...path.slice(start), name].join(" → "));
      return;
    }
    if (seen.has(name)) return;
    seen.add(name);
    path.push(name);
    for (const imported of graph.get(name) ?? []) visit(imported);
    path.pop();
  }
  for (const name of graph.keys()) visit(name);
  expect(cycles).toEqual([]);

  const aggregateNames = ["index", "basic", "interactive"];
  const aggregateConsumers = [...graph]
    .filter(([name, imports]) => name !== "index" && imports.some((imported) => aggregateNames.includes(imported)))
    .map(([name]) => name);
  expect(aggregateConsumers).toEqual([]);
});
