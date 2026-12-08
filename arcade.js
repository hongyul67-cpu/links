/* ══════════════════════════════════════════════════════════════
   arcade.js — 학습도구 공용 「아케이드」 게임 틀  (2026-12-08)

   도구마다 이미 있는 「문제 만들기 함수」 하나만 넘기면,
   그 문제로 진짜 게임 규칙이 붙은 세 가지 모드를 돌린다.

     ⚡ 60초 러시      60초 동안 최대한 많이. 틀리면 −5초. 연속 정답이면 점수 배수(×2·×3·×4)
     ❤ 서바이벌        목숨 3개. 맞힐수록 문제당 제한 시간이 짧아진다. 시간 넘기면 목숨 −1
     ⏱ 10문제 스피드런 10문제를 가장 빨리. 틀리면 +5초

   보기를 누르는 순간 바로 채점(제출 단추 없음, 키보드 1~4). 채점은 한 번뿐이다.
   끝나면 등급(S~D)·개인 최고 기록·틀린 문제 다시 보기(해설 포함).
   마스코트 「볼티」(직접 그린 작은 로봇)가 맞히면 웃고, 틀리면 시무룩해진다.

   붙이는 법
     <script src="https://hongyul67-cpu.github.io/links/arcade.js"></script>
     Arcade.open({
       id:    'weld-symbol',              // 최고 기록을 저장할 이름(도구마다 다르게)
       title: '용접기호 아케이드',
       sub:   '용접기호 마스터',
       lead:  '첫 화면 안내 한 줄',
       gen:   function(){ return {        // 부를 때마다 새 문제 하나
                 prompt:'이 기호의 이름은?',      // HTML 가능
                 opts:['필릿','V형','I형','점'],  // 보기 2~4개 (HTML 가능)
                 answer:0,                        // 정답 칸 번호
                 explain:'…',                     // 해설 (끝나고 다시 보기에서만 보임)
                 draw:function(canvas){…},        // (선택) 캔버스 그림
                 html:'<svg…>'                    // (선택) 그림 HTML
               }; },
       modes: ['rush','survival','sprint'], // (선택) 순서·일부만
       onEnd: function(res, foot){ … }      // (선택) 결과 — foot 안에 제출 단추를 붙일 수 있다
     });
     res = {mode, modeName, score, correct, answered, pct, maxCombo, sec, avgSec, grade, best, isBest, wrong:[…]}

   ⚠️ 이 파일이 원본(canonical)이다. 저장소마다 사본을 두지 않는다.
   ══════════════════════════════════════════════════════════════ */
