# /kmong-market — 크몽 주제별 판매자·오퍼 분석

주제를 말하면 크몽에서 그 서비스를 파는 판매자들을 모아
**누가 팔고 / 어떻게 오퍼하고 / 어떤 문구를 쓰고 / 어떤 고객을 노리고 / 얼마에 파는지** 리포트로 정리합니다.

예시 리포트: [스마트스토어 상세페이지](examples/smartstore-detail-page/report.md)

## Claude Code에서 쓰기

```bash
cp -r skills/kmong-market ~/.claude/skills/
pip install requests
```

```
/kmong-market 스마트스토어 상세페이지
/kmong-market 노션 템플릿 --gigs 30
```

Claude가 주제에 맞는 카테고리를 고르고, 수집하고, `./kmong-<주제>/report.md`에 리포트를 씁니다.

## 스크립트만 쓰기

```bash
# 1) 주제에 맞는 카테고리 찾기
python kmong_crawler.py --list-categories 상세

# 2) 수집 (카테고리 113에서 제목에 '스마트스토어' 또는 '쇼핑몰'이 있는 서비스 12개)
python kmong_crawler.py --category 113 --keyword 스마트스토어 --keyword 쇼핑몰 \
  --max-gigs 12 --max-review-pages 1 --out-dir out

# 3) 분석용 요약
python digest.py out > out/digest.md
```

서비스를 직접 지정할 수도 있습니다: `--gig 115465`, `--gig https://kmong.com/gig/115465`, `--gig-file ids.txt`

| 옵션 | 설명 | 기본값 |
|---|---|---|
| `--list-categories [단어]` | 카테고리 ID·경로 출력 | |
| `--category` | 카테고리 ID, 여러 번 지정 가능 | |
| `--keyword` | 제목 필터, 여러 개는 OR | |
| `--max-gigs` | 카테고리당 수집할 서비스 수 | 20 |
| `--scan` | 카테고리에서 훑어볼 서비스 수 | 150 |
| `--pick` | `mixed`(리뷰 많은 순 2/3 + 랭킹 순 1/3), `reviews`, `list` | mixed |
| `--max-review-pages` | 서비스당 리뷰 페이지(1페이지=20개), 0이면 전부 | 0 |
| `--no-reviews` | 리뷰 생략 | |
| `--delay` | 요청 간 최소 간격(초) | 1.0 |
| `--out-dir` | 저장 폴더 | output |

랭킹 앞쪽 약 40개는 광고 자리(CPC/PLUS/ROOKIE)예요. 그래서 기본값 `mixed`로 리뷰가 많은 검증된 판매자도 함께 고릅니다.

## 결과 파일

엑셀에서 바로 열리도록 UTF-8 BOM CSV로 저장합니다. 수집하는 대로 기록하므로 중간에 멈춰도 결과가 남습니다.

- **gigs.csv**: 서비스당 1행
  - 제목, 랭킹 순위, 광고 종류, 카테고리, 시작가
  - 평점·세부 평점, 판매자(레벨·누적 판매·응답 시간·소개)
  - 메타데이터(업종·작업 유형), 서비스 설명 전문
- **packages.csv**: 패키지별 이름, 가격, 작업일, 수정 횟수, 설명, 추가 옵션
- **reviews.csv**: 리뷰별 점수, 본문, 작성일, 기업 고객·재구매 여부, 주문 금액·기간, 판매자 답글

## 동작 방식과 주의

- 상세 정보는 `kmong.com/gig/{id}` 페이지에 서버가 심어둔 데이터(Next.js RSC)에서 읽어요.
- 평점, 리뷰, 카테고리 목록은 크몽 웹이 쓰는 `api.kmong.com` 공개 API로 가져와요.
- `robots.txt`가 막아둔 `/search`(검색)는 쓰지 않아요. 그래서 주제는 카테고리와 제목 키워드로 찾습니다.
- 요청 간격을 1초 미만으로 줄이지 마세요.
- 판매자 안심번호, 리뷰 작성자 ID·프로필 사진은 수집하지 않아요.
- 수집한 데이터는 개인 분석·연구 용도로 쓰세요. 재배포나 상업적 이용 전에는 크몽 이용약관을 확인하세요.
- 크몽이 사이트 구조를 바꾸면 수집이 깨질 수 있어요.
