# 토끼굴

두 사람이 매일의 기록, 목표, 건강, 추억, 포트폴리오를 함께 쌓고, 그 기록을 Claude가 위키로 엮어 주는 웹 앱입니다.
claude.ai 아티팩트로 실행됩니다. 저장(`db`), 사진·영상(`assets`), LLM(`sample`)은 아티팩트 기능을 쓰므로 별도 서버나 API 키가 없고, 빌드 과정도 없습니다.

| 파일 | 역할 |
|---|---|
| `index.html` | 뼈대 |
| `art.js` | 아이콘, 토끼 심볼, 링(SVG) |
| `faces.js` | 단계별 과장된 토끼 얼굴 10장(SVG) |
| `rabbit.js` | 목표를 지킨 정도로 정하는 토끼 기분 10단계와 알림 문구 |
| `assets.js` | 종목 검색, 시세, 올해 자산 목표 |
| `bridge.js` | 구글 드라이브 시트를 거쳐 헤르메스와 주고받기 |
| `tickers.json` | 한국·미국 상장 종목 목록 (2026-12-26 기준) |
| `app.js` | 상태, 저장, 화면, 위키 프롬프트 |
| `style.css` | 디자인 |

선언한 기능: `{"db":{"rules":[{"path":"","read":"admin","write":"admin"}]},"assets":{},"sample":{"webSearch":true},"user":{},"ui":{"claims":"all"},"mcp":{"servers":[{"server":"Google Drive","tools":["create_file","download_file_content","trash_file"]}]}}`
(주인과 편집자만 기록을 읽고 쓸 수 있음)

데이터: `days/{날짜}_{a|b}`, `goals`, `memories`, `works`, `wiki`, `holdings`, `quotes`, `snaps/{a|b}_{연도}`, `meta/couple`, `meta/invest`, `meta/bridge`, `meta/wikilog`. 실제 기록은 저장소에 들어가지 않습니다.

헤르메스 스킬은 [`skills/rabbit-hole`](../skills/rabbit-hole/SKILL.md)에 있습니다. 매일 알림은 각자의 헤르메스가 보냅니다.
