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
    const plusMap={"drawing-master-hub|s-1vk5tgb":["drafting","종이를 줄였는데 치수 숫자도 줄였나요?","80 × 40 mm 판을 1 대 2로 그린다. 표시된 치수와 종이에서 잰 값을 두 줄로 나눈다.","짝에게 자를 건네기 전에 실제 치수 두 곳을 짚도록 한다.","D01"],"tusang-master|ts-7":["projection","정면도 하나로 판의 깊이를 정할 수 있을까요?","책 한 권을 앞·위·오른쪽에서 관찰한다. 각 면에 같은 길이가 나타나는 방향을 같은 색으로 잇는다.","평면도에서 읽은 깊이가 우측면도 어느 길이와 같은지 선으로 표시한다.","D02"],"mechanical-drawing-symbols|drawing-symbols-mark-12":["drawing-symbols","20에 위 편차와 아래 편차를 더하면 각각 얼마인가요?","한쪽으로 치우친 공차를 수직선에 표시한다. 기준 치수와 허용 범위의 중앙을 비교한다.","양 끝값과 공차를 적고 경계 위의 시험값 하나를 직접 만든다.","D03"],"cad-3d-master|cad-book-7":["cad","판 너비만 바꾸면 오른쪽 구멍은 어디에 남을까요?","P3-A 도면을 연다. 왼쪽 원점을 유지하고 너비를 8 mm 늘린다. 오른쪽 여백 12 mm 조건을 유지한 개정 도면과 대조한다.","변경되지 않는 치수 두 개와 달라지는 치수 두 개를 구분하고 P3-B에서 확인한다.","D04"],"manual-assembly-master|assembly-book-2":["assembly","부품표 한 줄이 실제 부품 한 개를 뜻할까요?","분해도에서 같은 부품을 표시한 뒤 종류별로 수량을 합산한다. 목록과 맞지 않는 항목만 색으로 구분한다.","부품번호, 도면 수, 표 수, 차이를 한 행에 기록한다.","D05"],"machine-element-master|me-book-18":["machine-elements","두 부품이 들어가지 않을 조건은 언제 생길까요?","종이에 구멍과 축의 허용 범위를 서로 다른 색으로 그린다. 가장 작은 구멍과 가장 큰 축을 조합한다.","반대 조합과 비교한 뒤 실제 조립 모델의 간섭 검사와 서로 다른 점을 적는다.","D06"],"weld-symbol-master|drawing-symbols-weld-1":["welding","사진의 앞뒤 면을 뒤바꾸면 보고서의 어느 칸이 달라질까요?","일반 시편 그림에 위치 ①·②를 표시하고 관찰 방향 화살표를 붙인다. 사진 번호와 도면의 지시 면을 비교한다.","도면 판본과 면을 함께 적고 불명확한 사진을 다시 요청한다.","D07"],"cnc-master|cnc-mill-g54":["cnc","원점을 옮기면 물체가 움직인 걸까요?","눈금자 두 개의 0점을 10 mm 어긋나게 놓고 고정된 표시를 읽는다. 두 좌표에서 같은 점을 찾는다.","검토표에 실제 위치와 기준점, 변환값을 각각 쓴다. 실제 장비 입력은 하지 않는다.","D08"],"machining-master|mc-book-37":["machining","세 위치의 평균이 맞으면 모두 합격일까요?","같은 부품에서 왼쪽·중앙·오른쪽을 측정한 모의 자료를 표시한다. 같은 평균을 갖는 다른 세 값을 만든다.","경계값과 기준을 벗어난 위치를 보고한다. 실제 측정 자세는 별도 관찰한다.","D09"],"3dprinter-master|p3d-book-8":["3d-printing","모델의 틈이 출력품에서도 그대로 남을까요?","설계 구멍 지름에서 축 지름을 뺀다. 가상 출력 기록에도 같은 계산을 적용하고 부호를 비교한다.","슬라이싱 전 조립 상태와 출력 후 검사 결과를 나눈 기록을 낸다.","D10"],"heat-treatment-master|heat-book-16":["heat-treatment","표본 평균이 같아도 경도 분포는 다를까요?","시편 길이 방향으로 세 위치를 표시한다. 경도 값의 최댓값과 최솟값을 표시한 뒤 분포를 비교한다.","측정 위치와 척도, 다시 확인할 값을 시편 번호와 연결한다.","D11"],"metal-materials-master|s-iha0ug":["materials","같은 숫자의 경도라고 언제나 같을까요?","서로 다른 경도 시험 기록에서 숫자를 가린 채 시험 방법과 척도만 대응시킨다.","기록 번호, 시험법, 척도가 빠진 행을 찾고 환산 근거 없이 순위를 매기지 않는다.","D12"],"sequence-master|sequence-book-1":["sequence","버튼을 계속 누르면 요청이 두 번 생길까요?","시작 상태를 0으로 두고 입력 0, 1, 1, 0, 1을 칠판에 쓴다. 0에서 1로 변한 칸만 동그라미 친다.","두 번째 칸을 짚은 뒤 나머지 누적 횟수를 적고 입력 유지와 새 요청을 구별하자.",""],"sequence-plc-master|s-10txs9h":["automation","화면의 요청 표시만 보고 실제 이동이 끝났다고 할 수 있나요?","모의 표에 입력 요청과 완료 신호 두 줄을 그린다. 요청 1, 완료 0인 한 칸을 시범으로 읽는다.","요청과 완료가 한 쌍인지 대조하고, 확인되지 않은 행에 필요한 증거를 적자.",""],"smart-factory-master|smart-factory-book-27":["smart-factory","화면에 기록 여섯 줄이 있으면 제품도 여섯 개일까요?","생산 기록의 작업번호와 전송 시각을 분리하고 같은 작업번호의 재전송에 밑줄을 긋는다.","원기록 행 수, 고유 작업 수, 중복 전송 수를 나누고 누락 여부를 따로 확인하자.",""],"semicon-maintenance-master|semiconductor-theory-1":["semiconductor","칩을 검사하지 않은 자리까지 불량으로 세어도 될까요?","종이 위 격자를 양품, 불량, 미검으로 구분하고 검사 완료 수를 분모로 정한다.","각 범주의 수와 분모를 함께 기록한다. 미검이 모두 양품 또는 불량이라면 결과가 어떻게 달라지는지 설명하자.",""],"pneumatic-master|fluid-b47":["fluid-power","실린더가 어느 쪽 끝에 있는지 두 표시로 알 수 있을까요?","교육 모형의 왼쪽 끝과 오른쪽 끝에 위치 표시를 하나씩 그린다. 두 표시가 모두 꺼진 사진을 보여 준다.","양끝 상태와 중간 또는 미확인 상태를 구분한다. 두 표시가 모두 켜진 기록은 원자료부터 대조하자.",""],"electrician-written-exam|electrical-book-3":["electrical","저항이 두 배가 되면 같은 전압에서 전류는 어떻게 변할까요?","가상 직류 회로에서 전압을 일정하게 두고 표에 전압과 저항 단위를 먼저 쓴다. 전류는 전압을 저항으로 나눈다.","두 경우의 예상 전류를 계산하고 모의 측정값과 비교하자. 실제 배선은 하지 않는다.",""],"electronic-circuit-master|s-vfmfdt":["electronics","펄스가 높게 유지되는 시간과 주기는 어떻게 다를까요?","파형의 상승점 두 곳을 골라 같은 지점 사이를 한 주기로 표시한다. 그 안에서 높은 구간을 다른 색으로 칠한다.","높은 시간 ÷ 한 주기 × 100으로 듀티비를 계산하고, 같은 듀티비가 나오는 더 긴 주기를 그리자.",""],"digital-logic-master|digital-book-12":["digital-logic","둘 중 하나만 1인 경우 두 입력이 모두 1인 경우와 구분될까요?","검사 완료 A와 라벨 확인 B가 모두 1이어야 승인한다고 정한다. A와 B의 조합 00, 01, 10, 11을 쓴다.","승인 가능한 조합을 표시하고 조건을 하나 이상으로 바꾸면 달라지는 행을 찾자.",""],"jeonja-gigye-master|em-book-34":["electromechanics","센서가 반응했다는 사실만으로 실제 감지를 모두 확인할 수 있나요?","대상물이 있는 경우와 없는 경우를 표시하고 실제 상태와 표시 결과를 두 줄로 맞춘다.","놓친 감지와 없는 물체를 있다고 한 기록을 분리하고 각 비율의 분모를 직접 설명하자.",""],"sinjaesaeng-master|solar-book-2":["renewable-energy","두 태양전지의 출력 차이를 곧바로 성능 차이라고 할 수 있을까요?","같은 조건에서 얻었다고 가정한 전압과 전류를 곱해 전력을 구한다. 다른 날의 기록은 별도 칸에 둔다.","조사 조건과 온도 기록을 대조하고 한 시점 출력과 누적 발전량을 구분하자.",""]};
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
