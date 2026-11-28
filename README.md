# 🎭 김카마 놀이터 — 바이럴 테스트 13종

친구에게 링크만 보내면 같이 놀 수 있는 **웹앱**입니다.
설치·로그인·서버 없이 브라우저에서 돌고, 입력한 이름·생일은 전송되지도 저장되지도 않습니다.

**라이브:** https://kimkamatune.github.io/play/

## 13종

| # | 자판기 | 바로가기 | 무엇을 하나 |
|---|--------|----------|-------------|
| 1 | 🔮 사주 자판기 | [#saju](https://kimkamatune.github.io/play/#saju) | 생년월일 → 60갑자 사주팔자·오행 분포·일간 성격·오늘/올해 운·개운 팁 |
| 2 | 🧠 심리테스트 | [#quiz](https://kimkamatune.github.io/play/#quiz) | 연애·부자·직장인·승부 성향 4주제 × 7문항 → 유형 카드 |
| 3 | 🌅 오늘의 운세 | [#daily](https://kimkamatune.github.io/play/#daily) | 4대 운세 점수·오늘의 키워드·행운 컬러/숫자/방위/피할 시간 |
| 4 | 🃏 타로카드 | [#tarot](https://kimkamatune.github.io/play/#tarot) | 주제 고르고 1장 또는 3장(과거·현재·미래) 리딩 |
| 5 | 💘 궁합·케미 | [#chemi](https://kimkamatune.github.io/play/#chemi) | 두 사람 이름(+생일) → 연애·우정·직장 케미 점수 + 팩폭 |
| 6 | ⚖️ 밸런스 게임 | [#balance](https://kimkamatune.github.io/play/#balance) | 극한 선택 10문항 → 성향 축 + **친구와 일치율 비교** |
| 7 | 🐾 부캐·동물상 | [#animal](https://kimkamatune.github.io/play/#animal) | 질문 6개 → 부캐·동물상 4종 비율·한 줄 밈 |
| 8 | 🌙 꿈해몽 | [#dream](https://kimkamatune.github.io/play/#dream) | 꾼 꿈 키워드 → 장면별 해몽·길몽 지수·오늘의 행운 행동 |
| 9 | 🧬 MBTI 검사 | [#mbti](https://kimkamatune.github.io/play/#mbti) | 8문항(E/I·S/N·T/F·J/P 각 2) → 16유형 판정 + 겉모습 vs 속마음 + 연애·인간관계 팩폭 |
| 10 | 🤝 MBTI 궁합 | [#mbtichemi](https://kimkamatune.github.io/play/#mbtichemi) | 16×16 케미 점수·등급(천생연분~환장의 짝꿍)·환상 포인트·환장 포인트·대처법. `#mbtichemi?a=INTP&b=ENFP` 로 바로 비교 |
| 11 | 🍻 단톡방 포지션 | [#party](https://kimkamatune.github.io/play/#party) | 질문 6개 → 모임·단톡방 포지션 9종(총무형·잠수형·드립폭격기·리액션봇·분위기메이커·새벽감성러·막차요정·기록요정·안주셰프) + 단톡방 팩폭 |
| 12 | 💸 소비 MBTI | [#money](https://kimkamatune.github.io/play/#money) | 질문 6개 → 지갑 타입 8종 + 충동구매 지수 % + 소비 팩폭 + 한 줄 처방전 |
| 13 | 😈 흑화 MBTI | [#darkmbti](https://kimkamatune.github.io/play/#darkmbti) | 질문 6개(+MBTI 선택) → 평소 가면 vs 흑화 본성 8종 · 흑화 트리거 · 다루는 법 · 흑화 게이지 |

## 공유 기능

- **📸 결과 이미지 저장** — 결과를 1080×1350 PNG 카드로 그립니다. 아이폰은 공유 창에서 바로 카톡·사진첩으로 보낼 수 있고, 안 되면 미리보기에서 길게 눌러 저장합니다.
- **🔗 링크 복사 / 📤 공유하기** — 각 자판기 주소(`#saju`, `#mbti` …)를 그대로 복사합니다.
- **친구와 비교** — 밸런스 게임은 내 선택이 링크에 담깁니다(`#balance?r=코드`). MBTI 궁합은 두 사람 MBTI가 링크에 담깁니다(`#mbtichemi?a=INTP&b=ENFP`).

## 구조

```
index.html        # 단일 파일 빌드 (CSS + JS 인라인) — 보관·로컬 확인용
dist/index.html   # 배포본 (스크립트 태그로 JS 분리)
src/shell.html    # 마크업 + 스타일
src/core.js       # 라우터 · 복사/공유 · 결과 카드 PNG 그리기
src/*-core.js     # 계산 엔진 13종 (DOM 의존 없음)
src/app.js        # 화면 8종 (+ 화면 공통 조각을 K.ui 로 노출)
src/app2.js       # 신규 화면 5종 (MBTI·MBTI궁합·단톡방·소비·흑화)
build.py          # src → index.html / dist 조립
check.py          # JS 문법(esprima) · 개인정보 0건 · 필수 기능 확인
test_logic.py     # 코어 계산 로직 검사 (quickjs)
```

빌드: `python3 build.py && python3 check.py && python3 test_logic.py`

배포: `kimkamatune/play`는 Pickle GitHub 토큰에 권한이 없어(403) **GitHub 웹 업로드**(`/upload/main`)로 올립니다.
한 파일이 약 90KB를 넘으면 HTTP 400으로 거절되므로 `dist`를 파일 단위로 올립니다(신규 5종은 `mbti5a.js`·`mbti5b.js` 두 묶음).

## 참고

- 결과는 **재미로 보는 콘텐츠**입니다. 사주·운세·타로·꿈풀이·MBTI는 전문 상담이나 진단을 대체하지 않습니다.
- 사주는 태양 황경으로 24절기를 계산해 월주를 정하고, 1900-01-01 갑술일 기준 60일 순환으로 일주를 계산합니다(표준시 UTC+9, 진태양시 보정 없음).
- 같은 답이면 같은 결과가 나오도록 계산을 고정했습니다(오늘의 운세는 날짜가 바뀌면 달라집니다).
