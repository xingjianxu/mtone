import { DatePickerPlayground } from "./date-picker";
import { useState } from "react";
import { Search, Star } from "lucide-react";
import * as M from "../../../packages/mtone/src";
import {
  choice as c,
  demoCode,
  flag as f,
  jsxAttrs,
  number as n,
  playground as p,
  sizes,
  text as t,
} from "./frame";

export const choices = [
  { value: "design", label: "设计" },
  { value: "development", label: "开发" },
  { value: "review", label: "审核", disabled: true },
  { value: "release", label: "发布" },
];
const cities = [
  {
    value: "north",
    label: "华北",
    children: [
      { value: "beijing", label: "北京" },
      { value: "huhehaote", label: "呼和浩特" },
    ],
  },
  {
    value: "east",
    label: "华东",
    children: [
      { value: "shanghai", label: "上海" },
      { value: "hangzhou", label: "杭州" },
    ],
  },
];
const citySuggestions = [
  { value: "shanghai", label: "上海" },
  { value: "beijing", label: "北京" },
  { value: "shenzhen", label: "深圳" },
];
const transferItems = choices.map(({ value, label, disabled }) => ({
  key: value,
  label,
  disabled,
}));
export const treeItems: M.TreeItem[] = [
  {
    id: "docs",
    label: "项目文档",
    children: [
      { id: "start", label: "快速开始" },
      {
        id: "design",
        label: "组件设计",
        children: [
          { id: "styles", label: "样式规范" },
          { id: "accessibility", label: "可访问性指南与跨平台组件验证清单" },
        ],
      },
    ],
  },
  {
    id: "archive",
    label: "归档",
    children: [{ id: "archive-2025", label: "往年记录" }],
  },
  { id: "release", label: "发布记录" },
];
const variant = c("外观", "outlined", [
  "outlined",
  "filled",
  "borderless",
  "underlined",
]);
const state = c("校验状态", "default", ["default", "warning", "error"], true);
const formSize = c("尺寸", "md", sizes);

function FormPreview({
  trigger,
  disabled,
  initial,
}: {
  trigger: "onChange" | "onBlur" | "submit";
  disabled: boolean;
  initial: string;
}) {
  const [result, setResult] = useState("");
  return (
    <M.Form
      initialValues={{ project: initial }}
      validateTrigger={trigger === "submit" ? false : trigger}
      onFinish={(values) => setResult(String(values.project))}
    >
      <M.Fieldset disabled={disabled}>
        <M.Form.Item
          name="project"
          label="项目名称"
          rules={[{ required: true, message: "请填写项目名称" }]}
        >
          <M.Input placeholder="输入项目名称" />
        </M.Form.Item>
        <M.Button type="submit">保存</M.Button>
        <output>{result}</output>
      </M.Fieldset>
    </M.Form>
  );
}

function InputSearchPreview({
  searchButton,
  status,
  ...props
}: {
  variant: "outlined" | "filled" | "borderless" | "underlined";
  controlSize: "sm" | "md" | "lg";
  searchButton: boolean;
  loading: boolean;
  allowClear: boolean;
  disabled: boolean;
  status: "default" | "warning" | "error";
}) {
  const [submitted, setSubmitted] = useState("");
  return (
    <div style={{ display: "grid", gap: 8, maxWidth: 340 }}>
      <M.Input.Search
        {...props}
        aria-label="搜索文档"
        placeholder="输入关键词后按 Enter"
        searchButton={searchButton}
        status={status === "default" ? undefined : status}
        onSearch={(value) => setSubmitted(value || "（空）")}
      />
      {submitted && <output>最近搜索：{submitted}</output>}
    </div>
  );
}

