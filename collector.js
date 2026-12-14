/*!
 * result-collector — 범용 결과 제출 위젯
 *
 * 아무 학습도구 HTML에 아래 한 줄만 넣으면 됩니다:
 *
 *   <script src="https://hongyul67-cpu.github.io/links/collector.js"
 *           data-endpoint="https://script.google.com/macros/s/여기붙이기/exec"
 *           data-tool="자동화설비 필기"
 *           data-classes="1,2,3,4,5"
 *           data-max-num="40"></script>
 *
 * 그리고 채점이 끝나는 지점에서 한 번 호출:
 *
 *   ResultCollector.open({
 *     score: 85,            // 점수(선택)
 *     correct: 17,          // 맞은 개수(선택)
 *     total: 20,            // 총 문항(선택)
 *     wrong: [3, 7, 12],    // 오답 번호 배열(선택)
 *     durationSec: 240      // 소요 시간 초(선택)
 *   });
 *
 * → 학생에게 [반 선택 + 번호] 입력창이 뜨고, 제출하면 구글 시트에 저장됩니다.
 *
 * data-* 속성 설명:
 *   data-endpoint  (필수) Apps Script 웹앱 URL
 *   data-tool      (권장) 시트 탭 이름. 없으면 문서 제목 사용
 *   data-classes   (선택) 반 목록. 기본 "1,2,3,4,5,6,7,8,9,10"
 *   data-max-num   (선택) 번호 최대값. 기본 40
 *   data-secret    (선택) Code.gs의 SECRET과 같은 값(암호 쓸 때만)
 *   data-name      (선택) 이름 입력칸. 기본으로 보여 주며, "0"이면 감춤
 *   data-grade     (선택) "1"이면 학년 입력칸을 보여줌
 *   data-dept      (선택) "1"이면 학과 입력칸을 보여줌
 */
