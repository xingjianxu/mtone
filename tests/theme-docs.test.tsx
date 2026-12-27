import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { ThemeSelect, useThemePreference } from "../apps/docs/theme-preference";
if (!window.PointerEvent) window.PointerEvent = MouseEvent as typeof PointerEvent;

afterEach(() => {
  delete document.documentElement.dataset.mtTheme;
  localStorage.clear();
});

test("docs and showcase resolve the saved mode in the head before mounting React", async () => {
  for (const file of ["index.html", "showcase.html"]) {
    const html = await readFile(`apps/docs/${file}`, "utf8");
    const bootstrap = html.split("</head>")[0].match(/<script>([\s\S]*?)<\/script>/)?.[1];
    expect(bootstrap).toBeDefined();
    for (const [saved, expected] of [[null, "system"], ["dark", "dark"], ["light", "light"], ["invalid", "system"]]) {
      const dataset: Record<string, string> = {};
      runInNewContext(bootstrap!, {
        document: { documentElement: { dataset } },
        localStorage: { getItem: () => saved },
      });
      expect(dataset.mtTheme).toBe(expected);
    }
    const dataset: Record<string, string> = {};
    runInNewContext(bootstrap!, {
      document: { documentElement: { dataset } },
      localStorage: { getItem: () => { throw new Error("blocked"); } },
    });
    expect(dataset.mtTheme).toBe("system");
  }
});

test("manual theme persists and follows a switch made in another tab", () => {
  function App() {
    return <ThemeSelect {...useThemePreference()} />;
  }
  document.documentElement.dataset.mtTheme = "system";
  render(<App />);
  expect(screen.getByRole("radiogroup", { name: "颜色主题" })).toHaveClass("mt-segmented");
  const button = (name: string) => screen.getByRole("radio", { name });
  expect(button("跟随系统")).toBeChecked();

  fireEvent.click(button("深色"));
  expect(button("深色")).toBeChecked();
  expect(document.documentElement).toHaveAttribute("data-mt-theme", "dark");
  expect(localStorage.getItem("mtone-docs-theme")).toBe("dark");

  fireEvent(window, new StorageEvent("storage", { key: "mtone-docs-theme", newValue: "light" }));
  expect(button("浅色")).toBeChecked();
  expect(document.documentElement).toHaveAttribute("data-mt-theme", "light");

  fireEvent.click(button("跟随系统"));
  expect(button("跟随系统")).toBeChecked();
  expect(document.documentElement).toHaveAttribute("data-mt-theme", "system");
  expect(localStorage.getItem("mtone-docs-theme")).toBeNull();
});

test("docs expose one 32px control baseline without density API or switches", async () => {
  const { componentDocs: docs } = await import("../apps/docs/catalog");
  const provider = docs.find((entry) => entry.name === "MtoneProvider")!;
  expect(provider.props.some((prop) => prop.name === "density")).toBe(false);
  for (const file of ["apps/docs/docs-app.tsx", "apps/docs/docs-shell.tsx", "apps/docs/menubar-example.tsx", "apps/docs/inline-demos/mtone-provider-usage.tsx", "scripts/generate-llms.mjs"]) {
    const source = await readFile(file, "utf8");
    expect(source).not.toMatch(/density=|setDensity|docs-density-toggle|density: compact/);
  }
  for (const name of ["Input", "Select", "Input.Number", "DatePicker"]) {
    expect(docs.find((entry) => entry.name === name)?.notes?.join(" ")).toContain("32px");
  }
  const tagProps = docs.find((entry) => entry.name === "Tag")?.props;
  expect(tagProps?.find((prop) => prop.name === "variant")?.type).toBe('"filled" | "solid" | "outlined"');
  const tagSize = tagProps?.find((prop) => prop.name === "size");
  expect(tagSize?.default).toBe("md");
  expect(tagSize?.description).toContain("最小高度默认 18 / 20 / 24px");
  for (const size of ["sm", "md", "lg"]) {
    expect(tagSize?.description).toContain(`--mt-inline-height-${size}`);
  }
});

test("the theme reference lists semantic spacing and searches component scopes", async () => {
  const { ThemeTokens } = await import("../apps/docs/theme-tokens");
  render(<ThemeTokens />);
  const common = screen.getByRole("table", { name: "尺寸与间距变量" });
  const content = within(common).getByRole("row", { name: /--mt-layout-content-padding-block/ });
  expect(content).toHaveTextContent("12px");
  expect(content).toHaveTextContent("PageLayout");

  const input = screen.getByRole("searchbox", { name: "搜索语义变量" });
  fireEvent.change(input, { target: { value: "app-layout-content-padding" } });
  const rows = within(screen.getByRole("table", { name: "布局、导航与滚动" }));
  expect(rows.getByRole("row", { name: /--mt-app-layout-content-padding/ })).toHaveTextContent("12px");
  fireEvent.change(input, { target: { value: "Timeline rail" } });
  expect(screen.getByRole("cell", { name: "--mt-timeline-rail-width" })).toBeInTheDocument();
  for (const nonPublic of ["--mt-space-12", "--_mt-original-nav-bg", "--mt-card-group-span-xs"]) {
    fireEvent.change(input, { target: { value: nonPublic } });
    expect(within(screen.getByRole("region", { name: "语义变量索引" })).getByRole("status")).toHaveTextContent(/^显示 0 \/ /);
  }
});

test("the theme reference exposes all text roles, including app-only roles", async () => {
  const { ThemeTokens } = await import("../apps/docs/theme-tokens");
  render(<ThemeTokens />);
  const common = within(screen.getByRole("table", { name: "常用语义颜色" }));
  const input = screen.getByRole("searchbox", { name: "搜索语义变量" });
  for (const [key, light, dark] of [
    ["--mt-text", "#37352f", "#eeece8"],
    ["--mt-fg-text", "#494742", "#d6d3cc"],
    ["--mt-fg-secondary", "#62605a", "#b0aca5"],
    ["--mt-fg-dimmed", "#747474", "#96938f"],
    ["--mt-muted", "#746f67", "#99958e"],
    ["--mt-fg-disabled", "#96938d", "#75716b"],
  ]) {
    expect(common.getByRole("cell", { name: key })).toBeInTheDocument();
    fireEvent.change(input, { target: { value: key } });
    const index = within(screen.getByRole("table", { name: "共享颜色与其他" }));
    const row = index.getByRole("cell", { name: key }).closest("tr");
    expect(row).toHaveTextContent(light);
    expect(row).toHaveTextContent(dark);
  }
});
