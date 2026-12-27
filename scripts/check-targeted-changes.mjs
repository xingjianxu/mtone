import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const exactSha = /^[0-9a-f]{40}$/;
const unitPattern = /^tests\/[a-z0-9-]+\.test\.[cm]?[jt]sx?$/;
const browserPattern = /^tests\/[a-z0-9-]+\.browser\.mjs$/;
const docsSearchBrowser = "tests/docs-search.browser.mjs";
const galleryBrowser = "tests/gallery-preview.browser.mjs";
const prebuiltDocsChecks = new Set([docsSearchBrowser, galleryBrowser, "tests/component-layout.browser.mjs"]);
const snippetsCheck = "tests/docs-snippets.test.tsx";
const releaseBrowsers = ["chromium", "firefox", "webkit"];
const crossBrowserFixtures = new Set([
  docsSearchBrowser,
  "tests/calendar.browser.mjs",
  "tests/date-picker.browser.mjs",
  "tests/common-demos.browser.mjs",
  "tests/control-height.browser.mjs",
  "tests/form-placeholder.browser.mjs",
  "tests/file-manager.browser.mjs",
  "tests/inline-list.browser.mjs",
  "tests/pagination.browser.mjs",
  "tests/list.browser.mjs",
  "tests/nav-submenu.browser.mjs",
  "tests/sidebar-navigation.browser.mjs",
  "tests/theme-palette.browser.mjs",
]);
const stem = (path) => path.toLowerCase().split("/").at(-1).split(".")[0];
const testName = (path) =>
  path
    .split("/")
    .at(-1)
    .replace(/\.(test|browser)\..*$/, "");
const unique = (items) => [...new Set(items)].sort();
const formFields = ["select", "date-picker", "input-family", "tree-select", "cascader"];

const aliases = {
  "action-bar": ["component-playgrounds-docs"],
  "admin-layout": [
    "navigation",
    "nav-submenu",
    "sidebar-navigation",
    "page-layout",
  ],
  "ai-activity": ["ai-elements"],
  "ai-chat": ["ai-elements"],
  "ai-evidence": ["ai-elements"],
  avatar: ["avatar-popconfirm"],
  button: ["basic", "button-group", "button-sections", "control-height", "field-focus"],
  "button-size-context": ["button-group", "button-sections", "control-height"],
  basic: [
    "button-group",
    "button-sections",
    "divider",
    "progress",
    "typography",
  ],
  "calendar-model": ["calendar"],
  cascader: ["form"],
  classnames: ["basic", "module-boundaries"],
  "clear-mark": ["component-motion", "input-family", "field-focus"],
  carousel: ["component-playgrounds-docs"],
  collapse: ["component-playgrounds-docs"],
  accordion: ["component-playgrounds-docs"],
  "spin-indicator": ["spin"],
  "slide-navigation": ["carousel", "image"],
  drawer: ["modal-layout"],
  watermark: ["component-playgrounds-docs", "modal-layout"],
  "confirm-transaction": ["interactive", "popconfirm", "avatar-popconfirm", "modal-layout"],
  "control-icon": ["component-motion", "field-focus"],
  data: ["list", "data-list", "table-advanced"],
  "date-picker": ["form"],
  "date-picker-popup": ["date-picker", "form"],
  dialog: ["interactive", "modal-layout"],
  "document-items": ["basic", "list"],
  empty: ["basic", "component-playgrounds-docs"],
  "file-manager-model": ["file-manager"],
  "file-manager-example": ["file-manager"],
  "data-list-viewport": ["list", "data-list"],
  "data-table": ["table"],
  "layout-widths": ["container", "page-layout"],
  "fieldset-context": ["fieldset", "form"],
  "floating-owner": ["hover-card-portals", "dropdown", "menu", "select-layout"],
  form: formFields,
  "form-control": ["form", ...formFields],
  "form-store": ["form", ...formFields],
  input: ["auto-complete", "field-focus", "control-height"],
  "input-number": ["input-family", "control-height", "form"],
  motion: [
    "component-motion", "navigation", "nav-submenu", "interactive", "menu",
    "menubar", "dropdown", "modal-layout", "select", "select-layout",
    "hover-card", "image", "avatar-popconfirm", "date-picker", "tree-select",
    "cascader", "auto-complete",
  ],
  "motion-presence": ["action-bar", "component-motion", "mentions", "loading-overlay"],
  interactive: [
    "menu",
    "menubar",
    "select-layout",
    "select-focus",
    "date-picker",
    "modal-layout",
    "dropdown",
    "button-group",
  ],
  "interaction-types": ["interactive", "select", "module-boundaries"],
  kbd: ["component-playgrounds-docs"],
  layout: [
    "admin-layout",
    "sidebar-navigation",
    "nav-submenu",
    "page-layout",
    "splitter",
    "showcase",
  ],
  "mentions-model": ["mentions"],
  "nav-submenu": ["navigation", "sidebar-navigation"],
  navigation: [
    "breadcrumb",
    "nav-submenu",
    "sidebar-navigation",
    "admin-layout",
  ],
  "pagination-controls": ["pagination", "table"],
  popconfirm: ["avatar-popconfirm"],
  popover: ["interactive", "menu", "dropdown", "modal-layout"],
  "scroll-layout-parts": ["scroll-layout", "page-layout", "app-layout"],
  "selection-controls": ["interactive", "form", "fieldset", "radio-group"],
  select: ["form"],
  shortcuts: ["spotlight", "docs-search"],
  "sidebar-resize": ["admin-layout", "page-layout", "splitter"],
  skeleton: ["basic", "component-playgrounds-docs"],
  "splitter-utils": ["splitter"],
  spinner: ["spin", "basic"],
  "table-filter": ["table"],
  "table-model": ["table"],
  "table-pagination": ["table"],
  "table-selection": ["table"],
  "table-types": ["table"],
  theme: ["theme-palette", "theme-docs", "color-theme"],
  "theme-provider": ["basic", "module-boundaries", "theme-palette", "theme-docs", "color-theme"],
  "tooltip-floating": ["tooltip", "hover-card-portals"],
  "toolbar-search": ["table", "data-list"],
  "toolbar-slot": ["table", "data-list", "toolbar"],
  transfer: ["theme-palette"],
  "tree-model": ["tree"],
  "tree-drag-visual": ["tree"],
  "tree-select": ["form"],
  "tree-types": ["tree", "tree-select"],
};

