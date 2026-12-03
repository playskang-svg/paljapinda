# 가이드 글 작성 지시서

팔자핀다(https://palja.pinda.kr, 사주 × MBTI 사이트)의 검색 유입용 가이드 글을 쓴다. 브라우저 검색은 필요 없다(외부 사실은 지침 파일의 "확인된 사실"만 쓴다). 파일 작성만 한다.

먼저 C:\Window_DEV\PaljaPinda\content\WRITERS.md 를 읽고 문체·금지 규칙·확인된 사실을 그대로 지킨다. 거기에 없는 날짜·수치·통계·후기는 쓰지 않는다.

글마다 파일 2개를 C:\Window_DEV\PaljaPinda\content\articles\ 에 만든다.
1) <slug>.json (메타):
{ "slug": "...", "title": "...", "description": "...", "category": "2027 신년운세|사주 기초|사주와 MBTI|궁합|재물 중 하나", "date": "2026-12-03", "keywords": ["...", 5~8개], "cta": "saju|2027|gunghap|manse|tti|wealth 중 하나", "summary": ["핵심 한 줄", "핵심 한 줄", "핵심 한 줄"], "faq": [ {"q":"...","a":"..."}, 3개 ] }
- title: 28~40자, 핵심 검색어를 앞쪽에, 질문형이나 구체 숫자를 넣어 클릭할 이유를 준다. 과장 금지.
- description: 80~120자, 결론을 먼저 말하는 요약.
- summary: 글 맨 위 "한눈에 보기" 상자에 들어갈 3줄(각 30~60자, 결론형).
- faq: 실제 검색 질문 3개, 답은 2~3문장(결론 먼저).
2) <slug>.md (본문, 마크다운):
- 제목(H1)은 쓰지 않는다. 첫 문단 3~4문장에 결론을 먼저 말한다.
- "## " 소제목 6~9개(절반 이상은 질문형), 필요하면 "### ". 표(| | 형식) 1개 이상, 목록 1개 이상.
- 분량: 본문 3,800~5,500자(공백 포함).
- 쓸 수 있는 문법만 쓴다: ##, ###, 문단, "- " 목록, 표, "> " 인용 한 줄, **굵게**, [글자](/경로/) 링크. 이미지·HTML·각주 금지.
- 사이트 안 링크 2~4개를 문맥에 맞게 넣는다(지침 파일의 주소만). 다른 글 링크는 /guide/<slug>/ 형식으로, 아래 "전체 글 목록"에 있는 slug만.
- 마지막 소제목은 "오늘 해 볼 한 가지"로 끝낸다(구체적 행동 하나). 그 뒤에 맺음말을 덧붙이지 않는다.
- 사주 × MBTI 관점을 한 군데 이상 자연스럽게 넣는다(같은 띠·같은 일주라도 MBTI에 따라 쓰는 방식이 다르다는 식). 억지로 길게 끌지 않는다.
- 띠별 글은 "띠만으로 보는 운세는 재미로 보는 큰 흐름이고, 실제로는 일주와 사주 전체로 갈린다"는 한계를 솔직히 밝히고 /saju/ 로 안내한다. 띠별 글 구성: 2027년과 내 띠의 관계(지침의 관계표 근거) → 일·돈·관계·건강 관리(건강은 생활습관 수준만) → 출생연도별 한 줄씩(지침의 출생연도 목록) → 달별로 챙길 시기(지침의 2027 월주 표를 근거로, 띠의 지지와 그 달 지지의 합·충만 말한다) → 1~2월생 띠 경계 → 오늘 해 볼 한 가지.

전체 글 목록(slug): 2027-sinnyeon-unse, 2027-rat-tti-unse, 2027-ox-tti-unse, 2027-tiger-tti-unse, 2027-rabbit-tti-unse, 2027-dragon-tti-unse, 2027-snake-tti-unse, 2027-horse-tti-unse, 2027-sheep-tti-unse, 2027-monkey-tti-unse, 2027-rooster-tti-unse, 2027-dog-tti-unse, 2027-pig-tti-unse, 2027-samjae-tti, 2027-tojeong-vs-saju, tti-bakkwineun-nal-ipchun, 1967-yangtti-hwangap-2027, manseryeok-boneun-beop, muryo-saju-check, saju-mbti-chai, sipseong-hannune, daeun-boneun-beop, ohaeng-bujok-gwada, ilju-ran, taeeonan-sigan-moreul-ttae, yajasi-jojasi, eumnyeok-yangnyeok-saju, tti-gunghap-pyo, same-mbti-different-saju, jaemulun-saju-boneun-beop

담당 글:
(이 파일을 읽으라고 지시한 메시지에 담당 글 목록이 있다)

다 쓴 뒤 스크립트로 검증한다: 각 json 파싱, md 글자 수(3,800~5,500), "## " 개수(6~9), 표 존재, 긴 줄표(—) 0개, /guide/ 링크가 목록의 slug인지. 벗어난 글은 고친다.
최종 답변: 쓴 글 slug와 글자 수 표만(10줄 이내).