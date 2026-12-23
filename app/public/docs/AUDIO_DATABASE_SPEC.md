# KoineVox Custom Audio Database Specification (v1)

KoineVox separates **text & lexical data** (bundled inside the app) from **audio databases** (served as static files over HTTP/HTTPS, Cloudflare R2, GitHub Pages, S3, or local disk). This design allows contributors, scholars, and AI agents to **drop in their own audio database**—whether recorded by a **human narrator** (Erasmian, Reconstructed Koine, Lucian/Buth, Modern Greek, etc.) or synthesized with **any AI TTS model**—without modifying app code.

---

## 1. How KoineVox Discovers & Plays an Audio Database

At runtime, the app resolves an audio root URL (`AUDIO_BASE_URL`):

1. **Web / PWA:** Uses `VITE_AUDIO_BASE_URL` if set at build time (e.g., `https://audio.yourdomain.org/v1`), otherwise defaults to `/r2/v1`.
2. **macOS Desktop (Tauri):** Uses `koinevox://localhost/v1`, mapped by `app/src-tauri/src/lib.rs` to `KoineVox/dist-r2/v1/` with HTTP `Range` (`206 Partial Content`) support.
3. **iOS / Android (Capacitor):** Streams from `VITE_AUDIO_BASE_URL` and caches per-book tracks via Cache Storage / offline `.zip` packs.

When KoineVox starts:
1. It fetches **`{AUDIO_BASE_URL}/catalog.json`** to discover which book codes have audio (automatically lighting up **`TEXT & AUDIO`** in the book selector and enabling playback controls).
2. When the user opens a book (e.g. `JHN` or `GEN`), it fetches **`{AUDIO_BASE_URL}/manifests/{BOOK}.{audioVersion}.json`** (default `1.0.0`).
3. For each verse `code`, it streams the relative paths `grcErasmian`, `grcModern`, and `eng` under `{AUDIO_BASE_URL}/`.

---

## 2. Required Directory Structure

Any compatible audio database root (`v1/`) must follow this exact layout:

```text
v1/
├── catalog.json
├── manifests/
│   ├── JHN.1.0.0.json
│   ├── GEN.1.0.0.json
│   └── ...
├── packs/
│   ├── JHN.erasmian.1.0.0.zip
│   ├── JHN.modern.1.0.0.zip
│   └── ...
└── audio/
    ├── JHN/
    │   ├── JHN_01_01_grc_erasmian.a1b2c3d4.m4a
    │   ├── JHN_01_01_grc_modern.e5f60718.m4a
    │   ├── JHN_01_01_eng.90ab12cd.m4a
    │   └── ...
    └── GEN/
        ├── GEN_001_001_grc_erasmian.11223344.m4a
        ├── GEN_001_001_grc_modern.55667788.m4a
        ├── GEN_001_001_eng.99aabbcc.m4a
        └── ...
```

---

## 3. Verse Codes & Content-Hashed Filenames

### 3.1 Exact Verse Codes (`code`)
Every audio file **must match the exact `code` field** inside `KoineVox/app/src/data/books/{BOOK}.v1.json`:

| Corpus | Book Code Examples | Verse Code Format | Example `code` |
| :--- | :--- | :--- | :--- |
| **New Testament (27 books)** | `MAT`, `MRK`, `LUK`, `JHN`, `ACT`, `ROM`, `1CO`, `REV` | `{BOOK}_{CH:02d}_{V:02d}` (2-digit ch/v) | `JHN_01_01`, `1CO_13_04`, `MAT_28_20` |
| **Septuagint & Apocrypha (51 books)** | `GEN`, `EXO`, `LEV`, `NUM`, `DEU`, `PSA`, `ISA`, `WIS` | `{BOOK}_{CH:03d}_{V:03d}` (3-digit ch/v) | `GEN_001_001`, `PSA_023_001` |
| **Patristics & Koine Classics (46 works)** | `DID`, `1CL`, `IGN`, `INC`, `ENC`, `MED`, `EVM` | Check `verses[i].code` in `{BOOK}.v1.json` | `DID_001_001` |

> **Tip:** Never guess chapter/verse zero-padding—always read the authoritative `code` list directly from `KoineVox/app/src/data/books/{BOOK}.v1.json` (or `KoineVox/app/src/data/books_index.v1.json`).

