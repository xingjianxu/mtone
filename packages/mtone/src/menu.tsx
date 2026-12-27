import React, { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Menubar as BMenubar } from "@base-ui/react/menubar";
import { Menu as BMenu } from "@base-ui/react/menu";
import { ContextMenu as BContextMenu } from "@base-ui/react/context-menu";
import { useDirection } from "@base-ui/react/direction-provider";
import { Button } from "./button";
import { cn } from "./classnames";
import { useFieldsetDisabled } from "./fieldset-context";
import { useMtone } from "./theme-provider";
import type { OpenProps } from "./interaction-types";
import {
  MenuSurfaceOwnerContext,
  FloatingSurface,
  type FloatingLayoutProps,
} from "./floating-surface";

export interface MenuItem {
  type?: "item";
  icon?: React.ReactNode;
  key: string;
  label: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
  onSelect?: () => void;
  /** Nonempty children open a submenu; parent callbacks are not invoked. */
  children?: MenuEntry[];
}
export interface MenuGroup {
  type: "group";
  key: string;
  label: React.ReactNode;
  children: MenuEntry[];
}
export interface MenuDivider {
  type: "divider";
  key: string;
}
export interface MenuCheckboxItem extends Omit<
  MenuItem,
  "type" | "children" | "onSelect"
> {
  type: "checkbox";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  closeOnClick?: boolean;
}
export interface MenuRadioGroup {
  type: "radio-group";
  key: string;
  label: React.ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: Omit<MenuItem, "type" | "children" | "onSelect">[];
}
export type MenuEntry =
  MenuItem | MenuGroup | MenuDivider | MenuCheckboxItem | MenuRadioGroup;
export interface MenuProps {
  items: MenuEntry[];
  onSelect?: (key: string) => void;
  /** Accessible name for an inline menu. */
  label?: string;
  className?: string;
}
export interface PopoverMenuProps
  extends OpenProps, FloatingLayoutProps, Omit<MenuProps, "className"> {
  trigger: string | React.ReactElement;
  /** Preferred side. The menu can flip when space is limited. */
  side?: "top" | "bottom" | "left" | "right";
  /** Whether a mouse hover can open the menu in addition to normal presses. */
  triggerMode?: "click" | "hover";
}
const InlineMenuContext = React.createContext(false);

function MenuItemLabel({ item }: { item: Pick<MenuItem, "label" | "icon"> }) {
  return (
    <span className="mt-menu-label">
      <span aria-hidden="true" className="mt-menu-icon">
        {item.icon}
      </span>
      <span className="mt-menu-text">{item.label}</span>
    </span>
  );
}
type InlineRowProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  className: string;
};
function InlineMenuButton({ className, ...props }: InlineRowProps) {
  return (
    <button
      {...props}
      type="button"
      role={props.role ?? "menuitem"}
      tabIndex={-1}
      data-disabled={props.disabled ? "" : undefined}
      className={cn(className, "mt-inline-menu-item")}
    />
  );
}
function InlineMenuGroup({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="mt-menu-group">
      <div className="mt-menu-group-label" id={id}>
        {label}
      </div>
      {children}
    </div>
  );
}
function InlineMenuCheckbox({
  item,
  className,
}: {
  item: MenuCheckboxItem;
  className: string;
}) {
  const [local, setLocal] = useState(item.defaultChecked ?? false);
  const checked = item.checked ?? local;
  return (
    <InlineMenuButton
      className={className}
      role="menuitemcheckbox"
      aria-checked={checked}
      disabled={item.disabled}
      onClick={() => {
        if (item.checked === undefined) setLocal(!checked);
        item.onCheckedChange?.(!checked);
      }}
    >
      <MenuItemLabel item={item} />
      {item.shortcut && <span className="mt-shortcut">{item.shortcut}</span>}
      {checked && <span aria-hidden="true">✓</span>}
    </InlineMenuButton>
  );
}
function InlineMenuRadioGroup({ item }: { item: MenuRadioGroup }) {
  const [local, setLocal] = useState(item.defaultValue);
  return (
    <InlineMenuGroup label={item.label}>
      {item.children.map((option) => {
        const checked = (item.value ?? local) === option.key;
        return (
          <InlineMenuButton
            key={option.key}
            className={cn("mt-menu-item", option.danger && "mt-danger")}
            role="menuitemradio"
            aria-checked={checked}
            disabled={option.disabled}
            onClick={() => {
              if (checked) return;
              if (item.value === undefined) setLocal(option.key);
              item.onValueChange?.(option.key);
            }}
          >
            <MenuItemLabel item={option} />
            {option.shortcut && (
              <span className="mt-shortcut">{option.shortcut}</span>
            )}
            {checked && <span aria-hidden="true">●</span>}
          </InlineMenuButton>
        );
      })}
    </InlineMenuGroup>
  );
}
const inlineMenuItemSelector =
  '[role="menuitem"]:not(:disabled, [data-disabled]), [role="menuitemcheckbox"]:not(:disabled, [data-disabled]), [role="menuitemradio"]:not(:disabled, [data-disabled])';