(function(){
"use strict";
if(window.Arcade) return;

var Z = 2147483100;          /* 떠 있는 공용 단추들(reset·평가기준 2147483000 등)보다 위, fx.js 배너(…3200)·제출 창(…3647)보다 아래 */
var NUMS = ["1","2","3","4","5","6"];

var ICON = {
  rush:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.2 2 4.5 13.4h6.1L9.8 22l8.7-11.4h-6.1z"/></svg>',
  survival:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 3 4.8 6.6 4.5c2-.2 3.6.9 4.4 2.3.8-1.4 2.4-2.5 4.4-2.3 3.6.3 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg>',
  sprint:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.6M9.5 2.5h5"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>',
  heart:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 3 4.8 6.6 4.5c2-.2 3.6.9 4.4 2.3.8-1.4 2.4-2.5 4.4-2.3 3.6.3 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z"/></svg>',
  flame:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c-4.4 0-7.5-3-7.5-7.2 0-3.4 2.1-5.6 3.6-7.2.4-.4 1.1-.1 1.1.5 0 1.4.7 2.6 1.8 3.1C10.9 7.7 12 4.6 14.6 2.3c.4-.4 1.1-.1 1.1.4.1 2.9 1.4 4.4 2.6 5.9 1.1 1.4 2.2 2.9 2.2 5.6C20.5 18.9 16.6 22 12 22z"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>'
};

/* ── 마스코트 「볼티」 — 작은 로봇. 상태: n(보통) h(기쁨) s(시무룩) f(불꽃) w(손 흔들기) ── */
function bot(cls){
  return '<svg class="ar-bot '+(cls||"n")+'" viewBox="0 0 100 100" aria-hidden="true">'+
    '<g class="bb">'+
      '<line x1="50" y1="17" x2="50" y2="7" stroke="#5a6b96" stroke-width="4" stroke-linecap="round"/>'+
      '<circle class="ant" cx="50" cy="6" r="5.5" fill="#ffc933"/>'+
      '<circle cx="11" cy="50" r="6.5" fill="#9fb6ff"/><circle cx="89" cy="50" r="6.5" fill="#9fb6ff"/>'+
      '<rect x="13" y="16" width="74" height="70" rx="28" fill="#5b8cff"/>'+
      '<rect x="13" y="16" width="74" height="36" rx="28" fill="#7aa3ff"/>'+
      '<rect x="22" y="29" width="56" height="40" rx="18" fill="#fff"/>'+
      '<g class="s s-n"><ellipse cx="39" cy="47" rx="5" ry="6" fill="#2b2f3a"/><ellipse cx="61" cy="47" rx="5" ry="6" fill="#2b2f3a"/>'+
        '<circle cx="40.6" cy="45" r="1.7" fill="#fff"/><circle cx="62.6" cy="45" r="1.7" fill="#fff"/>'+
        '<path d="M45 58q5 4 10 0" stroke="#2b2f3a" stroke-width="3" fill="none" stroke-linecap="round"/></g>'+
      '<g class="s s-h"><path d="M33 49q6-8 12 0M55 49q6-8 12 0" stroke="#2b2f3a" stroke-width="3.6" fill="none" stroke-linecap="round"/>'+
        '<path d="M42 56h16q-1 9-8 9t-8-9z" fill="#ff6b81"/></g>'+
      '<g class="s s-s"><path d="M33 46l11-4M67 46l-11-4" stroke="#2b2f3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>'+
        '<ellipse cx="39" cy="51" rx="3.6" ry="4.2" fill="#2b2f3a"/><ellipse cx="61" cy="51" rx="3.6" ry="4.2" fill="#2b2f3a"/>'+
        '<path d="M45 62q5-4 10 0" stroke="#2b2f3a" stroke-width="3" fill="none" stroke-linecap="round"/>'+
        '<path d="M70 52q3 5 0 7q-3-2 0-7z" fill="#7cc8ff"/></g>'+
      '<g class="s s-f"><path d="M39 40l2.4 4.8 5.3.7-3.8 3.7.9 5.2-4.8-2.5-4.8 2.5.9-5.2-3.8-3.7 5.3-.7zM61 40l2.4 4.8 5.3.7-3.8 3.7.9 5.2-4.8-2.5-4.8 2.5.9-5.2-3.8-3.7 5.3-.7z" fill="#ffb020"/>'+
        '<path d="M42 58h16q-1 8-8 8t-8-8z" fill="#ff6b81"/></g>'+
      '<ellipse cx="29" cy="60" rx="5" ry="3" fill="#ffb3c7" opacity=".9"/><ellipse cx="71" cy="60" rx="5" ry="3" fill="#ffb3c7" opacity=".9"/>'+
    '</g></svg>';
}
function setBot(el,st){ if(!el) return; el.setAttribute("class","ar-bot "+st); }

var MODES = {
  rush:    {name:'60초 러시',      tag:'RUSH',     desc:'60초 동안 최대한 많이! 틀리면 −5초, 연속으로 맞히면 점수가 쑥쑥.', unit:'점'},
  survival:{name:'서바이벌',        tag:'SURVIVAL', desc:'하트 3개로 버티기. 맞힐수록 제한 시간이 짧아져요.', unit:'점'},
  sprint:  {name:'10문제 스피드런', tag:'SPRINT',   desc:'10문제를 누가 더 빨리? 틀리면 +5초 벌점.', unit:'초', low:true}
};
var PRAISE=["좋아요!","정확해요!","완벽해요!","멋져요!","천재인데요?","바로 그거예요!"];
var CHEER=["아깝다! 다음 거 가요","괜찮아요, 한 번 더!","거의 다 왔어요"];
function pickOf(a){ return a[Math.floor(Math.random()*a.length)]; }

var CSS = `
.ar-root{position:fixed;inset:0;z-index:${Z};color:#2b2f3a;overflow:auto;
  background:#f6f7fb radial-gradient(900px 420px at 50% -120px,#e6edff 0%,rgba(230,237,255,0) 70%) no-repeat;
  font-family:"Pretendard","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;animation:arfade .2s ease;-webkit-tap-highlight-color:transparent}
@keyframes arfade{from{opacity:0}to{opacity:1}}
.ar-root *{box-sizing:border-box}
.ar-root button{font-family:inherit;-webkit-tap-highlight-color:transparent}
.ar-wrap{max-width:720px;margin:0 auto;padding:14px 16px 40px;min-height:100%;display:flex;flex-direction:column}
.ar-top{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.ar-ibtn{width:42px;height:42px;border-radius:14px;border:2px solid #e8ebf2;background:#fff;color:#8a90a2;
  display:grid;place-items:center;cursor:pointer;flex:none;box-shadow:0 3px 0 #e8ebf2;transition:transform .08s}
.ar-ibtn:active{transform:translateY(3px);box-shadow:none}
.ar-ibtn svg{width:18px;height:18px}
.ar-ttl{font-weight:800;font-size:15px;letter-spacing:-.2px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ar-ttl small{display:block;font-weight:600;font-size:12px;color:#8a90a2}

/* 마스코트 */
.ar-bot{display:block;overflow:visible}
.ar-bot .s{display:none}
.ar-bot.n .s-n,.ar-bot.w .s-h,.ar-bot.h .s-h,.ar-bot.s .s-s,.ar-bot.f .s-f{display:inline}
.ar-bot .bb{transform-origin:50% 90%;animation:arbob 2.4s ease-in-out infinite}
.ar-bot.h .bb,.ar-bot.f .bb{animation:arjump .5s cubic-bezier(.3,1.6,.6,1)}
.ar-bot.s .bb{animation:arsad .5s ease}
.ar-bot.w .bb{animation:arwave 1.6s ease-in-out infinite}
.ar-bot.f .ant{fill:#ff5a6e}
@keyframes arbob{50%{transform:translateY(-3px)}}
@keyframes arjump{0%{transform:scale(1,1)}30%{transform:translateY(-10px) scale(.96,1.06)}70%{transform:translateY(0) scale(1.05,.95)}100%{transform:none}}
@keyframes arsad{0%,100%{transform:none}25%{transform:rotate(-6deg)}75%{transform:rotate(5deg)}}
@keyframes arwave{0%,100%{transform:rotate(0)}20%{transform:rotate(-7deg)}40%{transform:rotate(6deg)}60%{transform:rotate(-4deg)}}

/* 첫 화면 */
.ar-hero{display:flex;align-items:center;gap:16px;padding:20px 20px;border-radius:28px;margin-bottom:18px;background:#fff;
  border:2px solid #e8ebf2;box-shadow:0 4px 0 #e8ebf2}
.ar-hero .ar-bot{width:92px;height:92px;flex:none}
.ar-hero .k{display:inline-block;font-size:11px;font-weight:900;letter-spacing:.16em;color:#4a7dff;background:#eaf0ff;border-radius:999px;padding:4px 10px}
.ar-hero h2{margin:8px 0 4px;font-size:24px;letter-spacing:-.6px;font-weight:900}
.ar-hero p{margin:0;font-size:14px;color:#6b7186;line-height:1.55}
.ar-modes{display:grid;gap:14px}
.ar-mode{display:flex;align-items:center;gap:14px;text-align:left;width:100%;padding:16px 16px;border-radius:24px;
  background:#fff;border:2px solid #e8ebf2;box-shadow:0 5px 0 #e8ebf2;cursor:pointer;transition:transform .08s,box-shadow .08s}
.ar-mode:hover{border-color:#d6dcea}
.ar-mode:active{transform:translateY(5px);box-shadow:0 0 0 #e8ebf2}
.ar-mi{width:58px;height:58px;border-radius:20px;display:grid;place-items:center;flex:none;color:#fff}
.ar-mi svg{width:28px;height:28px}
.ar-mode[data-m=rush] .ar-mi{background:#ffb020;box-shadow:inset 0 -5px 0 rgba(0,0,0,.12)}
.ar-mode[data-m=survival] .ar-mi{background:#ff5a7a;box-shadow:inset 0 -5px 0 rgba(0,0,0,.12)}
.ar-mode[data-m=sprint] .ar-mi{background:#4a9dff;box-shadow:inset 0 -5px 0 rgba(0,0,0,.12)}
.ar-mode[data-m=rush]{background:#fffaf0}
.ar-mode[data-m=survival]{background:#fff6f8}
.ar-mode[data-m=sprint]{background:#f4f9ff}
.ar-mt{flex:1;min-width:0}
.ar-mt b{display:block;font-size:17px;letter-spacing:-.3px;font-weight:900}
.ar-mt span{display:block;font-size:13px;color:#6b7186;line-height:1.5;margin-top:3px}
.ar-mb{text-align:center;flex:none;background:#fff;border-radius:16px;padding:7px 10px;min-width:72px;border:2px solid #eef0f6}
.ar-mb small{display:block;font-size:10.5px;color:#a0a6b8;font-weight:800}
.ar-mb b{font-size:16px;font-variant-numeric:tabular-nums;letter-spacing:-.4px;font-weight:900}
.ar-tip{margin-top:16px;font-size:12.5px;color:#8a90a2;text-align:center;line-height:1.7}
.ar-kbd{display:inline-block;min-width:22px;padding:1px 6px;border:2px solid #e2e6ef;border-bottom-width:3px;
  border-radius:7px;background:#fff;font-size:11.5px;font-weight:800;color:#4b5168}

/* 카운트다운 */
.ar-count{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:62vh;gap:6px}
.ar-count .ar-bot{width:110px;height:110px}
.ar-count b{font-size:96px;font-weight:900;letter-spacing:-4px;color:#4a7dff;line-height:1;animation:arcnt .65s cubic-bezier(.2,.8,.3,1) both}
.ar-count span{font-size:15px;font-weight:800;color:#8a90a2}
@keyframes arcnt{0%{transform:scale(1.7);opacity:0}35%{transform:scale(1);opacity:1}100%{transform:scale(.9);opacity:.2}}

/* 경기 화면 HUD */
.ar-hud{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;margin-bottom:12px}
.ar-pill{display:inline-flex;align-items:center;gap:6px;background:#fff;border:2px solid #e8ebf2;border-radius:999px;
  padding:6px 13px 6px 9px;font-weight:900;font-size:18px;font-variant-numeric:tabular-nums;letter-spacing:-.4px}
.ar-pill svg{width:20px;height:20px}
.ar-pill.sc svg{color:#ffc933}
.ar-mid{text-align:center}
.ar-clock{display:inline-block;min-width:84px;font-size:22px;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:-.5px;
  background:#fff;border:2px solid #e8ebf2;border-radius:16px;padding:4px 12px}
.ar-clock.warn{color:#ff5a6e;border-color:#ffc2cb;animation:arpulse .5s ease-in-out infinite alternate}
@keyframes arpulse{to{transform:scale(1.06)}}
.ar-lives{display:flex;gap:5px;justify-content:center;color:#ff5a7a}
.ar-lives i{width:28px;height:28px;display:block;transition:transform .3s,color .3s}
.ar-lives i.off{color:#e3e6ee;transform:scale(.82)}
.ar-lives i.lose{animation:arlose .6s ease}
@keyframes arlose{0%{transform:scale(1.45);color:#ff5a7a}100%{transform:scale(.82);color:#e3e6ee}}
.ar-cb{text-align:right}
.ar-fire{display:inline-flex;align-items:center;gap:5px;background:#fff;border:2px solid #e8ebf2;border-radius:999px;padding:5px 6px 5px 10px;
  font-weight:900;font-size:16px;color:#c3c8d6;font-variant-numeric:tabular-nums;transition:color .2s,border-color .2s}
.ar-fire svg{width:18px;height:18px}
.ar-fire b{display:inline-grid;place-items:center;min-width:36px;height:26px;padding:0 7px;border-radius:999px;background:#eef0f6;color:#8a90a2;
  font-size:13.5px;transition:background .2s,color .2s,transform .25s}
.ar-fire.on{color:#ff8a00;border-color:#ffe0b0}
.ar-fire b.m2{background:#4a7dff;color:#fff}
.ar-fire b.m3{background:#ffb020;color:#fff}
.ar-fire b.m4{background:linear-gradient(135deg,#ff5a7a,#ffb020);color:#fff}
.ar-fire b.bump{transform:scale(1.25)}
.ar-bar{height:14px;border-radius:99px;background:#e8ebf2;overflow:hidden;margin-bottom:14px;padding:3px}
.ar-bar i{display:block;height:100%;width:100%;border-radius:99px;background:#58cc6a;position:relative;transition:width .12s linear}
.ar-bar i:after{content:"";position:absolute;left:6px;right:6px;top:1px;height:3px;border-radius:9px;background:rgba(255,255,255,.45)}
.ar-bar.warn i{background:#ff5a6e}
.ar-root.fever .ar-bar i{background:linear-gradient(90deg,#ff5a7a,#ffb020,#ff5a7a);background-size:200% 100%;animation:arflow 1s linear infinite}
@keyframes arflow{to{background-position:-200% 0}}
.ar-root.fever .ar-card{border-color:#ffd38a;box-shadow:0 5px 0 #ffd38a}

/* 문제 카드 */
.ar-card{background:#fff;border-radius:28px;padding:18px;border:2px solid #e8ebf2;box-shadow:0 5px 0 #e8ebf2;transition:border-color .3s,box-shadow .3s}
.ar-card.in{animation:arin .3s cubic-bezier(.2,.8,.3,1)}
@keyframes arin{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
.ar-card.shake{animation:arshake .4s}
@keyframes arshake{0%,100%{transform:none}25%{transform:translateX(-8px)}50%{transform:translateX(7px)}75%{transform:translateX(-3px)}}
.ar-ask{display:flex;align-items:flex-end;gap:10px;margin-bottom:14px}
.ar-ask .ar-bot{width:64px;height:64px;flex:none}
.ar-bub{position:relative;flex:1;min-width:0;background:#fff;border:2px solid #e8ebf2;border-radius:20px 20px 20px 6px;padding:11px 14px}
.ar-qn{font-size:11.5px;font-weight:900;color:#a0a6b8;letter-spacing:.05em;margin-bottom:2px}
.ar-pr{font-size:17.5px;font-weight:800;line-height:1.5;letter-spacing:-.3px}
.ar-pr b{color:#4a7dff}
.ar-pr code{font-family:ui-monospace,Consolas,monospace;background:#f1f3f9;border-radius:7px;padding:1px 6px;font-size:.9em}
.ar-vis{border:2px solid #eef0f6;border-radius:20px;background:#fcfcfe;padding:6px;margin-bottom:14px;overflow:hidden}
.ar-vis canvas{display:block;width:100%;height:220px}
.ar-vis svg,.ar-vis img{display:block;max-width:100%;height:auto;margin:0 auto}
.ar-opts{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ar-opts.one{grid-template-columns:1fr}
.ar-o{position:relative;display:flex;align-items:center;gap:11px;text-align:left;min-height:60px;padding:12px 14px;
  border-radius:18px;border:2px solid #e8ebf2;background:#fff;cursor:pointer;font-size:15.5px;font-weight:800;color:#2b2f3a;
  line-height:1.4;box-shadow:0 4px 0 #e8ebf2;transition:transform .07s,box-shadow .07s,border-color .12s,background .12s}
.ar-o:hover:not(:disabled){background:#f7f9ff;border-color:#cdd8ff;box-shadow:0 4px 0 #cdd8ff}
.ar-o:active:not(:disabled){transform:translateY(4px);box-shadow:0 0 0 #e8ebf2}
.ar-o .n{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-size:13px;font-weight:900;
  border:2px solid #e8ebf2;color:#a0a6b8;background:#fff}
.ar-o code{font-family:ui-monospace,Consolas,monospace}
.ar-o:disabled{cursor:default}
.ar-o.ok{border-color:#58cc6a;background:#e9fbe9;color:#2c9a3f;box-shadow:0 4px 0 #58cc6a;animation:arpop .35s cubic-bezier(.3,1.6,.6,1)}
.ar-o.ok .n{background:#58cc6a;border-color:#58cc6a;color:#fff}
.ar-o.no{border-color:#ff8a9a;background:#fff0f2;color:#e0405a;box-shadow:0 4px 0 #ff8a9a}
.ar-o.no .n{background:#ff5a6e;border-color:#ff5a6e;color:#fff}
.ar-o.dim{opacity:.45}
@keyframes arpop{50%{transform:scale(1.04)}}
.ar-fb{display:flex;align-items:center;gap:10px;margin-top:14px;padding:12px 14px;border-radius:18px;font-size:15px;font-weight:900;
  visibility:hidden;min-height:50px}
.ar-fb i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:#fff;flex:none}
.ar-fb i svg{width:16px;height:16px}
.ar-fb.ok{visibility:visible;background:#e9fbe9;color:#2c9a3f;animation:arup .25s ease}
.ar-fb.ok i{background:#58cc6a}
.ar-fb.no{visibility:visible;background:#fff0f2;color:#e0405a;animation:arup .25s ease}
.ar-fb.no i{background:#ff5a6e}
.ar-fb small{margin-left:auto;font-size:14px;font-variant-numeric:tabular-nums}
@keyframes arup{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}
.ar-float{position:fixed;z-index:${Z + 1};pointer-events:none;transform:translate(-50%,-50%);font-weight:900;font-size:22px;
  color:#2c9a3f;font-variant-numeric:tabular-nums;text-shadow:0 2px 0 #fff,0 0 10px #fff;animation:arfloat .85s cubic-bezier(.2,.8,.3,1) forwards}
.ar-float.pen{color:#e0405a}
@keyframes arfloat{0%{opacity:0;transform:translate(-50%,-20%) scale(.7)}20%{opacity:1;transform:translate(-50%,-60%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-170%)}}
.ar-chip{position:fixed;left:50%;top:16%;z-index:${Z + 1};pointer-events:none;transform:translateX(-50%);
  padding:12px 22px;border-radius:999px;color:#fff;font-weight:900;font-size:19px;letter-spacing:-.2px;white-space:nowrap;
  box-shadow:0 5px 0 rgba(0,0,0,.14),0 18px 40px rgba(43,47,58,.22);animation:archip 1.15s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes archip{0%{opacity:0;transform:translate(-50%,14px) scale(.7)}18%{opacity:1;transform:translate(-50%,0) scale(1.08)}
  30%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-14px)}}
.ar-edge{position:fixed;inset:0;z-index:${Z + 1};pointer-events:none;box-shadow:inset 0 0 110px 6px rgba(255,90,110,.32);animation:aredge .5s ease-out forwards}
@keyframes aredge{from{opacity:1}to{opacity:0}}
.ar-cf{position:fixed;top:-14px;z-index:${Z + 1};pointer-events:none;width:9px;height:14px;border-radius:3px;
  animation:arcf linear forwards}
@keyframes arcf{to{transform:translate(var(--dx),110vh) rotate(var(--r));}}

/* 일시정지 */
.ar-pause{position:fixed;inset:0;z-index:${Z + 2};background:rgba(43,47,58,.38);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);
  display:grid;place-items:center;padding:20px}
.ar-pbox{background:#fff;border-radius:28px;padding:22px 22px 20px;width:100%;max-width:330px;text-align:center;box-shadow:0 30px 80px rgba(43,47,58,.3);animation:arin .25s ease}
.ar-pbox .ar-bot{width:76px;height:76px;margin:0 auto 4px}
.ar-pbox h3{margin:0 0 4px;font-size:21px;font-weight:900}
.ar-pbox p{margin:0 0 14px;color:#8a90a2;font-size:13.5px}

/* 공용 단추 */
.ar-btn{display:block;width:100%;border:0;border-radius:18px;padding:15px;font-size:16px;font-weight:900;cursor:pointer;letter-spacing:-.2px;
  background:#4a7dff;color:#fff;box-shadow:0 5px 0 #3361e0;transition:transform .07s,box-shadow .07s,filter .12s}
.ar-btn:hover{filter:brightness(1.05)}
.ar-btn:active{transform:translateY(5px);box-shadow:0 0 0 #3361e0}
.ar-btn.ghost{background:#fff;color:#4b5168;border:2px solid #e8ebf2;box-shadow:0 5px 0 #e8ebf2}
.ar-btn.ghost:active{box-shadow:0 0 0 #e8ebf2}
.ar-btns{display:grid;gap:12px;margin-top:12px}
.ar-btns.two{grid-template-columns:1fr 1fr}

/* 결과 */
.ar-res{background:#fff;border-radius:30px;border:2px solid #e8ebf2;padding:22px 18px 20px;text-align:center;box-shadow:0 5px 0 #e8ebf2;animation:arin .3s ease}
.ar-rtop{display:flex;align-items:center;justify-content:center;gap:4px;margin:2px 0 6px}
.ar-rtop .ar-bot{width:96px;height:96px}
.ar-gr{width:96px;height:96px;border-radius:30px;display:grid;place-items:center;color:#fff;transform:rotate(6deg);
  font-size:56px;font-weight:900;letter-spacing:-2px;animation:argr .6s cubic-bezier(.34,1.5,.64,1) both;box-shadow:inset 0 -7px 0 rgba(0,0,0,.14)}
@keyframes argr{0%{transform:scale(.3) rotate(-20deg);opacity:0}100%{transform:rotate(6deg);opacity:1}}
.ar-gr.S{background:linear-gradient(145deg,#ffb020,#ff5a7a)}
.ar-gr.A{background:linear-gradient(145deg,#7a8cff,#a06bff)}
.ar-gr.B{background:linear-gradient(145deg,#38c0ff,#4a7dff)}
.ar-gr.C{background:linear-gradient(145deg,#58cc6a,#20b2a0)}
.ar-gr.D{background:linear-gradient(145deg,#b5bccd,#8f97ab)}
.ar-rmode{display:inline-block;font-size:11.5px;font-weight:900;letter-spacing:.14em;color:#4a7dff;background:#eaf0ff;border-radius:999px;padding:4px 11px}
.ar-rscore{font-size:46px;font-weight:900;letter-spacing:-1.5px;font-variant-numeric:tabular-nums;line-height:1.1;margin-top:8px}
.ar-rscore small{font-size:18px;color:#8a90a2;margin-left:3px;letter-spacing:0}
.ar-new{display:inline-block;margin-top:8px;padding:6px 14px;border-radius:999px;font-size:13px;font-weight:900;
  background:#ffc933;color:#7a4b00;box-shadow:0 3px 0 #e8a90f;animation:arnew 1.3s ease-in-out infinite}
@keyframes arnew{50%{transform:scale(1.07) rotate(-2deg)}}
.ar-bestl{margin-top:8px;font-size:13px;color:#8a90a2;font-weight:700}
.ar-msg{margin:12px auto 4px;font-size:15px;line-height:1.6;color:#4b5168;max-width:440px;font-weight:700}
.ar-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0 4px}
.ar-st{border-radius:18px;padding:11px 4px;border:2px solid #eef0f6}
.ar-st:nth-child(1){background:#f2fbf3;border-color:#d8f2dc}
.ar-st:nth-child(2){background:#f4f7ff;border-color:#dce5ff}
.ar-st:nth-child(3){background:#fff7ec;border-color:#ffe6c2}
.ar-st:nth-child(4){background:#fbf4ff;border-color:#efdcff}
.ar-st b{display:block;font-size:20px;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:-.4px}
.ar-st span{font-size:11.5px;color:#8a90a2;font-weight:800}
.ar-rev{margin-top:16px;text-align:left}
.ar-rev summary{cursor:pointer;font-weight:900;font-size:14.5px;padding:13px 16px;border-radius:18px;background:#f6f7fb;list-style:none}
.ar-rev summary::-webkit-details-marker{display:none}
.ar-rev summary:after{content:"펼치기 ▾";float:right;font-size:12.5px;color:#4a7dff}
.ar-rev[open] summary:after{content:"접기 ▴"}
.ar-wr{border:2px solid #eef0f6;border-radius:20px;padding:13px 15px;margin-top:10px}
.ar-wr .p{font-weight:800;font-size:14.5px;line-height:1.5;margin-bottom:8px}
.ar-wr img{display:block;width:100%;border-radius:14px;border:2px solid #eef0f6;margin-bottom:8px}
.ar-wr .a{font-size:13.5px;line-height:1.6;font-weight:700}
.ar-wr .a .x{color:#e0405a}.ar-wr .a .o{color:#2c9a3f;font-weight:900}
.ar-wr .e{margin-top:8px;font-size:13px;line-height:1.7;color:#4b5168;background:#f6f7fb;border-radius:14px;padding:10px 12px}
.ar-foot:empty{display:none}
.ar-foot{margin-top:14px}

@media(max-width:560px){
  .ar-opts{grid-template-columns:1fr;gap:10px}
  .ar-pr{font-size:16px}
  .ar-vis canvas{height:190px}
  .ar-stats{grid-template-columns:repeat(2,1fr)}
  .ar-pill{font-size:16px}
  .ar-clock{font-size:19px;min-width:70px}
  .ar-hero{padding:16px}
  .ar-hero .ar-bot{width:72px;height:72px}
  .ar-hero h2{font-size:21px}
  .ar-ask .ar-bot{width:50px;height:50px}
  .ar-mb{min-width:60px;padding:6px 7px}
}
@media (prefers-reduced-motion: reduce){
  .ar-root *,.ar-float,.ar-chip,.ar-edge{animation:none!important;transition:none!important}
  .ar-cf{display:none}
}
`;

var cssOn=false;
function css(){ if(cssOn) return; cssOn=true; var s=document.createElement("style"); s.id="arcade-css"; s.textContent=CSS; document.head.appendChild(s); }
function snd(n){ try{ if(window.FX && FX.sound) FX.sound(n); }catch(e){} }
function h(tag, cls, html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]}); }
function strip(s){ return String(s==null?"":s).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim(); }
function now(){ return (window.performance&&performance.now)?performance.now():Date.now(); }
function fmtSec(ms){ return (Math.max(0,ms)/1000).toFixed(1); }

