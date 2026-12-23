import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import type { SourceRecord } from "../core/types";

interface SourceBadgeProps {
  source: SourceRecord;
  compact?: boolean;
}

export function SourceBadge({ source, compact }: SourceBadgeProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number }>({ left: 16 });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef<number | null>(null);

  const clearClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openCard = () => {
    clearClose();
    const el = btnRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const cardW = Math.min(340, window.innerWidth - 28);
      const left = Math.max(14, Math.min(rect.left + rect.width / 2 - cardW / 2, window.innerWidth - cardW - 14));
      const preferAbove = rect.top > 210;
      setPos(
        preferAbove
          ? { left, bottom: window.innerHeight - rect.top + 8 }
          : { left, top: rect.bottom + 8 }
      );
    }
    setOpen(true);
  };

  const scheduleClose = () => {
    clearClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), 180);
  };

  useEffect(() => () => clearClose(), []);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`source-badge ${compact ? "compact" : ""}`}
        onMouseEnter={openCard}
        onMouseLeave={scheduleClose}
        onClick={(e) => {
          e.stopPropagation();
          if (open) setOpen(false);
          else openCard();
        }}
        aria-label={`Source citation: ${source.short}`}
      >
        {source.short}
      </button>

      {open && (
        <div
          className="source-popover"
          style={pos}
          role="tooltip"
          onMouseEnter={clearClose}
          onMouseLeave={scheduleClose}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="source-popover-head">
            <span className="source-popover-code">{source.id}</span>
            <span className="source-popover-cat">{source.category}</span>
          </div>
          <div className="source-popover-cit">{source.citation}</div>
          <div className="source-popover-foot">
            <span className="mono-badge">{source.license}</span>
            {source.url && (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="source-popover-link"
              >
                Source <ExternalLink size={11} />
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
