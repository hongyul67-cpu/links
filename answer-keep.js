/*!
 * answer-keep.js — 쓰던 답안을 이 기기에 저장해 새로고침·실수로 닫아도 남게 한다(plus-common-05).
 *
 * 따로 붙이지 않는다. 파일 과제 페이지에 이미 있는 answer-submit.js 와 수업 이동 띠 lesson-nav.js 가 불러온다.
 * 직접 붙이려면 </body> 앞에:  <script src="https://hongyul67-cpu.github.io/links/answer-keep.js" defer></script>
 *
 * 하는 일
 *   · 저장 대상: 페이지의 <form> 안 글칸(textarea·글·숫자 input·select)과, form 밖이라도 모든 textarea.
 *     비밀번호·파일·숨김 칸, data-keep="off" 가 붙은 칸(과 그 안)은 저장하지 않는다.
 *   · 글을 쓰면 0.4초 뒤 이 기기(localStorage)에 저장. 같은 주소로 다시 열면 빈 칸(또는 처음 예시 글 그대로인 칸)에만
 *     되살린다. 지우기는 처음 예시 글로 되돌린다.
 *   · 저장한 지 14일이 지나면 지운다(공용 PC). 양식을 나중에 그리는 화면은 글칸이 생길 때 시작한다(2분까지).
 *   · 첫 저장 대상 칸 위에 작은 줄: 「이 기기에 저장됨 09:12」 + [내 글 지우기]
 *     → 확인 뒤 이 페이지의 저장본과 글칸을 모두 비운다(다음 학생이 쓸 때). 인쇄에는 나오지 않는다.
 *   · 서버로는 아무것도 보내지 않는다. 페이지 코드는 고치지 않는다.
 */
