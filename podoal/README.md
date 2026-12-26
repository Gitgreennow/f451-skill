# 우리 포도알

두 사람이 매일의 기록, 목표, 건강, 추억, 포트폴리오를 함께 쌓고, 그 기록을 Claude가 위키로 엮어 주는 웹 앱입니다.
claude.ai 아티팩트로 실행됩니다. 저장(`db`), 사진·영상(`assets`), LLM(`sample`)은 아티팩트 기능을 쓰므로 별도 서버나 API 키가 없고, 빌드 과정도 없습니다.

| 파일 | 역할 |
|---|---|
| `index.html` | 뼈대 |
| `art.js` | 아이콘과 포도 캐릭터(SVG) |
| `app.js` | 상태, 저장, 화면, 위키 프롬프트 |
| `style.css` | 디자인 |

선언한 기능: `{"db":{"rules":[{"path":"","read":"admin","write":"admin"}]},"assets":{},"sample":{},"user":{},"ui":{"claims":"all"}}`
(주인과 편집자만 기록을 읽고 쓸 수 있음)

데이터: `days/{날짜}_{a|b}`, `goals`, `memories`, `works`, `wiki`, `meta/couple`, `meta/wikilog`. 실제 기록은 저장소에 들어가지 않습니다.
