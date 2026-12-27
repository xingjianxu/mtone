import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createServer, preview } from "vite";

const fixtures = await createServer({
  server: { host: "127.0.0.1", port: 5193, strictPort: true },
  logLevel: "error",
});
await fixtures.listen();

let docs;
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.on("pageerror", (error) => console.error("BROWSER_ERROR", error.message));
  const find = (role, name) => page.getByRole(role, { name, exact: true });
  await page.goto("http://127.0.0.1:5193/tests/fixtures/form.html");
  const result = find("status", "Form result");
  const username = find("textbox", "Username");
  const email = find("textbox", "Email");
  const team = find("combobox", "Team");
  const roles = find("combobox", "Roles");
  const save = find("button", "Save");

  await save.click();
  await expect(result).toHaveText("Invalid");
  for (const field of [email, team, roles]) {
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(/required/);
  }
  console.log("FORM_ERROR_SNAPSHOT=" + (await page.locator("#root").screenshot()).toString("base64"));

  // The former docs example's async and compound-field behavior lives here,
  // independently of the current docs layout and its examples' copy.
  await username.fill("admin");
  await email.focus();
  await expect(username).toHaveAttribute("aria-invalid", "true");
  await expect(username).toHaveAccessibleDescription("Username is taken");

  await username.fill("xiaoming");
  await email.fill("person@example.com");
  await expect(username).toHaveAttribute("aria-invalid", "false");
  await team.click();
  await find("option", "Design").click();
  await roles.fill("Read");
  await find("option", "Read").click();
  await save.click();
  await expect(result).toHaveText("Saved");
  assert.deepEqual(JSON.parse(await find("status", "Submitted values").textContent()), {
    username: "xiaoming",
    email: "person@example.com",
    team: "design",
    roles: ["read"],
  });

  await find("button", "Reset").click();
  await expect(username).toHaveValue("");
  await expect(email).toHaveValue("");
  await expect(roles).toHaveAttribute("aria-invalid", "false");
  await find("button", "Validate").click();
  await expect(result).toHaveText("Invalid");

  docs = await preview({
    root: process.cwd() + "/apps/docs",
    base: "/mtone/",
    build: { outDir: "../../dist/docs" },
    preview: { host: "127.0.0.1", port: 5194, strictPort: true },
    logLevel: "error",
  });
  await page.goto("http://127.0.0.1:5194/mtone/#/components/Form?section=interactive");
  const playground = page.locator('[data-playground="Form"] .docs-playground-sample');
  const project = playground.getByRole("textbox", { name: "项目名称", exact: true });
  await playground.getByRole("button", { name: "保存", exact: true }).click();
  await expect(project).toHaveAccessibleDescription("请填写项目名称");
  await project.fill("组件文档");
  await playground.getByRole("button", { name: "保存", exact: true }).click();
  await expect(playground.getByRole("status")).toHaveText("组件文档");

  const validation = page.locator(".component-doc-section").filter({
    has: page.locator("#validation"),
  });
  const title = validation.getByRole("textbox", { name: "文档名称", exact: true });
  const validate = validation.getByRole("button", { name: "校验文档名称", exact: true });
  await title.fill("短");
  await validate.click();
  await expect(title).toHaveAccessibleDescription(/文档名称至少 3 个字符/);
  await title.fill("阅读笔记");
  await validate.click();
  await expect(validation.getByRole("status")).toHaveText("字段校验通过。");
  const fieldBindings = page.locator(".component-doc-section").filter({
    has: page.locator("#field-bindings"),
  });
  const dueDate = fieldBindings.getByRole("combobox", { name: "交付日期", exact: true });
  const submitFields = fieldBindings.getByRole("button", { name: "提交示例", exact: true });
  const managed = fieldBindings.getByRole("status", { name: "托管结果", exact: true });
  const native = fieldBindings.getByRole("status", { name: "原生 FormData", exact: true });

  await submitFields.click();
  await expect(dueDate).toHaveAttribute("aria-invalid", "true");
  await fieldBindings.locator("label").filter({ hasText: "交付日期" }).click();
  await expect(dueDate).toBeFocused();
  await dueDate.fill("2026-11-20");
  await fieldBindings.getByRole("button", { name: "减少", exact: true }).click();
  await fieldBindings.getByRole("combobox", { name: "负责人", exact: true }).click();
  await page.getByRole("treeitem", { name: "林同学" }).click();
  await fieldBindings.getByRole("combobox", { name: "地区", exact: true }).click();
  await page.getByRole("treeitem", { name: "浙江" }).click();
  await page.getByRole("treeitem", { name: "杭州" }).click();

  await submitFields.click();
  await expect(managed).toHaveText(JSON.stringify({
    dueDate: "2026-11-20", count: 0, owner: 0, region: ["zhejiang", "hangzhou"],
  }));
  await expect(native).toHaveText(JSON.stringify({
    dueDate: "2026-11-20", count: "0", owner: "0", region: '["zhejiang","hangzhou"]',
  }));
  await fieldBindings.getByRole("button", { name: "重置表单", exact: true }).click();
  await expect(dueDate).toHaveValue("");
  await expect(fieldBindings.getByRole("textbox", { name: "数量" })).toHaveValue("1");
  await expect(managed).toHaveCount(0);
  console.log("Form binding, asynchronous errors, submission, reset, and current docs previews passed");
} finally {
  await browser?.close();
  await fixtures.close();
  if (docs) await new Promise((resolve) => docs.httpServer.close(resolve));
}
