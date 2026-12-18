import { createServer } from "vite";
import { chromium, firefox, webkit, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const server = await createServer({ root: process.cwd(), server: { host: "127.0.0.1", port: 5219, strictPort: true }, logLevel: "error" });
await server.listen();
await mkdir("artifacts/button-group-browser", { recursive: true });
let failed = false;
try {
  for (const [name, engine] of [["chromium", chromium], ["firefox", firefox], ["webkit", webkit]]) {
    if (process.env.BROWSER && process.env.BROWSER !== name) continue;
    let browser;
    try {
      browser = await engine.launch({
        headless: true,
        executablePath: name === "chromium" ? process.env.CHROMIUM_PATH :
          name === "webkit" ? process.env.WEBKIT_PATH : undefined,
      });
      const page = await browser.newPage({ viewport: { width: 800, height: 650 } });
      await page.goto("http://127.0.0.1:5219/tests/fixtures/button-group.html");
      await expect(page.getByTestId("default")).toHaveCSS("gap", "4px");
      const sized = page.getByTestId("inherited-size");
      for (const [name, height] of [["Inherit small", 26], ["Inherit small trigger", 26], ["Explicit large", 36], ["Explicit normal alias", 32]]) {
        await expect(sized.getByRole("button", { name, exact: true })).toHaveCSS("height", height + "px");
      }
      const smallTrigger = sized.getByRole("button", { name: "Inherit small trigger", exact: true });
      await expect(smallTrigger).toHaveCSS("width", "26px");
      await smallTrigger.focus();
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("menuitem", { name: "Pick action" })).toBeFocused();
      await expect(smallTrigger).toHaveCSS("height", "26px");
      await page.keyboard.press("Escape");
      await expect(smallTrigger).toBeFocused();
      for (const dir of ["ltr", "rtl"]) {
        const group = page.getByTestId(dir);
        await expect(group).toHaveCSS("gap", "0px");
        const buttons = group.getByRole("button");
        const bounds = await buttons.evaluateAll(nodes => nodes.map(node => {
          const r = node.getBoundingClientRect();
          const s = getComputedStyle(node);
          return { left: r.left, right: r.right, height: r.height, start: s.borderStartStartRadius, end: s.borderStartEndRadius };
        }));
        assert.equal(bounds[0].start, "4px");
        assert.equal(bounds[0].end, "0px");
        assert.equal(bounds[1].start, "0px");
        assert.equal(bounds[1].end, "0px");
        assert.equal(bounds[2].end, "4px");
        assert.equal(bounds[0].height, 32);
        assert.equal(dir === "ltr" ? bounds[0].right - bounds[1].left : bounds[1].right - bounds[0].left, 1);
        await buttons.nth(1).focus();
        await expect(buttons.nth(1)).toHaveCSS("z-index", "2");
        await expect(buttons.nth(1)).toHaveCSS("outline-style", "solid");
      }
      for (const dir of ["ltr", "rtl"]) {
        const sections = page.getByTestId("sections-" + dir);
        const button = label => sections.getByRole("button", { name: label, exact: true });
        for (const [label, start, end] of [
          ["Gallery", "7px", "9px"],
          ["Download", "9px", "7px"],
          ["View gallery", "7px", "7px"],
          ["Loading", "7px", "7px"],
          ["Legacy", "9px", "9px"],
          ["Only icon", "0px", "0px"],
        ]) {
          await expect(button(label)).toHaveCSS("height", "32px");
          await expect(button(label)).toHaveCSS("padding-inline-start", start);
          await expect(button(label)).toHaveCSS("padding-inline-end", end);
        }
        const both = button("View gallery");
        const [start, label, end] = await Promise.all(
          ["start", "label", "end"].map(testId => both.getByTestId(testId).boundingBox()),
        );
        const ordered = dir === "ltr" ? [start, label, end] : [end, label, start];
        assert(ordered[0].x + ordered[0].width < ordered[1].x);
        assert(ordered[1].x + ordered[1].width < ordered[2].x);
        // Firefox can report a tiny floating-point residue in DOM geometry.
        assert(Math.abs(start.width - 14) < 0.01, `Expected start icon width of 14px, got ${start.width}px`);
        assert(Math.abs(end.width - 14) < 0.01, `Expected end icon width of 14px, got ${end.width}px`);
        assert(Math.abs(start.y - end.y) < 0.01);
        await expect(button("Loading")).toBeDisabled();
        await expect(button("Loading")).toHaveAttribute("aria-busy", "true");
      }
      await expect(page.getByTestId("single").getByRole("button")).toHaveCSS("border-radius", "4px");
      const danger = page.getByTestId("danger").getByRole("button");
      await expect(danger.first()).toHaveCSS("background-color", "rgb(182, 64, 59)");
      await danger.first().hover();
      await expect(danger.first()).toHaveCSS("background-color", "rgb(158, 54, 50)");
      await expect(danger.first()).toHaveCSS("color", "rgb(255, 255, 255)");
      await expect(danger.first()).toHaveCSS("border-inline-end-color", "rgba(255, 255, 255, 0.3)");
      await danger.first().focus();
      await expect(danger.first()).toHaveCSS("border-inline-end-color", "rgba(255, 255, 255, 0.3)");
      await expect(danger.last()).toBeDisabled();
      // Disabled solid buttons use a neutral fill, independent of their active tone.
      await expect(danger.last()).toHaveCSS("background-color", "rgb(247, 247, 245)");
      await expect(danger.last()).toHaveCSS("color", "rgb(150, 147, 141)");
      await expect(danger.last()).toHaveCSS("opacity", "1");
      const menu = page.getByRole("menu");
      const dangerTrigger = danger.nth(1);
      await dangerTrigger.focus();
      await page.keyboard.press("ArrowDown");
      await expect(menu.getByRole("menuitem", { name: "Confirm removal" })).toBeFocused();
      await expect(dangerTrigger).toHaveCSS("margin-inline-start", "-1px");
      await expect(dangerTrigger).toHaveCSS("border-radius", "0px");
      await expect(dangerTrigger).toHaveCSS("border-inline-start-color", "rgba(255, 255, 255, 0.3)");
      await expect(dangerTrigger).toHaveCSS("border-inline-end-color", "rgba(255, 255, 255, 0.3)");
      await page.keyboard.press("Escape");
      await expect(menu).toHaveCount(0);
      await expect(dangerTrigger).toBeFocused();

      for (const dir of ["ltr", "rtl"]) {
        const docs = page.getByTestId("docs-" + dir);
        const split = docs.getByRole("group", { name: "导出文档" });
        const primary = split.getByRole("button", { name: "导出 PDF" });
        const trigger = split.getByRole("button", { name: "更多导出格式" });
        const assertSeam = async () => {
          const [first, last] = await split.getByRole("button").evaluateAll(nodes => nodes.map(n => {
            const rect = n.getBoundingClientRect();
            const css = getComputedStyle(n);
            return {
              left: rect.left, right: rect.right, top: rect.top, height: rect.height,
              radii: [css.borderStartStartRadius, css.borderEndStartRadius, css.borderStartEndRadius, css.borderEndEndRadius],
              margin: css.marginInlineStart,
            };
          }));
          const overlap = dir === "ltr" ? first.right - last.left : last.right - first.left;
          assert(Math.abs(overlap - 1) < 0.01, dir + " expected 1px overlap, got " + overlap);
          assert.equal(first.height, 32);
          assert.equal(last.height, 32);
          assert.equal(first.top, last.top);
          assert.deepEqual(first.radii, ["4px", "4px", "0px", "0px"]);
          assert.deepEqual(last.radii, ["0px", "0px", "4px", "4px"]);
          assert.equal(last.margin, "-1px");
        };
        await assertSeam();
        await primary.click();
        await expect(docs.getByRole("status")).toHaveText("已选择导出 PDF");
        await trigger.focus();
        await page.keyboard.press("ArrowDown");
        await expect(menu.getByRole("menuitem", { name: "导出 Markdown" })).toBeFocused();
        await assertSeam();
        await page.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
        await expect(menu).toHaveCount(0);
        await assertSeam();
        await trigger.click();
        await expect(menu).toBeVisible();
        await assertSeam();
        await menu.getByRole("menuitem", { name: "导出 Markdown" }).click();
        await expect(docs.getByRole("status")).toHaveText("已选择导出 Markdown");
        await assertSeam();
        await trigger.focus();
        await page.keyboard.press("ArrowDown");
        await expect(menu.getByRole("menuitem", { name: "导出 Markdown" })).toBeFocused();
        await page.keyboard.press("End");
        await page.keyboard.press("Enter");
        await expect(docs.getByRole("status")).toHaveText("已选择导出 HTML");
        await assertSeam();
      }
      const showcase = page.getByTestId("variants-demo");
      await showcase.getByRole("radio", {name: "强调"}).click();
      await expect(showcase.locator("button.mt-btn[data-tone=accent]")).toHaveCount(6);
      await showcase.getByRole("radio", {name: "危险"}).click();
      await expect(showcase.locator("button.mt-btn[data-tone=danger]")).toHaveCount(6);
      const toneInk = [];
      for (const theme of ["light", "dark"]) {
        const scope = page.getByTestId("tones-" + theme);
        const add = scope.getByRole("button", {name: "Add"});
        const keep = scope.getByRole("button", {name: "Keep"});
        await expect(add).toHaveCSS("border-top-style", "dashed");
        toneInk.push(await add.evaluate(el => getComputedStyle(el).color));
        const seam = await scope.getByTestId("tone-group").getByRole("button").evaluateAll(([left,right]) => left.getBoundingClientRect().right-right.getBoundingClientRect().left);
        assert(Math.abs(seam - 1) < 0.1, "Toned connected buttons should keep one shared edge");
        const separator = theme === "dark" ? "rgba(32, 32, 31, 0.24)" : "rgba(255, 255, 255, 0.3)";
        await expect(keep).toHaveCSS("border-inline-start-color", separator);
        await keep.hover();
        const hoverFill = await keep.evaluate(el => {
          const probe = document.createElement("span");
          el.append(probe);
          probe.style.backgroundColor = "var(--_mt-btn-tone-hover)";
          const fill = getComputedStyle(probe).backgroundColor;
          probe.remove();
          return fill;
        });
        await expect(keep).toHaveCSS("background-color", hoverFill);
        await keep.click();
        await expect(keep).toHaveAttribute("aria-pressed", "true");
        await page.mouse.move(0, 0);
        await expect(keep).not.toHaveCSS("background-color", hoverFill);
        const details = scope.getByRole("button", {name: "Details"});
        await page.keyboard.press("Tab");
        await expect(details).toBeFocused();
        await expect(details).toHaveCSS("outline-style", "solid");
        await details.hover();
        await expect(details).toHaveCSS("text-decoration-line", "underline");
        await expect(details).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
        const pending = scope.getByRole("button", {name: "Pending"});
        await expect(pending).toBeDisabled();
        await expect(pending).toHaveAttribute("aria-busy", "true");
      }
      assert.notEqual(...toneInk, "Accent ink should adapt to the active theme");
      await page.getByTestId("docs-ltr").getByRole("button", { name: "更多导出格式" }).click();
      await expect(menu).toBeVisible();
      await page.screenshot({ path: "artifacts/button-group-browser/" + name + ".png", fullPage: true });
      await page.goto("http://127.0.0.1:5219/tests/fixtures/icon.html");
      const inline = page.getByTestId("inline").locator("svg");
      await expect(inline).toHaveCSS("width", "14px");
      await expect(inline).toHaveCSS("height", "14px");
      await expect(inline).toHaveCSS("vertical-align", "-1.75px");
      await expect(inline).toHaveCSS("color", "rgb(9, 50, 75)");
      const flex = page.getByTestId("flex").locator("svg");
      await expect(flex).toHaveCSS("width", "23px");
      await expect(flex).toHaveCSS("flex-shrink", "0");
      const light = page.getByRole("img", { name: "Saved, light" });
      const dark = page.getByRole("img", { name: "Saved, dark" });
      await expect(light).not.toHaveCSS("color", await dark.evaluate(el => getComputedStyle(el).color));
      await expect(page.getByRole("img", { name: "Custom large" })).toHaveCSS("width", "22px");
      await page.keyboard.press("Tab");
      await expect(page.getByRole("button", { name: "Search" })).toBeFocused();
      await expect(page.getByRole("img")).toHaveCount(3);
      console.log("Icon size, alignment, theme, and accessibility passed:", name);
      console.log(name + " passed");
    } catch (error) { failed = true; console.error(name, error); }
    finally { await browser?.close(); }
  }
} finally { await server.close(); }
if (failed) process.exitCode = 1;
