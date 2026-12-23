import { useState } from "react";
import { Check, Download, ExternalLink, FileText, Smartphone, Trash2, X } from "lucide-react";
import { ENGLISH_FONTS, GREEK_FONTS } from "../core/fonts";
import { FONT_SIZES, THEMES } from "../core/themes";
import type { PlatformInstallState } from "../core/usePlatformInstall";
import type { DocId } from "./DocsModal";
import type {
  AdvanceMode,
  BookIndexEntry,
  FontSizeId,
  SequenceMode,
  ThemeId,
  UserSettings,
  WordCardTriggerMode,
} from "../core/types";

interface LibraryDrawerProps {
  booksIndex: BookIndexEntry[];
  currentBookCode: string;
  availableAudioBooks: Set<string>;
  onSelectBook: (bookCode: string) => void;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  savedLemmas: string[];
  onRemoveSavedLemma: (lemma: string) => void;
  offlineStatus: "idle" | "downloading" | "cached";
  offlineProgress: number;
  onDownloadBook: () => void;
  onClearOffline: () => void;
  install: PlatformInstallState;
  onInstallClick: () => void;
  onAppStoreClick: () => void;
  onOpenDocs: (doc: DocId) => void;
  onClose: () => void;
}

export function LibraryDrawer({
  booksIndex,
  currentBookCode,
  availableAudioBooks,
  onSelectBook,
  settings,
  onUpdateSettings,
  savedLemmas,
  onRemoveSavedLemma,
  offlineStatus,
  offlineProgress,
  onDownloadBook,
  onClearOffline,
  install,
  onInstallClick,
  onAppStoreClick,
  onOpenDocs,
  onClose,
}: LibraryDrawerProps) {
  const serifFonts = ENGLISH_FONTS.filter((f) => f.category === "serif");
  const sansFonts = ENGLISH_FONTS.filter((f) => f.category === "sans");
  const activeBookMeta = booksIndex.find((b) => b.book === currentBookCode) ?? booksIndex[0];

  const [corpusTab, setCorpusTab] = useState<"nt" | "lxx" | "patristics" | "koine">(
    activeBookMeta?.corpus === "lxx"
      ? "lxx"
      : activeBookMeta?.corpus === "patristics"
        ? "patristics"
        : activeBookMeta?.corpus === "koine"
          ? "koine"
          : "nt"
  );

  const ntBooks = booksIndex.filter((b) => (b.corpus ?? "nt") === "nt");
  const lxxBooks = booksIndex.filter((b) => b.corpus === "lxx");
  const patristicBooks = booksIndex.filter((b) => b.corpus === "patristics");
  const koineBooks = booksIndex.filter((b) => b.corpus === "koine");
  const visibleBooks =
    corpusTab === "lxx"
      ? lxxBooks
      : corpusTab === "patristics"
        ? patristicBooks
        : corpusTab === "koine"
          ? koineBooks
          : ntBooks;

  const groupedVisibleBooks = visibleBooks.reduce<[string, BookIndexEntry[]][]>((acc, book) => {
    const existing = acc.find(([g]) => g === book.group);
    if (existing) existing[1].push(book);
    else acc.push([book.group, [book]]);
    return acc;
  }, []);

  const tip = (text: string) => (settings.showTooltips ? text : undefined);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">Library &amp; Preferences</div>
          <button
            className="mini-icon-btn"
            onClick={onClose}
            title={tip("Close Library & Preferences")}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        {install.isMobileWeb && (
          <div className="install-banner">
            <div className="install-banner-text">
              <Smartphone size={18} color="var(--ochre)" />
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>Install KoineVox on your device</div>
                <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                  {install.isIOS
                    ? "Add to your Home Screen as a Web App or check the iOS App Store."
                    : "Install directly to your Home Screen for fullscreen offline study."}
                </div>
              </div>
            </div>
            <div className="install-banner-actions">
              <button className="btn-primary" style={{ padding: "8px 14px", fontSize: "0.82rem" }} onClick={onInstallClick}>
                Install (PWA)
              </button>
              {install.isIOS && (
                <button className="icon-btn" style={{ minHeight: 36, fontSize: "0.82rem" }} onClick={onAppStoreClick}>
                  <ExternalLink size={14} />
                  Find in App Store
                </button>
              )}
            </div>
          </div>
        )}

        <div className="settings-grid">
          {/* Left Column: Books (NT + Septuagint), Offline Cache & Playback Defaults */}
          <div className="settings-section">
            <h3>Active Book Offline Cache</h3>
            <div className="book-row">
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.94rem" }}>
                  {activeBookMeta.name}{" "}
                  <span style={{ color: "var(--muted)", fontWeight: 400 }}>· {activeBookMeta.greekName}</span>
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 3 }}>
                  {activeBookMeta.chapters} ch · {activeBookMeta.verseCount} vv ·{" "}
                  {activeBookMeta.corpus === "lxx"
                    ? "Septuagint & Apocrypha (text & lexicon)"
                    : activeBookMeta.corpus === "patristics"
                      ? "Greek Fathers (text & lexicon)"
                      : activeBookMeta.corpus === "koine"
                        ? "Koine Classics (text & lexicon)"
                        : availableAudioBooks.has(currentBookCode)
                          ? settings.pronunciationMode === "modern-greek"
                            ? "Modern Greek ready"
                            : "Near-Erasmian ready"
                          : "Audio building…"}
                </div>
              </div>
              {availableAudioBooks.has(currentBookCode) ? (
                offlineStatus === "cached" ? (
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span className="mono-badge" style={{ color: "var(--ochre)", borderColor: "var(--ochre)" }}>
                      <Check size={12} style={{ verticalAlign: "middle", marginRight: 3 }} />
                      Cached
                    </span>
                    <button
                      className="mini-icon-btn"
                      onClick={onClearOffline}
                      title={tip("Clear offline audio cache")}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ) : offlineStatus === "downloading" ? (
                  <span className="mono-badge">{offlineProgress}%</span>
                ) : (
                  <button
                    className="icon-btn"
                    onClick={onDownloadBook}
                    title={tip("Download this book's audio for offline playback")}
                  >
                    <Download size={15} />
                    Cache
                  </button>
                )
              ) : (
                <span className="mono-badge">Text only</span>
              )}
            </div>

            <div className="corpus-header">
              <h3 style={{ marginBottom: 0 }}>Library</h3>
              <div className="segmented" role="tablist" aria-label="Corpus filter">
                <button
                  className={corpusTab === "nt" ? "active" : ""}
                  onClick={() => setCorpusTab("nt")}
                  title={tip("Browse the 27 New Testament books")}
                >
                  NT ({ntBooks.length})
                </button>
                <button
                  className={corpusTab === "lxx" ? "active" : ""}
                  onClick={() => setCorpusTab("lxx")}
                  title={tip("Browse the 51 Septuagint & Apocrypha books")}
                >
                  LXX ({lxxBooks.length})
                </button>
                <button
                  className={corpusTab === "patristics" ? "active" : ""}
                  onClick={() => setCorpusTab("patristics")}
                  title={tip("Browse 35 Greek Church Fathers & Desert Fathers")}
                >
                  Fathers ({patristicBooks.length})
                </button>
                <button
                  className={corpusTab === "koine" ? "active" : ""}
                  onClick={() => setCorpusTab("koine")}
                  title={tip("Browse 11 Koine Philosophy, History & Papyrus works")}
                >
                  Koine ({koineBooks.length})
                </button>
              </div>
            </div>

            <div style={{ maxHeight: 240, overflowY: "auto", marginBottom: 20, paddingRight: 4 }}>
              {groupedVisibleBooks.map(([group, entries]) => (
                <div key={group} style={{ marginBottom: 10 }}>
                  <div className="book-group-heading">{group}</div>
                  {entries.map((b) => {
                    const hasAudio = availableAudioBooks.has(b.book);
                    const isCurrent = b.book === currentBookCode;
                    return (
                      <button
                        key={b.book}
                        className={`font-option ${isCurrent ? "selected" : ""}`}
                        style={{ width: "100%", marginBottom: 6 }}
                        title={tip(`Open ${b.name} (${hasAudio ? "Audio + Text" : "Text only"})`)}
                        onClick={() => {
                          onSelectBook(b.book);
                          onClose();
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--ink)" }}>
                            {b.name}{" "}
                            <span style={{ color: "var(--muted)", fontWeight: 400 }}>· {b.greekName}</span>
                          </div>
                          <div className="font-note">
                            {b.chapters} ch · {b.verseCount} vv
                          </div>
                        </div>
                        <span
                          className="mono-badge"
                          style={hasAudio ? { color: "var(--ochre)", borderColor: "var(--ochre)" } : undefined}
                        >
                          {hasAudio ? "TEXT & AUDIO" : "TEXT"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <h3>Playback &amp; Study Defaults</h3>
            <div className="setting-row">
              <span>Sequence Mode</span>
              <select
                value={settings.sequenceMode}
                title={tip("Choose the order and repetition of Greek and English audio tracks")}
                onChange={(e) => onUpdateSettings({ sequenceMode: e.target.value as SequenceMode })}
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
            </div>

            <div className="setting-row">
              <span>Advance Mode</span>
              <select
                value={settings.advanceMode}
                title={tip("Choose whether to advance automatically, loop one verse, or advance manually")}
                onChange={(e) => onUpdateSettings({ advanceMode: e.target.value as AdvanceMode })}
              >
                <option value="auto">Auto-advance</option>
                <option value="loop-verse">Loop Single Verse</option>
                <option value="manual">Manual</option>
              </select>
            </div>

            <div className="setting-row">
              <span>Include English when looping verse</span>
              <input
                type="checkbox"
                checked={settings.loopIncludeEnglish}
                title={tip("Play English alongside Greek when Loop Single Verse is active")}
                onChange={(e) => onUpdateSettings({ loopIncludeEnglish: e.target.checked })}
              />
            </div>

            <div className="setting-row">
              <span>Pause between steps</span>
              <select
                value={settings.gapMs}
                title={tip("Set the silence pause between audio tracks")}
                onChange={(e) => onUpdateSettings({ gapMs: Number(e.target.value) })}
              >
                <option value={400}>Compact (0.4s)</option>
                <option value={650}>Standard (0.65s)</option>
                <option value={1100}>Reflective (1.1s)</option>
              </select>
            </div>

            <div className="setting-row">
              <span>Silent Autoplay time per slide</span>
              <select
                value={settings.silentSlideSec}
                title={tip("How many seconds each verse stays on screen during Silent Autoplay (without sound)")}
                onChange={(e) => onUpdateSettings({ silentSlideSec: Number(e.target.value) })}
              >
                <option value={5}>5 seconds</option>
                <option value={8}>8 seconds</option>
                <option value={12}>12 seconds</option>
                <option value={18}>18 seconds</option>
                <option value={25}>25 seconds</option>
                <option value={35}>35 seconds</option>
                <option value={45}>45 seconds</option>
                <option value={60}>60 seconds</option>
              </select>
            </div>

            <div className="setting-row">
              <span>Auto-pause when tapping a word</span>
              <input
                type="checkbox"
                checked={settings.pauseOnWordLookup}
                title={tip("Automatically pause audio playback when you click or tap a Greek word")}
                onChange={(e) => onUpdateSettings({ pauseOnWordLookup: e.target.checked })}
              />
            </div>

            <div className="setting-row">
              <span>Show tooltips on controls</span>
              <input
                type="checkbox"
                checked={settings.showTooltips}
                title={tip("Enable or disable hover tooltips across all buttons and selectors")}
                onChange={(e) => onUpdateSettings({ showTooltips: e.target.checked })}
              />
            </div>

            <h3 style={{ marginTop: 22 }}>Grammar &amp; Study Tools</h3>

            <div className="setting-row">
              <span>Interactive Grammar Reference</span>
              <input
                type="checkbox"
                checked={settings.enableGrammarReference}
                title={tip("Show the Grammar Reference tab in Learning Resources and on the Welcome screen")}
                onChange={(e) => onUpdateSettings({ enableGrammarReference: e.target.checked })}
              />
            </div>

            <div className="setting-row">
              <span>Color-Coded Grammar Lens</span>
              <input
                type="checkbox"
                checked={settings.enableGrammarLens}
                title={tip("Show the Grammar Lens toggle to color-code Greek cases and verbs on live NT verses")}
                onChange={(e) =>
                  onUpdateSettings({
                    enableGrammarLens: e.target.checked,
                    ...(e.target.checked ? {} : { grammarLensActive: false }),
                  })
                }
              />
            </div>

            <div className="setting-row">
              <span>&ldquo;Parse This Word&rdquo; Mini-Drill</span>
              <input
                type="checkbox"
                checked={settings.enableParseDrill}
                title={tip("Enable contextual multiple-choice grammar parsing drills on New Testament verses")}
                onChange={(e) => onUpdateSettings({ enableParseDrill: e.target.checked })}
              />
            </div>

            <div className="setting-row">
              <span>Enable WordBrowser Cards (hover / tap)</span>
              <input
                type="checkbox"
                checked={settings.enableWordCards}
                title={tip("Show floating WordBrowser dictionary cards when hovering or tapping Greek words")}
                onChange={(e) => onUpdateSettings({ enableWordCards: e.target.checked })}
              />
            </div>

            <div className="setting-row">
              <span style={{ opacity: settings.enableWordCards ? 1 : 0.5 }}>
                WordBrowser Card browsing mode
              </span>
              <select
                disabled={!settings.enableWordCards}
                value={settings.wordCardTrigger}
                title={tip("Choose whether WordBrowser cards and their internal links open on hover or only on click")}
                onChange={(e) =>
                  onUpdateSettings({ wordCardTrigger: e.target.value as WordCardTriggerMode })
                }
              >
                <option value="hover">Hover &amp; Click (Default)</option>
                <option value="click">Click Only</option>
              </select>
            </div>

            <div className="setting-row">
              <span style={{ opacity: settings.enableWordCards ? 1 : 0.5 }}>
                Declension &amp; Tense Patterns in WordBrowser Cards
              </span>
              <input
                type="checkbox"
                disabled={!settings.enableWordCards}
                checked={settings.enablePopoverParadigm}
                title={tip("Show a hoverable link inside WordBrowser cards to inspect full declension and tense tables")}
                onChange={(e) => onUpdateSettings({ enablePopoverParadigm: e.target.checked })}
              />
            </div>

            <h3 style={{ marginTop: 22 }}>Documentation &amp; Custom Audio</h3>
            <div className="welcome-resources-actions" style={{ marginTop: 8 }}>
              <button
                className="welcome-resource-btn"
                style={{ padding: "7px 11px", fontSize: "0.8rem" }}
                onClick={() => onOpenDocs("audio")}
                title={tip("How to add human-recorded or custom AI audio databases to KoineVox")}
              >
                <FileText size={14} color="var(--ochre)" />
                Custom Audio Spec
              </button>
              <button
                className="welcome-resource-btn"
                style={{ padding: "7px 11px", fontSize: "0.8rem" }}
                onClick={() => onOpenDocs("sources")}
                title={tip("Complete academic bibliography & licenses for all 70 sources")}
              >
                <FileText size={14} color="var(--ochre)" />
                Academic Sources
              </button>
              <button
                className="welcome-resource-btn"
                style={{ padding: "7px 11px", fontSize: "0.8rem" }}
                onClick={() => onOpenDocs("agents")}
                title={tip("AI-friendly engineering guide (AGENTS.md) & architecture overview")}
              >
                <FileText size={14} color="var(--ochre)" />
                AI &amp; Dev Guide
              </button>
            </div>

            {savedLemmas.length > 0 && (
              <div style={{ marginTop: 22 }}>
                <h3>Saved Vocabulary ({savedLemmas.length})</h3>
                <div className="vocab-chips">
                  {savedLemmas.map((lem) => (
                    <span key={lem} className="vocab-chip">
                      {lem}
                      <button
                        className="mini-icon-btn"
                        style={{ minWidth: 20, minHeight: 20, padding: 0 }}
                        onClick={() => onRemoveSavedLemma(lem)}
                        aria-label={`Remove ${lem}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Color Themes, Font Size & Typography */}
          <div className="settings-section">
            <h3>Color Theme</h3>
            <div className="theme-grid">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  className={`theme-card ${settings.theme === t.id ? "selected" : ""}`}
                  title={tip(`Switch to ${t.label} theme (${t.note})`)}
                  onClick={() => onUpdateSettings({ theme: t.id as ThemeId })}
                >
                  <div className="theme-swatches" aria-hidden="true">
                    <span style={{ background: t.swatchBg }} />
                    <span style={{ background: t.swatchSurface }} />
                    <span style={{ background: t.swatchAccent }} />
                  </div>
                  <div className="theme-card-label">{t.label}</div>
                  <div className="font-note">{t.note}</div>
                </button>
              ))}
            </div>

            <h3>Reading Font Size</h3>
            <div className="segmented font-size-bar" role="group" aria-label="Reading font size">
              {FONT_SIZES.map((sz) => (
                <button
                  key={sz.id}
                  className={settings.fontSize === sz.id ? "active" : ""}
                  title={tip(`Set reading text size to ${sz.label}`)}
                  onClick={() => onUpdateSettings({ fontSize: sz.id as FontSizeId })}
                >
                  {sz.label}
                </button>
              ))}
            </div>

            <h3>English Bible Font — Serif</h3>
            <div className="font-option-list">
              {serifFonts.map((f) => (
                <button
                  key={f.id}
                  className={`font-option ${settings.englishFont === f.id ? "selected" : ""}`}
                  onClick={() => onUpdateSettings({ englishFont: f.id })}
                >
                  <div>
                    <div className="font-preview-sample" style={{ fontFamily: f.cssFamily }}>
                      {f.label} — In the beginning was the Word.
                    </div>
                    <div className="font-note">{f.note}</div>
                  </div>
                  {settings.englishFont === f.id && <Check size={16} color="var(--ochre)" />}
                </button>
              ))}
            </div>

            <h3>English Bible Font — Sans-Serif</h3>
            <div className="font-option-list">
              {sansFonts.map((f) => (
                <button
                  key={f.id}
                  className={`font-option ${settings.englishFont === f.id ? "selected" : ""}`}
                  onClick={() => onUpdateSettings({ englishFont: f.id })}
                >
                  <div>
                    <div className="font-preview-sample" style={{ fontFamily: f.cssFamily }}>
                      {f.label} — In the beginning was the Word.
                    </div>
                    <div className="font-note">{f.note}</div>
                  </div>
                  {settings.englishFont === f.id && <Check size={16} color="var(--ochre)" />}
                </button>
              ))}
            </div>

            <h3>Greek Script Font</h3>
            <div className="font-option-list">
              {GREEK_FONTS.map((f) => (
                <button
                  key={f.id}
                  className={`font-option ${settings.greekFont === f.id ? "selected" : ""}`}
                  onClick={() => onUpdateSettings({ greekFont: f.id })}
                >
                  <div>
                    <div className="font-preview-sample" style={{ fontFamily: f.cssFamily }}>
                      {f.label} — Ἐν ἀρχῇ ἦν ὁ λόγος
                    </div>
                    <div className="font-note">{f.note}</div>
                  </div>
                  {settings.greekFont === f.id && <Check size={16} color="var(--ochre)" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
