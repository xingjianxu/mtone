import { docSections } from "./demo-sections";
import { apiSectionId, componentSectionHref, type DocSection } from "./doc-section";
import { docsIndex } from "./docs-index";
import { sidebarGroups } from "./docs-groups";

function examples(
  owner: string,
  sections: readonly DocSection[],
  ids: Set<string>,
): { owner: string; title: string; href: string }[] {
  return sections.flatMap(({ id, title, hideHeading, children }) => {
    if (ids.has(id)) throw new Error(`Duplicate section ${owner}/${id}`);
    ids.add(id);
    return [
      ...(hideHeading ? [] : [{ owner, title, href: componentSectionHref(owner, id) }]),
      ...examples(owner, children ?? [], ids),
    ];
  });
}

// The build evaluates the registry once and embeds only the links and titles.
export const exampleIndex = sidebarGroups.flatMap(({ members }) =>
  members.flatMap(({ name }) => {
    if (!docSections[name]?.length) throw new Error(`No examples for ${name}`);
    const children = docsIndex.filter((item) => item.href.startsWith(`#/components/${name}?section=`));
    const ids = new Set(["props", "notes", ...children.map((child) => apiSectionId(child.name))]);
    const entries = examples(name, docSections[name], ids);
    for (const child of children) {
      if (!entries.some(({ href }) => href === child.href)) throw new Error(`Missing demo for ${child.name}`);
    }
    return entries;
  }),
);