function bestKey(id,m){ return "arcade:"+(id||location.pathname)+":"+m; }
function getBest(id,m){ try{ var v=localStorage.getItem(bestKey(id,m)); return v==null?null:parseFloat(v); }catch(e){ return null; } }
function setBest(id,m,v){ try{ localStorage.setItem(bestKey(id,m), String(v)); }catch(e){} }

function multOf(c){ return c>=10?4:(c>=6?3:(c>=3?2:1)); }

function confetti(n){
  if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var C=["#ffc933","#ff5a7a","#4a7dff","#58cc6a","#a06bff","#38c0ff"];
  for(var i=0;i<(n||70);i++){
    var d=h("i","ar-cf");
    d.style.left=(Math.random()*100)+"vw";
    d.style.background=C[i%C.length];
    d.style.setProperty("--dx",((Math.random()-.5)*160).toFixed(0)+"px");
    d.style.setProperty("--r",((Math.random()-.5)*1080).toFixed(0)+"deg");
    d.style.animationDuration=(1.6+Math.random()*1.6).toFixed(2)+"s";
    d.style.animationDelay=(Math.random()*.5).toFixed(2)+"s";
    if(Math.random()<.4){ d.style.width="8px"; d.style.height="8px"; d.style.borderRadius="50%"; }
    document.body.appendChild(d);
    (function(x){ setTimeout(function(){ x.remove(); },3800); })(d);
  }
}

