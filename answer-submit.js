/*!
 * answer-submit.js — 파일 과제 답안을 선생님 구글 시트로 바로 보내기
 *
 * 파일 과제 페이지(답안 형식 practice-answer-v1)의 </body> 앞에 한 줄:
 *   <script src="https://hongyul67-cpu.github.io/links/answer-submit.js" defer></script>
 *
 * 하는 일
 *   · 페이지 주소에 ?rc=<선생님 결과수집 exec 주소> 가 있을 때만 켜진다. 없으면 아무것도 안 한다.
 *   · 「답안 파일 내려받기」(다운로드·파일 받기·파일 저장) 단추 옆에 「선생님께 바로 제출」을 붙인다.
 *   · 누르면 페이지의 원래 제출 검사를 그대로 거친다 → 만들어진 답안(JSON)을 파일로 저장하지 않고
 *     선생님 시트로 보낸다(Code.gs rcAppend, 탭 이름 = 과제 제목, 한 번 낼 때마다 한 줄).
 *   · 검사에서 막히면(빈칸 등) 아무것도 보내지 않는다. 내려받기 단추는 예비로 그대로 남는다.
 *   · 페이지 코드는 고치지 않는다.
 *   · 쓰던 답안 자동 저장 answer-keep.js 를 함께 불러온다(?rc= 가 없어도).
 *
 * 선생님 쪽: 채점 화면(grade-practical.html)의 「구글 시트에서 불러오기」로 받는다.
 */
