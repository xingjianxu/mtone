import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage({
    viewport: { width: 1000, height: 680 },
  });
  const url = new URL(
    "tests/fixtures/action-bar.html",
    server.resolvedUrls.local[0],
  );
  const bar = page.getByRole("group", { name: "Batch commands" });
  const element = page.locator(".mt-action-bar").filter({ has: page.getByRole("textbox", { name: "Draft", includeHidden: true }) });
  const box = () =>
    bar.evaluate((node) => node.getBoundingClientRect().toJSON());
  const approximately = (actual, expected) => Math.abs(actual - expected) <= 1;
  await page.goto(url.href);
  await expect(bar).toHaveCount(0);
  await page.getByRole("button", { name: "center" }).click();
  await expect(bar).toBeVisible();
  await expect
    .poll(async () => approximately((await box()).bottom, 648))
    .toBe(true);
  assert(approximately((await box()).x + (await box()).width / 2, 500));
  assert.equal(
    await bar.evaluate((node) => node.parentElement.dataset.mtTheme),
    "dark",
  );
  await expect(bar.locator("[role=separator]")).toHaveAttribute(
    "aria-orientation",
    "vertical",
  );
  await page.getByRole("button", { name: "left" }).click();
  assert(approximately((await box()).left, 16));
  await page.getByRole("button", { name: "right" }).click();
  assert(approximately((await box()).right, 984));

  await page.getByRole("button", { name: "Custom offset" }).click();
  await expect.poll(async () => (await box()).bottom).toBe(640);

  const input = bar.getByRole("textbox", { name: "Draft" });
  await input.fill("resume here");
  await page.keyboard.press("Escape");
  await expect(element).toHaveAttribute("inert", "");
  // DOM remains painted during the custom exit period, but not interactive.
  await expect(element).toBeVisible();
  await expect(element).toBeHidden();
  await page.getByRole("button", { name: "center" }).click();
  await expect(input).toHaveValue("resume here");

  await page.setViewportSize({ width: 320, height: 520 });
  const layout = await bar.evaluate((node) => ({
    box: node.getBoundingClientRect().toJSON(),
    scrolls: node.scrollWidth > node.clientWidth + 1,
    windowsize: document.documentElement.scrollWidth,
  }));
  assert(layout.box.left >= 0 && layout.box.right <= 320 && !layout.scrolls);
  assert.equal(layout.windowsize, 320);
  assert(
    layout.box.height > 65,
    "actions wrap rather than spilling outside the viewport",
  );

  await page.setViewportSize({ width: 1000, height: 680 });
  await page.getByRole("button", { name: "Show positioned examples" }).click();
  const host = await page.getByTestId("local-host").boundingBox();
  const localFit = await page.getByRole("group", { name: "Local fit" }).boundingBox();
  const localFill = await page.getByRole("group", { name: "Local fill" }).boundingBox();
  const viewportFill = await page.getByRole("group", { name: "Viewport fill" }).boundingBox();
  assert(approximately(localFit.x + localFit.width / 2, host.x + host.width / 2));
  assert(approximately(localFit.y + localFit.height, host.y + host.height - 32));
  assert(localFit.width < host.width / 2);
  assert(approximately(localFill.x, host.x + 20));
  assert(approximately(localFill.y, host.y + 12));
  assert(approximately(localFill.x + localFill.width, host.x + host.width - 28));
  assert(approximately(viewportFill.x, 16));
  assert(approximately(viewportFill.y, 14));
  assert(approximately(viewportFill.x + viewportFill.width, 978));

  await page.setViewportSize({ width: 1200, height: 750 });
  const docs = await createServer({
    root: "apps/docs",
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "error",
  });
  await docs.listen();
  try {
    await page.goto(
      new URL(
        "#/components/ActionBar?section=interactive",
        docs.resolvedUrls.local[0],
      ).href,
    );
    const config = page.getByRole("group", { name: "ActionBar 示例设置" });
    await expect(config).toBeVisible();
    const checkbox = page
      .locator(".docs-playground-preview")
      .getByRole("checkbox")
      .nth(1);
    await checkbox.check();
    const action = page.getByRole("group", { name: "文档批量操作" });
    await expect(action.getByRole("status")).toHaveText("已选 1 项");
    await expect(action).toHaveCSS("bottom", "32px");
    await config.getByRole("combobox", { name: "定位范围" }).click();
    await page.getByRole("option", { name: "定位范围：局部容器", exact: true }).click();
    await config.getByRole("combobox", { name: "宽度" }).click();
    await page.getByRole("option", { name: "宽度：填充可用宽度", exact: true }).click();
    await expect(action).toHaveCSS("position", "absolute");
    await expect(action).toHaveAttribute("data-width", "fill");
    await action.getByRole("button", { name: "归档" }).click();
    await expect(action).toBeHidden();
    await expect(page.locator(".docs-playground-preview output")).toContainText(
      "已执行「归档」",
    );
  } finally {
    await docs.close();
  }
  console.log(
    "ActionBar: viewport and container fit/fill, portal theme, inert exit, retained draft, narrow wrapping, and live docs bulk actions passed",
  );
} finally {
  await browser?.close();
  await server.close();
}
