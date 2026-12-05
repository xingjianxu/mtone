# #306 数据展示示例覆盖

按 `apps/docs/catalog.ts` 数据展示分类逐项核查。保留现有示例和锚点；只有对照有实际区别、原示例尚未独立展示的模式才新增。子组件的示例注册到自己的名称，由父页现有子章节承载。标为紧凑的新场景单独适用于半列。

| 组件         | 已有主要用法与样式                                                                    | 本次补充                                                                        |
| ------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Card         | 封面、头部槽、Meta、标签页、底部操作、加载、折叠与网格；已有小型与内部嵌套卡片        | `common-card-density`：并列对照相同小尺寸的信息卡片和无边框说明，不依赖综合示例 |
| CardGroup    | 默认响应式列数、纵向卡片组、分隔线、断点与跨列                                        | 已覆盖，无重复新增                                                              |
| PropertyList | 显示普通属性、标签和负责人头像；原有 PropertyItem 小节                                | `common-property-metadata`：在同一组中比较日期、文本、链接与状态                |
| PropertyItem | 文本标签以及标签/头像等值内容                                                         | `common-property-rich-label`：带图标的属性名和可换行的多值                      |
| List         | 静态与数据列表、虚拟滚动、可变行高、分组吸顶、横向滚动、加载更多、拖拽排序            | `common-list-states`：同一空列表切换空状态与独立加载反馈                        |
| ListItem     | 标题与说明、图标和静态操作区域                                                        | `common-list-item-action`：右侧真实按钮独立切换置顶状态                         |
| InlineList   | 默认中点、斜线与图标分隔                                                              | `common-inline-list-wrap`：窄宽换行、竖线分隔和不画分隔符的链接组               |
| DataList     | 搜索、筛选、批量操作、条目插槽（含详情显示）、本地和远程分页                          | `common-data-list-empty`：自定义空状态内加入第一条收藏，再从条目移除            |
| DocumentList | 基础文档列表及 DocumentCard 专节                                                      | `common-document-list-select`：真实标题按钮、选中反馈、定制／默认文件图标       |
| DocumentCard | 文档摘要卡片与独立使用示例                                                            | `common-document-card-open`：独立入口打开回调与结果反馈                         |
| Table        | 原生表格和边框、条纹、悬停等外观                                                      | `common-table-report`：原生 caption、行表头 scope 与合计脚注                    |
| DataTable    | 行单选/多选、排序筛选、工具栏两风格、分页、树形与展开、固定列、汇总、虚拟、编辑与拖拽 | 已覆盖，无重复新增                                                              |
| Tree         | 基础、勾选、受控、节点操作、侧栏文档树、搜索、异步、虚拟与拖放                        | `common-tree-hover-switcher`：单独聚焦节点图标悬停换展开按钮                    |
| Timeline     | 基础、加载/倒序、交错、节点与连接线、时间列宽、横向                                   | 已覆盖，无重复新增                                                              |
| Calendar     | 月视图、年视图、有效日期范围、选中与自定义头部/格内容                                 | 已覆盖，无重复新增                                                              |
| Carousel     | 基础、指示器方位、自动播放、淡入淡出、箭头、播放进度                                  | 已覆盖，无重复新增                                                              |
| Image        | 单图预览、放大/旋转、备用图与加载失败、无预览                                         | `common-image-fits`：在相同尺寸对比 contain 与 cover                            |
| ImageGroup   | 多图缩略图与灯箱、键盘切换                                                            | `common-image-group-selected`：由外部状态记录当前索引并显示                     |
| ImagePreview | 受控打开与索引、外部触发按钮                                                          | `common-image-preview-entry`：指定第 2 张进入、关闭遮罩点击、恢复焦点           |
| BorderBeam   | 交互调节速度、尺寸、线宽、预设和单束/双束                                             | `common-border-beam-focus`：原生按钮在悬停/键盘聚焦显示光束                     |
| Watermark    | 基本文字、多行、图片回退、与 Portal 弹层继承                                          | 已覆盖，无重复新增                                                              |
| Avatar       | 缩写、图标、方形/圆形、尺寸、响应式尺寸、AvatarGroup 入口                             | `common-avatar-fallback`：损坏图片回退，与图标和响应式示例对照                  |
| AvatarGroup  | 叠放头像、超额成员的 +N 弹层                                                          | `common-avatar-group-overflow`：方形、定制计数、下方溢出列表                    |
| Badge        | 独立与附着数字/圆点/图标、动态、溢出、语义色、飘带和样式槽                            | 已覆盖，无重复新增                                                              |
| Tag          | 链接、预设色与外观、增加/移除、可选中、图标、尺寸和筛选                               | 已覆盖，无重复新增                                                              |
