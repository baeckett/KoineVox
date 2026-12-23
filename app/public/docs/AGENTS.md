# AGENTS.md — AI Coding Agent & Contributor Guide for KoineVox

This file provides a structured, machine-friendly map of **KoineVox** (*"Learn Greek by Reading the Scriptures"*) so AI coding agents and human contributors can navigate, extend, build, and audit the project safely.

---

## 1. Repository Layout

```text
KoineVox/
├── README.md                          # Project overview & quickstart
├── AGENTS.md                          # This AI-agent engineering guide
├── VERSION                            # App SemVer
├── docs/
│   ├── AUDIO_DATABASE_SPEC.md         # Complete spec for custom human / AI audio databases
│   └── SOURCES.md                     # Academic citations & licenses (72 sources, 124 works)
├── app/                               # React 19 + TypeScript + Vite + Capacitor + Tauri v2
│   ├── src/
│   │   ├── App.tsx                    # Main reader stage, playback bar, Grammar Lens, Parse Drill
│   │   ├── styles.css                 # 5 color themes (default: aegean) + all UI styles
│   │   ├── core/
│   │   │   ├── types.ts               # Authoritative TypeScript interfaces & DEFAULT_SETTINGS
│   │   │   ├── useAudioPlayer.ts      # 8 sequence modes, playbackRate (0.8x–1.5x), looping
│   │   │   ├── morphDecoder.ts        # Colon-delimited MorphGNT decoder ("N-:----NSM-", "V-:3IAI----")
│   │   │   ├── greekInflector.ts      # Live Greek verb conjugator, noun decliner & irregulars
│   │   │   ├── grammarParadigms.ts    # Linked paradigm micro-browser + Grammar Lens classifier
│   │   │   ├── lexiconGraph.ts        # Etymology parser, cognates, synonyms, antonyms, occurrences
│   │   │   ├── fonts.ts               # English serif/sans & Greek polytonic fonts
│   │   │   ├── themes.ts              # Theme tokens & font scale helpers
│   │   │   └── usePlatformInstall.ts  # Mobile PWA & iOS App Store detection
│   │   ├── components/
│   │   │   ├── WordPopover.tsx        # Floating "WordBrowser Card" micro-browser (hover & click)
│   │   │   ├── LearningResourcesModal.tsx # Bilingual Dict (GRC<->ENG), 100% NT Frequency, Grammar
│   │   │   ├── GrammarReferenceTab.tsx    # 8-section Koine Greek Grammar Reference
│   │   │   ├── ParseDrillPanel.tsx        # Contextual NT parsing quiz
│   │   │   ├── LibraryDrawer.tsx          # 124-work library, themes, fonts, grammar toggles
│   │   │   ├── WelcomeModal.tsx           # Onboarding, motto, pronunciation disclosure, resources
│   │   │   └── SourceBadge.tsx            # Hoverable coded academic reference pills
│   │   └── data/
│   │       ├── books_index.v1.json    # Master index of all 124 works (NT, LXX, Patristics, Koine)
│   │       ├── books/{BOOK}.v1.json   # Per-book verse text + token array [surface, lemma, morph, punct]
│   │       ├── lexicon.v1.json        # 16,036-lemma merged lexicon (Dodson, Strong's, LSJ, TBESG, Abbott-Smith, Sophocles)
│   │       └── sources.v1.json        # 70 academic source records mapped to all 124 works & cards
│   ├── src-tauri/src/lib.rs           # macOS Tauri custom `koinevox://` protocol serving dist-r2/ with Range support
│   ├── ios/ & android/                # Capacitor native mobile projects
│   └── package.json
├── pipeline/                          # Python 3.13 TTS & custom audio packaging scripts
│   ├── build_audio.py                 # 3-track TTS builder (Piper el_GR + Kokoro am_adam) + inline PCM audit
│   ├── package_custom_audio.py        # One-command packager for human voice / third-party AI audio
│   ├── erasmian_v2.py                 # Polytonic -> Near-Erasmian phonetic respeller
│   ├── modern_greek.py                # Polytonic -> Monotonic Modern Greek normalizer
│   ├── greek_phrasing.py              # Syntactic comma phrasing engine
│   └── publish_r2.py                  # Cloudflare R2 sync helper
└── .github/workflows/release.yml      # Automated macOS, Windows & Linux desktop releases
```

---

## 2. Critical Invariants & Gotchas (Read Before Editing)

1. **MorphGNT Tag Delimiter Is `:` (Colon), Not `-`:**
   - NT token morph tags follow `POS:8CHAR` (e.g., `N-:----NSM-`, `V-:3IAI----`, `RA:----GSF-`). Always parse using `splitMorph()` in `app/src/core/grammarParadigms.ts` or `decodeMorph()` in `app/src/core/morphDecoder.ts`.
   - Non-NT works (Septuagint, Patristics, Koine Classics) have empty `morph` (`""`); features requiring morphological tags (`Grammar Lens`, `Parse Drill`) must gracefully disable when `!hasMorphParsing`.
2. **Verse Code Zero-Padding Differs by Corpus:**
   - NT uses 2-digit chapters/verses (`JHN_01_01`, `1CO_13_04`); LXX & Patristics use 3-digit (`GEN_001_001`, `PSA_023_001`). Always read exact `code` values from `app/src/data/books/{BOOK}.v1.json`.
3. **Never Overwrite `catalog.json` With a Single Book:**
   - Both `build_audio.py` and `package_custom_audio.py` load existing `dist-r2/v1/catalog.json` and merge by `book` key. Preserve this behavior in any new audio script.
4. **Never Run `ffmpeg loudnorm` on All-Zero Silence:**
   - Pure silence produces `NaN` in `loudnorm` and crashes AAC encoding (`exit -22`). Always bypass `loudnorm` for silence placeholders.
5. **Piper Greek TTS Anti-Hallucination Rules (Baked into `build_audio.py`):**
   - Always terminate Greek utterances with punctuation (`.`, `?`, `,`).
   - Rewrite non-native word-final `-δ` (Hebrew names like `Δαυίδ`, `Γαλαάδ`) → `-ντ` before synthesis.
   - Merge isolated short clauses (`≤ 4` words) into their neighbor with `, `.
   - Respell 3rd-person singular English verb `lives` → `livs` for Kokoro `am_adam` (keep plural noun `lives` unchanged).
6. **Keep `app/src/data/` and `content/v1/` Synchronized:**
   - When updating `lexicon.v1.json`, `sources.v1.json`, or any `books/{BOOK}.v1.json`, write to both `app/src/data/` and `content/v1/`.
7. **Visible UI Naming:**
   - The component file is `WordPopover.tsx`, but visible UI text refers to it as **WordBrowser Cards** (never show `"WordPopover"` to users).
8. **Academic Attribution:**
   - Every new text edition or lexicon integrated into KoineVox must be registered in `app/src/data/sources.v1.json` and `docs/SOURCES.md`.

---

## 3. Common Development & Build Commands

### Web App (Dev & Production)
```bash
cd KoineVox/app
npm run dev                  # Local Vite server (http://localhost:5173/)
npx tsc -b                   # Strict TypeScript check
npm run build                # Production Web/PWA bundle -> app/dist/
```

### Pointing to a Custom Audio Database
```bash
cd KoineVox/app
VITE_AUDIO_BASE_URL="https://audio.example.org/v1" npm run build
```

### Packaging Custom Human or AI Audio
See [docs/AUDIO_DATABASE_SPEC.md](docs/AUDIO_DATABASE_SPEC.md):
```bash
python KoineVox/pipeline/package_custom_audio.py \
  --book JHN \
  --input-dir /path/to/recordings/JHN \
  --output-dir KoineVox/dist-r2/v1 \
  --mirror-single-greek
```

### Synthesizing a Book with Built-in Piper + Kokoro Pipeline
```bash
python pipeline/build_audio.py --book PSA -w 3
```
*(Automatically applies phonetic safeguards, runs immediate in-memory PCM acoustic auditing with auto-retry, builds `.zip` packs, and merges into `catalog.json`.)*

### Native Builds (macOS Tauri & iOS/Android Capacitor)
```bash
cd KoineVox/app
npm run build
npx cap sync ios && npx cap sync android
npm run tauri build          # Builds macOS .app & .dmg (uses koinevox:// protocol)
```
