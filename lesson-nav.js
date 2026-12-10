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

  /* 지금 화면이 목록의 어느 수업인가 → {course, i} */
  function find(data, path, hash) {
    var hits = [], tail = [], file = path.replace(/^.*\//, '');
    Object.keys(data.courses).forEach(function (slug) {
      var c = data.courses[slug];
      c.l.forEach(function (it, i) {
        var p = it.p.split('#')[0], h = it.p.indexOf('#') >= 0 ? it.p.slice(it.p.indexOf('#')) : '';
        var hit = {slug: slug, course: c, i: i, h: h};
        if (p === path) hits.push(hit);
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
    var style = document.createElement('style');
    style.id = 'lnav-style';
    style.textContent = CSS;
    document.head.appendChild(style);
    document.body.insertBefore(nav, document.body.firstChild);
    hideGrading();
    return nav;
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

  function start() {
    var data = window.LESSON_NAV_DATA;
    if (!data || document.querySelector('.lnav')) return;
    var path = pageHint || decodeURIComponent(location.pathname);
    var hit = find(data, path.split('#')[0], pageHint && pageHint.indexOf('#') >= 0 ? pageHint.slice(pageHint.indexOf('#')) : location.hash);
    if (!hit) return;
    render(hit);
    showWeek(week());
    /* 한 화면에 수업이 여럿이면(#assignment-1 …) 주소의 # 이 바뀔 때 띠도 그 수업으로 바꾼다 */
    if (hit.h) window.addEventListener('hashchange', function () {
      var now = find(data, path.split('#')[0], location.hash), old = document.querySelector('.lnav');
      if (!now || !now.h || now.h !== location.hash || (now.slug === hit.slug && now.i === hit.i)) return;
      hit = now;
      if (old) old.remove();
      var st = document.getElementById('lnav-style'); if (st) st.remove();
      render(hit);
    });
  }

  window.LessonNav = {find: find, start: start, base: base};

  function boot() {
    if (window.LESSON_NAV_DATA) return start();
    var s = document.createElement('script');
    s.src = base + 'lesson-nav-data.js';
    s.onload = start;
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
