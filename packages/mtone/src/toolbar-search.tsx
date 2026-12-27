import * as React from "react";
import { useMtone } from "./theme-provider";
import { Input } from "./input";

export interface ToolbarSearch<T> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Local predicate; receives the trimmed, nonempty query. Remote data is not filtered. */
  match?: (item: T, query: string) => boolean;
}

export interface ToolbarSearchProps {
  label?: string;
  placeholder?: string;
}

export type ToolbarSearchBinding = { value: string; onChange: (value: string) => void };

export function useToolbarSearch<T>(search: ToolbarSearch<T> | undefined, onQueryChange: (value: string) => void) {
  const [localValue, setLocalValue] = React.useState(search?.defaultValue ?? "");
  const value = search?.value ?? localValue;
  return {
    value,
    binding: search
      ? {
          value,
          onChange(next: string) {
            if (next === value) return;
            if (search.value === undefined) setLocalValue(next);
            search.onChange?.(next);
            onQueryChange(next);
          },
        }
      : undefined,
  };
}

export function ToolbarSearchField({
  label,
  placeholder,
  binding,
  kind,
}: ToolbarSearchProps & { binding?: ToolbarSearchBinding; kind: "table" | "list" }) {
  const zh = useMtone().locale === "zh";
  if (!binding) return null;
  const defaultLabel = kind === "table"
    ? (zh ? "搜索表格" : "Search table")
    : (zh ? "搜索列表" : "Search list");
  return (
    <Input.Search
      wrapperClassName={kind === "table" ? "mt-data-table-search" : "mt-data-list-search"}
      aria-label={label ?? defaultLabel}
      placeholder={placeholder ?? (zh ? "搜索…" : "Search…")}
      value={binding.value}
      onChange={(event) => binding.onChange(event.currentTarget.value)}
      allowClear
    />
  );
}
