/* 장 식별자는 수업 파일과 장마다 고유해야 한다. 기본 자료는 배포 원고, 교사 추가 자료는 현재 브라우저에 저장한다. */
(() => {
  'use strict';
  const make = (tag, value) => {
    const node = document.createElement(tag);
    if (value != null) node.textContent = value;
    return node;
  };
  const action = (label, fn) => {
    const button = make('button', label);
    button.type = 'button';
    button.addEventListener('click', fn);
    return button;
  };
  function safeURL(raw, trusted) {
    if (!raw || !String(raw).trim()) return '';
    try {
      const url = new URL(raw, document.baseURI);
      if (['https:', 'http:'].includes(url.protocol)) return url.href;
      if (trusted && url.protocol === 'file:' && location.protocol === 'file:') return url.href;
    } catch {}
    return '';
  }
  function create({key, items = [], editable = false}) {
    const root = make('details');
    root.className = 'slide-related';
    const list = make('ul');
    const status = make('p');
    status.setAttribute('role', 'status');
    root.append(make('summary', '관련 자료'), list, status);
    // 수업의 기존 그림과 메모를 유지하면서 해당 장에서만 응용 활동을 제시한다.
    const plusMap={"drawing-master-hub|s-1vk5tgb":["drafting","종이를 줄였는데 치수 숫자도 줄였나요?","80 × 40 mm 판을 1 대 2로 그린다. 표시된 치수와 종이에서 잰 값을 두 줄로 나눈다.","짝에게 자를 건네기 전에 실제 치수 두 곳을 짚도록 한다.","D01"],"tusang-master|ts-7":["projection","정면도 하나로 판의 깊이를 정할 수 있을까요?","책 한 권을 앞·위·오른쪽에서 관찰한다. 각 면에 같은 길이가 나타나는 방향을 같은 색으로 잇는다.","평면도에서 읽은 깊이가 우측면도 어느 길이와 같은지 선으로 표시한다.","D02"],"mechanical-drawing-symbols|drawing-symbols-mark-12":["drawing-symbols","20에 위 편차와 아래 편차를 더하면 각각 얼마인가요?","한쪽으로 치우친 공차를 수직선에 표시한다. 기준 치수와 허용 범위의 중앙을 비교한다.","양 끝값과 공차를 적고 경계 위의 시험값 하나를 직접 만든다.","D03"],"cad-3d-master|cad-book-7":["cad","판 너비만 바꾸면 오른쪽 구멍은 어디에 남을까요?","P3-A 도면을 연다. 왼쪽 원점을 유지하고 너비를 8 mm 늘린다. 오른쪽 여백 12 mm 조건을 유지한 개정 도면과 대조한다.","변경되지 않는 치수 두 개와 달라지는 치수 두 개를 구분하고 P3-B에서 확인한다.","D04"],"manual-assembly-master|assembly-book-2":["assembly","부품표 한 줄이 실제 부품 한 개를 뜻할까요?","분해도에서 같은 부품을 표시한 뒤 종류별로 수량을 합산한다. 목록과 맞지 않는 항목만 색으로 구분한다.","부품번호, 도면 수, 표 수, 차이를 한 행에 기록한다.","D05"],"machine-element-master|me-book-18":["machine-elements","두 부품이 들어가지 않을 조건은 언제 생길까요?","종이에 구멍과 축의 허용 범위를 서로 다른 색으로 그린다. 가장 작은 구멍과 가장 큰 축을 조합한다.","반대 조합과 비교한 뒤 실제 조립 모델의 간섭 검사와 서로 다른 점을 적는다.","D06"],"weld-symbol-master|drawing-symbols-weld-1":["welding","사진의 앞뒤 면을 뒤바꾸면 보고서의 어느 칸이 달라질까요?","일반 시편 그림에 위치 ①·②를 표시하고 관찰 방향 화살표를 붙인다. 사진 번호와 도면의 지시 면을 비교한다.","도면 판본과 면을 함께 적고 불명확한 사진을 다시 요청한다.","D07"],"cnc-master|cnc-mill-g54":["cnc","원점을 옮기면 물체가 움직인 걸까요?","눈금자 두 개의 0점을 10 mm 어긋나게 놓고 고정된 표시를 읽는다. 두 좌표에서 같은 점을 찾는다.","검토표에 실제 위치와 기준점, 변환값을 각각 쓴다. 실제 장비 입력은 하지 않는다.","D08"],"machining-master|mc-book-37":["machining","세 위치의 평균이 맞으면 모두 합격일까요?","같은 부품에서 왼쪽·중앙·오른쪽을 측정한 모의 자료를 표시한다. 같은 평균을 갖는 다른 세 값을 만든다.","경계값과 기준을 벗어난 위치를 보고한다. 실제 측정 자세는 별도 관찰한다.","D09"],"3dprinter-master|p3d-book-8":["3d-printing","모델의 틈이 출력품에서도 그대로 남을까요?","설계 구멍 지름에서 축 지름을 뺀다. 가상 출력 기록에도 같은 계산을 적용하고 부호를 비교한다.","슬라이싱 전 조립 상태와 출력 후 검사 결과를 나눈 기록을 낸다.","D10"],"heat-treatment-master|heat-book-16":["heat-treatment","표본 평균이 같아도 경도 분포는 다를까요?","시편 길이 방향으로 세 위치를 표시한다. 경도 값의 최댓값과 최솟값을 표시한 뒤 분포를 비교한다.","측정 위치와 척도, 다시 확인할 값을 시편 번호와 연결한다.","D11"],"metal-materials-master|s-iha0ug":["materials","같은 숫자의 경도라고 언제나 같을까요?","서로 다른 경도 시험 기록에서 숫자를 가린 채 시험 방법과 척도만 대응시킨다.","기록 번호, 시험법, 척도가 빠진 행을 찾고 환산 근거 없이 순위를 매기지 않는다.","D12"]};
    const coursePart=location.pathname.split('/').filter(Boolean)[0] || '';
    const extra=plusMap[coursePart+'|'+String(key).split('|').pop()];
    if(extra){
      const [slug,question,show,actionText,task]=extra;
      const here='https://hongyul67-cpu.github.io/links-master/semester/';
      const aside=make('div');
      aside.style.cssText='border-left:3px solid #118675;padding:.35em .85em;margin:.5em 0;line-height:1.6';
      aside.append(make('strong','응용 · '+question),make('p',show),make('p',actionText));
      function resource(text,path){
        const a=make('a',text+' ↗');a.href=here+path;a.target='_blank';a.rel='noopener noreferrer';a.style.marginRight='1em';aside.append(a);
      }
      if(task){
        resource('같은 사례 PC','practice/index.html#'+task);
        resource('같은 사례 A4','practice/index.html#'+task+'-print');
      }
      resource('수업 보강',slug+'.html#class-plus');
      list.before(aside);
    }
    const storageKey = 'slide-related-v1/' + location.pathname + '/' + key;
    let saved = [];
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(stored)) saved = stored.filter(item => item && typeof item.label === 'string' && (typeof item.note === 'string' || safeURL(item.url, false)));
    } catch {}
    let editing = null;
    const form = make('form');
    const label = make('input');
    const kind = make('select');
    for (const [name, value] of [['웹 주소','url'],['보충 메모','note']]) {
      const option = make('option',name);
      option.value = value;
      kind.append(option);
    }
    const value = make('textarea');
    const submit = make('button','이 기기에 저장');
    submit.type = 'submit';
    const show = action('자료 추가', () => edit(null));
    function field(caption, input) {
      const element = make('label',caption+' ');
      element.append(input);
      return element;
    }
    function edit(index) {
      editing = index;
      const item = index == null ? {} : saved[index];
      label.value = item.label || '';
      kind.value = item.note ? 'note' : 'url';
      value.value = item.note || item.url || '';
      form.hidden = false;
      show.hidden = true;
      label.focus();
    }
    function closeForm() {
      editing = null;
      form.hidden = true;
      show.hidden = false;
    }
    function persist(next, message) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        status.textContent = '브라우저에서 이 기기의 저장을 허용한 뒤 다시 시도하세요.';
        return false;
      }
      saved = next;
      render();
      status.textContent = message;
      return true;
    }
    function render() {
      list.replaceChildren();
      function row(item, index) {
        const li = make('li');
        const url = safeURL(item.url, index == null);
        if (url) {
          const anchor = make('a',item.label);
          anchor.href = url;
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
          li.append(anchor);
        } else if (item.note) {
          li.append(make('strong',item.label+' '), document.createTextNode(item.note));
        } else return;
        if (index != null) {
          li.append(make('span',' · 이 기기 '));
          if (editable) li.append(action('수정',()=>edit(index)),action('삭제',()=>{
            closeForm();
            persist(saved.filter((_, i)=>i!==index),'이 기기의 목록에서 삭제했습니다.');
          }));
        }
        list.append(li);
      }
      items.forEach(item => row(item,null));
      saved.forEach(row);
      if (!list.childElementCount) list.append(make('li','이 장에 연결된 자료가 없습니다.'));
    }
    form.hidden = true;
    label.required = value.required = true;
    form.append(field('자료 제목',label),field('자료 유형',kind),field('주소 또는 내용',value),submit,action('취소',closeForm));
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const text = value.value.trim();
      const title = label.value.trim();
      if (!text || !title) {status.textContent='제목과 내용을 입력하세요.'; return;}
      const nextItem = {label:title};
      if (kind.value === 'note') nextItem.note = text;
      else {
        if (!/^https?:\/\//i.test(text) || !safeURL(text,false)) {
          status.textContent='http 또는 https로 시작하는 자료 주소를 입력하세요.';
          return;
        }
        nextItem.url = safeURL(text,false);
      }
      const next = saved.slice();
      if (editing == null) next.push(nextItem);
      else next[editing]=nextItem;
      if (persist(next,'이 브라우저에 저장했습니다.')) closeForm();
    });
    if (editable) root.append(make('p','추가한 주소와 메모는 이 기기의 현재 브라우저에 보관됩니다.'),show,form);
    render();
    return root;
  }
  window.SlideRelated = {create};
})();
