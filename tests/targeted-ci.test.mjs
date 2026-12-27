import { describe, expect, it } from "vitest";
import { browserRuns, makePlan, planFromGit, runBrowserChecks } from "../scripts/check-targeted-changes.mjs";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdtempSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tests = [
  "tests/basic.test.tsx",
  "tests/control-height.browser.mjs",
  "tests/component-layout.test.tsx",
  "tests/docs-categories.test.tsx",
  "tests/docs-search.browser.mjs",
  "tests/docs-search.test.tsx",
  "tests/list.browser.mjs",
  "tests/sidebar-navigation.browser.mjs",
  "tests/theme-palette.browser.mjs",
  "tests/shortcuts.test.tsx",
  "tests/spotlight.browser.mjs",
  "tests/docs-regression-proof.test.mjs",
  "tests/input-family.test.tsx",
  "tests/llms.test.ts",
  "tests/merge-verified.test.mjs",
  "tests/nav-submenu.browser.mjs",
  "tests/nav-submenu.test.tsx",
  "tests/navigation.test.tsx",
  "tests/page-layout.test.tsx",
  "tests/secondary-demo-registry.test.tsx",
  "tests/targeted-ci.test.mjs",
  "tests/table.test.tsx",
  "tests/table-advanced.test.tsx",
  "tests/table.browser.mjs",
  "tests/typography-languages.test.ts",
  "tests/typography-code.browser.mjs",
  "tests/tree-model.test.ts",
  "tests/tree.browser.mjs",
  "tests/tree.test.tsx",
];

