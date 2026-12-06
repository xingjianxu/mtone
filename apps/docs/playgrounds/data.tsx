import { useState } from "react";
import { BookOpen, FileText, Folder } from "lucide-react";
import * as M from "../../../packages/mtone/src";
import photo from "../block-editor-image.svg";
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
import { treeItems } from "./forms";

function AccordionPreview(props: Omit<M.AccordionProps, "items">) {
  const [active, setActive] = useState<string[]>(["general"]);
  return (
    <M.Accordion
      {...props}
      value={props.multiple ? active : active.slice(0, 1)}
      onValueChange={setActive}
      items={[
        { value: "general", label: "常规设置", content: <M.Input aria-label="站点名称" placeholder="输入后收起，再展开查看" /> },
        { value: "notifications", label: "消息通知", content: "订阅项目更新与重要提醒。" },
        { value: "advanced", label: "高级设置", content: "请联系管理员。", disabled: true },
      ]}
    />
  );
}

export const tone = c("色调", "neutral", [
  "neutral",
  "blue",
  "green",
  "orange",
  "red",
  "purple",
]);
const state = c("状态", "normal", ["normal", "active", "success", "exception"]);
const width = c("宽度", "normal", [
  ["narrow", "窄"],
  ["normal", "标准"],
  ["wide", "宽"],
]);
const documents = [
  {
    id: "guide",
    title: "快速开始",
    description: "安装与导入",
    updatedAt: "今天",
  },
  {
    id: "design",
    title: "组件设计",
    description: "交互与视觉规范",
    updatedAt: "昨天",
  },
  {
    id: "release",
    title: "发布记录",
    description: "版本与迁移",
    updatedAt: "周一",
  },
  {
    id: "tests",
    title: "测试清单",
    description: "浏览器与可访问性",
    updatedAt: "周一",
  },
];
const rows = documents.map((d, i) => ({
  ...d,
  type: i % 2 ? "维护" : "设计",
  priority: i + 1,
}));
const tabs = [
  { key: "overview", label: "概览", content: "本周进展与文档更新" },
  { key: "records", label: "记录", content: "已更新组件目录" },
];
const milestones = [
  { key: "start", time: "09:00", title: "启动项目", content: "明确范围", tone: "primary" },
  { key: "review", time: "10:30", title: "完成设计", content: "评审组件规范", tone: "success" },
  { key: "publish", time: "11:20", title: "准备发布", content: "正在验证文档", tone: "info", loading: true },
] as const;
const samplePhoto = { src: photo, alt: "几何图形示意" };
const galleryPhotos = [
  { src: photo, alt: "几何构图一" },
  { src: photo, alt: "几何构图二" },
  { src: photo, alt: "几何构图三" },
];
const avatarMembers = [
  { name: "徐行健" },
  { name: "林知夏" },
  { name: "陈思远" },
  { name: "周宁" },
  { name: "顾安" },
];
const date = "2026-11-18";

