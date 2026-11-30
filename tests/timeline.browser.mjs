import { createServer } from "vite";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 5214, strictPort: true },
  logLevel: "error",
});
await server.listen();
await mkdir("artifacts/timeline-browser", { recursive: true });
let failed = false;
try {
  for (const [name, engine] of [
    ["chromium", chromium],
    ["firefox", firefox],
    ["webkit", webkit],
  ]) {
    if (process.env.BROWSER && process.env.BROWSER !== name) continue;
    let browser, page;
    try {
      browser = await engine.launch({
        executablePath:
          name === "chromium" ? process.env.CHROMIUM_PATH : undefined,
      });
      page = await browser.newPage({ viewport: { width: 900, height: 900 } });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("http://127.0.0.1:5214/tests/fixtures/timeline.html");
      await expect(
        page.getByTestId("vertical").getByRole("listitem"),
      ).toHaveCount(3);
      const alt = page.getByTestId("alternate");
      const offset = page.getByTestId("offset");
      const markerX = (timeline) =>
        timeline
          .locator(".mt-timeline-icon")
          .first()
          .evaluate((e) => e.getBoundingClientRect().x);
      expect(await markerX(offset)).toBeLessThan(await markerX(alt));
      await expect(
        alt.locator(".mt-timeline-item").nth(1).locator(".mt-timeline-tail"),
      ).toHaveCSS("border-inline-start-style", "dashed");
      await expect(alt.locator(".mt-timeline-dot").last()).toHaveCSS(
        "background-color",
        "rgb(102, 51, 153)",
      );
      await expect(alt.locator(".mt-timeline-tail")).toHaveCount(2);
      for (const id of ["vertical", "horizontal", "rtl"]) {
        const rails = await page.getByTestId(id).evaluate((timeline) => {
          const horizontal = timeline.dataset.orientation === "horizontal";
          const rows = Array.from(
            timeline.querySelectorAll(".mt-timeline-item"),
          );
          const marker = (row) => {
            const slot = row.querySelector(".mt-timeline-icon");
            return (slot.firstElementChild ?? slot).getBoundingClientRect();
          };
          return rows.slice(0, -1).map((row, i) => {
            const rail = row.querySelector(".mt-timeline-tail");
            const css = getComputedStyle(rail);
            const box = rail.getBoundingClientRect();
            const previous = marker(row);
            const next = marker(rows[i + 1]);
            const inlineRTL = horizontal && css.direction === "rtl";
            return {
              thickness: horizontal ? box.height : box.width,
              color: horizontal
                ? css.borderBlockStartColor
                : css.borderInlineStartColor,
              style: horizontal
                ? css.borderBlockStartStyle
                : css.borderInlineStartStyle,
              offAxis: horizontal
                ? Math.abs(
                    (box.top + box.bottom - previous.top - previous.bottom) / 2,
                  )
                : Math.abs(
                    (box.left + box.right - previous.left - previous.right) / 2,
                  ),
              clear: horizontal
                ? inlineRTL
                  ? next.right < box.left && box.right < previous.left
                  : previous.right < box.left && box.right < next.left
                : previous.bottom < box.top && box.bottom < next.top,
            };
          });
        });
        expect(
          rails.map(({ style }) => style),
          id,
        ).toEqual(["solid", "dashed"]);
        expect(
          rails.map(({ thickness }) => thickness),
          id,
        ).toEqual([1, 1]);
        expect(rails[1].color, id).toBe(rails[0].color);
        for (const rail of rails) {
          expect(rail.offAxis, id).toBeLessThan(1);
          expect(rail.clear, id).toBe(true);
        }
      }
      await page.getByRole("button", { name: "Reverse" }).click();
      await expect(
        page.getByTestId("vertical").getByRole("listitem").first(),
      ).toContainText("Last");
      for (const width of [900, 375, 320]) {
        await page.setViewportSize({ width, height: 900 });
        if (width < 480) {
          const rows = await alt
            .locator(".mt-timeline-item")
            .evaluateAll((items) =>
              items.map((row) => {
                const time = row
                  .querySelector(".mt-timeline-time")
                  .getBoundingClientRect();
                const details = row
                  .querySelector(".mt-timeline-details")
                  .getBoundingClientRect();
                return (
                  time.bottom <= details.top &&
                  Math.abs(time.left - details.left) < 1
                );
              }),
            );
          expect(rows).toEqual([true, true, true]);
          await expect(page.getByTestId("horizontal")).toHaveCSS(
            "overflow-x",
            "auto",
          );
        }
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth + 1,
          ),
          "page must not overflow",
        );
        const aligned = await page
          .getByTestId("horizontal")
          .locator(".mt-timeline-item")
          .evaluateAll((es) =>
            es.every((e) => {
              const a = e
                  .querySelector(".mt-timeline-title")
                  .getBoundingClientRect(),
                b = e
                  .querySelector(".mt-timeline-content")
                  .getBoundingClientRect();
              return (
                Math.abs(a.left - b.left) < 2 && Math.abs(a.width - b.width) < 2
              );
            }),
          );
        assert(aligned, "horizontal title and content must share track");
        const lineCentered = await page
          .getByTestId("horizontal")
          .locator(".mt-timeline-item")
          .evaluateAll((es) =>
            es.slice(0, -1).every((e) => {
              const a = e
                  .querySelector(".mt-timeline-icon")
                  .getBoundingClientRect(),
                b = e
                  .querySelector(".mt-timeline-tail")
                  .getBoundingClientRect();
              return Math.abs(a.y + a.height / 2 - b.y - b.height / 2) < 1;
            }),
          );
        assert(
          lineCentered,
          "horizontal lines must pass through marker centers",
        );
        const dots = await page
          .getByTestId("horizontal")
          .locator(".mt-timeline-icon")
          .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().top));
        assert(
          Math.max(...dots) - Math.min(...dots) < 2,
          "horizontal markers must share one baseline",
        );
        for (const id of ["vertical", "alternate", "explicit", "rtl"]) {
          const positions = await page
            .getByTestId(id)
            .locator(".mt-timeline-icon")
            .evaluateAll((es) => es.map((e) => e.getBoundingClientRect().left));
          assert(
            Math.max(...positions) - Math.min(...positions) < 2,
            `${id} markers must align`,
          );
        }
        await page.screenshot({
          path: `artifacts/timeline-browser/${name}-${width}.png`,
          fullPage: true,
        });
      }
      assert.deepEqual(errors, []);
      console.log(`${name}: passed`);
    } catch (e) {
      failed = true;
      console.error(name, e);
      if (page)
        await page
          .screenshot({
            path: `artifacts/timeline-browser/${name}-failure.png`,
            fullPage: true,
          })
          .catch(() => {});
    } finally {
      await browser?.close();
    }
  }
} finally {
  await server.close();
}
if (failed) process.exitCode = 1;
