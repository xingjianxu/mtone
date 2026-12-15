import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "@playwright/test";
import { createServer } from "vite";

const engine = process.env.BROWSER ?? "chromium";
const browserType = { chromium, firefox, webkit }[engine];
assert(browserType, "a recognized Playwright engine is required");
const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  browser = await browserType.launch({
    headless: true,
    executablePath:
      engine === "chromium" ? process.env.CHROMIUM_PATH : undefined,
  });
  const page = await browser.newPage();
  await page.goto(
    server.resolvedUrls.local[0] + "tests/fixtures/button-icon-only.html",
  );
  const geometry = (name) =>
    page.getByRole("button", { name, exact: true }).evaluate((button) => {
      const bounds = button.getBoundingClientRect();
      const style = getComputedStyle(button);
      return {
        width: bounds.width,
        height: bounds.height,
        blockStart: style.paddingBlockStart,
        blockEnd: style.paddingBlockEnd,
        line: style.lineHeight,
        start: style.paddingInlineStart,
        end: style.paddingInlineEnd,
      };
    });
  for (const [name, size] of [
    ["Small icon", 26],
    ["Medium icon", 32],
    ["Large icon", 36],
    ["Themed icon", 40],
    ["Close", 32],
    ["Custom close", 32],
  ]) {
    assert.deepEqual(
      await geometry(name),
      { width: size, height: size, start: "0px", end: "0px", blockStart: "0px", blockEnd: "0px", line: "20px" },
      name,
    );
  }
  const textClose = await geometry("Dismiss");
  assert.equal(textClose.height, 20, "Alert text close stays line-height sized");
  assert(textClose.width > textClose.height, "Alert text close is not forced square");
  const tagClose = await geometry("移除标签");
  assert.equal(tagClose.width, tagClose.height, "Tag close remains square");
  assert(tagClose.width > 0 && tagClose.width < 28, "Tag close stays compact");
  for (const [name, height, start, end, block] of [
    ["Text with start", 26, "4px", "6px", "2px"],
    ["Normal text", 32, "9px", "9px", "5px"],
    ["Text with end", 36, "14px", "12px", "7px"],
  ]) {
    const bounds = await geometry(name);
    assert(bounds.width > height, name);
    assert.deepEqual(
      { height: bounds.height, start: bounds.start, end: bounds.end, blockStart: bounds.blockStart, blockEnd: bounds.blockEnd, line: bounds.line },
      { height, start, end, blockStart: block, blockEnd: block, line: "20px" },
      name,
    );
  }
  async function icons(name) {
    return page.getByRole("button", { name, exact: true }).locator("svg").evaluateAll((svgs) =>
      svgs.map((svg) => [getComputedStyle(svg).width, getComputedStyle(svg).height]),
    );
  }
  const square = (size) => [size + "px", size + "px"];
  for (const [size, pixels] of [["sm", 14], ["md", 16], ["lg", 20]]) {
    assert.deepEqual(await icons(size + " legacy"), [square(pixels)], size + " legacy icon");
    assert.deepEqual(await icons(size + " sections"), [square(pixels), square(pixels)], size + " sections");
    assert.deepEqual(await icons(size + " child"), [square(pixels)], size + " direct child");
    assert.deepEqual(await icons(size + " mtone legacy"), [square(pixels)], size + " mtone legacy icon");
    assert.deepEqual(await icons(size + " mtone sections"), [square(pixels), square(pixels)], size + " mtone sections");
    assert.deepEqual(await icons(size + " mtone child"), [square(pixels)], size + " mtone direct icon-only child");
  }
  for (const [name, sizes] of [
    ["Explicit sizes", [24, 11]],
    ["Explicit child", [24]],
    ["Explicit dimensions", [24]],
    ["Mtone Icon", [14]],
    ["Explicit mtone sizes", [16, 19]],
    ["Nested mtone icon", [16]],
    ["Body mtone icon", [16]],
    ["Grouped mtone icon", [20]],
    ["Toolbar mtone icon", [14]],
    ["Themed mtone icon", [17]],
    ["Custom SVG", [24]],
    ["Nested SVG", [24]],
    ["Grouped", [20]],
    ["Header default", [14]],
    ["Header large", [20]],
    ["Header explicit icon", [24]],
    ["Global button", [16]],
  ]) {
    assert.deepEqual(await icons(name), sizes.map(square), name);
  }
  assert.deepEqual(
    await page.getByRole("img", { name: "Standalone mtone icon" }).evaluate((svg) => {
      const style = getComputedStyle(svg);
      return [style.width, style.height];
    }),
    square(16),
  );
  console.log(
    `${engine}: named icon-only squares, Alert close and compact Tag close; RTL section geometry and size-aware direct Lucide icons`,
  );
} finally {
  await browser?.close();
  await server.close();
}
