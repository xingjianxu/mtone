import { createServer } from "vite";
import { chromium, firefox, webkit, expect } from "@playwright/test";
const server = await createServer({
  root: process.cwd(),
  server: { host: "127.0.0.1", port: 5190, strictPort: true },
  logLevel: "error",
});
await server.listen();
try {
  for (const [name, engine, mobile] of [
    ["chromium", chromium, false],
    ["firefox", firefox, false],
    ["webkit", webkit, false],
    ["chromium-mobile", chromium, true],
    ["webkit-mobile", webkit, true],
  ]) {
    if (process.env.BROWSER && !name.startsWith(process.env.BROWSER)) continue;
    const browser = await engine.launch({
      headless: true,
      ...(name.startsWith("chromium") && process.env.CHROMIUM_PATH
        ? { executablePath: process.env.CHROMIUM_PATH }
        : {}),
    });
    try {
      const page = await browser.newPage({
        viewport: { width: mobile ? 390 : 900, height: 800 },
        ...(mobile ? { isMobile: true, hasTouch: true } : {}),
      });
      await page.goto("http://127.0.0.1:5190/tests/fixtures/date-visual.html");
      const input = page.getByRole("combobox", {
        name: "Choose date",
        exact: true,
      });
      await expect(input).toHaveValue("2026-02-01");
      const clear = input
        .locator("..")
        .getByRole("button", { name: "清除日期" });
      await expect(page.getByRole("button", { name: "打开日历" })).toHaveCount(
        0,
      );
      if (mobile) {
        await expect(clear.locator(".mt-date-clear-icon")).toBeVisible();
      } else {
        await expect(clear.locator(".mt-date-calendar-icon")).toBeVisible();
        await clear.hover();
        await expect(clear.locator(".mt-date-clear-icon")).toBeVisible();
        await expect(clear.locator(".mt-date-calendar-icon")).toBeHidden();
      }
      await input.click();
      const dialog = page.getByRole("dialog", { name: "Choose date · 日历" });
      await expect(dialog).toBeVisible();
      await expect(input).toBeFocused();
      await input.click();
      await expect(dialog).toBeVisible();
      await expect(input).toBeFocused();
      await input.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(input).toBeFocused();
      await input.press("ArrowDown");
      await expect(dialog).toBeVisible();
      const next = dialog.getByRole("gridcell", {
        name: "2026-02-02",
        exact: true,
      });
      await expect(
        dialog.getByRole("gridcell", { name: "2026-02-01", exact: true }),
      ).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(next).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(input).toHaveValue("2026-02-02");
      await expect(dialog).toBeHidden();
      await clear.click();
      await expect(input).toHaveValue("");
      await expect(input).toBeFocused();
      await expect(dialog).toBeHidden();
      await input.fill("2026-07-01");
      await expect(input).toHaveValue("2026-07-01");
      const verifyPopup = async (
        label,
        mode,
        precision,
        width = precision === "datetime"
          ? mobile
            ? 374
            : 464
          : mode === "range"
            ? mobile
              ? 374
              : 620
            : 352,
      ) => {
        const trigger =
          mode === "range"
            ? page.getByRole("combobox", {
                name: new RegExp(`^${label} · 开始`),
              })
            : page.getByRole(mode === "single" ? "combobox" : "button", {
                name: label,
                exact: true,
              });
        await trigger.click();
        const popup = page.getByRole("dialog", { name: `${label} · 日历` });
        await expect(popup).toBeVisible();
        const grids = popup.getByRole("grid");
        const expectedPanels =
          mode === "range" && precision !== "datetime" && !mobile ? 2 : 1;
        await expect(grids).toHaveCount(expectedPanels);
        if (precision === "week") {
          await expect(grids.first().getByRole("columnheader")).toHaveCount(8);
          await expect(
            grids.first().locator(".mt-date-week-cell").first().locator("span"),
          ).toHaveCount(8);
        }
        if (["date", "week", "datetime"].includes(precision)) {
          await expect(
            popup.getByRole("button", { name: "下一年", exact: true }),
          ).toBeVisible();
        }

        if (precision === "datetime") {
          const timeColumn = popup.locator(".mt-date-times");
          const cancel = timeColumn.getByRole("button", {
            name: "取消",
            exact: true,
          });
          const apply = timeColumn.getByRole("button", {
            name: "确定",
            exact: true,
          });
          await expect(cancel).toBeVisible({ timeout: 1500 });
          await expect(apply).toBeVisible();
          await expect(cancel).toBeInViewport({ ratio: 1 });
          const cancelBox = await cancel.boundingBox();
          const applyBox = await apply.boundingBox();
          expect(cancelBox.y).toBeCloseTo(applyBox.y);
          expect(cancelBox.x + cancelBox.width).toBeLessThan(applyBox.x);
          const positions = await timeColumn.evaluate((column) => {
            const fields = [...column.querySelectorAll("input[type=time]")];
            const actions = column.querySelector(".mt-date-footer");
            return {
              inputBottom: fields.at(-1).getBoundingClientRect().bottom,
              actionsTop: actions.getBoundingClientRect().top,
              actionsBottom: actions.getBoundingClientRect().bottom,
              columnBottom: column.getBoundingClientRect().bottom,
            };
          });
          expect(positions.actionsTop).toBeGreaterThan(positions.inputBottom);
          expect(positions.actionsBottom).toBeCloseTo(positions.columnBottom);
        }
        for (const grid of await grids.all()) {
          await expect(grid).toBeInViewport({ ratio: 1 });
          const gaps = await grid.evaluate((element) => {
            const rows = [...element.querySelectorAll(".mt-date-row")].filter(
              (row) => row.querySelector(".mt-date-cell"),
            );
            return rows.slice(1).map((row, index) =>
              row.getBoundingClientRect().top -
              rows[index].getBoundingClientRect().bottom,
            );
          });
          if (precision === "quarter") {
            expect(gaps, `${label}: one option row`).toEqual([]);
          } else {
            expect(gaps.length, `${label}: multiple option rows`).toBeGreaterThan(0);
            for (const gap of gaps)
              expect(gap, `${label}: vertical gap between option rows`).toBeCloseTo(3);
          }
        }
        await expect(
          popup.getByRole("button", { name: "确定", exact: true }),
        ).toBeInViewport({ ratio: 1 });
        if (precision === "datetime") {
          const times = popup.locator("input[type=time]");
          await expect(times).toHaveCount(mode === "range" ? 2 : 1);
          const stacked = width < 400;
          const calendar = await grids.first().boundingBox();
          const timeBox = await times.first().boundingBox();
          if (
            !calendar ||
            !timeBox ||
            (stacked
              ? timeBox.y < calendar.y + calendar.height
              : timeBox.x < calendar.x + calendar.width)
          )
            throw new Error(
              `${label}: time fields should be ${stacked ? "below" : "beside"} the calendar`,
            );

          for (const time of await times.all())
            await expect(time).toBeInViewport({ ratio: 1 });
        }
        await expect
          .poll(
            () =>
              popup.evaluate((el) => ({
                width: el.offsetWidth,
                overflowX: Math.max(0, el.scrollWidth - el.clientWidth),
                overflowY: Math.max(0, el.scrollHeight - el.clientHeight),
              })),
            { message: `${name}: ${label} popup dimensions` },
          )
          .toEqual({ width, overflowX: 0, overflowY: 0 });
        await page.keyboard.press("Escape");
        await expect(popup).toBeHidden();
      };
      await verifyPopup("With presets and footer", "single", "datetime");
      for (const precision of [
        "date",
        "week",
        "month",
        "quarter",
        "year",
        "datetime",
      ]) {
        for (const mode of ["single", "range", "multiple"]) {
          await verifyPopup(`${precision}-${mode}`, mode, precision);
        }
      }
      const rangeStart = page.getByRole("combobox", {
        name: "date-range · 开始日期",
        exact: true,
      });
      const rangeEnd = page.getByRole("combobox", {
        name: "date-range · 结束日期",
        exact: true,
      });
      const datetimeRangeStart = page.getByRole("combobox", {
        name: "datetime-range · 开始日期时间",
        exact: true,
      });
      await datetimeRangeStart.click();
      await expect(datetimeRangeStart).toHaveAttribute("data-active", "true");
      const underline = await datetimeRangeStart.evaluate((input) => {
        const style = getComputedStyle(input);
        return {
          image: style.backgroundImage,
          position: style.backgroundPosition,
          repeat: style.backgroundRepeat,
          shadow: style.boxShadow,
          size: style.backgroundSize,
        };
      });
      expect(underline.image).toMatch(/^linear-gradient/);
      expect(underline.position).toBe("50% 100%");
      expect(underline.repeat).toBe("no-repeat");
      expect(underline.shadow).toBe("none");
      expect(underline.size).toBe("calc(100% - 16px) 2px");
      await datetimeRangeStart.press("Escape");
      await rangeStart.click();
      const rangeDialog = page.getByRole("dialog", {
        name: "date-range · 日历",
        exact: true,
      });
      await rangeStart.fill("2026-02-25");
      await rangeStart.press("Enter");
      await expect(rangeEnd).toBeFocused();
      await expect(rangeEnd).toHaveAttribute("data-active", "true");
      if (mobile)
        await rangeDialog.getByRole("button", { name: "下一页" }).click();
      await rangeDialog
        .getByRole("gridcell", { name: "2026-03-04", exact: true })
        .click();
      await expect(
        rangeDialog.getByRole("gridcell", { name: "2026-03-02", exact: true }),
      ).toHaveAttribute("data-in-range", "true");
      const march2 = await rangeDialog
        .getByRole("gridcell", { name: "2026-03-02", exact: true })
        .boundingBox();
      const march3 = await rangeDialog
        .getByRole("gridcell", { name: "2026-03-03", exact: true })
        .boundingBox();
      expect(march2.y).toBeCloseTo(march3.y);
      expect(march2.x + march2.width).toBeCloseTo(march3.x);
      await rangeDialog
        .getByRole("button", { name: "确定", exact: true })
        .click();
      await expect(rangeStart).toHaveValue("2026-02-25");
      await expect(rangeEnd).toHaveValue("2026-03-04");
      await expect(rangeDialog).toBeHidden();

      const chips = page.getByRole("group", { name: "Editable reminders" });
      const add = chips.getByRole("button", { name: "Editable reminders", exact: true });
      const edit = chips.getByRole("button", { name: "编辑 2026-02-05 09:30" });
      const reminders = page.getByRole("dialog", { name: "Editable reminders · 日历" });
      const time = reminders.locator("input[type=time]");
      await edit.press("Enter");
      await expect(reminders).toBeVisible();
      await expect(time).toHaveValue("09:30");
      await expect(reminders.getByRole("gridcell", { name: "2026-02-05" })).toBeFocused();
      await expect(reminders.getByRole("gridcell", { name: "2026-02-08" })).toBeDisabled();
      await page.keyboard.press("Escape");
      await expect(reminders).toBeHidden();
      await expect(edit).toBeFocused();
      await edit.click();
      const other = chips.getByRole("button", { name: "编辑 2026-02-12 10:00" });
      await other.click();
      await expect(time).toHaveValue("10:00");
      await time.fill("18:45");
      await reminders.getByRole("button", { name: "确定", exact: true }).click();
      await expect(chips.getByRole("button", { name: "编辑 2026-02-12 18:45" })).toBeVisible();
      await expect(reminders).toBeHidden();
      await chips.getByRole("button", { name: "移除 2026-02-05 09:30" }).click();
      await expect(edit).toHaveCount(0);
      await expect(reminders).toBeHidden();
      await add.click();
      await expect(reminders).toBeVisible();
      await reminders.getByRole("gridcell", { name: "2026-02-15", exact: true }).click();
      await reminders.getByRole("button", { name: "确定", exact: true }).click();
      await expect(chips.getByRole("button", { name: /编辑 2026-02-15/ })).toBeVisible();
      await chips.locator("..").getByRole("button", { name: "清除日期" }).click();
      await expect(chips.locator(".mt-chip")).toHaveCount(0);
      await expect(reminders).toBeHidden();

      const visit = page.getByRole("combobox", { name: "Visit time", exact: true });
      const rangeVisitEnd = page.getByRole("combobox", { name: "Visit window · 结束日期", exact: true });
      const submitVisits = page.getByRole("button", { name: "Save visits" });
      const result = page.getByLabel("Submitted dates", { exact: true });
      await visit.fill("2000-01-01 25:00");
      await visit.press("Enter");
      await expect(visit).toHaveAttribute("aria-invalid", "true");
      await expect(result).toHaveText("not submitted");
      await submitVisits.click();
      await expect(result).toHaveText("not submitted");
      await expect(visit).toBeFocused();

      await visit.fill("2000-01-01 12:30");
      await submitVisits.click();
      await expect(result).toContainText('"visit":"2000-01-01T12:30"');
      await visit.fill("");
      await submitVisits.click();
      await expect(result).toContainText('"visit":""');

      const previousResult = await result.textContent();
      await rangeVisitEnd.fill("2000-02-31");
      // The open calendar may overlap the submit button; use keyboard submission.
      await submitVisits.press("Enter");
      await expect(result).toHaveText(previousResult);
      await expect(rangeVisitEnd).toHaveValue("2000-02-31");
      await expect(rangeVisitEnd).toHaveAttribute("aria-invalid", "true");
      await expect(rangeVisitEnd).toBeFocused();
      await rangeVisitEnd.fill("2000-02-25");
      await rangeVisitEnd.press("Tab");
      await submitVisits.press("Enter");
      await expect(result).toContainText("2000-02-25");

      // Neither side of this anchor alone is tall enough, but the viewport is.
      await page.setViewportSize({ width: mobile ? 390 : 900, height: 640 });
      await page
        .getByRole("combobox", { name: "With presets and footer" })
        .evaluate((input) => {
          Object.assign(input.closest(".mt-date-picker").style, {
            position: "fixed",
            top: "50%",
            left: "8px",
            width: "264px",
          });
        });
      await verifyPopup("With presets and footer", "single", "datetime");
      await page.setViewportSize({ width: 320, height: 640 });
      await verifyPopup("With presets and footer", "single", "datetime", 304);
      console.log(
        "DatePicker: keyboard, clear, typing, and 18 scrollbar-free layouts passed:",
        name,
      );
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
