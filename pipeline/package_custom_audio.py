#!/usr/bin/env python3
"""
KoineVox Custom Audio Database Packager (Human Voice or Third-Party AI TTS).

Converts a folder of verse audio files (.wav, .mp3, .flac, .ogg, .m4a) into a
fully compliant KoineVox v1 audio database:
  - Loudness-normalizes to -16 LUFS (-1.5 dBTP, LRA 11) and encodes mono AAC .m4a (+faststart)
  - Hashes each encoded .m4a (8-char SHA-256) for immutable CDN caching
  - Generates v1/manifests/{BOOK}.{version}.json
  - Builds v1/packs/{BOOK}.{erasmian|modern}.{version}.zip (ZIP_STORED)
  - Merges the book entry cleanly into v1/catalog.json

Expected input filenames inside --input-dir (any supported audio extension):
  - {CODE}_grc_erasmian.wav   (or {CODE}.wav when --mirror-single-greek is used)
  - {CODE}_grc_modern.wav     (optional if --mirror-single-greek is used)
  - {CODE}_eng.wav            (optional; falls back to 0.4s clean silence if omitted)

Example:
  python KoineVox/pipeline/package_custom_audio.py \
    --book JHN \
    --input-dir ./recordings/JHN \
    --output-dir ./my-r2/v1 \
    --bitrate 48k \
    --narrator "Dr. Example (Reconstructed Koine)" \
    --license "CC BY 4.0" \
    --mirror-single-greek
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import tempfile
import zipfile
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
BOOKS_DIR = BASE_DIR / "app" / "src" / "data" / "books"
AUDIO_EXTS = (".wav", ".flac", ".mp3", ".m4a", ".ogg", ".opus", ".aac")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return round(float(res.stdout.strip()), 2)


def encode_to_m4a(src: Path, dst: Path, bitrate: str, sample_rate: int, use_loudnorm: bool = True) -> float:
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(src)]
    if use_loudnorm:
        cmd += ["-af", "loudnorm=I=-16:TP=-1.5:LRA=11"]
    cmd += [
        "-c:a", "aac", "-b:a", bitrate, "-ac", "1", "-ar", str(sample_rate),
        "-movflags", "+faststart",
        str(dst),
    ]
    subprocess.run(cmd, check=True)
    return probe_duration(dst)


def make_silence_m4a(dst: Path, bitrate: str, sample_rate: int) -> float:
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "lavfi", "-i", f"anullsrc=r={sample_rate}:cl=mono",
        "-t", "0.4",
        "-c:a", "aac", "-b:a", bitrate, "-ac", "1", "-ar", str(sample_rate),
        "-movflags", "+faststart",
        str(dst),
    ]
    subprocess.run(cmd, check=True)
    return 0.4


def find_input_file(input_dir: Path, stem: str) -> Path | None:
    for ext in AUDIO_EXTS:
        p = input_dir / f"{stem}{ext}"
        if p.exists():
            return p
    return None


def build_pack(out_v1: Path, book: str, version: str, mode: str, manifest_path: Path, items: dict[str, dict]) -> dict:
    pack_rel = f"packs/{book}.{mode}.{version}.zip"
    pack_path = out_v1 / pack_rel
    pack_path.parent.mkdir(parents=True, exist_ok=True)
    grc_key = "grcErasmian" if mode == "erasmian" else "grcModern"

    seen: set[str] = set()
    with zipfile.ZipFile(pack_path, "w", compression=zipfile.ZIP_STORED) as zf:
        zf.write(manifest_path, arcname=f"manifests/{manifest_path.name}")
        for code in sorted(items.keys()):
            it = items[code]
            for rel in (it[grc_key], it["eng"]):
                if rel not in seen:
                    zf.write(out_v1 / rel, arcname=rel)
                    seen.add(rel)

    return {
        "path": pack_rel,
        "bytes": pack_path.stat().st_size,
        "sha256": sha256_file(pack_path),
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Package custom human or AI audio into a KoineVox v1 database.")
    ap.add_argument("--book", required=True, help="Canonical KoineVox book code (e.g. JHN, MAT, GEN).")
    ap.add_argument("--input-dir", required=True, type=Path, help="Folder containing verse audio files.")
    ap.add_argument("--output-dir", required=True, type=Path, help="Target v1/ output directory.")
    ap.add_argument("--audio-version", default="1.0.0", help="SemVer for this book audio release (default: 1.0.0).")
    ap.add_argument("--bitrate", default="48k", help="AAC bitrate (default: 48k; 40k for AI, 48k-64k for human).")
    ap.add_argument("--sample-rate", type=int, default=24000, help="Output sample rate Hz (default: 24000).")
    ap.add_argument("--mirror-single-greek", action="store_true", help="Map both Greek tracks to one file when only one Greek track is supplied.")
    ap.add_argument("--skip-loudnorm", action="store_true", help="Skip -16 LUFS normalization if audio is already mastered.")
    ap.add_argument("--narrator", default="Custom Contributor", help="Voice/narrator credit for catalog.json.")
    ap.add_argument("--license", default="CC BY 4.0", help="Audio license for catalog.json.")
    ap.add_argument("--audio-base-url", default="https://audio.koinevox.app/v1", help="Public base URL written into catalog.json.")
    args = ap.parse_args()

    book = args.book.upper()
    book_json = BOOKS_DIR / f"{book}.v1.json"
    if not book_json.exists():
        raise SystemExit(f"Unknown book code '{book}': {book_json} not found.")

    verses = json.loads(book_json.read_text(encoding="utf-8"))["verses"]
    out_v1: Path = args.output_dir
    out_audio = out_v1 / "audio" / book
    out_audio.mkdir(parents=True, exist_ok=True)

    items: dict[str, dict] = {}
    missing_grc: list[str] = []

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        silence_cache: tuple[str, float] | None = None

        for idx, v in enumerate(verses, 1):
            code = v["code"]
            f_eras = find_input_file(args.input_dir, f"{code}_grc_erasmian") or (
                find_input_file(args.input_dir, code) if args.mirror_single_greek else None
            )
            f_mod = find_input_file(args.input_dir, f"{code}_grc_modern")
            f_eng = find_input_file(args.input_dir, f"{code}_eng")

            if args.mirror_single_greek:
                if f_eras and not f_mod:
                    f_mod = f_eras
                elif f_mod and not f_eras:
                    f_eras = f_mod

            if not f_eras and not f_mod:
                missing_grc.append(code)
                continue

            def process_track(src: Path, suffix: str) -> tuple[str, float]:
                tmp_m4a = tmp / f"{code}_{suffix}.m4a"
                dur = encode_to_m4a(src, tmp_m4a, args.bitrate, args.sample_rate, use_loudnorm=not args.skip_loudnorm)
                h8 = sha256_file(tmp_m4a)[:8]
                rel = f"audio/{book}/{code}_{suffix}.{h8}.m4a"
                final_p = out_v1 / rel
                if not final_p.exists():
                    final_p.write_bytes(tmp_m4a.read_bytes())
                return rel, dur

            eras_rel, eras_dur = process_track(f_eras, "grc_erasmian")  # type: ignore[arg-type]
            if f_mod == f_eras:
                mod_rel, mod_dur = eras_rel, eras_dur
            else:
                mod_rel, mod_dur = process_track(f_mod, "grc_modern")  # type: ignore[arg-type]

            if f_eng:
                eng_rel, eng_dur = process_track(f_eng, "eng")
            else:
                if silence_cache is None:
                    sil_tmp = tmp / "silence.m4a"
                    sil_dur = make_silence_m4a(sil_tmp, args.bitrate, args.sample_rate)
                    h8 = sha256_file(sil_tmp)[:8]
                    sil_rel = f"audio/{book}/_silence.{h8}.m4a"
                    (out_v1 / sil_rel).write_bytes(sil_tmp.read_bytes())
                    silence_cache = (sil_rel, sil_dur)
                eng_rel, eng_dur = silence_cache

            items[code] = {
                "grcErasmian": eras_rel,
                "grcModern": mod_rel,
                "eng": eng_rel,
                "grcErasmianDur": eras_dur,
                "grcModernDur": mod_dur,
                "engDur": eng_dur,
            }
            if idx % 50 == 0 or idx == len(verses):
                print(f"[{idx}/{len(verses)}] packaged {code}", flush=True)

    if not items:
        raise SystemExit(f"No matching verse audio files found in {args.input_dir} for {book}.")

    sorted_items = {k: items[k] for k in sorted(items.keys())}
    manifest_dir = out_v1 / "manifests"
    manifest_dir.mkdir(parents=True, exist_ok=True)
    manifest_rel = f"manifests/{book}.{args.audio_version}.json"
    manifest_path = out_v1 / manifest_rel
    manifest_path.write_text(
        json.dumps(
            {
                "schemaVersion": 1,
                "book": book,
                "audioVersion": args.audio_version,
                "items": sorted_items,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    pack_eras = build_pack(out_v1, book, args.audio_version, "erasmian", manifest_path, sorted_items)
    pack_mod = build_pack(out_v1, book, args.audio_version, "modern", manifest_path, sorted_items)

    catalog_path = out_v1 / "catalog.json"
    existing_books: dict[str, dict] = {}
    if catalog_path.exists():
        for b in json.loads(catalog_path.read_text(encoding="utf-8")).get("books", []):
            if isinstance(b, dict) and b.get("book"):
                existing_books[b["book"]] = b

    existing_books[book] = {
        "book": book,
        "audioVersion": args.audio_version,
        "manifestPath": manifest_rel,
        "packs": {"erasmian": pack_eras, "modern": pack_mod},
        "verseCount": len(sorted_items),
        "grcErasmianTotalSec": round(sum(x["grcErasmianDur"] for x in sorted_items.values()), 1),
        "grcModernTotalSec": round(sum(x["grcModernDur"] for x in sorted_items.values()), 1),
        "engTotalSec": round(sum(x["engDur"] for x in sorted_items.values()), 1),
    }

    catalog = {
        "schemaVersion": 1,
        "catalogVersion": "1.0.0",
        "audioBaseUrl": args.audio_base_url,
        "voices": {
            "grc_erasmian": {"id": "custom-erasmian", "label": "Koine (Near-Erasmian)", "narrator": args.narrator, "license": args.license},
            "grc_modern": {"id": "custom-modern", "label": "Modern Greek", "narrator": args.narrator, "license": args.license},
            "eng": {"id": "custom-eng", "label": "English", "narrator": args.narrator, "license": args.license},
        },
        "books": list(existing_books.values()),
    }
    catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"\nPackaged {book}: {len(sorted_items)}/{len(verses)} verses ready.")
    if missing_grc:
        print(f"  Warning: {len(missing_grc)} verses had no Greek audio (first 5: {missing_grc[:5]})")
    print(f"  Manifest: {manifest_path}")
    print(f"  Catalog:  {catalog_path}")


if __name__ == "__main__":
    main()
