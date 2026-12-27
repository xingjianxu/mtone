import { withPlaygrounds } from "./playgrounds";
import { withCommonDemos } from "./common-demos/registry";
import type { DocSection } from "./doc-section";

export function composeSections(sources: Record<string, readonly DocSection[]>, page?: string) {
  return withCommonDemos(withPlaygrounds(sources, page), page);
}