describe("Targeted CI selection", () => {
  it.each(["packages/mtone/src/theme.css", "packages/mtone/src/interactive.css", "apps/docs/site.css"])(
    "adds cross-component style contracts when %s changes",
    (path) => {
      const contracts = ["tests/focus-unify.test.ts", "tests/styles.test.ts"];
      const plan = makePlan([path], [...tests, ...contracts]);
      expect(plan.docsBuild).toBe(true);
      expect(plan.unit).toEqual(expect.arrayContaining(contracts));
    },
  );

  it("builds shipped CSS when only its direct style contract changes", () => {
    const path = "tests/styles.test.ts";
    expect(makePlan([path], [...tests, path])).toMatchObject({
      docsBuild: true,
      unit: [path],
      browser: [],
    });
  });

  it.each(["calendar", "date-picker"])(
    "runs all three engines when %s browser acceptance tests change",
    (name) => {
      const path = `tests/${name}.browser.mjs`;
      const plan = makePlan([path], [path]);
      expect(browserRuns(plan)).toEqual(
        ["chromium", "firefox", "webkit"].map((browser) => ({ path, browser })),
      );
    },
  );

  it("checks both layouts and Splitter when the shared sidebar resize integration changes", () => {
    const layoutTests = [
      "tests/admin-layout.test.tsx", "tests/page-layout.test.tsx",
      "tests/page-layout.browser.mjs", "tests/splitter.test.tsx", "tests/splitter.browser.mjs",
    ];
    const plan = makePlan(["packages/mtone/src/sidebar-resize.tsx"], layoutTests);
    expect(plan.unmatched).toEqual([]);
    expect([...plan.unit, ...plan.browser].sort()).toEqual(layoutTests.sort());
  });
  it("keeps ordinary prose outside npm, unit and browser checks", () => {
    const plan = makePlan(["README.md", "docs/CONTRIBUTING-CI.md", "packages/mtone-blockeditor/README.md"], tests);
    expect(plan).toMatchObject({
      needsNpm: false,
      typecheck: false,
      docsBuild: false,
      packageSmoke: false,
      unit: [],
      browser: [],
    });
  });

  it.each(["llms.txt", "llms-full.txt"])("validates %s separately from prose", (file) => {
    const plan = makePlan([`packages/mtone/${file}`], tests);
    expect(plan).toMatchObject({
      unmatched: [],
      docsBuild: true,
      unit: ["tests/llms.test.ts"],
      browser: [],
    });
  });

  it.each([
    "scripts/generate-typography-languages.mjs",
    "packages/mtone/src/typography-languages.generated.ts",
    "packages/mtone/src/typography-language-loaders.generated.ts",
  ])("covers catalog consistency and built asset loading for %s", (path) => {
    const plan = makePlan([path], tests);
    expect(plan).toMatchObject({
      unmatched: [],
      docsBuild: true,
      packageSmoke: true,
      unit: ["tests/typography-languages.test.ts"],
      browser: ["tests/typography-code.browser.mjs"],
    });
  });

  it("continues independent browser checks and still fails the validation", () => {
    const list = "tests/list.browser.mjs";
    const next = "tests/tree.browser.mjs";
    const seen = [];
    expect(() => runBrowserChecks(makePlan([list, next], tests), (_, [path], { BROWSER }) => {
      seen.push([path, BROWSER]);
      if (path === list && BROWSER === "webkit") {
        throw Object.assign(new Error("browser assertion"), { status: 1 });
      }
    }, {})).toThrow("Targeted browser checks failed: tests/list.browser.mjs (webkit)");
    expect(seen).toEqual([
      [list, "chromium"], [list, "firefox"], [list, "webkit"], [next, "chromium"],
    ]);
  });

  it("uses docs checks and a build for a docs app change", () => {
    const plan = makePlan(["apps/docs/docs-app.tsx"], tests);
    expect(plan).toMatchObject({
      needsNpm: true,
      typecheck: true,
      docsBuild: true,
      packageSmoke: false,
    });
    expect(plan.unit).toContain("tests/docs-categories.test.tsx");
    expect(plan.browser).toContain("tests/docs-search.browser.mjs");
    expect(plan.unit).not.toContain("tests/tree.test.tsx");
  });

  it.each([
    "packages/mtone-blockeditor/src/editor-media.tsx",
    "packages/mtone-blockeditor/package.json",
    "packages/mtone-blockeditor/tsup.config.ts",
    "apps/docs/block-editor-demos.tsx",
    "apps/docs/public/block-editor-media/example.webm",
  ])("selects the editor coverage for %s", (path) => {
    const editor = [
      "tests/block-editor.test.tsx",
      "tests/block-editor-upload.test.tsx",
      "tests/block-editor-custom-blocks.test.tsx",
      "tests/block-editor-image-renderer.test.tsx",
      "tests/block-editor-stats.test.ts",
      "tests/block-editor.browser.mjs",
      "tests/block-editor-content.browser.mjs",
    ];
    const smoke = path.startsWith("packages/");
    const plan = makePlan([path], [...tests, ...editor]);
    expect(plan).toMatchObject({
      docsBuild: true,
      packageSmoke: smoke,
      editorSmoke: smoke,
      unmatched: [],
    });
    expect([...plan.unit, ...plan.browser]).toEqual(expect.arrayContaining(editor));
    expect(plan.unit).not.toContain("tests/tree.test.tsx");
  });

  it.each(["apps/docs/examples.tsx", "apps/docs/gallery-preview.tsx", "apps/docs/catalog/forms.ts"])(
    "covers rendered gallery cards and example compilation for %s",
    (path) => {
      const unit = ["tests/gallery-preview.test.tsx", "tests/docs-snippets.test.tsx"];
      const browser = "tests/gallery-preview.browser.mjs";
      const plan = makePlan([path], [...tests, ...unit, browser]);
      expect(plan.unit).toEqual(expect.arrayContaining(unit));
      expect(plan.browser).toContain(browser);
      const run = (_, [fixture], env) => {
        if (fixture === browser) expect(env.MTONE_DOCS_PREBUILT).toBe("1");
      };
      runBrowserChecks(plan, run, {});
    },
  );

  it("verifies both the shared panel and the code it presents", () => {
    const unit = ["tests/component-playgrounds-docs.test.tsx", "tests/docs-snippets.test.tsx", "tests/demo-source.test.tsx"];
    const browser = "tests/component-playgrounds-docs.browser.mjs";
    const plan = makePlan(["apps/docs/playgrounds/frame.tsx"], [...tests, ...unit, browser]);
    expect(plan.unit).toEqual(expect.arrayContaining(unit));
    expect(plan.browser).toContain(browser);
    expect(plan.editorSmoke).toBe(false);
    expect(makePlan(["tests/docs-snippets.test.tsx"], unit).docsBuild).toBe(true);
  });

  it.each(["form-control", "form-store", "date-picker", "input-number", "tree-select", "cascader"])(
    "checks the managed form contract when %s changes",
    (name) => {
      const form = ["tests/form.test.tsx", "tests/form-store.test.ts", "tests/form.browser.mjs"];
      const control = name === "input-number"
        ? "tests/input-family.test.tsx"
        : `tests/${name.startsWith("form") ? "date-picker" : name}.test.tsx`;
      const plan = makePlan([`packages/mtone/src/${name}.tsx`], [...form, control]);
      expect(plan.unmatched).toEqual([]);
      expect([...plan.unit, ...plan.browser]).toEqual(expect.arrayContaining([...form, control]));
    },
  );

  it("runs only the directly changed docs search fixture on all release engines", () => {
    const docsSearch = "tests/docs-search.browser.mjs";
    const tree = "tests/tree.browser.mjs";
    expect(browserRuns(makePlan([docsSearch, tree], tests))).toEqual([
      { path: docsSearch, browser: "chromium" },
      { path: docsSearch, browser: "firefox" },
      { path: docsSearch, browser: "webkit" },
      { path: tree, browser: "chromium" },
    ]);
    expect(browserRuns(makePlan(["apps/docs/docs-app.tsx"], tests))).toEqual([
      { path: docsSearch, browser: "chromium" },
    ]);
  });

  it.each([
    "tests/list.browser.mjs",
    "tests/sidebar-navigation.browser.mjs",
    "tests/theme-palette.browser.mjs",
  ])("preserves all release engines when %s is directly edited", (path) => {
    expect(browserRuns(makePlan([path], tests))).toEqual([
      { path, browser: "chromium" },
      { path, browser: "firefox" },
      { path, browser: "webkit" },
    ]);
  });

  it.each(["apps/docs/catalog.ts", "apps/docs/docs-app.tsx"])(
    "validates canonical component documentation routes when %s changes",
    (path) => {
      expect(makePlan([path], tests).unit).toContain("tests/component-layout.test.tsx");
    },
  );

  it("checks both keyboard shortcut integrations when the registry changes", () => {
    const plan = makePlan(["packages/mtone/src/shortcuts.tsx"], tests);
    expect(plan.unit).toContain("tests/shortcuts.test.tsx");
    expect(plan.unit).toContain("tests/docs-search.test.tsx");
    expect(plan.browser).toEqual(["tests/docs-search.browser.mjs", "tests/spotlight.browser.mjs"]);
  });

  it("runs the existing advanced table suite when DataTable changes", () => {
    const plan = makePlan(["packages/mtone/src/data-table.tsx"], tests);
    expect(plan.unmatched).toEqual([]);
    expect(plan.unit).toContain("tests/table-advanced.test.tsx");
    expect(plan.browser).toContain("tests/table.browser.mjs");
    expect(plan.packageSmoke).toBe(true);
  });

  it("maps navigation and fixtures to their actual component/browser tests, not unrelated checks", () => {
    const plan = makePlan(
      ["packages/mtone/src/navigation.tsx", "tests/fixtures/nav-submenu.html"],
      tests,
    );
    expect(plan.unit).toContain("tests/nav-submenu.test.tsx");
    expect(plan.unit).toContain("tests/navigation.test.tsx");
    expect(plan.browser).toContain("tests/nav-submenu.browser.mjs");
    expect(plan.unit).not.toContain("tests/tree.test.tsx");
  });

  it("recognizes component model/test names without silently dropping them", () => {
    const plan = makePlan(["packages/mtone/src/tree-model.ts"], tests);
    expect(plan.unit).toContain("tests/tree-model.test.ts");
    expect(plan.browser).toContain("tests/tree.browser.mjs");
  });

  it("checks consumers when shared pagination or confirmation internals change", () => {
    const inventory = [
      "tests/pagination.test.tsx",
      "tests/table-advanced.test.tsx",
      "tests/confirm-transaction.test.tsx",
      "tests/interactive.test.tsx",
      "tests/popconfirm.test.tsx",
    ];
    const pagination = makePlan(["packages/mtone/src/pagination-controls.tsx"], inventory);
    expect(pagination.unit).toEqual(inventory.slice(0, 2).sort());
    const confirm = makePlan(["packages/mtone/src/confirm-transaction.ts"], inventory);
    expect(confirm.unit).toEqual(inventory.slice(2).sort());
  });

  it("runs changed tests directly and deduplicates checks across paths", () => {
    const plan = makePlan(
      [
        "tests/tree.test.tsx",
        "tests/tree.browser.mjs",
        "packages/mtone/src/tree.tsx",
      ],
      tests,
    );
    expect(plan.unit.filter((p) => p === "tests/tree.test.tsx")).toHaveLength(
      1,
    );
    expect(
      plan.browser.filter((p) => p === "tests/tree.browser.mjs"),
    ).toHaveLength(1);
  });

  it("uses bounded representative smoke for unknown source and shared configuration", () => {
    const a = makePlan(["packages/mtone/src/new-widget.tsx"], tests);
    expect(a).toMatchObject({
      typecheck: true,
      docsBuild: true,
      packageSmoke: true,
    });
    expect(a.unit).toContain("tests/basic.test.tsx");
    expect(a.browser).toContain("tests/control-height.browser.mjs");
    expect(a.unmatched).toContain("packages/mtone/src/new-widget.tsx");
    const b = makePlan(
      ["package-lock.json", ".github/workflows/docs.yml"],
      tests,
    );
    expect(b.unit).toContain("tests/targeted-ci.test.mjs");
    expect(b.unit).not.toContain("tests/tree.test.tsx");
    expect(b.browser).not.toContain("tests/tree.browser.mjs");
  });

  it("selects a surviving check of the same family when a unit file is removed", () => {
    const plan = makePlan(["tests/tree-extra.test.tsx"], tests);
    expect(plan.unit).toContain("tests/tree.test.tsx");
    expect(plan.unit).not.toContain("tests/tree-extra.test.tsx");
  });

  it("takes both sides of a real rename from the exact ancestry diff without trusting cwd contents", () => {
    const dir = mkdtempSync(join(tmpdir(), "mtone-diff-"));
    const git = (...args) =>
      execFileSync("git", args, {
        cwd: dir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }).trim();
    try {
      git("init");
      mkdirSync(join(dir, "tests"));
      mkdirSync(join(dir, "packages/mtone/src"), { recursive: true });
      writeFileSync(
        join(dir, "packages/mtone/src/tree.tsx"),
        "export default 1;\n",
      );
      for (const file of ["tree.test.tsx", "navigation.test.tsx"])
        writeFileSync(join(dir, "tests", file), "// fixture\n");
      const commit = () => {
        git("add", ".");
        git(
          "-c",
          "user.name=test",
          "-c",
          "user.email=test@example.com",
          "commit",
          "--no-gpg-sign",
          "-m",
          "test",
        );
        return git("rev-parse", "HEAD");
      };
      const base = commit();
      git(
        "mv",
        "packages/mtone/src/tree.tsx",
        "packages/mtone/src/navigation.tsx",
      );
      const sha = commit();
      writeFileSync(
        join(dir, "tests", "ignore-untracked.test.tsx"),
        "// fixture\n",
      );
      expect(planFromGit({ cwd: dir, base, head: sha })).toMatchObject({
        changes: [
          "packages/mtone/src/navigation.tsx",
          "packages/mtone/src/tree.tsx",
        ],
        unit: ["tests/navigation.test.tsx", "tests/tree.test.tsx"],
      });
      expect(() => planFromGit({ cwd: dir, base: sha, head: base })).toThrow(
        /ancestor/i,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("Targeted CI command in a fresh checkout", () => {
  it("certifies a prose-only diff without node_modules or importing the generator", () => {
    const dir = mkdtempSync(join(tmpdir(), "mtone-prose-"));
    const git = (...args) =>
      execFileSync("git", args, {
        cwd: dir,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }).trim();
    try {
      git("init");
      mkdirSync(join(dir, "scripts"));
      const selector = join(dir, "scripts/check-targeted-changes.mjs");
      copyFileSync(
        join(process.cwd(), "scripts/check-targeted-changes.mjs"),
        selector,
      );
      writeFileSync(join(dir, "README.md"), "before\n");
      const commit = () => {
        git("add", ".");
        git(
          "-c",
          "user.name=test",
          "-c",
          "user.email=test@example.com",
          "commit",
          "--no-gpg-sign",
          "-m",
          "test",
        );
        return git("rev-parse", "HEAD");
      };
      const base = commit();
      writeFileSync(join(dir, "README.md"), "after\n");
      const sha = commit();
      const plan = JSON.parse(
        execFileSync(process.execPath, [selector, base, sha, "--run"], {
          cwd: dir,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        }),
      );
      expect(plan).toMatchObject({
        changes: ["README.md"],
        needsNpm: false,
        unit: [],
        browser: [],
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
