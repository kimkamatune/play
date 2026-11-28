/* ===== mbti-core.js ===== */
/* =====================================================================
   mbti-core · 🧬 1분 초간단 MBTI & 팩폭 카드 (DOM 의존 없음)

   - 8문항(외향/내향 · 감각/직관 · 사고/감정 · 계획/즉흥 각 2문항)
   - 16유형 판정 + 겉모습 vs 속마음 + 연애·인간관계 팩폭
   - 학습용 진단이 아니라 재미로 보는 콘텐츠입니다.
   ===================================================================== */
(function (root) {
  'use strict';

  var AXES = [
    { k: 'EI', a: 'E', b: 'I', aName: '외향', bName: '내향', label: '에너지' },
    { k: 'SN', a: 'S', b: 'N', aName: '감각', bName: '직관', label: '인식' },
    { k: 'TF', a: 'T', b: 'F', aName: '사고', bName: '감정', label: '판단' },
    { k: 'JP', a: 'J', b: 'P', aName: '계획', bName: '즉흥', label: '생활' }
  ];

  var Q = [
    {
      axis: 'EI',
      q: '주말, 에너지가 바닥났을 때 나를 살리는 건?',
      o: [
        { t: '사람을 만나면 이상하게 기운이 난다', v: 'E', w: 2 },
        { t: '집에서 아무도 안 만나야 충전된다', v: 'I', w: 2 }
      ]
    },
    {
      axis: 'EI',
      q: '처음 보는 사람들 사이에 들어갔을 때?',
      o: [
        { t: '먼저 말 걸고 분위기를 파악한다', v: 'E', w: 1 },
        { t: '누가 말 걸 때까지 조용히 관찰한다', v: 'I', w: 1 }
      ]
    },
    {
      axis: 'SN',
      q: '새 일을 맡으면 머릿속에 제일 먼저 드는 생각은?',
      o: [
        { t: '오늘 당장 뭘 해야 하는지부터 정리한다', v: 'S', w: 2 },
        { t: '이게 어디까지 커질 수 있을지 상상한다', v: 'N', w: 2 }
      ]
    },
    {
      axis: 'SN',
      q: '대화가 제일 재밌어지는 순간은?',
      o: [
        { t: '구체적인 사실과 경험담이 나올 때', v: 'S', w: 1 },
        { t: '“만약에 말이야”로 시작하는 가정이 나올 때', v: 'N', w: 1 }
      ]
    },
    {
      axis: 'TF',
      q: '친구가 “나 힘들어”라고 연락했다. 내 첫 반응은?',
      o: [
        { t: '무슨 일인지 듣고 해결책부터 같이 정리한다', v: 'T', w: 2 },
        { t: '일단 “많이 힘들었겠다”부터 말한다', v: 'F', w: 2 }
      ]
    },
    {
      axis: 'TF',
      q: '결정할 때 더 무겁게 보는 건?',
      o: [
        { t: '논리적으로 맞는가', v: 'T', w: 1 },
        { t: '사람 마음이 상하지 않는가', v: 'F', w: 1 }
      ]
    },
    {
      axis: 'JP',
      q: '여행 전날 밤, 내 가방과 머릿속은?',
      o: [
        { t: '동선·식당·예약까지 다 정해 뒀다', v: 'J', w: 2 },
        { t: '숙소만 잡았고 나머지는 가서 정한다', v: 'P', w: 2 }
      ]
    },
    {
      axis: 'JP',
      q: '마감이 일주일 남았다. 나는?',
      o: [
        { t: '오늘 조금씩 끝내 두고 마음을 놓는다', v: 'J', w: 1 },
        { t: '마지막 이틀에 몰아서 한다, 그게 집중이 잘 된다', v: 'P', w: 1 }
      ]
    }
  ];

  var TYPES = {
    ISTJ: {
      emoji: '\uD83D\uDDC2\uFE0F', nick: '조용한 원칙주의자',
      tag: '“약속은 지키고, 파일은 정렬한다”',
      outer: '말수 적고 표정 변화가 적어서 회의에서도 필요한 말만 정확히 한다. 무관심해 보인다.',
      inner: '머릿속엔 이미 3주치 일정과 예비 계획이 들어차 있다. 칭찬받으면 티는 안 내지만 하루 종일 기분이 좋다.',
      love: '좋아하는 사람에게 “밥은 먹었어?”로 시작해 5년 뒤까지 계산한다. 표현이 서툴러 무심해 보이지만 기념일은 절대 안 잊는다.',
      social: '단체에서 조용히 뒤치다꺼리를 다 하고 정작 고맙다는 말은 못 듣는다. 약속을 어기는 사람은 마음속 명단에서 조용히 지운다.',
      care: '융통성이 없다는 소리를 들을 수 있어요. 계획이 틀어지면 속으로 예민해지니 “바뀔 수 있음”을 미리 인정해 두면 편해집니다.',
      match: 'ENFP · ESFP — 나를 웃게 만드는 사람',
      traits: ['한 번 정하면 끝까지', '말보다 행동', '기억력 좋음', '루틴이 무기']
    },
    ISFJ: {
      emoji: '\uD83E\uDDFA', nick: '조용한 수호자',
      tag: '“괜찮다고 말하고 혼자 다 짊어진다”',
      outer: '다정하고 얌전하다. 모임에서 남 챙기느라 자기 얘기는 한마디도 안 한다.',
      inner: '사실 서운한 게 열 개쯤 쌓여 있는데 말을 안 해서 나만 안다. 누가 알아채 주면 하루가 다 좋아진다.',
      love: '상대를 위해 생활 패턴까지 맞춘다. 서운함을 쌓아 두다가 어느 날 갑자기 식어 버리는 게 함정.',
      social: '남이 했던 말과 좋아하는 것을 다 기억한다. 대신 자기 부탁은 끝까지 못 한다.',
      care: '거절을 못 해서 탈진하기 쉬워요. “이번엔 못 해”를 한 번만 말해도 관계는 안 깨집니다.',
      match: 'ESTP · ENTP — 나를 밖으로 꺼내 주는 사람',
      traits: ['챙김 과잉', '기억력 만렙', '속앓이 장인', '한 번 주면 계속 줌']
    },
    INFJ: {
      emoji: '\uD83C\uDF0C', nick: '마음 읽는 예언자',
      tag: '“사람 마음은 읽히는데 내 마음은 숨긴다”',
      outer: '친절하고 다정해서 누구에게나 좋은 사람으로 보인다.',
      inner: '상대의 말투·표정·톤을 다 분석해 혼자 결론까지 낸다. 이미 손절한 사람에게도 웃어 준다.',
      love: '이상형이 매우 구체적이다. 대화가 안 통하면 사흘 만에 마음이 식고, 통하면 평생을 건다.',
      social: '사람을 좋아하지만 사람 때문에 지친다. 약속이 있는 다음 날은 반드시 혼자 삭힌다.',
      care: '생각이 많아 잠을 설치고 남의 감정까지 떠안아요. “내가 다 이해할 필요는 없다”를 외워 두세요.',
      match: 'ENTP · ENFP — 대화가 끝없이 이어지는 사람',
      traits: ['눈치 만렙', '혼자 결론', '깊은 관계 선호', '다정하지만 선이 있음']
    },
    INTJ: {
      emoji: '\u265F\uFE0F', nick: '계획이 다 있는 사람',
      tag: '“말은 짧게, 계획은 5년치”',
      outer: '무뚝뚝하고 논리적이다. 감정 얘기엔 “그래서 결론이?”라고 답한다.',
      inner: '관심 있는 사람에게는 이미 혼자 100번 시뮬레이션을 돌렸다. 좋아한다는 말 대신 필요한 정보를 다 준다.',
      love: '비효율적인 연애를 싫어해 “이 사람과 5년 뒤가 그려지는가”부터 본다. 한번 정하면 잘 안 흔들린다.',
      social: '친구는 적지만 오래 간다. 의미 없는 회식은 조용히 사라진다.',
      care: '다정함이 부족해 보일 수 있어요. 결론만 말하지 말고 과정을 한 줄 덧붙이면 오해가 줄어듭니다.',
      match: 'ENFP · ENTP — 나를 예측 불가로 만드는 사람',
      traits: ['계획 5년치', '감정은 옵션', '효율 집착', '한 번 믿으면 끝까지']
    },
    ISTP: {
      emoji: '\uD83D\uDD27', nick: '조용한 해결사',
      tag: '“말 대신 손이 먼저 나간다”',
      outer: '쿨하고 무던하다. 웬만한 일엔 “그럴 수 있지”.',
      inner: '속으로는 다 계산하고 있고, 귀찮은 사람은 조용히 멀어진다. 좋아하는 사람 앞에선 갑자기 말이 없어진다.',
      love: '애정 표현보다 행동이다. 고장 난 것 고쳐 주고, 필요한 것 사다 주고, 말은 안 한다.',
      social: '모임에서 존재감 없다가 문제가 생기면 갑자기 등장해 해결한다.',
      care: '속마음을 안 말해서 상대가 답답해해요. “지금 생각 중이야” 한마디면 충분합니다.',
      match: 'ESFJ · ESTJ — 내 생활을 정리해 주는 사람',
      traits: ['말 아낌', '손이 빠름', '관심사엔 몰입', '쿨한 척']
    },
    ISFP: {
      emoji: '\uD83C\uDFA8', nick: '조용한 감성러',
      tag: '“말은 아끼고 마음은 크게 쓴다”',
      outer: '순하고 조용하다. 시키면 잘한다.',
      inner: '싫은 건 끝까지 싫다. 속으로 “이건 아니다”를 백 번 되뇌고도 겉으론 웃는다.',
      love: '좋아하면 눈에 다 보이는데 말은 못 한다. 썸에서 제일 오래 걸리는 유형.',
      social: '사람 많은 자리보다 한 명과 깊게. 좋아하는 사람에게만 다정하다.',
      care: '거절을 못 해서 끌려다니기 쉬워요. 싫은 건 싫다고 말하는 연습이 필요합니다.',
      match: 'ENFJ · ESFJ — 내 감정을 대신 말해 주는 사람',
      traits: ['조용한 고집', '감성 충만', '눈에 다 보임', '한 명만 봄']
    },
    INFP: {
      emoji: '\uD83C\uDF31', nick: '마음속 우주',
      tag: '“겉으론 괜찮아, 속으론 3부작 영화”',
      outer: '조용하고 순하다. 무해해 보인다.',
      inner: '머릿속에 세계관이 있고 혼자 있을 때 제일 행복하다. 상처는 오래 기억하고 조용히 멀어진다.',
      love: '이상이 높아 현실 연애에서 자주 실망한다. 한 번 마음을 열면 끝까지 간다.',
      social: '단톡방에서 읽고 안 답하는 편. 하지만 친한 사람 부탁은 다 들어준다.',
      care: '생각만 하다가 아무것도 못 할 수 있어요. 완벽한 타이밍을 기다리지 말고 오늘 한 줄만 시작하세요.',
      match: 'ENFJ · ENTJ — 내 세계를 현실로 끌어 주는 사람',
      traits: ['세계관 보유', '읽씹 기본', '상처 오래 기억', '한 번 열면 끝까지']
    },
    INTP: {
      emoji: '\uD83D\uDD2C', nick: '생각하는 기계',
      tag: '“결론은 아직인데 3시간째 재밌음”',
      outer: '무심하고 느긋하다. 관심 없으면 우주에서 제일 무기력.',
      inner: '관심 있는 주제에는 밤새 파고든다. 사람에게도 “이 사람은 왜 이럴까”를 분석한다.',
      love: '고백 대신 이상한 주제로 말을 건다. 상대가 못 알아들으면 혼자 접는다.',
      social: '연락은 귀찮지만 만나면 재밌다. 계획이 안 잡힌 약속은 잘 안 나간다.',
      care: '말로는 다 이해해도 행동이 늦어요. “오늘 안에 답장” 같은 최소 규칙을 정해 두세요.',
      match: 'ENFJ · ESFJ — 내 생각을 세상 말로 바꿔 주는 사람',
      traits: ['분석 본능', '답장 지연', '관심사 몰입', '말은 논리로']
    },
    ESTP: {
      emoji: '\uD83C\uDFCD\uFE0F', nick: '일단 해보는 사람',
      tag: '“고민은 3초, 실행은 3분”',
      outer: '에너지 넘치고 말이 재밌고 눈치가 빠르다.',
      inner: '사실 계산이 빠른 편이다. 지루한 사람에게는 3분도 못 쓴다.',
      love: '좋아하면 바로 직진한다. 밀당을 모르고, 식으면 그것도 바로 티가 난다.',
      social: '모임의 활력. 다만 약속을 가볍게 잡아서 주변을 피곤하게 만들기도 한다.',
      care: '충동이 앞서서 뒤처리가 남아요. 큰 지출·큰 말은 하루만 미뤄 보세요.',
      match: 'ISFJ · INFJ — 내 속도를 차분히 받아 주는 사람',
      traits: ['직진 본능', '눈치 빠름', '지루함 못 참음', '말이 재밌음']
    },
    ESFP: {
      emoji: '\uD83C\uDFA4', nick: '인간 축제',
      tag: '“오늘 재밌으면 됐다”',
      outer: '웃음 많고 친화력 최강. 모르는 사람도 3분이면 친구가 된다.',
      inner: '사실 혼자 있는 시간이 무섭다. 텐션은 사람들 앞에서 만드는 연기인 경우가 많다.',
      love: '설렘에 충실하다. 시작은 뜨겁고 유지가 숙제.',
      social: '어디를 가도 인싸. 대신 약속을 자꾸 만들고 다 지키진 못한다.',
      care: '즉흥 지출과 즉흥 약속이 발목을 잡아요. 다음 날 일정 하나는 비워 두세요.',
      match: 'ISTJ · ISFJ — 나를 안정시켜 주는 사람',
      traits: ['분위기 장악', '즉흥 지출', '혼자가 무서움', '웃음이 무기']
    },
    ENFP: {
      emoji: '\uD83D\uDD25', nick: '인간 햇빛',
      tag: '“관심사 12개, 진행 중 1개”',
      outer: '웃음 많고 말 잘하고 모든 사람에게 친절하다.',
      inner: '머릿속에서 아이디어가 계속 생겨 잠을 설치고, 갑자기 인생을 바꾸고 싶어진다.',
      love: '좋아하면 온몸으로 표현한다. 다만 열정이 식으면 연락 빈도가 눈에 띄게 줄어든다.',
      social: '친구가 진짜 많다. 깊은 관계도 많지만 정작 자기 얘기는 잘 안 한다.',
      care: '벌려 놓고 못 끝내는 일이 많아요. 동시에 3개까지만 잡는 규칙이 약입니다.',
      match: 'INTJ · INFJ — 내 불꽃을 오래 태워 주는 사람',
      traits: ['아이디어 폭발', '인간 친화력', '열정 과부하', '마무리가 숙제']
    },
    ENTP: {
      emoji: '\uD83C\uDF99\uFE0F', nick: '토론이 취미',
      tag: '“싸우려는 게 아니라 그냥 재밌어서”',
      outer: '재치 있고 말이 빠르고 자신감이 있다.',
      inner: '논쟁에서 이기고 나면 사실 미안하다. 하지만 다음에 또 한다.',
      love: '밀당을 즐기고 상대가 넘어오기를 기다린다. 재미가 없어지면 갑자기 시들해진다.',
      social: '어디서든 주목받는다. 다만 장난이 선을 넘는 순간이 있다.',
      care: '말이 빠른 만큼 상처를 남기기도 해요. “이건 농담” 한마디를 아끼지 마세요.',
      match: 'INFJ · INTJ — 내 말을 받아 치며 논리를 세워 주는 사람',
      traits: ['말빨 최강', '토론 본능', '밀당 즐김', '선 넘는 장난']
    },
    ESTJ: {
      emoji: '\uD83D\uDCCB', nick: '현실 정리왕',
      tag: '“일단 계획표부터 만들자”',
      outer: '목소리 크고 추진력 있다. 일을 잘한다.',
      inner: '주변 사람 챙기느라 혼자 피곤해진다. 배려는 하는데 말투가 세서 오해받는다.',
      love: '좋아하면 상대 인생 관리까지 해 준다. 그게 사랑인 줄 알지만 상대는 압박을 느낀다.',
      social: '모임의 총무이자 반장. 고맙다는 말과 욕을 같이 듣는다.',
      care: '말투가 명령조로 들릴 수 있어요. “해 줘”를 “같이 해 줄래?”로 바꾸면 관계가 편해집니다.',
      match: 'ISFP · INFP — 내 긴장을 풀어 주는 사람',
      traits: ['추진력', '일 잘함', '말투 강함', '책임감']
    },
    ESFJ: {
      emoji: '\uD83C\uDF70', nick: '분위기 매니저',
      tag: '“다들 괜찮아? 나는 아직 안 물어봤지만”',
      outer: '다정하고 챙김이 많고 사람을 좋아한다.',
      inner: '인정받고 싶은 마음이 크다. 서운해도 “난 괜찮아”라고 하고 혼자 삭힌다.',
      love: '상대를 위해 다 해 주고 그만큼 인정받고 싶어 한다. 무관심이 제일 큰 상처.',
      social: '연락 빠르고 약속 잘 지킨다. 대신 남 눈치를 너무 봐서 자기 선택이 없다.',
      care: '남의 평가에 흔들려요. “내가 원하는 것”을 하루 한 번 소리 내어 말해 보세요.',
      match: 'ISTP · INTP — 내 과잉 걱정을 무심하게 눌러 주는 사람',
      traits: ['챙김 본능', '인정 욕구', '연락 빠름', '눈치 과다']
    },
    ENFJ: {
      emoji: '\uD83C\uDF1F', nick: '인간 리더',
      tag: '“네 고민 들어주다가 내 하루가 끝났다”',
      outer: '따뜻하고 카리스마 있고 말을 잘한다.',
      inner: '사실 사람들 기대에 지쳐 있다. 혼자 있을 때 “나는 뭐 하고 있나” 생각이 든다.',
      love: '상대를 성장시키려 한다. 그게 고마우면서도 부담이 되는 순간이 있다.',
      social: '모임의 정신적 지주. 다만 자기 감정은 제일 마지막에 말한다.',
      care: '남을 너무 챙기다 자기를 잃어요. 하루 30분은 아무도 안 챙기는 시간으로 두세요.',
      match: 'INFP · ISFP — 내가 기대지 않아도 되는 사람',
      traits: ['카리스마', '공감 능력', '자기 감정은 뒤로', '성장 집착']
    },
    ENTJ: {
      emoji: '\uD83E\uDD81', nick: '결론부터 말하는 사람',
      tag: '“시간 아깝잖아, 핵심만 말해”',
      outer: '강하고 추진력 있고 말이 직선적이다.',
      inner: '인정 욕구가 크고 실패하면 혼자 오래 곱씹는다. 다정함을 표현할 줄 몰라서 그럴 뿐 마음은 깊다.',
      love: '상대를 파트너로 본다. “같이 성장하자”가 애정 표현.',
      social: '말이 통하는 소수와 오래 간다. 비효율적인 사람에게는 냉정해진다.',
      care: '세게 밀어붙이는 말투가 관계를 상하게 해요. 결론 앞에 “내 생각은”을 붙여 보세요.',
      match: 'INFP · ISFP — 내 속도를 늦춰 주는 사람',
      traits: ['결론 우선', '추진력', '승부욕', '표현이 서툼']
    }
  };

  function emptyAnswers() {
    var out = [];
    for (var i = 0; i < Q.length; i++) out.push(-1);
    return out;
  }

  function computeResult(answers) {
    var pts = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    for (var i = 0; i < Q.length; i++) {
      var qi = Q[i];
      var pick = answers[i];
      var opt = pick >= 0 && pick < qi.o.length ? qi.o[pick] : qi.o[0];
      pts[opt.v] += opt.w || 1;
    }

    var axes = [], code = '';
    for (var a = 0; a < AXES.length; a++) {
      var ax = AXES[a];
      var left = pts[ax.a], right = pts[ax.b];
      var total = left + right || 1;
      var leftPct = Math.round(left / total * 100);
      var letter = leftPct >= 50 ? ax.a : ax.b;
      var pct = leftPct >= 50 ? leftPct : 100 - leftPct;
      code += letter;
      axes.push({
        k: ax.k, label: ax.label,
        a: ax.a, b: ax.b, aName: ax.aName, bName: ax.bName,
        letter: letter,
        letterName: letter === ax.a ? ax.aName : ax.bName,
        pct: pct,
        leftPct: leftPct
      });
    }

    var type = TYPES[code] || TYPES.INFP;
    var strength = 0;
    for (var s = 0; s < axes.length; s++) strength += axes[s].pct;
    strength = Math.round(strength / axes.length);

    var lines = [];
    lines.push('🧬 내 MBTI는 ' + code + ' · ' + type.nick);
    lines.push('“' + type.tag + '”');
    lines.push('');
    lines.push('[겉모습] ' + type.outer);
    lines.push('[속마음] ' + type.inner);
    lines.push('');
    lines.push('[연애 팩폭] ' + type.love);
    lines.push('[인간관계 팩폭] ' + type.social);
    lines.push('');
    lines.push('[조심] ' + type.care);
    lines.push('[찰떡] ' + type.match);
    lines.push('');
    lines.push('8문항 초간단 검사 · 재미로 보는 콘텐츠입니다.');

    return {
      code: code,
      type: type,
      axes: axes,
      strength: strength,
      plain: lines.join('\n')
    };
  }

  function shareText(res, url) {
    return '🧬 1분 MBTI 검사 결과\n' +
      '나는 ' + res.code + ' · ' + res.type.nick + '\n' +
      '“' + res.type.tag + '”\n' +
      res.type.love + '\n' +
      '너도 1분이면 나옴 👉 ' + url;
  }

  root.MbtiCore = {
    Q: Q,
    AXES: AXES,
    TYPES: TYPES,
    emptyAnswers: emptyAnswers,
    computeResult: computeResult,
    shareText: shareText
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

/* ===== mbtichemi-core.js ===== */
/* =====================================================================
   mbtichemi-core · 🤝 MBTI 궁합 · 환상/환장 케미 (DOM 의존 없음)

   - 16 × 16 = 256 조합. 네 글자(E/I · S/N · T/F · J/P)의 맞고 틀림으로
     점수를 계산하므로 같은 조합은 언제나 같은 점수가 나옵니다.
   - 점수 · 등급 · 환상 포인트 · 환장 포인트 · 대처법 · 관계별 케미 바
   - 재미로 보는 콘텐츠입니다(실제 관계의 근거로 쓰지 마세요).
   ===================================================================== */
(function (root) {
  'use strict';

  var CODES = ['ISTJ', 'ISFJ', 'INFJ', 'INTJ', 'ISTP', 'ISFP', 'INFP', 'INTP',
    'ESTP', 'ESFP', 'ENFP', 'ENTP', 'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ'];

  var INFO = {
    ISTJ: { emoji: '\uD83D\uDDC2\uFE0F', nick: '원칙주의자' },
    ISFJ: { emoji: '\uD83E\uDDFA', nick: '수호자' },
    INFJ: { emoji: '\uD83C\uDF0C', nick: '예언자' },
    INTJ: { emoji: '\u265F\uFE0F', nick: '전략가' },
    ISTP: { emoji: '\uD83D\uDD27', nick: '해결사' },
    ISFP: { emoji: '\uD83C\uDFA8', nick: '감성러' },
    INFP: { emoji: '\uD83C\uDF31', nick: '마음속 우주' },
    INTP: { emoji: '\uD83D\uDD2C', nick: '사색가' },
    ESTP: { emoji: '\uD83C\uDFCD\uFE0F', nick: '일단 해봄' },
    ESFP: { emoji: '\uD83C\uDFA4', nick: '인간 축제' },
    ENFP: { emoji: '\uD83D\uDD25', nick: '인간 햇빛' },
    ENTP: { emoji: '\uD83C\uDF99\uFE0F', nick: '토론가' },
    ESTJ: { emoji: '\uD83D\uDCCB', nick: '정리왕' },
    ESFJ: { emoji: '\uD83C\uDF70', nick: '분위기 메이커' },
    ENFJ: { emoji: '\uD83C\uDF1F', nick: '리더' },
    ENTJ: { emoji: '\uD83E\uDD81', nick: '통솔자' }
  };

  var GRADES = [
    { min: 100, name: '운명의 짝', emoji: '\uD83D\uDC9E', color: '#E4326B', line: '이 정도면 주변에서 “너희 둘 뭐야?” 소리 듣는 사이입니다.' },
    { min: 88, name: '천생연분', emoji: '\uD83D\uDC95', color: '#F2366E', line: '태어난 달이 같다는 소리 들을 조합. 서로가 서로의 번역기입니다.' },
    { min: 82, name: '티키타카', emoji: '\uD83C\uDFBE', color: '#6C4CF1', line: '말이 주고받기 좋은 사이. 하루에 한 번은 서로 웃깁니다.' },
    { min: 76, name: '편안한 단짝', emoji: '\uD83E\uDEF6', color: '#4C6EF5', line: '설렘보다 편안함. 오래 가는 쪽은 이 조합이 많습니다.' },
    { min: 69, name: '노력형 케미', emoji: '\uD83D\uDEE0\uFE0F', color: '#0FA98F', line: '노력하면 좋아지고, 방치하면 서먹해지는 사이입니다.' },
    { min: 62, name: '티격태격', emoji: '\uD83C\uDF36\uFE0F', color: '#E08A1E', line: '싸우다가도 결국 다시 붙는, 재미는 확실한 조합입니다.' },
    { min: 0, name: '환장의 짝꿍', emoji: '\uD83D\uDE42', color: '#83818F', line: '왜 자꾸 엮이는지는 둘만 아는 조합. 거리 조절이 핵심입니다.' }
  ];

  var TEXT = {
    sn: {
      N: '둘 다 직관(N)이라 대화가 3단계를 건너뛰어도 서로 알아듣습니다. 말이 짧아도 통하는 게 이 조합의 최대 무기.',
      S: '둘 다 현실 감각(S)이 좋아서 약속과 일 처리가 깔끔합니다. “이 사람은 말한 대로 한다”는 안정감이 큽니다.',
      X: '한쪽은 눈앞의 사실을, 한쪽은 그 너머 가능성을 봅니다. 서로에게 없는 시야를 가진, 대체 불가능한 조합.'
    },
    tf: {
      X: 'T의 팩트와 F의 공감이 맞물리면 문제 해결과 위로를 동시에 합니다. 말투만 번역하면 최강.',
      T: '둘 다 논리로 말해서 싸워도 결론이 빨리 납니다. 서운함을 말로 안 해서 오래 끄는 게 유일한 함정.',
      F: '둘 다 상대 기분을 먼저 보다 보니 양보만 하다가 속앓이를 합니다. 마음은 가장 따뜻한 조합.'
    },
    jp: {
      J: '둘 다 계획형이라 여행·약속이 매끄럽습니다. 계획이 틀어질 때 둘 다 예민해지는 것만 조심하면 됩니다.',
      P: '둘 다 즉흥형이라 “가서 정하자”가 통합니다. 대신 아무도 예약을 안 해서 마지막에 발 동동 구르게 됩니다.',
      X: '한쪽은 계획표, 한쪽은 즉흥. 이 차이가 설렘이 되기도 하고 매번 티격이 되기도 합니다.'
    },
    ei: {
      X: '한 명이 말하면 한 명이 듣는 구도가 자연스럽게 만들어집니다. 에너지가 서로를 보충합니다.',
      E: '둘 다 말이 빨라서 대화가 겹치고, 에너지가 넘쳐서 어디를 가도 재밌습니다. 조용한 시간은 따로 만들어야 합니다.',
      I: '둘 다 조용해서 어색할까 걱정했지만, 사실 이 침묵이 편안한 조합입니다. 연락은 누가 먼저 할지만 정하면 됩니다.'
    }
  };

  var FIGHT = {
    snX: '“그거 현실적으로 가능해?” vs “왜 그렇게 상상이 없어?” — 계획의 구체성에서 자주 부딪힙니다.',
    snN: '둘 다 아이디어만 쌓고 실행을 안 해서, 나중에 “네가 하기로 했잖아”가 됩니다.',
    snS: '익숙한 것만 하다가 관계가 정체됩니다. 새로운 시도가 없으면 서로 심심해집니다.',
    tfX: '힘들다고 했을 때 한쪽은 해결책, 한쪽은 공감을 원합니다. 여기서 “네가 왜 그렇게 말해”가 터집니다.',
    tfT: '감정 얘기를 논리로 받아쳐서 서로 상처받습니다. “그건 비효율적이야”가 최악의 한마디.',
    tfF: '둘 다 참다가 한 번에 터져서 사건이 커집니다. 작은 서운함을 그때 말하지 않는 게 문제.',
    jpX: '약속 시간 10분, 여행 일정, 청소 주기 — 생활 리듬에서 잔소리가 나옵니다.',
    jpJ: '둘 다 자기 계획이 있어서 “내 방식”을 양보하기 싫어합니다. 주도권 싸움이 됩니다.',
    jpP: '미루기가 합쳐져서 중요한 일이 마지막에 몰립니다. 둘 다 “금방 하지 뭐”라고 합니다.',
    eiX: '한쪽은 밖으로, 한쪽은 집으로 — 주말 계획에서 의견이 갈립니다. 한 명이 늘 양보하게 됩니다.',
    eiE: '말이 겹쳐서 “내 얘기 안 들었지?”가 됩니다. 서로 말할 차례를 안 기다립니다.',
    eiI: '연락이 끊겨도 둘 다 안 물어봐서 한 달이 훅 갑니다. 먼저 연락하는 쪽이 늘 손해 보는 느낌.'
  };

  var FIX = {
    snX: '상대의 방식이 틀린 게 아니라 다른 도구라고 말해 주세요. “네가 그렇게 보는 이유가 궁금해”가 시작입니다.',
    snN: '아이디어를 하나 정하면 그 자리에서 다음 행동 한 가지만 정하고 끝내세요. 둘 다 실행은 미룹니다.',
    snS: '한 달에 한 번은 안 가 본 곳을 정해 가 보세요. 새로움을 일부러 일정에 넣는 게 답입니다.',
    tfX: '해결책이 필요할 때와 위로가 필요할 때를 말로 알려 주세요. “지금은 그냥 들어 줘”가 통합니다.',
    tfT: '상대가 감정을 꺼내면 반박 전에 “그럴 수 있겠다” 한 문장을 먼저 두세요.',
    tfF: '서운한 게 생기면 그날 안에 말하세요. 하루 넘기면 둘 다 기억을 포장해서 싸움이 커집니다.',
    jpX: '약속 시간과 돈이 걸린 일만 정하고 나머지는 비워 두세요. 어디까지 정할지 합의가 핵심입니다.',
    jpJ: '역할을 나누세요. 여행은 한 사람, 모임은 다른 사람이 정하면 주도권 싸움이 사라집니다.',
    jpP: '마감이 있는 일은 둘 중 한 명이 “알람 담당”을 맡으세요. 둘 다 미루면 반드시 터집니다.',
    eiX: '주말을 반씩 나누세요. 하나는 사람 많은 곳, 하나는 집에서. 양보를 한 번에 몰아주지 않는 게 중요합니다.',
    eiE: '한 명이 말할 때 다른 한 명은 요약해서 되짚어 주세요. 겹치는 대화가 확 줄어듭니다.',
    eiI: '연락 규칙을 정해 두세요. “하루 한 번, 이모티콘만이라도” 정도면 둘 다 부담이 없습니다.'
  };

  function gradeOf(score) {
    for (var i = 0; i < GRADES.length; i++) if (score >= GRADES[i].min) return GRADES[i];
    return GRADES[GRADES.length - 1];
  }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  function buildChemi(a, b) {
    var A = String(a || '').toUpperCase(), B = String(b || '').toUpperCase();
    if (!INFO[A] || !INFO[B]) return null;

    var same = { EI: A.charAt(0) === B.charAt(0), SN: A.charAt(1) === B.charAt(1), TF: A.charAt(2) === B.charAt(2), JP: A.charAt(3) === B.charAt(3) };

    var score = 50;
    score += same.SN ? 16 : -4;
    score += same.TF ? 4 : 10;
    score += same.JP ? 8 : -3;
    score += same.EI ? 5 : 7;
    score = clamp(score, 0, 100);

    var reasons = [];
    reasons.push(TEXT.sn[same.SN ? A.charAt(1) : 'X']);
    reasons.push(TEXT.tf[same.TF ? A.charAt(2) : 'X']);
    reasons.push(TEXT.jp[same.JP ? A.charAt(3) : 'X']);
    reasons.push(TEXT.ei[same.EI ? A.charAt(0) : 'X']);

    var fights = [];
    fights.push(FIGHT['sn' + (same.SN ? A.charAt(1) : 'X')]);
    fights.push(FIGHT['tf' + (same.TF ? A.charAt(2) : 'X')]);
    fights.push(FIGHT['jp' + (same.JP ? A.charAt(3) : 'X')]);
    fights.push(FIGHT['ei' + (same.EI ? A.charAt(0) : 'X')]);

    var fixes = [];
    fixes.push(FIX['sn' + (same.SN ? A.charAt(1) : 'X')]);
    fixes.push(FIX['tf' + (same.TF ? A.charAt(2) : 'X')]);
    fixes.push(FIX['jp' + (same.JP ? A.charAt(3) : 'X')]);
    fixes.push(FIX['ei' + (same.EI ? A.charAt(0) : 'X')]);

    var grade = gradeOf(score);

    var bars = [
      { k: '대화 궁합', pct: clamp(50 + (same.SN ? 20 : -8) + (same.EI ? 6 : 12), 0, 100), color: '#6C4CF1' },
      { k: '생활 궁합', pct: clamp(50 + (same.JP ? 24 : -6) + (same.TF ? 4 : 6), 0, 100), color: '#0FA98F' },
      { k: '감정 궁합', pct: clamp(50 + (same.TF ? 10 : 20) + (same.EI ? 8 : 6), 0, 100), color: '#F2366E' }
    ];

    var headline = A === B ? '같은 유형끼리 만났습니다. 거울을 보는 기분이에요.' :
      (A.charAt(1) === 'N' && B.charAt(1) === 'N' ? '둘 다 N — 대화가 멈추지 않는 조합입니다.' :
        (A.charAt(1) === 'S' && B.charAt(1) === 'S' ? '둘 다 S — 현실감각이 맞아떨어지는 조합입니다.' :
          'N과 S — 서로에게 없는 걸 가진 조합입니다.'));

    var plain = [
      '🤝 ' + A + ' × ' + B + ' 궁합',
      grade.emoji + ' ' + score + '점 · ' + grade.name,
      grade.line,
      '',
      '[환상 포인트]',
      '· ' + reasons[0],
      '· ' + reasons[1],
      '· ' + reasons[2],
      '',
      '[환장 포인트]',
      '· ' + fights[0],
      '· ' + fights[1],
      '',
      '[대처법]',
      '· ' + fixes[0],
      '· ' + fixes[1],
      '',
      '재미로 보는 MBTI 궁합입니다.'
    ].join('\n');

    return {
      a: { code: A, emoji: INFO[A].emoji, nick: INFO[A].nick },
      b: { code: B, emoji: INFO[B].emoji, nick: INFO[B].nick },
      score: score,
      grade: grade,
      headline: headline,
      reasons: reasons,
      fights: fights,
      fixes: fixes,
      bars: bars,
      same: same,
      plain: plain
    };
  }

  function shareText(res, url) {
    return '🤝 MBTI 궁합 ' + res.a.code + ' × ' + res.b.code + '\n' +
      res.score + '점 · ' + res.grade.emoji + ' ' + res.grade.name + '\n' +
      '“' + res.reasons[0] + '”\n' +
      '너희 궁합도 봐 👉 ' + url;
  }

  function isValid(code) {
    return !!INFO[String(code || '').toUpperCase()];
  }

  root.MbtiChemiCore = {
    CODES: CODES,
    INFO: INFO,
    GRADES: GRADES,
    isValid: isValid,
    buildChemi: buildChemi,
    shareText: shareText
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

/* ===== party-core.js ===== */
/* =====================================================================
   party-core · 🍻 단톡방·술자리 포지션 테스트 (DOM 의존 없음)

   - 질문 6개 → 모임·단톡방 포지션 9종 판정
   - 포지션마다 단톡방 팩폭 · 강점 · 주의 · 찰떡 파트너 · 한 줄 밈
   - 재미로 보는 콘텐츠입니다.
   ===================================================================== */
(function (root) {
  'use strict';

  var TYPES = {
    chief: {
      emoji: '\uD83E\uDDFE', name: '총무형',
      tag: '“회비는 3만원, 계좌는 여기, 늦으면 연락 줘”',
      desc: '모임이 굴러가게 만드는 사람. 예약·정산·공지가 머릿속에 다 들어 있다.',
      chat: '단톡방에서 제일 먼저 답하고 제일 나중에 잠든다. “누가 준비했어?”의 답은 늘 이 사람이다.',
      strong: '믿음직함 · 정리 능력 · 사고 안 나게 만드는 힘',
      warn: '혼자 다 하다가 “나만 하는 것 같다”로 서운해진다. 도와달라는 말을 아끼면 안 된다.',
      buddy: '분위기 메이커 — 재미 담당을 맡아 준다',
      meme: '“이번엔 진짜 회비 안 걷어요” (다음 날 걷는다)',
      tips: ['한 번은 아무것도 안 하기', '정산은 그날 단톡방에 바로 공지']
    },
    diver: {
      emoji: '\uD83D\uDC1F', name: '잠수형',
      tag: '“다 읽었고, 마음속으로는 참석했다”',
      desc: '말은 없지만 조용히 다 보고 있다. 필요할 때 정확히 나타나는 조합원.',
      chat: '공지가 올라오면 3분 만에 읽고 답은 안 한다. 그런데 모임 날엔 은근히 제일 먼저 와 있다.',
      strong: '눈치 빠름 · 사고 안 침 · 한 번 나오면 오래 감',
      warn: '답이 없으면 주최자는 “나 섭섭한가” 생각한다. “ㅇㅋ” 한 글자만 해도 관계가 편해진다.',
      buddy: '총무형 — 답을 대신 정리해 준다',
      meme: '읽음 · 1',
      tips: ['“ㅇㅋ”만이라도 남기기', '못 가면 미리 한마디']
    },
    drip: {
      emoji: '\uD83D\uDD2B', name: '드립폭격기',
      tag: '“방금 그 말에서 3단계 튀었는데 다들 웃었죠?”',
      desc: '대화 흐름을 무시하고 웃긴 걸 던진다. 이 사람이 없으면 모임이 30% 조용해진다.',
      chat: '단톡방의 속도 담당. 새벽 3시에도 드립을 치고, 다음 날 아무도 그걸 기억하지 못한다.',
      strong: '분위기 전환 · 웃음 · 어색함 제거',
      warn: '선을 넘는 순간이 있다. 웃긴 것과 아픈 것은 종이 한 장 차이다.',
      buddy: '리액션봇 — 드립을 제일 잘 받아 주는 사람',
      meme: '“아 이거 웃긴데 아무도 안 웃었네”',
      tips: ['농담 전에 상대 얼굴 한 번 보기', '가능하면 본인 얘기로 웃기기']
    },
    bot: {
      emoji: '\uD83E\uDD16', name: '리액션봇',
      tag: '“ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ”',
      desc: '대화의 온도를 유지하는 사람. 내용보다 반응이 먼저 나간다.',
      chat: '웃음만 30개 보내고 대화는 안 이어 간다. 그런데 이 사람이 없으면 단톡방이 조용해진다.',
      strong: '분위기 유지 · 무해함 · 누구에게나 호감',
      warn: '“넌 맨날 ㅋㅋ만 치잖아” 소리를 들을 수 있다. 가끔은 의견을 말해 주자.',
      buddy: '드립폭격기 — 서로 완벽한 합',
      meme: '“ㅋ” (진짜 웃겨서)',
      tips: ['한 번은 의견 말하기', '웃음 뒤에 한 줄 덧붙이기']
    },
    mood: {
      emoji: '\uD83C\uDF89', name: '분위기 메이커',
      tag: '“여기 너무 조용한데? 음악 틀자”',
      desc: '모임의 텐션을 올리는 사람. 노래방에 가면 마이크를 안 놓는다.',
      chat: '모임 날짜만 잡히면 제일 먼저 “나 감!”을 외친다. 대신 준비는 총무가 한다.',
      strong: '에너지 · 친화력 · 처음 만난 사람도 편하게 만듦',
      warn: '흥이 오르면 끝을 못 본다. 다음 날 일정은 본인이 감당해야 한다.',
      buddy: '잠수형 — 조용한 사람을 끌어내는 재주가 있다',
      meme: '“한 잔만” (일곱 번째)',
      tips: ['2차는 한 번만', '집에 가는 시간을 미리 정하기']
    },
    dawn: {
      emoji: '\uD83C\uDF19', name: '새벽감성러',
      tag: '“내 말은 말이야…” (AM 02:14)',
      desc: '낮에는 무던한데 새벽이 되면 인생 얘기를 꺼낸다. 술자리의 진짜 대화는 이 사람이 연다.',
      chat: '평소엔 조용한데 새벽 2시에 장문을 남긴다. 다음 날 아침 “어제 내가 왜 그랬지” 한다.',
      strong: '깊은 대화 · 공감 · 사람 마음 알아봄',
      warn: '새벽 감정으로 관계를 정리하지 말 것. 아침에 다시 읽으면 대부분 후회한다.',
      buddy: '분위기 메이커 — 낮의 균형을 잡아 준다',
      meme: '“새벽엔 다 진심이야”',
      tips: ['새벽엔 보내지 말고 저장', '아침에 다시 읽고 보내기']
    },
    train: {
      emoji: '\uD83D\uDE95', name: '막차요정',
      tag: '“나 이거 먹고 바로 갈게” (23:47)',
      desc: '모임의 종지부. 이 사람이 일어나면 다들 “아 우리도 가야 하나” 한다.',
      chat: '12시 정각에 정확히 퇴장한다. 대신 그 전까지는 제일 재밌게 논다.',
      strong: '시간 관리 · 깔끔한 마무리 · 다음 날 컨디션',
      warn: '“벌써 가?” 소리를 듣는다. 먼저 가도 미안해하지 말 것, 대신 인사는 확실히.',
      buddy: '새벽감성러 — 끝까지 남는 사람',
      meme: '“막차 끊기면 진짜 큰일 나”',
      tips: ['먼저 갈 때 인사 확실히', '택시비는 미리 체크']
    },
    cam: {
      emoji: '\uD83D\uDCF8', name: '기록요정',
      tag: '“사진 안 찍었으면 안 한 거야”',
      desc: '모임의 사진사. 이 사람 덕분에 추억이 남는다.',
      chat: '대화 도중 갑자기 “다들 봐봐” 하고 폰을 든다. 단톡방 사진의 90%는 이 사람 것.',
      strong: '기록 · 추억 · 분위기 저장',
      warn: '사진 찍자고 하면 눈치 보는 사람도 있다. “빼줘” 요청은 바로 들어주기.',
      buddy: '분위기 메이커 — 사진이 잘 나오는 사람',
      meme: '“한 장만 더” (37장째)',
      tips: ['민감한 사진은 올리기 전 확인', '본인 사진은 먼저 지워 주기']
    },
    chef: {
      emoji: '\uD83C\uDF5C', name: '안주셰프',
      tag: '“이거 내가 해 갈게, 간단해”',
      desc: '먹을 걸 챙기는 사람. 이 사람이 오면 모임의 질이 올라간다.',
      chat: '메뉴 얘기만 나오면 갑자기 활성화된다. 단톡방에 올라오는 링크는 대부분 맛집이다.',
      strong: '준비성 · 요리 · 배려',
      warn: '준비를 다 하다가 정작 본인이 못 논다. “이번엔 그냥 손님”을 해 보자.',
      buddy: '총무형 — 준비 파트너',
      meme: '“간단하게 해 갈게” (3시간 조리)',
      tips: ['한 번은 빈손으로 가기', '메뉴는 미리 공유하기']
    }
  };

  var ORDER = ['chief', 'diver', 'drip', 'bot', 'mood', 'dawn', 'train', 'cam', 'chef'];

  var Q = [
    {
      q: '단톡방에 “이번 주 토요일 모임 어때?”가 올라왔다. 나는?',
      o: [
        { t: '시간·장소·인원 정리해서 공지부터 올린다', w: { chief: 3, cam: 1 } },
        { t: '“나 좋아!” 하고 일단 리액션부터', w: { mood: 2, bot: 2 } },
        { t: '읽고 나서 조용히 넘긴다', w: { diver: 3 } }
      ]
    },
    {
      q: '모임 장소에 도착한 순간, 제일 먼저 하는 행동은?',
      o: [
        { t: '예약 확인하고 자리부터 잡는다', w: { chief: 2, chef: 1 } },
        { t: '큰 소리로 인사하고 분위기부터 띄운다', w: { mood: 3 } },
        { t: '메뉴판부터 본다', w: { chef: 3 } },
        { t: '구석 자리 찾아 조용히 앉는다', w: { diver: 2, dawn: 1 } }
      ]
    },
    {
      q: '대화가 잠깐 끊겼다. 나는?',
      o: [
        { t: '아무 말이나 던져서 웃긴다', w: { drip: 3 } },
        { t: '“ㅋㅋㅋㅋㅋ”로 버틴다', w: { bot: 3 } },
        { t: '조용해도 별로 신경 안 쓴다', w: { diver: 2, dawn: 1 } },
        { t: '휴대폰 사진첩을 연다', w: { cam: 2 } }
      ]
    },
    {
      q: '2차가 끝나갈 때 나는?',
      o: [
        { t: '“나 막차라 이만!” 정확히 일어난다', w: { train: 3 } },
        { t: '“한 잔만 더” 하고 붙잡는다', w: { mood: 2, drip: 1 } },
        { t: '계산서를 조용히 챙긴다', w: { chief: 3 } },
        { t: '“사진 안 찍고 가면 안 되지”', w: { cam: 3 } }
      ]
    },
    {
      q: '새벽 1시, 단톡방에 누가 진지한 고민을 올렸다. 나는?',
      o: [
        { t: '진심으로 같이 고민해 준다 (장문으로)', w: { dawn: 3 } },
        { t: '웃긴 짤로 분위기를 돌린다', w: { drip: 2, bot: 1 } },
        { t: '읽고 마음속으로 걱정한다', w: { diver: 2, dawn: 1 } },
        { t: '“내일 얘기하자” 하고 잔다', w: { train: 2, chief: 1 } }
      ]
    },
    {
      q: '모임 다음 날 아침, 단톡방에는?',
      o: [
        { t: '내가 올린 사진 30장', w: { cam: 3 } },
        { t: '“어제 재밌었다~” 한 줄', w: { mood: 2 } },
        { t: '안주 레시피와 맛집 링크', w: { chef: 3 } },
        { t: '아무도 말이 없어서 조용하다', w: { diver: 2, bot: 1 } }
      ]
    }
  ];

  function emptyAnswers() {
    var out = [];
    for (var i = 0; i < Q.length; i++) out.push(-1);
    return out;
  }

  function computeResult(answers) {
    var pts = {};
    for (var k = 0; k < ORDER.length; k++) pts[ORDER[k]] = 0;
    for (var i = 0; i < Q.length; i++) {
      var qi = Q[i];
      var pick = answers[i];
      var opt = pick >= 0 && pick < qi.o.length ? qi.o[pick] : qi.o[0];
      for (var key in opt.w) if (Object.prototype.hasOwnProperty.call(opt.w, key)) pts[key] += opt.w[key];
    }

    var max = 1;
    for (var m = 0; m < ORDER.length; m++) max = Math.max(max, pts[ORDER[m]]);

    var ranked = ORDER.map(function (k) {
      return { key: k, score: pts[k], pct: Math.round(pts[k] / max * 100), type: TYPES[k] };
    }).sort(function (a, b) { return b.score - a.score; });

    var top = ranked[0];
    var type = top.type;
    var second = ranked[1];

    var plain = [
      '🍻 내 단톡방 포지션은 ' + type.emoji + ' ' + type.name,
      '“' + type.tag + '”',
      '',
      type.desc,
      '',
      '[단톡방 팩폭] ' + type.chat,
      '[강점] ' + type.strong,
      '[주의] ' + type.warn,
      '[찰떡 파트너] ' + type.buddy,
      '[한 줄 밈] ' + type.meme,
      '',
      '2위는 ' + second.type.emoji + ' ' + second.type.name + ' (' + second.pct + '%)',
      '재미로 보는 테스트입니다.'
    ].join('\n');

    return {
      answers: answers.slice(),
      type: type,
      key: top.key,
      pct: top.pct,
      ranked: ranked,
      top3: ranked.slice(0, 3),
      plain: plain
    };
  }

  function shareText(res, url) {
    return '🍻 단톡방 포지션 테스트\n' +
      '나는 ' + res.type.emoji + ' ' + res.type.name + '\n' +
      '“' + res.type.tag + '”\n' +
      res.type.meme + '\n' +
      '너는 뭐 나올까 👉 ' + url;
  }

  root.PartyCore = {
    Q: Q,
    TYPES: TYPES,
    ORDER: ORDER,
    emptyAnswers: emptyAnswers,
    computeResult: computeResult,
    shareText: shareText
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
