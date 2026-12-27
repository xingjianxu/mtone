import * as React from "react";
import {
  ChevronLeft,
  Download,
  Ellipsis,
  File,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  Trash2,
  Upload as UploadIcon,
  X,
} from "lucide-react";
import { Button } from "./button";
import { Empty } from "./empty";
import { cn } from "./classnames";
import { useMtone } from "./theme-provider";
import { Upload, type UploadContext } from "./data";
import { DataTable } from "./data-table";
import type { DataTableColumn } from "./table-types";
import { Drawer } from "./drawer";
import { Checkbox, RadioGroup } from "./selection-controls";
import { Dialog, ConfirmDialog } from "./dialog";
import { Popover } from "./popover";
import { Icon } from "./icon";
import { Input } from "./input";
import { Select } from "./select";
import { Breadcrumb } from "./navigation";
import { SplitterLayout } from "./splitter";
import { Toolbar } from "./toolbar";
import { Tree } from "./tree";
import type { TreeItem } from "./tree-types";
import { fileManagerIndex } from "./file-manager-model";

export interface FileManagerEntry {
  id: string;
  parentId: string | null;
  kind: "file" | "folder";
  name: string;
  /** File size in bytes. */
  size?: number;
  /** ISO timestamp. */
  updatedAt?: string;
  mimeType?: string;
}
export type FileManagerView = "list" | "grid";
const fileManagerViews = ["list", "grid"] as const;
function availableViews(allowed: readonly FileManagerView[] | undefined) {
  const valid = [...new Set(allowed)].filter(
    (view) => view === "list" || view === "grid",
  );
  return valid.length ? valid : fileManagerViews;
}
export type FileManagerAction =
  | "createFolder"
  | "rename"
  | "move"
  | "download"
  | "delete"
  | "upload"
  | "preview";
type Operation = void | Promise<unknown>;
export interface FileManagerProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  entries: readonly FileManagerEntry[];
  rootLabel?: string;
  defaultFolderId?: string | null;
  defaultView?: FileManagerView;
  /** Defaults to both views. A single allowed view hides the mode picker. */
  allowedViews?: readonly FileManagerView[];
  onFolderChange?: (folderId: string | null) => void;
  /** Notifies a user-initiated switch, not normalization of allowedViews. */
  onViewChange?: (view: FileManagerView) => void;
  renderPreview?: (entry: FileManagerEntry) => React.ReactNode;
  renderThumbnail?: (entry: FileManagerEntry) => React.ReactNode;
  /** The current folder (null at root) is supplied for creation and upload. */
  can?: (action: FileManagerAction, entry: FileManagerEntry | null) => boolean;
  canMoveTo?: (
    parentId: string | null,
    entries: readonly FileManagerEntry[],
  ) => boolean;
  onCreateFolder?: (name: string, parentId: string | null) => Operation;
  onRename?: (entry: FileManagerEntry, name: string) => Operation;
  onMove?: (
    entries: readonly FileManagerEntry[],
    parentId: string | null,
  ) => Operation;
  onDownload?: (entries: readonly FileManagerEntry[]) => Operation;
  onDelete?: (entries: readonly FileManagerEntry[]) => Operation;
  onUpload?: (
    file: File,
    context: UploadContext & { parentId: string | null },
  ) => Promise<unknown>;
  uploadAccept?: string;
  uploadMaxSize?: number;
}
const labels = {
  en: {
    root: "Files",
    folders: "Folders",
    search: "Search this folder",
    list: "List view",
    grid: "Grid view",
    view: "File view",
    createFolder: "New folder",
    upload: "Upload",
    name: "Name",
    modified: "Modified",
    size: "Size",
    preview: "Preview",
    move: "Move",
    download: "Download",
    delete: "Delete",
    rename: "Rename",
    closePreview: "Close preview",
    noMatch: "No matching files",
    empty: "This folder is empty",
    selectAll: "Select visible items",
    clear: "Clear selection",
    more: "Actions",
    select: "Select",
    cancel: "Cancel",
    save: "Save",
    destination: "Destination",
    invalid: "Enter a valid name.",
    failure: "Operation failed. Please try again.",
    removeDetails: "Delete these items? This cannot be undone here.",
    parent: "Go to parent folder",
    sort: "Sort by",
    ascending: "Ascending",
    descending: "Descending",
    path: "Folder path",
    uploadDetails: "Closing this dialog cancels unfinished uploads.",
    folder: "Folder",
  },
  zh: {
    root: "文件",
    folders: "目录",
    search: "搜索此文件夹",
    list: "列表视图",
    grid: "网格视图",
    view: "文件视图",
    createFolder: "新建文件夹",
    upload: "上传",
    name: "名称",
    modified: "修改时间",
    size: "大小",
    preview: "预览",
    move: "移动",
    download: "下载",
    delete: "删除",
    rename: "重命名",
    closePreview: "关闭预览",
    noMatch: "没有匹配的文件",
    empty: "此文件夹为空",
    selectAll: "选择可见项目",
    clear: "取消选择",
    more: "操作",
    select: "选择",
    cancel: "取消",
    save: "保存",
    destination: "目标文件夹",
    invalid: "请输入有效的名称。",
    failure: "操作失败，请重试。",
    removeDetails: "确定删除这些项目？此处无法撤销。",
    parent: "返回上级目录",
    sort: "排序依据",
    ascending: "升序",
    descending: "降序",
    path: "目录路径",
    uploadDetails: "关闭此窗口会取消尚未完成的上传。",
    folder: "文件夹",
  },
} as const;
type Sort = "name" | "modified" | "size";
type EntryAction = "preview" | "rename" | "download" | "move" | "delete";
type DialogState =
  | { kind: "createFolder"; folderId: string | null }
  | { kind: "upload"; folderId: string | null }
  | {
      kind: "rename" | "move" | "delete";
      entries: readonly FileManagerEntry[];
    };
