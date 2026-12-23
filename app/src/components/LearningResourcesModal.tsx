import { useMemo, useState } from "react";
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Eye,
  EyeOff,
  GraduationCap,
  ListOrdered,
  Search,
  X,
} from "lucide-react";
import {
  buildWordParadigm,
  getParadigmById,
  type ParadigmId,
} from "../core/grammarParadigms";
import type { LexiconEntry, LexiconFile } from "../core/types";
import { GrammarReferenceTab } from "./GrammarReferenceTab";

export type ResourceTab = "dictionary" | "frequency" | "grammar";
type DictDirection = "both" | "grc-eng" | "eng-grc";
type TierFilter = "all" | "1-100" | "101-500" | "501-1000" | "1001-2500" | "2501-end";
type FreqSortMode = "freq-desc" | "alpha-asc" | "pos-freq" | "pos-alpha";

interface LearningResourcesModalProps {
  initialTab: ResourceTab;
  lexicon: LexiconFile;
  greekFontFamily: string;
  savedLemmas: string[];
  showTooltips: boolean;
  enableGrammarReference: boolean;
  onToggleSave: (lemma: string) => void;
  onClose: () => void;
}

interface IndexedEntry {
  lemma: string;
  entry: LexiconEntry;
  normGrc: string;
  translits: string[];
  normEng: string;
}

const GRC_TO_LATIN: Record<string, string> = {
  α: "a", β: "b", γ: "g", δ: "d", ε: "e", ζ: "z", η: "e", θ: "th",
  ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p",
  ρ: "r", σ: "s", ς: "s", τ: "t", υ: "u", φ: "ph", χ: "ch", ψ: "ps", ω: "o",
};

