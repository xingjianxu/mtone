import { chromium, firefox, webkit, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  root: "apps/docs",
  server: { host: "127.0.0.1", port: 5196, strictPort: true },
  logLevel: "error",
});
await server.listen();
try {
  for (const engine of [chromium, firefox, webkit]) {
    const name = engine.name();
    if (process.env.BROWSER && process.env.BROWSER !== name) continue;
    const browser = await engine.launch(
      name === "chromium" && process.env.CHROMIUM_EXECUTABLE_PATH
        ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {},
    );
    try {
      const page = await browser.newPage({
        viewport: { width: 390, height: 840 },
      });
      await page.goto(
        "http://127.0.0.1:5196/#/components/TagToggleGroup?section=expandable",
      );
      const group = page.getByRole("group", { name: "项目主题" });
      const expand = group.getByRole("button", { name: "展开" });
      await expect(expand).toBeVisible();
      const tag = group.locator("button").filter({ hasText: "版本管理" });
      await expect(tag).toBeHidden();
      const all = group.getByRole("button", { name: "全选", exact: true });
      await expect(group.getByRole("button").first()).toHaveAccessibleName(
        "全选",
      );
      await all.focus();
      await page.keyboard.press("Space");
      await expect(all).toHaveAttribute("aria-pressed", "true");
      await expect(tag).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("Space");
      await expect(tag).toHaveAttribute("aria-pressed", "false");
      await expand.focus();
      await page.keyboard.press("Enter");
      await expect(tag).toBeVisible();
      await tag.focus();
      await page.keyboard.press("Space");
      await expect(tag).toHaveAttribute("aria-pressed", "true");
      await group.getByRole("button", { name: "收起" }).click();
      await expect(tag).toBeHidden();
      await expand.click();
      await expect(tag).toHaveAttribute("aria-pressed", "true");
      await expect(tag).toBeVisible();
      await page.goto("http://127.0.0.1:5196/#/components/TagToggleGroup?section=interactive");
      await page.setViewportSize({ width: 1100, height: 850 });
      const interactive = page.locator('[data-playground="TagToggleGroup"]');
      const design = interactive.getByRole("button", { name: "设计", exact: true });
      const marker = design.locator(".mt-tag-toggle-group-marker");
      const tick = design.locator(".mt-tag-toggle-group-indicator");
      await expect(design).toHaveCSS("height", "32px");
      await expect(design).toHaveCSS("border-top-style", "dashed");
      await expect(marker).toBeVisible();
      await expect(tick).toHaveCSS("opacity", "0");
      await expect.poll(() => tick.evaluate(el => getComputedStyle(el).transitionProperty)).toContain("opacity");
      await expect.poll(() => design.evaluate(el => getComputedStyle(el).transitionProperty)).toContain("background-color");
      const before = await design.boundingBox();
      await design.click();
      await expect(design).toHaveAttribute("aria-pressed", "true");
      await expect(design).toHaveCSS("border-top-style", "solid");
      await expect(tick).toHaveCSS("opacity", "1");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(design).toHaveCSS("transition-duration", "0s");
      await expect(tick).toHaveCSS("transition-duration", "0s");
      expect(await design.boundingBox()).toEqual(before);
      await interactive.getByRole("button", { name: "颜色标记", exact: true }).click();
      await expect(marker).toHaveCount(0);
      const interactiveGroup = interactive.locator(".mt-tag-toggle-group");
      for (const [size, height] of [["sm", 28], ["lg", 36], ["md", 32]]) {
        await interactive.getByRole("combobox", { name: "尺寸" }).click();
        await page.getByRole("option", { name: `尺寸：${size}` }).click();
        await expect(design).toHaveCSS("height", `${height}px`);
        await expect(interactiveGroup.getByRole("button", { name: "全部", exact: true })).toHaveCSS("height", `${height}px`);
        await expect(interactiveGroup.getByRole("button", { name: "展开" })).toHaveCSS("height", `${height}px`);
        await expect(interactiveGroup.locator(".mt-tag-toggle-group-viewport")).toHaveCSS("height", `${height}px`);
      }
      await page.goto("http://127.0.0.1:5196/#/components/Tag?section=control-sizes");
      const controlTag = page.locator('.mt-tag[data-size-scale="control"]');
      for (const [size, height, compact] of [["sm", 28, 18], ["md", 32, 20], ["lg", 36, 24]]) {
        const sized = controlTag.and(page.locator(`[data-size="${size}"]`));
        await expect(sized.getByText("表单尺寸", { exact: true })).toBeVisible();
        await expect(sized.filter({ hasText: "表单尺寸" })).toHaveCSS("height", `${height}px`);
        await expect(sized.filter({ hasText: "可切换" })).toHaveCSS("height", `${height}px`);
        await expect(page.locator(`.mt-tag[data-size-scale="compact"][data-size="${size}"]`).filter({ hasText: "紧凑" })).toHaveCSS("height", `${compact}px`);
      }
      console.log("Tag and TagToggleGroup sizes verified:", name);
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
