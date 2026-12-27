import * as React from "react";
import { Button } from "./button";
import { cn } from "./classnames";
import { Select } from "./select";
import { PaginationControls } from "./pagination-controls";
import type { DataTablePagination } from "./table-types";

export const DEFAULT_TABLE_PAGE_SIZE = 15;
const DEFAULT_PAGE_SIZE_OPTIONS = [10, DEFAULT_TABLE_PAGE_SIZE, 20, 50, 100];

export function TablePaginationBar({
  config,
  total,
  current,
  pageSize,
  onChange,
  zh,
  placement,
  className,
  style,
}: {
  config: DataTablePagination;
  total: number;
  current: number;
  pageSize: number;
  onChange: (page: number, size: number) => void;
  zh: boolean;
  placement: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const count = Math.max(1, Math.ceil(total / pageSize));
  const [jump, setJump] = React.useState("");
  if (config.hideOnSinglePage && count <= 1) return null;
  const change = (p: number, size = pageSize) => {
    if (!config.disabled)
      onChange(
        Math.min(Math.max(1, p), Math.max(1, Math.ceil(total / size))),
        size,
      );
  };
  return (
    <nav
      aria-label={zh ? "分页" : "Pagination"}
      className={cn(
        "mt-pagination",
        "mt-table-pagination",
        placement.endsWith("Center") && "mt-pagination-center",
        (placement.endsWith("Start") || placement.endsWith("Left")) &&
          "mt-pagination-start",
        config.className,
        className,
      )}
      style={{ ...config.style, ...style }}
      data-size={config.size ?? "md"}
      data-page-size={config.showSizeChanger || undefined}
      data-quick-jump={config.showQuickJumper || undefined}
    >
      <span className="mt-pagination-total" data-custom={Boolean(config.showTotal) || undefined}>
        {config.showTotal
          ? config.showTotal(
              total,
              total
                ? [
                    Math.min((current - 1) * pageSize + 1, total),
                    Math.min(current * pageSize, total),
                  ]
                : [0, 0],
            )
          : zh
            ? `共 ${total} 条`
            : `${total} items`}
      </span>
      <PaginationControls
        count={count}
        current={current}
        disabled={config.disabled}
        simple={config.simple}
        zh={zh}
        onPageChange={change}
        renderItem={(page, type, label) => {
          const node = <span>{label}</span>;
          return config.itemRender ? config.itemRender(page, type, node) : node;
        }}
      />
      {config.showSizeChanger && (
        <Select
          className="mt-table-page-size"
          label={zh ? "每页条数" : "Page size"}
          disabled={config.disabled}
          value={String(pageSize)}
          onValueChange={(value) => {
            if (value !== null) change(1, Number(value));
          }}
          options={[
            ...new Set([
              ...(config.pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS).map(Number),
              pageSize,
            ]),
          ]
            .filter((s) => s > 0)
            .sort((a, b) => a - b)
            .map((s) => ({
              value: String(s),
              label: `${s}${zh ? " 条/页" : " / page"}`,
            }))}
        />
      )}
      {config.showQuickJumper && (
        <form
          className="mt-table-quick-jump"
          onSubmit={(e) => {
            e.preventDefault();
            const value = Number(jump);
            if (Number.isFinite(value) && value > 0) change(Math.floor(value));
            setJump("");
          }}
        >
          <label>
            {zh ? "跳至" : "Go to"}{" "}
            <input
              className="mt-input"
              inputMode="numeric"
              aria-label={zh ? "跳转页码" : "Go to page"}
              disabled={config.disabled}
              value={jump}
              onChange={(e) => setJump(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={config.disabled}>
            {zh ? "跳转" : "Go"}
          </Button>
        </form>
      )}
    </nav>
  );
}
