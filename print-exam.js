/* ══════════════════════════════════════════════════════════════
   print-exam.js — CBT·기출 도구의 「교사용 시험지 PDF」 (2026-12-02~)

   무엇을 하나
     · 교사로 열었을 때만 「🖨️ 시험지 PDF (교사용)」 단추를 보인다.
     · 누르면 회차를 고르고, 무엇을 뽑을지 정한다.
         ① 문제지          — 반·번호·이름 칸, 2단(시험지처럼) 또는 1단(큰 글씨)
         ② 정답표          — 한 장짜리 빠른 채점표
         ③ 정답·해설지     — 문제마다 정답 표시 + 해설
       셋은 함께 고를 수 있고, 각각 새 쪽에서 시작한다.
     · 브라우저 인쇄 창을 연다. 대상(프린터)을 「PDF로 저장」으로 고르면 PDF 가 된다.
       (정적 페이지라 PDF 를 직접 만들 수 없어서 브라우저 인쇄를 쓴다. 그대로 종이로 뽑아도 된다)
     · 문제 순서·보기 순서는 원본(교재 번호) 그대로. 섞지 않는다.

   붙이는 법
     <script src="https://hongyul67-cpu.github.io/links/print-exam.js"></script>

     PrintExam.attach({
       tool:  '반도체설비보전기능사 필기',            // 시험지 머리에 찍히는 이름
       mount: '#examPrint',                          // 단추가 들어갈 자리(요소 또는 선택자)
       isTeacher: () => 교사로_열었나,                // 교사가 아니면 단추가 숨는다
       sets: () => [                                 // 회차 목록 — 누를 때마다 다시 부른다
         { id:'y2014', title:'2014년 제1회', sub:'60문항', group:'기출문제',
           items:[ { q:'문제 HTML', o:['보기1','보기2','보기3','보기4'], a:0, e:'해설 HTML', img:'그림이름' } ] }
       ],
       img:  async item => 'blob:…' 또는 '그림 주소',   // (선택) 그림이 있는 문항 — 잠긴 그림은 도구가 풀어서 넘긴다
       css:  '.myclass{…}'                           // (선택) 문제 HTML 에 쓴 도구 전용 class 꾸밈
     });
     PrintExam.refresh();   // 교사 잠금을 풀었을 때 등 — 단추를 다시 보이거나 숨긴다

     · a 는 0부터(0=①). a 가 배열이면 복수 정답으로 모두 표시한다.
     · no 를 주면 그 번호를 찍는다(교재 번호가 건너뛰는 도구). 없으면 1, 2, 3…
     · q·o·e 는 도구 화면과 똑같이 HTML 로 넣는다(〈보기〉 상자 .bogi, 수식 .eq/.frac 는 기본 꾸밈이 있다).

   고친 이력
     2026-12-02  처음 만듦 (반도체설비보전 마스터에서 시작)
     2026-12-02  문항별 원본 번호(no) 지원 — 철교안처럼 교재 번호가 건너뛰는 경우
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.PrintExam) return;

  var CIRC = ['①', '②', '③', '④', '⑤'];
  var CFG = null;
  var BTN = null;

  /* ── 화면(단추·고르기 창) 꾸밈 ───────────────────────── */
  var UI_CSS =
    '.pe-btn{display:block;width:100%;margin:10px 0 4px;padding:11px 14px;border-radius:12px;cursor:pointer;' +
    'border:1px dashed rgba(255,209,102,.7);background:rgba(255,209,102,.08);color:inherit;font:inherit;' +
    'font-size:14px;font-weight:700;text-align:left}' +
    '.pe-btn small{display:block;font-weight:500;font-size:12px;opacity:.75;margin-top:3px}' +
    '.pe-btn:hover{background:rgba(255,209,102,.16)}' +
    '.pe-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;' +
    'align-items:center;justify-content:center;padding:14px}' +
    '.pe-dlg{background:#fff;color:#1b2430;border-radius:14px;max-width:460px;width:100%;max-height:92vh;' +
    'overflow:auto;padding:18px 18px 14px;font:14px/1.55 "Malgun Gothic","맑은 고딕",sans-serif;' +
    'box-shadow:0 12px 40px rgba(0,0,0,.35)}' +
    '.pe-dlg h3{margin:0 0 12px;font-size:17px}' +
    '.pe-dlg label{display:flex;align-items:flex-start;gap:8px;margin:6px 0;cursor:pointer}' +
    '.pe-dlg label input{margin-top:3px}' +
    '.pe-dlg .pe-k{font-weight:800;margin:12px 0 4px;font-size:13px;color:#3a4a5e}' +
    '.pe-dlg select{width:100%;padding:8px;border-radius:8px;border:1px solid #b9c4d2;font:inherit;background:#fff;color:#1b2430}' +
    '.pe-dlg .pe-note{font-size:12.5px;color:#5a6878;background:#f3f6fa;border-radius:8px;padding:8px 10px;margin:12px 0 0}' +
    '.pe-dlg .pe-row{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}' +
    '.pe-dlg button{padding:9px 14px;border-radius:9px;border:1px solid #b9c4d2;background:#fff;color:#1b2430;' +
    'font:inherit;font-weight:700;cursor:pointer}' +
    '.pe-dlg button.pe-go{background:#1f6feb;border-color:#1f6feb;color:#fff}' +
    '.pe-dlg .pe-msg{font-size:12.5px;color:#c0392b;min-height:1em;margin-top:6px}' +
    '@media print{.pe-ov{display:none!important}}';

  /* ── 인쇄물 꾸밈 ─────────────────────────────────────── */
  var PRINT_CSS =
    '@page{size:A4;margin:13mm 12mm 15mm}' +
    '@page{@bottom-center{content:counter(page) " / " counter(pages);font-size:9pt;color:#666}}' +
    '*{box-sizing:border-box}' +
    'html,body{margin:0;padding:0;background:#fff;color:#000}' +
    'body{font-family:"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",sans-serif;font-size:10.3pt;line-height:1.5;' +
    '-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body.big{font-size:12.2pt}' +
    '.part+.part{break-before:page}' +
    '.hd{border:2px solid #000;border-radius:2px;padding:7px 10px;margin-bottom:9px;display:flex;align-items:center;gap:12px}' +
    '.hd .t{flex:1}' +
    '.hd .t b{display:block;font-size:14pt;line-height:1.3}' +
    '.hd .t span{font-size:9.5pt;color:#333}' +
    '.hd .kind{font-size:11pt;font-weight:800;border:1.5px solid #000;padding:3px 9px;border-radius:3px;white-space:nowrap}' +
    '.hd .kind.ans{background:#000;color:#fff}' +
    '.who{display:flex;gap:6px;font-size:9.5pt;white-space:nowrap}' +
    '.who span{border-bottom:1px solid #000;min-width:52px;padding:0 3px 1px}' +
    '.who span.nm{min-width:92px}' +
    '.cols{column-count:2;column-gap:8mm;column-rule:1px solid #999}' +
    'body.big .cols{column-count:1}' +
    '.it{break-inside:avoid;page-break-inside:avoid;margin:0 0 9px;display:flex;gap:5px}' +
    '.it .n{font-weight:800;min-width:1.9em}' +
    '.it .b{flex:1;min-width:0}' +
    '.q{margin:0 0 3px}' +
    '.q p{margin:0}' +
    '.fig{margin:4px 0 5px;text-align:center}' +
    '.fig img{max-width:100%;max-height:62mm;border:1px solid #ccc}' +
    'body.big .fig img{max-height:80mm}' +
    '.fig .miss{font-size:9pt;color:#a00;border:1px dashed #a00;padding:3px 6px;display:inline-block}' +
    '.o{margin:1px 0 0 2px}' +
    '.o.grid{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}' +
    '.o div{padding-left:1.35em;text-indent:-1.35em}' +
    '.o div.ok{font-weight:800;text-decoration:underline;text-underline-offset:2px}' +
    '.ex{margin:4px 0 0;padding:5px 8px;border-left:3px solid #000;background:#f2f2f2;font-size:.93em}' +
    '.ex b.ans{display:inline-block;margin-right:6px}' +
    '.bogi{margin:5px 0 3px;padding:5px 9px;border:1px solid #444;border-radius:3px;line-height:1.55;background:none;color:#000;font-size:1em}' +
    '.eq{display:inline-flex;align-items:center;gap:.25em;font-family:"Cambria Math","Times New Roman",serif;white-space:nowrap}' +
    '.eqb{display:flex;align-items:center;gap:.3em;flex-wrap:wrap;margin:5px 0;padding:4px 8px;border:1px solid #888;' +
    'font-family:"Cambria Math","Times New Roman",serif;background:none;color:#000}' +
    '.frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .2em;font-size:.95em}' +
    '.frac>span{padding:0 .4em;display:block;text-align:center}' +
    '.frac>span:first-child{border-bottom:1.2px solid currentColor}' +
    '.eqn{font-weight:700;color:#000}' +
    'table{border-collapse:collapse}' +
    /* 문제·보기·해설 속 표(워크시트·조건 표 등) — 도구 화면 꾸밈이 없어도 칸이 보이게 */
    '.q table,.o table,.ex table{border-collapse:collapse;margin:3px 0;font-size:.9em;display:table}' +
    '.q td,.q th,.o td,.o th,.ex td,.ex th{border:1px solid #555;padding:1px 6px;text-align:center}' +
    '.q th,.o th,.ex th{font-weight:700}' +
    '.at{width:100%;table-layout:fixed;font-size:11pt}' +
    '.at th,.at td{border:1px solid #000;text-align:center;padding:4px 2px}' +
    '.at th{background:#e8e8e8;font-size:9.5pt;font-weight:700}' +
    '.at td{font-weight:800;font-size:12pt}' +
    '.foot{margin-top:8px;font-size:8.5pt;color:#555}' +
    'img{max-width:100%}' +
    /* 화면 색을 쓰는 도구 HTML 이 인쇄에서 흐리게 나오지 않도록 */
    '.q *,.o *,.ex *{color:inherit!important;background:none!important}';

  function $(s) { return typeof s === 'string' ? document.querySelector(s) : s; }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function escT(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(it, i) { return it.no != null && it.no !== '' ? escT(it.no) : String(i + 1); }   /* 원본 번호(no)가 있으면 그대로 */
  function answers(it) { return Array.isArray(it.a) ? it.a : [it.a]; }
  function ansText(it) { return answers(it).map(function (k) { return CIRC[k] || (k + 1); }).join(', '); }

  function injectUI() {
    if (document.getElementById('pe-ui-css')) return;
    var st = document.createElement('style'); st.id = 'pe-ui-css'; st.textContent = UI_CSS;
    document.head.appendChild(st);
  }

  function teacher() { try { return !!(CFG && CFG.isTeacher && CFG.isTeacher()); } catch (e) { return false; } }
  function getSets() {
    var s = [];
    try { s = (CFG.sets && CFG.sets()) || []; } catch (e) { s = []; }
    return s.filter(function (x) { return x && x.items && x.items.length; });
  }

  function refresh() {
    if (!CFG) return;
    injectUI();
    var m = $(CFG.mount);
    var show = teacher() && m && getSets().length;
    if (!show) { if (BTN && BTN.parentNode) BTN.parentNode.removeChild(BTN); return; }
    if (!BTN) {
      BTN = document.createElement('button');
      BTN.type = 'button'; BTN.className = 'pe-btn';
      BTN.innerHTML = (CFG.label || '🖨️ 시험지 PDF 만들기 (교사용)') +
        '<small>회차를 골라 문제지 · 정답표 · 정답·해설지를 인쇄하거나 PDF 로 저장합니다. 교사로 열었을 때만 보입니다.</small>';
      BTN.onclick = openDialog;
    }
    if (BTN.parentNode !== m) m.appendChild(BTN);
  }

  /* ── 고르기 창 ───────────────────────────────────────── */
  function openDialog() {
    if (!teacher()) { refresh(); return; }
    var sets = getSets();
    if (!sets.length) return;
    var groups = [], byG = {};
    sets.forEach(function (s, i) {
      var g = s.group || '';
      if (!(g in byG)) { byG[g] = []; groups.push(g); }
      byG[g].push('<option value="' + i + '">' + escT(s.title) + ' · ' + s.items.length + '문항</option>');
    });
    var opts = groups.map(function (g) { return g ? '<optgroup label="' + escT(g) + '">' + byG[g].join('') + '</optgroup>' : byG[g].join(''); }).join('');
    var ov = document.createElement('div'); ov.className = 'pe-ov';
    ov.innerHTML =
      '<div class="pe-dlg" role="dialog" aria-label="시험지 PDF 만들기">' +
      '<h3>🖨️ 시험지 PDF 만들기 <span style="font-size:12px;color:#8a6d00">교사용</span></h3>' +
      '<div class="pe-k">회차</div><select class="pe-set">' + opts + '</select>' +
      '<div class="pe-k">무엇을 뽑을까요 (여러 개 고르면 각각 새 쪽부터)</div>' +
      '<label><input type="checkbox" class="pe-p" checked> <span><b>문제지</b> — 정답 표시 없음</span></label>' +
      '<label><input type="checkbox" class="pe-a" checked> <span><b>정답표</b> — 한 장짜리 빠른 채점표</span></label>' +
      '<label><input type="checkbox" class="pe-e"> <span><b>정답·해설지</b> — 문제마다 정답 표시와 해설</span></label>' +
      '<div class="pe-k">모양</div>' +
      '<label><input type="radio" name="pe-lay" class="pe-two" checked> <span>2단 — 시험지처럼 (종이 아낌)</span></label>' +
      '<label><input type="radio" name="pe-lay"> <span>1단 — 큰 글씨</span></label>' +
      '<label><input type="checkbox" class="pe-who" checked> <span>문제지 머리에 반·번호·이름 칸</span></label>' +
      '<div class="pe-note">인쇄 창이 뜨면 <b>대상(프린터)</b>을 <b>「PDF로 저장」</b>으로 바꾸고 저장하세요. 바로 종이로 뽑아도 됩니다.<br>' +
      '문제·보기 순서는 원본(교재 번호) 그대로입니다. 정답이 든 종이는 학생에게 보이지 않게 다뤄 주세요.</div>' +
      '<div class="pe-msg"></div>' +
      '<div class="pe-row"><button type="button" class="pe-no">닫기</button>' +
      '<button type="button" class="pe-go">🖨️ 인쇄 창 열기</button></div></div>';
    document.body.appendChild(ov);
    var q = function (s) { return ov.querySelector(s); };
    var close = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); document.removeEventListener('keydown', onKey); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    q('.pe-no').onclick = close;
    q('.pe-go').onclick = function () {
      var o = {
        set: sets[+q('.pe-set').value],
        paper: q('.pe-p').checked, table: q('.pe-a').checked, expl: q('.pe-e').checked,
        two: q('.pe-two').checked, who: q('.pe-who').checked
      };
      if (!o.paper && !o.table && !o.expl) { q('.pe-msg').textContent = '문제지 · 정답표 · 정답·해설지 중 하나 이상 고르세요.'; return; }
      var go = q('.pe-go'); go.disabled = true; go.textContent = '만드는 중…';
      build(o).then(function () { close(); }, function (err) {
        go.disabled = false; go.textContent = '🖨️ 인쇄 창 열기';
        q('.pe-msg').textContent = '만들지 못했습니다: ' + (err && err.message || err);
      });
    };
  }

  /* ── 인쇄물 만들기 ───────────────────────────────────── */
  function shortOpts(it) {
    return (it.o || []).every(function (x) { return plain(x).length <= 13; });
  }
  function optsHTML(it, mark) {
    var ok = answers(it);
    return '<div class="o' + (shortOpts(it) ? ' grid' : '') + '">' + (it.o || []).map(function (x, k) {
      var hit = mark && ok.indexOf(k) >= 0;
      return '<div' + (hit ? ' class="ok"' : '') + '>' + (CIRC[k] || (k + 1) + '.') + ' ' + x + (hit ? ' ✔' : '') + '</div>';
    }).join('') + '</div>';
  }
  function figHTML(src, hasImg) {
    if (!hasImg) return '';
    return src ? '<div class="fig"><img src="' + escT(src) + '" alt="문제 그림"></div>'
               : '<div class="fig"><span class="miss">[그림 — 불러오지 못함]</span></div>';
  }
  function head(o, kindTxt, ans, withWho) {
    var s = o.set, tool = CFG.tool || document.title;
    return '<div class="hd"><div class="t"><b>' + escT(tool) + '</b><span>' + escT(s.title) +
      (s.sub ? ' · ' + escT(plain(s.sub)) : '') +
      (/\d+\s*문항/.test(plain(s.sub || '')) ? '' : ' · ' + s.items.length + '문항') + '</span></div>' +
      (withWho ? '<div class="who">반 <span></span> 번호 <span></span> 이름 <span class="nm"></span></div>' : '') +
      '<div class="kind' + (ans ? ' ans' : '') + '">' + kindTxt + '</div></div>';
  }

  function build(o) {
    var s = o.set, items = s.items;
    var imgs = items.map(function (it) {
      if (!it.img) return Promise.resolve(null);
      if (!CFG.img) return Promise.resolve(String(it.img));
      return Promise.resolve().then(function () { return CFG.img(it); }).then(function (u) { return u || ''; }, function () { return ''; });
    });
    return Promise.all(imgs).then(function (src) {
      var parts = [];
      if (o.paper) {
        parts.push('<section class="part">' + head(o, '문제지', false, o.who) + '<div class="cols">' +
          items.map(function (it, i) {
            return '<div class="it"><div class="n">' + num(it, i) + '.</div><div class="b"><div class="q">' + (it.q || '') + '</div>' +
              figHTML(src[i], !!it.img) + optsHTML(it, false) + '</div></div>';
          }).join('') + '</div></section>');
      }
      if (o.table) {
        var rows = [], per = 10;
        for (var r = 0; r < items.length; r += per) {
          var th = '', td = '';
          for (var k = r; k < r + per; k++) {
            th += '<th>' + (k < items.length ? num(items[k], k) : '') + '</th>';
            td += '<td>' + (k < items.length ? ansText(items[k]) : '') + '</td>';
          }
          rows.push('<tr>' + th + '</tr><tr>' + td + '</tr>');
        }
        parts.push('<section class="part">' + head(o, '정답표', true, false) +
          '<table class="at">' + rows.join('') + '</table>' +
          '<div class="foot">문제 번호는 원본(교재) 번호 그대로입니다. 「문제·보기 순서 섞기」를 켜고 푼 화면과는 번호가 다릅니다.</div></section>');
      }
      if (o.expl) {
        parts.push('<section class="part">' + head(o, '정답·해설', true, false) + '<div class="cols">' +
          items.map(function (it, i) {
            return '<div class="it"><div class="n">' + num(it, i) + '.</div><div class="b"><div class="q">' + (it.q || '') + '</div>' +
              figHTML(src[i], !!it.img) + optsHTML(it, true) +
              '<div class="ex"><b class="ans">정답 ' + ansText(it) + '</b>' + (it.e || '') + '</div></div></div>';
          }).join('') + '</div></section>');
      }
      var kinds = [o.paper && '문제지', o.table && '정답표', o.expl && '해설'].filter(Boolean).join('+');
      var title = (CFG.tool || document.title) + ' ' + plain(s.title) + ' ' + kinds;
      var html = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>' + escT(title) + '</title><style>' +
        PRINT_CSS + (CFG.css || '') + '</style></head><body class="' + (o.two ? '' : 'big') + '">' + parts.join('') + '</body></html>';
      return printHTML(html, title);
    });
  }

  function printHTML(html, title) {
    return new Promise(function (resolve, reject) {
      var old = document.getElementById('pe-frame'); if (old) old.parentNode.removeChild(old);
      var fr = document.createElement('iframe');
      fr.id = 'pe-frame'; fr.setAttribute('aria-hidden', 'true'); fr.title = 'print';
      /* display:none 이면 크롬이 그리지 않아 빈 종이가 나온다 — 화면 밖에 실제 크기로 둔다 */
      fr.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;visibility:hidden';
      document.body.appendChild(fr);
      var d = fr.contentDocument;
      d.open(); d.write(html); d.close();
      /* 화면에서 늦게 채우는 그림(<img data-img|data-enc>, loading=lazy)도 인쇄 전에 채운다.
         화면 밖 iframe 이라 lazy 로 두면 끝내 안 불러온다 */
      [].slice.call(d.images).forEach(function (im) { im.loading = 'eager'; im.removeAttribute('onclick'); });
      var lazy = [].slice.call(d.querySelectorAll('img[data-img]:not([src]),img[data-enc]:not([src])'));
      Promise.all(lazy.map(function (im) {
        var nm = im.getAttribute('data-img') || im.getAttribute('data-enc');
        var drop = function () { var s = d.createElement('span'); s.className = 'miss'; s.textContent = '[그림 — 불러오지 못함]'; im.parentNode && im.parentNode.replaceChild(s, im); };
        if (!CFG.img) { im.src = nm; return null; }
        return Promise.resolve().then(function () { return CFG.img({ img: nm }); })
          .then(function (u) { if (u) im.src = u; else drop(); }, drop);
      })).then(function () { waitImgs(d, fr, title, resolve, reject); });
    });
  }

  function waitImgs(d, fr, title, resolve, reject) {
      var imgs = [].slice.call(d.images);
      var wait = imgs.map(function (im) {
        return im.complete ? Promise.resolve() : new Promise(function (ok) { im.onload = im.onerror = ok; setTimeout(ok, 8000); });
      });
      Promise.all(wait).then(function () {
        var w = fr.contentWindow, oldTitle = document.title;
        document.title = title;                        /* PDF 파일 이름 기본값 */
        var done = function () { document.title = oldTitle; };
        w.addEventListener('afterprint', done);
        try { w.focus(); w.print(); } catch (e) { done(); reject(e); return; }
        setTimeout(done, 1500);
        window.PrintExam.last = { title: title, frame: fr };
        resolve();
      });
  }

  window.PrintExam = {
    version: '2026-12-02',
    attach: function (cfg) { CFG = cfg || {}; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh(); },
    refresh: refresh,
    open: openDialog,
    last: null
  };
  /* 도구 본문이 이 파일보다 먼저 실행되면 window.PRINT_EXAM_CFG = {…} 로 설정만 두면 된다 */
  if (window.PRINT_EXAM_CFG) window.PrintExam.attach(window.PRINT_EXAM_CFG);
})();
