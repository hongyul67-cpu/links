/* ══════════════════════════════════════════════════════════════
   fx.js — 학습도구 공용 연출 레이어  (v2 · 2026-12-08 밝은 디자인)
     FX.ok(el)          맞혔을 때: 반짝임 + 펀치 + 「+점수」 + 소리 + 콤보
     FX.no(el)          틀렸을 때: 흔들림 + 붉은 테두리 번짐 + 소리 (콤보 끊김)
     FX.burst(el,opt)   반짝임만 (opt.chars 를 주면 예전처럼 글자 파티클)
     FX.punch(el)       살짝 커졌다 돌아오기
     FX.shake(el)       흔들기
     FX.flash(color)    화면 가장자리가 잠깐 물든다
     FX.combo()         현재 콤보 수
     FX.score()         현재 점수
     FX.banner(o)       단계 클리어 배너 {icon,title,sub,stars,btn,onClose}
     FX.countUp(el,to)  숫자 카운트업
     FX.hud(el)         점수·콤보 HUD를 el 안에 만든다
     FX.reset()         점수·콤보 초기화
     FX.sound(name)     'ok'|'no'|'combo'|'clear'|'up'|'tick'
   소리는 교실을 생각해 기본 꺼짐. 오른쪽 아래 토글로 켠다.

   v2 에서 바뀐 것 — 함수 이름·인자는 그대로(도구 108곳이 그대로 씀), 모양만 바꿨다.
     · 이모지 파티클 → 작은 색 점 + 퍼지는 고리, 맞힌 자리에서 「+20」이 떠오름
     · 콤보 → 기울어진 큰 글자 대신 화면 위쪽의 알약 모양 표시(×2·×3 배수)
     · 화면 전체 붉은 번쩍임 → 가장자리만 옅게 물듦
     · HUD·배너·소리 단추 → 흰 카드. HUD 는 밝은 화면·어두운 화면 어디에 놓여도 읽히게 반투명
     · 효과음 → 부드러운 사인파 화음

   붙이는 법 — collector.js 와 똑같이 한 줄:
     <script src="https://hongyul67-cpu.github.io/links/fx.js"></script>

   ⚠️ 이 파일이 원본(canonical)이다. 저장소마다 사본을 두지 않는다(drone-master 도 이 주소를 씀).
   ══════════════════════════════════════════════════════════════ */
