"use client";
import { useToolbarControlSize } from "./toolbar-slot";
import React from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { ClearMark } from "./clear-mark";
import { Select as BSelect } from "@base-ui/react/select";
import { Combobox } from "@base-ui/react/combobox";
import { Button } from "./button";
import { MtoneScope, useMtone } from "./theme-provider";
import { cn } from "./classnames";
import { Input } from "./input";
import { useFieldsetDisabled } from "./fieldset-context";
import type { ControlSize } from "./size";
import type { OpenProps, Option } from "./interaction-types";

export interface SelectOption extends Option {
  /** Text to search when the visible label is not plain text. */
  searchText?: string;
}
export interface SelectOptionGroup {
  label: React.ReactNode;
  options: readonly SelectOption[];
}
interface SelectCommonProps extends OpenProps {
  options: readonly (SelectOption | SelectOptionGroup)[];
  size?: ControlSize;
  /** Overrides option row content, not its selected display or search text. */
  renderOption?: (option: SelectOption) => React.ReactNode;
  placeholder?: string;
  clearable?: boolean;
  emptyContent?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  form?: string;
  label?: string;
  id?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
  "aria-busy"?: boolean;
  onBlur?: React.FocusEventHandler<HTMLElement>;
}
interface SelectSingleBaseProps extends SelectCommonProps {
  mode?: "single";
  /** Adds a clear option first when clearable and not required. */
  showClearOption?: boolean;
  /** Enables and labels the clear option unless showClearOption is false. Defaults to "全部". */
  clearOptionLabel?: string;
  searchPlaceholder?: string;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}
export interface SelectSingleProps extends SelectSingleBaseProps {
  searchable?: boolean;
}
export interface SelectPopupSearchProps extends SelectSingleBaseProps {
  searchable: "popup";
  trigger?: React.ReactElement | string;
  popupWidth?: number | string;
  popupTitle?: React.ReactNode;
}
export interface SelectMultipleProps extends SelectCommonProps {
  mode: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export interface SelectTagsProps extends Omit<SelectMultipleProps, "mode"> {
  mode: "tags";
}
export type SelectProps = SelectSingleProps | SelectPopupSearchProps | SelectMultipleProps | SelectTagsProps;

const noValues: string[] = [];
type OptionSection = { items: readonly SelectOption[]; label?: React.ReactNode; grouped: boolean };
function useOptions(
  options: SelectCommonProps["options"],
  clearLabel?: string,
  selectedValue?: string | null,
) {
  return React.useMemo(() => {
    const sections: OptionSection[] = [];
    let ungrouped: SelectOption[] = [];
    const flush = () => {
      if (ungrouped.length) sections.push({ items: ungrouped, grouped: false });
      ungrouped = [];
    };
    for (const option of options) {
      if ("options" in option) {
        flush();
        if (option.options.length) sections.push({ items: option.options, grouped: true, label: option.label });
      } else {
        ungrouped.push(option);
      }
    }
    flush();
    const measureItems = sections.flatMap((section) => section.items);
    const byValue = new Map(measureItems.map((option) => [option.value, option]));
    let clearValue: string | undefined;
    if (clearLabel !== undefined) {
      clearValue = "__mt-select-clear__";
      while (byValue.has(clearValue) || clearValue === selectedValue) clearValue += "_";
      const option = { value: clearValue, label: clearLabel };
      sections.unshift({ items: [option], grouped: false });
      byValue.set(clearValue, option);
    }
    const items = clearValue === undefined ? measureItems : [byValue.get(clearValue)!, ...measureItems];
    const comboItems = sections.some((section) => section.grouped)
      ? sections.map((section, index) => ({ section, index, items: section.items.map((item) => item.value) }))
      : items.map((item) => item.value);
    return { sections, items, measureItems, comboItems, byValue, clearValue };
  }, [options, clearLabel, selectedValue]);
}

function useSingleOptions(
  options: SelectSingleBaseProps["options"],
  clearable: boolean | undefined,
  required: boolean | undefined,
  showClearOption: boolean | undefined,
  clearOptionLabel: string | undefined,
  selectedValue: string | null,
) {
  const label = clearable && !required && (showClearOption ?? clearOptionLabel !== undefined)
    ? clearOptionLabel?.trim() || "全部"
    : undefined;
  return useOptions(options, label, label === undefined ? undefined : selectedValue);
}

function optionText(option: SelectOption | undefined, value: string) {
  return option?.searchText ??
    (typeof option?.label === "string" || typeof option?.label === "number"
      ? String(option.label) : value);
}

/** Measure static label text, not a second rendering of caller-owned nodes. */
function selectLabelText(label: React.ReactNode): string {
  if (typeof label === "string" || typeof label === "number" || typeof label === "bigint") return String(label);
  if (Array.isArray(label)) return label.map(selectLabelText).join("");
  if (React.isValidElement<{
    children?: React.ReactNode;
    "aria-hidden"?: React.AriaAttributes["aria-hidden"];
    "aria-label"?: string;
  }>(label)) {
    if (label.props["aria-hidden"] === true || label.props["aria-hidden"] === "true") return "";
    return selectLabelText(label.props.children) || label.props["aria-label"] || "";
  }
  return "";
}
function selectMeasureText(prompt: string, options: readonly SelectOption[]): string {
  return [prompt, ...options.map((option) =>
    typeof option.label === "string" || typeof option.label === "number" || typeof option.label === "bigint"
      ? String(option.label)
      : selectLabelText(option.label) || option.searchText || option.value,
  )].map((label) => label.replace(/[\t\n\f\r ]+/g, " ").trim()).join("\n");
}

// The primitives handle native submission and validation. Keep the committed value
// controlled internally so clear and real form.reset() share the same selection.
function useSelection<T>(
  props: { value?: T; defaultValue?: T; onValueChange?: (value: T) => void; form?: string },
  empty: T,
  resetPopup: () => void,
) {
  const { value, defaultValue, onValueChange, form } = props;
  const initial = React.useRef(defaultValue === undefined ? empty : defaultValue);
  const [local, setLocal] = React.useState(initial.current);
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    const owner = inputRef.current?.form;
    if (!owner) return;
    const handleReset = (event: Event) => {
      // Let React's and any other reset listeners cancel the native reset first.
      queueMicrotask(() => {
        if (event.defaultPrevented || inputRef.current?.form !== owner) return;
        if (value === undefined) setLocal(initial.current);
        resetPopup();
      });
    };
    owner.addEventListener("reset", handleReset);
    return () => owner.removeEventListener("reset", handleReset);
  }, [value === undefined, form, resetPopup]);
  return {
    value: value === undefined ? local : value,
    inputRef,
    change(next: T) {
      if (value === undefined) setLocal(next);
      onValueChange?.(next);
    },
  };
}

