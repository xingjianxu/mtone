import { componentDocGroups } from "./catalog";
import { componentDocHref } from "./component-navigation";

// Vite serializes this projection for the browser. Keep code and API prose in
// the component detail chunk, even when searching for a prop on the start page.
export const docsIndex = componentDocGroups.flatMap(({ members }) =>
  members.map((doc) => ({
    name: doc.name,
    category: doc.category,
    description: doc.description,
    href: componentDocHref(doc.name),
    sidebarParent: doc.sidebarParent,
    sidebarSection: doc.sidebarSection,
    propNames: doc.props.map(({ name }) => name),
  })),
);

export type DocIndexEntry = (typeof docsIndex)[number];
