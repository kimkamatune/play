/* ===== core.js ===== */
/* =====================================================================
   core · 김카마 놀이터 공통 (라우터 · 복사/공유 · 결과 카드 PNG)
   ===================================================================== */
(function () {
  'use strict';

  var SITE = 'https://kimkamatune.github.io/play/';
  var HOME_TEXT = '오늘 심심할 때 이거 해봐 🎭\n사주·심리테스트·운세·타로·궁합·밸런스게임·부캐동물상·꿈해몽 8종 무료\n👉 ' + SITE;

  var K = {
    SITE: SITE,
    HOME_TEXT: HOME_TEXT,
    machines: []
  };

  /* ---------------- 기본 도구 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function nowStamp() {
    var d = new Date();
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }
  function urlOf(hash) { return SITE + (hash || ''); }

  K.$ = $; K.$$ = $$; K.esc = esc; K.clamp = clamp; K.nowStamp = nowStamp; K.urlOf = urlOf;

  /* ---------------- 토스트 ---------------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) toastEl = document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }
  K.toast = toast;

  /* ---------------- 복사 ---------------- */
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'readonly');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copy(text, btn, doneMsg) {
    var value = String(text == null ? '' : text);
    if (!value.trim()) { toast('복사할 내용이 없어요.'); return; }
    function finish(ok) {
      if (!ok) { toast('복사가 막혔어요. 내용을 길게 눌러 직접 복사해 주세요.'); return; }
      toast(doneMsg || '복사했어요. 붙여넣기 하세요!');
      if (btn) {
        var raw = btn.getAttribute('data-label') || btn.textContent;
        btn.setAttribute('data-label', raw);
        btn.textContent = '복사됨 ✓';
        setTimeout(function () { btn.textContent = raw; }, 1500);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(function () { finish(true); }, function () { finish(legacyCopy(value)); });
    } else {
      finish(legacyCopy(value));
    }
  }
  K.copy = copy;

  /* ---------------- 공유 ---------------- */
  function shareOrCopy(opts) {
    var text = String(opts.text || '');
    var url = String(opts.url || '');
    if (navigator.share) {
      var payload = { title: opts.title || '김카마 놀이터', text: text };
      if (url) payload.url = url;
      try {
        navigator.share(payload).catch(function () { copy(text + (url ? '\n' + url : ''), null, '공유 대신 복사했어요.'); });
        return;
      } catch (e) { /* 아래 복사로 */ }
    }
    copy(text + (url ? '\n' + url : ''), null, '공유 문구를 복사했어요.');
  }
  K.share = shareOrCopy;

  /* ---------------- 모달 (카드 미리보기) ---------------- */
  var modalEl = null;
  function ensureModal() {
    if (modalEl) return modalEl;
    var st = document.createElement('style');
    st.textContent = '.kp-modal{position:fixed;inset:0;z-index:80;background:rgba(14,12,24,.82);display:none;align-items:center;justify-content:center;padding:16px}' +
      '.kp-modal.on{display:flex}' +
      '.kp-modal .box{max-width:420px;width:100%;max-height:92vh;overflow:auto;background:#fff;border-radius:20px;padding:14px}' +
      '.kp-modal img{width:100%;height:auto;border-radius:12px;display:block}' +
      '.kp-modal .h{margin:0 0 10px;font-size:12.5px;font-weight:800;color:#4B4A57;text-align:center;line-height:1.6}' +
      '.kp-modal .row{display:flex;gap:8px;margin-top:10px}' +
      '.kp-modal .row button{flex:1;height:44px;border-radius:12px;font-size:13px;font-weight:800}' +
      '.kp-modal .x{margin-left:auto;display:block;background:#F3F1FA;color:#5B5A69;font-size:12px;padding:0 12px;height:34px;border-radius:10px}';
    document.head.appendChild(st);
    modalEl = document.createElement('div');
    modalEl.className = 'kp-modal';
    modalEl.innerHTML = '<div class="box"><p class="h"></p><div class="imgwrap"></div>' +
      '<div class="row"><button type="button" class="dl" style="background:#6C4CF1;color:#fff">파일로 저장</button>' +
      '<button type="button" class="x">닫기</button></div></div>';
    document.body.appendChild(modalEl);
    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl || e.target.className === 'x') closeModal();
    });
    return modalEl;
  }
  function closeModal() { if (modalEl) modalEl.classList.remove('on'); }

  function showPreview(url, filename, hint) {
    var m = ensureModal();
    $('.h', m).textContent = hint || '이미지를 길게 눌러 “사진에 저장”을 누르면 끝. 아래 버튼으로 파일 저장도 됩니다.';
    $('.imgwrap', m).innerHTML = '<img alt="결과 카드" src="' + esc(url) + '">';
    var dl = $('.dl', m);
    dl.onclick = function () {
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast('저장했어요. 사진첩·파일 앱에서 확인하세요.');
    };
    m.classList.add('on');
  }
  K.showPreview = showPreview;

  /* ---------------- 결과 카드 PNG ---------------- */
  function roundRect(x, cx, cy, w, h, r) {
    x.beginPath();
    x.moveTo(cx + r, cy);
    x.lineTo(cx + w - r, cy);
    x.quadraticCurveTo(cx + w, cy, cx + w, cy + r);
    x.lineTo(cx + w, cy + h - r);
    x.quadraticCurveTo(cx + w, cy + h, cx + w - r, cy + h);
    x.lineTo(cx + r, cy + h);
    x.quadraticCurveTo(cx, cy + h, cx, cy + h - r);
    x.lineTo(cx, cy + r);
    x.quadraticCurveTo(cx, cy, cx + r, cy);
    x.closePath();
  }

  var SANS = '-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';

  function wrapText(x, text, maxW) {
    var s = String(text == null ? '' : text);
    var lines = [], cur = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      var test = cur + ch;
      if (x.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = ch === ' ' ? '' : ch;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawCard(o, cb) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var x = cv.getContext('2d');
    var accent = o.accent || '#6C4CF1';
    var accent2 = o.accent2 || accent;

    /* 배경 */
    var g = x.createLinearGradient(0, 0, W * 0.6, H);
    g.addColorStop(0, o.bg1 || '#F4F0FF');
    g.addColorStop(0.55, o.bg2 || '#FFFFFF');
    g.addColorStop(1, '#FFFFFF');
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    var g2 = x.createLinearGradient(0, 0, W, 0);
    g2.addColorStop(0, accent); g2.addColorStop(1, accent2);
    x.fillStyle = g2; x.fillRect(0, 0, W, 16);

    var M = 84, maxW = W - M * 2;

    /* 상단 브랜드 */
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillStyle = accent; x.font = '800 27px ' + SANS;
    x.fillText(o.kicker || '김카마 놀이터', M, 108);
    x.textAlign = 'right'; x.fillStyle = '#9C9AA8'; x.font = '700 24px ' + SANS;
    x.fillText(o.badge || nowStamp(), W - M, 108);
    x.textAlign = 'left';

    var y = 150;
    /* 이모지 */
    if (o.emoji) { x.font = '72px ' + SANS; x.fillText(o.emoji, M, y + 70); y += 86; }

    /* 제목 */
    x.fillStyle = '#17171B';
    var titleSize = o.titleSize || 54;
    x.font = '900 ' + titleSize + 'px ' + SANS;
    var tLines = wrapText(x, o.title || '', maxW).slice(0, 2);
    for (var i = 0; i < tLines.length; i++) {
      y += titleSize * 1.16;
      x.fillText(tLines[i], M, y);
    }
    if (o.subtitle) {
      x.fillStyle = '#75737F'; x.font = '700 28px ' + SANS;
      var sLines = wrapText(x, o.subtitle, maxW).slice(0, 2);
      for (var j = 0; j < sLines.length; j++) { y += 40; x.fillText(sLines[j], M, y); }
    }
    y += 26;
    x.strokeStyle = '#EDEAF6'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(M, y); x.lineTo(W - M, y); x.stroke();
    y += 26;

    var limit = H - 220;
    var blocks = o.blocks || [];
    for (var b = 0; b < blocks.length; b++) {
      var blk = blocks[b];
      if (y > limit - 60) break;
      if (blk.type === 'hero') {
        x.fillStyle = '#8B89A0'; x.font = '800 24px ' + SANS;
        if (blk.label) { x.fillText(blk.label, M, y + 24); }
        x.fillStyle = accent; x.font = '900 64px ' + SANS;
        x.fillText(blk.value || '', M, y + 92);
        if (blk.sub) {
          x.fillStyle = '#5E5C6B'; x.font = '700 28px ' + SANS;
          var hs = wrapText(x, blk.sub, maxW).slice(0, 2);
          for (var hh = 0; hh < hs.length; hh++) { y += 0; x.fillText(hs[hh], M, y + 138 + hh * 36); }
        }
        y += blk.sub ? 178 : 118;
      } else if (blk.type === 'kv') {
        x.fillStyle = '#6C6B7A'; x.font = '700 26px ' + SANS;
        x.fillText(blk.k || '', M, y + 26);
        x.fillStyle = '#17171B'; x.font = '800 27px ' + SANS;
        x.textAlign = 'right';
        x.fillText(String(blk.v || ''), W - M, y + 26);
        x.textAlign = 'left';
        y += 46;
      } else if (blk.type === 'text') {
        if (blk.title) {
          x.fillStyle = accent; x.font = '800 24px ' + SANS;
          x.fillText(blk.title, M, y + 24);
          y += 34;
        }
        x.fillStyle = '#2A2937'; x.font = '600 27px ' + SANS;
        var tl = wrapText(x, blk.body || '', maxW).slice(0, blk.maxLines || 4);
        for (var t = 0; t < tl.length; t++) { x.fillText(tl[t], M, y + 30 + t * 40); }
        y += tl.length * 40 + 24;
      } else if (blk.type === 'chips') {
        var cx = M, cy = y + 6;
        x.font = '800 22px ' + SANS;
        var items = blk.items || [];
        for (var c = 0; c < items.length; c++) {
          var label = String(items[c]);
          var tw = x.measureText(label).width;
          if (cx + tw + 44 > W - M) { cx = M; cy += 46; if (cy > limit) break; }
          x.fillStyle = '#F3F0FB';
          roundRect(x, cx, cy, tw + 40, 36, 18); x.fill();
          x.fillStyle = '#5B4EA8';
          x.fillText(label, cx + 20, cy + 25);
          cx += tw + 50;
        }
        y = cy + 56;
      } else if (blk.type === 'score') {
        var items2 = blk.items || [];
        for (var s = 0; s < items2.length; s++) {
          var it = items2[s];
          if (y > limit) break;
          x.fillStyle = '#6C6B7A'; x.font = '800 25px ' + SANS;
          x.fillText(it.k, M, y + 26);
          var bw = maxW - 190;
          x.fillStyle = '#F0EEF7';
          roundRect(x, M, y + 36, bw, 14, 7); x.fill();
          var pct = clamp(Number(it.pct || 0), 0, 100);
          x.fillStyle = it.color || accent;
          roundRect(x, M, y + 36, Math.max(10, bw * pct / 100), 14, 7); x.fill();
          x.fillStyle = '#17171B'; x.font = '800 25px ' + SANS; x.textAlign = 'right';
          x.fillText(String(it.v || (pct + '%')), W - M, y + 24);
          x.textAlign = 'left';
          y += 76;
        }
      } else if (blk.type === 'quote') {
        x.fillStyle = '#FAF8FE';
        roundRect(x, M, y, maxW, 96, 20); x.fill();
        x.fillStyle = accent; x.font = '900 26px ' + SANS;
        x.fillText('“', M + 18, y + 40);
        x.fillStyle = '#3A3944'; x.font = '700 26px ' + SANS;
        var ql = wrapText(x, blk.body || '', maxW - 60).slice(0, 2);
        for (var q = 0; q < ql.length; q++) x.fillText(ql[q], M + 42, y + 40 + q * 36);
        y += 112;
      }
    }

    /* 푸터 */
    var fy = H - 196;
    x.fillStyle = '#FFFFFF';
    roundRect(x, M, fy, maxW, 124, 22); x.fill();
    x.strokeStyle = '#EDEAF6'; x.lineWidth = 2;
    roundRect(x, M, fy, maxW, 124, 22); x.stroke();
    x.fillStyle = accent; x.font = '900 30px ' + SANS;
    x.fillText(o.cta || '너도 해보기 →', M + 26, fy + 52);
    x.fillStyle = '#7A7887'; x.font = '700 24px ' + SANS;
    x.fillText(o.link || 'kimkamatune.github.io/play', M + 26, fy + 92);
    x.textAlign = 'right'; x.fillStyle = '#B4B2C0'; x.font = '700 21px ' + SANS;
    x.fillText(o.note || '재미로 보는 콘텐츠', W - M - 20, fy + 92);
    x.textAlign = 'left';

    /* 워터마크 */
    x.fillStyle = '#B9B6C8'; x.font = '700 22px ' + SANS;
    x.fillText('🎭 김카마 놀이터', M, H - 34);

    function done(url, blob) { cb(null, { url: url, blob: blob, filename: o.filename || ('kimkama-' + Date.now() + '.png') }); }
    if (cv.toBlob) {
      cv.toBlob(function (blob) {
        if (!blob) { cb(new Error('no blob')); return; }
        done(URL.createObjectURL(blob), blob);
      }, 'image/png');
    } else {
      try { done(cv.toDataURL('image/png'), null); } catch (e) { cb(e); }
    }
  }
  K.drawCard = drawCard;

  /* 카드 생성 → 공유(가능하면 파일 공유) 또는 미리보기 */
  function exportCard(opts, shareText) {
    drawCard(opts, function (err, res) {
      if (err) { toast('이미지를 만들지 못했어요. 다른 브라우저로 열어 주세요.'); return; }
      var name = res.filename;
      var canFile = false;
      try {
        if (res.blob && navigator.canShare && window.File) {
          var file = new File([res.blob], name, { type: 'image/png' });
          canFile = navigator.canShare({ files: [file] });
          if (canFile) {
            navigator.share({ files: [file], text: shareText || opts.title || '' })
              .then(function () { toast('공유 창을 열었어요.'); })
              .catch(function () { showPreview(res.url, name); });
            return;
          }
        }
      } catch (e) { canFile = false; }
      showPreview(res.url, name);
    });
  }
  K.exportCard = exportCard;

  /* ---------------- 링크 복사 / 공유 묶음 ---------------- */
  function linkRow(opts) {
    /* opts: {hash, text, title} */
    var url = urlOf(opts.hash);
    return '<div class="share-bar">' +
      '<button class="btn btn-sm btn-soft" type="button" data-kp="copy-link">🔗 링크 복사</button>' +
      '<button class="btn btn-sm btn-line" type="button" data-kp="share-link">📤 공유하기</button>' +
      '</div>';
  }
  K.linkRow = linkRow;

  function bindLinkRow(root, opts) {
    var url = urlOf(opts.hash);
    var copyBtn = $('[data-kp="copy-link"]', root);
    if (copyBtn) copyBtn.addEventListener('click', function () { copy(url, copyBtn, '링크를 복사했어요. 카톡에 붙여넣으세요!'); });
    var shareBtn = $('[data-kp="share-link"]', root);
    if (shareBtn) shareBtn.addEventListener('click', function () {
      shareOrCopy({ title: opts.title || '김카마 놀이터', text: opts.text || '', url: url });
    });
  }
  K.bindLinkRow = bindLinkRow;

  /* ---------------- 라우터 ---------------- */
  function parseHash() {
    var raw = String(location.hash || '').replace(/^#\/?/, '');
    var qs = {};
    var qAt = raw.indexOf('?');
    if (qAt >= 0) {
      var query = raw.slice(qAt + 1);
      raw = raw.slice(0, qAt);
      query.split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        qs[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
      });
    }
    return { id: raw.trim(), params: qs };
  }

  function machineById(id) {
    for (var i = 0; i < K.machines.length; i++) if (K.machines[i].id === id) return K.machines[i];
    return null;
  }
  K.machineById = machineById;

  function renderTabs(activeId) {
    var box = document.getElementById('tabs');
    if (!box) return;
    box.innerHTML = K.machines.map(function (m) {
      return '<button class="tab' + (m.id === activeId ? ' on' : '') + '" type="button" data-tab="' + m.id + '">' +
        m.emoji + ' ' + esc(m.name) + '</button>';
    }).join('');
  }

  function render() {
    var route = parseHash();
    var app = document.getElementById('app');
    if (!app) return;
    if (!route.id) route.id = 'home';
    var machine = machineById(route.id);
    renderTabs(machine ? machine.id : 'home');
    app.innerHTML = '';
    if (machine) {
      machine.render(app, route.params);
    } else if (K.renderHome) {
      K.renderHome(app);
    } else {
      app.innerHTML = '<p class="foot">화면을 찾지 못했어요.</p>';
    }
    window.scrollTo(0, 0);
  }
  K.render = render;

  function go(hash) {
    if (('#' + (location.hash || '').replace(/^#/, '')) === hash) { render(); return; }
    location.hash = hash;
  }
  K.go = go;

  document.addEventListener('click', function (e) {
    var tab = e.target.closest ? e.target.closest('[data-tab]') : null;
    if (tab) { go('#' + tab.getAttribute('data-tab')); return; }
    var back = e.target.closest ? e.target.closest('[data-back]') : null;
    if (back) { e.preventDefault(); go('#/'); }
  });

  window.addEventListener('hashchange', render);

  /* 첫 진입: 최상단 '링크 복사' */
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('copy-home');
    if (btn) btn.addEventListener('click', function () { copy(HOME_TEXT, btn, '놀이터 링크를 복사했어요!'); });
  });

  /* 앱 시작 */
  K.start = function (machines, renderHome) {
    K.machines = machines || [];
    K.renderHome = renderHome;
    var btn = document.getElementById('copy-home');
    if (btn) btn.addEventListener('click', function () { copy(HOME_TEXT, btn, '놀이터 링크를 복사했어요!'); });
    render();
  };

  window.K = K;
})();

