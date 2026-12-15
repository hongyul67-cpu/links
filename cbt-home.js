/* ══════════════════════════════════════════════════════════════
   cbt-home.js — CBT 도구 첫 화면 공용 틀 (2026-12-03~)

   왜 만들었나
     CBT 도구 11곳의 첫 화면이 바탕색(주황·남색·회색·검정·파스텔)부터 배치까지 제각각이었다.
     실전 시험 화면(cbt-exam.js)과 같은 색 — 밝은 회색 바탕 · 짙은 남색 위 띠 · 흰 카드 — 으로
     「위 띠 → 내 기록 → 큰 카드(배우기·연습·실전·오답) → 목록 → 교사용 칸」 한 가지 배치로 맞춘다.
     도구는 내용(글·단추가 할 일)만 넘기고, 모양은 이 파일이 그린다.

   붙이는 법
     <script src="https://hongyul67-cpu.github.io/links/cbt-home.js"></script>

     function renderHome(){
       if (!window.CBTHome) return oldHome();        // 못 불러오면 예전 첫 화면 그대로
       hideMySections();                             // 도구 자기 화면은 도구가 숨긴다
       CBTHome.render({ … 아래 항목 … });
     }

   항목 (글은 모두 HTML — 도구가 이미 이스케이프한 것을 넘긴다)
     tool, icon, sub      위 띠: 도구 이름 · 아이콘 · 한 줄 설명
     links:[{text, href|onClick}]   위 띠 오른쪽 작은 단추(선택)
     who, onWho           수험자 이름 칩 + 「바꾸기」(선택)
     title, desc          본문 맨 위 큰 제목·설명(선택)
     stats:[{label, value, sub}]    숫자 타일(과목·문항·시간·합격선 / 내 기록·계급)
     notice               노란 안내 한 칸(출제기준 바뀜 등)
     lock:{ open, title, desc, html, after(el) }   잠금 칸. open 이면 초록 한 줄로 줄어든다
     modes:[{ id, kind, icon, title, desc, badge, tag, primary, onClick | href, target }]
                          큰 카드. kind 가 색 줄을 정한다 —
                          learn 배우기(초록) · practice 연습(파랑) · exam 실전(남색) · review 오답(주황) ·
                          game 게임(보라) · teach 수업(청록) · link 자료(회색)
                          차례는 규약 6대로 배우기 → 연습 → 실전 → 오답.
     sections:[ 아래 칸들 ]  공통: { id, title, desc, fold:true|'open', after(el) }
        { type:'list',    items:[{ id, title, meta, badge, kind, group, onClick|href, disabled,
                                   actions:[{ id, text, primary, onClick|href }] }], groupFold:true }
        { type:'grid',    items:[{ id, icon, title, meta, group, onClick|href, disabled }] }
        { type:'options', rows:[{ label, type:'seg'|'chips'|'check', key, choices:[{value,text,count}],
                                  value, multi, onChange(v), note }], go:{ id, text, onClick } }
        { type:'html',    html }
        { type:'node',    nodes:[Element…] }       // 도구의 기존 요소를 옮겨 담는다(이벤트 그대로)
     teacher:{ title, html, nodes, after(el) }   교사용 칸(학생 코드·시험지 PDF·수업 슬라이드) — 맨 아래
     foot                 맨 아래 작은 글(저작권 안내 등)
     mount                (선택) 그릴 자리. 없으면 body 맨 앞에 #ch-root 를 만든다

   그 밖에
     CBTHome.hide()  — 첫 화면을 숨긴다(도구가 자기 화면을 띄울 때). CBTHome.isOpen()
     꾸밈 class 한 벌을 함께 쓴다 — html 칸에 넣는 도구 전용 화면도 같은 모양이 되게:
       ch-card · ch-btn(.pri .sm) · ch-input · ch-chip(.on) · ch-seg · ch-row · ch-note · ch-muted · ch-tile
     누를 수 있는 것에는 data-ch="id" 가 붙는다(id 를 주면 그 값) — 시험 스크립트가 이걸로 찾는다.
     접은 칸이 열렸는지는 sessionStorage 에 도구 이름별로 기억한다(다시 그려도 그대로).

   고친 이력
     2026-12-03  처음 만듦 — CBT 11곳 첫 화면 통일(작업지시-첫화면.md ⓪)
     2026-12-03  ⑨ 모자란 점 — ① 폰(폭 560 이하)에서 떠 있는 공용 위젯(뒤로·기록 초기화·소리·판서·계급 배지·평가 기준·수업모드)이
                 맨 위에서 큰 카드 가장자리를 가리던 것: 첫 화면이 떠 있는 동안은 페이지 맨 아래에 닿았을 때만 보이게
                 (html.ch-mid), 맨 아래 빈 칸은 위젯 높이만큼 저절로 늘림.  ② html 칸 안의 [hidden] 이 .ch-seg{display:flex}
                 같은 꾸밈에 지던 것 — 틀 안에서는 hidden 이 늘 이긴다.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.CBTHome) return;

  var KIND = {   // 큰 카드·목록의 색 줄 — 도구가 달라도 같은 일은 같은 색
    learn: '#2f9e44', practice: '#1f6feb', exam: '#24324a', review: '#e8590c',
    game: '#7048e8', teach: '#0c8599', link: '#868e96'
  };
  var KIND_NAME = { learn: '배우기', practice: '연습', exam: '실전', review: '복습', game: '게임', teach: '수업', link: '자료' };

  var CSS =
    'html.ch-on,html.ch-on body{background:#eef1f5!important;background-image:none!important;color:#1b2430}' +
    '.ch-root{font:15px/1.6 "Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",sans-serif;color:#1b2430;-webkit-text-size-adjust:100%;' +
    'min-height:100vh;background:#eef1f5;text-align:left}' +
    '.ch-root *{box-sizing:border-box}' +
    '.ch-root [hidden]{display:none!important}' +
    '.ch-root button,.ch-root input,.ch-root select{font:inherit}' +
    '.ch-root a{color:inherit}' +
    '.ch-root h1,.ch-root h2,.ch-root h3,.ch-root p{margin:0;padding:0;border:0;background:none;color:inherit;letter-spacing:0;text-align:left}' +
    /* 위 띠 — cbt-exam.js 위 띠와 같은 남색 */
    '.ch-top{background:#24324a;color:#fff}' +
    '.ch-topin{max-width:960px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:10px 16px;min-height:56px;flex-wrap:wrap}' +
    '.ch-ic{font-size:24px;line-height:1}' +
    '.ch-tt{display:flex;flex-direction:column;min-width:0}' +
    '.ch-name{font-weight:800;font-size:17px;line-height:1.3}' +
    '.ch-sub{font-size:12.5px;opacity:.8;line-height:1.3}' +
    '.ch-sp{flex:1}' +
    '.ch-tl{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:8px;padding:4px 10px;font-size:13px;' +
    'cursor:pointer;text-decoration:none;white-space:nowrap}' +
    '.ch-tl:hover{background:rgba(255,255,255,.12)}' +
    '.ch-who{background:#fff;color:#24324a;border-radius:8px;padding:3px 4px 3px 10px;font-size:13px;font-weight:700;display:flex;align-items:center;gap:6px}' +
    '.ch-who button{border:0;background:#e8eef7;color:#24324a;border-radius:6px;padding:2px 8px;font-size:12px;cursor:pointer}' +
    /* 본문 */
    '.ch-main{max-width:960px;margin:0 auto;padding:18px 16px 96px}' +
    '.ch-h1{font-size:22px!important;font-weight:900;color:#1b2430!important;margin:2px 2px 4px!important}' +
    '.ch-desc{color:#5a6878!important;font-size:14px;margin:0 2px 14px!important}' +
    '.ch-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:0 0 14px}' +
    '.ch-tile{background:#fff;border:1px solid #cfd6e0;border-radius:10px;padding:10px 12px;text-align:center}' +
    '.ch-tile b{display:block;font-size:20px;font-weight:900;color:#24324a;line-height:1.3}' +
    '.ch-tile span{display:block;font-size:12px;color:#5a6878}' +
    '.ch-tile small{display:block;font-size:11.5px;color:#8592a3}' +
    '.ch-note{background:#fff8e6;border:1px solid #f2d48a;border-left:4px solid #e8a400;border-radius:10px;padding:9px 13px;font-size:13.5px;' +
    'color:#5c4400;margin:0 0 14px;line-height:1.6}' +
    '.ch-card{background:#fff;border:1px solid #cfd6e0;border-radius:12px;padding:16px 18px;margin:0 0 14px}' +
    '.ch-muted{color:#5a6878;font-size:13px}' +
    /* 잠금 */
    '.ch-lock{border:1.5px solid #e8a400;background:#fffdf5}' +
    '.ch-lock .ch-lt{font-weight:800;font-size:15.5px;margin-bottom:4px}' +
    '.ch-lock .ch-ld{color:#5a6878;font-size:13.5px;margin-bottom:10px;line-height:1.6}' +
    '.ch-lockok{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#e6f6ea;border:1px solid #b2dfbc;color:#1e7b34;' +
    'border-radius:10px;padding:8px 13px;font-size:13.5px;font-weight:700;margin:0 0 14px}' +
    '.ch-lockok .ch-sp{flex:1}' +
    /* 큰 카드 */
    '.ch-modes{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin:0 0 16px}' +
    '.ch-mode{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;text-decoration:none;' +
    'background:#fff;color:#1b2430;border:1px solid #cfd6e0;border-left:5px solid var(--k,#24324a);border-radius:12px;padding:13px 14px 12px;' +
    'cursor:pointer;min-height:96px;transition:box-shadow .12s,transform .12s}' +
    '.ch-mode:hover{box-shadow:0 4px 14px rgba(36,50,74,.14);transform:translateY(-1px)}' +
    '.ch-mode:disabled{opacity:.45;cursor:default;transform:none;box-shadow:none}' +
    '.ch-mode .ch-mtag{font-size:11.5px;font-weight:800;color:var(--k,#24324a);letter-spacing:.02em}' +
    '.ch-mode .ch-mt{font-size:16px;font-weight:800;line-height:1.35;display:flex;align-items:center;gap:6px;flex-wrap:wrap}' +
    '.ch-mode .ch-mi{font-size:20px;line-height:1}' +
    '.ch-mode .ch-md{font-size:12.5px;color:#5a6878;line-height:1.5}' +
    '.ch-mode.pri{background:#24324a;color:#fff;border-color:#24324a;border-left-color:var(--k,#24324a)}' +
    '.ch-mode.pri .ch-md{color:#d5dce8}.ch-mode.pri .ch-mtag{color:#aecbff}' +
    '.ch-badge{display:inline-block;font-size:11px;font-weight:800;font-style:normal;background:#ffe8cc;color:#b35000;border-radius:999px;padding:1px 8px}' +
    '.ch-mode.pri .ch-badge{background:#ffd8a8;color:#7a3500}' +
    /* 칸(섹션) */
    '.ch-sec{background:#fff;border:1px solid #cfd6e0;border-radius:12px;margin:0 0 14px;overflow:hidden}' +
    '.ch-sh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;padding:13px 16px 4px}' +
    '.ch-sh h2{font-size:16px!important;font-weight:800;color:#1b2430!important}' +
    '.ch-sh .ch-sd{font-size:12.5px;color:#5a6878}' +
    '.ch-sb{padding:6px 16px 14px}' +
    'details.ch-sec>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:13px 16px}' +
    'details.ch-sec>summary::-webkit-details-marker{display:none}' +
    'details.ch-sec>summary h2{font-size:16px!important;font-weight:800;color:#1b2430!important}' +
    'details.ch-sec>summary .ch-sd{font-size:12.5px;color:#5a6878;flex:1}' +
    'details.ch-sec>summary::after{content:"펼치기 ▼";font-size:12px;color:#5a6878;white-space:nowrap}' +
    'details.ch-sec[open]>summary::after{content:"접기 ▲"}' +
    'details.ch-sec[open]>summary{border-bottom:1px solid #e3e7ee}' +
    'details.ch-sec>.ch-sb{padding-top:10px}' +
    /* 목록 */
    '.ch-gh{font-size:12.5px;font-weight:800;color:#5a6878;margin:10px 2px 6px}' +
    '.ch-gh:first-child{margin-top:2px}' +
    'details.ch-grp{border:1px solid #e3e7ee;border-radius:10px;margin:0 0 8px;background:#fafbfc}' +
    'details.ch-grp>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:10px 12px;font-weight:800;font-size:14.5px}' +
    'details.ch-grp>summary::-webkit-details-marker{display:none}' +
    'details.ch-grp>summary .ch-gm{font-size:12px;font-weight:600;color:#5a6878;flex:1;text-align:right}' +
    'details.ch-grp>summary::after{content:"▼";font-size:10px;color:#5a6878}' +
    'details.ch-grp[open]>summary::after{content:"▲"}' +
    'details.ch-grp>.ch-list{padding:0 8px 8px}' +
    '.ch-list{display:flex;flex-direction:column;gap:6px}' +
    '.ch-item{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #d9dee6;border-left:4px solid var(--k,#cfd6e0);' +
    'border-radius:9px;padding:9px 12px;text-align:left;color:#1b2430;text-decoration:none;width:100%}' +
    'button.ch-item,a.ch-item{cursor:pointer}' +
    'button.ch-item:hover,a.ch-item:hover{border-color:#7a93b8;background:#f7f9fc}' +
    '.ch-item:disabled{opacity:.45;cursor:default}' +
    '.ch-item .ch-it{flex:1;min-width:0;display:flex;flex-direction:column}' +
    '.ch-item .ch-in{font-weight:700;font-size:14.5px;line-height:1.4;word-break:keep-all}' +
    '.ch-item .ch-im{font-size:12.5px;color:#5a6878;line-height:1.5}' +
    '.ch-item .ch-go{color:#24324a;font-weight:900}' +
    '.ch-acts{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}' +
    /* 타일 격자 */
    '.ch-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px}' +
    '.ch-gt{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;align-items:center;text-align:left;background:#fff;border:1px solid #d9dee6;' +
    'border-radius:9px;padding:8px 10px;color:#1b2430;cursor:pointer;text-decoration:none}' +
    '.ch-gt:hover{border-color:#7a93b8;background:#f7f9fc}' +
    '.ch-gt:disabled{opacity:.4;cursor:default}' +
    '.ch-gt .ch-gi{grid-row:span 2;font-size:19px}' +
    '.ch-gt .ch-gn{font-size:13.5px;font-weight:700;line-height:1.35;word-break:keep-all}' +
    '.ch-gt .ch-gc{font-size:11.5px;color:#5a6878}' +
    /* 고르기(설정) */
    '.ch-opt{margin:4px 0 12px}' +
    '.ch-opt>label.ch-ol{display:block;font-weight:800;font-size:13.5px;margin:0 0 6px}' +
    '.ch-seg{display:flex;flex-wrap:wrap;gap:6px}' +
    '.ch-chip{border:1px solid #b9c4d2;background:#fff;color:#1b2430;border-radius:999px;padding:6px 13px;font-size:13.5px;font-weight:700;cursor:pointer}' +
    '.ch-chip:hover{border-color:#24324a}' +
    '.ch-chip.on{background:#24324a;border-color:#24324a;color:#fff}' +
    '.ch-chip small{font-size:11.5px;font-weight:600;opacity:.75;margin-left:4px}' +
    '.ch-check{display:flex;align-items:flex-start;gap:8px;font-size:14px;font-weight:600;cursor:pointer}' +
    '.ch-check input{width:18px;height:18px;margin:2px 0 0;accent-color:#24324a}' +
    '.ch-onote{font-size:12.5px;color:#5a6878;margin:5px 0 0;line-height:1.6}' +
    /* 단추·입력 */
    '.ch-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid #b9c4d2;background:#fff;color:#1b2430;' +
    'border-radius:9px;padding:8px 14px;font-weight:700;font-size:14px;cursor:pointer;text-decoration:none;white-space:nowrap}' +
    '.ch-btn:hover{border-color:#24324a}' +
    '.ch-btn:disabled{opacity:.45;cursor:default}' +
    '.ch-btn.pri{background:#24324a;border-color:#24324a;color:#fff}' +
    '.ch-btn.pri:hover{background:#33476a}' +
    '.ch-btn.sm{padding:5px 10px;font-size:13px;border-radius:8px}' +
    '.ch-btn.big{width:100%;padding:13px;font-size:16px;border-radius:11px}' +
    '.ch-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
    '.ch-input{flex:1 1 170px;min-width:0;padding:9px 12px;border:1px solid #b9c4d2;border-radius:9px;background:#fff;color:#1b2430;font-size:15px}' +
    '.ch-input:focus{outline:2px solid #1f6feb;outline-offset:-1px;border-color:#1f6feb}' +
    /* 교사용 칸 */
    '.ch-teacher{border:1px solid #d1dce6;background:#f7f9fc;padding:0 14px}.ch-teacher[open]{padding-bottom:14px}' +
    '.ch-teacher .ch-tth{display:list-item;cursor:pointer;padding:10px 0;font-size:14px;line-height:1.55;font-weight:600;color:#314863}.ch-teacher .ch-tth:focus-visible{outline:2px solid #007467;outline-offset:2px}' +
    '.ch-foot{text-align:center;color:#6b7785;font-size:12.5px;line-height:1.7;margin:20px 8px 0}' +
    /* 폰 */
    '@media (max-width:560px){' +
    '.ch-topin{padding:8px 12px}.ch-main{padding:14px 12px 96px}' +
    '.ch-modes{grid-template-columns:1fr 1fr;gap:8px}' +
    '.ch-mode{min-height:0;padding:11px 11px 10px}.ch-mode .ch-mt{font-size:15px}.ch-mode .ch-md{font-size:12px}' +
    '.ch-tiles{grid-template-columns:1fr 1fr}' +
    '.ch-item{flex-wrap:wrap}.ch-acts{width:100%;justify-content:stretch}.ch-acts .ch-btn{flex:1}' +
    '.ch-grid{grid-template-columns:1fr 1fr}' +
    '}' +
    '@media (max-width:560px){' +
    'html.ch-on.ch-mid #bb-btn,html.ch-on.ch-mid .tr-btn,html.ch-on.ch-mid .cm-launch,html.ch-on.ch-mid #fxSnd,html.ch-on.ch-mid .fx-snd,' +
    'html.ch-on.ch-mid #rk-badge,html.ch-on.ch-mid #rb-btn,html.ch-on.ch-mid #ck-btn{opacity:0!important;pointer-events:none!important;transition:opacity .15s}' +
    '}' +
    '@media print{.ch-root{display:none!important}}';

  /* 폰: 떠 있는 공용 위젯은 맨 아래에 닿았을 때만 — 맨 위에서 큰 카드 가장자리를 가리지 않게 */
  var WIDGETS = '#bb-btn,.tr-btn,.cm-launch,#fxSnd,#rk-badge,#rb-btn,#ck-btn';
  var narrow = window.matchMedia ? window.matchMedia('(max-width:560px)') : { matches: false };
  var midBusy = false;
  function midCheck() {
    midBusy = false;
    var h = document.documentElement;
    if (!root || !h.classList.contains('ch-on') || !narrow.matches) { h.classList.remove('ch-mid'); if (root) padFix(0); return; }
    var need = padFix();
    var rest = h.scrollHeight - (window.scrollY + window.innerHeight);
    h.classList.toggle('ch-mid', rest > 20);
  }
  function padFix(force) {          // 맨 아래 빈 칸 = 위젯이 차지하는 높이 + 여유
    var m = root && root.querySelector('.ch-main'); if (!m) return 0;
    if (force === 0) { m.style.paddingBottom = ''; return 0; }
    var top = window.innerHeight;
    document.querySelectorAll(WIDGETS).forEach(function (w) {
      var s = getComputedStyle(w); if (s.display === 'none' || s.visibility === 'hidden' || !w.offsetWidth) return;
      var r = w.getBoundingClientRect(); if (r.top < top) top = r.top;
    });
    var need = Math.max(96, Math.round(window.innerHeight - top + 16));
    m.style.paddingBottom = need + 'px';
    return need;
  }
  function midSoon() { if (!midBusy) { midBusy = true; (window.requestAnimationFrame || setTimeout)(midCheck); } }
  window.addEventListener('scroll', midSoon, { passive: true });
  window.addEventListener('resize', midSoon);
  window.addEventListener('load', function () { midSoon(); setTimeout(midSoon, 800); });

  var root = null, CFG = null;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function css() {
    if (document.getElementById('ch-css')) return;
    var s = document.createElement('style'); s.id = 'ch-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function foldKey() { return 'ch_fold:' + (CFG && CFG.tool || location.pathname); }
  function foldGet() { try { return JSON.parse(sessionStorage.getItem(foldKey())) || {}; } catch (e) { return {}; } }
  function foldSet(k, v) { var f = foldGet(); f[k] = v ? 1 : 0; try { sessionStorage.setItem(foldKey(), JSON.stringify(f)); } catch (e) {} }
  var autoId = 0;
  function did(x) { return x && x.id != null ? String(x.id) : ('ch' + (++autoId)); }
  function kcol(k) { return KIND[k] || ''; }

  /* 누를 것 하나 — onClick 이면 button, href 면 a */
  function clicker(tag, cls, x, html) {
    var e;
    if (x.href && !x.onClick) {
      e = el('a', cls, html); e.href = x.href;
      if (x.target) { e.target = x.target; if (x.target === '_blank') e.rel = 'noopener'; }
    } else {
      e = el('button', cls, html); e.type = 'button';
      if (x.disabled) e.disabled = true;
      if (typeof x.onClick === 'function') e.onclick = function (ev) { ev.preventDefault(); x.onClick(ev); };
    }
    e.setAttribute('data-ch', did(x));
    return e;
  }
  function actBtns(list) {
    var box = el('div', 'ch-acts');
    (list || []).forEach(function (a) {
      box.appendChild(clicker('button', 'ch-btn sm' + (a.primary ? ' pri' : ''), a, a.text || ''));
    });
    return box;
  }

  /* ── 칸 그리기 ── */
  function secList(sec, body) {
    var items = sec.items || [], groups = [], byG = {};
    items.forEach(function (it) { var g = it.group || ''; if (!(g in byG)) { byG[g] = []; groups.push(g); } byG[g].push(it); });
    var f = foldGet();
    groups.forEach(function (g) {
      var list = el('div', 'ch-list');
      byG[g].forEach(function (it) { list.appendChild(row(it)); });
      if (g && sec.groupFold) {
        var d = el('details', 'ch-grp'), key = (sec.id || sec.title || '') + '/' + g, meta = (sec.groupMeta && sec.groupMeta[g]) || '';
        d.open = !!f[key];
        d.innerHTML = '<summary><span>' + g + '</span><span class="ch-gm">' + meta + '</span></summary>';
        d.addEventListener('toggle', function () { foldSet(key, d.open); });
        d.appendChild(list); body.appendChild(d);
      } else {
        if (g) body.appendChild(el('div', 'ch-gh', g));
        body.appendChild(list);
      }
    });
  }
  function row(it) {
    var inner = '<span class="ch-it"><span class="ch-in">' + (it.title || '') + (it.badge ? ' <em class="ch-badge">' + it.badge + '</em>' : '') +
      '</span>' + (it.meta ? '<span class="ch-im">' + it.meta + '</span>' : '') + '</span>';
    var e;
    if (it.actions && it.actions.length) {
      e = el('div', 'ch-item', inner); e.appendChild(actBtns(it.actions));
      e.setAttribute('data-ch', did(it));
    } else {
      e = clicker('button', 'ch-item', it, inner + '<span class="ch-go">▶</span>');
    }
    if (kcol(it.kind)) e.style.setProperty('--k', kcol(it.kind));
    return e;
  }
  function secGrid(sec, body) {
    var groups = [], byG = {};
    (sec.items || []).forEach(function (it) { var g = it.group || ''; if (!(g in byG)) { byG[g] = []; groups.push(g); } byG[g].push(it); });
    groups.forEach(function (g) {
      if (g) body.appendChild(el('div', 'ch-gh', g));
      var grid = el('div', 'ch-grid');
      byG[g].forEach(function (it) {
        grid.appendChild(clicker('button', 'ch-gt', it,
          '<span class="ch-gi">' + (it.icon || '•') + '</span><span class="ch-gn">' + (it.title || '') + '</span>' +
          '<span class="ch-gc">' + (it.meta || '') + '</span>'));
      });
      body.appendChild(grid);
    });
  }
  function secOptions(sec, body) {
    (sec.rows || []).forEach(function (r) {
      var box = el('div', 'ch-opt');
      if (r.type === 'check') {
        var lab = el('label', 'ch-check'), cb = el('input');
        cb.type = 'checkbox'; cb.checked = !!r.value; if (r.key) cb.setAttribute('data-ch', r.key);
        cb.onchange = function () { r.value = cb.checked; if (r.onChange) r.onChange(cb.checked); };
        lab.appendChild(cb); lab.appendChild(el('span', '', r.label || ''));
        box.appendChild(lab);
      } else {
        if (r.label) box.appendChild(el('label', 'ch-ol', r.label));
        var seg = el('div', 'ch-seg'), cur = r.multi ? (r.value || []).slice() : r.value;
        (r.choices || []).forEach(function (c) {
          var on = r.multi ? cur.indexOf(c.value) >= 0 : cur === c.value;
          var b = el('button', 'ch-chip' + (on ? ' on' : ''), (c.text || String(c.value)) + (c.count != null ? '<small>' + c.count + '</small>' : ''));
          b.type = 'button'; b.setAttribute('data-ch', (r.key || 'opt') + ':' + c.value);
          if (c.disabled) b.disabled = true;
          b.onclick = function () {
            if (r.multi) { var p = cur.indexOf(c.value); if (p >= 0) cur.splice(p, 1); else cur.push(c.value); r.value = cur.slice(); }
            else { cur = c.value; r.value = cur; }
            seg.querySelectorAll('.ch-chip').forEach(function (x, j) {
              var v = r.choices[j].value; x.classList.toggle('on', r.multi ? cur.indexOf(v) >= 0 : cur === v);
            });
            if (r.onChange) r.onChange(r.multi ? cur.slice() : cur);
          };
          seg.appendChild(b);
        });
        box.appendChild(seg);
      }
      if (r.note) box.appendChild(el('div', 'ch-onote', r.note));
      body.appendChild(box);
    });
    if (sec.go) {
      var g = clicker('button', 'ch-btn pri big', sec.go, sec.go.text || '시작하기 ▶');
      body.appendChild(g);
    }
  }
  function secNodes(nodes, body) { (nodes || []).forEach(function (n) { if (n) body.appendChild(n); }); }

  function section(sec) {
    var f = foldGet(), key = 'sec:' + (sec.id || sec.title || ''), wrap, body = el('div', 'ch-sb');
    if (sec.fold) {
      wrap = el('details', 'ch-sec');
      wrap.open = key in f ? !!f[key] : sec.fold === 'open';
      wrap.innerHTML = '<summary><h2>' + (sec.title || '') + '</h2><span class="ch-sd">' + (sec.desc || '') + '</span></summary>';
      wrap.addEventListener('toggle', function () { foldSet(key, wrap.open); });
    } else {
      wrap = el('section', 'ch-sec');
      if (sec.title || sec.desc) wrap.appendChild(el('div', 'ch-sh', (sec.title ? '<h2>' + sec.title + '</h2>' : '') +
        (sec.desc ? '<span class="ch-sd">' + sec.desc + '</span>' : '')));
    }
    if (sec.id) wrap.setAttribute('data-sec', sec.id);
    var t = sec.type || 'list';
    if (t === 'list') secList(sec, body);
    else if (t === 'grid') secGrid(sec, body);
    else if (t === 'options') secOptions(sec, body);
    else if (t === 'node') secNodes(sec.nodes, body);
    else body.innerHTML = sec.html || '';
    wrap.appendChild(body);
    return { el: wrap, body: body };
  }

  /* ── 전체 그리기 ── */
  function render(cfg) {
    CFG = cfg || {}; autoId = 0;
    css();
    var mount = cfg.mount ? (typeof cfg.mount === 'string' ? document.querySelector(cfg.mount) : cfg.mount) : null;
    if (!root || (mount && root.parentNode !== mount) || !root.isConnected) {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      root = el('div', 'ch-root'); root.id = 'ch-root';
      if (mount) mount.appendChild(root); else document.body.insertBefore(root, document.body.firstChild);
    }
    var y = window.scrollY;
    root.style.display = '';
    document.documentElement.classList.add('ch-on');
    root.innerHTML = '';
    var afters = [];

    // 위 띠
    var top = el('header', 'ch-top'), tin = el('div', 'ch-topin');
    tin.innerHTML = (cfg.icon ? '<span class="ch-ic">' + cfg.icon + '</span>' : '') +
      '<span class="ch-tt"><b class="ch-name">' + (cfg.tool || '') + '</b>' + (cfg.sub ? '<span class="ch-sub">' + cfg.sub + '</span>' : '') + '</span>' +
      '<span class="ch-sp"></span>';
    if (cfg.who != null && cfg.who !== '') {
      var w = el('span', 'ch-who', '👤 ' + cfg.who);
      if (cfg.onWho) { var wb = el('button', '', '바꾸기'); wb.type = 'button'; wb.setAttribute('data-ch', 'who'); wb.onclick = cfg.onWho; w.appendChild(wb); }
      tin.appendChild(w);
    }
    (cfg.links || []).forEach(function (l) { tin.appendChild(clicker('button', 'ch-tl', l, l.text || '')); });
    top.appendChild(tin); root.appendChild(top);

    var main = el('main', 'ch-main');
    if (cfg.title) main.appendChild(el('h1', 'ch-h1', cfg.title));
    if (cfg.desc) main.appendChild(el('p', 'ch-desc', cfg.desc));
    if (cfg.stats && cfg.stats.length) {
      main.appendChild(el('div', 'ch-tiles', cfg.stats.map(function (s) {
        return '<div class="ch-tile"><b>' + (s.value == null ? '-' : s.value) + '</b><span>' + (s.label || '') + '</span>' +
          (s.sub ? '<small>' + s.sub + '</small>' : '') + '</div>';
      }).join('')));
    }
    if (cfg.notice) main.appendChild(el('div', 'ch-note', cfg.notice));

    // 잠금
    if (cfg.lock) {
      var L = cfg.lock, lk;
      if (L.open) {
        lk = el('div', 'ch-lockok', '🔓 ' + (L.title || '잠금 열림') + '<span class="ch-sp"></span>' + (L.html || ''));
      } else {
        lk = el('div', 'ch-card ch-lock', '<div class="ch-lt">🔒 ' + (L.title || '') + '</div>' +
          (L.desc ? '<div class="ch-ld">' + L.desc + '</div>' : '') + '<div class="ch-lb">' + (L.html || '') + '</div>');
      }
      lk.setAttribute('data-sec', 'lock');
      main.appendChild(lk);
      if (L.after) afters.push([L.after, lk]);
    }

    // 큰 카드
    if (cfg.modes && cfg.modes.length) {
      var mg = el('div', 'ch-modes');
      cfg.modes.forEach(function (m) {
        var tag = m.tag != null ? m.tag : (KIND_NAME[m.kind] || '');
        var c = clicker('button', 'ch-mode' + (m.primary ? ' pri' : ''), m,
          (tag ? '<span class="ch-mtag">' + tag + '</span>' : '') +
          '<span class="ch-mt">' + (m.icon ? '<span class="ch-mi">' + m.icon + '</span>' : '') + (m.title || '') +
          (m.badge ? '<em class="ch-badge">' + m.badge + '</em>' : '') + '</span>' +
          (m.desc ? '<span class="ch-md">' + m.desc + '</span>' : ''));
        if (kcol(m.kind)) c.style.setProperty('--k', kcol(m.kind));
        mg.appendChild(c);
      });
      main.appendChild(mg);
    }

    // 칸
    (cfg.sections || []).forEach(function (sec) {
      if (!sec) return;
      var s = section(sec); main.appendChild(s.el);
      if (sec.after) afters.push([sec.after, s.body]);
    });

    // 교사용
    if (cfg.teacher) {
      // 첫 화면에서는 학생의 선택이 먼저다. 수업 목차·지정한 장·활동지로 들어올 때만 수업 버튼을 바로 보인다.
      var T = cfg.teacher, tc = el('details', 'ch-card ch-teacher', '<summary class="ch-tth">' + (T.title || '교사용 도구') + '</summary>');
      var deep = new URLSearchParams(location.search);
      tc.open = deep.get('bp-order')==='1' || !!deep.get('bp-slide') || !!deep.get('bp-sheet');
      var tb = el('div', 'ch-tb', T.html || ''); tc.appendChild(tb);
      secNodes(T.nodes, tb);
      tc.setAttribute('data-sec', 'teacher');
      main.appendChild(tc);
      if (T.after) afters.push([T.after, tb]);
    }
    if (cfg.foot) main.appendChild(el('div', 'ch-foot', cfg.foot));
    root.appendChild(main);

    afters.forEach(function (a) { try { a[0](a[1]); } catch (e) { console.error(e); } });
    if (y) window.scrollTo(0, y);
    midCheck(); setTimeout(midSoon, 600);   // 위젯은 늦게 붙기도 한다
    return root;
  }

  function hide() {
    if (root) root.style.display = 'none';
    document.documentElement.classList.remove('ch-on', 'ch-mid');
  }

  window.CBTHome = {
    render: render,
    hide: hide,
    isOpen: function () { return !!(root && root.isConnected && root.style.display !== 'none'); },
    el: function () { return root; },
    KIND: KIND
  };
})();