function useSelectPopup({ open, defaultOpen, onOpenChange }: OpenProps, disabled: boolean) {
  const [local, setLocal] = React.useState(defaultOpen ?? false);
  const reset = React.useCallback(() => setLocal(false), []);
  React.useEffect(() => { if (disabled) reset(); }, [disabled, reset]);
  return {
    open: !disabled && (open ?? local),
    reset,
    change(next: boolean) {
      if (next && disabled) return;
      if (open === undefined) setLocal(next);
      onOpenChange?.(next);
    },
  };
}

function ClearSelection({ locale, focus, clear, className = "mt-select-clear" }: {
  locale: string;
  focus: () => void;
  clear: () => void;
  className?: string;
}) {
  return (
    <button type="button" className={className}
      aria-label={locale === "zh" ? "清除选择" : "Clear selection"}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => { focus(); clear(); }}>
      <ClearMark />
    </button>
  );
}

const marker = <Check size={16} strokeWidth={1.5} aria-hidden="true" />;
function SelectSingle({ options, clearable, showClearOption, clearOptionLabel, emptyContent, renderOption,
  placeholder, className, size = "md", name, form, label, id, onBlur, required,
  "aria-invalid": invalid, "aria-busy": busy,
  "aria-describedby": describedBy, "aria-labelledby": labelledBy, ...props
}: SelectSingleProps) {
  const { locale } = useMtone();
  const disabled = useFieldsetDisabled(props.disabled);
  const popup = useSelectPopup(props, disabled);
  const selection = useSelection({ ...props, form }, null, popup.reset);
  const optionData = useSingleOptions(options, clearable, required, showClearOption, clearOptionLabel, selection.value);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const empty = emptyContent ?? (locale === "zh" ? "无匹配结果" : "No results");
  const prompt = placeholder ?? (locale === "zh" ? "请选择" : "Select…");
  const measureText = React.useMemo(() => selectMeasureText(prompt, optionData.measureItems), [prompt, optionData.measureItems]);
  const rootProps = {
    value: selection.value, inputRef: selection.inputRef,
    onValueChange(next: string | null) {
      if (next === optionData.clearValue) {
        if (selection.value !== null) selection.change(null);
      } else {
        selection.change(next);
      }
    },
    open: popup.open, onOpenChange: popup.change, disabled, name, form,
    // An explicitly chosen empty string is a value, not the unselected state.
    required: required && selection.value !== "",
  };
  const triggerProps = {
    id, ref: triggerRef, "aria-label": label, "aria-invalid": invalid, "aria-busy": busy,
    "aria-describedby": describedBy, "aria-labelledby": labelledBy, "aria-required": required || undefined,
    className: cn("mt-select mt-select-intrinsic", className),
    "data-size": size,
  };
  const clear = clearable && !disabled && selection.value !== null && (
    <ClearSelection locale={locale} focus={() => triggerRef.current?.focus()} clear={() => selection.change(null)} />
  );
  const withClear = (trigger: React.ReactElement) => clearable
    ? <span className="mt-select-clearable">{trigger}{clear}</span> : trigger;
  const renderItem = (option: SelectOption) => (
    <BSelect.Item className="mt-option" key={option.value} value={option.value} disabled={option.disabled}
      label={renderOption ? optionText(option, option.value) : undefined}>
      <BSelect.ItemText>{renderOption && option.value !== optionData.clearValue ? renderOption(option) : option.label}</BSelect.ItemText>
      <BSelect.ItemIndicator className="mt-select-item-indicator" aria-hidden="true">{marker}</BSelect.ItemIndicator>
    </BSelect.Item>
  );
  return (
    <BSelect.Root<string> items={optionData.items} {...rootProps}>
      {withClear(
        <BSelect.Trigger {...triggerProps} onBlur={onBlur}>
          <BSelect.Value className="mt-select-value" placeholder={prompt}>
            {renderOption && selection.value !== null
              ? optionData.byValue.get(selection.value)?.label ?? selection.value : undefined}
          </BSelect.Value>
          <span className="mt-select-measure" aria-hidden="true" data-labels={measureText} />
          <BSelect.Icon className="mt-select-icon"><ChevronDown className="mt-control-icon" size={16} aria-hidden="true" /></BSelect.Icon>
        </BSelect.Trigger>,
      )}
      <BSelect.Portal>
        <MtoneScope>
          <BSelect.Positioner className="mt-positioner" sideOffset={4} alignItemWithTrigger={false}>
            <BSelect.Popup
              render={(props, state) => <div {...props} inert={!state.open} />}
              className="mt-popup mt-select-popup"
              data-size={size}
            >
              {!optionData.items.length && <div className="mt-combobox-empty" role="status">{empty}</div>}
              <BSelect.List>
                {optionData.sections.map((section, index) => section.grouped ? (
                  <BSelect.Group key={index}>
                    <BSelect.GroupLabel className="mt-select-group-label">{section.label}</BSelect.GroupLabel>
                    {section.items.map(renderItem)}
                  </BSelect.Group>
                ) : <React.Fragment key={index}>{section.items.map(renderItem)}</React.Fragment>)}
              </BSelect.List>
            </BSelect.Popup>
          </BSelect.Positioner>
        </MtoneScope>
      </BSelect.Portal>
    </BSelect.Root>
  );
}

