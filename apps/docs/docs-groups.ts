import { docsIndex } from "./docs-index";
import { isTypographySection } from "./typography-navigation";

export const entriesByName = new Map(docsIndex.map((item) => [item.name, item]));
export const groups = [...new Set(docsIndex.map((item) => item.category))];
export const navigationGroups = groups.map((label) => ({
  label,
  members: docsIndex.filter((entry) => entry.category === label),
}));
export const sidebarGroups = navigationGroups.map(({ label, members }) => ({
  label,
  members: members.filter((doc) => !doc.sidebarParent && !isTypographySection(doc.name)),
}));
export const pageCount = sidebarGroups.reduce((sum, group) => sum + group.members.length, 0);
