# Single-line control heights

Default input, selection and filter controls use a unified **32 CSS px** baseline.
This is the rendered outer **border-box**, including borders, rather than a child input height.

| Surface | Default |
| --- | --- |
| Button, including inherited ButtonGroup size and icon-only mode | sm 26px, md (default) 32px, lg 36px |
| Tabs and Panel tab item, all variants and placements | `sm` 28px, `md` (default) 32px, `lg` 36px |
| Input, Input.Search, Input.Password | sm 26px, md (default) 32px, lg 36px |
| DatePicker input | 32px |
| Single Select, TreeSelect, Cascader and AutoComplete trigger/input | 32px |
| Input.Number complete group | 32px |
| DataTable column filter input | 32px |
| Select chips/input container (`mode="multiple"` or `"tags"`) | minimum 32px |
| TagToggleGroup option, expansion trigger and collapsed viewport | 32px |
| NavItem (including Sidebar, NavGroup and AdminLayout.Sider) and docs sidebar links | 32px |

Select in multiple and tags modes grows when chips wrap. Do not force a fixed 32px height that hides values,
removal buttons or the search input. Long Select labels and plain-text navigation labels remain single-line with ellipsis.
Navigation row gaps, group headings and the collapsed sidebar controls are unchanged.

## Migration and customization

- Remove `density` from `MtoneProvider`; compact/comfortable modes and their DOM
  attributes are removed. Theme light/dark/system and language remain independent.
- This describes the current source. Updating the website does not publish npm;
  consult the installed declarations for an older release.
- The 32px baseline does not resize typography, icons, Input.TextArea, option lists,
  calendar popups, plain tags, checkbox/radio controls, switches, sliders or layout regions.
  The shared Tabs and Panel height presets are independent of the global 32px baseline; legacy Tabs sizes still change typography only.
- Independent component size variants remain supported. TreeSelect, Cascader and
  AutoComplete keep 24px small and 34px large variants; their default is now 32px.
- Button and ButtonGroup use `small` / `normal` / `large` (26 / 32 / 36px).
  The aliases `sm` / `md` / `lg` are still accepted. Explicit Button sizes
  override an inherited group size, including for `Popover.Menu` triggers.
- Single-line control text uses a 20px line height without resizing its font.
  For a normal 32px control, each block inset is 6px inclusive of any
  border (5px padding if a 1px border is present). Icon-only Button stays
  square with no padding.
- Focus, errors and disabled states do not increase outer dimensions. Keyboard
  focus and forced-colors indicators remain available.
- Use `--mt-button-input-height-sm` (26px) to theme the outer height of small
  Button and single-line Input together. This replaces their previous small-size
  mappings to `--mt-control-height-sm` and `--mt-control-height-xs`, respectively.
  Select, DatePicker and Tabs keep their own small heights.
- The shared scale for other controls is `--mt-control-height-sm/md/lg` (28/32/36px).
  Set `--mt-control-height-md` for the default controls listed above. Components
  opt into shared size steps where their APIs specify them; this does not change
  the height of layout regions, table rows, or the pagination band.
- Migrate existing custom properties as follows. Use the right column in new
  styles, including when reading a custom property with `var()`.

  | Deprecated override | Use instead |
  | --- | --- |
  | `--mt-height` | `--mt-control-height-md` |
  | `--mt-height-sm` (DatePicker only) | `--mt-control-height-sm` |
  | `--mt-height-lg` (DatePicker only) | `--mt-control-height-lg` |

  A legacy override still applies to the same library controls if explicitly
  set, and wins if both names are set for the same control. The old names
  no longer declare defaults. The new `sm`/`lg` variables also control other
  components that opt into the shared scale; set them on a DatePicker or its
  nearest scope if only that picker should change.

## Verification

Measure `getBoundingClientRect().height` for default controls with pointer and
keyboard focus, errors and disabled states. Include a narrow viewport, chip
wrapping, long labels, and high device scale factor. CSS pixels remain CSS pixels
at high DPI; physical screenshot pixels need not equal 32. Retain separate size
variant, focus and interaction regressions.