function RemovableTag(props: {
  label: string;
  tone: M.TagTone;
  variant: M.TagVariant;
  disabled: boolean;
  showIcon: boolean;
  size: M.TagSize;
  sizeScale: M.TagSizeScale;
  removable: boolean;
}) {
  const [removed, setRemoved] = useState(false);
  if (removed)
    return <M.Button onClick={() => setRemoved(false)}>恢复标签</M.Button>;
  return (
    <M.Tag
      tone={props.tone}
      variant={props.variant}
      size={props.size}
      sizeScale={props.sizeScale}
      closable={props.removable}
      disabled={props.disabled}
      icon={props.showIcon ? <Folder size={12} /> : undefined}
      onClose={() => setRemoved(true)}
    >
      {props.label}
    </M.Tag>
  );
}
function OrderList({
  grouped,
  sortable,
  length,
  ...props
}: {
  grouped: boolean;
  sortable: boolean;
  length: number;
  stickyGroups: boolean;
  hoverable: boolean;
  loading: boolean;
}) {
  const [items, setItems] = useState(rows);
  return (
    <M.List
      {...props}
      items={items.slice(0, length)}
      getKey={(d) => d.id}
      height={164}
      groupBy={grouped ? (item) => item.type : undefined}
      renderItem={(item) => (
        <div className="docs-playground-actions">
          {sortable && <M.List.SortHandle />}
          <strong>{item.title}</strong>{" "}
          <M.Text muted>{item.description}</M.Text>
        </div>
      )}
      onReorder={
        sortable
          ? (from, to) =>
              setItems((list) => {
                const next = [...list];
                next.splice(to, 0, ...next.splice(from, 1));
                return next;
              })
          : undefined
      }
    />
  );
}
function Documents({
  count,
  descriptions,
  timestamp,
  icon,
  card,
}: {
  count: number;
  descriptions: boolean;
  timestamp: boolean;
  icon: boolean;
  card?: boolean;
}) {
  const [chosen, setChosen] = useState("");
  const items = documents.slice(0, count).map((d) => ({
    ...d,
    description: descriptions ? d.description : undefined,
    updatedAt: timestamp ? d.updatedAt : undefined,
    icon: icon ? <FileText size={16} /> : undefined,
    onClick: () => setChosen(d.title),
  }));
  return (
    <div style={{ maxWidth: 490 }}>
      {card ? (
        <M.DocumentCard {...items[0]} />
      ) : (
        <M.DocumentList items={items} />
      )}
      {chosen && <output>已点击：{chosen}</output>}
    </div>
  );
}
function ImagePreviewDemo({
  closeOnBackdrop,
  startIndex,
}: {
  closeOnBackdrop: boolean;
  startIndex: number;
}) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(startIndex);
  return (
    <div className="docs-playground-actions">
      <M.Button
        onClick={() => {
          setCurrent(startIndex);
          setOpen(true);
        }}
      >
        打开第 {startIndex + 1} 张预览
      </M.Button>
      <M.ImagePreview
        items={galleryPhotos}
        open={open}
        onOpenChange={setOpen}
        current={current}
        onCurrentChange={setCurrent}
        closeOnBackdrop={closeOnBackdrop}
      />
    </div>
  );
}
function TreePreview({
  mode,
  collapse,
  expandAction,
  ...config
}: {
  mode: "single" | "multiple" | "none";
  collapse: "initial" | "all" | "none";
  expandAction: "click" | "doubleClick" | "arrow";
} & Pick<
  M.TreeProps,
  | "showLine"
  | "showIcon"
  | "expandIconOnHover"
  | "checkable"
  | "directory"
  | "itemHeight"
  | "gap"
  | "indent"
  | "height"
  | "blockNode"
  | "disabled"
  | "labelMarquee"
  | "checkStrictly"
>) {
  const initialExpanded =
    collapse === "none"
      ? []
      : collapse === "all"
        ? ["docs", "design", "archive"]
        : ["docs", "design"];
  return (
    <div
      className="docs-playground-box"
      style={{ inlineSize: "min(100%, 34rem)" }}
    >
      <M.Tree
        label="树形配置预览"
        items={treeItems}
        {...config}
        multiple={mode === "multiple"}
        selectable={mode !== "none"}
        checkStrictly={config.checkable && config.checkStrictly}
        expandAction={expandAction === "arrow" ? false : expandAction}
        defaultExpandedKeys={initialExpanded}
        defaultSelectedKeys={mode === "none" ? [] : ["start"]}
        icon={({ node }) =>
          node.id === "docs" ? (
            <BookOpen size={15} />
          ) : node.children ? (
            <Folder size={15} />
          ) : (
            <FileText size={15} />
          )
        }
      />
    </div>
  );
}
export const treePlayground = p(
  "Tree",
  {
    showLine: f("连接线", true),
    showIcon: f("节点图标", true),
    expandIconOnHover: {
      ...f("悬停切换展开图标", false, true),
      disabled: (o) => !o.showIcon,
    },
    checkable: f("复选框"),
    mode: c("选择", "single", [
      ["single", "单选"],
      ["multiple", "多选"],
      ["none", "不可选"],
    ]),
    directory: c("类型", "tree", [
      ["tree", "普通树"],
      ["directory", "目录树"],
    ]),
    itemHeight: n("行高（px）", 32, 24, 56),
    gap: n("节点间距（px）", 2, 0, 16, true),
    indent: n("层级缩进（px）", 20, 0, 48, true),
    height: n("可视高度（px）", 224, 96, 360, true),
    blockNode: f("整行铺满", true, true),
    labelMarquee: f("长标题悬停滚动", true, true),
    checkStrictly: {
      ...f("父子独立勾选", false, true),
      disabled: (o) => !o.checkable,
    },
    disabled: f("禁用整棵树", false, true),
    expandAction: {
      ...c(
        "标题展开方式",
        "click",
        [
          ["click", "单击"],
          ["doubleClick", "双击"],
          ["arrow", "仅箭头"],
        ],
        true,
      ),
      when: (o) => o.directory === "directory",
    },
    collapse: {
      ...c("节点状态", "initial", ["initial", "all", "none"]),
      hidden: true,
    },
  },
  ({ directory, ...props }) => (
    <TreePreview {...props} directory={directory === "directory"} />
  ),
  {
    remountOn: ["mode"],
    actions: (apply) => (
      <div className="docs-playground-actions docs-playground-advanced-actions">
        <M.Button variant="ghost" onClick={() => apply({ collapse: "all" })}>
          全部展开
        </M.Button>
        <M.Button variant="ghost" onClick={() => apply({ collapse: "none" })}>
          全部折叠
        </M.Button>
      </div>
    ),
    code: ({
      showLine,
      showIcon,
      expandIconOnHover,
      checkable,
      mode,
      directory,
      itemHeight,
      gap,
      indent,
      height,
      blockNode,
      labelMarquee,
      checkStrictly,
      disabled,
      expandAction,
    }) => {
      const attrs = jsxAttrs({
        label: "项目目录",
        showLine,
        showIcon,
        expandIconOnHover,
        checkable,
        checkStrictly: checkable ? checkStrictly : false,
        multiple: mode === "multiple",
        selectable: mode === "none" ? "{false}" : undefined,
        directory: directory === "directory",
        expandAction:
          directory === "directory" && expandAction !== "click"
            ? expandAction === "arrow"
              ? "{false}"
              : expandAction
            : undefined,
        itemHeight: itemHeight === 32 ? undefined : itemHeight,
        gap: gap === 2 ? undefined : gap,
        indent: indent === 20 ? undefined : indent,
        height,
        blockNode: blockNode ? undefined : "{false}",
        labelMarquee: labelMarquee ? undefined : "{false}",
        disabled,
      });
      return demoCode(
        ["Tree"],
        `const items = [\n  { id: "docs", label: "项目文档"${showIcon ? ', icon: <Folder size={15} />' : ""}, children: [{ id: "start", label: "快速开始" }] },\n  { id: "release", label: "发布记录" },\n];\nreturn <Tree${attrs} items={items} defaultExpandedKeys={["docs"]} />;`,
        "@bixlab/mtone",
        showIcon ? 'import { Folder } from "lucide-react";' : "",
      );
    },
  },
);