const keyFor = (id: string | null) => (id === null ? "root" : `folder:${id}`);
const entryActions = [
  "preview",
  "rename",
  "download",
  "move",
  "delete",
] as const;
const dirId = (key: string) =>
  key === "root" ? null : key.slice("folder:".length);
function EntryIcon({ entry }: { entry: FileManagerEntry }) {
  const suffix = entry.name.toLowerCase().split(".").pop() ?? "";
  const Icon =
    entry.kind === "folder"
      ? Folder
      : entry.mimeType?.startsWith("image/") ||
          /^(png|jpe?g|gif|svg|webp|avif)$/.test(suffix)
        ? FileImage
        : /^(csv|xlsx?|ods)$/.test(suffix)
          ? FileSpreadsheet
          : /^(pdf|txt|md|docx?)$/.test(suffix)
            ? FileText
            : File;
  return (
    <Icon
      size={16}
      aria-hidden
      className={cn(
        "mt-file-manager-icon",
        entry.kind === "folder" && "mt-file-manager-folder-icon",
      )}
    />
  );
}
function More({
  name,
  options,
  onAction,
}: {
  name: string;
  options: { key: EntryAction; label: string }[];
  onAction: (key: EntryAction, opener: HTMLElement | null) => void;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);
  if (!options.length) return null;
  return (
    <Popover.Menu
      trigger={
        <Button ref={ref} variant="ghost" size="sm" iconOnly aria-label={name}>
          <Ellipsis />
        </Button>
      }
      items={options.map(({ key, label }) => ({
        key,
        label,
        danger: key === "delete",
        onSelect: () => onAction(key, ref.current),
      }))}
    />
  );
}