function InputOTPPreview({
  length,
  mask,
  controlSize,
  disabled,
  readOnly,
}: {
  length: number;
  mask: boolean;
  controlSize: "sm" | "md" | "lg";
  disabled: boolean;
  readOnly: boolean;
}) {
  const [value, setValue] = useState("");
  const [done, setDone] = useState("");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <M.Input.OTP
        aria-label="验证码"
        length={length}
        mask={mask}
        controlSize={controlSize}
        disabled={disabled}
        readOnly={readOnly}
        value={value}
        onValueChange={setValue}
        onComplete={setDone}
      />
      {done && <output>已完成输入：{done}</output>}
    </div>
  );
}

export const inputSubPlaygrounds = {
  number: p(
    "Input.Number",
    {
      initial: n("起始值", 3, 0, 100),
      step: n("步长", 1, 1, 10),
      disabled: f("禁用"),
      max: n("上限", 1000, 1, 100000, true),
      min: n("下限", 0, -1000, 1, true),
      minDigits: n("最少位宽", 2, 1, 9, true),
    },
    ({ initial, ...props }) => (
      <M.Input.Number
        label="成员数"
        defaultValue={Math.max(props.min, Math.min(props.max, initial))}
        {...props}
      />
    ),
    {
      remountOn: ["initial", "min", "max"],
      code: ({ initial, step, min, max, disabled, minDigits }) =>
        demoCode(
          ["Input"],
          `return <Input.Number${jsxAttrs({
            label: "成员数",
            defaultValue: Math.max(min, Math.min(max, initial)),
            min,
            max,
            minDigits: minDigits === 2 ? undefined : minDigits,
            step: step === 1 ? undefined : step,
            disabled,
          })} />;`,
        ),
    },
  ),
  search: p(
    "Input.Search",
    {
      variant,
      controlSize: formSize,
      searchButton: f("搜索按钮", true),
      loading: f("加载中"),
      allowClear: f("可清空", true, true),
      disabled: f("禁用", false, true),
      status: state,
    },
    (props) => <InputSearchPreview {...props} />,
    {
      code: ({
        variant: v,
        controlSize,
        searchButton,
        loading,
        allowClear,
        disabled,
        status,
      }) =>
        demoCode(
          ["Input"],
          `return (\n  <Input.Search${jsxAttrs({
            "aria-label": "搜索文档",
            placeholder: "输入关键词",
            variant: v === "outlined" ? undefined : v,
            controlSize: controlSize === "md" ? undefined : controlSize,
            searchButton,
            loading,
            allowClear,
            disabled,
            status: status === "default" ? undefined : status,
          })} onSearch={(value) => console.log(value)} />\n);`,
        ),
    },
  ),
  password: p(
    "Input.Password",
    {
      variant,
      controlSize: formSize,
      defaultVisible: f("初始可见"),
      allowClear: f("可清空", true, true),
      disabled: f("禁用", false, true),
      status: state,
    },
    ({ status, ...props }) => (
      <div style={{ maxWidth: 320 }}>
        <M.Input.Password
          aria-label="访问密码"
          defaultValue="mtone-2026"
          {...props}
          status={status === "default" ? undefined : status}
        />
      </div>
    ),
    {
      remountOn: ["defaultVisible"],
      code: ({
        variant: v,
        controlSize,
        defaultVisible,
        allowClear,
        disabled,
        status,
      }) =>
        demoCode(
          ["Input"],
          `return <Input.Password${jsxAttrs({
            "aria-label": "访问密码",
            variant: v === "outlined" ? undefined : v,
            controlSize: controlSize === "md" ? undefined : controlSize,
            defaultVisible,
            allowClear,
            disabled,
            status: status === "default" ? undefined : status,
          })} />;`,
        ),
    },
  ),
  textarea: p(
    "Input.TextArea",
    {
      variant,
      autoSize: f("自动增高", true),
      showCount: f("字数统计", true),
      disabled: f("禁用", false, true),
      readOnly: f("只读", false, true),
      maxLength: n("最大字符数", 120, 20, 300, true, 10),
      status: state,
    },
    ({ status, autoSize, ...props }) => (
      <div style={{ maxWidth: 420 }}>
        <M.Input.TextArea
          aria-label="项目说明"
          defaultValue="支持随内容自动调整高度与实时字数统计。"
          {...props}
          autoSize={autoSize ? { minRows: 2, maxRows: 5 } : false}
          status={status === "default" ? undefined : status}
        />
      </div>
    ),
    {
      code: ({
        variant: v,
        autoSize,
        showCount,
        disabled,
        readOnly,
        maxLength,
        status,
      }) =>
        demoCode(
          ["Input"],
          `return (\n  <Input.TextArea${jsxAttrs({
            "aria-label": "项目说明",
            variant: v === "outlined" ? undefined : v,
            autoSize: autoSize ? "{{ minRows: 2, maxRows: 5 }}" : undefined,
            showCount,
            maxLength,
            disabled,
            readOnly,
            status: status === "default" ? undefined : status,
          })} />\n);`,
        ),
    },
  ),
  otp: p(
    "Input.OTP",
    {
      length: n("位数", 6, 4, 8),
      controlSize: formSize,
      mask: f("隐藏输入"),
      disabled: f("禁用", false, true),
      readOnly: f("只读", false, true),
    },
    (props) => <InputOTPPreview {...props} />,
    {
      remountOn: ["length"],
      code: ({ length, controlSize, mask, disabled, readOnly }) =>
        demoCode(
          ["Input"],
          `return <Input.OTP${jsxAttrs({
            "aria-label": "验证码",
            length: length === 6 ? undefined : length,
            controlSize: controlSize === "md" ? undefined : controlSize,
            mask,
            disabled,
            readOnly,
          })} />;`,
        ),
    },
  ),
};