function InlineSubmenu({
  item,
  className,
  onSelect,
}: {
  item: MenuItem;
  className: string;
  onSelect?: MenuProps["onSelect"];
}) {
  const [open, setOpen] = useState(false);
  const direction = useDirection();
  const popup = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const focusOnOpen = React.useRef(false);
  const restoreOnClose = React.useRef(false);
  const firstItem = () =>
    popup.current?.querySelector<HTMLElement>(inlineMenuItemSelector);
  return (
    <BMenu.Root
      open={open}
      modal={false}
      onOpenChange={(next, details) => {
        if (next) {
          const event = details.event;
          focusOnOpen.current =
            details.reason !== "trigger-hover" &&
            (event instanceof KeyboardEvent ||
              (event instanceof MouseEvent && event.detail === 0));
          restoreOnClose.current = false;
        } else {
          const focused = trigger.current?.ownerDocument.activeElement;
          restoreOnClose.current =
            (details.reason === "escape-key" || details.reason === "item-press") &&
            (focused === trigger.current || !!popup.current?.contains(focused ?? null));
        }
        setOpen(next);
      }}
    >
      <BMenu.Trigger
        ref={trigger}
        disabled={item.disabled}
        openOnHover
        render={({ onKeyDown: _triggerKeys, ...props }) => (
          <InlineMenuButton
            {...props}
            role="menuitem"
            className={className}
            onKeyDown={(event) => {
              if (
                event.key !== (direction === "rtl" ? "ArrowLeft" : "ArrowRight")
              )
                return;
              event.preventDefault();
              focusOnOpen.current = true;
              if (open) firstItem()?.focus();
              else setOpen(true);
            }}
          >
            <MenuItemLabel item={item} />
            <ChevronRight
              className="mt-menu-submenu-arrow"
              aria-hidden="true"
            />
          </InlineMenuButton>
        )}
      />
      <FloatingSurface
        kind="submenu"
        popupRef={popup}
        finalFocus={() => restoreOnClose.current ? trigger.current : false}
        onKeyDown={(event) => {
          if (
            event.key !== (direction === "rtl" ? "ArrowRight" : "ArrowLeft") ||
            !(event.target instanceof Element) ||
            event.target.closest('[role="menu"]') !== event.currentTarget
          )
            return;
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }}
        initialFocus={() =>
          focusOnOpen.current ? (firstItem() ?? true) : false
        }
      >
        <PopupMenuItems items={item.children ?? []} onSelect={onSelect} />
      </FloatingSurface>
    </BMenu.Root>
  );
}
function MenuItems({ items, onSelect }: Pick<MenuProps, "items" | "onSelect">) {
  const inline = React.useContext(InlineMenuContext);
  return (
    <>
      {items.map((item, index) => {
        if (item.type === "divider")
          return inline ? (
            <hr key={item.key} className="mt-menu-divider" />
          ) : (
            <BMenu.Separator key={item.key} className="mt-menu-divider" />
          );
        if (item.type === "group")
          return inline ? (
            <InlineMenuGroup key={item.key} label={item.label}>
              <MenuItems items={item.children} onSelect={onSelect} />
            </InlineMenuGroup>
          ) : (
            <BMenu.Group key={item.key} className="mt-menu-group">
              <BMenu.GroupLabel className="mt-menu-group-label">
                {item.label}
              </BMenu.GroupLabel>
              <MenuItems items={item.children} onSelect={onSelect} />
            </BMenu.Group>
          );
        if (item.type === "radio-group")
          return inline ? (
            <InlineMenuRadioGroup key={item.key} item={item} />
          ) : (
            <BMenu.Group key={item.key} className="mt-menu-group">
              <BMenu.GroupLabel className="mt-menu-group-label">
                {item.label}
              </BMenu.GroupLabel>
              <BMenu.RadioGroup
                value={item.value}
                defaultValue={item.defaultValue}
                onValueChange={(value) => item.onValueChange?.(value)}
              >
                {item.children.map((option) => (
                  <BMenu.RadioItem
                    key={option.key}
                    value={option.key}
                    disabled={option.disabled}
                    className={cn("mt-menu-item", option.danger && "mt-danger")}
                    closeOnClick={false}
                  >
                    <MenuItemLabel item={option} />
                    {option.shortcut && (
                      <span className="mt-shortcut">{option.shortcut}</span>
                    )}
                    <BMenu.RadioItemIndicator>●</BMenu.RadioItemIndicator>
                  </BMenu.RadioItem>
                ))}
              </BMenu.RadioGroup>
            </BMenu.Group>
          );
        // Submenu portals insert focus guards between DOM siblings. Determine
        // row spacing from entries, not that transient DOM adjacency.
        const previous = items[index - 1];
        const spaced =
          previous != null &&
          previous.type !== "divider" &&
          previous.type !== "group" &&
          previous.type !== "radio-group";
        const className = cn(
          "mt-menu-item",
          spaced && "mt-menu-item-spaced",
          item.danger && "mt-danger",
        );
        if (item.type === "checkbox")
          return inline ? (
            <InlineMenuCheckbox
              key={item.key}
              item={item}
              className={className}
            />
          ) : (
            <BMenu.CheckboxItem
              key={item.key}
              className={className}
              disabled={item.disabled}
              checked={item.checked}
              defaultChecked={item.defaultChecked}
              closeOnClick={item.closeOnClick ?? false}
              onCheckedChange={(checked) => item.onCheckedChange?.(checked)}
            >
              <MenuItemLabel item={item} />
              {item.shortcut && (
                <span className="mt-shortcut">{item.shortcut}</span>
              )}
              <BMenu.CheckboxItemIndicator>✓</BMenu.CheckboxItemIndicator>
            </BMenu.CheckboxItem>
          );
        if (item.children?.length)
          return inline ? (
            <InlineSubmenu
              key={item.key}
              item={item}
              className={className}
              onSelect={onSelect}
            />
          ) : (
            <BMenu.SubmenuRoot key={item.key}>
              <BMenu.SubmenuTrigger
                className={className}
                disabled={item.disabled}
              >
                <MenuItemLabel item={item} />
                <ChevronRight
                  aria-hidden="true"
                  className="mt-menu-submenu-arrow"
                />
              </BMenu.SubmenuTrigger>
              <FloatingSurface kind="submenu">
                <MenuItems items={item.children} onSelect={onSelect} />
              </FloatingSurface>
            </BMenu.SubmenuRoot>
          );
        const select = () => {
          item.onSelect?.();
          onSelect?.(item.key);
        };
        return inline ? (
          <InlineMenuButton
            key={item.key}
            className={className}
            disabled={item.disabled}
            onClick={select}
          >
            <MenuItemLabel item={item} />
            {item.shortcut && (
              <span className="mt-shortcut">{item.shortcut}</span>
            )}
          </InlineMenuButton>
        ) : (
          <BMenu.Item
            key={item.key}
            className={className}
            disabled={item.disabled}
            onClick={select}
          >
            <MenuItemLabel item={item} />
            {item.shortcut && (
              <span className="mt-shortcut">{item.shortcut}</span>
            )}
          </BMenu.Item>
        );
      })}
    </>
  );
}
/** Commands in normal document flow, without a trigger or a floating surface. */
export function Menu({ items, onSelect, label, className }: MenuProps) {
  const { locale } = useMtone();
  const [itemFocused, setItemFocused] = useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const typed = React.useRef({ text: "", time: 0 });
  React.useLayoutEffect(() => {
    const menu = root.current;
    if (menu && !menu.contains(menu.ownerDocument.activeElement))
      setItemFocused(false);
  }, [items]);
  return (
    <div
      ref={root}
      role="menu"
      aria-label={label ?? (locale === "zh" ? "菜单" : "Menu")}
      tabIndex={itemFocused ? -1 : 0}
      className={cn("mt-inline-menu", className)}
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target))
          setItemFocused(event.target !== event.currentTarget);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setItemFocused(false);
      }}
      onKeyDown={(event) => {
        const menu = event.currentTarget;
        if (
          event.defaultPrevented ||
          !(event.target instanceof Element) ||
          event.target.closest('[role="menu"]') !== menu
        )
          return;
        const rows = Array.from(
          menu.querySelectorAll<HTMLElement>(inlineMenuItemSelector),
        ).filter((row) => row.closest('[role="menu"]') === menu);
        if (!rows.length) return;
        const index = rows.findIndex((row) => row === event.target);
        let next: HTMLElement | undefined;
        if (event.key === "ArrowDown") next = rows[(index + 1) % rows.length];
        else if (event.key === "ArrowUp")
          next = rows[index <= 0 ? rows.length - 1 : index - 1];
        else if (event.key === "Home") next = rows[0];
        else if (event.key === "End") next = rows[rows.length - 1];
        else if (
          event.key.length === 1 &&
          event.key !== " " &&
          !event.ctrlKey &&
          !event.altKey &&
          !event.metaKey &&
          !event.nativeEvent.isComposing
        ) {
          const time = Date.now();
          const key = event.key.toLocaleLowerCase();
          const text =
            time - typed.current.time < 500 ? typed.current.text + key : key;
          typed.current = { text, time };
          const repeated = [...text].every((letter) => letter === key);
          const query = repeated ? key : text;
          const start = repeated ? index + 1 : Math.max(0, index);
          for (let offset = 0; offset < rows.length; offset++) {
            const row = rows[(start + offset) % rows.length];
            if (
              row
                .querySelector(".mt-menu-text")
                ?.textContent?.trim()
                .toLocaleLowerCase()
                .startsWith(query)
            ) {
              next = row;
              break;
            }
          }
        }
        if (next) {
          event.preventDefault();
          next.focus();
        }
      }}
    >
      <InlineMenuContext.Provider value={true}>
        <MenuItems items={items} onSelect={onSelect} />
      </InlineMenuContext.Provider>
    </div>
  );
}
function PopupMenuItems(props: Pick<MenuProps, "items" | "onSelect">) {
  return (
    <InlineMenuContext.Provider value={false}>
      <MenuItems {...props} />
    </InlineMenuContext.Provider>
  );
}