(function () {
  'use strict';
  if (window.AnswerKeep) return;
  var PREFIX = 'answerKeep:v1:';
  var DAYS = 14;
  var store;
  try { store = window.localStorage; store.setItem(PREFIX + 't', '1'); store.removeItem(PREFIX + 't'); } catch (e) { return; }

  var key = PREFIX + location.pathname.replace(/\/index\.html$/, '/');

  function expire() {
    var now = Date.now(), k, i, o;
    for (i = store.length - 1; i >= 0; i--) {
      k = store.key(i);
      if (!k || k.indexOf(PREFIX) !== 0) continue;
      try { o = JSON.parse(store.getItem(k)); } catch (e) { o = null; }
      if (!o || !o.t || now - o.t > DAYS * 864e5) store.removeItem(k);
    }
  }

  function fields() {
    var list = [], seen = [];
    var add = function (el) {
      if (seen.indexOf(el) >= 0 || el.closest('[data-keep="off"]') || el.disabled) return;
      if (el.tagName === 'INPUT' && !/^(text|number|search|tel|email|url|date|time|)$/i.test(el.type)) return;
      if (el.closest('.lnav,.lbox,.akeep')) return;
      seen.push(el); list.push(el);
    };
    document.querySelectorAll('form textarea, form input, form select').forEach(add);
    document.querySelectorAll('textarea').forEach(add);
    return list;
  }

  /* 칸 이름: name 이 있으면 「폼 번호/이름」, 없으면 「종류 순번」 — 페이지를 고쳐도 대부분 같은 칸을 가리킨다 */
  function names(list) {
    var used = {}, forms = Array.prototype.slice.call(document.forms);
    return list.map(function (el) {
      var f = el.form ? forms.indexOf(el.form) : -1;
      var base = (f >= 0 ? 'f' + f + '/' : 'p/') + (el.name || el.id || el.tagName.toLowerCase());
      used[base] = (used[base] || 0) + 1;
      return used[base] > 1 ? base + '#' + used[base] : base;
    });
  }

  /* 칸의 처음 글(HTML 에 적힌 예시 SQL 등). 이것과 같으면 「아직 안 쓴 칸」으로 본다 */
  function initial(el) {
    if (el.tagName === 'SELECT') return (el.querySelector('option[selected]') || el.options[0] || {}).value || '';
    return el.defaultValue || '';
  }

  function load() { try { return JSON.parse(store.getItem(key)) || null; } catch (e) { return null; } }

  var list = [], ids = [], bars = [], timer = 0;

  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  function show(t) {
    bars.forEach(function (bar) {
      bar.querySelector('.akeep-msg').textContent = t ? '이 기기에 저장됨 ' + hhmm(t) : '쓰는 글은 이 기기에 자동 저장됩니다';
      bar.querySelector('button').disabled = !t;
    });
  }

  function save() {
    var v = {}, any = false;
    list.forEach(function (el, i) { if (el.value !== '' && el.value !== initial(el)) { v[ids[i]] = el.value; any = true; } });
    if (any) { var o = {t: Date.now(), v: v}; try { store.setItem(key, JSON.stringify(o)); } catch (e) { return; } show(o.t); }
    else { store.removeItem(key); show(0); }
  }

  function clear() {
    if (!window.confirm('이 페이지에 쓴 글을 모두 지울까요?\n(이 기기에 저장된 글도 지워집니다. 다음 학생이 쓸 때 누르세요.)')) return;
    store.removeItem(key);
    list.forEach(function (el) {
      el.value = initial(el);
      el.dispatchEvent(new Event('input', {bubbles: true}));
      el.dispatchEvent(new Event('change', {bubbles: true}));
    });
    store.removeItem(key);
    show(0);
  }

  /* 저장 줄: 글칸이 있는 양식마다 하나(단계·탭으로 숨은 양식이 여럿인 화면도 보이는 곳에 줄이 있게) */
  function addBars() {
    var hosts = [];
    var loose = null;   /* 양식 밖 글칸은 한 줄만(첫 칸이 든 구역 위) */
    list.forEach(function (el) {
      var h = el.form;
      if (!h) { if (loose) return; h = loose = el.closest('section') || el.parentElement; }
      if (hosts.indexOf(h) < 0 && !hosts.some(function (x) { return x.contains(h); })) hosts.push(h);
    });
    hosts.forEach(addBar);
  }

  function addBar(host) {
    if (!document.getElementById('akeep-style')) {
      var st = document.createElement('style');
      st.id = 'akeep-style';
      st.textContent = '.akeep{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 10px;padding:6px 10px;border:1px dashed #9fb3c8;' +
        'border-radius:10px;background:#f7fafd;font:14px/1.4 Pretendard,"Malgun Gothic",system-ui,sans-serif;color:#3a4b5c}' +
        '.akeep-msg{flex:1 1 auto}.akeep button{min-height:44px;padding:6px 14px;border:1px solid #c9d4e1;border-radius:999px;background:#fff;' +
        'color:#8a2d2d;font:inherit;font-weight:700;cursor:pointer}.akeep button:disabled{opacity:.45;cursor:default}' +
        '@media print{.akeep{display:none!important}}';
      document.head.appendChild(st);
    }
    var bar = document.createElement('div');
    bar.className = 'akeep';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span class="akeep-msg"></span><button type="button">내 글 지우기</button>';
    bar.querySelector('button').addEventListener('click', clear);
    host.insertBefore(bar, host.firstChild);
    bars.push(bar);
  }

  var started = false;
  function start() {
    if (started) return;
    list = fields();
    if (!list.length) return wait();
    started = true;
    ids = names(list);
    var o = load();
    if (o && o.v) {
      list.forEach(function (el, i) {
        var v = o.v[ids[i]];
        if (v == null || el.value !== '' && el.value !== initial(el)) return;   // 학생이 이미 쓴 칸은 그대로
        if (el.tagName === 'SELECT' && !Array.prototype.some.call(el.options, function (op) { return op.value === v; })) return;
        el.value = v;
        el.dispatchEvent(new Event('input', {bubbles: true}));
        el.dispatchEvent(new Event('change', {bubbles: true}));
      });
    }
    addBars();
    show(o && o.v ? o.t : 0);
    var onEdit = function (e) {
      if (list.indexOf(e.target) < 0) return;
      clearTimeout(timer);
      timer = setTimeout(save, 400);
    };
    document.addEventListener('input', onEdit, true);
    document.addEventListener('change', onEdit, true);
    window.addEventListener('pagehide', function () { if (timer) { clearTimeout(timer); save(); } });
  }

  /* 양식을 나중에 그리는 화면: 글칸이 생기면 그때 시작(2분까지 지켜봄) */
  var watching = false;
  function wait() {
    if (watching || !window.MutationObserver) return;
    watching = true;
    var t = 0, mo = new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () { if (!started) start(); if (started) mo.disconnect(); }, 200);
    });
    mo.observe(document.body, {childList: true, subtree: true});
    setTimeout(function () { mo.disconnect(); }, 120000);
  }

  window.AnswerKeep = {key: key, clear: function () { store.removeItem(key); }};
  expire();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); });
  else setTimeout(start, 0);
})();
