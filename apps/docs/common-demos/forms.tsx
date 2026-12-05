import { useState, type ComponentType } from "react";
import { Button, Checkbox, Form, Input, Select, Slider } from "../../../packages/mtone/src";
import type { DocSection } from "../doc-section";
import raw from "./forms.tsx?raw";

type DemoRecipe = {
  id: `common-${string}`;
  title: string;
  note: string;
  imports: readonly string[];
  Demo: ComponentType;
  sourceName: string;
  compact?: boolean;
};

function recipe({ Demo, sourceName, imports, ...section }: DemoRecipe): DocSection {
  // Extract the actual preview function so copied code cannot drift from the demo.
  const start = raw.indexOf(`function ${sourceName}() {`);
  const end = raw.indexOf("\n// End demo", start);
  if (start < 0 || end < 0) throw new Error(`Missing source for ${section.id}`);
  const definition = raw.slice(start, end).trim();
  return {
    ...section,
    Demo,
    source: [
      ...(/\buseState[(<]/.test(definition) ? ['import { useState } from "react";'] : []),
      `import { ${imports.join(", ")} } from "@bixlab/mtone";`,
      'import "@bixlab/mtone/styles.css";',
      "",
      "export default " + definition,
    ].join("\n"),
  };
}

function SearchPlaceholders() {
  const sample = "输入关键词后按 Enter";
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Input.Search controlSize="sm" aria-label="小号搜索" placeholder={sample} />
      <Input.Search controlSize="md" aria-label="中号搜索" placeholder={sample} />
      <Input.Search controlSize="lg" aria-label="大号搜索" placeholder={sample} />
    </div>
  );
}
// End demo

function SearchValues() {
  const sample = "输入关键词后按 Enter";
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Input.Search controlSize="sm" aria-label="小号搜索" defaultValue={sample} />
      <Input.Search controlSize="md" aria-label="中号搜索" defaultValue={sample} />
      <Input.Search controlSize="lg" aria-label="大号搜索" defaultValue={sample} />
    </div>
  );
}
// End demo

function QuantityNumber() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span>订购数量</span>
      <Input.Number label="订购数量" min={1} max={10} defaultValue={1} />
    </div>
  );
}
// End demo

function NullableNumber() {
  const [value, setValue] = useState<number | null>(1000);
  return (
    <div style={{ display: "grid", justifyItems: "start", gap: 8 }}>
      <Input.Number label="预算额度（元）" value={value} onValueChange={setValue} min={0} step={100} minDigits={4} />
      <output aria-live="polite">{value == null ? "不限制预算" : `预算：${value.toLocaleString("zh-CN")} 元`}</output>
    </div>
  );
}
// End demo

function ClearStatus() {
  const [value, setValue] = useState<string | null>("active");
  return (
    <div style={{ display: "grid", justifyItems: "start", gap: 8 }}>
      <Select
        label="工单状态"
        options={[{ value: "active", label: "处理中" }, { value: "done", label: "已完成" }]}
        value={value}
        onValueChange={setValue}
        placeholder="全部状态"
        clearable
        clearOptionLabel="全部状态"
      />
      <output aria-live="polite">{value === null ? "当前：不限制状态" : `筛选值：${value}`}</output>
    </div>
  );
}
// End demo

function FixedTagSelect() {
  return (
    <Select
      mode="multiple"
      label="订阅频道"
      placeholder="搜索频道"
      options={[
        { value: "system", label: "系统公告", disabled: true },
        { value: "release", label: "版本更新" },
        { value: "project", label: "项目动态" },
      ]}
      defaultValue={["system", "release"]}
      clearable
    />
  );
}
// End demo

function SelectAllChannels() {
  const channels = ["站内消息", "邮件通知", "每周摘要"];
  const [selected, setSelected] = useState(["站内消息"]);
  return (
    <div style={{ display: "grid", justifyItems: "start", gap: 8 }} role="group" aria-label="通知渠道">
      <Checkbox label="全选通知渠道" checked={selected.length === channels.length}
        indeterminate={selected.length > 0 && selected.length < channels.length}
        onCheckedChange={(checked) => setSelected(checked ? channels : [])} />
      <div style={{ display: "grid", gap: 6, marginInlineStart: 20 }}>
        {channels.map(channel => <Checkbox key={channel} label={channel} checked={selected.includes(channel)}
          onCheckedChange={(checked) => setSelected(current => checked ? [...current, channel] : current.filter(item => item !== channel))} />)}
      </div>
    </div>
  );
}
// End demo