function SelectSearchable({ options, searchPlaceholder, clearable, showClearOption, clearOptionLabel, emptyContent, renderOption,
  placeholder, className, size = "md", name, form, label, id, onBlur, required,
  "aria-invalid": invalid, "aria-busy": busy,
  "aria-describedby": describedBy, "aria-labelledby": labelledBy, ...props
}: SelectSingleProps) {
  const { locale } = useMtone();
  const disabled = useFieldsetDisabled(props.disabled);
  const popup = useSelectPopup(props, disabled);
  const [draft, setDraft] = React.useState("");
  const composingRef = React.useRef(false);
  const input = React.useRef<HTMLInputElement>(null);
  const surface = React.useRef<HTMLDivElement>(null);
  const popupRef = React.useRef<HTMLDivElement>(null);
  const richLabelId = React.useId();
  const reset = React.useCallback(() => { popup.reset(); setDraft(""); }, [popup.reset]);
  const selection = useSelection({ ...props, form }, null, reset);
  const data = useSingleOptions(options, clearable, required, showClearOption, clearOptionLabel, selection.value);
  const selected = selection.value === null ? undefined : data.byValue.get(selection.value);
  const selectedLabel = selected?.label ?? selection.value;
  const plainLabel = typeof selectedLabel === "string" || typeof selectedLabel === "number";
  const valueText = selection.value === null ? "" : plainLabel ? String(selectedLabel) : optionText(selected, selection.value);
  const showSearchCue = popup.open && draft === "";
  const showRichLabel = (!popup.open || showSearchCue) && selectedLabel != null && !plainLabel;
  // The editable value cannot contain markup. Give assistive technology the
  // rendered selected label as well as any caller-provided description.
  const description = showRichLabel
    ? (describedBy ? `${describedBy} ${richLabelId}` : richLabelId) : describedBy;
  const prompt = selection.value !== null && !valueText ? undefined
    : placeholder ?? (locale === "zh" ? "请选择" : "Select…");
  const searchCue = selection.value === null ? searchPlaceholder ?? prompt
    : showRichLabel ? undefined : valueText || undefined;

  React.useEffect(() => {
    if (!popup.open) setDraft("");
  }, [popup.open]);
  const wasOpen = React.useRef(popup.open);
  React.useLayoutEffect(() => {
    const didClose = wasOpen.current && !popup.open;
    wasOpen.current = popup.open;
    if (!didClose) return;

    const field = input.current;
    if (field && field === field.ownerDocument.activeElement) {
      const caret = field.value.length;
      field.setSelectionRange(caret, caret);
    }
  }, [popup.open]);

  // Start a fresh query only on an actual edit, not when displaying a committed
  // label. Keep any range the user has deliberately selected.
  const prepareQuery = (field: HTMLInputElement) => {
    if (!popup.open && field.value && field.selectionStart === field.selectionEnd)
      field.setSelectionRange(0, field.value.length);
  };

  return (
    <Combobox.Root<string> items={data.comboItems}
      itemToStringLabel={(value) => optionText(data.byValue.get(value), value)}
      autoHighlight inputValue={popup.open ? draft : valueText}
      filter={popup.open ? undefined : null}
      value={selection.value} inputRef={selection.inputRef} name={name} form={form} disabled={disabled}
      required={required && selection.value !== ""}
      onInputValueChange={(next, details) => {
        if (details.reason !== "input-change") return;
        setDraft(next);
        // Base UI opens on nonblank typing. A keyboard deletion of the
        // closed label also starts editing, without clearing its selection.
        if (!popup.open && !next.trim()) popup.change(true);
      }}
      onValueChange={(next, details) => {
        // Base UI can clear the selection on empty inline text or a closed
        // Escape. A search draft must not replace the committed form value.
        if (composingRef.current || (next === null && details.reason !== "clear-press") ||
          (next !== null && data.byValue.get(next)?.disabled)) {
          details.cancel();
          return;
        }
        if (next === data.clearValue) {
          if (selection.value !== null) selection.change(null);
        } else {
          selection.change(next);
        }
        setDraft("");
      }}
      open={popup.open} onOpenChange={(open) => {
        if (!open) setDraft("");
        popup.change(open);
      }}>
      <Combobox.InputGroup ref={surface} aria-invalid={invalid}
        className={cn("mt-select mt-select-inline-search", className)} data-size={size}
        onBlur={(event) => {
          if (surface.current?.contains(event.relatedTarget) || popupRef.current?.contains(event.relatedTarget)) return;
          composingRef.current = false;
          setDraft("");
          onBlur?.(event);
        }}>
        <span className="mt-select-inline-value">
          <Combobox.Input ref={input} id={id}
            aria-label={label} aria-invalid={invalid} aria-busy={busy}
            aria-describedby={description} aria-labelledby={labelledBy} aria-required={required || undefined}
            className="mt-select-inline-input" data-rich-label={!popup.open && showRichLabel || undefined}
            data-search-cue={showSearchCue ? selection.value === null ? "placeholder" : "selected" : undefined}
            placeholder={popup.open ? showSearchCue ? searchCue : undefined : prompt}
            onBeforeInput={(event) => { prepareQuery(event.currentTarget); }}
            onPaste={(event) => { prepareQuery(event.currentTarget); }}
            onCompositionStart={(event) => {
              prepareQuery(event.currentTarget);
              composingRef.current = true;
            }}
            onCompositionEnd={() => { composingRef.current = false; }}
            onKeyDown={(event) => {
              const composing = composingRef.current || event.nativeEvent.isComposing;
              if ((event.key === "Enter" || event.key === "Escape") && (composing || event.nativeEvent.keyCode === 229)) {
                event.preventBaseUIHandler();
                if (!composing) event.preventDefault();
                return;
              }
              const plainEdit = !event.metaKey && (
                (!event.ctrlKey && !event.altKey) || event.getModifierState("AltGraph")
              ) && (Array.from(event.key).length === 1 || event.key === "Backspace" || event.key === "Delete");
              if (!composing && plainEdit) prepareQuery(event.currentTarget);
              if (event.key === "Enter") {
                event.preventDefault();
                if (!popup.open) {
                  event.preventBaseUIHandler();
                  popup.change(true);
                }
              }
            }} />
          {showRichLabel && <span id={richLabelId} className="mt-select-value mt-select-rich-label" data-search-cue={showSearchCue ? "" : undefined} aria-hidden="true">{selectedLabel}</span>}
        </span>
        <span className="mt-select-action-slot mt-select-inline-action">
          <Combobox.Trigger className="mt-select-icon mt-select-inline-trigger" tabIndex={-1}
            aria-label={locale === "zh" ? "展开选项" : "Show options"}>
            <ChevronDown className="mt-control-icon" size={16} aria-hidden="true" />
          </Combobox.Trigger>
          {clearable && !disabled && selection.value !== null && (
            <Combobox.Clear className="mt-select-clear" tabIndex={popup.open ? -1 : 0}
              aria-label={locale === "zh" ? "清除选择" : "Clear selection"}>
              <ClearMark />
            </Combobox.Clear>
          )}
        </span>
      </Combobox.InputGroup>
      <ComboboxPopup size={size} data={data} empty={emptyContent ?? (locale === "zh" ? "无匹配结果" : "No results")}
        popupRef={popupRef} label={label} searchable renderOption={renderOption} />
    </Combobox.Root>
  );
}

