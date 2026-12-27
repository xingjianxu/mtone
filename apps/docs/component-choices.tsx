import { componentDocHref } from "./component-navigation";
import "./component-choices.css";

type Choice = readonly [name: string, purpose: string];

const groups: readonly { title: string; choices: readonly Choice[] }[] = [
  {
    title: "如何选择输入与选择组件",
    choices: [
      ["Select", "从固定选项中单选或多选。允许新增标签时使用 tags 模式。"],
      ["TreeSelect", "从文件夹、组织等树结构中选择节点，可跨分支选择。"],
      ["Cascader", "按层级选择一条或多条路径，例如地区与子地区。"],
      ["AutoComplete", "输入自由文本时提供补全建议，例如邮箱或搜索词。"],
    ],
  },
  {
    title: "如何选择日期组件",
    choices: [
      ["DatePicker", "在表单中填写日期、时间或范围，需要一个可提交的值。"],
      ["Calendar", "在页面中浏览日程与日期，可自定义日期单元格。"],
    ],
  },
  {
    title: "如何选择表格组件",
    choices: [
      ["Table", "自行编写表头、行与单元格，适合静态报告或自定义布局。"],
      ["DataTable", "给定数据行和列定义，按需加入排序、筛选、分页或行选择。"],
    ],
  },
  {
    title: "如何选择布局容器",
    choices: [
      ["AppLayout", "组织整个应用的顶栏、可选侧栏和正文。"],
      ["AdminLayout", "搭建带管理导航、顶栏操作、全局通知的后台工作区。"],
      ["PageLayout", "在应用壳内排布单个页面的页头、侧栏和正文。"],
      ["ScrollLayout", "为卡片、面板或局部区域固定头尾，只让中间内容滚动。"],
    ],
  },
  {
    title: "如何选择弹层",
    choices: [
      ["Dialog", "要求用户先完成或取消当前操作，例如确认删除或修改名称。"],
      ["Drawer", "从边缘展示较完整的详情或表单，便于辨认当前工作上下文。"],
      ["Popover", "把简短说明、小表单或菜单附在触发器旁边。"],
    ],
  },
];

export function ComponentChoices({ name }: { name: string }) {
  const group = groups.find(({ choices }) =>
    choices.some(([component]) => name === component),
  );
  if (!group) return null;

  return (
    <details className="component-choices">
      <summary>{group.title}</summary>
      <dl>
        {group.choices.map(([component, purpose]) => (
          <div key={component}>
            <dt>
              {component === name ? (
                <strong>{component}</strong>
              ) : (
                <a href={componentDocHref(component)}>{component}</a>
              )}
            </dt>
            <dd>{purpose}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
