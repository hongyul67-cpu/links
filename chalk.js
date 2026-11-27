/* ══════════════════════════════════════════════════════════════
   chalk.js — 어느 화면이든 그 위에 바로 판서(칠판처럼 쓰기)

   붙이는 법 :  <script src="https://hongyul67-cpu.github.io/links/chalk.js"></script>
                (한 줄이면 끝. CSS 도 스스로 넣는다)

   무엇을 하나
     · 평소에는 오른쪽 아래 구석에 작은 칠판 단추 하나만 떠 있다.
       (계급 배지·소리·수업모드 단추가 있으면 그 위로 올라가 겹치지 않는다)
     · 누르면 화면 위에 투명한 판서 면이 깔리고, 오른쪽에 세로 도구 띠가 나온다.
         🖱️ 선택   — 판서는 남겨 둔 채 화면을 누를 수 있게(「다음 문제」 누르기 등)
         ✏️ 펜 · 🖍️ 형광펜 · 🧽 지우개 · 색 5가지
         ↩ 되돌리기 · 🗑 판서 지움
         🟩 빈 칠판 — 화면을 가리고 초록 칠판을 깐다(다시 누르면 원래 화면으로)
         ✕ 닫기    — 판서를 지우고 원래대로
     · 화면을 굴려도(스크롤) 판서가 글자에 붙어 함께 움직인다.
     · 수업 슬라이드(board-pro.js)가 열려 있으면 단추를 숨긴다 — 슬라이드에는 자체 펜이 있다.
     · 인쇄할 때는 나오지 않는다. Esc = 닫기.

   이 도구에서는 쓰지 않으려면 :  window.NO_CHALK = 1;  (이 스크립트보다 먼저)
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__chalk || window.NO_CHALK) return;
  window.__chalk = 1;

  var Z = 2147483100;            /* 공용 위젯(21억대) 위, 판서 면 */
  var COLORS = [
    ['#ff3b30', '빨강'], ['#ffd60a', '노랑'], ['#22c55e', '초록'],
    ['#2f7bff', '파랑'], ['#ffffff', '흰색'], ['#111827', '검정']
  ];

  /* 칠판 모양 아이콘 — 초록 판 + 나무 테 + 분필 글씨 */
  var ICON =
    '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">' +
    '<rect x="2.5" y="5" width="27" height="19" rx="2" fill="#2f5d46" stroke="#a9773f" stroke-width="2.4"/>' +
    '<path d="M7 17c2-4 4-4 5-1s3 2 5-2" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M20 11h5M20 15h4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M11 24l-2.5 5M21 24l2.5 5" stroke="#a9773f" stroke-width="2.2" stroke-linecap="round"/>' +
    '</svg>';

  var CSS = [
    '#ck-btn{position:fixed;right:12px;bottom:12px;z-index:9996;width:42px;height:38px;padding:0;',
    '  display:flex;align-items:center;justify-content:center;cursor:pointer;',
    '  background:rgba(255,255,255,.94);border:1px solid rgba(0,0,0,.18);border-radius:999px;',
    '  box-shadow:0 2px 10px rgba(0,0,0,.16);opacity:.85;transition:opacity .12s,transform .12s}',
    '#ck-btn:hover{opacity:1;transform:translateY(-1px)}',
    '@media (prefers-color-scheme: dark){#ck-btn{background:rgba(28,34,46,.92);border-color:rgba(255,255,255,.22)}}',
    'html.ck-on #ck-btn{display:none}',
    'body.bp-open #ck-btn{visibility:hidden!important;pointer-events:none!important}',

    '#ck-pad{position:fixed;inset:0;z-index:' + Z + ';touch-action:none;cursor:crosshair;display:none}',
    'html.ck-on #ck-pad{display:block}',
    '#ck-pad.off{pointer-events:none;cursor:auto}',
    '#ck-pad.board{background:#23443a;background-image:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.06),transparent 60%);',
    '  box-shadow:inset 0 0 0 10px #8a5f33,inset 0 0 0 12px #5e3f20}',

    '#ck-bar{position:fixed;right:8px;top:50%;transform:translateY(-50%);z-index:' + (Z + 1) + ';',
    '  display:none;flex-direction:column;flex-wrap:wrap-reverse;align-content:flex-end;gap:5px;',
    '  max-height:calc(100vh - 16px);padding:6px;border-radius:14px;',
    '  background:rgba(14,19,28,.94);border:1px solid #334155;box-shadow:0 6px 24px rgba(0,0,0,.35);',
    '  font:700 11px/1.1 "Apple SD Gothic Neo","Malgun Gothic","맑은 고딕",system-ui,sans-serif}',
    'html.ck-on #ck-bar{display:flex}',
    '#ck-bar.left{right:auto;left:8px;flex-wrap:wrap}',
    '#ck-bar button{width:50px;min-height:44px;padding:3px 0;border-radius:10px;cursor:pointer;',
    '  border:1px solid #334155;background:#1e2635;color:#e8eef8;font:inherit;',
    '  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}',
    '#ck-bar button b{font-size:18px;line-height:1;font-weight:400}',
    '#ck-bar button:hover{background:#2a3548}',
    '#ck-bar button.on{background:#2563eb;border-color:#93c5fd;color:#fff}',
    '#ck-bar .ck-sw{min-height:30px;border-radius:50%;width:30px;align-self:center;border:3px solid #0e131c;',
    '  box-shadow:0 0 0 2px #334155}',
    '#ck-bar .ck-sw.on{box-shadow:0 0 0 3px #fff}',
    '#ck-bar .ck-x{background:#3b1d22;border-color:#7f1d1d}',
    '#ck-bar .ck-x:hover{background:#5b1f27}',
    '@media print{#ck-btn,#ck-pad,#ck-bar{display:none!important}}'
  ].join('\n');

  var BAR =
    '<button type="button" data-a="sel" title="선택 — 판서는 남기고 화면을 누릅니다"><b>🖱️</b>선택</button>' +
    '<button type="button" data-a="pen" title="펜"><b>✏️</b>펜</button>' +
    '<button type="button" data-a="hi" title="형광펜"><b>🖍️</b>형광펜</button>' +
    '<button type="button" data-a="er" title="지우개"><b>🧽</b>지우개</button>' +
    COLORS.map(function (c, i) {
      return '<button type="button" class="ck-sw' + (i ? '' : ' on') + '" data-c="' + c[0] +
        '" style="background:' + c[0] + '" title="' + c[1] + '" aria-label="' + c[1] + '"></button>';
    }).join('') +
    '<button type="button" data-a="undo" title="방금 그린 것 되돌리기"><b>↩</b>되돌리기</button>' +
    '<button type="button" data-a="clr" title="판서 모두 지우기"><b>🗑</b>지우기</button>' +
    '<button type="button" data-a="board" title="화면을 가리고 빈 칠판 깔기"><b>🟩</b>빈 칠판</button>' +
    '<button type="button" data-a="side" title="도구 띠를 반대쪽으로"><b>⇆</b>옮기기</button>' +
    '<button type="button" class="ck-x" data-a="close" title="판서 끝내기 (Esc) — 그린 것은 지워집니다"><b>✕</b>닫기</button>';

  /* ── 상태 ── */
  var btn, pad, bar, ctx;
  var tool = 'pen', color = COLORS[0][0], board = false;
  var pageInk = [], boardInk = [];      /* 화면 위 판서(문서 좌표) · 빈 칠판 판서(화면 좌표) */
  var cur = null;

  function $(s) { return document.querySelector(s); }
  function ink() { return board ? boardInk : pageInk; }

  /* ── 그리기 ── */
  function fit() {
    var r = window.devicePixelRatio || 1;
    pad.width = Math.round(innerWidth * r); pad.height = Math.round(innerHeight * r);
    ctx.setTransform(r, 0, 0, r, 0, 0);
    redraw();
  }
  function redraw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var list = ink(), ox = board ? 0 : scrollX, oy = board ? 0 : scrollY;
    for (var k = 0; k < list.length; k++) {
      var s = list[k], p = s.pts;
      ctx.globalAlpha = s.hi ? 0.35 : 1;
      ctx.globalCompositeOperation = s.er ? 'destination-out' : 'source-over';
      ctx.strokeStyle = s.c; ctx.fillStyle = s.c; ctx.lineWidth = s.w;
      if (p.length === 1) {               /* 콕 찍은 점 */
        ctx.beginPath(); ctx.arc(p[0].x - ox, p[0].y - oy, s.w / 2, 0, 7); ctx.fill();
        continue;
      }
      ctx.beginPath(); ctx.moveTo(p[0].x - ox, p[0].y - oy);
      for (var j = 1; j < p.length; j++) ctx.lineTo(p[j].x - ox, p[j].y - oy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function at(e) {
    return board ? { x: e.clientX, y: e.clientY } : { x: e.clientX + scrollX, y: e.clientY + scrollY };
  }

  /* ── 도구 ── */
  function setTool(t) {
    tool = t;
    pad.classList.toggle('off', t === 'sel' && !board);   /* 빈 칠판일 때는 아래 화면을 못 누르게 */
    var bs = bar.querySelectorAll('[data-a]');
    for (var k = 0; k < bs.length; k++) {
      var a = bs[k].dataset.a;
      if (a === 'sel' || a === 'pen' || a === 'hi' || a === 'er') bs[k].classList.toggle('on', a === t);
    }
  }
  function setBoard(on) {
    board = on;
    pad.classList.toggle('board', on);
    bar.querySelector('[data-a="board"]').classList.toggle('on', on);
    /* 칠판은 어두우니 검정 분필은 흰색으로, 돌아오면 그대로 */
    if (on && color === '#111827') pickColor('#ffffff');
    if (on && tool === 'sel') setTool('pen');
    else setTool(tool);
    redraw();
  }
  function pickColor(c) {
    color = c;
    var sw = bar.querySelectorAll('.ck-sw');
    for (var k = 0; k < sw.length; k++) sw[k].classList.toggle('on', sw[k].dataset.c === c);
    if (tool === 'sel' || tool === 'er') setTool('pen');
  }

  function open() {
    document.documentElement.classList.add('ck-on');
    fit();
    setTool('pen');
  }
  function close() {
    document.documentElement.classList.remove('ck-on');
    pageInk = []; boardInk = []; cur = null;
    if (board) setBoard(false);
    redraw();
    place();
  }

  function act(a) {
    if (a === 'sel' || a === 'pen' || a === 'hi' || a === 'er') return setTool(a);
    if (a === 'undo') { ink().pop(); return redraw(); }
    if (a === 'clr') { if (board) boardInk = []; else pageInk = []; return redraw(); }
    if (a === 'board') return setBoard(!board);
    if (a === 'side') return bar.classList.toggle('left');
    if (a === 'close') return close();
  }

  /* ── 오른쪽 아래 다른 공용 단추 위로 쌓기 ──
     계급 배지(#rk-badge)·소리(#fxSnd)·수업모드(.cm-launch) 중 보이는 것의 가장 높은 꼭대기 위에 앉는다.
     오른쪽 구석(오른쪽 끝에서 200px 안)에 있는 것만 센다. */
  var NEIGH = ['#rk-badge', '#fxSnd', '.fx-snd', '.cm-launch'];
  function place() {
    if (!btn) return;
    var up = 12;
    NEIGH.forEach(function (s) {
      var els = document.querySelectorAll(s);
      for (var k = 0; k < els.length; k++) {
        var el = els[k];
        if (getComputedStyle(el).position !== 'fixed') continue;
        var r = el.getBoundingClientRect();
        if (!r.height || r.right < innerWidth - 200) continue;
        up = Math.max(up, Math.round(innerHeight - r.top) + 8);
      }
    });
    btn.style.bottom = up + 'px';
  }

  function build() {
    if (document.getElementById('ck-btn')) return;
    var st = document.createElement('style');
    st.id = 'ck-css'; st.textContent = CSS;
    document.head.appendChild(st);

    btn = document.createElement('button');
    btn.id = 'ck-btn'; btn.type = 'button';
    btn.title = '판서 — 화면 위에 칠판처럼 쓰기';
    btn.setAttribute('aria-label', '판서 켜기');
    btn.innerHTML = ICON;
    btn.addEventListener('click', open);

    pad = document.createElement('canvas');
    pad.id = 'ck-pad';
    ctx = pad.getContext('2d');

    bar = document.createElement('div');
    bar.id = 'ck-bar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', '판서 도구');
    bar.innerHTML = BAR;

    document.body.appendChild(pad);
    document.body.appendChild(bar);
    document.body.appendChild(btn);

    bar.addEventListener('click', function (e) {
      var sw = e.target.closest('.ck-sw');
      if (sw) return pickColor(sw.dataset.c);
      var b = e.target.closest('[data-a]');
      if (b) act(b.dataset.a);
    });

    pad.addEventListener('pointerdown', function (e) {
      if (tool === 'sel') return;
      e.preventDefault();
      try { pad.setPointerCapture(e.pointerId); } catch (x) {}
      cur = {
        c: color, hi: tool === 'hi', er: tool === 'er',
        w: tool === 'er' ? 40 : (tool === 'hi' ? 22 : 4),
        pts: [at(e)]
      };
      ink().push(cur);
      redraw();
    });
    pad.addEventListener('pointermove', function (e) {
      if (!cur) return;
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (!list || !list.length) list = [e];
      for (var k = 0; k < list.length; k++) cur.pts.push(at(list[k]));
      redraw();
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      pad.addEventListener(t, function () { cur = null; });
    });

    /* 화면을 굴리면 판서도 글자에 붙어 함께 움직인다 */
    window.addEventListener('scroll', function () {
      if (!board && document.documentElement.classList.contains('ck-on')) redraw();
    }, { passive: true });
    window.addEventListener('resize', function () { fit(); place(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.documentElement.classList.contains('ck-on')) close();
    });

    /* 이웃 단추(계급 배지 등)는 늦게 붙기도 하니 몇 번 다시 잰다 */
    place();
    setTimeout(place, 300); setTimeout(place, 1500);
    window.addEventListener('load', place);
    try {
      new MutationObserver(function () { clearTimeout(place._t); place._t = setTimeout(place, 200); })
        .observe(document.body, { childList: true });
    } catch (x) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
