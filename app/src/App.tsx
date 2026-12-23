import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Highlighter,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat1,
  RotateCcw,
  SlidersHorizontal,
  Timer,
  X,
} from "lucide-react";

import booksIndexJson from "./data/books_index.v1.json";
import sourcesJson from "./data/sources.v1.json";
import { getEnglishFontFamily, getGreekFontFamily } from "./core/fonts";
import { getGrammarLensRole } from "./core/grammarParadigms";
import { getFontScale, getThemeMetaColor, isMonochromeOrEInkDevice } from "./core/themes";
import { usePlatformInstall } from "./core/usePlatformInstall";
import {
  DEFAULT_SETTINGS,
  type AdvanceMode,
  type BookAudioManifest,
  type BookIndexEntry,
  type BookTextFile,
  type LexiconFile,
  type SequenceMode,
  type SourcesDatabase,
  type UserSettings,
  type WordToken,
} from "./core/types";
import { useAudioPlayer } from "./core/useAudioPlayer";
import { BookSelector } from "./components/BookSelector";
import { DocsModal, type DocId } from "./components/DocsModal";
import { LearningResourcesModal, type ResourceTab } from "./components/LearningResourcesModal";
import { LibraryDrawer } from "./components/LibraryDrawer";
import { ParseDrillPanel } from "./components/ParseDrillPanel";
import { SourceBadge } from "./components/SourceBadge";
import { WelcomeModal } from "./components/WelcomeModal";
import { WordPopover } from "./components/WordPopover";

const BOOKS_INDEX = booksIndexJson as BookIndexEntry[];
const SOURCES_DB = sourcesJson as SourcesDatabase;

const EMPTY_LEXICON: LexiconFile = {
  schemaVersion: 1,
  lexiconVersion: "1.0.0",
  source: "Loading lexicon…",
  lemmaCount: 0,
  entries: {},
};

const EMPTY_BOOK: BookTextFile = {
  schemaVersion: 1,
  book: "JHN",
  name: "John",
  greekName: "Κατὰ Ἰωάννην",
  chapters: 21,
  verseCount: 1,
  verses: [
    {
      code: "JHN_01_01",
      ch: 1,
      v: 1,
      grc: "Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.",
      eng: "In the beginning was the Word, and the Word was with God, and the Word was God.",
      tokens: [],
    },
  ],
};

// Lazy code-split loaders for all 124 works (keeps initial JS bundle < 300 KB)
const BOOK_LOADERS = import.meta.glob<{ default: BookTextFile }>("./data/books/*.v1.json");

const IS_TAURI = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
const AUDIO_BASE_URL =
  (import.meta.env.VITE_AUDIO_BASE_URL as string | undefined) ||
  (IS_TAURI ? "koinevox://localhost/v1" : "/r2/v1");
const SETTINGS_KEY = "koinevox.settings.v1";
const PROGRESS_KEY = "koinevox.progress.v2";
const CACHE_NAME = "koinevox-audio-v1";

function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...(parsed.theme ? {} : { theme: isMonochromeOrEInkDevice() ? "eink" : DEFAULT_SETTINGS.theme }),
        ...parsed,
      };
    }
  } catch {
    /* ignore */
  }
  return {
    ...DEFAULT_SETTINGS,
    theme: isMonochromeOrEInkDevice() ? "eink" : DEFAULT_SETTINGS.theme,
  };
}

function loadProgress(): { bookCode: string; slideIdx: number; savedLemmas: string[] } {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        bookCode: typeof parsed.bookCode === "string" ? parsed.bookCode : "JHN",
        slideIdx: typeof parsed.slideIdx === "number" ? parsed.slideIdx : 0,
        savedLemmas: Array.isArray(parsed.savedLemmas) ? parsed.savedLemmas : [],
      };
    }
  } catch {
    /* ignore */
  }
  return { bookCode: "JHN", slideIdx: 0, savedLemmas: [] };
}

