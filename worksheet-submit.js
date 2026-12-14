/* 같은 수업 안에서 제출 설정을 이어 주고, 활동지 입력을 기존 결과 제출 창에 연결한다. */
(function () {
  'use strict';
  if(window.WorksheetSubmit)return;
  const scriptURL=document.currentScript.src;
  const classKeys=['rc','sec','cls','fixcls','max','name','grade','dept','tool','fix'];
  let loading;

  function isReceiver(value) {
    try {
      const u=new URL(value);
      return u.origin==='https://script.google.com' && !u.username && !u.password &&
        /^\/macros\/s\/[\w-]+\/exec\/?$/.test(u.pathname);
    } catch (_) {return false;}
  }
  function carry(address,from=location.href) {
    const source=new URL(from,location.href),dest=new URL(address,source);
    const official='https://hongyul67-cpu.github.io';
    const allowed=u=>u.origin===official || (u.origin===location.origin && ['http:','https:','file:'].includes(u.protocol));
    if(!allowed(source)||!allowed(dest))return dest.href;
    const rc=source.searchParams.get('rc');
    if(!isReceiver(rc) || (dest.searchParams.has('rc') && dest.searchParams.get('rc')!==rc))return dest.href;
    for(const key of classKeys)if(!dest.searchParams.has(key)&&source.searchParams.has(key))dest.searchParams.set(key,source.searchParams.get(key));
    return dest.href;
  }
  function collector(course) {
    if(window.ResultCollector?.supportsWorksheet)return Promise.resolve(window.ResultCollector);
    if(!loading)loading=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=new URL('collector.js?v=worksheet-1',scriptURL);
      const original=[...document.scripts].find(s=>/\/collector\.js(?:\?|$)/.test(s.src));
      if(original)Object.assign(script.dataset,original.dataset);
      if(!script.dataset.tool)script.dataset.tool=course||document.title;
      script.onload=()=>window.ResultCollector?.supportsWorksheet?resolve(window.ResultCollector):reject(Error('제출 도구를 새로고침해 주세요.'));
      script.onerror=()=>reject(Error('제출 도구를 불러오지 못했습니다. 다시 눌러 주세요.'));
      document.head.append(script);
    }).catch(e=>{loading=null;throw e;});
    return loading;
  }
  function mount(host,readActivity) {
    if(!host || host.querySelector('[data-worksheet-submit]'))return;
    const button=document.createElement('button'),message=document.createElement('p');
    button.type='button';button.dataset.worksheetSubmit='';button.textContent='선생님께 활동지 제출';
    message.setAttribute('role','status');message.hidden=true;
    function report(text){message.textContent=text;message.hidden=!text;}
    host.append(button,message);
    const activityRoot=host.closest('dialog,form,[data-slide-activity]')||host.parentElement;
    const emptyMessage='활동지에 답을 작성한 뒤 제출해 주세요.';
    activityRoot?.addEventListener('input',()=>{
      if(message.textContent===emptyMessage)report('');
    });
    button.onclick=async()=>{
      const activity=readActivity();
      if(!activity.fields.some(field=>String(field.value??'').trim())){report(emptyMessage);return;}
      button.disabled=true;report('');
      try {
        const api=await collector(activity.course);
        if(!isReceiver(api.config.endpoint)){report('제출하려면 선생님이 나눠 준 결과 수집용 수업 링크로 열어 주세요.');return;}
        api.open({mode:'활동지 · '+activity.title,worksheet:activity,onSubmitted:()=>report('작성한 활동지를 선생님께 제출했습니다.')},host.closest('dialog[open]'));
      } catch(e) {report(e.message || '제출 도구를 열 수 없습니다. 다시 시도해 주세요.');}
      finally {button.disabled=false;}
    };
  }
  window.WorksheetSubmit={mount,carry,isReceiver};
})();