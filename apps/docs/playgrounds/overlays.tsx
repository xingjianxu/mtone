import DialogActions from "./dialog-actions";
import dialogActionsSource from "./dialog-actions.tsx?raw";
import PopoverActions from "./popover-actions";
import popoverActionsSource from "./popover-actions.tsx?raw";
import ActionBarUsage from "../secondary-demos/action-bar-usage";
import ActionBarUsageRaw from "../secondary-demos/action-bar-usage.tsx?raw";
import { useState, type ReactNode } from "react";
import { AlertCircle, Bell, FileText, Info, MoreHorizontal } from "lucide-react";
import * as M from "../../../packages/mtone/src";
import {
  alignments,
  choice as c,
  demoCode,
  flag as f,
  jsxAttrs,
  number as n,
  playground as p,
  sides,
  text as t,
} from "./frame";

function sourceWithSettings(source: string, props: Parameters<typeof jsxAttrs>[0]) {
  const preview = source
    .replace('../../../packages/mtone/src', '@bixlab/mtone')
    .replace("export default function Demo(", "function Example(");
  return `import "@bixlab/mtone/styles.css";\n${preview}\nexport default function Demo() {\n  return <Example${jsxAttrs(props)} />;\n}`;
}

const menuItems: { key: string; label: string }[] = [
  { key: "open", label: "打开文档" },
  { key: "copy", label: "创建副本" },
  { key: "archive", label: "归档" },
];
const trigger = <M.Button>打开示例</M.Button>;
const body = <p>调整上方工具栏选项后，重新打开浮层即可查看效果。</p>;
const notify = c("状态", "info", ["info", "success", "warning", "error"]);
const side = c("位置", "bottom", sides);
const align = c("对齐", "center", alignments);
const placements = [
  "top",
  "topLeft",
  "topRight",
  "bottom",
  "bottomLeft",
  "bottomRight",
  "left",
  "leftTop",
  "leftBottom",
  "right",
  "rightTop",
  "rightBottom",
] as const;
const popupWidth = n("宽度（0 为自动）", 0, 0, 280, true, 20);
const isDisabled = f("禁用", false, true);

