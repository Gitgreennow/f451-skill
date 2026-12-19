#!/usr/bin/env python3
"""크몽(kmong.com) 서비스 상세 + 리뷰 크롤러.

서비스(gig) 상세 정보, 패키지 가격, 리뷰를 수집해 CSV 3개로 저장한다.

    gigs.csv      서비스 1개당 1행 (제목, 카테고리, 평점, 판매자, 설명 등)
    packages.csv  서비스의 패키지(STANDARD/DELUXE/PREMIUM)당 1행
    reviews.csv   리뷰 1개당 1행 (판매자 답글 포함)

사용 예:
    python kmong_crawler.py --gig 115465
    python kmong_crawler.py --gig https://kmong.com/gig/115465 --gig 199593
    python kmong_crawler.py --category 614 --max-gigs 30
    python kmong_crawler.py --gig-file gig_ids.txt --max-review-pages 3
"""

from __future__ import annotations

import argparse
import csv
import html
import json
import random
import re
import sys
import time
from datetime import datetime
from pathlib import Path

import requests

WEB = "https://kmong.com"
API = "https://api.kmong.com"
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0 Safari/537.36"
)

GIG_FIELDS = [
    "gig_id", "url", "title", "root_category", "sub_category", "third_category",
    "price_from", "rating_avg", "review_count",
    "score_satisfaction", "score_manner", "score_response_time",
    "seller_id", "seller_name", "seller_level", "seller_avg_response_time",
    "seller_sold_order_count", "seller_satisfaction_point", "seller_description",
    "first_approved_at", "latest_approved_at", "metadata", "description",
    "main_image", "crawled_at",
]
PACKAGE_FIELDS = [
    "gig_id", "package_type", "title", "price", "days", "revisions",
    "description", "upgrade_options",
]
REVIEW_FIELDS = [
    "gig_id", "review_id", "nickname", "score", "comment", "created_at",
    "is_biz_user", "is_reorder", "order_price", "order_days",
    "order_title", "seller_reply", "seller_reply_at",
]


class Client:
    """요청 간 지연과 재시도를 처리하는 HTTP 클라이언트."""

    def __init__(self, delay: float = 1.0, retries: int = 3, timeout: float = 20):
        self.delay = delay
        self.retries = retries
        self.timeout = timeout
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": USER_AGENT,
            "Accept-Language": "ko-KR,ko;q=0.9",
            "Referer": WEB + "/",
        })
        self._last = 0.0

    def get(self, url: str, **params) -> requests.Response | None:
        for attempt in range(self.retries + 1):
            wait = self.delay - (time.monotonic() - self._last)
            if wait > 0:
                time.sleep(wait + random.uniform(0, self.delay * 0.3))
            self._last = time.monotonic()
            try:
                r = self.session.get(url, params=params or None, timeout=self.timeout)
            except requests.RequestException as e:
                log(f"  ! 요청 실패 ({e.__class__.__name__}) {url}")
            else:
                if r.status_code == 200:
                    return r
                if r.status_code == 404:
                    return None
                log(f"  ! HTTP {r.status_code} {url}")
                if r.status_code not in (429, 500, 502, 503, 504):
                    return None
            time.sleep(2 ** attempt * 2)
        return None

    def get_json(self, url: str, **params) -> dict | None:
        r = self.get(url, **params)
        if r is None:
            return None
        try:
            return r.json()
        except ValueError:
            return None


def log(msg: str) -> None:
    print(msg, file=sys.stderr, flush=True)


# ---------------------------------------------------------------------------
# 상세 페이지 파싱
# ---------------------------------------------------------------------------

