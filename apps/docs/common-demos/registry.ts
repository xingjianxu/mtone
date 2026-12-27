import { componentDocs } from "../catalog";
import { componentDocHref } from "../component-navigation";
import type { DocSection } from "../doc-section";
import { isTypographySection, typographySectionId } from "../typography-navigation";
import { aiCommonDemos } from "./ai";
import { dataCommonDemos } from "./data";
import { feedbackCommonDemos } from "./feedback";
import { formsCommonDemos } from "./forms";
import { foundationCommonDemos } from "./foundation";

export const commonDemos = Object.fromEntries(
  [foundationCommonDemos, formsCommonDemos, dataCommonDemos, feedbackCommonDemos, aiCommonDemos]
    .flatMap((family) => Object.entries(family)),
) as Readonly<Record<string, readonly DocSection[]>>;

const heading = "常见用法与样式";

/** Keep existing sections/deep links intact; nest extra demos under the owner
 * component's canonical section instead of inventing separate child pages. */
export function withCommonDemos(
  base: Record<string, readonly DocSection[]>,
  page?: string,
): Record<string, readonly DocSection[]> {
  const result = { ...base };
  for (const [name, demos] of Object.entries(commonDemos)) {
    if (!demos.length) continue;
    const href = componentDocHref(name);
    const match = /^#\/components\/([^?]+)(?:\?section=(.+))?$/.exec(href);
    if (!match || !componentDocs.some((doc) => doc.name === name)) {
      throw new Error(`Unknown common demo owner: ${name}`);
    }
    const [, owner, canonical] = match;
    if (page && page !== owner) continue;
    const anchor = canonical && isTypographySection(canonical)
      ? typographySectionId(canonical)
      : canonical;
    const group = {
      id: anchor ? `common-uses-${anchor}` : "common-uses",
      title: name === "Input" ? "搜索框尺寸对照" : name === "DataList" ? "空列表的引导" : heading,
      hideHeading: name.startsWith("Ai") && demos.length === 1,
      children: demos,
    };
    let found = false;
    const append = (sections: readonly DocSection[]): DocSection[] => sections.map((section) => {
      if (section.id === anchor) {
        found = true;
        return { ...section, children: [...(section.children ?? []), group] };
      }
      return section.children ? { ...section, children: append(section.children) } : section;
    });
    const sections = result[owner] ?? [];
    if (anchor) {
      result[owner] = append(sections);
    } else if (name === "DataList") {
      const firstLayout = sections.findIndex(({ id }) => id === "item-slots") + 1;
      result[owner] = [...sections.slice(0, firstLayout), group, ...sections.slice(firstLayout)];
    } else if (name === "AiChat") {
      result[owner] = sections.flatMap((section) => section.id === "integrated-chat" ? [group, section] : [section]);
    } else {
      result[owner] = [...sections, group];
    }
    if (anchor && !found) throw new Error(`Missing common demo anchor: ${href}`);
  }
  return result;
}
