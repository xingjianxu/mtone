# Color roles and palette

mtone distinguishes **an explicit choice of hue** from **the purpose of a component's paint**. The same numerical color is not by itself a reason to share a token. Azure selection defaults are unchanged; components sharing a validation or feedback role now use one default. The documentation separates [semantic colors](https://xingjianxu.github.io/mtone/#/theme) from [the shared hue palette](https://xingjianxu.github.io/mtone/#/theme/color-presets).

## Where color comes from

| Family | Rule |
| --- | --- |
| Shared accents | The eight `MtoneAccent` keys and `--mt-accent-*` stay hue-named. Examples: Tabs and Tooltip opt in to preset colors. Passing a CSS color or palette key is still supported where documented. |
| Named color variants | Tag tones and Timeline color keys remain named palette choices. Buttons use independent appearance and tone props; use `variant="solid" tone="accent"` for the filled accent treatment. Tag's blue/green/orange/red/purple paint pairs are choices, not Alert or validation states. The accent Button fill uses action-role keys. |
| Shared UI roles | Use the scoped text roles below for text. Use `--mt-hover` for generic surface hover and `--mt-option-hover-bg` for option rows, which fall back to general hover. `--mt-selected-bg` and `--mt-selected-text` unify navigation and choice selection. The Original preset retains neutral navigation as its default when neither shared role is overridden. Toggle colors, the legacy Upload drag surface and focus stay distinct. |
| Feedback and focus | Use `--mt-field-warning-border` and `--mt-field-error-border` for field validation, `--mt-status-success-icon` and `--mt-status-error-icon` for feedback icons, and `--mt-status-error-text` for failure messages. They do not replace Alert surfaces, destructive controls or `--mt-focus`. Forced-color system names such as `Highlight` and `CanvasText` are retained. |
| Component-owned effects | Image preview is deliberately dark independent of page theme; dialog backdrop, marked text, shadows, progress paints, and AI status colors preserve the original values and have separate roles. Transparent/currentColor, CSS fallback literals, brand/media artwork, Shiki syntax-theme output, and user-provided paint are not alternate theme palettes. |
| Documentation | The site shell has its own `--docs-*` roles in `theme-preference.css`. The Gallery uses package variables where it renders package components. Custom demo color/gradient arguments and embedded SVG artwork are deliberate examples rather than library defaults. |

## Text hierarchy

| Role | Variable | Light | Dark | Use |
| --- | --- | --- | --- | --- |
| Application prose | `--mt-text` | `#37352f` | `#eeece8` | Body text and headings where explicitly applied by the app |
| Component foreground | `--mt-fg-text` | `#494742` | `#d6d3cc` | Default UI component labels and values |
| Secondary | `--mt-fg-secondary` | `#62605a` | `#b0aca5` | Headers, labels and supporting descriptions |
| Muted | `--mt-muted` | `#746f67` | `#99958e` | Dates, counts and low-emphasis metadata |
| Dimmed | `--mt-fg-dimmed` | `#747474` | `#96938f` | Temporarily de-emphasized committed values in an open single Select |
| Disabled | `--mt-fg-disabled` | `#96938d` | `#75716b` | Text on genuinely inactive controls only |

Typography `type="secondary"` and Table/DataTable headers use `--mt-fg-secondary`. Explicit muted text remains `--mt-muted`. The committed value shown in an open default single Select uses `--mt-fg-dimmed`, not the disabled or placeholder role. A closed Select value or an active search query uses `--mt-fg-text`; unselected prompts use `--mt-placeholder-color`, with a slight background mix while open. Disabled Button, Input, Tabs labels, and Typography use `--mt-fg-disabled`; do not add whole-control opacity to these labels. Components do not read `--mt-text` by default.

Consume the roles in a themed scope and override them there. Use `MtoneProvider`'s `tokens` for overrides that also need to reach a portal. Outside a scope, provide a paint-site fallback appropriate to the host:

```css
.article-prose { color: var(--mt-text, #37352f); }
.details-label { color: var(--mt-fg-secondary, #62605a); }
.details-action:disabled { color: var(--mt-fg-disabled, #96938d); }
```

On the stock Card and Blockquote backgrounds, the three readable roles meet 4.5:1 in both modes without alpha reduction. Check the actual foreground and background again when using a custom or translucent surface. For a selectable or branded surface use its matching foreground, and don't use disabled ink for active controls or necessary instructions.

## Feedback: success, warning and error

| Status | Alert text | Representative status icon | Alert border | Alert surface |
| --- | --- | --- | --- | --- |
| Success | `--mt-alert-success-fg` | `--mt-status-success-icon` | `--mt-alert-success-border` | `--mt-alert-success-bg` |
| Warning | `--mt-alert-warning-fg` | `--mt-result-warning` (Result) | `--mt-alert-warning-border` | `--mt-alert-warning-bg` |
| Error | `--mt-alert-error-fg` | `--mt-status-error-icon` | `--mt-alert-error-border` | `--mt-alert-error-bg` |

