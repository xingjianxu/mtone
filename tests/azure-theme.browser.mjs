import { expect, chromium, firefox, webkit } from "@playwright/test";
import { resolve } from "node:path";

const name = process.env.BROWSER ?? "chromium";
const browser = await { chromium, firefox, webkit }[name].launch({
  headless: true,
  ...(name === "chromium" && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
});
try {
  const page = await browser.newPage({ colorScheme: "light" });
  const sample = `
    <button class="mt-nav-item mt-active">Current navigation</button>
    <div class="mt-tree-item" aria-selected="true">Selected node</div>
    <div class="mt-option" aria-selected="true">Selected option</div>
    <button class="mt-switch" data-checked><span class="mt-switch-thumb"></span></button>
    <button class="mt-checkbox" data-checked>✓</button>
    <button class="mt-btn mt-btn-outline" data-toggle-mode="background" aria-pressed="true">Toggle</button>
    <button class="mt-btn mt-btn-ghost" data-toggle-mode="icon" aria-pressed="true"><span class="mt-btn-section-start">★</span></button>`;
  await page.setContent(`
    <div class="mt-scope" data-mt-theme="light" id="shared">
      <div style="--mt-selected-bg: #d8ebd9; --mt-selected-text: #23613a; --mt-option-hover-bg: #eeeeff; --mt-field-error-border: #994444; --mt-field-warning-border: #866600; --mt-status-success-icon: #357652; --mt-status-error-icon: #9b3744; --mt-status-error-text: #982d40" id="role-overrides">
        ${sample}
        <div class="mt-option" data-highlighted>Hover option</div>
        <input class="mt-input" aria-invalid="true">
        <div class="mt-auto-complete" data-status="warning"></div>
        <div class="mt-result" data-status="success"><span class="mt-result-icon"></span></div>
        <div class="mt-result" data-status="error"><span class="mt-result-icon"></span></div>
        <div class="mt-tree-load-error">Failed</div>
        <div class="mt-nav-item mt-active" style="--mt-nav-selected: #e5e5e5; --mt-nav-current-text: #262626" id="legacy">Old override</div>
      </div>
    </div>
    <div id="standalone">${sample}</div>
    <div class="mt-scope" data-mt-theme="system" id="system">${sample}</div>
    <div class="mt-scope" data-mt-theme="light" data-mt-theme-preset="azure" id="explicit">
      ${sample}
      <div class="mt-scope" data-mt-theme="light" data-mt-theme-preset="original" id="original">${sample}</div>
      <div class="mt-scope" data-mt-theme="dark" data-mt-theme-preset="reading" style="--mt-nav-selected: #2d3b2b" id="custom">${sample}</div>
    </div>`);
  await page.addStyleTag({ path: resolve(process.env.THEME_CSS_PATH ?? "packages/mtone/dist/styles.css") });
  for (const kind of [".mt-nav-item", ".mt-tree-item", ".mt-option"]) {
    const selected = page.locator(`#role-overrides > ${kind}`).first();
    await expect(selected).toHaveCSS("background-color", "rgb(216, 235, 217)");
    await expect(selected).toHaveCSS("color", "rgb(35, 97, 58)");
  }
  await expect(page.locator("#role-overrides .mt-option[data-highlighted]")).toHaveCSS("background-color", "rgb(238, 238, 255)");
  await expect(page.locator("#role-overrides .mt-input")).toHaveCSS("border-top-color", "rgb(153, 68, 68)");
  await expect(page.locator("#role-overrides .mt-auto-complete")).toHaveCSS("border-top-color", "rgb(134, 102, 0)");
  await expect(page.locator('#role-overrides [data-status="success"] .mt-result-icon')).toHaveCSS("color", "rgb(53, 118, 82)");
  await expect(page.locator('#role-overrides [data-status="error"] .mt-result-icon')).toHaveCSS("color", "rgb(155, 55, 68)");
  await expect(page.locator("#role-overrides .mt-tree-load-error")).toHaveCSS("color", "rgb(152, 45, 64)");
  await expect(page.locator("#legacy")).toHaveCSS("background-color", "rgb(229, 229, 229)");
  await expect(page.locator("#legacy")).toHaveCSS("color", "rgb(38, 38, 38)");
  const light = { surface: "rgb(233, 242, 255)", text: "rgb(37, 97, 173)", toggle: "rgb(37, 97, 173)", ink: "rgb(255, 255, 255)" };
  const dark = { surface: "rgb(36, 56, 79)", text: "rgb(188, 217, 255)", toggle: "rgb(77, 135, 204)", ink: "rgb(10, 23, 38)" };
  const expectAzure = async (scope, spec) => {
    for (const klass of [".mt-nav-item", ".mt-tree-item", ".mt-option"]) {
      await expect(page.locator(`#${scope} > ${klass}`)).toHaveCSS("background-color", spec.surface);
      await expect(page.locator(`#${scope} > ${klass}`)).toHaveCSS("color", spec.text);
    }
    for (const klass of [".mt-switch", ".mt-checkbox", ".mt-btn-outline"]) {
      await expect(page.locator(`#${scope} > ${klass}`)).toHaveCSS("background-color", spec.toggle);
    }
    await expect(page.locator(`#${scope} .mt-switch-thumb`).first()).toHaveCSS("background-color", spec.ink);
    await expect(page.locator(`#${scope} .mt-btn-ghost .mt-btn-section-start`).first()).toHaveCSS("color", spec.text);
  };
  for (const scope of ["standalone", "system", "explicit"]) await expectAzure(scope, light);
  await expect(page.locator("#original > .mt-nav-item")).toHaveCSS("background-color", "rgb(229, 229, 229)");
  await expect(page.locator("#original > .mt-tree-item")).toHaveCSS("color", "rgb(55, 53, 47)");
  await expect(page.locator("#original > .mt-switch")).toHaveCSS("background-color", "rgb(55, 53, 47)");
  await expect(page.locator("#custom > .mt-nav-item")).toHaveCSS("background-color", "rgb(45, 59, 43)");
  await expect(page.locator("#custom > .mt-switch")).toHaveCSS("background-color", "rgb(238, 236, 232)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expectAzure("system", dark);
  await expectAzure("explicit", light);
  await page.emulateMedia({ colorScheme: "light" });
  await expectAzure("system", light);
} finally {
  await browser.close();
}