var cur=null;   /* 지금 열려 있는 게임 한 판 */

function open(cfg){
  if(!cfg || typeof cfg.gen!=="function"){ console.warn("[arcade] gen 함수가 필요합니다"); return; }
  css();
  close(true);
  var root=h("div","ar-root"); root.setAttribute("role","dialog"); root.setAttribute("aria-label",cfg.title||"아케이드");
  var wrap=h("div","ar-wrap"); root.appendChild(wrap);
  document.body.appendChild(root);
  var prevOverflow=document.documentElement.style.overflow;
  document.documentElement.style.overflow="hidden";
  cur={cfg:cfg, root:root, wrap:wrap, prevOverflow:prevOverflow, S:null, raf:0, timers:[]};
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("visibilitychange", onVis);
  home();
}

function close(silent){
  if(!cur) return;
  stopLoop(); clearTimers();
  document.removeEventListener("keydown", onKey, true);
  document.removeEventListener("visibilitychange", onVis);
  document.documentElement.style.overflow=cur.prevOverflow||"";
  if(cur.root.parentNode) cur.root.parentNode.removeChild(cur.root);
  var c=cur; cur=null;
  if(!silent && c.cfg.onClose) try{ c.cfg.onClose(); }catch(e){}
}

function later(fn,ms){ if(!cur) return; var t=setTimeout(function(){ if(cur) fn(); },ms); cur.timers.push(t); return t; }
function clearTimers(){ if(!cur) return; cur.timers.forEach(clearTimeout); cur.timers=[]; }
function stopLoop(){ if(cur && cur.raf){ cancelAnimationFrame(cur.raf); cur.raf=0; } }

