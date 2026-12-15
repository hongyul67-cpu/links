/* 원래 전자칠판의 설명 장을 단원 순서로 고르고, 같은 장의 학생 기록·인쇄로 이동한다. */
(function (global) {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
    #bp-order-dialog{position:fixed;inset:0;box-sizing:border-box;width:min(1180px,96vw);max-width:100vw;height:min(830px,94vh);height:min(830px,94dvh);max-height:100dvh;margin:auto;padding:0;border:1px solid #b8cacc;border-radius:12px;color:#163640;background:#f5f8f8;font:16px/1.45 "Malgun Gothic",system-ui,sans-serif;text-align:left;box-shadow:0 14px 55px #102a344a}
    #bp-order-dialog[open]{display:flex;flex-direction:column}#bp-order-dialog::backdrop{background:#09232eb0}
    #bp-order-dialog *{box-sizing:border-box}#bp-order-dialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px 12px;background:#fff;border-bottom:2px solid #275966}
    #bp-order-dialog h2,#bp-order-dialog h3{margin:0;color:#123e4b;letter-spacing:-.04em}#bp-order-dialog h2{font:700 clamp(18px,2.2vw,26px)/1.2 "Malgun Gothic",sans-serif}#bp-order-dialog .order-count{margin:4px 0 0;color:#49626b;font-size:13px}
    #bp-order-dialog .order-controls{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:9px 18px}#bp-order-dialog select{min-width:0;max-width:100%;font:inherit;color:#163f4a;background:#fff;border:1px solid #a4bcbf;border-radius:4px;padding:5px 7px}
    #bp-order-dialog button{color:#1b4550;background:white;border:1px solid #aec4c7;border-radius:4px;cursor:pointer;font-family:inherit;font-weight:600;font-size:14px;line-height:1.4;padding:5px 9px}
    #bp-order-dialog button[aria-pressed=true]{background:#174f5a;color:white}#bp-order-dialog .order-modes{display:flex;gap:4px}#bp-order-dialog :is(button,select):focus-visible{outline:3px solid #aa4b0b;outline-offset:2px}
    #bp-order-dialog .order-body{min-height:0;flex:1;overflow:auto;padding:2px 18px 16px;overscroll-behavior:contain}
    #bp-order-dialog .order-groups{columns:3 230px;column-gap:10px}#bp-order-dialog .order-group{break-inside:avoid;border:1px solid #c8d8da;border-radius:6px;overflow:hidden;background:white;margin:0 0 9px}
    #bp-order-dialog h3{background:#e4f1f0;padding:6px 9px;font-size:15px}#bp-order-dialog ol{list-style:none;padding:2px 5px;margin:0}#bp-order-dialog li+li{border-top:1px solid #e7eded}
    #bp-order-dialog .order-slide{display:flex;gap:8px;text-align:left;padding:5px 6px;border:0;width:100%;line-height:1.38;font-weight:500}#bp-order-dialog .order-slide:hover{background:#eaf2f2}
    #bp-order-dialog .order-number{font-size:12px;color:#59737c;min-width:2.25em;font-variant-numeric:tabular-nums}#bp-order-dialog .order-single{columns:auto}#bp-order-dialog .order-single ol{columns:2 240px;column-gap:12px}#bp-order-dialog .order-single li{break-inside:avoid}
    #bp-order-dialog .order-index{padding:2px 0 9px}#bp-order-dialog .order-index summary{cursor:pointer;color:#1b4550;font-size:14px;font-weight:700;padding:3px 0}#bp-order-dialog .order-unit-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:4px;margin:5px 0}#bp-order-dialog .order-unit{padding:4px 6px;text-align:left;font-size:13px;font-weight:500}
    @media(min-width:840px){#bp-order-dialog .order-groups:not(.order-single) .order-slide{padding-block:2px;line-height:1.3}}
    @media(max-width:620px){#bp-order-dialog{width:100vw;height:100dvh;max-height:100dvh;border-radius:0}#bp-order-dialog header{padding:10px}#bp-order-dialog .order-controls{padding:8px 10px}#bp-order-dialog .order-body{padding:0 10px 10px}#bp-order-dialog .order-groups,#bp-order-dialog .order-single ol{columns:auto}#bp-order-dialog .order-slide{padding:8px 5px}#bp-order-dialog select{width:100%}}
  `;
  document.head.append(style);
  const make = (tag,cls,text) => {const node=document.createElement(tag); if(cls)node.className=cls; if(text!=null)node.textContent=text; return node;};
  function open({title,groups,active,student,onChoose}) {
    const previous=document.getElementById('bp-order-dialog');
    if(previous){previous.close();previous.remove();}
    const dlg=make('dialog');dlg.id='bp-order-dialog';dlg.setAttribute('aria-labelledby','bp-order-title');
    const header=make('header'),heading=make('div'),h=make('h2',null,title+' · 수업 순서');h.id='bp-order-title';
    const count=groups.reduce((n,g)=>n+g.items.length,0);
    heading.append(h,make('p','order-count',groups.length+'개 단원 · '+count+'장'));
    const close=make('button',null,'닫기');close.type='button';close.onclick=()=>dlg.close();header.append(heading,close);
    const controls=make('div','order-controls'),filter=make('select');filter.setAttribute('aria-label','표시할 단원');
    filter.add(new Option('전체 장 순서','all'));
    groups.forEach((g,i)=>filter.add(new Option((i+1)+'. '+g.name+' · '+g.items.length+'장',String(i))));
    const modes=make('div','order-modes');modes.setAttribute('role','group');modes.setAttribute('aria-label','열 자료');
    let sheet=Boolean(student);
    function modeButton(text,flag){const b=make('button',null,text);b.type='button';b.dataset.sheet=String(flag);b.onclick=()=>{sheet=flag;markMode();};modes.append(b);}
    function markMode(){for(const b of modes.children)b.setAttribute('aria-pressed',String((b.dataset.sheet==='true')===sheet));}
    modeButton('설명 슬라이드',false);modeButton('학생 PC · A4 활동지',true);markMode();
    controls.append(filter,modes);
    const body=make('div','order-body'),grid=make('div','order-groups');body.append(grid);
    const activeGroup=active?groups.findIndex(g=>g.items.some(row=>row.slide===active)):-1;
    filter.value=(count<=54&&innerWidth>620)?'all':String(Math.max(activeGroup,0));
    if(groups.length>1 && (count>54 || innerWidth<=620)) {
      const index=make('details','order-index'),summary=make('summary',null,'전체 단원 순서'),units=make('div','order-unit-list');
      index.open=!active;
      groups.forEach((group,i)=>{
        const button=make('button','order-unit',(i+1)+'. '+group.name+' · '+group.items.length+'장');
        button.type='button';
        button.onclick=()=>{filter.value=String(i);index.open=false;paint();filter.focus();};
        units.append(button);
      });
      index.append(summary,units);body.prepend(index);
    }
    function paint() {
      const all=filter.value==='all';grid.classList.toggle('order-single',!all);
      const cards=[];
      groups.forEach((g,i)=>{
        if(!all&&Number(filter.value)!==i)return;
        const section=make('div','order-group'),list=make('ol');
        section.append(make('h3',null,(i+1)+'. '+g.name),list);
        for(const row of g.items){
          const li=make('li'),button=make('button','order-slide');button.type='button';
          button.append(make('span','order-number',String(row.number).padStart(2,'0')),document.createTextNode(row.title));
          if(row.slide===active)button.setAttribute('aria-current','step');
          button.onclick=()=>{dlg.close();dlg.remove();onChoose(row,sheet);};li.append(button);list.append(li);
        }
        cards.push(section);
      });
      grid.replaceChildren(...cards);body.scrollTop=0;
    }
    filter.onchange=paint;paint();dlg.append(header,controls,body);document.body.append(dlg);
    dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.showModal();
  }
  global.BoardOrderView={open};
})(window);