Alert's inline icon uses its foreground. The icon column identifies Result or Toast roles, not the hue palette. Input validation uses the separate `--mt-field-warning-border` / `--mt-field-error-border` and accompanying text. Toast decorative borders, destructive-action colors and brand accents retain distinct roles. Do not combine them just because current values match. [Feedback roles](https://xingjianxu.github.io/mtone/#/design-language?section=feedback) shows stock light/dark values, comparison surfaces, ratios and counterexamples. Decorative edges and tints are not standalone state indicators.

## Role-specific overrides

Set a specific token in CSS or in `MtoneProvider tokens` to change only the listed paint. Except where noted, these are optional overrides: the effective default comes from the fallback where the component uses the value. No setting is required on upgrade.

| Role override | Paint | Previous value if unset |
| --- | --- | --- |
| `--mt-nav-current-indicator` | Current navigation item's vertical indicator | `--mt-blue`, then `#2383e2` |
| `--mt-calendar-today-ink` | Calendar current-date text | `--mt-blue`, then `#2383e2` |
| `--mt-panel-current-ink` | Active side-rail tab foreground | `--mt-accent-blue`, then `#2383e2` |
| `--mt-data-query-active-ink` | DataTable's active sort and filter icons | `--mt-indicator`, then `#5378aa` |
| `--mt-drop-target-edge` | Tree and Upload drag-target edges | `--mt-indicator`, then `#5378aa` |
| `--mt-check-card-indicator-ink` | CheckCard control glyph | `--mt-indicator`, then `#5378aa` |
| `--mt-toast-default-icon-ink` | Toast default icon (not success/error) | `--mt-indicator`, then `#5378aa` |
| `--mt-action-emphasis-{bg,ink,hover-bg,pressed-bg}` | Accent Button fill, text, hover fill, pressed fill | `#2563ad`, `#fff`, `#205898`, `#18538f` |
| `--mt-action-danger-filled-{bg,ink,hover-bg,pressed-bg}` | Filled danger Button in those same states | `#b6403b`, white, `#9e3632`, `#872c28` |
| `--mt-action-filled-separator` | Filled accent and danger group separator | `--mt-button-separator` for the active theme, then white at 30% opacity |
| `--mt-action-danger-ink` | Destructive action foreground in dialog controls | white (its existing fill uses `--mt-action-danger-bg`) |
| `--mt-progress-{fill,failure-fill,success-fill,active-glint}` | Progress fallback fill, exception fill, successful portion, active sheen | `#7d9c84`, `#b6403b`, `#548164`, `#ffffff70`. Explicit color props still take precedence. |
| `--mt-ai-evidence-{failure-ink,success-ink}` | Failed/passed status in AI evidence | `#b6403b`, `#548164` |
| `--mt-media-stage-bg` | BlockEditor video canvas, independent of document background | `#151515` in either mode |
| `--mt-media-playback-accent` | BlockEditor audio progress and control highlight | `--mt-accent-blue` in the current theme |
| `--mt-dialog-backdrop`, `--mt-switch-off-thumb` | Shared Dialog, ConfirmDialog, and Drawer scrim; unchecked Switch thumb | `#0005`, white |
| `--mt-image-cover-{bg,ink}` | Thumbnail overlay | `#0004`, white |
| `--mt-image-preview-{backdrop,ink,chrome,control-hover}` | Preview scrim, text, bars, and hover fill | `#000b`, `#fff`, `#202020`, `#ffffff24` |
| `--mt-list-drag-outline` | Dragged List item boundary | Existing muted/border mix, with `#a6a6a0` for older browsers |

### Migrating older theme overrides

Replace `--mt-fg` with `--mt-fg-text` in application theme overrides and custom CSS for controls. If you set `--mt-text` to color a component (for example a Dialog), move that override to `--mt-fg-text`. Keep `--mt-text` for explicitly styled prose.

| Prefer | Older component overrides still read at the paint site |
| --- | --- |
| `--mt-option-hover-bg` | `--mt-nav-hover` (navigation only) |
| `--mt-selected-bg` | `--mt-nav-selected`, `--mt-select-surface`, `--mt-choice-selected-bg`, `--mt-selected` |
| `--mt-selected-text` | `--mt-nav-current-text`, `--mt-select-ink` |
| `--mt-field-warning-border` | `--mt-input-warning`, `--mt-warning-border`, `--mt-mentions-warning` |
| `--mt-field-error-border` | `--mt-input-error`, `--mt-error-border`; MentionInput also accepts its previous `--mt-error-text` override |
| `--mt-status-success-icon` | `--mt-result-success`, `--mt-toast-success-icon` |
| `--mt-status-error-icon` | `--mt-result-error`; Toast no longer reads destructive-action text for its error icon |
| `--mt-status-error-text` | `--mt-error-tree`, `--mt-error-list` |

The older names are optional overrides, not a second set of published default values. At a component that accepts both, an explicitly set old override takes precedence over the shared value so local customization is retained. Use the shared names when authoring new CSS or reading theme values. Theme roles defined as optional may need a CSS fallback outside their consumer. Provider `tokens` can carry React-scoped overrides into mtone portals.

The default CSS, component examples, and generated reference are tied to the current branch; installed npm versions may lag the documentation. New paints remain subject to readable contrast when overridden.