function stripDiacritics(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function hasInitialRoughBreathing(lemma: string): "vowel" | "rho" | null {
  const nfd = lemma.normalize("NFD").toLowerCase();
  // Check first two base characters (handles initial vowels, diphthongs like αἷμα/εὑρίσκω, and initial ῥ-)
  let baseCount = 0;
  let firstBase = "";
  for (let i = 0; i < nfd.length; i++) {
    const code = nfd.charCodeAt(i);
    if (code >= 0x0300 && code <= 0x036f) {
      if (code === 0x0314 && baseCount <= 2) {
        return firstBase === "ρ" ? "rho" : "vowel";
      }
    } else {
      baseCount++;
      if (baseCount === 1) firstBase = nfd[i];
      if (baseCount > 2) break;
    }
  }
  return null;
}

function buildTransliterations(lemma: string, normGrc: string): string[] {
  let plain = "";
  for (const ch of normGrc) {
    plain += GRC_TO_LATIN[ch] ?? ch;
  }
  const variants = new Set<string>([plain]);
  // Also allow y for upsilon (e.g., kyrios / kurios, psyche / psuche)
  if (plain.includes("u")) {
    variants.add(plain.replace(/u/g, "y"));
  }
  // Tacitly accept both rough-breathing h- and bare forms (e.g., hamartia & amartia, rhema & rema)
  const rough = hasInitialRoughBreathing(lemma);
  if (rough === "vowel") {
    for (const v of Array.from(variants)) {
      variants.add(`h${v}`);
    }
  } else if (rough === "rho") {
    for (const v of Array.from(variants)) {
      if (v.startsWith("r")) {
        variants.add(`rh${v.slice(1)}`);
        variants.add(`h${v}`);
      }
    }
  }
  return Array.from(variants);
}

const POS_LABELS: Record<string, string> = {
  verb: "Verb",
  noun: "Noun",
  adj: "Adjective",
  prep: "Preposition",
  conj: "Conjunction",
  pron: "Pronoun",
  adv: "Adverb",
  art: "Article",
  part: "Particle",
  intj: "Interjection",
};

// Module-level cache so reopening LearningResourcesModal never re-indexes all 16,036 lemmas
const LEXICON_INDEX_CACHE = new WeakMap<LexiconFile, IndexedEntry[]>();

function getOrBuildLexiconIndex(lexicon: LexiconFile): IndexedEntry[] {
  const cached = LEXICON_INDEX_CACHE.get(lexicon);
  if (cached) return cached;
  const arr: IndexedEntry[] = [];
  for (const [lemma, entry] of Object.entries(lexicon.entries)) {
    const normGrc = stripDiacritics(lemma);
    arr.push({
      lemma,
      entry,
      normGrc,
      translits: buildTransliterations(lemma, normGrc),
      normEng: `${entry.gloss || ""} ${entry.longDef || ""}`.toLowerCase(),
    });
  }
  arr.sort((a, b) => (b.entry.ntCount || 0) - (a.entry.ntCount || 0) || a.normGrc.localeCompare(b.normGrc));
  LEXICON_INDEX_CACHE.set(lexicon, arr);
  return arr;
}

export function LearningResourcesModal({
  initialTab,
  lexicon,
  greekFontFamily,
  savedLemmas,
  showTooltips,
  enableGrammarReference,
  onToggleSave,
  onClose,
}: LearningResourcesModalProps) {
  const [tab, setTab] = useState<ResourceTab>(
    initialTab === "grammar" && !enableGrammarReference ? "dictionary" : initialTab
  );
  const [dictQuery, setDictQuery] = useState("");
  const [dictDir, setDictDir] = useState<DictDirection>("both");

  const [freqQuery, setFreqQuery] = useState("");
  const [tier, setTier] = useState<TierFilter>("all");
  const [posFilter, setPosFilter] = useState<string>("all");
  const [sortMode, setSortMode] = useState<FreqSortMode>("freq-desc");
  const [hideGlosses, setHideGlosses] = useState(false);
  const [revealedLemmas, setRevealedLemmas] = useState<Set<string>>(() => new Set());
  const [visibleLimit, setVisibleLimit] = useState(150);
  const [openParadigm, setOpenParadigm] = useState<{
    lemma: string;
    pos: string;
    id?: ParadigmId;
  } | null>(null);

  const canShowParadigm = (lemma: string, pos?: string) => {
    const p = (pos || "").toLowerCase();
    return p === "verb" || p === "noun" || p === "adj" || p === "pron" || p === "art" || lemma === "ὁ";
  };

  const renderInlineParadigm = (lemma: string, pos: string) => {
    if (!openParadigm || openParadigm.lemma !== lemma) return null;
    const spec = openParadigm.id
      ? getParadigmById(openParadigm.id, "", undefined, undefined, lemma, pos)
      : buildWordParadigm(lemma, "", pos);
    if (!spec) return null;
    return (
      <div className="dict-inline-paradigm" onClick={(e) => e.stopPropagation()}>
        <div className="dict-inline-paradigm-head">
          <div>
            <div className="popover-paradigm-title">{spec.title}</div>
            <div className="popover-paradigm-sub">{spec.subtitle}</div>
          </div>
          <button
            className="mini-icon-btn"
            onClick={() => setOpenParadigm(null)}
            aria-label="Close paradigm"
          >
            <X size={14} />
          </button>
        </div>
        <div className="popover-paradigm-scroll">
          <table className="article-table popover-paradigm-table" style={{ fontFamily: greekFontFamily }}>
            <thead>
              <tr>
                <th></th>
                {spec.columns.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {spec.rows.map((row, rIdx) => (
                <tr key={row.label}>
                  <td className="case-col">{row.label}</td>
                  {row.cells.map((cell, cIdx) => {
                    const isObj = typeof cell !== "string";
                    const text = isObj ? cell.text : cell;
                    const linkId = isObj ? cell.linkId : undefined;
                    return (
                      <td key={`${rIdx}-${cIdx}`}>
                        {linkId ? (
                          <button
                            className="paradigm-cell-link"
                            style={{ fontFamily: greekFontFamily }}
                            onClick={() => setOpenParadigm({ lemma, pos, id: linkId })}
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
        {spec.relatedLinks && spec.relatedLinks.length > 0 && (
          <div className="popover-rel-chips" style={{ marginTop: 6 }}>
            {spec.relatedLinks.map((rl) => (
              <button
                key={rl.id}
                className="popover-link-chip popover-paradigm-link"
                onClick={() => setOpenParadigm({ lemma, pos, id: rl.id })}
              >
                {rl.label}
              </button>
            ))}
          </div>
        )}
        {spec.note && <div className="popover-grammar-note" style={{ marginTop: 6 }}>{spec.note}</div>}
      </div>
    );
  };

  const tip = (text: string) => (showTooltips ? text : undefined);

  const savedSet = useMemo(() => new Set(savedLemmas), [savedLemmas]);

  // Module-cached index for instant (< 1ms) GRC <-> ENG & transliteration search
  const indexedLexicon = useMemo<IndexedEntry[]>(
    () => getOrBuildLexiconIndex(lexicon),
    [lexicon]
  );

  // Compute ALL NT lemmas (100% of NT vocabulary) by frequency + cumulative coverage
  const { allNtWords, totalNtTokens } = useMemo(() => {
    const ntOnly = indexedLexicon.filter((x) => (x.entry.ntCount || 0) > 0);
    const total = ntOnly.reduce((sum, x) => sum + (x.entry.ntCount || 0), 0);
    let running = 0;
    const rows = ntOnly.map((item, i) => {
      running += item.entry.ntCount || 0;
      return {
        ...item,
        rank: i + 1,
        cumPct: total > 0 ? (running / total) * 100 : 0,
      };
    });
    return { allNtWords: rows, totalNtTokens: total };
  }, [indexedLexicon]);

  const dictResults = useMemo(() => {
    const qRaw = dictQuery.trim();
    if (!qRaw) {
      return indexedLexicon.slice(0, 60);
    }
    const qNorm = stripDiacritics(qRaw);
    const isGreekQuery = /[\u0370-\u03ff\u1f00-\u1fff]/.test(qRaw);

    const exact: IndexedEntry[] = [];
    const prefix: IndexedEntry[] = [];
    const contains: IndexedEntry[] = [];

    for (const item of indexedLexicon) {
      const checkGrc = dictDir === "grc-eng" || dictDir === "both";
      const checkEng = dictDir === "eng-grc" || dictDir === "both";

      let matched = 0; // 3 = exact, 2 = prefix/word-start, 1 = contains
      if (checkGrc) {
        if (item.normGrc === qNorm || (!isGreekQuery && item.translits.includes(qNorm))) {
          matched = Math.max(matched, 3);
        } else if (
          item.normGrc.startsWith(qNorm) ||
          (!isGreekQuery && qNorm.length >= 2 && item.translits.some((t) => t.startsWith(qNorm)))
        ) {
          matched = Math.max(matched, 2);
        } else if (item.normGrc.includes(qNorm)) {
          matched = Math.max(matched, 1);
        }
      }
      if (checkEng && !isGreekQuery) {
        const glossLower = (item.entry.gloss || "").toLowerCase();
        const wordRe = new RegExp(`\\b${qNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
        if (glossLower === qNorm || wordRe.test(glossLower)) {
          matched = Math.max(matched, 3);
        } else if (glossLower.includes(qNorm)) {
          matched = Math.max(matched, 2);
        } else if (item.normEng.includes(qNorm)) {
          matched = Math.max(matched, 1);
        }
      }

      if (matched === 3) exact.push(item);
      else if (matched === 2) prefix.push(item);
      else if (matched === 1) contains.push(item);
    }

    return [...exact, ...prefix, ...contains].slice(0, 80);
  }, [dictQuery, dictDir, indexedLexicon]);

  const filteredFreqWords = useMemo(() => {
    const qNorm = stripDiacritics(freqQuery.trim());
    const filtered = allNtWords.filter((row) => {
      if (tier === "1-100" && row.rank > 100) return false;
      if (tier === "101-500" && (row.rank < 101 || row.rank > 500)) return false;
      if (tier === "501-1000" && (row.rank < 501 || row.rank > 1000)) return false;
      if (tier === "1001-2500" && (row.rank < 1001 || row.rank > 2500)) return false;
      if (tier === "2501-end" && row.rank < 2501) return false;
      if (posFilter !== "all" && (row.entry.pos || "").toLowerCase() !== posFilter) return false;
      if (qNorm) {
        return (
          row.normGrc.includes(qNorm) ||
          row.translits.some((t) => t.includes(qNorm)) ||
          row.normEng.includes(qNorm)
        );
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortMode === "alpha-asc") {
      sorted.sort((a, b) => a.normGrc.localeCompare(b.normGrc, "el"));
    } else if (sortMode === "pos-freq") {
      sorted.sort(
        (a, b) =>
          (POS_LABELS[(a.entry.pos || "").toLowerCase()] ?? a.entry.pos ?? "").localeCompare(
            POS_LABELS[(b.entry.pos || "").toLowerCase()] ?? b.entry.pos ?? ""
          ) || (b.entry.ntCount || 0) - (a.entry.ntCount || 0)
      );
    } else if (sortMode === "pos-alpha") {
      sorted.sort(
        (a, b) =>
          (POS_LABELS[(a.entry.pos || "").toLowerCase()] ?? a.entry.pos ?? "").localeCompare(
            POS_LABELS[(b.entry.pos || "").toLowerCase()] ?? b.entry.pos ?? ""
          ) || a.normGrc.localeCompare(b.normGrc, "el")
      );
    }
    return sorted;
  }, [allNtWords, tier, posFilter, sortMode, freqQuery]);

  const posCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const row of allNtWords) {
      const p = (row.entry.pos || "").toLowerCase();
      counts[p] = (counts[p] || 0) + 1;
    }
    return counts;
  }, [allNtWords]);

  const visibleFreqWords = useMemo(
    () => filteredFreqWords.slice(0, visibleLimit),
    [filteredFreqWords, visibleLimit]
  );

  const toggleReveal = (lemma: string) => {
    setRevealedLemmas((prev) => {
      const next = new Set(prev);
      if (next.has(lemma)) next.delete(lemma);
      else next.add(lemma);
      return next;
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel resources-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Learning Resources"
      >
        <div className="modal-header">
          <div className="modal-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <BookOpen size={20} color="var(--ochre)" />
            Learning Resources
          </div>
          <button
            className="mini-icon-btn"
            onClick={onClose}
            title={tip("Close Learning Resources")}
            aria-label="Close learning resources"
          >
            <X size={18} />
          </button>
        </div>

        <div className="resources-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={tab === "dictionary"}
            className={`resources-tab-btn ${tab === "dictionary" ? "active" : ""}`}
            onClick={() => setTab("dictionary")}
          >
            <Search size={15} />
            Bilingual Dictionary (GRC ↔ ENG)
            <span className="resources-count-pill">{lexicon.lemmaCount.toLocaleString()}</span>
          </button>
          <button
            role="tab"
            aria-selected={tab === "frequency"}
            className={`resources-tab-btn ${tab === "frequency" ? "active" : ""}`}
            onClick={() => setTab("frequency")}
          >
            <ListOrdered size={15} />
            NT Words by Frequency (100%)
            <span className="resources-count-pill">
              {allNtWords.length.toLocaleString()}
            </span>
          </button>
          {enableGrammarReference && (
            <button
              role="tab"
              aria-selected={tab === "grammar"}
              className={`resources-tab-btn ${tab === "grammar" ? "active" : ""}`}
              onClick={() => setTab("grammar")}
            >
              <GraduationCap size={15} />
              Grammar Reference
            </button>
          )}
        </div>

        {tab === "grammar" && enableGrammarReference ? (
          <GrammarReferenceTab greekFontFamily={greekFontFamily} />
        ) : tab === "dictionary" ? (
          <div className="resources-body">
            <div className="resources-toolbar">
              <div className="resources-search-wrap">
                <Search size={16} className="resources-search-icon" />
                <input
                  type="text"
                  className="resources-search-input"
                  placeholder="Search Greek (λόγος / logos) or English (love, light, grace)..."
                  value={dictQuery}
                  onChange={(e) => setDictQuery(e.target.value)}
                  autoFocus
                />
                {dictQuery && (
                  <button
                    className="resources-clear-btn"
                    onClick={() => setDictQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="segmented resources-dir-seg" role="group" aria-label="Dictionary direction">
                <button
                  className={dictDir === "both" ? "active" : ""}
                  onClick={() => setDictDir("both")}
                  title={tip("Search both Greek and English")}
                >
                  GRC ↔ ENG
                </button>
                <button
                  className={dictDir === "grc-eng" ? "active" : ""}
                  onClick={() => setDictDir("grc-eng")}
                  title={tip("Search Greek lemmas (or Latin transliteration)")}
                >
                  Greek → Eng
                </button>
                <button
                  className={dictDir === "eng-grc" ? "active" : ""}
                  onClick={() => setDictDir("eng-grc")}
                  title={tip("Search English meanings to find Greek words")}
                >
                  Eng → Greek
                </button>
              </div>
            </div>

            <div className="resources-meta-row">
              <span>
                {dictQuery.trim()
                  ? `Showing ${dictResults.length} match${dictResults.length === 1 ? "" : "es"} (ranked by relevance & NT frequency)`
                  : "Browse the most frequent Koine & Classical Greek lemmas, or type above to search Dodson + LSJ."}
              </span>
            </div>

            <div className="resources-list">
              {dictResults.length === 0 ? (
                <div className="resources-empty">
                  No dictionary entries matched &ldquo;{dictQuery}&rdquo;. Try a simpler root, English keyword, or Latin transliteration (e.g. <em>agape</em>, <em>logos</em>, <em>faith</em>).
                </div>
              ) : (
                dictResults.map(({ lemma, entry }) => {
                  const isSaved = savedSet.has(lemma);
                  return (
                    <div key={lemma} className="dict-row">
                      <div className="dict-row-head">
                        <div className="dict-lemma-group">
                          <span className="dict-lemma" style={{ fontFamily: greekFontFamily }}>
                            {lemma}
                          </span>
                          {entry.pos && (
                            <span className="dict-badge">
                              {POS_LABELS[entry.pos.toLowerCase()] ?? entry.pos}
                            </span>
                          )}
                          {entry.strongs && <span className="dict-badge muted">{entry.strongs}</span>}
                          {entry.ntCount > 0 && (
                            <span className="dict-badge accent">{entry.ntCount.toLocaleString()}× NT</span>
                          )}
                          {entry.src && (
                            <span className="dict-badge muted">
                              {entry.src === "LSJ"
                                ? "LSJ"
                                : entry.src === "tbesg"
                                  ? "TBESG"
                                  : entry.src === "abbott-smith"
                                    ? "Abbott-Smith"
                                    : entry.src === "sophocles"
                                      ? "Sophocles"
                                      : entry.src}
                            </span>
                          )}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          {canShowParadigm(lemma, entry.pos) && (
                            <button
                              className={`popover-link-chip popover-paradigm-link ${
                                openParadigm?.lemma === lemma ? "active" : ""
                              }`}
                              onClick={() =>
                                setOpenParadigm((prev) =>
                                  prev?.lemma === lemma ? null : { lemma, pos: entry.pos || "noun" }
                                )
                              }
                              title={tip(`Show conjugated / declined paradigm for ${lemma}`)}
                            >
                              {openParadigm?.lemma === lemma ? "Hide paradigm" : "Paradigm"}
                            </button>
                          )}
                          <button
                            className={`mini-icon-btn ${isSaved ? "saved-active" : ""}`}
                            onClick={() => onToggleSave(lemma)}
                            title={tip(isSaved ? "Remove from saved vocabulary" : "Save to vocabulary list")}
                            aria-label={isSaved ? `Remove ${lemma}` : `Save ${lemma}`}
                          >
                            {isSaved ? <BookmarkCheck size={16} color="var(--ochre)" /> : <Bookmark size={16} />}
                          </button>
                        </div>
                      </div>
                      <div className="dict-gloss">{entry.gloss}</div>
                      {entry.longDef && entry.longDef !== entry.gloss && (
                        <div className="dict-longdef">{entry.longDef}</div>
                      )}
                      {entry.etym && <div className="dict-etym">Etymology: {entry.etym}</div>}
                      {renderInlineParadigm(lemma, entry.pos || "noun")}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="resources-body">
            <div className="freq-banner">
              <div>
                <strong>Complete NT Greek Frequency List (100%)</strong> — all{" "}
                <strong>{allNtWords.length.toLocaleString()}</strong> unique lemmas covering{" "}
                <strong>100%</strong> ({totalNtTokens.toLocaleString()} occurrences) of the Greek New Testament, ordered from most frequent to <em>hapax legomena</em>.
              </div>
              <button
                className={`toggle-chip ${hideGlosses ? "active" : ""}`}
                onClick={() => {
                  setHideGlosses((v) => !v);
                  setRevealedLemmas(new Set());
                }}
                title={tip("Hide English glosses to test yourself; click any row to reveal")}
              >
                {hideGlosses ? <EyeOff size={14} /> : <Eye size={14} />}
                {hideGlosses ? "Self-Test: Glosses Hidden" : "Self-Test Mode"}
              </button>
            </div>

            <div className="resources-toolbar">
              <div className="resources-search-wrap">
                <Search size={16} className="resources-search-icon" />
                <input
                  type="text"
                  className="resources-search-input"
                  placeholder="Filter all 5,461 NT words by Greek, transliteration, or English..."
                  value={freqQuery}
                  onChange={(e) => {
                    setFreqQuery(e.target.value);
                    setVisibleLimit(150);
                  }}
                />
                {freqQuery && (
                  <button
                    className="resources-clear-btn"
                    onClick={() => {
                      setFreqQuery("");
                      setVisibleLimit(150);
                    }}
                    aria-label="Clear filter"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <select
                aria-label="Frequency tier"
                value={tier}
                onChange={(e) => {
                  setTier(e.target.value as TierFilter);
                  setVisibleLimit(150);
                }}
              >
                <option value="all">All 1–{allNtWords.length.toLocaleString()} (100%)</option>
                <option value="1-100">Top 1–100 (Core)</option>
                <option value="101-500">Rank 101–500 (to 84.8%)</option>
                <option value="501-1000">Rank 501–1,000</option>
                <option value="1001-2500">Rank 1,001–2,500</option>
                <option value="2501-end">Rank 2,501–{allNtWords.length.toLocaleString()} (Rare &amp; Hapax)</option>
              </select>

              <select
                aria-label="Part of speech"
                value={posFilter}
                onChange={(e) => {
                  setPosFilter(e.target.value);
                  setVisibleLimit(150);
                }}
              >
                <option value="all">All Parts of Speech ({allNtWords.length.toLocaleString()})</option>
                <option value="noun">Nouns ({(posCounts.noun || 0).toLocaleString()})</option>
                <option value="verb">Verbs ({(posCounts.verb || 0).toLocaleString()})</option>
                <option value="adj">Adjectives ({(posCounts.adj || 0).toLocaleString()})</option>
                <option value="adv">Adverbs ({(posCounts.adv || 0).toLocaleString()})</option>
                <option value="conj">Conjunctions ({(posCounts.conj || 0).toLocaleString()})</option>
                <option value="prep">Prepositions ({(posCounts.prep || 0).toLocaleString()})</option>
                <option value="pron">Pronouns ({(posCounts.pron || 0).toLocaleString()})</option>
                <option value="part">Particles ({(posCounts.part || 0).toLocaleString()})</option>
                <option value="art">Articles (1 lemma · 24 forms)</option>
              </select>

              <select
                aria-label="Sort order"
                title={tip("Order words by frequency, alphabetically, or grouped by Part of Speech")}
                value={sortMode}
                onChange={(e) => {
                  setSortMode(e.target.value as FreqSortMode);
                  setVisibleLimit(150);
                }}
              >
                <option value="freq-desc">Order: By Frequency</option>
                <option value="alpha-asc">Order: Alphabetical (Α–Ω)</option>
                <option value="pos-freq">Order: Part of Speech → Frequency</option>
                <option value="pos-alpha">Order: Part of Speech → Alphabetical</option>
              </select>
            </div>

            {posFilter === "art" && (
              <div className="article-paradigm-card">
                <div className="article-paradigm-title">
                  The Greek Definite Article (<span style={{ fontFamily: greekFontFamily }}>ὁ, ἡ, τό</span>) — 1 Lemma, 24 Inflected Forms
                </div>
                <div className="article-paradigm-note">
                  Koine Greek has <strong>no indefinite article</strong> (&ldquo;a / an&rdquo;) and only{" "}
                  <strong>one definite article lemma</strong> (<em>ὁ</em>, occurring 19,769× in the NT), which inflects for gender, number, and case:
                </div>
                <table className="article-table" style={{ fontFamily: greekFontFamily }}>
                  <thead>
                    <tr>
                      <th>Case</th>
                      <th>Masc. Sg.</th>
                      <th>Fem. Sg.</th>
                      <th>Neut. Sg.</th>
                      <th>Masc. Pl.</th>
                      <th>Fem. Pl.</th>
                      <th>Neut. Pl.</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="case-col">Nominative</td>
                      <td>ὁ</td><td>ἡ</td><td>τό</td><td>οἱ</td><td>αἱ</td><td>τά</td>
                    </tr>
                    <tr>
                      <td className="case-col">Genitive</td>
                      <td>τοῦ</td><td>τῆς</td><td>τοῦ</td><td>τῶν</td><td>τῶν</td><td>τῶν</td>
                    </tr>
                    <tr>
                      <td className="case-col">Dative</td>
                      <td>τῷ</td><td>τῇ</td><td>τῷ</td><td>τοῖς</td><td>ταῖς</td><td>τοῖς</td>
                    </tr>
                    <tr>
                      <td className="case-col">Accusative</td>
                      <td>τόν</td><td>τήν</td><td>τό</td><td>τούς</td><td>τάς</td><td>τά</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <div className="resources-meta-row">
              <span>
                Showing {visibleFreqWords.length.toLocaleString()} of{" "}
                {filteredFreqWords.length.toLocaleString()} matching NT words
              </span>
              {hideGlosses && <span>Click any word row to peek at its English gloss</span>}
            </div>

            <div className="resources-list">
              {visibleFreqWords.map((row) => {
                const isSaved = savedSet.has(row.lemma);
                const isRevealed = !hideGlosses || revealedLemmas.has(row.lemma);
                return (
                  <div
                    key={row.lemma}
                    className={`freq-row ${hideGlosses ? "clickable" : ""}`}
                    onClick={() => hideGlosses && toggleReveal(row.lemma)}
                  >
                    <div className="freq-rank">#{row.rank}</div>
                    <div className="freq-main">
                      <div className="freq-top-line">
                        <span className="dict-lemma" style={{ fontFamily: greekFontFamily }}>
                          {row.lemma}
                        </span>
                        {row.entry.pos && (
                          <span className="dict-badge">
                            {POS_LABELS[row.entry.pos.toLowerCase()] ?? row.entry.pos}
                          </span>
                        )}
                        <span className="dict-badge accent">
                          {row.entry.ntCount.toLocaleString()}×
                        </span>
                        <span className="freq-cum">{row.cumPct.toFixed(1)}% cum.</span>
                      </div>
                      {isRevealed ? (
                        <>
                          <div className="dict-gloss">{row.entry.gloss}</div>
                          {row.entry.etym && <div className="dict-etym">{row.entry.etym}</div>}
                        </>
                      ) : (
                        <div className="freq-hidden-hint">Tap to reveal meaning…</div>
                      )}
                      {renderInlineParadigm(row.lemma, row.entry.pos || "noun")}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {canShowParadigm(row.lemma, row.entry.pos) && (
                        <button
                          className={`popover-link-chip popover-paradigm-link ${
                            openParadigm?.lemma === row.lemma ? "active" : ""
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenParadigm((prev) =>
                              prev?.lemma === row.lemma
                                ? null
                                : { lemma: row.lemma, pos: row.entry.pos || "noun" }
                            );
                          }}
                          title={tip(`Show conjugated / declined paradigm for ${row.lemma}`)}
                        >
                          {openParadigm?.lemma === row.lemma ? "Hide" : "Paradigm"}
                        </button>
                      )}
                      <button
                        className={`mini-icon-btn ${isSaved ? "saved-active" : ""}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(row.lemma);
                        }}
                        title={tip(isSaved ? "Remove from saved vocabulary" : "Save to vocabulary list")}
                        aria-label={isSaved ? `Remove ${row.lemma}` : `Save ${row.lemma}`}
                      >
                        {isSaved ? <BookmarkCheck size={16} color="var(--ochre)" /> : <Bookmark size={16} />}
                      </button>
                    </div>
                  </div>
                );
              })}

              {visibleLimit < filteredFreqWords.length && (
                <div style={{ display: "flex", gap: 8, justifyContent: "center", padding: "8px 0" }}>
                  <button
                    className="welcome-resource-btn"
                    onClick={() => setVisibleLimit((n) => n + 200)}
                  >
                    Load 200 more ({(filteredFreqWords.length - visibleLimit).toLocaleString()} remaining)
                  </button>
                  {filteredFreqWords.length - visibleLimit <= 1200 && (
                    <button
                      className="welcome-resource-btn"
                      onClick={() => setVisibleLimit(filteredFreqWords.length)}
                    >
                      Show all {filteredFreqWords.length.toLocaleString()}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
