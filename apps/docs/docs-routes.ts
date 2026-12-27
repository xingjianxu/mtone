import { colorPresetsHref } from "./color-presets";
import { designLanguageHref, designLanguageSections } from "./design-language";
import { exampleIndex } from "./examples-index";
import { entriesByName } from "./docs-groups";
import { datePickerSectionTarget } from "./date-picker-navigation";
import { apiSectionId } from "./doc-section";
import { isTypographySection, standaloneTypographySections } from "./typography-navigation";

export type Route =
  | { kind: "gallery" | "showcase" | "theme" | "color-presets" | "not-found" }
  | { kind: "start" | "design-language"; section?: string }
  | { kind: "component"; name: string; section?: string };

const redirects = new Map([
  ["PageLayout/topbar", "sidebar"],
  ["Panel/tab-placement", "ide"],
  ["Button/button-sections", "button-sizes"],
]);

export function parseRoute(hash: string): Route {
  const typography = hash.match(/^#\/components\/Typography\?section=([A-Za-z]+)$/);
  if (typography && isTypographySection(typography[1]))
    return { kind: "component", name: "Typography", section: typography[1] };
  if (
    typography &&
    !/^(usage|props|notes)$/.test(typography[1]) &&
    !exampleIndex.some(({ href }) => href === hash)
  )
    return { kind: "not-found" };
  const legacyTypography = hash.match(/^#\/components\/([A-Za-z]+)$/);
  if (legacyTypography && standaloneTypographySections.some(({ name }) => name === legacyTypography[1]))
    return { kind: "component", name: "Typography", section: legacyTypography[1] };
  if (!hash || hash === "#" || hash === "#/" || hash === "#/gallery") return { kind: "gallery" };
  if (hash === "#/showcase" || hash === "#/apps") return { kind: "showcase" };
  if (hash === "#/start") return { kind: "start" };
  const startSection = hash.match(/^#\/start\?section=(css-reset|ai-coding|provider|editor)$/)?.[1];
  if (startSection) return { kind: "start", section: startSection };
  if (hash === colorPresetsHref) return { kind: "color-presets" };
  if (hash === "#/theme") return { kind: "theme" };
  if (hash === designLanguageHref) return { kind: "design-language" };
  const designSection = hash.match(/^#\/design-language\?section=([a-z]+)$/)?.[1];
  if (designSection && designLanguageSections.some(([id]) => id === designSection))
    return { kind: "design-language", section: designSection };
  const m = hash.match(/^#\/components\/([A-Za-z]+)(?:\?section=([A-Za-z][A-Za-z0-9-]*))?$/);
  if (!m) return { kind: "not-found" };
  const [, name, raw] = m;
  const entry = entriesByName.get(name);
  if (!entry || entry.sidebarSection) return { kind: "not-found" };
  // Older AI links pointed at a page without demos. Preserve the deep link
  // and the caller's hash while rendering the current family page.
  if (entry.sidebarParent) {
    const section =
      raw === "props" || raw === "notes"
        ? apiSectionId(name)
        : raw && raw !== "usage"
          ? raw
          : entry.href.split("?section=")[1];
    return { kind: "component", name: entry.sidebarParent, section };
  }
  const section =
    raw && (name === "DatePicker" ? datePickerSectionTarget(raw) : (redirects.get(`${name}/${raw}`) ?? raw));
  return { kind: "component", name, ...(section ? { section } : {}) };
}
