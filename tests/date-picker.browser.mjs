import { createServer } from "vite";
import { chromium, firefox, webkit, expect } from "@playwright/test";
const server = await createServer({root:process.cwd(),server:{host:"127.0.0.1",port:5190,strictPort:true},logLevel:"error"});
await server.listen();
try {
  for (const [name, engine, mobile] of [["chromium",chromium,false],["firefox",firefox,false],["webkit",webkit,false],["chromium-mobile",chromium,true],["webkit-mobile",webkit,true]]) {
    if (process.env.BROWSER && !name.startsWith(process.env.BROWSER)) continue;
    const browser = await engine.launch({headless:true, ...(name.startsWith("chromium") && process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})});
    try {
      const page = await browser.newPage({viewport:{width:mobile?390:900,height:800},...(mobile?{isMobile:true,hasTouch:true}:{})});
      await page.goto("http://127.0.0.1:5190/tests/fixtures/date-visual.html");
      const input=page.getByRole("combobox",{name:"Choose date",exact:true});
      await expect(input).toHaveValue("2026-02-01");
      const clear=page.getByRole("button",{name:"清除日期"});
      await expect(page.getByRole("button",{name:"打开日历"})).toHaveCount(0);
      if (mobile) {
        await expect(clear.locator(".mt-date-clear-icon")).toBeVisible();
      } else {
        await expect(clear.locator(".mt-date-calendar-icon")).toBeVisible();
        await clear.hover();
        await expect(clear.locator(".mt-date-clear-icon")).toBeVisible();
        await expect(clear.locator(".mt-date-calendar-icon")).toBeHidden();
      }
      await input.click();
      const dialog=page.getByRole("dialog",{name:"Choose date · 日历"});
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
      const next=dialog.getByRole("gridcell",{name:"2026-02-02",exact:true});
      await expect(dialog.getByRole("gridcell",{name:"2026-02-01",exact:true})).toBeFocused();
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
      console.log("DatePicker popup keyboard, clear, and typing passed:",name);
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
