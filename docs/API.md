# mtone API guide

## Installation

```sh
npm install @bixlab/mtone
```

```tsx
import { Button } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function App() {
  return <Button variant="solid">Save</Button>;
}
```

The package provides ESM and TypeScript declarations and requires React and
ReactDOM `^19.2.0`. Import the stylesheet once. Use a client boundary for
interactive components in React Server Component frameworks. The optional
[BlockEditor](#blockeditor) is installed separately.

## Version scope

This guide and the live site describe the current `master` API. npm releases may
contain an older API. Check `dist/index.d.ts` and `llms-full.txt` bundled with your
installed `@bixlab/mtone` version before using newer features. When a release
ships only `llms.txt`, use that file as its complete reference. The main package
and the editor have separate versions. See the [migration guide](MIGRATION.md)
for version-specific changes.

## Find the right component

| Task | Start here |
| --- | --- |
| Install the stylesheet or set the theme | [Installation](#installation), [Provider and styling](#provider-and-styling) |
| Collect, validate, or submit input | [Buttons and forms](#buttons-and-forms), [Input family](#input-family), [Selection](#selection) |
| Complete plain text or edit a formatted document | [MentionInput](#mentioninput), [BlockEditor](#blockeditor) |
| Build a page or an application shell | [Navigation](#navigation), [SplitterLayout](#splitterlayout), [Panel](#panel) |
| Display a collection | [List](#list) for native list markup, [DataList](#datalist) for managed list behavior, [Tree](#tree) for hierarchical rows |
| Display tabular data | [Table](#table) for native rows and cells, [DataTable](#datatable) for sorting, filtering, pagination, and selection |
| Work with dates or files | [Selection](#selection) for DatePicker, [Calendar](#calendar) for a date view, [FileManager](#filemanager) for browsing and actions |
| Display actions, help, or confirmation | [Menus and overlays](#menus-and-overlays), [Tooltip](#tooltip), [Keyboard shortcuts](#keyboard-shortcuts) |
| Build AI conversations or task and evidence displays | [AI interface components](#ai-interface-components) |

## Provider and styling

If your app uses the former `density` prop, remove it from providers and
scopes. Single-line controls default to 32px. Set a component's `size` or
override shared CSS variables to adjust its height. Tabs and Panel default
to 32px tab items and provide explicit height presets.

`MtoneProvider` accepts `locale="zh" | "en"`, `theme="light" | "dark" | "system"`, `themePreset` and `tokens` (CSS custom properties). All are optional. The default design is Azure (澄蓝). Set `themePreset={mtoneOriginalTheme}` for Original (原调). Without a provider components use Chinese, a 32px default control baseline and light colors. `theme="system"` responds immediately to the operating system color preference. A nested `MtoneScope theme="light"` (or `"dark"` / `"system"`) overrides just that subtree, including its mtone popups. Nested scopes and providers inherit the enclosing theme when omitted. The library does not read or store the selection.

```tsx
<MtoneProvider
  locale="en"
  tokens={{ "--mt-fg-text": "#24332c", "--mt-primary": "#446c52" }}
>
  <Button>Save</Button>
</MtoneProvider>
```

Tokens: `--mt-fg-text` component text, `--mt-text` opt-in application prose, `--mt-muted`, `--mt-bg`, `--mt-subtle`, `--mt-border`, `--mt-primary`, `--mt-hover`, `--mt-control-height-md`, `--mt-radius`, `--mt-focus`. Prefer tokens to override the look; className/style are available on documented component types. Arbitrary Tailwind class precedence is not guaranteed. No global Preflight or host heading reset. Overlay z-index ranges are 1200–1300; integrate with host layers accordingly. This is not Shadow DOM isolation.

### Shared theme accents (choose a color)

`MtoneAccent` includes nine keys, each backed by its matching CSS property.

| Key | CSS property |
| --- | --- |
| `neutral` | `--mt-accent-neutral` |
| `blue` | `--mt-accent-blue` |
| `green` | `--mt-accent-green` |
| `orange` | `--mt-accent-orange` |
| `red` | `--mt-accent-red` |
| `purple` | `--mt-accent-purple` |
| `teal` | `--mt-accent-teal` |
| `coral` | `--mt-accent-coral` |
| `magenta` | `--mt-accent-magenta` |

The palette follows light, dark, or system mode. Use a palette key when a prop
explicitly accepts an accent. In your CSS, reference the token directly, for
example `color: var(--mt-accent-teal)`. Override values within an application
scope, for example `<MtoneProvider tokens={{ "--mt-accent-teal": "#25686c" }}>`.

Coral uses `#D1634B` in light mode and `#FD8C73` in dark mode (including system
dark). Check contrast before using an accent as text. In preset-aware props
such as Tabs `indicatorColor`, `"coral"` resolves to the mtone accent. Use
`"#ff7f50"` for the standard CSS coral value.

### Semantic color roles (choose a purpose)

Set `--mt-selected-bg` and `--mt-selected-text` together for the shared selected
surface and foreground. Azure defaults to `#E9F2FF` with `#2561AD` in light mode
and `#24384F` with `#BCD9FF` in dark mode. Original keeps a neutral navigation
selection and uses `#E9EEF4` or `#293746` as a fallback for selected content.
The state of switches, checkboxes, radio buttons, and toggle buttons has separate
roles in `--mt-toggle-on-bg` and `--mt-toggle-on-ink`.

For existing applications, component-specific overrides such as
`--mt-select-surface`, `--mt-select-ink`, and `--mt-nav-selected` still work where
supported. Tree, Panel's side rail, and DataTable also accept their existing
`--mt-selected` override. See the [selection roles and swatches](THEMES.md).

Other independent roles include `--mt-focus` for keyboard focus, `--mt-alert-info-bg` and `--mt-alert-warning-bg` for feedback surfaces, `--mt-nav-current-indicator` for the current navigation rail, `--mt-calendar-today-ink` for Calendar's current date, and `--mt-drop-target-edge` for drag targets. A semantic override applies only to that role. For example:

```tsx
<MtoneProvider tokens={{
  "--mt-action-emphasis-bg": "#4a557d",
  "--mt-action-emphasis-hover-bg": "#3d496c",
}}>
  <Button variant="solid" tone="accent">Continue</Button>
</MtoneProvider>
```

Existing `--mt-blue`, `--mt-indicator`, and `--mt-accent-blue` overrides still apply where they applied before unless a new, more specific role override is present. Optional role overrides are inherited CSS properties, not a second palette with independent registered defaults. For a property that has not been overridden, its legacy value or literal fallback is resolved on the component. See the [role and fallback inventory](COLOR-TOKENS.md) for the mapping.

## Buttons and forms

### Button and ButtonGroup

| Purpose | Options and defaults |
| --- | --- |
| Choose appearance | `variant` supports `solid`, `outline` (default), `dashed`, `soft`, `ghost` and `link`. `tone` supports neutral (default), accent and danger. |
| Choose size | `small`, `normal`, and `large` are 26, 32, and 36px. The aliases `sm`, `md`, and `lg` work as well. A Button without an explicit size inherits ButtonGroup's size, including when used as a Popover.Menu trigger. Nested groups can set their own size. |
| Place text and icons | Put the label in children. `leftSection` and `rightSection` follow the logical direction in RTL. The older `icon` prop is the fallback when `leftSection` is omitted. Unspecified mtone Icon and Lucide sizes follow the Button tier at 14, 16, and 20px. |
| Provide feedback | `loading` disables the action, replaces leading content with a spinner, and retains the trailing slot. |
| Add a dropdown cue | `preset="dropdown"` adds a decorative 14px chevron. Provide `rightSection` to replace it or pass `null` to remove it. Use Popover.Menu for actual menu behavior. |

Use `iconOnly` for a square icon button and add an accessible name through
`aria-label` or `aria-labelledby`. Give a navigation link an `href`, even
when its visual appearance matches a Button with `variant="link"`. See the
[icon-only example](https://xingjianxu.github.io/mtone/#/components/Button?section=icon-only).

### Input and Form

- `Input`: native input attributes, native ref and `onChange(event)`, with `prefix`, `suffix`, `allowClear`, character counts and appearance options. `Input.Search`, `Input.Password`, `Input.TextArea` and `Input.OTP` are subcomponents; `SearchInput` and `Textarea` remain compatibility exports. See [Input family](#input-family).
- `Form`: native form props plus managed values and validation through `Form.useForm()`, `form`, `initialValues`, named `Form.Item` fields and `rules`. Use `onFinish` for valid values and `onFinishFailed` for validation errors; `onSubmit` remains available. See the installed declarations for the supported rule and trigger contracts.
- `Form.Item` associates a label and help text with one child. Named fields collect native `onChange` values by default, and use `onValueChange` automatically for Select, Input.OTP, Input.Number, DatePicker, TreeSelect and Cascader. Set `trigger`, `valuePropName` or `getValueFromEvent` to adapt another event or value shape. A managed submit preserves the selected type, including the number 0 and key 0. Native FormData follows each component's serialization rules. See the [combined field example](https://xingjianxu.github.io/mtone/#/components/Form?section=field-bindings).
- `Form.Item` enforces required validation when a rule, the item itself, or its child sets `required`. Explicit `required={false}` on the item overrides the child's flag. An explicit validation rule with `required: true` still applies.

## Input family

`Input` keeps native `value` / `defaultValue`, `onChange(event)`, form attributes and
an `HTMLInputElement` ref. `className` / `style` target that native input;
`wrapperClassName` targets its stable wrapper. `controlSize="sm" | "md" | "lg"`
controls appearance (default md, 32px); native `size` still means character
width. `variant` is `outlined` (default), `filled`, `borderless` or `underlined`;
`status` is `error` or `warning`. Focus uses mtone's thin light-blue treatment.

- `prefix` / `suffix` render adornments. `allowClear`, `clearLabel` and `onClear`
  configure clearing; controlled callers must accept the resulting change event.
- `showCount` displays a count; `countCharacters(text)` customizes counting only,
  not native `maxLength` enforcement.
- `Input.Search` adds a search icon, optional `searchButton`, `loading` and
  `onSearch(text)`. Enter submits outside IME composition; a search button also
  submits. It does not fetch results or install a global shortcut. Spotlight
  reuses this component.
- `Input.Password` adds `visible` / `defaultVisible` / `onVisibleChange` for the
  visibility toggle while retaining the native input contract.
- `Input.TextArea` keeps native textarea events and an `HTMLTextAreaElement` ref,
  plus appearance/count options and `autoSize` (boolean or `{ minRows?, maxRows? }`).
- `Input.Number` exposes the numeric stepper. Use `min`, `max`, and `step` for values;
  `minDigits` (default 2) sets the numeric area’s minimum width. Longer displayed
  values expand it; the width setting does not limit the value. Clearing yields `null`.
- `Input.OTP` uses a string `value` / `defaultValue`, `onValueChange(text)` and
  `onComplete(text)`, not a native change event. `length` defaults to 6 and is
  clamped to 1–32. It supports paste, arrows, Backspace/Delete, `mask`, `separator`,
  `controlSize`, `disabled`, `readOnly`, `name` / `form` and a ref to the first cell.
  Whitespace is removed; `inputMode` is only a keyboard hint, not digit validation.
  This component collects a code; it does not authenticate or verify it.

See [Input examples and full API](https://xingjianxu.github.io/mtone/#/components/Input).

## Selection

`Option = { value: string; label: ReactNode; disabled?: boolean }`.

- `Checkbox`, `Switch`: `checked`, `defaultChecked`, `onCheckedChange`, `label` or children, disabled; Checkbox also indeterminate.
- `RadioGroup`: options, value/defaultValue/onValueChange, label and form name. The default radio style is vertical; `variant="segmented"` shows compact buttons and defaults to horizontal. Override either with `orientation`.
- `Slider`: number value/defaultValue/onValueChange, min/max/step, label, disabled.
- `Input.Number` supports numeric values, `null` for a cleared field, and `min`, `max` and `step`. `id` targets the visible input. A named Form.Item collects the numeric value.
- `DatePicker`: mtone-styled calendar popup for single, range or multiple selection; date, ISO week, month, quarter, year or local minute precision. Values are date-only anchors or `YYYY-MM-DDTHH:mm` for minute precision. A native form reset restores the uncontrolled initial date and clears pending edits. Controlled dates follow the parent's value. See the component page for constraints, confirmation, presets and keyboard controls.


### Select modes and values

| Mode | Value | Use it when |
| --- | --- | --- |
| Single (default) | `string \| null` | Choose one existing option. |
| `mode="multiple"` | `string[]` | Choose several existing options using a searchable chip field. |
| `mode="tags"` | `string[]` | Choose existing options or create one custom value at a time. |

Give options unique string values and renderable labels. Add `disabled` or
`searchText` as needed. Options can be grouped as `{ label, options }`.
Matching considers `searchText`, the plain label, then the value. You can replace
the empty or no-results display with `emptyContent`. Use `renderOption(option)`
for row content and keep interactive controls outside each option. Selected
display, search, keyboard behavior, and disabled state continue to use the
option model.

### Select keyboard and form behavior

- **Search in the field** uses `searchable={true}` in single mode. Typing edits a draft. Use Enter on the highlighted option or click an option to commit. Escape, blur, and outside clicks restore the selected display. Enter in the search field does not submit the enclosing form. `placeholder` applies to the empty resting control and `searchPlaceholder` to editing.
- **Search in the popup** uses `searchable="popup"` in single mode. Focus moves into the popup search field on open. Escape restores focus to the trigger, and closing discards the draft query. `popupWidth` defaults to 320px within the viewport. `popupTitle` defaults to the label or a localized heading. A string `trigger` creates a dropdown Button. An element trigger needs to forward its ref and DOM props.
- **Tags** can be created with Enter or the accessible Create option. Input is trimmed. Existing values and exact labels resolve to the existing option and respect disabled options. Blank text, repeated values, IME confirmation, and blur do not add tags. A comma or a paste remains one value. Creating a tag updates the selection while leaving the options array intact.
- **Clearing** leaves the popup closed and returns single mode to `null`. Multiple and tags modes keep selected disabled values. On a built-in trigger, hover or keyboard focus gives the shared chevron slot to Clear when there is a removable selection. Touch exposes Clear without hover. A custom popup-search trigger uses a separate clear button.
- **Forms** support controlled and uncontrolled values, named submission, and managed Form.Item binding. A selected option with value `""` satisfies required checks. Clearing to `null` does not. Multiple values submit repeated entries, and a native reset restores the uncontrolled initial value.

### Select sizing

A single Select without search sizes to its longest option or placeholder,
plus the arrow and padding. It has no 160px minimum. Choosing or clearing an
option preserves the width. The trigger fits its container and uses ellipsis
for long content. Rich labels use static text when available, then
`searchText` or the option value for measurement.

For a full-width clearable Select, apply `width: 100%` to both the custom
trigger class and its wrapper. For example, target
`.mt-select-clearable:has(> .my-select)` and `.my-select`. See the
[intrinsic width](https://xingjianxu.github.io/mtone/#/components/Select?section=intrinsic-width)
and [popup search](https://xingjianxu.github.io/mtone/#/components/Select?section=popup-search)
examples.

### Selection icons

Standard Select triggers use a decorative 16px Lucide ChevronDown and
16px Check (1.5px stroke), keeping accessible labels unchanged. Checkbox uses
the same thin-line Check/Minus in a 12px icon to fit its 16px control. Native
table selection checkboxes and non-selection disclosure icons are unchanged.

## TreeSelect

`TreeSelect` accepts `items: TreeItem[]`, using the tree node shape
`{ id, label, children?, ... }` and stable unique string or finite-number IDs.
Provide `textValue` for searching non-text labels.

- Single selection: `value` / `defaultValue` is a key or `null`;
  `onValueChange(value, nodes)` reports selection. With `multiple`, values are
  key arrays and parent/child checkbox association is enabled by default.
- `checkStrictly` makes multiple selection independent. `showCheckedStrategy`
  (`all`, `parent`, `leaf`) changes displayed tags only; associated selection
  callbacks still return all checked keys. `maxTagCount` limits visible tags.
- `searchable`, `searchValue` / `defaultSearchValue` / `onSearchChange` and
  `filterNode(query, node)` configure search. Matches retain their ancestor path;
  checking while filtered still uses the full tree. Closing clears search.
- `expandedKeys`, defaults, `onExpand`, `loadData`, `loadedKeys`, `onLoad` and
  `onLoadError` reuse Tree's expansion/loading contracts. The application updates
  `items` with loaded children; the component does not fetch data itself.
- `open` / `defaultOpen` / `onOpenChange`, `allowClear`, `onClear`, `renderValue`,
  `titleRender`, `showLine`, `showIcon`, `virtual` and `height` configure interaction
  and rendering. The popup tree height defaults to 256px.
- `placement`, `dropdownWidth`, `prefix`, `size`, `status`, `disabled` and `readOnly`
  configure presentation. The ref targets the trigger button. Give it an accessible
  name with `aria-label` or `aria-labelledby`.
- `name` adds a hidden form field: one key for single selection, a JSON key array
  for multiple selection. Disabled fields are not submitted. Unknown selected keys
  remain retained, but the callback's `nodes` includes only currently known nodes.

See [TreeSelect examples and full API](https://xingjianxu.github.io/mtone/#/components/TreeSelect).

## Questionnaire

`Questionnaire` receives an ordered `items` array. Every item has a unique, stable `id`, a `title`, and optional `description` and `required`. Item types are `single` and `multiple` (both take unique-value `choices`) or `text` (freeform). Single-choice items can add `other: { label?, placeholder? }` as an exclusive text answer.

Pass `defaultAnswers` for initial drafts or `answers` and `onAnswersChange` for controlled drafts. Answers are keyed by item id and use tagged shapes: `{type:"choice",value}`, `{type:"choices",values}`, or `{type:"text",value}`. Back preserves drafts. Explicit Skip clears that optional item's draft and omits it from submission. Unanswered optional items are also omitted; text is trimmed and choices are validated and ordered on submit.

`onSubmit` accepts synchronous or asynchronous handling. Pending submission locks the controls; a rejection allows retry. Success shows a completion message; remount with a new React key to start another questionnaire. The component does not create a native form or persist, transmit, or branch answers itself. `submitLabel` sets the final action's label.

## MentionInput

`MentionInput` adds plain-text mention completion with mtone styling.
Use the name exported by the version you installed. The live website follows master and can be ahead of npm;
check the declarations shipped in your installed package.

```tsx
const [value, setValue] = useState("");
<MentionInput aria-label="评论" value={value} onChange={setValue}
  options={[{ value: "alice", label: "Alice" }, { value: "bob", label: "Bob" }]}
  allowClear autoSize={{ minRows: 2, maxRows: 5 }} />
```

- `value` / `defaultValue` are strings; `onChange(text)` is **not** a native change event. `onSelect(option, prefix)` reports candidate selection. Native textarea attributes and focus/blur events remain available. `ref` exposes `nativeElement`, `focus(options?)` and `blur()`.
- `options` contains `{ value, label?, key?, disabled?, className?, style? }`. `value` is inserted; `label` is display-only. The default filter matches `value` case-insensitively. Supply `filterOption(query, option)` or `false` for externally filtered options.
- `prefix` defaults to `"@"` and accepts strings or arrays, including multi-character prefixes. A trigger must follow the start of text, whitespace or `split` (default one space); email interiors do not activate it. Default searches stop at whitespace or split. `validateSearch(query, split)` replaces that validation. `split` is appended after selection only if not already present immediately after the caret.
- `onSearch(query, prefix)` lets the application replace `options`. Applications own fetching, debounce, errors and stale-response cancellation. Use `loading` to block selection during a pending search, and `notFoundContent` for an empty state. The documentation's async demo is a local simulation and uses a generation check plus cleanup to reject outdated results.
- `size` uses mtone's `"sm" | "md" | "lg"` (default md); `status` is `"error" | "warning"`. `autoSize` accepts a boolean or `{ minRows?, maxRows? }`; default false, `rows` defaults to 3. `allowClear` accepts a boolean or `{ clearIcon?, label?, tabIndex? }`; clearing also invokes `onClear`.
- Inserting an option that would exceed native `maxLength` does nothing; the option is never partially inserted.
- Suggestions follow the caret. `placement="top" | "bottom"` sets a preference, with viewport-aware flipping. `getPopupContainer()` overrides the default body portal; avoid transformed fixed-position containing blocks. `popupRender(menu)` should retain the supplied menu and its accessibility semantics. `onPopupScroll` supports application-managed pagination, not built-in virtualization.
- `className/style` target the root. `classNames/styles` are static objects keyed by `root`, `textarea`, `popup`, `option`, `clear`. Provider locale, color theme and tokens are retained in the portal.

Arrows move through enabled options; Enter selects; Escape closes; Tab closes and
moves focus normally. Composition keys are left to the IME. Native Home/End,
selection and editing semantics are preserved. The component remains plain text:
selection replaces only the trigger/query before the caret and retains text after
it. It does not render immutable mention chips or validate whether a person exists.

`getMentions(text, { prefix?, split? })` is a **standalone exported helper**, returning
`{ prefix, value }[]`. It applies boundary/whitespace splitting, not custom search
validation or membership checks. Values containing spaces need an application-specific
parsing strategy. Bind `MentionInput` directly to `Form.Item` using its string change
contract; enforce membership and authorization on your server.

Use `options` for suggestions and MtoneProvider for theme configuration.
`MentionInput.Option` children, variants, function-style semantic customization and
virtual suggestions are not supported. See the component catalog for the full
current declaration-backed API.

## Upload

```tsx
<Upload
  accept=".pdf,image/*"
  maxSize={10 * 1024 * 1024}
  upload={async (file, { signal, onProgress }) => {
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/your-upload-api", {
      method: "POST",
      body,
      signal,
    });
    if (!response.ok) throw new Error("Upload failed");
    onProgress(100);
  }}
/>
```

- **Adapter** receives the file, an abort signal, and `onProgress(percentage)` from 0 to 100. The application owns the endpoint, credentials, and persistence.
- **Selection** supports clicking or dropping files. Use `accept`, `maxSize` (bytes), `multiple`, `disabled`, and `onChange(files)`. Enforce the rules again on the server.
- **Cancellation and retries** abort earlier work. A stale result cannot overwrite the state from a newer attempt.

The [Upload demo](https://xingjianxu.github.io/mtone/#/components/Upload) uses a
simulated adapter.

## Navigation

Choose AppLayout or AdminLayout for an application shell. Use PageLayout for
one title, content area, and optional local sidebar. Use ScrollLayout to keep
its header and footer visible while the content scrolls. These layouts provide
structure for app-owned routing and navigation.

- [Container](https://xingjianxu.github.io/mtone/#/components/Container): centered content wrapper. Shared cap presets are `sm` (720px), `md` (960px, the Container default), `lg` (1200px), and `xl` (1440px). Pass a positive pixel number, CSS size, or `"none"` for fluid width. `paddingInline` defaults to 16px per side and counts toward the width cap.
### PageLayout

Provide `title` and body children. Set `headingLevel` to change the heading
from its default level of 1. Optional heading content includes `icon`,
`subtitle`, `actions`, `description`, and `extra`. `topbar` renders a page bar
above the heading and follows its span. Supply a complete `Tabs` instance in
`tabs` if the tabs should render their own panels.

| Property | Default | Effect |
| --- | --- | --- |
| `bordered` | `true` | Adds shared 1px seams. Set `false` for an unframed layout. |
| `sidebarPosition` | `"left"` | Place the optional sidebar at the physical left or right side. |
| `headerSpan` | `"full"` | The top bar, heading, and tabs span both columns. `"header"` spans the heading and top bar only. `"main"` keeps all three in the main column. |
| `maxWidth` | Full width | Constrain both columns with a shared width preset or positive pixel value. |

A PageLayout with a sidebar uses two columns from 640px of available width.
The sidebar starts at 240px, capped at half the layout width. Override it
with `--mt-page-layout-sidebar-width`. At narrower widths, the sidebar
stacks before or after the main column. Compose a page-local Sidebar
through the `sidebar` prop. PageLayout leaves navigation and tab state to the app.
See the [PageLayout examples](https://xingjianxu.github.io/mtone/#/components/PageLayout).

### Toolbars and application navigation

- [Toolbar](https://xingjianxu.github.io/mtone/#/components/Toolbar) is a standalone layout for consumer controls, with optional `search`, `start`, and `end` ReactNode slots. `background="gray"` is the theme-aware default; `background="white"` uses the regular surface. It responds to its container: the search can take a full first row, while actions wrap and remain aligned to the logical end. Set an accessible name to get a labeled group; native Tab order stays search, start, end. Pass div props and a div ref, and use slots instead of `children`. Toolbar owns neither query nor actions. Use it standalone or pass it to the `toolbar` slot of DataTable or DataList for a shared outer frame. Gray toolbars default to `controlStyle="borderless"`: standalone buttons and Select controls have no resting border and receive a gray hover fill. Set `controlStyle="default"` to keep standard controls on gray; a white toolbar always uses standard controls. ButtonGroup, keyboard focus, and control behavior remain unchanged. See the [gray borderless controls example](https://xingjianxu.github.io/mtone/#/components/Toolbar?section=borderless-controls).
- AdminLayout: application shell; compose `AdminLayout.Sider`, `AdminLayout.Header`, `AdminLayout.Content`, and optional `AdminLayout.Footer`. The root `notice?: ReactNode` slot spans the shell above the sidebar and main column; keep the shell mounted for cross-route notices. This replaces `Layout` starting with 0.6.0, without a compatibility alias.
- `AdminLayout.HeaderActions`: render from a route or page beneath the same AdminLayout as its single Header. On the client, `placement="left"` follows the breadcrumb, status, and other leading content; `"center"` follows the native center and the whole group is centered; `"right"` (default) precedes the existing `Header.extra` (global actions). Its content unmounts with the page; if routes stay mounted, render the component conditionally for the active route. Nested layouts use their own Header only. Buttons inside default to `sm` unless explicitly sized; `extra` and other buttons keep their current defaults. Use a compact, single-row Toolbar and let the app choose which secondary actions to put in an overflow menu on narrow layouts.
- `Sidebar` accepts optional `tabs: SidebarTabsOptions`. The readonly `items` list contains unique `value`, renderable `label` and `content`, plus optional `disabled` and `icon`. Use `label` and `value` / `defaultValue` / `onValueChange` at the tab-group level. A nonempty list provides the sidebar content. Within a bounded-height sidebar, only the active panel's navigation scrolls. A compact line tab uses a 32px row and an underline. NavItem uses the active theme's selection surface. Collapsing hides the tab strip and preserves icon navigation. Expanding restores the selected tab, and visited panels stay mounted. For routing, pass links or app-owned navigation state within each panel. `AdminLayout.Sider` forwards `tabs`. Pass a `Sidebar` instance to `PageLayout.sidebar` for page-local navigation. See the [Sidebar tabs examples](https://xingjianxu.github.io/mtone/#/components/Sidebar?section=tabs).
- Sidebar, NavGroup(label), NavItem(active, icon, optional href and actions): layout and navigation. NavItem is a button by default; an href renders a native anchor with corresponding props and ref. Native anchor navigation is unchanged. Pass one or more `{ content, visibility? }` descriptors for independent trailing actions. Visibility can be `always` (default), `hover` (also keyboard focus or touch-only), or `active`. The collapsed icon rail hides actions; the full rows in a submenu popup retain them.
- `AdminLayout` and `PageLayout` support opt-in `sidebarResize={true}` or
  `sidebarResize={{ defaultWidth, minWidth, maxWidth }}` (sizes in pixels,
  defaults 240/160/480; AdminLayout uses its Sider's `width` if no default is
  specified). A SplitterLayout separator supports pointer and keyboard resizing.
  The AdminLayout option requires one direct Sider, optionally in a Fragment.
  For PageLayout, use a direct Sidebar to sync with its collapse toggle; a
  custom sidebar slot can still resize. A collapsed sidebar hides the divider
  and restores its last expanded width on reopen. Below 640px of available
  layout width the divider hides and PageLayout keeps its existing stack order.
  Standalone Sidebar does not add resize props; compose it inside a
  [SplitterLayout.Panel](https://xingjianxu.github.io/mtone/#/components/Sidebar?section=resize).
- NavSubmenu: a navigation branch with required `label` and NavItem children, optional `icon`, `disabled` and `boldWhenChildActive` (defaults to false; enables parent label weight 500 when a child is active), and `defaultExpanded` / `expanded` / `onExpandedChange` for inline disclosure. A collapsed Sidebar or AdminLayout.Sider opens a side popup; set active leaf state on NavItem.
- Breadcrumb: items `{label,href?}`; final item is current page.
- Tree (set `directory` for file and folder behavior): legacy items `{id,label,children?,disabled?,icon?}`, value/defaultValue/onValueChange and expanded/defaultExpanded/onExpandedChange remain supported. New `treeData`, `selectedKeys` / `onSelect`, checkboxes with associated/strict checking, `loadData`, `draggable` / `onDrop`, virtual scrolling and ref navigation are available. Dragging reports intent; the application must update its data. Use stable unique string or finite-number keys. See [Tree reference](https://xingjianxu.github.io/mtone/#/components/Tree), installed declarations and [0.4.0 migration notes](MIGRATION.md).
- Tabs: items `{value,label,content,disabled?}`, value/defaultValue/onValueChange. Also supports line/card/editable-card/attached variants, placement, sizes, overflow navigation, add/remove callbacks and panel lifecycle controls. The tab item outer height including borders is 28px for `size="sm"`, 32px for `"md"` (default), and 36px for `"lg"` across variants and placements. The older `small`, `medium`, and `large` values retain their 32px height and original typography. The default inter-item gap is 6px for line and 4px for both card variants; explicit `gap` overrides the default. Line labels have 6px inline margins. Selected card and editable-card labels retain their background on hover. `indicatorColor` styles only the selected line indicator, using an accent preset or a CSS color (including a CSS variable); it defaults to `currentColor` and does not recolor the list divider, text, or cards. The application owns item changes; see [Tabs reference](https://xingjianxu.github.io/mtone/#/components/Tabs).
- Pagination: total, pageSize (default10), **controlled** page/onPageChange.
- `TableOfContents` discovers headings by default. Supply ordered `items` to use explicit IDs and levels, `listStyle="nested"` for semantic hierarchy, and `getHref` for native links to app routes instead of built-in scrolling. The optional `collapseBelow` breakpoint creates one responsive native disclosure; normal activation closes it on narrow screens and modified links stay native. Set a measured `offset`, `fallbackActiveId` or `highlightLastAtEnd` to adjust scroll tracking; page routing and same-route focus remain application concerns.

## SplitterLayout

`bordered` (default `false`) draws a 1px theme-colored border around the
outer edge of the SplitterLayout. It does not add borders to individual panels or
change the drag separator. Enable it for a standalone SplitterLayout, and leave
it off when the surrounding layout already supplies an outer border.

## Panel

Use `Panel` for IDE-style work areas. Pass `items` (tab value, label, content, optional
icon and disabled flag), `label` to name the tab strip, and `actions` for header
controls. `value` / `defaultValue` and `collapsed` / `defaultCollapsed` allow
controlled or independent tab selection and disclosure. A collapsed Panel keeps
the tab bar and all visited content mounted but hides the tab bodies.

By default, activating the selected tab of an expanded Panel collapses it.
Activating any enabled tab while collapsed opens the Panel on that tab.
Click, Enter, and Space activate tabs; arrow keys only move focus.
Set `collapseOnTabClick={false}` for selection-only tab activation. The disclosure
button still works. In controlled mode handle `onCollapsedChange` to accept the
requested disclosure state.

Use SplitterLayout to dock on any edge: vertical orientation for top/bottom and horizontal
for left/right. Docking does not set the internal tab position. The [IDE example](https://xingjianxu.github.io/mtone/#/components/Panel?section=ide)
retains enough space for the side header when collapsed and restores the previous pane size on expansion.

Set `tabPlacement` to `"top"` (default), `"bottom"`, `"left"`, or `"right"`.
Side values are physical even in RTL; use Up/Down to move between their tabs.
With a plain text label and icon, the rail shows the icon and retains the
accessible name and native title. Tabs without icons keep a visible text label.
The collapse and action controls move with the tab bar regardless of placement.
The shared `size` presets set tab height to 28px (`sm`), 32px (`md`, default),
or 36px (`lg`), without resizing an external SplitterLayout pane.

## Tree

Use `<Sidebar><Tree … /></Sidebar>` for a document navigator. Pass
`selectedKeys` and `onSelect` to track the current document. With
`directory expandAction={false}`, selecting a row does not expand it; use
the switcher or the Right Arrow key to expand, and Left Arrow to collapse.

- `indent` sets per-level spacing in pixels (default 20) and keeps guide lines aligned.
  `endContent(info)` shows a count or short status at the logical end of the
  row, separately from the ellipsized title.
- `actions(info)` renders a `TreeAction`, an array, or no actions for an
  enabled node. Set each action's `content` to a compact, accessibly named
  button or menu trigger and use `visibility: "hover"` (default; row hover or
  keyboard focus, always available on touch-only devices), `"always"`, or
  `"active"` (selected rows). Visible actions follow passive `endContent`;
  hidden hover actions take no width. Actions do not select, expand or drag the node.
  See the [node actions example](https://xingjianxu.github.io/mtone/#/components/Tree?section=node-actions).
- `labelMarquee` defaults to true for both text and inline JSX from `label` or
  `titleRender` and can be disabled on the tree or an individual node. A fitting
  title stays still. Overflowing text loops seamlessly on hover. Overflowing
  JSX uses one track that returns after reaching the end, and the trailing
  actions stay fixed. Embedded links and buttons remain independently usable.
- `gap` sets the space between adjacent rows in pixels (default 2). Use
  `gap={0}` to remove that space or a finite, nonnegative decimal for a custom
  gap. Invalid values fall back to 2. Normal and virtual rows share this
  spacing; `itemHeight` does not include the gap.
- `itemHeight` sets the actual row height in all modes, including ordinary
  trees and scroll containers with `virtual={false}`. It defaults to 32px;
  positive values below 24px are clamped to 24px, and invalid values fall back
  to 32px. Size custom row content for the resulting fixed height.
- Set `icon` on an individual `TreeItem` or `TreeNode` to override the tree-wide
  icon. A per-node callback receives the normalized item. Use `isLeaf: true`
  for terminal documents.
- `loadData(node)` may request children, but the application must update
  `items` or `treeData` immutably rather than returning them as a Promise
  result. Use `defaultLoadedKeys` for preloaded folders and `onLoad` /
  `onLoadError` to report completion or failure. A failed uncontrolled branch
  can retry through another expansion.

See the [document navigation example](https://xingjianxu.github.io/mtone/#/components/Tree?section=document-navigation).

## Content and status

- Card, Text(muted), Divider and ListItem: styled semantic wrappers. Use [List](#list) for native items and [DataList](#datalist) for data-driven rows.
- DocumentList: items `{id,title,description?,updatedAt?,icon?,onClick?}`. DocumentCard accepts one item.
- `Tag` (`TagProps`): `filled`, `solid`, or `outlined` appearance, with `sm`, `md`, and `lg` sizes. Use `Tag closable onClose={remove}` for applied conditions; keep filter state in the application. Use `TagToggleGroup` to select from visible options.
- Status: tone, children. Avatar: name, src, size; falls back to initials on image error. AvatarGroup: items, max.
- `Progress`: line, circle or dashboard progress, status, success segments, steps and custom information; see [Progress](#progress). PropertyList and PropertyItem(label): definition-list display.
- Alert: tone info/success/warning/error, title, children, onClose.
- Empty(title,description,action), Skeleton(native div props), Spinner(label).

## HoverMarquee

Use `<HoverMarquee>` for a non-interactive, single-line label in a constrained
container. Fitting labels stay still. Overflowed text is ellipsized until hovered
or focused, then pans to the logical end, pauses, and glides across a short gap
into the next repetition without jumping. The visual repetition is inert and
hidden from assistive technology. Leaving hover and focus restores the ellipsis.

For interactive inline JSX, set `mode="single"`. The original track pans to
the end, pauses and glides back; no copy is made. Keyboard-focused controls
stay stationary and can scroll into view. Reduced-motion and no-hover devices
support manual horizontal scrolling. The component accepts native span
attributes and a ref to its outer span.

## Typography.Code

Use `<Typography.Code>` inline or `<Typography.Code block>` for a semantic preformatted block.
Set `language="tsx"`, `"python"`, or any language or alias bundled with the pinned
Shiki version (for example `py`, `rs`, or `yml`) to highlight a string child. A
runtime string works; IDs are trimmed and compared case-insensitively. The engine
and required grammars load on demand from the application's build assets, not
from the Shiki site or a third-party CDN. Deploy the emitted assets with your
app, using its configured asset base. SSR, the initial client view, unsupported
languages, and loading failures all retain plain text. Inline code and element
children keep their previous rendering. Colors follow the current light, dark, or
system mtone theme without changing the underlying code text.
See [Code examples](https://xingjianxu.github.io/mtone/#/components/Typography?section=Code).

## List

`List` wraps a native `ul`; `as="ol"` renders an ordered list. Native attributes
(including `start`, `reversed` and `type` for an ordered list) and DOM refs
are forwarded. `ListItem` wraps a native `li` and supports its native
`value` attribute. Put text, links, icons or other elements directly in the
item. Set `gap={8}` for an 8px block-axis space between adjacent direct items
(`ListItem` or native `li`). CSS lengths and variables are also supported,
for example `gap="0.5rem"`. The default is unchanged; the prop adds no space
before the first item or after the last and does not set the gap of nested lists.
No data rendering, scrolling, sorting or loading state is added.

See [List examples and full API](https://xingjianxu.github.io/mtone/#/components/List).

## DataList

`DataList<T>` owns record presentation with a semantic list viewport. Provide `items: readonly T[]`, stable unique
`getKey(item): string | number`, and `renderItem(item, index)` (content only, not
a `ListItem` or `li`; the index is zero-based within the current page). Use
`getLabel(item)` for readable selection and disclosure names; it defaults to
the key as a string. Numeric keys must be finite. The root accepts section attributes such as `aria-label`,
`className` and `style`. The optional `toolbar` slot accepts a ReactNode
that shares the outer frame with the rows and pagination. DataList does not
create a toolbar by default. Compose the toolbar with `Toolbar.search`,
`Toolbar.start` and `Toolbar.end`; choose a background explicitly for a gray
surface, for example.

- `height` sets a scroll viewport; `contentWidth` allows horizontal scrolling.
  `virtual` requires a numeric `height` and uses measured row heights.
  `estimatedItemHeight` (36), `estimatedGroupHeight` (30) and `overscan` (3) tune
  its estimates. Use `groupBy(item)`, `renderGroup(key, items)` and optionally
  `stickyGroups` for the currently displayed records.
- A `DataListHandle` ref exposes the viewport `element` (native `ul`) and
  `scrollTo(target)`: pass a number, `{ top?, left? }`, or an object with
  `key`, current-page `index` or `group` plus optional `align` and `offset`.
  Use `onViewportScroll` to observe scrolling.
- `onEndReached` works with a height and `endThreshold` (80px by default).
  The application fetches more data and sets `loading`, `loadingContent`
  and `empty`; the library does not request or persist records.
- For controlled drag sorting, add `DataList.SortHandle` in each sortable
  row with `onReorder(fromIndex, toIndex)`. Both refer to the supplied
  `items` array, not the filtered or paginated slice. Only contiguous
  enabled handles in the same group can swap; virtual rows do not drag.
  Provide separate keyboard move controls for accessibility.

- `search` configures the query. Use `value` with `onChange` for controlled
  search or `defaultValue` for the initial query. The local `match(item, query)`
  predicate receives a trimmed query. Without `match`, DataList does not
  filter records by query. Render `DataList.Search` inside the toolbar slot to
  connect an input to this configuration; set its optional `placeholder` and
  `label` there. The defaults follow the locale (English: “Search…” and
  “Search list”). Use `filter(item)` for additional local filtering, and place
  the matching controls in your Toolbar.
- `pagination` is optional. Local mode applies search and filters before paging;
  `page`/`defaultPage`, `pageSize` (default 10) and `onPageChange` configure it.
  Local results clamp to the available page range. Editing the search requests
  page 1. For `mode: "remote"`, supply controlled `page`, `pageSize`, `total`,
  `onPageChange` and the current page of `items`. DataList neither slices nor
  filters those items. The application resets the page when external filters
  change.
- `selection` enables row checkboxes. Use `selectedKeys`/`defaultSelectedKeys`,
  `onChange` and `getDisabled(item)` to configure selection across pages.
  Render `DataList.Selection` inside the toolbar slot for current-page
  select-all, an announcement of the selected count, and clear across pages.
  Its optional render-function children receive
  `DataListBatchContext` (`{ selectedKeys, clearSelection }`) when keys are
  selected, for example to add a batch-action button.
  Both DataList toolbar helpers render nothing outside the current toolbar
  or without their matching configuration.
- `expansion` requires `renderDetail(item)` and optionally accepts
  `expandedKeys`/`defaultExpandedKeys`, `onChange` and `isExpandable(item)`.
  `renderActions(item)` provides row-level controls; neither they nor the
  disclosure button implicitly select the row.
- `loading` and `empty` customize states. For remote mode, the application owns
  fetching, cancellation and error handling. This version has no built-in grid,
  editing or virtualization.

See [local and remote examples](https://xingjianxu.github.io/mtone/#/components/DataList).

## Table

[Table](https://xingjianxu.github.io/mtone/#/components/Table) is a styled native `<table>` with no wrapper. Supply semantic children such as `caption`, `thead`, `tbody`, `tfoot`, `tr`, `th`, and `td`. `TableProps` extends native table attributes, and its ref is an `HTMLTableElement`. Three independent flags default to `false`: `bordered` adds the frame and cell grid, `striped` alternates the body row background, and `highlightOnHover` highlights a body row under the pointer. Default styling keeps subtle row dividers.

```tsx
<Table striped>
  <caption>本周项目</caption>
  <thead><tr><th scope="col">项目</th><th scope="col">进度</th></tr></thead>
  <tbody><tr><th scope="row">组件文档整理</th><td>进行中</td></tr></tbody>
</Table>
```

Table does not accept a data source or column configuration and does not implement sorting, filtering, selection, or pagination. Use [DataTable](https://xingjianxu.github.io/mtone/#/components/DataTable) for those behaviors.

## DataTable

### Version scope

Current source exposes the advanced data-driven table as `DataTable`. Its features were previously exported as `Table` (the advanced API dates to 0.3.0 under that name). The [live documentation](https://xingjianxu.github.io/mtone/#/components/DataTable) follows `master` and may be newer than npm. Check your installed declarations and the [migration notes](MIGRATION.md#split-native-table-and-datatable) before changing imports.

For search, filtering or export, compose [a Toolbar in the DataTable frame](https://xingjianxu.github.io/mtone/#/components/DataTable?section=toolbar) with `toolbar={<Toolbar … />}`. The toolbar appears above the table’s scroll area and can coexist with `title`; keep the query, filters and actions in the application. An external Toolbar remains supported when a separate surface is intentional.

### Basic usage (legacy API retained)

```tsx
<DataTable
  data={rows}
  rowKey="id"
  selectable
  columns={[
    {
      key: "title",
      title: "标题",
      dataIndex: "title",
      sortable: true,
      filterable: true,
    },
    {
      key: "status",
      title: "状态",
      dataIndex: "status",
      render: (value) => <Tag>{String(value)}</Tag>,
    },
  ]}
  pagination={{ pageSize: 10 }}
/>
```

### DataTable API

- **Data and columns:** use `dataSource` (takes precedence) or legacy `data`, and `columns` or `DataTable.Column` / `DataTable.ColumnGroup` children. `rowKey` defaults to `"key"`; provide stable, unique string or number keys. Columns support nested `dataIndex` paths, grouped `children`, `render`, width/alignment, `hidden`, `responsive`, `ellipsis`, `fixed`, `onCell`, `onHeaderCell` and `shouldCellUpdate`. `column` supplies shared column defaults. Use `onCell` to supply `rowSpan` / `colSpan` for merged cells.
- **Sorting:** legacy `sortable` retains its simple behavior. `sorter` accepts a comparator or `{ compare, multiple }` for prioritized multi-column sorting. `sorter={true}` reports sorting intent rather than applying a local comparator. Use `sortOrder` / `defaultSortOrder` (`"ascend"`, `"descend"`, or `null`), `sortDirections`, `sortIcon` and `showSorterTooltip` for configuration.
- **Filtering:** legacy `filterable` provides case-insensitive text containment. Modern column `filters` and `onFilter` support menu/tree options, search, multiple selection, controlled `filteredValue`, defaults and reset behavior. `filterDropdown` can render a custom panel using `selectedKeys`, `setSelectedKeys`, `confirm`, `clearFilters` and `close`.
- **Selection:** legacy `selectable`, `selectedKeys` and `onSelectionChange` remain supported. `rowSelection` adds checkbox/radio selection, controlled/default keys, disabled rows, `checkStrictly={false}` tree association, `preserveSelectedRowKeys`, custom cells, callbacks and bulk actions. The default selection track stays compact on wide tables (32px for a standard checkbox or radio, 56px with the batch-action menu). Set `rowSelection.columnWidth` for wider custom headers or cells. Bulk actions use mtone's `Popover.Menu`, not a value-holding Select. The application remains responsible for deciding when retained keys should be removed.
- **Pagination and remote data:** pagination is disabled by default. `pagination` supports controlled `page`/`current`, defaults, page size choices, quick jumping, totals, placement and callbacks. `manual` delegates sorting, filtering and paging to the application and does not reprocess supplied rows; supply the server total and controlled page.
- **Tree and expansion:** `expandable` configures tree children, controlled/default expanded keys, detail rows, custom icons and expansion callbacks. Render another DataTable in expanded content for nested tables.
- **Layout:** `scroll`, `sticky`, fixed columns, grouped headers, `size`, `bordered`, `showHeader`, `tableLayout`, row properties and custom `components` support richer layouts. `title`, `footer` and `summary` receive the current data; use `DataTable.Summary.Row` and `DataTable.Summary.Cell` for summary rows.
- **Virtualization:** enable `virtual`, preferably with numeric `scroll.x` and `scroll.y`. Defaults are a 1000×400 virtual viewport and `virtualItemHeight={38}`. The ref exposes `nativeElement` and `scrollTo` for row/index/offset positioning. Use `<DataTable.Summary fixed>` for summary rows with virtual scrolling; non-fixed summaries are not rendered by the virtual body. Validate complex combinations and custom body components in the target application.
- **Presentation:** `loading` accepts a boolean or `{ spinning?, tip?, delay?, indicator? }`. Use `empty`, `locale`, `classNames` and `styles` for empty-state content, text and semantic styling.

### Events and compatibility

The legacy `onChange(state)` remains unchanged: it receives `{ sort, filters, page, pageSize }`, with legacy sort directions `"asc"` / `"desc"`. Explicit `sort={null}` clears the controlled legacy sort. Use `onTableChange(pagination, filters, sorter, extra)` for modern array-valued filters, single/multiple sorter results and `extra.action` (`"paginate"`, `"sort"`, `"filter"`). Do not assign a four-argument handler to the legacy single-argument `onChange` prop.

`filterDropdownProps` supports only `open`, `onOpenChange`, `className` and `style`; sorter tooltip options support `title` and `target`; loading supports the fields listed above. Other popup, tooltip or loading-indicator props are not forwarded. Editing and row/column dragging are application compositions demonstrated in the live documentation, not automatic persistence or a spreadsheet engine. Column-width resizing is not built in. Exact current types are in `packages/mtone/src/table-types.ts` and the built declarations; use your installed package's declarations for a released version.

## FileManager

提供嵌入式目录浏览和文件操作。传入扁平的 `entries: FileManagerEntry[]`，根目录下的 `parentId` 为 `null`。默认使用目录树和列表；宽布局的文件列表无独立外框，铺满列表区域，保留表头和行分隔线。切换网格不丢失当前选择。查询仅匹配当前目录的名称，切换目录或修改查询会清除选择。容器较窄时将目录和预览放入抽屉。异步加载时，`defaultFolderId` 会在对应目录及其祖先到齐后生效；主动导航会覆盖该初始值。

只读使用无需提供操作回调。可按需连接 `onCreateFolder`、`onRename`、`onMove`、`onDownload`、`onDelete` 和 `onUpload`。回调完成后由应用更新条目，不内置文件存储、权限或网络请求。服务端仍需验证目录、权限与文件大小及类型。上传对话框关闭会取消未完成上传，适配器通过 `signal` 响应取消。通过 `renderPreview` 和 `renderThumbnail` 自定义文件内容。

示例：[FileManager 文档](https://xingjianxu.github.io/mtone/#/components/FileManager)。

## Calendar

`Calendar` displays a month/date grid or a year/month grid using mtone styles.
It is a date-display component, separate from the popup `DatePicker`.
All date values are ISO `YYYY-MM-DD` **strings**, not Dayjs or Date instances.
Supported years are `0001`–`9999`; year `0000` is invalid. Grid cells overflowing
these endpoints are empty.

```tsx
const [date, setDate] = useState("2026-11-16");
<Calendar value={date} onChange={setDate} showWeek
  cellRender={(current, info) =>
    info.type === "date" && current === "2026-11-16" ? "Release planning" : null}
/>
<Calendar fullscreen={false} defaultValue="2026-11-16"
  validRange={["2026-11-05", "2026-12-20"]} />
```

```tsx
const [range, setRange] = useState<CalendarRange | null>(null);
<Calendar selectionMode="range" defaultPanelDate="2026-11-16"
  value={range} onValueChange={setRange} />
```

- `selectionMode` defaults to `single`. With `range`, choose two dates to
  commit an inclusive `CalendarRange` (ordered `[start, end]`); `null` is empty.
  The endpoints may be picked in either order, across months, or on the same day.
  A range cannot cross disabled dates. Escape cancels an unfinished selection.
  `defaultPanelDate` sets the initial view in range mode without choosing a date.
- `value` / `defaultValue`, `onChange` / `onValueChange`: controlled/uncontrolled selection.
  In range mode the change callbacks fire only when a complete range changes;
  `onSelect` emits each accepted date click, not navigation.
- `mode` / `defaultMode`: `month` (dates) or `year` (months); selecting a month
  keeps year mode in single selection and opens the chosen month in range selection.
  Browsing does not change the committed range.
- `onPanelChange(date, mode)` and `onSelect(date, { source })`: panel and selection notifications.
- `validRange` is inclusive; `disabledDate(date)` blocks individual dates; `disabled` blocks interaction.
- `fullscreen` defaults to true; false is compact card layout, not a browser full-screen operation.
- `locale` is `zh` or `en`, defaulting to `MtoneProvider`; `weekStartsOn` overrides week start (Chinese Monday, English Sunday), `showWeek` displays the ISO week number of each row’s Thursday.
- `cellRender(date, info)` appends content; `fullCellRender(date, info)` replaces the internal content while preserving the accessible cell button. Do not nest interactive controls inside either render result.
- `headerRender({ value, type, onChange, onTypeChange })` replaces the default Select/Button header.
- Exported types: `CalendarProps`, `CalendarRange`, `CalendarMode`, `CalendarSelectInfo`, `CalendarCellInfo`, `CalendarHeaderInfo`, `CalendarSemanticSlot`.
- Invalid `value` / `defaultValue` or an invalid/reversed `validRange` throws `RangeError`. Initial defaults are clamped to range. Custom-header changes clamp valid dates to range, then check `disabledDate`; malformed strings are ignored.
- Both change callbacks run when supplied, only on actual value changes. Controlled callers must update `value` to accept a selection; refusing it preserves the selected date and panel, while keyboard focus navigation remains independent.
- Default-header navigation uses the first enabled day in the target month when its corresponding date is disabled. If no day is available, the value does not change.
- `classNames` and `styles` accept objects for `root`, `header`, `body`, `cell`.
- Direction keys, Home/End and Page Up/Down move focus; Shift + Page Up/Down moves by year. Enter/Space selects; Tab leaves the grid normally. Keyboard navigation skips disabled dates/months in its target direction, bounded to 366 probes; if no enabled cell is found, focus stays put.

The supported API does not include Dayjs values or locale objects,
legacy date/month render callbacks, lunar conversion, time selection or event drag-and-drop.
Use render callbacks for calculated lunar labels or event text and show interactive details outside
the calendar. No network request or data persistence is performed. Available starting in 0.4.0.

## Progress

`value` is normalized to 0–100. `type` is `line` (default), `circle` or `dashboard`;
`status` is `normal`, `active`, `success` or `exception`. `label` supplies the
accessible label. `showInfo` defaults to false; enable it to display the percentage
or `format(value, successValue)` result.

- `size` accepts `small`, `medium` (default) or a number: numeric size means line
  height or circular diameter in pixels. `strokeWidth` overrides thickness;
  `strokeLinecap` is `round`, `butt` or `square`.
- `color` accepts a CSS color or `{ from, to }` gradient; `trackColor` changes the
  track. `success={{ value, color? }}` adds a completed segment capped at `value`.
- `steps` accepts a count or `{ count, gap? }`. Dashboard `gapDegree` defaults to 75,
  and `gapPosition` to `bottom` (`top`, `left` and `right` are also supported).

See [Progress examples and full API](https://xingjianxu.github.io/mtone/#/components/Progress).

## Menus and overlays

- `Menu` renders commands inline without a trigger or outer popup. Provide grouped or nested `items`, an accessible `label`, optional `className`, and `onSelect(key)` for ordinary leaf commands. The same item schema is shared with the hosted menus. An item’s `shortcut` is a display label only; use [keyboard shortcuts](#keyboard-shortcuts) to bind the action.
- `Popover.Menu` (type `PopoverMenuProps`) hosts an action menu with a string or React element `trigger`, `items`, optional `label` and `onSelect(key)`, `width`, `align`, and `open` / `defaultOpen` / `onOpenChange`. It keeps menu semantics, keyboard navigation, nested menus and focus return, without wrapping the menu in a dialog. A string trigger uses the content-width dropdown Button preset. `triggerMode="click" | "hover"` defaults to click; desktop mouse hover can cross the trigger gap and enter submenus without stealing keyboard focus, while click, keyboard and touch still work. Replace prior `<Menu trigger=…>` usage with `<Popover.Menu trigger=…>`. See [trigger mode examples](https://xingjianxu.github.io/mtone/#/components/Popover?section=trigger-mode).
- `ContextMenu` uses the same item schema and open contract, with children as the right-click area. `Menubar` coordinates multiple action menus.
- `Popover` remains a nonmodal popup for arbitrary `content`, with a `trigger` and optional title, side, alignment, width and open state. Set `unstyled` only if the content supplies its own visual shell: it removes the Popover background, border, shadow and padding without changing positioning, keyboard behavior or open/close state. Compose a standalone `Menu` in its content when needed; the caller can close the outer Popover from the menu's `onSelect` by controlling `open`.
- [Tooltip](#tooltip): short, non-interactive descriptions for a single trigger.
- Use `Dialog` for a focused task and `Drawer` for details that enter from an edge. Both accept title, description, children, footer, an optional trigger, and `open` / `defaultOpen` / `onOpenChange`. A drawer opens from the right by default. Set `placement` to open from the left, top, or bottom.
- [FloatingWindow](https://xingjianxu.github.io/mtone/#/components/FloatingWindow) is a fixed, nonmodal window named by its `title`. It does not trap focus, lock background scrolling, add a backdrop, or dismiss on Escape or outside clicks. Use an optional string or React element `trigger` or control visibility through `open`, `defaultOpen` and `onOpenChange`. Set initial viewport coordinates with `initialPosition={{ left, top }}`, initial dimensions with `initialSize={{ width, height }}`, or omit them for a centered 440 × 320 window. Optional `minWidth`, `minHeight`, `maxWidth`, and `maxHeight` use pixels; the default minimum is 220 × 140, subject to viewport bounds. Moving, corner resizing, and minimizing are on by default (`draggable`, `resizable`, `minimizable`); keyboard users can focus the move/resize controls and use arrow keys (8px, or 24px with Shift). Minimize to the bottom-right restore button without losing geometry or child state; customize its icon with `minimizedIcon`. `zIndex` defaults to 1150. Closing unmounts the body and returns focus to an available trigger; minimizing does not unmount it.
- ConfirmDialog: same basic dialog properties, onConfirm (sync/async), confirmText/cancelText/danger. Async failures remain open with error; pending action disables buttons.
- [GlobalNotice](https://xingjianxu.github.io/mtone/#/components/GlobalNotice): persistent warning banner with required `title`, optional `children`, `icon` (`false` hides the decorative default), `onAction`, `actionLabel`, `actionRef`, `loading`, `error`, and native div attributes/ref. `onAction` adds a button; with no visible label it uses a localized accessible dismiss name. Loading disables the action, and errors use alert semantics. The app owns retries, visibility and restoring focus to a stable control after dismissal. Use standalone or in the outer `AdminLayout.notice` slot, not inside a route page when it must persist across routes.
- Wrap the area that creates toasts with `ToastProvider`. Set its `timeout` or `limit` as needed. Use `useToast().add({ title, body })` to show a dismissible toast. The older `description` field is still supported. Place the provider inside MtoneProvider to inherit its locale and theme.

Triggers use Base UI's `render` composition. Custom trigger components must forward ref and DOM props; standard mtone Button does this.

### Dialog dismissal

Outside clicks stay blocked by default because `modal` defaults to `true`.
Set `modal={false}` to allow outside clicks to close it. This option only controls
outside dismissal. Focus trapping, the backdrop, scroll locking, Escape, the close
button, and controlled `open` updates remain unchanged in both modes. It is not
forwarded as Base UI's `modal` option. Drawer and ConfirmDialog are unaffected.

## Tooltip

Use `<Tooltip content={description}><Button>Action</Button></Tooltip>` to
describe one element. Custom trigger components forward their ref and DOM
props. Give an icon-only trigger its own accessible name; tooltip content
supplements, rather than replaces, that name. Use Popover for interactive help
or controls. Keep essential instructions available without opening a tooltip.

- **Triggers:** `trigger="hover"` is the default and also opens on keyboard
  focus. Choose `"focus"`, `"click"` or `"contextMenu"` to use a different
  trigger. Open the context hint with right-click, the Context Menu key or
  Shift+F10. Click and context hints dismiss on Escape or an outside click.
  `open` with `onOpenChange` controls visibility, and `defaultOpen`
  sets an uncontrolled initial value.
- **Delay:** `delay` and `closeDelay` are pointer hover delays in milliseconds.
  Wrap related triggers in `TooltipProvider` to set shared `delay`,
  `closeDelay` and a `timeout` for opening adjacent hints quickly. Individual
  delays can override the provider. This is not single-tooltip exclusivity.
- **Position:** `side` defaults to `"top"` and `align` to `"center"`. Offsets
  (`offset`, `alignOffset`) are pixels. The default collision handling can
  flip the direction or alignment as needed. Set `shift={true}` to allow
  sliding along the alignment axis or `shift={false}` to allow only direction
  flips. `avoidCollisions={false}` disables all adjustment. Set `arrow` to show
  an arrow and use `arrowPadding` to keep it away from corners.
- **Rendering:** `tone` uses the standard tooltip surface or a theme accent.
  Target `trigger`, `positioner`, `popup` or `arrow` through `classNames` and
  `styles`. Set `zIndex` to override the local layer or `keepMounted` to
  retain the tooltip when closed. `container` selects where the portal is
  mounted (document body by default); it does not set the collision boundary.
  Check clipping with a custom container.
- **Disabled controls:** `disabled` suppresses the tooltip, not its child.
  For a native disabled trigger, opt into `wrapDisabledTrigger` so a wrapper
  can show the tooltip without enabling the control.

See the [interactive Tooltip examples](https://xingjianxu.github.io/mtone/#/components/Tooltip).

## Keyboard shortcuts

Wrap the application subtree with `ShortcutsProvider`. Register actions in its
descendants using `useShortcut(shortcut, callback, options?)`. The callback
receives the native `KeyboardEvent`. A string binds one chord, an array binds
alternatives, and `false` disables the binding. Without the provider,
`useShortcut` is a no-op. The provider does not assign keyboard shortcuts to
ordinary components, and it does not replace `MtoneProvider`. Prefer one root
provider per application. Nested providers share the same listener.

- Join simultaneous keys with `+`. `Mod+K` is Meta+K on Apple platforms and
  Ctrl+K elsewhere. Use explicit `Ctrl`, `Meta`, `Alt`, or `Shift` when needed.
  Key names follow `KeyboardEvent.key` and match without case; the modifiers
  must match exactly. Use `Plus` for the literal plus key. Multi-step sequences
  are not supported.
- `enabled` defaults to true; `allowInInputs` defaults to false and skips native
  inputs, textareas, selects and editable content. IME composition and repeat
  events are always ignored. `preventDefault` defaults to true for a handled
  chord.
- `ShortcutScope` groups registrations, without adding a DOM element. Set
  `active={false}` to disable the scope and descendants. For conflicts, higher
  `priority` wins (default 0), then deeper scopes. Register one action per
  chord per scope: duplicates produce a development warning and a key event
  calls at most one shortcut callback in the registry.
- `formatShortcut(chord, platform?)` returns display text, not a binding
  (e.g. `⌘K` or `Ctrl+K`). Pass `"mac"` or `"other"` for deterministic
  server-rendered labels. Use it for a menu item’s `shortcut` and share the
  actual action with `useShortcut` and the menu’s selection handler. Keep the
  clickable action available without the keyboard chord.
- `Spotlight` keeps its own `shortcut="k"` (Ctrl or Meta + K), a single key name
  override, and `false` to disable it. Outside the provider the existing
  standalone listener is retained; inside it registers in the shared
  listener and respects `ShortcutScope`. For an arbitrary chord, disable the
  built-in shortcut and control `open` from `useShortcut` with `onOpenChange`.

[Interactive keyboard shortcuts example](https://xingjianxu.github.io/mtone/#/components/ShortcutsProvider?section=usage)

## AI interface components

The AI interface components are presentation and interaction building blocks.
The application owns messages, model requests, tool execution, attachments,
permissions, persistence, and trusted source data. The documentation demos are
local examples, not a model or platform integration. Localized defaults follow
the mtone provider locale.

### Conversation and input

| Export | Main contract |
| --- | --- |
| `AiChat` | `children`, `empty`, and `footer` compose the conversation. `autoFollow` defaults to true; `bottomThreshold` defaults to 64 px. Give the layout a bounded height for internal scrolling. |
| `AiMessage` | Required `from` is user, assistant, or system. Use `name`, `avatar`, `children`, `actions`, `status`, and `statusLabel` to customize presentation. Assistive technology receives a short status announcement when generation starts, ends, or fails. Streaming body updates and custom label changes do not trigger announcements. |
| `AiPromptInput` | Required `onSubmit({ text, attachments })` may return a promise. Use `value` + `onValueChange` or `defaultValue`, and `status` + `onStop` for generation. Enter submits and Shift+Enter inserts a newline; IME composition does not submit. Use `attachments`, `onFilesSelect`, `onAttachmentRemove`, `accept`, and `multiple` for caller-owned files. Files are never uploaded automatically. Clear text or attachments in the application when appropriate. |
| `AiSuggestion` | `prompt` and `onSelect(prompt)`; inherits Button props. The application decides how to use the prompt. |
| `AiModelSelector` | Controlled `models`, `value`, `onValueChange`; optionally present `efforts`, `effort`, and `onEffortChange`. Choices are app-defined and do not grant access. |

[Conversation demos and reference](https://xingjianxu.github.io/mtone/#/components/AiChat)

### Work progress and decisions

The disclosure panels use `title`, `status`, `statusLabel`, `open`,
`defaultOpen`, and `onOpenChange`. `AiActivityStatus` is `pending`, `running`,
`completed`, `error`, or `cancelled`; an `AiActivityStep` has a stable
`id`, `title`, and optional `description` and `status`.

| Export | Main contract |
| --- | --- |
| `AiPlan` | Required `items`; shows the number of completed steps and starts open by default. |
| `AiQueue` | Required `items`; separates completed/cancelled from remaining items and starts open by default. |
| `AiTask` | Optional `steps` and children for task progress or a caller-provided public summary. Set `title` for the latter; does not obtain or reveal hidden reasoning. |
| `AiReasoning` | Required `text` for a caller-provided public explanation; does not access hidden reasoning. |
| `AiSubagent` | Required `name` and optional `description`, `result`; does not launch or control agents. |
| `AiTool` | Required `name` and optional plain-text `input`, `output`; does not call tools. |
| `AiCheckpoint` | `label`, `description`, `onRestore`, `restoreLabel`, `disabled`; restoration is an app action, not a component side effect. |
| `AiConfirmation` | Controlled `state` (pending/approved/rejected), `busy`, `onConfirm`, `onReject`, and custom labels. It displays requests and decisions, not authorization or execution. |

[Activity demos and reference](https://xingjianxu.github.io/mtone/#/components/AiPlan)

### Evidence and developer output

| Export | Main contract |
| --- | --- |
| `AiSources` | Required `sources: AiSource[]`, optional `defaultOpen`; shows titles, descriptions, and safe links. |
| `AiInlineCitation` | Required `source: AiSource`, optional `index`. `AiSource` has `id`, `title`, and optional `url` and `description`. |
| `AiContext` | Required `usedTokens`, optional `maxTokens`, `inputTokens`, `outputTokens`, and caller-formatted `cost`; does not count tokens or calculate billing. |
| `AiFileTree` | Required `items: AiFileNode[]`, controlled `selectedId` or `defaultSelectedId`, optional `onSelect` and `defaultExpandedIds`; does not read the filesystem. |
| `AiStackTrace` | Required `message` and `frames` with file and optional line, column, and function name. |
| `AiTerminal` | Required plain-text `output` and optional `status` (idle/running/success/error); does not start a process. |
| `AiTestResults` | Required `results`, optional `defaultOpen`; displays passed, failed, skipped, and running tests without running them. |

Citations link only supported safe HTTP(S), root-relative paths or anchors.
Other values render as non-link text; the app remains responsible for verifying
source content and access. Supply stable IDs for evidence lists and file trees.

[Evidence demos and reference](https://xingjianxu.github.io/mtone/#/components/AiSources)

## BlockEditor

Install `@bixlab/mtone-blockeditor` alongside the compatible main package.
Import `BlockEditor` from the editor package and load
`@bixlab/mtone/styles.css` and `@bixlab/mtone-blockeditor/styles.css`.

Set `initialContent` once per `documentKey` and use `onChange` to receive the
current BlockNote JSON. The application validates and saves that JSON. Pass
`readOnly` for a reading view and use your application to enforce permissions.
Use `uploadFile` to connect a file service.

See the [editor package guide](../packages/mtone-blockeditor/README.md) and the
[BlockEditor examples](https://xingjianxu.github.io/mtone/#/components/BlockEditor).
