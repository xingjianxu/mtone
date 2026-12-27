import { lazy, Suspense, useState } from "react";
import { ArrowRight, CircleCheck, Save, Search } from "lucide-react";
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

function ThemeModeDemo({ initial, ...props }: {
  initial: M.MtoneTheme;
  disabled: boolean;
  animated: boolean;
}) {
  const [value, setValue] = useState(initial);
  return (
    <M.MtoneScope theme={value} style={{ padding: 12, background: "var(--mt-bg)" }}>
      <M.ThemeModeSwitch {...props} value={value} onValueChange={setValue} />
    </M.MtoneScope>
  );
}

const EditableBlocks = lazy(() => import("./block-editor-preview"));
const typographyFields = {
  strong: f("加粗"),
  italic: f("斜体"),
  underline: f("下划线"),
  mark: f("标记", false, true),
  delete: f("删除线", false, true),
  code: f("行内代码", false, true),
  keyboard: f("键盘标记", false, true),
  muted: f("次要文案", false, true),
  copyable: f("可复制", false, true),
  editable: f("可编辑", false, true),
  ellipsis: f("过长省略", false, true),
  type: c(
    "语义",
    "default",
    ["default", "secondary", "success", "warning", "danger"],
    true,
  ),
};
function TypographyPreview({
  type,
  kind,
  level,
  divider,
  codeBlock,
  language,
  quoteAccent,
  linkUnderline,
  ...props
}: {
  type: "default" | "secondary" | "success" | "warning" | "danger";
  kind: "text" | "title" | "paragraph" | "link" | "quote" | "code";
  level: string;
  divider: boolean;
  codeBlock: boolean;
  language: "tsx" | "json" | "bash";
  quoteAccent: "none" | "blue" | "green" | "orange";
  linkUnderline: M.LinkUnderline;
} & Omit<React.ComponentProps<typeof M.Typography.Text>, "type" | "ref">) {
  const tone = type === "default" ? undefined : type;
  const message = "通过统一字阶与行高呈现标题、正文、链接、引用和代码。";
  const samples: Record<"tsx" | "json" | "bash", string> = {
    tsx: 'const title = <Button variant="solid">保存</Button>;',
    json: '{\n  "name": "@bixlab/mtone",\n  "theme": "azure"\n}',
    bash: "npm install @bixlab/mtone",
  };
  return (
    <div style={{ inlineSize: "min(100%, 28rem)" }}>
      {kind === "title" ? (
        <M.Typography.Title
          {...props}
          type={tone}
          level={Number(level) as 1 | 2 | 3 | 4 | 5 | 6}
          divider={divider}
        >
          组件排版标题
        </M.Typography.Title>
      ) : kind === "paragraph" ? (
        <M.Typography.Paragraph {...props} type={tone}>
          {message}
        </M.Typography.Paragraph>
      ) : kind === "link" ? (
        <M.Typography.Link
          href="#/components/Typography?section=Link"
          type={tone}
          underline={linkUnderline}
        >
          查看链接样式
        </M.Typography.Link>
      ) : kind === "quote" ? (
        <M.Typography.Blockquote
          cite="mtone 设计规范"
          color={quoteAccent === "none" ? undefined : `var(--mt-accent-${quoteAccent})`}
        >
          {message}
        </M.Typography.Blockquote>
      ) : kind === "code" ? (
        <M.Typography.Code block={codeBlock} language={codeBlock ? language : undefined}>
          {codeBlock ? samples[language] : "npm install @bixlab/mtone"}
        </M.Typography.Code>
      ) : (
        <M.Typography.Text {...props} type={tone}>
          {message}
        </M.Typography.Text>
      )}
    </div>
  );
}
function ShortcutPreview({
  active,
  enabled,
  preventDefault,
  allowInInputs,
  keyName,
}: {
  active: boolean;
  enabled: boolean;
  preventDefault: boolean;
  allowInInputs: boolean;
  keyName: string;
}) {
  return (
    <M.ShortcutsProvider>
      <M.ShortcutScope active={active}>
        <ShortcutTarget
          enabled={enabled}
          preventDefault={preventDefault}
          allowInInputs={allowInInputs}
          keyName={keyName}
        />
      </M.ShortcutScope>
    </M.ShortcutsProvider>
  );
}
function ShortcutTarget({
  keyName,
  ...props
}: {
  keyName: string;
  enabled: boolean;
  preventDefault: boolean;
  allowInInputs: boolean;
}) {
  const [count, setCount] = useState(0);
  // The shortcut participates only while this particular preview has focus.
  const [focused, setFocused] = useState(false);
  M.useShortcut(keyName, () => setCount((n) => n + 1), {
    ...props,
    enabled: props.enabled && focused,
  });
  return (
    <div
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <p>
        聚焦下方输入框后，按 <kbd>{keyName}</kbd> 测试触发。
      </p>
      <M.Input aria-label="快捷键示例输入框" />
      <output aria-live="polite">已触发 {count} 次</output>
    </div>
  );
}
function Survey({
  required,
  showOther,
  showNotes,
  submitLabel,
}: {
  required: boolean;
  showOther: boolean;
  showNotes: boolean;
  submitLabel: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  return (
    <div style={{ maxWidth: 480 }}>
      <M.Questionnaire
        submitLabel={submitLabel}
        onSubmit={() => setSubmitted(true)}
        items={[
          {
            id: "topic",
            type: "single",
            title: "你最常使用哪类组件？",
            required,
            choices: [
              { value: "layout", label: "页面布局" },
              { value: "data", label: "数据展示" },
            ],
            other: showOther
              ? { label: "其他", placeholder: "输入其他组件" }
              : undefined,
          },
          ...(showNotes
            ? [{ id: "notes", type: "text" as const, title: "补充建议" }]
            : []),
        ]}
      />
      {submitted && <p role="status">已提交问卷。</p>}
    </div>
  );
}
function ButtonGroupPreview({
  connected,
  size,
  danger,
  dropdown,
}: {
  connected: boolean;
  size: "sm" | "md" | "lg";
  danger: boolean;
  dropdown: boolean;
}) {
  const [status, setStatus] = useState("");
  return (
    <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
      <M.ButtonGroup connected={connected} size={size}>
        <M.Button
          tone={danger ? "danger" : undefined}
          onClick={() => setStatus(danger ? "已触发删除" : "已保存")}
        >
          {danger ? "删除" : "保存"}
        </M.Button>
        {dropdown ? (
          <M.Popover.Menu
            trigger={
              <M.Button tone={danger ? "danger" : undefined} preset="dropdown">
                更多
              </M.Button>
            }
            items={[
              { key: "draft", label: "保存草稿" },
              { key: "copy", label: "另存为副本" },
            ]}
            onSelect={(key) =>
              setStatus(key === "draft" ? "已保存草稿" : "已另存为副本")
            }
          />
        ) : (
          <M.Button onClick={() => setStatus("已取消")}>取消</M.Button>
        )}
      </M.ButtonGroup>
      {status && <output>{status}</output>}
    </div>
  );
}
const providerSample = (
  <M.DatePicker label="选择日期" defaultValue="2026-11-18" clearable />
);
export const basicPlaygrounds = {
  InlineList: p(
    "InlineList",
    {
      separator: c("分隔符", "dot", [
        ["dot", "中点"], ["bullet", "圆点"], ["slash", "斜线"],
        ["pipe", "竖线"], ["dash", "短横线"], ["arrow", "箭头图标"], ["none", "无"],
      ]),
      width: n("容器宽度（px）", 360, 160, 560, false, 10),
      grouped: f("参与者成组", true),
    },
    ({ separator, width, grouped }) => {
      const people = <>
        <M.InlineList.Item label="作者">
          <M.InlineList.Link href="https://github.com/xingjianxu">xingjianxu</M.InlineList.Link>
        </M.InlineList.Item>
        <M.InlineList.Item label="审核人">李四</M.InlineList.Item>
      </>;
      return (
        <div style={{ width, maxWidth: "100%", padding: 8, border: "1px solid var(--mt-border)" }}>
          <M.InlineList aria-label="可调整宽度的元信息"
            separator={separator === "arrow" ? <ArrowRight /> : M.InlineList.separators[separator]}>
            {grouped ? <M.InlineList.Group aria-label="参与者">{people}</M.InlineList.Group> : people}
            <M.InlineList.Status>已关闭</M.InlineList.Status>
            <M.InlineList.Time dateTime="2026-12-05T09:30:00+08:00">3 小时前</M.InlineList.Time>
          </M.InlineList>
        </div>
      );
    },
    {
      code: ({ separator, width, grouped }) => {
        const attrs = separator === "dot" ? "" : separator === "arrow"
          ? " separator={<ArrowRight />}"
          : ` separator={InlineList.separators.${separator}}`;
        const lines = [
          '<InlineList.Item label="作者">',
          '  <InlineList.Link href="https://github.com/xingjianxu">xingjianxu</InlineList.Link>',
          '</InlineList.Item>',
          '<InlineList.Item label="审核人">李四</InlineList.Item>',
        ];
        const people = grouped
          ? ['<InlineList.Group aria-label="参与者">', ...lines.map((line) => "  " + line), "</InlineList.Group>"]
          : lines;
        return demoCode(["InlineList"], `return (
  <div style={{ width: ${width}, maxWidth: "100%", padding: 8, border: "1px solid var(--mt-border)" }}>
    <InlineList aria-label="可调整宽度的元信息"${attrs}>
${people.map((line) => "      " + line).join("\n")}
      <InlineList.Status>已关闭</InlineList.Status>
      <InlineList.Time dateTime="2026-12-05T09:30:00+08:00">3 小时前</InlineList.Time>
    </InlineList>
  </div>
);`, "@bixlab/mtone", separator === "arrow" ? 'import { ArrowRight } from "lucide-react";' : "");
      },
    },
  ),
  Kbd: p(
    "Kbd",
    {
      grouped: f("组合键", true),
      keyLabel: t("按键文字", "K"),
      prefix: c("修饰键", "Ctrl", ["Ctrl", "Alt", "Shift", "⌘", "⇧", "⌥", "⌃"]),
      separator: c("分隔符", "+", ["+", "·", "无"]),
      direction: c("方向", "ltr", ["ltr", "rtl"]),
    },
    ({ grouped, keyLabel, prefix, separator, direction }) => grouped ? (
      <M.Kbd.Group dir={direction} separator={separator === "无" ? undefined : separator}>
        <M.Kbd>{prefix}</M.Kbd><M.Kbd>{keyLabel}</M.Kbd>
      </M.Kbd.Group>
    ) : <M.Kbd dir={direction}>{keyLabel}</M.Kbd>,
    {
      code: ({ grouped, keyLabel, prefix, separator, direction }) => {
        if (!grouped) return demoCode(["Kbd"], `return <Kbd${jsxAttrs({ dir: direction })}>{${JSON.stringify(keyLabel)}}</Kbd>;`);
        const attrs = jsxAttrs({ dir: direction, separator: separator === "无" ? undefined : separator });
        return demoCode(["Kbd"], `return (
  <Kbd.Group${attrs}>
    <Kbd>{${JSON.stringify(prefix)}}</Kbd>
    <Kbd>{${JSON.stringify(keyLabel)}}</Kbd>
  </Kbd.Group>
);`);
      },
    },
  ),
  Icon: p(
    "Icon",
    {
      size: c("尺寸", "md", ["sm", "md", "lg"]),
      tone: c("颜色", "inherit", ["inherit", "muted", "accent", "success", "warning", "danger"]),
      label: t("图标描述", "", true),
    },
    ({ size, tone, label }) => (
      <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
        <span><M.Icon icon={Search} size={size} tone={tone} label={label} /> 搜索文档</span>
        <M.Icon icon={CircleCheck} tone="success" label="保存成功" />
        <M.Button iconOnly variant="ghost" aria-label="搜索"><M.Icon icon={Search} /></M.Button>
      </div>
    ),
    {
      code: ({ size, tone, label }) => {
        const attrs = jsxAttrs({ size: size === "md" ? undefined : size, tone: tone === "inherit" ? undefined : tone, label: label || undefined });
        return demoCode(["Icon", "Button"], `return (
  <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
    <span><Icon icon={Search}${attrs} /> 搜索文档</span>
    <Icon icon={CircleCheck} tone="success" label="保存成功" />
    <Button iconOnly variant="ghost" aria-label="搜索"><Icon icon={Search} /></Button>
  </div>
);`, "@bixlab/mtone", 'import { CircleCheck, Search } from "lucide-react";');
      },
    },
  ),
  Button: p(
    "Button",
    {
      variant: c("外观", "outline", [
        "solid",
        "outline",
        "soft",
        "ghost",
        "dashed",
        "link",
      ]),
      size: c("尺寸", "md", sizes),
      tone: c("颜色", "neutral", [["neutral", "中性"], ["accent", "强调"], ["danger", "危险"]]),
      disabled: f("禁用", false, true),
      loading: f("加载中", false, true),
      toggle: f("开关按钮", false, true),
      iconOnly: f("纯图标", false, true),
      arrow: { ...f("下拉箭头", false, true), disabled: (o) => !!o.iconOnly },
      leading: { ...f("左侧图标", false, true), disabled: (o) => !!o.iconOnly },
      trailing: {
        ...f("右侧图标", false, true),
        disabled: (o) => !!o.iconOnly || !!o.arrow,
      },
      label: t("按钮文字", "保存", true),
    },
    ({ label, arrow, leading, trailing, ...props }) => (
      <M.Button
        {...props}
        aria-label={props.iconOnly ? label || "保存" : undefined}
        preset={arrow && !props.iconOnly ? "dropdown" : undefined}
        leftSection={
          leading && !props.iconOnly ? <Save /> : undefined
        }
        rightSection={
          trailing && !props.iconOnly && !arrow ? (
            <ArrowRight />
          ) : undefined
        }
      >
        {props.iconOnly ? <Save /> : label}
      </M.Button>
    ),
    {
      code: ({
        variant,
        size,
        tone,
        disabled,
        loading,
        toggle,
        iconOnly,
        arrow,
        leading,
        trailing,
        label,
      }) => {
        const icons: string[] = [];
        if (iconOnly || leading) icons.push("Save");
        if (trailing && !iconOnly && !arrow) icons.push("ArrowRight");
        const extra = icons.length
          ? `import { ${icons.join(", ")} } from "lucide-react";`
          : "";
        const attrs = jsxAttrs({
          variant: variant === "outline" ? undefined : variant,
          size: size === "md" ? undefined : size,
          tone: tone === "neutral" ? undefined : tone,
          disabled,
          loading,
          toggle,
          iconOnly,
          "aria-label": iconOnly ? label || "保存" : undefined,
          preset: arrow && !iconOnly ? "dropdown" : undefined,
          leftSection: leading && !iconOnly ? "{<Save />}" : undefined,
          rightSection:
            trailing && !iconOnly && !arrow
              ? "{<ArrowRight />}"
              : undefined,
        });
        const content = iconOnly ? "<Save />" : `{${JSON.stringify(label)}}`;
        return demoCode(
          ["Button"],
          `return <Button${attrs}>${content}</Button>;`,
          "@bixlab/mtone",
          extra,
        );
      },
    },
  ),
  ButtonGroup: p(
    "ButtonGroup",
    {
      connected: f("连体", true),
      size: c("尺寸", "md", sizes),
      danger: f("危险操作", false, true),
      dropdown: f("分割菜单", false, true),
    },
    (props) => <ButtonGroupPreview {...props} />,
    {
      code: ({ connected, size, danger, dropdown }) => {
        const attrs = jsxAttrs({
          connected,
          size: size === "md" ? undefined : size,
        });
        const imports = dropdown
          ? ["Button", "ButtonGroup", "Popover"]
          : ["Button", "ButtonGroup"];
        const first = `<Button${jsxAttrs({ tone: danger ? "danger" : undefined })}>${danger ? "删除" : "保存"}</Button>`;
        const second = dropdown
          ? `<Popover.Menu\n      trigger={<Button${jsxAttrs({ tone: danger ? "danger" : undefined })} preset="dropdown">更多</Button>}\n      items={[{ key: "draft", label: "保存草稿" }, { key: "copy", label: "另存为副本" }]}\n    />`
          : "<Button>取消</Button>";
        return demoCode(
          imports,
          `return (\n  <ButtonGroup${attrs}>\n    ${first}\n    ${second}\n  </ButtonGroup>\n);`,
        );
      },
    },
  ),
  Typography: p(
    "Typography",
    {
      kind: c("子组件", "text", [
        ["text", "Text"],
        ["title", "Title"],
        ["paragraph", "Paragraph"],
        ["link", "Link"],
        ["quote", "Blockquote"],
        ["code", "Code"],
      ]),
      level: {
        ...c("标题级别", "2", ["1", "2", "3", "4", "5", "6"]),
        when: (o) => o.kind === "title",
      },
      divider: {
        ...f("底部分隔线"),
        when: (o) => o.kind === "title",
      },
      codeBlock: {
        ...f("代码块", true),
        when: (o) => o.kind === "code",
      },
      language: {
        ...c("语言", "tsx", ["tsx", "json", "bash"]),
        when: (o) => o.kind === "code" && !!o.codeBlock,
      },
      linkUnderline: {
        ...c("链接下划线", "none", [
          ["none", "无"],
          ["solid", "实线"],
          ["dotted", "点线"],
          ["dashed", "虚线"],
          ["double", "双线"],
          ["wavy", "波浪线"],
        ]),
        when: (o) => o.kind === "link",
      },
      quoteAccent: {
        ...c("强调色", "none", [
          ["none", "默认"],
          ["blue", "蓝色"],
          ["green", "绿色"],
          ["orange", "橙色"],
        ]),
        when: (o) => o.kind === "quote",
      },
      ...(Object.fromEntries(
        Object.entries(typographyFields).map(([key, field]) => [
          key,
          {
            ...field,
            when: (o: Record<string, unknown>) => {
              if (o.kind === "code" || o.kind === "quote") return false;
              return o.kind !== "link" || key === "type";
            },
          },
        ]),
      ) as typeof typographyFields),
    },
    (props) => <TypographyPreview {...props} />,
    {
      code: ({
        kind,
        level,
        divider,
        codeBlock,
        language,
        quoteAccent,
        linkUnderline,
        type,
        strong,
        italic,
        underline,
        mark,
        delete: del,
        code,
        keyboard,
        muted,
        copyable,
        editable,
        ellipsis,
      }) => {
        const tone = type === "default" ? undefined : type;
        const common = {
          type: tone,
          strong,
          italic,
          underline,
          mark,
          delete: del,
          code,
          keyboard,
          muted,
          copyable,
          editable,
          ellipsis,
        };
        if (kind === "title") {
          return demoCode(
            ["Typography"],
            `return <Typography.Title${jsxAttrs({ level: Number(level), divider, ...common })}>组件排版标题</Typography.Title>;`,
          );
        }
        if (kind === "paragraph") {
          return demoCode(
            ["Typography"],
            `return <Typography.Paragraph${jsxAttrs(common)}>通过统一字阶与行高呈现段落正文。</Typography.Paragraph>;`,
          );
        }
        if (kind === "link") {
          return demoCode(
            ["Typography"],
            `return <Typography.Link${jsxAttrs({ href: "#/components/Typography?section=Link", type: tone, underline: linkUnderline === "none" ? undefined : linkUnderline })}>查看链接样式</Typography.Link>;`,
          );
        }
        if (kind === "quote") {
          return demoCode(
            ["Typography"],
            `return (\n  <Typography.Blockquote${jsxAttrs({ cite: "mtone 设计规范", color: quoteAccent === "none" ? undefined : `var(--mt-accent-${quoteAccent})` })}>\n    通过统一字阶与行高呈现引用内容。\n  </Typography.Blockquote>\n);`,
          );
        }
        if (kind === "code") {
          return demoCode(
            ["Typography"],
            `return <Typography.Code${jsxAttrs({ block: codeBlock, language: codeBlock ? language : undefined })}>{"npm install @bixlab/mtone"}</Typography.Code>;`,
          );
        }
        return demoCode(
          ["Typography"],
          `return <Typography.Text${jsxAttrs(common)}>通过统一字阶与行高呈现行内文本。</Typography.Text>;`,
        );
      },
    },
  ),
  HoverMarquee: p(
    "HoverMarquee",
    {
      mode: c("模式", "loop", [
        ["loop", "循环"],
        ["single", "滚到末尾停住"],
      ]),
      width: n("容器宽度（px）", 220, 110, 360, false, 10),
      label: t("标题", "跨平台界面组件设计与长标题展示的使用指南", true),
    },
    ({ width, label, ...props }) => (
      <div className="docs-playground-box" style={{ width, maxWidth: "100%" }}>
        <M.HoverMarquee {...props}>{label}</M.HoverMarquee>
      </div>
    ),
    {
      code: ({ mode, width, label }) =>
        demoCode(
          ["HoverMarquee"],
          `return (\n  <div style={{ width: ${width} }}>\n    <HoverMarquee${jsxAttrs({ mode: mode === "loop" ? undefined : mode })}>${label}</HoverMarquee>\n  </div>\n);`,
        ),
    },
  ),
  SettingRow: p(
    "SettingRow",
    {
      type: c("控件", "switch", [
        ["switch", "开关"],
        ["input", "输入"],
        ["button", "按钮"],
      ]),
      description: f("说明", true),
      shortcut: f("快捷键", false, true),
      title: t("标题", "自动保存", true),
    },
    ({ type, description, shortcut, title }) => (
      <M.SettingRow.Group aria-label="预览设置组">
        <M.SettingRow
          title={title}
          description={description ? "定期保存未提交的草稿。" : undefined}
          shortcut={shortcut ? <kbd>⇧ F2</kbd> : undefined}
          control={(attrs) =>
            type === "switch" ? (
              <M.Switch {...attrs} defaultChecked />
            ) : type === "input" ? (
              <M.Input {...attrs} defaultValue="每 5 分钟" />
            ) : (
              <M.Button {...attrs}>配置</M.Button>
            )
          }
        />
      </M.SettingRow.Group>
    ),
    {
      code: ({ type, description, shortcut, title }) => {
        const ctrlName =
          type === "switch" ? "Switch" : type === "input" ? "Input" : "Button";
        const ctrlJsx =
          type === "switch"
            ? "<Switch {...attrs} defaultChecked />"
            : type === "input"
              ? '<Input {...attrs} defaultValue="每 5 分钟" />'
              : "<Button {...attrs}>配置</Button>";
        const attrs = jsxAttrs({
          title,
          description: description ? "定期保存未提交的草稿。" : undefined,
          shortcut: shortcut ? "{<kbd>⇧ F2</kbd>}" : undefined,
        });
        return demoCode(
          ["SettingRow", ctrlName],
          `return (\n  <SettingRow.Group aria-label="设置项">\n    <SettingRow${attrs} control={(attrs) => ${ctrlJsx}} />\n  </SettingRow.Group>\n);`,
        );
      },
    },
  ),
  Questionnaire: p(
    "Questionnaire",
    {
      required: f("必答", true),
      showOther: f("其他选项", true),
      showNotes: f("补充输入", true),
      submitLabel: t("提交文案", "提交", true),
    },
    (props) => <Survey {...props} />,
  ),
  ThemeModeSwitch: p(
    "ThemeModeSwitch",
    {
      initial: c("初始模式", "system", ["system", "light", "dark"]),
      disabled: f("禁用"),
      animated: f("切换动画", true),
    },
    (props) => <ThemeModeDemo {...props} />,
    { remountOn: ["initial"] },
  ),
  MtoneProvider: p(
    "MtoneProvider",
    {
      theme: c("外观", "light", ["light", "dark", "system"]),
      preset: c("主题预设", "azure", [
        ["azure", "澄蓝"],
        ["original", "原调"],
      ]),
      locale: c("语言", "zh", ["zh", "en"]),
      tokens: f("自定义圆角", false, true),
    },
    ({ tokens, preset, ...props }) => (
      <M.MtoneProvider
        {...props}
        themePreset={
          preset === "original" ? M.mtoneOriginalTheme : M.mtoneAzureTheme
        }
        tokens={tokens ? { "--mt-radius": "12px" } : undefined}
      >
        <div
          className="docs-playground-box"
          style={{ background: "var(--mt-bg)", color: "var(--mt-fg-text)" }}
        >
          {providerSample}
        </div>
      </M.MtoneProvider>
    ),
    {
      code: ({ theme, preset, locale, tokens }) => {
        const imports = [
          "DatePicker",
          "MtoneProvider",
          ...(preset === "original" ? ["mtoneOriginalTheme"] : []),
        ];
        const attrs = jsxAttrs({
          theme: theme === "light" ? undefined : theme,
          locale: locale === "zh" ? undefined : locale,
          themePreset:
            preset === "original" ? "{mtoneOriginalTheme}" : undefined,
          tokens: tokens ? '{{ "--mt-radius": "12px" }}' : undefined,
        });
        return demoCode(
          imports,
          `return (\n  <MtoneProvider${attrs}>\n    <DatePicker label="选择日期" defaultValue="2026-11-18" clearable />\n  </MtoneProvider>\n);`,
        );
      },
    },
  ),
  MtoneScope: p(
    "MtoneScope",
    {
      theme: c("局部外观", "dark", ["light", "dark", "system"]),
      preset: c("主题预设", "azure", [
        ["azure", "澄蓝"],
        ["original", "原调"],
      ]),
      withOverlay: f("包含浮层", true),
    },
    ({ withOverlay, preset, ...props }) => (
      <M.MtoneScope
        {...props}
        themePreset={
          preset === "original" ? M.mtoneOriginalTheme : M.mtoneAzureTheme
        }
      >
        <div
          className="docs-playground-box"
          style={{ background: "var(--mt-bg)", color: "var(--mt-fg-text)" }}
        >
          {withOverlay ? (
            providerSample
          ) : (
            <M.Button variant="solid">仅当前区域应用主题</M.Button>
          )}
        </div>
      </M.MtoneScope>
    ),
    {
      code: ({ theme, preset, withOverlay }) => {
        const imports = [
          withOverlay ? "DatePicker" : "Button",
          "MtoneScope",
          ...(preset === "original" ? ["mtoneOriginalTheme"] : []),
        ];
        const attrs = jsxAttrs({
          theme,
          themePreset:
            preset === "original" ? "{mtoneOriginalTheme}" : undefined,
        });
        const child = withOverlay
          ? '<DatePicker label="选择日期" defaultValue="2026-11-18" clearable />'
          : '<Button variant="solid">仅当前区域应用主题</Button>';
        return demoCode(
          imports,
          `return (\n  <MtoneScope${attrs}>\n    ${child}\n  </MtoneScope>\n);`,
        );
      },
    },
  ),
  ShortcutsProvider: p(
    "ShortcutsProvider",
    {
      active: f("作用域启用", true),
      enabled: f("快捷键启用", true),
      keyName: c("组合键", "Shift+F2", ["Shift+F2", "Shift+F3"]),
      allowInInputs: f("输入时触发", true, true),
      preventDefault: f("阻止默认", true, true),
    },
    (props) => <ShortcutPreview {...props} />,
  ),
  BlockEditor: p(
    "BlockEditor",
    {
      readOnly: f("只读"),
      borderless: f("无边框"),
      fillHeight: f("填满容器", false, true),
      locale: c("语言", "zh", ["zh", "en"], true),
    },
    (props) => (
      <div style={props.fillHeight ? { height: 315 } : undefined}>
        <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
          <EditableBlocks {...props} />
        </Suspense>
      </div>
    ),
    {
      code: ({ readOnly, borderless, fillHeight, locale }) => {
        const attrs = jsxAttrs({
          documentKey: "meeting-draft",
          label: "会议笔记",
          readOnly,
          borderless,
          fillHeight,
          locale: locale === "zh" ? undefined : locale,
        });
        return demoCode(
          ["BlockEditor"],
          `return <BlockEditor${attrs} />;`,
          "@bixlab/mtone-blockeditor",
          'import "@bixlab/mtone/styles.css";\nimport "@bixlab/mtone-blockeditor/styles.css";',
        );
      },
    },
  ),
};
