"""KoineVox Phase 1 Audio Pipeline: 3-track synthesis + loudnorm + AAC .m4a + R2 packs.

Generates content-hashed immutable .m4a files for every verse in a compiled book JSON:
- grc_erasmian: Piper el_GR-rapunzelina-medium (V2 Near-Erasmian + syntactic phrasing)
- grc_modern:   Piper el_GR-rapunzelina-medium (Monotonic Modern Greek + syntactic phrasing)
- eng:          Kokoro am_adam (reuses existing WAVs from TTS/john1_study/audio/ when present)

All tracks are loudness-normalized to -16 LUFS and encoded to AAC 40 kbps (.m4a) via ffmpeg.
Also builds per-book versioned manifests, per-pronunciation offline .zip packs, and catalog.json.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import tempfile
import time
import wave
import zipfile
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import numpy as np
import soundfile as sf

from erasmian_v2 import greek_to_near_erasmian
from greek_phrasing import phrase_greek_commas
from modern_greek import greek_to_modern_monotonic

BASE_DIR = Path(__file__).resolve().parent.parent
BOOKS_DIR = BASE_DIR / "content" / "v1" / "books"
OVERRIDES_FILE = BASE_DIR / "content" / "v1" / "overrides.json"
DIST_V1 = BASE_DIR / "dist-r2" / "v1"
AUDIO_ROOT = DIST_V1 / "audio"
MANIFESTS_DIR = DIST_V1 / "manifests"
PACKS_DIR = DIST_V1 / "packs"

# Reuse existing models and English WAVs from TTS/
TTS_DIR = BASE_DIR.parent / "TTS"
PIPER_EL_MODEL = TTS_DIR / "models" / "el_GR-rapunzelina-medium.onnx"
KOKORO_MODEL = TTS_DIR / "models" / "kokoro-v1.0.onnx"
KOKORO_VOICES = TTS_DIR / "models" / "voices-v1.0.bin"
EXISTING_ENG_WAV_DIR = TTS_DIR / "john1_study" / "audio"

PIPELINE_REV = "v1.0.0"
GRC_LENGTH_SCALE = 1.65
ENG_SPEED = 0.68
AAC_BITRATE = "40k"

_PIPER = None
_PIPER_CFG = None
_KOKORO = None


def _init_worker() -> None:
    global _PIPER, _PIPER_CFG, _KOKORO
    os.environ["OMP_NUM_THREADS"] = "2"
    os.environ["ORT_NUM_THREADS"] = "2"
    from piper_tts import PiperVoice, SynthesisConfig

    _PIPER = PiperVoice.load(str(PIPER_EL_MODEL))
    _PIPER_CFG = SynthesisConfig(length_scale=GRC_LENGTH_SCALE)
    _KOKORO = None  # Lazy-loaded only if an English WAV isn't already on disk


def _get_kokoro():
    global _KOKORO
    if _KOKORO is None:
        from kokoro_onnx import Kokoro

        _KOKORO = Kokoro(str(KOKORO_MODEL), str(KOKORO_VOICES))
    return _KOKORO


def _hash8(payload: str) -> str:
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:8]


def _synth_piper_text(text: str, period_ms: int = 450) -> tuple[np.ndarray, int]:
    clean = text.replace("(", "").replace(")", "")
    sr = _PIPER.config.sample_rate
    pause_samples = int(sr * period_ms / 1000.0)

    raw_sents = [s.strip() for s in re.findall(r"[^.?!]+[.?!]?", clean) if any(ch.isalpha() for ch in s)]
    merged: list[str] = []
    for s in raw_sents:
        if merged and (len(s.split()) <= 4 or len(merged[-1].split()) <= 4):
            merged[-1] = merged[-1].rstrip(".?!") + ", " + s
        else:
            merged.append(s)
    sents = [re.sub(r"\?$", ".", s) if len(s.split()) <= 4 else s for s in merged]

    chunks: list[np.ndarray] = []
    for idx, sent in enumerate(sents):
        sent_parts: list[np.ndarray] = []
        for ph_list in _PIPER.phonemize(sent):
            ph_clean = [
                ph for k, ph in enumerate(ph_list)
                if not (ph == "ʲ" and k + 1 < len(ph_list) and ph_list[k + 1] == " ")
            ]
            if not ph_clean:
                continue
            ids = _PIPER.phonemes_to_ids(ph_clean)
            a = _PIPER.phoneme_ids_to_audio(ids, syn_config=_PIPER_CFG)
            sent_parts.append(np.clip(a * 32767.0, -32768, 32767).astype(np.int16))
        if not sent_parts:
            continue
        chunks.append(np.concatenate(sent_parts))
        if idx < len(sents) - 1 and pause_samples > 0 and sent[-1] in ".?!":
            chunks.append(np.zeros(pause_samples, dtype=np.int16))

    full = np.concatenate(chunks) if chunks else np.zeros(0, dtype=np.int16)
    return full, sr


def _encode_wav_to_m4a(wav_path: Path, m4a_path: Path, use_loudnorm: bool = True) -> float:
    """Normalize loudness (-16 LUFS) and encode mono AAC .m4a via ffmpeg; returns duration in sec."""
    m4a_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(wav_path)]
    if use_loudnorm:
        cmd += ["-af", "loudnorm=I=-16:TP=-1.5:LRA=11"]
    cmd += [
        "-c:a", "aac", "-b:a", AAC_BITRATE, "-ac", "1", "-ar", "24000",
        "-movflags", "+faststart",
        str(m4a_path),
    ]
    subprocess.run(cmd, check=True)
    # Read duration quickly from input wav (identical duration to output)
    return sf.info(str(wav_path)).duration


def _probe_m4a_duration(m4a_path: Path) -> float:
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(m4a_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(res.stdout.strip())


def _ensure_terminal_punct(text: str) -> str:
    """Ensure every Greek utterance ends with terminal punctuation so Piper VITS never hallucinates a parasitic tail."""
    s = text.strip()
    if s and s[-1] not in ".,;?!:":
        return s + "."
    return s


# Phonetic spelling safeguards for Piper el_GR-rapunzelina-medium:
# 1. Word-final -δ (Hebrew names like Δαυίδ, Γαλαάδ, Ἀρφαξάδ) never occurs natively
#    in Modern Greek and causes Piper to hallucinate a 1-2.5s parasitic drone before
#    punctuation. Rewriting word-final δ -> ντ preserves the /d/ stop cleanly.
_FINAL_DELTA_RE = re.compile(r"([α-ωάέήίόύώϊϋΐΰ]{2,})δ(?=$|[\s,.;:?!])")

# 2. English verb "lives" (3rd sg present of "to live") vs noun "lives" (plural of "life").
#    Kokoro-82M defaults to /lˈaɪvz/; respelling verb contexts as "livs" yields /lˈɪvz/.
_ENG_VERB_LIVES_RE = re.compile(
    r"\b(he|she|it|who|whoever|son|child|daughter|father|mother|husband|wife|man|woman|soul|spirit|christ|god|lord|king|servant|that|one)\s+lives\b",
    re.IGNORECASE,
)


def _apply_greek_phonetic_rules(text: str) -> str:
    """Apply saved anti-hallucination phonetic spelling rules for Piper Greek TTS."""
    s = _FINAL_DELTA_RE.sub(r"\1ντ", text)
    return _ensure_terminal_punct(s)


def _clean_eng_for_tts(text: str) -> str:
    """Sanitize English Bible text for Kokoro TTS (strip leaked OSIS footnote fragments, fix spacing & verb 'lives')."""
    s = text.strip()
    if not s:
        return ""
    # Strip leaked inline OSIS footnote artifacts like `" (Elohim).`
    s = re.sub(r'"\s*\([^)]+\)\.?', "", s)
    # Fix spaces before punctuation and inside quotes
    s = re.sub(r"\s+([,.;:?!])", r"\1", s)
    s = re.sub(r'"\s+', '"', s)
    s = re.sub(r'\s+"', '"', s)
    s = re.sub(r"[ \t]{2,}", " ", s).strip()
    # Fix verb "lives" -> "livs" for Kokoro pronunciation
    s = _ENG_VERB_LIVES_RE.sub(lambda m: f"{m.group(1)} livs", s)
    return s


def _quick_audit_pcm(audio_i16: np.ndarray, sr: int) -> tuple[int, list[str]]:
    """Calibrated inline acoustic check on freshly synthesized int16 PCM (< 2ms).

    Returns (score, reasons) using the exact thresholds calibrated from the 6/400 NT review.
    """
    if len(audio_i16) < int(sr * 0.15):
        return 100, ["empty_or_truncated_audio"]
    y = audio_i16.astype(np.float32) / 32768.0
    # Normalize peak roughly to match -16 LUFS scale (target RMS ~0.16)
    cur_rms = float(np.sqrt(np.mean(y ** 2)) + 1e-9)
    if cur_rms > 1e-4:
        y = np.clip(y * (0.16 / cur_rms), -1.0, 1.0)

    step = int(sr * 0.10)
    n_frames = max(1, len(y) // step)
    rms = np.array([
        float(np.sqrt(np.mean(y[i * step : (i + 1) * step] ** 2)) + 1e-9)
        for i in range(n_frames)
    ])

    speech_idx = np.where(rms >= 0.08)[0]
    last_speech = int(speech_idx[-1]) if len(speech_idx) else 0
    tail_frames = rms[last_speech + 1 :] if last_speech + 1 < len(rms) else np.array([])
    tail_hum_sec = float(np.sum((tail_frames >= 0.012) & (tail_frames <= 0.075))) * 0.10

    # Longest sustained mid-clip drone run (low-level 0.012..0.065 without speech peaks)
    mid_hum_mask = (rms >= 0.012) & (rms <= 0.065)
    max_mid_drone_sec = 0.0
    run = 0
    for val in mid_hum_mask:
        if val:
            run += 1
            if run * 0.10 > max_mid_drone_sec:
                max_mid_drone_sec = run * 0.10
        else:
            run = 0

    # Post-silence low-level tail hum with NO full speech peak after the gap
    silent_idx = np.where(rms < 0.008)[0]
    post_sil_tail_hum_sec = 0.0
    if len(silent_idx):
        for s_idx in silent_idx:
            if s_idx > 2 and s_idx < n_frames - 2:
                after = rms[s_idx + 1 :]
                if len(after) and np.max(after) < 0.12:
                    hum_cnt = float(np.sum((after >= 0.012) & (after <= 0.075))) * 0.10
                    if hum_cnt > post_sil_tail_hum_sec:
                        post_sil_tail_hum_sec = hum_cnt

    score = 0
    reasons: list[str] = []
    if tail_hum_sec >= 1.1:
        score += 65
        reasons.append(f"trailing_hum ({tail_hum_sec:.1f}s)")
    elif tail_hum_sec >= 0.8:
        score += 35
        reasons.append(f"moderate_tail_hum ({tail_hum_sec:.1f}s)")
    if post_sil_tail_hum_sec >= 0.4:
        score += 45
        reasons.append(f"post_silence_tail_hum ({post_sil_tail_hum_sec:.1f}s)")
    if max_mid_drone_sec >= 1.1:
        score += 45
        reasons.append(f"sustained_mid_drone ({max_mid_drone_sec:.1f}s)")
    return score, reasons


def _synth_piper_audited(text: str, period_ms: int = 450) -> tuple[np.ndarray, int, int, list[str], bool]:
    """Synthesize Greek text with Piper and immediately audit the PCM; auto-retry once if parasitic."""
    audio, sr = _synth_piper_text(text, period_ms=period_ms)
    score, reasons = _quick_audit_pcm(audio, sr)
    repaired = False
    if score >= 35:
        # Fallback: soften internal sentence breaks into commas so Piper resets cleanly
        fallback = re.sub(r"[.?](?=\s+\S)", ",", text).strip()
        fallback = _ensure_terminal_punct(fallback)
        if fallback != text:
            audio2, sr2 = _synth_piper_text(fallback, period_ms=period_ms)
            score2, reasons2 = _quick_audit_pcm(audio2, sr2)
            if score2 < score:
                audio, sr, score, reasons = audio2, sr2, score2, reasons2
                repaired = True
    return audio, sr, score, reasons, repaired


def _process_verse(task: tuple[str, str, str, str, dict]) -> dict:
    book, code, raw_grc, eng, override = task
    book_audio_dir = AUDIO_ROOT / book

    phrased = override.get("phrased") or phrase_greek_commas(raw_grc)
    erasmian_text = _apply_greek_phonetic_rules(override.get("erasmian") or greek_to_near_erasmian(phrased))
    modern_text = _apply_greek_phonetic_rules(override.get("modern") or greek_to_modern_monotonic(phrased))
    eng_text = override.get("eng") or _clean_eng_for_tts(eng)

    h_eras = _hash8(f"{PIPELINE_REV}|erasmian|{GRC_LENGTH_SCALE}|{AAC_BITRATE}|{erasmian_text}")
    h_mod = _hash8(f"{PIPELINE_REV}|modern|{GRC_LENGTH_SCALE}|{AAC_BITRATE}|{modern_text}")
    h_eng = _hash8(f"{PIPELINE_REV}|eng|am_adam|{ENG_SPEED}|{AAC_BITRATE}|{eng_text}")

    eras_rel = f"audio/{book}/{code}_grc_erasmian.{h_eras}.m4a"
    mod_rel = f"audio/{book}/{code}_grc_modern.{h_mod}.m4a"
    eng_rel = f"audio/{book}/{code}_eng.{h_eng}.m4a"

    eras_path = DIST_V1 / eras_rel
    mod_path = DIST_V1 / mod_rel
    eng_path = DIST_V1 / eng_rel

    audit_notes: list[dict] = []

    tmp_root = BASE_DIR / ".tmp"
    tmp_root.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=tmp_root) as tmpdir:
        tmp = Path(tmpdir)

        # 1. Near-Erasmian Greek (with immediate inline acoustic audit)
        if eras_path.exists() and eras_path.stat().st_size > 500:
            eras_dur = _probe_m4a_duration(eras_path)
        else:
            audio, sr, score, reasons, repaired = _synth_piper_audited(erasmian_text, period_ms=450)
            if score >= 35 or repaired:
                audit_notes.append({"code": code, "track": "grcErasmian", "score": score, "reasons": reasons, "repaired": repaired, "path": eras_rel})
            wav_tmp = tmp / "eras.wav"
            with wave.open(str(wav_tmp), "wb") as wf:
                wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
                wf.writeframes(audio.tobytes())
            eras_dur = _encode_wav_to_m4a(wav_tmp, eras_path)

        # 2. Modern Greek (with immediate inline acoustic audit)
        if mod_path.exists() and mod_path.stat().st_size > 500:
            mod_dur = _probe_m4a_duration(mod_path)
        else:
            audio, sr, score, reasons, repaired = _synth_piper_audited(modern_text, period_ms=450)
            if score >= 35 or repaired:
                audit_notes.append({"code": code, "track": "grcModern", "score": score, "reasons": reasons, "repaired": repaired, "path": mod_rel})
            wav_tmp = tmp / "mod.wav"
            with wave.open(str(wav_tmp), "wb") as wf:
                wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
                wf.writeframes(audio.tobytes())
            mod_dur = _encode_wav_to_m4a(wav_tmp, mod_path)

        # 3. English (reuse pre-existing WAV from TTS/john1_study/audio/ unless overridden)
        if eng_path.exists() and eng_path.stat().st_size > 500:
            eng_dur = _probe_m4a_duration(eng_path)
        elif not eng_text:
            # Generate 0.4s clean silence (without loudnorm, which produces NaN on all-zero PCM)
            wav_tmp = tmp / "eng.wav"
            sf.write(str(wav_tmp), np.zeros(int(24000 * 0.4), dtype=np.float32), 24000)
            eng_dur = _encode_wav_to_m4a(wav_tmp, eng_path, use_loudnorm=False)
        else:
            existing_wav = EXISTING_ENG_WAV_DIR / f"{code}_eng.wav"
            if not override.get("eng") and existing_wav.exists() and existing_wav.stat().st_size > 1000:
                eng_dur = _encode_wav_to_m4a(existing_wav, eng_path)
            else:
                kokoro = _get_kokoro()
                samples, sr = kokoro.create(eng_text, voice="am_adam", speed=ENG_SPEED, lang="en-us")
                wav_tmp = tmp / "eng.wav"
                sf.write(str(wav_tmp), samples, sr)
                eng_dur = _encode_wav_to_m4a(wav_tmp, eng_path)

    return {
        "code": code,
        "grcErasmian": eras_rel,
        "grcModern": mod_rel,
        "eng": eng_rel,
        "grcErasmianDur": round(eras_dur, 2),
        "grcModernDur": round(mod_dur, 2),
        "engDur": round(eng_dur, 2),
        "auditNotes": audit_notes,
    }


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _build_offline_pack(book: str, version: str, mode: str, manifest_path: Path, items: dict[str, dict]) -> dict:
    pack_rel = f"packs/{book}.{mode}.{version}.zip"
    pack_path = DIST_V1 / pack_rel
    pack_path.parent.mkdir(parents=True, exist_ok=True)
    grc_key = "grcErasmian" if mode == "erasmian" else "grcModern"

    with zipfile.ZipFile(pack_path, "w", compression=zipfile.ZIP_STORED) as zf:
        zf.write(manifest_path, arcname=f"manifests/{manifest_path.name}")
        for code in sorted(items.keys()):
            it = items[code]
            zf.write(DIST_V1 / it[grc_key], arcname=it[grc_key])
            zf.write(DIST_V1 / it["eng"], arcname=it["eng"])

    return {
        "path": pack_rel,
        "bytes": pack_path.stat().st_size,
        "sha256": _sha256_file(pack_path),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Build 3-track M4A audio & R2 packs for a KoineVox book.")
    parser.add_argument("--book", default="JHN", help="Book code (default: JHN).")
    parser.add_argument("--audio-version", default="1.0.0", help="SemVer for this book audio release.")
    parser.add_argument("-w", "--workers", type=int, default=4, help="Parallel worker processes (default: 4).")
    args = parser.parse_args()

    book_json = BOOKS_DIR / f"{args.book}.v1.json"
    book_data = json.loads(book_json.read_text(encoding="utf-8"))
    overrides = json.loads(OVERRIDES_FILE.read_text(encoding="utf-8")).get("overrides", {})

    tasks = [
        (args.book, v["code"], v["grc"], v["eng"], overrides.get(v["code"], {}))
        for v in book_data["verses"]
    ]
    total = len(tasks)
    print(f"Building {args.book} ({total} verses x 3 tracks = {total*3} M4A files) with {args.workers} workers...")

    t0 = time.time()
    items: dict[str, dict] = {}
    all_audit_notes: list[dict] = []
    done = 0

    with ProcessPoolExecutor(max_workers=args.workers, initializer=_init_worker) as pool:
        futures = [pool.submit(_process_verse, t) for t in tasks]
        for fut in as_completed(futures):
            res = fut.result()
            code = res.pop("code")
            notes = res.pop("auditNotes", [])
            if notes:
                all_audit_notes.extend(notes)
            items[code] = res
            done += 1
            if done % 50 == 0 or done == total:
                elapsed = time.time() - t0
                print(f"[{done:3d}/{total}] {code} ({elapsed:.0f}s elapsed)", flush=True)

    # Sort manifest items canonically
    sorted_items = {k: items[k] for k in sorted(items.keys())}
    MANIFESTS_DIR.mkdir(parents=True, exist_ok=True)
    manifest_rel = f"manifests/{args.book}.{args.audio_version}.json"
    manifest_path = DIST_V1 / manifest_rel
    manifest_obj = {
        "schemaVersion": 1,
        "book": args.book,
        "audioVersion": args.audio_version,
        "items": sorted_items,
    }
    manifest_path.write_text(json.dumps(manifest_obj, ensure_ascii=False, indent=2), encoding="utf-8")

    print("Building offline .zip packs...")
    pack_eras = _build_offline_pack(args.book, args.audio_version, "erasmian", manifest_path, sorted_items)
    pack_mod = _build_offline_pack(args.book, args.audio_version, "modern", manifest_path, sorted_items)

    catalog_path = DIST_V1 / "catalog.json"
    existing_books: dict[str, dict] = {}
    if catalog_path.exists():
        try:
            old_cat = json.loads(catalog_path.read_text(encoding="utf-8"))
            for b in old_cat.get("books", []):
                if isinstance(b, dict) and b.get("book"):
                    existing_books[b["book"]] = b
        except Exception:
            pass

    existing_books[args.book] = {
        "book": args.book,
        "audioVersion": args.audio_version,
        "manifestPath": manifest_rel,
        "packs": {
            "erasmian": pack_eras,
            "modern": pack_mod,
        },
        "verseCount": len(sorted_items),
        "grcErasmianTotalSec": round(sum(x["grcErasmianDur"] for x in sorted_items.values()), 1),
        "grcModernTotalSec": round(sum(x["grcModernDur"] for x in sorted_items.values()), 1),
        "engTotalSec": round(sum(x["engDur"] for x in sorted_items.values()), 1),
    }

    catalog = {
        "schemaVersion": 1,
        "catalogVersion": "1.0.0",
        "audioBaseUrl": "https://audio.koinevox.app/v1",
        "voices": {
            "grc_erasmian": {"id": "el_GR-rapunzelina-medium", "label": "Koine (Near-Erasmian)", "speed": 0.6},
            "grc_modern": {"id": "el_GR-rapunzelina-medium", "label": "Modern Greek", "speed": 0.6},
            "eng": {"id": "kokoro-am_adam", "label": "English (Adam)", "speed": 0.68},
        },
        "books": list(existing_books.values()),
    }
    catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")

    # Write per-book inline acoustic audit log
    audit_dir = BASE_DIR / "audit"
    audit_dir.mkdir(parents=True, exist_ok=True)
    repaired_cnt = sum(1 for n in all_audit_notes if n.get("repaired"))
    residual = [n for n in all_audit_notes if n.get("score", 0) >= 35]
    inline_audit_path = audit_dir / f"{args.book}_inline_audit.json"
    inline_audit_path.write_text(
        json.dumps(
            {
                "book": args.book,
                "verses": len(sorted_items),
                "autoRepaired": repaired_cnt,
                "residualFlaggedCount": len(residual),
                "residualFlagged": residual,
                "allEvents": all_audit_notes,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    elapsed = time.time() - t0
    print(f"\nPhase 1 complete in {elapsed/60:.1f} min!")
    print(f"  Manifest:       {manifest_path}")
    print(f"  Erasmian pack:  {pack_eras['path']} ({pack_eras['bytes']/(1024*1024):.1f} MB)")
    print(f"  Modern pack:    {pack_mod['path']} ({pack_mod['bytes']/(1024*1024):.1f} MB)")
    print(f"  Catalog:        {catalog_path}")
    print(f"  Inline Audit:   {inline_audit_path} (auto-repaired: {repaired_cnt}, residual flagged: {len(residual)})")


if __name__ == "__main__":
    main()
