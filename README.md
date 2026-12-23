# KoineVox

> **Learn Greek by Reading the Scriptures.**

**KoineVox** is a cross-platform (**Web PWA**, **macOS Desktop via Tauri v2**, and **iOS / Android via Capacitor**) Koine & Ancient Greek study app combining unhurried verse-by-verse audio, side-by-side English translations, a 16,036-lemma scholarly lexicon, interactive **WordBrowser Cards**, and a complete Koine Greek grammar & paradigm suite.

---

## Key Features

- **124-Work Greek Library**
  - **New Testament (27 books):** SBLGNT + full MorphGNT morphological parsing + World English Bible (**100% narrated** in Near-Erasmian Greek, Modern Greek, and English).
  - **Septuagint & Apocrypha (51 books):** Brenton (1851) / Swete (1907–1930) + WEB / KJVA (**Pentateuch — Genesis through Deuteronomy — 100% narrated**, with remaining books ready for text & lexicon study).
  - **Greek Patristics (35 works):** Apostolic Fathers, Apologists, Alexandrians, Cappadocians, Eusebius, and 8 Public Domain works of Evagrius Ponticus (`TAN-Evagrius`).
  - **Koine Classics & Documentary Papyri (11 works):** Epictetus, Marcus Aurelius, Philo, Josephus, Polybius, Plutarch, and Oxyrhynchus/BGU papyrus letters.
- **Audio Study Engine**
  - Dual Greek pronunciation tracks: **Koine (Near-Erasmian)** and **Modern Greek**, plus **English** (`-16 LUFS` mono AAC `.m4a`).
  - **8 playback sequences** (`GRC → ENG → GRC`, `×2`, `×3`, `GRC → ENG`, `ENG → GRC`, `ENG → GRC ×3`, `GRC Only`, `ENG Only`), **0.8×–1.5× speed**, single-verse looping (with or without English), and offline `.zip` book packs.
- **Floating WordBrowser Cards (Micro-Browser)**
  - Hover or tap any Greek word for its **16,036-lemma merged lexicon** gloss (Dodson, Strong's XML 1.4, LSJ 1940, TBESG, Abbott-Smith 1922, Sophocles 1887), live clickable etymologies, cognates, synonyms, antonyms, book occurrences, and hoverable academic **Source Badges**.
  - **Live Conjugation & Declension Engine:** Hover or click inside any WordBrowser Card to view the **actual conjugated verb or declined noun/adjective/pronoun paradigm** (regular `-ω`, contract `-άω/-έω/-όω`, deponent, `-μι` verbs, 33 irregular verbs with Principal Parts, and full M/F/N pronouns & participles).
  - **Instant External Fallback:** Rare words not in the local lexicon link directly to **Wiktionary**, **Logeion (LSJ)**, **Perseus**, and **Google**.
- **Built-in Learning Resources & Grammar Tools**
  - **Bilingual Dictionary (`GRC ↔ ENG`):** Diacritic-insensitive Greek, rough-breathing transliteration (`hamartia` & `amartia` → `ἁμαρτία`), English-to-Greek lookup, and inline paradigms.
  - **Complete NT Frequency List (100%):** All **5,461 NT lemmas** (`137,554` occurrences) ordered by frequency, alphabetically, or by Part of Speech, with cumulative coverage % and Self-Test mode.
  - **Interactive Grammar Reference:** 8-section reference (Alphabet, 4 Cases, Declensions, M/F/N Pronouns, Core Verbs, Irregulars & `-μι` Verbs, Prepositions, and Syntax/Comparison/Numerals).
  - **Color-Coded Grammar Lens** & **"Parse This Word" Mini-Drill** (both individually toggleable in Preferences, auto-disabled on non-NT texts).

---

## Bring Your Own Audio Database (Human Voice or Other AI Models)

KoineVox's audio layer is completely decoupled from the app UI. You can record a book with a **human narrator** or synthesize it with **any TTS model** and integrate it seamlessly using our v1 audio spec and one-command packager:

- **Full Specification:** [docs/AUDIO_DATABASE_SPEC.md](docs/AUDIO_DATABASE_SPEC.md)
- **One-Command Packager:** [pipeline/package_custom_audio.py](pipeline/package_custom_audio.py)

```bash
python pipeline/package_custom_audio.py \
  --book JHN \
  --input-dir /path/to/my_recordings/JHN \
  --output-dir /path/to/my_audio_db/v1 \
  --bitrate 48k \
  --narrator "My Human Voice" \
  --license "CC BY 4.0" \
  --mirror-single-greek
```

Then point KoineVox at your hosted `v1/` bucket (Cloudflare R2, S3, GitHub Pages, or local server):
```bash
cd app
VITE_AUDIO_BASE_URL="https://audio.yourdomain.org/v1" npm run build
```

---

## Quickstart (Local Development)

```bash
cd app
npm install
npm run dev       # http://localhost:5173/
```

---

## Documentation Index

| Document | Purpose |
| :--- | :--- |
| [AGENTS.md](AGENTS.md) | **AI-friendly engineering guide** (directory map, invariants, gotchas, CLI workflows) |
| [docs/AUDIO_DATABASE_SPEC.md](docs/AUDIO_DATABASE_SPEC.md) | **Custom audio database spec** (encoding, verse codes, manifests, `catalog.json`, human/AI packager) |
| [docs/SOURCES.md](docs/SOURCES.md) | Complete academic bibliography & licenses for all 72 sources and 124 works |
| [LICENSE](LICENSE) | MIT Open-Source License |