function SelectPopupSearch({ options, renderOption, trigger, popupWidth = 320, popupTitle, searchPlaceholder,
  clearable, showClearOption, clearOptionLabel, emptyContent, placeholder, className, size = "md", name, form, label, id, onBlur, required,
  "aria-invalid": invalid, "aria-busy": busy, "aria-describedby": describedBy, "aria-labelledby": labelledBy,
  ...props
}: SelectPopupSearchProps) {
  const { locale } = useMtone();
  const disabled = useFieldsetDisabled(props.disabled);
  const popup = useSelectPopup(props, disabled);
  const [draft, setDraft] = React.useState("");
  const search = React.useRef<HTMLInputElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const popupRef = React.useRef<HTMLDivElement>(null);
  const surface = React.useRef<HTMLSpanElement>(null);
  const composingRef = React.useRef(false);
  const headingId = React.useId();
  const reset = React.useCallback(() => {
    popup.reset();
    setDraft("");
  }, [popup.reset]);
  const selection = useSelection({ ...props, form }, null, reset);
  const data = useSingleOptions(options, clearable, required, showClearOption, clearOptionLabel, selection.value);
  const searchName = locale === "zh" ? "搜索选项" : "Search options";
  const prompt = placeholder ?? (locale === "zh" ? "请选择" : "Select…");
  const title = popupTitle ?? (label ?? (locale === "zh" ? "选择选项" : "Choose an option"));
  const selectedLabel = selection.value === null ? prompt : data.byValue.get(selection.value)?.label ?? selection.value;
  const renderTrigger = typeof trigger === "string" ? <Button preset="dropdown">{trigger}</Button> : trigger;
  const clear = clearable && !disabled && selection.value !== null && (
    <ClearSelection locale={locale} focus={() => triggerRef.current?.focus()}
      clear={() => selection.change(null)}
      className={renderTrigger ? "mt-select-popup-custom-clear" : undefined} />
  );
  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (surface.current?.contains(event.relatedTarget) || popupRef.current?.contains(event.relatedTarget)) return;
    onBlur?.(event);
  };
  React.useEffect(() => {
    if (!popup.open) {
      composingRef.current = false;
      setDraft("");
    }
  }, [popup.open]);

  return (
    <Combobox.Root<string> items={data.comboItems} inputValue={draft}
      itemToStringLabel={(value) => optionText(data.byValue.get(value), value)} autoHighlight
      value={selection.value} inputRef={selection.inputRef} name={name} form={form} disabled={disabled}
      required={required && selection.value !== ""}
      open={popup.open}
      onOpenChange={popup.change}
      onInputValueChange={(next, details) => {
        if (details.reason === "input-change") setDraft(next);
      }}
      onValueChange={(next, details) => {
        if (composingRef.current || next === null || data.byValue.get(next)?.disabled) {
          details.cancel();
          return;
        }
        const value = next === data.clearValue ? null : next;
        if (value !== selection.value) selection.change(value);
      }}>
      <span ref={surface} onBlur={handleBlur}
        className={cn(renderTrigger ? "mt-select-popup-trigger-wrap" : clearable ? "mt-select-clearable" : undefined)}>
        <Combobox.Trigger render={renderTrigger} ref={triggerRef} id={id} role="button"
          aria-label={label} aria-invalid={invalid} aria-busy={busy}
          aria-describedby={describedBy} aria-labelledby={labelledBy} aria-required={undefined}
          className={cn(!renderTrigger && "mt-select", className)} data-size={renderTrigger ? undefined : size}>
          {!renderTrigger && <>
            <span className="mt-select-value" data-placeholder={selection.value === null ? "" : undefined}
              data-search-cue={popup.open ? selection.value === null ? "placeholder" : "selected" : undefined}>{selectedLabel}</span>
            <Combobox.Icon className="mt-select-icon"><ChevronDown className="mt-control-icon" size={16} aria-hidden="true" /></Combobox.Icon>
          </>}
        </Combobox.Trigger>
        {clear}
      </span>
      <ComboboxPopup size={size} data={data} empty={emptyContent ?? (locale === "zh" ? "无匹配结果" : "No results")}
        popupRef={popupRef} label={label} renderOption={renderOption}
        searchPanel={{ width: popupWidth, titleId: headingId, initialFocus: search, content: <>
          <h2 id={headingId} className="mt-popup-title">{title}</h2>
          <Combobox.Input ref={search} aria-label={searchName} autoComplete="off"
            placeholder={searchPlaceholder ?? searchName}
            render={<Input.Search />}
            onBlur={handleBlur}
            onCompositionStart={() => { composingRef.current = true; }}
            onCompositionEnd={() => { composingRef.current = false; }}
            onKeyDown={(event) => {
              const composing = composingRef.current || event.nativeEvent.isComposing;
              if ((event.key === "Enter" || event.key === "Escape") && (composing || event.nativeEvent.keyCode === 229)) {
                event.preventBaseUIHandler();
                if (!composing) event.preventDefault();
              } else if (event.key === "Enter") {
                event.preventDefault();
              }
            }} />
        </> }} />
    </Combobox.Root>
  );
}