function MenuPreview({
  groups,
  nested,
  icons,
}: {
  groups: boolean;
  nested: boolean;
  icons: boolean;
}) {
  const [selected, setSelected] = useState("");
  const entries = menuItems.map((item) => ({
    ...item,
    icon: icons ? <FileText size={14} /> : undefined,
  }));
  return (
    <div style={{ width: "min(100%, 16rem)" }}>
      <M.Menu
        label="菜单交互预览"
        items={[
          ...(groups
            ? [
                {
                  type: "group" as const,
                  key: "actions",
                  label: "常用操作",
                  children: entries.slice(0, 2),
                },
              ]
            : entries.slice(0, 2)),
          { type: "divider", key: "divider" },
          ...(nested
            ? [{ key: "more", label: "更多", children: entries.slice(2) }]
            : entries.slice(2)),
        ]}
        onSelect={setSelected}
      />
      {selected && <output>已选择：{selected}</output>}
    </div>
  );
}
function Feedback({
  children,
}: {
  children: (set: (text: string) => void) => ReactNode;
}) {
  const [msg, set] = useState("");
  return (
    <>
      {children(set)}
      {msg && <div aria-live="polite">{msg}</div>}
    </>
  );
}
function AlertPreview({
  dismissible,
  showIcon,
  action,
  customIcon,
  title,
  message,
  tone,
  variant,
  banner,
  titleAlign,
}: {
  tone: M.AlertTone;
  variant: M.AlertVariant;
  titleAlign: "start" | "center" | "end";
  banner: boolean;
  title: string;
  message: string;
  dismissible: boolean;
  showIcon: boolean;
  action: boolean;
  customIcon: boolean;
}) {
  const [closed, set] = useState(false);
  return closed ? (
    <M.Button onClick={() => set(false)}>恢复提醒</M.Button>
  ) : (
    <M.Alert
      tone={tone}
      variant={variant}
      banner={banner}
      title={title}
      titleAlign={titleAlign}
      description={message}
      showIcon={showIcon}
      icon={customIcon ? <Bell size={16} /> : undefined}
      action={action ? <M.Button variant="ghost" onClick={() => set(true)}>已读</M.Button> : undefined}
      closable={dismissible ? { afterClose: () => set(true) } : false}
    />
  );
}
function NoticePreview({
  icon,
  allowClose,
  simulate,
  title,
}: {
  icon: boolean;
  allowClose: boolean;
  simulate: "ready" | "loading" | "error";
  title: string;
}) {
  const [closed, set] = useState(false);
  if (closed)
    return <M.Button onClick={() => set(false)}>重新进入管理模式</M.Button>;
  return (
    <M.GlobalNotice
      title={title}
      icon={icon ? <Bell size={16} /> : false}
      loading={simulate === "loading"}
      error={simulate === "error" ? "退出未成功，请重试" : undefined}
      onAction={allowClose ? () => set(true) : undefined}
      actionLabel="退出管理员模式"
    >
      可临时管理共享文档。
    </M.GlobalNotice>
  );
}
function ToastAction({
  type,
  action,
}: {
  type: "success" | "error" | "info";
  action: boolean;
}) {
  const toast = M.useToast();
  return (
    <M.Button
      onClick={() =>
        toast.add({
          title: "项目文档",
          body: "已完成操作。",
          type,
          actionProps: action ? { children: "知道了" } : undefined,
        })
      }
    >
      显示通知
    </M.Button>
  );
}
function DrawerPreview({
  description,
  footer,
  maskMode,
  dismissible,
  closePosition,
  ...props
}: Pick<M.DrawerProps, "placement" | "size" | "resizable" | "loading" | "title" | "keyboard"> & {
  description: boolean;
  footer: boolean;
  maskMode: "dim" | "blur" | "none";
  dismissible: boolean;
  closePosition: "start" | "end" | "none";
}) {
  const [open, setOpen] = useState(false);
  return (
    <M.Drawer
      {...props}
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
      mask={maskMode === "none" ? false : { blur: maskMode === "blur", dismissible }}
      closeButton={closePosition === "none" ? false : { position: closePosition }}
      description={description ? "在不离开当前页面的情况下查看详情。" : undefined}
      footer={footer ? <M.Button onClick={() => setOpen(false)}>关闭详情</M.Button> : undefined}
    >
      <p>项目资料包括会议纪要和交付清单。</p>
    </M.Drawer>
  );
}

function FloatingWindowPreview({
  width,
  height,
  ...props
}: Pick<
  M.FloatingWindowProps,
  "draggable" | "resizable" | "minimizable" | "title"
> & {
  width: number;
  height: number;
}) {
  const [notes, setNotes] = useState("可在窗口打开时同时操作背景按钮。");
  const [todos, setTodos] = useState(1);
  return (
    <div className="docs-playground-actions">
      <M.FloatingWindow
        {...props}
        trigger={trigger}
        initialSize={{ width, height }}
      >
        <div style={{ display: "grid", gap: 8 }}>
          <M.Input.TextArea
            aria-label="窗口草稿"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
          <M.Text muted>最小化再恢复后，草稿与位置均会保留。</M.Text>
        </div>
      </M.FloatingWindow>
      <M.Button variant="outline" onClick={() => setTodos((c) => c + 1)}>
        背景计数：{todos}
      </M.Button>
    </div>
  );
}
const settings = [
  {
    value: "general",
    label: "常规",
    content: (
      <M.SettingRow
        id="playground-autosave"
        title="自动保存"
        control={(attrs) => <M.Switch {...attrs} defaultChecked />}
      />
    ),
  },
  {
    value: "notifications",
    label: "通知",
    content: (
      <M.SettingRow
        title="项目更新"
        control={(attrs) => <M.Switch {...attrs} />}
      />
    ),
  },
];

