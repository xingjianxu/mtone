import assert from "node:assert/strict";
import { createServer } from "vite";
import { chromium, expect } from "@playwright/test";

const server = await createServer({
  configFile: false,
  optimizeDeps: { entries: ["tests/fixtures/admin-layout-header.html", "tests/fixtures/app-layout.html"] },
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage();
  const fixture = new URL(
    "tests/fixtures/admin-layout-header.html",
    server.resolvedUrls.local[0],
  ).href;
  for (const mode of ["extra", "children"]) {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto(fixture + (mode === "children" ? "?children" : ""));
      await page.getByRole("button", { name: "Action" }).waitFor();
      await page
        .locator(`.mt-layout-sider[data-collapsed="${width === 390}"]`)
        .waitFor();
      const { brand, header, button, controlCenter, padding, breadcrumb } =
        await page.evaluate(() => {
          const heading = document.querySelector(".mt-sidebar-heading");
          const topbar = document.querySelector(".mt-layout-header");
          const action = topbar.querySelector("button");
          const rect = (el) => el.getBoundingClientRect().toJSON();
          return {
            brand: rect(heading),
            header: rect(topbar),
            button: rect(action),
            controlCenter:
              topbar.getBoundingClientRect().top + topbar.clientHeight / 2,
            padding: [
              getComputedStyle(heading).paddingBlock,
              getComputedStyle(topbar).paddingBlock,
            ],
            breadcrumb: topbar
              .querySelector(".mt-breadcrumb")
              ?.getBoundingClientRect().height,
          };
        });
      assert.equal(
        header.bottom,
        brand.bottom,
        `${mode} ${width}: brand=${brand.height}, header=${header.height}`,
      );
      assert.equal(header.height, 48);
      assert.deepEqual(padding, ["0px", "0px"]);
      assert.equal(button.height, 32);
      assert.ok(Math.abs(button.top + button.height / 2 - controlCenter) < 0.5);
      assert.ok(
        button.right <= header.right && button.left >= header.left,
        JSON.stringify({ mode, width, button, header }),
      );
      if (mode === "extra") assert.equal(breadcrumb, 20);
      const content = page.locator(".mt-layout-content");
      const inlineInset = Math.min(40, Math.max(16, width * 0.03));
      assert.deepEqual(await content.evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.paddingTop, style.paddingBottom, parseFloat(style.paddingLeft), parseFloat(style.paddingRight)];
      }), ["12px", "12px", inlineInset, inlineInset]);
      await content.evaluate((el) => el.parentElement.style.setProperty("--mt-layout-content-padding-block", "20px"));
      await expect(content).toHaveCSS("padding-top", "20px");
      await expect(content).toHaveCSS("padding-bottom", "20px");
      await expect(content).toHaveCSS("padding-left", `${inlineInset}px`);
      await content.evaluate((el) => el.parentElement.style.removeProperty("--mt-layout-content-padding-block"));
      assert(
        await content.evaluate((el) => {
          el.scrollTop = 120;
          return el.scrollTop === 120;
        }),
      );
      assert.equal(
        await page
          .locator(".mt-layout-header")
          .evaluate((el) => el.getBoundingClientRect().bottom),
        header.bottom,
      );
    }
  }
  for (const kind of ["link", "menu"]) {
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto(fixture + `?breadcrumb=${kind}`);
      const header = page.getByRole("banner");
      const entry = header.getByRole(kind === "link" ? "link" : "button", {
        name: "成员名册",
      });
      await expect(entry).toBeVisible();
      const centers = await entry.evaluate((el) => {
        const center = (r) => r.top + r.height / 2;
        const icon = el.querySelector(".mt-breadcrumb-icon > svg");
        const labelHost = icon.parentElement.parentElement;
        const label = labelHost.querySelector(".mt-breadcrumb-label");
        // On old markup, use the inline text itself to observe the regression.
        const text = document.createRange();
        text.selectNodeContents(label ?? labelHost.lastChild);
        const separator = el.closest("li").nextElementSibling
          .querySelector(".mt-breadcrumb-separator > svg");
        const caret = el.querySelector(":scope > svg");
        return {
          rowDisplay: getComputedStyle(labelHost).display,
          icon: center(icon.getBoundingClientRect()),
          text: center(label ? label.getBoundingClientRect() : text.getBoundingClientRect()),
          separator: center(separator.getBoundingClientRect()),
          caret: caret ? center(caret.getBoundingClientRect()) : null,
        };
      });
      assert.match(centers.rowDisplay, /flex$/, `#262 ${kind}: align the icon and label in a flex row`);
      for (const key of ["text", "separator", ...(kind === "menu" ? ["caret"] : [])]) {
        assert(Math.abs(centers.icon - centers[key]) < 1,
          `#262 ${kind} ${width}px: ${key} should align with the icon; ${JSON.stringify(centers)}`);
      }
      const current = header.locator('[aria-current="page"]');
      await expect(current).toBeVisible();
      if (width === 320) {
        assert(await current.evaluate(el => {
          const label = el.querySelector(".mt-breadcrumb-label") ?? el;
          return getComputedStyle(label).textOverflow === "ellipsis" &&
            label.scrollWidth > label.clientWidth && label.clientWidth > 0;
        }), `#262 ${kind}: long label remains truncated on narrow screens`);
        await expect(header.getByRole("button", { name: "Action" })).toBeInViewport();
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
    }
  }

  await page.setViewportSize({ width: 290, height: 720 });
  await page.goto(fixture + "?demo");
  const demo = page.getByRole("button", { name: "更多操作" });
  await demo.waitFor();
  const demoHeader = page.getByRole("banner");
  const demoBreadcrumb = demoHeader.getByRole("navigation", { name: /^(Breadcrumb|面包屑导航)$/ });
  const demoNavigation = page.getByRole("complementary", { name: "示例导航" });
  const expectMatchingIcon = async (name) => {
    const navIcon = demoNavigation.getByRole("button", { name, exact: true }).locator("svg.lucide");
    const crumbIcon = demoBreadcrumb.getByRole("listitem").filter({ hasText: name })
      .locator(".mt-breadcrumb-icon > svg");
    await expect(crumbIcon).toBeVisible();
    await expect(crumbIcon).toHaveAttribute("width", "24");
    await expect(crumbIcon).toHaveCSS("width", "14px");
    await expect(crumbIcon).toHaveCSS("height", "14px");
    await expect(navIcon).toHaveAttribute("width", "17");
    const glyph = (classes) => classes.split(/\s+/).find((token) => token.startsWith("lucide-"));
    const expected = glyph(await navIcon.getAttribute("class"));
    assert(expected, `expected ${name} to have a navigation icon`);
    assert.equal(glyph(await crumbIcon.getAttribute("class")), expected);
  };
  await expect(demoBreadcrumb.locator('[aria-current="page"]')).toHaveText("设计规范");
  await expectMatchingIcon("知识库");
  await demoNavigation.getByRole("button", { name: "收藏", exact: true }).click();
  await expect(demoBreadcrumb.locator('[aria-current="page"]')).toHaveText("收藏");
  await expect(demoBreadcrumb.getByText("知识库", { exact: true })).toHaveCount(0);
  await expectMatchingIcon("收藏");
  await demo.press("Enter");
  await page.getByRole("menuitem", { name: "打开设置" }).click();
  await expect(demoBreadcrumb.locator('[aria-current="page"]')).toHaveText("设置");
  await expectMatchingIcon("设置");
  await page.getByRole("menu").waitFor({ state: "hidden" });
  await demo.press("Enter");
  await page.getByRole("menuitem", { name: "查看通知" }).click();
  await page.getByText("暂时没有新通知。").waitFor();
  await page.getByRole("menu").waitFor({ state: "hidden" });

  await demo.press("Enter");
  await page.getByRole("menu").waitFor();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(demo).toBeFocused();

  for (const width of [1000, 320]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto(fixture + "?topbar");
    const bar = page.getByRole("banner");
    await expect(bar).toHaveCount(1);
    await expect(bar.getByText("产品架构与设计规范")).toBeVisible();
    const record = bar.getByRole("button", { name: "记录版本" });
    await expect(record).toBeInViewport();
    await expect(bar.getByRole("button", { name: "账号菜单" })).toBeInViewport();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await record.click();
    await expect(page.getByRole("status")).toHaveText("已记录新版本");
    if (width === 320) {
      const more = bar.getByRole("button", { name: "更多操作" });
      await expect(more).toBeInViewport();
      await more.press("Enter");
      await page.getByRole("menuitem", { name: "通知", exact: true }).click();
      await expect(page.getByRole("status")).toHaveText("已选择通知");
      await expect(page.getByRole("menu")).toBeHidden();
    } else {
      await expect(bar.getByText("已保存 · v19")).toBeVisible();
      await expect(bar.getByRole("button", { name: "通知", exact: true })).toBeInViewport();
    }
  }

  for (const width of [1000, 320]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto(fixture + "?topbar-center");
    const bar = page.getByRole("banner");
    const group = bar.getByRole("group", { name: "文档模式" });
    await expect(group).toBeVisible();
    const rootBox = await bar.boundingBox();
    const groupBox = await group.boundingBox();
    assert(Math.abs(rootBox.x + rootBox.width / 2 - groupBox.x - groupBox.width / 2) < 1,
      "the center follows the full bar, not the gap between unequal sides");
    await group.getByRole("button", { name: "预览" }).click();
    await expect(page.getByRole("status")).toHaveText("当前模式：预览");
    await expect(bar.getByRole("button", { name: "分享" })).toBeInViewport();
  }

  for (const width of [1000, 320]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto(fixture + "?actions");
    const bar = page.getByRole("banner");
    const create = bar.getByRole("button", { name: "新建" });
    const account = bar.getByRole("button", { name: "账号" });
    await expect(create).toBeInViewport();
    await expect(account).toBeInViewport();
    await expect(bar).toHaveCSS("height", "48px");
    await expect(create).toHaveCSS("height", "28px");
    await expect(create.locator("svg")).toHaveCSS("width", "14px");
    await expect(account).toHaveCSS("height", "32px");
    assert((await create.boundingBox()).x < (await account.boundingBox()).x);
    await create.focus();
    await expect(create).toBeFocused();
    await create.press("Enter");
    await expect(page.getByRole("status")).toHaveText("新建");
    if (width === 320) {
      const more = bar.getByRole("button", { name: "更多页面操作" });
      await expect(more).toBeInViewport();
      await expect(bar.getByRole("button", { name: "编辑" })).toBeHidden();
      await more.press("Enter");
      await page.getByRole("menuitem", { name: "编辑" }).click();
      await expect(page.getByRole("status")).toHaveText("编辑");
    } else {
      await expect(bar.getByRole("button", { name: "编辑" })).toBeInViewport();
      await page.getByRole("button", { name: "查看左中操作" }).click();
      await expect(bar.getByRole("button", { name: "目录" })).toBeInViewport();
      const preview = bar.getByRole("button", { name: "预览" });
      await expect(preview).toBeInViewport();
      const box = await preview.boundingBox();
      const bounds = await bar.boundingBox();
      assert(Math.abs(box.x + box.width / 2 - bounds.x - bounds.width / 2) < 1);
    }
    await page.getByRole("button", { name: "切换到项目" }).click();
    await expect(create).toHaveCount(0);
    await expect(account).toBeVisible();
    const slot = bar.locator(".mt-admin-header-actions[data-placement=right]");
    await expect(slot).toHaveCSS("display", "none");
    await page.getByRole("button", { name: "返回 Wiki" }).click();
    await expect(create).toBeVisible();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }

  const appPage = await browser.newPage({
    viewport: { width: 1100, height: 640 },
  });
  const errors = [];
  appPage.on("pageerror", (error) => errors.push(error.message));
  await appPage.goto(new URL("tests/fixtures/app-layout.html", server.resolvedUrls.local[0]).href);
  const main = appPage.getByRole("main");
  const nav = appPage.getByRole("navigation", { name: "Team navigation" });
  const account = appPage.getByRole("button", { name: "Team member" });
  await expect(main.getByRole("heading", { name: "Projects" })).toBeVisible();
  await expect(appPage.getByRole("banner")).toHaveCount(0);
  await expect(appPage.getByRole("tablist")).toHaveCount(0);
  await expect(nav.getByRole("button").first()).toHaveAttribute(
    "aria-current",
    "page",
  );

  for (const width of [1100, 320]) {
    await appPage.setViewportSize({ width, height: 640 });
    const rects = await appPage.locator(".mt-app-layout").evaluate((root) => {
      const side = root
        .querySelector(".mt-app-layout-sidebar")
        .getBoundingClientRect();
      const main = root.querySelector("main").getBoundingClientRect();
      return {
        sideWidth: side.width,
        sideRight: side.right,
        mainLeft: main.left,
        bounded: document.documentElement.scrollWidth <= innerWidth,
        height: root.getBoundingClientRect().height,
      };
    });
    assert(rects.bounded && Math.abs(rects.sideRight - rects.mainLeft) < 1);
    assert.equal(rects.height, 640);
    assert(Math.abs(rects.sideWidth - Math.min(240, width * 0.4)) < 1);

    const inline = await main.evaluate((el) => getComputedStyle(el).paddingLeft);
    await expect(main).toHaveCSS("padding-top", "12px");
    await expect(main).toHaveCSS("padding-bottom", "12px");
    await main.evaluate((el) => el.parentElement.style.setProperty("--mt-layout-content-padding-block", "20px"));
    await expect(main).toHaveCSS("padding-top", "20px");
    await expect(main).toHaveCSS("padding-bottom", "20px");
    await expect(main).toHaveCSS("padding-left", inline);
    await main.evaluate((el) => el.style.setProperty("--mt-app-layout-content-padding", "4px 6px 8px"));
    await expect(main).toHaveCSS("padding-top", "4px");
    await expect(main).toHaveCSS("padding-left", "6px");
    await expect(main).toHaveCSS("padding-bottom", "8px");
    await main.evaluate((el) => {
      el.style.removeProperty("--mt-app-layout-content-padding");
      el.parentElement.style.removeProperty("--mt-layout-content-padding-block");
    });

    const start = await account.boundingBox();
    await nav.getByRole("button").last().scrollIntoViewIfNeeded();
    assert.deepEqual(
      await account.boundingBox(),
      start,
      "navigation scroll keeps account at bottom",
    );
    assert.equal(await main.evaluate((el) => el.scrollTop), 0);
    await main.getByText("End of projects").scrollIntoViewIfNeeded();
    assert.deepEqual(
      await account.boundingBox(),
      start,
      "main scroll keeps sidebar fixed",
    );
    assert((await main.evaluate((el) => el.scrollTop)) > 0);
    await main.evaluate((el) => {
      el.scrollTop = 0;
    });

    await account.focus();
    await account.press("ArrowDown");
    const menu = appPage.getByRole("menu", { name: "Account actions" });
    await expect(menu).toBeVisible();
    const popup = await menu.boundingBox();
    assert(popup.y + popup.height <= start.y, "account menu opens upward");
    assert(
      popup.x >= 0 && popup.x + popup.width <= width + 1,
      "menu stays inside narrow viewport",
    );
    await appPage.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(account).toBeFocused();
    await account.click();
    await menu.getByRole("menuitem", { name: "Profile", exact: true }).click();
    await expect(main.getByRole("status")).toHaveText("Profile opened");
    await expect(menu).toBeHidden();
  }
  const resizeFixture = new URL("tests/fixtures/app-layout.html", server.resolvedUrls.local[0]);
  await appPage.setViewportSize({ width: 1100, height: 640 });
  await appPage.goto(resizeFixture.href + "?resize=true");
  const sidebar = appPage.locator(".mt-app-layout-sidebar");
  const divider = appPage.getByRole("separator");
  const collapse = appPage.getByRole("button", { name: "Collapse sidebar" });
  const expand = appPage.getByRole("button", { name: "Expand sidebar" });
  const navIcon = nav.getByRole("button", { name: "Workspace navigation page 1", exact: true });
  const sidebarWidth = async () => Math.round((await sidebar.boundingBox()).width);
  await expect.poll(sidebarWidth).toBe(240);
  await expect(divider).toBeVisible();
  await expect(divider).toHaveCSS("border-left-width", "1px");
  await expect(divider).toHaveCSS("border-right-width", "1px");
  await expect(divider).toHaveCSS("width", "6px");
  await expect(sidebar).toHaveCSS("border-right-width", "0px");
  const grip = await divider.boundingBox();
  await appPage.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await appPage.mouse.down();
  await appPage.mouse.move(grip.x + grip.width / 2 + 45, grip.y + grip.height / 2, { steps: 10 });
  await appPage.mouse.up();
  await expect.poll(sidebarWidth).toBe(285);
  await divider.focus();
  await divider.press("ArrowLeft");
  await expect.poll(sidebarWidth).toBeLessThan(285);
  const draggedWidth = await sidebarWidth();
  await collapse.click();
  await expect.poll(sidebarWidth).toBe(52);
  await expect(sidebar).toHaveCSS("border-right-width", "1px");
  await expect(divider).toBeHidden();
  await expect(expand).toBeFocused();
  await expect(navIcon.locator("svg")).toBeVisible();
  await expect(navIcon.locator(".mt-sidebar-sr-only")).toHaveText("Workspace navigation page 1");
  await updateMenu();
  await expand.click();
  await expect.poll(sidebarWidth).toBe(draggedWidth);
  await expect(divider).toBeVisible();
  await appPage.setViewportSize({ width: 320, height: 640 });
  await expect(divider).toBeHidden();
  await expect.poll(sidebarWidth).toBe(128);
  await collapse.click();
  await expect.poll(sidebarWidth).toBe(52);
  assert(await appPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await appPage.setViewportSize({ width: 1100, height: 640 });
  await appPage.goto(resizeFixture.href + "?resize=natural");
  await expect(main.getByText("End of projects")).toBeInViewport();
  await expect(divider).toHaveCSS("border-left-width", "0px");
  await expect(divider).toHaveCSS("border-right-width", "0px");
  assert((await main.boundingBox()).height > 40);
  assert(Math.abs((await main.boundingBox()).height - (await sidebar.boundingBox()).height) < 1);

  const insetRoot = appPage.locator('.mt-app-layout[data-content-frame="inset"]');
  const closeTo = (a, b) => Math.abs(a - b) < 1;
  const checkInset = async () => {
    await expect(insetRoot).toBeVisible();
    await expect(sidebar).toHaveCSS("border-right-width", "0px");
    await expect(main).toHaveCSS("border-top-left-radius", "12px");
    await expect(main).toHaveCSS("border-bottom-left-radius", "12px");
    await expect(main).toHaveCSS("border-top-right-radius", "0px");
    await expect(main).toHaveCSS("border-right-width", "0px");
    await expect(main).toHaveCSS("border-top-width", "0px");
    await expect(main).toHaveCSS("border-bottom-width", "0px");
    await expect(main).toHaveCSS("border-left-width", "1px");
    assert.match(await main.evaluate((el) => getComputedStyle(el).boxShadow), /-3px 0px 8px -3px$/);
    const [shell, side, body] = await Promise.all(
      [insetRoot, sidebar, main].map((locator) => locator.boundingBox()),
    );
    assert(closeTo(body.x + body.width, shell.x + shell.width));
    assert(closeTo(body.y - shell.y, 0));
    assert(closeTo(shell.y + shell.height - body.y - body.height, 0));
    assert(body.x >= side.x + side.width + 3);
    assert(await appPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  let lightSurface;
  for (const [width, args] of [[1100, "?inset"], [320, "?inset&resize=true&dark"]]) {
    await appPage.setViewportSize({ width, height: 640 });
    await appPage.goto(resizeFixture.href + args);
    await checkInset();
    const surface = await main.evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.notEqual(surface, "rgba(0, 0, 0, 0)");
    if (width === 1100) {
      lightSurface = surface;
      await main.getByRole("button", { name: "Open actions" }).click();
      const popup = appPage.getByRole("menu", { name: "Page actions" });
      await expect(popup.getByRole("menuitem", { name: "Open project" })).toBeInViewport();
      assert(await popup.evaluate((el) => !el.closest(".mt-app-layout-content")));
      await appPage.keyboard.press("Escape");
      await expect(popup).toBeHidden();
    } else {
      assert.notEqual(surface, lightSurface);
      await expect(divider).toBeHidden();
      await collapse.click();
      await expect.poll(sidebarWidth).toBe(52);
      await checkInset();
    }
    await nav.getByRole("button").last().scrollIntoViewIfNeeded();
    assert.equal(await main.evaluate((el) => el.scrollTop), 0);
    await main.getByText("End of projects").scrollIntoViewIfNeeded();
    assert((await main.evaluate((el) => el.scrollTop)) > 0);
  }
  await appPage.setViewportSize({ width: 1100, height: 640 });
  await appPage.goto(resizeFixture.href + "?inset&resize=true");
  await checkInset();
  await expect(divider).toHaveCSS("border-left-width", "1px");
  await expect(divider).toHaveCSS("border-right-width", "1px");
  await expect(insetRoot.locator('[data-sidebar-resize-pane="main"] > .mt-splitter-panel')).toHaveCSS("overflow", "visible");
  const insetGrip = await divider.boundingBox();
  await appPage.mouse.move(insetGrip.x + insetGrip.width / 2, insetGrip.y + insetGrip.height / 2);
  await appPage.mouse.down();
  await appPage.mouse.move(insetGrip.x + insetGrip.width / 2 + 30, insetGrip.y + insetGrip.height / 2, { steps: 8 });
  await appPage.mouse.up();
  await expect.poll(sidebarWidth).toBe(270);
  await checkInset();
  await appPage.goto(resizeFixture.href + "?inset&resize=natural");
  await expect(main.getByText("End of projects")).toBeInViewport();
  await checkInset();

  async function updateMenu() {
    await account.click();
    const menu = appPage.getByRole("menu", { name: "Account actions" });
    await expect(menu).toBeVisible();
    await menu.getByRole("menuitem", { name: "Profile", exact: true }).click();
    await expect(main.getByRole("status")).toHaveText("Profile opened");
    await expect(menu).toBeHidden();
  }
  assert.deepEqual(errors, []);

  console.log(
    "AdminLayout, Topbar and AppLayout: header alignment, narrow composition, independent scroll and account menus passed",
  );
} finally {
  await browser?.close();
  await server.close();
}
