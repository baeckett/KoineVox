import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { BookIndexEntry } from "../core/types";

interface BookSelectorProps {
  bookGroups: [string, BookIndexEntry[]][];
  selectedBookCode: string;
  availableAudioBooks: Set<string>;
  tooltip?: string;
  onSelectBook: (bookCode: string) => void;
}

export function BookSelector({
  bookGroups,
  selectedBookCode,
  availableAudioBooks,
  tooltip,
  onSelectBook,
}: BookSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selectedBook = useMemo(() => {
    for (const [, entries] of bookGroups) {
      const hit = entries.find((b) => b.book === selectedBookCode);
      if (hit) return hit;
    }
    return bookGroups[0]?.[1][0];
  }, [bookGroups, selectedBookCode]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bookGroups;
    const out: [string, BookIndexEntry[]][] = [];
    for (const [group, entries] of bookGroups) {
      const hits = entries.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.book.toLowerCase().includes(q) ||
          group.toLowerCase().includes(q)
      );
      if (hits.length > 0) out.push([group, hits]);
    }
    return out;
  }, [bookGroups, query]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const hasAudio = selectedBook ? availableAudioBooks.has(selectedBook.book) : false;

  return (
    <div className="book-selector" ref={wrapRef}>
      <button
        type="button"
        className={`book-selector-trigger ${open ? "open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Book"
        title={tooltip}
        onClick={() => {
          setQuery("");
          setOpen((v) => !v);
        }}
      >
        <span className="book-selector-current">
          <span className="book-selector-name">{selectedBook?.name ?? selectedBookCode}</span>
          <span className="book-selector-tag">{hasAudio ? "TEXT & AUDIO" : "TEXT"}</span>
        </span>
        <ChevronDown size={14} className="book-selector-caret" />
      </button>

      {open && (
        <div className="book-selector-menu" role="listbox" aria-label="Select a book or ancient work">
          <div className="book-selector-search">
            <Search size={13} className="book-selector-search-icon" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter 124 books…"
              aria-label="Filter books"
            />
          </div>
          <div className="book-selector-list">
            {filteredGroups.length === 0 ? (
              <div className="book-selector-empty">No matching books</div>
            ) : (
              filteredGroups.map(([group, entries]) => (
                <div key={group} className="book-selector-group">
                  <div className="book-selector-group-label">▸ {group}</div>
                  {entries.map((b) => {
                    const active = b.book === selectedBookCode;
                    const audio = availableAudioBooks.has(b.book);
                    return (
                      <button
                        key={b.book}
                        type="button"
                        role="option"
                        aria-selected={active}
                        className={`book-selector-item ${active ? "active" : ""}`}
                        onClick={() => {
                          onSelectBook(b.book);
                          setOpen(false);
                        }}
                      >
                        <span className="book-selector-item-name">{b.name}</span>
                        <span className="book-selector-item-tag">
                          {audio ? "TEXT & AUDIO" : "TEXT"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
