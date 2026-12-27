# Focus 样式

## 表单边框

Input、Input.Search、Input.TextArea、可输入搜索的 Select、Input.Number、AutoComplete、DatePicker、DataTable 筛选输入及 Spotlight 中复用的 Input，仍使用 `--mt-focus`（默认浅色 `#93B4DC`、深色 `#86B5ED`）改变现有边框颜色。浏览器在鼠标点入文本框时同样匹配 `:focus-visible`，因此可输入控件的键盘和鼠标外框保持一致。

普通 Select、使用内置触发器的浮层搜索 Select、TreeSelect 和 Cascader 的按钮触发器保留鼠标浅蓝边框。通过键盘聚焦时，只加深现有的 1px 边框，不加外环，不改宽度、高度或 padding。Select 选项高亮仍只改背景，不把选中或悬停误画成焦点。

- 复合控件用 `:focus-within` 保留父级边框，同时用子控件轮廓标出实际焦点。
- 错误与警告保留对应边框；禁用控件不激活聚焦样式。
- 显式无边框 Input 保留无外框及原有底线提示。forced-colors 下保留系统 `Highlight` 轮廓。

## 键盘轮廓和必要图标

Button 和表单内的清除、日历操作、步进、移除或展开等独立动作保留原有 1px 内轮廓，只调整键盘颜色。实色 Button 默认用按钮前景色作为轮廓，避免轮廓和填充色混在一起。链接、复选框、单选框、Switch、Slider、分页、树、Tab 等其他控件的规则不变（若使用共享 Button 则随 Button 规则）。

在作用域内设置 `--mt-focus` 仍会直接改变输入/指针边框颜色；新键盘色默认以它为基色加深，或在实色 Button 上取按钮前景。需要准确指定试点控件的键盘色时，使用 `--mt-focus-keyboard`。两者不改变控件尺寸，不替代错误态和系统强制颜色。

仅内置功能图标及清除圆点采用 `--mt-control-icon`（`#8A8A8A`）和 `--mt-control-icon-hover`（`#7C7C7C`）。自定义图标、选中和状态图标不变；日期范围之间的静态分隔箭头也维持原有颜色。作用域覆盖仍按原变量生效。

系统启用减少动效时，Button 背景、按下态图标、内置功能图标和清除圆点直接切换颜色。

`tests/field-polish.browser.mjs` 验证明暗主题下的键盘与鼠标、1px 内轮廓、功能图标对比度、24px 控件与长文本、局部覆盖和 forced-colors；`tests/field-focus.browser.mjs` 继续核对复合字段、错误/禁用及几何不变。