### 3.2 Track Filenames & Content Hashing
Each verse has up to **3 audio tracks**:
- **Greek Track 1 (Near-Erasmian / Academic / Reconstructed):** `audio/{BOOK}/{CODE}_grc_erasmian.{hash8}.m4a`
- **Greek Track 2 (Modern Greek / Alternative Pronunciation):** `audio/{BOOK}/{CODE}_grc_modern.{hash8}.m4a`
- **English Track:** `audio/{BOOK}/{CODE}_eng.{hash8}.m4a`

Where `{hash8}` is an 8-character lowercase hexadecimal SHA-256 prefix (computed from the encoded audio bytes or from voice+text+version metadata). Content-hashed filenames allow CDNs (like Cloudflare R2) to serve every `.m4a` with `Cache-Control: public, max-age=31536000, immutable` while still allowing instant single-verse re-recordings by updating the manifest.

---

## 4. Audio Encoding & Mastering Requirements

To guarantee smooth playback across **Safari/iOS, Chrome/Android, macOS Tauri, Firefox, and Opera** with consistent volume across verses:

| Parameter | Required / Recommended Spec | Why |
| :--- | :--- | :--- |
| **Container** | `.m4a` (MP4 audio) | Universal native hardware decode on iOS, macOS, Android, and all browsers |
| **Codec** | **AAC-LC** (`-c:a aac`) | High speech clarity at small file size |
| **Fast-Start** | **`-movflags +faststart`** | Moves `moov` atom to front so streaming starts in < 50 ms |
| **Channels** | **Mono (`-ac 1`)** | Halves bandwidth & storage for speech with zero quality loss |
| **Sample Rate** | **`24000 Hz`** (`-ar 24000`) | Optimal speech bandwidth; `44100 Hz` also works for studio voice |
| **Bitrate** | **`40 kbps`** (AI speech) or **`48–64 kbps`** (human studio) | Keeps a full Gospel ~50–100 MB |
| **Loudness** | **`-16 LUFS`**, True Peak **`-1.5 dBTP`**, `LRA 11` | Matches mobile/podcast loudness standard; prevents volume jumps between Greek & English |
| **Leading / Trailing Silence** | Trim dead air to **50–150 ms** | KoineVox inserts its own configurable inter-step pause (`400 / 650 / 1100 ms`) |

### Reference `ffmpeg` Mastering Command
```bash
ffmpeg -y -v error -i input_recording.wav \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11" \
  -c:a aac -b:a 40k -ac 1 -ar 24000 \
  -movflags +faststart \
  output_track.m4a
```

> **Important Edge Case (Pure Silence):** Never run `loudnorm` on an all-zero silence file—`ffmpeg loudnorm` emits `NaN` on digital silence and fails AAC encoding. For silent placeholder tracks (e.g., verses without English translation), omit `-af loudnorm`.

---

## 5. JSON Manifest & Catalog Schemas

### 5.1 Per-Book Audio Manifest (`v1/manifests/{BOOK}.{audioVersion}.json`)
```json
{
  "schemaVersion": 1,
  "book": "JHN",
  "audioVersion": "1.0.0",
  "items": {
    "JHN_01_01": {
      "grcErasmian": "audio/JHN/JHN_01_01_grc_erasmian.a1b2c3d4.m4a",
      "grcModern": "audio/JHN/JHN_01_01_grc_modern.e5f60718.m4a",
      "eng": "audio/JHN/JHN_01_01_eng.90ab12cd.m4a",
      "grcErasmianDur": 10.42,
      "grcModernDur": 9.85,
      "engDur": 8.15
    }
  }
}
```

- Keys in `items` must be sorted canonically and match `verses[i].code` in `{BOOK}.v1.json`.
- `grcErasmianDur`, `grcModernDur`, and `engDur` are durations in seconds (rounded to 2 decimals).

