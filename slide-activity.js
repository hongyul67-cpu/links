/* 현재 공개된 설명 장의 그림·수치·발문으로 PC 활동 또는 A4를 연다. */
(() => {
  'use strict';
  const scriptURL=document.currentScript.src;
  const make=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el;};
  let submitReady;
  function submission() {
    if (window.WorksheetSubmit) return Promise.resolve(window.WorksheetSubmit);
    if (!submitReady) submitReady=new Promise((resolve,reject)=>{
      const script=make('script');script.src=new URL('worksheet-submit.js',scriptURL).href;
      script.onload=()=>resolve(window.WorksheetSubmit);
      script.onerror=()=>{submitReady=null;reject(new Error('활동지 제출 도구를 불러오지 못했습니다.'));};
      document.head.append(script);
    });
    return submitReady;
  }
  const address=(base,pane)=>{const url=new URL(base,location.href);url.searchParams.delete('activity');if(pane)url.searchParams.set('activity',pane);return url.href;};
  const link=(text,url,newTab=false)=>{const a=make('a',text);a.href=url;if(newTab){a.target='_blank';a.rel='noopener noreferrer';}return a;};
  function classLink(text,url,newTab=false) {
    const a=link(text,url,newTab);
    if (window.WorksheetSubmit) a.href=window.WorksheetSubmit.carry(url);
    else if (new URLSearchParams(location.search).has('rc')) {
      a.removeAttribute('href');
      submission().then(api=>{a.href=api.carry(url);}).catch(()=>{a.href=url;});
    }
    return a;
  }
  const button=(text,fn)=>{const b=make('button',text);b.type='button';b.onclick=fn;return b;};
  const style=make('style');
  style.textContent='.slide-activity-nav{display:flex;gap:.6em 1.1em;align-items:baseline;flex-wrap:wrap;margin:.8em 0}.slide-activity-nav a,.slide-activity-page a{font-weight:650;text-decoration:underline}.slide-related{flex-basis:100%;padding:.55em;border:1px solid #b8c9cd;border-radius:.4em}.slide-related summary{cursor:pointer;font-weight:650}.slide-related label{display:block;margin:.4em 0}.slide-related input,.slide-related textarea,.slide-related select{font:inherit;max-width:100%}.slide-related button{margin:.2em .45em .2em 0}.slide-activity-page{font:17px/1.55 "Malgun Gothic",sans-serif;color:#172f39;background:white;margin:0}.slide-activity-page main{width:min(840px,94%);margin:1.5em auto}.slide-activity-page nav{display:flex;gap:1em;flex-wrap:wrap}.slide-activity-page img,.slide-activity-page svg{max-width:100%;height:auto;max-height:360px}.slide-activity-page th,.slide-activity-page td{border:1px solid #75888d;padding:.3em .5em}.slide-activity-page table{border-collapse:collapse;max-width:100%}.slide-activity-page figure{margin:1em 0}.slide-activity-page textarea{display:block;width:100%;box-sizing:border-box;min-height:4em;font:inherit;margin:.3em 0 1em}.slide-activity-page .record{margin:1em 0}.slide-activity-page button{font:inherit;padding:.3em .65em}.slide-activity-page main>h1{font-size:1.6em}.slide-activity-page .print-answer{display:none}@media print{body.slide-activity-page{font:11pt/1.4 "Malgun Gothic",sans-serif;background:white}body.slide-activity-page main{margin:0;width:auto;max-width:none}body.slide-activity-page nav,body.slide-activity-page button,body.slide-activity-page .slide-related,body.slide-activity-page textarea,body.slide-activity-page [role=status]{display:none!important}body.slide-activity-page .print-answer{display:block;min-height:1.3cm;white-space:pre-wrap;border-bottom:1px solid #666}body.slide-activity-page svg,body.slide-activity-page img{max-height:60mm}body.slide-activity-page .record{break-inside:avoid}}';
  document.head.append(style);
  let relatedReady;
  function related(args,where){
    if(!relatedReady)relatedReady=window.SlideRelated?Promise.resolve():new Promise((resolve,reject)=>{
      const s=make('script');s.src=new URL('slide-related.js',scriptURL);s.onload=resolve;s.onerror=reject;document.head.append(s);
    });
    relatedReady.then(()=>where.append(window.SlideRelated.create(args))).catch(()=>{
      const list=make('details');list.append(make('summary','관련 자료'));
      (args.items||[]).forEach(item=>{const p=make('p');p.append(item.url?link(item.label,item.url,true):document.createTextNode(item.label+' · '+item.note));list.append(p);});
      where.append(list);
    });
  }
  function view(cfg,pane) {
    const main=make('main'),nav=make('nav'),source=make('section');
    main.id='slide-activity-record';
    const back=new URL(address(cfg.url,null));
    const returnStage=new URLSearchParams(location.search).get('module-return');
    for (const name of ['module-pane','module-return','module-order']) back.searchParams.delete(name);
    if (/^[1-9]\d{0,2}$/.test(returnStage||'')) back.searchParams.set('module-stage',returnStage);
    nav.append(classLink('설명하던 장으로',back.href),button('A4 인쇄',()=>window.print()));
    main.append(nav,make('h1',cfg.title),make('p',pane==='paper'?'반 __________ 번호 ______ 이름 __________ 짝 __________':'같은 자료를 보고 짝과 근거를 확인하세요.'));
    source.setAttribute('aria-label','설명 장의 자료');
    for(const original of cfg.source){
      const copy=original.cloneNode(true);
      copy.querySelectorAll('script,form,button,.slide-activity-nav').forEach(el=>el.remove());
      source.append(copy);
    }
    main.append(source);
    const selectors=new URLSearchParams(location.search);
    const recordKey=selectors.get('module-stage') || selectors.get('module-return') || cfg.key || cfg.title;
    const fields=[];
    for(const [i,text] of cfg.questions.entries()){
      const block=make('section');block.className='record';const field=make('textarea'),label=make('label');
      field.name=['worksheet',recordKey,cfg.title,i,text].join('|');
      field.id='class-response-'+i;label.htmlFor=field.id;label.textContent=(i+1)+'. '+text;
      const paper=make('div');paper.className='print-answer';field.oninput=()=>{paper.textContent=field.value;};
      block.append(label,field,paper);main.append(block);fields.push(field);
    }
    const status=make('p');status.setAttribute('role','status');
    main.append(button('짝이 답과 근거 확인',()=>{
      if(fields.some(field=>!field.value.trim())){status.textContent='각 칸에 답과 근거를 적은 뒤 짝에게 넘겨 주세요.';return;}
      status.textContent='확인했습니다. 짝과 어떤 표기·값을 대조했는지 서로 말해 보세요.';
    }),status);
    const printStyle=make('style','body.slide-activity-page #slide-activity-record > .record{display:block}@page{size:A4;margin:12mm}@media print{body.slide-activity-page #slide-activity-record > :is(h1,p:not([role]),section){display:block!important}}');document.head.append(printStyle);
    const originalUnit=document.querySelector('main > header h1, main > h1, header h1')?.textContent.trim() || document.title;
    const originalCourse=document.querySelector('.lnav-where b')?.textContent.trim() || document.querySelector('script[data-tool][src*="collector.js"]')?.dataset.tool;
    const send=make('div');main.append(send);
    submission().then(api=>api.mount(send,()=>{
      const hit=window.LESSON_NAV_DATA && window.LessonNav?.find(window.LESSON_NAV_DATA,location.pathname,location.hash);
      return {title:cfg.title,unit:cfg.unit || hit?.course.l[hit.i].t || originalUnit,
        course:cfg.course || hit?.course.n || originalCourse || originalUnit,
        fields:fields.map((field,i)=>({label:cfg.questions[i],value:field.value}))};
    })).catch(()=>{send.textContent='제출 기능을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 여세요.';});
    document.title=cfg.title+' · 이 장의 활동지';
    document.body.className='slide-activity-page';document.body.replaceChildren(main);
    related({key:cfg.key,items:cfg.items,editable:false},main);
  }
  function mount(cfg){
    const pane=new URLSearchParams(location.search).get('activity');
    if((pane==='pc'||pane==='paper')&&cfg.current){view(cfg,pane);return true;}
    const row=make('nav');row.className='slide-activity-nav';row.setAttribute('aria-label','이 장의 활동지와 관련 자료');
    row.dataset.slideActivityTitle=cfg.title;
    row.append(classLink('이 장의 PC 활동지',address(cfg.url,'pc'),true),classLink('이 장의 A4 활동지',address(cfg.url,'paper'),true));
    related({key:cfg.key,items:cfg.items,editable:true},row);
    cfg.anchor.insertAdjacentElement(cfg.where||'beforebegin',row);
    return false;
  }
  window.SlideActivity={mount,view,submission};
})();
