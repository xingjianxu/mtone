import { createServer } from "vite";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 5199, strictPort: true },
  logLevel: "error",
});
await server.listen();
await mkdir("artifacts/calendar-browser", { recursive: true });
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
        headless: true,
        executablePath:
          name === "chromium" ? process.env.CHROMIUM_PATH : undefined,
      });
      page = await browser.newPage({ viewport: { width: 1024, height: 900 } });
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.addInitScript(() => {
        window.calendarSweeps = [];
        const animate = Element.prototype.animate;
        Element.prototype.animate = function (keyframes, options) {
          const active = this.getAnimations().length;
          const animation = animate.call(this, keyframes, options);
          if (this.matches(".mt-calendar-body > tbody"))
            window.calendarSweeps.push({ keyframes, options, active });
          return animation;
        };
      });
      const readSweeps = () => page.evaluate(() => window.calendarSweeps);
      await page.goto("http://127.0.0.1:5199/tests/fixtures/calendar.html");
      const basic = page.getByTestId("basic");
      const day = (container, date) =>
        container.getByRole("button", { name: date, exact: true });
      await expect(basic.getByRole("gridcell")).toHaveCount(42);
      await expect(
        basic.getByRole("columnheader", { name: "Week", exact: true }),
      ).toBeVisible();
      await expect(day(basic, "2024-02-15")).toContainText("Team meeting");
      await expect(basic.locator("select")).toHaveCount(0);
      await expect(basic.locator(".mt-select")).toHaveCount(2);
      await day(basic, "2024-02-28").click();
      await day(basic, "2024-02-28").press("ArrowRight");
      await expect(day(basic, "2024-02-29")).toBeFocused();
      await expect(page.getByTestId("value")).toHaveText("2024-02-28");
      await day(basic, "2024-02-29").press("Enter");
      await expect(page.getByTestId("value")).toHaveText("2024-02-29");
      expect(await readSweeps()).toHaveLength(0);
      await day(basic, "2024-02-29").press("PageDown");
      await expect(day(basic, "2024-03-29")).toBeFocused();
      expect(await readSweeps()).toMatchObject([
        {
          keyframes: [
            { clipPath: "inset(0 0 0 100%)" },
            { clipPath: "inset(0 0 0 0)" },
          ],
          options: { duration: 180 },
          active: 0,
        },
      ]);
      await day(basic, "2024-03-29").press("Space");
      await expect(page.getByTestId("value")).toHaveText("2024-03-29");
      // The header is mtone Select, not the browser's native dropdown.
      const monthSelect = basic.locator(".mt-select").nth(1);
      await monthSelect.click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await page.getByRole("option", { name: "Feb", exact: true }).click();
      await expect(day(basic, "2024-02-29")).toBeVisible();
      expect((await readSweeps()).at(-1)?.keyframes[0].clipPath).toBe(
        "inset(0 100% 0 0)",
      );
      expect(await readSweeps()).toHaveLength(2);
      await basic.getByRole("button", { name: "Year", exact: true }).click();
      await expect(basic.getByRole("gridcell")).toHaveCount(12);
      expect(await readSweeps()).toHaveLength(2);
      await basic
        .getByRole("button", { name: "Next year", exact: true })
        .click();
      await expect(page.getByTestId("value")).toHaveText("2025-02-28");
      await basic.getByRole("button", { name: "Month", exact: true }).click();
      await expect(basic.getByRole("gridcell")).toHaveCount(42);
      expect(await readSweeps()).toHaveLength(3);
      const nextMonth = basic.getByRole("button", {
        name: "Next month",
        exact: true,
      });
      const header = basic.locator(".mt-calendar-header");
      const headerBox = await header.boundingBox();
      await nextMonth.evaluate(async (button) => {
        for (let i = 0; i < 3; i++) {
          button.click();
          await new Promise(requestAnimationFrame);
        }
      });
      await expect(basic.getByRole("grid")).toHaveAccessibleName("May 2025");
      expect(await header.boundingBox()).toEqual(headerBox);
      expect((await readSweeps()).slice(3)).toMatchObject(
        Array.from({ length: 3 }, () => ({ active: 0 })),
      );
      const noAnimation = page.getByTestId("no-animation");
      await noAnimation
        .getByRole("button", { name: "Next month", exact: true })
        .click();
      await expect(noAnimation.getByRole("grid")).toHaveAccessibleName(
        "Mar 2024",
      );
      expect(await readSweeps()).toHaveLength(6);
      const card = page.getByTestId("card");
      await expect(day(card, "2024-02-09")).toBeDisabled();
      await expect(day(card, "2024-02-16")).toBeDisabled();
      await day(card, "2024-02-15").click();
      await day(card, "2024-02-15").press("ArrowRight");
      await expect(day(card, "2024-02-17")).toBeFocused();
      await day(card, "2024-02-17").press("Enter");
      await expect(
        card.getByRole("gridcell", { selected: true }),
      ).toContainText("17");
      const controlled = page.getByTestId("controlled");
      await day(controlled, "2024-02-18").click();
      await expect(
        controlled.getByRole("gridcell", { selected: true }),
      ).toContainText("15");
      const custom = page.getByTestId("custom");
      await custom
        .getByRole("button", { name: "Custom March", exact: true })
        .click();
      await expect(day(custom, "2024-03-12")).toContainText("2024-03-12");
      await expect(
        page
          .getByTestId("chinese")
          .getByRole("button", { name: "下一月", exact: true }),
      ).toBeVisible();
      const independent = page.getByTestId("independent");
      const filterValue = independent.getByTestId("calendar-filter");
      const filterDay = day(independent, "2024-02-15");
      await expect(filterDay).toHaveAccessibleDescription("2 meetings");
      await filterDay.focus();
      await filterDay.press("PageDown");
      const marchDay = day(independent, "2024-03-15");
      await expect(marchDay).toBeFocused();
      await expect(filterValue).toHaveText("2024-02-15");
      await marchDay.press("Enter");
      await expect(filterValue).toHaveText("2024-03-15");
      const clearFilter = independent.getByRole("button", {
        name: "Clear date filter",
      });
      await clearFilter.focus();
      await clearFilter.press("Enter");
      await expect(clearFilter).toBeFocused();
      await expect(independent.getByRole("grid")).toHaveAccessibleName(
        "Mar 2024",
      );
      await expect(
        independent.getByRole("gridcell", { selected: true }),
      ).toHaveCount(0);
      await expect(
        independent.locator("button.mt-calendar-day[tabindex='0']"),
      ).toHaveCount(1);
      await expect(filterValue).toHaveText("None");
      await basic.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `artifacts/calendar-browser/${name}-desktop.png`,
      });
      await page.setViewportSize({ width: 375, height: 800 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
        "calendar page fits 375px viewport",
      );
      assert(
        await custom.locator(".mt-calendar-day").evaluateAll((buttons) =>
          buttons.every((button) => {
            const box = button.getBoundingClientRect();
            return (
              button.scrollWidth <= button.clientWidth + 1 &&
              [...button.children].every((child) => {
                const content = child.getBoundingClientRect();
                return (
                  content.left >= box.left - 1 && content.right <= box.right + 1
                );
              })
            );
          }),
        ),
        "full-cell custom content wraps within each date cell",
      );
      await page.setViewportSize({ width: 320, height: 800 });
      await card.scrollIntoViewIfNeeded();
      const box = await card.locator(".mt-calendar").boundingBox();
      assert(
        box.x >= 0 && box.x + box.width <= 321,
        "card calendar fits mobile viewport",
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
        "calendar page does not overflow horizontally",
      );
      await page.screenshot({
        path: `artifacts/calendar-browser/${name}-mobile.png`,
      });
      const range = page.getByTestId("range");
      const rangeValue = page.getByTestId("range-value");
      await expect(range.getByRole("grid")).toHaveAttribute(
        "aria-multiselectable",
        "true",
      );
      await day(range, "2024-02-28").press("Enter");
      await expect(rangeValue).toHaveText("None");
      await day(range, "2024-02-28").press("PageDown");
      await expect(day(range, "2024-03-28")).toBeFocused();
      await day(range, "2024-03-11").press("Space");
      await expect(rangeValue).toHaveText("None");
      await expect(range.getByRole("status")).toContainText(
        "includes unavailable dates",
      );
      await day(range, "2024-03-04").press("Space");
      await expect(rangeValue).toHaveText("2024-02-28 to 2024-03-04");
      await expect(day(range, "2024-03-01")).toHaveAttribute("data-in-range");
      await expect(day(range, "2024-03-04")).toHaveAttribute("data-range-end");
      assert.notEqual(
        await day(range, "2024-03-01").evaluate(
          (el) => getComputedStyle(el).backgroundColor,
        ),
        await day(range, "2024-03-04").evaluate(
          (el) => getComputedStyle(el).backgroundColor,
        ),
        "the endpoint is visually distinct from the range interior",
      );
      await range.getByRole("button", { name: "Previous month" }).click();
      await expect(day(range, "2024-02-28")).toHaveAttribute(
        "data-range-start",
      );
      await expect(rangeValue).toHaveText("2024-02-28 to 2024-03-04");
      await day(range, "2024-02-26").click();
      await day(range, "2024-02-26").press("Escape");
      await expect(day(range, "2024-02-28")).toHaveAttribute(
        "data-range-start",
      );

      await page.emulateMedia({ forcedColors: "active" });
      await expect(day(card, "2024-02-17")).toBeVisible();
      await page.screenshot({
        path: `artifacts/calendar-browser/${name}-forced-colors.png`,
      });
      assert.deepEqual(errors, [], `${name}: no page errors`);
      console.log(
        `${name}: Calendar panels, keyboard, Select, ranges, controlled/custom rendering and mobile layout passed`,
      );
    } catch (error) {
      failed = true;
      console.error(`${name}: ${error.stack ?? error}`);
      if (page)
        await page
          .screenshot({
            path: `artifacts/calendar-browser/${name}-failure.png`,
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
