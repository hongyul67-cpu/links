/* ══════════════════════════════════════════════════════════════
   cbt-exam.js — CBT 실전 시험 화면 + 결과 화면 공용 (2026-12-03~)

   왜 만들었나
     CBT 도구 11곳의 실전 시험 화면이 바탕색·답안표 자리·타이머 자리가 제각각이었다.
     실제 시험장 CBT 처럼 「왼쪽 문제 · 오른쪽 답안 표기란 · 위 남은 시간」 한 가지 모양으로 맞춘다.
     회차 고르기·연습·배우기 화면은 도구마다 그대로 두고, 「실전 시험」과 「결과」만 이 파일이 그린다.

   붙이는 법
     <script src="https://hongyul67-cpu.github.io/links/cbt-exam.js"></script>

     CBTExam.start({
       tool:  '전기기능사 필기',                 // 위 띠 왼쪽 이름
       title: '2025년 제4회 CBT 기출복원',        // 위 띠 회차 이름
       items: [ { q:'문제 HTML', o:['보기1','보기2','보기3','보기4'], a:0, e:'해설 HTML',
                  img:'그림', choicesImg:false, subject:'전기이론', no:12 } ],
       minutes: 60,                              // 제한 시간(분). 0 이면 시간 제한 없음
       pass: { score:60, subjectMin:40 },        // 합격 기준(선택). subjectMin 을 주면 과목별 과락도 본다
       img:  async item => '그림 주소',           // (선택) 잠긴 그림은 도구가 풀어서 넘긴다
       css:  '.bogi{…}',                         // (선택) 문제 HTML 에 쓴 도구 전용 class 꾸밈
       who:  '2-3 홍길동',                        // (선택) 위 띠에 찍을 수험자
       onFinish: result => ({ html:'…', after: el => {…} }),   // 채점 뒤 — 도구가 오답노트·계급·제출을 한다
       onExit:   () => {…},                      // 닫을 때(결과 뒤 「닫기」, 시험 중 「그만두기」)
       onRetry:  () => {…},                      // (선택) 「다시 풀기」를 도구가 하고 싶을 때(새 문제 뽑기 등). 없으면 같은 문제로 다시
       retryText:'새 문제로 다시',                // (선택) 그 단추 글자
       above:    '.zoomov,.xptoast',             // (선택) 시험 화면 위로 올라와야 할 도구의 띄움 창(그림 확대·XP 알림 등)
       paint:    node => fillImgs(node),          // (선택) 문제·해설을 그린 뒤 도구가 마저 채울 것(잠긴 그림 data-enc 풀기 등)
       calc:     true,                           // (선택) 위 띠에 🧮 계산기(실제 시험장처럼). 열려 있으면 숫자 키는 계산기로
       practice: true,                           // (선택) 연습 화면 — 고르는 순간 한 번만 채점하고 맞음/틀림·해설을 바로 보여 준다.
                                                 //        시간 제한 없음(minutes 를 주면 그대로), 합격 판정 없음(pass 를 주면 그대로), 끝에 같은 결과 화면
       peek: true,                               // (선택, practice 와 함께) 「정답 보기」 단추(글자를 바꾸려면 peek:'정답 확인') — 고르지 않고 정답·해설을 연다(교실에서 다 같이 푼 뒤).
                                                 //        연 문항은 더 고를 수 없고 틀린 것으로 센다(채점 1회). 이어 풀기는 onChange 의 peeked 를 다시 넘긴다
       // 이어 풀기(새로고침해도 시험이 이어지게) — 도구가 저장했다가 다음 start 에 그대로 돌려준다
       answers:  [null,2,…], endAt: 끝나는 시각(ms), startAt: 시작 시각(ms), peeked: [2,5](정답 보기로 연 문항 번호),
       onChange: st => {…},                      // 답을 고를 때마다 {answers, endAt, startAt, i, peeked}
       weekCode: () => Promise<'12345678'|null>  // (선택) 교사로 열었으면 이번 주 학생 코드 → 결과 화면에 한 줄. 없으면 window.__weekCodeNow 를 씀
     });

     · a 는 0부터(0=①). 배열이면 복수 정답(그중 하나만 골라도 정답).
       multi:true 를 함께 주면 「해당하는 것을 모두 고르는」 문항 — 여러 개를 고르고, 정답 묶음과 똑같아야 정답.
     · subjects:['과목1',…] — 결과 과목 표의 차례
     · pass:false — 합격·불합격 판정 없이 점수만(오답 복습 같은 연습 회차)
     · pass.by:'subjectAvg' — 전체 점수 대신 「과목 점수의 평균」으로 합격을 본다(철도교통안전관리자처럼)
     · q·o·e 는 HTML 로 넣는다(도구 화면과 똑같이).
     · 보기가 그림이면(choicesImg:true 또는 보기 글이 비었으면) 보기 칸에는 번호만 나온다.
     · result = { answers:[골라 둔 보기(0부터)|null…], correct, total, score(100점 환산), pass, sec,
                  bySubject:{과목:{correct,total,score}}, items }
     · onFinish 가 { html, after } 를 돌려주면 결과 화면의 「도구 칸」에 넣는다(계급 상자·결과 제출 단추 등).

   고친 이력
     2026-12-03  처음 만듦 — 실제 시험장 CBT 형식으로 11곳 통일
                 계산기(calc)·이어 풀기(answers·endAt·onChange)·다시 풀기(onRetry)·띄움 창 올리기(above)·paint
                 복수정답 모두 고르기(multi)·과목 평균 합격(pass.by)
     2026-12-03  연습 화면(practice) · css 항목이 실제로 들어가게(시험 화면이 떠 있는 동안만 <style id="cx-tool-css">)
                 폰 폭: 문항이 적으면 접힌 답안 표기란이 아래 띠(답안 제출)를 살짝 덮던 것 — 늘 화면 밖까지 내림
     2026-12-03  결과 화면 「이번 주 학생 코드」 한 줄(교사로 열었을 때만 — cfg.weekCode 또는 window.__weekCodeNow)
     2026-12-03  연습 「정답 보기」(peek) — 신재생 학습 모드의 「정답 확인」을 되살리려고(작업지시-첫화면.md ⑨)
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.CBTExam) return;

  var CIRC = ['①', '②', '③', '④', '⑤'];
  var Z = 2147483500;
  var S = null;          // 지금 시험 상태
  var root = null;

  var CSS =
    '.cx-root{position:fixed;inset:0;z-index:' + Z + ';background:#eef1f5;color:#1b2430;display:flex;flex-direction:column;' +
    'font:15px/1.6 "Malgun Gothic","맑은 고딕","Apple SD Gothic Neo",sans-serif;-webkit-text-size-adjust:100%}' +
    '.cx-root *{box-sizing:border-box}' +
    '.cx-root button{font:inherit;cursor:pointer}' +
    /* 위 띠 */
    '.cx-top{flex:none;display:flex;align-items:center;gap:10px;background:#24324a;color:#fff;padding:8px 14px;min-height:52px;flex-wrap:wrap}' +
    '.cx-top .cx-name{font-weight:800;font-size:15px;white-space:nowrap}' +
    '.cx-top .cx-sub{font-size:13px;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
    '.cx-top .cx-sp{flex:1}' +
    '.cx-time{background:#fff;color:#24324a;border-radius:8px;padding:4px 12px;font-weight:800;font-size:17px;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.cx-time.warn{background:#ffe3e3;color:#c92a2a}' +
    '.cx-time small{font-size:11px;font-weight:600;margin-right:6px;opacity:.75}' +
    '.cx-fs{display:flex;border:1px solid rgba(255,255,255,.35);border-radius:8px;overflow:hidden}' +
    '.cx-fs button{background:transparent;color:#fff;border:0;padding:4px 9px;font-size:13px}' +
    '.cx-fs button.on{background:#fff;color:#24324a;font-weight:800}' +
    '.cx-quit{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:8px;padding:4px 10px;font-size:13px}' +
    /* 가운데 */
    '.cx-main{flex:1;display:flex;min-height:0}' +
    '.cx-q{flex:1;overflow:auto;padding:18px 22px 30px;background:#fff;border-right:1px solid #cfd6e0}' +
    '.cx-qin{max-width:860px;margin:0 auto}' +
    '.cx-qhead{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}' +
    '.cx-qno{font-size:1.35em;font-weight:900;color:#24324a}' +
    '.cx-qsubj{font-size:.8em;color:#5a6878;background:#eef1f5;border-radius:6px;padding:1px 8px}' +
    '.cx-qtext{font-size:1.08em;font-weight:700;line-height:1.65;word-break:keep-all;overflow-wrap:anywhere}' +
    '.cx-img{display:block;max-width:100%;height:auto;margin:12px 0 4px;border:1px solid #d9dee6;border-radius:6px;background:#fff}' +
    '.cx-img.ld{min-height:60px;background:#f3f5f8}' +
    '.cx-multi{margin-top:10px;font-size:.9em;color:#9a3412;background:#fff4e6;border-radius:8px;padding:6px 10px}' +
    '.cx-ch{margin-top:14px;display:flex;flex-direction:column;gap:8px}' +
    '.cx-c{display:flex;align-items:flex-start;gap:10px;text-align:left;width:100%;background:#fff;color:inherit;' +
    'border:1.5px solid #cfd6e0;border-radius:10px;padding:10px 12px;line-height:1.55;word-break:keep-all;overflow-wrap:anywhere}' +
    '.cx-c:hover{border-color:#7a93b8;background:#f7f9fc}' +
    '.cx-c .cx-n{flex:none;width:1.6em;height:1.6em;border-radius:50%;border:1.5px solid #5a6878;display:flex;align-items:center;' +
    'justify-content:center;font-size:.9em;font-weight:800;color:#24324a;margin-top:.05em}' +
    '.cx-c.on{border-color:#24324a;background:#eef3fb}' +
    '.cx-c.on .cx-n{background:#24324a;border-color:#24324a;color:#fff}' +
    '.cx-ch.nums{flex-direction:row;flex-wrap:wrap}' +
    /* 연습(practice) — 고르면 바로 채점 */
    '.cx-c:disabled{cursor:default}' +
    '.cx-c.ok,.cx-c.ok:hover{border-color:#2f9e44;background:#e6f6ea}' +
    '.cx-c.ok .cx-n{background:#2f9e44;border-color:#2f9e44;color:#fff}' +
    '.cx-c.no,.cx-c.no:hover{border-color:#e03131;background:#ffe8e8}' +
    '.cx-c.no .cx-n{background:#e03131;border-color:#e03131;color:#fff}' +
    '.cx-fb{margin-top:14px;padding:9px 12px;border-radius:9px;font-weight:800}' +
    '.cx-fb.ok{background:#e6f6ea;color:#1e7b34}.cx-fb.no{background:#ffe8e8;color:#c92a2a}' +
    '.cx-qin>.cx-ex{margin-top:10px}' +
    '.cx-pnext{margin-top:14px;display:flex;gap:8px;justify-content:flex-end}' +
    '.cx-pchk{margin-top:12px}' +
    '.cx-pbar{margin-top:12px;display:flex;gap:8px;flex-wrap:wrap}.cx-pbar .cx-pchk{margin-top:0}' +
    '.cx-fb.pk{background:#fff4e0;color:#8a5300}' +
    '.cx-ch.nums .cx-c{width:auto;flex:1 1 90px;justify-content:center;align-items:center}' +
    '.cx-ch.nums .cx-c .cx-t{display:none}' +
    /* 답안 표기란 */
    '.cx-sheet{flex:none;width:250px;display:flex;flex-direction:column;background:#f7f9fc;min-height:0}' +
    '.cx-sh-h{flex:none;padding:10px 12px 8px;font-weight:800;font-size:14px;border-bottom:1px solid #cfd6e0;display:flex;justify-content:space-between;align-items:center}' +
    '.cx-sh-h span{font-size:12px;font-weight:600;color:#5a6878}' +
    '.cx-sh-b{flex:1;overflow:auto;padding:4px 6px 10px}' +
    '.cx-row{display:flex;align-items:center;gap:4px;padding:3px 4px;border-radius:6px}' +
    '.cx-row.ok .cx-rn{color:#1e7b34}.cx-row.no .cx-rn{color:#c92a2a}' +
    '.cx-row.ok{background:#eef8f0}.cx-row.no{background:#fdf0f0}' +
    '.cx-row.cur{background:#dfe7f3}' +
    '.cx-row .cx-rn{width:34px;text-align:right;padding-right:6px;font-size:13px;font-weight:700;color:#3a4a5e;background:none;border:0}' +
    '.cx-row .cx-b{width:26px;height:26px;border-radius:50%;border:1.5px solid #8b98a9;background:#fff;color:#5a6878;font-size:12px;' +
    'display:flex;align-items:center;justify-content:center;padding:0}' +
    '.cx-row .cx-b.on{background:#1b2430;border-color:#1b2430;color:#fff}' +
    /* 아래 띠 */
    '.cx-bot{flex:none;display:flex;align-items:center;gap:8px;background:#fff;border-top:1px solid #cfd6e0;padding:8px 12px;flex-wrap:wrap}' +
    '.cx-btn{border:1px solid #b9c4d2;background:#fff;color:#1b2430;border-radius:9px;padding:8px 14px;font-weight:700}' +
    '.cx-btn:disabled{opacity:.4;cursor:default}' +
    '.cx-btn.pri{background:#24324a;border-color:#24324a;color:#fff}' +
    '.cx-btn.go{background:#1f6feb;border-color:#1f6feb;color:#fff}' +
    '.cx-card.cx-week{background:#fff8e6;border:1px solid #f2d48a;border-left:4px solid #e8a400;color:#5c4400;font-size:15px}' +
    '.cx-week b{font-size:20px;letter-spacing:.06em;color:#24324a}.cx-week span{display:block;font-size:12.5px;color:#7a6420;margin-top:2px}' +
    '.cx-pos{font-weight:800;color:#24324a;font-variant-numeric:tabular-nums}' +
    '.cx-left{font-size:13px;color:#5a6878}' +
    '.cx-shbtn{display:none}' +
    /* 확인 창 */
    '.cx-modal{position:fixed;inset:0;z-index:' + (Z + 1) + ';background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.cx-dlg{background:#fff;border-radius:14px;max-width:400px;width:100%;padding:18px;box-shadow:0 12px 40px rgba(0,0,0,.3)}' +
    '.cx-dlg h3{margin:0 0 8px;font-size:17px}' +
    '.cx-dlg p{margin:0 0 14px;color:#3a4a5e}' +
    '.cx-dlg .cx-r{display:flex;justify-content:flex-end;gap:8px}' +
    /* 결과 */
    '.cx-res{flex:1;overflow:auto;padding:18px 14px 40px}' +
    '.cx-rin{max-width:880px;margin:0 auto}' +
    '.cx-card{background:#fff;border:1px solid #cfd6e0;border-radius:12px;padding:16px 18px;margin-bottom:12px}' +
    '.cx-score{display:flex;align-items:center;gap:18px;flex-wrap:wrap}' +
    '.cx-big{font-size:46px;font-weight:900;color:#24324a;line-height:1}' +
    '.cx-big small{font-size:18px;font-weight:700;color:#5a6878}' +
    '.cx-pass{font-size:20px;font-weight:900;padding:6px 16px;border-radius:10px}' +
    '.cx-pass.ok{background:#e6f6ea;color:#1e7b34}' +
    '.cx-pass.no{background:#ffe8e8;color:#c92a2a}' +
    '.cx-meta{color:#5a6878;font-size:14px;line-height:1.7}' +
    '.cx-tbl{width:100%;border-collapse:collapse;font-size:14px;margin-top:4px}' +
    '.cx-tbl th,.cx-tbl td{border:1px solid #d9dee6;padding:6px 8px;text-align:center}' +
    '.cx-tbl th{background:#f3f5f8}' +
    '.cx-tbl td.bad{color:#c92a2a;font-weight:800}' +
    '.cx-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 10px}' +
    '.cx-tab{border:1px solid #b9c4d2;background:#fff;border-radius:999px;padding:5px 12px;font-size:13px;font-weight:700}' +
    '.cx-tab.on{background:#24324a;border-color:#24324a;color:#fff}' +
    '.cx-rv{border-top:1px solid #e3e7ee;padding:12px 0}' +
    '.cx-rv:first-child{border-top:0}' +
    '.cx-rv .cx-rh{display:flex;gap:8px;align-items:center;margin-bottom:4px;font-weight:800}' +
    '.cx-mk{font-size:12px;font-weight:800;padding:1px 8px;border-radius:6px}' +
    '.cx-mk.ok{background:#e6f6ea;color:#1e7b34}.cx-mk.no{background:#ffe8e8;color:#c92a2a}.cx-mk.na{background:#eef1f5;color:#5a6878}' +
    '.cx-ro{margin:6px 0 0;padding:0;list-style:none}' +
    '.cx-ro li{padding:3px 8px;border-radius:6px;margin:2px 0}' +
    '.cx-ro li.ans{background:#e6f6ea;font-weight:700}' +
    '.cx-ro li.mine{background:#ffe8e8}' +
    '.cx-ro li .cx-tag{font-size:11.5px;font-weight:800;margin-left:6px}' +
    '.cx-ex{overflow-wrap:anywhere;margin-top:6px;background:#f7f9fc;border-left:3px solid #7a93b8;padding:8px 10px;border-radius:0 8px 8px 0;font-size:.95em}' +
    '.cx-tool:empty{display:none}' +
    /* 문제 HTML 기본 꾸밈(도구들이 함께 쓰는 것) */
    '.cx-root .bogi{border:1px solid #9aa6b5;border-radius:6px;padding:8px 10px;margin:8px 0;background:#fafbfc;font-weight:500}' +
    '.cx-root table{border-collapse:collapse}' +
    '.cx-root .cx-qtext table td,.cx-root .cx-qtext table th,.cx-root .cx-ex table td,.cx-root .cx-ex table th{border:1px solid #9aa6b5;padding:3px 7px}' +
    '.cx-root img{max-width:100%}' +
    /* 글자 크기 */
    '.cx-root.fs1 .cx-q,.cx-root.fs1 .cx-res{font-size:14px}' +
    '.cx-root.fs2 .cx-q,.cx-root.fs2 .cx-res{font-size:16px}' +
    '.cx-root.fs3 .cx-q,.cx-root.fs3 .cx-res{font-size:19px}' +
    /* 좁은 화면 — 답안 표기란은 아래에서 올라오는 판 */
    '@media (max-width:820px){' +
    '.cx-sheet{position:fixed;left:0;right:0;bottom:56px;width:auto;max-height:55vh;z-index:3;border-top:2px solid #24324a;' +
    'box-shadow:0 -8px 24px rgba(0,0,0,.18);transform:translateY(calc(100% + 64px));transition:transform .2s}' +
    '.cx-root.shOpen .cx-sheet{transform:none}' +
    '.cx-sh-b{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));align-content:start}' +
    '.cx-q{border-right:0;padding:14px 14px 30px}' +
    '.cx-shbtn{display:inline-block}' +
    '.cx-top{padding:6px 10px}.cx-top .cx-sub{flex-basis:100%;order:9}' +
    '.cx-fs button{padding:3px 7px}' +
    '.cx-bot .cx-left{display:none}' +
    '}' +
    /* 계산기 */
    '.cx-calcb{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:8px;padding:4px 10px;font-size:13px}' +
    '.cx-calcb.on{background:#fff;color:#24324a;font-weight:800}' +
    '.cx-calc{position:absolute;right:270px;top:64px;width:232px;background:#fff;border:1px solid #9aa6b5;border-radius:12px;' +
    'box-shadow:0 10px 30px rgba(0,0,0,.25);padding:10px;z-index:4;touch-action:none}' +
    '.cx-calc .cx-cd{background:#1b2430;color:#fff;border-radius:8px;padding:8px 10px;text-align:right;font:700 22px/1.2 Consolas,monospace;' +
    'min-height:44px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-bottom:8px}' +
    '.cx-calc .cx-cp{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}' +
    '.cx-calc .cx-cp button{padding:9px 0;border:1px solid #cfd6e0;background:#f7f9fc;border-radius:8px;font-size:16px;font-weight:700;color:#1b2430}' +
    '.cx-calc .cx-cp button.op{background:#e8eef7}' +
    '.cx-calc .cx-cp button.eq{background:#24324a;color:#fff;border-color:#24324a}' +
    '.cx-calc .cx-ch2{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;color:#3a4a5e;margin-bottom:6px;cursor:move}' +
    '.cx-calc .cx-ch2 button{border:0;background:none;font-size:16px;color:#5a6878;padding:0 4px}' +
    '@media (max-width:820px){.cx-calc{right:8px;top:auto;bottom:66px}}' +
    '@media print{.cx-root{display:none!important}}';

  function css() {
    if (!document.getElementById('cx-css')) {
      var s = document.createElement('style'); s.id = 'cx-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    var tc = document.getElementById('cx-tool-css'); if (tc) tc.remove();
    if (S && S.cfg.css) {   // 도구가 문제 HTML 에 쓴 class 꾸밈(cfg.css) — 시험 화면이 떠 있는 동안만
      tc = document.createElement('style'); tc.id = 'cx-tool-css'; tc.textContent = String(S.cfg.css); document.head.appendChild(tc);
    }
    var a = document.getElementById('cx-above'); if (a) a.remove();
    if (S) {   // 그림 확대(fig.js #fig-zoom)와 도구가 알려 준 띄움 창은 시험 화면 위로
      a = document.createElement('style'); a.id = 'cx-above';
      a.textContent = ['#fig-zoom', S.cfg.above].filter(Boolean).join(',') + '{z-index:2147483600!important}';
      document.head.appendChild(a);
    }
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e;
  }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function mmss(s) { s = Math.max(0, Math.round(s)); var m = Math.floor(s / 60); return (m < 10 ? '0' : '') + m + ':' + ('0' + s % 60).slice(-2); }
  function ansList(it) { return Array.isArray(it.a) ? it.a : [it.a]; }
  function picked(v) { return v == null ? [] : (Array.isArray(v) ? v : [v]); }
  function isOk(it, v) {
    if (v == null) return false;
    if (it.multi) {
      var a = ansList(it).slice().sort(), m = picked(v).slice().sort();
      return a.length === m.length && a.every(function (x, i) { return x === m[i]; });
    }
    return ansList(it).indexOf(v) >= 0;
  }
  function has(i, k) { return picked(S.ans[i]).indexOf(k) >= 0; }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ''); }
  function numsOnly(it) {
    if (it.choicesImg) return true;
    var o = it.o || [];
    if (!o.length) return true;
    return o.every(function (x, i) { var t = plain(x); return !t || t === CIRC[i] || t === String(i + 1) || /^\(?그림\s*참고\)?$/.test(t); });
  }

  /* ── 그림: 도구가 넘긴 함수로 주소를 받아 둔다 ── */
  function imgInto(img, it) {
    img.classList.add('ld');
    var done = function (u) { if (u) { img.src = u; img.onload = function () { img.classList.remove('ld'); }; } else img.remove(); };
    try {
      if (S.cfg.img) {
        var r = S.cfg.img(it);
        if (r && typeof r.then === 'function') r.then(done, function () { img.remove(); }); else done(r);
      } else done(it.img);
    } catch (e) { img.remove(); }
  }

  /* ── 시험 화면 ── */
  function build() {
    css();
    if (root) root.remove();
    root = el('div', 'cx-root fs' + (S.fs || 2));
    var c = S.cfg;
    root.innerHTML =
      '<div class="cx-top"><span class="cx-name">' + esc(c.tool || 'CBT') + '</span>' +
      '<span class="cx-sub">' + esc(c.title || '') + (c.who ? ' · 수험자 ' + esc(c.who) : '') + '</span>' +
      '<span class="cx-sp"></span>' +
      '<span class="cx-time"><small>남은 시간</small><b>--:--</b></span>' +
      '<span class="cx-fs" title="글자 크기"><button data-fs="1">가</button><button data-fs="2">가</button><button data-fs="3" style="font-size:16px">가</button></span>' +
      (c.calc ? '<button class="cx-calcb">🧮 계산기</button>' : '') +
      '<button class="cx-quit">그만두기</button></div>' +
      '<div class="cx-main"><div class="cx-q"><div class="cx-qin"></div></div>' +
      '<div class="cx-sheet"><div class="cx-sh-h">답안 표기란 <span></span></div><div class="cx-sh-b"></div></div></div>' +
      '<div class="cx-bot"><button class="cx-btn cx-prev">◀ 이전</button><span class="cx-pos"></span>' +
      '<button class="cx-btn cx-next">다음 ▶</button><span class="cx-sp" style="flex:1"></span>' +
      '<span class="cx-left"></span><button class="cx-btn cx-shbtn">답안 표기란</button>' +
      '<button class="cx-btn cx-un">안 푼 문제</button><button class="cx-btn pri cx-submit">' + (S.practice ? '끝내고 결과 보기' : '답안 제출') + '</button></div>';
    document.body.appendChild(root);
    S.oldOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    root.querySelectorAll('.cx-fs button').forEach(function (b) {
      b.onclick = function () { S.fs = +b.dataset.fs; try { localStorage.setItem('cx_fs', S.fs); } catch (e) {} paintFs(); };
    });
    paintFs();
    root.querySelector('.cx-quit').onclick = function () {
      ask(S.practice ? '연습을 그만둘까요?' : '시험을 그만둘까요?', '지금까지 고른 답은 채점하지 않고 버립니다.', '그만두기', function () { stop(); close(); });
    };
    root.querySelector('.cx-prev').onclick = function () { go(S.i - 1); };
    root.querySelector('.cx-next').onclick = function () { go(S.i + 1); };
    root.querySelector('.cx-un').onclick = function () {
      for (var k = 1; k <= S.items.length; k++) { var j = (S.i + k) % S.items.length; if (S.ans[j] == null && !S.chk[j]) { go(j); return; } }
      go(S.i);
    };
    root.querySelector('.cx-submit').onclick = submitAsk;
    root.querySelector('.cx-shbtn').onclick = function () { root.classList.toggle('shOpen'); };
    if (c.calc) root.querySelector('.cx-calcb').onclick = calcToggle;
    S.t0 = c.startAt || Date.now();
    if (S.limit > 0) S.deadline = c.endAt || (S.t0 + S.limit * 1000);
    sheet();
    go(Math.min(Math.max(0, c.i | 0), S.items.length - 1));
    S.keys = function (e) {
      if (!S || S.done || document.querySelector('.cx-modal')) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (S.calc) { var ck = calcKeyOf(e.key); if (ck) { calcKey(ck); e.preventDefault(); } return; }
      if (S.practice && S.chk[S.i] && e.key === 'Enter') { pNext(); e.preventDefault(); return; }
      var n = '12345'.indexOf(e.key);
      if (n >= 0 && n < (S.items[S.i].o || CIRC).length) { mark(S.i, n); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { go(S.i + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(S.i - 1); e.preventDefault(); }
    };
    document.addEventListener('keydown', S.keys);
    if (S.limit > 0) {
      S.timer = setInterval(tick, 500); tick();
    } else {
      var t = root.querySelector('.cx-time'); t.innerHTML = S.practice ? '<small>연습</small><b>바로 채점</b>' : '<small>시간 제한</small><b>없음</b>';
    }
  }
  function paintFs() {
    root.classList.remove('fs1', 'fs2', 'fs3'); root.classList.add('fs' + S.fs);
    root.querySelectorAll('.cx-fs button').forEach(function (b) { b.classList.toggle('on', +b.dataset.fs === S.fs); });
  }
  function tick() {
    var left = (S.deadline - Date.now()) / 1000;
    var t = root.querySelector('.cx-time'); if (!t) return;
    t.querySelector('b').textContent = mmss(left);
    t.classList.toggle('warn', left <= 300);
    if (left <= 0) { stop(); notice('시간이 끝났습니다', '고른 답으로 바로 채점합니다.', finish); }
  }
  function stop() { if (S && S.timer) { clearInterval(S.timer); S.timer = null; } }

  function sheet() {
    var b = root.querySelector('.cx-sh-b'); b.innerHTML = '';
    S.rows = S.items.map(function (it, i) {
      var r = el('div', 'cx-row');
      var n = el('button', 'cx-rn', String(i + 1)); n.onclick = function () { go(i); root.classList.remove('shOpen'); };
      r.appendChild(n);
      var cnt = (it.o && it.o.length) || 4;
      for (var k = 0; k < cnt; k++) (function (k) {
        var x = el('button', 'cx-b', String(k + 1)); x.title = (i + 1) + '번 ' + CIRC[k];
        x.onclick = function () { mark(i, k); if (i !== S.i) go(i); };
        r.appendChild(x);
      })(k);
      b.appendChild(r); return r;
    });
    paintSheet();
  }
  function paintSheet() {
    var n = 0;
    S.rows.forEach(function (r, i) {
      r.classList.toggle('cur', i === S.i);
      var ck = S.practice && S.chk[i];
      r.classList.toggle('ok', !!ck && isOk(S.items[i], S.ans[i]));
      r.classList.toggle('no', !!ck && !isOk(S.items[i], S.ans[i]));
      r.querySelectorAll('.cx-b').forEach(function (x, k) { x.classList.toggle('on', has(i, k)); });
      if (S.ans[i] != null || S.chk[i]) n++;
    });
    var left = S.items.length - n;
    root.querySelector('.cx-sh-h span').textContent = n + ' / ' + S.items.length;
    root.querySelector('.cx-left').textContent = '안 푼 문제 ' + left + '개';
    root.querySelector('.cx-un').textContent = '안 푼 문제 (' + left + ')';
  }
  function go(i) {
    if (i < 0 || i >= S.items.length) return;
    S.i = i;
    var it = S.items[i], box = root.querySelector('.cx-qin');
    box.innerHTML = '';
    box.appendChild(el('div', 'cx-qhead', '<span class="cx-qno">' + (i + 1) + '.</span>' +
      (it.subject ? '<span class="cx-qsubj">' + esc(it.subject) + '</span>' : '')));
    box.appendChild(el('div', 'cx-qtext', it.q || ''));
    if (it.img) { var im = el('img', 'cx-img'); im.alt = '문제 그림'; box.appendChild(im); imgInto(im, it); }
    if (it.multi) box.appendChild(el('div', 'cx-multi', '※ 복수정답 문항 — 해당하는 것을 <b>모두</b> 고르세요. 고른 보기를 다시 누르면 지워집니다.'));
    var nums = numsOnly(it);
    var ch = el('div', 'cx-ch' + (nums ? ' nums' : ''));
    var cnt = (it.o && it.o.length) || 4;
    for (var k = 0; k < cnt; k++) (function (k) {
      var c = el('button', 'cx-c' + (has(i, k) ? ' on' : ''),
        '<span class="cx-n">' + (k + 1) + '</span><span class="cx-t">' + (nums ? '' : ((it.o || [])[k] || '')) + '</span>');
      c.onclick = function () { mark(i, k); };
      ch.appendChild(c);
    })(k);
    box.appendChild(ch);
    if (S.practice) { if (S.chk[i]) pFeedback(i); else { if (it.multi) pCheckBtn(i); pPeekBtn(i); } }
    paintHook(box);
    root.querySelector('.cx-q').scrollTop = 0;
    root.querySelector('.cx-pos').textContent = (i + 1) + ' / ' + S.items.length;
    root.querySelector('.cx-prev').disabled = i === 0;
    root.querySelector('.cx-next').disabled = i === S.items.length - 1;
    paintSheet();
    var r = S.rows[i]; if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' });
    changed();
  }
  function mark(i, k) {
    if (S.practice && S.chk[i]) return;               // 연습: 채점은 한 번만(정답 유출 3원칙)
    if (S.items[i].multi) {                       // 복수정답: 눌러서 넣고 빼기
      var a = picked(S.ans[i]).slice(), p = a.indexOf(k);
      if (p >= 0) a.splice(p, 1); else a.push(k);
      a.sort(); S.ans[i] = a.length ? a : null;
    } else S.ans[i] = (S.ans[i] === k) ? null : k;      // 같은 보기를 다시 누르면 지운다
    if (i === S.i) root.querySelectorAll('.cx-qin .cx-c').forEach(function (c, j) { c.classList.toggle('on', has(i, j)); });
    if (S.practice) {
      if (!S.items[i].multi && S.ans[i] != null) { S.chk[i] = true; if (i === S.i) { pFeedback(i); paintHook(root.querySelector('.cx-qin')); } }
      else if (i === S.i) { pCheckBtn(i); pPeekBtn(i); }
    }
    paintSheet();
    changed();
  }
  /* ── 연습(practice): 고른 순간 채점 → 맞음/틀림 · 해설 · 다음 ── */
  function pBar(box) {
    var bar = box.querySelector('.cx-pbar');
    if (!bar) { bar = el('div', 'cx-pbar'); box.appendChild(bar); }
    return bar;
  }
  function pPeekBtn(i) {           // peek: 고르지 않고 정답 보기 → 그 문항은 틀린 것으로 셈
    if (!S.cfg.peek) return;
    var box = root.querySelector('.cx-qin');
    if (box.querySelector('.cx-ppeek')) return;
    var b = el('button', 'cx-btn cx-ppeek', typeof S.cfg.peek === 'string' ? esc(S.cfg.peek) : '👀 정답 보기'); pBar(box).appendChild(b);
    b.onclick = function () {
      if (S.chk[i]) return;
      S.ans[i] = null; S.peek[i] = true; S.chk[i] = true;
      box.querySelectorAll('.cx-c').forEach(function (c) { c.classList.remove('on'); });
      pFeedback(i); paintHook(box); paintSheet(); changed();
    };
  }
  function pCheckBtn(i) {
    var box = root.querySelector('.cx-qin'), b = box.querySelector('.cx-pchk');
    if (!b) {
      b = el('button', 'cx-btn go cx-pchk', '정답 확인'); pBar(box).insertBefore(b, pBar(box).firstChild);
      b.onclick = function () { if (S.ans[i] == null) return; S.chk[i] = true; pFeedback(i); paintHook(box); paintSheet(); changed(); };
    }
    b.disabled = S.ans[i] == null;
  }
  function pFeedback(i) {
    var it = S.items[i], box = root.querySelector('.cx-qin'), mine = S.ans[i], ok = isOk(it, mine), an = ansList(it);
    var pc = box.querySelector('.cx-pbar'); if (pc) pc.remove();
    box.querySelectorAll('.cx-c').forEach(function (c, k) {
      c.disabled = true;
      c.classList.toggle('ok', an.indexOf(k) >= 0);
      c.classList.toggle('no', an.indexOf(k) < 0 && picked(mine).indexOf(k) >= 0);
    });
    if (box.querySelector('.cx-fb')) return;
    var ansTxt = an.map(function (k) { return CIRC[k]; }).join(' ');
    box.appendChild(S.peek[i] ? el('div', 'cx-fb pk', '👀 정답 ' + ansTxt + ' — 고르지 않고 본 문항은 틀린 것으로 셉니다')
      : el('div', 'cx-fb ' + (ok ? 'ok' : 'no'), ok ? '⭕ 맞았습니다' : '❌ 틀렸습니다 — 정답 ' + ansTxt));
    if (it.e) box.appendChild(el('div', 'cx-ex', '<b>해설</b> ' + it.e));
    var nx = el('div', 'cx-pnext'), last = i >= S.items.length - 1;
    var b = el('button', 'cx-btn ' + (last ? 'pri' : 'go'), last ? '끝내고 결과 보기' : '다음 문제 ▶');
    b.onclick = pNext; nx.appendChild(b); box.appendChild(nx);
  }
  function pNext() {
    for (var k = 1; k < S.items.length; k++) { var j = S.i + k; if (j < S.items.length && !S.chk[j]) { go(j); return; } }
    for (var k2 = 0; k2 < S.i; k2++) if (!S.chk[k2]) { go(k2); return; }
    submitAsk();
  }
  function changed() {
    if (S && typeof S.cfg.onChange === 'function') {
      var pk = []; (S.peek || []).forEach(function (v, j) { if (v) pk.push(j); });
      try { S.cfg.onChange({ answers: S.ans.slice(), endAt: S.deadline || 0, startAt: S.t0, i: S.i, peeked: pk }); } catch (e) { console.error(e); }
    }
  }

  /* ── 계산기(실제 시험장 CBT 에 있는 것) ── */
  var CALC_KEYS = ['C', '←', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '±', '='];
  function calcToggle() {
    var b = root.querySelector('.cx-calcb'), box = root.querySelector('.cx-calc');
    if (box) { box.remove(); S.calc = null; b.classList.remove('on'); return; }
    S.calc = { cur: '0', acc: null, op: null, fresh: true };
    box = el('div', 'cx-calc', '<div class="cx-ch2"><span>🧮 계산기</span><button title="닫기">✕</button></div>' +
      '<div class="cx-cd">0</div><div class="cx-cp"></div>');
    var pad = box.querySelector('.cx-cp');
    CALC_KEYS.forEach(function (k) {
      var x = el('button', '+−×÷%'.indexOf(k) >= 0 ? 'op' : (k === '=' ? 'eq' : ''), k);
      x.onclick = function () { calcKey(k); };
      pad.appendChild(x);
    });
    box.querySelector('.cx-ch2 button').onclick = calcToggle;
    // 머리줄을 끌어 옮긴다(문제를 가리지 않게)
    var hd = box.querySelector('.cx-ch2');
    hd.onpointerdown = function (e) {
      if (e.target.tagName === 'BUTTON') return;
      var r = box.getBoundingClientRect(), rr = root.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      hd.setPointerCapture(e.pointerId);
      hd.onpointermove = function (m) {
        box.style.left = Math.max(0, Math.min(rr.width - r.width, m.clientX - dx)) + 'px';
        box.style.top = Math.max(0, Math.min(rr.height - 60, m.clientY - dy)) + 'px';
        box.style.right = 'auto'; box.style.bottom = 'auto';
      };
      hd.onpointerup = function () { hd.onpointermove = null; };
    };
    root.appendChild(box); b.classList.add('on');
  }
  function calcKeyOf(k) {
    if (/^[0-9.]$/.test(k)) return k;
    return { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%', 'Enter': '=', '=': '=', 'Backspace': '←', 'Escape': 'C', 'Delete': 'C' }[k] || null;
  }
  function calcKey(k) {
    var s = S && S.calc; if (!s) return;
    var num = function (v) { return parseFloat(v || '0') || 0; };
    var apply = function () {
      if (s.op === null || s.acc === null) return num(s.cur);
      var a = s.acc, b = num(s.cur);
      return s.op === '+' ? a + b : s.op === '−' ? a - b : s.op === '×' ? a * b : s.op === '÷' ? (b === 0 ? NaN : a / b) : b;
    };
    var show = function (r) { return isNaN(r) || !isFinite(r) ? '오류' : String(+r.toPrecision(12)); };
    if (k === 'C') { S.calc = s = { cur: '0', acc: null, op: null, fresh: true }; }
    else if (k === '←') { if (!s.fresh) s.cur = s.cur.length > 1 ? s.cur.slice(0, -1) : '0'; }
    else if (k === '%') { s.cur = show(num(s.cur) / 100); s.fresh = true; }
    else if (k === '±') { if (s.cur !== '0' && s.cur !== '오류') s.cur = s.cur.charAt(0) === '-' ? s.cur.slice(1) : '-' + s.cur; }
    else if ('+−×÷'.indexOf(k) >= 0) {
      if (!(s.fresh && s.op)) { var r = apply(); s.cur = show(r); s.acc = isNaN(r) || !isFinite(r) ? null : r; }
      s.op = k; s.fresh = true;
    }
    else if (k === '=') { var q = apply(); s.cur = show(q); s.acc = null; s.op = null; s.fresh = true; }
    else if (k === '.') { if (s.fresh || s.cur === '오류') { s.cur = '0.'; s.fresh = false; } else if (s.cur.indexOf('.') < 0) s.cur += '.'; }
    else { if (s.fresh || s.cur === '0' || s.cur === '오류') { s.cur = k; s.fresh = false; } else if (s.cur.replace(/[-.]/g, '').length < 14) s.cur += k; }
    var d = root.querySelector('.cx-cd'); if (d) d.textContent = s.cur;
  }

  /* ── 확인 창(브라우저 confirm 대신 — 미리보기 창이 멈추는 일을 막는다) ── */
  function ask(title, msg, okText, ok) {
    var m = el('div', 'cx-modal'), d = el('div', 'cx-dlg',
      '<h3>' + esc(title) + '</h3><p>' + esc(msg) + '</p><div class="cx-r"><button class="cx-btn cx-no">계속 풀기</button>' +
      '<button class="cx-btn pri cx-ok">' + esc(okText) + '</button></div>');
    m.appendChild(d); document.body.appendChild(m);
    d.querySelector('.cx-no').onclick = function () { m.remove(); };
    d.querySelector('.cx-ok').onclick = function () { m.remove(); ok(); };
    d.querySelector('.cx-ok').focus();
  }
  function notice(title, msg, ok) {
    var m = el('div', 'cx-modal'), d = el('div', 'cx-dlg',
      '<h3>' + esc(title) + '</h3><p>' + esc(msg) + '</p><div class="cx-r"><button class="cx-btn pri cx-ok">확인</button></div>');
    m.appendChild(d); document.body.appendChild(m);
    d.querySelector('.cx-ok').onclick = function () { m.remove(); ok(); };
  }
  function submitAsk() {
    var left = S.ans.filter(function (x, j) { return x == null && !(S.chk && S.chk[j]); }).length;
    if (S.practice) {
      ask('연습을 끝낼까요?', left ? ('아직 안 푼 문제가 ' + left + '개 있습니다. 안 푼 문제는 틀린 것으로 셉니다.') : '모든 문제를 풀었습니다.', '결과 보기', finish);
      return;
    }
    ask('답안을 제출할까요?', left ? ('아직 안 푼 문제가 ' + left + '개 있습니다. 제출하면 바로 채점합니다.')
      : '모든 문제에 답했습니다. 제출하면 바로 채점합니다.', '제출하고 채점', finish);
  }

  /* ── 채점·결과 ── */
  function grade() {
    var by = {}, correct = 0;
    S.items.forEach(function (it, i) {
      var ok = isOk(it, S.ans[i]);
      if (ok) correct++;
      var sj = it.subject || '';
      if (sj) { by[sj] = by[sj] || { correct: 0, total: 0 }; by[sj].total++; if (ok) by[sj].correct++; }
    });
    Object.keys(by).forEach(function (k) { by[k].score = Math.round(by[k].correct / by[k].total * 100); });
    var total = S.items.length, score = total ? Math.round(correct / total * 100) : 0;
    var p = S.cfg.pass || { score: 60 }, ks = Object.keys(by), avg = null, od = S.cfg.subjects || [];
    if (od.length) {   // 과목 표 차례(문항을 섞어도 과목 차례는 그대로)
      var by2 = {};
      od.concat(ks).forEach(function (k) { if (by[k] && !by2[k]) by2[k] = by[k]; });
      by = by2; ks = Object.keys(by);
    }
    if (p.by === 'subjectAvg' && ks.length) avg = Math.round(ks.reduce(function (t, k) { return t + by[k].score; }, 0) / ks.length);
    var pass = (avg != null ? avg : score) >= (p.score == null ? 60 : p.score);
    if (p.subjectMin != null) ks.forEach(function (k) { if (by[k].score < p.subjectMin) pass = false; });
    // 총 정답률로 판단하는 시험은 표시 반올림과 합격 판정을 구분한다.
    if (p.exactTotal && p.by !== 'subjectAvg' && total) {
      pass = 100 * correct >= (p.score == null ? 60 : p.score) * total;
      score = Math.round(10000 * correct / total) / 100;
      ks.forEach(function (k) {
        var b = by[k];
        b.score = Math.round(10000 * b.correct / b.total) / 100;
        if (p.subjectMin != null && 100 * b.correct < p.subjectMin * b.total) pass = false;
      });
    }
    // 과목별 응시 수가 달라도 반올림 전 비율로 판정하고 표시에만 소수 둘째 자리까지 쓴다.
    if (p.by === 'subjectAvg' && p.exactAverage && ks.length) {
      var n = 0, d = 1, low = false;
      ks.forEach(function (k) {
        var b = by[k];
        n = n * b.total + b.correct * d;
        d *= b.total;
        b.score = Math.round(10000 * b.correct / b.total) / 100;
        if (p.subjectMin != null && 100 * b.correct < p.subjectMin * b.total) low = true;
      });
      d *= ks.length;
      avg = score = Math.round(10000 * n / d) / 100;
      pass = !low && 100 * n >= (p.score == null ? 60 : p.score) * d;
    }
    return { answers: S.ans.slice(), correct: correct, total: total, score: score, pass: pass, avg: avg,
             sec: Math.round((Math.min(Date.now(), S.deadline || Infinity) - S.t0) / 1000), bySubject: by, items: S.items,
             peeked: (S.peek || []).map(function (v, j) { return v ? j : -1; }).filter(function (j) { return j >= 0; }) };
  }
  function finish() {
    if (!S || S.done) return;
    stop(); S.done = true;
    var r = grade(); S.result = r;
    document.removeEventListener('keydown', S.keys);
    var c = S.cfg, p = c.pass || { score: 60 }, judge = c.practice ? !!c.pass : c.pass !== false;   // pass:false·연습 — 합격 판정 없이
    root.querySelector('.cx-main').remove(); root.querySelector('.cx-bot').remove();
    var cb = root.querySelector('.cx-calc'); if (cb) cb.remove(); S.calc = null;
    var cbt = root.querySelector('.cx-calcb'); if (cbt) cbt.remove();
    root.querySelector('.cx-time').innerHTML = '<small>걸린 시간</small><b>' + mmss(r.sec) + '</b>';
    var q = root.querySelector('.cx-quit'); q.textContent = '닫기'; q.onclick = function () { close(); };
    var res = el('div', 'cx-res'), rin = el('div', 'cx-rin'); res.appendChild(rin); root.appendChild(res);
    var subs = Object.keys(r.bySubject);
    var un = r.answers.filter(function (x) { return x == null; }).length;
    rin.appendChild(el('div', 'cx-card',
      '<div class="cx-score"><div class="cx-big">' + r.score + '<small> 점</small></div>' +
      (judge ? '<div class="cx-pass ' + (r.pass ? 'ok' : 'no') + '">' + (r.pass ? '합격' : '불합격') + '</div>' : '') +
      '<div class="cx-meta">맞힌 문제 <b>' + r.correct + '</b> / ' + r.total + ' · 틀린 문제 ' + (r.total - r.correct - un) +
      ' · 안 푼 문제 ' + un + (r.avg != null ? ' · <b>과목 평균 ' + r.avg + '점</b>' : '') +
      (judge ? '<br>합격 기준: ' + (r.avg != null ? '과목 평균 ' : '') + (p.score == null ? 60 : p.score) + '점 이상' +
        (p.subjectMin != null ? ', 과목마다 ' + p.subjectMin + '점 이상(과락)' : '') : '') + '</div></div>' +
      (subs.length > 1 ? '<table class="cx-tbl"><tr><th>과목</th><th>맞힌 수</th><th>점수</th></tr>' +
        subs.map(function (k) {
          var b = r.bySubject[k], bad = p.subjectMin != null && b.score < p.subjectMin;
          return '<tr><td>' + esc(k) + '</td><td>' + b.correct + ' / ' + b.total + '</td><td' + (bad ? ' class="bad"' : '') + '>' +
            b.score + (bad ? ' (과락)' : '') + '</td></tr>';
        }).join('') + '</table>' : '')));
    var tool = el('div', 'cx-tool'); rin.appendChild(tool);
    weekLine(c, tool);
    var acts = el('div', 'cx-card', '');
    acts.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end';
    var again = el('button', 'cx-btn', '↻ ' + esc(c.retryText || '같은 시험 다시 풀기')), shut = el('button', 'cx-btn pri', '닫기');
    again.onclick = function () {
      var cfg = S.cfg; close(true);
      if (typeof cfg.onRetry === 'function') cfg.onRetry(); else window.CBTExam.start(cfg);
    };
    shut.onclick = function () { close(); };
    acts.appendChild(again); acts.appendChild(shut);
    rin.appendChild(acts);
    var rv = el('div', 'cx-card', '<div style="font-weight:900;font-size:16px;margin-bottom:4px">문제 다시 보기</div>' +
      '<div class="cx-tabs"><button class="cx-tab on" data-f="wrong">틀린 문제</button><button class="cx-tab" data-f="all">전체</button></div><div class="cx-list"></div>');
    rin.appendChild(rv);
    rv.querySelectorAll('.cx-tab').forEach(function (b) {
      b.onclick = function () { rv.querySelectorAll('.cx-tab').forEach(function (x) { x.classList.toggle('on', x === b); }); review(rv.querySelector('.cx-list'), b.dataset.f); };
    });
    review(rv.querySelector('.cx-list'), 'wrong');
    if (typeof c.onFinish === 'function') {
      var put = function (x) {
        if (!x) return;
        if (typeof x === 'string') x = { html: x };
        if (x.html) tool.innerHTML = '<div class="cx-card">' + x.html + '</div>';
        if (typeof x.after === 'function') { try { x.after(tool); } catch (e) { console.error(e); } }
      };
      try { var out = c.onFinish(r); if (out && typeof out.then === 'function') out.then(put); else put(out); }
      catch (e) { console.error(e); }
    }
  }
  /* 교사로 열었으면 결과 화면에 「이번 주 학생 코드」 한 줄 — 연습·실전 모두.
     도구가 cfg.weekCode 또는 window.__weekCodeNow 로 「교사면 8자리 코드, 아니면 null」 을 돌려주는 함수를 준다 */
  function weekLine(c, tool) {
    var wk = typeof c.weekCode === 'function' ? c.weekCode : window.__weekCodeNow;
    if (typeof wk !== 'function') return;
    try {
      Promise.resolve(wk()).then(function (code) {
        code = String(code == null ? '' : code).replace(/\s+/g, '');
        if (!/^\d{8}$/.test(code) || !tool.isConnected) return;
        var d = el('div', 'cx-card cx-week', '🔑 이번 주 학생 코드 — <b>' + code.slice(0, 4) + ' ' + code.slice(4) + '</b>' +
          '<span>선생님 암호로 열었을 때만 보여요 · 이번 월요일~다음 월요일</span>');
        tool.parentNode.insertBefore(d, tool.nextSibling);
      }).catch(function () {});
    } catch (e) {}
  }
  function review(box, f) {
    box.innerHTML = '';
    var r = S.result, shown = 0;
    S.items.forEach(function (it, i) {
      var mine = r.answers[i], ok = isOk(it, mine);
      if (f === 'wrong' && ok) return;
      shown++;
      var d = el('div', 'cx-rv');
      var nums = numsOnly(it), cnt = (it.o && it.o.length) || 4, li = '';
      for (var k = 0; k < cnt; k++) {
        var isA = ansList(it).indexOf(k) >= 0, isM = picked(mine).indexOf(k) >= 0;
        li += '<li class="' + (isA ? 'ans' : (isM ? 'mine' : '')) + '">' + CIRC[k] + ' ' + (nums ? '' : ((it.o || [])[k] || '')) +
          (isA ? '<span class="cx-tag" style="color:#1e7b34">✔ 정답</span>' : '') +
          (isM && !isA ? '<span class="cx-tag" style="color:#c92a2a">✘ 내가 고른 답</span>' : '') + '</li>';
      }
      d.innerHTML = '<div class="cx-rh">' + (i + 1) + '.' + (it.subject ? ' <span class="cx-qsubj">' + esc(it.subject) + '</span>' : '') +
        ' <span class="cx-mk ' + (ok ? 'ok' : (mine == null ? 'na' : 'no')) + '">' + (ok ? '맞음' : (mine == null ? (S.peek && S.peek[i] ? '정답 봄' : '안 풂') : '틀림')) + '</span></div>' +
        '<div class="cx-qtext" style="font-weight:600">' + (it.q || '') + '</div>';
      if (it.img) { var im = el('img', 'cx-img'); im.alt = '문제 그림'; d.appendChild(im); imgInto(im, it); }
      d.appendChild(el('ul', 'cx-ro', li));
      if (it.e) d.appendChild(el('div', 'cx-ex', '<b>해설</b> ' + it.e));
      box.appendChild(d);
    });
    if (!shown) box.innerHTML = '<div class="cx-meta" style="padding:10px 0">틀린 문제가 없습니다. 👏</div>';
    paintHook(box);
  }
  function paintHook(node) {
    if (S && typeof S.cfg.paint === 'function') { try { S.cfg.paint(node); } catch (e) { console.error(e); } }
  }

  function close(silent) {
    stop();
    if (S && S.keys) document.removeEventListener('keydown', S.keys);
    if (root) { root.remove(); root = null; }
    var ab = document.getElementById('cx-above'); if (ab) ab.remove();
    var tcs = document.getElementById('cx-tool-css'); if (tcs) tcs.remove();
    document.querySelectorAll('.cx-modal').forEach(function (m) { m.remove(); });
    if (S) document.documentElement.style.overflow = S.oldOverflow || '';
    var c = S && S.cfg; S = null;
    if (!silent && c && typeof c.onExit === 'function') { try { c.onExit(); } catch (e) { console.error(e); } }
  }

  window.CBTExam = {
    start: function (cfg) {
      if (S) close(true);
      var fs = 2; try { fs = +localStorage.getItem('cx_fs') || 2; } catch (e) {}
      S = { cfg: cfg, items: (cfg.items || []).slice(), i: 0, ans: [], fs: fs, done: false, practice: !!cfg.practice,
            limit: cfg.seconds != null ? cfg.seconds : (cfg.minutes == null ? (cfg.practice ? 0 : 60) : cfg.minutes) * 60 };
      S.ans = S.items.map(function (_, i) { var a = cfg.answers && cfg.answers[i]; return a == null ? null : a; });
      S.peek = S.ans.map(function (_, i) { return !!(cfg.practice && cfg.peek && (cfg.peeked || []).indexOf(i) >= 0); });
      S.chk = S.ans.map(function (a, i) { return a != null || S.peek[i]; });   // 연습: 이어 풀기로 받은 답·정답 본 문항은 이미 채점한 것
      build();
    },
    close: function () { close(); },
    isOpen: function () { return !!S; },
    state: function () { return S; }
  };
})();