export const formPlaygrounds = {
  Input: p(
    "Input",
    {
      variant,
      controlSize: formSize,
      allowClear: f("可清空", true),
      status: state,
      showCount: f("字数", false, true),
      disabled: f("禁用", false, true),
      readOnly: f("只读", false, true),
      withIcon: f("前缀图标", false, true),
      placeholder: t("占位文本", "输入项目名称", true),
      maxLength: n("最大字符数", 32, 1, 120, true),
    },
    ({ status, withIcon, ...props }) => (
      <M.Input
        defaultValue="组件文档"
        aria-label="示例输入框"
        {...props}
        status={status === "default" ? undefined : status}
        prefix={withIcon && <Search size={14} />}
      />
    ),
    {
      code: ({
        variant: v,
        controlSize,
        allowClear,
        status,
        showCount,
        disabled,
        readOnly,
        withIcon,
        placeholder,
        maxLength,
      }) => {
        const extra = withIcon ? 'import { Search } from "lucide-react";' : "";
        const attrs = jsxAttrs({
          "aria-label": "示例输入框",
          placeholder,
          defaultValue: "组件文档",
          variant: v === "outlined" ? undefined : v,
          controlSize: controlSize === "md" ? undefined : controlSize,
          allowClear,
          status: status === "default" ? undefined : status,
          showCount,
          maxLength,
          disabled,
          readOnly,
          prefix: withIcon ? "{<Search size={14} />}" : undefined,
        });
        return demoCode(
          ["Input"],
          `return <Input${attrs} />;`,
          "@bixlab/mtone",
          extra,
        );
      },
    },
  ),
  Form: p(
    "Form",
    {
      trigger: c("校验时机", "onBlur", [
        ["onChange", "输入时"],
        ["onBlur", "失焦时"],
        ["submit", "仅提交"],
      ]),
      disabled: f("禁用表单"),
      initial: t("初始项目名称", "", true),
    },
    (props) => <FormPreview {...props} />,
    { remountOn: ["initial"] },
  ),
  Fieldset: p(
    "Fieldset",
    {
      variant: c("外观", "default", ["default", "filled", "unstyled"]),
      disabled: f("禁用"),
      radius: n("圆角", 6, 0, 24, true),
      legend: t("分组标题", "通知设置", true),
    },
    (props) => (
      <M.Fieldset {...props}>
        <div className="docs-playground-actions">
          <M.Input aria-label="邮箱地址" placeholder="邮箱地址" />
          <M.Checkbox label="启用通知" />
        </div>
      </M.Fieldset>
    ),
    {
      code: ({ variant: v, disabled, radius, legend }) =>
        demoCode(
          ["Checkbox", "Fieldset", "Input"],
          `return (\n  <Fieldset${jsxAttrs({
            legend,
            variant: v === "default" ? undefined : v,
            radius: radius === 6 ? undefined : radius,
            disabled,
          })}>\n    <Input aria-label="邮箱地址" placeholder="邮箱地址" />\n    <Checkbox label="启用通知" />\n  </Fieldset>\n);`,
        ),
    },
  ),
  Checkbox: p(
    "Checkbox",
    {
      initial: f("初始勾选"),
      indeterminate: f("半选"),
      disabled: f("禁用"),
      label: t("标签", "订阅更新", true),
    },
    ({ initial, ...props }) => (
      <M.Checkbox {...props} defaultChecked={initial} />
    ),
    {
      remountOn: ["initial"],
      code: ({ initial, indeterminate, disabled, label }) =>
        demoCode(
          ["Checkbox"],
          `return <Checkbox${jsxAttrs({ label, defaultChecked: initial, indeterminate, disabled })} />;`,
        ),
    },
  ),
  Switch: p(
    "Switch",
    {
      initial: f("初始开启", true),
      disabled: f("禁用"),
      loading: f("加载"),
      readOnly: f("只读"),
      size: formSize,
      label: t("标签", "自动保存", true),
      onContent: t("开启文字", "开", true),
      offContent: t("关闭文字", "关", true),
    },
    ({ initial, ...props }) => <M.Switch {...props} defaultChecked={initial} />,
    {
      remountOn: ["initial"],
      code: ({ initial, ...props }) =>
        demoCode(
          ["Switch"],
          `return <Switch${jsxAttrs({ ...props, defaultChecked: initial })} />;`,
        ),
    },
  ),
  RadioGroup: p(
    "RadioGroup",
    {
      size: c("尺寸", "md", ["sm", "md", "lg"]),
      variant: c("外观", "segmented", [
        ["default", "单选"],
        ["segmented", "分段"],
      ]),
      orientation: c("方向", "horizontal", ["horizontal", "vertical"]),
      disabled: f("禁用"),
      animation: c("切换动画", "slide", [
        ["slide", "滑动"],
        ["fade", "淡入淡出"],
        ["none", "关闭"],
      ]),
      initial: c(
        "默认选项",
        "design",
        ["design", "development", "release"],
        true,
      ),
    },
    ({ initial, ...props }) => (
      <div style={{ display: "inline-flex", maxWidth: "100%" }}>
        <M.RadioGroup
          label="工作类别"
          options={choices}
          {...props}
          defaultValue={initial}
        />
      </div>
    ),
    {
      remountOn: ["initial"],
      code: ({ variant: v, orientation, disabled, animation, initial, size }) =>
        demoCode(
          ["RadioGroup"],
          `return (\n  <RadioGroup${jsxAttrs({
            label: "工作类别",
            variant: v === "default" ? undefined : v,
            size: size === "md" ? undefined : size,
            orientation: orientation === "horizontal" ? undefined : orientation,
            disabled,
            animation: animation === (v === "segmented" ? "slide" : "fade") ? undefined : animation,
            defaultValue: initial,
          })}\n    options={[\n      { value: "design", label: "设计" },\n      { value: "development", label: "开发" },\n      { value: "release", label: "发布" },\n    ]}\n  />\n);`,
        ),
    },
  ),
  Select: p(
    "Select",
    {
      size: c("尺寸", "md", ["sm", "md", "lg"]),
      mode: c("选择模式", "single", [
        ["single", "单选"],
        ["multiple", "多选"],
        ["tags", "标签"],
      ]),
      search: {
        ...c("搜索方式", "inline", [
          ["none", "关闭"],
          ["inline", "框内"],
          ["popup", "浮层"],
        ]),
        when: (o) => o.mode === "single",
      },
      clearable: f("可清空", true),
      disabled: f("禁用", false, true),
      required: f("必选", false, true),
      popupWidth: {
        ...n("浮层宽度（0 为自动）", 0, 0, 320, true, 20),
        when: (o) => o.mode === "single" && o.search === "popup",
      },
      placeholder: t("占位文本", "选择工作类别", true),
      render: f("自定义选项内容", false, true),
      group: f("选项分组", false, true),
    },
    ({ mode, search, popupWidth, render, group, ...props }) => {
      const common = {
        ...props,
        label: "工作类别",
        options: group
          ? [
              { label: "进行中", options: choices.slice(0, 2) },
              { label: "后续", options: choices.slice(2) },
            ]
          : choices,
        renderOption: render
          ? (option: M.SelectOption) => (
              <>
                <Star size={13} /> {option.label}
              </>
            )
          : undefined,
      };
      if (mode === "single")
        return search === "popup" ? (
          <M.Select
            key="popup"
            {...common}
            searchable="popup"
            popupWidth={popupWidth || undefined}
          />
        ) : (
          <M.Select key="single" {...common} searchable={search === "inline"} />
        );
      return <M.Select key={mode} mode={mode} {...common} />;
    },
    {
      code: ({ mode, search, clearable, disabled, required, popupWidth, placeholder, size, group, render }) => {
        const options = group
          ? [
              { label: "进行中", options: choices.slice(0, 2) },
              { label: "后续", options: choices.slice(2) },
            ]
          : choices;
        const attrs = jsxAttrs({
          label: "工作类别",
          placeholder,
          mode: mode === "single" ? undefined : mode,
          size: size === "md" ? undefined : size,
          searchable:
            mode === "single"
              ? search === "popup"
                ? "popup"
                : search === "inline"
              : false,
          popupWidth:
            mode === "single" && search === "popup" && popupWidth > 0
              ? popupWidth
              : undefined,
          clearable: clearable ? true : "{false}",
          disabled,
          required,
          renderOption: render ? "{(option) => <><Star size={13} /> {option.label}</>}" : undefined,
        });
        return demoCode(
          ["Select"],
          `const options = ${JSON.stringify(options, null, 2)};\nreturn <Select${attrs} options={options} />;`,
          "@bixlab/mtone",
          render ? 'import { Star } from "lucide-react";' : "",
        );
      },
    },
  ),
  TagToggleGroup: p(
    "TagToggleGroup",
    {
      selectAll: f("全选按钮", true),
      expandable: f("允许折叠", true),
      disabled: f("禁用"),
      markers: f("颜色标记", true),
      size: c("尺寸", "md", sizes),
      selectAllLabel: t("全选文案", "全部", true),
    },
    ({ markers, ...props }) => (
      <div style={{ maxWidth: 330 }}>
        <M.TagToggleGroup
          options={[
            ...choices.map((item, i) => ({
              ...item,
              markerColor: markers ? ["blue", "coral", "neutral", "teal"][i] : undefined,
            })),
            { value: "test", label: "自动化测试" },
            { value: "docs", label: "文档编写" },
            { value: "security", label: "安全评估" },
          ]}
          {...props}
        />
      </div>
    ),
    {
      code: ({ selectAll, expandable, disabled, markers, selectAllLabel, size }) =>
        demoCode(
          ["TagToggleGroup"],
          `return (\n  <TagToggleGroup${jsxAttrs({
            selectAll,
            size: size === "md" ? undefined : size,
            expandable: expandable ? undefined : "{false}",
            disabled,
            selectAllLabel:
              selectAll && selectAllLabel !== "全部" ? selectAllLabel : undefined,
          })}\n    options={[\n      { value: "design", label: "设计"${markers ? ', markerColor: "blue"' : ""} },\n      { value: "development", label: "开发"${markers ? ', markerColor: "coral"' : ""} },\n      { value: "docs", label: "文档编写" },\n    ]}\n  />\n);`,
        ),
    },
  ),
  Slider: p(
    "Slider",
    {
      disabled: f("禁用"),
      initial: n("起始值", 30, 0, 100),
      step: n("步长", 5, 1, 25, true),
      max: n("上限", 100, 25, 150, true),
      min: n("下限", 0, 0, 24, true),
    },
    ({ initial, ...props }) => (
      <div style={{ width: "min(100%, 22rem)" }}>
        <M.Slider
          label="完成度"
          defaultValue={Math.max(props.min, Math.min(props.max, initial))}
          {...props}
        />
      </div>
    ),
    {
      remountOn: ["initial", "max", "min"],
      code: ({ initial, step, min, max, disabled }) =>
        demoCode(
          ["Slider"],
          `return <Slider${jsxAttrs({
            label: "完成度",
            defaultValue: Math.max(min, Math.min(max, initial)),
            min: min === 0 ? undefined : min,
            max: max === 100 ? undefined : max,
            step: step === 1 ? undefined : step,
            disabled,
          })} />;`,
        ),
    },
  ),
  DatePicker: DatePickerPlayground,
  Rate: p(
    "Rate",
    {
      count: n("星标数", 5, 2, 10),
      size: c("尺寸", "md", ["sm", "md", "lg"]),
      allowHalf: f("半颗星", true),
      allowClear: f("可清空", true),
      tooltips: f("悬浮提示", false, true),
      readOnly: f("只读展示", false, true),
      disabled: f("禁用", false, true),
      rtl: f("从右向左", false, true),
      keyboard: f("键盘操作", true, true),
      character: c(
        "符号",
        "star",
        [
          ["star", "星标"],
          ["heart", "爱心"],
        ],
        true,
      ),
    },
    ({ character, tooltips, rtl, ...props }) => (
      <M.Rate
        defaultValue={3.5}
        {...props}
        dir={rtl ? "rtl" : undefined}
        tooltips={
          tooltips ? ["极差", "较差", "一般", "不错", "满意"] : undefined
        }
        character={character === "heart" ? "♥" : undefined}
      />
    ),
    {
      code: ({
        count,
        size,
        allowHalf,
        allowClear,
        tooltips,
        readOnly,
        disabled,
        rtl,
        keyboard,
        character,
      }) =>
        demoCode(
          ["Rate"],
          `return <Rate${jsxAttrs({
            defaultValue: 3.5,
            count: count === 5 ? undefined : count,
            size: size === "md" ? undefined : size,
            allowHalf,
            allowClear: allowClear ? undefined : "{false}",
            tooltips: tooltips ? '{["极差", "较差", "一般", "不错", "满意"]}' : undefined,
            readOnly,
            disabled,
            dir: rtl ? "rtl" : undefined,
            keyboard: keyboard ? undefined : "{false}",
            character: character === "heart" ? "♥" : undefined,
          })} />;`,
        ),
    },
  ),
  MentionInput: p(
    "MentionInput",
    {
      prefix: c("触发符", "@", ["@", "#", "@ + #"]),
      size: formSize,
      placement: c("弹出位置", "bottom", ["top", "bottom"]),
      autoSize: f("随内容增高", false, true),
      loading: f("加载中", false, true),
      disabled: f("禁用", false, true),
      readOnly: f("只读", false, true),
      status: state,
    },
    ({ prefix, status, ...props }) => (
      <M.MentionInput
        {...props}
        aria-label="提及成员"
        placeholder="输入 @ 或 # 试试"
        status={status === "default" ? undefined : status}
        prefix={prefix === "@ + #" ? ["@", "#"] : prefix}
        options={[
          { value: "Lin", label: "林同学" },
          { value: "Xu", label: "徐同学" },
        ]}
      />
    ),
  ),
  AutoComplete: p(
    "AutoComplete",
    {
      size: formSize,
      allowClear: f("可清空", true),
      autoHighlight: f("自动高亮", true),
      backfill: f("键盘回填", false, true),
      loading: f("加载中", false, true),
      placement: c("弹出位置", "bottom", ["top", "bottom"], true),
      popupWidth: n("浮层宽度（0 为自动）", 0, 0, 340, true, 20),
      disabled: f("禁用", false, true),
      readOnly: f("只读", false, true),
      status: state,
    },
    ({ popupWidth, status, ...props }) => (
      <M.AutoComplete
        {...props}
        aria-label="城市搜索"
        placeholder="输入 sh 或 be"
        options={citySuggestions}
        popupWidth={popupWidth || undefined}
        status={status === "default" ? undefined : status}
      />
    ),
    {
      code: ({ popupWidth, status, ...props }) => demoCode(
        ["AutoComplete"],
        `return <AutoComplete aria-label="城市搜索" placeholder="输入 sh 或 be"${jsxAttrs({
          ...props,
          popupWidth: popupWidth || undefined,
          status: status === "default" ? undefined : status,
        })} options={${JSON.stringify(citySuggestions, null, 2)}} />;`,
      ),
    },
  ),
  Cascader: p(
    "Cascader",
    {
      multiple: f("多选"),
      searchable: f("可搜索", true),
      expandTrigger: c("展开方式", "click", ["click", "hover"]),
      changeOnSelect: f("任意层可选", false, true),
      size: { ...formSize, advanced: true },
      status: state,
      disabled: f("禁用", false, true),
      readOnly: f("只读", false, true),
      allowClear: f("可清空", true, true),
    },
    ({ multiple, status, ...props }) =>
      multiple ? (
        <M.Cascader
          key="multiple"
          multiple
          options={cities}
          {...props}
          status={status === "default" ? undefined : status}
        />
      ) : (
        <M.Cascader
          key="single"
          options={cities}
          {...props}
          status={status === "default" ? undefined : status}
        />
      ),
    {
      code: ({ status, ...props }) => demoCode(
        ["Cascader"],
        `return <Cascader${jsxAttrs({
          ...props,
          status: status === "default" ? undefined : status,
        })} options={${JSON.stringify(cities, null, 2)}} />;`,
      ),
    },
  ),
  CascaderPanel: p(
    "CascaderPanel",
    {
      multiple: f("多选"),
      expandTrigger: c("展开方式", "click", ["click", "hover"]),
      changeOnSelect: f("任意层可选", false, true),
      disabled: f("禁用", false, true),
    },
    ({ multiple, ...props }) =>
      multiple ? (
        <M.CascaderPanel key="multiple" multiple options={cities} {...props} />
      ) : (
        <M.CascaderPanel key="single" options={cities} {...props} />
      ),
    {
      code: (props) => demoCode(
        ["CascaderPanel"],
        `return <CascaderPanel${jsxAttrs(props)} options={${JSON.stringify(cities, null, 2)}} />;`,
      ),
    },
  ),
  TreeSelect: p(
    "TreeSelect",
    {
      multiple: f("多选"),
      searchable: f("可搜索", true),
      allowClear: f("可清空", true),
      checkStrictly: {
        ...f("独立勾选", false, true),
        when: (o) => !!o.multiple,
      },
      showCheckedStrategy: {
        ...c("已选显示", "leaf", ["all", "parent", "leaf"], true),
        when: (o) => !!o.multiple,
      },
      maxTagCount: {
        ...n("最多显示标签数", 2, 0, 5, true),
        when: (o) => !!o.multiple,
      },
      showLine: f("树连接线", false, true),
      status: state,
      disabled: f("禁用", false, true),
    },
    ({
      multiple,
      checkStrictly,
      showCheckedStrategy,
      maxTagCount,
      status,
      ...props
    }) =>
      multiple ? (
        <M.TreeSelect
          key="multiple"
          multiple
          items={treeItems}
          {...props}
          status={status === "default" ? undefined : status}
          checkStrictly={checkStrictly}
          showCheckedStrategy={showCheckedStrategy}
          maxTagCount={maxTagCount}
        />
      ) : (
        <M.TreeSelect
          key="single"
          items={treeItems}
          {...props}
          status={status === "default" ? undefined : status}
        />
      ),
  ),
  Transfer: p(
    "Transfer",
    {
      showSearch: f("搜索框", true),
      oneWay: f("单向移动"),
      pagination: f("分页"),
      disabled: f("禁用", false, true),
      loading: f("加载中", false, true),
      showSelectAll: f("全选", true, true),
      height: n("列表高度", 220, 140, 360, true, 10),
    },
    ({ pagination, ...props }) => (
      <M.Transfer
        {...props}
        pagination={pagination && { pageSize: 3 }}
        items={transferItems}
      />
    ),
    {
      code: ({ pagination, showSelectAll, ...props }) => demoCode(
        ["Transfer"],
        `return <Transfer${jsxAttrs({
          ...props,
          pagination: pagination ? "{{ pageSize: 3 }}" : undefined,
          showSelectAll: showSelectAll ? undefined : "{false}",
        })} items={${JSON.stringify(transferItems, null, 2)}} />;`,
      ),
    },
  ),
  CheckCard: p(
    "CheckCard",
    {
      size: formSize,
      multiple: f("多选"),
      bordered: f("边框", true),
      disabled: f("禁用", false, true),
      loading: f("加载中", false, true),
    },
    ({ multiple, ...props }) =>
      multiple ? (
        <M.CheckCard.Group
          key="multiple"
          {...props}
          legend="工作类别"
          multiple
          options={[
            { value: "design", title: "设计", description: "组件与交互" },
            { value: "review", title: "评审", description: "可访问性与一致性" },
          ]}
        />
      ) : (
        <M.CheckCard.Group
          key="single"
          {...props}
          legend="工作类别"
          options={[
            { value: "design", title: "设计", description: "组件与交互" },
            { value: "review", title: "评审", description: "可访问性与一致性" },
          ]}
        />
      ),
    {
      code: ({ size, multiple, bordered, disabled, loading }) =>
        demoCode(
          ["CheckCard"],
          `return (\n  <CheckCard.Group${jsxAttrs({
            legend: "工作类别",
            size: size === "md" ? undefined : size,
            multiple,
            bordered: bordered ? undefined : "{false}",
            disabled,
            loading,
          })}\n    options={[\n      { value: "design", title: "设计", description: "组件与交互" },\n      { value: "review", title: "评审", description: "可访问性与一致性" },\n    ]}\n  />\n);`,
        ),
    },
  ),
  Upload: p(
    "Upload",
    {
      multiple: f("多文件"),
      disabled: f("禁用"),
      accept: t("文件类型", "", true),
      max: n("大小上限（MB）", 5, 1, 20, true),
    },
    ({ max, ...props }) => (
      <M.Upload
        {...props}
        maxSize={max * 1024 * 1024}
        upload={async (file) => ({ name: file.name })}
      />
    ),
    {
      code: ({ multiple, disabled, accept, max }) =>
        demoCode(
          ["Upload"],
          `return (\n  <Upload${jsxAttrs({
            multiple,
            disabled,
            accept: accept || undefined,
            maxSize: max * 1024 * 1024,
          })} upload={async (file) => ({ name: file.name })} />\n);`,
        ),
    },
  ),
};
