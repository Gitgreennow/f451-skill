#!/usr/bin/env python3
"""수집한 서비스의 대표 이미지를 카테고리별로 한 장에 모아 비교용 이미지로 만든다.

    python contact_sheet.py <출력폴더> [--per-gig 5] [--listing listing.json]

- <출력폴더>/gigs.csv 의 main_gallery(상단 갤러리)에서 서비스마다 앞 N장을 한 줄로 붙인다.
- --listing 을 주면 카테고리 목록의 랭킹 상위 썸네일(경쟁사)도 한 장 더 만든다.
  listing.json 은 [{cat_id, rank, gig_id, price, reviews, thumb, ad}, ...] 형식.
- 결과: <출력폴더>/sheets/top_<카테고리ID>.jpg, comp_<카테고리ID>.jpg
라벨은 한글 폰트가 없어도 읽히도록 숫자(서비스 ID·가격·리뷰 수)만 쓴다.
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import sys
from collections import defaultdict
from pathlib import Path

import requests
from PIL import Image, ImageDraw

CELL = 240
LABEL_H = 22
UA = {"User-Agent": "Mozilla/5.0", "Referer": "https://kmong.com/"}


def fetch(url: str, cache: Path) -> Image.Image | None:
    name = cache / (url.rstrip("/").split("/")[-1].split("?")[0] or "x")
    try:
        if not name.exists():
            r = requests.get(url, headers=UA, timeout=20)
            if r.status_code != 200:
                return None
            name.write_bytes(r.content)
        im = Image.open(io.BytesIO(name.read_bytes()))
        im.load()
        return im.convert("RGB")
    except Exception:
        return None


def tile(im: Image.Image | None) -> Image.Image:
    t = Image.new("RGB", (CELL, CELL), (235, 235, 235))
    if im is not None:
        im = im.copy()
        im.thumbnail((CELL, CELL))
        t.paste(im, ((CELL - im.width) // 2, (CELL - im.height) // 2))
    return t


def sheet(rows: list[tuple[str, list[Image.Image | None]]], cols: int) -> Image.Image:
    W = cols * CELL
    H = len(rows) * (CELL + LABEL_H)
    out = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(out)
    for i, (label, ims) in enumerate(rows):
        y = i * (CELL + LABEL_H)
        d.rectangle([0, y, W, y + LABEL_H], fill=(30, 30, 30))
        d.text((6, y + 5), label, fill="white")
        for j, im in enumerate(ims[:cols]):
            out.paste(tile(im), (j * CELL, y + LABEL_H))
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("out_dir")
    ap.add_argument("--per-gig", type=int, default=5)
    ap.add_argument("--listing")
    ap.add_argument("--comp", type=int, default=12, help="경쟁사 썸네일 수 (랭킹 순)")
    a = ap.parse_args()

    out = Path(a.out_dir)
    sheets = out / "sheets"
    cache = out / ".imgcache"
    sheets.mkdir(exist_ok=True)
    cache.mkdir(exist_ok=True)

    with (out / "gigs.csv").open(encoding="utf-8-sig") as f:
        gigs = list(csv.DictReader(f))
    listing = json.load(open(a.listing, encoding="utf-8")) if a.listing else []
    cat_of = {str(l["gig_id"]): l["cat_id"] for l in listing}

    by_cat = defaultdict(list)
    for g in gigs:
        by_cat[cat_of.get(g["gig_id"], g["sub_category"] or "etc")].append(g)

    for cat, gs in by_cat.items():
        rows = []
        for g in gs:
            items = (g.get("main_gallery") or "").split()
            ims = []
            for it in items[: a.per_gig]:
                kind, _, url = it.partition(":")
                ims.append(fetch(url, cache) if kind == "IMAGE" else None)
            if not ims and g.get("main_image"):
                ims = [fetch(g["main_image"], cache)]
            label = (f"gig {g['gig_id']} | from {int(float(g['price_from'] or 0)):,} KRW | "
                     f"reviews {g['review_count'] or 0} | gallery {g.get('main_gallery_count') or 0}")
            rows.append((label, ims))
        sheet(rows, a.per_gig).save(sheets / f"top_{cat}.jpg", quality=85)
        print(f"top_{cat}.jpg", file=sys.stderr)

    comp = defaultdict(list)
    for l in listing:
        comp[l["cat_id"]].append(l)
    for cat, ls in comp.items():
        ls = sorted(ls, key=lambda l: l["rank"])[: a.comp]
        per_row = 6
        rows = []
        for i in range(0, len(ls), per_row):
            chunk = ls[i:i + per_row]
            label = "  ".join(f"#{l['rank']} {l['ad'] or '-'} {int(l['price'] or 0) // 1000}k r{l['reviews']}" for l in chunk)
            rows.append((label, [fetch(l["thumb"], cache) if l.get("thumb") else None for l in chunk]))
        sheet(rows, per_row).save(sheets / f"comp_{cat}.jpg", quality=85)
        print(f"comp_{cat}.jpg", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
