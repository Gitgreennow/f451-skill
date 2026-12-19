#!/usr/bin/env python3
"""kmong_crawler.py 결과 CSV를 시장 분석용 마크다운 요약으로 압축한다.

    python digest.py output/ > digest.md

서비스마다 판매자, 오퍼(패키지 구성·가격), 문구(제목·설명), 고객 단서(리뷰)를 모으고
맨 위에 가격 분포를 붙인다. 분석 리포트를 쓸 사람(또는 Claude)이 읽는 중간 자료다.
"""

from __future__ import annotations

import csv
import statistics
import sys
from collections import defaultdict
from pathlib import Path

DESC_LIMIT = 1200
SAMPLE_REVIEWS = 4


def read(path: Path) -> list[dict]:
    if not path.exists():
        return []
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def num(v) -> float | None:
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def won(v) -> str:
    n = num(v)
    return f"{int(n):,}원" if n is not None else "-"


def dist(values: list[float]) -> str:
    v = sorted(x for x in values if x is not None)
    if not v:
        return "데이터 없음"
    q = statistics.quantiles(v, n=4) if len(v) >= 4 else [v[0], statistics.median(v), v[-1]]
    return (f"{len(v)}개 | 최저 {won(v[0])} · 하위25% {won(q[0])} · 중앙 {won(statistics.median(v))}"
            f" · 상위25% {won(q[-1])} · 최고 {won(v[-1])}")


def pct(part: int, total: int) -> str:
    return f"{part / total * 100:.0f}%" if total else "-"


def main() -> int:
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "output")
    gigs = read(out / "gigs.csv")
    pkgs = read(out / "packages.csv")
    revs = read(out / "reviews.csv")
    if not gigs:
        print(f"{out}/gigs.csv 가 비어 있거나 없습니다.", file=sys.stderr)
        return 1

    pkg_by = defaultdict(list)
    for p in pkgs:
        pkg_by[p["gig_id"]].append(p)
    rev_by = defaultdict(list)
    for r in revs:
        rev_by[r["gig_id"]].append(r)

    w = print
    w(f"# 크몽 시장 요약 — 서비스 {len(gigs)}개\n")
    w("## 가격 분포\n")
    w(f"- 시작가(가장 싼 패키지): {dist([num(g['price_from']) for g in gigs])}")
    by_type = defaultdict(list)
    for p in pkgs:
        by_type[p["package_type"]].append(num(p["price"]))
    for t in ("STANDARD", "DELUXE", "PREMIUM"):
        if by_type.get(t):
            w(f"- {t}: {dist(by_type[t])}")
    order_prices = [num(r["order_price"]) for r in revs]
    w(f"- 실제 주문 금액(리뷰 기준): {dist(order_prices)}")
    days = [num(p["days"]) for p in pkgs]
    if any(d is not None for d in days):
        w(f"- 작업일(패키지): 중앙 {statistics.median([d for d in days if d is not None]):.0f}일")
    n_rev = len(revs)
    w(f"- 리뷰 {n_rev}개 중 기업 고객 {pct(sum(r['is_biz_user'] == 'True' for r in revs), n_rev)},"
      f" 재구매 {pct(sum(r['is_reorder'] == 'True' for r in revs), n_rev)}\n")

    w("## 서비스별\n")
    for g in gigs:
        gid = g["gig_id"]
        rs = rev_by.get(gid, [])
        w(f"### {g['title']}")
        w(f"- {g['url']} | 목록 순위 {g.get('list_rank') or '-'}"
          f"{' | 광고(' + g['ad_type'] + ')' if g.get('ad_type') else ''}"
          f"{' | 라벨: ' + g['labels'] if g.get('labels') else ''}")
        w(f"- 카테고리: {' > '.join(x for x in (g['root_category'], g['sub_category'], g['third_category']) if x)}")
        w(f"- 판매자: {g['seller_name']} ({g['seller_level'] or g.get('seller_grade', '')}) · "
          f"누적 판매 {g['seller_sold_order_count'] or '-'}건 · 응답 {g['seller_avg_response_time'] or '-'}")
        w(f"- 평점 {g['rating_avg'] or '-'} / 리뷰 {g['review_count'] or 0}개"
          f" (만족 {g['score_satisfaction'] or '-'}, 매너 {g['score_manner'] or '-'}, 응답 {g['score_response_time'] or '-'})"
          f" · 첫 등록 {g['first_approved_at'][:10] or '-'}")
        if g.get("main_gallery_count") not in (None, ""):
            kinds = [m.split(":", 1)[0] for m in (g.get("main_gallery") or "").split()]
            w(f"- 이미지: 상단 갤러리 {g['main_gallery_count']}장"
              f"{' (영상 ' + str(kinds.count('VIDEO')) + ')' if 'VIDEO' in kinds else ''} · 하단 갤러리 {g.get('gallery_image_count') or 0}장"
              f" · 설명 속 이미지 {g.get('desc_image_count') or 0}장 · 영상 {g.get('video_count') or 0}개 · 포트폴리오 {g.get('portfolio_count') or 0}개")
        if g["metadata"]:
            w(f"- 메타: {g['metadata']}")
        w("- 패키지:")
        for p in pkg_by.get(gid, []):
            extra = f" +옵션[{p['upgrade_options']}]" if p["upgrade_options"] else ""
            desc = " / ".join(x.strip() for x in p["description"].splitlines() if x.strip())
            p["title"] = " ".join(p["title"].split())
            w(f"  - {p['package_type']} 「{p['title']}」 {won(p['price'])}, {p['days'] or '-'}일,"
              f" 수정 {p['revisions'] or '-'}회{extra} — {desc}")
        if not pkg_by.get(gid):
            w(f"  - (단일 가격) {won(g['price_from'])}")
        if g["seller_description"]:
            w(f"- 판매자 소개: {' '.join(g['seller_description'].split())[:250]}")
        desc = g["description"]
        if desc:
            cut = desc[:DESC_LIMIT] + (" …(생략)" if len(desc) > DESC_LIMIT else "")
            w("- 상세 설명:")
            w("  > " + cut.replace("\n", "\n  > "))
        if rs:
            biz = sum(r["is_biz_user"] == "True" for r in rs)
            re_ = sum(r["is_reorder"] == "True" for r in rs)
            w(f"- 리뷰 표본 {len(rs)}개: 기업 고객 {pct(biz, len(rs))}, 재구매 {pct(re_, len(rs))},"
              f" 주문 금액 중앙 {won(statistics.median([x for x in (num(r['order_price']) for r in rs) if x is not None] or [0]))}")
            for r in sorted(rs, key=lambda r: len(r["comment"]), reverse=True)[:SAMPLE_REVIEWS]:
                c = r["comment"].replace("\n", " ")[:200]
                w(f"  - ({r['score']}점, {won(r['order_price'])}{', 기업' if r['is_biz_user'] == 'True' else ''}) {c}")
        w("")
    return 0


if __name__ == "__main__":
    sys.exit(main())
