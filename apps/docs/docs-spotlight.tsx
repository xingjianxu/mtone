import { useState } from "react";
import { Search } from "lucide-react";
import { Spotlight } from "../../packages/mtone/src";
import { searchSite } from "./docs-search";

export function DocsSpotlight({ navigate, onOpen }: { navigate: (href: string) => void; onOpen: () => void }) {
  const [query, setQuery] = useState("");
  const matches = searchSite(query);
  return (
    <Spotlight
      title="搜索组件"
      placeholder="搜索文档、组件、示例或 API…"
      nothingFound="没有匹配的组件或文档，试试其他关键词。"
      query={query}
      onQueryChange={setQuery}
      limit={Math.max(1, matches.length)}
      actions={matches.map(({ href, label, group, description }) => ({
        id: href,
        label,
        description,
        group,
        onSelect: () => navigate(href),
      }))}
      filter={() => true}
      onOpenChange={(open) => {
        if (open) onOpen();
      }}
      trigger={
        <button className="docs-search-trigger" aria-label="搜索组件" aria-keyshortcuts="Control+k Meta+k">
          <Search size={15} aria-hidden="true" />
          <span className="docs-search-label">搜索文档…</span>
          <kbd aria-hidden="true">Ctrl / ⌘ K</kbd>
        </button>
      }
    />
  );
}