### 5.2 Global Catalog (`v1/catalog.json`)
```json
{
  "schemaVersion": 1,
  "catalogVersion": "1.0.0",
  "audioBaseUrl": "https://audio.koinevox.app/v1",
  "voices": {
    "grc_erasmian": {
      "id": "human-erasmian-v1",
      "label": "Koine (Near-Erasmian)",
      "speed": 1.0,
      "narrator": "Your Name / Model Name",
      "license": "CC BY 4.0"
    },
    "grc_modern": {
      "id": "human-modern-v1",
      "label": "Modern Greek",
      "speed": 1.0
    },
    "eng": {
      "id": "kokoro-am_adam",
      "label": "English (Adam)",
      "speed": 0.68
    }
  },
  "books": [
    {
      "book": "JHN",
      "audioVersion": "1.0.0",
      "manifestPath": "manifests/JHN.1.0.0.json",
      "packs": {
        "erasmian": {
          "path": "packs/JHN.erasmian.1.0.0.zip",
          "bytes": 62914560,
          "sha256": "0123456789abcdef..."
        },
        "modern": {
          "path": "packs/JHN.modern.1.0.0.zip",
          "bytes": 59876543,
          "sha256": "fedcba9876543210..."
        }
      },
      "verseCount": 866,
      "grcErasmianTotalSec": 7210.4,
      "grcModernTotalSec": 6890.1,
      "engTotalSec": 6120.8
    }
  ]
}
```

### 5.3 Offline `.zip` Packs (`v1/packs/{BOOK}.{mode}.{audioVersion}.zip`)
- Use **`ZIP_STORED`** (uncompressed archive—AAC `.m4a` is already compressed, so `ZIP_STORED` is faster to build and unpack on mobile).
- Archive contents:
  - `manifests/{BOOK}.{audioVersion}.json`
  - Every `audio/{BOOK}/...m4a` referenced by `grcErasmian` (for `erasmian` pack) or `grcModern` (for `modern` pack) **plus** every `eng` `.m4a`.

---

## 6. Common Contributor Scenarios (Human Voice & Custom AI)

### Scenario A: Human Narrator Recording Only ONE Greek Pronunciation
If you recorded a book in a single Greek pronunciation (for example, Reconstructed Koine or Modern Greek):
- Place your files named `{CODE}_grc_erasmian.wav` (or `.mp3`/`.flac`/`.m4a`).
- Our packaging helper (`package_custom_audio.py --mirror-single-greek`) will automatically point **both** `grcErasmian` and `grcModern` in the manifest to the same encoded `.m4a` file (zero duplicated storage!).

### Scenario B: Replacing Only Greek Audio (Reusing KoineVox's English Tracks)
- Point `--reuse-eng-manifest /path/to/existing/JHN.1.0.0.json` (or omit English files when using `package_custom_audio.py`), and it will keep existing English tracks or generate clean 0.4s silent placeholders if you are building a Greek-only database.

### Scenario C: Hosting Your Own Audio Database
1. Package your audio into a `v1/` directory using `package_custom_audio.py` (below).
2. Upload `v1/` to **Cloudflare R2** (zero egress fees), S3, GitHub Pages, or any static HTTPS server with CORS enabled (`Access-Control-Allow-Origin: *`, `Accept-Ranges: bytes`).
3. Build or run KoineVox pointing to your database:
   ```bash
   VITE_AUDIO_BASE_URL="https://audio.yourdomain.org/v1" npm run build
   ```
   Or for local macOS testing, place your `v1/` folder inside `KoineVox/dist-r2/v1/`.

---

## 7. One-Command Packaging Tool (`package_custom_audio.py`)

Contributors and AI agents do **not** need to hand-craft manifests, hashes, `ffmpeg` flags, or `.zip` packs. Place raw recordings (`.wav`, `.mp3`, `.flac`, `.ogg`, or `.m4a`) in a folder named:
- `{CODE}_grc_erasmian.<ext>` (or simply `{CODE}.<ext>` for single-track Greek)
- `{CODE}_grc_modern.<ext>` (optional)
- `{CODE}_eng.<ext>` (optional)

Then run:
```bash
python KoineVox/pipeline/package_custom_audio.py \
  --book JHN \
  --input-dir /path/to/my_recordings/JHN \
  --output-dir /path/to/my_audio_db/v1 \
  --bitrate 48k \
  --narrator "My Human Voice (Reconstructed Koine)" \
  --license "CC BY 4.0" \
  --mirror-single-greek
```

The script automatically:
1. Validates every recording against the canonical verse codes in `KoineVox/app/src/data/books/{BOOK}.v1.json`.
2. Normalizes loudness to `-16 LUFS` (`-1.5 dBTP`, `LRA 11`) and encodes mono AAC-LC `.m4a` (`+faststart`, `24000 Hz`).
3. Computes 8-char content hashes for immutable CDN caching.
4. Generates `manifests/{BOOK}.{version}.json`, builds both `ZIP_STORED` offline packs with SHA-256 checksums, and merges the book cleanly into `catalog.json`.
