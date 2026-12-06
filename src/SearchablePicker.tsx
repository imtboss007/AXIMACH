import { useEffect, useId, useMemo, useRef, useState, type FocusEvent } from "react";
import { createPortal } from "react-dom";
import { useFloatingMenuPosition } from "./useFloatingMenuPosition";
import { useExclusiveFloatingMenu } from "./useExclusiveFloatingMenu";

export type SearchableOption = { id: string; label: string };
type Props = { id: string; label: string; value: string; options: SearchableOption[]; onChange: (id: string) => void; placeholder?: string; disabled?: boolean; allowCustom?: boolean; maxResults?: number; };

/** Search-first picker that stores a selected record ID, never a display label. */
export default function SearchablePicker({ id, label, value, options, onChange, placeholder = "Type to search…", disabled = false, allowCustom = false, maxResults = 30 }: Props) {
  const reactId = useId().replace(/:/g, "");
  const listId = id + "-choices-" + reactId;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  useExclusiveFloatingMenu(id,open,setOpen);
  const controlRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuPosition = useFloatingMenuPosition(controlRef, open && !disabled, 250);
  const selectedLabel = options.find(option => option.id === value)?.label || (allowCustom ? value : "");
  const matches = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return options.slice(0, maxResults);
    return options.filter(option => option.label.toLocaleLowerCase().includes(needle)).sort((a, b) => Number(!a.label.toLocaleLowerCase().startsWith(needle)) - Number(!b.label.toLocaleLowerCase().startsWith(needle))).slice(0, maxResults);
  }, [options, query, maxResults]);
  useEffect(() => { if (!open) setQuery(""); }, [value, open]);
  const select = (option: SearchableOption) => { onChange(option.id); setQuery(""); setOpen(false); };
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (event.currentTarget.contains(nextTarget) || (nextTarget && menuRef.current?.contains(nextTarget))) return;
    const typedValue = query.trim();
    if (allowCustom && typedValue) {
      const exact = options.find(option => option.label.trim().toLocaleLowerCase() === typedValue.toLocaleLowerCase());
      onChange(exact?.id || typedValue);
    }
    setOpen(false);
    setQuery("");
  };
  return <div className="searchable-picker" onBlur={handleBlur}>
    <label htmlFor={id}>{label}</label>
    <div ref={controlRef} className="searchable-picker-control">
      <input id={id} role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId} value={open ? query : selectedLabel} disabled={disabled} placeholder={placeholder}
        onFocus={() => { setOpen(true); setQuery(""); }}
        onChange={event => { setQuery(event.target.value); setOpen(true); if (value && event.target.value !== selectedLabel) onChange(""); }}
        onKeyDown={event => { if (event.key === "Escape") { setOpen(false); setQuery(""); } if (event.key === "Enter") { event.preventDefault(); if (matches[0]) select(matches[0]); else if (allowCustom && query.trim()) { onChange(query.trim()); setOpen(false); setQuery(""); } } }} />
      <span aria-hidden="true" className="searchable-picker-caret">⌄</span>
    </div>
    {open && !disabled && menuPosition && createPortal(
      <div
        ref={menuRef}
        className="searchable-picker-menu"
        id={listId}
        role="listbox"
        style={{
          position: menuPosition.position,
          top: menuPosition.top,
          left: menuPosition.left,
          width: menuPosition.width,
          maxHeight: menuPosition.maxHeight,
          boxSizing: "border-box",
          zIndex: 2147482900
        }}
      >
        {matches.length ? matches.map(option => <button type="button" role="option" aria-selected={option.id === value} key={option.id} onMouseDown={event => event.preventDefault()} onClick={() => select(option)}><span>{option.label}</span>{option.id === value && <b>Selected</b>}</button>) : <div className="searchable-picker-empty">{allowCustom ? "Press Enter to use this value." : "No exact or partial match."}</div>}
        {matches.length === maxResults && <small className="searchable-picker-hint">Showing first {maxResults}. Type more to narrow the results.</small>}
      </div>,
      document.body
    )}
  </div>;
}