const styleUnits = ["tests/focus-unify.test.ts", "tests/styles.test.ts"];
const sharedUnits = [
  "tests/basic.test.tsx",
  "tests/input-family.test.tsx",
  "tests/navigation.test.tsx",
  "tests/table-advanced.test.tsx",
  "tests/theme-palette.test.ts",
];
const sharedBrowser = [
  "tests/control-height.browser.mjs",
  "tests/theme-palette.browser.mjs",
];
const ciUnits = [
  "tests/docs-regression-proof.test.mjs",
  "tests/merge-verified.test.mjs",
  "tests/release.test.ts",
  "tests/targeted-ci.test.mjs",
];
const appUnits = [
  "tests/component-layout.test.tsx",
  "tests/docs-categories.test.tsx",
  "tests/docs.test.tsx",
  "tests/docs-demo-workflows.test.tsx",
  "tests/secondary-demo-registry.test.tsx",
  "tests/llms.test.ts",
  snippetsCheck,
];
const docsNavigation = /^apps\/docs\/(?:docs-(?!.*\.css$)|component-(?:choices|navigation|page)|demo-loaders|compose-sections|main\.|catalog(?:\.|\/)|app-shell|app-layout|theme|index\.html)/;
const docsGallery = /^apps\/docs\/(?:examples(?:-index)?\.|gallery(?:[-./]|$)|docs-(?:app|shell|routes|groups|index)|catalog(?:\.|\/)|site\.css)/;
const docsPlayground = /^apps\/docs\/(?:playgrounds\/|common-demos\/|(?:component-page|demo-panel|demo-loaders|compose-sections|demo-sections|doc-section|list-demos|code-block)\.)/;
const docsEditor = /^apps\/docs\/(?:block-editor(?:[-./]|$)|public\/block-editor-media\/|catalog\/forms\.ts$)/;
const editorPackage = /^packages\/mtone-blockeditor\//;
const sharedPackage = new Set([
  "packages/mtone/src/index.ts",
  "packages/mtone/src/styles.css",
  "packages/mtone/src/theme.css",
  "packages/mtone/package.json",
  "package.json",
  "package-lock.json",
  ".npmrc",
]);
const prose = (path) => /\.(?:md|mdx)$|(?:^|\/)(?:LICENSE|NOTICE)(?:\.[^/]*)?$/.test(path);
const ciFiles = (path) =>
  path.startsWith(".github/workflows/") ||
  /^scripts\/(?:check-targeted-changes|merge-verified|verify-docs-regression|check-release)\.mjs$/.test(
    path,
  );
const matches = (name, family) =>
  name === family || name.startsWith(family + "-");