(function () {
  'use strict';

  var cur = document.currentScript || (function () {
    var s = document.getElementsByTagName('script');
    return s[s.length - 1];
  })();
  var d = (cur && cur.dataset) || {};

  // URL 쿼리에서 교사별 설정을 읽음 (예: tool.html?rc=<교사 exec URL>&cls=1,2,3&max=40)
  // 우선순위: URL 파라미터 > script 태그의 data-* > 기본값
  function qp(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  }

  var CFG = {
    endpoint: qp('rc') || d.endpoint || '',
    tool: qp('tool') || d.tool || document.title || '학습도구',
    classes: (qp('cls') || d.classes || '1,2,3,4,5,6,7,8,9,10').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
    maxNum: parseInt(qp('max') || d.maxNum || '40', 10),
    secret: qp('sec') || d.secret || '',
    fixCls: qp('fixcls') || d.fixcls || '',   // 반 고정(한 반용 링크). 값이 있으면 반 선택 대신 고정
    // 이름은 항상 받는다 — 누가 냈는지 모르는 제출은 쓸모가 없다.
    // 예전에 나눠 준 링크에는 name=1 이 없어 익명으로 들어오던 문제가 있었다.
    // 꼭 익명으로 받아야 하면 링크에 name=0 (또는 data-name="0")을 붙인다.
    askName: (qp('name') || d.name || '1') !== '0',
    askGrade: (qp('grade') || d.grade || '') === '1',  // 학년 입력 받을지
    askDept: (qp('dept') || d.dept || '') === '1',  // 학과 입력 받을지
    askMemo: false   // (사용 안 함) 학생 직접 입력 대신 아래 autoKeywords로 자동 생성
  };

  /* ── 생기부(세특) 작성용 키워드·문장 자동 생성 ──────────────────
     교사가 세특에 그대로 옮겨 쓸 수 있는 어투(명사형 종결)로 만든다.
     · 도구 이름("○○ 마스터")이 아니라 배운 내용이 드러나게 학습 주제로 바꾼다.
     · 계급·RP·점수 같은 게임 요소는 생기부에 넣지 않는다(교사용 참고 열에만 남는다).
     · 부정적 낙인 대신 성장 관점으로 서술한다.
     도구는 open() 호출 때 mode(활동명), retry(재도전 횟수), extra(교과 역량 키워드)를 넘기면 된다. */

  /* "용접기호 마스터 — 기호 익히기" → "용접기호" 처럼 학습 주제만 남긴다.
     "과목별 학습 · 기계요소" 처럼 앞이 일반어면 뒤(구체적인 단원)를 쓴다. */
  var GENERIC = /^(과목별\s*학습|단원별\s*학습|전체|기본|심화|연습|학습|실습|도전|시험|평가)$/;
  function topicOf(mode) {
    var s = String(mode || '').split('—')[0].trim();          // 앞부분(주제)만
    var parts = s.split('·').map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length > 1 && GENERIC.test(parts[0])) s = parts.slice(1).join(' · ');
    else s = parts.join(' · ');
    return strip(s);
  }
  function strip(s) {
    s = String(s || '').replace(/\s*\(.*\)\s*$/, '').trim();
    /* 도구·평가형식 꼬리표는 세특 문장에 어울리지 않으므로 떼어낸다 */
    s = s.replace(/\s*(마스터|트레이너|연습소|익스플로러|비교기|시뮬레이터|게임|퀴즈|앱|도구|모음|허브)\s*$/g, '').trim();
    s = s.replace(/\s*(CBT|cbt)\s*/g, ' ').trim();
    s = s.replace(/\s*(모의고사|모의평가|테스트|점검|도전|연습|훈련|실습|학습)\s*$/g, '').trim();
    return s.replace(/\s{2,}/g, ' ').trim();
  }

  function autoKeywords(p) {
    var k = [];
    var topic = topicOf(p.mode);
    if (topic) k.push(topic + ' 학습');

    var total = Number(p.total) || 0, correct = Number(p.correct) || 0;
    var rate = total > 0 ? Math.round(correct / total * 100) : null;
    if (rate !== null) {
      if (rate >= 90)      k.push('개념을 정확히 이해하고 적용함');
      else if (rate >= 75) k.push('주요 개념을 이해하고 적용함');
      else if (rate >= 50) k.push('기본 개념을 이해함');
      else                 k.push('개념을 익혀 가는 단계');
    }
    var sec = Number(p.durationSec) || 0;
    if (rate !== null && sec > 0 && total > 0) {
      var perQ = sec / total;
      if (rate >= 80 && perQ <= 12) k.push('과제를 정확하고 신속하게 해결함');
      else if (rate >= 80)          k.push('끝까지 신중하게 확인하며 해결함');
      else if (perQ >= 25)          k.push('시간을 들여 끈기 있게 해결하려 함');
    }
    if (Number(p.retry) >= 2) k.push('반복 학습으로 스스로 보완함');
    if (p.extra) k = k.concat([].concat(p.extra));
    return k.join(' · ');
  }

  function autoDraft(p) {
    var total = Number(p.total) || 0, correct = Number(p.correct) || 0;
    var rate = total > 0 ? Math.round(correct / total * 100) : null;
    var topic = topicOf(p.mode);
    var s = topic ? (topic + ' 학습 활동에 참여하여 ') : '수업 활동에 참여하여 ';
    if (total > 0) s += '제시된 ' + total + '문항 중 ' + correct + '문항을 해결함(정답률 ' + rate + '%). ';
    if (rate !== null) {
      if (rate >= 90)      s += '핵심 개념을 정확히 이해하고 새로운 문제 상황에 적용하는 능력이 뛰어남. ';
      else if (rate >= 75) s += '주요 개념을 이해하고 문제 상황에 적용할 수 있음. ';
      else if (rate >= 50) s += '기본 개념을 이해하였으며, 반복 학습을 통해 적용 능력을 넓혀 가고 있음. ';
      else                 s += '개념을 익혀 가는 단계로, 꾸준한 반복 학습을 통한 정착이 기대됨. ';
    }
    if (Number(p.retry) >= 2) s += '틀린 문항을 스스로 다시 풀어 보며 부족한 부분을 보완하려는 태도가 돋보임. ';
    var sec = Number(p.durationSec) || 0;
    if (rate !== null && sec > 0 && total > 0 && rate >= 80 && (sec / total) <= 12)
      s += '주어진 과제를 정확하고 신속하게 처리함. ';
    return s.trim();
  }

  /* ── 평가 루브릭 (rubric.json) ────────────────────────────────
     도구 저장소 최상위에 rubric.json 이 있으면, 위의 공용 문장 대신
     그 도구의 루브릭으로 수준(상/중/하)을 판정하고 문구를 만든다.
     · 파일이 없으면 조용히 넘어간다 — 루브릭이 없는 도구도 지금 그대로 동작한다.
     · criteria 이름이 그대로 그 도구 시트의 [평가] 열이 된다(교과마다 열이 달라지는 방법).
     자세한 규칙은 WORKPLAN-루브릭.md 3장. */
  var RUBRIC = null, rubricPromise = null;

  function loadRubric() {
    if (rubricPromise) return rubricPromise;
    var url;
    try { url = new URL('rubric.json', location.href).href; }
    catch (e) { rubricPromise = Promise.resolve(null); return rubricPromise; }
    rubricPromise = fetch(url, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { RUBRIC = j || null; return RUBRIC; })
      .catch(function () { return null; });
    return rubricPromise;
  }

  function rateOf(p) {
    var total = Number(p.total) || 0, correct = Number(p.correct) || 0;
    return total > 0 ? Math.round(correct / total * 100) : null;
  }

  function measureVal(c, p, rate) {
    var m = c.measure || 'rate';
    if (m === 'score')    return p.score === undefined ? null : Number(p.score);
    if (m === 'progress') return p.progress === undefined ? null : Number(p.progress);
    return rate;
  }

  /* levels 는 min 내림차순(상 → 중 → 하). 값이 min 이상인 첫 단계를 쓴다. */
  function levelOf(c, v) {
    var ls = c.levels || [];
    for (var i = 0; i < ls.length; i++) if (v >= (Number(ls[i].min) || 0)) return ls[i];
    return ls.length ? ls[ls.length - 1] : null;
  }

  /* match.mode 가 있으면 그 활동에서 제출했을 때만 적용(부분일치, 배열 가능) */
  function matchesMode(c, p) {
    var m = c.match || {};
    if (!m.mode) return true;
    var mode = String(p.mode || ''), want = [].concat(m.mode);
    for (var i = 0; i < want.length; i++) if (mode.indexOf(want[i]) >= 0) return true;
    return false;
  }

  function judge(rb, p) {
    if (!rb || !rb.criteria || !rb.criteria.length) return null;
    var rate = rateOf(p), hits = [], cols = {};
    rb.criteria.forEach(function (c) {
      if (!matchesMode(c, p)) return;
      var v = measureVal(c, p, rate);
      if (v === null || v === undefined || isNaN(v)) return;
      var L = levelOf(c, v);
      if (!L) return;
      hits.push({ name: c.name, level: L.level, phrase: L.phrase, value: v,
                  observe: L.observe || c.observe || '' });
      cols['[평가] ' + c.name] = L.level;
    });
    if (!hits.length) return null;   // 이 제출에 맞는 평가요소가 없으면 공용 문장으로 되돌아간다

    var proc = [];
    (rb.process || []).forEach(function (q) {
      var w = q.when || {}, total = Number(p.total) || 0, sec = Number(p.durationSec) || 0;
      var perQ = (total > 0 && sec > 0) ? sec / total : null;
      if (w.retry !== undefined && !(Number(p.retry) >= Number(w.retry))) return;
      if (w.rateMin !== undefined && !(rate !== null && rate >= Number(w.rateMin))) return;
      if (w.durationPerQMin !== undefined && !(perQ !== null && perQ >= Number(w.durationPerQMin))) return;
      if (w.durationPerQMax !== undefined && !(perQ !== null && perQ <= Number(w.durationPerQMax))) return;
      if (q.phrase) proc.push(q.phrase);
    });

    var levels = [];
    hits.forEach(function (h) { if (levels.indexOf(h.level) < 0) levels.push(h.level); });

    /* 교사용 근거 — 숫자는 여기에만 남기고 생기부 문장에는 넣지 않는다 */
    var ev = [];
    if (p.mode) ev.push('활동 ' + p.mode);
    ev.push(retryNote(p.retry));
    if (rate !== null) ev.push('정답률 ' + rate + '%(' + (Number(p.correct) || 0) + '/' + (Number(p.total) || 0) + ')');
    if (p.score !== undefined) ev.push('점수 ' + p.score);
    if (Number(p.retry) >= 2 && levels[0] !== '하') ev.push('반복 뒤 도달');

    return {
      code: rb.code || '',
      hits: hits, process: proc, cols: cols,
      names: hits.map(function (h) { return h.name; }).join(' · '),
      level: levels.join('·'),
      evidence: ev.join(' · '),
      /* 세특은 시험 점수가 아니라 교사의 관찰 기록이다.
         제출 기록만으로는 초안까지가 한계이므로, 교사가 수업에서 무엇을 확인하면 되는지를 함께 보낸다. */
      observe: hits.map(function (h) { return h.observe; }).filter(Boolean).join(' · ')
    };
  }

  /* 문장 앞머리 주제 — 루브릭이 판정한 평가요소 이름을 쓴다.
     mode 문자열("도면읽기 선의종류")보다 교과 용어("선의 종류")가 세특에 어울린다. */
  function rubricTopic(rb, J, p) {
    return (J.hits[0] && J.hits[0].name) || topicOf(p.mode) || rb.subject || '';
  }

  /* 재도전 판단 — 기준은 2회부터. 횟수가 늘수록 표현이 달라진다. 교사용 근거에만 쓴다. */
  function retryNote(n) {
    n = Number(n) || 1;
    if (n >= 3) return '반복 연습 ' + n + '회';
    if (n >= 2) return '재도전 ' + n + '회';
    return '첫 시도';
  }

  function rubricKeywords(rb, J, p) {
    var topic = rubricTopic(rb, J, p);
    var k = [];
    if (topic) k.push(topic + ' 학습');
    J.hits.forEach(function (h) { if (h.phrase) k.push(h.phrase); });
    J.process.forEach(function (s) { k.push(s); });
    if (rb.competencies) k = k.concat([].concat(rb.competencies));
    return k.join(' · ');
  }

  /* 자기평가와 판정을 견준다 — 교사가 관찰할 지점을 좁혀 준다. */
  var ORDER = { '하': 0, '중': 1, '상': 2 };
  function selfGap(self, level) {
    var a = ORDER[self], b = ORDER[String(level).split('·')[0]];
    if (a === undefined || b === undefined) return '';
    if (a === b) return '일치';
    return a > b ? '자신을 높게 봄' : '자신을 낮게 봄';
  }

  function rubricDraft(rb, J, p) {
    var topic = rubricTopic(rb, J, p);
    var s = topic ? (topic + ' 학습 활동에 참여하여 ') : '수업 활동에 참여하여 ';
    var body = J.hits.map(function (h) { return h.phrase; }).filter(Boolean);
    s += body.join('. ');
    if (body.length) s += '. ';
    if (J.process.length) s += J.process.join('. ') + '. ';
    if (rb.competencies && rb.competencies.length)
      s += [].concat(rb.competencies).join('·') + ' 역량을 기름.';
    return s.replace(/\s{2,}/g, ' ').trim();
  }

  var LS_KEY = 'rc_student';   // 마지막 반/번호 기억
  var LS_AGREE = 'rc_agree_v1'; // 개인정보 수집 동의(이 기기)

  // ── 스타일 주입 ─────────────────────────────
  var css = '' +
    '.rc-ov{position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:2147483647;font-family:system-ui,"Segoe UI",Roboto,"Malgun Gothic",sans-serif;padding:16px}' +
    '.rc-card{background:#fff;color:#0f172a;width:100%;max-width:360px;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.3);padding:22px;box-sizing:border-box}' +
    '.rc-card h3{margin:0 0 4px;font-size:19px}' +
    '.rc-sub{margin:0 0 16px;font-size:13px;color:#64748b}' +
    '.rc-row{display:flex;gap:10px;margin-bottom:14px}' +
    '.rc-field{flex:1}' +
    '.rc-field label{display:block;font-size:12px;font-weight:600;color:#475569;margin-bottom:5px}' +
    '.rc-field select,.rc-field input{width:100%;box-sizing:border-box;padding:11px 10px;font-size:16px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#0f172a}' +
    '.rc-field select:focus,.rc-field input:focus{outline:none;border-color:#6366f1;box-shadow:0 0 0 3px rgba(99,102,241,.15)}' +
    '.rc-summary{background:#f1f5f9;border-radius:10px;padding:10px 12px;font-size:13px;color:#334155;margin-bottom:16px;line-height:1.6}' +
    '.rc-btns{display:flex;gap:10px}' +
    '.rc-btn{flex:1;padding:12px;font-size:15px;font-weight:700;border:0;border-radius:10px;cursor:pointer}' +
    '.rc-ok{background:#6366f1;color:#fff}' +
    '.rc-ok:disabled{opacity:.6;cursor:default}' +
    '.rc-cancel{background:#e2e8f0;color:#334155}' +
    '.rc-msg{margin-top:12px;font-size:13px;text-align:center;min-height:18px}' +
    '.rc-msg.err{color:#dc2626}' +
    '.rc-msg.ok{color:#16a34a;font-weight:700}' +
    '.rc-self{background:#eef2ff;border-radius:10px;padding:10px 12px;margin-bottom:14px;font-size:12.5px;color:#3730a3}' +
    '.rc-selfb{display:flex;gap:6px;margin-top:8px}' +
    '.rc-selfb button{flex:1;padding:8px;font-size:14px;font-weight:700;border:1px solid #c7d2fe;' +
      'background:#fff;color:#3730a3;border-radius:8px;cursor:pointer}' +
    '.rc-selfb button.on{background:#6366f1;color:#fff;border-color:#6366f1}' +
    '.rc-agree{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:9px 11px;margin-bottom:14px;font-size:13px;color:#334155}' +
    '.rc-agree label{display:flex;gap:8px;align-items:center;cursor:pointer;font-weight:600}' +
    '.rc-agree input{width:18px;height:18px;flex:0 0 18px;accent-color:#6366f1;margin:0}' +
    '.rc-agree.need{border-color:#dc2626;background:#fef2f2}' +
    '.rc-agree details{margin-top:6px}' +
    '.rc-agree summary{cursor:pointer;color:#6366f1;font-size:12px}' +
    '.rc-agree ul{margin:6px 0 0;padding-left:18px;font-size:12px;line-height:1.65;color:#475569}' +
    '#rc-selfnote{width:100%;box-sizing:border-box;margin-top:8px;padding:9px 10px;font-size:13px;' +
      'border:1px solid #c7d2fe;border-radius:8px;background:#fff;color:#0f172a}';

  function injectCss() {
    if (document.getElementById('rc-css')) return;
    var st = document.createElement('style');
    st.id = 'rc-css';
    st.textContent = css;
    document.head.appendChild(st);
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function loadLast() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveLast(o) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(o)); } catch (e) {}
  }

  /* ── 제출 버튼 붙이기 (모든 학습도구 공용) ────────────────────────
     도구는 채점이 끝난 자리에서 한 줄만 부르면 된다.
       ResultCollector.attach(기준요소, function(){ return {score, correct, total, wrong, durationSec}; },
                              { mode: '종합시험', extra: ['도면 해독'] });
     · 제출 링크(?rc=)가 없어도 버튼은 보이고, 누르면 왜 안 되는지 알려준다.
     · 같은 모드를 몇 번째 푸는지(retry)를 세어 생기부 키워드에 넣는다. */
  var NL = String.fromCharCode(10);

  function hasEndpoint() { return !!CFG.endpoint; }

  function bumpTry(mode) {
    var k = 'rcTry_' + CFG.tool + '_' + (mode || '');
    var n = 0;
    try { n = parseInt(localStorage.getItem(k) || '0', 10) || 0; } catch (e) {}
    n += 1;
    try { localStorage.setItem(k, String(n)); } catch (e) {}
    return n;
  }

  function attach(anchor, getPayload, opts) {
    opts = opts || {};
    if (!anchor || !anchor.parentNode) return null;
    loadRubric();   // 제출 버튼이 보일 때 미리 읽어 둔다(없으면 조용히 넘어감)

    var id = opts.id || 'rcBtn';
    var old = document.getElementById(id);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var btn = document.createElement('button');
    btn.id = id;
    btn.className = opts.className || 'btn';
    btn.style.marginTop = '12px';
    btn.textContent = hasEndpoint() ? '🧑‍🏫 선생님께 결과 제출' : '🧑‍🏫 결과 제출';
    if (!hasEndpoint()) btn.style.opacity = '.65';

    btn.onclick = function () {
      if (!hasEndpoint()) {
        alert([
          '이 링크로는 제출이 되지 않아요.', '',
          '선생님이 나눠 준 제출용 링크(주소 뒤에 ?rc=... 가 붙은 링크)로',
          '들어와야 반·번호를 입력하고 결과를 보낼 수 있습니다.', '',
          '연습은 지금 이대로 계속 하셔도 됩니다.'
        ].join(NL));
        return;
      }
      var p = {};
      try { p = getPayload() || {}; } catch (e) { p = {}; }
      if (opts.mode && !p.mode) p.mode = opts.mode;
      if (opts.extra && !p.extra) p.extra = opts.extra;
      if (p.retry === undefined) p.retry = bumpTry(p.mode);
      if (p.tier === undefined && window.Rank && Rank.get) {
        try { p.tier = Rank.get().tier.full; } catch (e) {}
      }
      open(p);
    };

    if (anchor.after) anchor.after(btn);
    else anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    return btn;
  }

  function worksheetColumns(activity) {
    // Apps Script의 appendRow가 학생의 수식 예시를 실행하지 않도록 텍스트로 기록한다.
    function cell(value) {
      const text=String(value==null?'':value);
      return /^\s*=/.test(text) ? "'"+text : text;
    }
    const cols={'활동지 과목':cell(activity.course),'활동지 단원':cell(activity.unit),'활동지 장':cell(activity.title)};
    activity.fields.forEach(function (field,i) {
      cols['활동지 문항 '+(i+1)]=cell(field.label);
      cols['활동지 응답 '+(i+1)]=cell(field.value);
    });
    return cols;
  }

  function open(payload,parentDialog) {
    payload = payload || {};
    injectCss();
    loadRubric();   // attach 를 안 쓰고 open 을 직접 부르는 도구를 위해 여기서도 미리 읽는다

    var last = loadLast();

    var ov = document.createElement('div');
    ov.className = 'rc-ov';

    // 반: 고정(한 반용) 이면 읽기전용 표시, 아니면 드롭다운(한 학년용)
    var clsField;
    if (CFG.fixCls) {
      clsField = '<div class="rc-field"><label>반</label>' +
        '<input id="rc-cls" type="text" value="' + esc(CFG.fixCls) + '반" readonly ' +
        'data-cls="' + esc(CFG.fixCls) + '" style="background:#f1f5f9;font-weight:700"></div>';
    } else {
      var opts = CFG.classes.map(function (c) {
        var sel = (String(c) === String(last.cls)) ? ' selected' : '';
        return '<option value="' + esc(c) + '"' + sel + '>' + esc(c) + '반</option>';
      }).join('');
      clsField = '<div class="rc-field"><label>반</label><select id="rc-cls">' + opts + '</select></div>';
    }

    // 이름 입력(옵션)
    var nameField = CFG.askName ?
      '<div class="rc-field" style="margin-bottom:14px"><label>이름</label>' +
      '<input id="rc-name" type="text" placeholder="이름" value="' + (last.name ? esc(last.name) : '') + '"></div>' : '';

    // 학년/학과 입력(옵션)
    var gradeDeptFields = [];
    if (CFG.askGrade) gradeDeptFields.push(
      '<div class="rc-field"><label>학년</label>' +
      '<input id="rc-grade" type="text" placeholder="학년" value="' + (last.grade ? esc(last.grade) : '') + '"></div>');
    if (CFG.askDept) gradeDeptFields.push(
      '<div class="rc-field"><label>학과</label>' +
      '<input id="rc-dept" type="text" placeholder="학과" value="' + (last.dept ? esc(last.dept) : '') + '"></div>');
    var gradeDeptRow = gradeDeptFields.length ?
      '<div class="rc-row" style="margin-bottom:14px">' + gradeDeptFields.join('') + '</div>' : '';

    // 결과 요약 미리보기 (labels로 도구별 용어 변경 가능. 예: 정답 → 완료 개수)
    var LB = payload.labels || {};
    var parts = [];
    if (payload.score !== undefined) parts.push(esc(LB.score || '점수') + ' <b>' + esc(payload.score) + '</b>');
    if (payload.correct !== undefined && payload.total !== undefined)
      parts.push(esc(LB.correct || '정답') + ' <b>' + esc(payload.correct) + '/' + esc(payload.total) + '</b>');
    if (payload.durationSec !== undefined)
      parts.push('소요 <b>' + Math.round(payload.durationSec) + '초</b>');
    if(payload.worksheet)parts.push('활동지 · '+esc(payload.worksheet.title));
    var summary = parts.length ? '<div class="rc-summary">' + parts.join(' · ') + '</div>' : '';

    var memoField = '';

    /* 개인정보 수집·이용 동의 — 한 줄 체크박스, 자세한 내용은 눌러서 펼친다.
       한 번 동의하면 이 기기에서는 체크된 채로 뜬다(그래도 눈에는 보이게 둔다). */
    var agreed = false;
    try { agreed = localStorage.getItem(LS_AGREE) === '1'; } catch (e) {}
    var who = ['반', '번호'];
    if (CFG.askName) who.unshift('이름');
    if (CFG.askGrade) who.push('학년');
    if (CFG.askDept) who.push('학과');
    var agreeField =
      '<div class="rc-agree" id="rc-agree-box">' +
        '<label><input type="checkbox" id="rc-agree"' + (agreed ? ' checked' : '') + '>' +
        '<span>개인정보 수집·이용에 동의합니다 <span style="color:#dc2626">(필수)</span></span></label>' +
        '<details><summary>무엇을 모으나요?</summary><ul>' +
          '<li><b>항목</b> — ' + who.join('·') + (payload.worksheet?', 과목·단원·장, 활동지 문항과 내가 쓴 응답, 기기 종류':', 학습 결과(점수·틀린 문항·걸린 시간), 스스로 평가, 기기 종류') + '</li>' +
          '<li><b>목적</b> — 수업 중 학습 상태 확인과 평가·학교생활기록부 기록 참고</li>' +
          '<li><b>보관</b> — 담당 선생님의 구글 시트에만 저장, 해당 학년도가 끝나면 지웁니다</li>' +
          '<li><b>거부</b> — 동의하지 않아도 학습은 그대로 할 수 있어요. 결과 제출만 되지 않습니다</li>' +
        '</ul></details>' +
      '</div>';

    /* 자기평가 — 루브릭이 있으면 "스스로 보기" 한 줄이 뜬다(선택 사항).
       세특은 관찰 기록이라, 학생이 스스로 어떻게 봤는지가 교사의 관찰과 함께 남아야 쓸모가 있다. */
    var selfPick = '';
    var selfField = '<div id="rc-self-wrap"></div>';

    ov.innerHTML =
      '<div class="rc-card" role="dialog" aria-modal="true">' +
        '<h3>결과 제출</h3>' +
        '<p class="rc-sub">' + esc(CFG.tool) + '</p>' +
        summary +
        selfField +
        nameField +
        gradeDeptRow +
        '<div class="rc-row">' +
          clsField +
          '<div class="rc-field"><label>번호</label>' +
            '<input id="rc-num" type="number" inputmode="numeric" min="1" max="' + CFG.maxNum + '" ' +
            'placeholder="번호" value="' + (last.num ? esc(last.num) : '') + '"></div>' +
        '</div>' +
        memoField +
        agreeField +
        '<div class="rc-btns">' +
          '<button class="rc-btn rc-cancel" id="rc-cancel">취소</button>' +
          '<button class="rc-btn rc-ok" id="rc-ok">제출</button>' +
        '</div>' +
        '<div class="rc-msg" id="rc-msg"></div>' +
      '</div>';

    // 일부 도구는 open의 첫 인수만 전달한다. 장별 활동지가 열려 있으면 그 안에 제출창을 둔다.
    if (!parentDialog && payload.worksheet) parentDialog = document.querySelector('dialog#bp-sheet[open]');
    var overlayHost=parentDialog && parentDialog.matches('dialog[open]') ? parentDialog : document.body;
    overlayHost.appendChild(ov);

    var elNum = ov.querySelector('#rc-num');
    var elCls = ov.querySelector('#rc-cls');
    var elName = ov.querySelector('#rc-name');
    var elGrade = ov.querySelector('#rc-grade');
    var elDept = ov.querySelector('#rc-dept');
    var elMemo = ov.querySelector('#rc-memo');
    var elOk = ov.querySelector('#rc-ok');
    var elMsg = ov.querySelector('#rc-msg');
    ov.querySelector('#rc-agree').addEventListener('change', function () {
      ov.querySelector('#rc-agree-box').className = 'rc-agree';
      if (this.checked && /동의/.test(elMsg.textContent)) { elMsg.className = 'rc-msg'; elMsg.textContent = ''; }
    });
    if (elMemo) {
      var elCnt = ov.querySelector('#rc-cnt');
      elMemo.addEventListener('input', function () { if (elCnt) elCnt.textContent = elMemo.value.length; });
    }

    /* 루브릭이 늦게 로드돼도 창은 먼저 뜨므로, 준비되면 그때 자기평가 줄을 끼워 넣는다. */
    loadRubric().then(function (rb) {
      var J = payload.worksheet ? null : judge(rb, payload);
      var wrap = ov.querySelector('#rc-self-wrap');
      if (!J || !wrap) return;
      wrap.innerHTML =
        '<div class="rc-self"><b>스스로 보기</b> — ' + esc(J.names) + '<div class="rc-selfb">' +
        ['상', '중', '하'].map(function (lv) {
          return '<button type="button" data-lv="' + lv + '">' + lv + '</button>';
        }).join('') + '</div>' +
        '<input id="rc-selfnote" type="text" maxlength="60" placeholder="한 줄 기록 — 어려웠던 점·다음에 해 볼 것 (선택)">' +
        '</div>';
      wrap.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('button[data-lv]') : null;
        if (!b) return;
        selfPick = (selfPick === b.getAttribute('data-lv')) ? '' : b.getAttribute('data-lv');
        [].forEach.call(wrap.querySelectorAll('button[data-lv]'), function (x) {
          x.className = (x.getAttribute('data-lv') === selfPick) ? 'on' : '';
        });
      });
    });

    setTimeout(function () { (CFG.askName && elName ? elName : elNum).focus(); }, 50);

    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }

    ov.addEventListener('keydown',function(e){
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
    });
    ov.querySelector('#rc-cancel').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });

    elOk.addEventListener('click', function () {
      var cls = CFG.fixCls ? CFG.fixCls : elCls.value;
      var numV = (elNum.value || '').trim();
      var nameV = elName ? (elName.value || '').trim() : '';
      var gradeV = elGrade ? (elGrade.value || '').trim() : '';
      var deptV = elDept ? (elDept.value || '').trim() : '';
      var memoV = elMemo ? (elMemo.value || '').trim() : '';

      if (CFG.askName && !nameV) { elMsg.className = 'rc-msg err'; elMsg.textContent = '이름을 입력하세요.'; elName.focus(); return; }
      if (CFG.askGrade && !gradeV) { elMsg.className = 'rc-msg err'; elMsg.textContent = '학년을 입력하세요.'; elGrade.focus(); return; }
      if (CFG.askDept && !deptV) { elMsg.className = 'rc-msg err'; elMsg.textContent = '학과를 입력하세요.'; elDept.focus(); return; }
      if (!numV) { elMsg.className = 'rc-msg err'; elMsg.textContent = '번호를 입력하세요.'; elNum.focus(); return; }
      var elAgree = ov.querySelector('#rc-agree');
      if (elAgree && !elAgree.checked) {
        ov.querySelector('#rc-agree-box').className = 'rc-agree need';
        elMsg.className = 'rc-msg err'; elMsg.textContent = '개인정보 수집·이용에 동의해야 제출할 수 있어요.';
        return;
      }
      try { localStorage.setItem(LS_AGREE, '1'); } catch (e) {}
      if (!CFG.endpoint) { elMsg.className = 'rc-msg err'; elMsg.textContent = '설정 오류: endpoint가 없습니다.'; return; }

      elOk.disabled = true;
      elMsg.className = 'rc-msg';
      elMsg.textContent = '전송 중…';

      loadRubric().then(function (rb) {
        var J = payload.worksheet ? null : judge(rb, payload);   // 루브릭이 없거나 이 활동에 맞는 평가요소가 없으면 null

        var body = {
          tool: CFG.tool,
          cls: cls,
          num: numV,
          name: nameV,
          grade: gradeV,
          dept: deptV,
          mode: payload.mode,        // 어느 파트에서 제출했는지 (예: 선의 종류 — 오류 찾기)
          score: payload.score,
          correct: payload.correct,
          total: payload.total,
          wrong: payload.wrong,
          durationSec: payload.durationSec,
          retry: payload.retry,      // 같은 파트를 몇 번째 푸는지
          tier: payload.tier,        // 계급
          labels: payload.labels,   // 공통 열 이름 바꾸기(선택). 탭이 처음 만들어질 때만 반영
          // 루브릭 판정 — 없으면 빈 값이라 시트 열만 비어 있고 나머지는 그대로 동작한다
          code: J ? J.code : (rb && rb.code) || '',   // 구별 코드 (예: jedo.domyeon)
          criteria: J ? J.names : '',                 // 평가요소
          level: J ? J.level : '',                    // 성취수준 (상/중/하)
          evidence: J ? J.evidence : '',              // 수준 근거 (교사용, 숫자는 여기에만)
          observe: J ? J.observe : '',                // 관찰 포인트 (교사가 수업에서 확인할 것)
          self: selfPick,                             // 학생이 스스로 매긴 수준(선택)
          /* 학생이 직접 쓴 한 줄. 시트에 참고로만 남기고 세특 문장에는 넣지 않는다
             — 세특은 교사의 관찰·기록이어야 하기 때문이다. */
          selfNote: (function () {
            var el = ov.querySelector('#rc-selfnote');
            return el ? (el.value || '').trim().slice(0, 60) : '';
          })(),
          selfGap: (J && selfPick) ? selfGap(selfPick, J.level) : '',
          retryNote: retryNote(payload.retry),        // 첫 시도 / 재도전 2회 / 반복 연습 n회(3회~)
          cols: payload.worksheet ? worksheetColumns(payload.worksheet) : (J ? J.cols : null),                    // 도구별 [평가] 열 → 수준
          // 생기부(세특) 작성용 — 학생 입력 없이 활동·성취·태도로 자동 생성
          keywords: payload.worksheet ? '' : (J ? rubricKeywords(rb, J, payload) : autoKeywords(payload)),
          draft: payload.worksheet ? '' : (J ? rubricDraft(rb, J, payload) : autoDraft(payload)),
          ua: navigator.userAgent,
          secret: CFG.secret
        };

        // Content-Type을 text/plain으로 보내 CORS preflight를 피함 (Apps Script 표준 패턴)
        return fetch(CFG.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(body)
        });
      })
        .then(function (r) {
          if(!payload.worksheet)return r.json().catch(function(){return {ok:true};});
          if(!r.ok)throw new Error('수집 서버 응답 '+r.status);
          return r.json().catch(function(){throw new Error('시트 저장 확인을 받지 못했습니다.');});
        })
        .then(function (res) {
          if (res && res.ok === false) throw new Error(res.error || '서버 오류');
          if (payload.worksheet && (!res || res.ok !== true))throw new Error('시트에 저장됐는지 확인해 주세요.');
          saveLast({ cls: cls, num: numV, name: nameV, grade: gradeV, dept: deptV });
          elMsg.className = 'rc-msg ok';
          elMsg.textContent = '✔ 제출 완료!';
          if(payload.worksheet && typeof payload.onSubmitted==='function')payload.onSubmitted();
          setTimeout(close, 1200);
        })
        .catch(function (err) {
          elOk.disabled = false;
          elMsg.className = 'rc-msg err';
          elMsg.textContent = '전송 실패: ' + err.message + ' (다시 시도)';
        });
    });
  }

  /* ── 평가 기준 보기 (화면 왼쪽 아래 구석 배지) ────────────────
     루브릭이 있는 도구에만 저절로 생긴다. 학생도 "무엇을 평가하는지" 미리 볼 수 있어야
     하므로 평가요소와 상·중·하 문구는 그대로 보여 준다.
     관찰 포인트·성취기준 코드·점수 경계는 교사용이라 주소에 ?teacher=1 이 있을 때만 나온다.
     자리: 왼쪽 아래(뒤로 버튼·기록 초기화 위로 쌓임) — 오른쪽 아래는 수업모드·소리·계급이 쓴다. */
  function isTeacher() {
    return (qp('teacher') || '') === '1';
  }

  function rubricCss() {
    if (document.getElementById('rb-css')) return;
    var st = document.createElement('style');
    st.id = 'rb-css';
    st.textContent = '' +
      '#rb-btn{position:fixed;left:12px;bottom:12px;z-index:2147483000;' +
        'font:600 13px/1 system-ui,"Malgun Gothic",sans-serif;padding:9px 12px;border-radius:999px;' +
        'border:1px solid #cbd5e1;background:#fff;color:#0f172a;cursor:pointer;' +
        'box-shadow:0 4px 14px rgba(0,0,0,.18)}' +
      '#rb-btn:hover{background:#f1f5f9}' +
      /* 아이콘만 남긴다 — 글자까지 있으면(110px) 본문 단추를 덮어 못 누르는 자리가 생긴다.
         이름은 title·aria-label 로 남아 마우스를 올리면 보이고 읽기 프로그램도 읽는다. */
      '#rb-btn{padding:9px 11px;font-size:0}' +
      '#rb-btn::before{content:"📋";font-size:15px}' +
      '.rb-card{background:#fff;color:#0f172a;width:100%;max-width:560px;max-height:80vh;overflow:auto;' +
        'border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.3);padding:22px;box-sizing:border-box}' +
      '.rb-card h3{margin:0 0 2px;font-size:19px}' +
      '.rb-sub{margin:0 0 14px;font-size:12.5px;color:#64748b;line-height:1.5}' +
      '.rb-c{border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;margin-bottom:10px}' +
      '.rb-c b{font-size:14.5px}' +
      '.rb-code{font-size:11.5px;color:#64748b;margin-left:6px}' +
      '.rb-l{display:flex;gap:8px;margin-top:8px;font-size:13px;line-height:1.55}' +
      '.rb-tag{flex:none;width:22px;height:22px;border-radius:6px;display:flex;align-items:center;' +
        'justify-content:center;font-size:12px;font-weight:800;color:#fff}' +
      '.rb-t1{background:#2563eb}.rb-t2{background:#0ea5e9}.rb-t3{background:#94a3b8}' +
      '.rb-obs{margin-top:6px;font-size:12px;color:#b45309;background:#fffbeb;' +
        'border-radius:8px;padding:6px 8px}' +
      '.rb-close{margin-top:6px;width:100%;padding:11px;border:0;border-radius:10px;' +
        'background:#e2e8f0;color:#334155;font-size:14px;font-weight:700;cursor:pointer}';
    document.head.appendChild(st);
  }

  /* 왼쪽 아래에 이미 있는 버튼들(뒤로·기록 초기화) 위로 올라간다.
     다른 위젯이 늦게 붙으므로 load·resize·잠시 뒤에 다시 잰다. */
  function stackRb(btn) {
    var top = window.innerHeight, sels = ['#bb-btn', '.tr-btn'];
    for (var i = 0; i < sels.length; i++) {
      var e = document.querySelector(sels[i]);
      if (!e) continue;
      var r = e.getBoundingClientRect();
      if (r.height && r.top < top) top = r.top;
    }
    btn.style.bottom = (top < window.innerHeight ? (window.innerHeight - top + 8) : 12) + 'px';
  }

  function rubricPanel(rb) {
    rubricCss();
    var teacher = isTeacher();
    var ov = document.createElement('div');
    ov.className = 'rc-ov';
    var h = '<div class="rb-card" role="dialog" aria-modal="true">' +
      '<h3>📋 평가 기준</h3>' +
      '<p class="rb-sub">' + esc(rb.tool || CFG.tool) +
        (rb.subject ? ' · ' + esc(rb.subject) : '') +
        (teacher && rb.source ? '<br>' + esc(rb.source) : '') +
        '<br>무엇을 평가하는지 미리 보고 스스로 확인해 보세요.</p>';
    (rb.criteria || []).forEach(function (c) {
      h += '<div class="rb-c"><b>' + esc(c.name) + '</b>' +
           (teacher && c.standard ? '<span class="rb-code">' + esc(c.standard) + '</span>' : '');
      (c.levels || []).forEach(function (L, i) {
        h += '<div class="rb-l"><span class="rb-tag rb-t' + (i + 1) + '">' + esc(L.level) + '</span>' +
             '<span>' + esc(L.phrase || '') +
             (teacher && Number(L.min) > 0 ? ' <span class="rb-code">' + esc(L.min) + '% 이상</span>' : '') +
             '</span></div>';
        /* 관찰 포인트는 교사용. 수준별로 있으면 그것을, 없으면 평가요소의 것을 한 번만 보여 준다. */
        var ob = L.observe || (i === 0 ? c.observe : '');
        if (teacher && ob) h += '<div class="rb-obs">👀 ' + esc(ob) + '</div>';
      });
      h += '</div>';
    });
    h += '<button class="rb-close" id="rb-close">닫기</button></div>';
    ov.innerHTML = h;
    document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    ov.querySelector('#rb-close').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  function mountRubricBadge() {
    loadRubric().then(function (rb) {
      if (!rb || !rb.criteria || !rb.criteria.length) return;   // 루브릭 없는 도구엔 안 생긴다
      if (document.getElementById('rb-btn')) return;
      rubricCss();
      injectCss();
      var btn = document.createElement('button');
      btn.id = 'rb-btn';
      btn.type = 'button';
      btn.textContent = '📋 평가 기준';
      btn.setAttribute('aria-label', '평가 기준');   /* 좁은 화면에서 글자를 숨겨도 읽히도록 */
      btn.title = '평가 기준';
      btn.addEventListener('click', function () { rubricPanel(rb); });
      document.body.appendChild(btn);
      stackRb(btn);
      window.addEventListener('resize', function () { stackRb(btn); });
      setTimeout(function () { stackRb(btn); }, 800);   // 늦게 붙는 위젯을 다시 잰다
      setTimeout(function () { stackRb(btn); }, 2500);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountRubricBadge);
  } else {
    mountRubricBadge();
  }

  /* ── 검증용 미리보기 (제출하지 않고 결과만 본다) ──────────────
     콘솔에서:  ResultCollector.__preview({mode:'종합시험', correct:9, total:10, retry:2})
     → 평가요소·수준·시트에 들어갈 열·세특 문장을 그대로 보여 준다.
     루브릭을 새로 쓴 뒤 상·중·하 세 경우를 이걸로 확인한다(WORKPLAN-루브릭.md 7장). */
  function preview(payload) {
    payload = payload || {};
    return loadRubric().then(function (rb) {
      var J = payload.worksheet ? null : judge(rb, payload);
      var r = {
        루브릭: rb ? (rb.code || '(code 없음)') + ' / ' + (rb.tool || '') : '없음 (공용 문장 사용)',
        평가요소: J ? J.names : '(해당 없음)',
        성취수준: J ? J.level : '',
        수준근거: J ? J.evidence : '',
        관찰포인트: J ? J.observe : '',
        시트열: J ? J.cols : {},
        키워드: J ? rubricKeywords(rb, J, payload) : autoKeywords(payload),
        세특문장: J ? rubricDraft(rb, J, payload) : autoDraft(payload)
      };
      try { console.log(r); } catch (e) {}
      return r;
    });
  }

  window.ResultCollector = {
    supportsWorksheet: true, open: open, attach: attach, hasEndpoint: hasEndpoint, bumpTry: bumpTry, config: CFG,
    __preview: preview, __rubric: loadRubric
  };
})();
