/* 독립 수업의 실제 이전·다음 순서와 화면에 표시된 그림·표를 사용한다. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const query = new URLSearchParams(location.search);
  const rail = document.querySelector('main[data-module-rail="transfer"]');
  const box = rail || document.getElementById('slides');
  if (!box || document.getElementById('module-order-open') || ['pc','paper'].includes(query.get('activity'))) return;

  const el = (tag, text) => {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    return element;
  };
  const label = node => (node?.textContent || '').replace(/\s+/g,' ').trim();
  const visible = node => node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== 'hidden';
  function control(ids, wording) {
    return box.querySelector(ids) || [...box.querySelectorAll('button')].find(b => wording.test(label(b)));
  }
  const prev = control('#prev,#previous', /^(?:◀\s*)?(이전|앞)\s*(장|슬라이드)?/);
  const next = control('#next', /^(?:▶\s*)?다음\s*(장|슬라이드)?/);
  if (!prev || !next) return;

  let activityReady;
  function activity() {
    if (window.SlideActivity) return Promise.resolve(window.SlideActivity);
    if (!activityReady) activityReady=new Promise((resolve,reject)=>{
      const url=new URL('slide-activity.js',base).href;
      const existing=[...document.scripts].find(s=>s.src.split('?')[0]===url);
      const s=existing || el('script');
      s.addEventListener('load',()=>resolve(window.SlideActivity),{once:true});
      s.addEventListener('error',()=>{activityReady=null;reject(new Error('활동지 도구를 불러오지 못했습니다.'));},{once:true});
      if (!existing) {s.src=url;document.head.append(s);}
    });
    return activityReady;
  }
  function current() {
    const slide = [...box.querySelectorAll(':scope > article, .slide')].find(visible) || box;
    const head = [...slide.querySelectorAll('h3,h4,[id$="Title"],[id$="title"],.slide-title,h1')].find(h => visible(h) && label(h));
    const title = label(head);
    const counter = box.querySelector('#count,#counter,#position,.counter,.count');
    const number = label(counter).match(/(\d+)\s*\/\s*(\d+)/);
    const stamp = label(slide.querySelector('small'));
    const key = [title, stamp, number?.[1] || '', label(slide.querySelector('p')).slice(0,100)].join('|');
    return {slide, head, title, key, number:number ? Number(number[1]) : 0};
  }
  function move(by) {
    const button = by < 0 ? prev : next;
    if (button.disabled) return false;
    const before = current().key;
    button.click();
    return current().key !== before;
  }
  function seek(key) {
    if (current().key === key) return true;
    for (const direction of [-1,1]) {
      const visited = new Set();
      while (!visited.has(current().key) && visited.size < 150) {
        visited.add(current().key);
        if (!move(direction)) break;
        if (current().key === key) return true;
      }
    }
    return false;
  }
  function sequence() {
    const origin = current();
    const visited = new Set();
    while (!visited.has(current().key) && visited.size < 150 && current().number !== 1) {
      visited.add(current().key);
      if (!move(-1)) break;
    }
    const pages = [], seen = new Set();
    do {
      const page = current();
      if (!page.title || seen.has(page.key)) break;
      seen.add(page.key);
      pages.push({key:page.key, title:page.title});
    } while (pages.length < 150 && move(1));
    seek(origin.key);
    return pages;
  }
  function address(index, pane) {
    const url = new URL(location.href);
    url.search = ''; url.hash = rail ? '' : 'slides';
    for (const name of ['w','lesson']) {
      if (query.has(name)) url.searchParams.set(name,query.get(name));
    }
    if (rail) url.searchParams.set('lesson',rail.querySelector('#lesson').value);
    url.searchParams.set('module-stage',String(index+1));
    if (pane) url.searchParams.set('module-pane',pane);
    return window.WorksheetSubmit?.carry(url) || url.href;
  }
  function link(text, href) {
    const a = el('a', text); a.href = href; return a;
  }
  const style = el('style', `
    #module-order-open,#module-order-close{font:inherit;font-weight:650;padding:.45em .75em;border:1px solid #32645e;color:#164a45;background:white;border-radius:5px;cursor:pointer}
    #module-order-open{display:inline-block;margin:.5em 0}#module-order-dialog{box-sizing:border-box;width:min(58rem,96vw);max-height:92dvh;margin:auto;border:1px solid #61817a;border-radius:10px;padding:clamp(12px,2.5vw,26px);color:#17342f;background:white;font:16px/1.45 system-ui,sans-serif}
    #module-order-dialog::backdrop{background:#172b278c}#module-order-dialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;position:static;padding:0;margin:0 0 .75em;color:inherit;background:white}
    #module-order-dialog h2{font-size:1.25em;color:inherit;margin:0}#module-order-dialog ol{margin:0;padding-left:2em}#module-order-dialog li{padding:.55em .2em;border-top:1px solid #dbe5e0}
    #module-order-dialog li[aria-current="step"]{background:#f0f6f3}#module-order-dialog .module-order-actions{display:inline-flex;gap:12px;flex-wrap:wrap;margin:0 .8em}#module-order-dialog a{font:inherit;color:#165951;text-decoration:underline;display:inline-block;padding:.3em 0}
    @media print{#module-order-open,#module-order-dialog{display:none!important}}
  `);
  const launcher = el('button','이 수업 전체 목차'); launcher.type='button'; launcher.id='module-order-open';
  function openOrder() {
    if (!visible(box) || document.getElementById('module-order-dialog')) return;
    const origin = current().key, pages = sequence();
    if (!pages.length) return;
    const dialog = el('dialog'), header = el('header'), close = el('button','보던 장으로');
    dialog.id = 'module-order-dialog'; dialog.setAttribute('aria-label','실제 설명 장 순서');
    close.type='button';close.id='module-order-close';close.onclick=()=>dialog.close();
    const courseTitle = label(document.querySelector('main > header h1')) || document.title.split(' · ')[0];
    header.append(el('h2',courseTitle+' · 설명 '+pages.length+'장'),close);
    const list=el('ol');
    for (const [index, page] of pages.entries()) {
      const row=el('li'), actions=el('span'); actions.className='module-order-actions';
      if (page.key === origin) row.setAttribute('aria-current','step');
      const source=link('설명 장',address(index));
      source.onclick=event=>{
        if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); seek(page.key); dialog.close(); box.scrollIntoView({block:'start'});
      };
      actions.append(source,link('PC 활동지',address(index,'pc')),link('A4 활동지',address(index,'paper')));
      const study=({"/cheolgyoan-master/transfer-slides.html":["railway-transfer",0],"/interview-master/experience.html":["interview",1],"/social-life-tools/choice-compare.html":["social-life",0],"/math-dohyeong-master/midpoint-sheet.html":["geometry",2],"/ai-step-master/fact-report.html":["ai-steps",0]})[location.pathname];
      if(study && index===study[1] && (study[0]!=='railway-transfer'||page.title.includes('모래역'))){
        const visual=link('그림 수업 · 응용 PC와 A4 ↗','https://hongyul67-cpu.github.io/links-master/semester/'+study[0]+'.html#class-plus');
        visual.target='_blank';visual.rel='noopener noreferrer';visual.className='visual-lesson-link';actions.append(visual);
        const levels=link('조건 바꿔 실습 ↗','https://hongyul67-cpu.github.io/links-master/semester/'+study[0]+'.html#level-lab');
        levels.target='_blank';levels.rel='noopener noreferrer';levels.className='module-level-link';actions.append(levels);
      }
      row.append(el('strong',page.title),actions); list.append(row);
    }
    dialog.append(header,list);
    document.body.append(dialog);
    dialog.addEventListener('close',()=>{ dialog.remove(); launcher.focus({preventScroll:true}); });
    dialog.showModal();
  }

  function fallbackMaterials(index,pane) {
    const {slide,head,title}=current();
    const omitted='button,nav,form,script,style,[hidden],.slide-activity-nav,.slide-related,#module-order-open';
    const source=[];
    for (const child of slide.children) {
      if (child===head || child.matches(omitted) || !visible(child)) continue;
      const copy=child.cloneNode(true);
      copy.querySelectorAll(omitted).forEach(n=>n.remove());
      if (label(copy) || copy.matches('figure,svg,img,table') || copy.querySelector('svg,img,table')) source.push(copy);
    }
    const explicit = [...slide.querySelectorAll('.prompt,.ask,#prompt,#seqAsk,#activity,[id$="Prompt"]')].find(n=>visible(n)&&label(n));
    const question = label(explicit) || [...slide.querySelectorAll('p,li')].filter(visible).map(label).findLast(t=>/[?？]$/.test(t));
    const questions = [question || '이 장의 설명을 보고 무엇을 알 수 있나요?', '답의 근거가 된 그림·문장·표의 위치와 내용을 적으세요.'];
    const materialLinks = [...document.querySelectorAll('a[href]')].filter(a=>/학습지|유인물|짝 실습/.test(label(a)) && !a.closest('.lnav,.slide-activity-nav,.slide-related')).slice(0,6);
    const items = materialLinks.map(a=>({label:label(a),url:a.href}));
    const unit=rail?.querySelector('#lesson')?.selectedOptions[0]?.textContent || box.getAttribute('aria-label') || undefined;
    const course=rail ? '철도 환승 설계실(선택 실습)' : label(box.querySelector('.lesson-head a[href]')).replace(/\s*홈$/,'') || undefined;
    activity().then(api=>api.view({title,source,questions,items,unit,course,url:address(index),key:'module/'+location.pathname+'/'+title},pane))
      .catch(()=>{launcher.after(el('p','활동지를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 여세요.'));});
  }
  function openPane(index,pane) {
    const area=current().slide;
    const links = [...area.querySelectorAll('.slide-activity-nav a[href]'), ...box.querySelectorAll('.slide-activity-nav a[href]')];
    const native=links.find(a=>visible(a) && a.closest('.slide-activity-nav').dataset.slideActivityTitle === current().title && new URL(a.href).searchParams.get('activity')===pane);
    if (native) {
      const url=new URL(native.href);
      url.searchParams.set('module-return',String(index+1));
      location.replace(window.WorksheetSubmit?.carry(url) || url.href);
    } else fallbackMaterials(index,pane);
  }
  function ready() {
    if (!visible(box) || !current().title) return false;
    document.head.append(style);
    launcher.onclick=openOrder;
    launcher.trailCurrent = () => {const slide=current();return {title:slide.title,number:slide.number};};
    const heading=box.querySelector(':scope > h2');
    if (heading) heading.after(launcher); else box.before(launcher);
    const requested=Number(query.get('module-stage'));
    if (Number.isInteger(requested) && requested>0) {
      const target=sequence()[requested-1];
      if (target && seek(target.key)) {
        const pane=query.get('module-pane');
        if (pane==='pc' || pane==='paper') setTimeout(()=>openPane(requested-1,pane),0);
      }
    } else if(query.get('module-order')==='1') openOrder();
    return true;
  }
  function start() {
    if (ready()) return;
    const observer=new MutationObserver(()=>{ if(ready()) observer.disconnect(); });
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','style']});
  }
  function boot() {
    if (!query.has('rc') || window.WorksheetSubmit) { start();return; }
    activity().then(api=>api.submission()).then(start,start);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();

;(() => {
  const load=()=>{
    if(window.CourseTrail || document.querySelector('script[data-course-trail]'))return;
    const script=document.createElement('script');
    script.dataset.courseTrail='1';
    script.src='/links-master/teach/trail/connect.js?v=1218k';
    document.head.append(script);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',load,{once:true});
  else load();
})();