export function makePlan(changes, testFiles) {
  const inventory = unique(testFiles).filter(
    (path) => unitPattern.test(path) || browserPattern.test(path),
  );
  const known = new Set(inventory);
  const plan = {
    changes: unique(changes),
    unmatched: [],
    needsNpm: false,
    typecheck: false,
    docsBuild: false,
    packageSmoke: false,
    editorSmoke: false,
    unit: new Set(),
    browser: new Set(),
  };
  function add(paths) {
    for (const path of paths) {
      if (known.has(path))
        plan[unitPattern.test(path) ? "unit" : "browser"].add(path);
    }
  }
  function nearestFamily(name) {
    return unique([...Object.keys(aliases), ...inventory.map(testName)])
      .filter((family) => matches(name, family))
      .sort((a, b) => b.length - a.length)[0];
  }
  function component(family, { withBrowsers = true } = {}) {
    const namespaces = [family, ...(aliases[family] ?? [])];
    const hits = inventory.filter(
      (path) =>
        (withBrowsers || unitPattern.test(path)) &&
        namespaces.some((name) => matches(testName(path), name)),
    );
    add(hits);
    return hits.length > 0;
  }
  function build({ typecheck = true, packageSmoke = false } = {}) {
    plan.docsBuild = true;
    plan.typecheck ||= typecheck;
    plan.packageSmoke ||= packageSmoke;
  }
  function shared(path) {
    build({ packageSmoke: true });
    add([...sharedUnits, ...sharedBrowser]);
    if (path === "packages/mtone/src/theme.css") component("theme");
    if (path === "packages/mtone/src/styles.css") component("component-motion");
  }
  function checkEditor({ smoke }) {
    build({ packageSmoke: smoke });
    plan.editorSmoke ||= smoke;
    component("block-editor");
  }
  function unknown(path) {
    plan.unmatched.push(path);
    shared(path);
  }
  for (const path of plan.changes) {
    if (prose(path)) continue;

    // These contracts span several stylesheets; component-name matching misses them.
    if (path.endsWith(".css") &&
        (path.startsWith("packages/mtone/src/") || path.startsWith("apps/docs/"))) {
      add(styleUnits);
    }

    if (
      /^packages\/mtone\/llms(?:-full)?\.txt$/.test(path) ||
      path === "scripts/generate-llms.mjs"
    ) {
      build({ typecheck: false });
      add(["tests/llms.test.ts"]);
    } else if (
      path === "scripts/generate-typography-languages.mjs" ||
      /^packages\/mtone\/src\/typography-(?:languages\.generated|language-loaders\.generated|language|highlight|code-tokens)\.tsx?$/.test(path)
    ) {
      build({ packageSmoke: true });
      component("typography");
    } else if (ciFiles(path)) {
      add(ciUnits);
    } else if (
      sharedPackage.has(path) ||
      path === "scripts/package-smoke.mjs" ||
      /^(?:tsconfig[^/]*\.json|(?:vite|vitest)\.config\.[^/]+|tests\/setup\.ts)$/.test(
        path,
      )
    ) {
      shared(path);
      add(ciUnits);
      if (path === "package-lock.json" || path === "package.json" || path === "scripts/package-smoke.mjs") {
        checkEditor({ smoke: true });
      }
    } else if (editorPackage.test(path)) {
      checkEditor({ smoke: true });
    } else if (path.startsWith("apps/docs/")) {
      build();
      add(appUnits);
      if (docsNavigation.test(path)) {
        add([docsSearchBrowser, "tests/docs-search.test.tsx", "tests/docs-navigation.test.tsx"]);
      }
      if (docsGallery.test(path)) {
        add([galleryBrowser, "tests/gallery-preview.test.tsx"]);
      }
      if (docsPlayground.test(path)) {
        add([
          "tests/component-playgrounds-docs.test.tsx",
          "tests/component-playgrounds-docs.browser.mjs",
          "tests/common-demos.test.tsx",
          "tests/demo-source.test.tsx",
        ]);
      }
      if (path.startsWith("apps/docs/common-demos/")) add(["tests/common-demos.browser.mjs"]);
      if (docsEditor.test(path)) checkEditor({ smoke: false });
      if (/^apps\/docs\/.*(?:css|layout|showcase)/.test(path))
        add([
          "tests/component-layout.browser.mjs",
          "tests/showcase.browser.mjs",
        ]);
      // Match the longest supported component prefix for a renamed/edited demo.
      const name = stem(path).replace(/examples?(?:-|$)/, "-");
      const family = nearestFamily(name);
      if (family) component(family, { withBrowsers: false });
    } else if (path.startsWith("packages/mtone/src/")) {
      build({ packageSmoke: true });
      if (!path.endsWith(".css")) add([snippetsCheck, "tests/module-boundaries.test.ts"]);
      if (!component(stem(path))) unknown(path);
    } else if (unitPattern.test(path) || browserPattern.test(path)) {
      if (path === "tests/styles.test.ts" || path === snippetsCheck) build({ typecheck: false });
      if (known.has(path)) add([path]);
      else {
        const family = nearestFamily(testName(path));
        if (!family || !component(family)) unknown(path);
      }
    } else if (path.startsWith("tests/fixtures/")) {
      if (!component(stem(path))) unknown(path);
    } else {
      // Unknown files deliberately get a bounded, visible smoke, not a no-op or full suite.
      unknown(path);
    }
  }
  if (plan.browser.size) build({ typecheck: false });
  plan.needsNpm =
    plan.typecheck ||
    plan.docsBuild ||
    plan.packageSmoke ||
    plan.unit.size > 0 ||
    plan.browser.size > 0;
  return { ...plan, unit: unique(plan.unit), browser: unique(plan.browser) };
}