type OptionData = ReturnType<typeof useOptions>;
type ComboGroup = { items: string[]; section: OptionSection; index: number };
function ComboboxPopup({ size, data, empty, popupRef, label, searchable, renderOption, searchPanel, createOption, chipsAnchor }: {
  size: ControlSize;
  data: OptionData;
  empty: React.ReactNode;
  popupRef?: React.Ref<HTMLDivElement>;
  label?: string;
  searchable?: boolean;
  renderOption?: SelectCommonProps["renderOption"];
  searchPanel?: {
    content: React.ReactNode;
    width: number | string;
    titleId: string;
    initialFocus: React.RefObject<HTMLInputElement | null>;
  };
  createOption?: { value: string; label: string };
  chipsAnchor?: React.RefObject<HTMLDivElement | null>;
}) {
  const item = (value: string) => {
    const option = data.byValue.get(value);
    const row = option && renderOption && value !== data.clearValue ? renderOption(option)
      : option?.label ?? (value === createOption?.value ? createOption.label : value);
    const indicator = <Combobox.ItemIndicator className="mt-select-item-indicator" aria-hidden="true">{marker}</Combobox.ItemIndicator>;
    return (
      <Combobox.Item className="mt-option" key={value} value={value} disabled={option?.disabled}>
        {searchPanel && <span className="mt-select-popup-check-slot" aria-hidden="true">{indicator}</span>}
        <span className="mt-select-option-label">{row}</span>
        {!searchPanel && (chipsAnchor
          ? <span className="mt-select-popup-check-slot" aria-hidden="true">{indicator}</span>
          : indicator)}
      </Combobox.Item>
    );
  };
  const width = searchPanel?.width;
  const list = (
    <>
      <Combobox.Empty className="mt-combobox-empty">{empty}</Combobox.Empty>
      <Combobox.List className={searchPanel ? "mt-select-popup-search-list" : undefined} aria-label={label}>
        {(entry: string | ComboGroup) => {
          if (typeof entry === "string") return item(entry);
          if (!entry.section.grouped) {
            return (
              <Combobox.Group key={entry.index} items={entry.items} role="presentation">
                <Combobox.Collection>{item}</Combobox.Collection>
              </Combobox.Group>
            );
          }
          return (
            <Combobox.Group key={entry.index} items={entry.items}>
              <Combobox.GroupLabel className="mt-select-group-label">{entry.section.label}</Combobox.GroupLabel>
              <Combobox.Collection>{item}</Combobox.Collection>
            </Combobox.Group>
          );
        }}
      </Combobox.List>
    </>
  );
  return (
    <Combobox.Portal>
      <MtoneScope>
        <Combobox.Positioner className="mt-positioner" sideOffset={4} anchor={chipsAnchor}
          align={searchPanel || chipsAnchor ? "start" : undefined}>
          <Combobox.Popup ref={popupRef}
            render={(props, state) => <div {...props} inert={!state.open} />}
            data-size={size} className={cn("mt-popup", "mt-select-popup", searchable && "mt-select-inline-popup",
              searchPanel && "mt-select-popup-search", chipsAnchor && "mt-select-multiple-popup")}
            aria-labelledby={searchPanel?.titleId}
            initialFocus={searchPanel?.initialFocus}
            style={width === undefined ? undefined : { "--mt-select-popup-search-width": typeof width === "number" ? `${width}px` : width } as React.CSSProperties}>
            {searchPanel ? <>{searchPanel.content}<div className="mt-select-popup-search-body">{list}</div></> : list}
          </Combobox.Popup>
        </Combobox.Positioner>
      </MtoneScope>
    </Combobox.Portal>
  );
}

