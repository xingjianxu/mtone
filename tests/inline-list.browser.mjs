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
  const meta = page.getByRole("list", { name: "Metadata", exact: true });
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
  const composed = page.getByRole("list", { name: "Grouped metadata", exact: true });
  await expect(composed.locator('time[datetime="2026-12-05"]')).toHaveCSS("font-variant-numeric", "tabular-nums");
  const width = page.getByTestId("group-width");
  const positions = (list) => list.evaluate((node) => [...node.children].map((item) => ({
    top: item.getBoundingClientRect().top,
    right: item.getBoundingClientRect().right,
    visibility: item.querySelector(":scope > .mt-inline-list-separator")
      ? getComputedStyle(item.querySelector(":scope > .mt-inline-list-separator")).visibility
      : null,
  })));
  const linesAreClean = async (list) => {
    await expect.poll(async () => {
      const layout = await positions(list);
      return layout.slice(0, -1).every((item, i) => item.visibility ===
        (Math.abs(item.top - layout[i + 1].top) <= 1 ? "visible" : "hidden"));
    }).toBe(true);
  };
  const authors = page.getByRole("list", { name: "Authors", exact: true });
  await linesAreClean(composed);
  expect((await positions(composed)).map((item) => item.visibility)).toEqual(["visible", "visible", null]);
  expect((await positions(authors))[0].visibility).toBe("visible");
  const groupWidth = (await authors.boundingBox()).width;
  await width.evaluate((el, width) => { el.style.width = width + "px"; }, Math.ceil(groupWidth) + 24);
  await expect.poll(async () => (await positions(composed))[0].visibility).toBe("hidden");
  await linesAreClean(composed);
  expect((await positions(authors))[1].top).toBe((await positions(authors))[0].top);
  expect((await positions(authors))[0].visibility).toBe("visible");
  await width.evaluate((el) => { el.style.width = "80px"; });
  await expect.poll(async () => (await positions(authors))[0].visibility).toBe("hidden");
  await linesAreClean(composed);
  const edges = (await positions(composed)).map((item) => item.right);
  expect(Math.max(...edges)).toBeLessThanOrEqual((await width.boundingBox()).x + 80);
  await width.evaluate((el) => { el.style.width = "520px"; });
  await expect.poll(async () => (await positions(composed)).map((item) => item.visibility))
    .toEqual(["visible", "visible", null]);
  for (const dir of ["ltr", "rtl"]) {
    const publication = page.getByRole("list", { name: `Publication ${dir}` });
    const container = page.getByTestId(`baseline-width-${dir}`);
    const baselines = () => publication.locator("[data-baseline]").evaluateAll(
      (nodes) => nodes.map((node) => node.getBoundingClientRect().top),
    );
    await expect(publication.locator("sup")).toHaveText("*");
    await expect(publication.locator("sup")).toHaveCSS("vertical-align", "super");
    const wide = await baselines();
    expect(Math.max(...wide) - Math.min(...wide)).toBeLessThan(0.5);
    await expect.poll(async () => (await positions(publication)).map((item) => item.visibility))
      .toEqual(["visible", "visible", null]);
    const narrowWidth = await publication.evaluate((list) => {
      const [author, journal] = [...list.children].map((item) => item.getBoundingClientRect());
      return Math.ceil(Math.max(author.right, journal.right) - Math.min(author.left, journal.left)) + 2;
    });
    await container.evaluate((el, width) => { el.style.width = width + "px"; }, narrowWidth);
    await expect.poll(async () => (await positions(publication)).map((item) => item.visibility))
      .toEqual(["visible", "hidden", null]);
    const narrow = await baselines();
    expect(Math.abs(narrow[0] - narrow[1])).toBeLessThan(0.5);
    expect(narrow[2]).toBeGreaterThan(narrow[1]);
    await container.evaluate((el) => { el.style.width = "520px"; });
    await expect.poll(async () => (await positions(publication)).map((item) => item.visibility))
      .toEqual(["visible", "visible", null]);
  }
  console.log(`InlineList narrow wrapping, superscript baselines, keyboard, and RTL passed (${name})`);
} finally {
  await browser?.close();
  await server.close();
}
