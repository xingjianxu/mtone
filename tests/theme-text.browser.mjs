import { chromium, expect, firefox, webkit } from "@playwright/test";
import { createServer } from "vite";

const engine = process.env.BROWSER || "chromium";
const server = await createServer({
  server: { host: "127.0.0.1", port: 0 },
  optimizeDeps: { entries: ["tests/fixtures/theme-text.html"] },
  logLevel: "error",
});
await server.listen();
let browser;

const palette = {
  light: {
    text: "#37352f", "fg-text": "#494742", "fg-secondary": "#62605a", muted: "#746f67", "fg-disabled": "#96938d",
    placeholder: "#696863", card: "#ffffff", subtle: "#f7f7f5",
  },
  dark: {
    text: "#eeece8", "fg-text": "#d6d3cc", "fg-secondary": "#b0aca5", muted: "#99958e", "fg-disabled": "#75716b",
    placeholder: "#aeaaa4", card: "#20201f", subtle: "#262624",
  },
};
const rgb = (hex) => "rgb(" + hex.slice(1).match(/../g).map((channel) => parseInt(channel, 16)).join(", ") + ")";
const luminance = (color) => color.match(/\d+(?:\.\d+)?/g).slice(0, 3).map((channel) => {
  const intensity = Number(channel) / 255;
  return intensity <= 0.04045 ? intensity / 12.92 : ((intensity + 0.055) / 1.055) ** 2.4;
}).reduce((result, channel, index) => result + channel * [0.2126, 0.7152, 0.0722][index], 0);
const ratio = (first, second) => {
  const levels = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (levels[0] + 0.05) / (levels[1] + 0.05);
};

const readSurface = (locator) => locator.evaluate((node) => {
  const style = getComputedStyle(node);
  const foreground = Object.fromEntries(Array.from(node.querySelectorAll("[data-color-role]"), (sample) => [
    sample.dataset.colorRole, getComputedStyle(sample).color,
  ]));
  return { background: style.backgroundColor, foreground };
});

