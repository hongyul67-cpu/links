/* 원래 HTML 설명 장의 제목과 자료를 장별 연결 원고에 대응한다. */
(() => {
  const cfgEl=document.getElementById('original-slide-materials');
  if(!cfgEl)return;
  const configs=JSON.parse(cfgEl.textContent);
  const loaderURL=document.currentScript.src;
  function start(){
    const box=document.querySelector('#slides');
    if(!box)return;
    const slides=[...box.querySelectorAll(':scope > article.slide')];
    const supplied=new URLSearchParams(location.search);
    const chosen=configs.findIndex(item=>item.id===supplied.get('source-slide'));
    if(chosen>=0&&!supplied.get('activity')){
      const current=slides.findIndex(slide=>!slide.hidden&&getComputedStyle(slide).display!=='none');
      if(current>=0&&current!==chosen){
        const control=box.querySelector(current<chosen?'#next':'#prev');
        for(let i=0;control&&!control.disabled&&i<Math.abs(current-chosen);i++)control.click();
      }
    }
    for(const [index,slide] of slides.entries()){
      const cfg=configs[index],title=slide.querySelector('h3')?.textContent.trim();
      if(!cfg||cfg.title!==title)continue;
      const nodes=[...slide.children].filter(n=>!['SMALL','H3','NAV','SCRIPT','BUTTON','FORM'].includes(n.tagName)&&!n.classList.contains('slide-activity-nav'));
      const prompt=cfg.prompt||[...slide.querySelectorAll('.prompt,.ask,p')].map(n=>n.textContent.trim()).filter(text=>/[?？]$/.test(text)).at(-1);
      if(!prompt)continue;
      const url=new URL(location.pathname,location.href);
      url.searchParams.set('source-slide',cfg.id);url.hash='slides';
      if(window.SlideActivity.mount({title,source:nodes,questions:[prompt,cfg.evidence],url:url.href,
        current:chosen===index,key:cfg.id,items:cfg.items.map(item=>({...item,url:location.protocol==='file:'?item.local:item.url})),anchor:slide,where:'beforeend'}))break;
    }
  }
  if(window.SlideActivity)start();
  else{
    const s=document.createElement('script');
    s.src=new URL('slide-activity.js',loaderURL).href;s.onload=start;document.head.append(s);
  }
})();