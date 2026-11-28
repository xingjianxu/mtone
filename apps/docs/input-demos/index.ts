import type { DocSection } from "../doc-section";
import { inputSubPlaygrounds } from "../playgrounds/forms";
import DemoForm from "./input-form";
import sourceForm from "./input-form.tsx?raw";

export const inputDocSections: readonly DocSection[] = [
  {
    id: "input-search",
    title: "Input.Search · 搜索输入",
    note: "内置搜索图标，支持搜索按钮、加载态以及回车提交（自动处理中文输入法合成）。",
    Demo: inputSubPlaygrounds.search,
    playground: true,
  },
  {
    id: "input-password",
    title: "Input.Password · 密码输入",
    note: "自带显隐切换按钮，支持受控或非受控可见状态。",
    Demo: inputSubPlaygrounds.password,
    playground: true,
  },
  {
    id: "input-textarea",
    title: "Input.TextArea · 多行文本",
    note: "支持随内容自动增高（autoSize）与字数统计。",
    Demo: inputSubPlaygrounds.textarea,
    playground: true,
  },
  {
    id: "input-otp",
    title: "Input.OTP · 分格验证码",
    note: "支持粘贴填充、方向键切换与退格左移，输入完成后触发 onComplete。",
    Demo: inputSubPlaygrounds.otp,
    playground: true,
  },
  {
    id: "input-number",
    title: "Input.Number · 数字输入",
    note: "默认给数字留两位的宽度，较长的值会撑开输入区。min 和 max 控制数值范围。",
    Demo: inputSubPlaygrounds.number,
    playground: true,
  },
  {
    id: "input-form",
    title: "表单集成",
    note: "配合 Form 管理校验状态与提交值。",
    Demo: DemoForm,
    source: sourceForm.replace("../../../packages/mtone/src", "@bixlab/mtone"),
  },
];
