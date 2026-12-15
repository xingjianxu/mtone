# mtone themes: Azure (澄蓝) and Original (原调)

Azure is the built-in default design, exported as `mtoneAzureTheme`. It is
based on Original, retaining the 32px single-line control baseline, 4px
control radius and 3px compact row gap. Its light-mode selection is pale
blue (`#e9f2ff`) with deep-blue ink (`#2561ad`); active switches and toggle
buttons use deep blue. Dark mode uses a blue surface with light blue ink
for contrast. These designs are not color modes. Without a color mode,
mtone starts in light mode. See the [interactive theme example](https://xingjianxu.github.io/mtone/#/theme)
and its semantic-color and geometry tables. The [color presets page](https://xingjianxu.github.io/mtone/#/theme/color-presets) contains only hue choices.

## Apply a named design

```tsx
import { MtoneProvider, type MtoneThemePreset } from "@bixlab/mtone";

const reading: MtoneThemePreset = {
  id: "reading",
  name: "Reading",
  tokens: { "--mt-control-height-md": "36px", "--mt-radius": "6px", "--mt-option-row-gap": "4px" },
  light: { "--mt-selected-bg": "#e3eff8", "--mt-selected-text": "#244d6d" },
  dark: { "--mt-selected-bg": "#293d4e", "--mt-selected-text": "#cee5f7" },
};

<MtoneProvider themePreset={reading} theme="system">
  <App />
</MtoneProvider>
```

The precedence at a scope is: Original base CSS → built-in design CSS (when applicable) → preset `tokens` → preset
`light` or `dark` → Provider `tokens` → explicit Scope `style`. Omitted
`themePreset` inherits the design through React, including mtone portal
surfaces. Use `themePreset={mtoneOriginalTheme}` to keep the previous
palette for the whole app or a nested area. Use `theme` to change the mode independently.
A custom system-mode palette uses its light map for server rendering, then
reads and follows the browser preference. Built-in designs and their modes are CSS-driven.
The library does not persist the user's theme choice.

## Inventory and boundaries

The initial audit covered the CSS in `packages/mtone/src`,
`packages/mtone-blockeditor/src`, and `apps/docs` (including repeated state
rules and component-level fallback usage). Keep distinct uses separate even
where their values match.

| Family | Belongs to the theme? |
| --- | --- |
| Shared semantic palette | Yes: text, surfaces, borders, focus, navigation selection, form feedback, statuses, shadows and overlays. Stock values are defined by mode in `packages/mtone/src/theme.css`. See [COLOR-TOKENS.md](COLOR-TOKENS.md) for optional component-role overrides. |
| Shared accent choices | Yes, but independent of semantic colors: the eight `--mt-accent-*` colors remain selectable hues. |
| Shared control geometry | Yes: `--mt-control-height-xs/sm/md/lg` (24/28/32/36px), `--mt-button-input-height-sm` (26px for small Button and single-line Input), `--mt-control-line-height` (20px), `--mt-radius` (4px), and `--mt-option-row-gap` (3px). The latter also reaches the BlockEditor suggestion list. |
| Component body insets | Card, CheckCard and Collapse default to 8px (small: 6px). Panel and HoverCard have a single 8px body inset. Override the relevant `--mt-*-body-padding` or `--mt-*-body-padding-sm` token on a theme scope. These do not control headers, page layouts or large-size variants. |
| Page content insets | `--mt-layout-content-padding-block` (12px) is the default block-axis padding for `AdminLayout.Content`, `AppLayout.Content` and the bordered `PageLayout` body. Set it on `:root`, a theme scope or a single layout. Horizontal insets do not change. An explicit `--mt-app-layout-content-padding` still overrides the AppLayout shorthand. Borderless PageLayout keeps its no-inset behavior; `bodyPadding` still only controls horizontal insets. |
| Component size and layout | Keep local: Tree's measured row stride and indent, CSS breakpoints, explicit size props, artwork, avatar/icon dimensions, editor frame and pane constraints. Preserve each component’s own sizing roles rather than grouping identical numbers indiscriminately. The same numerical value does not make them one design role. |
| BlockEditor and third-party styles | Editor surfaces and controls reuse mtone roles where applicable. BlockNote layout constants, content-authored colors and Shiki syntax palettes are separate. A theme is not a content recoloring filter. |
| Docs shell | The site navigation and layout keep their own `--docs-*` roles. The interactive preview exercises the library rather than recoloring the whole site. |

The [theme variable index](https://xingjianxu.github.io/mtone/#/theme) lists
the inherited and component-scope theme inputs, with their built-in values,
fallbacks and consumers. It keeps component runtime properties and accents
separate. Fixed spacing has no theme token; use a role-specific override for
a spacing decision that is part of your theme. Regenerate the index from source
with `node apps/docs/theme-token-inventory.mjs` when editing a listed variable
or adding a new theme input.

Consume a role by name, not by reading or duplicating the displayed color
table. Shared role defaults reset at mtone scope boundaries; setting an
explicit named design also resets the compact option gap and the optional
navigation indicator to their inherited Original defaults if the new preset
doesn't override them. Other optional component-specific or consumer-defined
variables follow ordinary CSS inheritance. If a custom preset overrides one
of those differently by mode, define it in both modes or use `initial` in the
mode that should fall back. Use the shared selected background and text roles across navigation, Tree and DataTable; keep the selection indicator and toggle state independent. Original retains its neutral navigation defaults unless you override the shared selection roles. Check foreground contrast in each mode.
