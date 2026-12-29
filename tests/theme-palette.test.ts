import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync("packages/mtone/src/styles.css", "utf8");
const theme = () => readFileSync("packages/mtone/src/theme.css", "utf8");

test("the stylesheet includes a scoped palette with an explicit light fallback", () => {
  expect(css).toContain('@import "./theme.css";');
  expect(theme()).toMatch(/--mt-bg:\s*#fff\b/);
  expect(theme()).toMatch(/\[data-mt-theme="light"\][\s\S]*?color-scheme:\s*light/);
  expect(theme()).toMatch(/\[data-mt-theme="dark"\][\s\S]*?color-scheme:\s*dark/);
  expect(theme()).toMatch(/@media \(prefers-color-scheme: dark\)[\s\S]*?\[data-mt-theme="system"\]/);
});

test("inverted buttons and dark surfaces do not use a fixed light foreground", () => {
  expect(css).toMatch(/\.mt-btn-solid\s*\{[^}]*color:\s*var\(--mt-action-neutral-filled-ink, var\(--mt-on-primary, white\)\)/);
  expect(theme()).toMatch(/\[data-mt-theme="dark"\]\s*\{[^}]*--mt-on-primary:\s*#20201f/);
  expect(theme()).toMatch(/\[data-mt-theme="system"\]\s*\{[^}]*--mt-bg:\s*#20201f/);
});


test("defines the coral accent in the default, dark and system-dark palettes", () => {
  const css = theme();
  expect(css).toMatch(/:where\(:root, \.mt-scope, \[data-mt-theme\]\)\s*\{[^}]*--mt-accent-coral:\s*#D1634B\b/i);
  expect(css).toMatch(/\[data-mt-theme="dark"\]\s*\{[^}]*--mt-accent-coral:\s*#FD8C73\b/i);
  expect(css).toMatch(/@media \(prefers-color-scheme: dark\)\s*\{\s*\[data-mt-theme="system"\]\s*\{[^}]*--mt-accent-coral:\s*#FD8C73\b/i);
});

test("shares the pale blue selected surface without recoloring alerts or focus borders", () => {
  const styles = (file: string) => readFileSync(`packages/mtone/src/${file}.css`, "utf8");
  const surface = "var(--mt-select-surface, var(--mt-selected-bg, var(--_mt-original-selected-bg, #e9eef4)))";
  for (const file of ["check-card", "data", "panel", "settings-dialog"]) {
    expect(styles(file)).toContain(surface);
  }
  expect(styles("data")).toMatch(/--mt-table-selected:\s*var\(--mt-selected,\s*var\(--mt-select-surface,\s*var\(--mt-selected-bg,/);
  expect(styles("settings-dialog")).toMatch(/\[data-mt-settings-highlight\]\s*\{[^}]*outline:\s*1px solid var\(--mt-focus\)/);
  expect(styles("styles")).toContain("var(--mt-badge-blue-bg, #e7f0f9)");
  expect(styles("data")).toContain("var(--mt-select-highlight, #edf3fa)");
  expect(theme().match(/--_mt-original-selected-bg:\s*#e9eef4;/g)).toHaveLength(1);
  expect(theme().match(/--_mt-original-selected-bg:\s*#293746;/g)).toHaveLength(2);
});

test("Quiet control boundaries and keyboard focus meet 3:1 on their intended surfaces", () => {
  const luminance = (hex: string) => {
    const channels = hex.match(/.{2}/g)!.map((value) => parseInt(value, 16) / 255)
      .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const contrast = (a: string, b: string) => {
    const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (hi + 0.05) / (lo + 0.05);
  };
  const quietRules = [...theme().matchAll(/\[data-mt-theme-preset="quiet"\](?:\[data-mt-theme="(?:dark|system)"\])?\s*\{([^}]+)\}/g)];
  expect(quietRules).toHaveLength(3);
  for (const [i, [, rule]] of quietRules.entries()) {
    const bg = i === 0 ? "ffffff" : "20201f";
    const selected = i === 0 ? "e9f2ff" : "24384f";
    const control = rule.match(/--mt-border-control: #([0-9a-f]{6})/)![1];
    const focus = rule.match(/--mt-focus-keyboard: #([0-9a-f]{6})/)![1];
    expect(contrast(control, bg)).toBeGreaterThanOrEqual(3);
    expect(contrast(focus, bg)).toBeGreaterThanOrEqual(3);
    expect(contrast(focus, selected)).toBeGreaterThanOrEqual(3);
  }
});
