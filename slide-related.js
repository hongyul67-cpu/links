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
