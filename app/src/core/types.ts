export type PronunciationMode = "near-erasmian" | "modern-greek";
export type SequenceMode =
  | "grc-eng-grc"
  | "grc-eng-grc-2x"
  | "grc-eng-grc-3x"
  | "grc-eng"
  | "eng-grc"
  | "eng-grc-3x"
  | "grc-only"
  | "eng-only";
export type AdvanceMode = "auto" | "loop-verse" | "manual";

export type ThemeId = "obsidian" | "parchment" | "aegean" | "sepia" | "slate" | "eink";
export type FontSizeId = "sm" | "md" | "lg" | "xl";
export type WordCardTriggerMode = "hover" | "click";

export type EnglishFontId =
  | "crimson-pro"
  | "eb-garamond"
  | "source-serif-4"
  | "source-sans-3"
  | "plus-jakarta-sans";

export type GreekFontId = "gentium-plus" | "eb-garamond" | "gfs-didot";

export type WordToken = [
  surface: string,
  lemma: string,
  morph: string,
  punct: string
];

export interface VerseRecord {
  code: string;
  ch: number;
  v: number;
  grc: string;
  eng: string;
  tokens: WordToken[];
}

export interface BookIndexEntry {
  book: string;
  name: string;
  greekName: string;
  group: string;
  corpus?: "nt" | "lxx" | "patristics" | "koine";
  chapters: number;
  verseCount: number;
}

export interface BookTextFile {
  schemaVersion: number;
  corpus?: "nt" | "lxx" | "patristics" | "koine";
  book: string;
  name: string;
  greekName: string;
  group?: string;
  chapters: number;
  verseCount: number;
  verses: VerseRecord[];
}

export interface LexiconEntry {
  strongs: string;
  gloss: string;
  longDef: string;
  pos: string;
  ntCount: number;
  etym?: string;
  src?: string;
}

export interface LexiconFile {
  schemaVersion: number;
  lexiconVersion: string;
  source: string;
  lemmaCount: number;
  entries: Record<string, LexiconEntry>;
}

export interface SourceRecord {
  id: string;
  short: string;
  category: string;
  citation: string;
  license: string;
  url: string;
}

export interface SourcesDatabase {
  schemaVersion: number;
  sources: Record<string, SourceRecord>;
  bookSources: Record<string, { grc: string[]; eng: string[] }>;
  cardSources: {
    gloss: string;
    glossLsj?: string;
    glossTbesg?: string;
    glossAbbottSmith?: string;
    glossSophocles?: string;
    etym: string;
    etymFallback: string;
    morph: string;
  };
}

export interface VerseAudioItem {
  grcErasmian: string;
  grcModern: string;
  eng: string;
  grcErasmianDur: number;
  grcModernDur: number;
  engDur: number;
}

export interface BookAudioManifest {
  schemaVersion: number;
  book: string;
  audioVersion: string;
  items: Record<string, VerseAudioItem>;
}

export interface UserSettings {
  onboardingSeen: boolean;
  pronunciationMode: PronunciationMode;
  sequenceMode: SequenceMode;
  advanceMode: AdvanceMode;
  loopIncludeEnglish: boolean;
  playbackRate: number;
  gapMs: number;
  silentSlideSec: number;
  hideEnglish: boolean;
  pauseOnWordLookup: boolean;
  englishFont: EnglishFontId;
  greekFont: GreekFontId;
  theme: ThemeId;
  fontSize: FontSizeId;
  showTooltips: boolean;
  enableWordCards: boolean;
  wordCardTrigger: WordCardTriggerMode;
  enableGrammarReference: boolean;
  enableGrammarLens: boolean;
  grammarLensActive: boolean;
  enableParseDrill: boolean;
  enablePopoverParadigm: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  onboardingSeen: false,
  pronunciationMode: "near-erasmian",
  sequenceMode: "grc-eng-grc",
  advanceMode: "auto",
  loopIncludeEnglish: true,
  playbackRate: 1.0,
  gapMs: 650,
  silentSlideSec: 12,
  hideEnglish: false,
  pauseOnWordLookup: true,
  englishFont: "crimson-pro",
  greekFont: "gentium-plus",
  theme: "aegean",
  fontSize: "md",
  showTooltips: true,
  enableWordCards: true,
  wordCardTrigger: "hover",
  enableGrammarReference: true,
  enableGrammarLens: true,
  grammarLensActive: false,
  enableParseDrill: true,
  enablePopoverParadigm: true,
};