function topBar(onBack, icon, label){
  var cfg=cur.cfg, top=h("div","ar-top");
  var b=h("button","ar-ibtn",icon||ICON.close); b.type="button"; b.setAttribute("aria-label",label||"닫기");
  b.onclick=onBack;
  var t=h("div","ar-ttl", esc(cfg.title||"아케이드")+(cfg.sub?'<small>'+esc(cfg.sub)+'</small>':""));
  top.appendChild(b); top.appendChild(t);
  return top;
}

/* ── 첫 화면 : 모드 고르기 ── */
function home(){
  stopLoop(); clearTimers();
  cur.S=null; cur.root.classList.remove("fever");
  var cfg=cur.cfg, w=cur.wrap; w.innerHTML="";
  w.appendChild(topBar(function(){ close(); }));
  var hero=h("div","ar-hero",
    bot("w")+'<div><span class="k">ARCADE</span><h2>'+esc(cfg.title||"아케이드")+'</h2>'+
    '<p>'+esc(cfg.lead||"배운 내용을 빠르게 꺼내 쓰는 연습이에요. 보기를 누르는 순간 채점돼요.")+'</p></div>');
  w.appendChild(hero);
  var list=h("div","ar-modes");
  (cfg.modes||["rush","survival","sprint"]).forEach(function(m){
    var M=MODES[m]; if(!M) return;
    var best=getBest(cfg.id,m);
    var bt=h("button","ar-mode"); bt.type="button"; bt.dataset.m=m;
    bt.innerHTML='<span class="ar-mi">'+ICON[m]+'</span>'+
      '<span class="ar-mt"><b>'+M.name+'</b><span>'+M.desc+'</span></span>'+
      '<span class="ar-mb"><small>내 최고</small><b>'+(best==null?"—":(M.low?best.toFixed(1)+"초":Math.round(best).toLocaleString()))+'</b></span>';
    bt.onclick=function(){ countdown(m); };
    list.appendChild(bt);
  });
  w.appendChild(list);
  w.appendChild(h("div","ar-tip",'키보드 <span class="ar-kbd">1</span> <span class="ar-kbd">2</span> <span class="ar-kbd">3</span> <span class="ar-kbd">4</span> 로 바로 고르고, <span class="ar-kbd">Esc</span> 로 잠깐 멈춰요.'));
}