export function PopoverMenu({
  trigger,
  triggerMode = "click",
  items,
  onOpenChange,
  onSelect,
  width,
  align,
  side,
  label,
  ...props
}: PopoverMenuProps) {
  const hover = triggerMode === "hover";
  // Base UI normally focuses the popup; a mouse hover must not move focus.
  const [openedByHover, setOpenedByHover] = useState(false);
  const triggerElement =
    typeof trigger === "string" ? (
      <Button preset="dropdown" style={{ width: "fit-content", maxWidth: "100%" }}>
        {trigger}
      </Button>
    ) : (
      trigger
    );
  const triggerProps = triggerElement.props as {
    disabled?: boolean;
    "aria-disabled"?: boolean | string;
  };
  const disabled = useFieldsetDisabled(triggerProps.disabled);
  const ariaDisabled =
    triggerProps["aria-disabled"] === true ||
    triggerProps["aria-disabled"] === "true";
  React.useEffect(() => {
    // A refused controlled intent must not affect a later programmatic open.
    if (openedByHover && (!hover || props.open === false)) setOpenedByHover(false);
  }, [hover, openedByHover, props.open]);
  const notifyOpenChange: BMenu.Root.Props["onOpenChange"] = onOpenChange;
  const handleHoverOpenChange: BMenu.Root.Props["onOpenChange"] = (next, details) => {
    if (
      next && (disabled || ariaDisabled ||
        details.trigger?.matches(':disabled, [aria-disabled="true"]'))
    ) {
      details.cancel();
      return;
    }
    notifyOpenChange?.(next, details);
    if (!details.isCanceled) {
      setOpenedByHover(next && details.reason === "trigger-hover");
    }
  };
  return (
    <BMenu.Root
      {...props}
      onOpenChange={hover ? handleHoverOpenChange : onOpenChange}
    >
      <BMenu.Trigger
        render={triggerElement}
        openOnHover={hover ? !ariaDisabled : undefined}
        disabled={hover ? disabled : undefined}
      />
      <FloatingSurface
        kind="menu"
        width={width}
        align={align}
        side={side}
        label={label}
        initialFocus={hover && openedByHover ? false : undefined}
      >
        <PopupMenuItems items={items} onSelect={onSelect} />
      </FloatingSurface>
    </BMenu.Root>
  );
}
/** A top-level application menu. Keys must be unique within the bar. */
export interface MenubarMenu extends FloatingLayoutProps {
  key: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  items: MenuEntry[];
}
export interface MenubarProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "children">,
    FloatingLayoutProps {
  menus: MenubarMenu[];
  openKey?: string | null;
  defaultOpenKey?: string | null;
  onOpenChange?: (key: string | null) => void;
  onSelect?: (itemKey: string, menuKey: string) => void;
  disabled?: boolean;
  loop?: boolean;
  trigger?: "click" | "hover";
}
/** Coordinated command menus, sharing Menu items and floating surfaces. */
export function Menubar({
  menus,
  openKey,
  defaultOpenKey = null,
  onOpenChange,
  onSelect,
  disabled = false,
  loop = true,
  trigger = "click",
  width,
  align,
  className,
  ...props
}: MenubarProps) {
  const ownerId = useId();
  const barRef = React.useRef<HTMLDivElement>(null);
  const [localKey, setLocalKey] = useState<string | null>(defaultOpenKey);
  const activeKey = openKey === undefined ? localKey : openKey;
  const activeRef = React.useRef(activeKey);
  activeRef.current = activeKey;
  const changeOpen = (key: string | null) => {
    if (openKey === undefined) {
      activeRef.current = key;
      setLocalKey(key);
    }
    onOpenChange?.(key);
  };
  React.useEffect(() => {
    if (trigger !== "hover" || activeKey === null) return;
    let closeTimer: ReturnType<typeof setTimeout> | undefined;
    const cancelClose = () => {
      clearTimeout(closeTimer);
      closeTimer = undefined;
    };
    const onOver = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (
        barRef.current?.contains(target) ||
        target
          .closest("[data-menu-owner]")
          ?.getAttribute("data-menu-owner") === ownerId
      ) {
        cancelClose();
        return;
      }
      // Allow crossing the gap between trigger, popup, and nested popup.
      cancelClose();
      closeTimer = setTimeout(() => changeOpen(null), 180);
    };
    document.addEventListener("mouseover", onOver);
    return () => {
      cancelClose();
      document.removeEventListener("mouseover", onOver);
    };
  }, [trigger, activeKey, openKey, onOpenChange, ownerId]);
  return (
    <MenuSurfaceOwnerContext.Provider value={ownerId}>
      <BMenubar
        ref={barRef}
        {...props}
        className={cn("mt-menubar", className)}
        modal={false}
        disabled={disabled}
        loopFocus={loop}
      >
        {menus.map((menu) => (
          <BMenu.Root
            key={menu.key}
            open={!disabled && !menu.disabled && activeKey === menu.key}
            onOpenChange={(open, details) => {
              if (details.reason === "sibling-open") return;
              // A delayed trigger blur can run after keyboard focus has already
              // reached a portaled submenu. It still belongs to this active menu.
              const focused = barRef.current?.ownerDocument.activeElement;
              if (
                !open && details.reason === "trigger-focus" &&
                activeRef.current === menu.key &&
                focused?.closest("[data-menu-owner]")
                  ?.getAttribute("data-menu-owner") === ownerId
              ) {
                details.cancel();
                return;
              }
              if (open) changeOpen(menu.key);
              else if (activeRef.current === menu.key) changeOpen(null);
            }}
          >
            <BMenu.Trigger
              className="mt-menubar-trigger"
              disabled={disabled || menu.disabled}
              openOnHover={trigger === "hover" ? true : undefined}
              onMouseEnter={() => {
                if (
                  (trigger === "hover" || activeRef.current !== null) &&
                  !disabled &&
                  !menu.disabled
                )
                  changeOpen(menu.key);
              }}
            >
              {menu.icon && (
                <span aria-hidden="true" className="mt-menubar-icon">
                  {menu.icon}
                </span>
              )}
              {menu.label}
            </BMenu.Trigger>
            <FloatingSurface
              kind="menu"
              finalFocus={() => activeRef.current === null}
              width={menu.width ?? width}
              align={menu.align ?? align}
            >
              <PopupMenuItems
                items={menu.items}
                onSelect={(key) => onSelect?.(key, menu.key)}
              />
            </FloatingSurface>
          </BMenu.Root>
        ))}
      </BMenubar>
    </MenuSurfaceOwnerContext.Provider>
  );
}
export function ContextMenu({
  children,
  items,
  onSelect,
  width,
  label,
  ...props
}: OpenProps & Omit<MenuProps, "className"> & {
  children: React.ReactNode;
  width?: FloatingLayoutProps["width"];
}) {
  return (
    <BContextMenu.Root {...props}>
      <BContextMenu.Trigger>{children}</BContextMenu.Trigger>
      <FloatingSurface kind="context" width={width} label={label}>
        <PopupMenuItems items={items} onSelect={onSelect} />
      </FloatingSurface>
    </BContextMenu.Root>
  );
}