(function(){
"use strict";

/* 다른 공용 위젯(reset.js 2147482000 등)과 게임 화면(arcade.js) 위에 떠야 하는 것들 */
var ZTOP = 2147483200;

var CSS = `
/* 반짝임 */
.fx-p{position:fixed;pointer-events:none;z-index:${ZTOP};line-height:1;border-radius:50%;
  will-change:transform,opacity;animation:fxp .62s cubic-bezier(.16,.84,.3,1) forwards}
.fx-p.ch{border-radius:0;background:none!important}
@keyframes fxp{
  0%  {transform:translate(-50%,-50%) scale(1);opacity:1}
  100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.2);opacity:0}
}
.fx-ring{position:fixed;pointer-events:none;z-index:${ZTOP};border-radius:50%;
  border:2px solid currentColor;transform:translate(-50%,-50%) scale(.3);opacity:.9;
  animation:fxring .55s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes fxring{to{transform:translate(-50%,-50%) scale(1);opacity:0}}
/* 떠오르는 점수 */
.fx-gain{position:fixed;pointer-events:none;z-index:${ZTOP};transform:translate(-50%,-50%);
  font:900 19px/1 "Pretendard","Malgun Gothic",system-ui,sans-serif;letter-spacing:-.3px;
  color:#2c9a3f;text-shadow:0 2px 0 #fff,0 0 12px rgba(255,255,255,.9);
  font-variant-numeric:tabular-nums;animation:fxgain .8s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes fxgain{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}
  20%{opacity:1;transform:translate(-50%,-60%) scale(1.08)}100%{opacity:0;transform:translate(-50%,-160%) scale(1)}}
/* 펀치 · 흔들림 */
.fx-punch{animation:fxpunch .36s cubic-bezier(.34,1.56,.64,1)}
@keyframes fxpunch{0%{transform:scale(1)}40%{transform:scale(1.045)}100%{transform:scale(1)}}
.fx-shake{animation:fxshake .4s cubic-bezier(.36,.07,.19,.97)}
@keyframes fxshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}
  40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(2px)}}
/* 가장자리 물듦 */
.fx-flash{position:fixed;inset:0;pointer-events:none;z-index:${ZTOP - 1};opacity:0}
.fx-flash.on{animation:fxflash .55s ease-out}
@keyframes fxflash{0%{opacity:1}100%{opacity:0}}
/* 콤보 알약 */
.fx-combo{position:fixed;left:50%;top:16px;z-index:${ZTOP};pointer-events:none;
  display:flex;align-items:center;gap:8px;padding:8px 16px 8px 10px;border-radius:999px;
  background:#fff;border:2px solid #e8ebf2;box-shadow:0 4px 0 #e8ebf2,0 14px 30px rgba(43,47,58,.16);
  font:900 15px/1 "Pretendard","Malgun Gothic",system-ui,sans-serif;color:#0f172a;
  animation:fxcombo 1.3s cubic-bezier(.2,.8,.3,1) forwards}
.fx-combo .m{display:inline-grid;place-items:center;min-width:38px;height:26px;padding:0 8px;border-radius:999px;
  color:#fff;font-size:14px;background:var(--fxc,#2563eb);font-variant-numeric:tabular-nums}
.fx-combo small{font-size:12.5px;font-weight:700;color:#64748b}
@keyframes fxcombo{
  0%  {opacity:0;transform:translate(-50%,-14px) scale(.9)}
  14% {opacity:1;transform:translate(-50%,0) scale(1.04)}
  24% {transform:translate(-50%,0) scale(1)}
  80% {opacity:1;transform:translate(-50%,0)}
  100%{opacity:0;transform:translate(-50%,-10px)}
}
/* HUD — 밝은 화면·어두운 화면 어느 쪽에 놓여도 읽히게 반투명 */
.fx-hud{display:flex;gap:8px;align-items:stretch}
.fx-hud .hbox{flex:1;background:rgba(148,163,184,.10);border:1px solid rgba(148,163,184,.30);border-radius:12px;
  padding:8px 4px;text-align:center;transition:background .2s,border-color .2s}
.fx-hud .hbox b{display:block;font-size:19px;font-weight:900;color:#4a7dff;line-height:1.15;
  font-variant-numeric:tabular-nums;letter-spacing:-.3px}
.fx-hud .hbox span{font-size:10.5px;opacity:.7;font-weight:700}
.fx-hud .hbox.hot{border-color:#f59e0b;background:rgba(245,158,11,.12)}
.fx-hud .hbox.hot b{color:#d97706}
/* 클리어 배너 */
.fx-banner{position:fixed;inset:0;z-index:${ZTOP};display:none;align-items:center;justify-content:center;
  background:rgba(15,23,42,.42);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);padding:20px}
.fx-banner.on{display:flex;animation:fxin .22s ease}
@keyframes fxin{from{opacity:0}to{opacity:1}}
.fx-banner .bx{background:#fff;color:#2b2f3a;border-radius:30px;padding:28px 24px 22px;max-width:380px;width:100%;
  text-align:center;font-family:"Pretendard","Malgun Gothic",system-ui,sans-serif;
  box-shadow:0 30px 80px rgba(43,47,58,.30);animation:fxpop .42s cubic-bezier(.34,1.4,.64,1)}
@keyframes fxpop{0%{transform:scale(.88) translateY(16px);opacity:0}100%{transform:none;opacity:1}}
.fx-banner .bi{width:76px;height:76px;margin:0 auto;border-radius:26px;display:grid;place-items:center;transform:rotate(-4deg);
  font-size:40px;line-height:1;background:#fff4d6;box-shadow:inset 0 -5px 0 #ffe3a3}
.fx-banner .bt{font-size:25px;font-weight:900;margin-top:12px;letter-spacing:-.5px}
.fx-banner .bs{font-size:14px;color:#64748b;margin-top:6px;line-height:1.55}
.fx-banner .bstars{margin-top:14px;display:flex;justify-content:center;gap:8px}
.fx-banner .bstars i{display:block;width:38px;height:38px;font-style:normal;font-size:0;
  background:#e5e7eb;transform:scale(.8);
  -webkit-mask:var(--fxstar) center/contain no-repeat;mask:var(--fxstar) center/contain no-repeat}
.fx-banner .bstars i.on{background:linear-gradient(160deg,#ffd84d,#ffb020);transform:scale(1);
  animation:fxstar .5s cubic-bezier(.34,1.6,.64,1) both}
.fx-banner .bstars i.on:nth-child(2){animation-delay:.14s}
.fx-banner .bstars i.on:nth-child(3){animation-delay:.28s}
@keyframes fxstar{0%{transform:scale(0) rotate(-30deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
.fx-banner .bbtn{margin-top:20px;width:100%;border:0;border-radius:18px;padding:15px;
  font-size:16px;font-weight:900;font-family:inherit;cursor:pointer;
  background:#4a7dff;color:#fff;box-shadow:0 5px 0 #3361e0;transition:transform .07s,box-shadow .07s}
.fx-banner .bbtn:hover{filter:brightness(1.05)}
.fx-banner .bbtn:active{transform:translateY(5px);box-shadow:0 0 0 #3361e0}
/* 소리 토글 */
.fx-snd{position:fixed;right:12px;bottom:12px;z-index:9996;border:1px solid rgba(15,23,42,.10);
  background:#fff;color:#64748b;border-radius:999px;padding:8px 13px;font-size:12.5px;
  font-weight:700;font-family:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(15,23,42,.14)}
.fx-snd.on{color:#059669;border-color:rgba(5,150,105,.45)}
.fx-snd:active{transform:translateY(1px)}

@media (prefers-reduced-motion: reduce){
  .fx-p,.fx-ring{display:none}
  .fx-punch,.fx-shake,.fx-combo,.fx-gain,.fx-banner .bx,.fx-banner .bstars i.on{animation:none}
  .fx-flash.on{animation:none}
}
`;
/* 별 모양(마스크) — 글자 ★ 대신 매끈한 도형 */
var STAR_SVG = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z' stroke='%23000' stroke-width='1.6' stroke-linejoin='round'/%3E%3C/svg%3E\")";

var injected=false;
function inject(){
  if(injected) return; injected=true;
  var s=document.createElement("style"); s.textContent=CSS; document.head.appendChild(s);
  document.documentElement.style.setProperty("--fxstar", STAR_SVG);
  var f=document.createElement("div"); f.className="fx-flash"; f.id="fxFlash"; document.body.appendChild(f);
  var b=document.createElement("div"); b.className="fx-banner"; b.id="fxBanner";
  b.innerHTML='<div class="bx"><div class="bi"></div><div class="bt"></div><div class="bs"></div>'
            + '<div class="bstars"><i>★</i><i>★</i><i>★</i></div><button class="bbtn"></button></div>';
  document.body.appendChild(b);
  var t=document.createElement("button"); t.className="fx-snd"; t.id="fxSnd";
  t.addEventListener("click",function(){ setSound(!SOUND) });
  document.body.appendChild(t);
  paintSndBtn();
  stackSnd(t);
}

/* 오른쪽 아래에 다른 공용 단추(class-mode.js 의 「🎓 수업모드」)가 이미 있으면 그 위로 올라간다.
   backbar.js 가 왼쪽 아래에서 reset.js 를 피하는 방식과 같다.
   class-mode.js 가 fx.js 보다 늦게 붙을 수도 있어 load 뒤에 한 번 더 재어 본다. */
function stackSnd(t){
  function place(){
    var other=document.querySelector(".cm-launch");
    var up=12;
    if(other&&other!==t){
      var r=other.getBoundingClientRect();
      if(r.height) up=Math.round(window.innerHeight-r.top)+8;
    }
    t.style.bottom=up+"px";
  }
  place();
  setTimeout(place,0);
  window.addEventListener("load",place);
  window.addEventListener("resize",place);   /* 폰 회전·창 크기 바뀜 */
}

/* ── 소리 (교실을 생각해 기본 꺼짐) ── */
var SOUND=false, actx=null;
try{ SOUND = localStorage.getItem("fx_sound")==="1" }catch(e){}
function setSound(v){
  SOUND=v; try{ localStorage.setItem("fx_sound", v?"1":"0") }catch(e){}
  paintSndBtn(); if(v) sound("ok");
}
function paintSndBtn(){
  var t=document.getElementById("fxSnd"); if(!t) return;
  t.textContent = SOUND ? "🔊 소리 켜짐" : "🔇 소리 꺼짐";
  t.classList.toggle("on",SOUND);
}
function tone(freq,start,dur,type,vol){
  try{
    if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==="suspended") actx.resume();
    var o=actx.createOscillator(), g=actx.createGain();
    o.type=type||"sine"; o.frequency.value=freq;
    var t0=actx.currentTime+start;
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(vol||0.11,t0+0.008);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t0); o.stop(t0+dur+0.02);
  }catch(e){}
}
function sound(name){
  if(!SOUND) return;
  if(name==="ok"){ tone(784,0,.12,"sine",.12); tone(1175,.06,.2,"sine",.10); }
  else if(name==="no"){ tone(220,0,.18,"triangle",.10); tone(196,.09,.22,"triangle",.08); }
  else if(name==="combo"){ [784,988,1175,1568].forEach(function(f,i){ tone(f,i*.05,.16,"sine",.09) }); }
  else if(name==="clear"){ [523,659,784,1047,1319].forEach(function(f,i){ tone(f,i*.08,.32,"sine",.10) }); }
  else if(name==="up"){ tone(1047,0,.05,"sine",.06); }
  else if(name==="tick"){ tone(1568,0,.03,"square",.03); }
}