try {
  browser = await { chromium, firefox, webkit }[engine].launch({
    executablePath: engine === "chromium" ? process.env.CHROMIUM_PATH : undefined,
  });
  const page = await browser.newPage({ colorScheme: "light", reducedMotion: "reduce" });
  const url = new URL("/tests/fixtures/theme-text.html", server.resolvedUrls.local[0]).href;
  const scope = (name) => page.locator(`[data-theme-case="${name}"]`);
  const roles = ["text", "fg-text", "fg-secondary", "muted", "fg-disabled"];
  const summary = new Set();

  async function expectPaint(name, mode) {
    const scoped = scope(name);
    const expected = palette[mode];
    await expect(scoped).toBeVisible();
    for (const surface of ["card", "subtle"]) {
      const element = scoped.locator(`[data-surface="${surface}"]`);
      await expect(element.locator('[data-color-role="fg-secondary"]')).toHaveCSS("color", rgb(expected["fg-secondary"]));
      const { foreground, background } = await readSurface(element);
      expect(background).toBe(rgb(expected[surface]));
      for (const role of roles) {
        expect(foreground[role]).toBe(rgb(expected[role]));
        const contrast = ratio(foreground[role], background);
        if (role !== "fg-disabled") expect(contrast, `${mode} ${surface} ${role}`).toBeGreaterThanOrEqual(4.5);
        summary.add(`${mode} ${surface} ${role}: ${contrast.toFixed(2)}:1`);
      }
      const disabled = element.locator('[data-color-role="fg-disabled"]');
      await expect(disabled).toBeDisabled();
      await expect(disabled).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    }
    const selected = scoped.getByRole("button", { name: "Selected label" });
    await expect(selected).toHaveAttribute("aria-pressed", "true");
    const selectedRatio = await selected.evaluate((node) => {
      const style = getComputedStyle(node);
      return [style.color, style.backgroundColor];
    }).then(([ink, bg]) => ratio(ink, bg));
    expect(selectedRatio, `${mode} selected ${name}`).toBeGreaterThanOrEqual(4.5);
    summary.add(`${mode} ${name === "nested-dark" ? "Original" : "Azure"} selected: ${selectedRatio.toFixed(2)}:1`);

    await expect(scoped.getByRole("columnheader", { name:"Column sample" })).toHaveCSS("color", rgb(expected["fg-secondary"]));
    for (const control of [
      scoped.getByRole("button", { name:"Disabled action" }),
      scoped.getByText("Disabled secondary label"),
      scoped.getByRole("textbox", { name:"Disabled field" }),
      scoped.getByRole("textbox", { name:"Disabled decorated" }),
      scoped.getByRole("tab", { name:"Disabled tab" }),
    ]) {
      await expect(control).toHaveCSS("color", rgb(expected["fg-disabled"]));
      await expect(control).toHaveCSS("opacity", "1");
    }
    await expect(scoped.getByRole("textbox", { name:"Disabled decorated" }).locator("..")).toHaveCSS("opacity", "1");
    const input = await scoped.getByRole("textbox", { name: "Input sample" }).evaluate((node) => ({
      ink: getComputedStyle(node, "::placeholder").color,
      bg: getComputedStyle(node).backgroundColor,
    }));
    expect(input.ink).toBe(rgb(expected.placeholder));
    expect(ratio(input.ink, input.bg)).toBeGreaterThanOrEqual(4.5);
    await expect(scoped.getByRole("link", { name: "Enabled link" })).toHaveCSS("color", rgb(expected["fg-text"]));
  }

  for (const query of ["", "?reset"]) {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(url + query);
    await expectPaint("system", "light");
    await expectPaint("nested-dark", "dark");
    await page.emulateMedia({ colorScheme: "dark" });
    await expectPaint("system", "dark");
    await expectPaint("nested-light", "light");

    await page.getByRole("button", { name: "Open Stock dialog" }).click();
    const stockDialog = page.getByRole("dialog", { name: "Stock dialog" });
    for (const mode of ["dark", "light"]) {
      await page.emulateMedia({ colorScheme: mode });
      await expect(stockDialog).toHaveCSS("background-color", rgb(palette[mode].card));
      const { foreground, background } = await readSurface(stockDialog);
      for (const role of roles.filter(role => role !== "fg-disabled")) {
        expect(foreground[role]).toBe(rgb(palette[mode][role]));
        const contrast = ratio(foreground[role], background);
        expect(contrast, `${mode} portalled dialog ${role}`).toBeGreaterThanOrEqual(4.5);
        summary.add(`${mode} portalled dialog ${role}: ${contrast.toFixed(2)}:1`);
      }
    }
    await page.keyboard.press("Escape");
    await expect(stockDialog).toBeHidden();
    await page.emulateMedia({ colorScheme: "dark" });

    await page.getByRole("button", { name: "Open Custom dialog" }).click();
    const dialog = page.getByRole("dialog", { name: "Custom dialog" });
    await expect(dialog).toBeVisible();
    // This is a real React portal outside the provider's DOM subtree.
    await expect(scope("custom").getByRole("dialog")).toHaveCount(0);
    await expect(dialog).toHaveCSS("background-color", rgb(palette.dark.card));
    await expect(dialog).toHaveCSS("color", rgb("#182736"));
    const paints = await readSurface(dialog);
    expect(paints.foreground).toEqual({
      text: rgb("#d400d4"), "fg-text": rgb("#182736"), "fg-secondary": rgb("#304050"),
      muted: rgb("#485868"), "fg-disabled": rgb("#607080"),
    });
    await expect(dialog.getByRole("textbox", { name: "Custom input" })).toHaveCSS("color", rgb("#182736"));
    await expect(dialog.getByText("Muted description")).toHaveCSS("color", rgb("#485868"));
    await expect(dialog.getByText("Secondary sample")).toHaveCSS("color", rgb("#304050"));
    await expect(dialog.getByText("Legacy error color")).toHaveCSS("color", rgb("#972724"));
    expect(await dialog.getByRole("textbox", { name: "Custom input" }).evaluate((node) =>
      getComputedStyle(node, "::placeholder").color)).toBe(rgb("#526272"));
    await page.emulateMedia({ colorScheme: "light" });
    await expect(dialog).toHaveCSS("background-color", rgb(palette.light.card));
    await expect(dialog).toHaveCSS("color", rgb("#182736"));
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
  const scoped = scope("interaction");
  await expect(scoped.getByText("Opt-in prose")).toHaveCSS("color", rgb("#d400d4"));
  await expect(scoped.getByRole("button", { name: "Toggle sample" })).toHaveCSS("color", rgb("#182736"));
  const collapse = scoped.locator(".mt-card-collapse-toggle");
  await collapse.hover();
  await expect(collapse).toHaveCSS("color", rgb("#182736"));
  const combobox = scoped.getByRole("combobox", { name: "Scoped select" });
  await expect(combobox).toHaveCSS("color", rgb("#182736"));
  await combobox.press("ArrowDown");
  expect(await combobox.evaluate(node => getComputedStyle(node, "::placeholder").color)).toBe(rgb("#536475"));
  await expect(page.locator(".mt-select-inline-popup")).toHaveCSS("color", rgb("#182736"));
  await combobox.press("Escape");

  for (const mode of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: mode });
    await scope("system").getByRole("button", { name: "Open shortcuts" }).press("ArrowDown");
    const row = page.getByRole("menuitem", { name: /Open file/ });
    await expect(row).toHaveAttribute("data-highlighted", "");
    const {ink, bg} = await row.evaluate((node) => ({
      ink: getComputedStyle(node.querySelector(".mt-shortcut")).color,
      bg: getComputedStyle(node).backgroundColor,
    }));
    expect(ratio(ink, bg), `${mode} highlighted shortcut`).toBeGreaterThanOrEqual(4.5);
    await page.keyboard.press("Escape");
  }
  console.log(`Semantic text roles in ${engine}:\n${[...summary].join("\n")}`);
} finally {
  await browser?.close();
  await server.close();
}
