import { createServer } from "vite";
import { chromium, firefox, webkit, expect } from "@playwright/test";

const server = await createServer({ root: process.cwd(), server: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
await server.listen();
const name = process.env.BROWSER || "chromium";
let browser;
try {
  browser = await { chromium, firefox, webkit }[name].launch({
    ...(name === "chromium" && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 950, height: 900 } });
  await page.goto(new URL("/tests/fixtures/pagination.html", server.resolvedUrls.local[0]).href);
  const standalone = page.getByTestId("standalone");
  const table = page.getByTestId("table");
  const list = page.getByTestId("list");
  const nav = (host) => host.getByRole("navigation", { name: "Pagination", exact: true });
  const size = (host, selector) => nav(host).locator(selector).evaluateAll((nodes) =>
    nodes.filter((node) => node.getClientRects().length).map((node) => node.getBoundingClientRect().height),
  );
  await expect(nav(standalone).getByRole("button", { name: "Page 4", exact: true })).toBeVisible();
  await expect(nav(standalone).getByRole("button", { name: "Page 4", exact: true })).toHaveCSS("font-variant-numeric", "tabular-nums");
  for (const host of [standalone, table, list])
    await expect(nav(host).locator(".mt-pagination-total")).toHaveCSS("font-variant-numeric", "tabular-nums");
  const selector = page.getByRole("combobox", { name: "Fixture size", exact: true });
  await expect(table.getByRole("row")).toHaveCount(16); // Header plus 15 records.
  await expect(nav(table).getByRole("combobox", { name: "Page size" })).toContainText("15 / page");
  const tableRowHeight = (await table.getByRole("row").nth(1).boundingBox()).height;
  const presets = [
    { value: "", attr: "md", control: 32, band: 37 },
    { value: "sm", attr: "sm", control: 24, band: 31 },
    { value: "md", attr: "md", control: 32, band: 37 },
    { value: "lg", attr: "lg", control: 36, band: 45 },
  ];
  for (const { value, attr, control, band } of presets) {
    if (value) await selector.selectOption(value);
    await expect(nav(standalone)).toHaveAttribute("data-size", attr);
    await expect(nav(table)).toHaveAttribute("data-size", attr);
    await expect(nav(list)).toHaveAttribute("data-size", attr);
    expect((await nav(standalone).boundingBox()).height).toBe(band);
    expect((await nav(table).boundingBox()).height).toBe(band);
    expect((await nav(list).boundingBox()).height).toBe(band);
    await expect(nav(standalone)).toHaveCSS("border-top-width", "0px");
    await expect(nav(table)).toHaveCSS("border-top-width", "0px");
    await expect(nav(table)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(nav(list)).toHaveCSS("border-top-width", "1px");
    if (attr === "md") expect(Math.abs(band - tableRowHeight)).toBeLessThan(1);
    expect(await size(standalone, ".mt-btn")).toEqual(Array(9).fill(control));
    expect(await size(table, ".mt-btn, .mt-table-page-size, .mt-table-quick-jump input")).toEqual(Array(10).fill(control));
    expect((await table.getByRole("row").nth(1).boundingBox()).height).toBe(tableRowHeight);
  }

  await standalone.evaluate((el) => { el.style.width = "414px"; });
  const pageFour = nav(standalone).getByRole("button", { name: "Page 4", exact: true });
  await expect(pageFour).toBeHidden();
  await selector.selectOption("sm");
  await expect(pageFour).toBeVisible();
  await selector.selectOption("md");
  await expect(pageFour).toBeVisible();

  const fit = async (host) => {
    expect(await nav(host).evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    for (const element of await nav(host).locator('button:visible, input:visible:not([aria-hidden="true"])').all()) {
      const a = await element.boundingBox(), b = await nav(host).boundingBox();
      expect(a.x, await element.getAttribute("aria-label")).toBeGreaterThanOrEqual(b.x - 1);
      expect(a.x + a.width).toBeLessThanOrEqual(b.x + b.width + 1);
    }
  };

  // Resize the container without changing the viewport. Don't hide a focused page number.
  await pageFour.focus();
  await standalone.evaluate((el) => { el.style.width = "234px"; });
  await expect(pageFour).toBeFocused();
  await nav(standalone).getByRole("button", { name: "Next page" }).focus();
  await expect(pageFour).toBeHidden();
  await expect(nav(standalone).getByText("4 / 7", { exact: true })).toBeVisible();
  await fit(standalone);
  await standalone.evaluate((el) => { el.style.width = "670px"; });
  await expect(pageFour).toBeVisible();

  // The exact narrow DataList case still reaches the seventh page.
  await list.evaluate((el) => { el.style.width = "234px"; });
  await expect(nav(list).getByText("1 / 7", { exact: true })).toBeVisible();
  await fit(list);
  for (let index = 1; index < 7; index++)
    await nav(list).getByRole("button", { name: "Next page" }).click();
  await expect(nav(list).getByText("7 / 7", { exact: true })).toBeVisible();
  await expect(nav(list).getByRole("button", { name: "Next page" })).toBeDisabled();
  await expect(list.getByText("Record 70", { exact: true })).toBeVisible();

  const assertFrame = async () => {
    const frame = table.locator(".mt-table-frame");
    await expect(frame.getByRole("table")).toBeVisible();
    await expect(frame.getByRole("navigation")).toHaveCount(0);
    for (const side of ["top", "right", "bottom", "left"])
      await expect(frame).toHaveCSS(`border-${side}-width`, "1px");
    await expect(frame).toHaveCSS("overflow", "visible");
    const outer = await frame.boundingBox();
    const bar = await nav(table).boundingBox();
    expect(bar.y).toBeGreaterThanOrEqual(outer.y + outer.height - 1);
    expect(bar.x).toBeCloseTo(outer.x, 1);
    expect(bar.width).toBeCloseTo(outer.width, 1);
  };
  await assertFrame();

  // Every optional table control stays operable when the bar needs two lines.
  await table.evaluate((el) => { el.style.width = "234px"; });
  await expect(nav(table).getByText("4 / 5", { exact: true })).toBeVisible();
  expect((await nav(table).boundingBox()).height).toBeGreaterThan(37);
  await fit(table);
  await assertFrame();
  expect((await table.getByRole("row").nth(1).boundingBox()).height).toBe(tableRowHeight);
  const jumper = nav(table).getByRole("textbox", { name: "Go to page", exact: true });
  await jumper.fill("5");
  await jumper.press("Enter");
  await expect(table.getByText("Record 70", { exact: true })).toBeVisible();
  await nav(table).getByRole("combobox", { name: "Page size" }).click();
  await page.getByRole("option", { name: "20 / page", exact: true }).click();
  await expect(nav(table).getByText("1 / 4", { exact: true })).toBeVisible();

  await standalone.evaluate((el) => { el.style.setProperty("--mt-pagination-control-height", "28px"); });
  expect((await nav(standalone).boundingBox()).height).toBeCloseTo(33, 2);
  console.log(`Pagination 31/37/45px bands, borderless DataTable pagination, table controls, narrow DataList, resize focus, and theming passed (${name})`);
} finally {
  await browser?.close();
  await server.close();
}