/* ── 반짝임 ── */
var DOTS=["#58cc6a","#ffc933","#4a7dff","#ff5a7a","#a06bff"];
function center(el){
  var r=(el&&el.getBoundingClientRect)?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};
  return {x:r.left+r.width/2, y:r.top+r.height/2};
}
function burst(el,opt){
  inject();
  opt=opt||{};
  var n=opt.n||12, c=center(el), useChars=!!opt.chars;
  for(var i=0;i<n;i++){
    var s=document.createElement("span");
    s.className="fx-p"+(useChars?" ch":"");
    var ang=(Math.PI*2)*(i/n)+(Math.random()-.5)*.6;
    var dist=(opt.dist||46)+Math.random()*30;
    s.style.left=c.x+"px"; s.style.top=c.y+"px";
    if(useChars){
      s.textContent=opt.chars[i%opt.chars.length];
      s.style.color=opt.color||"#10b981";
      s.style.fontSize=(11+Math.random()*9).toFixed(0)+"px";
    }else{
      var sz=(4+Math.random()*4).toFixed(1)+"px";
      s.style.width=sz; s.style.height=sz;
      s.style.background = (opt.color && Math.random()<.5) ? opt.color : DOTS[i%DOTS.length];
    }
    s.style.setProperty("--dx",(Math.cos(ang)*dist).toFixed(1)+"px");
    s.style.setProperty("--dy",(Math.sin(ang)*dist).toFixed(1)+"px");
    s.style.animationDelay=(Math.random()*.05).toFixed(3)+"s";
    document.body.appendChild(s);
    (function(node){ setTimeout(function(){ node.remove() },800) })(s);
  }
  var ring=document.createElement("span");
  ring.className="fx-ring";
  var rs=Math.max(70,Math.min(160,((el&&el.offsetWidth)||90)*.7));
  ring.style.width=rs+"px"; ring.style.height=rs+"px";
  ring.style.left=c.x+"px"; ring.style.top=c.y+"px";
  ring.style.color=opt.color||"#10b981";
  document.body.appendChild(ring);
  setTimeout(function(){ ring.remove() },650);
}
function gainPop(el,text,color){
  inject();
  var c=center(el), d=document.createElement("div");
  d.className="fx-gain"; d.textContent=text;
  if(color) d.style.color=color;
  d.style.left=c.x+"px"; d.style.top=c.y+"px";
  document.body.appendChild(d);
  setTimeout(function(){ d.remove() },850);
}
function punch(el){ if(!el) return; el.classList.remove("fx-punch"); void el.offsetWidth; el.classList.add("fx-punch");
  setTimeout(function(){ el.classList.remove("fx-punch") },420) }