function countdown(m){
  var w=cur.wrap; w.innerHTML="";
  w.appendChild(topBar(home, ICON.close, "모드 고르기로"));
  var box=h("div","ar-count", bot("n")+'<b></b><span>'+esc(MODES[m].name)+' 준비!</span>'); w.appendChild(box);
  var num=box.querySelector("b");
  var n=3;
  (function step(){
    if(!cur) return;
    if(n===0){ start(m); return; }
    num.textContent=n; num.style.animation="none"; void num.offsetWidth; num.style.animation="";
    if(n===1) setBot(box.querySelector(".ar-bot"),"h");
    snd("up"); n--;
    later(step, 650);
  })();
}

/* ── 한 판 ── */
function start(m){
  var S=cur.S={
    mode:m, score:0, combo:0, maxCombo:0, correct:0, answered:0, lives:3,
    left: m==="rush"?60000:0, qLeft:0, qLimit:0, elapsed:0, penalty:0,
    ticking:false, paused:false, last:0, q:null, rts:[], wrong:[], seen:[], ended:false, lastTick:-1
  };
  var w=cur.wrap; w.innerHTML="";
  w.appendChild(topBar(pause, ICON.pause, "일시정지"));
  var hud=h("div","ar-hud");
  hud.innerHTML='<div><span class="ar-pill sc">'+(m==="sprint"?ICON.check:ICON.star)+'<span id="arScore">'+(m==="sprint"?"0/10":"0")+'</span></span></div>'+
    '<div class="ar-mid">'+(m==="survival"
        ? '<div class="ar-lives" id="arLives">'+[0,1,2].map(function(){return '<i>'+ICON.heart+'</i>';}).join("")+'</div>'
        : '<div class="ar-clock" id="arClock">'+(m==="rush"?"60.0":"0.0")+'</div>')+'</div>'+
    '<div class="ar-cb">'+(m==="sprint"
        ? '<span class="ar-pill" id="arPen" style="color:#e0405a">+0초</span>'
        : '<span class="ar-fire" id="arFire">'+ICON.flame+'<span id="arCombo">0</span><b id="arMul">×1</b></span>')+'</div>';
  w.appendChild(hud);
  w.appendChild(h("div","ar-bar",'<i id="arBar"></i>'));
  if(m==="sprint") cur.wrap.querySelector("#arBar").style.width="0%";
  var card=h("div","ar-card"); card.id="arCard"; w.appendChild(card);
  next();
  S.last=now();
  loop();
}

function limitFor(S){ return Math.max(6000, 15000 - S.correct*600); }

function genQ(){
  var cfg=cur.cfg, S=cur.S, q=null;
  for(var i=0;i<6;i++){
    try{ q=cfg.gen(); }catch(e){ console.warn("[arcade] gen 오류", e); q=null; }
    if(!q || !q.opts || !q.opts.length) continue;
    var sig=strip(q.prompt)+"|"+strip(q.opts[q.answer]);
    if(S.seen.indexOf(sig)<0 || i===5){ S.seen.push(sig); if(S.seen.length>4) S.seen.shift(); break; }
  }
  return q;
}

function next(){
  var S=cur.S; if(!S || S.ended) return;
  var q=genQ();
  if(!q){ end(); return; }
  S.q=q;
  var card=cur.wrap.querySelector("#arCard");
  card.className="ar-card"; void card.offsetWidth; card.className="ar-card in";
  var n=S.answered+1;
  card.innerHTML='<div class="ar-ask">'+bot(S.combo>=10?"f":"n")+'<div class="ar-bub"><div class="ar-qn">Q'+n+(S.mode==="sprint"?' / 10':'')+'</div><div class="ar-pr">'+(q.prompt||"")+'</div></div></div>';
  if(q.draw || q.html){
    var vis=h("div","ar-vis");
    if(q.draw){ var cv=document.createElement("canvas"); vis.appendChild(cv); card.appendChild(vis); try{ q.draw(cv); }catch(e){ console.warn(e); } q._cv=cv; }
    else { vis.innerHTML=q.html; card.appendChild(vis); }
  }
  var opts=h("div","ar-opts");
  if(q.opts.some(function(t){ return strip(t).length>22; })) opts.classList.add("one");
  q.opts.forEach(function(t,i){
    var b=h("button","ar-o",'<span class="n">'+NUMS[i]+'</span><span class="t">'+t+'</span>');
    b.type="button"; b.onclick=function(){ answer(i); };
    opts.appendChild(b);
  });
  card.appendChild(opts);
  card.appendChild(h("div","ar-fb","&nbsp;"));
  if(S.mode==="survival"){ S.qLimit=limitFor(S); S.qLeft=S.qLimit; }
  S.qStartReal=now();
  S.ticking=true;
  paintHud();
}

function floatAt(el,text,pen){
  if(!el) return;
  var r=el.getBoundingClientRect(), d=h("div","ar-float"+(pen?" pen":""),text);
  d.style.left=(r.left+r.width/2)+"px"; d.style.top=(r.top+r.height/2)+"px";
  document.body.appendChild(d); setTimeout(function(){ d.remove(); },900);
}
function chip(text,bg){
  var d=h("div","ar-chip",text); d.style.background=bg;
  document.body.appendChild(d); setTimeout(function(){ d.remove(); },1200);
}