export function FileManager({
  entries,
  rootLabel,
  defaultFolderId = null,
  defaultView = "list",
  allowedViews,
  onFolderChange,
  onViewChange,
  renderPreview,
  renderThumbnail,
  can,
  canMoveTo,
  onCreateFolder,
  onRename,
  onMove,
  onDownload,
  onDelete,
  onUpload,
  uploadAccept,
  uploadMaxSize,
  className,
  onKeyDown,
  ...rest
}: FileManagerProps) {
  const zh = useMtone().locale === "zh";
  const t = labels[zh ? "zh" : "en"];
  const language = zh ? "zh-CN" : "en";
  const root = rootLabel ?? t.root;
  const element = React.useRef<HTMLDivElement>(null);
  const folderButton = React.useRef<HTMLButtonElement>(null);
  const previewOrigin = React.useRef<HTMLElement>(null);
  const index = React.useMemo(() => fileManagerIndex(entries), [entries]);
  const [requested, setFolder] = React.useState(defaultFolderId);
  const folderId = index.route(requested) ? requested : null;
  const path = index.route(folderId) ?? [];
  const resolve = (id: string | null) =>
    id === null ? null : (index.byId.get(id) ?? null);
  const folder = resolve(folderId);
  const [query, setQuery] = React.useState("");
  const views = availableViews(allowedViews);
  const [previousView, setView] = React.useState(defaultView);
  const view = views.find((option) => option === previousView) ?? views[0]!;
  // Keep the fallback when more modes become available again.
  if (view !== previousView) setView(view);
  const [sort, setSort] = React.useState<Sort>("name");
  const [reverse, setReverse] = React.useState(false);
  const [selectedIds, select] = React.useState<Set<string>>(() => new Set());
  const [expanded, setExpanded] = React.useState(() => [
    "root",
    ...path.map((x) => keyFor(x.id)),
  ]);
  const [layout, setLayout] = React.useState<"compact" | "medium" | "wide">(
    "wide",
  );
  const resolvedRequested = React.useRef(requested === folderId);
  const [treeOpen, setTreeOpen] = React.useState(false);
  const [previewId, setPreview] = React.useState<string | null>(null);
  const [dialog, setDialog] = React.useState<DialogState | null>(null);
  const [field, setField] = React.useState("");
  const [destination, setDestination] = React.useState("");
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const running = React.useRef(false);
  const compact = layout === "compact";
  const previewInDrawer = layout !== "wide";

  React.useEffect(() => {
    const target = element.current;
    if (!target) return;
    let frame: number | undefined;
    let observed: "compact" | "medium" | "wide" = "wide";
    const measure = (width: number, defer: boolean) => {
      if (width <= 0) return;
      const next = width < 680 ? "compact" : width < 1000 ? "medium" : "wide";
      if (next === observed) return;
      observed = next;
      if (frame !== undefined) cancelAnimationFrame(frame);
      if (defer) {
        // Layout changes can resize the observed host; stay out of this delivery cycle.
        frame = requestAnimationFrame(() => {
          frame = undefined;
          setLayout(next);
        });
      } else {
        setLayout(next);
      }
    };
    const onResize = () => measure(target.getBoundingClientRect().width, false);
    onResize();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) measure(entry.contentRect.width, true);
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);
  React.useEffect(() => {
    if (requested === folderId) {
      if (!resolvedRequested.current) {
        resolvedRequested.current = true;
        const keys = (index.route(requested) ?? []).map((x) => keyFor(x.id));
        setExpanded((old) => [...new Set([...old, "root", ...keys])]);
      }
      return;
    }
    // An initial destination may become available only after the caller loads data.
    if (!resolvedRequested.current) return;
    setFolder(null);
    setQuery("");
    select(new Set());
    setPreview(null);
    onFolderChange?.(null);
  }, [requested, folderId, index, onFolderChange]);
  React.useEffect(() => {
    if (!compact) setTreeOpen(false);
  }, [compact]);

  const permitted = (
    action: FileManagerAction,
    item: FileManagerEntry | null,
  ) => can?.(action, item) ?? true;
  const children = index.children.get(folderId) ?? [];
  const text = query.trim().toLocaleLowerCase(language);
  const collator = new Intl.Collator(language, {
    numeric: true,
    sensitivity: "base",
  });
  const files = children
    .filter((x) => x.name.toLocaleLowerCase(language).includes(text))
    .sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
      const primary =
        sort === "size"
          ? (a.size ?? -1) - (b.size ?? -1)
          : sort === "modified"
            ? (Date.parse(a.updatedAt ?? "") || 0) -
              (Date.parse(b.updatedAt ?? "") || 0)
            : 0;
      return (reverse ? -1 : 1) * (primary || collator.compare(a.name, b.name));
    });
  const selected = files.filter((x) => selectedIds.has(x.id));
  const currentPreview = children.find(
    (x) => x.id === previewId && x.kind === "file",
  );
  const preview =
    currentPreview && renderPreview && permitted("preview", currentPreview)
      ? currentPreview
      : undefined;
  const date = new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const modified = (x: FileManagerEntry) => {
    const time = Date.parse(x.updatedAt ?? "");
    return Number.isFinite(time) ? date.format(time) : "—";
  };
  const size = (x: FileManagerEntry) => {
    const n = x.size;
    if (x.kind === "folder" || n === undefined || !Number.isFinite(n) || n < 0)
      return "—";
    if (n < 1024) return `${n} B`;
    const unit = Math.min(3, Math.floor(Math.log(n) / Math.log(1024)));
    return `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(n / 1024 ** unit)} ${["B", "KB", "MB", "GB"][unit]}`;
  };
  const treeItems = React.useMemo(() => {
    function branch(id: string | null): TreeItem[] {
      return (index.children.get(id) ?? [])
        .filter((x) => x.kind === "folder")
        .map((x) => ({
          id: keyFor(x.id),
          label: x.name,
          children: branch(x.id),
        }));
    }
    return [{ id: "root", label: root, children: branch(null) }];
  }, [index, root]);

  function navigate(next: string | null) {
    const route = index.route(next);
    if (!route) return;
    setTreeOpen(false);
    setExpanded((old) => [
      ...new Set([...old, "root", ...route.map((x) => keyFor(x.id))]),
    ]);
    resolvedRequested.current = true;
    setFolder(next);
    if (next === folderId) return;
    setQuery("");
    select(new Set());
    setPreview(null);
    setNotice("");
    onFolderChange?.(next);
  }
  function openPreview(item: FileManagerEntry, origin: HTMLElement | null) {
    previewOrigin.current = origin;
    setPreview(item.id);
  }
  function closePreview() {
    setPreview(null);
    if (!previewInDrawer && previewOrigin.current?.isConnected)
      previewOrigin.current.focus();
  }
  function openAction(next: DialogState) {
    if (running.current) return;
    setError("");
    setNotice("");
    setDestination("");
    setField(next.kind === "rename" ? next.entries[0].name : "");
    setDialog(next);
  }
  function closeAction() {
    if (!running.current) setDialog(null);
  }
  async function transact(op: () => Operation, inDialog: boolean) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await op();
      if (inDialog) {
        setDialog(null);
        select(new Set());
      }
    } catch {
      if (inDialog) setError(t.failure);
      else setNotice(t.failure);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  const available = (key: EntryAction, rows: readonly FileManagerEntry[]) => {
    if (!rows.length || !rows.every((x) => permitted(key, x))) return false;
    switch (key) {
      case "preview":
        return rows.length === 1 && rows[0].kind === "file" && !!renderPreview;
      case "rename":
        return rows.length === 1 && !!onRename;
      case "download":
        return !!onDownload;
      case "move":
        return !!onMove;
      case "delete":
        return !!onDelete;
    }
  };
  function act(
    key: EntryAction,
    rows: readonly FileManagerEntry[],
    opener: HTMLElement | null = null,
  ) {
    if (!available(key, rows)) return;
    if (key === "preview") openPreview(rows[0], opener);
    else if (key === "download") void transact(() => onDownload?.(rows), false);
    else openAction({ kind: key, entries: rows });
  }
  const folderTree = (
    <Tree
      label={t.folders}
      items={treeItems}
      value={keyFor(folderId)}
      onValueChange={(key) => navigate(dirId(key))}
      expanded={expanded}
      onExpandedChange={setExpanded}
      showIcon
    />
  );
  const checkbox = (entry: FileManagerEntry) => (
    <Checkbox
      aria-label={`${t.select} ${entry.name}`}
      checked={selectedIds.has(entry.id)}
      onCheckedChange={() =>
        select((old) => {
          const next = new Set(old);
          if (next.has(entry.id)) next.delete(entry.id);
          else next.add(entry.id);
          return next;
        })
      }
    />
  );
  const allChecked = files.length > 0 && selected.length === files.length;
  const selectAll = (
    <Checkbox
      label={view === "grid" || compact ? t.selectAll : undefined}
      aria-label={t.selectAll}
      checked={allChecked}
      indeterminate={selected.length > 0 && !allChecked}
      disabled={!files.length}
      onCheckedChange={() =>
        select(allChecked ? new Set() : new Set(files.map((x) => x.id)))
      }
    />
  );
  const nameControl = (entry: FileManagerEntry, icon = true) => {
    const content = (
      <>
        {icon && <EntryIcon entry={entry} />}
        <span className="mt-file-manager-entry-label" title={entry.name}>
          {entry.name}
        </span>
      </>
    );
    return entry.kind === "folder" || available("preview", [entry]) ? (
      <Button
        variant="ghost"
        onClick={(e) =>
          entry.kind === "folder"
            ? navigate(entry.id)
            : openPreview(entry, e.currentTarget)
        }
      >
        {content}
      </Button>
    ) : (
      <span className="mt-file-manager-static-name">{content}</span>
    );
  };
  const more = (x: FileManagerEntry) => (
    <More
      name={`${t.more}: ${x.name}`}
      options={entryActions
        .filter((key) => available(key, [x]))
        .map((key) => ({ key, label: t[key] }))}
      onAction={(key, opener) => act(key, [x], opener)}
    />
  );
  const sortKeys = ["name", "modified", "size"] as const;
  const sortHead = (key: Sort) => (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        setReverse(sort === key ? !reverse : false);
        setSort(key);
      }}
    >
      {t[key]}
      {sort === key && <span aria-hidden="true">{reverse ? "↓" : "↑"}</span>}
    </Button>
  );
  const sortHeaderAttrs = (key: Sort) => ({
    "aria-sort":
      sort === key
        ? reverse
          ? ("descending" as const)
          : ("ascending" as const)
        : undefined,
  });
  const columns: DataTableColumn<FileManagerEntry>[] = [
    {
      key: "select",
      title: selectAll,
      width: 44,
      render: (_, x) => checkbox(x),
    },
    {
      key: "name",
      title: sortHead("name"),
      onHeaderCell: () => sortHeaderAttrs("name"),
      render: (_, x) => nameControl(x),
    },
    {
      key: "modified",
      title: sortHead("modified"),
      onHeaderCell: () => sortHeaderAttrs("modified"),
      width: 170,
      render: (_, x) => modified(x),
    },
    {
      key: "size",
      title: sortHead("size"),
      onHeaderCell: () => sortHeaderAttrs("size"),
      width: 90,
      render: (_, x) => size(x),
    },
    { key: "actions", title: "", width: 46, render: (_, x) => more(x) },
  ];
  const moveEntries =
    dialog?.kind === "move"
      ? dialog.entries.flatMap((e) => {
          const now = resolve(e.id);
          return now ? [now] : [];
        })
      : [];
  const moveIds = new Set(moveEntries.map((x) => x.id));
  const allowedDestination = (target: string | null) => {
    const route = index.route(target);
    return (
      !!route &&
      dialog?.kind === "move" &&
      moveEntries.length === dialog.entries.length &&
      !moveEntries.every((e) => e.parentId === target) &&
      !route.some((e) => moveIds.has(e.id)) &&
      (canMoveTo?.(target, moveEntries) ?? true)
    );
  };
  const previewBody = preview && (
    <>
      <div className="mt-file-manager-preview-content">
        {renderPreview?.(preview)}
      </div>
      <p>
        <strong>{preview.name}</strong>
      </p>
      <dl>
        <dt>{t.modified}</dt>
        <dd>{modified(preview)}</dd>
        <dt>{t.size}</dt>
        <dd>{size(preview)}</dd>
      </dl>
    </>
  );
  const empty = <Empty title={text ? t.noMatch : t.empty} />;
  const content = (
    <div className="mt-file-manager-content">
      {view === "list" && !compact ? (
        <DataTable<FileManagerEntry>
          data={files}
          columns={columns}
          rowKey="id"
          bordered={false}
          pagination={false}
          selectedKeys={[...selectedIds]}
          empty={empty}
        />
      ) : (
        <>
          <div className="mt-file-manager-select-all">{selectAll}</div>
          {!files.length ? (
            empty
          ) : (
            <ul
              className={cn(
                "mt-file-manager-items",
                view === "grid" && "mt-file-manager-grid",
              )}
            >
              {files.map((x) => (
                <li
                  key={x.id}
                  data-selected={selectedIds.has(x.id) || undefined}
                >
                  {checkbox(x)}
                  <div className="mt-file-manager-item-text">
                    {view === "grid" && (
                      <div
                        className="mt-file-manager-thumbnail"
                        aria-hidden="true"
                      >
                        {(x.kind === "file"
                          ? renderThumbnail?.(x)
                          : undefined) ?? <EntryIcon entry={x} />}
                      </div>
                    )}
                    {nameControl(x, view !== "grid")}
                    <small>
                      {x.kind === "folder"
                        ? t.folder
                        : `${size(x)} · ${modified(x)}`}
                    </small>
                  </div>
                  {more(x)}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
  return (
    <div
      {...rest}
      ref={element}
      data-compact={compact ? "" : undefined}
      data-view={view}
      className={cn("mt-file-manager", className)}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (
          !e.defaultPrevented &&
          e.key === "Escape" &&
          preview &&
          !previewInDrawer &&
          !dialog &&
          !treeOpen
        ) {
          closePreview();
          e.stopPropagation();
        }
      }}
    >
      <div className="mt-file-manager-toolbar">
        <Toolbar
          aria-label={root}
          background="white"
          start={
            <>
              {compact && (
                <Button
                  ref={folderButton}
                  variant="ghost"
                  iconOnly
                  aria-label={t.folders}
                  onClick={() => setTreeOpen(true)}
                >
                  <Folder />
                </Button>
              )}
              {compact && folder && (
                <Button
                  variant="ghost"
                  iconOnly
                  aria-label={t.parent}
                  onClick={() => navigate(folder.parentId)}
                >
                  <ChevronLeft />
                </Button>
              )}
              <Breadcrumb
                aria-label={t.path}
                items={[
                  { label: root, onClick: () => navigate(null) },
                  ...path.map((x) => ({
                    label: x.name,
                    onClick: () => navigate(x.id),
                  })),
                ]}
              />
            </>
          }
          search={
            <Input.Search
              type="search"
              aria-label={t.search}
              placeholder={t.search}
              value={query}
              onChange={(e) => {
                setQuery(e.currentTarget.value);
                select(new Set());
              }}
            />
          }
          end={
            <>
              {(compact || view === "grid") && (
                <Select
                  label={t.sort}
                  value={`${sort}:${reverse ? "desc" : "asc"}`}
                  options={sortKeys.flatMap((key) =>
                    [false, true].map((rev) => ({
                      value: `${key}:${rev ? "desc" : "asc"}`,
                      label: `${t[key]} · ${rev ? t.descending : t.ascending}`,
                    })),
                  )}
                  onValueChange={(value) => {
                    if (!value) return;
                    const [key, direction] = value.split(":") as [Sort, string];
                    setSort(key);
                    setReverse(direction === "desc");
                  }}
                />
              )}
              {views.length > 1 && (
                <RadioGroup
                  label={t.view}
                  variant="segmented"
                  value={view}
                  options={views.map((mode) => ({
                    value: mode,
                    label: (
                      <span title={t[mode]}>
                        <Icon
                          icon={mode === "list" ? List : LayoutGrid}
                          label={t[mode]}
                        />
                      </span>
                    ),
                  }))}
                  onValueChange={(value) => {
                    const next = views.find((mode) => mode === value);
                    if (!next || next === view) return;
                    setView(next);
                    onViewChange?.(next);
                  }}
                />
              )}
              {onCreateFolder && permitted("createFolder", folder) && (
                <Button
                  iconOnly={compact}
                  aria-label={t.createFolder}
                  leftSection={<FolderPlus aria-hidden="true" />}
                  onClick={() => openAction({ kind: "createFolder", folderId })}
                >
                  {!compact && <span>{t.createFolder}</span>}
                </Button>
              )}
              {onUpload && permitted("upload", folder) && (
                <Button
                  variant="solid"
                  tone="accent"
                  iconOnly={compact}
                  aria-label={t.upload}
                  leftSection={<UploadIcon aria-hidden="true" />}
                  onClick={() => openAction({ kind: "upload", folderId })}
                >
                  {!compact && <span>{t.upload}</span>}
                </Button>
              )}
            </>
          }
        />
      </div>
      {selected.length > 0 && (
        <div className="mt-file-manager-batch">
          <span role="status">
            {zh ? `已选 ${selected.length} 项` : `${selected.length} selected`}
          </span>
          {available("move", selected) && (
            <Button variant="ghost" onClick={() => act("move", selected)}>
              <Folder />
              {t.move}
            </Button>
          )}
          {available("download", selected) && (
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => act("download", selected)}
            >
              <Download />
              {t.download}
            </Button>
          )}
          {available("delete", selected) && (
            <Button variant="ghost" onClick={() => act("delete", selected)}>
              <Trash2 />
              {t.delete}
            </Button>
          )}
          <Button
            variant="ghost"
            iconOnly
            aria-label={t.clear}
            onClick={() => select(new Set())}
          >
            <X />
          </Button>
        </div>
      )}
      {notice && (
        <p className="mt-file-manager-feedback" role="alert">
          {notice}
        </p>
      )}
      <div className="mt-file-manager-workspace">
        {compact ? (
          content
        ) : (
          <div className="mt-file-manager-splitter-host">
            <SplitterLayout
              className="mt-file-manager-splitter"
              separatorVariant="quiet"
            >
              <SplitterLayout.Panel
                label={t.folders}
                defaultSize={200}
                min={140}
                max={320}
                groupResizeBehavior="preserve-pixel-size"
              >
                <div className="mt-file-manager-tree">{folderTree}</div>
              </SplitterLayout.Panel>
              <SplitterLayout.Panel>
                {/* Keep the splitter axis stable when the file preview opens. */}
                <div className="mt-file-manager-detail-pane">
                  {content}
                  {preview && !previewInDrawer && (
                    <aside
                      className="mt-file-manager-preview"
                      aria-label={t.preview}
                    >
                      <div className="mt-file-manager-preview-header">
                        <strong>{t.preview}</strong>
                        <Button
                          variant="ghost"
                          iconOnly
                          aria-label={t.closePreview}
                          onClick={closePreview}
                        >
                          <X />
                        </Button>
                      </div>
                      {previewBody}
                    </aside>
                  )}
                </div>
              </SplitterLayout.Panel>
            </SplitterLayout>
          </div>
        )}
      </div>
      <div className="mt-file-manager-footer" role="status">
        {zh
          ? `${files.length} 项`
          : `${files.length} ${files.length === 1 ? "item" : "items"}`}
      </div>
      {compact && (
        <Drawer
          title={t.folders}
          placement="left"
          open={treeOpen}
          onOpenChange={setTreeOpen}
          finalFocus={folderButton}
        >
          {folderTree}
        </Drawer>
      )}
      {previewInDrawer && (
        <Drawer
          title={t.preview}
          open={!!preview}
          onOpenChange={(next) => {
            if (!next) closePreview();
          }}
          finalFocus={previewOrigin}
          closeButton={{ label: t.closePreview }}
        >
          {previewBody}
        </Drawer>
      )}
      {dialog?.kind === "delete" && (
        <ConfirmDialog
          title={t.delete}
          danger
          open
          confirmText={t.delete}
          description={t.removeDetails}
          onOpenChange={(next) => {
            if (!next) closeAction();
          }}
          onConfirm={async () => {
            const current = dialog.entries.map((x) => resolve(x.id));
            if (!onDelete || current.some((x) => !x || !permitted("delete", x)))
              throw new Error(t.failure);
            await onDelete(current as FileManagerEntry[]);
            select(new Set());
          }}
        >
          <ul>
            {dialog.entries.map((x) => (
              <li key={x.id}>{x.name}</li>
            ))}
          </ul>
        </ConfirmDialog>
      )}
      {dialog && dialog.kind !== "delete" && (
        <Dialog
          title={t[dialog.kind]}
          open
          description={dialog.kind === "upload" ? t.uploadDetails : undefined}
          onOpenChange={(next) => {
            if (!next) closeAction();
          }}
        >
          {dialog.kind === "upload" ? (
            <Upload
              accept={uploadAccept}
              maxSize={uploadMaxSize}
              upload={(file, context) =>
                onUpload &&
                index.route(dialog.folderId) &&
                permitted("upload", resolve(dialog.folderId))
                  ? onUpload(file, { ...context, parentId: dialog.folderId })
                  : Promise.reject(new Error(t.failure))
              }
            />
          ) : (
            <form
              className="mt-file-manager-form"
              onSubmit={(e) => {
                e.preventDefault();
                const name = field.trim();
                if (
                  dialog.kind !== "move" &&
                  (!name ||
                    name === "." ||
                    name === ".." ||
                    /[/\\\x00-\x1f]/.test(name))
                ) {
                  setError(t.invalid);
                  return;
                }
                void transact(() => {
                  if (dialog.kind === "createFolder") {
                    if (
                      !onCreateFolder ||
                      !index.route(dialog.folderId) ||
                      !permitted("createFolder", resolve(dialog.folderId))
                    )
                      throw new Error(t.failure);
                    return onCreateFolder(name, dialog.folderId);
                  }
                  if (!("entries" in dialog)) throw new Error(t.failure);
                  const current = dialog.entries.map((x) => resolve(x.id));
                  if (current.some((x) => !x || !permitted(dialog.kind, x)))
                    throw new Error(t.failure);
                  if (dialog.kind === "rename" && onRename)
                    return onRename(current[0]!, name);
                  const target = dirId(destination);
                  if (
                    dialog.kind === "move" &&
                    onMove &&
                    destination &&
                    allowedDestination(target)
                  )
                    return onMove(current as FileManagerEntry[], target);
                  throw new Error(t.failure);
                }, true);
              }}
            >
              {dialog.kind === "move" ? (
                <div className="mt-file-manager-field">
                  <span aria-hidden="true">{t.destination}</span>
                  <Select
                    label={t.destination}
                    placeholder={t.destination}
                    value={destination || null}
                    onValueChange={(value) => setDestination(value ?? "")}
                    required
                    options={[
                      ...(allowedDestination(null)
                        ? [{ value: "root", label: root }]
                        : []),
                      ...[...index.byId.values()]
                        .filter(
                          (x) =>
                            x.kind === "folder" && allowedDestination(x.id),
                        )
                        .map((x) => ({
                          value: keyFor(x.id),
                          label: index
                            .route(x.id)!
                            .map((f) => f.name)
                            .join(" / "),
                        })),
                    ]}
                  />
                </div>
              ) : (
                <div className="mt-file-manager-field">
                  <span aria-hidden="true">{t.name}</span>
                  <Input
                    aria-label={t.name}
                    value={field}
                    onChange={(e) => setField(e.currentTarget.value)}
                    required
                  />
                </div>
              )}
              {error && <p role="alert">{error}</p>}
              <div className="mt-file-manager-form-buttons">
                <Button type="button" disabled={busy} onClick={closeAction}>
                  {t.cancel}
                </Button>
                <Button
                  type="submit"
                  disabled={busy || (dialog.kind === "move" && !destination)}
                  variant="solid"
                  tone="accent"
                >
                  {dialog.kind === "move" ? t.move : t.save}
                </Button>
              </div>
            </form>
          )}
        </Dialog>
      )}
    </div>
  );
}