function SelectMultiple({ mode, options, clearable, emptyContent, renderOption, placeholder, className, size = "md", name, form, label, id, onBlur,
  required, "aria-invalid": invalid, "aria-busy": busy,
  "aria-describedby": describedBy, "aria-labelledby": labelledBy, ...props
}: SelectMultipleProps | SelectTagsProps) {
  const tags = mode === "tags";
  const chips = React.useRef<HTMLDivElement>(null);
  const { locale } = useMtone();
  const disabled = useFieldsetDisabled(props.disabled);
  const popup = useSelectPopup(props, disabled);
  const [inputValue, setInputValue] = React.useState("");
  const [composing, setComposing] = React.useState(false);
  const composingRef = React.useRef(false);
  const resetPopup = React.useCallback(() => {
    popup.reset();
    setInputValue("");
  }, [popup.reset]);
  const selection = useSelection({ ...props, form }, noValues, tags ? resetPopup : popup.reset);
  const optionData = useOptions(options);
  const draft = tags ? inputValue.trim() : "";
  const exactValues = React.useMemo(() => {
    const values = new Set<string>();
    if (!draft) return values;
    for (const option of optionData.items) {
      if (option.value === draft ||
        ((typeof option.label === "string" || typeof option.label === "number") && String(option.label).trim() === draft)) {
        values.add(option.value);
      }
    }
    return values;
  }, [draft, optionData]);
  // Use the actual draft as the option value: it is disjoint from every known
  // or selected value, so no marker string can leak into form data or collide.
  const createValue = draft && !composing && !exactValues.size && !selection.value.includes(draft) ? draft : undefined;
  const items = React.useMemo(() => {
    if (createValue === undefined) return optionData.comboItems;
    if (optionData.sections.some((section) => section.grouped)) {
      const section = { items: [], grouped: false };
      const createGroup: ComboGroup = { items: [createValue], section, index: -1 };
      return [createGroup, ...optionData.comboItems];
    }
    return [createValue, ...optionData.comboItems];
  }, [optionData, createValue]);
  const { contains } = Combobox.useFilter({ multiple: true });
  const tagsFilter = (value: string, query: string, getLabel?: (value: string) => string) => {
    const trimmed = query.trim();
    if (trimmed && trimmed === draft && exactValues.size) return exactValues.has(value);
    return value === createValue || contains(value, query, getLabel);
  };
  const locked = selection.value.filter((value) => optionData.byValue.get(value)?.disabled);
  const labelFor = (value: string) => optionText(optionData.byValue.get(value), value);
  return (
    <Combobox.Root<string, true> multiple items={items} itemToStringLabel={labelFor}
      {...(tags ? { inputValue, onInputValueChange: setInputValue, filter: tagsFilter, autoHighlight: true } : {})}
      value={selection.value} inputRef={selection.inputRef} name={name} form={form} disabled={disabled} required={required}
      onValueChange={(next, details) => {
        if (tags && details.reason === "item-press") {
          const event = details.event;
          const repeat = "key" in event && event.key === "Enter" &&
            selection.value.some((value) => exactValues.has(value) && !next.includes(value));
          if (composingRef.current || repeat) {
            details.cancel();
            return;
          }
          setInputValue("");
        }
        if (details.reason === "clear-press") {
          if (locked.length < selection.value.length) selection.change(locked);
        } else if (locked.some((value) => !next.includes(value))) {
          details.cancel();
        } else selection.change(next);
      }}
      open={popup.open} onOpenChange={popup.change}>
      <Combobox.Chips ref={chips} aria-invalid={invalid} className={cn("mt-select-multiple", className)} data-size={size}>
        {selection.value.map((value) => {
          const option = optionData.byValue.get(value);
          return (
            <Combobox.Chip className="mt-chip" key={value}>
              <span>{option?.label ?? value}</span>
              {!option?.disabled && (
                <Combobox.ChipRemove aria-label={`${locale === "zh" ? "移除" : "Remove"} ${labelFor(value)}`}
                  className="mt-chip-remove">
                  <X size={12} aria-hidden="true" />
                </Combobox.ChipRemove>
              )}
            </Combobox.Chip>
          );
        })}
        <Combobox.Input id={id} onBlur={onBlur}
          {...(tags ? {
            onCompositionStart: () => { composingRef.current = true; setComposing(true); },
            onCompositionEnd: () => { composingRef.current = false; setComposing(false); },
          } : {})}
          onKeyDown={tags ? (event) => {
            if (event.key !== "Enter") return;
            if (composingRef.current || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
              // Let the platform confirm the composition, but do not let Base UI
              // convert this keystroke into an option click.
              event.preventBaseUIHandler();
            } else if (inputValue && (popup.open || !draft)) {
              // Typed text is a draft, not an implicit submit. Leave an enabled
              // active option to Base UI; do not toggle it when retyping its label.
              event.preventDefault();
              if (!draft || (!exactValues.size && selection.value.includes(draft))) event.preventBaseUIHandler();
            }
          } : undefined}
          aria-invalid={invalid} aria-describedby={describedBy} aria-labelledby={labelledBy}
          aria-busy={busy} aria-label={label} aria-required={required || undefined}
          placeholder={tags
            ? (placeholder ?? (locale === "zh" ? "搜索或创建标签…" : "Search or create tags…"))
            : selection.value.length === 0 ? (placeholder ?? (locale === "zh" ? "搜索…" : "Search…")) : undefined}
          className="mt-combobox-input" />
        <span className="mt-select-action-slot">
          {clearable && !disabled && locked.length < selection.value.length && (
            <Combobox.Clear className="mt-select-clear" tabIndex={popup.open ? -1 : 0}
              aria-label={locale === "zh" ? "清除选择" : "Clear selection"}>
              <ClearMark />
            </Combobox.Clear>
          )}
          <Combobox.Trigger className="mt-combobox-trigger" aria-label={locale === "zh" ? "展开选项" : "Show options"}>
            <ChevronDown className="mt-control-icon" size={16} aria-hidden="true" />
          </Combobox.Trigger>
        </span>
      </Combobox.Chips>
      <ComboboxPopup size={size} data={optionData} chipsAnchor={chips} renderOption={renderOption} empty={emptyContent ?? (locale === "zh" ? "无匹配结果" : "No results")}
        createOption={createValue === undefined ? undefined : {
          value: createValue, label: locale === "zh" ? `创建“${createValue}”` : `Create “${createValue}”`,
        }} />
    </Combobox.Root>
  );
}

export function Select(props: SelectProps) {
  const size = useToolbarControlSize(props.size);
  if (props.mode === "multiple" || props.mode === "tags") return <SelectMultiple {...props} size={size} />;
  if (props.searchable === "popup") return <SelectPopupSearch {...props} size={size} />;
  return props.searchable ? <SelectSearchable {...props} size={size} /> : <SelectSingle {...props} size={size} />;
}
Select.formValueType = (props: { mode?: unknown }) => props.mode === "multiple" || props.mode === "tags" ? "array" : "select-single";
