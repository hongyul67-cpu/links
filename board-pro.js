/* ══════════════════════════════════════════════════════════════
   board-pro.js — 수업 슬라이드 뷰어 (공용 · 표준 v2)

   ▸ 여기가 원본이다. 저장소로 복사하지 않는다.
     예전에는 저장소마다 사본을 뒀다가 board.js 가 7가지로 갈라졌다.
     이제 도구는 이 주소를 부르기만 한다. 고칠 일이 생기면 여기 하나만 고친다.

       <script src="lesson.js"></script>                                        ← 원고(저장소 것)
       <script src="https://hongyul67-cpu.github.io/links/board-pro.js"></script>  ← 화면(이 파일)
       BoardPro.open({ title:'…', sub:'…', menu:[ … ] });

     **도구 쪽에서 이 파일을 고치지 마세요.** 고쳐야 하면 links 저장소에서 고칩니다.

   ▸ 2026-12-08 밝은 칠판 — 흰 바탕 #f6f7fb · 흰 카드 · 통통한 단추(학습도구 페이지와 같은 색).
     슬라이드 안 그림은 페이지의 CSS 변수(--tx 등)를 그대로 쓰므로, 페이지도 밝아야 맞는다.
     도구 쪽에 `#bp,#bp-menu,.bp-ov{어두운 변수}` 한 줄을 두지 말 것(옛 어두운 칠판용 — 걷어 냄).
     판서 펜: 빨강 · 노랑(형광펜용) · 파랑 · 검정.

   ▸ 무엇이 붙어 있나
     펜 · 형광펜 · 지우개 · 선택(판서 끄기) · 색 4종 · 되돌리기 · 판서 지우기 ·
     크게 보기 · 빈칸 다 열기(A) · 타이머 · 번호 뽑기 · 가리개 · 전체화면 · 나가기.

   ▸ 크게 보기(🔍 · Z 키 · 그림 누르기)
     한 화면에 담느라 줄어든 글자와 그림을 **줄이기 전 크기로 따로 띄운다.**
     슬라이드는 건드리지 않는다 — 덮개만 올라왔다 내려간다.
     안에서 ➕ ➖ 로 85%~350% 까지 더 키울 수 있고, 넘치면 밀어서 본다.
     (수업 뒷자리에서 "글자가 안 보인다"는 말이 여기서 나왔다. 2026-09-21)

   ▸ menu 한 칸의 형식
     { icon:'📊', title:'개념 슬라이드', desc:'설명',
       run:{ kind:'lesson', deck:[슬라이드…] } }        ← 그림 설명→같이 복습하자→근거 보기
     { …, run:{ kind:'quiz', deck:[{q,o,a,e,img,src}…] } }  ← 문제 한 개씩 크게
     { …, run:{ kind:'blank' } }                        ← 빈 칠판(판서만)

   ▸ 슬라이드 한 장(lesson)
     { u:'단원명', t:'제목', svg:'<svg…>', img:'그림.png', fig:'키', cap:'그림설명',
       pts:['요점','{{빈칸}} 이 있는 요점'], ask:'발문',
       ansq:'퀴즈', anso:['보기'…], ansa:정답번호(0부터), anse:'해설' }
     review, reviewReason은 함께 짚을 질문과 근거다. 생략하면 기존 원고를 쓴다.
     assessment:{q,o,a,e,svg 또는 img}에 별도 적용 문항을 지정한다. a는 0부터 센다.
     그림을 직접 만들어야 하면 opts.fig(slide) 로 HTML 을 돌려주면 된다.

   ▸ 퀴즈 보기는 화면에서 섞는다 (2026-09-21)
     원고는 정답이 ②에 몰려 있었다(1,463문항 중 48%). 교실에서 금방 들킨다.
     원고는 그대로 두고 **보여 줄 때만** 섞는다. 같은 문항은 언제 열어도 같은 순서다(내용으로 정한 순서).
     해설·보기가 번호를 말하면(①·2번·위의 것 모두 …) 섞으면 틀리므로 원래 순서대로 둔다.
     특정 장을 섞지 않으려면 슬라이드에 keep:true.

   ▸ 요점 속 {{답}} 은 빈칸이다
     처음에는 글자가 가려져 있고, 그 자리를 눌러야 답이 드러난다.
     빈칸을 눌러도 슬라이드는 넘어가지 않는다.

   ▸ 넘기기는 [◀] [다음] [▶] 단추와 ← → 키만 쓴다.
     화면 아무 데나 눌러서 넘어가는 동작은 넣지 않는다 — 수업 중에 잘못 눌린다.
     (판서 중에는 화면 전체가 그리는 면이라 더더욱 그렇다.)

   ▸ 도구는 넷 중 하나만 켜진다 — 펜 · 형광펜 · 지우개 · 선택
     라디오처럼 고른다. 「선택」이 판서 끄기이고, 열었을 때의 처음 상태다.
     (v1 은 켜져 있는 펜을 한 번 더 눌러야 꺼지는 토글이었는데, 그 규칙을 아무도 몰랐다.)

   ▸ 판서 캔버스(#bp-pad)는 반드시 #bp 안, 도구바 바로 앞에 둔다 — 건드리지 말 것
     v1 은 이것을 document.body 에 붙였다. 그러면 캔버스(z 99040)가 #bp(z 99000)보다
     위에 깔려 **도구바를 통째로 덮는다.** 도구바에 z-index:99060 이 있어도 소용없다 —
     그 값은 #bp 안에서만 쓰이기 때문이다. 그래서 펜을 켜면 형광펜·지우개를 눌러도
     클릭을 캔버스가 먹어 아무것도 안 바뀌었다. 같은 상자 안에 두면 99060 > 99040 이 된다.

   ▸ [다음]은 그 슬라이드가 실제로 가진 단계만 연다
     그림 설명 → 구두 질문 → 근거. 형성평가는 단원 메뉴에서 따로 연다.

   ▸ 그림 높이는 뷰어가 막는다 (.bp-fig svg{max-height:38vh})
     도구 쪽에 따로 max-height 를 넣지 않아도 된다. 더 좁혀야 하면
     도구에서 `#bp .bp-fig svg{...}` 로 덮어쓰면 그쪽이 이긴다.

   ▸ 버튼 겹침
     도구바는 **한 줄**이다. 폭이 모자라면 #bp-tools 의 뒤쪽 버튼부터 「⋯」 안으로 들어간다.
     왼쪽 #bp-nav([✕ 나가기][◀][다음][▶])는 접히지 않는다 — 폭 390 에서도 나갈 길이 남는다.
     본체 페이지의 떠 있는 위젯(뒤로·기록초기화·계급배지·평가 기준)은 열려 있는 동안 가려 둔다.

   ▸ 🖨️ 인쇄 (2026-12-09) — 도구바(좁으면 ⋯ 안)와 단원 고르기 화면에 단추가 있다.
     범위(지금 장 · 단원 하나 · 전체 이어서) × 종류(학생용 활동지 · 교사용) × 한 쪽에 2장/1장.
     브라우저 인쇄 창을 연다 — 대상을 「PDF로 저장」으로 고르면 PDF 가 된다(print-exam.js 와 같은 방식).
       학생용 : {{빈칸}} 은 글자 없이 밑줄 칸만. 퀴즈는 문제·보기만, 정답·해설(anse)은 뺀다.
                그림 속 답 이름표(fig.js labels:false)는 화면처럼 ? 로 가린 채 둔다.
                그 장의 빈칸 답이 그림 글자·캡션에 그대로 있으면 그 글자를 ? 로 바꾼다(정답 유출 3원칙).
       교사용 : 빈칸에 답을 채우고, 그림 이름표도 보이고, 퀴즈 정답 표시와 해설까지 넣는다.
     교사용도 누구나 고를 수 있다(2026-12-09 사용자 결정) — 슬라이드 화면에서도 누르면 보이는 답이라서.
     인쇄물은 도구 페이지의 <style> 을 그대로 가져가므로 그림 색(CSS 변수)·도구 전용 꾸밈이 같다.
     본문 #bp-in 의 꾸밈(vh 크기)은 가져가지 않는다 — 종이에서는 mm 로 따로 잡는다.
   ══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';
  var relatedScript = new URL('slide-related.js', (document.currentScript && document.currentScript.src) || location.href).href;
  var relatedReady, initialMaterial = new URLSearchParams(location.search);
  var studentEntry = initialMaterial.has('bp-sheet');
  var wantsOrder = initialMaterial.get('bp-order') === '1', orderViewReady;
  function showEntryHint() {
    if ((!initialMaterial.has('bp-sheet') && !initialMaterial.has('bp-slide') && !wantsOrder) || document.getElementById('bp-entry-hint')) return;
    var hint = document.createElement('aside');
    hint.id = 'bp-entry-hint'; hint.setAttribute('role','status');
    hint.style.cssText = 'padding:10px 16px;background:#eaf2fc;color:#163859;font:16px/1.5 system-ui';
    hint.textContent = wantsOrder ? '교사용 수업 슬라이드를 열면 이 자료의 실제 장 순서가 표시됩니다. 잠긴 과목은 기존 수업 코드로 여세요.' : '과목의 수업 슬라이드를 열면 선택한 장으로 이동합니다. 잠금 화면이 있으면 기존 수업 코드로 먼저 여세요.';
    document.body.prepend(hint);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',showEntryHint,{once:true});
  else showEntryHint();

  // 수업 목차로 들어온 경우에도 과목 자체가 노출한 정상 수업 버튼을 사용한다.
  if (wantsOrder) {
    const tried = new WeakSet();
    let observer, timer, attempts = 0;
    function stopWatching() { clearTimeout(timer); if (observer) observer.disconnect(); }
    function enterNativeMenu() {
      if (!wantsOrder || attempts >= 4) {stopWatching();return;}
      const shown = el => el && !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
      const blockers = [...document.querySelectorAll('dialog[open],[aria-modal="true"],#lock,#lockScreen,#gateScreen')].filter(shown);
      const candidates = [...document.querySelectorAll('button,a,[role="button"],[onclick],[data-ch="slides"]')];
      const button = candidates.find(el=>{
        if (tried.has(el) || !shown(el) || el.closest('#bp,#bp-menu,#bp-sheet') || blockers.some(g=>!g.contains(el))) return false;
        const label = (el.querySelector('.tt,.dept-title') || el).textContent.trim();
        if (el.tagName==='A' && el.hasAttribute('href') && !/^#|^javascript:/i.test(el.getAttribute('href'))) return false;
        return el.matches('[data-ch="slides"],[data-a="slide"],[data-view="board"],#openBoard') ||
          (/수업\s*(?:용\s*)?슬라이드|교사용\s*슬라이드|강의\s*슬라이드|수업\s*전자칠판/.test(label) && !/형성평가/.test(label));
      });
      if(button){tried.add(button);attempts++;button.click();}
      if(!wantsOrder)stopWatching();
    }
    function schedule() {clearTimeout(timer);timer=setTimeout(enterNativeMenu,100);}
    function watch() {
      observer=new MutationObserver(schedule);
      observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','style','disabled']});
      schedule();
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
    addEventListener('pagehide',stopWatching,{once:true});
  }

  var CSS = [
    '#bp{position:fixed;inset:0;z-index:99000;display:flex;flex-direction:column;',
    '  background:#f6f7fb;color:#2b2f3a;font-family:"Malgun Gothic","맑은 고딕",system-ui,sans-serif;',
    '  line-height:1.5;-webkit-tap-highlight-color:transparent}',
    '#bp[hidden]{display:none!important}',
    '#bp-order-menu{cursor:pointer;background:#205663;color:white;border:0;border-radius:6px;font:700 16px/1.4 system-ui;padding:9px 18px}#bp #bp-order-head{cursor:pointer;flex-shrink:0;background:#e6f0f0;color:#1c474d;border:1px solid #91aeb0;border-radius:5px;font:600 clamp(12px,1.1vw,16px)/1.3 system-ui;padding:5px 8px}#bp-order-menu[hidden],#bp-order-head[hidden]{display:none!important}' +
    '#bp #bp-sheet-button,#bp-sheet button,#bp-sheet .sheet-link{padding:.55em .8em;border:1px solid #62769b;border-radius:6px;background:white;color:#1f4272;font:inherit;cursor:pointer}',
    '#bp-sheet-button{font-size:clamp(12px,1.2vw,18px)!important;flex-shrink:0}#bp-sheet-button[hidden]{display:none!important}',
    '#bp-sheet{width:min(50rem,94vw);max-height:90dvh;margin:auto;border:1px solid #61718a;border-radius:10px;padding:clamp(14px,3vw,28px);background:white;color:#202938;font:16px/1.55 system-ui,sans-serif;overflow:auto}',
    '#bp-sheet::backdrop{background:#172333a8}#bp-sheet h2,#bp-sheet h3{line-height:1.25;margin:.7em 0 .4em}#bp-sheet .sheet-nav{display:flex;align-items:center;flex-wrap:wrap;gap:8px}#bp-sheet .sheet-copy{margin:.45em 0}#bp-sheet .bp-fig{max-width:100%;overflow:auto}#bp-sheet svg,#bp-sheet img{max-width:100%;height:auto;max-height:37vh}#bp-sheet table{max-width:100%;border-collapse:collapse}#bp-sheet textarea{display:block;width:100%;min-height:4em;font:inherit}#bp-sheet label{display:block;margin:.7em 0}#bp-sheet summary{cursor:pointer}#bp-sheet .sheet-caption{color:#495666}#bp .sheet-printed{min-height:12mm;border-bottom:1px solid #777;white-space:pre-wrap;overflow-wrap:anywhere}',
    '#bp *{box-sizing:border-box}',
    '#bp button{font-family:inherit;cursor:pointer;border:none;color:inherit}',

    /* ── 머리 ── */
    '#bp-head{display:flex;align-items:center;gap:14px;padding:9px 18px;border-bottom:2px solid #e8ebf2;',
    '  background:#fff;flex-shrink:0}',
    '#bp-u{font-size:clamp(11px,1vw,16px);color:#3361e0;font-weight:800}',
    '#bp-t{font-size:clamp(17px,2.1vw,34px);font-weight:900;letter-spacing:-.5px;line-height:1.2}',
    '#bp-i{font-size:clamp(12px,1.1vw,20px);color:#5f667a;font-weight:800;white-space:nowrap}',

    /* ── 본문 ── */
    '#bp-body{flex:1;position:relative;overflow-y:auto;overflow-x:hidden;',
    '  padding:min(2vh,18px) min(2.4vw,30px) min(2vh,18px)}',
    '#bp-in{min-height:100%;display:flex;flex-direction:column;gap:min(1.6vh,15px)}',
    '.bp-fig{background:#fff;border:2px solid #e8ebf2;border-radius:18px;padding:10px 13px;',
    '  display:flex;align-items:center;justify-content:center;min-height:0;flex:1 1 auto;overflow:auto}',
    /* 그림 높이 — vh 로 못 박는다.
       max-height:100% 는 듣지 않는다: 부모(.bp-fig)가 flex 로 늘었다 줄었다 해서
       백분율의 기준이 잡히지 않기 때문이다. 그래서 세로로 긴 SVG 가 700px 까지
       자라 슬라이드를 넘겼고, 도구마다 26~38vh 짜리 땜빵 CSS 를 따로 넣고 있었다.
       (도구 쪽에 더 좁은 값이 있으면 #bp 가 붙어 더 셈이 강하므로 그대로 이긴다.) */
    '.bp-fig svg{max-height:38vh;width:100%;height:auto}',
    '.bp-fig img{max-width:100%;max-height:38vh;object-fit:contain}',
    /* 그림을 <div> 로 한 겹 감싸 넘기는 도구가 많다. 그 div 는 flex 항목이라
       가만두면 쭈그러들고, 안의 SVG 가 기본폭 300px 로 나온다(교실 화면에서 손톱만 하다). */
    '.bp-fig > div{width:100%;min-width:0}',
    '.bp-cap{text-align:center;color:#5f667a;font-size:clamp(12px,1.1vw,19px);flex-shrink:0}',
    '.bp-pts{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:min(1vh,10px);flex-shrink:0}',
    '.bp-pts li{font-size:clamp(14px,1.4vw,27px);line-height:1.5;background:#fff;border:2px solid #e8ebf2;',
    '  border-left:6px solid #4a7dff;border-radius:14px;padding:min(1.2vh,12px) 16px}',
    '.bp-pts b{color:#3361e0}',
    '.bp-ask{background:#fff7e0;border:2px solid #f6dc8f;border-left:6px solid #ffb020;border-radius:16px;',
    '  padding:min(1.5vh,16px) 19px;font-size:clamp(16px,1.6vw,31px);line-height:1.45;color:#5a4300;',
    '  font-weight:800;flex-shrink:0}',
    '.bp-q{font-size:clamp(17px,1.7vw,33px);font-weight:800;line-height:1.45;flex-shrink:0}',
    '.bp-opts{display:grid;grid-template-columns:1fr 1fr;gap:min(1.3vh,12px);flex-shrink:0}',
    '.bp-opt{text-align:left;background:#fff;border:2px solid #e8ebf2;border-radius:16px;box-shadow:0 4px 0 #e8ebf2;color:#2b2f3a;',
    '  padding:min(1.6vh,16px) 17px;font-size:clamp(14px,1.35vw,27px);line-height:1.4;min-height:56px;',
    '  display:flex;align-items:center;gap:11px}',
    '.bp-opt .n{width:1.9em;height:1.9em;flex-shrink:0;border-radius:50%;background:#f3f5fa;border:2px solid #e8ebf2;',
    '  display:flex;align-items:center;justify-content:center;font-weight:900;color:#5f667a;font-size:.9em}',
    '.bp-opt.ok{background:#e6f7ec;border-color:#2c9a3f;color:#14532d;box-shadow:0 4px 0 #2c9a3f}',
    '.bp-opt.ok .n{background:#2c9a3f;color:#fff;border-color:#2c9a3f}',
    '.bp-opt.dim{opacity:.38}',
    '.bp-exp{background:#f3f5fa;border:2px solid #e8ebf2;border-left:6px solid #4a7dff;border-radius:14px;',
    '  padding:min(1.4vh,14px) 18px;font-size:clamp(13px,1.2vw,24px);line-height:1.6;color:#2b2f3a;',
    '  flex-shrink:0;overflow-y:auto;max-height:26vh}',
    '.bp-exp b{color:#3361e0}',
    '.bp-veil{display:none!important}',
    /* 발문·퀴즈까지 열리면 아래가 길어진다 → 그림과 요점을 줄여 한 화면에 담는다
       (수업 중 스크롤은 흐름을 끊으므로 넘치지 않는 것이 중요하다) */
    '#bp-in.compact .bp-fig{flex:0 1 auto;max-height:34vh}',
    '#bp-in.compact .bp-fig svg{max-height:32vh}',
    '#bp-in.compact .bp-fig img{max-height:32vh}',
    '#bp-in.compact .bp-cap{display:none}',
    '#bp-in.compact .bp-pts li{font-size:clamp(12px,.98vw,18px);padding:min(.65vh,7px) 13px;line-height:1.42}',
    '#bp-in.compact .bp-ask{font-size:clamp(13px,1.25vw,24px);padding:min(1vh,11px) 15px}',
    '#bp-in.compact .bp-q{font-size:clamp(14px,1.4vw,27px)}',
    '#bp-in.compact .bp-opt{min-height:48px;padding:min(1.1vh,12px) 14px;font-size:clamp(12.5px,1.15vw,23px)}',
    '#bp-in.compact .bp-exp{font-size:clamp(12px,1.05vw,21px);padding:min(1vh,11px) 15px;max-height:20vh}',
    /* compact 로도 모자랄 때 한 번 더 조인다 (render 가 재 보고 붙인다) */
    '#bp-in.tight{gap:min(1vh,9px)}',
    '#bp-in.tight .bp-fig{flex:0 1 auto;max-height:26vh}',
    '#bp-in.tight .bp-fig svg{max-height:24vh}',
    '#bp-in.tight .bp-fig img{max-height:24vh}',
    '#bp-in.tight .bp-cap{display:none}',
    '#bp-in.tight .bp-pts{gap:5px}',
    '#bp-in.tight .bp-pts li{font-size:clamp(11px,.86vw,16px);padding:4px 11px;line-height:1.33}',
    '#bp-in.tight .bp-ask{font-size:clamp(12px,1.02vw,20px);padding:5px 13px}',
    '#bp-in.tight .bp-q{font-size:clamp(12.5px,1.12vw,22px)}',
    '#bp-in.tight .bp-opts{gap:6px}',
    '#bp-in.tight .bp-opt{min-height:38px;padding:5px 12px;font-size:clamp(11.5px,.96vw,19px)}',
    '#bp-in.tight .bp-exp{font-size:clamp(11px,.9vw,18px);padding:5px 13px;max-height:16vh}',
    /* tight 로도 모자랄 때만 쓰는 마지막 단계. 여기서야 그림을 크게 줄인다 —
       그 전까지는 글자가 먼저 양보한다(그림이 설명의 대상이라 제일 늦게 줄여야 한다). */
    '#bp-in.tighter{gap:min(.7vh,7px)}',
    '#bp-in.tighter .bp-fig{flex:0 1 auto;max-height:17vh;padding:6px 9px}',
    '#bp-in.tighter .bp-fig svg{max-height:16vh}',
    '#bp-in.tighter .bp-fig img{max-height:16vh}',
    '#bp-in.tighter .bp-pts{gap:4px}',
    '#bp-in.tighter .bp-pts li{font-size:clamp(10.5px,.8vw,15px);padding:3px 10px;line-height:1.3}',
    '#bp-in.tighter .bp-ask{font-size:clamp(11px,.94vw,18px);padding:4px 11px}',
    '#bp-in.tighter .bp-q{font-size:clamp(11.5px,1.02vw,20px)}',
    '#bp-in.tighter .bp-opts{gap:5px}',
    '#bp-in.tighter .bp-opt{min-height:32px;padding:4px 10px;font-size:clamp(10.5px,.88vw,17px)}',
    '#bp-in.tighter .bp-exp{font-size:clamp(10.5px,.84vw,16px);padding:4px 11px;max-height:14vh}',

    /* {{답}} 빈칸 — 누르기 전에는 글자가 안 보인다 */
    '.bp-bl{display:inline-block;min-width:3.4em;padding:0 .35em;margin:0 .12em;border-radius:6px;',
    '  background:#dfe7ff;border-bottom:2px solid #4a7dff;color:transparent;cursor:pointer;',
    '  font-weight:800;user-select:none}',
    '.bp-bl[role="button"]{min-height:1.15em;vertical-align:baseline}.bp-bl:not(.on)>.bp-answer{display:none!important}',
    '.bp-find-label{font-weight:750;color:#213e6c;margin:.25em 0 0;font-size:clamp(13px,1vw,18px)}',
    '#bp-sheet .ps-bl{min-height:1.2em;vertical-align:text-bottom;cursor:text}',
    '.bp-bl:focus{outline:2px solid #4a7dff;outline-offset:1px}',
    '.bp-bl.on{background:rgba(74,125,255,.12);color:#1f4fd6;border-bottom-color:#4a7dff;cursor:default}',

    /* ── 판서 ── */
    '#bp-pad{position:fixed;inset:0;z-index:99040;touch-action:none}',
    '#bp-pad.off{pointer-events:none}',
    '#bp-curtain{position:fixed;left:0;right:0;top:0;height:50%;z-index:99050;background:#e9edf6;',
    '  border-bottom:4px solid #4a7dff;display:none}',
    '#bp-curtain.on{display:block}',

    /* ── 도구바 : 언제나 한 줄. 넘치면 뒤쪽부터 ⋯ 안으로 ── */
    /* 화면에 고정(position:fixed)하면 본문이 이 막대 밑으로 흘러 지나간다 —
       요점 속 빈칸이 도구 단추와 포개져 버린다(폭이 좁을수록 심하다).
       층의 마지막 칸으로 두면 본문은 제 상자 안에서만 구르므로 그럴 일이 없다. */
    '#bp-bar{flex:0 0 auto;z-index:99060;display:flex;gap:7px;align-items:center;',
    '  padding:9px 12px calc(9px + env(safe-area-inset-bottom));background:rgba(255,255,255,.97);',
    '  border-top:2px solid #e8ebf2;flex-wrap:nowrap;overflow:hidden}',
    '#bp-bar[hidden]{display:none!important}',
    '#bp-bar button{min-height:52px;min-width:52px;border-radius:14px;background:#fff;border:2px solid #e8ebf2;box-shadow:0 3px 0 #e8ebf2;color:#2b2f3a;',
    '  font-size:clamp(13px,1vw,17px);font-weight:800;padding:0 13px;flex-shrink:0}',
    '#bp-bar button.on{background:#4a7dff;border-color:#4a7dff;color:#fff;box-shadow:0 3px 0 #3361e0}',
    /* 단추 밑에 붙는 짧은 이름 — 「🗑 이게 뭐예요?」 소리가 나와서 붙였다(2026-09-08).
       그림만 있으면 처음 여는 선생님이 무엇인지 알 수가 없다.
       칸이 좁아지면 어차피 「⋯」 안으로 들어가고, 그 안에서도 이름이 함께 보인다. */
    '#bp-bar button i,#bp-pop button i{display:block;font-style:normal;font-weight:700;',
    '  font-size:9.5px;line-height:1.1;margin-top:2px;letter-spacing:-.3px;opacity:.72;',
    '  white-space:nowrap}',
    '#bp-bar button.on i,#bp-pop button.on i{opacity:.95}',
    '#bp-bar #bp-nav button i{display:none}',
    '#bp-bar button.big{flex:0 0 auto;min-width:96px;max-width:min(46vw,230px);',
    '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;',
    '  background:#4a7dff;border:0;color:#fff;box-shadow:0 4px 0 #3361e0}',
    '#bp-bar button:disabled{opacity:.42;filter:grayscale(.6);cursor:default}',
    /* 나가기 — 다른 단추와 색이 달라야 급할 때 눈에 띈다 */
    '#bp-exit{background:#fff0f2;border-color:#ffc9d0;color:#d6334a;box-shadow:0 3px 0 #ffc9d0}',
    '#bp-exit:hover{background:#ffe3e7}',
    '#bp-nav{display:flex;gap:7px;align-items:center;flex:0 0 auto;width:max-content}',
    /* width:max-content 를 준 이유 — flex-shrink:0 만으로는 이 칸이 제 내용보다
       좁게 잡히는 일이 있었다. 그러면 안의 [◀][다음][▶] 가 칸 밖으로 삐져나와
       옆의 도구 단추와 포개지고, bar 는 넘치지 않은 것으로 보여 ⋯ 로 옮기지도 않는다. */
    '#bp-tools{display:flex;gap:7px;align-items:center;flex:0 0 auto;width:max-content;margin-left:auto}',
    /* 어느 칸도 줄어들면 안 된다. 줄어들면 그 안의 단추들이 상자 밖으로
       삐져나와 옆 칸과 포개지고, 넘친 폭도 잘못 재게 된다.
       모두 제 크기를 지키게 두고, 넘치는 것은 bar 가 잘라 낸다(overflow:hidden).
       그 상태에서 bar.scrollWidth 가 진짜 필요한 폭이 된다. */
    '#bp-bar > *{flex-shrink:0}',
    '.bp-sw{width:40px!important;min-width:40px!important;height:40px;min-height:40px!important;',
    '  border-radius:50%!important;padding:0!important;border:3px solid #fff!important;box-shadow:0 0 0 2px #cfd5e2}',
    '.bp-sw.on{box-shadow:0 0 0 4px #4a7dff!important}',
    '#bp-more{flex:0 0 auto}',
    '#bp-pop{position:fixed;right:12px;bottom:calc(74px + env(safe-area-inset-bottom));z-index:99070;',
    '  background:#fff;border:2px solid #e8ebf2;border-radius:18px;padding:10px;display:none;',
    '  gap:7px;flex-wrap:wrap;max-width:min(420px,92vw);box-shadow:0 14px 40px rgba(43,47,58,.18)}',
    '#bp-pop.on{display:flex}',
    '#bp-pop button{min-height:52px;min-width:52px;border-radius:14px;background:#f3f5fa;border:2px solid #e8ebf2;',
    '  font-size:14px;font-weight:800;padding:0 13px;color:#2b2f3a;cursor:pointer;font-family:inherit}',
    '#bp-pop button.on{background:#4a7dff;border-color:#4a7dff;color:#fff}',

    /* ── 덮개(타이머·뽑기) ── */
    '.bp-ov{position:fixed;inset:0;z-index:99080;background:rgba(246,247,251,.97);display:none;',
    '  flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:20px;color:#2b2f3a}',
    '.bp-ov.on{display:flex}',
    '#bp-tnum{font-size:min(30vw,260px);font-weight:900;letter-spacing:-.04em;font-variant-numeric:tabular-nums;line-height:1}',
    '#bp-pnum{font-size:min(34vw,300px);font-weight:900;line-height:1;color:#ff9f1a;text-shadow:0 6px 0 #ffe2b3}',
    '.bp-ov .sub{font-size:clamp(15px,1.8vw,30px);color:#5f667a;font-weight:800;text-align:center}',
    '.bp-ov .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}',
    '.bp-ov button{min-height:56px;padding:0 22px;border-radius:16px;background:#fff;border:2px solid #e8ebf2;box-shadow:0 4px 0 #e8ebf2;',
    '  font-size:clamp(13px,1.1vw,20px);font-weight:800;color:#2b2f3a;cursor:pointer;font-family:inherit}',

    /* ── 크게 보기 ──
       fitBody() 는 한 장을 한 화면에 담으려고 글자부터 줄인다(compact→tight→tighter).
       그러다 보면 단계를 다 열은 장은 교실 뒷자리에서 읽힐 크기가 아니게 된다.
       이 덤개는 지금 보이는 내용을 그대로 복사해 줄이기 전 크기로 다시 보여 준다.
       슬라이드 자체는 그대로다 — 닫으면 보던 자리로 돌아온다. */
    '#bp-in .bp-fig{cursor:zoom-in;position:relative}',
    '#bp-in .bp-fig::after{content:"🔍 크게";position:absolute;right:7px;top:6px;',
    '  font-size:11px;font-weight:800;color:#3361e0;background:rgba(255,255,255,.92);',
    '  border:1px solid #e8ebf2;border-radius:8px;padding:2px 7px;pointer-events:none}',
    'body.bp-ink #bp-in .bp-fig{cursor:default}',
    'body.bp-ink #bp-in .bp-fig::after{display:none}',
    '#bp-ovz{align-items:stretch;justify-content:flex-start;gap:0;padding:0;background:rgba(246,247,251,.99)}',
    '#bp-ovz .zhead{display:flex;align-items:center;gap:8px;padding:9px 13px;flex-shrink:0;',
    '  background:#fff;border-bottom:2px solid #e8ebf2}',
    '#bp-ovz .zttl{flex:1;min-width:0;font-size:clamp(13px,1.3vw,23px);font-weight:900;',
    '  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#bp-ovz .zpct{min-width:62px;text-align:center;font-weight:900;color:#5f667a;',
    '  font-size:clamp(12px,1vw,16px);font-variant-numeric:tabular-nums}',
    '#bp-ovz button{min-height:48px;min-width:48px;padding:0 14px;font-size:clamp(13px,1vw,17px)}',
    '#bp-ovz button:disabled{opacity:.42;cursor:default}',
    /* 밀어서 보는 칸 — 크게 키우면 넘치니 가로·세로 둘 다 굴러야 한다 */
    '#bp-zwrap{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;outline:none;cursor:grab;',
    '  padding:min(2.2vh,18px) min(2.4vw,26px) 30px}',
    /* --bpz 를 높이면 글자는 em 으로, 그림은 폭으로 함께 커진다 */
    '#bp-zin{--bpz:1;display:flex;flex-direction:column;gap:calc(.6em * var(--bpz));',
    '  font-size:calc(clamp(15px,1.5vw,27px) * var(--bpz));line-height:1.55}',
    /* justify-content 를 왼쪽으로 돌려놓는다 — 가운데 정렬(.bp-fig 의 기본값)인 채로
       그림을 키우면 왼쪽으로도 똑같이 삐져나가는데, 그쪽은 굴려서 닿을 수가 없다.
       (200% 에서 그림 왼쪽 194px 이 화면 밖으로 잘려 안 보였다.) */
    '#bp-zin .bp-fig{flex:0 0 auto;max-height:none;overflow:visible;',
    '  align-items:flex-start;justify-content:flex-start}',
    '#bp-zin .bp-fig > *{flex-shrink:0}',
    '#bp-zin .bp-fig svg{max-height:none;width:calc(100% * var(--bpz));height:auto}',
    '#bp-zin .bp-fig img{max-height:none;max-width:none;width:calc(100% * var(--bpz));height:auto}',
    /* 그림을 <div> 로 감싼 도구가 많다 — 안의 svg 가 이미 배율을 먹었으므로 이 칸은 100% 로 둔다 */
    '#bp-zin .bp-fig > div{width:100%;min-width:0}',
    '#bp-zin .bp-cap{font-size:.78em;flex-shrink:0}',
    '#bp-zin .bp-pts{gap:calc(.42em * var(--bpz));flex-shrink:0}',
    '#bp-zin .bp-pts li{font-size:1em;line-height:1.55;padding:.5em .72em}',
    '#bp-zin .bp-ask{font-size:1.06em;padding:.55em .75em}',
    '#bp-zin .bp-q{font-size:1.1em}',
    '#bp-zin .bp-opt{font-size:.95em;min-height:0;padding:.5em .65em}',
    '#bp-zin .bp-exp{font-size:.9em;max-height:none;padding:.6em .8em}',
    '@media (max-width:640px){#bp-zin .bp-opts{grid-template-columns:1fr}}',

    /* ── 메뉴 ── (#bp-menu·.bp-ov 는 #bp 밖 body 에 붙으므로 글자색을 직접 준다 —
       페이지가 밝은 테마가 되면 body 의 어두운 글자색을 물려받아 안 보였다, 2026-12-08) */
    '#bp-menu{position:fixed;inset:0;z-index:99090;overflow-y:auto;padding:26px 20px 40px;',
    '  background:radial-gradient(1200px 700px at 60% -10%,#e6edff,#f6f7fb 62%);',
    '  display:none;flex-direction:column;align-items:center;gap:15px;color:#2b2f3a}',
    '#bp-menu.on{display:flex}',
    '#bp-menu h1{font-size:clamp(21px,2.8vw,44px);font-weight:900;margin:0;letter-spacing:-1px;text-align:center}',
    '#bp-menu p{color:#5f667a;font-size:clamp(13px,1.1vw,19px);margin:0;text-align:center;line-height:1.6;max-width:820px}',
    '#bp-grid{display:flex;gap:13px;flex-wrap:wrap;justify-content:center;margin-top:4px;max-width:1100px}',
    '.bp-card{width:min(310px,88vw);background:#fff;border:2px solid #e8ebf2;box-shadow:0 5px 0 #e8ebf2;',
    '  border-radius:22px;padding:17px 19px;text-align:left;color:#2b2f3a;font:inherit;cursor:pointer}',
    '.bp-card:hover{border-color:#4a7dff;box-shadow:0 5px 0 #4a7dff}',
    '.bp-card.wide{width:min(470px,92vw)}',
    '.bp-card .ic{font-size:34px}',
    '.bp-card .tt{font-size:clamp(15px,1.35vw,22px);font-weight:900;margin-top:7px}',
    '.bp-card .ds{font-size:clamp(12px,1vw,16px);color:#5f667a;margin-top:6px;line-height:1.5}',
    '#bp-close,#bp-mprint{margin-top:6px;background:#fff;border:2px solid #e8ebf2;border-radius:16px;box-shadow:0 4px 0 #e8ebf2;',
    '  padding:13px 24px;font-size:15px;font-weight:800;color:#2b2f3a;cursor:pointer;font-family:inherit}',
    '#bp-mrow{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}',
    '#bp-mprint[hidden]{display:none}',

    /* ── 🖨️ 인쇄 고르기 창 ── (#bp 밖 body 에 붙으므로 글자색을 직접 준다) */
    '#bp-pd{position:fixed;inset:0;z-index:99100;background:rgba(43,47,58,.45);display:flex;',
    '  align-items:center;justify-content:center;padding:14px;color:#2b2f3a;',
    '  font-family:"Malgun Gothic","맑은 고딕",system-ui,sans-serif}',
    '#bp-pd .dlg{background:#fff;border-radius:18px;max-width:480px;width:100%;max-height:92vh;overflow:auto;',
    '  padding:18px 20px 14px;font-size:14px;line-height:1.55;box-shadow:0 14px 44px rgba(43,47,58,.3)}',
    '#bp-pd h3{margin:0 0 10px;font-size:18px;font-weight:900}',
    '#bp-pd .k{font-weight:800;margin:12px 0 4px;font-size:13px;color:#3a4a5e}',
    '#bp-pd label{display:flex;align-items:flex-start;gap:8px;margin:5px 0;cursor:pointer}',
    '#bp-pd label input{margin-top:4px;flex-shrink:0}',
    '#bp-pd label small{display:block;color:#5f667a;font-size:12px}',
    '#bp-pd select{width:100%;padding:9px;border-radius:10px;border:2px solid #e8ebf2;font:inherit;background:#fff;color:#2b2f3a}',
    '#bp-pd .note{font-size:12.5px;color:#5f667a;background:#f3f5fa;border:0;border-radius:10px;padding:8px 11px;margin:12px 0 0;box-shadow:none}',
    '#bp-pd .msg{font-size:12.5px;color:#d6334a;min-height:1em;margin-top:6px}',
    '#bp-pd .row{display:flex;gap:8px;justify-content:flex-end;margin:12px 0 0;padding:0;background:none;border:0;box-shadow:none}',
    '#bp-pd .row button{min-height:46px;padding:0 16px;border-radius:12px;border:2px solid #e8ebf2;background:#fff;',
    '  color:#2b2f3a;font:inherit;font-weight:800;cursor:pointer}',
    '#bp-pd .row button.go{background:#4a7dff;border-color:#4a7dff;color:#fff}',
    '#bp-pd .row button:disabled{opacity:.5;cursor:default}',

    'body.bp-open{overflow:hidden}',
    /* 열려 있는 동안 본체의 떠 있는 위젯을 가린다.
       display:none 으로 지우면 backbar.js 가 「기록 초기화」 높이를 0 으로 재서
       자리를 잃으므로 visibility 로 가린다.
       #rb-btn(📋 평가 기준)은 collector.js 가 z-index 를 21억으로 주기 때문에
       여기서 가리지 않으면 슬라이드 위에 그대로 떠 있다.
       .cm-launch(수업모드)는 이제 안 쓰지만, 남아 있는 도구를 위해 규칙은 둔다.
       🔇 소리(#fxSnd)는 일부러 안 가린다 — 수업 중에 끌 일이 있다. */
    'body.bp-open #bb-btn,',
    'body.bp-open .tr-btn,',
    'body.bp-open .cm-launch,',
    'body.bp-open #rb-btn,',
    'body.bp-open #rk-badge{visibility:hidden!important;pointer-events:none!important}',

    '@media (max-width:640px){',
    '  #bp-bar{gap:5px;padding:7px 9px calc(7px + env(safe-area-inset-bottom))}',
    '  #bp-bar button{min-height:44px;min-width:44px;padding:0 9px;font-size:13px}',
    /* 좁은 폭에서는 #bp-nav 도 줄어들 수 있어야 한다.
       줄어드는 몫은 [다음] 단추 하나가 받는다(overflow:hidden + 말줄임이 걸려 있다).
       나머지 단추는 flex-shrink:0 이라 제 크기를 지키므로 칸 밖으로 삐져나오지 않는다.
       이걸 안 하면 [다음] 글자가 「💭 발문」처럼 길어질 때 폭이 모자라
       [▶] 가 오른쪽 [⋯] 를 11px 파고들었다. */
    '  #bp-nav{width:auto;flex:1 1 auto;min-width:0}',
    '  #bp-bar button.big{flex:1 1 auto;min-width:56px;max-width:none}',
    '  .bp-opts{grid-template-columns:1fr}',
    '  #bp-head{padding:7px 12px}',
    /* 폰 폭에서는 보기 4개가 한 줄씩 쌓여 세로가 길어진다.
       다 연 상태(compact)에서 한 화면에 담기도록 더 조인다. */
    '  #bp-in{gap:7px}',
    '  #bp-in.compact .bp-fig{max-height:22vh;padding:6px 8px}',
    '  #bp-in.compact .bp-fig svg{max-height:20vh}',
    '  #bp-in.compact .bp-fig img{max-height:20vh}',
    '  #bp-in.compact .bp-pts{gap:5px}',
    '  #bp-in.compact .bp-pts li{font-size:11.5px;padding:4px 9px;line-height:1.34}',
    '  #bp-in.compact .bp-ask{font-size:12px;padding:5px 10px}',
    '  #bp-in.compact .bp-q{font-size:13px}',
    '  #bp-in.compact .bp-opts{gap:5px}',
    '  #bp-in.compact .bp-opt{min-height:34px;padding:4px 9px;font-size:12px}',
    '  #bp-in.compact .bp-exp{font-size:11.5px;padding:5px 10px;max-height:13vh}',
    '}'
  ].join('\n');

  /* 도구바 — #bp 안의 마지막 칸으로 들어간다(본문이 밑으로 지나가지 않도록) */
  var BAR_HTML =
    '<div id="bp-bar" hidden>' +
      '<div id="bp-nav">' +
        '<button type="button" id="bp-exit" data-a="exit" title="수업 슬라이드 닫고 도구로 돌아가기">✕ 나가기</button>' +
        '<button type="button" data-a="prev" title="이전 (←)">◀</button>' +
        '<button type="button" class="big" data-a="step">다음</button>' +
        '<button type="button" data-a="next" title="다음 (→)">▶</button>' +
      '</div>' +
      '<div id="bp-tools">' +
        '<button type="button" data-a="zoom" title="크게 보기 (Z)">🔍<i>크게 보기</i></button>' +
        '<button type="button" data-a="openall" title="이 장 요점의 빈칸을 모두 열기 (A)">👁<i>빈칸 다 열기</i></button>' +
        '<button type="button" id="bp-sel"  data-a="sel"  class="on" title="선택 — 판서 끄기 (Esc)">🖱️<i>선택</i></button>' +
        '<button type="button" id="bp-pen"  data-a="pen"  title="펜 (P)">✏️<i>펜</i></button>' +
        '<button type="button" id="bp-hi"   data-a="hi"   title="형광펜">🖍️<i>형광펜</i></button>' +
        '<button type="button" id="bp-er"   data-a="er"   title="지우개">🧽<i>지우개</i></button>' +
        '<button type="button" class="bp-sw on" data-c="#ff4d4f" style="background:#ff4d4f" title="빨강"></button>' +
        '<button type="button" class="bp-sw"    data-c="#ffd166" style="background:#ffd166" title="노랑"></button>' +
        '<button type="button" class="bp-sw"    data-c="#2f6bff" style="background:#2f6bff" title="파랑"></button>' +
        '<button type="button" class="bp-sw"    data-c="#2b2f3a" style="background:#2b2f3a" title="검정"></button>' +
        '<button type="button" data-a="undo" title="되돌리기">↩<i>되돌리기</i></button>' +
        '<button type="button" data-a="clr"  title="판서 지우기 (C)">🗑<i>판서 지움</i></button>' +
        '<button type="button" data-a="timer"   title="타이머">⏱<i>타이머</i></button>' +
        '<button type="button" data-a="pick"    title="번호 뽑기">🎲<i>번호 뽑기</i></button>' +
        '<button type="button" id="bp-cur" data-a="curtain" title="가리개">🪟<i>가리개</i></button>' +
        '<button type="button" data-a="full"    title="전체화면 (F)">⛶<i>전체화면</i></button>' +
        '<button type="button" data-a="print"   title="인쇄 · PDF (학생용 활동지 / 교사용)">🖨️<i>인쇄</i></button>' +
        '<button type="button" data-a="home"    title="처음으로">🏠<i>처음으로</i></button>' +
      '</div>' +
      '<button type="button" id="bp-more" data-a="more" title="더보기" hidden>⋯</button>' +
    '</div>';

  /* ═════════ 상태 ═════════ */
  var opts = null, root = null, pad = null, ctx = null;
  var strokes = [], curStroke = null, tool = 'none', color = '#ff4d4f';
  var mode = 'lesson', deck = [], i = 0, step = 0, curK = -1;   /* curK = 지금 연 메뉴 칸 번호 */
  /* 슬라이드마다 판서를 따로 담아 둔다.
     다음 장으로 넘기면 화면은 깨끗해지고, 그 장으로 돌아오면 쓴 것이 다시 나온다.
     지워 버리면 앞 장을 다시 설명할 때 판서를 처음부터 해야 해서 이렇게 한다.
     단계(그림 설명→같이 복습하자→근거 보기)를 넘기는 것은 같은 장이므로 판서가 그대로 남는다. */
  var inkBySlide = {}, responses = {};
  function keepInk(k) { inkBySlide[k] = strokes; }   /* 떠나는 장의 번호로 담는다 */
  function loadInk() { strokes = inkBySlide[i] || []; redraw(); }
  var built = false;

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
    });
  }

  /* 요점 한 줄의 {{답}} 을 눌러야 보이는 빈칸으로 바꾼다.
     원고에 태그(<b> 등)가 들어 있으므로 줄 전체를 esc 하지 않는다 —
     빈칸 안의 글자만 esc 한다. */
  function blanks(p) {
    return String(p == null ? '' : p).replace(/\{\{([\s\S]+?)\}\}/g, function (_, a) {
      return '<span class="bp-bl" tabindex="0" role="button" aria-expanded="false" aria-label="빈칸 답 보기" title="눌러서 답 보기"><span class="bp-answer">' + esc(a) + '</span></span>';
    });
  }

  function revealBlank(blank) {
    blank.classList.add('on');
    blank.setAttribute('aria-expanded','true');
    blank.setAttribute('aria-label',plainOf(blank.innerHTML));
  }

  // 원고의 {{답}}만 찾기 문제로 쓴다. 일반 굵은 글씨와 그림 속 설명은 그대로 둔다.
  function learningPoints(s, sourceDeck) {
    const points=s.pts || [];
    const marked=p=>/\{\{[\s\S]+?\}\}/.test(p);
    const practice=points.filter(marked);
    const explanation=points.filter(p=>!marked(p));
    // 3D 이론 등에는 차시 정리 장에만 빈칸이 있다. 현재 설명에 문장 속 모든 단어가
    // 실제로 나오는 원래 문항 한 개만 같은 단원의 정리에서 가져온다.
    if (!practice.length && points.length && s.u && !/학습목표|확인 퀴즈|과제/.test(s.t || '')) {
      const summary=sourceDeck.find(item=>item!==s && item.u===s.u && /오늘의 정리/.test(item.t || ''));
      if(summary){
        const shown=plainOf([s.t,...points].join(' ')).toLowerCase();
        const match=(summary.pts || []).find(line=>{
          if(!marked(line))return false;
          const words=plainOf(line).toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
          return words.length>=3 && words.every(word=>shown.includes(word));
        });
        if(match)practice.push(match);
      }
    }
    // 정리 장에 빈칸 문장만 있으면 원래 도입 발문을 설명 위에 남긴다.
    if(practice.length && !explanation.length && !s.cap && !s.svg && !s.img && !s.fig && s.ask && !marked(s.ask))explanation.push(s.ask);
    return {explanation,practice};
  }

  function pointsHTML(s, format, listClass, sourceDeck) {
    const parts=learningPoints(s,sourceDeck || deck);
    function list(items,renderPoint) {
      if(!items.length)return '';
      return '<ul class="'+listClass+'">'+items.map(p=>'<li>'+renderPoint(p)+'</li>').join('')+'</ul>';
    }
    return list(parts.explanation,p=>p)+(parts.practice.length?
      '<p class="bp-find-label">함께 찾아볼 빈칸</p>'+list(parts.practice,format):'');
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ═════════ 뼈대 ═════════ */
  function build() {
    if (built) return;
    built = true;

    var st = document.createElement('style');
    st.id = 'bp-css';
    st.textContent = CSS;
    document.head.appendChild(st);

    root = document.createElement('div');
    root.id = 'bp';
    root.hidden = true;
    root.innerHTML =
      '<div id="bp-head">' +
        '<div style="flex:1;min-width:0"><div id="bp-u"></div><div id="bp-t"></div></div>' +
        '<button type="button" id="bp-order-head" hidden>수업 목차</button>' +
        '<button type="button" id="bp-sheet-button" hidden>이 장의 활동지</button>' +
        '<div id="bp-i"></div>' +
      '</div>' +
      '<div id="bp-body"><div id="bp-in"></div></div>' +
      BAR_HTML;
    document.body.appendChild(root);
    $('bp-sheet-button').onclick = function () { openSheet(false); };
    $('bp-order-head').onclick = showCourseOrder;

    var extra = document.createElement('div');
    extra.innerHTML =
      '<div id="bp-curtain"></div>' +
      '<canvas id="bp-pad" class="off"></canvas>' +
      '<div id="bp-pop"></div>' +
      '<div class="bp-ov" id="bp-ovt">' +
        '<div id="bp-tnum">3:00</div><div class="sub" id="bp-tsub">남은 시간</div>' +
        '<div class="row">' +
          '<button type="button" data-min="1">1분</button><button type="button" data-min="3">3분</button>' +
          '<button type="button" data-min="5">5분</button><button type="button" data-min="10">10분</button>' +
          '<button type="button" id="bp-ttog">⏸ 멈춤</button>' +
          '<button type="button" data-close="bp-ovt">닫기</button>' +
        '</div>' +
      '</div>' +

      '<div class="bp-ov" id="bp-ovp">' +
        '<div id="bp-pnum">–</div><div class="sub" id="bp-psub">1 ~ 30번</div>' +
        '<div class="row">' +
          '<button type="button" id="bp-pgo">🎲 뽑기</button>' +
          '<button type="button" data-max="20">1~20</button><button type="button" data-max="25">1~25</button>' +
          '<button type="button" data-max="30">1~30</button><button type="button" data-max="35">1~35</button>' +
          '<button type="button" id="bp-preset">기록 초기화</button>' +
          '<button type="button" data-close="bp-ovp">닫기</button>' +
        '</div>' +
        '<div class="sub" id="bp-plog" style="font-size:clamp(12px,1vw,16px)"></div>' +
      '</div>' +

      '<div class="bp-ov" id="bp-ovz">' +
        '<div class="zhead">' +
          '<div class="zttl" id="bp-zttl"></div>' +
          '<button type="button" data-z="-1" title="작게">➖</button>' +
          '<div class="zpct" id="bp-zpct">100%</div>' +
          '<button type="button" data-z="1" title="크게">➕</button>' +
          '<button type="button" data-z="0" title="기본 크기">↺</button>' +
          '<button type="button" data-close="bp-ovz">✕ 닫기</button>' +
        '</div>' +
        /* tabindex — Tab 으로 이 칸에 들어오면 ↓ PageDown 으로도 굴릴 수 있다.
           열 때 자동으로 초점을 주지는 않는다: 그렇게 했더니 휠 굴리기가 통째로
           먹통이 되는 것을 실제로 봤다(2026-09-21 시험). 손가락·휠이 먼저다. */
        '<div id="bp-zwrap" tabindex="0"><div id="bp-zin"></div></div>' +
      '</div>' +

      '<div id="bp-menu"><h1></h1><p></p><button type="button" id="bp-order-menu">수업 순서 한눈에 · 장별 활동지</button><div id="bp-grid"></div>' +
        '<div id="bp-mrow"><button type="button" id="bp-close">← 뒤로</button>' +
        '<button type="button" id="bp-mprint" hidden title="학생용 활동지 / 교사용을 인쇄하거나 PDF 로 저장">🖨️ 슬라이드 인쇄</button></div></div>';
    while (extra.firstChild) document.body.appendChild(extra.firstChild);

    /* 판서 캔버스만 #bp 안(도구바 바로 앞)으로 옮긴다.
       body 에 두면 캔버스가 도구바를 덮어 도구를 바꿀 수 없다 — 파일 머리 참고.
       position:fixed 라 flex 배치에는 끼어들지 않는다. */
    root.insertBefore($('bp-pad'), $('bp-bar'));

    pad = $('bp-pad');
    ctx = pad.getContext('2d');
    wire();
  }

  /* ═════════ 판서 ═════════ */
  function fit() {
    var r = window.devicePixelRatio || 1;
    pad.width = innerWidth * r; pad.height = innerHeight * r;
    pad.style.width = innerWidth + 'px'; pad.style.height = innerHeight + 'px';
    ctx.setTransform(r, 0, 0, r, 0, 0);
    redraw();
  }
  function redraw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var k = 0; k < strokes.length; k++) {
      var s = strokes[k];
      if (s.pts.length < 2) continue;
      ctx.globalAlpha = s.hi ? 0.34 : 1;
      ctx.globalCompositeOperation = s.er ? 'destination-out' : 'source-over';
      ctx.strokeStyle = s.c; ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.pts[0].x, s.pts[0].y);
      for (var j = 1; j < s.pts.length; j++) ctx.lineTo(s.pts[j].x, s.pts[j].y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function setTool(t) {
    tool = t;
    pad.classList.toggle('off', t === 'none');
    /* 판서 중에는 화면 전체가 그리는 면이라 그림을 눌러도 「크게 보기」가 안 열린다
       (판서 캔버스가 본문을 덮고 있다). 그러니 안내 딱지도 같이 숨긴다 —
       눌러도 안 되는 딱지가 붙어 있으면 고장난 줄 안다. 도구바 단추는 그대로 쓴다. */
    document.body.classList.toggle('bp-ink', t !== 'none');
    ['bp-sel', 'bp-pen', 'bp-hi', 'bp-er'].forEach(function (id) {
      var b = $(id); if (b) b.classList.toggle('on',
        (id === 'bp-sel' && t === 'none') || (id === 'bp-pen' && t === 'pen') ||
        (id === 'bp-hi'  && t === 'hi')   || (id === 'bp-er'  && t === 'er'));
    });
  }

  /* ═════════ 도구바 — 한 줄로 맞추기 ═════════
     넘치면 뒤쪽 버튼부터 「⋯」 안으로 옮긴다. 그래서 절대 겹치지 않는다. */
  /* 한 칸 안의 단추들이 실제로 차지하는 폭 (칸 자체의 폭은 믿지 않는다) */
  function widthOf(box, gap) {
    var kids = box.children, w = 0;
    for (var k = 0; k < kids.length; k++) w += kids[k].offsetWidth + (k ? gap : 0);
    return w;
  }

  function fitBar() {
    var bar = $('bp-bar'), nav = $('bp-nav'), tools = $('bp-tools'),
        pop = $('bp-pop'), more = $('bp-more');
    if (!bar || bar.hidden) return;

    while (pop.firstChild) tools.appendChild(pop.firstChild);   /* 일단 전부 되돌린다 */
    more.hidden = true;

    /* 칸(#bp-nav·#bp-tools)의 offsetWidth 나 bar.scrollWidth 는 믿을 수 없다 —
       flex 가 칸을 제 내용보다 좁게 잡아 놓고도 넘쳤다고 알려 주지 않는 경우가 있다.
       (실제로 [◀][다음][▶] 가 칸 밖으로 삐져나와 도구 단추와 96% 포개졌다.)
       그래서 단추 하나하나의 폭을 직접 더해서 견준다. 단추는 줄어들지 않으므로
       offsetWidth 가 곧 제 크기다. */
    var cs = getComputedStyle(bar);
    var gap = parseFloat(cs.columnGap || cs.gap) || 7;
    var padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
    var room = bar.clientWidth - padL - padR - widthOf(nav, gap) - gap;

    var guard = 0;
    while (widthOf(tools, gap) > room && tools.lastElementChild && guard++ < 40) {
      if (more.hidden) { more.hidden = false; room -= (more.offsetWidth + gap); }
      pop.insertBefore(tools.lastElementChild, pop.firstChild);
    }
    if (pop.childElementCount === 0) { more.hidden = true; pop.classList.remove('on'); }
  }

  /* 도구바 다시 맞추기.
     rAF 로 미루면 안 된다 — 화면에 안 떠 있는 탭에서는 rAF 가 아예 안 불려서
     버튼이 넘친 채로 굳는다. fitBar 는 어차피 offsetWidth 를 읽어 배치를 강제하므로
     그 자리에서 바로 계산해도 값이 맞다.
     ResizeObserver 가 다시 부르는 것은 막지 않는다(두 번째에는 결과가 같아 멈춘다).
     다만 한 번 도는 도중에 겹쳐 들어오는 것만 막는다. */
  var inFit = false;
  function relayout() {
    if (inFit) return;
    inFit = true;
    try { fitBar(); } finally { inFit = false; }
  }

  /* ═════════ 이어붙이기 ═════════ */
  function wire() {
    pad.addEventListener('pointerdown', function (e) {
      if (tool === 'none') return;
      pad.setPointerCapture(e.pointerId);
      var w = tool === 'er' ? 44 : (tool === 'hi' ? 26 : 5);
      curStroke = { c: color, w: w, hi: tool === 'hi', er: tool === 'er', pts: [{ x: e.clientX, y: e.clientY }] };
      strokes.push(curStroke); redraw();
    });
    pad.addEventListener('pointermove', function (e) {
      if (!curStroke) return;
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (!list || !list.length) list = [e];
      for (var k = 0; k < list.length; k++) curStroke.pts.push({ x: list[k].clientX, y: list[k].clientY });
      redraw();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
      pad.addEventListener(t, function () { curStroke = null; });
    });

    /* 도구바·팝업의 모든 단추를 한 곳에서 받는다 (팝업으로 옮겨져도 그대로 동작) */
    function onBar(e) {
      var sw = e.target.closest('.bp-sw');
      if (sw) {
        color = sw.dataset.c;
        Array.prototype.forEach.call(document.querySelectorAll('.bp-sw'), function (x) { x.classList.remove('on'); });
        sw.classList.add('on');
        if (tool === 'none' || tool === 'er') setTool('pen');
        return;
      }
      var b = e.target.closest('[data-a]');
      if (!b) return;
      act(b.dataset.a);
    }
    $('bp-bar').addEventListener('click', onBar);
    $('bp-pop').addEventListener('click', onBar);

    /* 본문 — 빈칸과 그림만 받는다. 빈 곳을 눌러도 넘어가지 않는다.
       그림을 누르면 「크게 보기」가 열린다. 요점 글자는 일부러 뺀다 —
       그 안에 빈칸이 있어 헛클릭이 생기기 때문이다. 전체를 크게 보는 길은
       도구바의 [🔍 크게 보기] 와 Z 키다(펜을 켜 둔 동안에는 판서 캔버스가
       본문을 덮고 있어 그림을 눌러도 안 열린다 — 그때는 도구바를 쓴다). */
    $('bp-body').addEventListener('click', function (e) {
      if (!e.target.closest) return;
      if (chooseAnswer(e.target)) return;
      var bl = e.target.closest('.bp-bl');
      if (bl) { revealBlank(bl); return; }
      if (e.target.closest('.bp-fig')) zoomOpen();
    });

    /* 크게 보기 창 — 배율 단추와, 복사본 안의 빈칸 */
    $('bp-ovz').addEventListener('click', function (e) {
      if (!e.target.closest) return;
      if (chooseAnswer(e.target)) return;
      var z = e.target.closest('[data-z]');
      if (z) { zoomSet(+z.dataset.z === 0 ? ZBASE : zi + (+z.dataset.z)); return; }
      var bl = e.target.closest('.bp-bl');
      if (bl && !bl.classList.contains('on')) {
        revealBlank(bl);
        /* 복사본에서 열었으면 밑의 슬라이드도 같이 열어 둔다 —
           닫았는데 답이 다시 가려져 있으면 수업이 엉킨다. 순서로 짝짓는다. */
        var zs = $('bp-zin').querySelectorAll('.bp-bl');
        var os = $('bp-in').querySelectorAll('.bp-bl');
        for (var k = 0; k < zs.length; k++)
          if (zs[k] === bl && os[k]) { revealBlank(os[k]); break; }
      }
    });

    /* 끌어서 밀기 — 크게 키우면 그림이 화면보다 넓어지는데, 마우스 휠에는 가로가 없다.
       손가락(전자칠판)은 브라우저가 알아서 밀어 주므로 마우스일 때만 우리가 민다 —
       둘 다 밀면 두 배로 움직여 멀미가 난다. 6px 넘게 움직여야 밀기로 치므로
       빈칸을 누르는 손은 방해받지 않는다. */
    (function () {
      var wrap = $('bp-zwrap'), on = false, x0 = 0, y0 = 0, sl = 0, st = 0;
      wrap.addEventListener('pointerdown', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        if (e.target.closest && e.target.closest('button,.bp-bl')) return;
        on = true; x0 = e.clientX; y0 = e.clientY; sl = wrap.scrollLeft; st = wrap.scrollTop;
      });
      wrap.addEventListener('pointermove', function (e) {
        if (!on) return;
        var mx = e.clientX - x0, my = e.clientY - y0;
        if (Math.abs(mx) + Math.abs(my) < 6) return;
        wrap.scrollLeft = sl - mx; wrap.scrollTop = st - my;
        wrap.style.cursor = 'grabbing';
        e.preventDefault();
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
        wrap.addEventListener(t, function () { on = false; wrap.style.cursor = ''; });
      });
    })();

    $('bp-grid').addEventListener('click', function (e) {
      var c = e.target.closest('[data-k]');
      if (c) start(+c.dataset.k);
    });
    $('bp-close').addEventListener('click', close);
    $('bp-mprint').addEventListener('click', printOpen);

    /* 덮개 */
    Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) {
      b.addEventListener('click', function () { $(b.dataset.close).classList.remove('on'); });
    });
    $('bp-ovt').addEventListener('click', function (e) {
      var b = e.target.closest('[data-min]'); if (b) tmSet(+b.dataset.min);
    });
    $('bp-ttog').addEventListener('click', function () { tmRun(!tmId); });
    $('bp-ovp').addEventListener('click', function (e) {
      var b = e.target.closest('[data-max]');
      if (b) { pkMax = +b.dataset.max; pkUsed = []; pkPaint(); }
    });
    $('bp-pgo').addEventListener('click', pkGo);
    $('bp-preset').addEventListener('click', function () { pkUsed = []; $('bp-pnum').textContent = '–'; pkPaint(); });

    addEventListener('resize', function () { fit(); relayout(); });
    /* 도구바 자체 크기가 바뀔 때도 다시 맞춘다.
       단, fitBar 가 버튼을 옮기면 크기가 또 바뀌어 관찰자가 다시 불린다 —
       무한 반복을 막으려고 rAF 한 번으로 묶는다. */
    if (window.ResizeObserver) new ResizeObserver(relayout).observe($('bp-bar'));

    document.addEventListener('keydown', function (e) {
      if (document.querySelector('#bp-order-dialog[open]')) return;
      if (!root || root.hidden) return;
      if ($('bp-sheet')) return;
      if ($('bp-pd')) return;                 /* 인쇄 창이 떠 있으면 그 창이 키를 받는다 */
      if ($('bp-menu').classList.contains('on')) {
        if (e.key === 'Escape') close();
        return;
      }
      var bl = e.target && e.target.closest && e.target.closest('.bp-bl[role="button"]');
      if (bl && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); bl.click(); return; }
      /* 크게 보기 창이 열려 있으면 그 창의 키만 받는다 —
         뒤에 가려 있는 슬라이드가 넘어가 버리면 닫았을 때 다른 장이 나온다. */
      if ($('bp-ovz').classList.contains('on')) {
        if (e.key === 'Escape' || e.key === 'z' || e.key === 'Z') { e.preventDefault(); $('bp-ovz').classList.remove('on'); }
        else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomSet(zi + 1); }
        else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomSet(zi - 1); }
        return;
      }
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') { e.preventDefault(); act('step-or-next'); }
      else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); act('prev'); }
      else if (k === 'f' || k === 'F') { e.preventDefault(); act('full'); }
      else if (k === 'p' || k === 'P') { e.preventDefault(); act('pen'); }
      else if (k === 'c' || k === 'C') { e.preventDefault(); act('clr'); }
      else if (k === 'z' || k === 'Z') { e.preventDefault(); act('zoom'); }
      else if (k === 'a' || k === 'A') { e.preventDefault(); act('openall'); }
      else if (k === 'Escape') {
        setTool('none');
        Array.prototype.forEach.call(document.querySelectorAll('.bp-ov'), function (o) { o.classList.remove('on'); });
        $('bp-pop').classList.remove('on');
      }
    });
  }

  function act(a) {
    /* 넷은 라디오다. 켜져 있는 것을 다시 눌러도 꺼지지 않는다 —
       끄는 것은 「선택」의 몫이다. 토글이면 무엇이 켜졌는지 알 수가 없었다. */
    if (a === 'sel') setTool('none');
    else if (a === 'pen') setTool('pen');
    else if (a === 'hi') setTool('hi');
    else if (a === 'er') setTool('er');
    else if (a === 'exit') close();
    else if (a === 'undo') { strokes.pop(); redraw(); }
    else if (a === 'clr') { strokes = []; inkBySlide[i] = strokes; redraw(); }
    else if (a === 'prev') go(-1);
    else if (a === 'next') go(1);
    else if (a === 'step') stepUp();
    else if (a === 'step-or-next') { if (step < maxStep()) stepUp(); else go(1); }
    else if (a === 'timer') { $('bp-ovt').classList.add('on'); tmPaint(); }
    else if (a === 'pick') { $('bp-ovp').classList.add('on'); pkPaint(); }
    else if (a === 'zoom') zoomOpen();
    else if (a === 'openall') {
      /* 이 장의 빈칸을 한 번에 연다 — 도구가 「빈칸을 다 열면 그림이 보여요」로 흐리게 둔 그림·캡션·퀴즈도
         CSS(#bp-in:has(.bp-bl:not(.on)))가 저절로 걷는다. 크게 보기 창이 열려 있으면 그 복사본도 같이. */
      ['bp-in', 'bp-zin'].forEach(function (id) {
        var box = $(id); if (!box) return;
        Array.prototype.forEach.call(box.querySelectorAll('.bp-bl:not(.on)'), revealBlank);
      });
    }
    else if (a === 'curtain') {
      var c = $('bp-curtain'); c.classList.toggle('on');
      $('bp-cur').classList.toggle('on', c.classList.contains('on'));
    }
    else if (a === 'full') {
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
    }
    else if (a === 'home') menu();
    else if (a === 'print') { $('bp-pop').classList.remove('on'); setTool('none'); printOpen(); }
    else if (a === 'more') $('bp-pop').classList.toggle('on');
  }

  /* ═════════ 크게 보기 ═════════
     지금 화면에 보이는 칸을 그대로 복사해 덮개에 올린다.
     복사본이라 슬라이드의 배치·판서는 전혀 건드리지 않는다.
     아직 안 연 단계(.bp-veil)는 안 올린다 — 정답이 먼저 새면 안 된다.
     SVG 안의 id 는 그대로 둔다. <use href="#x"> 는 문서에서 앞서 나오는
     원본을 가리키게 되는데, 둘은 같은 그림이므로 보이는 것은 똑같다. */
  var ZS = [0.85, 1, 1.25, 1.5, 1.8, 2.2, 2.8, 3.5], ZBASE = 1, zi = ZBASE;

  function zoomSet(k) {
    zi = clamp(k, 0, ZS.length - 1);
    $('bp-zin').style.setProperty('--bpz', ZS[zi]);
    $('bp-zpct').textContent = Math.round(ZS[zi] * 100) + '%';
    var bs = $('bp-ovz').querySelectorAll('[data-z]');
    for (var n = 0; n < bs.length; n++) {
      var d = +bs[n].dataset.z;
      bs[n].disabled = (d > 0 && zi >= ZS.length - 1) || (d < 0 && zi <= 0);
    }
  }

  function zoomFill() {
    var zin = $('bp-zin'), src = $('bp-in');
    zin.innerHTML = '';
    Array.prototype.forEach.call(src.children, function (el) {
      if (el.classList.contains('bp-veil')) return;
      zin.appendChild(el.cloneNode(true));
    });
    var u = $('bp-u').textContent, t = $('bp-t').textContent;
    $('bp-zttl').textContent = (u ? u + ' · ' : '') + t;
  }

  function zoomOpen() {
    if (mode === 'blank') return;              /* 빈 칠판은 올릴 내용이 없다 */
    if (!$('bp-in').children.length) return;
    zoomFill();
    $('bp-pop').classList.remove('on');
    $('bp-ovz').classList.add('on');
    $('bp-zwrap').scrollTop = 0; $('bp-zwrap').scrollLeft = 0;
    /* 열 때는 언제나 100% 다 — 직전에 쓰던 배율을 물고 오지 않는다(2026-09-21 지시).
       앞 장에서 350% 로 봤다고 다음 장이 350% 로 열리면 글자만 커다랗게 걸려 있고
       무슨 장인지 안 보인다. 더 키우는 것은 그 자리에서 ➕ 한 번이면 된다. */
    zoomSet(ZBASE);
  }

  /* ═════════ 타이머 ═════════ */
  var tmLeft = 180, tmId = null;
  function tmPaint() {
    var m = Math.floor(tmLeft / 60), s = tmLeft % 60;
    $('bp-tnum').textContent = m + ':' + String(s).padStart(2, '0');
    $('bp-tnum').style.color = tmLeft <= 10 ? '#e0405a' : (tmLeft <= 30 ? '#d98a00' : '#2b2f3a');
  }
  function tmSet(min) { tmLeft = min * 60; tmPaint(); tmRun(true); }
  function tmRun(on) {
    if (tmId) { clearInterval(tmId); tmId = null; }
    if (on) {
      tmId = setInterval(function () {
        tmLeft = Math.max(0, tmLeft - 1); tmPaint();
        if (tmLeft === 0) { clearInterval(tmId); tmId = null; $('bp-tsub').textContent = '⏰ 시간 종료'; $('bp-ttog').textContent = '▶ 시작'; }
      }, 1000);
      $('bp-tsub').textContent = '남은 시간';
    }
    $('bp-ttog').textContent = tmId ? '⏸ 멈춤' : '▶ 시작';
  }

  /* ═════════ 번호 뽑기 (한 번 뽑힌 번호는 다시 안 나온다) ═════════ */
  var pkMax = 30, pkUsed = [];
  function pkPaint() {
    $('bp-psub').textContent = '1 ~ ' + pkMax + '번 · 남은 번호 ' + (pkMax - pkUsed.length) + '명';
    $('bp-plog').textContent = pkUsed.length ? ('뽑힌 번호: ' + pkUsed.join(', ')) : '';
  }
  function pkGo() {
    var pool = [];
    for (var n = 1; n <= pkMax; n++) if (pkUsed.indexOf(n) < 0) pool.push(n);
    if (!pool.length) { $('bp-pnum').textContent = '끝'; return; }
    var t = 0;
    var spin = setInterval(function () {
      $('bp-pnum').textContent = pool[Math.floor(Math.random() * pool.length)];
      if (++t > 13) {
        clearInterval(spin);
        var p = pool[Math.floor(Math.random() * pool.length)];
        $('bp-pnum').textContent = p; pkUsed.push(p); pkPaint();
      }
    }, 70);
  }

  /* ═════════ 메뉴 ═════════ */
  function menu() {
    $('bp-sheet-button').hidden = true;
    setTool('none');
    $('bp-bar').hidden = true;
    $('bp-pop').classList.remove('on');
    $('bp-curtain').classList.remove('on');
    $('bp-cur').classList.remove('on');
    inkBySlide = {}; strokes = []; redraw();
    /* 메뉴는 위를 덮을 뿐이라 앞 슬라이드가 그대로 뒤에 남는다.
       남겨 두면 그 안의 빈칸·보기가 메뉴 칸과 자리를 다투므로 비운다. */
    $('bp-in').innerHTML = '';
    $('bp-in').className = '';
    $('bp-u').textContent = ''; $('bp-t').textContent = ''; $('bp-i').textContent = '';
    $('bp-menu').classList.add('on');
    relayout();
  }

  function start(k, at) {
    var m = opts.menu[k]; if (!m) return;
    var run = m.run || {};
    mode = run.kind || 'lesson';
    deck = run.deck || [];
    curK = k; responses = {};
    i = Number.isInteger(at) ? at : 0; step = 0;
    inkBySlide = {}; strokes = [];
    $('bp-menu').classList.remove('on');
    $('bp-bar').hidden = false;
    fit(); render(); relayout();
  }

  function total() { return mode === 'blank' ? 1 : deck.length; }

  function reviewQuestion(s) {
    return s.review || s.ask || s.ansq || (s.fig || s.img || s.svg ? '짝에게 그림 한 곳을 짚고 방금 배운 내용을 설명해 보세요.' : '방금 배운 요점을 짝에게 한 문장으로 설명해 보세요.');
  }

  function reviewReason(s) {
    if (s.reviewReason) return s.reviewReason;
    var points = (s.pts || []).map(function (p) {
      return String(p).replace(/\{\{([\s\S]+?)\}\}/g, '<b>$1</b>');
    });
    if (s.anse) points.push(s.anse);
    return points.join('<br>');
  }

  function stages(s) {
    if (!s) return [];
    return reviewReason(s) ? [1, 2] : [1];
  }

  /* 퀴즈 보기를 보여 줄 순서 — 원래 번호의 배열. 예: [2,0,3,1] 이면 화면 1번 = 원고 3번.
     난수가 아니라 문항 글자로 정해서, 같은 문항은 수업마다 같은 순서로 나온다. */
  var 번호말함 = /[①②③④⑤]|[1-5]\s*번|보기\s*[1-5]|위의|위 보기|이상 모두/;
  function optOrder(s) {
    var o = s.anso || [], idx = o.map(function (_, k) { return k; });
    if (s.keep || o.length < 3 || 번호말함.test((s.anse || '') + '|' + o.join('|'))) return idx;
    var h = 2166136261, t = (s.ansq || '') + '|' + o.join('|');
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    for (var k = idx.length - 1; k > 0; k--) {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;            // xorshift — 다음 수
      var j = (h >>> 0) % (k + 1), tmp = idx[k]; idx[k] = idx[j]; idx[j] = tmp;
    }
    return idx;
  }
  /* 지금 단계에서 [다음]이 열게 될 단계. 더 열 것이 없으면 null */
  function nextStage(s) {
    var st = stages(s);
    for (var k = 0; k < st.length; k++) if (st[k] > step) return st[k];
    return null;
  }
  function maxStep() {
    if (mode === 'quiz' || (mode === 'assessment' && responses[i] !== undefined)) return 1;
    if (mode !== 'lesson') return 0;
    var st = stages(deck[i]);
    return st.length ? st[st.length - 1] : 0;
  }

  function figHtml(s) {
    if (opts.fig) { var h = opts.fig(s); if (h) return '<div class="bp-fig">' + h + '</div>'; }
    if (s.svg) return '<div class="bp-fig">' + s.svg + '</div>';
    if (s.img) return '<div class="bp-fig"><img src="' + s.img + '" alt=""></div>';
    return '';
  }

  // 과목 원고에 들어 있는 예전 빈칸 잠금만 풀고 원고 자체는 보존한다.
  function unlockTeaching(container) {
    container.querySelectorAll('.gi-qlock').forEach(function (lock) { lock.remove(); });
    container.querySelectorAll('.gi-veil,.gi-vw').forEach(function (wrap) {
      wrap.classList.remove('gi-veil', 'gi-vw');
    });
    container.querySelectorAll('.fig-nolabel').forEach(function (fig) { fig.classList.remove('fig-nolabel'); });
    container.querySelectorAll('[data-fig-nolabel]').forEach(function (fig) { fig.removeAttribute('data-fig-nolabel'); });
  }

  function unlockedHtml(html) {
    var template = document.createElement('template');
    template.innerHTML = html;
    unlockTeaching(template.content);
    return template.innerHTML;
  }

  function assessmentFigure(s) {
    if (s.svg) return '<div class="bp-fig">' + s.svg + '</div>';
    if (s.img) return '<div class="bp-fig"><img src="' + s.img + '" alt=""></div>';
    if (s.sourceFigure) {
      var figure = unlockedHtml(figHtml(s.sourceFigure));
      return maskAns(figure, [plainOf(s.o[s.a])]).html;
    }
    return '';
  }

  function chooseAnswer(target) {
    var btn = target.closest('[data-answer]');
    if (!btn || mode !== 'assessment' || step) return false;
    responses[i] = Number(btn.dataset.answer);
    render();
    return true;
  }

  function renderAssessment(s, inn) {
    var answer = responses[i];
    $('bp-u').textContent = opts.menu[curK].title;
    $('bp-t').textContent = '형성평가 ' + (i + 1);
    $('bp-i').textContent = (i + 1) + ' / ' + total();
    inn.className = '';
    inn.innerHTML = '<div class="bp-q">' + s.q + '</div>' + assessmentFigure(s) +
      '<div class="bp-opts">' + s.o.map(function (option, k) {
        return '<button type="button" class="bp-opt' + (step ? (k === s.a ? ' ok' : ' dim') : '') +
          '" data-answer="' + k + '" aria-pressed="' + (answer === k) + '"' + (step ? ' disabled' : '') +
          '><span class="n">' + (k + 1) + '</span><span>' + option + (answer === k ? ' · 내 선택' : '') + '</span></button>';
      }).join('') + '</div>' + (step ? '<div class="bp-exp"><b>정답 ' + (s.a + 1) + '번</b> ' + (s.e || '') + '</div>' : '');
    setBtn(step ? '풀이 확인함' : (answer === undefined ? '먼저 답을 골라요' : '풀이 보기'), step || answer === undefined);
  }

  function render() {
    var inn = $('bp-in');
    $('bp-sheet-button').hidden = mode !== 'lesson';
    if (mode === 'blank') {
      $('bp-u').textContent = ''; $('bp-t').textContent = '빈 칠판'; $('bp-i').textContent = '';
      inn.className = '';
      inn.innerHTML = '<div style="flex:1;display:flex;align-items:center;justify-content:center;' +
        'color:#c3cad8;font-size:clamp(17px,1.9vw,32px);font-weight:800">✏️ 펜을 눌러 판서를 시작하세요</div>';
      setBtn('—', true); return;
    }
    var s = deck[i]; if (!s) return;

    if (mode === 'assessment') {
      renderAssessment(s, inn);
    } else if (mode === 'quiz') {
      inn.className = '';
      $('bp-u').textContent = s.src || '';
      $('bp-t').textContent = '문제 ' + (i + 1);
      $('bp-i').textContent = (i + 1) + ' / ' + total();
      inn.innerHTML =
        '<div class="bp-q">' + s.q + '</div>' +
        (s.img ? '<div class="bp-fig"><img src="' + s.img + '" alt=""></div>' : '') +
        '<div class="bp-opts">' + (s.o || []).map(function (o, k) {
          return '<div class="bp-opt ' + (step >= 1 ? (k === s.a ? 'ok' : 'dim') : '') + '">' +
                 '<span class="n">' + (k + 1) + '</span><span>' + o + '</span></div>';
        }).join('') + '</div>' +
        '<div class="bp-exp ' + (step < 1 ? 'bp-veil' : '') + '">' + (s.e || '') + '</div>';
      setBtn(step < 1 ? '✅ 정답 공개' : '✔ 공개됨', step >= 1);
    } else {
      /* 단계를 열었다고 무조건 조이지 않는다.
         예전에는 퀴즈가 열리는 순간 compact 가 붙어 큰 화면에서도 그림이 20vh 로 쭈그러들었다.
         (수업에서 "그림이 너무 작아 안 보인다"는 말이 여기서 나왔다)
         이제는 fitBody() 가 실제로 넘치는지 재 보고 필요한 만큼만 조인다 —
         글자부터 줄이고, 그림은 마지막에 줄인다. */
      inn.className = '';
      $('bp-u').textContent = s.u || '';
      $('bp-t').textContent = s.t || '';
      $('bp-i').textContent = (i + 1) + ' / ' + total();
      inn.innerHTML =
        figHtml(s) +
        (s.cap ? '<div class="bp-cap">' + s.cap + '</div>' : '') +
        pointsHTML(s, blanks, 'bp-pts') +
        (step >= 1 ? '<div class="bp-ask"><b>같이 복습하자</b> · ' + reviewQuestion(s) + '</div>' : '') +
        (step >= 2 ? '<div class="bp-exp"><b>함께 확인할 근거</b><br>' + reviewReason(s) + '</div>' : '');
      unlockTeaching(inn);
      setBtn(stepLabel(s), nextStage(s) === null);
    }
    fitBody();
    /* 크게 보기 창이 열린 채 단계가 바뀔 수도 있다 — 복사본도 같이 갱신한다 */
    if ($('bp-ovz') && $('bp-ovz').classList.contains('on')) zoomFill();
    $('bp-body').scrollTop = 0;
    /* 도구바는 #bp 안이 아니라 형제다(화면 맨 아래 고정). 문서 전체에서 찾는다.
       버튼이 「⋯」 팝업으로 옮겨가 있을 수도 있으므로 더 그렇다. */
    var pv = barBtn('prev'); if (pv) pv.disabled = (i === 0 && step === 0);
    var nb = barBtn('next'); if (nb) nb.disabled = (i >= total() - 1);
    /* [다음] 단추의 글자가 바뀌면 그 단추의 폭도 바뀐다(「✔ 다 열림」 ↔ 「💭 발문」).
       도구바 자체는 크기가 그대로라 ResizeObserver 가 안 불리므로, 여기서 다시 맞춘다.
       이걸 안 하면 글자가 길어진 순간 왼쪽 칸이 오른쪽 「⋯」 를 파고든다. */
    relayout();
  }

  /* 한 슬라이드 = 한 화면. 그래도 넘치면 글자와 그림을 한 단계씩 더 조인다.
     원고를 고치지 않고 화면 쪽에서 맞추는 것이라, 요점이 5줄인 옛 원고도 담긴다.
     (그 전에는 발문까지 연 상태에서 1366 화면이 85~493px 넘쳐 스크롤이 생겼다.) */
  function fitBody() {
    if (mode !== 'lesson') return;
    var bd = $('bp-body'), inn = $('bp-in');
    if (!bd || !inn) return;
    var over = function () { return bd.scrollHeight - bd.clientHeight; };
    var add = function (c) {
      if (over() > 2 && inn.className.indexOf(c) < 0)
        inn.className = (inn.className + ' ' + c).replace(/^ /, '');
    };
    add('compact');   /* 글자를 줄인다 */
    add('tight');     /* 더 줄인다 */
    add('tighter');   /* 여기서야 그림을 줄인다 */
    /* 그림이 <img> 면 아직 안 실려 높이가 0 으로 재질 수 있다 — 실린 뒤 한 번 더 잰다 */
    var im = inn.querySelectorAll('img');
    for (var k = 0; k < im.length; k++) {
      if (im[k].complete) continue;
      im[k].addEventListener('load', function () {
        inn.className = inn.className.replace(/(compact|tight|tighter)/g, '').trim();
        fitBody();
      }, { once: true });
    }
  }

  /* [다음] 이 실제로 무엇을 여는지 그대로 적는다 — 없는 것을 열겠다고 하면 안 된다 */
  function stepLabel(s) {
    var nx = nextStage(s);
    if (nx === null) return '복습 마침';
    return nx === 1 ? '같이 복습하자' : '근거 보기';
  }
  /* 도구바 단추 찾기 — 「⋯」 팝업으로 옮겨져 있을 수 있어 두 곳을 다 본다 */
  function barBtn(a) {
    return document.querySelector('#bp-bar [data-a="' + a + '"]') ||
           document.querySelector('#bp-pop [data-a="' + a + '"]');
  }
  function setBtn(txt, dis) {
    var b = barBtn('step');
    if (!b) return;
    b.textContent = txt; b.disabled = !!dis;
  }
  /* 빈 단계는 건너뛴다 — 눌렀는데 아무것도 안 열리는 일이 없어야 한다 */
  function stepUp() {
    if (mode === 'lesson') {
      var nx = nextStage(deck[i]);
      if (nx === null) return;
      var opened = Array.from($('bp-in').querySelectorAll('.bp-bl'), function (bl) { return bl.classList.contains('on'); });
      step = nx; render();
      $('bp-in').querySelectorAll('.bp-bl').forEach(function (bl, index) { if (opened[index]) revealBlank(bl); });
      if ($('bp-ovz').classList.contains('on')) zoomFill();
      return;
    }
    if (step < maxStep()) { step++; render(); }
  }
  function go(d) {
    if (mode === 'blank') return;
    var n = total(); if (!n) return;
    var was = i;
    i = clamp(i + d, 0, n - 1);
    if (i !== was) { keepInk(was); step = 0; loadInk(); }
    else step = 0;
    render();
  }

  /* ═════════ 🖨️ 인쇄 (2026-12-09) ═════════
     파일 머리 「▸ 🖨️ 인쇄」 참고. 화면 밖 iframe 에 종이용 문서를 써 넣고 그 창의 print() 를 부른다.
     (print-exam.js 와 같은 길 — display:none 인 iframe 은 크롬이 안 그려 빈 종이가 나온다) */
  var PCIRC = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
  var MM = 96 / 25.4;                                   /* 1mm = 3.78px (CSS) */

  function plainOf(h) {
    var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h);
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  /* 인쇄할 수 있는 메뉴 칸 — 슬라이드(lesson)·문제(quiz) 덱이 있는 것만. 빈 칠판은 뺀다 */
  function printDecks() {
    var out = [];
    ((opts && opts.menu) || []).forEach(function (m, k) {
      var r = m && m.run;
      if (r && (!r.kind || r.kind === 'lesson' || r.kind === 'quiz' || r.kind === 'assessment') && (r.deck || []).length) out.push(k);
    });
    return out;
  }

  function printOpen() {
    if ($('bp-pd')) return;
    var ks = printDecks();
    var inDeck = !$('bp-menu').classList.contains('on') && mode !== 'blank' && deck[i] && curK >= 0;
    var o = [];
    if (inDeck) {
      var cs = deck[i];
      o.push('<option value="cur">지금 장 하나만 — ' + (i + 1) + '번 ' + esc(plainOf(mode === 'quiz' ? '문제 ' + (i + 1) : cs.t)) + '</option>');
    }
    ks.forEach(function (k) {
      var m = opts.menu[k], tt = plainOf(m.title), n = m.run.deck.length;
      o.push('<option value="' + k + '"' + (k === curK ? ' selected' : '') + '>' + esc(tt) +
        (/\d+\s*장/.test(tt) ? '' : ' · ' + n + '장') + '</option>');
    });
    var pd = document.createElement('div');
    pd.id = 'bp-pd';
    pd.innerHTML =
      '<div class="dlg" role="dialog" aria-label="슬라이드 인쇄">' +
      '<h3>🖨️ 슬라이드 인쇄 · PDF</h3>' +
      (o.length ?
        '<div class="k">무엇을</div><select class="p-rng">' + o.join('') + '</select>' +
        '<div class="k">누구용</div>' +
        '<label><input type="radio" name="bp-pk" class="p-stu" checked><span><b>학생용 활동지</b>' +
          '<small>설명 그림과 표기를 보며 근거를 적습니다. 형성평가 묶음은 문제와 보기만 인쇄합니다.</small></span></label>' +
        '<label><input type="radio" name="bp-pk" class="p-tea"><span><b>교사용</b>' +
          '<small>빈칸에 답을 채우고, 그림 이름표도 보이고, 퀴즈 정답·해설까지 넣습니다.</small></span></label>' +
        '<div class="k">한 쪽(A4 세로)에</div>' +
        '<label><input type="radio" name="bp-pp" class="p-two" checked><span>슬라이드 2장 — 종이 아낌</span></label>' +
        '<label><input type="radio" name="bp-pp"><span>슬라이드 1장 — 그림·글자 크게</span></label>' +
        '<div class="k">넣을 것</div>' +
        '<label><input type="checkbox" class="p-ask" checked><span>같이 복습하자 · 질문과 기록란</span></label>' +
        '<label><input type="checkbox" class="p-quiz" checked><span>교사용 복습 근거와 풀이</span></label>' +
        '<label><input type="checkbox" class="p-who" checked><span>학생용 머리에 반·번호·이름 칸</span></label>' +
        '<div class="note">인쇄 창이 뜨면 <b>대상(프린터)</b>을 <b>「PDF로 저장」</b>으로 바꾸면 PDF 가 됩니다. 그대로 종이로 뽑아도 됩니다.<br>' +
          '교사용에는 답이 들어 있습니다. 학생에게 보이지 않게 다뤄 주세요.</div>'
        : '<div class="note">이 도구에는 인쇄할 슬라이드가 없습니다.</div>') +
      '<div class="msg"></div>' +
      '<div class="row"><button type="button" class="p-no">닫기</button>' +
      (o.length ? '<button type="button" class="go p-go">🖨️ 인쇄 창 열기</button>' : '') + '</div></div>';
    document.body.appendChild(pd);
    var q = function (s) { return pd.querySelector(s); };
    var shut = function () {
      if (pd.parentNode) pd.parentNode.removeChild(pd);
      document.removeEventListener('keydown', onKey, true);
    };
    var onKey = function (e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    document.addEventListener('keydown', onKey, true);
    pd.addEventListener('click', function (e) { if (e.target === pd) shut(); });
    q('.p-no').onclick = shut;
    if (!o.length) return;
    q('.p-go').onclick = function () {
      var go = q('.p-go');
      var c = {
        range: q('.p-rng').value, teacher: q('.p-tea').checked, per: q('.p-two').checked ? 2 : 1,
        ask: q('.p-ask').checked, quiz: q('.p-quiz').checked, who: q('.p-who').checked
      };
      go.disabled = true; go.textContent = '만드는 중…';
      printBuild(c).then(shut, function (err) {
        go.disabled = false; go.textContent = '🖨️ 인쇄 창 열기';
        q('.msg').textContent = '만들지 못했습니다: ' + (err && err.message || err);
      });
    };
  }

  /* 학생용 빈칸 — 글자는 아예 넣지 않는다(종이에 숨긴 글자는 PDF 에서 긁혀 나온다).
     폭은 세 가지뿐 — 답 길이를 그대로 따르면 그것이 힌트가 된다. */
  function blanksPrint(p, T) {
    return String(p == null ? '' : p).replace(/\{\{([\s\S]+?)\}\}/g, function (_, a) {
      if (T) return '<span class="bp-bl on ps-bl ps-fill">' + esc(a) + '</span>';
      var L = plainOf(a).length;
      return '<span class="bp-bl ps-bl" style="width:' + (L <= 3 ? 5 : L <= 7 ? 8 : 11) + 'em"></span>';
    });
  }

  /* 학생용 — 그 장의 빈칸 답이 그림·캡션 글자에 그대로 있으면 ? 로 바꾼다.
     fig.js labels:false 로 이미 가려진 이름표(.fig-nolabel .fig-ans)는 종이에도 안 나오므로 건드리지 않는다. */
  function maskAns(html, ans) {
    var keys = [];
    ans.forEach(function (a) { var k = a.replace(/\s+/g, ''); if (k && keys.indexOf(k) < 0) keys.push(k); });
    if (!keys.length) return { html: html, n: 0 };
    var tp = document.createElement('template'); tp.innerHTML = html;
    var w = document.createTreeWalker(tp.content, NodeFilter.SHOW_TEXT), t, nodes = [], n = 0;
    while ((t = w.nextNode())) nodes.push(t);
    var hits = function (flat) {
      return keys.some(function (k) { return k.length < 2 ? flat === k : flat.indexOf(k) >= 0; });
    };
    nodes.forEach(function (t) {
      var v = t.nodeValue, par = t.parentNode;
      if (!v || !v.trim() || !par || !par.closest) return;
      if (par.closest('style,script,.fig-nolabel .fig-ans')) return;
      if (!hits(v.replace(/\s+/g, ''))) return;
      var out = v;
      ans.forEach(function (a) { if (a.length >= 2) out = out.split(a).join('?'); });
      if (hits(out.replace(/\s+/g, ''))) out = '?';     /* 띄어쓰기가 달라 못 바꿨으면 통째로 */
      t.nodeValue = out; n++;
    });
    /* 답이 여러 조각(<tspan>·<b> 등)에 나뉘어 있으면 위에서 못 잡는다 —
       그 답을 품은 가장 안쪽 요소의 글자를 통째로 ? 로 바꾼다 */
    var long = keys.filter(function (k) { return k.length >= 2; });
    /* 글자 칸만 바꾼다 — SVG 의 <text>, 또는 안에 그림이 없는 HTML 요소.
       <svg>·<g> 를 통째로 바꾸면 그림이 지워진다(따로 떨어진 이름표 둘이 이어져 답처럼 읽힌 경우). */
    var SVGNS = 'http://www.w3.org/2000/svg';
    var holds = function (el) {
      if (el.namespaceURI === SVGNS ? el.localName !== 'text' && el.localName !== 'tspan' : el.querySelector('svg,img,canvas')) return false;
      if (el.closest('style,script,.fig-nolabel .fig-ans')) return false;
      var f = (el.textContent || '').replace(/\s+/g, '');
      return long.some(function (k) { return f.indexOf(k) >= 0; });
    };
    for (var guard = 0; long.length && guard < 60; guard++) {
      var all = tp.content.querySelectorAll('*'), deep = null;
      for (var k = all.length - 1; k >= 0 && !deep; k--) {
        if (!holds(all[k])) continue;
        var kid = false;
        for (var c = all[k].firstElementChild; c && !kid; c = c.nextElementSibling) kid = holds(c);
        if (!kid) deep = all[k];
      }
      if (!deep) break;
      deep.textContent = '?'; n++;
    }
    return { html: tp.innerHTML, n: n };
  }

  function slidePrint(s, n, kind, c, sourceDeck) {
    var T = c.teacher, h;
    if (kind === 'quiz' || kind === 'assessment') {
      h = '<div class="ps-h"><span class="ps-n">' + n + '</span>' +
          (s.src ? '<span class="ps-u">' + esc(plainOf(s.src)) + '</span>' : '') + '<b>문제 ' + n + '</b></div>' +
        '<div id="bp-in" class="ps-in"><div class="ps-q">' + (s.q || '') + '</div>' +
        assessmentFigure(s) +
        '<div class="ps-opts">' + (s.o || []).map(function (t, k) {
          var ok = T && k === s.a;
          return '<div class="ps-o' + (ok ? ' ok' : '') + '"><b>' + (PCIRC[k] || k + 1) + '</b> ' + t + (ok ? ' ✔' : '') + '</div>';
        }).join('') + '</div>' +
        (T ? '<div class="ps-exp"><b>정답 ' + (PCIRC[s.a] || (s.a + 1)) + '</b> ' + (s.e || '') + '</div>' : '') + '</div>';
      return { html: h, masked: 0 };
    }
    var fig = figHtml(s) + (s.cap ? '<div class="bp-cap">' + s.cap + '</div>' : '');
    var reason = c.quiz && T && reviewReason(s) ? '<div class="ps-exp"><b>함께 확인할 근거</b><br>' + reviewReason(s) + '</div>' : '';
    h = '<div class="ps-h"><span class="ps-n">' + n + '</span>' +
        (s.u ? '<span class="ps-u">' + esc(plainOf(s.u)) + '</span>' : '') + '<b>' + (s.t || '') + '</b></div>' +
      '<div id="bp-in" class="ps-in">' + fig +
      pointsHTML(s, function (p) { return blanksPrint(p,T); }, 'ps-pts', sourceDeck) +
      (c.ask ? '<div class="ps-ask"><b>같이 복습하자</b> · ' + reviewQuestion(s) + (T ? '' : '<div class="ps-lines"></div>') + '</div>' : '') +
      reason + '</div>';
    return { html: unlockedHtml(h), masked: 0 };
  }

  /* 페이지의 꾸밈을 가져간다 — 그림 색(CSS 변수)·fig.js·도구 전용 class.
     뷰어 자체 꾸밈(#bp-css)은 화면용(vh)이라 뺀다. */
  function pageStyles() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('style,link[rel~="stylesheet"]'), function (el) {
      if (el.id === 'bp-css' || el.id === 'pe-ui-css') return;
      if (el.tagName === 'LINK') out.push('<link rel="stylesheet" href="' + esc(el.href).replace(/"/g, '&quot;') + '">');
      else out.push('<style>' + el.textContent + '</style>');
    });
    return out.join('');
  }
  /* 그림이 페이지 본문의 <symbol>·<linearGradient> 를 #id 로 부르는 도구가 있다 — 그 정의 SVG 를 같이 싣는다 */
  function svgDefs(html) {
    var ids = [], re = /(?:href="#|url\(#)([^")\s]+)/g, m, out = [], seen = [];
    while ((m = re.exec(html))) if (ids.indexOf(m[1]) < 0) ids.push(m[1]);
    ids.forEach(function (id) {
      if (html.indexOf('id="' + id + '"') >= 0) return;
      var el = document.getElementById(id), sv = el && el.closest && el.closest('svg');
      if (sv && seen.indexOf(sv) < 0) { seen.push(sv); out.push(sv.outerHTML); }
    });
    return out.length ? '<div style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">' + out.join('') + '</div>' : '';
  }

  var PRINT_CSS =
    '@page{size:A4;margin:12mm 12mm 14mm}' +
    '@page{@bottom-center{content:counter(page) " / " counter(pages);font-size:9pt;color:#666}}' +
    'html,body{margin:0!important;padding:0!important;background:#fff!important;color:#000!important;display:block!important;' +
    'width:auto!important;height:auto!important;min-height:0!important;overflow:visible!important;' +
    'font-family:"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",sans-serif!important;font-size:10.5pt!important;line-height:1.5!important;' +
    '-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body::before,body::after{display:none!important}' +
    '.ps-page{width:186mm;margin:0 auto}' +
    '.ps-page+.ps-page{break-before:page;page-break-before:always}' +
    '.ps-top{border:2px solid #000;border-radius:3px;padding:6px 10px;margin:0 0 4mm;display:flex;align-items:center;gap:12px}' +
    '.ps-top .t{flex:1;min-width:0}.ps-top .t b{display:block;font-size:13.5pt;line-height:1.3}.ps-top .t span{font-size:9.5pt;color:#333}' +
    '.ps-top .kind{font-size:11pt;font-weight:800;border:1.5px solid #000;padding:3px 9px;border-radius:3px;white-space:nowrap}' +
    '.ps-top .kind.ans{background:#000;color:#fff}' +
    '.ps-top .who{display:flex;gap:6px;font-size:9.5pt;white-space:nowrap}' +
    '.ps-top .who span{border-bottom:1px solid #000;min-width:46px;padding:0 3px 1px}.ps-top .who span.nm{min-width:86px}' +
    '.ps-sl{border:1.5px solid #9aa3b5;border-radius:8px;padding:3mm 4mm 2.5mm;margin:0 0 4mm;break-inside:avoid;page-break-inside:avoid;background:#fff;color:#000}' +
    '.ps-sl:last-child{margin-bottom:0}' +
    '.ps-h{display:flex;align-items:baseline;gap:8px;border-bottom:1.5px solid #c9d0dd;padding-bottom:1.6mm;margin-bottom:2.4mm}' +
    '.ps-n{font-weight:900;background:#2b2f3a;color:#fff;border-radius:5px;padding:0 6px;font-size:9.5pt;flex-shrink:0}' +
    '.ps-u{font-size:9pt;color:#3361e0;font-weight:800;flex-shrink:0}' +
    '.ps-h b{font-size:12.5pt;font-weight:900;line-height:1.3}' +
    '.ps-in{display:block!important;min-height:0!important;padding:0!important;margin:0!important;gap:0!important}' +
    '.ps-sl .bp-fig{border:1px solid #d5dbe6;border-radius:6px;padding:2mm;margin:0 0 2mm;display:flex;align-items:center;' +
    'justify-content:center;background:#fff;overflow:hidden;position:relative}' +
    '.ps-sl .bp-fig>div{width:100%;min-width:0}' +
    '.ps-sl .bp-fig svg:not(svg svg){width:100%;height:auto;max-height:64mm}' +
    '.ps-sl .bp-fig img{max-width:100%;max-height:64mm;object-fit:contain}' +
    'body.one .ps-sl .bp-fig svg:not(svg svg){max-height:120mm}body.one .ps-sl .bp-fig img{max-height:120mm}' +
    '.ps-sl .bp-fig.ps-multi svg:not(svg svg){width:auto;max-width:100%;max-height:30mm}' +
    '#bp.ps-root{position:static;display:block;background:none;color:#000}' +
    /* 「빈칸 다 열 때까지 그림 흐림」(공업일반·재료기호의 .gi-veil) — 종이에서는 빈칸을 열 수가 없어
       흐린 그림만 남는다. 학생용은 위의 maskAns 가 그림 속 답 글자를 ? 로 바꿔 두므로 흐림은 걷는다. */
    '.ps-root .gi-veil{filter:none!important;opacity:1!important}.ps-root .gi-vw::after{display:none!important}' +
    '.ps-sl .bp-cap{text-align:center;font-size:9pt;color:#333;margin:-1mm 0 2mm}' +
    '.ps-pts{margin:0 0 2mm;padding:0 0 0 5mm}.ps-pts li{margin:0 0 1.1mm}' +
    '.ps-pts b{color:#000}' +
    '.ps-sl .ps-bl{display:inline-block;min-width:4em;height:1.2em;vertical-align:-.25em;margin:0 .2em;border-bottom:1.4px solid #000;' +
    'background:none;color:#000;padding:0;border-radius:0}' +
    '.ps-sl .ps-bl.ps-fill{height:auto;min-width:0;padding:0 .25em;color:#1f4fd6;font-weight:800;border-bottom-color:#1f4fd6;vertical-align:baseline}' +
    '.ps-ask{border-left:4px solid #e3a000;background:#fff7e0;padding:1.4mm 3mm;margin:0 0 2mm;font-weight:700}' +
    '.ps-lines{height:12mm;margin-top:1mm;background:repeating-linear-gradient(to bottom,transparent 0,transparent 5.7mm,#8a8a8a 5.7mm,#8a8a8a 6mm)}' +
    '.ps-quiz{margin:0 0 1mm}.ps-q{font-weight:800;margin:0 0 1mm}' +
    '.ps-opts{display:grid;grid-template-columns:1fr 1fr;gap:.8mm 6mm}' +
    '.ps-o{padding-left:1.4em;text-indent:-1.4em}.ps-o b{margin-right:.25em}' +
    '.ps-o.ok{font-weight:800;text-decoration:underline;text-underline-offset:2px}' +
    '.ps-exp{margin-top:1.5mm;padding:1.4mm 3mm;border-left:3px solid #000;background:#f2f2f2;font-size:.95em}' +
    '.ps-exp>b:first-child{margin-right:.4em}' +
    '.ps-foot{font-size:8.5pt;color:#555;margin-top:2mm}';

  /* 링크에는 장의 식별자만 보낸다. 잠긴 도구는 기존 인증을 거쳐 open()을 호출해야 원고가 생긴다. */
  function materialId(s) {
    if (s.materialId) return String(s.materialId);
    var name = [s.materialScope || opts.title, s.u, s.t].join('|'), hash = 2166136261;
    for (var n = 0; n < name.length; n++) hash = Math.imul(hash ^ name.charCodeAt(n), 16777619);
    return 's-' + (hash >>> 0).toString(36);
  }

  function openLinkedSheet() {
    var student = initialMaterial.get('bp-sheet'), target = student || initialMaterial.get('bp-slide');
    if (!target) return;
    for (var k = 0; k < opts.menu.length; k++) {
      var run = opts.menu[k].run;
      if (!run || (run.kind || 'lesson') !== 'lesson') continue;
      var at = (run.deck || []).findIndex(function (s) { return materialId(s) === target; });
      if (at < 0) continue;
      initialMaterial.delete('bp-sheet'); initialMaterial.delete('bp-slide');
      var hint = $('bp-entry-hint'); if (hint) hint.remove();
      start(k, at);
      if (student) openSheet(true);
      return;
    }
  }

  function loadRelated() {
    if (global.SlideRelated) return Promise.resolve(global.SlideRelated);
    if (!relatedReady) relatedReady = new Promise(function (resolve) {
      var script = document.createElement('script');
      script.onload = function () { resolve(global.SlideRelated); };
      script.onerror = function () { relatedReady = null; resolve(null); };
      script.src = relatedScript; document.head.appendChild(script);
    });
    return relatedReady;
  }

  var worksheetAPI;
  function loadWorksheetAPI() {
    if(global.WorksheetSubmit)return Promise.resolve(global.WorksheetSubmit);
    if(!worksheetAPI)worksheetAPI=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=new URL('worksheet-submit.js',relatedScript).href;
      script.onload=()=>resolve(global.WorksheetSubmit);
      script.onerror=()=>{worksheetAPI=null;reject(Error('제출 도구를 불러오지 못했습니다.'));};
      document.head.append(script);
    });
    return worksheetAPI;
  }

  function openSheet(studentLink) {
    if (mode !== 'lesson' || !deck[i] || $('bp-sheet')) return;
    var s = deck[i], id = materialId(s), key = location.pathname + '|' + id;
    var share = new URL(location.href);
    share.search = ''; share.hash = ''; share.searchParams.set('bp-sheet', id);
    var dlg = document.createElement('dialog');
    dlg.id = 'bp-sheet'; dlg.setAttribute('aria-labelledby','bp-sheet-title');
    dlg.innerHTML = '<nav class="sheet-nav"><button type="button" class="sheet-back">보던 장으로</button>' +
      '<button type="button" class="sheet-print">이 장 A4 인쇄</button>' +
      '<a class="sheet-link" target="_blank" rel="noopener">학생용 주소 열기</a></nav>' +
      '<div class="sheet-case"></div><label>내 답<textarea class="sheet-answer"></textarea></label>' +
      '<label>근거로 짚은 곳<textarea class="sheet-evidence"></textarea></label><div class="sheet-submit"></div><div class="sheet-related"></div>' +
      '<p class="sheet-status" role="status"></p>';
    root.appendChild(dlg);
    function find(selector) { return dlg.querySelector(selector); }
    if(!initialMaterial.has('rc'))find('.sheet-link').href = share.href;
    var content = find('.sheet-case');
    var drawingHost = $('bp-in');
    content.innerHTML = '<p class="sheet-caption"></p><h2 id="bp-sheet-title"></h2>' +
      '<div class="sheet-source-figure"></div>' + (s.cap ? '<p class="sheet-caption">'+s.cap+'</p>' : '') +
      pointsHTML(s, function (p) { return blanksPrint(p,false); }, 'sheet-points') +
      '<h3>같이 복습하자</h3><div class="sheet-prompt">'+reviewQuestion(s)+'</div>';
    content.querySelector('h2').textContent = plainOf(s.t || '');
    content.querySelector('p').textContent = plainOf(s.u || opts.menu[curK].title);
    unlockTeaching(content);
    content.querySelectorAll('button,input,textarea').forEach(function (el) { el.remove(); });
    content.querySelectorAll('a').forEach(function (el) { el.replaceWith(document.createTextNode(el.textContent)); });
    content.querySelectorAll('li').forEach(function (el) { if (!el.textContent.replace(/[\s·]/g,'') && !el.querySelector('.ps-bl')) el.remove(); });
    // 원래 수업 화면에서 나중에 그리는 SVG와 인증 뒤 채워지는 이미지 주소도 같은 장에 반영한다.
    var sheetFigure = find('.sheet-source-figure'), previousFigure;
    function refreshFigure() {
      var shown = drawingHost.querySelector('.bp-fig');
      var source = shown ? shown.outerHTML : figHtml(s);
      if (previousFigure === source) return;
      previousFigure = source;
      sheetFigure.innerHTML = source;
      unlockTeaching(sheetFigure);
      sheetFigure.querySelectorAll('button,input,textarea').forEach(function (el) { el.remove(); });
      sheetFigure.querySelectorAll('a').forEach(function (el) { el.replaceWith(document.createTextNode(el.textContent)); });
    }
    refreshFigure();
    var figureObserver = new MutationObserver(refreshFigure);
    figureObserver.observe(drawingHost,{subtree:true,childList:true,attributes:true,characterData:true});
    dlg.addEventListener('close',function () { figureObserver.disconnect(); },{once:true});
    var answer = find('.sheet-answer'), evidence = find('.sheet-evidence');
    var noteKey = 'bp-student-sheet:' + key;
    try {
      var draft = JSON.parse(sessionStorage.getItem(noteKey) || '{}');
      answer.value = draft.answer || ''; evidence.value = draft.evidence || '';
    } catch (ignore) { /* 저장할 수 없는 PC에서도 입력·인쇄는 동작한다. */ }
    function save() {
      try { sessionStorage.setItem(noteKey, JSON.stringify({answer:answer.value,evidence:evidence.value})); } catch (ignore) {}
    }
    answer.oninput = evidence.oninput = save;
    const submission=find('.sheet-submit');
    function connectSubmission(){
      loadWorksheetAPI().then(api=>{
        if(!dlg.isConnected)return;
        find('.sheet-link').href=api.carry(share.href);
        submission.replaceChildren();
        api.mount(submission,()=>({
          title:plainOf(s.t),unit:plainOf(s.u || opts.menu[curK].title),
          course:plainOf(document.querySelector('script[data-tool][src*="/collector.js"]')?.dataset.tool || opts.title || document.title),
          fields:[{label:'내 답 · '+plainOf(reviewQuestion(s)),value:answer.value},
                  {label:'근거로 짚은 곳',value:evidence.value}]
        }));
      }).catch(()=>{
        const retry=document.createElement('button');retry.type='button';retry.textContent='활동지 제출 도구 다시 열기';
        retry.onclick=connectSubmission;submission.replaceChildren(retry);
      });
    }
    connectSubmission();
    find('.sheet-back').onclick = function () { dlg.close(); };
    dlg.addEventListener('close', function () { dlg.remove(); $('bp-sheet-button').focus(); });
    find('.sheet-print').onclick = function () {
      refreshFigure();
      var body = content.innerHTML + '<p><b>내 답</b></p><div class="sheet-printed">'+esc(answer.value)+'</div>' +
        '<p><b>근거로 짚은 곳</b></p><div class="sheet-printed">'+esc(evidence.value)+'</div>';
      printBuild({range:'cur',per:1,who:true,teacher:false,sheet:body}).catch(function () {
        find('.sheet-status').textContent = '인쇄 창을 열지 못했습니다. 다시 눌러 주세요.';
      });
    };
    var area = find('.sheet-related'), items = Array.isArray(s.materials) ? s.materials : [];
    loadRelated().then(function (api) {
      if (!dlg.isConnected) return;
      if (api) area.appendChild(api.create({key:key,items:items,editable:!studentLink && !studentEntry}));
      else if (items.length) {
        var h = document.createElement('h3'); h.textContent='관련 자료'; area.appendChild(h);
        items.forEach(function (item) {
          var line = document.createElement('p');
          if (item.url) {
            var u = new URL(item.url,location.href);
            if (!/^https?:$/.test(u.protocol) && !(location.protocol === 'file:' && u.protocol === 'file:')) return;
            var a = document.createElement('a'); a.textContent=item.label; a.href=u.href; a.target='_blank'; a.rel='noopener'; line.appendChild(a);
          } else line.textContent = [item.label,item.note].filter(Boolean).join(' · ');
          area.appendChild(line);
        });
      }
    });
    dlg.showModal();
  }

  function printBuild(c) {
    var list, rng;
    if (c.range === 'cur') {
      list = [{ s: deck[i], n: i + 1, kind: mode }];
      rng = plainOf((opts.menu[curK] || {}).title) + ' · ' + (i + 1) + '번 장';
    } else {
      var m = opts.menu[+c.range], r = m.run;
      list = r.deck.map(function (s, k) { return { s: s, n: k + 1, kind: r.kind || 'lesson' }; });
      rng = plainOf(m.title);
    }
    var sourceDeck = c.range === 'cur' ? deck : opts.menu[+c.range].run.deck;
    var T = c.teacher, masked = 0;
    var sl = list.map(function (x) {
      if (c.sheet) return '<article class="ps-sl">' + c.sheet + '</article>';
      var r = slidePrint(x.s, x.n, x.kind, c, sourceDeck); masked += r.masked;
      return '<article class="ps-sl">' + r.html + '</article>';
    });
    var tool = plainOf(opts.title || document.title).replace(/^[^0-9A-Za-z가-힣]+/, '');
    var top = '<div class="ps-top"><div class="t"><b>' + esc(tool) + '</b><span>' + esc(rng) + ' · 슬라이드 ' + list.length + '장</span></div>' +
      (!T && c.who ? '<div class="who">반 <span></span> 번호 <span></span> 이름 <span class="nm"></span></div>' : '') +
      '<div class="kind' + (T ? ' ans' : '') + '">' + (T ? '교사용 (정답)' : '학생 활동지') + '</div></div>';
    var pages = [];
    for (var k = 0; k < sl.length; k += c.per)
      pages.push('<section class="ps-page">' + (k ? '' : top) + sl.slice(k, k + c.per).join('') + '</section>');
    var body = pages.join('');
    var title = tool + ' ' + rng + ' ' + (T ? '교사용' : '학생용');
    var hc = document.documentElement.className, hs = document.documentElement.getAttribute('style');
    var bc = String(document.body.className || '').replace(/\bbp-[\w-]+/g, '').trim();
    var html = '<!doctype html><html lang="ko"' + (hc ? ' class="' + esc(hc) + '"' : '') +
      (hs ? ' style="' + esc(hs).replace(/"/g, '&quot;') + '"' : '') + '><head><meta charset="utf-8">' +
      '<base href="' + esc(location.href).replace(/"/g, '&quot;') + '"><title>' + esc(title) + '</title>' +
      pageStyles() + '<style>' + PRINT_CSS + '</style></head><body class="' + esc(bc) + (c.per === 1 ? ' one' : '') + '">' +
      /* id="bp" — 도구가 lesson.js 에 둔 `#bp .bp-fig …` 꾸밈(기호 칸 크기 등)이 종이에도 듣게 */
      svgDefs(body) + '<div id="bp" class="ps-root">' + body + '</div></body></html>';
    global.BoardPro.lastPrint = { title: title, slides: list.length, masked: masked, teacher: T, per: c.per };
    return printHTML(html, title, c.per);
  }

  function printHTML(html, title, per) {
    return new Promise(function (resolve, reject) {
      var old = $('bp-pframe'); if (old) old.parentNode.removeChild(old);
      var fr = document.createElement('iframe');
      fr.id = 'bp-pframe'; fr.setAttribute('aria-hidden', 'true'); fr.title = 'print';
      fr.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;visibility:hidden';
      document.body.appendChild(fr);
      var d = fr.contentDocument;
      d.open(); d.write(html); d.close();
      [].slice.call(d.images).forEach(function (im) { im.loading = 'eager'; });
      var wait = [].slice.call(d.images).map(function (im) {
        return im.complete ? Promise.resolve() : new Promise(function (ok) { im.onload = im.onerror = ok; setTimeout(ok, 8000); });
      });
      /* 글꼴·스타일시트가 늦게 오면 높이를 잘못 잰다 — 그것도 기다린다(최대 3초) */
      var fonts = d.fonts && d.fonts.ready ? Promise.race([d.fonts.ready, new Promise(function (ok) { setTimeout(ok, 3000); })]) : Promise.resolve();
      /* 그림 칸에 SVG 가 여럿(기호 모음 등)이면 하나하나를 종이 폭으로 늘리지 않는다 */
      [].slice.call(d.querySelectorAll('.bp-fig')).forEach(function (f) {
        var top = [].slice.call(f.querySelectorAll('svg')).filter(function (s) { return !s.parentNode.closest('svg'); });
        if (top.length > 1) f.classList.add('ps-multi');
      });
      Promise.all(wait.concat([fonts])).then(function () {
        try { fitPages(d, per); } catch (e) { /* 맞추기에 실패해도 인쇄는 한다 */ }
        var w = fr.contentWindow, oldTitle = document.title;
        document.title = title;                          /* PDF 파일 이름 기본값 */
        var done = function () { document.title = oldTitle; };
        w.addEventListener('afterprint', done);
        try { w.focus(); w.print(); } catch (e) { done(); reject(e); return; }
        setTimeout(done, 1500);
        global.BoardPro.lastPrint.frame = fr;
        resolve();
      }, reject);
    });
  }

  /* 한 쪽에 정한 장수가 꼭 들어가도록 — 넘치는 장만 통째로 줄인다(zoom).
     쓸 수 있는 높이 = A4 297mm − 위아래 여백 26mm − 첫 쪽 머리. 조금 남겨 둔다. */
  function fitPages(d, per) {
    var H = (297 - 26 - 3) * MM;
    [].slice.call(d.querySelectorAll('.ps-page')).forEach(function (pg) {
      var top = pg.querySelector('.ps-top');
      var avail = H - (top ? top.getBoundingClientRect().height + 4 * MM : 0);
      var cap = (avail - (per - 1) * 4 * MM) / per;
      [].slice.call(pg.querySelectorAll('.ps-sl')).forEach(function (el) {
        /* 줄이면 안쪽 폭이 넓어져 글줄·그림이 다시 배치되므로 한 번에 안 맞는다 — 맞을 때까지 몇 번 잰다 */
        var z = 1;
        for (var t = 0; t < 8; t++) {
          var h = el.getBoundingClientRect().height;
          if (h <= cap || z <= 0.45) break;
          z = Math.max(0.45, Math.floor(z * cap / h * 100 - 1) / 100);
          el.style.zoom = z;
        }
      });
    });
  }

  /* ═════════ 열고 닫기 ═════════ */
  function actualOrder() {
    const menus = opts.menu.map((item,k)=>({item,k,run:item.run || {}}))
      .filter(x=>(x.run.kind || 'lesson')==='lesson' && Array.isArray(x.run.deck) && x.run.deck.length);
    const whole = menus.filter(x=>/전체|모든 장|모두 이어/.test(x.item.title || ''))
      .sort((a,b)=>b.run.deck.length-a.run.deck.length)[0];
    const sources = whole ? [whole,...menus.filter(x=>x!==whole)] : menus;
    const groups = [], used = new Map();
    let number = 0;
    for(const {item,k,run} of sources) {
      const seen = new Map();
      run.deck.forEach((s,at)=>{
        const signature = JSON.stringify([materialId(s),s.u,s.t,s.ask,s.cap,s.pts,s.fig,s.ansq]);
        const occurrence = 1 + (seen.get(signature) || 0);
        seen.set(signature,occurrence);
        if(occurrence<=(used.get(signature)||0))return;
        const unit = plainOf(s.u || item.title || '수업');
        let group=groups[groups.length-1];
        if(!group || group.name!==unit){group={name:unit,items:[]};groups.push(group);}
        group.items.push({slide:s,k,at,number:++number,title:plainOf(s.t || s.title || s.ask || ('수업 '+number))});
      });
      seen.forEach((n,key)=>used.set(key,Math.max(n,used.get(key)||0)));
    }
    return groups;
  }

  function showCourseOrder() {
    if (!orderViewReady) {
      orderViewReady=global.BoardOrderView ? Promise.resolve() : new Promise((ok,bad)=>{
        const script=document.createElement('script');
        script.src=new URL('board-order.js',relatedScript).href;script.onload=ok;script.onerror=bad;document.head.append(script);
      });
    }
    orderViewReady.then(()=>{
      const groups=actualOrder();
      if (!groups.length || root.hidden) return;
      global.BoardOrderView.open({title:plainOf(opts.title || '교사용 슬라이드'),groups,
        active:mode==='lesson' && curK>=0 ? deck[i] : null,student:studentEntry,
        onChoose:(row,sheet)=>{start(row.k,row.at);if(sheet)openSheet(true);}
      });
    }).catch(()=>{orderViewReady=null;const b=$('bp-order-menu');b.textContent='목차 다시 열기';});
  }

  function withAssessmentMenus(menu) {
    var entries = menu.slice(), units = new Map();
    menu.forEach(function (m) {
      var run = m.run || {};
      if ((run.kind || 'lesson') !== 'lesson') return;
      (run.deck || []).forEach(function (s) {
        var name = s.u || m.title;
        if (!units.has(name)) units.set(name, new Set());
        units.get(name).add(s);
      });
    });
    units.forEach(function (slides, name) {
      var questions = [];
      slides.forEach(function (s) {
        var q = s.assessment;
        if (!q && s.ansq && s.anso && s.anso.length && Number.isInteger(s.ansa)) {
          var order = optOrder(s);
          q = { q: s.ansq, o: order.map(function (k) { return s.anso[k]; }),
            a: order.indexOf(s.ansa), e: s.anse, src: name };
          if (/그림|도면에서|표에서|회로에서/.test(plainOf(s.ansq))) q.sourceFigure = s;
        }
        if (!q || !Array.isArray(q.o) || !q.q || !Number.isInteger(q.a) || q.a < 0 || q.a >= q.o.length) return;
        questions.push(Object.assign({}, q, {q: unlockedHtml(q.q), o: q.o.map(unlockedHtml), e: unlockedHtml(q.e || '')}));
      });
      if (questions.length) entries.push({title: name + ' · 형성평가', icon: '✎',
        desc: '짝 실습 후 · ' + questions.length + '문항', run: {kind: 'assessment', deck: questions}});
    });
    return entries;
  }

  function open(o) {
    opts = Object.assign({}, o, {menu: withAssessmentMenus((o && o.menu) || [])});
    build();
    root.hidden = false;
    document.body.classList.add('bp-open');
    $('bp-menu').querySelector('h1').textContent = opts.title || '📽️ 수업 슬라이드';
    var hasLessons = opts.menu.some(function (m) { const r=m.run || {}; return (r.kind || 'lesson') === 'lesson' && Array.isArray(r.deck) && r.deck.length; });
    $('bp-menu').querySelector('p').innerHTML = hasLessons ?
      '단원을 골라 그림을 설명하고 <b>같이 복습하자</b>를 누르세요.' +
      (opts.menu.some(function (m) { return m.run && m.run.kind === 'assessment'; }) ?
        ' 짝 실습을 마치면 해당 단원의 <b>형성평가</b>를 여세요.' : '') : opts.sub || '';
    $('bp-grid').innerHTML = (opts.menu || []).map(function (m, k) {
      return '<button type="button" class="bp-card' + (m.wide ? ' wide' : '') + '" data-k="' + k + '">' +
        (m.icon ? '<div class="ic">' + m.icon + '</div>' : '') +
        '<div class="tt">' + esc(m.title) + (m.run && m.run.kind === 'lesson' ? ' · 설명과 복습' : '') + '</div>' +
        (m.desc ? '<div class="ds">' + m.desc + '</div>' : '') + '</button>';
    }).join('');
    $('bp-order-menu').hidden = $('bp-order-head').hidden = !hasLessons;
    $('bp-order-menu').onclick = showCourseOrder;
    curK = -1;
    $('bp-mprint').hidden = !printDecks().length;
    fit();
    menu();
    if (wantsOrder) {
      wantsOrder=false;initialMaterial.delete('bp-slide');initialMaterial.delete('bp-sheet');
      const entryHint=$('bp-entry-hint');if(entryHint)entryHint.remove();
      queueMicrotask(showCourseOrder);
    } else openLinkedSheet();
  }

  function close() {
    if (!root) return;
    if ($('bp-order-dialog')) $('bp-order-dialog').close();
    if ($('bp-sheet')) $('bp-sheet').close();
    if (tmId) { clearInterval(tmId); tmId = null; }
    setTool('none');
    strokes = []; redraw();
    root.hidden = true;
    $('bp-bar').hidden = true;
    $('bp-pop').classList.remove('on');
    $('bp-menu').classList.remove('on');
    $('bp-curtain').classList.remove('on');
    Array.prototype.forEach.call(document.querySelectorAll('.bp-ov'), function (o) { o.classList.remove('on'); });
    document.body.classList.remove('bp-open');
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    if (opts && opts.onClose) opts.onClose();
  }

  global.BoardPro = { open: open, close: close, menu: menu, print: printOpen, lastPrint: null };
})(window);
