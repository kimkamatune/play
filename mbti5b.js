/* ===== money-core.js ===== */
/* =====================================================================
   money-core · 💸 소비 MBTI · 돈 쓰는 성향 (DOM 의존 없음)

   - 질문 6개 → 지갑 타입 8종 + 충동구매 지수 + 소비 축 3개
   - 지갑 타입마다 소비 팩폭 · 주의 · 한 줄 처방전
   - 재미로 보는 콘텐츠입니다(재무 조언이 아닙니다).
   ===================================================================== */
(function (root) {
  'use strict';

  var TYPES = {
    flex: {
      emoji: '\uD83D\uDCB3', name: '플렉스형',
      tag: '“일단 지르고, 생각은 나중에”',
      desc: '갖고 싶으면 산다. 후회도 빠르지만 만족도 빠르다. 인생은 한 번이라는 신념이 확실하다.',
      spend: '“이 정도면 괜찮지”의 기준선이 매달 조금씩 올라간다. 결제 알림은 무음, 명세서는 안 본다.',
      risk: '카드 할부가 쌓여도 “다음 달에 갚지”로 넘긴다. 다음 달의 나는 이미 다른 걸 사고 있다.',
      rx: '결제 전 장바구니에 3일만 넣어 두세요. 3일 뒤에도 사고 싶으면 그때 사도 늦지 않습니다.',
      strong: '결정이 빠르고 스트레스를 돈으로 잘 푼다',
      keyword: ['지름신', '즉시 결제', '명세서 무음']
    },
    hunter: {
      emoji: '\uD83C\uDFF7\uFE0F', name: '가성비 헌터',
      tag: '“3만원 아끼려고 3시간 검색한다”',
      desc: '사는 것보다 잘 사는 게 즐겁다. 최저가·카드 혜택·적립금 조합을 머릿속에서 계산한다.',
      spend: '정가로 사는 사람을 이해하지 못한다. 다만 아낀 돈이 어디 갔는지는 모른다.',
      risk: '세일 때문에 필요 없는 걸 사는 함정. 30% 할인은 70%를 쓰는 일이다.',
      rx: '“안 사면 100% 할인”을 기준으로 보세요. 장바구니 총액이 아니라 이번 달 총지출을 보세요.',
      strong: '같은 돈으로 더 많이 산다 · 계획적',
      keyword: ['최저가', '쿠폰 장인', '적립금']
    },
    fairy: {
      emoji: '\uD83E\uDDDA', name: '충동구매 요정',
      tag: '“장바구니 30개, 결제는 2개”',
      desc: '새벽 1시의 나와 낮의 내가 다른 사람. 감정이 움직이면 손가락이 먼저 움직인다.',
      spend: '택배는 많이 오는데 “내가 이걸 왜 샀지” 하는 물건이 섞여 있다. 반품 버튼을 자주 누른다.',
      risk: '기분이 상하면 쇼핑앱을 연다. 문제는 물건이 아니라 기분이라는 걸 알면서도 그렇게 한다.',
      rx: '결제 버튼 전에 “이거 안 사면 뭐가 불편한가?” 한 줄만 적어 보세요. 답이 없으면 안 사는 겁니다.',
      strong: '취향이 빠르고 새로운 걸 잘 찾는다',
      keyword: ['새벽 결제', '장바구니 폭발', '반품 요정']
    },
    master: {
      emoji: '\uD83E\uDDEE', name: '짠테크 장인',
      tag: '“만원으로 일주일 살 수 있어”',
      desc: '포인트·쿠폰·중고·리퍼·체크카드 캐시백까지 조합한다. 돈 아끼는 게 취미이자 실력.',
      spend: '가끔 너무 아끼느라 필요한 것도 미룬다. 아낀 돈이 쌓이는데 삶은 그대로다.',
      risk: '절약이 목적이 되면 시간과 건강을 더 비싸게 쓴다. 3시간 아낀 2천원은 손해일 수 있다.',
      rx: '한 달에 한 번은 “아끼지 않는 날”을 정하세요. 그날 쓴 돈이 진짜 만족인지 확인하는 겁니다.',
      strong: '낭비가 없다 · 위기 대응력 · 숫자에 강함',
      keyword: ['포인트 조합', '중고 탐색', '만원의 기적']
    },
    investor: {
      emoji: '\u2708\uFE0F', name: '경험투자러',
      tag: '“물건보다 기억에 쓴다”',
      desc: '여행·공연·배움에 지갑을 연다. 물건은 안 사도 경험은 안 아낀다.',
      spend: '티켓 값은 안 따지는데 택시비 3천원은 아깝다고 한다. 우선순위가 확실한 소비다.',
      risk: '경험은 통장에 남지 않는다. 즐거운 달 뒤에 카드 명세서가 따라온다.',
      rx: '경험 예산을 먼저 정하고 그 안에서 고르세요. “이번 달 경험비 20만원”이면 마음이 편해집니다.',
      strong: '만족도를 잘 안다 · 후회가 적다',
      keyword: ['티켓', '여행', '배움']
    },
    keeper: {
      emoji: '\uD83D\uDC37', name: '저축 수호자',
      tag: '“통장이 5개인 데는 이유가 있다”',
      desc: '월급날 제일 먼저 저축부터 뺀다. 잔고 숫자가 줄면 하루 종일 기분이 이상하다.',
      spend: '쓸 때 죄책감이 먼저 온다. 그러다가 한 번에 크게 지르는 무서운 유형이기도 하다.',
      risk: '너무 모으기만 하면 “언제 쓰지?”가 된다. 목표 없는 저축은 불안만 키운다.',
      rx: '이번 달에 쓸 “기쁨 예산”을 정해 두세요. 안 쓰는 연습보다 계획해서 쓰는 연습이 필요합니다.',
      strong: '안정적 · 계획적 · 위기에 강함',
      keyword: ['자동이체', '비상금', '통장 쪼개기']
    },
    foodie: {
      emoji: '\uD83C\uDF5C', name: '미식투자러',
      tag: '“옷은 안 사도 밥은 쓴다”',
      desc: '행복의 단위가 한 끼다. 맛집 앞 웨이팅 40분은 투자이고, 배달비는 아깝지 않다.',
      spend: '지출의 절반이 먹는 데로 간다. 냉장고에 재료는 많은데 배달 앱도 자주 연다.',
      risk: '“오늘은 그냥 시키자”가 일주일에 네 번이면 월 20만원이 사라진다.',
      rx: '일주일 중 하루는 “집밥 데이”로 고정하세요. 그 하루가 한 달 식비를 바꿉니다.',
      strong: '삶의 만족도가 높다 · 사람을 잘 모은다',
      keyword: ['맛집', '배달', '한 끼의 행복']
    },
    giver: {
      emoji: '\uD83C\uDF81', name: '남한테 잘 쓰는 형',
      tag: '“내 거는 안 사고 선물은 산다”',
      desc: '내 옷은 3년째 같은데 친구 생일 선물은 고민해서 산다. 쓸 때보다 줄 때 기분이 좋다.',
      spend: '계산대에서 “내가 할게”를 먼저 말한다. 집에 오면 내 통장만 조용하다.',
      risk: '호의가 습관이 되면 상대는 고마움을 잊는다. 그리고 내 생활비가 먼저 무너진다.',
      rx: '한 달 “쏘는 예산”을 정하고 그 안에서만 베푸세요. 베푸는 것도 예산이 있어야 오래 갑니다.',
      strong: '관계를 만드는 소비 · 인망이 두텁다',
      keyword: ['한턱', '선물', '내가 할게']
    }
  };

  var ORDER = ['flex', 'hunter', 'fairy', 'master', 'investor', 'keeper', 'foodie', 'giver'];

  var Q = [
    {
      q: '월급이 들어왔다. 제일 먼저 하는 일은?',
      o: [
        { t: '고정지출·저축부터 자동이체로 쪼갠다', w: { keeper: 3, master: 1 }, imp: 1, p: 92, s: 90, m: 55 },
        { t: '찜해 둔 위시리스트부터 결제한다', w: { flex: 3 }, imp: 9, p: 20, s: 15, m: 85 },
        { t: '카드 혜택·최저가 비교표부터 만든다', w: { hunter: 3, master: 1 }, imp: 2, p: 80, s: 85, m: 60 },
        { t: '친구들 밥부터 사 준다', w: { giver: 3, foodie: 1 }, imp: 6, p: 40, s: 30, m: 15 }
      ]
    },
    {
      q: '마트·편의점에 들어갔다. 나는?',
      o: [
        { t: '살 것만 사고 계산대에서 쿠폰까지 쓴다', w: { master: 3, hunter: 1 }, imp: 1, p: 90, s: 92, m: 60 },
        { t: '신상이 보이면 일단 집어 든다', w: { fairy: 3, flex: 1 }, imp: 9, p: 25, s: 20, m: 82 },
        { t: '가격표 보고 원래 사려던 걸로 바꾼다', w: { hunter: 3 }, imp: 2, p: 75, s: 88, m: 65 },
        { t: '친구 먹일 거리를 산다', w: { giver: 3, foodie: 1 }, imp: 5, p: 45, s: 35, m: 20 }
      ]
    },
    {
      q: '50만원짜리 갖고 싶은 게 생겼다. 나는?',
      o: [
        { t: '일주일 고민하고 필요하면 산다', w: { keeper: 2, master: 1 }, imp: 3, p: 85, s: 80, m: 55 },
        { t: '지금 안 사면 후회할 것 같아 바로 결제', w: { flex: 3, fairy: 1 }, imp: 10, p: 15, s: 10, m: 88 },
        { t: '중고·리퍼·카드할인을 다 뒤진다', w: { hunter: 3 }, imp: 1, p: 80, s: 90, m: 65 },
        { t: '그 돈이면 여행 간다', w: { investor: 3 }, imp: 5, p: 50, s: 45, m: 70 }
      ]
    },
    {
      q: '주말에 5만원이 생겼다. 어디에 쓸까?',
      o: [
        { t: '맛집 간다. 이게 제일 확실한 행복', w: { foodie: 3 }, imp: 7, p: 40, s: 30, m: 75 },
        { t: '필요했던 물건을 산다', w: { keeper: 2, hunter: 1 }, imp: 3, p: 75, s: 75, m: 60 },
        { t: '공연·전시를 예매한다', w: { investor: 3 }, imp: 5, p: 60, s: 45, m: 70 },
        { t: '친구 선물을 산다', w: { giver: 3 }, imp: 6, p: 45, s: 30, m: 15 }
      ]
    },
    {
      q: '스트레스가 폭발한 날, 나를 달래는 방법은?',
      o: [
        { t: '배달 음식과 디저트', w: { foodie: 2, fairy: 2 }, imp: 9, p: 25, s: 25, m: 78 },
        { t: '쇼핑앱을 연다', w: { fairy: 3, flex: 1 }, imp: 10, p: 15, s: 15, m: 85 },
        { t: '아무것도 안 산다. 통장 잔고를 확인한다', w: { keeper: 3, master: 1 }, imp: 0, p: 88, s: 90, m: 60 },
        { t: '친구 불러 내가 쏜다', w: { giver: 3 }, imp: 6, p: 40, s: 30, m: 18 }
      ]
    },
    {
      q: '3개월 뒤 큰돈이 필요하다. 지금 나는?',
      o: [
        { t: '이미 모아 뒀다', w: { keeper: 3, master: 1 }, imp: 0, p: 95, s: 95, m: 55 },
        { t: '그때 카드로 긁으면 된다', w: { flex: 2, fairy: 2 }, imp: 9, p: 15, s: 15, m: 85 },
        { t: '지금부터 최저가로 하나씩 모은다', w: { hunter: 2, master: 2 }, imp: 2, p: 82, s: 88, m: 60 },
        { t: '경험에 쓸 돈은 아껴도 여행은 간다', w: { investor: 3 }, imp: 4, p: 55, s: 40, m: 72 }
      ]
    }
  ];

  function emptyAnswers() {
    var out = [];
    for (var i = 0; i < Q.length; i++) out.push(-1);
    return out;
  }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function computeResult(answers) {
    var pts = {}, imp = 0, plan = 0, save = 0, me = 0;
    for (var k = 0; k < ORDER.length; k++) pts[ORDER[k]] = 0;
    for (var i = 0; i < Q.length; i++) {
      var qi = Q[i];
      var pick = answers[i];
      var opt = pick >= 0 && pick < qi.o.length ? qi.o[pick] : qi.o[0];
      for (var key in opt.w) if (Object.prototype.hasOwnProperty.call(opt.w, key)) pts[key] += opt.w[key];
      imp += opt.imp || 0;
      plan += opt.p || 50;
      save += opt.s || 50;
      me += opt.m || 50;
    }

    var max = 1;
    for (var m = 0; m < ORDER.length; m++) max = Math.max(max, pts[ORDER[m]]);

    var ranked = ORDER.map(function (k) {
      return { key: k, score: pts[k], pct: Math.round(pts[k] / max * 100), type: TYPES[k] };
    }).sort(function (a, b) { return b.score - a.score; });

    var top = ranked[0];
    var type = top.type;
    var impulse = clamp(Math.round(imp / (Q.length * 10) * 100), 3, 97);

    var axes = [
      { k: '계획 ↔ 즉흥', pct: Math.round(plan / Q.length), left: '계획', right: '즉흥', color: '#6C4CF1' },
      { k: '아끼기 ↔ 쓰기', pct: Math.round(save / Q.length), left: '아끼기', right: '쓰기', color: '#0FA98F' },
      { k: '나 ↔ 남', pct: Math.round(me / Q.length), left: '나', right: '남', color: '#F2366E' }
    ];

    var level = impulse >= 75 ? '충동 지수 위험' : impulse >= 55 ? '충동 지수 주의' : impulse >= 35 ? '충동 지수 보통' : '충동 지수 안정';

    var plain = [
      '💸 내 지갑 타입은 ' + type.emoji + ' ' + type.name,
      '“' + type.tag + '”',
      '충동구매 지수 ' + impulse + '% (' + level + ')',
      '',
      type.desc,
      '',
      '[소비 팩폭] ' + type.spend,
      '[주의] ' + type.risk,
      '[처방전] ' + type.rx,
      '',
      '재미로 보는 소비 성향 테스트입니다.'
    ].join('\n');

    return {
      answers: answers.slice(),
      type: type,
      key: top.key,
      pct: top.pct,
      ranked: ranked,
      top3: ranked.slice(0, 3),
      impulse: impulse,
      level: level,
      axes: axes,
      plain: plain
    };
  }

  function shareText(res, url) {
    return '💸 소비 MBTI 검사\n' +
      '내 지갑은 ' + res.type.emoji + ' ' + res.type.name + '\n' +
      '충동구매 지수 ' + res.impulse + '%\n' +
      '“' + res.type.tag + '”\n' +
      '너는 어떤 지갑일까 👉 ' + url;
  }

  root.MoneyCore = {
    Q: Q,
    TYPES: TYPES,
    ORDER: ORDER,
    emptyAnswers: emptyAnswers,
    computeResult: computeResult,
    shareText: shareText
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

/* ===== darkmbti-core.js ===== */
/* =====================================================================
   darkmbti-core · 😈 흑화 MBTI · 숨겨진 본성 (DOM 의존 없음)

   - 질문 6개(+MBTI 선택) → 평소 가면 vs 스트레스 때 튀어나오는 흑화 본성
   - 흑화 유형 8종 · 흑화 트리거 · 다루는 법 · 흑화 게이지
   - 재미로 보는 콘텐츠입니다(심리 진단이 아닙니다).
   ===================================================================== */
(function (root) {
  'use strict';

  var TYPES = {
    blade: {
      emoji: '\uD83D\uDD2A', name: '냉소 모드',
      tag: '“괜찮아” 대신 “그래서요?”',
      desc: '화가 나면 목소리가 낮아지고 말이 정확해진다. 감정이 아니라 팩트로 사람을 긁는다.',
      dark: '평소엔 무던한데 흑화하면 말이 칼이 된다. 상대가 아픈 지점을 정확히 알고 거기를 찌른다.',
      trig: ['무시당했다고 느낄 때', '같은 실수가 반복될 때', '내 말이 안 통한다고 판단될 때'],
      handle: ['대화를 잠깐 끊고 “지금 화나 있어”라고 말해 주기', '감정이 아니라 사안으로 돌아오기: “이 부분만 다시 말해 줄래”'],
      signal: '말수가 확 줄고 존댓말이 정확해진다',
      safe: '“네 말이 맞아. 내가 다시 들을게.”',
      meme: '상처는 안 남기려고 했는데 정확도가 너무 높았다'
    },
    storm: {
      emoji: '\uD83C\uDF2A\uFE0F', name: '폭주 모드',
      tag: '“일단 소리부터 나온다, 미안하다는 건 나중에”',
      desc: '감정이 차오르면 즉시 터진다. 터지고 30분 뒤에 후회하는 게 세트다.',
      dark: '흑화하면 말이 빨라지고 목소리가 커진다. 논리보다 억울함이 먼저 나와서 하고 싶은 말만 남는다.',
      trig: ['부당하다고 느끼는 순간', '누가 내 말을 자를 때', '피곤함이 한계일 때'],
      handle: ['터지기 전에 “잠깐만” 하고 10분 자리 뜨기', '감정이 아니라 결론부터: “나는 이게 unfair해서 그래”'],
      signal: '말이 빨라지고 손이 먼저 움직인다',
      safe: '“천천히 말해도 돼. 다 들을게.”',
      meme: '3분 뒤의 내가 어제의 나를 비난한다'
    },
    ice: {
      emoji: '\uD83E\uDDCA', name: '완전 차단',
      tag: '“읽었어. 그리고 끝.”',
      desc: '화가 나면 입을 닫는다. 싸우는 대신 관계의 문을 조용히 닫는다.',
      dark: '흑화하면 읽씹·잠수·손절이 한 번에 온다. 상대는 왜 그런지 모른 채 차단당한다.',
      trig: ['같은 상처를 두 번 받았을 때', '설명해도 안 바뀔 것 같을 때', '내 경계를 넘었을 때'],
      handle: ['닫기 전에 한 문장만: “지금은 대화하기 싫어, 내일 얘기하자”', '차단은 하루 뒤에 결정하기'],
      signal: '답장이 짧아지다가 사라진다',
      safe: '“네가 지금 말하고 싶지 않은 거 알아. 기다릴게.”',
      meme: '손절 버튼은 늘 손 닿는 곳에 있다'
    },
    mask: {
      emoji: '\uD83C\uDFAD', name: '가면 유지',
      tag: '“난 괜찮아” (제일 안 괜찮은 사람)',
      desc: '속으로는 다 삭히고 겉으로는 웃는다. 주변은 이 사람이 화난 줄 모른다.',
      dark: '흑화해도 티가 안 난다. 대신 어느 날 갑자기 관계를 정리하고, 그제서야 주변이 알아챈다.',
      trig: ['서운함을 말했는데 넘어갔을 때', '내가 참는 걸 당연하게 여길 때', '혼자 다 감당할 때'],
      handle: ['“괜찮아” 대신 “지금 좀 서운해”라고 한 번만 말하기', '화난 이유를 메모해서 하루 뒤에 전달하기'],
      signal: '더 잘해 주고 더 웃는다, 그런데 눈이 안 웃는다',
      safe: '“너 괜찮아? 진짜로.”',
      meme: '가면을 벗는 순간이 관계의 마지막 장면이다'
    },
    honey: {
      emoji: '\uD83C\uDF6F', name: '과잉 친절',
      tag: '“괜찮아, 다 내가 할게” (속으로는 아님)',
      desc: '화가 나면 더 친절해진다. 웃으면서 선을 긋는 방식이다.',
      dark: '흑화하면 다 해 주다가 갑자기 손을 뗀다. 상대는 왜인지 모르고 “왜 갑자기?”라고 한다.',
      trig: ['호의가 당연해질 때', '내 몫까지 떠넘겨질 때', '고마움 없이 요구받을 때'],
      handle: ['“이번엔 못 해”를 한 번만 말해 보기', '친절에도 예산이 있다는 걸 인정하기'],
      signal: '말이 더 다정해지고 오히려 거리가 생긴다',
      safe: '“고마워. 이번엔 내가 할게.”',
      meme: '다정함이 마지막 경고일 때가 있다'
    },
    venom: {
      emoji: '\uD83D\uDC0D', name: '계획적 응징',
      tag: '“기억해 뒀다가 정확히 갚아준다”',
      desc: '그 자리에서 화내지 않는다. 대신 날짜와 상황을 다 기억해 두고 나중에 정확히 갚는다.',
      dark: '흑화하면 감정이 아니라 계산으로 움직인다. 상대는 왜 이렇게 됐는지 뒤늦게 이해한다.',
      trig: ['공개적으로 무시당했을 때', '약속을 가볍게 어겼을 때', '내 신뢰를 우습게 봤을 때'],
      handle: ['응징 대신 그 자리에서 “이건 선 넘었어” 말하기', '기억을 곱씹는 대신 기준을 문서처럼 정리해 두기'],
      signal: '웃으면서 “그랬구나” 하고 조용히 기록한다',
      safe: '“아까 일, 내가 잘못했어. 미안해.”',
      meme: '복수는 차갑게, 데미지는 정확하게'
    },
    swamp: {
      emoji: '\uD83E\uDD72', name: '자책 늪',
      tag: '“다 내 탓이야” (사실은 아닌데)',
      desc: '화가 나야 할 상황에서 먼저 자신을 의심한다. 남의 잘못까지 자기 몫으로 가져온다.',
      dark: '흑화하면 잠을 못 자고 혼자 재생한다. 상대는 이 사람이 화난 줄 모르고, 이 사람은 점점 작아진다.',
      trig: ['관계가 어긋났을 때', '피곤하고 잠이 부족할 때', '칭찬 없이 오래 일했을 때'],
      handle: ['“내 몫”과 “남의 몫”을 종이에 나눠 적기', '밤 11시 이후에는 중요 판단 금지'],
      signal: '사과를 먼저 하고 말수가 줄어든다',
      safe: '“너 잘못 아니야. 내가 말해 줄게.”',
      meme: '세상에서 제일 무거운 가방은 내가 든 남의 짐'
    },
    escape: {
      emoji: '\uD83D\uDEAA', name: '도주 모드',
      tag: '“권태기도 그렇고 잠수도 그렇고”',
      desc: '답답해지면 자리를 뜬다. 연락을 끊고 혼자 어딘가로 사라진다.',
      dark: '흑화하면 계획 없이 떠난다. 문제를 해결하는 대신 지워 버리면 마음이 편해진다.',
      trig: ['관계가 무거워질 때', '선택을 강요받을 때', '설명을 계속 요구받을 때'],
      handle: ['사라지기 전에 “오늘은 연락 어려워” 한 줄 남기기', '도망 대신 시간 제한 두기: “내일 저녁에 다시 얘기해”'],
      signal: '답장이 늦어지고 혼자만의 시간이 급격히 늘어난다',
      safe: '“도망가도 돼. 다만 언제 돌아올지 알려 줘.”',
      meme: '가장 빠른 해결책은 늘 비행기 표'
    }
  };

  var ORDER = ['blade', 'storm', 'ice', 'mask', 'honey', 'venom', 'swamp', 'escape'];

  var MBTI_MASK = {
    ISTJ: '“괜찮습니다” 세 글자로 모든 감정을 덮는다',
    ISFJ: '다 챙겨 주고 “난 안 괜찮아도 돼”라고 말한다',
    INFJ: '다 이해한 얼굴로 웃고, 혼자 결론을 내린다',
    INTJ: '감정을 빼고 사실만 말한다, 그래서 더 차갑게 들린다',
    ISTP: '“그럴 수 있지” 하고 넘기고 혼자 정리한다',
    ISFP: '웃고 있는데 눈은 이미 다른 곳을 본다',
    INFP: '“난 괜찮아”라고 말하고 방에 들어간다',
    INTP: '반박하지 않고 조용히 대화를 끝낸다',
    ESTP: '농담으로 넘기고 그 자리에서 잊는 척한다',
    ESFP: '더 크게 웃어서 분위기를 덮는다',
    ENFP: '“완전 괜찮아!”라고 말하고 연락을 줄인다',
    ENTP: '웃으면서 한 번 더 찌르고 상대 반응을 본다',
    ESTJ: '업무적으로 정확하게 말해서 더 무섭다',
    ESFJ: '더 챙기면서 “난 괜찮아”라고 한다',
    ENFJ: '다독이다가 혼자 무너진다',
    ENTJ: '결론만 통보하고 대화를 끝낸다'
  };

  var Q = [
    {
      q: '화가 났을 때 제일 먼저 나타나는 반응은?',
      o: [
        { t: '목소리가 낮아지고 말이 짧아진다', w: { blade: 3 }, gauge: 6 },
        { t: '일단 소리를 내고, 나중에 후회한다', w: { storm: 3 }, gauge: 9 },
        { t: '아무 말 없이 자리를 뜬다', w: { ice: 3, escape: 1 }, gauge: 5 },
        { t: '더 웃으면서 더 친절해진다', w: { honey: 3 }, gauge: 4 }
      ]
    },
    {
      q: '서운한 일이 생겼을 때 나는?',
      o: [
        { t: '그 자리에서 말한다. 돌직구로', w: { storm: 2, blade: 1 }, gauge: 8 },
        { t: '참는다. 대신 머릿속에 저장한다', w: { venom: 3, mask: 1 }, gauge: 5 },
        { t: '연락을 끊는다', w: { ice: 2, escape: 2 }, gauge: 6 },
        { t: '“난 괜찮아” 하고 혼자 삭힌다', w: { mask: 3, swamp: 1 }, gauge: 3 }
      ]
    },
    {
      q: '빡친 상대에게 연락이 왔다. 나는?',
      o: [
        { t: '읽고 안 답한다', w: { ice: 3 }, gauge: 6 },
        { t: '정중하게, 그러나 아주 차갑게 답한다', w: { blade: 2, honey: 1 }, gauge: 7 },
        { t: '길게 논리적으로 따진다', w: { venom: 2, storm: 1 }, gauge: 8 },
        { t: '안 읽은 척 지운다', w: { escape: 3 }, gauge: 5 }
      ]
    },
    {
      q: '스트레스가 3일째 쌓이면?',
      o: [
        { t: '별일 아닌 일에 갑자기 폭발한다', w: { storm: 3 }, gauge: 10 },
        { t: '잠을 못 자고 혼자 재생한다', w: { swamp: 3, mask: 1 }, gauge: 6 },
        { t: '갑자기 여행을 검색한다', w: { escape: 3 }, gauge: 7 },
        { t: '사람들에게 더 잘해 준다, 티 안 나게', w: { honey: 3 }, gauge: 4 }
      ]
    },
    {
      q: '속으로 제일 자주 하는 생각은?',
      o: [
        { t: '“저 사람은 나를 우습게 봤어”', w: { venom: 2, blade: 1 }, gauge: 7 },
        { t: '“내가 왜 그랬지”', w: { swamp: 3 }, gauge: 5 },
        { t: '“그냥 다 사라졌으면”', w: { escape: 2, ice: 1 }, gauge: 6 },
        { t: '“괜찮은 척 잘하고 있어”', w: { mask: 3, honey: 1 }, gauge: 4 }
      ]
    },
    {
      q: '화가 풀리는 방식은?',
      o: [
        { t: '시간이 약이다. 혼자 정리된다', w: { ice: 2, swamp: 1 }, gauge: 4 },
        { t: '상대가 먼저 사과하면 바로 풀린다', w: { storm: 2, blade: 1 }, gauge: 6 },
        { t: '정확히 말해 주고 나면 풀린다', w: { venom: 2, blade: 1 }, gauge: 6 },
        { t: '잊은 척 웃으면서 넘어간다', w: { mask: 2, honey: 1 }, gauge: 3 }
      ]
    }
  ];

  var MBTI_CODES = ['ISTJ', 'ISFJ', 'INFJ', 'INTJ', 'ISTP', 'ISFP', 'INFP', 'INTP',
    'ESTP', 'ESFP', 'ENFP', 'ENTP', 'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ'];

  function emptyAnswers() {
    var out = [];
    for (var i = 0; i < Q.length; i++) out.push(-1);
    return out;
  }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function computeResult(answers, mbti) {
    var pts = {}, gaugeSum = 0;
    for (var k = 0; k < ORDER.length; k++) pts[ORDER[k]] = 0;
    for (var i = 0; i < Q.length; i++) {
      var qi = Q[i];
      var pick = answers[i];
      var opt = pick >= 0 && pick < qi.o.length ? qi.o[pick] : qi.o[0];
      for (var key in opt.w) if (Object.prototype.hasOwnProperty.call(opt.w, key)) pts[key] += opt.w[key];
      gaugeSum += opt.gauge || 5;
    }

    var max = 1;
    for (var m = 0; m < ORDER.length; m++) max = Math.max(max, pts[ORDER[m]]);

    var ranked = ORDER.map(function (k) {
      return { key: k, score: pts[k], pct: Math.round(pts[k] / max * 100), type: TYPES[k] };
    }).sort(function (a, b) { return b.score - a.score; });

    var top = ranked[0];
    var type = top.type;
    var code = String(mbti || '').toUpperCase();
    var maskLine = MBTI_MASK[code] || type.desc;
    var gauge = clamp(Math.round(gaugeSum / (Q.length * 10) * 100), 5, 98);
    var level = gauge >= 75 ? '흑화 임계' : gauge >= 55 ? '흑화 경계' : gauge >= 35 ? '흑화 대기' : '흑화 안정';

    var plain = [
      '😈 내 흑화 본성은 ' + type.emoji + ' ' + type.name +
        (code ? ' (' + code + ')' : ''),
      '“' + type.tag + '”',
      '흑화 게이지 ' + gauge + '% · ' + level,
      '',
      (code ? '[' + code + '의 가면] ' + maskLine : '[평소 가면] ' + type.desc),
      '[흑화 본성] ' + type.dark,
      '',
      '[흑화 트리거]',
      '· ' + type.trig[0],
      '· ' + type.trig[1],
      '· ' + type.trig[2],
      '',
      '[다루는 법]',
      '· ' + type.handle[0],
      '· ' + type.handle[1],
      '',
      '재미로 보는 콘텐츠입니다. 힘든 일이 오래 이어지면 전문 상담을 권해요.'
    ].join('\n');

    return {
      answers: answers.slice(),
      mbti: code,
      type: type,
      key: top.key,
      pct: top.pct,
      ranked: ranked,
      top3: ranked.slice(0, 3),
      gauge: gauge,
      level: level,
      maskLine: maskLine,
      plain: plain
    };
  }

  function shareText(res, url) {
    return '😈 흑화 MBTI 검사\n' +
      '내 흑화 본성은 ' + res.type.emoji + ' ' + res.type.name +
      (res.mbti ? ' (' + res.mbti + ')' : '') + '\n' +
      '흑화 게이지 ' + res.gauge + '%\n' +
      '“' + res.type.tag + '”\n' +
      '너의 흑화는? 👉 ' + url;
  }

  root.DarkMbtiCore = {
    Q: Q,
    TYPES: TYPES,
    ORDER: ORDER,
    MBTI_CODES: MBTI_CODES,
    MBTI_MASK: MBTI_MASK,
    emptyAnswers: emptyAnswers,
    computeResult: computeResult,
    shareText: shareText
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

/* ===== app2.js ===== */
/* =====================================================================
   app2 · 김카마 놀이터 신규 5종 화면 (MBTI · MBTI궁합 · 단톡방 · 소비 · 흑화)
   - app.js 보다 먼저 로드되어 window.KP_EXTRA 에 5개 기계를 담습니다.
   - 공통 조각은 app.js 가 window.K.ui 로 노출합니다(렌더 시점에 접근).
   ===================================================================== */
(function () {
  'use strict';

  var K = window.K;
  var esc = K.esc, $ = K.$, $$ = K.$$;
  var MB = window.MbtiCore, MC = window.MbtiChemiCore, PC = window.PartyCore,
    MO = window.MoneyCore, DK = window.DarkMbtiCore;
  var U = null;
  function ui() { if (!U) U = window.K.ui; return U; }

  function axisRow(ax) {
    var rightPct = 100 - ax.leftPct;
    return '<div class="bar-row"><span class="lb">' + esc(ax.letter) + '</span>' +
      '<span class="tr"><i style="width:' + ax.leftPct + '%;background:' + ax.color + '"></i></span>' +
      '<span class="vl">' + ax.pct + '%</span></div>' +
      '<div style="font-size:10.5px;color:#9C9AA8;font-weight:700;margin:2px 0 0 43px">' +
      esc(ax.aName) + ' ' + ax.leftPct + '% · ' + esc(ax.bName) + ' ' + rightPct + '%</div>';
  }

  function rankRows(list) {
    var total = 0, i;
    for (i = 0; i < list.length; i++) total += list[i].score || 0;
    if (!total) total = 1;
    return list.map(function (r, j) {
      var share = Math.round((r.score || 0) / total * 100);
      return '<div class="bar-row"><span class="lb" style="width:22px">' + (j + 1) + '</span>' +
        '<span class="tr"><i style="width:' + Math.min(100, share * 2) + '%;background:' + (j === 0 ? '#6C4CF1' : '#C9C3E8') + '"></i></span>' +
        '<span class="vl" style="width:78px;text-align:right">' + r.type.emoji + ' ' + share + '%</span></div>' +
        '<div style="font-size:10.5px;color:#9C9AA8;font-weight:800;margin:2px 0 0 31px">' + esc(r.type.name) + '</div>';
    }).join('');
  }

  /* 상위 유형의 비중(%) — 등급 배지에 사용 */
  function topShare(list) {
    var total = 0, i;
    for (i = 0; i < list.length; i++) total += list[i].score || 0;
    if (!total) return 0;
    return Math.round((list[0].score || 0) / total * 100);
  }

  /* 라벨이 3글자여도 줄바꿈되지 않는 축 막대 */
  function axisBar(label, pct, color) {
    return '<div class="bar-row"><span class="lb" style="width:52px">' + esc(label) + '</span>' +
      '<span class="tr"><i style="width:' + K.clamp(pct, 0, 100) + '%;background:' + color + '"></i></span>' +
      '<span class="vl">' + pct + '</span></div>';
  }

  function restart(label, id) {
    return '<div class="actions"><button class="btn btn-line btn-sm" type="button" id="' + id + '">' + label + '</button></div>';
  }

  /* =================================================================
     A · 🧬 1분 초간단 MBTI & 팩폭 카드
     ================================================================= */
  var mbtiMachine = {
    id: 'mbti', emoji: '\uD83E\uDDEC', name: 'MBTI 검사', accent: '#7B5CFF', accent2: '#B9A6FF',
    desc: '8문항으로 16유형 · 겉과 속 팩폭',
    render: function (root) {
      var st = { result: null };
      root.innerHTML = ui().head(mbtiMachine) +
        '<div id="mb-intro"><section class="panel"><h3>1분이면 끝나는 MBTI</h3>' +
        '<p class="psub">E/I · S/N · T/F · J/P 각 2문항, 총 8문항입니다. 정답은 없어요. 끌리는 쪽을 누르세요.</p>' +
        '<div class="tag-row"><span>8문항</span><span>약 1분</span><span>겉모습 vs 속마음</span><span>팩폭 포함</span></div>' +
        '<div class="actions"><button class="btn btn-primary" type="button" id="mb-start" style="background:' + mbtiMachine.accent + '">🧬 검사 시작</button></div>' +
        '<p class="foot" style="text-align:left;margin-top:10px">정식 MBTI 진단이 아니라 재미로 보는 8문항 검사입니다. 결과는 저장되지 않아요.</p>' +
        '</section></div><div id="mb-body"></div>';

      $('#mb-start', root).addEventListener('click', function () {
        var data = {
          questions: MB.Q.map(function (q) {
            return { q: q.q, opts: q.o.map(function (o) { return { label: o.t }; }) };
          })
        };
        ui().startFlow($('#mb-body', root), data, function (answers) { show(answers); });
      });

      function show(answers) {
        var res = MB.computeResult(answers);
        var t = res.type;
        var axesHtml = res.axes.map(function (ax, i) {
          ax.color = ['#6C4CF1', '#0FA98F', '#F2366E', '#E08A1E'][i] || '#6C4CF1';
          return axisRow(ax);
        }).join('');

        var intro = $('#mb-intro', root);
        if (intro) intro.style.display = 'none';
        var out = $('#mb-body', root);
        out.innerHTML = '<section class="panel">' +
          '<div class="res-hero"><div class="em">' + t.emoji + '</div>' +
          '<div class="nm">' + esc(res.code) + ' · ' + esc(t.nick) + '</div>' +
          '<div class="tg">' + esc(t.tag) + '</div>' +
          '<div class="code">유형 선명도 ' + res.strength + '%</div></div>' +
          '<div class="blk"><h4>네 글자 밸런스</h4>' + axesHtml + '</div>' +
          '<div class="blk"><h4>겉모습</h4><p>' + esc(t.outer) + '</p></div>' +
          '<div class="blk"><h4>속마음</h4><p>' + esc(t.inner) + '</p></div>' +
          '<div class="blk"><h4>💕 연애 팩폭</h4><p>' + esc(t.love) + '</p></div>' +
          '<div class="blk"><h4>🤝 인간관계 팩폭</h4><p>' + esc(t.social) + '</p></div>' +
          '<div class="blk"><h4>조심할 점</h4><p>' + esc(t.care) + '</p></div>' +
          '<div class="blk"><h4>찰떡 상대</h4><p>' + esc(t.match) + '</p></div>' +
          '<div class="tagline" style="margin-top:10px">' + t.traits.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' +
          ui().actionsHtml() +
          restart('↺ 다시 검사하기', 'mb-again') +
          '</section>';

        var shareText = MB.shareText(res, K.urlOf('#mbti'));
        ui().bindActions(out, {
          hash: '#mbti',
          title: 'MBTI 검사 · 김카마 놀이터',
          text: res.plain,
          shareText: function () { return shareText; },
          card: function () {
            return ui().cardBase(mbtiMachine, {
              emoji: t.emoji,
              title: res.code + ' · ' + t.nick,
              subtitle: t.tag,
              badge: '선명도 ' + res.strength + '%',
              filename: 'kimkama-mbti.png',
              blocks: [
                { type: 'hero', label: '내 유형', value: res.code, sub: t.nick },
                { type: 'text', title: '겉모습', body: t.outer, maxLines: 3 },
                { type: 'text', title: '속마음', body: t.inner, maxLines: 3 },
                { type: 'text', title: '연애 팩폭', body: t.love, maxLines: 3 },
                { type: 'chips', items: t.traits }
              ]
            });
          }
        });
        $('#mb-again', root).addEventListener('click', function () { K.render(); });
        window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.pageYOffset - 110));
      }
    }
  };

  /* =================================================================
     B · 🤝 MBTI 궁합 · 환상/환장 케미
     ================================================================= */
  var mbtiChemiMachine = {
    id: 'mbtichemi', emoji: '\uD83E\uDD1D', name: 'MBTI 궁합', accent: '#F2366E', accent2: '#FF9BB4',
    desc: '16×16 환상·환장 케미 점수',
    render: function (root, params) {
      function opts(sel) {
        return '<option value="">MBTI 선택</option>' + MC.CODES.map(function (c) {
          return '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + c + ' · ' + MC.INFO[c].nick + '</option>';
        }).join('');
      }
      var a0 = params && MC.isValid(params.a) ? String(params.a).toUpperCase() : '';
      var b0 = params && MC.isValid(params.b) ? String(params.b).toUpperCase() : '';

      root.innerHTML = ui().head(mbtiChemiMachine) +
        '<section class="panel"><h3>둘의 MBTI를 골라 주세요</h3>' +
        '<p class="psub">점수는 네 글자가 맞고 틀린 조합으로 계산합니다. 그래서 같은 조합은 언제나 같은 점수가 나와요.</p>' +
        '<div class="row2"><div class="field"><label for="mc-a">내 MBTI</label><select id="mc-a">' + opts(a0) + '</select></div>' +
        '<div class="field"><label for="mc-b">상대 MBTI</label><select id="mc-b">' + opts(b0) + '</select></div></div>' +
        '<div class="actions"><button class="btn btn-primary" type="button" id="mc-run" style="background:' + mbtiChemiMachine.accent + '">🤝 케미 보기</button>' +
        '<button class="btn btn-line" type="button" id="mc-swap" style="flex:0 0 92px">⇄ 바꾸기</button></div>' +
        '<p class="foot" style="text-align:left;margin-top:10px">보낸 링크에 두 사람 MBTI가 담겨 있어요. 친구가 열면 바로 같은 결과가 나옵니다.</p>' +
        '</section><div id="mc-body"></div>';

      $('#mc-swap', root).addEventListener('click', function () {
        var a = $('#mc-a', root).value, b = $('#mc-b', root).value;
        $('#mc-a', root).value = b; $('#mc-b', root).value = a;
      });

      $('#mc-run', root).addEventListener('click', function () {
        var a = $('#mc-a', root).value, b = $('#mc-b', root).value;
        if (!a || !b) { K.toast('두 사람 MBTI를 모두 골라 주세요.'); return; }
        show(a, b);
      });

      if (a0 && b0) show(a0, b0);

      function show(a, b) {
        var res = MC.buildChemi(a, b);
        if (!res) { K.toast('MBTI를 다시 확인해 주세요.'); return; }
        var out = $('#mc-body', root);
        out.innerHTML = '<section class="panel">' +
          '<div class="res-hero"><div class="em">' + res.grade.emoji + '</div>' +
          '<div class="nm">' + esc(res.a.code) + ' × ' + esc(res.b.code) + '</div>' +
          '<div class="tg">' + esc(res.a.emoji) + ' ' + esc(res.a.nick) + ' · ' + esc(res.b.emoji) + ' ' + esc(res.b.nick) + '</div>' +
          '<div class="code">' + esc(res.grade.name) + '</div></div>' +
          ui().scoreRing(res.score, '총 케미', res.grade.color) +
          '<div class="blk"><p style="text-align:center;font-weight:800;color:' + res.grade.color + '">' + esc(res.grade.line) + '</p>' +
          '<p style="text-align:center;margin-top:6px;color:#6C6B7A">' + esc(res.headline) + '</p></div>' +
          '<div class="blk"><h4>케미 밸런스</h4>' + res.bars.map(function (b2) {
            return ui().barRow(b2.k, b2.pct, b2.color, b2.pct);
          }).join('') + '</div>' +
          '<div class="blk"><h4>💞 환상 포인트</h4>' + res.reasons.slice(0, 3).map(function (r) {
            return '<p>· ' + esc(r) + '</p>';
          }).join('') + '</div>' +
          '<div class="blk"><h4>🌶️ 환장 포인트</h4>' + res.fights.slice(0, 3).map(function (r) {
            return '<p>· ' + esc(r) + '</p>';
          }).join('') + '</div>' +
          '<div class="blk"><h4>🛠️ 대처법</h4>' + res.fixes.slice(0, 3).map(function (r) {
            return '<p>· ' + esc(r) + '</p>';
          }).join('') + '</div>' +
          ui().actionsHtml() +
          '</section>';

        var hash = '#mbtichemi?a=' + res.a.code + '&b=' + res.b.code;
        var shareText = MC.shareText(res, K.urlOf(hash));
        ui().bindActions(out, {
          hash: hash,
          title: 'MBTI 궁합 · 김카마 놀이터',
          text: res.plain,
          shareText: function () { return shareText; },
          card: function () {
            return ui().cardBase(mbtiChemiMachine, {
              emoji: res.grade.emoji,
              title: res.a.code + ' × ' + res.b.code,
              subtitle: res.grade.name + ' · ' + res.score + '점',
              badge: res.score + '점',
              filename: 'kimkama-mbtichemi.png',
              blocks: [
                { type: 'hero', label: '총 케미', value: res.score + '점', sub: res.grade.name },
                { type: 'text', title: '환상 포인트', body: res.reasons[0], maxLines: 4 },
                { type: 'text', title: '환장 포인트', body: res.fights[0], maxLines: 3 },
                { type: 'text', title: '대처법', body: res.fixes[0], maxLines: 3 }
              ]
            });
          }
        });
        window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.pageYOffset - 110));
      }
    }
  };

  /* =================================================================
     C · 🍻 단톡방·술자리 포지션 테스트
     ================================================================= */
  var partyMachine = {
    id: 'party', emoji: '\uD83C\uDF7B', name: '단톡방 포지션', accent: '#E08A1E', accent2: '#FFC46B',
    desc: '모임·술자리에서 내 자리는?',
    render: function (root) {
      root.innerHTML = ui().head(partyMachine) +
        '<div id="pt-intro"><section class="panel"><h3>모임에서 나는 어떤 사람?</h3>' +
        '<p class="psub">질문 6개, 1분이면 끝. 총무형부터 잠수형까지 9가지 포지션으로 알려 드립니다.</p>' +
        '<div class="tag-row"><span>6문항</span><span>9가지 포지션</span><span>단톡방 팩폭</span></div>' +
        '<div class="actions"><button class="btn btn-primary" type="button" id="pt-start" style="background:' + partyMachine.accent + '">🍻 테스트 시작</button></div>' +
        '</section></div><div id="pt-body"></div>';

      $('#pt-start', root).addEventListener('click', function () {
        var data = {
          questions: PC.Q.map(function (q) {
            return { q: q.q, opts: q.o.map(function (o) { return { label: o.t }; }) };
          })
        };
        ui().startFlow($('#pt-body', root), data, function (answers) { show(answers); });
      });

      function show(answers) {
        var res = PC.computeResult(answers);
        var t = res.type;
        var intro = $('#pt-intro', root);
        if (intro) intro.style.display = 'none';
        var out = $('#pt-body', root);
        out.innerHTML = '<section class="panel">' +
          '<div class="res-hero"><div class="em">' + t.emoji + '</div>' +
          '<div class="nm">' + esc(t.name) + '</div>' +
          '<div class="tg">' + esc(t.tag) + '</div></div>' +
          '<div class="blk"><h4>내 포지션 지수</h4>' + rankRows(res.top3) + '</div>' +
          '<div class="blk"><h4>이런 사람이에요</h4><p>' + esc(t.desc) + '</p></div>' +
          '<div class="blk"><h4>💬 단톡방 팩폭</h4><p>' + esc(t.chat) + '</p></div>' +
          '<div class="blk"><h4>강점</h4><p>' + esc(t.strong) + '</p></div>' +
          '<div class="blk"><h4>⚠️ 민폐 포인트</h4><p>' + esc(t.warn) + '</p></div>' +
          '<div class="blk"><h4>찰떡 파트너</h4><p>' + esc(t.buddy) + '</p></div>' +
          '<div class="blk"><h4>한 줄 밈</h4><p>' + esc(t.meme) + '</p></div>' +
          ui().actionsHtml() +
          restart('↺ 다시 하기', 'pt-again') +
          '</section>';

        var shareText = PC.shareText(res, K.urlOf('#party'));
        ui().bindActions(out, {
          hash: '#party',
          title: '단톡방 포지션 · 김카마 놀이터',
          text: res.plain,
          shareText: function () { return shareText; },
          card: function () {
            return ui().cardBase(partyMachine, {
              emoji: t.emoji,
              title: t.name,
              subtitle: t.tag,
              badge: '적합도 ' + topShare(res.ranked) + '%',
              filename: 'kimkama-party.png',
              blocks: [
                { type: 'hero', label: '내 포지션', value: t.name, sub: t.meme },
                { type: 'text', title: '단톡방 팩폭', body: t.chat, maxLines: 3 },
                { type: 'text', title: '강점', body: t.strong, maxLines: 2 },
                { type: 'text', title: '주의', body: t.warn, maxLines: 3 }
              ]
            });
          }
        });
        $('#pt-again', root).addEventListener('click', function () { K.render(); });
        window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.pageYOffset - 110));
      }
    }
  };

  /* =================================================================
     D · 💸 소비 MBTI · 돈 쓰는 성향
     ================================================================= */
  var moneyMachine = {
    id: 'money', emoji: '\uD83D\uDCB8', name: '소비 MBTI', accent: '#0FA98F', accent2: '#5FD9C2',
    desc: '내 지갑 타입과 충동구매 지수',
    render: function (root) {
      root.innerHTML = ui().head(moneyMachine) +
        '<div id="mn-intro"><section class="panel"><h3>내 지갑은 어떤 타입?</h3>' +
        '<p class="psub">질문 6개로 지갑 타입 8종과 충동구매 지수를 뽑습니다. 금액은 절대 묻지 않아요.</p>' +
        '<div class="tag-row"><span>6문항</span><span>지갑 8종</span><span>충동구매 지수</span><span>한 줄 처방전</span></div>' +
        '<div class="actions"><button class="btn btn-primary" type="button" id="mn-start" style="background:' + moneyMachine.accent + '">💸 테스트 시작</button></div>' +
        '</section></div><div id="mn-body"></div>';

      $('#mn-start', root).addEventListener('click', function () {
        var data = {
          questions: MO.Q.map(function (q) {
            return { q: q.q, opts: q.o.map(function (o) { return { label: o.t }; }) };
          })
        };
        ui().startFlow($('#mn-body', root), data, function (answers) { show(answers); });
      });

      function show(answers) {
        var res = MO.computeResult(answers);
        var t = res.type;
        var intro = $('#mn-intro', root);
        if (intro) intro.style.display = 'none';
        var out = $('#mn-body', root);
        out.innerHTML = '<section class="panel">' +
          '<div class="res-hero"><div class="em">' + t.emoji + '</div>' +
          '<div class="nm">' + esc(t.name) + '</div>' +
          '<div class="tg">' + esc(t.tag) + '</div>' +
          '<div class="code">' + esc(res.level) + '</div></div>' +
          ui().scoreRing(res.impulse, '충동구매 지수', moneyMachine.accent) +
          '<div class="blk"><h4>소비 축</h4>' + res.axes.map(function (a) {
            return axisBar(a.left, a.pct, a.color) +
              '<div style="font-size:10.5px;color:#9C9AA8;font-weight:700;margin:2px 0 0 43px">' +
              esc(a.left) + ' ' + a.pct + '% · ' + esc(a.right) + ' ' + (100 - a.pct) + '%</div>';
          }).join('') + '</div>' +
          '<div class="blk"><h4>내 지갑 지수</h4>' + rankRows(res.top3) + '</div>' +
          '<div class="blk"><h4>이런 사람이에요</h4><p>' + esc(t.desc) + '</p></div>' +
          '<div class="blk"><h4>💸 소비 팩폭</h4><p>' + esc(t.spend) + '</p></div>' +
          '<div class="blk"><h4>⚠️ 주의</h4><p>' + esc(t.risk) + '</p></div>' +
          '<div class="blk" style="background:#EAFBF6;border-color:#BFEEDF"><h4>💊 한 줄 처방전</h4><p>' + esc(t.rx) + '</p></div>' +
          '<div class="tagline" style="margin-top:10px">' + t.keyword.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' +
          ui().actionsHtml() +
          restart('↺ 다시 하기', 'mn-again') +
          '</section>';

        var shareText = MO.shareText(res, K.urlOf('#money'));
        ui().bindActions(out, {
          hash: '#money',
          title: '소비 MBTI · 김카마 놀이터',
          text: res.plain,
          shareText: function () { return shareText; },
          card: function () {
            return ui().cardBase(moneyMachine, {
              emoji: t.emoji,
              title: t.name,
              subtitle: t.tag,
              badge: '충동 ' + res.impulse + '%',
              filename: 'kimkama-money.png',
              blocks: [
                { type: 'hero', label: '충동구매 지수', value: res.impulse + '%', sub: t.name },
                { type: 'score', items: res.axes.map(function (a) {
                  return { k: a.left + ' ↔ ' + a.right, pct: a.pct, v: a.pct + '%', color: a.color };
                }) },
                { type: 'text', title: '소비 팩폭', body: t.spend, maxLines: 3 },
                { type: 'text', title: '한 줄 처방전', body: t.rx, maxLines: 3 }
              ]
            });
          }
        });
        $('#mn-again', root).addEventListener('click', function () { K.render(); });
        window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.pageYOffset - 110));
      }
    }
  };

  /* =================================================================
     E · 😈 흑화 MBTI · 숨겨진 본성
     ================================================================= */
  var darkMachine = {
    id: 'darkmbti', emoji: '\uD83D\uDE08', name: '흑화 MBTI', accent: '#5B2A86', accent2: '#A56BFF',
    desc: '평소 가면 vs 숨은 흑화 본성',
    render: function (root) {
      var mbtiOpts = '<option value="">모름 · 선택 안 함</option>' + DK.MBTI_CODES.map(function (c) {
        return '<option value="' + c + '">' + c + '</option>';
      }).join('');
      root.innerHTML = ui().head(darkMachine) +
        '<div id="dk-intro"><section class="panel"><h3>평소 가면과 흑화 본성</h3>' +
        '<p class="psub">스트레스가 한계까지 쌓였을 때 튀어나오는 본성을 봅니다. MBTI는 몰라도 됩니다.</p>' +
        '<div class="field"><label for="dk-mbti">내 MBTI <span class="hint">(선택 · 넣으면 가면이 더 정확해져요)</span></label>' +
        '<select id="dk-mbti">' + mbtiOpts + '</select></div>' +
        '<div class="actions"><button class="btn btn-primary" type="button" id="dk-start" style="background:' + darkMachine.accent + '">😈 테스트 시작</button></div>' +
        '<p class="foot" style="text-align:left;margin-top:10px">재미로 보는 콘텐츠입니다. 힘든 마음이 오래 이어지면 전문 상담을 권해요.</p>' +
        '</section></div><div id="dk-body"></div>';

      $('#dk-start', root).addEventListener('click', function () {
        var mbti = $('#dk-mbti', root).value;
        var data = {
          questions: DK.Q.map(function (q) {
            return { q: q.q, opts: q.o.map(function (o) { return { label: o.t }; }) };
          })
        };
        ui().startFlow($('#dk-body', root), data, function (answers) { show(answers, mbti); });
      });

      function show(answers, mbti) {
        var res = DK.computeResult(answers, mbti);
        var t = res.type;
        var intro = $('#dk-intro', root);
        if (intro) intro.style.display = 'none';
        var out = $('#dk-body', root);
        out.innerHTML = '<section class="panel">' +
          '<div class="res-hero"><div class="em">' + t.emoji + '</div>' +
          '<div class="nm">' + esc(t.name) + (res.mbti ? ' · ' + esc(res.mbti) : '') + '</div>' +
          '<div class="tg">' + esc(t.tag) + '</div>' +
          '<div class="code">' + esc(res.level) + '</div></div>' +
          ui().scoreRing(res.gauge, '흑화 게이지', darkMachine.accent) +
          '<div class="blk"><h4>🎭 평소 가면</h4><p>' +
          (res.mbti ? '<b>' + esc(res.mbti) + '</b> — ' + esc(res.maskLine) : esc(res.maskLine)) + '</p></div>' +
          '<div class="blk"><h4>😈 흑화 본성</h4><p>' + esc(t.dark) + '</p></div>' +
          '<div class="blk"><h4>🧨 흑화 트리거</h4>' + t.trig.map(function (x) {
            return '<p>· ' + esc(x) + '</p>';
          }).join('') + '</div>' +
          '<div class="blk"><h4>👀 주변에서 알아채는 신호</h4><p>' + esc(t.signal) + '</p></div>' +
          '<div class="blk" style="background:#F6F1FB;border-color:#E3D4F4"><h4>🛠️ 다루는 법</h4>' + t.handle.map(function (x) {
            return '<p>· ' + esc(x) + '</p>';
          }).join('') + '</div>' +
          '<div class="blk"><h4>이렇게 말해 주면 안전해요</h4><p>' + esc(t.safe) + '</p></div>' +
          '<div class="blk"><h4>내 흑화 순위</h4>' + rankRows(res.top3) + '</div>' +
          ui().actionsHtml() +
          restart('↺ 다시 하기', 'dk-again') +
          '</section>';

        var shareText = DK.shareText(res, K.urlOf('#darkmbti'));
        ui().bindActions(out, {
          hash: '#darkmbti',
          title: '흑화 MBTI · 김카마 놀이터',
          text: res.plain,
          shareText: function () { return shareText; },
          card: function () {
            return ui().cardBase(darkMachine, {
              emoji: t.emoji,
              title: t.name + (res.mbti ? ' · ' + res.mbti : ''),
              subtitle: '흑화 게이지 ' + res.gauge + '% · ' + res.level,
              badge: '흑화 ' + res.gauge + '%',
              filename: 'kimkama-darkmbti.png',
              blocks: [
                { type: 'hero', label: '흑화 게이지', value: res.gauge + '%', sub: t.name },
                { type: 'text', title: '평소 가면', body: res.maskLine, maxLines: 2 },
                { type: 'text', title: '흑화 본성', body: t.dark, maxLines: 3 },
                { type: 'text', title: '흑화 트리거', body: t.trig[0], maxLines: 2 }
              ]
            });
          }
        });
        $('#dk-again', root).addEventListener('click', function () { K.render(); });
        window.scrollTo(0, Math.max(0, out.getBoundingClientRect().top + window.pageYOffset - 110));
      }
    }
  };

  window.KP_EXTRA = [mbtiMachine, mbtiChemiMachine, partyMachine, moneyMachine, darkMachine];
})();
