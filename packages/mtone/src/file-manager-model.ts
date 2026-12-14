import type { FileManagerEntry } from "./file-manager";

export function fileManagerIndex(entries: readonly FileManagerEntry[]) {
  const byId = new Map<string, FileManagerEntry>();
  const children = new Map<string | null, FileManagerEntry[]>();
  const routes = new Map<string, FileManagerEntry[]>();
  for (const entry of entries)
    if (!byId.has(entry.id)) byId.set(entry.id, entry);
  const route = (id: string | null): FileManagerEntry[] | undefined => {
    if (id === null) return [];
    if (routes.has(id)) return routes.get(id);
    const seen = new Set<string>();
    const result: FileManagerEntry[] = [];
    let cursor: string | null = id;
    while (cursor !== null) {
      const entry = byId.get(cursor);
      if (seen.has(cursor) || entry?.kind !== "folder") return undefined;
      seen.add(cursor);
      result.push(entry);
      cursor = entry.parentId;
    }
    result.reverse();
    routes.set(id, result);
    return result;
  };
  for (const entry of byId.values()) {
    if (!route(entry.parentId) || (entry.kind === "folder" && !route(entry.id)))
      continue;
    const list = children.get(entry.parentId) ?? [];
    if (!children.has(entry.parentId)) children.set(entry.parentId, list);
    list.push(entry);
  }
  return { byId, children, route };
}