function answer(i, timeout){
  var S=cur && cur.S; if(!S || !S.ticking || S.ended || S.paused) return;
  S.ticking=false;
  var q=S.q, ok=(i===q.answer), rt=now()-S.qStartReal;
  S.answered++;
  var card=cur.wrap.querySelector("#arCard");
  var botEl=card.querySelector(".ar-bot");
  var btns=card.querySelectorAll(".ar-o");
  btns.forEach(function(b,k){ b.disabled=true; if(k===q.answer) b.classList.add("ok"); else if(k===i) b.classList.add("no"); else b.classList.add("dim"); });
  var fb=card.querySelector(".ar-fb");
  var picked = (i!=null && btns[i]) ? btns[i] : btns[q.answer];
  if(ok){
    S.correct++; S.combo++; if(S.combo>S.maxCombo) S.maxCombo=S.combo;
    S.rts.push(rt);
    var gainTxt="";
    if(S.mode!=="sprint"){
      var bonus=Math.max(0, Math.round(50*(1-rt/5000)));
      var mul=multOf(S.combo), gain=(100+bonus)*mul;
      S.score+=gain; gainTxt="+"+gain;
      floatAt(picked, gainTxt);
      if(S.combo===3) chip("🔥 3연속! 점수 ×2", "#4a7dff");
      else if(S.combo===6) chip("🔥 6연속! 점수 ×3", "#ffb020");
      else if(S.combo===10){ chip("🔥 피버 타임! ×4", "linear-gradient(135deg,#ff5a7a,#ffb020)"); cur.root.classList.add("fever"); }
      var mb=cur.wrap.querySelector("#arMul"); if(mb && (S.combo===3||S.combo===6||S.combo===10)){ mb.classList.add("bump"); later(function(){ mb.classList.remove("bump"); },260); }
      snd(S.combo>=3 && S.combo%3===0 ? "combo" : "ok");
    }else{
      floatAt(picked, "정답!"); snd("ok");
    }
    setBot(botEl, S.combo>=10?"f":"h");
    fb.className="ar-fb ok";
    fb.innerHTML='<i>'+ICON.check+'</i>'+(S.combo>=3 ? S.combo+"연속! "+pickOf(PRAISE) : pickOf(PRAISE))+(gainTxt?'<small>'+gainTxt+'</small>':'');
    try{ if(window.FX && FX.burst) FX.burst(picked,{n:10}); }catch(e){}
  }else{
    S.combo=0; cur.root.classList.remove("fever");
    var shot=null; try{ if(q._cv) shot=q._cv.toDataURL("image/png"); }catch(e){}
    S.wrong.push({prompt:q.prompt, opts:q.opts.slice(), sel:(i==null?null:i), answer:q.answer, explain:q.explain||"", shot:shot, timeout:!!timeout});
    card.classList.remove("in","shake"); void card.offsetWidth; card.classList.add("shake");
    var edge=h("div","ar-edge"); document.body.appendChild(edge); setTimeout(function(){ edge.remove(); },520);
    snd("no");
    setBot(botEl,"s");
    if(S.mode==="rush"){ S.left=Math.max(0,S.left-5000); floatAt(cur.wrap.querySelector("#arClock"), "−5초", true); }
    else if(S.mode==="sprint"){ S.penalty+=5000; floatAt(cur.wrap.querySelector("#arPen"), "+5초", true); }
    else if(S.mode==="survival"){
      S.lives--;
      var hs=cur.wrap.querySelectorAll("#arLives i"), li=hs[S.lives];
      if(li){ li.classList.add("lose"); later(function(){ li.classList.remove("lose"); li.classList.add("off"); },600); }
    }
    fb.className="ar-fb no";
    fb.innerHTML='<i>'+ICON.x+'</i>'+(timeout?"시간이 다 됐어요 · ":"")+"정답은 "+NUMS[q.answer]+"번! "+(timeout?"":pickOf(CHEER));
  }
  paintHud();
  var wait = ok ? 620 : 1400;
  var over = (S.mode==="survival" && S.lives<=0) || (S.mode==="sprint" && S.answered>=10) || (S.mode==="rush" && S.left<=0);
  later(function(){ if(over) end(); else next(); }, wait);
}

function paintHud(){
  var S=cur && cur.S; if(!S) return;
  var w=cur.wrap;
  var sc=w.querySelector("#arScore");
  if(sc) sc.textContent = S.mode==="sprint" ? (S.answered+"/10") : S.score.toLocaleString();
  var mb=w.querySelector("#arMul");
  if(mb){
    var m=multOf(S.combo); mb.textContent="×"+m; mb.className=(mb.classList.contains("bump")?"bump ":"")+(m>1?"m"+m:"");
    var cb=w.querySelector("#arCombo"); if(cb) cb.textContent=S.combo;
    var fi=w.querySelector("#arFire"); if(fi) fi.classList.toggle("on", S.combo>0);
  }
  var pen=w.querySelector("#arPen"); if(pen) pen.textContent="+"+Math.round(S.penalty/1000)+"초";
  if(S.mode==="rush"){   /* −5초가 바로 눈에 보이게 */
    var clk=w.querySelector("#arClock"), bar=w.querySelector("#arBar");
    if(clk) clk.textContent=fmtSec(S.left);
    if(bar) bar.style.width=Math.max(0,S.left/600)+"%";
  }
  if(S.mode==="sprint"){
    var c2=w.querySelector("#arClock"); if(c2) c2.textContent=fmtSec(S.elapsed+S.penalty);
    var b2=w.querySelector("#arBar"); if(b2) b2.style.width=(S.answered*10)+"%";
  }
  if(S.mode==="survival"){
    var hs=w.querySelectorAll("#arLives i");
    hs.forEach(function(x,k){ if(k>=S.lives && !x.classList.contains("lose")) x.classList.add("off"); });
  }
}

function loop(){
  if(!cur || !cur.S) return;
  var S=cur.S, t=now(), dt=Math.min(100, t-S.last); S.last=t;
  if(S.ticking && !S.paused && !S.ended){
    var w=cur.wrap, bar=w.querySelector("#arBar"), clk=w.querySelector("#arClock");
    if(S.mode==="rush"){
      S.left-=dt;
      if(clk){ clk.textContent=fmtSec(S.left); clk.classList.toggle("warn", S.left<10000); }
      if(bar){ bar.style.width=Math.max(0,S.left/600)+"%"; bar.parentNode.classList.toggle("warn", S.left<10000); }
      var sec=Math.ceil(S.left/1000);
      if(S.left<5000 && sec!==S.lastTick){ S.lastTick=sec; snd("tick"); }
      if(S.left<=0){ S.left=0; S.ticking=false; end(); return; }
    }else if(S.mode==="survival"){
      S.qLeft-=dt;
      if(bar){ bar.style.width=Math.max(0,S.qLeft/S.qLimit*100)+"%"; bar.parentNode.classList.toggle("warn", S.qLeft<3000); }
      var s2=Math.ceil(S.qLeft/1000);
      if(S.qLeft<3000 && s2!==S.lastTick){ S.lastTick=s2; snd("tick"); }
      if(S.qLeft<=0){ S.qLeft=0; answer(null,true); }
    }else if(S.mode==="sprint"){
      S.elapsed+=dt;
      if(clk) clk.textContent=fmtSec(S.elapsed+S.penalty);
    }
  }
  cur.raf=requestAnimationFrame(loop);
}

/* ── 일시정지 ── */
function pause(){
  var S=cur && cur.S; if(!S || S.ended || S.paused) return;
  S.paused=true;
  var ov=h("div","ar-pause");
  ov.innerHTML='<div class="ar-pbox">'+bot("n")+'<h3>잠깐 쉬어요</h3><p>시간이 멈춰 있어요.</p></div>';
  var bx=ov.firstChild, btns=h("div","ar-btns");
  var go=h("button","ar-btn","계속하기"); go.type="button";
  var quit=h("button","ar-btn ghost","그만하고 모드 고르기"); quit.type="button";
  go.onclick=function(){ ov.remove(); S.paused=false; S.last=now(); };
  quit.onclick=function(){ ov.remove(); home(); };
  btns.appendChild(go); btns.appendChild(quit); bx.appendChild(btns);
  cur.root.appendChild(ov);
  setTimeout(function(){ try{ go.focus(); }catch(e){} },0);
}
function onVis(){ if(document.hidden) pause(); }

