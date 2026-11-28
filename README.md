# 🎭 김카마 놀이터 — 바이럴 테스트 8종

친구에게 링크만 보내면 같이 놀 수 있는 **단일 HTML 웹앱**입니다.
설치·로그인·서버 없이 브라우저에서 돌고, 입력한 이름·생일은 전송되지도 저장되지도 않습니다.

**라이브:** https://kimkamatune.github.io/play/

## 8종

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

## 공유 기능

- **📸 결과 이미지 저장** — 결과를 1080×1350 PNG 카드로 그립니다. 아이폰은 공유 창에서 바로 카톡·사진첩으로 보낼 수 있고, 안 되면 미리보기에서 길게 눌러 저장합니다.
- **🔗 링크 복사 / 📤 공유하기** — 각 자판기 주소(`#saju`, `#tarot` …)를 그대로 복사합니다.
- **친구와 비교** — 밸런스 게임은 내 선택이 링크에 담깁니다(`#balance?r=코드`). 친구가 10문항을 고르면 문항별 일치율이 나옵니다.

## 구조

```
index.html        # 배포본 (CSS + JS 인라인, 외부 요청 0)
src/shell.html    # 마크업 + 스타일
src/core.js       # 라우터 · 복사/공유 · 결과 카드 PNG 그리기
src/*-core.js     # 계산 엔진 8종 (DOM 의존 없음)
src/app.js        # 화면 8종
build.py          # src → index.html 조립
check.py          # JS 문법(esprima) · 개인정보 0건 · 필수 기능 확인
test_logic.py     # 코어 계산 로직 검사 (quickjs)
```

빌드: `python3 build.py && python3 check.py && python3 test_logic.py`

## 참고

- 결과는 **재미로 보는 콘텐츠**입니다. 사주·운세·타로·꿈풀이는 전문 상담을 대체하지 않습니다.
- 사주는 태양 황경으로 24절기를 계산해 월주를 정하고, 1900-01-01 갑술일 기준 60일 순환으로 일주를 계산합니다(표준시 UTC+9, 진태양시 보정 없음).
- 같은 답이면 같은 결과가 나오도록 시드를 고정했습니다(오늘의 운세는 날짜가 바뀌면 달라집니다).
