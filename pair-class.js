/* 기존 주차 유인물과 같은 도면·표·풀이 예제를 두 사람의 PC 수업에 사용한다. */
(() => {
  'use strict';
  const cfgNode = document.getElementById('pair-class-data');
  if (!cfgNode) return;
  const engineUrl=document.currentScript.src;
  const cfg = JSON.parse(cfgNode.textContent);
  const original = document.querySelector('.hd-page') || document.body;
  function originalNode(selector) {
    const n = original.querySelector(selector);
    return n ? n.cloneNode(true) : null;
  }
  const reference = originalNode(cfg.ref);
  const example = originalNode(cfg.model);
  const questions = Array.from(original.querySelectorAll('.hd-q'));
  if (!reference || !example) return;
  const params = new URLSearchParams(location.search);
  const paper = params.has('paper'), assessment = params.has('assessment');
  const create = (tag, value) => { const n = document.createElement(tag); if(value!=null)n.textContent=value; return n; };
  const byId = id => document.getElementById(id);
  function button(label, fn) { const b=create('button',label); b.type='button';b.onclick=fn;return b; }
  function link(label, url, local, popup=false) {
    const a=create('a',label);a.href=location.protocol==='file:' && local ? local : url;
    if(popup) {a.target='_blank';a.rel='noopener';} return a;
  }
  function section(id, title) {
    const s=create('section');s.id=id;if(title)s.append(create('h2',title));return s;
  }
  // 화면·시범·인쇄용 복사본의 무늬와 화살표가 숨겨진 다른 그림을 가리키지 않게 한다.
  let svgInstance=0;
  function isolateDrawing(root) {
    const drawings=root.matches('svg')?[root]:root.querySelectorAll('svg');
    for (const drawing of drawings) {
      const ids=new Map();
      const prefix='pc-drawing-'+(++svgInstance)+'-';
      for (const target of drawing.querySelectorAll('defs [id],pattern[id],marker[id],clipPath[id],mask[id],linearGradient[id],radialGradient[id],symbol[id]')) {
        const id=target.id;
        ids.set(id,prefix+id);
        target.id=prefix+id;
      }
      if (!ids.size)continue;
      for (const node of [drawing,...drawing.querySelectorAll('*')]) {
        for (const attr of node.attributes) {
          if (!attr.value.includes('#'))continue;
          if (attr.localName==='href' && attr.value.startsWith('#') && ids.has(attr.value.slice(1))) {
            attr.value='#'+ids.get(attr.value.slice(1));
          } else if (attr.value.includes('url(')) {
            attr.value=attr.value.replace(/url\(\s*['"]?#([^)'"\s]+)['"]?\s*\)/g,(src,key)=>ids.has(key)?'url(#'+ids.get(key)+')':src);
          }
        }
      }
    }
    return root;
  }
  function question(index) {
    const n=isolateDrawing(questions[index].cloneNode(true));
    n.querySelectorAll('h2 .hd-kind,.hd-lines,.hd-n').forEach(x=>x.remove());
    if(n.querySelector('h2')) n.querySelector('h2').textContent=cfg.prompts[index];
    return n;
  }
  function cleanClone(n) {
    const o=isolateDrawing(n.cloneNode(true));
    o.querySelectorAll('.hd-n,.hd-kind').forEach(x=>x.remove());
    return o;
  }
  const style=create('style');
  style.textContent=
    '.pc-class{font:17px/1.6 "Malgun Gothic",sans-serif;color:#183c41;background:#f0f5f3;margin:0}.pc-class main{max-width:980px;margin:auto;padding:20px}.pc-class header,.pc-class main>section,.pc-class main>details{background:#fff;border:1px solid #b8cec7;border-radius:10px;margin:0 0 14px;padding:clamp(12px,3vw,26px)}'+
    '.pc-class h1,.pc-class h2,.pc-class h3{margin:.2em 0 .5em;color:#174e48}.pc-class h1{font-size:1.8em}.pc-class h2{font-size:1.28em}.pc-class .hd-ref,.pc-class .hd-q{margin:.55em 0;padding:.6em;border:1px solid #c8d6cf;border-radius:6px}.pc-class .hd-q h2{font-size:1em}.pc-class a{color:#11584e;font-weight:700}.pc-class nav{display:flex;flex-wrap:wrap;gap:.6em 1em;margin:.6em 0}.pc-class figure{width:100%;max-width:100%;min-width:0;margin:.4em auto}.pc-class figure>svg{display:block;width:100%;margin-inline:auto}.pc-class svg,.pc-class img{max-width:100%;height:auto}.pc-class svg{max-height:400px}.pc-class table{border-collapse:collapse;max-width:100%;font-size:.91em}.pc-class td,.pc-class th{border:1px solid #a5bdb3;padding:.25em .45em}.pc-class button,.pc-class select,.pc-class textarea{font:inherit}.pc-class button{border:1px solid #176357;border-radius:.4em;background:white;color:#124b43;cursor:pointer;margin:.3em .4em .3em 0;padding:.35em .7em}.pc-class button:hover,.pc-class button[aria-pressed=true]{background:#d8eee4}.pc-class button:disabled{opacity:.65}.pc-class label{font-weight:bold;display:block}.pc-class textarea{box-sizing:border-box;width:100%;min-height:4.4em}.pc-class summary{cursor:pointer;font-weight:bold;color:#174e48}.pc-class [hidden]{display:none!important}.pc-class .writing{border-bottom:1px solid #566;margin:.65em 0;min-height:1.5em}.pc-class .source-frame{overflow:auto}.pc-class .hd-two{display:flex;align-items:flex-start;flex-wrap:wrap;gap:1em}.pc-class .hd-two>*{flex:1;min-width:min(220px,100%)}.pc-class #guide{overflow-wrap:anywhere;min-width:0}.pc-class .timing{font-variant-numeric:tabular-nums}.pc-class #print-sheet{display:none}.pc-class.paper main>:not(#print-sheet){display:none}.pc-class.paper #print-sheet{display:block}'+
    '@page{size:A4;margin:10mm}@media print{body.pc-class{font:9.5pt/1.28 "Malgun Gothic",sans-serif;background:white;color:black}.pc-class main{padding:0;width:auto;max-width:none}.pc-class main>:not(#print-sheet),.pc-class #print-sheet nav{display:none!important}.pc-class #print-sheet{display:block!important;padding:0;border:0}.pc-class #print-sheet .hd-ref,.pc-class #print-sheet .hd-q{padding:1.2mm;margin:1.5mm 0;break-inside:avoid}.pc-class #print-sheet h1{font-size:15pt}.pc-class #print-sheet h2{font-size:11pt}.pc-class #print-sheet svg,.pc-class #print-sheet img{max-height:55mm}.pc-class #print-sheet table{font-size:8.5pt}.pc-class #print-sheet .writing{height:4mm}.pc-class #print-sheet p{margin:.3em 0}}';
  document.head.append(style);
  document.body.className='pc-class'+(paper?' paper':'');
  const main=create('main');document.body.replaceChildren(main);
  const header=create('header'), nav=create('nav');
  header.append(create('small',cfg.subject+' · '+cfg.week+cfg.unit),create('h1',cfg.title));
  const path=location.pathname.split('/').pop();
  nav.append(link('진행표','#guide'),link('설명·복습','#lesson'),link('교사 시범·짝 실습','#practice'),link('같은 사례 활동지',path+'?paper=1'));
  if(!assessment)header.append(nav);main.append(header);
  const guide=create('details');guide.id='guide';guide.open=location.hash==='#guide';guide.append(create('summary','교사 진행표'));
  const steps=create('ol');steps.className='timing';
  // 제목에 조사나 지시문이 그대로 붙은 예전 진행표도 문장으로 읽히게 한다.
  function guideText(action){
    return action
      .replace(/^기존 설명 슬라이드에서 (.+?)을 연다\./,'‘기존 설명 슬라이드’를 열고 다음 장을 찾는다. 「$1」')
      .replace(/\?에서 원자료를 짚고/g,'? 원자료를 짚고')
      .replace(/([?!.])의 첫 단서를 찾고 짝에게 말한다\./g,'$1 근거가 되는 부분을 찾아 짝에게 설명한다.');
  }
  // 표에서 뽑은 문자열이 붙어 있는 예전 진행표는 원래 예제의 행과 열을 사용한다.
  const guideStyle=create('style');
  guideStyle.textContent='#guide .guide-example{margin:.5em 0 .9em;min-width:0;max-width:100%;overflow-wrap:anywhere;font-weight:400;line-height:1.55;background:#fff;color:#173c47}'+
    '#guide .guide-example h2{font-size:1em;line-height:1.55;margin:.1em 0 .5em}'+
    '#guide .guide-table{max-width:100%;overflow-x:auto;margin:.4em 0}'+
    '#guide .guide-table table{border-collapse:collapse;width:100%;table-layout:auto;font-size:.94em}'+
    '#guide .guide-table th{background:#e2f1ef;color:#143e42}'+
    '#guide .guide-table td,#guide .guide-table th{padding:.35em .48em;white-space:normal;word-break:keep-all;overflow-wrap:anywhere}'+
    '@media(max-width:620px){#guide .timing{padding-inline-start:1.25em}#guide .guide-example{padding:.4em}#guide .guide-table table[style*="width"]{width:100%!important}#guide .guide-table col{width:auto!important}#guide .guide-table td,#guide .guide-table th{max-width:15em;min-width:3.6em}}';
  document.head.append(guideStyle);
  for(const [index,[time,name,action]] of cfg.flow.entries()){
    const label=time+'분 · '+name+' — ';
    const step=create('li');
    if(index===4 && cfg.demoLine && action.endsWith(cfg.demoLine) && example.querySelector('table')){
      const prefix=action.slice(0,-cfg.demoLine.length).trim();
      const sample=cleanClone(example);
      sample.classList.add('guide-example');
      const heading=sample.querySelector('h2');
      const compact=value=>value.replace(/\s+/g,'');
      const title=heading && compact(heading.textContent);
      const named=title && compact(prefix).includes(title);
      const bare=/^(?:풀이 )?예제\s*[—·-]?$/.test(prefix);
      const intro=bare || !prefix || (named && /[—·-]$/.test(prefix))
        ? '아래 예제로 시범을 한 번 보입니다. 먼저 조건을 짚고 풀이와 결과를 설명합니다.'
        : guideText(prefix.replace(/\s*[—·-]$/, ''));
      if(named && compact(intro).includes(title))heading.remove();
      step.append(create('span',label+intro));
      for(const table of sample.querySelectorAll('table')){
        const wrap=create('div');
        wrap.className='guide-table';
        wrap.tabIndex=0;
        wrap.setAttribute('role','region');
        wrap.setAttribute('aria-label','교사 시범 표');
        table.before(wrap);
        wrap.append(table);
      }
      step.append(sample);
    }else{
      const text=guideText(action).replace(/의 첫 단서를 찾고 짝에게 말한다\.$/,' — 판단에 쓴 값이나 표시를 하나 짚고 선택한 이유를 짝에게 설명합니다.');
      step.textContent=label+text;
    }
    steps.append(step);
  }
  if(cfg.courseOrder) guide.append(create('p','단원 순서 · '+cfg.courseOrder));
  guide.append(steps);
  const openGuide=()=>{ guide.open=true; };
  nav.querySelector('a[href="#guide"]').addEventListener('click',openGuide);
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#guide')openGuide();
  });
  const lesson=section('lesson',(cfg.unit==='차시'?'활동 1 · ':'1교시 · ')+cfg.slideName);
  lesson.append(create('p',cfg.opening));
  if(cfg.intro){const intro=create('div');intro.innerHTML=cfg.intro;lesson.append(intro);}
  const ref=cleanClone(reference);ref.classList.add('source-frame');lesson.append(ref);
  lesson.append(link('기존 설명 슬라이드 · '+cfg.slideName,cfg.slides,cfg.slidesLocal,true));
  const ask=create('div');ask.hidden=true;ask.append(question(cfg.review));
  const rationale=create('div');rationale.hidden=true;
  rationale.append(create('h3','같은 자료에서 근거 찾기'),create('p',cfg.reviewReason));
  ask.append(button('근거 보기',()=>{rationale.hidden=false;}),rationale);
  lesson.append(button('같이 복습하자',()=>{ask.hidden=false;}),ask);
  const practice=section('practice',cfg.unit==='차시'?'활동 2 · 시범과 짝 실습':'2교시 · 시범과 짝 실습');
  const demo=create('details');demo.id='teacher-model';demo.append(create('summary','교사 시범 · '+cfg.modelTitle),cleanClone(example));
  practice.append(demo);
  const roundTitle=create('h3'), choices=create('div'), task=create('div'), msg=create('p'), records=[];
  const answer=create('textarea'), evidence=create('textarea'), revision=create('textarea');
  const answerBox=create('div');answerBox.hidden=true;
  function field(caption,control,id){const l=create('label',caption);control.id=id;l.htmlFor=id;return [l,control];}
  answerBox.append(...field('작업자 · 선택한 사례의 결과 또는 작업 지시',answer,'pair-answer'),
    ...field('검토자 · 같은 그림이나 표에서 짚은 근거',evidence,'pair-evidence'));
  const approve=button('근거와 일치 · 인계',()=>submit(true)),reject=button('다시 확인 요청',()=>submit(false));
  const revise=create('div');revise.hidden=true;
  revise.append(...field('검토자 · 다시 볼 위치나 바꿀 값',revision,'pair-revision'));
  msg.setAttribute('role','status');
  const swap=button('역할 바꾸고 새 사례 받기',()=>begin(1));swap.hidden=true;
  const end=create('div');end.id='pair-finish';end.hidden=true;
  practice.append(roundTitle,choices,task,answerBox,revise,approve,reject,msg,swap,end);
  let round, chosen=-1, lastAnswer='';
  const seen=new Set();
  function choose(index) {
    chosen=index;choices.hidden=true;task.replaceChildren(question(index));answerBox.hidden=false;
    approve.hidden=false;reject.hidden=false;answer.focus();
  }
  function begin(n) {
    round=n;chosen=-1;lastAnswer='';[answer,evidence,revision].forEach(el=>{el.disabled=false;el.value='';});
    [answerBox,revise,approve,reject,swap].forEach(el=>el.hidden=true);
    task.replaceChildren();choices.replaceChildren();choices.hidden=false;msg.textContent='';
    roundTitle.textContent=n?'두 번째 인계 · 역할을 바꿉니다':'첫 인계 · 작업자와 검토자를 정하세요';
    const remaining=cfg.rounds.filter(i=>!seen.has(i));
    remaining.forEach(i=>choices.append(button(cfg.prompts[i],()=>choose(i))));
  }
  function submit(ok){
    if(!answer.value.trim()||!evidence.value.trim()){msg.textContent='작업 결과와 검토자가 짚은 근거를 각각 적으세요.';return;}
    if(!ok){lastAnswer=answer.value.trim();revise.hidden=false;msg.textContent='검토자는 다시 볼 곳을 적고, 작업자는 그 지시대로 답을 고쳐 주세요.';revision.focus();return;}
    if(!revise.hidden && (!revision.value.trim()||answer.value.trim()===lastAnswer)){msg.textContent='다시 볼 곳을 남기고 작업 결과를 고친 뒤 인계하세요.';return;}
    seen.add(chosen);records.push({q:cfg.prompts[chosen],a:answer.value.trim(),why:evidence.value.trim()});
    [answer,evidence,revision].forEach(el=>el.disabled=true);approve.hidden=true;reject.hidden=true;
    msg.textContent='짝이 자료 위치와 결과를 대조했습니다.';
    if(!round){swap.hidden=false;return;}
    end.hidden=false;end.append(create('h3','두 사람이 확인한 결과'));
    for(const r of records)end.append(create('p',r.q+' — '+r.a+' / 근거 · '+r.why));
    if(cfg.group)end.append(create('p',cfg.group.last+cfg.unit+'의 짝 실습을 마치면 단원 형성평가 묶음을 엽니다.'));
    end.append(link('단원 형성평가 열기',path+'?assessment=1',null,true));
  }
  begin(0);
  const next=link(cfg.nextLabel,cfg.next,cfg.nextLocal);
  function addExamNav(exam,group){
    if (!group || !group.items.length) return;
    const nav=create('nav');nav.setAttribute('aria-label','단원 형성평가 문제');
    group.items.forEach((it,n)=>{
      const a=link('문제 '+(n+1)+' · '+it.week+cfg.unit,it.url,it.local);
      if(it.week===cfg.week)a.setAttribute('aria-current','page');
      nav.append(a);
    });
    const caption=create('p',group.name+' · '+group.last+cfg.unit+' 짝 실습 뒤에 함께 엽니다.');
    exam.querySelector('h2').after(caption,nav);
  }
  function identifyGroup(exam){
    if(cfg.group){addExamNav(exam,cfg.group);return;}
    const script=document.createElement('script');script.src=new URL('lesson-nav-data.js',engineUrl).href;
    script.onload=()=>{
      const slug=new URL(cfg.teacher).searchParams.get('c');
      const course=window.LESSON_NAV_DATA?.courses[slug];if(!course)return;
      const units=course.l, active=units.filter(m=>m.wk<=cfg.week).at(-1);if(!active)return;
      const next=units.find(m=>m.wk>cfg.week),last=next?next.wk-1:(course.o?3:17);
      const items=[];for(let w=active.wk;w<=last;w++){
        const file=path.replace(/w\d+(?=\.html$)/,'w'+String(w).padStart(2,'0'))+'?assessment=1';
        items.push({week:w,url:file,local:file});
      }
      addExamNav(exam,{name:active.t,last,items});
    };document.head.append(script);
  }
  if(!assessment){main.append(guide,lesson,practice);const footer=create('nav');footer.append(link('기존 유인물·심화 문제',cfg.paper,cfg.paperLocal),next);main.append(footer);}
  else{
    const exam=section('assessment','단원 형성평가'), q=cfg.exam;
    exam.append(create('p',q.question));
    if(q.reference)exam.append(cleanClone(reference));
    const result=create('p');result.setAttribute('role','status');let selected=-1;
    if(q.options){
      const group=create('div'), reveal=button('풀이 보기',()=>{
        result.textContent=(selected===q.correct?'맞았습니다. ':'다시 확인하세요. ')+'정답 · '+q.options[q.correct]+'. '+q.reason;
        reveal.disabled=true;Array.from(group.children).forEach(b=>b.disabled=true);
      });reveal.disabled=true;reveal.id='exam-reveal';group.id='exam-options';
      q.options.forEach((item,i)=>group.append(button(item,()=>{selected=i;Array.from(group.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));reveal.disabled=false;})));
      exam.append(group,reveal);
    }else{
      const response=create('textarea'),reveal=button('답을 정하고 대조하기',()=>{
        if(!response.value.trim())return;
        response.disabled=true;reveal.disabled=true;result.textContent=q.reason;
        exam.append(cleanClone(example),link('교사와 이 주의 풀이 대조',cfg.teacher,null,true));
      });
      response.id='exam-response';reveal.id='exam-reveal';reveal.disabled=true;response.oninput=()=>{reveal.disabled=!response.value.trim();};exam.append(...field('내 답과 근거',response,'exam-response'),reveal);
    }
    exam.append(result,next);main.append(exam);identifyGroup(exam);
  }
  const sheet=section('print-sheet');
  const top=create('nav');top.append(link('컴퓨터 수업으로',path),button('A4 인쇄',()=>window.print()));
  sheet.append(top,create('h1',cfg.subject+' · '+cfg.week+cfg.unit+' '+cfg.title),
    create('p','반 ______ 번호 ______ 이름 __________ 짝 __________'),
    create('h2','설명 · 같은 사례에서 찾아 짚기'),create('p',cfg.opening));
  if(cfg.intro){const intro=create('div');intro.innerHTML=cfg.intro;sheet.append(intro);}
  sheet.append(cleanClone(reference),create('h2','같이 복습하자'),question(cfg.review),
    create('h2','교사 시범'),cleanClone(example),
    create('h2','짝 인계 · 하나를 먼저 고른 뒤 역할을 바꿉니다'));
  cfg.rounds.forEach((index,round)=>{
    const activity=question(index);
    const heading=activity.querySelector('h2');
    heading.textContent=['가','나'][round]+' · '+heading.textContent;
    activity.dataset.round=String(round+1);
    const line=create('div','결과 ____________________    근거 ____________________');
    line.className='writing';
    activity.append(line);
    sheet.append(activity);
  });
  main.append(sheet);
  document.title=cfg.subject+' '+cfg.week+cfg.unit+' · '+cfg.title+(assessment?' · 형성평가':'');
  if(!assessment&&!paper&&location.hash==='#practice')practice.scrollIntoView();
})();