import { chromium, firefox, webkit, expect } from "@playwright/test";
import { createServer } from "vite";

const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  const name = process.env.BROWSER || "chromium";
  const engine = { chromium, firefox, webkit }[name];
  browser = await engine.launch({
    headless: true,
    ...(name === "chromium" && process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
  });
  const page = await browser.newPage();
  await page.goto(new URL("/tests/fixtures/inline-list.html", server.resolvedUrls.local[0]).href);
  const meta = page.getByRole("list", { name: "Metadata" });
  await expect(meta.getByRole("listitem")).toHaveCount(3);
  await expect(meta.getByRole("img")).toHaveCount(0);
  const geometry = await meta.evaluate((element) => {
    const list = element.getBoundingClientRect();
    const items = [...element.children].map((node) => {
      const item = node.getBoundingClientRect();
      const dot = node.querySelector(".mt-inline-list-separator")?.getBoundingClientRect();
      return { x: item.x, y: item.y, end: item.right, dotY: dot?.y, dotEnd: dot?.right };
    });
    return { listEnd: list.right, items };
  });
  expect(geometry.items[1].y).toBeGreaterThan(geometry.items[0].y);
  for (const item of geometry.items) {
    expect(item.end).toBeLessThanOrEqual(geometry.listEnd);
    if (item.dotY !== undefined) {
      expect(Math.abs(item.dotY - item.y)).toBeLessThanOrEqual(8);
      expect(item.dotEnd).toBeLessThanOrEqual(item.end);
    }
  }
  await page.keyboard.press("Tab");
  await expect(meta.getByRole("link")).toBeFocused();
  const keyboard = page.getByRole("list", { name: "Keyboard" });
  for (const name of ["First", "Second"]) {
    await page.keyboard.press("Tab");
    await expect(keyboard.getByRole("link", { name })).toBeFocused();
  }
  await expect(keyboard.getByRole("button")).toHaveCount(0);
  const rtl = page.getByRole("list", { name: "Right to left" });
  const rtlItems = await rtl.getByRole("listitem").all();
  expect((await rtlItems[0].boundingBox()).x).toBeGreaterThan((await rtlItems[1].boundingBox()).x);
  console.log(`InlineList narrow wrapping, keyboard, and RTL passed (${name})`);
} finally {
  await browser?.close();
  await server.close();
}