def html_to_text(s: str | None) -> str:
    if not s:
        return ""
    s = re.sub(r"(?i)<br\s*/?>", "\n", s)
    s = re.sub(r"(?i)</(p|div|li|h[1-6])>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    s = html.unescape(s)
    s = re.sub(r"[ \t\u00a0]+", " ", s)
    s = re.sub(r"\n\s*\n+", "\n", s)
    return s.strip()


def extract_rsc_payload(page: str) -> str:
    """Next.js가 페이지에 심어둔 RSC(서버 컴포넌트) 데이터를 하나의 문자열로 합친다."""
    parts = []
    for m in re.finditer(r"self\.__next_f\.push\((\[.*?\])\)</script>", page, re.S):
        try:
            arr = json.loads(m.group(1))
        except ValueError:
            continue
        if len(arr) >= 2 and isinstance(arr[1], str):
            parts.append(arr[1])
    return "".join(parts)


def resolve_text_ref(payload_bytes: bytes, value):
    """RSC는 긴 텍스트를 "$63" 같은 참조로 빼둔다. 그 원문을 찾아 돌려준다."""
    if not (isinstance(value, str) and re.fullmatch(r"\$[0-9a-f]+", value)):
        return value
    ref = value[1:].encode()
    m = re.search(rb"(?:^|\n)" + ref + rb":T([0-9a-f]+),", payload_bytes)
    if not m:
        return ""
    length = int(m.group(1), 16)
    start = m.end()
    return payload_bytes[start:start + length].decode("utf-8", "replace")


def extract_gig_object(payload: str) -> dict | None:
    i = payload.find('{"COMMON":')
    if i < 0:
        return None
    try:
        obj, _ = json.JSONDecoder().raw_decode(payload, i)
        return obj
    except ValueError:
        return None


def extract_json_ld_product(page: str) -> dict:
    m = re.search(
        r'<script id="product" type="application/ld\+json"[^>]*>(.*?)</script>', page, re.S
    )
    if not m:
        return {}
    try:
        return json.loads(m.group(1))
    except ValueError:
        return {}


def blocks(gig_obj: dict):
    for section in ("TOP", "LEFT", "RIGHT", "BOTTOM"):
        for b in gig_obj.get(section) or []:
            if isinstance(b, dict):
                yield b


def parse_gig(gig_id: int, page: str) -> tuple[dict, list[dict]]:
    payload = extract_rsc_payload(page)
    payload_bytes = payload.encode("utf-8")
    obj = extract_gig_object(payload) or {}
    common = obj.get("COMMON") or {}
    user = common.get("user") or {}
    cat = common.get("category") or {}
    approval = common.get("approvalInfo") or {}

    descriptions, metadata, packages = [], [], []
    for b in blocks(obj):
        t = b.get("design_type")
        if t in ("TEXT_HTML", "TEXT_ACCORDION"):
            text = html_to_text(resolve_text_ref(payload_bytes, b.get("description")))
            if text:
                descriptions.append(f"[{b.get('title') or ''}]\n{text}")
        elif t == "METADATA":
            for m in b.get("metadata") or []:
                metadata.append(f"{m.get('title')}: {', '.join(m.get('meta') or [])}")
        elif t == "PACKAGE_PANEL":
            packages = b.get("packages") or []

    ld = extract_json_ld_product(page)
    title = common.get("title") or re.sub(r" - 크몽$", "", ld.get("name", ""))

    gig = {
        "gig_id": gig_id,
        "url": f"{WEB}/gig/{gig_id}",
        "title": title,
        "root_category": (cat.get("root_category") or {}).get("name", ""),
        "sub_category": (cat.get("sub_category") or {}).get("name", ""),
        "third_category": (cat.get("third_category") or {}).get("name", ""),
        "price_from": common.get("price") or (ld.get("offers") or {}).get("lowPrice", ""),
        "seller_id": user.get("USERID", ""),
        "seller_name": user.get("username", ""),
        "seller_level": user.get("rating", ""),
        "seller_avg_response_time": user.get("avg_response_time", ""),
        "seller_sold_order_count": user.get("sold_order_count", ""),
        "seller_satisfaction_point": user.get("satisfaction_point", ""),
        "seller_description": user.get("seller_description", ""),
        "first_approved_at": approval.get("firstApprovedDateTime", ""),
        "latest_approved_at": approval.get("latestApprovedDateTime", ""),
        "metadata": " | ".join(metadata),
        "description": "\n\n".join(descriptions),
        "main_image": common.get("main_image") or ld.get("image", ""),
    }

    pkg_rows = []
    for p in packages:
        attrs = {a.get("type"): a.get("value") for a in p.get("attributes") or []}
        upgrades = [u.get("title") for u in p.get("upgrade_options") or [] if u.get("value")]
        pkg_rows.append({
            "gig_id": gig_id,
            "package_type": p.get("type", ""),
            "title": p.get("title", ""),
            "price": p.get("price", ""),
            "days": attrs.get("DAY", ""),
            "revisions": attrs.get("REVISION", ""),
            "description": p.get("description", ""),
            "upgrade_options": ", ".join(filter(None, upgrades)),
        })
    return gig, pkg_rows


# ---------------------------------------------------------------------------
# API
# ---------------------------------------------------------------------------

def fetch_review_average(client: Client, gig_id: int) -> dict:
    data = client.get_json(f"{API}/gig-app/gig/v1/{gig_id}/review-average") or {}
    review = data.get("review") or {}
    scores = {s.get("type"): s.get("reviewScoreAverage") for s in review.get("reviewScoresAverage") or []}
    return {
        "rating_avg": review.get("reviewAverage", ""),
        "review_count": review.get("reviewCount", ""),
        "score_satisfaction": scores.get("SATISFACTION", ""),
        "score_manner": scores.get("MANNER", ""),
        "score_response_time": scores.get("RESPONSE_TIME", ""),
    }


def fetch_reviews(client: Client, gig_id: int, max_pages: int | None) -> list[dict]:
    rows, page = [], 1
    while True:
        data = client.get_json(f"{API}/order-app/order/v1/reviews/gigs/{gig_id}", page=page)
        rp = (data or {}).get("reviewPage") or {}
        items = rp.get("items") or []
        for it in items:
            buyer = it.get("buyerReview") or {}
            seller = it.get("sellerReview") or {}
            order = it.get("orderDetail") or {}
            rows.append({
                "gig_id": gig_id,
                "review_id": buyer.get("reviewId", ""),
                "nickname": buyer.get("nickname", ""),  # 크몽이 이미 마스킹해서 내려줌
                "score": buyer.get("score", ""),
                "comment": buyer.get("comment", ""),
                "created_at": buyer.get("createdDateTime", ""),
                "is_biz_user": buyer.get("isBizUser", ""),
                "is_reorder": it.get("isReorder", ""),
                "order_price": order.get("totalPrice", ""),
                "order_days": order.get("days", ""),
                "order_title": order.get("productTitle", ""),
                "seller_reply": seller.get("comment", ""),
                "seller_reply_at": seller.get("createdDateTime", ""),
            })
        last = rp.get("lastPage") or 0
        if not items or page >= last or (max_pages and page >= max_pages):
            break
        page += 1
    return rows


def list_category_gigs(client: Client, category_id: int, limit: int, sort: str) -> list[int]:
    ids: list[int] = []
    page, seed = 1, random.randint(1000, 9999)  # 같은 seed로 페이지를 넘겨야 순서가 고정됨
    while len(ids) < limit:
        data = client.get_json(
            f"{API}/gig-app/category/v1/categories/{category_id}/gigs",
            page=page, perPage=36, randomNumber=seed, sort=sort,
        ) or {}
        items = data.get("items") or []
        for it in items:
            gid = it.get("gigId")
            if gid and gid not in ids:
                ids.append(gid)
        if not items or page >= (data.get("lastPage") or 0):
            break
        page += 1
    return ids[:limit]


# ---------------------------------------------------------------------------
# 실행
# ---------------------------------------------------------------------------

def parse_gig_id(s: str) -> int | None:
    s = s.strip()
    m = re.search(r"/gig/(\d+)", s) or re.fullmatch(r"(\d+)", s)
    return int(m.group(1)) if m else None


class CsvSink:
    """수집하는 대로 CSV에 바로 써서 중간에 멈춰도 결과가 남도록 한다."""

    def __init__(self, path: Path, fields: list[str]):
        self.f = path.open("w", newline="", encoding="utf-8-sig")  # 엑셀 한글 깨짐 방지
        self.w = csv.DictWriter(self.f, fieldnames=fields, extrasaction="ignore")
        self.w.writeheader()
        self.count = 0

    def write(self, rows):
        for r in rows:
            self.w.writerow(r)
            self.count += 1
        self.f.flush()

    def close(self):
        self.f.close()


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="크몽 서비스 상세 + 리뷰 크롤러 (CSV 출력)")
    ap.add_argument("--gig", action="append", default=[], help="서비스 ID 또는 URL (여러 번 지정 가능)")
    ap.add_argument("--gig-file", help="서비스 ID/URL이 한 줄에 하나씩 적힌 파일")
    ap.add_argument("--category", type=int, action="append", default=[],
                    help="카테고리 ID (예: kmong.com/category/614 → 614). 해당 카테고리 서비스를 수집")
    ap.add_argument("--max-gigs", type=int, default=20, help="카테고리당 최대 서비스 수 (기본 20)")
    ap.add_argument("--sort", default="RANKING", help="카테고리 정렬 (기본 RANKING)")
    ap.add_argument("--max-review-pages", type=int, default=0,
                    help="서비스당 리뷰 최대 페이지 수, 1페이지=20개 (기본 0=전부)")
    ap.add_argument("--no-reviews", action="store_true", help="리뷰는 수집하지 않음")
    ap.add_argument("--delay", type=float, default=1.0, help="요청 간 최소 간격(초), 기본 1.0")
    ap.add_argument("--out-dir", default="output", help="CSV 저장 폴더 (기본 ./output)")
    args = ap.parse_args(argv)

    client = Client(delay=args.delay)

    gig_ids: list[int] = []
    sources = list(args.gig)
    if args.gig_file:
        sources += Path(args.gig_file).read_text(encoding="utf-8").splitlines()
    for s in sources:
        if not s.strip() or s.strip().startswith("#"):
            continue
        gid = parse_gig_id(s)
        if gid is None:
            log(f"! 서비스 ID를 알 수 없음: {s}")
        elif gid not in gig_ids:
            gig_ids.append(gid)
    for cid in args.category:
        found = list_category_gigs(client, cid, args.max_gigs, args.sort)
        log(f"카테고리 {cid}: 서비스 {len(found)}개 발견")
        gig_ids += [g for g in found if g not in gig_ids]

    if not gig_ids:
        ap.error("--gig, --gig-file, --category 중 하나는 지정해야 합니다.")

    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    gigs = CsvSink(out / "gigs.csv", GIG_FIELDS)
    pkgs = CsvSink(out / "packages.csv", PACKAGE_FIELDS)
    revs = CsvSink(out / "reviews.csv", REVIEW_FIELDS)

    failed = []
    try:
        for n, gid in enumerate(gig_ids, 1):
            log(f"[{n}/{len(gig_ids)}] gig {gid}")
            r = client.get(f"{WEB}/gig/{gid}")
            if r is None:
                log("  ! 상세 페이지를 가져오지 못함 (삭제/비공개일 수 있음)")
                failed.append(gid)
                continue
            gig, pkg_rows = parse_gig(gid, r.text)
            gig.update(fetch_review_average(client, gid))
            gig["crawled_at"] = datetime.now().isoformat(timespec="seconds")
            gigs.write([gig])
            pkgs.write(pkg_rows)
            if not args.no_reviews:
                rows = fetch_reviews(client, gid, args.max_review_pages or None)
                revs.write(rows)
                log(f"  {gig['title'][:40]} | 패키지 {len(pkg_rows)} | 리뷰 {len(rows)}")
    except KeyboardInterrupt:
        log("\n중단됨 — 지금까지 수집한 데이터는 저장되어 있습니다.")
    finally:
        for s in (gigs, pkgs, revs):
            s.close()

    log(f"\n완료: 서비스 {gigs.count} / 패키지 {pkgs.count} / 리뷰 {revs.count}행 → {out.resolve()}")
    if failed:
        log(f"실패한 서비스: {', '.join(map(str, failed))}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