function CheckboxConsent() {
  return (
    <div style={{ display: "grid", justifyItems: "start", gap: 8 }}>
      <Checkbox name="monthlyDigest">接收每月项目摘要</Checkbox>
      <Checkbox name="systemNotice" defaultChecked disabled>系统公告（不可关闭）</Checkbox>
    </div>
  );
}
// End demo

function SliderVolume() {
  const [volume, setVolume] = useState(45);
  return (
    <div style={{ width: "min(100%, 16rem)" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}><span>音量</span><output>{volume}%</output></div>
      <Slider label="音量" min={0} max={100} value={volume} onValueChange={setVolume} />
    </div>
  );
}
// End demo

function SliderInterval() {
  return (
    <div style={{ width: "min(100%, 16rem)" }}>
      <span>自动保存间隔</span>
      <Slider label="自动保存间隔（分钟）" min={5} max={30} step={5} defaultValue={15} />
      <div style={{ display: "flex", justifyContent: "space-between" }}><span>5 分钟</span><span>30 分钟</span></div>
    </div>
  );
}
// End demo

function FormPreferences() {
  const [summary, setSummary] = useState("");
  return (
    <Form initialValues={{ digest: true }} onFinish={values => setSummary(values.digest ? "已开启项目摘要" : "已关闭项目摘要")}>
      <Form.Item name="digest" label="通知偏好" valuePropName="checked" trigger="onCheckedChange">
        <Checkbox>接收项目摘要</Checkbox>
      </Form.Item>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Button type="submit">保存偏好</Button>
        <Button type="reset">恢复初始值</Button>
      </div>
      <output aria-live="polite">{summary}</output>
    </Form>
  );
}
// End demo

export const formsCommonDemos: Record<string, readonly DocSection[]> = {
  Input: [
    recipe({ id: "common-search-placeholder-sizes", title: "搜索框：三档占位文字", note: "从上到下是 sm、md、lg，使用相同的中英文提示，便于比较尺寸和图标。", Demo: SearchPlaceholders, sourceName: "SearchPlaceholders", imports: ["Input"], compact: true }),
    recipe({ id: "common-search-value-sizes", title: "搜索框：三档输入值", note: "同一句文字作为实际输入，与占位态示例对照；也可直接修改内容。", Demo: SearchValues, sourceName: "SearchValues", imports: ["Input"], compact: true }),
  ],
  "Input.Number": [
    recipe({ id: "common-number-quantity", title: "数量与最小值", note: "从 1 开始，比较到达上下限时的增减按钮状态。", Demo: QuantityNumber, sourceName: "QuantityNumber", imports: ["Input"], compact: true }),
    recipe({ id: "common-number-budget", title: "可空预算与步长", note: "每次增减 100 元；清空后以 null 表示不限制预算。", Demo: NullableNumber, sourceName: "NullableNumber", imports: ["Input"], compact: true }),
  ],
  Select: [
    recipe({ id: "common-select-clear-filter", title: "「全部」清空筛选", note: "点选下拉首项「全部状态」与点击 × 等效，两者都清空为 null。", Demo: ClearStatus, sourceName: "ClearStatus", imports: ["Select"], compact: true }),
    recipe({ id: "common-select-locked-tag", title: "保留不可移除的选项", note: "清空可移除的标签时，已选中的禁用项仍保留。", Demo: FixedTagSelect, sourceName: "FixedTagSelect", imports: ["Select"], compact: true }),
  ],
  Checkbox: [
    recipe({ id: "common-checkbox-select-all", title: "全选与半选联动", note: "由子项派生全选和半选状态，顶部复选框可以批量修改。", Demo: SelectAllChannels, sourceName: "SelectAllChannels", imports: ["Checkbox"], compact: true }),
    recipe({ id: "common-checkbox-preferences", title: "可选和锁定偏好", note: "对比可以修改的偏好和已开启但不可修改的偏好。", Demo: CheckboxConsent, sourceName: "CheckboxConsent", imports: ["Checkbox"], compact: true }),
  ],
  Slider: [
    recipe({ id: "common-slider-value", title: "实时读取音量", note: "拖动或使用方向键后，同步显示当前百分比。", Demo: SliderVolume, sourceName: "SliderVolume", imports: ["Slider"], compact: true }),
    recipe({ id: "common-slider-steps", title: "按固定间隔调节", note: "用 step 将允许的保存间隔限制为 5 分钟的整数倍。", Demo: SliderInterval, sourceName: "SliderInterval", imports: ["Slider"], compact: true }),
  ],
  Form: [
    recipe({ id: "common-form-checked-fields", title: "布尔字段与重置", note: "把复选框的 checked 绑定到表单数据；重置会恢复初始偏好。", Demo: FormPreferences, sourceName: "FormPreferences", imports: ["Button", "Checkbox", "Form"] }),
  ],
};