function onKey(e){
  if(!cur) return;
  var S=cur.S;
  if(e.key==="Escape"){
    e.preventDefault(); e.stopPropagation();
    if(S && !S.ended){
      if(S.paused){ var p=cur.root.querySelector(".ar-pause"); if(p){ p.remove(); S.paused=false; S.last=now(); } }
      else pause();
    }else if(!S) close();
    else home();
    return;
  }
  if(S && S.ticking && !S.paused && /^[1-6]$/.test(e.key)){
    var k=parseInt(e.key,10)-1;
    if(S.q && k<S.q.opts.length){ e.preventDefault(); answer(k); }
  }
}

/* ── 결과 ── */
function gradeOf(r){
  var p=r.pct, g = p>=95?"S":p>=85?"A":p>=70?"B":p>=50?"C":"D";
  var cap = "S";
  if(r.mode==="rush" || r.mode==="survival") cap = r.correct>=15?"S":(r.correct>=10?"A":(r.correct>=6?"B":"C"));
  if(r.mode==="sprint" && g==="S" && r.sec>45) g="A";
  var order="SABCD";
  return order.indexOf(g)<order.indexOf(cap) ? cap : g;
}
var MSG={
  S:"우와, 거의 완벽해요! 이 단원은 이제 손에 붙었어요.",
  A:"아주 잘했어요! 틀린 문제만 한 번 더 보면 S 등급이에요.",
  B:"기본은 탄탄해요. 아래 오답을 읽고 다시 도전해 봐요!",
  C:"반쯤 왔어요. 배우기에서 헷갈린 부분을 보고 오면 확 올라요.",
  D:"처음엔 다 이래요. 배우기를 한 번 훑고 오면 금방 올라가요!"
};

function end(){
  var S=cur && cur.S; if(!S || S.ended) return;
  S.ended=true; S.ticking=false; stopLoop(); clearTimers();
  cur.root.classList.remove("fever");
  var cfg=cur.cfg, M=MODES[S.mode];
  var pct = S.answered ? Math.round(S.correct/S.answered*100) : 0;
  var sec = S.mode==="sprint" ? (S.elapsed+S.penalty)/1000 : (S.mode==="rush" ? 60 : S.rts.reduce(function(a,b){return a+b;},0)/1000);
  var avg = S.rts.length ? S.rts.reduce(function(a,b){return a+b;},0)/S.rts.length/1000 : 0;
  var score = S.mode==="sprint" ? Math.round(sec*10)/10 : S.score;
  var prev=getBest(cfg.id,S.mode), isBest=false;
  var eligible = S.mode==="sprint" ? (S.correct>=7) : (S.score>0);
  if(eligible && (prev==null || (M.low ? score<prev : score>prev))){ isBest=true; setBest(cfg.id,S.mode,score); }
  var res={mode:S.mode, modeName:M.name, score:score, correct:S.correct, answered:S.answered, pct:pct,
           maxCombo:S.maxCombo, sec:Math.round(sec), avgSec:Math.round(avg*10)/10, best:isBest?score:prev, isBest:isBest,
           wrong:S.wrong.map(function(x){ return {prompt:strip(x.prompt), mine:x.sel==null?"시간 초과":strip(x.opts[x.sel]), answer:strip(x.opts[x.answer])}; })};
  res.grade=gradeOf(res);
  var good="SA".indexOf(res.grade)>=0;

  var w=cur.wrap; w.innerHTML="";
  w.appendChild(topBar(home, ICON.close, "모드 고르기로"));
  var box=h("div","ar-res");
  var scoreHtml = M.low ? '<span id="arRS">'+score.toFixed(1)+'</span><small>초</small>' : '<span id="arRS">0</span><small>점</small>';
  box.innerHTML='<div class="ar-rmode">'+M.tag+' · '+esc(M.name)+'</div>'+
    '<div class="ar-rtop">'+bot(good||isBest?"h":(res.grade==="D"?"s":"n"))+'<div class="ar-gr '+res.grade+'">'+res.grade+'</div></div>'+
    '<div class="ar-rscore">'+scoreHtml+'</div>'+
    (isBest && prev!=null ? '<div class="ar-new">🎉 신기록!</div>' : (isBest ? '<div class="ar-new">✨ 첫 기록</div>' : ''))+
    (!isBest && prev!=null ? '<div class="ar-bestl">내 최고 '+(M.low?prev.toFixed(1)+"초":Math.round(prev).toLocaleString()+"점")+'</div>' : '')+
    '<div class="ar-msg">'+MSG[res.grade]+'</div>'+
    '<div class="ar-stats">'+
      '<div class="ar-st"><b>'+S.correct+'/'+S.answered+'</b><span>정답</span></div>'+
      '<div class="ar-st"><b>'+pct+'%</b><span>정확도</span></div>'+
      '<div class="ar-st"><b>'+S.maxCombo+'</b><span>최고 연속</span></div>'+
      '<div class="ar-st"><b>'+(avg?avg.toFixed(1)+'초':'—')+'</b><span>평균 반응</span></div>'+
    '</div>';
  var foot=h("div","ar-foot");
  var btns=h("div","ar-btns two");
  var again=h("button","ar-btn","다시 도전"); again.type="button"; again.onclick=function(){ countdown(S.mode); };
  var other=h("button","ar-btn ghost","다른 모드"); other.type="button"; other.onclick=home;
  btns.appendChild(again); btns.appendChild(other);
  box.appendChild(btns);
  box.appendChild(foot);
  if(S.wrong.length){
    var det=h("details","ar-rev");
    var inner='<summary>틀린 문제 다시 보기 · '+S.wrong.length+'개</summary>';
    S.wrong.forEach(function(x){
      inner+='<div class="ar-wr"><div class="p">'+(x.prompt||"")+'</div>'+
        (x.shot?'<img alt="문제 그림" src="'+x.shot+'">':'')+
        '<div class="a"><span class="x">내 답 — '+(x.sel==null?"시간 초과":NUMS[x.sel]+". "+x.opts[x.sel])+'</span><br>'+
        '<span class="o">정답 — '+NUMS[x.answer]+'. '+x.opts[x.answer]+'</span></div>'+
        (x.explain?'<div class="e">'+x.explain+'</div>':'')+'</div>';
    });
    det.innerHTML=inner;
    box.appendChild(det);
  }
  w.appendChild(box);
  if(!M.low){ var rs=box.querySelector("#arRS"); if(window.FX && FX.countUp) FX.countUp(rs, score, 900); else rs.textContent=score; }
  snd("clear");
  if(good || isBest) confetti(isBest?90:60);
  if(cfg.onEnd){ try{ cfg.onEnd(res, foot); }catch(e){ console.warn("[arcade] onEnd 오류", e); } }
}

window.Arcade={ open:open, close:function(){ close(); }, modes:MODES, bot:bot };
})();
