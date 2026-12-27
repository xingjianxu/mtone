import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium, expect, firefox, webkit } from "@playwright/test";
import { preview } from "vite";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const docsDist = fileURLToPath(new URL("../dist/docs/", import.meta.url));
if (process.env.MTONE_DOCS_PREBUILT !== "1") {
  execSync("npm run build:docs", { cwd: repoRoot, stdio: "inherit" });
}

const server = await preview({
  root: repoRoot,
  configFile: false,
  base: "/mtone/",
  build: { outDir: docsDist },
  preview: { host: "127.0.0.1", port: 5392, strictPort: true },
  logLevel: "error",
});
const base = "http://127.0.0.1:5392/mtone/";
let browser;
try {
  const engine = process.env.BROWSER || "chromium";
  const executablePath =
    engine === "chromium"
      ? process.env.CHROMIUM_PATH || process.env.CHROMIUM_EXECUTABLE_PATH
      : undefined;
  browser = await { chromium, firefox, webkit }[engine].launch({
    executablePath,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto(base + "#/gallery");
  const filter = page.getByRole("textbox", { name: "筛选组件总览" });
  const previews = page.locator(".gallery-preview");
  const checkVisibleCards = async (width, label = "default") => {
    await previews.first().waitFor();
    await expect(previews.locator("[data-gallery-preview]")).toHaveCount(
      await previews.count(),
    );
    const result = await previews.evaluateAll((stages) => {
      return stages.flatMap((stage) => {
        const sample = stage.querySelector("[data-gallery-preview]");
        const name = sample?.getAttribute("data-gallery-preview") || "missing";
        if (
          !sample?.firstElementChild ||
          sample.querySelector("[data-gallery-preview-missing]")
        ) {
          return [{ name, reason: "Preview is missing" }];
        }
        stage.scrollTop = 0;
        stage.scrollLeft = 0;
        const card = stage.getBoundingClientRect();
        const element = sample.getBoundingClientRect();
        return element.top < card.top - 1 || element.left < card.left - 1
          ? [{ name, reason: "Preview starts outside the reachable region" }]
          : [];
      });
    });
    assert.deepEqual(result, [], `${width}px / ${label}`);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
      `Gallery shell fits the viewport at ${width}px`,
    );
  };

  await previews.first().waitFor();
  const categories = await page.locator(".gallery-grid").evaluateAll((grids) =>
    grids.map((grid) => {
      const heading = grid.previousElementSibling;
      return [...heading.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent)
        .join("")
        .trim();
    }),
  );
  assert(categories.length > 0);
  for (const width of [320, 390, 421, 480, 768, 1024, 1201, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await checkVisibleCards(width);
  }

  const names = new Set();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const category of categories) {
      await filter.fill(category);
      await checkVisibleCards(width, category);
      const categoryNames = await previews
        .locator("[data-gallery-preview]")
        .evaluateAll((elements) =>
          elements.map((element) =>
            element.getAttribute("data-gallery-preview"),
          ),
        );
      for (const name of categoryNames) names.add(name);
    }
  }
  // The unit test verifies exact registry coverage. These family entries make sure
  // filtering exercises cards that are absent from the initial gallery.
  for (const name of [
    "AiModelSelector",
    "CascaderPanel",
    "ImagePreview",
    "BlockEditor",
  ]) {
    assert(names.has(name), name);
    await filter.fill(name);
    const card = page
      .locator(".gallery-card")
      .filter({ has: page.getByRole("link", { name, exact: true }) });
    await expect(card.locator("[data-gallery-preview]")).toHaveAttribute(
      "data-gallery-preview",
      name,
    );
    const href = await card
      .getByRole("link", { name, exact: true })
      .getAttribute("href");
    await card.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(base + href);
    await expect(
      page.getByRole("heading", { name: "页面未找到", exact: true }),
    ).toHaveCount(0);
    await page.goto(base + "#/gallery");
  }

  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 390, height: 844 });
  await checkVisibleCards(390, "dark mode");
  await filter.fill("Checkbox");
  const checkbox = previews
    .locator('[data-gallery-preview="Checkbox"]')
    .getByRole("checkbox");
  await expect(checkbox).toBeChecked();
  await checkbox.click();
  await expect(checkbox).not.toBeChecked();
  await filter.fill("");
  await page.getByRole("heading", { name: "组件总览", exact: true }).click();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog").getByRole("combobox")).toBeVisible();
  assert.deepEqual(pageErrors, []);
} finally {
  await browser?.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
