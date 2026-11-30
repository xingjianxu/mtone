import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  root: "apps/docs",
  server: { host: "127.0.0.1", port: 5296, strictPort: true },
  logLevel: "error",
});
await server.listen();
try {
  const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH }
    : {});
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.goto("http://127.0.0.1:5296/#/components/Switch?section=states");
    const control = page.getByRole("switch", { name: "关闭文字", exact: true });
    const loading = page.getByRole("switch", { name: "正在保存", exact: true });
    const thumb = control.locator(".mt-switch-thumb");
    await expect(control).not.toBeChecked();
    await expect(control.locator('[data-state="off"]')).toBeVisible();
    const before = await control.boundingBox();
    const start = await thumb.boundingBox();
    await control.press("Space");
    await expect(control).toBeChecked();
    await expect(control.locator('[data-state="on"]')).toBeVisible();
    await expect(control.locator('[data-state="off"]')).toBeHidden();
    const after = await control.boundingBox();
    const end = await thumb.boundingBox();
    expect(after).toEqual(before);
    expect(end.x).toBeGreaterThan(start.x);
    expect(Math.abs(end.y + end.height / 2 - (after.y + after.height / 2))).toBeLessThan(0.51);
    await expect(loading).toHaveAttribute("aria-busy", "true");
    await expect(loading.locator(".mt-switch-spinner")).toBeVisible();
    await loading.press("Enter");
    await expect(loading).toBeChecked();

    await page.goto("http://127.0.0.1:5296/#/components/Switch?section=sizes-and-slots");
    await expect(page.getByRole("switch", { name: "小号", exact: true })).toHaveCSS("height", "16px");
    await expect(page.getByRole("switch", { name: "中号", exact: true })).toHaveCSS("height", "18px");
    const large = page.getByRole("switch", { name: "大号，自定义滑块", exact: true });
    await expect(large).toHaveCSS("height", "22px");
    await page.getByRole("button", { name: "聚焦大号开关" }).click();
    await expect(large).toBeFocused();
    console.log("Switch documentation browser regression passed");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
