/* ══════════════════════════════════════════════════════════════
   backbar.js — 어느 도구에서든 「← 뒤로 / 🏠 처음으로」 한 번에 나갈 수 있게

   붙이는 법 :  <script src="https://hongyul67-cpu.github.io/links/backbar.js"></script>
                (다른 위젯처럼 한 줄만 넣으면 된다. CSS 도 스스로 넣는다)

   무엇을 하나
     · 화면 왼쪽 아래에 작은 「← 뒤로」 단추를 붙인다.
     · 누르면 상황에 맞게 움직인다.
         ① 도구 안에 자체 홈이 있고 지금 홈이 아니면  → 그 홈으로 (도구가 알려 준 경우)
         ② 앞 화면에서 넘어왔으면                     → 브라우저 뒤로
         ③ 하위 페이지(board.html 등)에 있으면        → 그 도구의 index.html 로
         ④ 돌아갈 곳이 없으면                         → 단추를 아예 숨긴다
     · ?rc= 같은 파라미터는 그대로 물고 간다(결과수집 링크가 끊기지 않게).

   도구가 자체 홈을 알려 주려면 (선택)
       window.BACKBAR_HOME = function(){ go('home'); };      // 홈으로 보내는 함수
       window.BACKBAR_ATHOME = function(){ return 지금홈인가; };  // 지금 홈인지
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__backbar) return;
  window.__backbar = 1;

  var HIDE_ON = /\/(links-master|links)\/(index|master)\.html?$/i;   /* 마스터·허브 자신에는 안 붙인다 */
  if (HIDE_ON.test(location.pathname)) return;

  /* ── 가운데 내용을 화면의 70%까지 넓게 ───────────────────
     기본 폭(760~960px)이 큰 화면에서 너무 좁아 설명이 가운데로 몰려 보였다.
       · 1024px 이상 화면에서만 넓힌다(휴대폰·태블릿 세로는 그대로).
       · 원래 더 넓은 도구는 줄이지 않는다(max-width 대신 min-width 로 바닥만 올림).
       · 수업모드(cm-on)·전자칠판(bd-open/board/teach-open)은 자기 폭이 따로 있으니 건드리지 않는다.
       · 인쇄할 때도 건드리지 않는다(@media screen).
       · 이 도구만 원래 폭으로 두려면 :  window.NO_WIDE = 1;  (이 스크립트보다 먼저)
     ───────────────────────────────────── */
  (function wide() {
    if (window.NO_WIDE) return;
    if (/\/(links|links-master)\//.test(location.pathname)) return;   /* 허브 자신은 그대로 */
    if (document.getElementById('bb-wide')) return;
    var st = document.createElement('style');
    st.id = 'bb-wide';
    st.textContent =
      '@media screen and (min-width:1024px){'
      + 'body:not(.cm-on):not(.bd-open):not(.board):not(.teach-open) .wrap{'
      + 'min-width:min(70vw,1600px);}'
      + '}';
    (document.head || document.documentElement).appendChild(st);
  })();

  /* ── 어디로 갈 수 있는지 판단 ───────────────────────────── */
  function sameSite(u) {
    try { return new URL(u).origin === location.origin; } catch (e) { return false; }
  }
  function fileName() {
    var p = location.pathname.replace(/\/+$/, '');
    return decodeURIComponent(p.slice(p.lastIndexOf('/') + 1) || 'index.html');
  }
  function isIndex() {
    var f = fileName();
    return !f || /^index\.html?$/i.test(f);
  }
  /* 하위 페이지라면 같은 폴더의 index.html 로 (?rc= 등은 그대로 물고 간다) */
  function indexUrl() {
    return 'index.html' + location.search;
  }
  function cameFromSomewhere() {
    return history.length > 1 && (!document.referrer || sameSite(document.referrer));
  }

  function decide() {
    /* ① 도구가 알려 준 자체 홈 */
    if (typeof window.BACKBAR_HOME === 'function') {
      var athome = false;
      try { athome = (typeof window.BACKBAR_ATHOME === 'function') ? !!window.BACKBAR_ATHOME() : false; } catch (e) {}
      if (!athome) return { how: 'home', label: '🏠 처음으로' };
    }
    /* ② 앞 화면에서 넘어왔다 */
    if (cameFromSomewhere()) return { how: 'back', label: '← 뒤로' };
    /* ③ 하위 페이지 → 그 도구의 첫 화면 */
    if (!isIndex()) return { how: 'index', label: '🏠 처음으로' };
    /* ④ 갈 곳 없음 */
    return null;
  }

  /* ── 단추 ────────────────────────────────────────────────── */
  var css = ''
    + '#bb-btn{position:fixed;left:10px;bottom:10px;z-index:9997;'
    + 'font:700 13px/1 "Apple SD Gothic Neo","Malgun Gothic","맑은 고딕",system-ui,sans-serif;'
    + 'background:rgba(255,255,255,.94);color:#1b2330;border:1px solid rgba(0,0,0,.18);'
    + 'border-radius:999px;padding:9px 14px;cursor:pointer;'
    + 'box-shadow:0 2px 10px rgba(0,0,0,.16);backdrop-filter:blur(3px);'
    + '-webkit-backdrop-filter:blur(3px);opacity:.82;transition:opacity .12s,transform .12s;}'
    + '#bb-btn:hover{opacity:1;transform:translateY(-1px);}'
    /* 화살표만 남긴다 — 글자까지 있으면(74px) 본문 단추를 덮는 자리가 생긴다.
       이름은 aria-label 과 title 로 남는다. */
    + '#bb-btn{padding:9px 12px;font-size:0;}'
    + '#bb-btn::before{content:"←";font-size:14px;font-weight:700;}'
    /* 도구 첫 화면으로 가는 경우는 🏠 — 화면 안 「🏠 처음으로」 단추와 같은 모양 (2026-11 통일) */
    + '#bb-btn[data-how="home"]::before,#bb-btn[data-how="index"]::before{content:"🏠";font-size:13px;}'
    + '#bb-btn:active{transform:translateY(0);}'
    + '@media print{#bb-btn{display:none!important;}}'
    /* 어두운 화면에서도 읽히게 */
    + '@media (prefers-color-scheme: dark){#bb-btn{background:rgba(28,34,46,.92);color:#eaf0fa;'
    + 'border-color:rgba(255,255,255,.22);}}';

  function paint() {
    var plan = decide();
    var b = document.getElementById('bb-btn');
    if (!plan) { if (b) b.remove(); return; }
    if (!b) {
      if (!document.getElementById('bb-css')) {
        var st = document.createElement('style');
        st.id = 'bb-css'; st.textContent = css;
        document.head.appendChild(st);
      }
      b = document.createElement('button');
      b.id = 'bb-btn'; b.type = 'button';
      b.setAttribute('aria-label', '뒤로 가기');
      b.addEventListener('click', function () {
        var p = decide();
        if (!p) return;
        if (p.how === 'home') { try { window.BACKBAR_HOME(); } catch (e) {} setTimeout(paint, 60); return; }
        if (p.how === 'back') { history.back(); return; }
        location.href = indexUrl();
      });
      document.body.appendChild(b);
    }
    b.textContent = plan.label;
    b.setAttribute('data-how', plan.how);
    b.title = plan.label.replace(/^(←|🏠)\s*/, '');   /* 아이콘만 보이므로 이름은 툴팁으로 */
    b.setAttribute('aria-label', plan.label.replace(/^(←|🏠)\s*/, ''));
    stack(b);
    clearance();
  }

  /* 창 높이가 짧으면(노트북 반쪽 창·프로젝터 창) 화면 아래 구석에 고정된 단추들이
     본문 단추 위에 겹쳐 앉는다. 아이콘만 남겨 좁혀 두었어도 보기 단추처럼 폭이 꽉 찬
     것들은 좌우 끝이 여전히 가려진다. 문서 끝에 여백을 붙여 두면 그 자리를
     스크롤로 항상 구석 밖으로 밀어낼 수 있다. */
  function clearance() {
    var need = window.innerHeight <= 640;
    var sp = document.getElementById('bb-clear');
    if (!need) { if (sp) sp.remove(); return; }
    if (!sp) {
      sp = document.createElement('div');
      sp.id = 'bb-clear';
      sp.setAttribute('aria-hidden', 'true');
      sp.style.cssText = 'height:96px;flex:none;pointer-events:none';
      document.body.appendChild(sp);
    }
  }

  /* 왼쪽 아래에 다른 공용 단추(reset.js 의 「기록 초기화」)가 이미 있으면 그 위로 올라간다 */
  function stack(b) {
    var other = document.querySelector('.tr-btn');
    var up = 10;
    if (other && other !== b) {
      var r = other.getBoundingClientRect();
      if (r.height) up = Math.round(window.innerHeight - r.top) + 8;
    }
    b.style.bottom = up + 'px';
  }

  /* 폰 폭(600px 이하)에서는 카드가 화면을 꽉 채워, 구석에 떠 있는 공용 단추들이 본문 글자를 덮는다.
     아래로 읽어 내려가는 동안은 단추를 숨기고(눌리지도 않게), 조금이라도 위로 올리거나
     맨 위·맨 아래에 닿으면 곧바로 다시 보인다. 넓은 화면은 아무것도 바뀌지 않는다. */
  var FLOATS = ['#bb-btn', '.tr-btn', '#rb-btn', '.cm-launch', '#fxSnd', '#rk-badge', '#ck-btn'];
  function autoHide() {
    if (document.getElementById('bb-hide-css')) return;
    var st = document.createElement('style');
    st.id = 'bb-hide-css';
    st.textContent = '@media screen and (max-width:600px){'
      + FLOATS.map(function (s) { return 'html.bb-hide ' + s; }).join(',')
      + '{opacity:0!important;pointer-events:none!important;transition:opacity .2s!important}}';
    document.head.appendChild(st);
    var root = document.documentElement, lastY = window.scrollY, acc = 0;
    function show() { acc = 0; root.classList.remove('bb-hide'); }
    window.addEventListener('scroll', function () {
      var y = window.scrollY, dy = y - lastY;
      lastY = y;
      if (window.innerWidth > 600) return show();
      var end = document.documentElement.scrollHeight - window.innerHeight;
      if (y < 60 || y > end - 80) return show();
      acc = (dy > 0) === (acc > 0) ? acc + dy : dy;   /* 방향이 바뀌면 새로 센다 */
      if (acc > 24) root.classList.add('bb-hide');
      else if (acc < -24) show();
    }, { passive: true });
    window.addEventListener('resize', function () { if (window.innerWidth > 600) show(); });
  }

  function start() {
    paint();
    autoHide();
    /* 도구 안에서 화면이 바뀌면 문구도 따라 바뀌게 — 가볍게 지켜본다 */
    try {
      var mo = new MutationObserver(function () {
        clearTimeout(start._t);
        start._t = setTimeout(paint, 250);
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    } catch (e) {}
    window.addEventListener('popstate', paint);
    window.addEventListener('resize', clearance);   /* 창 높이가 바뀌면 여백도 다시 잰다 */
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* 게임 탭에서 온 링크에만 과목 메뉴 안내를 추가한다. */
;(function(){
  if(location.hostname!=='hongyul67-cpu.github.io' ||
     !/^p[1-9]\d{0,2}$/.test(new URLSearchParams(location.search).get('hubPlay')))return;
  if(document.getElementById('hub-game-route'))return;
  var el=document.createElement('script');
  var view=document.createElement('script');
  view.src='/links/play-studio.js?v=1217a';
  document.head.appendChild(view);
  el.id='hub-game-route';
  el.src='/links/subject-games.js?v=1217g1';
  document.head.appendChild(el);
})();