function shake(el){ if(!el) return; el.classList.remove("fx-shake"); void el.offsetWidth; el.classList.add("fx-shake");
  setTimeout(function(){ el.classList.remove("fx-shake") },440) }
function flash(color){
  inject();
  var f=document.getElementById("fxFlash"); if(!f) return;
  var c=color||"rgba(244,63,94,.42)";
  f.style.background="transparent";
  f.style.boxShadow="inset 0 0 140px 20px "+c;
  f.classList.remove("on"); void f.offsetWidth; f.classList.add("on");
  setTimeout(function(){ f.classList.remove("on") },580);
}

/* ── 점수 · 콤보 ── */
var SCORE=0, COMBO=0, BEST=0, hudEl=null;
function paintHud(){
  if(!hudEl) return;
  var s=hudEl.querySelector(".hs"), c=hudEl.querySelector(".hc"), box=hudEl.querySelector(".hcbox");
  /* hud() 가 문항마다 HUD 를 다시 그리면서 .hb 를 0 으로 써 놓는다.
     여기서 같이 칠해 주지 않으면 다음 문제로 넘길 때마다 '최고 콤보'가 0 으로 되돌아간다. */
  var b=hudEl.querySelector(".hb");
  if(s) s.textContent=SCORE;
  if(c) c.textContent=COMBO>0?("x"+COMBO):"–";
  if(b) b.textContent=BEST;
  if(box) box.classList.toggle("hot",COMBO>=3);
}
function hud(el){
  inject();
  hudEl=el;
  el.classList.add("fx-hud");
  el.innerHTML='<div class="hbox"><b class="hs">0</b><span>점수</span></div>'
             + '<div class="hbox hcbox"><b class="hc">–</b><span>콤보</span></div>'
             + '<div class="hbox"><b class="hb">0</b><span>최고 콤보</span></div>';
  paintHud();
  return el;
}
function mult(n){ return n>=5?3:(n>=3?2:1) }
function comboBadge(n){
  inject();
  var old=document.querySelector(".fx-combo"); if(old) old.remove();
  var d=document.createElement("div");
  d.className="fx-combo";
  d.style.setProperty("--fxc", n>=7 ? "linear-gradient(135deg,#ff5a7a,#ffb020)" : (n>=5 ? "#ffb020" : "#4a7dff"));
  d.innerHTML = '<span class="m">×'+mult(n)+'</span>'+n+' 연속 정답'
              + '<small>'+(n>=7?"🔥 멈추지 마!":(n>=5?"🔥 좋아요!":"🔥 점수 2배"))+'</small>';
  document.body.appendChild(d);
  setTimeout(function(){ d.remove() },1350);
}
function ok(el,opt){
  opt=opt||{};
  COMBO++; if(COMBO>BEST) BEST=COMBO;
  var gain=(opt.base||10)*mult(COMBO);
  SCORE+=gain;
  burst(el,{color:opt.color,n:opt.n||12});
  punch(el);
  if(el && opt.pop!==false) gainPop(el,"+"+gain);
  if(hudEl){
    var b=hudEl.querySelector(".hb"); if(b) b.textContent=BEST;
    countUp(hudEl.querySelector(".hs"), SCORE, 420);
    paintHud();
  }
  if(COMBO>=3 && COMBO%3===0){ comboBadge(COMBO); sound("combo"); }
  else sound("ok");
  return gain;
}
function no(el){
  COMBO=0; paintHud();
  shake(el); flash(); sound("no");
}
function countUp(el,to,ms){
  if(!el) return;
  var from=parseInt(el.textContent,10)||0, t0=null, settled=false;
  if(from===to){ el.textContent=to; return }
  ms=ms||500;
  function done(){ if(settled) return; settled=true; el.textContent=to }
  function step(ts){
    if(settled) return;
    if(t0===null) t0=ts;
    var p=Math.min(1,(ts-t0)/ms);
    el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));
    if(p<1) requestAnimationFrame(step); else done();
  }
  requestAnimationFrame(step);
  // 탭이 백그라운드면 rAF가 멈춘다 — 값은 반드시 반영되도록 보정
  setTimeout(done, ms+120);
}