export const popoverMenuPlayground = p(
  "Popover.Menu",
  {
    triggerStyle: c("触发器", "text", [
      ["text", "文字按钮"],
      ["preset", "预设按钮"],
      ["icon", "图标按钮"],
    ]),
    triggerMode: c("触发方式", "click", [
      ["click", "点击"],
      ["hover", "悬停"],
    ]),
    align: c("对齐", "start", ["start", "end"]),
    nested: f("子菜单", true, true),
    width: popupWidth,
  },
  ({ triggerStyle, triggerMode, align: alignVal, nested, width }) => (
    <Feedback>
      {(set) => (
        <M.Popover.Menu
          triggerMode={triggerMode}
          align={alignVal}
          width={width || undefined}
          trigger={
            triggerStyle === "text" ? (
              "文档操作"
            ) : triggerStyle === "preset" ? (
              <M.Button variant="solid" preset="dropdown">
                更多操作
              </M.Button>
            ) : (
              <M.Button iconOnly aria-label="更多操作">
                <MoreHorizontal size={15} />
              </M.Button>
            )
          }
          items={
            nested
              ? [
                  ...menuItems,
                  {
                    key: "export",
                    label: "导出",
                    children: [
                      { key: "pdf", label: "导出 PDF" },
                      { key: "md", label: "导出 Markdown" },
                    ],
                  },
                ]
              : menuItems
          }
          onSelect={(key) => set(`已选择：${key}`)}
        />
      )}
    </Feedback>
  ),
  {
    code: ({ triggerStyle, triggerMode, align: alignVal, nested, width }) => {
      const imports = [
        "Popover",
        ...(triggerStyle !== "text" ? ["Button"] : []),
      ];
      const extra =
        triggerStyle === "icon"
          ? 'import { MoreHorizontal } from "lucide-react";'
          : "";
      const trig =
        triggerStyle === "text"
          ? '"文档操作"'
          : triggerStyle === "preset"
            ? '{<Button variant="solid" preset="dropdown">更多操作</Button>}'
            : '{<Button iconOnly aria-label="更多操作"><MoreHorizontal size={15} /></Button>}';
      const attrs = jsxAttrs({
        triggerMode: triggerMode === "click" ? undefined : triggerMode,
        align: alignVal === "start" ? undefined : alignVal,
        width: width || undefined,
      });
      return demoCode(
        imports,
        `return (\n  <Popover.Menu${attrs}\n    trigger=${trig}\n    items={[\n      { key: "open", label: "打开文档" },\n      { key: "copy", label: "创建副本" },${nested ? '\n      { key: "export", label: "导出", children: [{ key: "pdf", label: "导出 PDF" }] },' : ""}\n    ]}\n  />\n);`,
        "@bixlab/mtone",
        extra,
      );
    },
  },
);