export function App() {
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const initialProgress = useMemo(loadProgress, []);
  const [bookCode, setBookCode] = useState(initialProgress.bookCode);
  const [bookData, setBookData] = useState<BookTextFile>(EMPTY_BOOK);
  const [lexicon, setLexicon] = useState<LexiconFile>(EMPTY_LEXICON);
  const [slideIdx, setSlideIdx] = useState(initialProgress.slideIdx);
  const [savedLemmas, setSavedLemmas] = useState<string[]>(initialProgress.savedLemmas);
  const [manifest, setManifest] = useState<BookAudioManifest | null>(null);
  const [availableAudioBooks, setAvailableAudioBooks] = useState<Set<string>>(() => new Set(["JHN"]));

  const [showWelcome, setShowWelcome] = useState(!settings.onboardingSeen);
  const [showLibrary, setShowLibrary] = useState(false);
  const [resourcesTab, setResourcesTab] = useState<ResourceTab | null>(null);
  const [activeDoc, setActiveDoc] = useState<DocId | null>(null);
  const [showParseDrill, setShowParseDrill] = useState(false);
  const [silentAutoplay, setSilentAutoplay] = useState(false);
  const [silentRemaining, setSilentRemaining] = useState(settings.silentSlideSec);
  const [installNotice, setInstallNotice] = useState<"ios-pwa" | "android-pwa" | "app-store" | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileShadeOpen, setMobileShadeOpen] = useState(false);
  const install = usePlatformInstall();
  const topTouchY = useRef<number | null>(null);
  const shadeTouchY = useRef<number | null>(null);
  const verseTouch = useRef<{ x: number; y: number } | null>(null);

  const [activeWord, setActiveWord] = useState<{
    tokenIdx: number;
    token: WordToken;
    rect: DOMRect;
    pinned: boolean;
  } | null>(null);
  const hoverOpenTimer = useRef<number | null>(null);
  const hoverCloseTimer = useRef<number | null>(null);

  const [offlineStatus, setOfflineStatus] = useState<"idle" | "downloading" | "cached">("idle");
  const [offlineProgress, setOfflineProgress] = useState(0);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  // Apply color theme and font scale to root element
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.style.setProperty("--text-scale", String(getFontScale(settings.fontSize)));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", getThemeMetaColor(settings.theme));
    }
  }, [settings.theme, settings.fontSize]);

  // Persist progress immediately on change and on page hide/unload
  useEffect(() => {
    const save = () => {
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify({ bookCode, slideIdx, savedLemmas }));
      } catch {
        /* ignore */
      }
    };
    save();
    window.addEventListener("beforeunload", save);
    document.addEventListener("visibilitychange", save);
    return () => {
      window.removeEventListener("beforeunload", save);
      document.removeEventListener("visibilitychange", save);
    };
  }, [bookCode, slideIdx, savedLemmas]);

  // Lazy-load the 16,036-lemma lexicon chunk right after first paint
  useEffect(() => {
    let cancelled = false;
    import("./data/lexicon.v1.json").then((mod) => {
      if (!cancelled) setLexicon(mod.default as LexiconFile);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch global catalog.json to see which books currently have audio built
  useEffect(() => {
    fetch(`${AUDIO_BASE_URL}/catalog.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((cat) => {
        if (cat?.books && Array.isArray(cat.books)) {
          setAvailableAudioBooks(new Set(cat.books.map((b: { book: string }) => b.book)));
        }
      })
      .catch(() => {});
  }, []);

  // Load selected book JSON + its audio manifest
  useEffect(() => {
    let cancelled = false;
    const loader = BOOK_LOADERS[`./data/books/${bookCode}.v1.json`];
    if (loader) {
      loader().then((mod) => {
        if (!cancelled) {
          setBookData(mod.default);
          setSlideIdx((prev) => (prev < mod.default.verses.length ? prev : 0));
        }
      });
    }
    setManifest(null);
    setOfflineStatus("idle");
    const bookMeta = BOOKS_INDEX.find((b) => b.book === bookCode);
    if ((bookMeta?.corpus ?? "nt") === "nt" || availableAudioBooks.has(bookCode)) {
      fetch(`${AUDIO_BASE_URL}/manifests/${bookCode}.1.0.0.json`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data: BookAudioManifest | null) => {
          if (!cancelled) setManifest(data);
        })
        .catch(() => {
          if (!cancelled) setManifest(null);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [bookCode, availableAudioBooks]);

  const player = useAudioPlayer({
    bookCode,
    bookName: bookData.name,
    verses: bookData.verses,
    manifest,
    audioBaseUrl: AUDIO_BASE_URL,
    slideIdx,
    setSlideIdx,
    settings,
  });

  const tip = (text: string) => (settings.showTooltips ? text : undefined);

  const handleInstallClick = useCallback(async () => {
    const res = await install.triggerInstall();
    if (res === "ios-guide") {
      setInstallNotice("ios-pwa");
    } else if (res === "manual-guide") {
      setInstallNotice("android-pwa");
    }
  }, [install]);

  const handleAppStoreClick = useCallback(() => {
    if (install.appStoreUrl) {
      window.open(install.appStoreUrl, "_blank", "noopener,noreferrer");
    } else {
      setInstallNotice("app-store");
    }
  }, [install.appStoreUrl]);

  const handleSelectBook = useCallback(
    (nextBook: string) => {
      setSilentAutoplay(false);
      player.stopAndReset();
      setBookCode(nextBook);
      setSlideIdx(0);
    },
    [player]
  );

  // Silent Autoplay (slideshow without sound, works on all 124 books)
  useEffect(() => {
    setSilentRemaining(settings.silentSlideSec);
  }, [slideIdx, bookCode, settings.silentSlideSec, silentAutoplay]);

  useEffect(() => {
    if (!silentAutoplay) return;
    if (player.isPlaying) {
      setSilentAutoplay(false);
      return;
    }
    const id = window.setInterval(() => {
      setSilentRemaining((rem) => {
        if (rem <= 1) {
          if (slideIdx + 1 < bookData.verses.length) {
            setSlideIdx((prev) => prev + 1);
            return settings.silentSlideSec;
          }
          setSilentAutoplay(false);
          return 0;
        }
        return rem - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [silentAutoplay, player.isPlaying, slideIdx, bookData.verses.length, settings.silentSlideSec]);

  const toggleSilentAutoplay = useCallback(() => {
    setSilentAutoplay((prev) => {
      const next = !prev;
      if (next && player.isPlaying) {
        player.pause();
      }
      return next;
    });
  }, [player]);

  const currentVerse = bookData.verses[slideIdx] ?? bookData.verses[0];
  const hasMorphParsing = useMemo(
    () => currentVerse.tokens.some((t) => Boolean(t[2])),
    [currentVerse]
  );
  const greekFontFamily = getGreekFontFamily(settings.greekFont);
  const englishFontFamily = getEnglishFontFamily(settings.englishFont);

  const chapters = useMemo(() => {
    const map = new Map<number, number[]>();
    bookData.verses.forEach((v, idx) => {
      const arr = map.get(v.ch) ?? [];
      arr.push(idx);
      map.set(v.ch, arr);
    });
    return map;
  }, [bookData]);

  const chapterVerseIndices = chapters.get(currentVerse.ch) ?? [];

  useEffect(() => {
    setActiveWord(null);
  }, [slideIdx, bookCode, settings.enableWordCards]);

  const toggleFullscreen = useCallback(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => void;
    };
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => void;
    };
    if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
      el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.();
    } else {
      doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.();
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element };
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showWelcome || showLibrary || resourcesTab !== null || activeDoc !== null) {
        if (e.key === "Escape") {
          setShowWelcome(false);
          setShowLibrary(false);
          setResourcesTab(null);
          setActiveDoc(null);
        }
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "SELECT" || tag === "INPUT") return;

      if (e.code === "Space") {
        e.preventDefault();
        if (manifest) player.togglePlay();
      } else if (e.code === "ArrowRight") {
        player.goToSlide(slideIdx + 1);
      } else if (e.code === "ArrowLeft") {
        player.goToSlide(slideIdx - 1);
      } else if (e.key === "r" || e.key === "R") {
        if (manifest) player.replaySlide();
      } else if (e.key === "h" || e.key === "H") {
        updateSettings({ hideEnglish: !settings.hideEnglish });
      } else if (e.key === "l" || e.key === "L") {
        updateSettings({
          advanceMode: settings.advanceMode === "loop-verse" ? "auto" : "loop-verse",
        });
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      } else if (e.key === "Escape") {
        setActiveWord(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeDoc, manifest, player, resourcesTab, settings.advanceMode, settings.hideEnglish, showLibrary, showWelcome, slideIdx, toggleFullscreen, updateSettings]);

  const toggleSaveLemma = useCallback((lemma: string) => {
    setSavedLemmas((prev) =>
      prev.includes(lemma) ? prev.filter((l) => l !== lemma) : [...prev, lemma]
    );
  }, []);

  const clearHoverTimers = () => {
    if (hoverOpenTimer.current) window.clearTimeout(hoverOpenTimer.current);
    if (hoverCloseTimer.current) window.clearTimeout(hoverCloseTimer.current);
  };

  const handleWordMouseEnter = (idx: number, token: WordToken, el: HTMLSpanElement) => {
    if (!settings.enableWordCards || settings.wordCardTrigger === "click" || activeWord?.pinned) return;
    clearHoverTimers();
    const rect = el.getBoundingClientRect();
    hoverOpenTimer.current = window.setTimeout(() => {
      setActiveWord({ tokenIdx: idx, token, rect, pinned: false });
    }, 120);
  };

  const handleWordMouseLeave = () => {
    if (!settings.enableWordCards || settings.wordCardTrigger === "click" || activeWord?.pinned) return;
    clearHoverTimers();
    hoverCloseTimer.current = window.setTimeout(() => {
      setActiveWord(null);
    }, 180);
  };

  const handleWordClick = (idx: number, token: WordToken, el: HTMLSpanElement) => {
    if (!settings.enableWordCards) return;
    clearHoverTimers();
    if (activeWord?.tokenIdx === idx && activeWord.pinned) {
      setActiveWord(null);
      return;
    }
    if (settings.pauseOnWordLookup && player.isPlaying) {
      player.pause();
    }
    if (settings.pauseOnWordLookup && silentAutoplay) {
      setSilentAutoplay(false);
    }
    setActiveWord({ tokenIdx: idx, token, rect: el.getBoundingClientRect(), pinned: true });
  };

  const handleDownloadBook = useCallback(async () => {
    if (!manifest || !("caches" in window)) return;
    setOfflineStatus("downloading");
    setOfflineProgress(0);
    try {
      const cache = await caches.open(CACHE_NAME);
      const codes = Object.keys(manifest.items);
      const grcKey = settings.pronunciationMode === "modern-greek" ? "grcModern" : "grcErasmian";
      const urls: string[] = [];
      for (const code of codes) {
        const it = manifest.items[code];
        urls.push(`${AUDIO_BASE_URL}/${it[grcKey]}`, `${AUDIO_BASE_URL}/${it.eng}`);
      }
      const batchSize = 12;
      for (let i = 0; i < urls.length; i += batchSize) {
        const slice = urls.slice(i, i + batchSize);
        await Promise.all(
          slice.map(async (u) => {
            const existing = await cache.match(u);
            if (!existing) await cache.add(u);
          })
        );
        setOfflineProgress(Math.round(((i + slice.length) / urls.length) * 100));
      }
      setOfflineStatus("cached");
    } catch {
      setOfflineStatus("idle");
    }
  }, [manifest, settings.pronunciationMode]);

  const handleClearOffline = useCallback(async () => {
    if ("caches" in window) {
      await caches.delete(CACHE_NAME);
    }
    setOfflineStatus("idle");
    setOfflineProgress(0);
  }, []);

  const progressPct = ((slideIdx + 1) / bookData.verses.length) * 100;
  const bookGroups = useMemo(() => {
    const groups = new Map<string, BookIndexEntry[]>();
    for (const b of BOOKS_INDEX) {
      const arr = groups.get(b.group) ?? [];
      arr.push(b);
      groups.set(b.group, arr);
    }
    return Array.from(groups.entries());
  }, []);

  return (
    <>
      {/* Mobile-only slim top bar (≤ 768px): tap or pull down to open Top Control Shade */}
      <div
        className="mobile-topbar"
        onTouchStart={(e) => {
          topTouchY.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchMove={(e) => {
          const startY = topTouchY.current;
          const curY = e.touches[0]?.clientY ?? null;
          if (startY !== null && curY !== null && curY - startY > 24) {
            topTouchY.current = null;
            setMobileShadeOpen(true);
          }
        }}
        onTouchEnd={(e) => {
          const startY = topTouchY.current;
          const endY = e.changedTouches[0]?.clientY ?? null;
          topTouchY.current = null;
          if (startY !== null && endY !== null && endY - startY > 22) {
            setMobileShadeOpen(true);
          }
        }}
      >
        <button
          className="mobile-passage-btn"
          onClick={() => setMobileShadeOpen((v) => !v)}
          aria-expanded={mobileShadeOpen}
          aria-label="Open passage navigation and controls"
        >
          <img src={`${import.meta.env.BASE_URL}icons/logo.png`} alt="" className="mobile-topbar-logo" />
          <span className="mobile-passage-label">
            {bookData.name} {currentVerse.ch}:{currentVerse.v}
          </span>
          <ChevronDown size={16} className="mobile-passage-caret" />
        </button>

        <div className="mobile-topbar-right">
          {(player.activeTrack || silentAutoplay) && (
            <span
              className={`mobile-status-dot ${
                player.activeTrack === "grc"
                  ? "grc"
                  : player.activeTrack === "eng"
                    ? "eng"
                    : "silent"
              }`}
            >
              {silentAutoplay ? `${silentRemaining}s` : player.activeTrack?.toUpperCase()}
            </span>
          )}
          <button
            className="mobile-controls-pill"
            onClick={() => setMobileShadeOpen((v) => !v)}
            aria-label="Open Controls"
          >
            Controls
            <ChevronDown size={14} />
          </button>
          <button
            className="mobile-mini-btn"
            onClick={() => setShowLibrary(true)}
            aria-label="Preferences and Library"
          >
            <SlidersHorizontal size={17} />
          </button>
        </div>
      </div>

      {/* Mobile Pull-Down Top Control Shade (≤ 768px) */}
      {mobileShadeOpen && (
        <div
          className="mobile-shade-backdrop"
          onClick={() => setMobileShadeOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Controls and Navigation"
        >
          <div className="mobile-shade-panel" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-shade-section">
              <div className="mobile-shade-label">Passage</div>
              <div className="mobile-shade-nav">
                <BookSelector
                  bookGroups={bookGroups}
                  selectedBookCode={bookCode}
                  availableAudioBooks={availableAudioBooks}
                  onSelectBook={(next) => {
                    handleSelectBook(next);
                    setMobileShadeOpen(false);
                  }}
                />
                <div className="mobile-shade-chv">
                  <select
                    aria-label="Chapter"
                    value={currentVerse.ch}
                    onChange={(e) => {
                      const ch = Number(e.target.value);
                      const firstIdx = chapters.get(ch)?.[0];
                      if (firstIdx !== undefined) player.goToSlide(firstIdx);
                    }}
                  >
                    {Array.from(chapters.keys()).map((ch) => (
                      <option key={ch} value={ch}>
                        Ch. {ch}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Verse"
                    value={slideIdx}
                    onChange={(e) => {
                      player.goToSlide(Number(e.target.value));
                      setMobileShadeOpen(false);
                    }}
                  >
                    {chapterVerseIndices.map((idx) => (
                      <option key={idx} value={idx}>
                        v. {bookData.verses[idx].v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mobile-shade-section">
              <div className="mobile-shade-label">Pronunciation &amp; Audio</div>
              <div className={`segmented mobile-shade-seg ${!manifest ? "disabled" : ""}`}>
                <button
                  className={settings.pronunciationMode === "near-erasmian" ? "active" : ""}
                  disabled={!manifest}
                  onClick={() => updateSettings({ pronunciationMode: "near-erasmian" })}
                >
                  Near-Erasmian
                </button>
                <button
                  className={settings.pronunciationMode === "modern-greek" ? "active" : ""}
                  disabled={!manifest}
                  onClick={() => updateSettings({ pronunciationMode: "modern-greek" })}
                >
                  Modern Greek
                </button>
              </div>

              <div className="mobile-shade-grid">
                <select
                  aria-label="Sequence mode"
                  disabled={!manifest}
                  value={settings.sequenceMode}
                  onChange={(e) => updateSettings({ sequenceMode: e.target.value as SequenceMode })}
                >
                  <option value="grc-eng-grc">GRC → ENG → GRC</option>
                  <option value="grc-eng-grc-2x">GRC → ENG → GRC ×2</option>
                  <option value="grc-eng-grc-3x">GRC → ENG → GRC ×3</option>
                  <option value="grc-eng">GRC → ENG</option>
                  <option value="eng-grc">ENG → GRC</option>
                  <option value="eng-grc-3x">ENG → GRC ×3</option>
                  <option value="grc-only">GRC Only</option>
                  <option value="eng-only">ENG Only</option>
                </select>
                <select
                  aria-label="Playback speed"
                  disabled={!manifest}
                  value={settings.playbackRate}
                  onChange={(e) => updateSettings({ playbackRate: Number(e.target.value) })}
                >
                  <option value={0.8}>0.8× Speed</option>
                  <option value={0.9}>0.9× Speed</option>
                  <option value={1.0}>1.0× Speed</option>
                  <option value={1.15}>1.15× Speed</option>
                  <option value={1.3}>1.3× Speed</option>
                  <option value={1.5}>1.5× Speed</option>
                </select>
                <select
                  aria-label="Advance mode"
                  disabled={!manifest}
                  value={settings.advanceMode}
                  onChange={(e) => updateSettings({ advanceMode: e.target.value as AdvanceMode })}
                >
                  <option value="auto">Auto-advance</option>
                  <option value="loop-verse">Loop Verse</option>
                  <option value="manual">Manual</option>
                </select>
                <button
                  className={`toggle-chip ${silentAutoplay ? "active" : ""}`}
                  onClick={() => {
                    toggleSilentAutoplay();
                    setMobileShadeOpen(false);
                  }}
                >
                  <Timer size={14} />
                  {silentAutoplay ? `Silent (${silentRemaining}s)` : "Silent Autoplay"}
                </button>
              </div>
            </div>

            <div className="mobile-shade-section">
              <div className="mobile-shade-label">Study Tools</div>
              <div className="mobile-shade-chips">
                <button
                  className={`toggle-chip ${settings.hideEnglish ? "active" : ""}`}
                  onClick={() => updateSettings({ hideEnglish: !settings.hideEnglish })}
                >
                  {settings.hideEnglish ? <EyeOff size={15} /> : <Eye size={15} />}
                  {settings.hideEnglish ? "English Hidden" : "Show English"}
                </button>
                {settings.enableGrammarLens && (
                  <button
                    className={`toggle-chip ${settings.grammarLensActive && hasMorphParsing ? "active" : ""}`}
                    disabled={!hasMorphParsing}
                    onClick={() => updateSettings({ grammarLensActive: !settings.grammarLensActive })}
                  >
                    <Highlighter size={14} />
                    Grammar Lens
                  </button>
                )}
                {settings.enableParseDrill && (
                  <button
                    className={`toggle-chip ${showParseDrill && hasMorphParsing ? "active" : ""}`}
                    disabled={!hasMorphParsing}
                    onClick={() => {
                      setShowParseDrill((v) => !v);
                      setMobileShadeOpen(false);
                    }}
                  >
                    <GraduationCap size={14} />
                    Parse Drill
                  </button>
                )}
              </div>
            </div>

            <div className="mobile-shade-section">
              <div className="mobile-shade-label">Sources &amp; App</div>
              <div className="mobile-shade-sources">
                {Array.from(
                  new Set([
                    ...(SOURCES_DB.bookSources[bookCode]?.grc ?? []),
                    ...(SOURCES_DB.bookSources[bookCode]?.eng ?? []),
                  ])
                )
                  .map((sid) => SOURCES_DB.sources[sid])
                  .filter(Boolean)
                  .map((src) => (
                    <SourceBadge key={src.id} source={src} />
                  ))}
              </div>
              <div className="mobile-shade-chips" style={{ marginTop: 10 }}>
                <button
                  className="toggle-chip"
                  onClick={() => {
                    setMobileShadeOpen(false);
                    setResourcesTab("dictionary");
                  }}
                >
                  <BookOpen size={14} />
                  Dictionary &amp; Grammar
                </button>
                <button
                  className="toggle-chip"
                  onClick={() => {
                    setMobileShadeOpen(false);
                    setShowLibrary(true);
                  }}
                >
                  <SlidersHorizontal size={14} />
                  Preferences
                </button>
                <button
                  className="toggle-chip"
                  onClick={() => {
                    setMobileShadeOpen(false);
                    setShowWelcome(true);
                  }}
                >
                  <HelpCircle size={14} />
                  Guide
                </button>
                {install.isMobileWeb && (
                  <button
                    className="toggle-chip active"
                    onClick={() => {
                      setMobileShadeOpen(false);
                      handleInstallClick();
                    }}
                  >
                    <Download size={14} />
                    Install App
                  </button>
                )}
              </div>
            </div>

            <button
              className="mobile-shade-handle"
              onClick={() => setMobileShadeOpen(false)}
              onTouchStart={(e) => {
                shadeTouchY.current = e.touches[0]?.clientY ?? null;
              }}
              onTouchMove={(e) => {
                const startY = shadeTouchY.current;
                const curY = e.touches[0]?.clientY ?? null;
                if (startY !== null && curY !== null && startY - curY > 24) {
                  shadeTouchY.current = null;
                  setMobileShadeOpen(false);
                }
              }}
              onTouchEnd={(e) => {
                const startY = shadeTouchY.current;
                const endY = e.changedTouches[0]?.clientY ?? null;
                shadeTouchY.current = null;
                if (startY !== null && endY !== null && startY - endY > 20) {
                  setMobileShadeOpen(false);
                }
              }}
              aria-label="Close controls shade"
            >
              <ChevronUp size={16} />
              <span>Swipe up or tap to return to reading</span>
            </button>
          </div>
        </div>
      )}

      <header className="topbar">
        <div className="brand-group">
          <div className="wordmark">
            <img src={`${import.meta.env.BASE_URL}icons/logo.png`} alt="KoineVox" className="brand-logo" />
            KoineVox
          </div>

          <div className="nav-selects">
            <BookSelector
              bookGroups={bookGroups}
              selectedBookCode={bookCode}
              availableAudioBooks={availableAudioBooks}
              tooltip={tip("Select a book or ancient Koine work (TEXT & AUDIO = narrated, TEXT = text & lexicon)")}
              onSelectBook={handleSelectBook}
            />

            <select
              aria-label="Chapter"
              title={tip("Jump to chapter or section")}
              value={currentVerse.ch}
              onChange={(e) => {
                const ch = Number(e.target.value);
                const firstIdx = chapters.get(ch)?.[0];
                if (firstIdx !== undefined) player.goToSlide(firstIdx);
              }}
            >
              {Array.from(chapters.keys()).map((ch) => (
                <option key={ch} value={ch}>
                  Chapter {ch}
                </option>
              ))}
            </select>

            <select
              aria-label="Verse"
              title={tip("Jump to verse or passage")}
              value={slideIdx}
              onChange={(e) => player.goToSlide(Number(e.target.value))}
            >
              {chapterVerseIndices.map((idx) => (
                <option key={idx} value={idx}>
                  Verse {bookData.verses[idx].v}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className={`segmented ${!manifest ? "disabled" : ""}`}
          role="group"
          aria-label="Greek pronunciation mode"
        >
          <button
            className={settings.pronunciationMode === "near-erasmian" ? "active" : ""}
            disabled={!manifest}
            title={tip(
              manifest
                ? "Switch Greek audio to Koine Near-Erasmian pronunciation"
                : "Audio is not available for this text"
            )}
            onClick={() => updateSettings({ pronunciationMode: "near-erasmian" })}
          >
            Near-Erasmian
          </button>
          <button
            className={settings.pronunciationMode === "modern-greek" ? "active" : ""}
            disabled={!manifest}
            title={tip(
              manifest
                ? "Switch Greek audio to Modern Greek pronunciation"
                : "Audio is not available for this text"
            )}
            onClick={() => updateSettings({ pronunciationMode: "modern-greek" })}
          >
            Modern Greek
          </button>
        </div>

        <div className="icon-actions">
          {install.isMobileWeb && (
            <>
              <button
                className="icon-btn active"
                onClick={handleInstallClick}
                title={tip("Install KoineVox Web App to your Home Screen")}
              >
                <Download size={15} />
                Install
              </button>
              {install.isIOS && (
                <button
                  className="icon-btn"
                  onClick={handleAppStoreClick}
                  title={tip("Find KoineVox on the iOS App Store")}
                >
                  <ExternalLink size={15} />
                  App Store
                </button>
              )}
            </>
          )}
          <button
            className="icon-btn"
            onClick={() => setResourcesTab("dictionary")}
            title={tip("Learning Resources: Bilingual Dictionary (GRC ↔ ENG) & Complete NT Frequency List")}
            aria-label="Learning Resources"
          >
            <BookOpen size={17} />
          </button>
          <button
            className="icon-btn"
            onClick={() => setShowLibrary(true)}
            title={tip("Open Library, Themes, Fonts & Preferences")}
            aria-label="Library and Preferences"
          >
            <SlidersHorizontal size={17} />
          </button>
          <button
            className="icon-btn"
            onClick={() => setShowWelcome(true)}
            title={tip("Open Pronunciation Guide & App Info")}
            aria-label="Pronunciation Guide"
          >
            <HelpCircle size={17} />
          </button>
          <button
            className={`icon-btn ${isFullscreen ? "active" : ""}`}
            onClick={toggleFullscreen}
            title={tip("Toggle Fullscreen Study Mode (F)")}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
        </div>
      </header>

      <main className="stage" onClick={() => activeWord?.pinned && setActiveWord(null)}>
        <section className="deck-card" onClick={(e) => e.stopPropagation()}>
          <div className="deck-header">
            <div className="verse-ref-group">
              <span className="verse-ref">
                {currentVerse.code.replace(/_/g, " ")} ·
              </span>
              <span className="verse-sources">
                {Array.from(
                  new Set([
                    ...(SOURCES_DB.bookSources[bookCode]?.grc ?? []),
                    ...(SOURCES_DB.bookSources[bookCode]?.eng ?? []),
                  ])
                )
                  .map((sid) => SOURCES_DB.sources[sid])
                  .filter(Boolean)
                  .map((src) => (
                    <SourceBadge key={src.id} source={src} />
                  ))}
              </span>
            </div>
            <span
              className={`status-pill ${
                player.activeTrack === "grc"
                  ? "grc"
                  : player.activeTrack === "eng"
                    ? "eng"
                    : ""
              }`}
            >
              {silentAutoplay
                ? `Silent Autoplay · ${silentRemaining}s`
                : manifest
                  ? player.phaseNote
                  : bookData.corpus === "lxx"
                    ? "Septuagint · Text & Lexicon study"
                    : bookData.corpus === "patristics"
                      ? "Greek Fathers · Text & Lexicon study"
                      : bookData.corpus === "koine"
                        ? "Koine Classics · Text & Lexicon study"
                        : "Audio synthesizing… (text & glosses ready)"}
            </span>
          </div>

          <div
            className="verse-area"
            onTouchStart={(e) => {
              if (e.touches.length === 1) {
                verseTouch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
              }
            }}
            onTouchEnd={(e) => {
              const start = verseTouch.current;
              verseTouch.current = null;
              if (!start || activeWord || mobileShadeOpen) return;
              const end = e.changedTouches[0];
              if (!end) return;
              const dx = end.clientX - start.x;
              const dy = end.clientY - start.y;
              if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                if (dx < 0) {
                  player.goToSlide(slideIdx + 1);
                } else {
                  player.goToSlide(slideIdx - 1);
                }
              } else if (
                window.innerWidth <= 768 &&
                window.scrollY <= 4 &&
                dy > 52 &&
                dy > Math.abs(dx) * 1.4
              ) {
                setMobileShadeOpen(true);
              }
            }}
          >
            <div
              className={`greek-line ${player.activeTrack === "grc" ? "speaking" : ""}`}
              style={{ fontFamily: greekFontFamily }}
            >
              {currentVerse.tokens.map((tok, idx) => {
                const [surface, , morph, punct] = tok;
                const isSelected = activeWord?.tokenIdx === idx;
                const lensRole =
                  settings.enableGrammarLens && settings.grammarLensActive
                    ? getGrammarLensRole(morph)
                    : null;
                return (
                  <span key={`${currentVerse.code}-${idx}`}>
                    <span
                      className={`greek-word ${isSelected ? "selected" : ""} ${
                        lensRole ? `lens-${lensRole}` : ""
                      }`}
                      onMouseEnter={(e) => handleWordMouseEnter(idx, tok, e.currentTarget)}
                      onMouseLeave={handleWordMouseLeave}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWordClick(idx, tok, e.currentTarget);
                      }}
                    >
                      {surface}
                    </span>
                    {punct}
                    {idx < currentVerse.tokens.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </div>

            {settings.enableGrammarLens && settings.grammarLensActive && hasMorphParsing && (
              <div className="grammar-lens-legend" aria-label="Grammar Lens color legend">
                <span className="lens-key lens-nom">Nominative (Subject)</span>
                <span className="lens-key lens-acc">Accusative (Object)</span>
                <span className="lens-key lens-gen">Genitive (of)</span>
                <span className="lens-key lens-dat">Dative (to/in)</span>
                <span className="lens-key lens-verb">Finite Verb</span>
                <span className="lens-key lens-participle">Participle / Inf.</span>
              </div>
            )}

            {settings.enableParseDrill && showParseDrill && hasMorphParsing && (
              <ParseDrillPanel
                key={currentVerse.code}
                verse={currentVerse}
                lexicon={lexicon}
                greekFontFamily={greekFontFamily}
                hasAudio={Boolean(manifest)}
                onReplayAudio={player.replaySlide}
                onClose={() => setShowParseDrill(false)}
              />
            )}

            <div
              className={`english-line ${player.activeTrack === "eng" ? "speaking" : ""} ${
                settings.hideEnglish ? "hidden-eng" : ""
              }`}
              style={{ fontFamily: englishFontFamily }}
            >
              {currentVerse.eng || (
                <span style={{ fontStyle: "italic", opacity: 0.65, fontSize: "0.9em" }}>
                  Greek-only edition — hover or tap any word for dictionary gloss.
                </span>
              )}
            </div>
          </div>

          <div className="sequence-row">
            <div className="step-chips">
              <span>Sequence:</span>
              {player.sequence.map((step, i) => {
                const isActive = player.isPlaying && player.activeTrack !== null && player.stepIdx === i;
                const cls = isActive
                  ? step.track === "grc"
                    ? "step-chip active-grc"
                    : "step-chip active-eng"
                  : "step-chip";
                return (
                  <span key={`${step.shortLabel}-${i}`} className={cls}>
                    {step.shortLabel}
                  </span>
                );
              })}
            </div>
            {settings.enableWordCards && (
              <span className="lookup-hint">
                {settings.wordCardTrigger === "click"
                  ? "Click any Greek word for dictionary gloss"
                  : "Hover or tap any Greek word for dictionary gloss"}
              </span>
            )}
          </div>

          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="player-bar">
            <div className="transport">
              <button
                onClick={() => player.goToSlide(slideIdx - 1)}
                title={tip("Previous verse (←)")}
                aria-label="Previous verse"
              >
                <ChevronLeft size={18} />
                Prev
              </button>
              {manifest ? (
                <button
                  className="primary-play"
                  onClick={player.togglePlay}
                  title={tip("Play or Pause audio (Space)")}
                >
                  {player.isPlaying ? <Pause size={18} /> : <Play size={18} />}
                  {player.isPlaying ? "Pause" : "Play"}
                </button>
              ) : (
                <button
                  className={`primary-play mobile-silent-play ${silentAutoplay ? "active" : ""}`}
                  onClick={toggleSilentAutoplay}
                  title={tip("Auto-advance slides without sound")}
                >
                  <Timer size={18} />
                  {silentAutoplay ? `Stop (${silentRemaining}s)` : "Silent Play"}
                </button>
              )}
              <button
                onClick={player.replaySlide}
                disabled={!manifest}
                title={tip("Replay current verse from start (R)")}
                aria-label="Replay verse"
              >
                <RotateCcw size={16} />
              </button>
              <button
                onClick={() => player.goToSlide(slideIdx + 1)}
                title={tip("Next verse (→)")}
                aria-label="Next verse"
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="player-options">
              <button
                className={`toggle-chip ${settings.advanceMode === "loop-verse" ? "active" : ""}`}
                disabled={!manifest}
                onClick={() =>
                  updateSettings({
                    advanceMode: settings.advanceMode === "loop-verse" ? "auto" : "loop-verse",
                  })
                }
                title={tip(
                  manifest
                    ? "Loop the current verse repeatedly (L)"
                    : "Audio is not available for this text"
                )}
              >
                <Repeat1 size={15} />
                {settings.advanceMode === "loop-verse" ? "Looping Verse" : "Loop"}
              </button>

              {settings.advanceMode === "loop-verse" && manifest && (
                <button
                  className={`toggle-chip ${settings.loopIncludeEnglish ? "active" : ""}`}
                  onClick={() =>
                    updateSettings({ loopIncludeEnglish: !settings.loopIncludeEnglish })
                  }
                  title={tip("Include or omit English while looping this verse")}
                >
                  {settings.loopIncludeEnglish ? "With English" : "Greek Only"}
                </button>
              )}

              <select
                aria-label="Advance mode"
                disabled={!manifest}
                title={tip(
                  manifest
                    ? "Select how slides advance after each verse finishes"
                    : "Audio is not available for this text"
                )}
                value={settings.advanceMode}
                onChange={(e) => updateSettings({ advanceMode: e.target.value as AdvanceMode })}
              >
                <option value="auto">Auto-advance</option>
                <option value="loop-verse">Loop Verse</option>
                <option value="manual">Manual</option>
              </select>

              <select
                aria-label="Sequence mode"
                disabled={!manifest}
                title={tip(
                  manifest
                    ? "Select Greek / English playback sequence and repetitions"
                    : "Audio is not available for this text"
                )}
                value={settings.sequenceMode}
                onChange={(e) => updateSettings({ sequenceMode: e.target.value as SequenceMode })}
              >
                <option value="grc-eng-grc">GRC → ENG → GRC</option>
                <option value="grc-eng-grc-2x">GRC → ENG → GRC ×2</option>
                <option value="grc-eng-grc-3x">GRC → ENG → GRC ×3</option>
                <option value="grc-eng">GRC → ENG</option>
                <option value="eng-grc">ENG → GRC</option>
                <option value="eng-grc-3x">ENG → GRC ×3</option>
                <option value="grc-only">GRC Only</option>
                <option value="eng-only">ENG Only</option>
              </select>

              <select
                aria-label="Playback speed"
                disabled={!manifest}
                title={tip(
                  manifest
                    ? "Adjust audio playback speed"
                    : "Audio is not available for this text"
                )}
                value={settings.playbackRate}
                onChange={(e) => updateSettings({ playbackRate: Number(e.target.value) })}
              >
                <option value={0.8}>0.8×</option>
                <option value={0.9}>0.9×</option>
                <option value={1.0}>1.0×</option>
                <option value={1.15}>1.15×</option>
                <option value={1.3}>1.3×</option>
                <option value={1.5}>1.5×</option>
              </select>

              <button
                className={`toggle-chip ${silentAutoplay ? "active" : ""}`}
                onClick={toggleSilentAutoplay}
                title={tip(
                  `Auto-advance slides without sound every ${settings.silentSlideSec}s (configurable in Preferences)`
                )}
              >
                <Timer size={14} />
                {silentAutoplay ? `Silent (${silentRemaining}s)` : "Silent Autoplay"}
              </button>

              <button
                className={`toggle-chip ${settings.hideEnglish ? "active" : ""}`}
                onClick={() => updateSettings({ hideEnglish: !settings.hideEnglish })}
                title={tip("Hide or show the English translation for self-testing (H)")}
              >
                {settings.hideEnglish ? <EyeOff size={15} /> : <Eye size={15} />}
                {settings.hideEnglish ? "Hidden" : "English"}
              </button>

              {settings.enableGrammarLens && (
                <button
                  className={`toggle-chip ${settings.grammarLensActive && hasMorphParsing ? "active" : ""}`}
                  disabled={!hasMorphParsing}
                  onClick={() => updateSettings({ grammarLensActive: !settings.grammarLensActive })}
                  title={tip(
                    hasMorphParsing
                      ? "Color-code Greek cases and verbs on live NT verses"
                      : "Grammar Lens is available on morphologically parsed New Testament verses"
                  )}
                >
                  <Highlighter size={14} />
                  Grammar Lens
                </button>
              )}

              {settings.enableParseDrill && (
                <button
                  className={`toggle-chip ${showParseDrill && hasMorphParsing ? "active" : ""}`}
                  disabled={!hasMorphParsing}
                  onClick={() => setShowParseDrill((v) => !v)}
                  title={tip(
                    hasMorphParsing
                      ? "Practice parsing verbs and cases in this verse"
                      : "Parse Drill is available on morphologically parsed New Testament verses"
                  )}
                >
                  <GraduationCap size={14} />
                  Parse Drill
                </button>
              )}
            </div>
          </div>

          <div className="shortcuts-bar">
            Space Play/Pause · ←/→ Prev/Next · R Replay · L Loop Verse · H Hide English · F Fullscreen
          </div>
        </section>
      </main>

      {settings.enableWordCards && activeWord && (
        <WordPopover
          token={activeWord.token}
          lexicon={lexicon}
          sourcesDb={SOURCES_DB}
          verses={bookData.verses}
          currentSlideIdx={slideIdx}
          rect={activeWord.rect}
          greekFontFamily={greekFontFamily}
          savedLemmas={savedLemmas}
          showTooltips={settings.showTooltips}
          wordCardTrigger={settings.wordCardTrigger}
          enablePopoverParadigm={settings.enablePopoverParadigm}
          onToggleSave={toggleSaveLemma}
          onJumpToSlide={(idx) => player.goToSlide(idx, false)}
          onClose={() => setActiveWord(null)}
          onMouseEnter={() => {
            if (hoverCloseTimer.current) window.clearTimeout(hoverCloseTimer.current);
          }}
          onMouseLeave={handleWordMouseLeave}
        />
      )}

      {showWelcome && (
        <WelcomeModal
          pronunciationMode={settings.pronunciationMode}
          enableGrammarReference={settings.enableGrammarReference}
          hasAudio={Boolean(manifest)}
          startLabel={
            settings.onboardingSeen
              ? `Play & Study (${bookData.name} ${currentVerse.ch}:${currentVerse.v})`
              : "Start Listening (John 1:1)"
          }
          silentLabel={
            manifest
              ? "Open Reader (Silent)"
              : `Continue Reading (${bookData.name} ${currentVerse.ch}:${currentVerse.v})`
          }
          onSelectPronunciation={(mode) => updateSettings({ pronunciationMode: mode })}
          onOpenResource={(tab) => {
            updateSettings({ onboardingSeen: true });
            setShowWelcome(false);
            setResourcesTab(tab);
          }}
          onStart={() => {
            updateSettings({ onboardingSeen: true });
            setShowWelcome(false);
            if (manifest) player.goToSlide(slideIdx, true);
          }}
          onClose={() => {
            updateSettings({ onboardingSeen: true });
            setShowWelcome(false);
          }}
        />
      )}

      {resourcesTab !== null && (
        <LearningResourcesModal
          initialTab={resourcesTab}
          lexicon={lexicon}
          greekFontFamily={greekFontFamily}
          savedLemmas={savedLemmas}
          showTooltips={settings.showTooltips}
          enableGrammarReference={settings.enableGrammarReference}
          onToggleSave={toggleSaveLemma}
          onClose={() => setResourcesTab(null)}
        />
      )}

      {showLibrary && (
        <LibraryDrawer
          booksIndex={BOOKS_INDEX}
          currentBookCode={bookCode}
          availableAudioBooks={availableAudioBooks}
          onSelectBook={handleSelectBook}
          settings={settings}
          onUpdateSettings={updateSettings}
          savedLemmas={savedLemmas}
          onRemoveSavedLemma={toggleSaveLemma}
          offlineStatus={offlineStatus}
          offlineProgress={offlineProgress}
          onDownloadBook={handleDownloadBook}
          onClearOffline={handleClearOffline}
          install={install}
          onInstallClick={handleInstallClick}
          onAppStoreClick={handleAppStoreClick}
          onOpenDocs={(doc) => {
            setShowLibrary(false);
            setActiveDoc(doc);
          }}
          onClose={() => setShowLibrary(false)}
        />
      )}

      {activeDoc !== null && (
        <DocsModal initialDoc={activeDoc} onClose={() => setActiveDoc(null)} />
      )}

      {installNotice && (
        <div className="modal-backdrop" onClick={() => setInstallNotice(null)}>
          <div
            className="modal-panel"
            style={{ maxWidth: 460, padding: "24px 28px" }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-header" style={{ marginBottom: 16, paddingBottom: 12 }}>
              <div className="modal-title" style={{ fontSize: "1.08rem" }}>
                {installNotice === "ios-pwa"
                  ? "Install KoineVox on iOS"
                  : installNotice === "android-pwa"
                    ? "Install KoineVox Web App"
                    : "KoineVox on the App Store"}
              </div>
              <button className="mini-icon-btn" onClick={() => setInstallNotice(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            {installNotice === "ios-pwa" ? (
              <div className="disclosure-box">
                <p>
                  <strong>1.</strong> Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                </p>
                <p>
                  <strong>2.</strong> Scroll down and tap <strong>Add to Home Screen</strong>.
                </p>
                <p>
                  <strong>3.</strong> Tap <strong>Add</strong> — KoineVox will launch fullscreen with offline audio caching.
                </p>
              </div>
            ) : installNotice === "android-pwa" ? (
              <div className="disclosure-box">
                <p>
                  Open your browser menu (<strong>⋮</strong>) and tap <strong>Install app</strong> or{" "}
                  <strong>Add to Home screen</strong>.
                </p>
              </div>
            ) : (
              <div className="disclosure-box">
                <p>
                  The native iOS App Store release of <strong>KoineVox</strong> is coming soon!
                </p>
                <p>
                  In the meantime, you can install KoineVox right now as a Home Screen Web App (PWA) with full offline audio support.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