/* ── 클리어 배너 ── */
var starTimer=null;
function banner(o){
  inject();
  o=o||{};
  var b=document.getElementById("fxBanner");
  // 앞 배너가 남긴 별 타이머를 반드시 끈다.
  // (탭이 백그라운드면 setTimeout이 뭉쳐서 나중에 터지는데, 그러면 이전 배너의
  //  별 개수가 지금 배너에 덧칠돼 실수를 했는데도 별 3개가 뜬다.)
  if(starTimer){ clearTimeout(starTimer); starTimer=null; }
  b.querySelector(".bi").textContent=o.icon||"🎉";
  b.querySelector(".bt").textContent=o.title||"단계 완료!";
  b.querySelector(".bs").innerHTML=o.sub||"";
  var stars=b.querySelectorAll(".bstars i");
  var n=(o.stars==null?3:o.stars);
  Array.prototype.forEach.call(stars,function(s){ s.classList.remove("on") });
  b.querySelector(".bstars").style.display = o.stars===false ? "none" : "flex";
  void b.offsetWidth;                       // 리플로우로 별 애니메이션을 처음부터 다시
  starTimer=setTimeout(function(){
    starTimer=null;
    Array.prototype.forEach.call(stars,function(s,i){ if(i<n) s.classList.add("on") });
  },60);
  var btn=b.querySelector(".bbtn");
  btn.textContent=o.btn||"계속하기 →";
  /* 배너는 화면 전체를 덮는다. 단추 말고 바깥이나 Esc 로도 닫히게 해 둔다 —
     그러지 않으면 배너가 떠 있는 동안 뒤쪽 단추가 하나도 눌리지 않아 "먹통"처럼 보인다. */
  function close(){
    if(!b.classList.contains("on")) return;
    b.classList.remove("on");
    document.removeEventListener("keydown", onKey, true);
    if(o.onClose) o.onClose();
  }
  function onKey(e){ if(e.key==="Escape"){ e.preventDefault(); close(); } }
  btn.onclick=close;
  b.onclick=function(e){ if(e.target===b) close(); };     /* 카드 바깥(배경)을 눌렀을 때만 */
  document.addEventListener("keydown", onKey, true);
  b.classList.add("on");
  sound("clear");
}
function starsFor(miss){ return miss===0?3:(miss<=2?2:(miss<=5?1:0)) }

function reset(){ SCORE=0; COMBO=0; BEST=0; paintHud() }

window.FX={
  ok:ok, no:no, burst:burst, punch:punch, shake:shake, flash:flash, pop:gainPop,
  hud:hud, banner:banner, starsFor:starsFor, countUp:countUp, sound:sound,
  reset:reset, init:inject,
  combo:function(){return COMBO}, best:function(){return BEST}, score:function(){return SCORE}
};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",inject);
else inject();
})();
