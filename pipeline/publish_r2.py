"""Sync KoineVox dist-r2/v1/ to Cloudflare R2 with optimal Cache-Control headers.

Requires rclone or aws CLI configured with your Cloudflare R2 credentials.
Usage:
  export R2_BUCKET=koinevox-audio
  export R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
  python pipeline/publish_r2.py --dry-run
"""

from __future__ import annotations

import argparse
import os
import subprocess
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DIST_V1 = BASE_DIR / "dist-r2" / "v1"


def run(cmd: list[str], dry_run: bool) -> None:
    print("+", " ".join(cmd))
    if not dry_run:
        subprocess.run(cmd, check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Upload KoineVox v1 audio, manifests & packs to Cloudflare R2.")
    parser.add_argument("--bucket", default=os.environ.get("R2_BUCKET", "koinevox-audio"))
    parser.add_argument("--endpoint", default=os.environ.get("R2_ENDPOINT", ""))
    parser.add_argument("--dry-run", action="store_true", help="Print commands without uploading.")
    args = parser.parse_args()

    if not args.endpoint and not args.dry_run:
        raise SystemExit("Set R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com (or pass --endpoint).")

    ep = ["--endpoint-url", args.endpoint or "https://<ACCOUNT_ID>.r2.cloudflarestorage.com"]

    # 1. Immutable content-hashed audio, versioned manifests, and offline packs (1-year CDN cache)
    for sub in ("audio", "manifests", "packs"):
        run(
            [
                "aws", "s3", "sync",
                str(DIST_V1 / sub),
                f"s3://{args.bucket}/v1/{sub}",
                *ep,
                "--cache-control", "public, max-age=31536000, immutable",
            ],
            dry_run=args.dry_run,
        )

    # 2. Entrypoint catalog.json (short 5-minute TTL so new book releases appear quickly)
    run(
        [
            "aws", "s3", "cp",
            str(DIST_V1 / "catalog.json"),
            f"s3://{args.bucket}/v1/catalog.json",
            *ep,
            "--cache-control", "public, max-age=300",
            "--content-type", "application/json",
        ],
        dry_run=args.dry_run,
    )


if __name__ == "__main__":
    main()
