# 크몽 크롤러 (서비스 상세 + 리뷰)

크몽(kmong.com) 서비스의 상세 정보, 패키지 가격, 리뷰를 모아 CSV로 저장합니다.

## 설치

```bash
pip install -r requirements.txt
```

## 사용법

```bash
# 서비스 하나 (ID 또는 URL)
python kmong_crawler.py --gig 115465
python kmong_crawler.py --gig https://kmong.com/gig/115465 --gig 199593

# 카테고리에서 상위 30개 서비스 (kmong.com/category/614 → 614)
python kmong_crawler.py --category 614 --max-gigs 30

# 파일에 적힌 ID/URL 목록 (한 줄에 하나, # 은 주석)
python kmong_crawler.py --gig-file gig_ids.txt

# 리뷰는 서비스당 3페이지(60개)까지만
python kmong_crawler.py --category 614 --max-review-pages 3
```

| 옵션 | 설명 | 기본값 |
|---|---|---|
| `--gig` | 서비스 ID 또는 URL, 여러 번 지정 가능 | |
| `--gig-file` | ID/URL 목록 파일 | |
| `--category` | 카테고리 ID, 여러 번 지정 가능 | |
| `--max-gigs` | 카테고리당 최대 서비스 수 | 20 |
| `--sort` | 카테고리 정렬 | RANKING |
| `--max-review-pages` | 서비스당 리뷰 페이지 수 (1페이지=20개), 0이면 전부 | 0 |
| `--no-reviews` | 리뷰 수집 생략 | |
| `--delay` | 요청 간 최소 간격(초) | 1.0 |
| `--out-dir` | 저장 폴더 | output |

## 결과 파일 (`output/`)

엑셀에서 한글이 깨지지 않도록 UTF-8 BOM으로 저장합니다.
수집하는 대로 바로 기록하므로 Ctrl+C로 중단해도 그때까지의 결과는 남습니다.

- **gigs.csv** — 서비스당 1행: 제목, 카테고리, 시작 가격, 평점·리뷰 수, 세부 평점(만족도/매너/응답),
  판매자(닉네임·레벨·응답 시간·판매 건수), 메타데이터(플랫폼/기기 등), 서비스 설명 전문, 승인일
- **packages.csv** — 패키지(STANDARD/DELUXE/PREMIUM)당 1행: 이름, 가격, 작업일, 수정 횟수, 설명, 추가 옵션
- **reviews.csv** — 리뷰당 1행: 점수, 본문, 작성일, 기업 고객 여부, 재구매 여부, 주문 금액·기간, 판매자 답글

## 동작 방식

- 상세 정보: `kmong.com/gig/{id}` 페이지에 서버가 심어둔 데이터(Next.js RSC 페이로드)를 파싱
- 평점: `api.kmong.com/gig-app/gig/v1/{id}/review-average`
- 리뷰: `api.kmong.com/order-app/order/v1/reviews/gigs/{id}?page=N`
- 카테고리 목록: `api.kmong.com/gig-app/category/v1/categories/{id}/gigs`

크몽이 사이트 구조를 바꾸면 깨질 수 있습니다. 상세 페이지 파싱이 실패해도 JSON-LD에서 제목·가격은 최대한 채웁니다.

## 주의

- `robots.txt`가 막아둔 `/search`는 쓰지 않습니다. 검색 결과 대신 카테고리 ID를 쓰세요.
- 요청 간격(`--delay`)을 1초 미만으로 줄이지 마세요. 서버에 부담을 주거나 차단될 수 있습니다.
- 판매자 안심번호, 리뷰 작성자 ID·프로필 사진은 일부러 수집하지 않습니다. 닉네임은 크몽이 마스킹한 값 그대로입니다.
- 수집한 데이터는 개인 분석·연구 용도로 쓰고, 재배포나 상업적 이용 전에는 크몽 이용약관을 확인하세요.