(function () {
  'use strict';
  if (window.__answerSubmit) return;
  window.__answerSubmit = true;

  /* 쓰던 답안 자동 저장(answer-keep.js, plus-common-05) — 결과수집 주소가 없어도 늘 켠다 */
  (function () {
    if (window.AnswerKeep || document.querySelector('script[src*="answer-keep.js"]')) return;
    var me = document.currentScript || document.querySelector('script[src*="answer-submit.js"]');
    var k = document.createElement('script');
    k.src = (me && me.src ? me.src.replace(/[^\/]*$/, '') : 'https://hongyul67-cpu.github.io/links/') + 'answer-keep.js';
    k.defer = true;
    document.head.appendChild(k);
  })();

  var EXEC = /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(\?.*)?$/;
  function qp(name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  }
  var endpoint = (qp('rc') || '').trim();
  if (!EXEC.test(endpoint)) return;            // 결과수집 주소가 없으면 꺼진 상태 그대로
  var secret = qp('sec') || '';

  var DL_TEXT = /내려받기|다운로드|파일\s*받기|파일\s*저장/;
  var LABEL = '선생님께 바로 제출';

  /* ── 보내는 동안에만: 페이지가 만든 답안 Blob 을 잡고, 그 파일 저장을 막는다 ── */
  var sending = false;            // send 모드
  var held = {};                  // blob 주소 → Blob (send 모드에서 만들어진 것)
  var captured = null;            // { url, blob }
  var blocked = null;             // 막은 <a download> 의 파일 이름(답안이 아니면 다시 내려받기용)

  var origCreate = URL.createObjectURL;
  URL.createObjectURL = function (obj) {
    var url = origCreate.apply(URL, arguments);
    if (sending && obj && typeof Blob !== 'undefined' && obj instanceof Blob && !captured) {
      held[url] = obj;
      captured = { url: url, blob: obj };
    }
    return url;
  };

  function isHeld(a) {
    return a && a.href && Object.prototype.hasOwnProperty.call(held, a.href);
  }
  var origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (isHeld(this)) { blocked = this.getAttribute('download') || 'answer.json'; return; }
    return origClick.apply(this, arguments);
  };
  // dispatchEvent 등 다른 길로 눌러도 저장되지 않게(문서 안에 붙은 링크일 때)
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[download]');
    if (isHeld(a)) { e.preventDefault(); blocked = a.getAttribute('download') || 'answer.json'; }
  }, true);

  /* ── 단추 붙이기 ── */
  var css = document.createElement('style');
  css.textContent =
    '.as-send{margin-left:.4rem}' +
    '.as-msg{display:block;margin:.35rem 0 0;font-size:.92em;font-weight:600}' +
    '.as-msg.ok{color:#15803d}.as-msg.err{color:#b91c1c}' +
    '@media print{.as-send,.as-msg{display:none!important}}';
  (document.head || document.documentElement).appendChild(css);

  function textOf(el) { return (el.textContent || el.value || '').replace(/\s+/g, ' ').trim(); }

  function downloadButtons(root) {
    var list = [];
    var cands = (root.querySelectorAll ? root.querySelectorAll('button,input[type=submit]') : []);
    for (var i = 0; i < cands.length; i++) {
      var b = cands[i];
      if (b.type !== 'submit' || !b.form) continue;
      if (b.classList.contains('as-send')) continue;
      if (!DL_TEXT.test(textOf(b))) continue;
      list.push(b);
    }
    return list;
  }

  function attach(dl) {
    if (dl.__asAttached) return;
    dl.__asAttached = true;
    var send = document.createElement('button');
    send.type = 'button';
    send.className = (dl.className ? dl.className + ' ' : '') + 'as-send';
    send.textContent = LABEL;
    var msg = document.createElement('span');
    msg.className = 'as-msg';
    msg.setAttribute('role', 'status');
    dl.insertAdjacentElement('afterend', send);
    send.insertAdjacentElement('afterend', msg);
    function sync() {                     // 내려받기 단추가 잠기거나 숨으면 같이
      send.disabled = dl.disabled;
      send.hidden = dl.hidden;
    }
    sync();
    new MutationObserver(sync).observe(dl, { attributes: true, attributeFilter: ['disabled', 'hidden'] });
    send.addEventListener('click', function () { submit(dl, send, msg); });
  }

  function scan(root) {
    var list = downloadButtons(root || document);
    for (var i = 0; i < list.length; i++) attach(list[i]);
  }

  /* ── 상태 글 되돌리기: 페이지가 「파일을 내려받았습니다」라고 쓴 것을 원래대로 ── */
  function statusNodes() {
    return Array.prototype.slice.call(
      document.querySelectorAll('[role=status]:not(.as-msg),[aria-live]:not(.as-msg),[id*=status],[id*=Status]'));
  }

  function hhmm() {
    var d = new Date();
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function show(msg, ok, text) {
    msg.className = 'as-msg ' + (ok ? 'ok' : 'err');
    msg.textContent = text;
  }

  function cell(v) {
    var s = typeof v === 'string' ? v : JSON.stringify(v);
    return String(s == null ? '' : s).slice(0, 5000);
  }

  function bodyOf(answer) {
    var task = String(answer.task || document.title || '파일 과제')
      .replace(/[\[\]*?\/\\:]/g, ' ').replace(/\s+/g, ' ').trim();
    var cols = { '답안ID': String(answer.id || '') };
    var list = Array.isArray(answer.answers) ? answer.answers : [];
    for (var i = 0; i < list.length; i++) cols['답 ' + (i + 1)] = cell(list[i]);
    cols['답안JSON'] = JSON.stringify(answer);
    return {
      tool: task,
      code: String(answer.tool || ''),
      mode: '파일 과제',
      cls: String(answer.cls || ''),
      num: String(answer.num || ''),
      name: String(answer.name || ''),
      ua: navigator.userAgent,
      secret: secret,
      cols: cols
    };
  }

  function finish() {
    sending = false;
    var c = captured;
    captured = null;
    var b = blocked;
    blocked = null;
    setTimeout(function () { held = {}; }, 0);
    return { cap: c, blockedName: b };
  }

  function submit(dl, send, msg) {
    if (sending || send.disabled) return;
    var form = dl.form;
    if (!form) return;
    msg.textContent = '';
    var nodes = statusNodes(), before = nodes.map(function (n) { return n.textContent; });

    sending = true; captured = null; blocked = null; held = {};
    try {
      if (form.requestSubmit) form.requestSubmit(dl);
      else dl.click();
    } catch (e) {
      finish();
      show(msg, false, '제출하지 못했습니다. 답안 파일 내려받기로 내 주세요');
      return;
    }
    var r = finish();
    if (!r.cap) return;                         // 페이지 검사에서 막힘 → 보내지 않는다

    // 페이지가 쓴 「내려받았습니다」 안내를 원래대로
    nodes.forEach(function (n, i) { if (n.isConnected && n.textContent !== before[i]) n.textContent = before[i]; });

    send.disabled = true;
    var oldLabel = send.textContent;
    send.textContent = '보내는 중…';
    r.cap.blob.text().then(function (txt) {
      var answer = JSON.parse(txt);
      if (!answer || answer.type !== 'practice-answer-v1') throw new Error('not-answer');
      return fetch(endpoint, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(bodyOf(answer))
      });
    }).then(function () {
      show(msg, true, '선생님께 제출했습니다 · ' + hhmm());
    }).catch(function (err) {
      if (err && err.message === 'not-answer' && r.blockedName) {
        // 답안 형식이 아니면 원래대로 파일을 내려받게 한다
        var a = document.createElement('a');
        a.href = r.cap.url; a.download = r.blockedName;
        origClick.call(a);
      }
      show(msg, false, '제출하지 못했습니다. 답안 파일 내려받기로 내 주세요');
    }).then(function () {
      send.textContent = oldLabel;
      send.disabled = dl.disabled;
    });
  }

  function start() {
    scan(document);
    // 화면이 나중에 만들어 붙이는 과제 양식(예: 단계를 고른 뒤 생기는 양식)도 잡는다
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n.nodeType !== 1 || (n.classList && (n.classList.contains('as-send') || n.classList.contains('as-msg')))) continue;
          if (n.matches && n.matches('button,input')) { if (n.form) scan(n.form); }
          else scan(n);
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
