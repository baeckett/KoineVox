import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Bookmark, BookOpen, ExternalLink, X } from "lucide-react";
import {
  buildWordParadigm,
  getParadigmById,
  type ParadigmId,
} from "../core/grammarParadigms";
import {
  explainMorphGrammar,
  findBookOccurrences,
  getWordEtymology,
  getWordRelations,
  parseEtymologySegments,
  type RelatedWordItem,
} from "../core/lexiconGraph";
import { decodeMorph } from "../core/morphDecoder";
import type {
  LexiconFile,
  SourcesDatabase,
  VerseRecord,
  WordCardTriggerMode,
  WordToken,
} from "../core/types";
import { SourceBadge } from "./SourceBadge";

interface CardNode {
  surface: string;
  lemma: string;
  morph: string;
  isLinked: boolean;
  view?: "word" | "paradigm";
  paradigmId?: ParadigmId;
}

interface WordPopoverProps {
  token: WordToken;
  lexicon: LexiconFile;
  sourcesDb: SourcesDatabase;
  verses: VerseRecord[];
  currentSlideIdx: number;
  rect: DOMRect;
  greekFontFamily: string;
  savedLemmas: string[];
  showTooltips: boolean;
  wordCardTrigger: WordCardTriggerMode;
  enablePopoverParadigm: boolean;
  onToggleSave: (lemma: string) => void;
  onJumpToSlide: (slideIdx: number) => void;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

const MOBILE_IDLE_MS = 5000;
const HOVER_NAV_DELAY_MS = 280;

export function WordPopover({
  token,
  lexicon,
  sourcesDb,
  verses,
  currentSlideIdx,
  rect,
  greekFontFamily,
  savedLemmas,
  showTooltips,
  wordCardTrigger,
  enablePopoverParadigm,
  onToggleSave,
  onJumpToSlide,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: WordPopoverProps) {
  const [surface, lemma, morph] = token;
  const [stack, setStack] = useState<CardNode[]>([
    { surface, lemma, morph, isLinked: false },
  ]);
  const [expanded, setExpanded] = useState(false);
  const [showGrammarTip, setShowGrammarTip] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const linkHoverTimer = useRef<number | null>(null);
  const mobileIdleTimer = useRef<number | null>(null);

  const isTouchEnv = useMemo(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia?.("(hover: none)").matches || "ontouchstart" in window),
    []
  );

  const tip = (text: string) => (showTooltips ? text : undefined);

  // Reset navigation stack when the anchor verse word changes
  useEffect(() => {
    setStack([{ surface, lemma, morph, isLinked: false }]);
    setExpanded(false);
    setShowGrammarTip(false);
  }, [surface, lemma, morph]);

  const current = stack[stack.length - 1];
  const entry = current.lemma ? lexicon.entries[current.lemma] : undefined;
  const decoded = current.morph ? decodeMorph(current.morph) : null;
  const grammarNote = current.morph ? explainMorphGrammar(current.morph) : null;
  const isSaved = Boolean(current.lemma && savedLemmas.includes(current.lemma));

  const relations = useMemo(
    () => (current.lemma ? getWordRelations(current.lemma, lexicon) : { cognates: [], synonyms: [], antonyms: [] }),
    [current.lemma, lexicon]
  );

  const etymSegments = useMemo(
    () => parseEtymologySegments(entry?.etym, lexicon),
    [entry?.etym, lexicon]
  );

  const etymology = useMemo(
    () => (!etymSegments && current.lemma ? getWordEtymology(current.lemma, lexicon) : null),
    [etymSegments, current.lemma, lexicon]
  );

  const paradigm = useMemo(() => {
    if (!enablePopoverParadigm) return null;
    if (current.view === "paradigm" && current.paradigmId) {
      return getParadigmById(current.paradigmId, "", undefined, undefined, current.lemma, entry?.pos);
    }
    return buildWordParadigm(current.lemma, current.morph, entry?.pos);
  }, [enablePopoverParadigm, current.view, current.paradigmId, current.lemma, current.morph, entry?.pos]);

  const occurrences = useMemo(
    () => (current.lemma ? findBookOccurrences(current.lemma, verses, currentSlideIdx, 6) : []),
    [current.lemma, verses, currentSlideIdx]
  );

  const clearLinkHover = useCallback(() => {
    if (linkHoverTimer.current !== null) {
      window.clearTimeout(linkHoverTimer.current);
      linkHoverTimer.current = null;
    }
  }, []);

  const resetMobileIdleTimer = useCallback(() => {
    if (!isTouchEnv) return;
    if (mobileIdleTimer.current !== null) {
      window.clearTimeout(mobileIdleTimer.current);
    }
    mobileIdleTimer.current = window.setTimeout(() => {
      onClose();
    }, MOBILE_IDLE_MS);
  }, [isTouchEnv, onClose]);

  const navigateToParadigm = useCallback(
    (targetId?: ParadigmId) => {
      clearLinkHover();
      setStack((prev) => {
        const top = prev[prev.length - 1];
        if (top.view === "paradigm" && top.paradigmId === targetId) return prev;
        return [...prev, { ...top, view: "paradigm", paradigmId: targetId }];
      });
      resetMobileIdleTimer();
    },
    [clearLinkHover, resetMobileIdleTimer]
  );

  // Mobile/Touch: auto-dismiss after 5s of inactivity & dismiss on outside tap
  useEffect(() => {
    resetMobileIdleTimer();
    const handleOutsidePointer = (e: PointerEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (cardRef.current && target && !cardRef.current.contains(target)) {
        onClose();
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointer, true);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer, true);
      clearLinkHover();
      if (mobileIdleTimer.current !== null) {
        window.clearTimeout(mobileIdleTimer.current);
      }
    };
  }, [clearLinkHover, onClose, resetMobileIdleTimer]);