export const overlayPlaygrounds = {
  ActionBar: p(
    "ActionBar",
    {
      placement: c("停靠", "center", [
        ["left", "左"], ["center", "居中"], ["right", "右"],
      ]),
      transition: c("动画", "pop", [
        ["pop", "缩放"], ["slide", "滑入"], ["fade", "淡入"], ["none", "无"],
      ]),
      positionWithin: c("定位范围", "viewport", [["viewport", "视口"], ["container", "局部容器"]]),
      width: c("宽度", "fit", [["fit", "适应内容"], ["fill", "填充可用宽度"]]),
      offset: n("底部间距", 32, 0, 120, true, 4),
      icons: f("图标操作"),
      closeOnEscape: f("Esc 关闭"),
      withBorder: f("外框", true, true),
      keepMounted: f("保留状态", false, true),
      withinPortal: f("门户挂载", true, true),
    },
    (props) => <ActionBarUsage {...props} />,
    {
      code: (props) => {
        const source = ActionBarUsageRaw
          .replaceAll("../../../packages/mtone/src", "@bixlab/mtone")
          .replace("export default function Demo(", "function SelectionExample(");
        const settings = jsxAttrs({
          ...props,
          withBorder: props.withBorder ? undefined : "{false}",
          withinPortal: props.withinPortal ? undefined : "{false}",
        });
        return `import "@bixlab/mtone/styles.css";\n${source}\nexport default function Demo() {\n  return <SelectionExample${settings} />;\n}`;
      },
    },
  ),

  Dialog: p(
    "Dialog",
    {
      modal: f("仅显式关闭", true),
      title: t("标题", "编辑文档"),
      description: f("说明", true, true),
      footer: f("底部操作", true, true),
    },
    (props) => <DialogActions {...props} />,
    {
      code: ({ modal, title, description, footer }) =>
        sourceWithSettings(dialogActionsSource, {
          title,
          modal: modal ? undefined : "{false}",
          description: description ? undefined : "{false}",
          footer: footer ? undefined : "{false}",
        }),
    },
  ),
  Drawer: p(
    "Drawer",
    {
      placement: c("方向", "right", [["right", "右侧"], ["left", "左侧"], ["top", "顶部"], ["bottom", "底部"]]),
      size: c("尺寸", "md", [["sm", "紧凑"], ["md", "标准"], ["lg", "宽幅"]]),
      maskMode: c("遮罩", "dim", [["dim", "常规"], ["blur", "模糊"], ["none", "无"]]),
      resizable: f("可调整尺寸", false),
      loading: f("加载正文", false),
      title: t("标题", "文档属性", true),
      description: f("说明", true, true),
      footer: f("底部操作", false, true),
      keyboard: f("Escape 关闭", true, true),
      dismissible: f("点击遮罩关闭", true, true),
      closePosition: c("关闭按钮", "end", [["start", "起始侧"], ["end", "末尾侧"], ["none", "隐藏"]], true),
    },
    (props) => <DrawerPreview {...props} />,
    {
      code: ({ placement, size, title, description, footer, maskMode, dismissible, closePosition, resizable, loading, keyboard }) =>
        demoCode(
          ["Button", "Drawer"],
          `const [open, setOpen] = useState(false);\nreturn (\n  <Drawer${jsxAttrs({
            title,
            open: "{open}",
            onOpenChange: "{setOpen}",
            placement: placement === "right" ? undefined : placement,
            size: size === "md" ? undefined : size,
            mask: maskMode === "none" ? "{false}" : `{{ blur: ${maskMode === "blur"}, dismissible: ${dismissible} }}`,
            closeButton: closePosition === "none" ? "{false}" : closePosition === "start" ? '{{ position: "start" }}' : undefined,
            resizable,
            loading,
            keyboard: keyboard ? undefined : "{false}",
            description: description ? "在不离开当前页面的情况下查看详情。" : undefined,
            trigger: "{<Button>打开示例</Button>}",
            footer: footer ? "{<Button onClick={() => setOpen(false)}>关闭详情</Button>}" : undefined,
          })}>\n    <p>项目资料包括会议纪要和交付清单。</p>\n  </Drawer>\n);`,
          "@bixlab/mtone",
          'import { useState } from "react";',
        ),
    },
  ),
  FloatingWindow: p(
    "FloatingWindow",
    {
      draggable: f("可移动", true),
      resizable: f("可缩放", true),
      minimizable: f("可最小化", true),
      width: n("初始宽度", 310, 220, 420, true, 10),
      height: n("初始高度", 220, 150, 360, true, 10),
      title: t("标题", "浮动预览", true),
    },
    (props) => <FloatingWindowPreview {...props} />,
    {
      remountOn: ["width", "height"],
      code: ({ draggable, resizable, minimizable, width, height, title }) =>
        demoCode(
          ["Button", "FloatingWindow"],
          `return (\n  <FloatingWindow${jsxAttrs({
            title,
            draggable: draggable ? undefined : "{false}",
            resizable: resizable ? undefined : "{false}",
            minimizable: minimizable ? undefined : "{false}",
            initialSize: `{{ width: ${width}, height: ${height} }}`,
            trigger: "{<Button>打开窗口</Button>}",
          })}>\n    <p>窗口内容</p>\n  </FloatingWindow>\n);`,
        ),
    },
  ),
  ConfirmDialog: p(
    "ConfirmDialog",
    {
      danger: f("危险操作", true),
      title: t("标题", "删除草稿？"),
      confirmText: t("确认文字", "删除", true),
      cancelText: t("取消文字", "取消", true),
    },
    (props) => (
      <Feedback>
        {(set) => (
          <M.ConfirmDialog
            {...props}
            description="删除后无法恢复该草稿。"
            trigger={trigger}
            onConfirm={() => set("已确认删除")}
          />
        )}
      </Feedback>
    ),
    {
      code: ({ danger, title, confirmText, cancelText }) =>
        demoCode(
          ["Button", "ConfirmDialog"],
          `return (\n  <ConfirmDialog${jsxAttrs({
            title,
            description: "删除后无法恢复该草稿。",
            danger,
            confirmText: confirmText === "删除" && danger ? "删除" : confirmText,
            cancelText: cancelText === "取消" ? undefined : cancelText,
            trigger: "{<Button>删除草稿</Button>}",
          })} onConfirm={() => {}} />\n);`,
        ),
    },
  ),
  Popconfirm: p(
    "Popconfirm",
    {
      placement: c("位置", "top", placements),
      arrow: f("箭头", true),
      showCancel: f("取消按钮", true),
      disabled: isDisabled,
      autoAdjustOverflow: f("防止溢出", true, true),
      okText: t("确认文字", "确定", true),
      cancelText: t("取消文字", "取消", true),
    },
    (props) => (
      <Feedback>
        {(set) => (
          <M.Popconfirm
            {...props}
            trigger={trigger}
            title="归档当前文档？"
            description="你可以稍后从归档中恢复。"
            onConfirm={() => set("已归档")}
          />
        )}
      </Feedback>
    ),
  ),
  Popover: p(
    "Popover",
    {
      side,
      align,
      width: popupWidth,
      withTitle: f("标题", true),
      unstyled: f("自定义外观", false, true),
    },
    (props) => <PopoverActions {...props} />,
    {
      code: ({ side, align, width, withTitle, unstyled }) =>
        sourceWithSettings(popoverActionsSource, {
          side: side === "bottom" ? undefined : side,
          align: align === "center" ? undefined : align,
          width: width || undefined,
          withTitle: withTitle ? undefined : "{false}",
          unstyled,
        }),
    },
  ),
  Tooltip: p(
    "Tooltip",
    {
      side,
      align,
      trigger: c("触发", "hover", ["hover", "focus", "click", "contextMenu"]),
      color: c(
        "色调",
        "default",
        ["default", "neutral", "blue", "green", "orange", "red", "purple"],
        true,
      ),
      arrow: f("箭头", true, true),
      delay: n("打开延时（ms）", 100, 0, 1000, true, 50),
      closeDelay: n("关闭延时（ms）", 0, 0, 1000, true, 50),
      offset: n("间距", 8, 0, 20, true),
      avoidCollisions: f("自动避让", true, true),
      disabled: isDisabled,
      content: t("内容", "查看项目详情", true),
    },
    ({ color, ...props }) => (
      <M.Tooltip {...props} tone={color === "default" ? undefined : color}>
        <M.Button variant="outline">查看详情</M.Button>
      </M.Tooltip>
    ),
    {
      code: ({
        side: s,
        align: a,
        trigger: tr,
        color,
        arrow,
        delay,
        closeDelay,
        offset,
        avoidCollisions,
        disabled,
        content,
      }) =>
        demoCode(
          ["Button", "Tooltip"],
          `return (\n  <Tooltip${jsxAttrs({
            content,
            side: s === "bottom" ? undefined : s,
            align: a === "center" ? undefined : a,
            trigger: tr === "hover" ? undefined : tr,
            tone: color === "default" ? undefined : color,
            arrow: arrow ? undefined : "{false}",
            delay: delay === 100 ? undefined : delay,
            closeDelay: closeDelay || undefined,
            offset: offset === 8 ? undefined : offset,
            avoidCollisions: avoidCollisions ? undefined : "{false}",
            disabled,
          })}>\n    <Button variant="outline">查看详情</Button>\n  </Tooltip>\n);`,
        ),
    },
  ),
  HoverCard: p(
    "HoverCard",
    {
      side,
      align,
      withArrow: f("箭头", true),
      openDelay: n("打开延时（ms）", 200, 0, 1000, true, 50),
      closeDelay: n("关闭延时（ms）", 150, 0, 1000, true, 50),
      width: popupWidth,
      disabled: isDisabled,
    },
    ({ width, ...props }) => (
      <M.HoverCard
        {...props}
        width={width || undefined}
        trigger={<M.Button variant="outline">悬停看资料</M.Button>}
        title="项目介绍"
        content={body}
      />
    ),
    {
      code: ({
        side: s,
        align: a,
        withArrow,
        openDelay,
        closeDelay,
        width,
        disabled,
      }) =>
        demoCode(
          ["Button", "HoverCard"],
          `return (\n  <HoverCard${jsxAttrs({
            title: "项目介绍",
            side: s === "bottom" ? undefined : s,
            align: a === "center" ? undefined : a,
            withArrow: withArrow ? undefined : "{false}",
            openDelay: openDelay === 200 ? undefined : openDelay,
            closeDelay: closeDelay === 150 ? undefined : closeDelay,
            width: width || undefined,
            disabled,
            trigger: '{<Button variant="outline">悬停看资料</Button>}',
            content: "{<p>预览卡片内容</p>}",
          })} />\n);`,
        ),
    },
  ),
  Menu: p(
    "Menu",
    {
      groups: f("分组", true),
      nested: f("子菜单", true),
      icons: f("图标", true),
    },
    (props) => <MenuPreview {...props} />,
  ),
  ContextMenu: p(
    "ContextMenu",
    {
      width: popupWidth,
      nested: f("子菜单", true),
      description: t("触发区域", "在此区域点击右键"),
    },
    ({ width, nested, description }) => (
      <Feedback>
        {(set) => (
          <M.ContextMenu
            width={width || undefined}
            items={
              nested
                ? [
                    ...menuItems,
                    {
                      key: "extra",
                      label: "更多",
                      children: [{ key: "link", label: "复制链接" }],
                    },
                  ]
                : menuItems
            }
            onSelect={set}
          >
            <div className="docs-playground-box" style={{ padding: 18 }}>
              {description}
            </div>
          </M.ContextMenu>
        )}
      </Feedback>
    ),
  ),
  Menubar: p(
    "Menubar",
    {
      trigger: c("打开方式", "click", ["click", "hover"]),
      loop: f("循环导航", true),
      disabled: isDisabled,
      width: popupWidth,
      align: c("对齐", "start", ["start", "end"], true),
    },
    ({ width, ...props }) => (
      <Feedback>
        {(set) => (
          <M.Menubar
            {...props}
            width={width || undefined}
            menus={[
              { key: "file", label: "文件", items: menuItems },
              {
                key: "edit",
                label: "编辑",
                items: [{ key: "undo", label: "撤销" }],
              },
            ]}
            onSelect={set}
          />
        )}
      </Feedback>
    ),
  ),
  Spotlight: p(
    "Spotlight",
    {
      limit: n("显示条数", 4, 1, 6),
      closeOnSelect: f("选择后关闭", true),
      resetQueryOnClose: f("关闭后清空搜索", true, true),
      title: t("标题", "查找操作", true),
      placeholder: t("占位文本", "输入关键字", true),
    },
    (props) => (
      <Feedback>
        {(set) => (
          <M.Spotlight
            {...props}
            trigger={trigger}
            shortcut={false}
            actions={[
              ...menuItems,
              { key: "help", label: "帮助" },
              { key: "save", label: "保存文档" },
            ].map((item) => ({
              id: String(item.key),
              label: item.label,
              onSelect: () => set(String(item.label)),
            }))}
          />
        )}
      </Feedback>
    ),
  ),
  SettingsDialog: p(
    "SettingsDialog",
    {
      searchEnabled: f("搜索", true),
      modal: f("仅显式关闭", true),
      title: t("标题", "工作区设置", true),
    },
    ({ searchEnabled, ...props }) => (
      <M.SettingsDialog
        {...props}
        trigger={trigger}
        categories={settings}
        searchIndex={
          searchEnabled
            ? [
                {
                  category: "general",
                  id: "playground-autosave",
                  label: "自动保存",
                },
              ]
            : undefined
        }
        categoriesLabel="设置导航"
      />
    ),
  ),
  Alert: p(
    "Alert",
    {
      tone: notify,
      variant: c("外观", "outlined", [["outlined", "描边"], ["filled", "填充"]]),
      dismissible: f("可关闭", true),
      showIcon: f("状态图标", true),
      banner: f("横幅", false, true),
      customIcon: f("自定义图标", false, true),
      action: f("操作按钮", false, true),
      titleAlign: c("标题对齐", "start", [["start", "起始"], ["center", "居中"], ["end", "末尾"]], true),
      title: t("标题", "项目提醒"),
      message: t("正文", "文档将在下午同步。", true),
    },
    (props) => <AlertPreview {...props} />,
    {
      code: ({ tone, variant, dismissible, title, message, showIcon, banner, customIcon, action, titleAlign }) =>
        demoCode(
          action ? ["Alert", "Button"] : ["Alert"],
          `return <Alert${jsxAttrs({
            tone,
            variant,
            banner,
            title,
            description: message,
            titleAlign,
            closable: dismissible,
            showIcon: showIcon ? undefined : "{false}",
            icon: customIcon ? "{<Bell size={16} />}" : undefined,
            action: action ? '{<Button variant="ghost">已读</Button>}' : undefined,
          })} />;`,
          undefined,
          customIcon ? 'import { Bell } from "lucide-react";' : "",
        ),
    },
  ),
  GlobalNotice: p(
    "GlobalNotice",
    {
      icon: f("图标", true),
      allowClose: f("退出操作", true),
      simulate: c("状态", "ready", [
        ["ready", "正常"],
        ["loading", "处理中"],
        ["error", "失败"],
      ]),
      title: t("标题", "正在使用管理员模式", true),
    },
    (props) => <NoticePreview {...props} />,
  ),
  Empty: p(
    "Empty",
    {
      title: t("标题", "暂无资料"),
      description: t("说明", "上传第一份项目文档。", true),
      action: f("操作按钮", true),
    },
    ({ action, ...props }) => (
      <Feedback>
        {(set) => (
          <M.Empty
            {...props}
            action={
              action ? (
                <M.Button onClick={() => set("已点击新建")}>新建</M.Button>
              ) : undefined
            }
          />
        )}
      </Feedback>
    ),
    {
      code: ({ title, description, action }) =>
        demoCode(
          action ? ["Button", "Empty"] : ["Empty"],
          `return <Empty${jsxAttrs({
            title,
            description,
            action: action ? "{<Button>新建</Button>}" : undefined,
          })} />;`,
        ),
    },
  ),
  Skeleton: p(
    "Skeleton",
    {
      lines: n("占位行数", 3, 1, 6),
      width: n("宽度（%）", 75, 20, 100),
      animated: f("显示加载占位", true),
    },
    ({ lines, width, animated }) => (
      <div aria-label="内容占位预览" style={{ display: "grid", gap: 8 }}>
        {animated
          ? Array.from({ length: lines }, (_, i) => (
              <M.Skeleton
                key={i}
                style={{ width: `${Math.max(16, width - i * 5)}%`, height: 14 }}
              />
            ))
          : body}
      </div>
    ),
  ),
  Spin: p(
    "Spin",
    {
      spinning: f("加载中", true),
      size: c("尺寸", "md", ["sm", "md", "lg"]),
      mode: c("展示方式", "embedded", ["standalone", "embedded"]),
      progress: c("进度类型", "spinner", ["spinner", "determinate", "auto"]),
      percent: n("完成度（%）", 45, 0, 100),
      delay: n("延迟（毫秒）", 0, 0, 1500, true, 100),
      description: t("加载说明", "正在加载…", true),
      blocking: f("屏蔽内容操作", true, true),
    },
    ({ spinning, size, mode, progress, percent, delay, description, blocking }) => (
      <M.Spin spinning={spinning} size={size} delay={delay}
        description={description || undefined} blockInteraction={blocking}
        percent={progress === "determinate" ? percent : progress === "auto" ? "auto" : undefined}>
        {mode === "embedded" && <M.Card><p>项目内容预览</p><M.Button>保存项目</M.Button></M.Card>}
      </M.Spin>
    ),
    {
      code: ({ spinning, size, mode, progress, percent, delay, description, blocking }) => {
        const attrs = jsxAttrs({
          spinning: spinning ? undefined : "{false}", size, delay: delay || undefined,
          description: description || undefined, blockInteraction: blocking ? undefined : "{false}",
          percent: progress === "determinate" ? percent : progress === "auto" ? "auto" : undefined,
        });
        return mode === "embedded"
          ? demoCode(["Spin", "Card", "Button"], `return <Spin${attrs}><Card><p>项目内容预览</p><Button>保存项目</Button></Card></Spin>;`)
          : demoCode(["Spin"], `return <Spin${attrs} />;`);
      },
    },
  ),
  Spinner: p(
    "Spinner",
    { visible: f("显示", true), label: t("读屏标签", "加载项目中") },
    ({ visible, label }) =>
      visible ? <M.Spinner label={label} /> : <M.Text muted>加载已完成</M.Text>,
    {
      code: ({ label }) =>
        demoCode(["Spinner"], `return <Spinner${jsxAttrs({ label })} />;`),
    },
  ),
  LoadingOverlay: p(
    "LoadingOverlay",
    {
      visible: f("显示遮罩", true),
      opacity: n("不透明度", 0.65, 0, 1, false, 0.05),
      blur: n("模糊", 0, 0, 10, true),
      radius: n("圆角", 6, 0, 24, true),
      label: t("读屏标签", "载入项目", true),
      custom: f("自定义加载内容", false, true),
    },
    ({ custom, ...props }) => (
      <div
        className="docs-playground-box"
        style={{ position: "relative", minHeight: 118 }}
      >
        <M.LoadingOverlay
          {...props}
          loader={custom ? <M.Text>正在更新…</M.Text> : undefined}
        />
        {body}
        <M.Button>保存更改</M.Button>
      </div>
    ),
    {
      code: ({ visible, opacity, blur, radius, label, custom }) =>
        demoCode(
          custom ? ["LoadingOverlay", "Text"] : ["LoadingOverlay"],
          `return (\n  <div style={{ position: "relative", minHeight: 120 }}>\n    <LoadingOverlay${jsxAttrs({
            visible,
            opacity: opacity === 0.65 ? undefined : opacity,
            blur: blur || undefined,
            radius: radius === 6 ? undefined : radius,
            label,
            loader: custom ? "{<Text>正在更新…</Text>}" : undefined,
          })} />\n    <p>受遮罩保护的区域</p>\n  </div>\n);`,
        ),
    },
  ),
  Result: p(
    "Result",
    {
      status: c("状态", "success", [
        "success",
        "error",
        "info",
        "warning",
        "403",
        "404",
        "500",
      ]),
      actions: f("操作按钮", true),
      title: t("标题", "操作结果", true),
      subTitle: t("说明", "可在工具栏切换不同状态。", true),
      custom: f("自定义图标", false, true),
    },
    ({ actions, custom, ...props }) => (
      <Feedback>
        {(set) => (
          <M.Result
            {...props}
            icon={custom ? <AlertCircle size={36} /> : undefined}
            extra={
              actions ? (
                <M.Button onClick={() => set("已点击继续")}>继续</M.Button>
              ) : undefined
            }
          />
        )}
      </Feedback>
    ),
    {
      code: ({ status, actions, title, subTitle, custom }) => {
        const imports = ["Result", ...(actions ? ["Button"] : [])];
        const extra = custom
          ? 'import { AlertCircle } from "lucide-react";'
          : "";
        return demoCode(
          imports,
          `return <Result${jsxAttrs({
            status,
            title,
            subTitle,
            icon: custom ? "{<AlertCircle size={36} />}" : undefined,
            extra: actions ? "{<Button>继续</Button>}" : undefined,
          })} />;`,
          "@bixlab/mtone",
          extra,
        );
      },
    },
  ),
  ToastProvider: p(
    "ToastProvider",
    {
      position: c("位置", "top-right", [
        "top-right",
        "bottom-right",
        "top-left",
        "bottom-left",
        "top-center",
        "bottom-center",
        "center",
        "center-top",
      ]),
      type: c("类型", "success", ["success", "error", "info"]),
      timeout: n("时长（ms）", 3500, 800, 8000, true, 200),
      limit: n("同时显示条数", 3, 1, 5, true),
      action: f("带操作按钮", false, true),
    },
    ({ type, action, ...props }) => (
      <M.ToastProvider {...props}>
        <ToastAction type={type} action={action} />
      </M.ToastProvider>
    ),
  ),
};
