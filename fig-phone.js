/* 폰에서 수업 그림 크게 보기 — 글자가 작아지는 그림만 읽을 크기로 두고 그림만 옆으로 밀어 본다.

   붙이는 법: 따로 붙이지 않는다. 수업 이동 띠 lesson-nav.js 가 폰 폭(760px 이하)에서 불러온다.
   - 대상: 수업 화면(#slides·#worksheet·#assignment 가 있는 화면)의 SVG 그림 가운데
     폭이 200px 이상이고 가장 작은 글자가 화면에서 9px 보다 작은 것. 그 글자가 12px 쯤 되게 키운다(폭은 720px 까지).
   - 그림 위에 「↔ 그림을 옆으로 밀어 끝까지 보세요.」를 붙인다. 자리보다 넓을 때만.
   - 이미 옆으로 밀리는 상자 안에 있는 그림, 손가락으로 끌며 조작하는 그림(touch-action:none)은 건드리지 않는다.
   - 폭 760px 초과 화면과 인쇄(A4 학습지)는 그대로다.
   - 끄려면 그 그림이나 감싸개에 data-figphone="off", 화면 전체는 <html data-figphone="off">.
   - 수업 화면이 아닌 곳(과목 첫 화면의 배우기)에서 쓰려면 <html data-figphone="on"> 을 적고 이 파일을 직접 부른다. */
(function () {
  'use strict';
  if (window.FigPhone) return;
  var MIN = 9, GOAL = 12, CAP = 720, SMALL = 200;
  var mq = window.matchMedia('(max-width:760px)');
  var main = document.querySelector('main') || document.body;
  var flag = document.documentElement.getAttribute('data-figphone');
  if (flag === 'off' || (flag !== 'on' && !document.querySelector('#slides, #worksheet, #assignment'))) return;

  var css = document.createElement('style');
  css.id = 'figphone-style';
  css.textContent = '.fp-hint{display:none}' +
    '@media screen and (max-width:760px){' +
    '.fp-on{overflow-x:auto!important;overscroll-behavior-x:contain;padding-bottom:.3rem;min-width:0;max-width:100%;contain:inline-size}' +
    '.fp-on>svg{width:var(--fp-w)!important;min-width:0!important;max-width:none!important;height:auto!important;max-height:none!important}' +
    '.fp-hint.on{display:block!important;margin:.2rem 0!important;font-size:.85rem!important;font-weight:400!important;line-height:1.4;color:#4a5f68!important;text-align:left}}' +
    '@media print{.fp-hint{display:none!important}}';
  document.head.appendChild(css);

  /* 그림에서 가장 작은 글자가 화면에서 몇 px 인가(글자가 없으면 0) */
  function smallest(svg) {
    var min = 0;
    Array.prototype.forEach.call(svg.querySelectorAll('text'), function (t) {
      if (!t.textContent.trim()) return;
      var m = t.getScreenCTM();
      if (!m) return;
      var px = parseFloat(getComputedStyle(t).fontSize) * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
      if (px && (!min || px < min)) min = px;
    });
    return min;
  }
  function scrolledBy(el) {            // 이미 옆으로 밀리는 상자 안인가
    for (var p = el.parentElement; p && p !== main; p = p.parentElement) {
      if (p.scrollWidth > p.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(p).overflowX) &&
          el.getBoundingClientRect().width > p.clientWidth + 1) return true;
    }
    return false;
  }
  function clear(box) {                // 감싼 상자에서 그림이 빠졌거나 화면이 넓어졌을 때
    box.classList.remove('fp-on');
    if (box.fpHint) { box.fpHint.remove(); box.fpHint = null; }
  }
  function boxOf(svg) {                // 그림 하나만 든 감싸개면 그대로 쓰고, 아니면 그림만 새로 감싼다
    var p = svg.parentElement, d;
    if (p !== main && /^(FIGURE|DIV)$/.test(p.tagName) && p.children.length === 1 && !p.textContent.replace(svg.textContent, '').trim() &&
        getComputedStyle(p).display === 'block') return p;
    d = document.createElement('div');
    d.className = 'fp-wrap';
    svg.parentNode.insertBefore(d, svg);
    d.appendChild(svg);
    return d;
  }
  function one(svg) {
    if (svg.parentElement.closest('svg') || svg.closest('[data-figphone="off"],.lnav,.lbox,#bp,#fig-zoom') || !svg.viewBox || !svg.viewBox.baseVal || !svg.viewBox.baseVal.width) return;
    if (svg.parentElement.classList.contains('fp-on') && svg.parentElement.fpSvg === svg) return;
    var w = svg.getBoundingClientRect().width;
    if (w < SMALL || getComputedStyle(svg).touchAction === 'none' || scrolledBy(svg)) return;
    var px = smallest(svg);
    if (!px || px >= MIN) return;
    var want = Math.min(CAP, Math.round(w * GOAL / px));
    var box = boxOf(svg);
    if (want <= box.clientWidth + 1) return;
    box.style.setProperty('--fp-w', want + 'px');
    var room = box.clientWidth;
    box.classList.add('fp-on');
    if (box.clientWidth < Math.min(room, w) * .9) {          // 내용 폭에 맞춰 줄어드는 자리 — 여기서는 키우지 않는다
      box.classList.remove('fp-on');
      svg.setAttribute('data-figphone', 'off');
      return;
    }
    box.fpSvg = svg;
    if (!box.fpHint || !box.fpHint.isConnected) {
      var p = document.createElement('p');
      p.className = 'fp-hint on';
      p.textContent = '↔ 그림을 옆으로 밀어 끝까지 보세요.';
      box.parentNode.insertBefore(p, box);
      box.fpHint = p;
    }
  }
  function run() {
    Array.prototype.forEach.call(main.querySelectorAll('.fp-on'), function (b) {
      if (!b.fpSvg || b.fpSvg.parentElement !== b || b.children.length !== 1) clear(b);
    });
    if (!mq.matches) return;
    Array.prototype.forEach.call(main.querySelectorAll('svg'), one);
  }
  var timer = 0;
  function soon() { clearTimeout(timer); timer = setTimeout(run, 60); }

  new MutationObserver(function (list) {       // 장 넘김·다시 그리기 — 그림 속이 움직이는 것은 세지 않는다
    for (var i = 0; i < list.length; i++) {
      var t = list[i].target;
      if (!(t.closest && t.closest('svg'))) return soon();
    }
  }).observe(main, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'open']});
  var lastW = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW) return;   // 폰 주소창이 접히는 것은 세지 않는다
    lastW = window.innerWidth;
    Array.prototype.forEach.call(main.querySelectorAll('.fp-on'), clear);
    soon();
  });
  window.addEventListener('load', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  window.FigPhone = {run: run};
  run();
})();
