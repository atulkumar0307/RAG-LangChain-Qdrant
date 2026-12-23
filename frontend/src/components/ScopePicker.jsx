import { useEffect, useId, useRef, useState } from "react";
import { fileKind, formatSize } from "./Documents.jsx";

// A styled replacement for <select>: pick "All documents" or one document.
export default function ScopePicker({ documents, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const list = useRef(null);
  const listId = useId();

  const options = [
    { id: null, name: "All documents", detail: "Search everything", kind: "all" },
    ...documents.map((d) => ({
      id: d.id,
      name: d.original_name,
      detail: formatSize(d.file_size),
      kind: fileKind(d.original_name),
    })),
  ];
  const selectedIndex = Math.max(0, options.findIndex((o) => o.id === (value ?? null)));
  const selected = options[selectedIndex];

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!root.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show() {
    setActive(selectedIndex);
    setOpen(true);
  }

  function choose(index) {
    onChange(options[index].id);
    setOpen(false);
  }

  function onKeyDown(e) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(options.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key === "Escape" || e.key === "Tab") { setOpen(false); }
  }

  return (
    <div className="picker" ref={root}>
      <span className="picker-label">Answer from</span>
      <button
        type="button"
        className={`picker-button${open ? " open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
      >
        <span className={`file-icon small ${selected.kind}`} aria-hidden="true">
          {selected.kind === "all" ? "ALL" : selected.kind.toUpperCase()}
        </span>
        <span className="picker-value">{selected.name}</span>
        <span className="chevron" aria-hidden="true">▾</span>
      </button>

      {open && (
        <ul className="picker-menu" role="listbox" id={listId} ref={list} aria-label="Answer from">
          {options.map((o, i) => {
            const isSelected = i === selectedIndex;
            return (
              <li
                key={o.id ?? "all"}
                id={`${listId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={isSelected}
                className={`${i === active ? "active" : ""}${isSelected ? " selected" : ""}`}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(i)}
              >
                <span className={`file-icon small ${o.kind}`} aria-hidden="true">
                  {o.kind === "all" ? "ALL" : o.kind.toUpperCase()}
                </span>
                <span className="picker-text">
                  <span className="picker-name" title={o.name}>{o.name}</span>
                  <span className="muted">{o.detail}</span>
                </span>
                {isSelected && <span className="check" aria-hidden="true">✓</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