const documentFields = {
  descriptions: f("描述", true),
  timestamp: f("更新时间", true),
  icon: f("图标", true),
};
export const dataPlaygrounds = {
  Tree: treePlayground,
  List: p(
    "List",
    {
      grouped: f("分组"),
      sortable: { ...f("拖动排序"), disabled: (o) => !!o.grouped },
      hoverable: f("悬停高亮", true),
      stickyGroups: {
        ...f("分组吸顶", false, true),
        disabled: (o) => !o.grouped,
      },
      loading: f("加载中", false, true),
      length: n("示例行数", 4, 0, 4, true),
    },
    (props) => (
      <OrderList {...props} sortable={props.sortable && !props.grouped} />
    ),
  ),
  ListItem: p(
    "ListItem",
    {
      description: f("说明", true),
      icon: f("图标", true),
      actions: f("行末操作", true),
    },
    ({ description, icon, actions }) => (
      <M.List>
        <M.ListItem
          description={description ? "组件规范与设计令牌" : undefined}
          icon={icon ? <FileText size={16} /> : undefined}
          actions={actions ? <M.Button size="sm">详情</M.Button> : undefined}
        >
          设计文档
        </M.ListItem>
      </M.List>
    ),
    {
      code: ({ description, icon, actions }) => {
        const imports = ["List", "ListItem", ...(actions ? ["Button"] : [])];
        const extra = icon ? 'import { FileText } from "lucide-react";' : "";
        const attrs = jsxAttrs({
          description: description ? "组件规范与设计令牌" : undefined,
          icon: icon ? "{<FileText size={16} />}" : undefined,
          actions: actions ? '{<Button size="sm">详情</Button>}' : undefined,
        });
        return demoCode(
          imports,
          `return (\n  <List>\n    <ListItem${attrs}>设计文档</ListItem>\n  </List>\n);`,
          "@bixlab/mtone",
          extra,
        );
      },
    },
  ),
  DocumentList: p(
    "DocumentList",
    { ...documentFields, count: n("文档数量", 3, 1, 4, true) },
    (props) => <Documents {...props} />,
  ),
  DocumentCard: p("DocumentCard", documentFields, (props) => (
    <Documents count={1} card {...props} />
  )),
  DataList: p(
    "DataList",
    {
      toolbar: f("工具栏", true),
      pagination: f("分页", true),
      selection: f("选择", true),
      expansion: f("展开详情", false, true),
      loading: f("加载中", false, true),
      length: n("示例行数", 4, 0, 4, true),
    },
    ({ toolbar, pagination, selection, expansion, length, loading }) => (
      <M.DataList
        items={rows.slice(0, length)}
        getKey={(d) => d.id}
        getLabel={(d) => d.title}
        search={{}}
        loading={loading}
        renderItem={(d) => (
          <>
            <strong>{d.title}</strong> · {d.description}
          </>
        )}
        toolbar={
          toolbar ? (
            <M.Toolbar search={<M.DataList.Search label="搜索文档" />} />
          ) : undefined
        }
        pagination={pagination ? { pageSize: 2 } : undefined}
        selection={selection ? {} : undefined}
        expansion={
          expansion
            ? {
                renderDetail: (d) => (
                  <p>
                    {d.description} · {d.updatedAt}
                  </p>
                ),
              }
            : undefined
        }
      />
    ),
  ),
  Table: p(
    "Table",
    {
      bordered: f("边框", true),
      striped: f("条纹"),
      highlightOnHover: f("悬停高亮", true),
    },
    (props) => (
      <M.Table aria-label="本周项目" {...props}>
        <thead>
          <tr>
            <th scope="col">项目</th>
            <th scope="col">更新</th>
          </tr>
        </thead>
        <tbody>
          {documents.slice(0, 3).map((d) => (
            <tr key={d.id}>
              <td>{d.title}</td>
              <td>{d.updatedAt}</td>
            </tr>
          ))}
        </tbody>
      </M.Table>
    ),
    {
      code: ({ bordered, striped, highlightOnHover }) =>
        demoCode(
          ["Table"],
          `return (\n  <Table aria-label="本周项目"${jsxAttrs({ bordered, striped, highlightOnHover })}>\n    <thead>\n      <tr><th scope="col">项目</th><th scope="col">更新</th></tr>\n    </thead>\n    <tbody>\n      <tr><td>快速开始</td><td>今天</td></tr>\n      <tr><td>组件设计</td><td>昨天</td></tr>\n    </tbody>\n  </Table>\n);`,
        ),
    },
  ),
  DataTable: p(
    "DataTable",
    {
      size: c("密度", "md", ["sm", "md", "lg"]),
      bordered: f("边框", true),
      selection: c("行选择", "none", [
        ["none", "关闭"],
        ["checkbox", "多选"],
        ["radio", "单选"],
      ]),
      filterable: f("列筛选", true, true),
      expandable: f("展开详情", false, true),
      paginate: f("分页", true, true),
      rowHoverable: f("悬停高亮", true, true),
      loading: f("加载中", false, true),
      toolbar: f("工具栏", false, true),
      length: n("示例行数", 4, 0, 4, true),
    },
    ({
      selection,
      filterable,
      expandable,
      paginate,
      toolbar,
      length,
      ...props
    }) => (
      <M.DataTable<(typeof rows)[number]>
        {...props}
        data={rows.slice(0, length)}
        rowKey="id"
        rowSelection={
          selection === "none" ? undefined : { type: selection }
        }
        expandable={
          expandable
            ? {
                expandedRowRender: (row) => (
                  <p>
                    {row.title}：{row.description}（{row.type}）
                  </p>
                ),
              }
            : undefined
        }
        pagination={paginate ? { pageSize: 3 } : false}
        toolbar={
          toolbar ? (
            <M.Toolbar start={<M.Button>新建文档</M.Button>} />
          ) : undefined
        }
        columns={[
          { title: "文档", dataIndex: "title" },
          {
            title: "分类",
            dataIndex: "type",
            ...(filterable
              ? {
                  filters: [
                    { text: "设计", value: "设计" },
                    { text: "维护", value: "维护" },
                  ],
                  onFilter: (value, row) => row.type === value,
                }
              : {}),
          },
          { title: "更新", dataIndex: "updatedAt" },
          {
            title: "优先级",
            dataIndex: "priority",
            sorter: (a, b) => a.priority - b.priority,
          },
        ]}
      />
    ),
  ),
  PropertyList: p(
    "PropertyList",
    {
      kind: c("显示内容", "mixed", [
        ["mixed", "混合"],
        ["text", "纯文字"],
      ]),
      owner: f("负责人", true),
      date: f("更新时间", true),
    },
    ({ kind, owner, date: showDate }) => (
      <M.PropertyList>
        <M.PropertyItem label="类型">文档</M.PropertyItem>
        <M.PropertyItem label="状态">
          {kind === "mixed" ? <M.Tag tone="green">已完成</M.Tag> : "已完成"}
        </M.PropertyItem>
        {owner && (
          <M.PropertyItem label="负责人">
            {kind === "mixed" ? <M.Avatar name="徐行健" /> : "徐行健"}
          </M.PropertyItem>
        )}
        {showDate && <M.PropertyItem label="更新">今天</M.PropertyItem>}
      </M.PropertyList>
    ),
    {
      code: ({ kind, owner, date: showDate }) => {
        const imports = [
          "PropertyList",
          "PropertyItem",
          ...(kind === "mixed" ? ["Tag", ...(owner ? ["Avatar"] : [])] : []),
        ];
        const lines = [
          '  <PropertyItem label="类型">文档</PropertyItem>',
          `  <PropertyItem label="状态">${kind === "mixed" ? '<Tag tone="green">已完成</Tag>' : "已完成"}</PropertyItem>`,
          ...(owner
            ? [
                `  <PropertyItem label="负责人">${kind === "mixed" ? '<Avatar name="徐行健" />' : "徐行健"}</PropertyItem>`,
              ]
            : []),
          ...(showDate
            ? ['  <PropertyItem label="更新">今天</PropertyItem>']
            : []),
        ];
        return demoCode(
          imports,
          `return (\n  <PropertyList>\n${lines.join("\n")}\n  </PropertyList>\n);`,
        );
      },
    },
  ),
  Collapse: p(
    "Collapse",
    {
      accordion: f("手风琴"),
      variant: c("外观", "bordered", [["bordered", "有边框"], ["borderless", "无外框"], ["ghost", "透明"]]),
      size: c("尺寸", "md", sizes),
      indicatorPlacement: c("指示器位置", "start", [["start", "起始侧"], ["end", "末尾侧"]]),
      trigger: c("触发区", "header", [["header", "标题"], ["icon", "仅图标"]]),
      showIndicator: f("指示图标", true),
      disabled: f("禁用", false, true),
      keepMounted: f("保留内容", false, true),
      animated: f("动画", true, true),
    },
    ({ trigger, ...props }) => (
      <M.Collapse
        {...props}
        defaultValue={["access"]}
        items={[
          { value: "access", label: "访问权限", content: "仅工作区成员可以访问。", trigger },
          { value: "archive", label: "归档规则", content: "已结束的项目可以归档。", trigger },
          { value: "history", label: "操作记录", content: "该项暂不可展开。", disabled: true },
        ]}
      />
    ),
    {
      code: ({ trigger, ...props }) => demoCode(
        ["Collapse"],
        `return <Collapse${jsxAttrs({ ...props, showIndicator: undefined, animated: undefined })}${props.showIndicator ? "" : " showIndicator={false}"}${props.animated ? "" : " animated={false}"} defaultValue={["access"]} items={[{ value: "access", label: "访问权限", content: "仅工作区成员可以访问。", trigger: "${trigger}" }, { value: "archive", label: "归档规则", content: "已结束的项目可以归档。", trigger: "${trigger}" }]} />;`,
      ),
    },
  ),
  Accordion: p(
    "Accordion",
    {
      multiple: f("允许多开"),
      variant: c("外观", "bordered", [["bordered", "连框"], ["borderless", "仅分组线"], ["ghost", "透明"], ["filled", "填充"], ["separated", "独立卡片"]]),
      size: c("尺寸", "md", sizes),
      indicatorPlacement: c("指示器", "end", [["start", "起始侧"], ["end", "末尾侧"]]),
      trigger: c("触发区", "header", [["header", "标题"], ["icon", "仅图标"]]),
      mountStrategy: c("挂载方式", "lazy", [["lazy", "首次展开后保留"], ["always", "始终挂载"], ["unmount", "收起卸载"]]),
      animated: f("动画", true, true),
      transitionDuration: n("过渡时间（ms）", 200, 0, 800, true, 50),
      radius: n("圆角（px）", 4, 0, 20, true),
      indicatorSize: n("指示器大小（px）", 16, 10, 28, true),
      indicatorRotation: f("图标旋转", true, true),
      showIndicator: f("显示图标", true, true),
      arrowNavigation: f("方向键导航", true, true),
      loopFocus: f("焦点首尾循环", true, true),
      disabled: f("禁用切换", false, true),
    },
    (props) => <AccordionPreview {...props} />,
    {
      code: (props) => demoCode(
        ["Accordion", "Input"],
        `const [active, setActive] = useState<string[]>(["general"]);
return <Accordion${jsxAttrs({ ...props, animated: undefined, showIndicator: undefined, arrowNavigation: undefined, indicatorRotation: undefined, loopFocus: undefined })}${props.animated ? "" : " animated={false}"}${props.showIndicator ? "" : " showIndicator={false}"}${props.arrowNavigation ? "" : " arrowNavigation={false}"} ${props.indicatorRotation ? "" : " indicatorRotation={false}"}${props.loopFocus ? "" : " loopFocus={false}"} value={${props.multiple ? "active" : "active.slice(0, 1)"}} onValueChange={setActive} items={[{ value: "general", label: "常规设置", content: <Input aria-label="站点名称" placeholder="输入后收起，再展开查看" /> }, { value: "notifications", label: "消息通知", content: "订阅项目更新与重要提醒。" }, { value: "advanced", label: "高级设置", content: "请联系管理员。", disabled: true }]} />;`,
        "@bixlab/mtone",
        'import { useState } from "react";',
      ),
    },
  ),
  Card: p(
    "Card",
    {
      size: c("尺寸", "medium", ["small", "medium"]),
      variant: c("外观", "outlined", ["outlined", "borderless"]),
      hoverable: f("悬停效果"),
      collapsible: f("可折叠", false, true),
      loading: f("加载中", false, true),
      inner: f("内嵌样式", false, true),
      actions: f("底部操作", false, true),
      showTabs: f("标签页", false, true),
      cover: f("封面", false, true),
    },
    ({ inner, actions, showTabs, cover, ...props }) => (
      <M.Card
        {...props}
        title="项目文档"
        style={{ maxWidth: 480 }}
        type={inner ? "inner" : undefined}
        cover={
          cover ? (
            <img
              src={photo}
              alt="封面"
              style={{ width: "100%", height: 96, objectFit: "cover" }}
            />
          ) : undefined
        }
        tabList={showTabs ? tabs : undefined}
        actions={actions ? [<M.Button key="open">打开</M.Button>] : undefined}
      >
        {!showTabs && "本周进展与文档更新"}
      </M.Card>
    ),
    {
      code: ({
        size,
        variant: v,
        hoverable,
        collapsible,
        loading,
        inner,
        actions,
        showTabs,
      }) => {
        const imports = ["Card", ...(actions ? ["Button"] : [])];
        const attrs = jsxAttrs({
          title: "项目文档",
          size: size === "medium" ? undefined : size,
          variant: v === "outlined" ? undefined : v,
          type: inner ? "inner" : undefined,
          hoverable,
          collapsible,
          loading,
          tabList: showTabs
            ? '{[{ key: "overview", label: "概览", content: "本周进展" }, { key: "records", label: "记录", content: "已更新目录" }]}'
            : undefined,
          actions: actions ? '{[<Button key="open">打开</Button>]}' : undefined,
        });
        return demoCode(
          imports,
          showTabs
            ? `return <Card${attrs} />;`
            : `return <Card${attrs}>本周进展与文档更新</Card>;`,
        );
      },
    },
  ),
  CardGroup: p(
    "CardGroup",
    {
      direction: c("方向", "horizontal", ["horizontal", "vertical"]),
      columns: n("列数", 2, 1, 4),
      divided: f("分隔线"),
      gap: n("间距（px）", 12, 0, 28, true),
      span: f("首项跨列", false, true),
    },
    ({ span, ...props }) => (
      <M.CardGroup {...props}>
        {documents.map((d, i) => (
          <M.CardGroup.Item key={d.id} span={span && i === 0 ? 2 : 1}>
            <M.Card title={d.title}>{d.description}</M.Card>
          </M.CardGroup.Item>
        ))}
      </M.CardGroup>
    ),
    {
      code: ({ direction, columns, divided, gap, span }) =>
        demoCode(
          ["Card", "CardGroup"],
          `return (\n  <CardGroup${jsxAttrs({
            direction: direction === "horizontal" ? undefined : direction,
            columns: direction === "horizontal" ? columns : undefined,
            divided,
            gap: gap === 12 ? undefined : gap,
          })}>\n    <CardGroup.Item${jsxAttrs({ span: span ? 2 : undefined })}><Card title="快速开始">安装与导入</Card></CardGroup.Item>\n    <CardGroup.Item><Card title="组件设计">交互与视觉规范</Card></CardGroup.Item>\n  </CardGroup>\n);`,
        ),
    },
  ),
  Watermark: p(
    "Watermark",
    {
      content: t("水印文字", "团队内部资料"),
      secondLine: t("第二行", ""),
      rotate: n("旋转角度", -22, -180, 180),
      fontSize: n("字号（px）", 16, 8, 40),
      horizontalGap: n("水平间距（px）", 65, 0, 200),
      verticalGap: n("垂直间距（px）", 40, 0, 200),
      enabled: f("启用水印", true),
      width: n("单个水印宽度（0 自动）", 0, 0, 360, true),
      height: n("单个水印高度（0 自动）", 0, 0, 200, true),
      offsetX: n("水平偏移（-1 自动）", -1, -1, 200, true),
      offsetY: n("垂直偏移（-1 自动）", -1, -1, 200, true),
      opacity: n("不透明度（%）", 100, 0, 100, true),
      color: t("CSS 文字颜色", "", true),
      textAlign: c("文字对齐", "center", ["start", "center", "end"], true),
      inherit: f("弹层继承", true, true),
    },
    ({ content, secondLine, rotate, fontSize, horizontalGap, verticalGap, enabled, width, height, offsetX, offsetY, opacity, color, textAlign, inherit }) => (
      <M.Watermark
        content={secondLine ? [content, secondLine] : content}
        font={{ fontSize, color: color || undefined, textAlign }}
        gap={[horizontalGap, verticalGap]}
        offset={offsetX < 0 && offsetY < 0 ? undefined : [offsetX < 0 ? horizontalGap / 2 : offsetX, offsetY < 0 ? verticalGap / 2 : offsetY]}
        rotate={rotate}
        width={width || undefined}
        height={height || undefined}
        enabled={enabled}
        opacity={opacity / 100}
        inherit={inherit}
      >
        <article style={{ minHeight: 220, padding: 24, background: "var(--mt-subtle)" }}>
          <M.Typography.Title level={3}>内部文档预览</M.Typography.Title>
          <p>调整上方选项，查看水印覆盖效果。</p>
        </article>
      </M.Watermark>
    ),
    {
      code: ({ content, secondLine, rotate, fontSize, horizontalGap, verticalGap, enabled, width, height, offsetX, offsetY, opacity, color, textAlign, inherit }) => demoCode(
        ["Watermark"],
        `return <Watermark content={${JSON.stringify(secondLine ? [content, secondLine] : content)}} font={${JSON.stringify({ fontSize, color: color || undefined, textAlign })}} gap={[${horizontalGap}, ${verticalGap}]}${offsetX < 0 && offsetY < 0 ? "" : ` offset={[${offsetX < 0 ? horizontalGap / 2 : offsetX}, ${offsetY < 0 ? verticalGap / 2 : offsetY}]}`}${jsxAttrs({ rotate, width: width || undefined, height: height || undefined, opacity: opacity / 100 })}${enabled ? "" : " enabled={false}"}${inherit ? "" : " inherit={false}"}>\n  <article style={{ minHeight: 220, padding: 24 }}>内部文档预览</article>\n</Watermark>;`,
      ),
    },
  ),
  Carousel: p(
    "Carousel",
    {
      effect: c("动画", "slide", [["slide", "滑动"], ["fade", "淡入淡出"]]),
      orientation: c("方向", "horizontal", [["horizontal", "横向"], ["vertical", "纵向"]]),
      dotPlacement: c("指示器位置", "bottom", [["top", "上"], ["bottom", "下"], ["start", "起始侧"], ["end", "末尾侧"]]),
      indicatorTone: c("指示器配色", "auto", [["auto", "跟随主题"], ["inverse", "浅色反白"]], true),
      arrows: f("箭头", true),
      dots: f("指示器", true),
      autoplay: f("自动播放"),
      progress: f("播放进度", false, true),
      loop: f("循环", true),
      swipe: f("触摸滑动", true, true),
      draggable: f("鼠标拖动", false, true),
      adaptiveHeight: f("自适应高度", false, true),
      waitForAnimation: f("等待动画结束", false, true),
      duration: n("动画时长（ms）", 320, 0, 1000, true),
      interval: n("播放间隔（ms）", 3000, 1000, 10000, true),
    },
    ({ autoplay, progress, interval, ...props }) => (
      <M.Carousel {...props} aria-label="互动轮播预览" autoplay={autoplay && { progress, interval }}>
        {["最近浏览", "本周推荐", "团队动态"].map((item, i) => (
          <section key={item} style={{ display: "grid", placeItems: "center", minHeight: 160 + i * 24, padding: 24, background: props.indicatorTone === "inverse" ? "#33496f" : i % 2 ? "var(--mt-hover)" : "var(--mt-subtle)" }}>
            <M.Typography.Title level={3} style={{ color: props.indicatorTone === "inverse" ? "#f8fbff" : undefined }}>{item}</M.Typography.Title>
          </section>
        ))}
      </M.Carousel>
    ),
    {
      code: ({ autoplay, progress, interval, ...props }) => demoCode(
        ["Carousel"],
        `return <Carousel aria-label="互动轮播预览"${jsxAttrs({ ...props, arrows: props.arrows || undefined, dots: undefined, loop: undefined, swipe: undefined })}${props.dots ? "" : " dots={false}"}${props.loop ? "" : " loop={false}"}${props.swipe ? "" : " swipe={false}"}${autoplay ? ` autoplay={{ interval: ${interval}, progress: ${progress} }}` : ""}>\n  <article style={{ padding: 56, textAlign: "center"${props.indicatorTone === "inverse" ? ', background: "#33496f", color: "#f8fbff"' : ""} }}>最近浏览</article>\n  <article style={{ padding: 56, textAlign: "center"${props.indicatorTone === "inverse" ? ', background: "#33496f", color: "#f8fbff"' : ""} }}>本周推荐</article>\n  <article style={{ padding: 56, textAlign: "center"${props.indicatorTone === "inverse" ? ', background: "#33496f", color: "#f8fbff"' : ""} }}>团队动态</article>\n</Carousel>;`,
      ),
    },
  ),
  Badge: p(
    "Badge",
    {
      count: n("数量", 5, 0, 999),
      max: n("上限", 99, 0, 999),
      showZero: f("显示零"),
      dot: f("圆点"),
      animated: f("动画", true),
      standalone: f("独立显示"),
      size: c("尺寸", "md", sizes),
      placement: c("位置", "top-end", ["top-end", "top-start", "bottom-end", "bottom-start"]),
      tone: c("配色", "red", ["red", "blue", "green", "orange", "teal", "purple"]),
    },
    ({ standalone, count, ...props }) => (
      <M.Badge {...props} count={count} label={`${count} 条未读通知`}>
        {standalone ? undefined : <M.Button>收件箱</M.Button>}
      </M.Badge>
    ),
    {
      code: ({ standalone, count, ...props }) => demoCode(
        standalone ? ["Badge"] : ["Badge", "Button"],
        `return <Badge${jsxAttrs({ ...props, count, label: String(count) + " 条未读通知" })}>${standalone ? "" : "<Button>收件箱</Button>"}</Badge>;`,
      ),
    },
  ),
  Tag: p(
    "Tag",
    {
      tone: c("色调", "neutral", ["neutral", "blue", "green", "orange", "red", "purple", "teal", "coral", "magenta", "success", "processing", "warning", "error", "info"]),
      variant: c("外观", "filled", [
        ["filled", "浅底"], ["solid", "实心"], ["outlined", "描边"],
      ]),
      size: c("尺寸", "md", sizes),
      sizeScale: c("高度体系", "compact", [["compact", "紧凑"], ["control", "表单控件"]]),
      removable: f("可移除"),
      disabled: f("禁用", false, true),
      showIcon: f("图标", false, true),
      label: t("文字", "设计评审", true),
    },
    (props) => <RemovableTag {...props} />,
    {
      code: ({ tone: tVal, variant: v, size, sizeScale, removable, disabled, showIcon, label }) =>
        demoCode(
          ["Tag"],
          `return <Tag${jsxAttrs({
            tone: tVal === "neutral" ? undefined : tVal,
            variant: v === "filled" ? undefined : v,
            size: size === "md" ? undefined : size,
            sizeScale: sizeScale === "compact" ? undefined : sizeScale,
            closable: removable,
            disabled,
            icon: showIcon ? "{<Folder size={12} />}" : undefined,
          })}>{${JSON.stringify(label)}}</Tag>;`,
          "@bixlab/mtone",
          showIcon ? 'import { Folder } from "lucide-react";' : "",
        ),
    },
  ),
  Status: p(
    "Status",
    { tone, label: t("文字", "进行中") },
    ({ label, ...props }) => <M.Status {...props}>{label}</M.Status>,
    {
      code: ({ tone: tVal, label }) =>
        demoCode(
          ["Status"],
          `return <Status${jsxAttrs({ tone: tVal === "neutral" ? undefined : tVal })}>${label}</Status>;`,
        ),
    },
  ),
  Avatar: p(
    "Avatar",
    {
      size: c("尺寸", "md", sizes),
      shape: c("形状", "circle", ["circle", "square"]),
      content: c("内容", "name", [
        ["name", "姓名"],
        ["photo", "图片"],
        ["icon", "图标"],
      ]),
      broken: {
        ...f("模拟图片失败", false, true),
        when: (o) => o.content === "photo",
      },
      name: t("姓名", "徐行健", true),
      gap: n("文字内边距", 4, 0, 14, true),
    },
    ({ content, broken, ...props }) => (
      <M.Avatar
        {...props}
        src={
          content === "photo"
            ? broken
              ? "data:image/png;base64,"
              : photo
            : undefined
        }
        icon={content === "icon" ? <BookOpen size={16} /> : undefined}
      />
    ),
    {
      code: ({ size, shape, content, name, gap }) => {
        const extra =
          content === "icon" ? 'import { BookOpen } from "lucide-react";' : "";
        const attrs = jsxAttrs({
          size: size === "md" ? undefined : size,
          shape: shape === "circle" ? undefined : shape,
          name: content !== "icon" ? name : undefined,
          src: content === "photo" ? "/avatar.png" : undefined,
          icon: content === "icon" ? "{<BookOpen size={16} />}" : undefined,
          gap: gap === 4 ? undefined : gap,
        });
        return demoCode(
          ["Avatar"],
          `return <Avatar${attrs} />;`,
          "@bixlab/mtone",
          extra,
        );
      },
    },
  ),
  AvatarGroup: p(
    "AvatarGroup",
    {
      max: n("最多显示", 3, 1, 5),
      size: c("尺寸", "md", sizes),
      shape: c("形状", "circle", ["circle", "square"]),
      side: c("溢出浮层方向", "top", ["top", "bottom", "left", "right"], true),
    },
    (props) => <M.AvatarGroup {...props} items={avatarMembers} />,
    {
      code: ({ max, size, shape, side }) =>
        demoCode(
          ["AvatarGroup"],
          `return (\n  <AvatarGroup${jsxAttrs({
            max: max === 4 ? undefined : max,
            size: size === "md" ? undefined : size,
            shape: shape === "circle" ? undefined : shape,
            side: side === "top" ? undefined : side,
          })}\n    items={[{ name: "徐行健" }, { name: "林知夏" }, { name: "陈思远" }, { name: "周宁" }, { name: "顾安" }]}\n  />\n);`,
        ),
    },
  ),
  Image: p(
    "Image",
    {
      preview: f("可预览", true),
      width,
      fit: c("适应方式", "cover", ["cover", "contain", "fill"]),
      broken: f("模拟加载失败", false, true),
      height: n("高度（px）", 150, 80, 220, true, 10),
    },
    ({ width: w, broken, ...props }) => (
      <M.Image
        {...samplePhoto}
        {...props}
        width={w === "narrow" ? 130 : w === "normal" ? 240 : 300}
        src={broken ? "data:image/png;base64," : photo}
        errorContent="图片暂不可用"
      />
    ),
    {
      code: ({ preview, width: w, fit, height }) =>
        demoCode(
          ["Image"],
          `return <Image src="/sample.png" alt="示例图片"${jsxAttrs({
            width: w === "narrow" ? 130 : w === "normal" ? 240 : 300,
            height,
            fit: fit === "cover" ? undefined : fit,
            preview: preview ? undefined : "{false}",
          })} />;`,
        ),
    },
  ),
  ImageGroup: p(
    "ImageGroup",
    {
      thumbnailWidth: n("缩略图宽（px）", 120, 72, 180, false, 12),
      thumbnailHeight: n("缩略图高（px）", 90, 60, 140, false, 10),
    },
    (props) => <M.ImageGroup {...props} items={galleryPhotos} />,
    {
      code: ({ thumbnailWidth, thumbnailHeight }) =>
        demoCode(
          ["ImageGroup"],
          `return (\n  <ImageGroup${jsxAttrs({
            thumbnailWidth: thumbnailWidth === 120 ? undefined : thumbnailWidth,
            thumbnailHeight: thumbnailHeight === 90 ? undefined : thumbnailHeight,
          })}\n    items={[\n      { src: "/photo-1.png", alt: "图一" },\n      { src: "/photo-2.png", alt: "图二" },\n    ]}\n  />\n);`,
        ),
    },
  ),
  ImagePreview: p(
    "ImagePreview",
    {
      startIndex: n("起始图片序号", 0, 0, 2),
      closeOnBackdrop: f("点击遮罩关闭", true),
    },
    (props) => <ImagePreviewDemo {...props} />,
  ),
  Calendar: p(
    "Calendar",
    {
      mode: c("视图", "month", ["month", "year"]),
      animation: c("翻页动效", "sweep", [
        ["sweep", "时间扫页"],
        ["none", "关闭"],
      ]),
      fullscreen: f("全屏样式", false),
      showWeek: f("周数"),
      limitRange: f("限制本月范围", false, true),
      locale: c("语言", "zh", ["zh", "en"], true),
      week: c(
        "每周开始",
        "mon",
        [
          ["mon", "周一"],
          ["sun", "周日"],
        ],
        true,
      ),
      disabled: f("禁用", false, true),
      events: f("标记事件", false, true),
    },
    ({ week, events, limitRange, ...props }) => (
      <M.Calendar
        {...props}
        defaultValue={date}
        weekStartsOn={week === "mon" ? 1 : 0}
        validRange={limitRange ? ["2026-11-05", "2026-11-25"] : undefined}
        cellRender={
          events
            ? (value) => (value === date ? <span>评审</span> : null)
            : undefined
        }
      />
    ),
  ),
  Timeline: p(
    "Timeline",
    {
      orientation: c("方向", "vertical", ["vertical", "horizontal"]),
      mode: c("排列", "start", ["start", "end", "alternate"]),
      variant: c("节点", "outlined", [["outlined", "空心"], ["filled", "实心"]]),
      reverse: f("倒序"),
      timeWidth: { ...n("时间列宽（0 为自动）", 0, 0, 240, true, 20), when: (o: Record<string, boolean | number | string>) => o.orientation === "vertical" },
      rail: c("连接线", "solid", [["solid", "实线"], ["dashed", "虚线"], ["none", "隐藏"]], true),
      loading: f("显示加载节点", true, true),
    },
    ({ loading, rail, timeWidth, ...props }) => (
      <M.Timeline
        {...props}
        timeWidth={timeWidth || undefined}
        items={milestones.filter((_, i) => loading || i !== 2).map((item) => ({ ...item, rail }))}
      />
    ),
    {
      code: ({ orientation, mode, variant, timeWidth, reverse, rail, loading }) =>
        demoCode(["Timeline"],
          `return (\n  <Timeline${jsxAttrs({
            orientation: orientation === "vertical" ? undefined : orientation,
            mode: mode === "start" ? undefined : mode,
            variant: variant === "outlined" ? undefined : variant,
            timeWidth: orientation === "vertical" ? timeWidth || undefined : undefined,
            reverse,
          })}\n    items={${JSON.stringify(milestones.filter((_, i) => loading || i !== 2).map((item) => rail === "solid" ? item : { ...item, rail }), null, 2)}}\n  />\n);`,
        ),
    },
  ),
  Progress: p(
    "Progress",
    {
      type: c("样式", "line", ["line", "circle", "dashboard"]),
      value: n("进度", 66, 0, 100),
      status: state,
      size: c("尺寸", "medium", ["small", "medium"], true),
      showInfo: f("显示数值", true, true),
      strokeWidth: n("线宽", 6, 2, 12, true),
      strokeLinecap: c("线帽", "round", ["round", "butt", "square"], true),
      steps: n("步数（0 为连续）", 0, 0, 12, true),
      gapPosition: {
        ...c("缺口方向", "bottom", ["top", "bottom", "left", "right"], true),
        when: (o) => o.type === "dashboard",
      },
      showSuccess: f("成功分段", false, true),
      gradient: f("渐变色", false, true),
      customFormat: f("自定义文案", false, true),
    },
    ({ steps, showSuccess, gradient, customFormat, ...props }) => (
      <M.Progress
        {...props}
        steps={steps || undefined}
        success={
          showSuccess ? { value: Math.min(35, props.value) } : undefined
        }
        color={gradient ? { from: "#3b82f6", to: "#10b981" } : undefined}
        format={customFormat ? (v) => `${v} 分` : undefined}
      />
    ),
    {
      actions: (apply) => (
        <div className="docs-playground-actions docs-playground-advanced-actions">
          <M.Button variant="ghost" onClick={() => apply({ value: 0 })}>
            归零
          </M.Button>
          <M.Button variant="ghost" onClick={() => apply({ value: 100 })}>
            满格
          </M.Button>
        </div>
      ),
      code: ({
        type,
        value,
        status,
        size,
        showInfo,
        strokeWidth,
        strokeLinecap,
        steps,
        gapPosition,
        showSuccess,
        gradient,
        customFormat,
      }) =>
        demoCode(
          ["Progress"],
          `return <Progress${jsxAttrs({
            value,
            type: type === "line" ? undefined : type,
            status: status === "normal" ? undefined : status,
            size: size === "medium" ? undefined : size,
            showInfo,
            strokeWidth: strokeWidth === 6 ? undefined : strokeWidth,
            strokeLinecap: strokeLinecap === "round" ? undefined : strokeLinecap,
            steps: steps || undefined,
            gapPosition:
              type === "dashboard" && gapPosition !== "bottom"
                ? gapPosition
                : undefined,
            success: showSuccess ? `{{ value: ${Math.min(35, value)} }}` : undefined,
            color: gradient ? '{{ from: "#3b82f6", to: "#10b981" }}' : undefined,
            format: customFormat ? '{(v) => `${v} 分`}' : undefined,
          })} />;`,
        ),
    },
  ),
  Pagination: p(
    "Pagination",
    {
      size: c("尺寸", "md", sizes),
      total: n("总条数", 120, 0, 200),
      pageSize: n("每页条数", 10, 1, 30),
      width: n("容器宽度（px）", 440, 120, 680, false, 10),
    },
    (props) => <PagingPreview {...props} />,
    {
      code: ({ total, pageSize, width, size }) =>
        demoCode(
          ["Pagination"],
          `const [page, setPage] = useState(1);
return (
  <div style={{ width: ${width}, maxWidth: "100%", outline: "1px solid var(--mt-border)" }}>
    <Pagination${size === "md" ? "" : ` size="${size}"`} page={page} total={${total}} pageSize={${pageSize}} onPageChange={setPage} />
  </div>
);`,
          "@bixlab/mtone",
          'import { useState } from "react";',
        ),
    },
  ),
};

function PagingPreview({
  size,
  total,
  pageSize,
  width,
}: {
  size: M.PaginationSize;
  total: number;
  pageSize: number;
  width: number;
}) {
  const [page, setPage] = useState(1);
  return (
    <div style={{ width, maxWidth: "100%", outline: "1px solid var(--mt-border)" }}>
      <M.Pagination
        size={size}
        total={total}
        pageSize={pageSize}
        page={page}
        onPageChange={setPage}
      />
    </div>
  );
}