export function planFromGit({ cwd = process.cwd(), base, head }) {
  if (
    !exactSha.test(base) ||
    !exactSha.test(head) ||
    /^0+$/.test(base) ||
    base === head
  ) {
    throw new Error(
      "Distinct exact candidate and master baseline SHA values are required.",
    );
  }
  const git = (...args) =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, GIT_NO_REPLACE_OBJECTS: "1" },
      maxBuffer: 16 * 1024 * 1024,
    });
  try {
    if (
      git("rev-parse", "--verify", base + "^{commit}").trim() !== base ||
      git("rev-parse", "--verify", head + "^{commit}").trim() !== head
    ) {
      throw new Error();
    }
    git("merge-base", "--is-ancestor", base, head);
  } catch {
    throw new Error(
      "Master baseline must be an exact ancestor of the candidate.",
    );
  }
  const split = (raw) => raw.split("\0").filter(Boolean);
  // Turning rename detection off ensures both prior and new paths participate.
  const paths = split(
    git("diff", "--name-only", "--no-renames", "-z", base, head, "--"),
  );
  const tests = split(
    git("ls-tree", "-r", "--name-only", "-z", head, "--", "tests"),
  );
  return makePlan(paths, tests);
}

export function browserRuns(plan) {
  return plan.browser.flatMap((path) => {
    const browsers = crossBrowserFixtures.has(path) && plan.changes.includes(path)
      ? releaseBrowsers
      : ["chromium"];
    return browsers.map((browser) => ({ path, browser }));
  });
}

export function runBrowserChecks(plan, run, env = process.env) {
  const failures = [];
  for (const { path, browser } of browserRuns(plan)) {
    const label = `${path} (${browser})`;
    const started = performance.now();
    console.log(`Running ${label}`);
    try {
      run(process.execPath, [path], {
        ...env,
        BROWSER: browser,
        ...(prebuiltDocsChecks.has(path) && plan.docsBuild
          ? { MTONE_DOCS_PREBUILT: "1" }
          : {}),
      });
    } catch (error) {
      // A test failure is independent; a failed spawn or signal is not.
      if (!Number.isInteger(error.status) || error.status === 0) throw error;
      failures.push(label);
    } finally {
      console.log(`Finished ${label} in ${((performance.now() - started) / 1000).toFixed(1)}s`);
    }
  }
  if (failures.length) throw new Error(`Targeted browser checks failed: ${failures.join(", ")}`);
}

function runPlan(plan) {
  const run = (file, args, env = process.env) =>
    execFileSync(file, args, {
      stdio: "inherit",
      env,
    });
  if (plan.typecheck) run("npm", ["run", "typecheck"]);
  if (plan.docsBuild) {
    run("npm", ["run", "build:docs"]);
    run("cmp", ["packages/mtone/llms.txt", "dist/docs/llms.txt"]);
  }
  if (plan.unit.length) {
    // Passing at least one concrete test filename is an invariant of this branch.
    run("npm", ["exec", "--", "vitest", "run", ...plan.unit], {
      ...process.env,
      ...(plan.docsBuild ? { MTONE_DOCS_PREBUILT: "1" } : {}),
    });
  }
  if (plan.packageSmoke) {
    run("npm", ["run", "test:package", ...(plan.editorSmoke ? ["--", "--with-editor"] : [])]);
  }
  if (plan.browser.length) {
    // Preserve all release engines for directly edited cross-browser fixtures.
    run("npm", [
      "exec",
      "--",
      "playwright",
      "install",
      "--with-deps",
      ...releaseBrowsers,
    ]);
    runBrowserChecks(plan, run);
  }
  // Prose-only plans cannot change reference inputs and use no dependencies.
  if (plan.needsNpm) run(process.execPath, ["scripts/generate-llms.mjs"]);
}

function main() {
  const [base, head, mode, ...extra] = process.argv.slice(2);
  if (
    extra.length ||
    (mode !== undefined && !["--run", "--plan"].includes(mode))
  ) {
    throw new Error(
      "Usage: node scripts/check-targeted-changes.mjs <master-base-SHA> <candidate-SHA> [--plan|--run]",
    );
  }
  const plan = planFromGit({ base, head });
  console.log(JSON.stringify(plan, null, 2));
  if (mode === "--plan" && process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `needs_npm=${plan.needsNpm}\n`);
  if (mode === "--run") runPlan(plan);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
