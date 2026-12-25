import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFloatingMenuPosition } from "./useFloatingMenuPosition";
import { useExclusiveFloatingMenu } from "./useExclusiveFloatingMenu";
import type { SearchableOption } from "./SearchablePicker";
type Props = { id: string; label: string; options: SearchableOption[]; selected: string[]; onChange: (next: string[]) => void; placeholder?: string; emptyMeansAll?: boolean; disabled?: boolean; maxResults?: number; };

/** Searchable column multi-select with explicit Select all, Clear and Done actions. */
export default function SearchableMultiSelect({ id, label, options, selected, onChange, placeholder = "Search and select…", emptyMeansAll = false, disabled = false, maxResults = 100 }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [menuTheme, setMenuTheme] = useState<"light"|"dark">("dark");
  useExclusiveFloatingMenu(id,open,setOpen);
  const anchorRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuPosition = useFloatingMenuPosition(anchorRef, open && !disabled, 310, 210);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const appearance = document.querySelector<HTMLElement>(".app-shell")?.dataset.theme;
    setMenuTheme(appearance === "light" ? "light" : "dark");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (anchorRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
      setQuery("");
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer, true);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer, true);
  }, [open]);
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const optionLabels = useMemo(() => new Map(options.map(option => [option.id, option.label])), [options]);
  const matchingOptions = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return needle ? options.filter(option => option.label.toLocaleLowerCase().includes(needle)) : options;
  }, [options, query]);
  // Limit rendering for speed, but keep the full match set for Select matches.
  const filtered = useMemo(() => matchingOptions.slice(0, maxResults), [matchingOptions, maxResults]);
  const summary = emptyMeansAll && selected.length === 0 ? "All " + label.toLowerCase() : selected.length > 2 ? selected.length + " selected" : selected.length ? selected.slice(0, 2).map(idValue => optionLabels.get(idValue)).filter(Boolean).join(", ") : "None selected";
  const toggle = (idValue: string) => onChange(selectedSet.has(idValue) ? selected.filter(value => value !== idValue) : [...selected, idValue]);
  const selectAllVisible = () => {
    const visibleIds = (query.trim() ? matchingOptions : options).map(option => option.id);
    if (!visibleIds.length) return;
    if (emptyMeansAll && selected.length === 0 && query.trim()) {
      onChange(visibleIds);
      return;
    }
    onChange([...new Set([...selected, ...visibleIds])]);
  };
  const toggleMenu = () => {
    const nextOpen=!open;
    if(nextOpen){
      const appearance=document.querySelector<HTMLElement>(".app-shell")?.dataset.theme;
      setMenuTheme(appearance==="light"?"light":"dark");
    }
    setOpen(nextOpen);
  };
  return <div ref={anchorRef} className={"ax-search-multi" + (disabled ? " is-disabled" : "")}>
    <label htmlFor={id}>{label}</label>
    <button type="button" id={id} className="ax-search-multi-trigger" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-controls={id + "-menu"} onClick={toggleMenu}><span>{summary}</span><i>⌄</i></button>
    {open && !disabled && menuPosition && createPortal(
      <div
        ref={menuRef}
        id={id + "-menu"}
        className="ax-search-multi-menu"
        data-theme={menuTheme}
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
        <input
          value={query}
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => { if (event.key === "Escape") { setOpen(false); setQuery(""); } }}
          placeholder={placeholder}
          aria-label={"Search " + label}
        />
        <div className="ax-search-multi-actions"><button type="button" disabled={query.trim().length>0&&filtered.length===0} title={query.trim()?"Select all matching options":"Select all options"} onClick={selectAllVisible}>{query.trim()?"Select matches":"Select all"}</button><button type="button" onClick={() => onChange([])}>{emptyMeansAll?"Show all":"Clear"}</button><button type="button" onClick={() => { setOpen(false); setQuery(""); }}>Done</button></div>
        <div className="ax-search-multi-options" role="listbox" aria-multiselectable="true">
          {filtered.length ? filtered.map(option => <label key={option.id}><input type="checkbox" checked={emptyMeansAll ? selected.length === 0 || selectedSet.has(option.id) : selectedSet.has(option.id)} onChange={() => { if (emptyMeansAll && selected.length === 0) onChange(options.filter(item => item.id !== option.id).map(item => item.id)); else toggle(option.id); }}/><span>{option.label}</span></label>) : <small>No matching records.</small>}
        </div>
        {matchingOptions.length > filtered.length && <small className="ax-search-multi-hint">Showing first {maxResults}; type more to narrow.</small>}
      </div>,
      document.body
    )}
  </div>;
}