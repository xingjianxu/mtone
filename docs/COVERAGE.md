# Component coverage

`@bixlab/mtone` provides the following families. The [component gallery](https://xingjianxu.github.io/mtone/#/gallery)
lists individual components and subcomponents. The [API guide](API.md) explains
how to choose and combine them.

| Task | Components |
| --- | --- |
| Actions and text | Button, ButtonGroup, Icon, Kbd, Typography and HoverMarquee |
| Layout and navigation | AppLayout, AdminLayout, PageLayout, ScrollLayout, Panel, Toolbar, Sidebar, Tabs, Breadcrumb, Pagination and TableOfContents |
| Forms and input | Input and its subcomponents, Form, Fieldset, Questionnaire, Checkbox, RadioGroup, Switch, Select, TreeSelect, Cascader, AutoComplete, MentionInput, Transfer, Slider, Rate and DatePicker |
| Lists, tables and files | Card, CardGroup, List, InlineList, DataList, Table, DataTable, Tree, FileManager, Calendar, Timeline and Upload |
| Media and status | Image, Carousel, Avatar, Badge, Tag, PropertyList, Progress, Spin, LoadingOverlay, Alert, GlobalNotice, ToastProvider and Result |
| Menus and overlays | Menu, Popover, ContextMenu, Menubar, Tooltip, HoverCard, Popconfirm, Dialog, ConfirmDialog, Drawer, SettingsDialog, FloatingWindow and Spotlight |
| AI interfaces | AiChat and message input, AiPlan and task progress, AiSources and evidence |
| Theme and keyboard setup | MtoneProvider, MtoneScope, ThemeModeSwitch and ShortcutsProvider |

**Optional block editing.** `@bixlab/mtone-blockeditor` ships separately. Install it
alongside the main package and load both stylesheets. See the
[editor package guide](../packages/mtone-blockeditor/README.md).

**Application responsibilities.** Apps own server requests, persistence, access
control, model and tool execution, and the upload adapter. Menu shortcuts are
display labels. Bind actions with ShortcutsProvider when a shortcut should
execute. DatePicker renders mtone's themed date-entry popup, while Calendar
renders dates in the page. Both light and dark modes are available, with local
overrides through MtoneScope.

The live documentation follows `master` and can describe changes newer than
npm. Check the installed package's declarations and AI reference for your
version.