/* ===== saju-core.js ===== */
/* =====================================================================
   saju-core · 만세력 60갑자 계산 + 사주 풀이 텍스트 (DOM 의존 없음)

   - 절기(節)는 태양 겉보기 황경을 계산해 시각까지 찾습니다 (Meeus 저정밀식).
   - 일주는 1900-01-01 갑술(甲戌)일 기준 60일 순환.
   - 표준시(UTC+9) 기준. 진태양시(경도) 보정은 하지 않습니다.
   - 지장간은 쓰지 않고 천간·지지 8글자의 본기만 셉니다.
   ===================================================================== */
(function (root) {
  'use strict';

  var STEM = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var STEM_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCH = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var BRANCH_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ELEM = ['목', '화', '토', '금', '수'];
  var STEM_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BRANCH_ELEM = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var ZODIAC = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];

  var ELEM_INFO = [
    { name: '목', color: '#2E8B57', colorName: '청록·초록', dir: '동쪽', num: '3 · 8', act: '산책·독서·새로운 시작', food: '신맛(레몬·식초)과 채소' },
    { name: '화', color: '#E5484D', colorName: '빨강·주황', dir: '남쪽', num: '2 · 7', act: '햇볕 쬐기·가벼운 운동·사람 만나기', food: '쓴맛(커피·다크초콜릿)' },
    { name: '토', color: '#C08A2E', colorName: '노랑·베이지', dir: '중앙·남서쪽', num: '5 · 10', act: '규칙적인 식사·정리정돈·흙 만지기', food: '단맛(고구마·호박)' },
    { name: '금', color: '#7C8494', colorName: '흰색·금속', dir: '서쪽', num: '4 · 9', act: '책상 정리·미뤄둔 결정 끝내기', food: '매운맛(마늘·생강)' },
    { name: '수', color: '#2F6FED', colorName: '검정·남색', dir: '북쪽', num: '1 · 6', act: '물 충분히 마시기·수영·충분한 수면', food: '짠맛(해조류·콩)' }
  ];

  /* ---------------- 천문: 태양 황경 · 절기 ---------------- */

  function toJD(y, m, d, hourUT) {
    var day = d + (hourUT || 0) / 24;
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
  }
  function jdToMs(jd) { return (jd - 2440587.5) * 86400000; }

  function sunLon(jd) {
    var T = (jd - 2451545.0) / 36525;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var Mr = M * Math.PI / 180;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) +
      (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
      0.000289 * Math.sin(3 * Mr);
    var omega = 125.04 - 1934.136 * T;
    var lam = L0 + C - 0.00569 - 0.00478 * Math.sin(omega * Math.PI / 180);
    return ((lam % 360) + 360) % 360;
  }

  function angDiff(a, b) {
    var d = a - b;
    return ((d + 180) % 360 + 360) % 360 - 180;
  }

  /* 태양 황경이 target(도)이 되는 시각(JD, UT) */
  function findTerm(year, target) {
    var approxDoy = ((target - 280 + 360) % 360) / 360 * 365.2422;
    var jd0 = toJD(year, 1, 1, 0) + approxDoy;
    var lo = jd0 - 6, hi = jd0 + 6, i;
    for (i = 0; i < 15 && angDiff(sunLon(lo), target) > 0; i++) lo -= 1;
    for (i = 0; i < 15 && angDiff(sunLon(hi), target) < 0; i++) hi += 1;
    if (angDiff(sunLon(lo), target) > 0 || angDiff(sunLon(hi), target) < 0) return null;
    for (i = 0; i < 60; i++) {
      var mid = (lo + hi) / 2;
      if (angDiff(sunLon(mid), target) < 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /* 12절(節): 입춘~소한. [황경, 월지] */
  var JEOL = [
    [315, 2], [345, 3], [15, 4], [45, 5], [75, 6], [105, 7],
    [135, 8], [165, 9], [195, 10], [225, 11], [255, 0], [285, 1]
  ];
  var jeolCache = {};
  function jeolTimes(year) {
    if (jeolCache[year]) return jeolCache[year];
    var list = [], i, jd;
    for (i = 0; i < JEOL.length; i++) {
      jd = findTerm(year, JEOL[i][0]);
      if (jd != null) list.push({ jd: jd, branch: JEOL[i][1] });
    }
    list.sort(function (a, b) { return a.jd - b.jd; });
    jeolCache[year] = list;
    return list;
  }

  /* ---------------- 60갑자 ---------------- */

  function ganzhiName(stem, branch) { return STEM[stem] + BRANCH[branch]; }
  function ganjiHanja(stem, branch) { return STEM_H[stem] + BRANCH_H[branch]; }

  /* 1900-01-01 = 갑술일(甲戌, index 10) */
  function dayCycleIndex(y, m, d) {
    var days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 1)) / 86400000);
    return ((10 + days) % 60 + 60) % 60;
  }

  function hourBranchOf(hour) { return Math.floor(((hour + 1) % 24) / 2); }
  function hourLabel(branch) {
    var start = (branch * 2 + 23) % 24;
    var end = (start + 2) % 24;
    return BRANCH[branch] + '시(' + pad2(start) + ':00~' + pad2(end) + ':00)';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------------- 십신 ---------------- */

  var GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  function tenGod(dayStem, otherStem) {
    var de = STEM_ELEM[dayStem], oe = STEM_ELEM[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    if (de === oe) return same ? '비견' : '겁재';
    if ((de + 1) % 5 === oe) return same ? '식신' : '상관';
    if ((oe + 1) % 5 === de) return same ? '편인' : '정인';
    if ((de + 2) % 5 === oe) return same ? '편재' : '정재';
    if ((oe + 2) % 5 === de) return same ? '편관' : '정관';
    return '비견';
  }

  /* ---------------- 사주 세우기 ---------------- */

  function buildPillars(y, m, d, hour) {
    var birthJd = toJD(y, m, d, (hour == null ? 12 : hour) - 9);
    var ipchun = findTerm(y, 315);
    var sy = (ipchun != null && birthJd < ipchun) ? y - 1 : y;

    var yStem = ((sy - 4) % 10 + 10) % 10;
    var yBranch = ((sy - 4) % 12 + 12) % 12;

    var mb = 2;
    var cands = [];
    [-1, 0, 1].forEach(function (dy) {
      var list = jeolTimes(y + dy);
      for (var i = 0; i < list.length; i++) cands.push(list[i]);
    });
    cands.sort(function (a, b) { return a.jd - b.jd; });
    if (cands.length) {
      mb = cands[0].branch;
      for (var i = 0; i < cands.length; i++) if (cands[i].jd <= birthJd) mb = cands[i].branch;
    }
    var mIdx = ((mb - 2) % 12 + 12) % 12;
    var mStem = (yStem * 2 + 2 + mIdx) % 10;

    var dy = y, dm = m, dd = d;
    if (hour != null && hour >= 23) {
      var nd = new Date(Date.UTC(y, m - 1, d));
      nd.setUTCDate(nd.getUTCDate() + 1);
      dy = nd.getUTCFullYear(); dm = nd.getUTCMonth() + 1; dd = nd.getUTCDate();
    }
    var dIdx = dayCycleIndex(dy, dm, dd);
    var dStem = dIdx % 10, dBranch = dIdx % 12;

    var hPillar = null;
    if (hour != null) {
      var hb = hourBranchOf(hour);
      hPillar = { stem: (dStem * 2 + hb) % 10, branch: hb };
    }

    return {
      sajuYear: sy,
      year: { stem: yStem, branch: yBranch },
      month: { stem: mStem, branch: mb },
      day: { stem: dStem, branch: dBranch },
      hour: hPillar,
      dayMaster: { stem: dStem, elem: STEM_ELEM[dStem], yinyang: dStem % 2 === 0 ? '양' : '음' },
      zodiac: ZODIAC[yBranch]
    };
  }

  /* ---------------- 풀이 텍스트 ---------------- */

  var DAY_MASTER = [
    { title: '곧게 뻗는 큰 나무', kw: ['추진', '정직', '리더십'],
      text: '한번 세운 뜻을 잘 굽히지 않고 위로 자라나는 큰 나무의 기운이에요. 시작하는 일에서 강하고, 남 뒤에 서기보다 앞에서 길을 여는 편입니다. 약속과 원칙을 지키는 힘이 남보다 세요.',
      care: '곧은 만큼 휘어지는 법이 늦어요. 내 기준을 남에게 그대로 대면 관계가 뻣뻣해지니, 한 번만 물어보는 습관이 약이 됩니다.' },
    { title: '감아 올라가는 들풀', kw: ['유연', '친화', '끈기'],
      text: '바위 틈에서도 길을 찾아 감아 올라가는 덩굴의 기운이에요. 강하게 밀기보다 상대의 결을 타고 들어가 사람을 얻는 재주가 있습니다. 겉은 부드러운데 속은 생각보다 단단해요.',
      care: '눈치를 보다 내 몫을 놓치기 쉬워요. "저는 이렇게 하고 싶어요"를 먼저 말하는 연습이 필요합니다.' },
    { title: '숨김없이 환한 태양', kw: ['열정', '표현', '명랑'],
      text: '가리지 않고 비추는 태양의 기운이에요. 기분과 의욕이 얼굴에 그대로 나와서 사람들이 쉽게 모여듭니다. 무대·영업·방송처럼 사람을 향하는 자리에서 특히 강해요.',
      care: '에너지가 앞서 말이 먼저 나가기 쉬워요. 결정을 말로 굳히기 전에 한 번만 더 생각하면 실수가 크게 줄어요.' },
    { title: '조용히 마음을 밝히는 촛불', kw: ['섬세', '직관', '다정'],
      text: '어두운 방을 조용히 밝히는 촛불의 기운이에요. 말보다 분위기와 눈빛으로 마음을 읽고, 한 사람에게 깊게 집중합니다. 섬세한 손끝과 취향이 결과물의 질을 끌어올려요.',
      care: '혼자 오래 삭히면 상처가 커져요. 불편한 마음은 24시간 안에 꺼내는 편이 낫습니다.' },
    { title: '자리를 지키는 큰 산', kw: ['안정', '포용', '신뢰'],
      text: '쉽게 흔들리지 않고 그 자리를 지키는 산의 기운이에요. 사람들이 기대는 자리가 되고, 급한 상황에서도 중심을 잡습니다. 한 번 맡은 일은 끝까지 끌고 갑니다.',
      care: '변화 앞에서 몸이 먼저 굳어요. 작은 것부터 일부러 바꿔 보면 큰 변화가 덜 무섭습니다.' },
    { title: '기르고 가꾸는 밭', kw: ['현실감', '배려', '실행'],
      text: '씨를 뿌리고 물을 주며 결과를 만드는 밭의 기운이에요. 화려한 말보다 실제로 굴러가게 만드는 힘이 있고, 챙길 것을 놓치지 않습니다. 살림과 운영, 관리에 재능이 있어요.',
      care: '남의 일까지 떠안아 지치기 쉬워요. "여기까지가 제 몫"을 정해 두면 오래 갑니다.' },
    { title: '결단으로 끊는 강철', kw: ['결단', '의리', '추진'],
      text: '망설임을 한 번에 베어내는 도끼의 기운이에요. 옳다고 보면 빠르게 밀어붙이고, 뒤끝 없이 정리합니다. 위기에서 오히려 실력이 드러나는 타입이에요.',
      care: '끊는 힘이 세서 관계도 같이 잘려요. 결론을 내리기 전에 상대의 사정을 한 줄만 더 들어 보세요.' },
    { title: '결을 다듬는 보석', kw: ['감각', '완벽', '자존'],
      text: '거친 돌을 다듬어 빛을 내는 보석의 기운이에요. 눈썰미가 좋고 디테일에서 남들이 못 보는 걸 잡아냅니다. 자기 기준이 높아 결과물의 완성도가 높아요.',
      care: '기준이 높은 만큼 스스로에게도 엄격해요. 80점에서 내보내는 연습이 성과를 앞당깁니다.' },
    { title: '크게 흐르는 바다', kw: ['포부', '지혜', '활동'],
      text: '막히면 돌아가고 넘치면 넘기는 큰 물의 기운이에요. 생각의 폭이 넓고, 새로운 곳과 사람에게서 에너지를 얻습니다. 이동·여행·확장과 인연이 깊어요.',
      care: '벌여 놓은 일이 많아 마무리가 약해지기 쉬워요. 시작한 일 세 개만 골라 끝내는 규칙이 필요합니다.' },
    { title: '스며들어 읽는 이슬비', kw: ['공감', '직감', '섬세'],
      text: '소리 없이 스며들어 사람의 마음을 적시는 비의 기운이에요. 말하지 않아도 분위기를 읽고, 정보와 감정의 결을 잘 잡아냅니다. 조용히 오래 쌓는 쪽에서 강해요.',
      care: '감정을 많이 흡수해 쉽게 지쳐요. 사람이 많은 날 뒤에는 혼자 있는 시간을 꼭 확보하세요.' }
  ];

  var GOD_TODAY = {
    '비견': { kw: '내 힘', line: '내 페이스로 밀어붙이기 좋은 날이에요. 남과 비교하면 힘만 빠지니 내 속도만 보세요.' },
    '겁재': { kw: '경쟁·지출', line: '돈 나갈 구멍이 생기기 쉬운 날이에요. 큰 결제는 하루만 미뤄도 결과가 달라집니다.' },
    '식신': { kw: '표현·여유', line: '맛있는 것, 편한 사람과의 대화가 운을 열어요. 무리한 일정보다 여유가 이득입니다.' },
    '상관': { kw: '아이디어·직설', line: '말과 아이디어가 잘 나오는 날이에요. 다만 윗사람 앞에서는 한 박자 쉬어가세요.' },
    '편재': { kw: '뜻밖의 재물', line: '예상 못 한 기회나 수입이 스칠 수 있어요. 연락과 제안을 그냥 흘리지 마세요.' },
    '정재': { kw: '착실한 수입', line: '꾸준히 해온 일이 값을 매기는 날이에요. 약속과 영수증을 챙기면 그대로 남습니다.' },
    '편관': { kw: '압박·돌파', line: '압박은 세지만 뚫고 나가면 성취가 남아요. 무리한 승부수만 피하면 됩니다.' },
    '정관': { kw: '책임·평가', line: '맡은 자리에서 평가받는 날이에요. 정석대로 처리하면 점수가 남습니다.' },
    '편인': { kw: '직감·정보', line: '남들이 놓친 정보가 눈에 들어와요. 혼자만의 시간이 오늘의 약이에요.' },
    '정인': { kw: '도움·배움', line: '윗사람이나 스승의 말이 힌트가 돼요. 부탁할 일이 있다면 오늘이 좋습니다.' }
  };

  function branchRelation(a, b) {
    var d = ((a - b) % 12 + 12) % 12;
    if (d === 0) return { type: 'same', line: '같은 기운이 겹쳐 의욕이 앞서는 날이에요.' };
    if (d === 6) return { type: 'chung', line: '부딪히는 기운이라 일정 변동·이동이 생기기 쉬워요.' };
    var pairs = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
    for (var i = 0; i < pairs.length; i++) {
      if ((a === pairs[i][0] && b === pairs[i][1]) || (a === pairs[i][1] && b === pairs[i][0])) {
        return { type: 'hap', line: '서로 맞물리는 기운이라 사람을 통한 일이 풀려요.' };
      }
    }
    return { type: 'plain', line: '크게 튀지 않고 무난하게 흐르는 날이에요.' };
  }

  function elementPercents(counts) {
    var total = 0, i, out = [];
    for (i = 0; i < 5; i++) total += counts[i];
    for (i = 0; i < 5; i++) out.push(total ? Math.round(counts[i] / total * 100) : 0);
    return out;
  }

  function buildSaju(input, now) {
    var y = input.y, m = input.m, d = input.d;
    var hour = (input.hour == null || input.hour === '') ? null : Number(input.hour);
    var gender = input.gender === 'f' ? 'f' : 'm';
    var P = buildPillars(y, m, d, hour);
    var counts = [0, 0, 0, 0, 0];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = P[k]; if (!p) return;
      counts[STEM_ELEM[p.stem]]++;
      counts[BRANCH_ELEM[p.branch]]++;
    });
    var pcts = elementPercents(counts);
    var strongest = 0;

    /* 십신 분포 (일간 자신은 제외) */
    var godCount = {}, i;
    for (i = 0; i < GODS.length; i++) godCount[GODS[i]] = 0;
    var chars = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = P[k]; if (!p) return;
      chars.push({ pos: k, kind: 'stem', stem: p.stem, branch: p.branch });
      chars.push({ pos: k, kind: 'branch', elem: BRANCH_ELEM[p.branch] });
    });
    var dayStem = P.day.stem;
    chars.forEach(function (c) {
      if (c.kind === 'stem') {
        if (c.pos === 'day') return; /* 일간 자신은 제외 */
        godCount[tenGod(dayStem, c.stem)]++;
      } else {
        /* 지지는 본기 오행을 일간 기준 십신으로 근사 */
        var fakeStem = null;
        for (var s = 0; s < 10; s++) if (STEM_ELEM[s] === c.elem) { fakeStem = s; break; }
        if (fakeStem == null) return;
        /* 같은 오행이면 음양을 지지 순서로 근사 */
        var alt = (fakeStem % 2 === dayStem % 2) ? fakeStem : (fakeStem + 1) % 10;
        godCount[tenGod(dayStem, alt)]++;
      }
    });
    var group = {
      비겁: godCount['비견'] + godCount['겁재'],
      식상: godCount['식신'] + godCount['상관'],
      재성: godCount['편재'] + godCount['정재'],
      관성: godCount['편관'] + godCount['정관'],
      인성: godCount['편인'] + godCount['정인']
    };

    /* 신강/신약: 나를 돕는 기운(비겁+인성) vs 쓰는 기운 */
    var support = counts[P.dayMaster.elem] + counts[(P.dayMaster.elem + 4) % 5];
    var totalChars = hour == null ? 6 : 8;
    var ratio = Math.round(support / totalChars * 100);
    var strength = ratio >= 55 ? '신강' : (ratio <= 40 ? '신약' : '중화');

    /* 오늘 / 올해 */
    var nd = now || new Date();
    var todayIdx = dayCycleIndex(nd.getFullYear(), nd.getMonth() + 1, nd.getDate());
    var tStem = todayIdx % 10, tBranch = todayIdx % 12;
    var tGod = tenGod(dayStem, tStem);
    var tRel = branchRelation(tBranch, P.day.branch);
    var tInfo = GOD_TODAY[tGod];

    var cy = nd.getFullYear();
    var ipc = findTerm(cy, 315);
    var nowJd = toJD(nd.getFullYear(), nd.getMonth() + 1, nd.getDate(), nd.getHours() - 9);
    var syNow = (ipc != null && nowJd < ipc) ? cy - 1 : cy;
    var yStemNow = ((syNow - 4) % 10 + 10) % 10;
    var yBranchNow = ((syNow - 4) % 12 + 12) % 12;
    var yGod = tenGod(dayStem, yStemNow);
    var yInfo = GOD_TODAY[yGod];
    var yRel = branchRelation(yBranchNow, P.day.branch);

    /* 재물 */
    var money;
    if (group['재성'] === 0) {
      money = '재성(財星)이 원국에 없어 돈의 문이 좁은 대신, 한 번 열리면 크게 들어오는 그릇이에요. 통장·구독료·카드값처럼 새는 돈을 먼저 막으면 살이 붙습니다.';
    } else if (group['재성'] <= 2) {
      money = '재성이 ' + group['재성'] + '개로 알맞아요. 여러 곳에 손대기보다 한 우물의 단가를 올리는 쪽이 잘 맞습니다. ' + (group['식상'] >= 2 ? '식상이 받쳐줘서 내 기술·콘텐츠가 곧 돈이 됩니다.' : '조용히 모으는 저축·연금이 특히 잘 맞아요.');
    } else if (group['재성'] <= 4) {
      money = '재성이 ' + group['재성'] + '개로 여러 갈래에서 돈이 드나드는 팔이에요. 부업·제휴·중개처럼 여러 통로를 두면 수입이 자연히 늘어납니다. 다만 관리 계좌는 꼭 하나로 분리하세요.';
    } else {
      money = '재성이 ' + group['재성'] + '개로 넘칩니다. 버는 힘만큼 새는 곳도 커서, "지키는 계좌"를 따로 두지 않으면 손에 남지 않아요.';
    }

    /* 연애 (남=재성, 여=관성) */
    var spouseStar = gender === 'm' ? '재성' : '관성';
    var spouseName = gender === 'm' ? '재성(여성 인연)' : '관성(남성 인연)';
    var sp = group[spouseStar];
    var love;
    if (sp === 0) {
      love = spouseName + '이 원국에 비어 있어 인연이 조금 늦게 오는 편이에요. 기다리기보다 먼저 말을 거는 쪽이 훨씬 유리하고, 소개·모임처럼 사람이 모이는 자리에서 인연이 붙습니다.';
    } else if (sp <= 2) {
      love = spouseName + '이 ' + sp + '개로 깊고 안정적이에요. 한 사람에게 오래 집중하는 타입이라, 시작보다 유지에서 강합니다.';
    } else {
      love = spouseName + '이 ' + sp + '개로 많아 선택지가 많은 대신 기준이 흔들리기 쉬워요. "이 사람과 3년 뒤"를 먼저 그려 보면 판단이 빨라집니다.';
    }
    var dBranchElem = BRANCH_ELEM[P.day.branch];
    if (dBranchElem === P.dayMaster.elem) love += ' 배우자 자리(일지)가 나와 같은 기운이라, 친구처럼 편한 사람에게 끌립니다.';
    else if ((dBranchElem + 1) % 5 === P.dayMaster.elem) love += ' 배우자 자리(일지)가 나를 살리는 기운이라, 만나면 삶이 정돈되는 사람이에요.';
    else if ((P.dayMaster.elem + 1) % 5 === dBranchElem) love += ' 배우자 자리(일지)가 내가 챙겨야 하는 기운이라, 내가 먼저 다가갈 때 인연이 이어집니다.';

    /* 직업 */
    var work;
    if (group['관성'] === 0) {
      work = '관성(조직의 틀)이 없어 정해진 조직보다 내 사업·프리랜서·1인 콘텐츠 쪽이 잘 맞아요. 규칙보다 결과로 평가받는 자리에서 강합니다.';
    } else if (group['관성'] <= 2) {
      work = '관성이 ' + group['관성'] + '개로 조직·전문직에서 안정적으로 자리 잡는 팔이에요. 맡은 역할을 끝까지 해내는 신뢰가 최대 무기입니다.';
    } else {
      work = '관성이 ' + group['관성'] + '개로 책임과 직책이 따라붙는 팔이에요. 관리·총괄 자리에서 힘을 쓰지만, 혼자 다 떠안지 않게 나눠야 오래 갑니다.';
    }
    if (group['식상'] >= 3) work += ' 식상이 강해 말·글·영상으로 표현하는 일에서 성과가 빨리 납니다.';
    else if (group['인성'] >= 3) work += ' 인성이 강해 공부·자격·전문 지식이 곧 경쟁력이 됩니다.';

    /* 개운 */
    var minIdx = 0, maxIdx = 0;
    for (i = 1; i < 5; i++) {
      if (counts[i] < counts[minIdx]) minIdx = i;
      if (counts[i] > counts[maxIdx]) maxIdx = i;
    }
    var weak = ELEM_INFO[minIdx], strong = ELEM_INFO[maxIdx];
    var luck = [];
    luck.push('부족한 ' + weak.name + ' 기운 채우기 — ' + weak.colorName + ' 소품, ' + weak.dir + ' 자리, 숫자 ' + weak.num + '. 잘 맞는 활동은 ' + weak.act + '.');
    luck.push('먹는 쪽은 ' + weak.food + ' 쪽이 좋아요.');
    if (counts[maxIdx] >= 3) {
      luck.push(strong.name + ' 기운이 강한 편이라 ' + strong.act + ' 같은 활동은 적당히 줄이고, 반대 기운(' + ELEM_INFO[(maxIdx + 2) % 5].name + ')을 섞어 주세요.');
    } else {
      luck.push('기운이 고르게 퍼져 있어 큰 보정은 필요 없어요. 대신 ' + ELEM_INFO[(P.dayMaster.elem + 1) % 5].name + ' 기운을 조금 더해 보세요 — ' + ELEM_INFO[(P.dayMaster.elem + 1) % 5].act + '.');
    }

    /* 요약 */
    var dm = DAY_MASTER[dayStem];
    var summary = '일간은 ' + STEM[dayStem] + '(' + STEM_H[dayStem] + ')' + ELEM[P.dayMaster.elem] +
      ' · ' + P.dayMaster.yinyang + '의 기운, "' + dm.title + '"입니다. ' +
      '원국은 ' + strength + ' 쪽이고 ' + ELEM[maxIdx] + ' 기운이 ' + pcts[maxIdx] + '%로 가장 두텁습니다. ' +
      dm.text;

    var keywords = [dm.kw[0], dm.kw[1], dm.kw[2], strength, ELEM[maxIdx] + ' ' + pcts[maxIdx] + '%'];

    return {
      input: {
        name: (input.name || '').trim(),
        y: y, m: m, d: d, hour: hour, hourKnown: hour != null, gender: gender
      },
      sajuYear: P.sajuYear,
      zodiac: P.zodiac,
      pillars: { year: P.year, month: P.month, day: P.day, hour: P.hour },
      names: {
        year: ganzhiName(P.year.stem, P.year.branch),
        month: ganzhiName(P.month.stem, P.month.branch),
        day: ganzhiName(P.day.stem, P.day.branch),
        hour: P.hour ? ganzhiName(P.hour.stem, P.hour.branch) : ''
      },
      hanja: {
        year: ganjiHanja(P.year.stem, P.year.branch),
        month: ganjiHanja(P.month.stem, P.month.branch),
        day: ganjiHanja(P.day.stem, P.day.branch),
        hour: P.hour ? ganjiHanja(P.hour.stem, P.hour.branch) : ''
      },
      dayMaster: {
        stem: STEM[dayStem], hanja: STEM_H[dayStem],
        elem: ELEM[P.dayMaster.elem], yinyang: P.dayMaster.yinyang,
        title: dm.title, keywords: dm.kw, text: dm.text, care: dm.care
      },
      counts: counts,
      percents: pcts,
      elementNames: ELEM,
      elementInfo: ELEM_INFO,
      strongest: { idx: maxIdx, name: ELEM[maxIdx], pct: pcts[maxIdx] },
      weakest: { idx: minIdx, name: ELEM[minIdx], pct: pcts[minIdx] },
      strength: { label: strength, ratio: ratio },
      gods: godCount,
      groups: group,
      today: {
        date: (nd.getMonth() + 1) + '월 ' + nd.getDate() + '일',
        ganzhi: ganzhiName(tStem, tBranch),
        god: tGod,
        keyword: tInfo.kw,
        line: tInfo.line + ' ' + tRel.line
      },
      yearLuck: {
        year: syNow,
        ganzhi: ganzhiName(yStemNow, yBranchNow),
        god: yGod,
        keyword: yInfo.kw,
        line: yInfo.line + ' ' + yRel.line
      },
      points: { money: money, love: love, work: work },
      luck: luck,
      summary: summary,
      keywords: keywords,
      unknownHour: hour == null
    };
  }

  root.SajuCore = {
    STEM: STEM, STEM_H: STEM_H, BRANCH: BRANCH, BRANCH_H: BRANCH_H,
    ELEM: ELEM, ELEM_INFO: ELEM_INFO, GODS: GODS,
    buildPillars: buildPillars,
    buildSaju: buildSaju,
    tenGod: tenGod,
    dayCycleIndex: dayCycleIndex,
    findTerm: findTerm,
    jdToMs: jdToMs,
    toJD: toJD,
    hourBranchOf: hourBranchOf,
    hourLabel: hourLabel,
    ganzhiName: ganzhiName,
    DAY_MASTER: DAY_MASTER
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

/* ===== quiz-core.js ===== */
/* =====================================================================
   quiz-core · 바이럴 심리테스트 데이터 + 채점 + 독립 실행 HTML 생성
   DOM 의존 없음 (문자열만 만든다)
   ===================================================================== */
(function (root) {
  'use strict';

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var Q = [
    { q: '마음에 드는 사람이 생겼다. 가장 먼저 하는 행동은?', o: [
      ['바로 연락한다. 타이밍이 곧 운명', 1, 1],
      ['연락은 하되 만날 날짜와 동선부터 계산', 1, -1],
      ['티 안 내고 상대 반응을 오래 지켜본다', -1, 1],
      ['주변에 상대 정보부터 캐본다', -1, -1]
    ] },
    { q: '연락 텀은 어느 쪽?', o: [
      ['보고 싶으면 바로. 하루에도 몇 번', 1, 1],
      ['용건 위주로 짧고 정확하게', 1, -1],
      ['받은 만큼만. 길게 보는 편', -1, 1],
      ['연락보다 만나서 확인하는 편', -1, -1]
    ] },
    { q: '첫 데이트 코스는?', o: [
      ['노을·야경 좋은 곳에서 오래 걷기', 1, 1],
      ['맛집 리스트 동선 짜서 알차게', 1, -1],
      ['상대가 좋아하는 곳으로 맞춘다', -1, 1],
      ['가까운 데서 가성비·동선 좋게', -1, -1]
    ] },
    { q: '싸웠을 때 나는?', o: [
      ['그날 바로 붙어서 푼다', 1, 1],
      ['사실관계 정리해서 원인부터 해결', 1, -1],
      ['시간을 두고 마음을 정리한다', -1, 1],
      ['연락을 끊고 상대가 먼저 오길 기다린다', -1, -1]
    ] },
    { q: '고백 타이밍은?', o: [
      ['확신이 들면 그날 한다', 1, 1],
      ['성공 확률 70% 넘으면 간다', 1, -1],
      ['상대가 먼저 말해주면 좋겠다', -1, 1],
      ['일·거리·미래 조건이 맞으면 결정', -1, -1]
    ] },
    { q: '연애에서 가장 서운한 건?', o: [
      ['마음 표현이 없을 때', 1, 1],
      ['약속과 계획을 안 지킬 때', 1, -1],
      ['내 마음을 알아주지 않을 때', -1, 1],
      ['내 시간·돈을 함부로 쓸 때', -1, -1]
    ] },
    { q: '장기 연애·결혼을 생각할 때?', o: [
      ['사랑이면 다 된다', 1, 1],
      ['현실 조건도 같이 본다', 1, -1],
      ['마음이 자랄 때까지 기다린다', -1, 1],
      ['충분히 검증되면 결정한다', -1, -1]
    ] }
  ];

  var MONEY_Q = [
    { q: '월급날 가장 먼저 하는 일은?', o: [
      ['적립·투자 자동이체부터 확인', 1, 1],
      ['눈여겨본 종목·부업에 바로 넣는다', 1, -1],
      ['고정지출 정리하고 예산표를 짠다', -1, 1],
      ['일단 쓰고 남으면 저축', -1, -1]
    ] },
    { q: '큰 돈이 생기면?', o: [
      ['분할해서 공격적으로 굴린다', 1, 1],
      ['지금 뜨는 곳에 한 번에 건다', 1, -1],
      ['안전한 예·적금부터 채운다', -1, 1],
      ['갖고 싶던 것·여행에 쓴다', -1, -1]
    ] },
    { q: '투자 정보는 어떻게 얻나?', o: [
      ['데이터·차트를 직접 본다', 1, 1],
      ['일단 들어가고 나중에 공부한다', 1, -1],
      ['확실한 곳만, 뉴스로 확인', -1, 1],
      ['친구·커뮤니티 말 듣고 가볍게', -1, -1]
    ] },
    { q: '부업을 한다면?', o: [
      ['수익 구조와 회수 기간부터 계산', 1, 1],
      ['일단 시작하고 반응 보며 고친다', 1, -1],
      ['본업 지장 없는 선에서 소액으로', -1, 1],
      ['재밌으면 한다', -1, -1]
    ] },
    { q: '큰 지출을 앞두고?', o: [
      ['기대 효과를 숫자로 따져본다', 1, 1],
      ['일단 지르고 후회는 그때', 1, -1],
      ['예산표와 비교해 본다', -1, 1],
      ['그날 기분이 좋으면 산다', -1, -1]
    ] },
    { q: '돈을 버는 이유는?', o: [
      ['더 크게 굴리기 위해', 1, 1],
      ['인생 한 번 크게 해보려고', 1, -1],
      ['노후와 가족의 안정', -1, 1],
      ['지금의 즐거움', -1, -1]
    ] },
    { q: '손실이 났을 때?', o: [
      ['원인 분석하고 다시 들어간다', 1, 1],
      ['더 크게 걸어 만회한다', 1, -1],
      ['손절하고 안전자산으로 옮긴다', -1, 1],
      ['잊고 다른 데 쓴다', -1, -1]
    ] }
  ];

  var WORK_Q = [
    { q: '회의에서 나는?', o: [
      ['안건을 정리하고 방향을 제시한다', 1, 1],
      ['바로 실행 계획을 잡는다', 1, -1],
      ['자료와 근거를 조용히 준비한다', -1, 1],
      ['정해진 일의 담당을 맡는다', -1, -1]
    ] },
    { q: '새 프로젝트를 받으면?', o: [
      ['목표와 구조부터 설계한다', 1, 1],
      ['일단 시제품부터 만든다', 1, -1],
      ['기존 사례와 리스크를 조사한다', -1, 1],
      ['팀원 역할부터 정리한다', -1, -1]
    ] },
    { q: '상사가 틀린 것 같을 때?', o: [
      ['회의에서 근거로 반박한다', 1, 1],
      ['결과로 보여준다', 1, -1],
      ['따로 조용히 말씀드린다', -1, 1],
      ['일단 따르고 기록해 둔다', -1, -1]
    ] },
    { q: '나의 강점은?', o: [
      ['기획서와 논리', 1, 1],
      ['추진력과 마감', 1, -1],
      ['분석과 디테일', -1, 1],
      ['협업과 분위기', -1, -1]
    ] },
    { q: '야근이 생기면?', o: [
      ['우선순위를 다시 정리한다', 1, 1],
      ['일단 끝까지 달린다', 1, -1],
      ['조용히 다 해 놓는다', -1, 1],
      ['팀원 챙기고 분담한다', -1, -1]
    ] },
    { q: '이직을 고민한다면 기준은?', o: [
      ['비전과 성장 가능성', 1, 1],
      ['당장 성과를 낼 수 있는 곳', 1, -1],
      ['안정성과 워라밸', -1, 1],
      ['사람과 팀 분위기', -1, -1]
    ] },
    { q: '성과가 났을 때?', o: [
      ['전략이 맞았다고 본다', 1, 1],
      ['내가 뛰어서 됐다고 본다', 1, -1],
      ['팀이 함께 만든 것', -1, 1],
      ['조용히 다음을 준비한다', -1, -1]
    ] }
  ];

  var SPORTS_Q = [
    { q: '경기 전 가장 먼저 보는 건?', o: [
      ['최근 지표와 라인업 표', 1, 1],
      ['배당 흐름과 시장 반응', 1, -1],
      ['팀 분위기와 뉴스', -1, 1],
      ['그냥 끌리는 팀', -1, -1]
    ] },
    { q: '예상과 반대로 흘러가면?', o: [
      ['지표를 다시 계산한다', 1, 1],
      ['확신이 있으면 더 간다', 1, -1],
      ['일단 지켜본다', -1, 1],
      ['느낌이 바뀌면 바로 바꾼다', -1, -1]
    ] },
    { q: '판단을 굳히는 기준은?', o: [
      ['확률 우위가 보일 때', 1, 1],
      ['배당이 짜도 확신이 있으면', 1, -1],
      ['안전한 쪽에 조금', -1, 1],
      ['끌림', -1, -1]
    ] },
    { q: '경기 하나에 쓰는 분석 시간은?', o: [
      ['1시간 이상 꼼꼼히', 1, 1],
      ['결론은 10분', 1, -1],
      ['핵심 3개만', -1, 1],
      ['거의 안 한다', -1, -1]
    ] },
    { q: '결과가 좋았을 때?', o: [
      ['방법이 맞았는지 복기한다', 1, 1],
      ['다음엔 더 크게 간다', 1, -1],
      ['그대로 유지한다', -1, 1],
      ['운이 좋았다고 생각한다', -1, -1]
    ] },
    { q: '경기를 보는 이유는?', o: [
      ['데이터 검증의 재미', 1, 1],
      ['짜릿함', 1, -1],
      ['여유로운 관전', -1, 1],
      ['사람들과의 이야기', -1, -1]
    ] },
    { q: '기록은 남기나?', o: [
      ['표로 다 남긴다', 1, 1],
      ['머리에만', 1, -1],
      ['가끔 메모한다', -1, 1],
      ['안 한다', -1, -1]
    ] }
  ];

  var CUSTOM_Q = [
    { q: '{topic}, 처음 마주했을 때 나는?', o: [
      ['먼저 나서서 해본다', 1, 1],
      ['감으로 일단 시작한다', 1, -1],
      ['정보부터 모으고 계획을 세운다', -1, 1],
      ['남들이 하는 걸 지켜본다', -1, -1]
    ] },
    { q: '{topic}에서 가장 중요한 건?', o: [
      ['추진 속도', 1, 1],
      ['재미와 타이밍', 1, -1],
      ['준비와 순서', -1, 1],
      ['안정과 균형', -1, -1]
    ] },
    { q: '{topic} 관련 결정을 내릴 때?', o: [
      ['내가 정하고 밀어붙인다', 1, 1],
      ['즉석에서 정한다', 1, -1],
      ['비교표를 만들어 본다', -1, 1],
      ['미루고 지켜본다', -1, -1]
    ] },
    { q: '{topic}에서 실수했을 때?', o: [
      ['바로 수습하고 다시 간다', 1, 1],
      ['웃고 넘긴다', 1, -1],
      ['원인을 정리해 둔다', -1, 1],
      ['조용히 고치고 넘어간다', -1, -1]
    ] },
    { q: '{topic}을 함께하는 사람에게 바라는 건?', o: [
      ['리드해 주는 사람', 1, 1],
      ['즐거운 사람', 1, -1],
      ['꼼꼼한 사람', -1, 1],
      ['편한 사람', -1, -1]
    ] },
    { q: '{topic}에 쓸 시간·돈은?', o: [
      ['아끼지 않는다', 1, 1],
      ['그때그때', 1, -1],
      ['계획한 만큼만', -1, 1],
      ['최소로', -1, -1]
    ] },
    { q: '{topic}의 결과물은?', o: [
      ['빨리 내놓는다', 1, 1],
      ['일단 재밌게', 1, -1],
      ['완성도를 높인다', -1, 1],
      ['조용히 오래 다듬는다', -1, -1]
    ] }
  ];

  var THEMES = {
    love: {
      id: 'love', label: '연애 스타일', emoji: '💕',
      subtitle: '7문항으로 보는 내 연애 방식',
      pctLabel: '설렘 지수',
      axisLabel: ['직진', '밀당', '감성', '현실'],
      types: {
        '++': { name: '운명 직진 로맨티스트', emoji: '💘', tag: '첫눈에 꽂히면 끝까지',
          desc: '마음이 움직이면 계산보다 몸이 먼저 나가요. 좋아하는 티를 숨기지 못해서 상대도 금방 알아챕니다. 사랑을 하나의 사건처럼 크게 겪는 타입이에요.',
          traits: ['고백이 빠르다', '기념일·이벤트를 챙긴다', '실연의 깊이도 깊다'],
          caution: '상대 속도가 느리면 혼자 앞서 달리다 지쳐요. 중간에 한 번은 "지금 어디쯤이야?"를 물어보세요.',
          match: '밀당 감성 탐험가' },
        '+-': { name: '효율 직진 실속러', emoji: '💍', tag: '좋으면 바로, 아니면 바로 정리',
          desc: '감정은 분명한데 확인하는 방식이 현실적이에요. 만나면서 생활 리듬과 조건을 같이 보고, 맞지 않으면 미련 없이 정리합니다.',
          traits: ['연락 텀이 짧다', '약속을 잘 지킨다', '애매한 관계를 못 견딘다'],
          caution: '정리하는 속도가 빨라 상대는 갑작스럽게 느껴요. 결론 전에 이유를 한 번 설명해 주면 오해가 줄어요.',
          match: '계산 빠른 신중러' },
        '-+': { name: '밀당 감성 탐험가', emoji: '🌙', tag: '마음은 깊은데 표현은 미로',
          desc: '좋아할수록 티를 안 내고 오래 관찰해요. 상대가 먼저 다가오면 마음이 확 열리지만, 그 전까지는 혼자 상상이 깊어집니다.',
          traits: ['눈치가 빠르다', '표현은 아끼는 편', '한 번 열리면 깊다'],
          caution: '기다리기만 하면 상대는 관심 없다고 판단해요. 작은 신호라도 하나는 보내세요.',
          match: '운명 직진 로맨티스트' },
        '--': { name: '계산 빠른 신중러', emoji: '🧊', tag: '상처 안 받으려고 먼저 재는 타입',
          desc: '마음보다 가능성을 먼저 봐요. 상대의 생활 패턴, 주변 관계, 미래 계획을 조용히 확인하고 확신이 들 때 움직입니다.',
          traits: ['관찰력이 좋다', '쉽게 흔들리지 않는다', '한 번 정하면 오래 간다'],
          caution: '확신을 기다리다 타이밍을 놓치기 쉬워요. 80%만 맞아도 한 걸음 내디뎌 보세요.',
          match: '효율 직진 실속러' }
      },
      questions: Q
    },
    money: {
      id: 'money', label: '부자 될 확률', emoji: '💰',
      subtitle: '내 돈 쓰는 습관으로 보는 부자 지수',
      pctLabel: '부자 될 확률',
      axisLabel: ['공격', '안정', '계획', '즉흥'],
      types: {
        '++': { name: '타이밍 헌터', emoji: '🎯', tag: '쌀 때 사서 오래 버틴다',
          desc: '기다릴 줄 알고, 올 때 확실히 움직여요. 남들이 겁낼 때 숫자를 보고 결정하는 타입이라 한 번 크게 먹입니다.',
          traits: ['데이터를 믿는다', '분할 매수·분할 매도', '기록을 남긴다'],
          caution: '분석이 길어져 기회를 놓칠 때가 있어요. "결정 기한"을 정해 두면 좋습니다.',
          match: '차곡차곡 설계자' },
        '+-': { name: '한 방 승부사', emoji: '🚀', tag: '인생은 한 번, 크게 걸어본다',
          desc: '확신이 서면 크게 겁니다. 실패해도 회복이 빠르고, 성공했을 때 판을 바꾸는 힘이 있어요.',
          traits: ['배짱이 좋다', '기회 포착이 빠르다', '복기가 빠르다'],
          caution: '한 번의 판단이 오래 남는 손실이 될 수 있어요. "잃어도 되는 금액" 상한을 정해 두세요.',
          match: '타이밍 헌터' },
        '-+': { name: '차곡차곡 설계자', emoji: '🏦', tag: '10년 뒤를 오늘 계산한다',
          desc: '속도보다 방향이에요. 자동이체, 예산표, 장기 계획처럼 굴러가는 구조를 만들어 돈이 알아서 쌓이게 합니다.',
          traits: ['예산표가 있다', '자동화에 강하다', '큰 지출은 미리 계획'],
          caution: '안전한 것만 고르면 물가·기회비용에 밀려요. 작은 비중이라도 성장 자산을 섞어 보세요.',
          match: '타이밍 헌터' },
        '--': { name: '행복 소비가', emoji: '🍰', tag: '지금 즐거우면 그게 남는 장사',
          desc: '돈은 쓰라고 있는 것이라고 믿어요. 경험과 사람에게 쓰는 데 아끼지 않고, 그 에너지로 다시 버는 타입입니다.',
          traits: ['경험에 투자한다', '사람에게 잘 쓴다', '스트레스를 빨리 푼다'],
          caution: '새는 돈이 쌓이면 버는 속도를 따라잡아요. "먼저 떼고 쓰는" 계좌 하나만 두세요.',
          match: '차곡차곡 설계자' }
      },
      questions: MONEY_Q
    },
    work: {
      id: 'work', label: '숨겨진 직장인 유형', emoji: '🧑‍💼',
      subtitle: '회의실에서 드러나는 내 진짜 역할',
      pctLabel: '조직 생존력',
      axisLabel: ['앞장', '뒤에서', '기획', '실행'],
      types: {
        '++': { name: '회의실의 브레인', emoji: '🧠', tag: '문제를 정의하고 판을 짠다',
          desc: '회의가 길어지면 정리해 주는 사람이 바로 나예요. 목표와 구조를 세우고 사람을 배치하는 데 재능이 있습니다.',
          traits: ['논리가 깔끔하다', '발표에 강하다', '본질을 먼저 본다'],
          caution: '설계에 몰두하다 실행이 늦어질 수 있어요. "오늘 낼 것" 하나를 정해 두세요.',
          match: '현장의 해결사' },
        '+-': { name: '현장의 해결사', emoji: '🔧', tag: '일단 뛰고 보는 추진력',
          desc: '회의보다 현장이 편한 사람이에요. 막힌 일을 뚫고 마감을 지켜 내는 힘으로 팀을 굴러가게 합니다.',
          traits: ['실행이 빠르다', '위기 대응이 강하다', '말보다 결과'],
          caution: '빠르게 가다 방향이 틀리면 크게 돌아와야 해요. 시작 전 10분만 구조를 확인하세요.',
          match: '회의실의 브레인' },
        '-+': { name: '조용한 설계자', emoji: '📐', tag: '말없이 구조를 짜둔다',
          desc: '앞에 나서기보다 뒤에서 판을 짜는 타입이에요. 자료와 근거를 쌓아 두었다가 결정적인 순간에 꺼냅니다.',
          traits: ['분석이 깊다', '디테일에 강하다', '기록을 남긴다'],
          caution: '공을 인정받지 못할 때가 있어요. 결과를 한 줄로 공유하는 습관이 필요합니다.',
          match: '든든한 지원군' },
        '--': { name: '든든한 지원군', emoji: '🛡️', tag: '없으면 굴러가지 않는 사람',
          desc: '결정된 일을 끝까지 해내고 사람들을 챙겨요. 무대에 안 보여도 팀이 나 없으면 불편해지는 타입입니다.',
          traits: ['책임감이 강하다', '협업이 편하다', '분위기를 살린다'],
          caution: '남의 일까지 떠안아 지치기 쉬워요. "내 몫"의 경계를 정해 두세요.',
          match: '조용한 설계자' }
      },
      questions: WORK_Q
    },
    sports: {
      id: 'sports', label: '스포츠 승부 성향', emoji: '🏟️',
      subtitle: '경기를 볼 때 드러나는 승부사 기질',
      pctLabel: '승부사 기질',
      axisLabel: ['데이터', '촉', '안정', '모험'],
      types: {
        '++': { name: '데이터 장인', emoji: '📊', tag: '숫자가 말할 때만 움직인다',
          desc: '라인업, 최근 지표, 상대 전적을 표로 정리해야 직성이 풀려요. 근거가 약하면 과감히 패스하는 것도 이 타입의 실력입니다.',
          traits: ['표를 만든다', '패스를 잘한다', '복기를 남긴다'],
          caution: '지표에 없는 변수(부상·분위기)를 놓칠 수 있어요. 숫자 밖의 뉴스도 한 번 보세요.',
          match: '촉 좋은 관리자' },
        '+-': { name: '숫자로 승부하는 모험가', emoji: '🎲', tag: '근거는 있지만 크게 건다',
          desc: '분석은 하지만 결정은 과감해요. 확률이 조금이라도 유리하면 크게 가는 배짱이 있습니다.',
          traits: ['승부처를 안다', '계산이 빠르다', '크게 이기는 맛을 안다'],
          caution: '한 번의 큰 판이 전체를 흔들 수 있어요. "이번 주 상한"을 정해 두세요.',
          match: '직감의 승부사' },
        '-+': { name: '촉 좋은 관리자', emoji: '🧿', tag: '느낌 오는 날만 소액으로',
          desc: '직감이 좋은데 위험은 싫어요. 확신이 드는 순간에만 조금씩 움직여서 크게 잃지 않습니다.',
          traits: ['타이밍이 좋다', '무리하지 않는다', '관찰이 길다'],
          caution: '확신을 기다리다 재미를 놓칠 수 있어요. 작게라도 참여해 감을 유지해 보세요.',
          match: '데이터 장인' },
        '--': { name: '직감의 승부사', emoji: '🔥', tag: '이건 된다 싶으면 간다',
          desc: '경기를 몸으로 느끼는 타입이에요. 분위기와 흐름을 읽는 감각이 좋고, 재미 자체를 가장 크게 즐깁니다.',
          traits: ['분위기를 잘 읽는다', '재미가 원동력', '경기 자체를 즐긴다'],
          caution: '감정이 판단을 밀어낼 때가 있어요. 결과는 결과대로, 기록은 기록대로 남겨 보세요.',
          match: '숫자로 승부하는 모험가' }
      },
      questions: SPORTS_Q,
      note: '재미로 보는 성향 테스트입니다. 베팅을 권유하거나 수익을 보장하지 않습니다.'
    },
    custom: {
      id: 'custom', label: '직접 입력 테스트', emoji: '✨',
      subtitle: '내 주제로 만드는 성향 테스트',
      pctLabel: '몰입 지수',
      axisLabel: ['주도', '관망', '계획', '즉흥'],
      types: {
        '++': { name: '무대의 주인공', emoji: '🎤', tag: '{topic}은(는) 내가 이끈다',
          desc: '{topic} 앞에서 남의 눈치를 보지 않아요. 일단 판을 열고 사람들을 끌고 가는 힘이 있습니다.',
          traits: ['먼저 시작한다', '설득이 빠르다', '책임을 진다'],
          caution: '혼자 너무 앞서면 주변이 지칩니다. 중간에 한 번씩 같이 갈 사람을 확인하세요.',
          match: '든든한 설계자' },
        '+-': { name: '즉흥 아이디어 뱅크', emoji: '💡', tag: '일단 재밌으면 해본다',
          desc: '{topic}에 아이디어가 먼저 떠오르는 타입이에요. 시작이 빠르고 변형도 빨라서 재미있는 결과가 나옵니다.',
          traits: ['아이디어가 많다', '시작이 빠르다', '분위기를 즐긴다'],
          caution: '벌여 놓은 일이 많아 마무리가 약해요. 지금 하는 하나만 끝내보세요.',
          match: '무대의 주인공' },
        '-+': { name: '든든한 설계자', emoji: '🧭', tag: '정보를 모아 완성도로 승부',
          desc: '{topic}을 시작하기 전에 정보와 순서를 먼저 정리해요. 실패가 적고 결과물이 깔끔합니다.',
          traits: ['준비가 철저하다', '실수가 적다', '신뢰가 간다'],
          caution: '준비가 길어지면 시작을 놓쳐요. 초안을 먼저 만들어 보세요.',
          match: '무대의 주인공' },
        '--': { name: '조용한 관찰자', emoji: '🔍', tag: '최소한으로, 오래 간다',
          desc: '{topic}을 멀리서 먼저 관찰하는 타입이에요. 필요한 것만 골라 오래 끌고 가는 힘이 있습니다.',
          traits: ['눈치가 빠르다', '낭비가 없다', '오래 간다'],
          caution: '지켜보기만 하면 기회를 놓쳐요. 한 번은 작게 시작해 보세요.',
          match: '즉흥 아이디어 뱅크' }
      },
      questions: CUSTOM_Q
    }
  };

  function fillTopic(text, topic) {
    return String(text || '').split('{topic}').join(topic || '이 주제');
  }

  /* 5문항은 가운데를 덜어내고 고르게 뽑는다 */
  function pickQuestions(list, count) {
    if (count >= list.length) return list.slice();
    var idx = count === 5 ? [0, 1, 2, 4, 6] : [0, 2, 4, 6];
    return idx.map(function (i) { return list[i]; }).filter(Boolean);
  }

  function buildQuiz(opts) {
    opts = opts || {};
    var theme = THEMES[opts.theme] || THEMES.love;
    var topic = (opts.topic || '').trim();
    var count = Number(opts.count) === 5 ? 5 : 7;
    var title = theme.id === 'custom'
      ? (topic ? '"' + topic + '" 성향 테스트' : '나만의 성향 테스트')
      : theme.label + ' 테스트';
    var questions = pickQuestions(theme.questions, count).map(function (item) {
      return {
        q: fillTopic(item.q, topic),
        o: item.o.map(function (o) {
          return { t: fillTopic(o[0], topic), a: [o[1], o[2]] };
        })
      };
    });
    var types = {};
    Object.keys(theme.types).forEach(function (k) {
      var t = theme.types[k];
      types[k] = {
        name: fillTopic(t.name, topic), emoji: t.emoji, tag: fillTopic(t.tag, topic),
        desc: fillTopic(t.desc, topic), traits: t.traits.map(function (x) { return fillTopic(x, topic); }),
        caution: fillTopic(t.caution, topic), match: fillTopic(t.match, topic)
      };
    });
    return {
      theme: theme.id,
      emoji: theme.emoji,
      title: title,
      subtitle: fillTopic(theme.subtitle, topic),
      pctLabel: theme.pctLabel,
      axisLabel: theme.axisLabel,
      note: theme.note || '',
      topic: topic,
      count: questions.length,
      questions: questions,
      types: types,
      cta: {
        label: (opts.ctaLabel || '').trim() || '내 채널 놀러가기',
        url: normalizeUrl(opts.ctaUrl || '')
      }
    };
  }

  function normalizeUrl(u) {
    var s = String(u || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(s)) return 'https://' + s;
    return '';
  }

  function computeResult(quiz, answers) {
    var s0 = 0, s1 = 0, i, n = quiz.questions.length;
    for (i = 0; i < n; i++) {
      var a = answers[i];
      if (a == null || !quiz.questions[i].o[a]) continue;
      s0 += quiz.questions[i].o[a].a[0];
      s1 += quiz.questions[i].o[a].a[1];
    }
    var key = (s0 >= 0 ? '+' : '-') + (s1 >= 0 ? '+' : '-');
    var maxAbs = Math.max(1, n);
    var pct = 52 + Math.round(((s0 + s1) + 2 * maxAbs) / (4 * maxAbs) * 45);
    return {
      key: key,
      type: quiz.types[key] || quiz.types['++'],
      pct: Math.max(41, Math.min(97, pct)),
      s0: s0, s1: s1
    };
  }

  function shareText(quiz, result, url) {
    var link = normalizeUrl(url || '');
    var lines = [
      quiz.emoji + ' ' + quiz.title,
      '내 결과: ' + result.type.emoji + ' ' + result.type.name + ' — ' + quiz.pctLabel + ' ' + result.pct + '%',
      '"' + result.type.tag + '"',
      link ? '너는 뭐 나올까? ' + link : '너는 뭐 나올까? 프로필 링크에서 확인!'
    ];
    return lines.join('\n');
  }

  function promoPosts(quiz, result, url) {
    var link = normalizeUrl(url || '');
    var linkLine = link ? link : '프로필 링크';
    var title = quiz.title;
    var t = result ? result.type : null;
    var sample = t ? t.emoji + ' ' + t.name + ' 나왔어요' : '유형이 딱 나와요';
    var countLine = quiz.count + '문항, 1분이면 끝';

    var danggeun = [
      '동네분들 ' + title + ' 한번 해보세요 😊',
      '',
      countLine + '이라 잠깐 심심풀이로 딱이에요.',
      '저는 ' + sample + ' ㅋㅋ',
      '',
      '댓글에 결과 남겨주시면 저도 궁금해요!',
      '👉 ' + linkLine
    ].join('\n');

    var thread = [
      title + ', ' + countLine + '.',
      '',
      '1) ' + quiz.questions[0].q,
      '2) 마지막에 유형이 딱 나옵니다',
      '3) ' + sample,
      '',
      '친구 태그해서 결과 비교해 보세요 👇',
      linkLine
    ].join('\n');

    var tags = ['#' + title.replace(/\s+/g, ''), '#심리테스트', '#성향테스트', '#유형테스트', '#재미로보는테스트',
      '#연애테스트', '#부자테스트', '#직장인테스트', '#스포츠', '#김카마'];
    var insta = [
      quiz.emoji + ' ' + title,
      '',
      sample + '.',
      '생각보다 정확해서 소름 돋았어요 😳',
      '',
      countLine + ', 결과 복사 버튼도 있어요.',
      '궁금하면 프로필 링크!',
      '',
      tags.join(' ')
    ].join('\n');

    return [
      { key: 'danggeun', label: '🥕 당근(동네)', text: danggeun },
      { key: 'thread', label: '🧵 스레드', text: thread },
      { key: 'insta', label: '📸 인스타 캡션', text: insta }
    ];
  }

  /* ---------------- 독립 실행 HTML ---------------- */

  function buildHTML(quiz) {
    var data = JSON.stringify(quiz).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    var ctaHtml = quiz.cta.url
      ? '<a class="cta" id="cta" href="' + esc(quiz.cta.url) + '" target="_blank" rel="noopener noreferrer">' + esc(quiz.cta.label) + ' →</a>'
      : '<div class="cta cta-off" id="cta" hidden></div>';

    return '<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
      '<title>' + esc(quiz.title) + '</title>\n' +
      '<meta name="description" content="' + esc(quiz.subtitle) + ' — ' + quiz.count + '문항, 1분이면 끝">\n' +
      '<meta property="og:title" content="' + esc(quiz.title) + '">\n' +
      '<meta property="og:description" content="' + esc(quiz.subtitle) + '">\n' +
      '<meta name="theme-color" content="#6338F5">\n' +
      '<style>\n' + CSS + '</style>\n</head>\n<body>\n' +
      '<div class="wrap">\n<main id="app"></main>\n' +
      '<footer class="foot">재미로 보는 테스트입니다. 결과는 정답이 아니에요.' +
      (quiz.note ? ' ' + esc(quiz.note) : '') + '</footer>\n</div>\n' +
      '<script>\nvar QZ = ' + data + ';\n' + RUNTIME + '\n<\/script>\n</body>\n</html>\n';
  }

  var CSS = [
    '*,*::before,*::after{box-sizing:border-box}',
    'html{-webkit-text-size-adjust:100%}',
    'body{margin:0;min-height:100vh;background:linear-gradient(160deg,#F3EEFF 0%,#FDF7F0 55%,#F1F2F5 100%);color:#17171B;',
    'font-family:-apple-system,BlinkMacSystemFont,"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;line-height:1.55;-webkit-font-smoothing:antialiased}',
    'button{font-family:inherit;cursor:pointer}',
    '.wrap{max-width:560px;margin:0 auto;padding:20px 16px 40px}',
    '#app{background:#fff;border-radius:24px;box-shadow:0 12px 34px rgba(60,40,120,.10);padding:26px 22px 22px;min-height:420px}',
    '.kicker{font-size:12px;font-weight:800;color:#6338F5;letter-spacing:.04em}',
    '.hero-emoji{font-size:52px;line-height:1;margin-top:6px}',
    'h1{font-size:24px;font-weight:800;letter-spacing:-.04em;line-height:1.3;margin:10px 0 0;word-break:keep-all}',
    '.sub{margin-top:10px;font-size:13.5px;color:#6D6D7A;word-break:keep-all}',
    '.meta{margin-top:16px;display:flex;gap:7px;flex-wrap:wrap}',
    '.meta span{padding:5px 11px;border-radius:999px;background:#F1ECFF;color:#4C24D6;font-size:11.5px;font-weight:800}',
    '.start{display:block;width:100%;margin-top:24px;height:52px;border:0;border-radius:14px;background:#6338F5;color:#fff;font-size:16px;font-weight:800;box-shadow:0 6px 16px rgba(99,56,245,.28)}',
    '.start:active{transform:scale(.99)}',
    '.hint{margin-top:12px;text-align:center;font-size:11.5px;color:#9C9CA8}',
    '.pbar{height:6px;border-radius:999px;background:#EFEFF5;overflow:hidden}',
    '.pbar i{display:block;height:100%;background:#6338F5;border-radius:999px;transition:width .25s ease}',
    '.pnum{margin-top:10px;display:flex;justify-content:space-between;font-size:11.5px;font-weight:800;color:#9C9CA8}',
    '.q{margin-top:18px;font-size:19px;font-weight:800;letter-spacing:-.03em;line-height:1.4;word-break:keep-all;min-height:54px}',
    '.opts{margin-top:16px;display:flex;flex-direction:column;gap:9px}',
    '.opt{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;padding:14px 14px;border:1.5px solid #EBEBF2;border-radius:14px;background:#FCFCFE;font-size:14px;font-weight:600;color:#2A2A33;line-height:1.5;word-break:keep-all;transition:.15s}',
    '.opt:hover{border-color:#DED3FF;background:#FBFAFF}',
    '.opt:active{transform:scale(.995)}',
    '.opt b{flex:none;width:22px;height:22px;border-radius:50%;background:#F1ECFF;color:#4C24D6;font-size:11.5px;display:grid;place-items:center;margin-top:1px}',
    '.back{margin-top:14px;border:0;background:none;color:#9C9CA8;font-size:12.5px;font-weight:700;padding:6px 2px}',
    '.res-top{text-align:center;margin-top:4px}',
    '.res-emoji{font-size:56px;line-height:1}',
    '.res-name{margin-top:8px;font-size:23px;font-weight:800;letter-spacing:-.04em}',
    '.res-tag{margin-top:6px;font-size:13.5px;color:#6D6D7A}',
    '.score{margin:18px auto 0;width:132px;height:132px;border-radius:50%;display:grid;place-items:center;',
    'background:conic-gradient(#6338F5 var(--p),#EFEFF5 0);position:relative}',
    '.score::after{content:"";position:absolute;inset:10px;background:#fff;border-radius:50%}',
    '.score .in{position:relative;z-index:1;text-align:center}',
    '.score b{display:block;font-size:30px;font-weight:800;letter-spacing:-.05em;color:#4C24D6;line-height:1}',
    '.score span{display:block;margin-top:4px;font-size:11px;font-weight:800;color:#9C9CA8}',
    '.sec{margin-top:18px;padding:15px 16px;border-radius:14px;background:#FAFAFC;border:1px solid #F1F1F6}',
    '.sec h2{margin:0 0 7px;font-size:12.5px;font-weight:800;color:#6338F5;letter-spacing:.01em}',
    '.sec p{margin:0;font-size:13px;line-height:1.75;color:#3A3A44;word-break:keep-all}',
    '.chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:2px}',
    '.chips span{padding:5px 10px;border-radius:999px;background:#fff;border:1px solid #E8E8EF;font-size:11.5px;font-weight:800;color:#5A5A66}',
    '.btn-row{margin-top:16px;display:flex;flex-direction:column;gap:8px}',
    '.btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:48px;border:0;border-radius:13px;font-size:14.5px;font-weight:800}',
    '.share{background:#F1ECFF;color:#4C24D6}',
    '.again{background:#fff;border:1.5px solid #E8E8EF;color:#5A5A66}',
    '.cta{display:flex;align-items:center;justify-content:center;width:100%;height:50px;margin-top:10px;border-radius:13px;background:#17171B;color:#fff;font-size:14.5px;font-weight:800;text-decoration:none}',
    '.cta-off{display:none}',
    '.foot{margin-top:16px;text-align:center;font-size:11px;line-height:1.7;color:#9C9CA8;padding:0 8px}',
    '.toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,8px);background:rgba(23,23,27,.94);color:#fff;',
    'padding:10px 16px;border-radius:999px;font-size:12.5px;font-weight:700;opacity:0;pointer-events:none;transition:.2s;z-index:9}',
    '.toast.on{opacity:1;transform:translate(-50%,0)}',
    '@media (prefers-reduced-motion:reduce){*{transition:none!important}}'
  ].join('\n');

  var RUNTIME = [
    '(function(){',
    'var app=document.getElementById("app"),answers=[],idx=0,result=null;',
    'function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}',
    'function toast(msg){var t=document.getElementById("tost");if(!t){t=el("div","toast");t.id="tost";document.body.appendChild(t);}',
    't.textContent=msg;t.classList.add("on");clearTimeout(t._tm);t._tm=setTimeout(function(){t.classList.remove("on");},2000);}',
    'function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}',
    'function share(){',
    'var u=location.href.indexOf("http")===0?location.href:"";',
    'var txt=QZ.emoji+" "+QZ.title+"\\n내 결과: "+result.type.emoji+" "+result.type.name+" — "+QZ.pctLabel+" "+result.pct+"%\\n\\""+result.type.tag+"\\"\\n"+(u?"너는 뭐 나올까? "+u:"너는 뭐 나올까?");',
    'function done(ok){toast(ok?"결과를 복사했어요! 붙여넣기 하세요":"복사가 막혔어요. 길게 눌러 복사해 주세요");}',
    'if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){done(true);},function(){fallback(txt,done);});}else{fallback(txt,done);}',
    '}',
    'function fallback(txt,cb){var ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.top="-999px";document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand("copy");}catch(e){}document.body.removeChild(ta);cb(ok);}',
    'function intro(){',
    'app.innerHTML="";',
    'var k=el("div","kicker","심리테스트 · 성향테스트");',
    'var e=el("div","hero-emoji",QZ.emoji);',
    'var h=el("h1",null,esc(QZ.title));',
    'var s=el("div","sub",esc(QZ.subtitle));',
    'var m=el("div","meta","<span>"+QZ.count+"문항</span><span>약 1분</span><span>결과 공유 가능</span>");',
    'var b=el("button","start","테스트 시작하기");',
    'b.onclick=function(){answers=[];idx=0;question();};',
    'var hint=el("div","hint","정답은 없어요. 끌리는 쪽을 눌러주세요.");',
    'app.appendChild(k);app.appendChild(e);app.appendChild(h);app.appendChild(s);app.appendChild(m);app.appendChild(b);app.appendChild(hint);',
    '}',
    'function question(){',
    'app.innerHTML="";',
    'var q=QZ.questions[idx];',
    'var top=el("div");',
    'top.innerHTML="<div class=\\"pbar\\"><i style=\\"width:"+Math.round(idx/QZ.count*100)+"%\\"></i></div>"+',
    '"<div class=\\"pnum\\"><span>Q"+(idx+1)+"</span><span>"+(idx+1)+" / "+QZ.count+"</span></div>";',
    'var qt=el("div","q",esc(q.q));',
    'var opts=el("div","opts");',
    'q.o.forEach(function(o,i){',
    'var b=el("button","opt","<b>"+"ABCD".charAt(i)+"</b><span>"+esc(o.t)+"</span>");',
    'b.onclick=function(){answers[idx]=i;if(idx<QZ.count-1){idx++;question();}else{showResult();}};',
    'opts.appendChild(b);',
    '});',
    'app.appendChild(top);app.appendChild(qt);app.appendChild(opts);',
    'if(idx>0){var bk=el("button","back","← 이전 질문");bk.onclick=function(){idx--;question();};app.appendChild(bk);}',
    'window.scrollTo(0,0);',
    '}',
    'function showResult(){',
    'var s0=0,s1=0;for(var i=0;i<QZ.count;i++){var a=answers[i];if(a==null)continue;s0+=QZ.questions[i].o[a].a[0];s1+=QZ.questions[i].o[a].a[1];}',
    'var key=(s0>=0?"+":"-")+(s1>=0?"+":"-");',
    'var pct=52+Math.round(((s0+s1)+2*QZ.count)/(4*QZ.count)*45);pct=Math.max(41,Math.min(97,pct));',
    'var t=QZ.types[key]||QZ.types["++"];result={key:key,type:t,pct:pct};',
    'app.innerHTML="";',
    'var top=el("div","res-top");',
    'top.innerHTML="<div class=\\"res-emoji\\">"+t.emoji+"</div><div class=\\"res-name\\">"+esc(t.name)+"</div><div class=\\"res-tag\\">\\""+esc(t.tag)+"\\"</div>";',
    'var sc=el("div","score","<div class=\\"in\\"><b>"+pct+"%</b><span>"+esc(QZ.pctLabel)+"</span></div>");',
    'sc.style.setProperty("--p",pct+"%");',
    'var d=el("div","sec","<h2>이런 사람이에요</h2><p>"+esc(t.desc)+"</p>");',
    'var tr=el("div","sec","<h2>포인트</h2><div class=\\"chips\\">"+t.traits.map(function(x){return "<span>"+esc(x)+"</span>";}).join("")+"</div>");',
    'var ca=el("div","sec","<h2>조심할 점</h2><p>"+esc(t.caution)+"</p>");',
    'var mt=el("div","sec","<h2>잘 맞는 유형</h2><p>"+esc(t.match)+"</p>");',
    'var row=el("div","btn-row");',
    'var sh=el("button","btn share","결과 공유 텍스트 복사");sh.onclick=share;',
    'var ag=el("button","btn again","다시 하기");ag.onclick=function(){answers=[];idx=0;question();};',
    'row.appendChild(sh);row.appendChild(ag);',
    'app.appendChild(top);app.appendChild(sc);app.appendChild(d);app.appendChild(tr);app.appendChild(ca);appendIf(mt);app.appendChild(row);',
    'if(QZ.cta&&QZ.cta.url){var c=el("a","cta",esc(QZ.cta.label)+" →");c.href=QZ.cta.url;c.target="_blank";c.rel="noopener noreferrer";app.appendChild(c);}',
    'function appendIf(x){if(x)app.appendChild(x);}',
    'window.scrollTo(0,0);',
    '}',
    'intro();',
    '})();'
  ].join('\n');

  root.QuizCore = {
    THEMES: THEMES,
    buildQuiz: buildQuiz,
    computeResult: computeResult,
    shareText: shareText,
    promoPosts: promoPosts,
    buildHTML: buildHTML,
    normalizeUrl: normalizeUrl,
    esc: esc
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

/* ===== chemi-core.js ===== */
/* =====================================================================
   chemi-core · 💘 궁합·케미 자판기 (DOM 의존 없음)

   - 두 사람의 이름 + (선택) 생년월일로 연애·우정·직장 케미를 냅니다.
   - 생년월일이 둘 다 있으면 사주(saju-core)의 일간 오행·일지 관계를 반영하고,
     없으면 이름 글자에서 뽑은 고정 시드로 계산합니다(같은 이름 = 같은 결과).
   - 재미·콘텐츠용입니다.
   ===================================================================== */
(function (root) {
  'use strict';

  var ELEM_KO = ['목', '화', '토', '금', '수'];

  /* 상생: 목→화→토→금→수→목 */
  function saeng(a, b) { return (a + 1) % 5 === b; }
  function geuk(a, b) { return (a + 2) % 5 === b; }

  var REL = {
    same: { love: 3, friend: 5, work: 1, label: '같은 결', line: '같은 기운이라 말이 통하고 취향도 비슷합니다. 대신 둘 다 물러서지 않으면 그대로 부딪힙니다.' },
    saengAB: { love: 6, friend: 4, work: 3, label: '내가 채워주는 결', line: '한쪽이 다른 쪽을 살려주는 관계입니다. 챙기는 쪽이 지치지만 않으면 오래 갑니다.' },
    saengBA: { love: 5, friend: 4, work: 3, label: '받아서 크는 결', line: '한쪽이 자연스럽게 기대고 다른 쪽이 받아주는 그림입니다. 받는 쪽이 고마움을 말로 하면 오래 갑니다.' },
    geukAB: { love: -4, friend: -2, work: 2, label: '누르는 결', line: '한쪽이 다른 쪽을 조이고 있습니다. 일에서는 긴장이 성과가 되지만 사적으로는 서운함이 쌓입니다.' },
    geukBA: { love: -3, friend: -2, work: 2, label: '눌리는 결', line: '눌리는 쪽이 말을 아끼고 있습니다. 그 침묵이 오해로 쌓이기 전에 한 번은 꺼내야 합니다.' },
    neutral: { love: 0, friend: 0, work: 0, label: '무난한 결', line: '크게 당기지도 밀지도 않는 사이입니다. 같이 하는 일이 생기면 그때 가까워집니다.' }
  };

  function relationOf(ea, eb) {
    if (ea === eb) return REL.same;
    if (saeng(ea, eb)) return REL.saengAB;
    if (saeng(eb, ea)) return REL.saengBA;
    if (geuk(ea, eb)) return REL.geukAB;
    if (geuk(eb, ea)) return REL.geukBA;
    return REL.neutral;
  }

  /* 띠 관계: 육합 +, 충 - */
  var HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  function branchRel(a, b) {
    if (a == null || b == null) return { score: 0, label: '', line: '' };
    var d = ((a - b) % 12 + 12) % 12;
    if (d === 0) return { score: 2, label: '같은 띠', line: '같은 띠라 생활 리듬이 비슷합니다. 편한 대신 자극이 적어요.' };
    if (d === 6) return { score: -7, label: '서로 반대 띠', line: '정반대 띠라 처음엔 끌리고 나중엔 부딪히는 조합입니다.' };
    for (var i = 0; i < HAP.length; i++) {
      if ((a === HAP[i][0] && b === HAP[i][1]) || (a === HAP[i][1] && b === HAP[i][0])) {
        return { score: 6, label: '육합 띠', line: '띠가 서로 맞물리는 조합이라 오래 볼수록 편해집니다.' };
      }
    }
    return { score: 0, label: '', line: '' };
  }

  /* ---------------- 시드 RNG ---------------- */
  function xmur3(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = h << 13 | h >>> 19;
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------------- 유형 ---------------- */
  var TYPES = {
    '운명 콤비': { emoji: '🔥', tag: '말 안 해도 통하는 사이', desc: '한 명이 말을 꺼내기 전에 다른 한 명이 이미 고개를 끄덕이는 조합입니다. 같이 있으면 일이 빨리 굴러가고, 주변에서 “둘이 뭐 먹고 사니”라는 말을 듣습니다.' },
    '티격태격 단짝': { emoji: '🌶️', tag: '싸우면서 더 가까워지는 사이', desc: '취향도 말투도 달라서 잔소리가 끊이지 않는데, 그 잔소리가 곧 애정입니다. 남이 못 알아듣는 농담을 둘만 알아듣습니다.' },
    '든든한 편': { emoji: '🛟', tag: '한 명이 기대면 다른 한 명이 받는다', desc: '한쪽이 흔들릴 때 다른 쪽이 조용히 자리를 잡아주는 관계입니다. 화려하진 않지만 오래 가는 쪽은 늘 이 조합입니다.' },
    '느슨한 동료': { emoji: '🫱', tag: '가끔 만나면 딱 좋은 사이', desc: '매일 붙어 있으면 서로 피곤하지만, 한 달에 한 번 만나면 세 시간이 순식간에 갑니다. 거리 두는 게 이 관계의 기술입니다.' },
    '한쪽만 애쓰는 사이': { emoji: '🫠', tag: '마음의 온도차가 있는 사이', desc: '한 명은 이미 마음을 다 열었는데 다른 한 명은 아직 문가에 서 있습니다. 이 차이가 서운함으로 쌓이기 전에 말로 확인해야 합니다.' },
    '묘하게 끌리는 사이': { emoji: '🧲', tag: '설명은 안 되는데 자꾸 보게 된다', desc: '취향도 생활도 다른데 자꾸 눈이 갑니다. 이 관계는 논리로 설명되지 않으니, 설명하려 들면 오히려 어긋납니다.' },
    '오래된 가족': { emoji: '🏡', tag: '말 안 해도 편한 사이', desc: '예의를 차리지 않아도 서운하지 않은 몇 안 되는 관계입니다. 대신 고마움을 말로 표현하는 걸 잊기 쉬워요.' },
    '서로 다른 세계': { emoji: '🌗', tag: '다르지만 각자 잘 크는 사이', desc: '같이 있으면 서로의 세계가 넓어집니다. 다만 같은 결정을 같이 내리려 하면 힘들어지니, 각자 영역을 인정하는 게 좋습니다.' }
  };

  /* ---------------- 문구 사전 ---------------- */
  var LOVE = {
    hi: [
      '지금 이 온도면 대놓고 표현해도 됩니다. 안 해서 후회하는 쪽이 더 큽니다.',
      '말이 필요 없을 만큼 편안한 조합입니다. 다만 편한 것에 기대어 표현을 아끼면 서운함이 남아요.'
    ],
    mid: [
      '끌림은 있는데 서로 한 발씩 물러서 있습니다. 먼저 한 걸음 내딛는 쪽이 유리합니다.',
      '설렘과 안정 사이 어딘가입니다. 자주 만날수록 좋아지고, 뜸해지면 금방 식는 조합이에요.'
    ],
    lo: [
      '지금은 연애보다 친구가 어울리는 조합입니다. 억지로 선을 넘으면 관계 전체가 어색해집니다.',
      '끌림이 약한 게 아니라 타이밍이 안 맞은 겁니다. 지금 밀면 오히려 멀어져요.'
    ]
  };
  var FRIEND = {
    hi: [
      '같이 있으면 시간이 빨리 갑니다. 여행·모임·동네 한 바퀴 다 잘 맞는 조합이에요.',
      '말이 잘 통하는 조합입니다. 다만 한쪽이 약속을 가볍게 잡으면 서운함이 쌓이니 시간은 꼭 지키세요.'
    ],
    mid: [
      '자주 안 만나도 한 번 만나면 어색하지 않은 사이입니다. 무리하게 붙지 않는 게 이 관계의 요령이에요.',
      '좋은 동네 친구. 깊어지려면 둘만의 공통 관심사를 하나 만들어야 합니다.'
    ],
    lo: [
      '관심사가 달라서 얘기가 짧아집니다. 공통 화제를 찾기보다 각자의 이야기를 들어주는 쪽이 낫습니다.',
      '거리를 둘 때 더 편한 사이입니다. 억지로 가까워지려 하면 둘 다 피곤해져요.'
    ]
  };
  var WORK = {
    hi: [
      '일에서는 서로의 빈칸을 정확히 채워줍니다. 한 명이 기획하면 한 명이 끝냅니다.',
      '이 조합으로 프로젝트를 하면 속도가 붙습니다. 다만 공을 나누는 말을 아끼면 틀어집니다.'
    ],
    mid: [
      '역할만 나누면 잘 굴러갑니다. 둘 다 비슷한 일을 하려 하면 마찰이 생겨요.',
      '일하는 속도가 달라서 답답함이 생깁니다. 마감일만이라도 미리 맞춰 두세요.'
    ],
    lo: [
      '같은 일을 시키면 방식이 달라 부딪힙니다. 업무를 정확히 쪼개야 합니다.',
      '일로 엮이면 손해를 볼 수 있는 조합입니다. 대신 서로의 영역을 인정하면 크게 다툴 일은 없어요.'
    ]
  };
  var PACK = {
    hi: [
      '팩폭 한 마디: 둘이 너무 잘 맞아서 주변 사람들이 조금 겉돕니다.',
      '팩폭 한 마디: 편하다는 이유로 예의를 빼먹는 순간 이 관계도 흔들립니다.',
      '팩폭 한 마디: 둘 다 “먼저 연락한 쪽이 지는 거야”를 하고 있습니다.'
    ],
    mid: [
      '팩폭 한 마디: 서로 괜찮은 척하면서 속으로 계산을 하고 있습니다.',
      '팩폭 한 마디: 연락이 뜸한 이유는 바빠서가 아니라 우선순위가 아니어서입니다.',
      '팩폭 한 마디: 한 명은 친구라고 생각하고 다른 한 명은 “썸”이라고 생각할 수 있습니다.'
    ],
    lo: [
      '팩폭 한 마디: 애매하게 굴면 둘 다 시간만 버립니다.',
      '팩폭 한 마디: 상대의 빈자리를 내가 채우려 하면 결국 나만 지칩니다.',
      '팩폭 한 마디: 지금 필요한 건 노력이 아니라 솔직한 확인 한 번입니다.'
    ]
  };
  var ADVICE = [
    '싸우면 당일 밤 11시 전에 한 마디라도 꺼내 두세요. 다음 날로 넘기면 그게 진짜 서운함이 됩니다.',
    '고마운 일은 다음 만남으로 미루지 말고 그 자리에서 말하세요. 이 조합은 그걸 기억합니다.',
    '둘 다 결정을 미루는 편이라 데이트 코스는 한 명이 정하고 다른 한 명이 보태는 식이 좋습니다.',
    '돈 얘기는 나중에 하지 말고 처음에 하세요. 이 관계는 그게 오히려 편합니다.',
    '각자 혼자 있는 시간을 하루 한 시간은 지켜 주세요. 그게 관계를 오래 가게 합니다.',
    '연락 텀은 서로 다르게 느낍니다. “나는 하루 두 번은 연락하고 싶어”처럼 숫자로 말해보세요.',
    '같이 하는 일에서는 역할을 미리 종이에 적어 두세요. 말로만 나누면 꼭 겹칩니다.'
  ];

  function band(score) { return score >= 82 ? 'hi' : (score >= 66 ? 'mid' : 'lo'); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function parseBirth(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3] };
  }

  function personInfo(p) {
    var info = { name: (p.name || '').trim() || '이름없음', birth: parseBirth(p.birth) };
    var SC = root.SajuCore;
    if (info.birth && SC) {
      try {
        var s = SC.buildSaju({ name: info.name, y: info.birth.y, m: info.birth.m, d: info.birth.d, hour: null, gender: 'm' });
        info.elem = s.counts ? s.counts.slice() : [0, 0, 0, 0, 0];
        info.dayElem = s.dayMaster ? ELEM_KO.indexOf(s.dayMaster.elem) : null;
        info.dayBranch = s.pillars && s.pillars.day ? s.pillars.day.branch : null;
        info.dayMaster = s.dayMaster ? (s.dayMaster.stem + s.dayMaster.elem) : '';
        info.dayTitle = s.dayMaster ? s.dayMaster.title : '';
        info.strength = s.strength ? s.strength.label : '';
        info.zodiac = s.zodiac || '';
        info.top = s.strongest ? s.strongest.name : '';
        info.weak = s.weakest ? s.weakest.name : '';
        info.ganji = s.names ? (s.names.year + ' ' + s.names.month + ' ' + s.names.day) : '';
      } catch (e) { info.birth = info.birth || null; }
    }
    return info;
  }

  function buildChemi(input) {
    var a = personInfo(input.a || {});
    var b = personInfo(input.b || {});
    var seedBase = (a.name + '|' + (a.birth ? a.birth.y + '-' + a.birth.m + '-' + a.birth.d : 'x')) + '¶' +
      (b.name + '|' + (b.birth ? b.birth.y + '-' + b.birth.m + '-' + b.birth.d : 'x'));
    var rng = mulberry32(xmur3(seedBase));

    var base = 58 + Math.floor(rng() * 30);
    var rel = REL.neutral, br = { score: 0, label: '', line: '' };
    var hasSaju = !!(a.dayElem != null && b.dayElem != null);
    if (hasSaju) {
      rel = relationOf(a.dayElem, b.dayElem);
      br = branchRel(a.dayBranch, b.dayBranch);
    }

    var love = clamp(Math.round(base + rng() * 14 - 7 + rel.love + (br.score * 0.8)), 25, 98);
    var friend = clamp(Math.round(base + rng() * 14 - 7 + rel.friend + (br.score * 0.6)), 25, 98);
    var work = clamp(Math.round(base + rng() * 12 - 6 + rel.work), 25, 98);
    var total = Math.round(love * 0.42 + friend * 0.33 + work * 0.25);

    var lb = band(love), fb = band(friend), wb = band(work);
    var loveLine = pick(rng, LOVE[lb]);
    var friendLine = pick(rng, FRIEND[fb]);
    var workLine = pick(rng, WORK[wb]);
    var pack = pick(rng, PACK[lb]);
    var advice = [pick(rng, ADVICE), pick(rng, ADVICE)];
    if (advice[0] === advice[1]) advice[1] = ADVICE[(ADVICE.indexOf(advice[0]) + 3) % ADVICE.length];

    /* 유형 고르기 */
    var typeName;
    if (total >= 85) typeName = '운명 콤비';
    else if (love >= 78 && friend >= 74) typeName = '묘하게 끌리는 사이';
    else if (friend >= 80) typeName = '오래된 가족';
    else if (love >= 70 && friend < 66) typeName = '티격태격 단짝';
    else if (work >= 76 && love < 66) typeName = '든든한 편';
    else if (total >= 68) typeName = '느슨한 동료';
    else if (love < 55 && friend < 60) typeName = '서로 다른 세계';
    else typeName = '한쪽만 애쓰는 사이';
    var type = TYPES[typeName];

    var relLine = hasSaju
      ? ('일간 오행으로 보면 ' + a.name + '님은 ' + ELEM_KO[a.dayElem] + ', ' + b.name + '님은 ' + ELEM_KO[b.dayElem] + ' — ' + rel.label + '입니다. ' + rel.line)
      : '생년월일을 넣지 않아 이름으로만 계산했어요. 두 사람 생일을 넣으면 오행·띠 관계까지 반영됩니다.';
    var brLine = (hasSaju && br.label) ? (br.label + ' · ' + br.line) : '';

    var summary = a.name + ' × ' + b.name + ' — 총 케미 ' + total + '점(' + typeName + '). 연애 ' + love + ' · 우정 ' + friend + ' · 직장 ' + work + '.';

    var plain = [
      '💘 ' + a.name + ' × ' + b.name + ' 궁합',
      '총 케미 ' + total + '점 · ' + typeName,
      '',
      '💕 연애 케미 ' + love + '점 — ' + loveLine,
      '🤝 우정 케미 ' + friend + '점 — ' + friendLine,
      '💼 직장 케미 ' + work + '점 — ' + workLine,
      '',
      type.tag,
      type.desc,
      '',
      pack,
      '',
      '[관계의 결] ' + relLine,
      (brLine ? '[띠] ' + brLine : ''),
      '',
      '[이렇게 해보세요]'
    ].concat(advice.map(function (x) { return '· ' + x; })).concat(['', '재미로 보는 궁합입니다.']).join('\n').replace(/\n{3,}/g, '\n\n');

    return {
      input: {
        a: { name: a.name, birth: a.birth },
        b: { name: b.name, birth: b.birth }
      },
      people: { a: a, b: b },
      scores: { love: love, friend: friend, work: work, total: total },
      bands: { love: lb, friend: fb, work: wb },
      lines: { love: loveLine, friend: friendLine, work: workLine, pack: pack, relation: relLine, branch: brLine },
      type: { name: typeName, emoji: type.emoji, tag: type.tag, desc: type.desc },
      advice: advice,
      hasSaju: hasSaju,
      summary: summary,
      plain: plain
    };
  }

  root.ChemiCore = {
    buildChemi: buildChemi,
    parseBirth: parseBirth,
    TYPES: TYPES
  };
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
