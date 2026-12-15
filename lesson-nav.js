/* 수업 이동 띠 — 모든 수업 화면 맨 위에 같은 자리, 같은 이름으로
   「과목 홈 · 17주 작업표 · 앞 수업 · 다음 수업 · 배우기 · 게임 · 시험」을 보여 준다.

   붙이는 법(수업 HTML 의 </body> 바로 앞에 한 줄):
     <script src="https://hongyul67-cpu.github.io/links/lesson-nav.js" defer></script>

   수업 목록은 같은 폴더의 lesson-nav-data.js(자동 생성)를 읽는다. 목록을 고칠 때는 이 파일이 아니라
   작업방의 _작업/모듈편성/lesson-nav-data.mjs 를 다시 돌린다(courses.json · 학기 작업표 · 허브 카드에서 만듦).
   - 지금 주소가 목록에 없는 화면이면 아무것도 하지 않는다.
   - 주소에 결과수집 ?rc= (·?sec=)이 있으면 띠의 링크에도 이어 붙인다(다음 수업에서도 「바로 제출」이 그대로).
   - 수업 화면 안의 「교사용 파일 채점」 링크는 학생 화면에서 감춘다(채점은 허브 교사 화면에서 연다).
   - 인쇄할 때는 띠가 나오지 않는다(학습지 A4 쪽수는 그대로). */