  const navigateToLemma = useCallback(
    (targetLemma: string) => {
      clearLinkHover();
      if (!targetLemma || !lexicon.entries[targetLemma]) return;
      if (current.lemma === targetLemma && current.isLinked) return;
      setStack((prev) => [
        ...prev,
        { surface: targetLemma, lemma: targetLemma, morph: "", isLinked: true },
      ]);
      setExpanded(false);
      setShowGrammarTip(false);
      resetMobileIdleTimer();
    },
    [clearLinkHover, current.isLinked, current.lemma, lexicon.entries, resetMobileIdleTimer]
  );

  const navigateBack = useCallback(() => {
    clearLinkHover();
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    setExpanded(false);
    setShowGrammarTip(false);
    resetMobileIdleTimer();
  }, [clearLinkHover, resetMobileIdleTimer]);

  const scheduleHoverNav = (fn: () => void) => {
    if (isTouchEnv || wordCardTrigger === "click") return;
    clearLinkHover();
    linkHoverTimer.current = window.setTimeout(fn, HOVER_NAV_DELAY_MS);
  };

  // On compact phone screens (≤ 768px), dock as a bottom sheet so it's never clipped
  const isCompactMobile = typeof window !== "undefined" && window.innerWidth <= 768;
  const popWidth = Math.min(375, window.innerWidth - 28);
  const left = Math.max(
    14,
    Math.min(rect.left + rect.width / 2 - popWidth / 2, window.innerWidth - popWidth - 14)
  );
  const margin = 12;
  const edgePad = 14;
  const spaceAbove = Math.max(0, rect.top - margin - edgePad);
  const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - margin - edgePad);
  const placeAbove = spaceAbove >= 360 || (spaceAbove > spaceBelow && spaceAbove >= 220);
  const maxHeight = Math.max(180, Math.min(440, placeAbove ? spaceAbove : spaceBelow));
  const style: React.CSSProperties = isCompactMobile
    ? {}
    : placeAbove
      ? { left, bottom: window.innerHeight - rect.top + margin, width: popWidth, maxHeight }
      : { left, top: rect.bottom + margin, width: popWidth, maxHeight };

  const renderRelatedRow = (label: string, items: RelatedWordItem[], accent?: "antonym") => {
    if (!items.length) return null;
    return (
      <div className="popover-rel-row">
        <span className="popover-rel-label">{label}</span>
        <div className="popover-rel-chips">
          {items.map((item) => (
            <button
              key={item.lemma}
              className={`popover-link-chip ${accent === "antonym" ? "antonym" : ""}`}
              style={{ fontFamily: greekFontFamily }}
              onClick={() => navigateToLemma(item.lemma)}
              onMouseEnter={() => scheduleHoverNav(() => navigateToLemma(item.lemma))}
              onMouseLeave={clearLinkHover}
              title={tip(`${item.gloss || item.lemma} — hover or click to inspect`)}
            >
              {item.lemma}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={cardRef}
      className={`word-popover ${isCompactMobile ? "mobile-sheet" : ""}`}
      style={style}
      role="dialog"
      aria-label={`Word gloss for ${current.surface}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={() => {
        clearLinkHover();
        onMouseLeave();
      }}
      onPointerDown={resetMobileIdleTimer}
      onScroll={resetMobileIdleTimer}
    >
      {stack.length > 1 && (
        <div className="popover-breadcrumb">
          <button
            className="popover-back-btn"
            onClick={navigateBack}
            onMouseEnter={() => scheduleHoverNav(navigateBack)}
            onMouseLeave={clearLinkHover}
            title={tip("Return to previous word (hover or click)")}
          >
            <ArrowLeft size={13} />
            Back to {stack[stack.length - 2].surface}
          </button>
          <span className="popover-depth">{stack.length - 1} deep</span>
        </div>
      )}

      {current.view === "paradigm" && paradigm ? (
        <div className="popover-paradigm-view">
          <div className="popover-paradigm-title">{paradigm.title}</div>
          <div className="popover-paradigm-sub">
            <span style={{ fontFamily: greekFontFamily, color: "var(--ink)", fontWeight: 600 }}>
              {current.surface}
            </span>{" "}
            — {paradigm.subtitle}
          </div>
          <div className="popover-paradigm-scroll">
            <table className="article-table popover-paradigm-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th></th>
                  {paradigm.columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paradigm.rows.map((row, rIdx) => (
                  <tr key={row.label}>
                    <td className="case-col">{row.label}</td>
                    {row.cells.map((cell, cIdx) => {
                      const isHit =
                        paradigm.highlightRow === rIdx && paradigm.highlightCol === cIdx;
                      const isObj = typeof cell !== "string";
                      const text = isObj ? cell.text : cell;
                      const linkId = isObj ? cell.linkId : undefined;
                      const linkTip = isObj ? cell.linkTip : undefined;
                      return (
                        <td key={`${rIdx}-${cIdx}`} className={isHit ? "paradigm-hit" : undefined}>
                          {linkId ? (
                            <button
                              className="paradigm-cell-link"
                              style={{ fontFamily: greekFontFamily }}
                              onClick={() => navigateToParadigm(linkId)}
                              onMouseEnter={() => scheduleHoverNav(() => navigateToParadigm(linkId))}
                              onMouseLeave={clearLinkHover}
                              title={tip(linkTip || "Hover or click to open this paradigm")}
                            >
                              {text}
                            </button>
                          ) : (
                            text
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {paradigm.relatedLinks && paradigm.relatedLinks.length > 0 && (
            <div className="popover-rel-chips" style={{ marginTop: 4 }}>
              {paradigm.relatedLinks.map((rl) => (
                <button
                  key={rl.id}
                  className="popover-link-chip popover-paradigm-link"
                  onClick={() => navigateToParadigm(rl.id)}
                  onMouseEnter={() => scheduleHoverNav(() => navigateToParadigm(rl.id))}
                  onMouseLeave={clearLinkHover}
                  title={tip("Hover or click to view related paradigm")}
                >
                  {rl.label}
                </button>
              ))}
            </div>
          )}
          {paradigm.note && <div className="popover-grammar-note">{paradigm.note}</div>}
        </div>
      ) : (
      <>
      <div className="popover-top">
        <div>
          <div className="popover-surface" style={{ fontFamily: greekFontFamily }}>
            {current.surface}
          </div>
          <div className="popover-lemma-row">
            {current.lemma && lexicon.entries[current.lemma] ? (
              <button
                className="popover-lemma-link"
                style={{ fontFamily: greekFontFamily }}
                onClick={() => navigateToLemma(current.lemma)}
                onMouseEnter={() =>
                  !current.isLinked && scheduleHoverNav(() => navigateToLemma(current.lemma))
                }
                onMouseLeave={clearLinkHover}
                title={tip("Hover or click to browse this lemma's lexical entry & related words")}
              >
                {current.lemma}
              </button>
            ) : (
              <span style={{ fontFamily: greekFontFamily }}>{current.lemma || "—"}</span>
            )}
            {entry?.strongs && (
              <span className="mono-badge" title={tip("Strong's Greek Concordance number")}>
                {entry.strongs}
              </span>
            )}
            {entry?.pos && !decoded && (
              <span className="mono-badge" title={tip("Part of speech")}>
                {entry.pos}
              </span>
            )}
          </div>
        </div>
        <div className="popover-actions">
          {current.lemma && (
            <button
              className={`mini-icon-btn ${isSaved ? "saved" : ""}`}
              onClick={() => {
                onToggleSave(current.lemma);
                resetMobileIdleTimer();
              }}
              title={tip(isSaved ? "Remove from saved vocabulary" : "Save word to vocabulary")}
              aria-label="Save word"
            >
              <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
            </button>
          )}
          <button
            className="mini-icon-btn"
            onClick={onClose}
            title={tip("Close dictionary card")}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="popover-gloss">
        {entry?.gloss ?? "Not in local lexicon — look up online:"}
      </div>

      {!entry && (
        <div className="popover-rel-chips" style={{ marginBottom: 10 }}>
          <a
            className="popover-link-chip popover-paradigm-link"
            href={`https://en.wiktionary.org/wiki/${encodeURIComponent(current.surface)}#Ancient_Greek`}
            target="_blank"
            rel="noopener noreferrer"
            title={tip("Look up this exact Greek form on Wiktionary (resolves inflected forms)")}
          >
            Wiktionary <ExternalLink size={11} style={{ marginLeft: 3 }} />
          </a>
          <a
            className="popover-link-chip popover-paradigm-link"
            href={`https://logeion.uchicago.edu/${encodeURIComponent(current.lemma || current.surface)}`}
            target="_blank"
            rel="noopener noreferrer"
            title={tip("Look up in University of Chicago Logeion (LSJ, Middle Liddell, Bailly)")}
          >
            Logeion (LSJ) <ExternalLink size={11} style={{ marginLeft: 3 }} />
          </a>
          <a
            className="popover-link-chip popover-paradigm-link"
            href={`https://www.perseus.tufts.edu/hopper/morph?l=${encodeURIComponent(current.surface)}&la=greek`}
            target="_blank"
            rel="noopener noreferrer"
            title={tip("Analyze morphology & lemma in Perseus Greek Word Study Tool")}
          >
            Perseus <ExternalLink size={11} style={{ marginLeft: 3 }} />
          </a>
          <a
            className="popover-link-chip popover-paradigm-link"
            href={`https://www.google.com/search?q=${encodeURIComponent(`"${current.surface}" ancient greek meaning`)}`}
            target="_blank"
            rel="noopener noreferrer"
            title={tip("Search Google for this Greek word")}
          >
            Google <ExternalLink size={11} style={{ marginLeft: 3 }} />
          </a>
        </div>
      )}

      {entry?.longDef && entry.longDef !== entry.gloss && (
        <>
          {expanded ? (
            <div className="popover-longdef">{entry.longDef}</div>
          ) : (
            <button
              className="mini-icon-btn"
              style={{ padding: "2px 0", marginBottom: 8, fontSize: "0.78rem", color: "var(--ochre)" }}
              onClick={() => {
                setExpanded(true);
                resetMobileIdleTimer();
              }}
              title={tip("Expand full lexicon definition")}
            >
              Show extended definition
            </button>
          )}
        </>
      )}

      {decoded && (
        <div className="popover-meta">
          <button
            className={`mono-badge popover-morph-btn ${showGrammarTip ? "active" : ""}`}
            onClick={() => {
              setShowGrammarTip((v) => !v);
              resetMobileIdleTimer();
            }}
            onMouseEnter={() =>
              grammarNote && !isTouchEnv && wordCardTrigger === "hover" && setShowGrammarTip(true)
            }
            title={tip("Click or hover for grammar explanation")}
          >
            {decoded.compactTag || "WORD"}
          </button>
          <span>{decoded.summary}</span>
        </div>
      )}

      {showGrammarTip && grammarNote && (
        <div className="popover-grammar-note">{grammarNote}</div>
      )}

      {enablePopoverParadigm && paradigm && (
        <div className="popover-paradigm-trigger-row">
          <button
            className="popover-link-chip popover-paradigm-link"
            onClick={() => navigateToParadigm(undefined)}
            onMouseEnter={() => scheduleHoverNav(() => navigateToParadigm(undefined))}
            onMouseLeave={clearLinkHover}
            title={tip("Hover or click to view full declension / tense pattern")}
          >
            {current.morph.startsWith("V") || entry?.pos?.toLowerCase() === "verb"
              ? "Show verb paradigms →"
              : "Show declension paradigm →"}
          </button>
        </div>
      )}

      {(etymSegments || etymology) && (
        <div className="popover-etymology">
          <div className="popover-section-head">
            <span className="popover-rel-label">Etymology</span>
            {sourcesDb.sources[etymSegments ? sourcesDb.cardSources.etym : sourcesDb.cardSources.etymFallback] && (
              <SourceBadge
                source={
                  sourcesDb.sources[
                    etymSegments ? sourcesDb.cardSources.etym : sourcesDb.cardSources.etymFallback
                  ]
                }
                compact
              />
            )}
          </div>
          {etymSegments ? (
            <div className="popover-etym-chain">
              {etymSegments.map((seg, idx) =>
                seg.type === "link" ? (
                  <button
                    key={`${seg.lemma}-${idx}`}
                    className="popover-link-chip"
                    style={{ fontFamily: greekFontFamily }}
                    onClick={() => navigateToLemma(seg.lemma)}
                    onMouseEnter={() => scheduleHoverNav(() => navigateToLemma(seg.lemma))}
                    onMouseLeave={clearLinkHover}
                    title={tip(
                      `${seg.lemma}${seg.gloss ? ` (${seg.gloss})` : ""}${seg.strongs ? ` · ${seg.strongs}` : ""} — hover or click to inspect`
                    )}
                  >
                    {seg.display}
                  </button>
                ) : seg.type === "greek" ? (
                  <span
                    key={`grc-${idx}`}
                    style={{ fontFamily: greekFontFamily, color: "var(--ink)", fontSize: "0.9rem" }}
                  >
                    {seg.text}
                  </span>
                ) : (
                  <span key={`txt-${idx}`} className="popover-etym-gloss">
                    {seg.text}
                  </span>
                )
              )}
            </div>
          ) : (
            etymology && (
              <div className="popover-etym-chain">
                {etymology.parts.map((part, idx) => (
                  <span key={`${part.label}-${idx}`} className="popover-etym-step">
                    {idx > 0 && <span className="popover-etym-plus">+</span>}
                    {part.lemma ? (
                      <button
                        className="popover-link-chip"
                        style={{ fontFamily: greekFontFamily }}
                        onClick={() => navigateToLemma(part.lemma!)}
                        onMouseEnter={() => scheduleHoverNav(() => navigateToLemma(part.lemma!))}
                        onMouseLeave={clearLinkHover}
                        title={tip(`${part.label} (${part.gloss}) — hover or click to inspect`)}
                      >
                        {part.label}
                      </button>
                    ) : (
                      <span className="mono-badge" title={tip(part.gloss)}>
                        {part.label}
                      </span>
                    )}
                    {part.gloss && <span className="popover-etym-gloss">{part.gloss}</span>}
                  </span>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {(relations.cognates.length > 0 ||
        relations.synonyms.length > 0 ||
        relations.antonyms.length > 0) && (
        <div className="popover-relations">
          {renderRelatedRow("Cognates", relations.cognates)}
          {renderRelatedRow("Related", relations.synonyms)}
          {renderRelatedRow("Contrast", relations.antonyms, "antonym")}
        </div>
      )}

      {occurrences.length > 0 && (
        <div className="popover-occurrences">
          <span className="popover-rel-label">
            <BookOpen size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />
            Also in this work
          </span>
          <div className="popover-rel-chips">
            {occurrences.map((occ) => (
              <button
                key={occ.slideIdx}
                className="popover-occ-chip"
                onClick={() => {
                  onJumpToSlide(occ.slideIdx);
                  onClose();
                }}
                title={tip(`Jump to ${occ.ch}:${occ.v}`)}
              >
                {occ.ch}:{occ.v}
              </button>
            ))}
          </div>
        </div>
      )}

      {entry && (
        <div className="popover-footer-meta">
          <span>
            {entry.ntCount > 0 ? `${entry.ntCount}× in New Testament` : "Non-NT Koine / Classical"}
          </span>
          <span className="popover-source-pills">
            {(() => {
              const srcKey = (entry.src || "").toLowerCase();
              const glossSrcId =
                srcKey === "lsj" && sourcesDb.cardSources.glossLsj
                  ? sourcesDb.cardSources.glossLsj
                  : srcKey === "tbesg" && sourcesDb.cardSources.glossTbesg
                    ? sourcesDb.cardSources.glossTbesg
                    : srcKey === "abbott-smith" && sourcesDb.cardSources.glossAbbottSmith
                      ? sourcesDb.cardSources.glossAbbottSmith
                      : srcKey === "sophocles" && sourcesDb.cardSources.glossSophocles
                        ? sourcesDb.cardSources.glossSophocles
                        : sourcesDb.cardSources.gloss;
              const srcObj = sourcesDb.sources[glossSrcId];
              return srcObj ? <SourceBadge source={srcObj} compact /> : null;
            })()}
            {decoded && sourcesDb.sources[sourcesDb.cardSources.morph] && (
              <SourceBadge source={sourcesDb.sources[sourcesDb.cardSources.morph]} compact />
            )}
          </span>
          {isTouchEnv && <span style={{ width: "100%" }}>Auto-closes in 5s · tap outside to dismiss</span>}
        </div>
      )}
      </>
      )}
    </div>
  );
}