(function () {
  'use strict';
  if (window.LessonNav) return;
  var me = document.currentScript || document.querySelector('script[src*="lesson-nav.js"]');
  var base = me ? me.src.replace(/[^\/]*$/, '') : 'https://hongyul67-cpu.github.io/links/';
  var pageHint = me && me.getAttribute('data-page');   // 시험용: 다른 주소에서 띠를 볼 때 "/저장소/파일.html"

  var RC_OK = /^https:\/\/script\.google\.com\/macros\/s\/[^\/]+\/exec(\?.*)?$/;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
    });
  }

  function homePath(p) { return p.replace(/\/index\.html$/, '/'); }   // /저장소/index.html 과 /저장소/ 는 같은 화면

  /* 지금 화면이 목록의 어느 수업인가 → {course, i} */
  function find(data, path, hash) {
    path = homePath(path);
    var hits = [], tail = [], file = path.replace(/^.*\//, '');
    Object.keys(data.courses).forEach(function (slug) {
      var c = data.courses[slug];
      c.l.forEach(function (it, i) {
        var p = homePath(it.p.split('#')[0]), h = it.p.indexOf('#') >= 0 ? it.p.slice(it.p.indexOf('#')) : '';
        var hit = {slug: slug, course: c, i: i, h: h};
        if (p === path || (it.a || []).indexOf(path) >= 0) hits.push(hit);   // a: 같은 수업의 다른 화면
        else if (file && p.replace(/^.*\//, '') === file && path.indexOf(p.split('/')[1]) >= 0) tail.push(hit);
      });
    });
    var list = hits.length ? hits : tail;
    if (!list.length) return null;
    for (var k = 0; k < list.length; k++) if (list[k].h && list[k].h === hash) return list[k];
    return list[0];
  }

  var CSS =
    '.lnav{display:block;position:static;float:none;width:auto;max-width:none;box-sizing:border-box;margin:0 0 12px;padding:10px 12px;background:#fff;border-bottom:1px solid #d6dde6;' +
    'font:15px/1.4 Pretendard,"Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif;color:#1d2b3a;text-align:left}' +
    '.lnav *{box-sizing:border-box}' +
    '.lnav-in{max-width:1100px;margin:0 auto;display:flex;flex-direction:column;gap:8px}' +
    '.lnav-row{display:flex;gap:8px;align-items:center;min-width:0}' +
    '.lnav a,.lnav .lnav-off{margin:0;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:40px;padding:6px 14px;' +
    'border:1px solid #c9d4e1;border-radius:999px;background:#f5f8fc;color:#1b4a7a;font-weight:600;text-decoration:none;white-space:nowrap}' +
    '.lnav a:hover,.lnav a:focus-visible{background:#e3eefb;border-color:#7fa6d1;outline:none}' +
    '.lnav .lnav-off{color:#9aa7b5;background:#fafbfc;border-style:dashed;font-weight:500;cursor:default}' +
    '.lnav-where{flex:1 1 0;margin:0;min-width:0;font-size:14px;color:#46576a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.lnav-where b{color:#1d2b3a;margin-right:6px}' +
    '.lnav-prev,.lnav-next{flex:1 1 0;min-width:0}' +
    '.lnav-prev{justify-content:flex-start!important}.lnav-next{justify-content:flex-end!important}' +
    '.lnav-prev small,.lnav-next small{font-weight:400;font-size:13px;color:#5a6b7d;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
    '.lnav-unit{display:flex;gap:8px}.lnav-unit a,.lnav-unit .lnav-off{min-width:76px}' +
    '@media (max-width:720px){.lnav{padding:8px}.lnav-in{gap:6px}.lnav-row{flex-wrap:wrap;gap:6px}' +
    '.lnav-where{flex:1 1 100%;order:-1;white-space:normal;font-size:13.5px}' +
    '.lnav-home,.lnav-plan{flex:1 1 0}' +
    '.lnav-prev,.lnav-next{flex:1 1 40%}.lnav-prev small,.lnav-next small{display:none}' +
    '.lnav-unit{flex:1 1 100%}.lnav-unit a,.lnav-unit .lnav-off{flex:1 1 0;min-width:0;padding:6px 8px}}' +
    '@media print{.lnav{display:none!important}}';

  /* 과목 홈의 「17주 수업」 상자 */
  var BOX_CSS =
    '.lbox{display:block;box-sizing:border-box;margin:16px 0;padding:14px 16px;background:#fff;border:1px solid #d6dde6;border-radius:14px;' +
    'font:15px/1.45 Pretendard,"Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif;color:#1d2b3a;text-align:left;max-width:100%}' +
    '.lbox{grid-column:1/-1;align-self:stretch;width:100%;max-width:1040px;margin:16px auto;padding:10px 14px;text-align:left}' +
    '.lbox .lbox-fold{display:block;border:none;padding:0;background:transparent;margin:0}' +
    '.lbox .lbox-fold>summary{display:list-item;cursor:pointer;font:600 15px/1.65 sans-serif;background:transparent;color:#264762;padding:7px 0;text-align:left;white-space:normal}' +
    '.lbox .lbox-fold:not([open])>:not(summary){display:none!important}' +
    '.lbox .lbox-head{margin:0;align-items:center}.lbox .lbox-title{font-size:16px}.lbox .lbox-start{padding:7px 10px;background:#075f55;color:#fff;border-radius:7px;font-size:15px;font-weight:bold;margin-left:auto}' +
    '.lbox .lbox-plan{margin-bottom:8px}.lbox .lbox-fold[open] .lbox-list{display:grid}' +
    '.lbox *{box-sizing:border-box}' +
    '.lbox-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 10px}' +
    '.lbox-title{margin:0;font-size:18px;font-weight:800;color:#1d2b3a}' +
    '.lbox-sub{color:#5a6b7d;font-size:14px;flex:1 1 auto}' +
    '.lbox a{color:#1b4a7a;text-decoration:none}' +
    '.lbox-plan{display:inline-flex;align-items:center;min-height:40px;padding:6px 16px;border:1px solid #c9d4e1;border-radius:999px;background:#f5f8fc;font-weight:700}' +
    '.lbox-plan:hover,.lbox-plan:focus-visible{background:#e3eefb;border-color:#7fa6d1;outline:none}' +
    '.lbox .lbox-list{list-style:none!important;margin:0!important;padding:0!important;display:grid;gap:6px}' +
    '.lbox .lbox-list li{margin:0!important;padding:0!important;list-style:none!important}' +
    '.lbox-list a{display:grid;grid-template-columns:5.2em 5.4em 1fr;align-items:center;gap:8px;min-height:44px;padding:8px 12px;' +
    'border:1px solid #e0e6ee;border-radius:10px;background:#fafcfe}' +
    '.lbox-list a:hover,.lbox-list a:focus-visible{background:#eef4fb;border-color:#9dbbe0;outline:none}' +
    '.lbox-w{font-weight:800;color:#1b4a7a}.lbox-c{font-size:13.5px;color:#5a6b7d}.lbox-t{font-weight:600;color:#1d2b3a}' +
    '.lbox+.lbox{margin-top:10px}' +
    '@media (max-width:720px){.lbox{padding:12px}.lbox-list a{grid-template-columns:auto 1fr;gap:2px 8px}' +
    '.lbox-t{grid-column:1/3}.lbox-plan{flex:1 1 100%;justify-content:center}}' +
    '@media print{.lbox{display:none!important}}';

  function addStyle() {
    if (document.getElementById('lnav-style')) return;
    var style = document.createElement('style');
    style.id = 'lnav-style';
    style.textContent = CSS + BOX_CSS;
    document.head.appendChild(style);
  }

  function link(href, label, cls, title) {
    return href
      ? '<a class="' + cls + '" href="' + esc(href) + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + label + '</a>'
      : '<span class="lnav-off ' + cls + '" aria-disabled="true" title="' + esc(title || '이 단원에는 아직 없습니다') + '">' + label + '</span>';
  }

  function render(hit) {
    var c = hit.course, it = c.l[hit.i], prev = c.l[hit.i - 1], next = c.l[hit.i + 1];
    var w = week(), plan = c.plan + '#w' + (w || it.wk);
    var nav = document.createElement('div');   // nav 를 쓰면 수업 CSS 의 nav{…} 규칙이 먹는다
    nav.className = 'lnav';
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', '수업 이동');
    nav.innerHTML = '<div class="lnav-in"><div class="lnav-row">' +
      link(it.h, '과목 홈', 'lnav-home', c.n + ' 홈') +
      link(plan, c.o ? '작업표' : '17주 작업표', 'lnav-plan', c.n + ' 작업표 · ' + it.w) +
      '<p class="lnav-where"><b>' + esc(c.n) + '</b>' + esc(it.w + ' · ' + it.c + ' · ' + it.t) + '</p>' +
      '</div><div class="lnav-row">' +
      link(prev && withWeek(prev.u, prev.wk), '← 앞 수업' + (prev ? '<small>' + esc(prev.t) + '</small>' : ''), 'lnav-prev',
        prev ? prev.w + ' · ' + prev.t : '이 과목의 첫 수업입니다') +
      link(next && withWeek(next.u, next.wk), (next ? '<small>' + esc(next.t) + '</small>' : '') + '다음 수업 →', 'lnav-next',
        next ? next.w + ' · ' + next.t : '이 과목의 마지막 수업입니다') +
      '<span class="lnav-unit" role="group" aria-label="이 단원">' +
      link(it.learn, '배우기', 'lnav-learn') + link(it.game, '게임', 'lnav-game') + link(it.test, '시험', 'lnav-test') +
      '</span></div></div>';
    passRc(nav);
    addStyle();
    document.body.insertBefore(nav, document.body.firstChild);
    hideGrading();
    return nav;
  }

  /* 수업 화면 공용 모양(lesson-look.css, plus-common-04) — 「수업 틀」인 화면에서만 불러온다.
     틀: <main> 바로 아래에 header 와 #slides·#worksheet·#assignment 중 하나. 홈·큰 앱 화면은 그대로 둔다.
     끄려면 <html data-llook="off">. 화면에서만 바뀌고 인쇄(A4 학습지)는 그대로다. */
  function look() {
    var html = document.documentElement;
    if (html.getAttribute('data-llook') === 'off' || html.classList.contains('llook')) return;
    if (!document.querySelector('main > header') || !document.querySelector('main > #slides, main > #worksheet, main > #assignment')) return;
    if (!document.getElementById('llook-css')) {
      var l = document.createElement('link');
      l.id = 'llook-css';
      l.rel = 'stylesheet';
      l.href = base + 'lesson-look.css';
      document.head.appendChild(l);
    }
    html.classList.add('llook');
  }

  /* 쓰던 답안 자동 저장(answer-keep.js, plus-common-05). answer-submit.js 가 없는 수업도 띠가 불러온다 */
  function keep() {
    if (window.AnswerKeep || document.querySelector('script[src*="answer-keep.js"]')) return;
    var k = document.createElement('script');
    k.src = base + 'answer-keep.js';
    k.defer = true;
    document.head.appendChild(k);
  }

  /* 폰 폭에서 글자가 작아지는 그림을 키우고 옆으로 밀어 보게(fig-phone.js). 넓은 화면에서는 부르지 않는다 */
  function phoneFigs() {
    if (!window.matchMedia || !document.querySelector('#slides, #worksheet, #assignment')) return;
    var mq = window.matchMedia('(max-width:760px)');
    function load() {
      if (!mq.matches || window.FigPhone || document.querySelector('script[src*="fig-phone.js"]')) return;
      var f = document.createElement('script');
      f.src = base + 'fig-phone.js';
      f.defer = true;
      document.head.appendChild(f);
    }
    load();
    if (mq.addEventListener) mq.addEventListener('change', load);   // 폰을 세로로 돌리거나 창을 줄일 때
  }

  /* 작업표가 여는 주소 <수업>.html?w=N#slides — N은 학기 주 번호(선택 실습은 차시) */
  function week() {
    var n = parseInt(new URLSearchParams(location.search).get('w'), 10);
    return n >= 1 && n <= 17 ? n : 0;
  }
  function withWeek(u, n) {
    try { var x = new URL(u); x.searchParams.set('w', n); return x.href; } catch (e) { return u; }
  }
  /* ?w=N 이면 설명 슬라이드를 머리글에 「N주」가 있는 장으로(없으면 N이 든 「a~b주」 장, 그래도 없으면 첫 장 그대로).
     장 넘김은 수업 화면의 「다음 장」 단추를 눌러서 한다 — 화면마다 다른 넘김 코드를 건드리지 않으려고. */
  function showWeek(n) {
    var box = document.getElementById('slides');
    if (!n || !box) return;
    var pick = function (sel, re) {
      return box.querySelector(sel) || Array.prototype.find.call(box.querySelectorAll('button'), function (b) { return re.test(b.textContent); });
    };
    var nextBtn = pick('#next', /다음/), prevBtn = pick('#prev', /이전|앞/);
    if (!nextBtn) return;
    var now = function () {          // 지금 보이는 장의 머리글(장을 HTML 로 여럿 두든, 한 칸을 바꿔 그리든 같은 방법)
      var v = Array.prototype.find.call(box.querySelectorAll('.slide'), function (el) { return !el.hidden && el.offsetParent !== null; }) || box;
      var s = v.querySelector('small') || v.querySelector('h3,h4');
      return {head: (s ? s.textContent : '').trim(), key: v.textContent.replace(/\s+/g, ' ').slice(0, 120)};
    };
    var heads = [], keys = [], k, h, wrapped = false;
    for (k = 0; k < 60; k++) {          // 끝까지 넘기며 머리글을 모은다
      h = now();
      if (keys.indexOf(h.key) >= 0) { wrapped = keys.indexOf(h.key) === 0 && keys.length > 1 && h.key !== keys[keys.length - 1]; break; }
      heads.push(h.head); keys.push(h.key);
      nextBtn.click();
    }
    var at = -1, m;
    var exact = new RegExp('(^|[^\\d~∼-])' + n + '\\s*주');     // 「10주 · …」, 「15차시 · 16주」
    for (k = 0; k < heads.length && at < 0; k++) if (exact.test(heads[k])) at = k;
    for (k = 0; k < heads.length && at < 0; k++) {
      m = heads[k].match(/(\d+)\s*[~∼-]\s*(\d+)\s*주/);
      if (m && +m[1] <= n && n <= +m[2]) at = k;
    }
    if (at < 0) at = 0;
    var pos = wrapped ? 0 : heads.length - 1;
    for (k = 0; k < 60 && pos < at; k++, pos++) nextBtn.click();
    for (k = 0; k < 60 && pos > at && prevBtn; k++, pos--) prevBtn.click();
  }
  function passRc(nav) {
    var q = new URLSearchParams(location.search), rc = q.get('rc') || '', sec = q.get('sec') || '';
    if (!RC_OK.test(rc)) return;
    nav.querySelectorAll('a').forEach(function (a) {
      try {
        var u = new URL(a.href);
        if (u.hostname !== 'hongyul67-cpu.github.io' || /[?&]rc=/.test(u.search)) return;
        u.search = (u.search ? u.search + '&' : '?') + 'rc=' + encodeURIComponent(rc) + (sec ? '&sec=' + encodeURIComponent(sec) : '');
        a.href = u.href;
      } catch (e) { /* 잘못된 주소는 그대로 */ }
    });
  }

  /* 교사용 채점 링크는 학생 수업 화면에서 감춘다. 감춘 뒤 비게 되는 감싸개(nav 등)도 함께 감춘다. */
  function hideGrading() {
    document.querySelectorAll('a[href*="grade-practical.html"]').forEach(function (a) {
      if (a.closest('.lnav')) return;
      a.hidden = true;
      a.style.setProperty('display', 'none', 'important');
      var box = a.parentElement;
      if (box && box !== document.body && box.tagName === 'NAV' &&
          !Array.prototype.some.call(box.children, function (el) { return !el.hidden; })) box.hidden = true;
    });
  }


  /* 홈에서는 수업 카드를 먼저 둔다. 주차와 작업표는 편성 참고용으로 맨 아래에서 펼친다. */
  var OLD = 'data-lnav-old';
  function hide(el) { el.setAttribute(OLD, ''); el.style.setProperty('display', 'none', 'important'); }

  function boxHtml(slugs, data) {
    return slugs.map(function (slug) {
      var c = data.courses[slug], name = c.o ? '선택 실습' : '17주 편성 예시';
      var start = new URL('course-order.html?course=' + encodeURIComponent(slug), c.plan).href;
      return '<div class="lbox" role="region" aria-label="' + esc(c.n + ' 수업') + '"><div class="lbox-head">' +
        '<span class="lbox-title">' + esc(c.n) + '</span><a class="lbox-start" href="' + esc(start) + '">수업 순서와 자료 보기</a></div>' +
        '<details class="lbox-fold"><summary>' + name + ' · 작업표와 수업 ' + c.l.length + '개</summary>' +
        '<a class="lbox-plan" href="' + esc(c.plan) + '">' + (c.o ? '작업표' : '17주 작업표') + '</a><ol class="lbox-list">' +
        c.l.map(function (it) {
          return '<li><a href="' + esc(withWeek(it.u, it.wk)) + '"><span class="lbox-w">' + esc(it.w) + '</span><span class="lbox-c">' +
            esc(it.c) + '</span><span class="lbox-t">' + esc(it.t) + '</span></a></li>';
        }).join('') + '</ol></details></div>';
    }).join('');
  }

  function homeStart(data, path) {
    var m = homePath(path).match(/^\/([^\/]+)\/$/);
    if (!m) return;
    var repo = m[1];
    var slugs = Object.keys(data.courses).filter(function (s) {
      return data.courses[s].l.some(function (it) { return it.p.split('/')[1] === repo; });
    });
    if (!slugs.length) return;
    var pages = {};
    slugs.forEach(function (s) { data.courses[s].l.forEach(function (it) { pages[homePath(it.p.split('#')[0])] = 1; }); });
    var here = homePath(decodeURIComponent(location.pathname));
    function isOld(a) {
      if (a.closest('.lbox,.lnav,.slide-related,.slide-activity-nav,#bp-sheet .sheet-related')) return false;
      try {
        var u = new URL(a.getAttribute('href'), location.href), p = homePath(decodeURIComponent(u.pathname));
        if (u.host !== location.host && u.hostname !== 'hongyul67-cpu.github.io') return false;
        if (p === here) return false;                                  // 같은 화면 안의 #이동은 그대로
        if (pages[p] && (a.closest('.card,.tile,.grid,.cards,[class*="card-"],[class*="-card"]') || a.querySelector('img,svg,h2,h3,h4,strong'))) return false;
        return !!pages[p] || /\/links-master\/semester\//.test(p) || /grade-practical\.html$/.test(p);
      } catch (e) { return false; }
    }
    function onlyLessons(el) {         // 이 감싸개 안이 수업 링크뿐인가(다른 링크·입력·큰 글이 있으면 멈춤)
      if (el.querySelector('input,select,textarea,button,form,canvas,video,iframe,h1,.lbox,.lnav')) return false;
      var links = el.querySelectorAll('a[href]'), text = el.textContent.length, k;
      for (k = 0; k < links.length; k++) { if (!isOld(links[k])) return false; text -= links[k].textContent.length; }
      return text < 240;
    }
    function sweep() {
      var first = null;
      document.querySelectorAll('a[href]').forEach(function (a) {
        if (a.hasAttribute(OLD) || a.closest('[' + OLD + ']') || !isOld(a)) return;
        var el = a, up;
        for (var k = 0; k < 6; k++) {
          up = el.parentElement;
          if (!up || /^(BODY|HTML|MAIN|HEADER)$/.test(up.tagName) || !onlyLessons(up)) break;
          el = up;
        }
        hide(el);
        /* 이 묶음을 부르던 제목(「수업 및 파일 과제」 같은 h2~h4)도 아래가 모두 감춰졌으면 감춘다 */
        var h = el.previousElementSibling;
        while (h && h.hasAttribute(OLD)) h = h.previousElementSibling;
        if (h && /^H[2-4]$/.test(h.tagName) && !h.hasAttribute(OLD)) {
          var s = h.nextElementSibling, all = true;
          for (; s && !/^H[1-4]$/.test(s.tagName); s = s.nextElementSibling) if (!s.hasAttribute(OLD) && !s.classList.contains('lbox')) all = false;
          if (all) hide(h);
        }
        if (!first) first = el;
      });
      return first;
    }
    function place() {
      if (location.hash && location.hash !== '#home' && location.hash !== '#') {       // 한 화면 홈의 #learn·#game 화면에는 두지 않는다
        document.querySelectorAll('.lbox').forEach(function (b) { b.remove(); });
        return;
      }
      sweep();
      if (document.querySelector('.lbox')) return;
      var wrap = document.createElement('div');
      wrap.innerHTML = boxHtml(slugs, data);
      passRc(wrap);
      // 잠금창 안의 제목을 기준으로 삼지 않는다. 로그인 뒤 드러날 홈 본문 안에 놓는다.
      var main = document.querySelector('#home:not(a):not(button):not(input), main, #app, .wrap') || document.body;
      if (main.closest('#lock,#gimLock,dialog,form,nav') || !/^(MAIN|ARTICLE|SECTION|DIV|BODY)$/.test(main.tagName)) main = document.body;
      var footer = Array.prototype.find.call(main.children, function (el) {return el.tagName === 'FOOTER';});
      while (wrap.firstChild) main.insertBefore(wrap.firstChild, footer || null);
    }
    addStyle();
    place();
    /* 화면을 스크립트로 다시 그리는 홈(한 화면 홈)도 따라간다 */
    var busy = false;
    new MutationObserver(function () {
      if (busy) return;
      busy = true;
      setTimeout(function () { place(); busy = false; }, 250);
    }).observe(document.body, {childList: true, subtree: true});
    window.addEventListener('hashchange', place);
  }

  /* 과목 홈을 #game·#exam 같은 주소로 열면 같은 이름의 탭(data-view·data-go·data-tab)을 눌러 그 화면을 연다.
     홈 화면에서만 쓴다(수업 화면의 #practice 같은 쪽 안 이동은 건드리지 않음). 띠의 게임·시험 칸이 이 주소를 쓴다. */
  function openHomeView(tries) {
    var h = decodeURIComponent(location.hash.slice(1));
    if (!/^[a-z][a-z0-9-]{0,20}$/.test(h)) return;
    var attrs = ['data-view', 'data-go', 'data-tab'];
    for (var i = 0; i < attrs.length; i++) {
      var els = document.querySelectorAll('[' + attrs[i] + '="' + h + '"]');
      for (var k = 0; k < els.length; k++) {
        if (els[k].closest('.lnav,.lbox')) continue;
        els[k].click();
        return;
      }
    }
    if (tries > 0) setTimeout(function () { openHomeView(tries - 1); }, 300);   // 탭을 늦게 그리는 홈
  }

  /* 이번 주 받는 자료 — 띠 목록의 hw{주:유인물 주소}가 있는 수업에서, 그 주 유인물의 「받는 자료」(.hd-ref)를
     수업 화면(설명 슬라이드 다음)에 띄운다. 유인물의 모양 규칙은 그림자 영역 안에만 쓰여 수업 화면·인쇄에 섞이지 않는다.
     화면에서만 보이고 인쇄에는 나오지 않는다(수업 학습지 A4 쪽수 그대로). */
  function weekRef(it) {
    if (!it.hw || !window.fetch || !window.DOMParser || !document.body.attachShadow) return;
    var n = week(), keys = Object.keys(it.hw);
    if (!it.hw[n]) n = it.wk && it.hw[it.wk] ? it.wk : keys[0];
    var url = it.hw[n];
    if (!url || document.querySelector('.lref')) return;
    fetch(url).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      if (!html) return;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var refs = doc.querySelectorAll('.hd-ref');
      if (!refs.length) return;
      if (!document.getElementById('lref-style')) {
        var st = document.createElement('style');
        st.id = 'lref-style';
        st.textContent = '.lref{display:block;margin:12px 0;padding:10px 12px;border:1px solid #c9d4e1;border-radius:10px;background:#fff;color:#1d2b3a}' +
          '.lref-head{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;justify-content:space-between;margin:0 0 6px;font:600 15px/1.4 Pretendard,"Malgun Gothic",system-ui,sans-serif}' +
          '.lref-head a{font-weight:600;color:#1b4a7a}' +
          '@media print{.lref{display:none!important}}';
        document.head.appendChild(st);
      }
      var box = document.createElement('section');
      box.className = 'lref';
      box.setAttribute('aria-label', n + '주 받는 자료');
      box.dataset.keep = 'off';
      var head = document.createElement('div');
      head.className = 'lref-head';
      head.innerHTML = '<span>📎 ' + esc(n) + '주 받는 자료 · 유인물과 같은 그림·표</span><a href="' + esc(url) + '">' + esc(n) + '주 유인물 열기</a>';
      box.appendChild(head);
      var host = document.createElement('div');
      box.appendChild(host);
      var root = host.attachShadow({mode: 'open'});
      var css = '<link rel="stylesheet" href="' + base + 'handout.css">';
      doc.querySelectorAll('style').forEach(function (s) { css += '<style>' + s.textContent.replace(/@page[^{]*\{[^}]*\}/g, '') + '</style>'; });
      css += '<style>:host{display:block;--hd-ink:#111;--hd-sub:#3d4a57;--hd-line:#6b7785;--hd-soft:#f1f4f8;--hd-blue:#1b4a7a}' +
        '.hd{background:transparent!important;margin:0!important;font-size:15px}.hd-ref{margin:0}.hd-ref svg,.hd-ref img{max-width:100%;height:auto}' +
        '.hd-ref table{max-width:100%}.lref-scroll{overflow-x:auto}</style>';
      var body = '';
      refs.forEach(function (r) {
        r.querySelectorAll('[src],[href]').forEach(function (e) {      // 유인물 기준 상대 주소를 절대 주소로
          ['src', 'href'].forEach(function (a) {
            var v = e.getAttribute(a);
            if (v && !/^(#|data:|https?:)/.test(v)) { try { e.setAttribute(a, new URL(v, url).href); } catch (x) {} }
          });
        });
        body += r.outerHTML;
      });
      root.innerHTML = css + '<div class="hd"><div class="lref-scroll">' + body + '</div></div>';
      var slides = document.getElementById('slides');
      var after = slides || document.querySelector('.lnav');
      if (after && after.parentNode) after.parentNode.insertBefore(box, after.nextSibling);
      else document.body.insertBefore(box, document.body.firstChild);
    }).catch(function () {});
  }

  function start() {
    var data = window.LESSON_NAV_DATA;
    if (!data || document.querySelector('.lnav')) return;
    var path = pageHint || decodeURIComponent(location.pathname);
    var hit = find(data, path.split('#')[0], pageHint && pageHint.indexOf('#') >= 0 ? pageHint.slice(pageHint.indexOf('#')) : location.hash);
    if (/^\/[^\/]+\/(index\.html)?$/.test(path.split('#')[0])) homeStart(data, path.split('#')[0]);   // 과목 홈(홈이 곧 수업인 곳 포함)
    if (!pageHint && /^\/[^\/]+\/(index\.html)?$/.test(location.pathname)) {
      openHomeView(3);
      window.addEventListener('hashchange', function () { openHomeView(0); });
    }
    if (!hit) return;
    render(hit);
    look();
    keep();
    phoneFigs();
    showWeek(week());
    weekRef(hit.course.l[hit.i]);
    /* 한 화면에 수업이 여럿이면(#assignment-1 …) 주소의 # 이 바뀔 때 띠도 그 수업으로 바꾼다 */
    if (hit.h) window.addEventListener('hashchange', function () {
      var now = find(data, path.split('#')[0], location.hash), old = document.querySelector('.lnav');
      if (!now || !now.h || now.h !== location.hash || (now.slug === hit.slug && now.i === hit.i)) return;
      hit = now;
      if (old) old.remove();
      render(hit);
    });
  }

  window.LessonNav = {find: find, start: start, base: base, boxHtml: boxHtml};

  function boot() {
    if (document.getElementById('slides') && !document.querySelector('script[data-module-order]')) {
      var order = document.createElement('script');
      order.src = base + 'module-slide-order.js'; order.dataset.moduleOrder = '1';
      document.head.appendChild(order);
    }
    if (window.LESSON_NAV_DATA) return start();
    var s = document.createElement('script');
    s.src = base + 'lesson-nav-data.js';
    s.onload = start;
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
