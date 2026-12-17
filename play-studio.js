/* 수업 게임 전용. 허브에 등록된 경로에서만 표시하고 원래 게임의 채점과 진행은 그대로 둔다. */
(function(){
'use strict';
const id=new URLSearchParams(location.search).get('hubPlay');
if(!id||document.getElementById('lesson-game-strip'))return;
const dir=location.pathname.split('/')[1];
const catalog={"smart-factory-master": ["스마트공장", 0, [["OSI 7계층 쌓기", ""], ["센서 골라 쓰기", ""], ["PLC 래더 참거짓", ""], ["약어 카드 뒤집기", ""]]], "automation-practical-exam": ["자동화설비 도면", 0, [["도면 해독 퀴즈", ""], ["투상도와 입체 짝짓기", ""], ["모델링 치수 찾기", ""]]], "sequence-plc-master": ["시퀀스·PLC", 0, [["제어반 배선", ""], ["회로 실습", ""], ["자기유지·정역", ""], ["래더·PLC", ""], ["주회로 배선", ""], ["PLC 기본", ""], ["XG5000 래더", ""], ["응용 회로 도전", ""], ["응용 명령·데이터", ""]]], "digital-logic-master": ["디지털 논리 회로", 0, [["진리표 채우기", ""], ["회로 조립", ""], ["카노맵 묶기", ""], ["2진 변환 속도전", ""], ["숨은 게이트 실험", ""]]], "sequence-master": ["시퀀스 제어", 0, [["기호 판별", ""], ["타임차트 예측", ""], ["고장 찾기", ""], ["회로 시뮬레이터", "sim.html"], ["손을 떼면 어떻게 될까?", "sim.html?c=2#predict"]]], "semicon-maintenance-master": ["반도체 필기", 0, [["8대 공정 라인 세우기", ""], ["설비 이상 진단실", ""], ["설비 계산소", ""]]], "semicon-practical-master": ["반도체 실기", 0, [["도면 치수 읽기", ""], ["동작 시뮬레이터", ""], ["동작 순서 맞추기", ""], ["실격조건 O·X", ""], ["실기 점검 20문항", ""]]], "electronic-circuit-master": ["전자 회로", 0, [["소자 기호 판별", ""], ["파형 맞히기", ""], ["회로 계산 속도전", ""], ["갈래 나누기", ""]]], "jeonja-gigye-master": ["전자기계", 0, [["짝 맞추기", ""], ["스피드 퀴즈", ""], ["신호 사슬", ""]]], "pneumatic-master": ["공압", 0, [["기호 맞히기", ""], ["회로 실습", ""]]], "automation-plc-exam": ["PLC 공개문제", 0, [["모둠 대결", ""], ["멈춘 공정 탐정", "detective.html"], ["공개문제 뽑기", ""]]], "block-view-matching": ["정투상 블록", 1, [["정투상도 매칭", ""]]], "heat-treatment-master": ["열처리", 1, [["냉각·경도 퀴즈", ""], ["조직 퀴즈", ""], ["강종 짝맞추기", ""], ["불꽃시험 퀴즈", ""], ["실기 공개문제 퀴즈", ""]]], "cnc-master": ["CNC 가공", 1, [["코드 맞히기", ""], ["절삭조건 계산", ""], ["프로그램 조립", ""]]], "metal-materials-master": ["금속재료시험", 1, [["불꽃 판별", ""], ["조직 판별", ""], ["계산 훈련", ""], ["개념 매칭", ""]]], "manual-assembly-master": ["기계수동조립", 1, [["공구 고르기", ""], ["조립 순서", ""], ["눈금 읽기", ""], ["기호 고르기", ""]]], "welding-master": ["용접", 1, [["불꽃 조절", ""], ["자세 맞히기", ""], ["회로 잇기", ""], ["용접봉 해독", ""]]], "machining-master": ["기계공작법", 1, [["절삭 계산 도장깨기", ""], ["칩·마모 판별", ""], ["연삭 숫돌 표시 읽기", ""], ["가공↔기계 잇기", ""]]], "autocad-master": ["오토캐드", 1, [["단축키 러시", ""], ["명령 순서 맞추기", ""], ["도면층 상황 판단", ""], ["명령행 시뮬레이터", "sim.html"]]], "basic-construction-master": ["기본 작도", 1, [["컴퍼스 놓기", ""], ["다음 단계", ""], ["무슨 작도", ""], ["60초 러시", ""], ["서바이벌", ""], ["10문제 스피드런", ""]]], "material-symbol-master": ["재료 기호", 1, [["기호 조립", ""], ["기호 해독", ""], ["부품란 읽기", ""], ["60초 러시", ""], ["서바이벌", ""], ["10문제 스피드런", ""]]], "weld-symbol-master": ["용접 기호", 1, [["어느 쪽", ""], ["기호 이름", ""], ["치수 읽기", ""], ["60초 러시", ""], ["서바이벌", ""], ["10문제 스피드런", ""]]], "three-view-trainer": ["삼면도 훈련", 1, [["도면 → 입체", ""], ["입체 → 투상도", ""], ["각법 구분", ""]]], "section-view-explorer": ["단면도 탐구", 1, [["매칭", ""], ["탐정", ""], ["단면 종류", ""]]], "jeongaedo-master": ["전개도", 1, [["접으면 만날 두 변", ""], ["전개도법", ""], ["전개도 → 입체", ""]]], "teuksu-tusang-master": ["특수 투상", 1, [["투상법 판별", ""], ["소실점 개수", ""]]], "tusang-master": ["투상법", 1, [["투상법 종류", ""], ["3면도 배치", ""], ["입체 → 투상", ""]]], "danmyeon-master": ["단면도", 1, [["단면도 종류", ""], ["해칭·절단선", ""], ["단면하지 않는 부품", ""]]], "domyeon-master": ["기초제도", 1, [["용지 고르기", ""], ["척도 계산", ""], ["양식·표제란", ""], ["선 식별", ""], ["오류 찾기", ""], ["짝 맞추기", ""], ["빈칸", ""], ["기호 해독", ""], ["계측 도크", ""], ["정밀 계산", ""], ["품질 검사", ""], ["부품 창고", ""], ["부품 감별", ""], ["고장 진단", ""], ["실전 종합", ""]]], "cad-3d-master": ["CAD·3D 설계", 1, [["좌표 입력", ""], ["명령어 찾기", ""], ["레이어 배정", ""], ["피처 고르기", ""]]], "machine-element-master": ["기계요소", 1, [["기어비", ""], ["그림 이름 맞히기", ""], ["규격 읽기", ""]]], "3dprinter-master": ["3D 프린터", 1, [["짝 맞추기", ""]]], "aircraft-airframe-master": ["항공기 기체정비", 2, [["파이프 배관 길이 계산", ""], ["마이크로미터 눈금 읽기", ""], ["버니어 캘리퍼스 눈금 읽기", ""], ["명칭 잇기", ""]]], "hvac-master": ["공기조화설비", 2, [["짝맞추기", "game.html"], ["분류하기", "game.html"], ["순서맞추기", "game.html"]]], "gongjo-master": ["공조 자동제어", 2, [["회로 이름 맞히기", ""], ["냉동 사이클 순서", ""], ["부품 역할 맞히기", ""], ["계통도 위치 찾기", ""], ["안전 OX", ""]]], "drone-master": ["드론 제작", 2, [["픽스호크 조립", "build-sim-pixhawk.html"], ["아두이노 나노 조립", "build-sim-arduino.html"], ["임무장치 제작", "build-mission-device.html"], ["종류 분류 · 기체 카드", "01-drone-overview.html"], ["네 가지 힘 · 직접 조종 · 축 매칭", "02-flight-principle.html"], ["무게 등급 · 준수사항 판단", "04-drone-law.html"], ["센서 매칭 · 검사 분류 · 안전 판단", "05-battery-sensor-check.html"], ["신고번호 · 공역 등급과 분류", "06-registration-airspace.html"], ["기체 조립 게임", "03-drone-structure.html"], ["센서 게임", "03-drone-structure.html"]]], "gas-craftsman-master": ["가스기능사", 2, [["가스 성질 분류", ""], ["폭발범위 막대 맞히기", ""], ["용기 도색 짝 맞추기", ""]]], "cheolgyoan-master": ["철도교통안전", 2, [["OX 스피드", "law.html"], ["랠리", "law.html"], ["OX 스피드", "mgmt.html"], ["랠리", "mgmt.html"], ["OX 스피드", "raileng.html"], ["랠리", "raileng.html"], ["계산", "raileng.html"], ["OX 스피드", "elective.html"], ["랠리", "elective.html"], ["차량 미션 도전", "vehicle-lab.html"], ["환승 설계실", "timetable.html"], ["복습 카드", "review-cards.html"]]], "comhwal": ["컴활 1급", 3, [["개념 카드", ""], ["스피드 퀴즈", ""], ["OX 퀴즈", ""], ["용어 매칭", ""]]], "comhwal2": ["컴활 2급", 3, [["개념 카드", ""], ["스피드 퀴즈", ""], ["OX 퀴즈", ""], ["용어 매칭", ""]]], "ai-literacy-master": ["AI 활용", 3, [["RCIF 분해기", ""], ["확인 먼저", ""], ["받아들일까, 버릴까", ""]]], "ncs-master": ["NCS 직업기초", 3, [["대우 만들기", ""], ["삼단논법 결론", ""], ["참거짓 추리", ""], ["조건 배열", ""], ["전략·유형 분류", ""], ["실전 복합", ""], ["실전 5지선다", ""], ["비율·백분율", ""], ["거속시·농도·일률", ""], ["경우의 수·확률", ""], ["자료해석", ""], ["통계", ""], ["실전 복합", ""], ["실전 5지선다", ""], ["어휘", ""], ["맞춤법", ""], ["높임법", ""], ["독해", ""], ["문서", ""], ["실전 복합", ""], ["실전 5지선다", ""], ["자기개발 개념", ""], ["조하리의 창", ""], ["SMART 목표", ""], ["경력개발", ""], ["실전 5지선다", ""], ["4대 자원 분류", ""], ["시간관리 매트릭스", ""], ["직접비·간접비", ""], ["자원관리 과정·원칙", ""], ["실전 5지선다", ""], ["대인관계 개념", ""], ["리더 vs 관리자", ""], ["갈등해결", ""], ["협상·고객서비스", ""], ["실전 5지선다", ""], ["자료·정보·지식", ""], ["5W2H", ""], ["엑셀 함수", ""], ["보안·개인정보", ""], ["실전 5지선다", ""], ["기술 개념", ""], ["벤치마킹", ""], ["매뉴얼·기술선택", ""], ["산업재산권", ""], ["실전 5지선다", ""], ["조직 유형", ""], ["경영전략", ""], ["부서-업무 매칭", ""], ["업무·국제감각", ""], ["실전 5지선다", ""], ["윤리 구분", ""], ["덕목 알기", ""], ["직장 예절", ""], ["윤리적 판단", ""], ["실전 5지선다", ""]]], "social-life-tools": ["사회생활", 3, [["직장 매너 게임", "?tool=24"], ["현장 안전 게임", "?tool=26"], ["다크패턴 헌터", "?tool=6"], ["내가 중앙은행 총재", "?tool=2"], ["보이스피싱 신호 찾기", "?tool=11"], ["근로계약서 독소조항 찾기", "?tool=23"], ["채용공고 빨간불", "?tool=25"], ["군 봉급 진급 릴레이", "?tool=27"], ["작업중지권 판단", "?tool=18"], ["하이퍼인플레이션 체험", "?tool=1"], ["신용점수 시뮬레이터", "?tool=22"]]], "baby-coloring": ["색칠놀이", 3, [["짝 맞추기", "match.html"], ["그림자 찾기", "shadow.html"]]], "pinball-picker": ["교실 놀이", 3, [["구슬 낙하 뽑기", ""]]]};
const course=catalog[dir];
if(!course||!/^p[1-9]\d{0,2}$/.test(id))return;
const item=course[2][Number(id.slice(1))-1];
if(!item)return;
const expected=new URL('/'+dir+'/'+item[1],location.origin);
if(expected.pathname!==location.pathname||expected.searchParams.get('tool')!==new URLSearchParams(location.search).get('tool'))return;
const root=document.documentElement;
const css=document.createElement('link');
css.rel='stylesheet';css.href='/links/play-studio.css?v=1217b';document.head.append(css);
const picture=document.createElement('script');
picture.src='/links-master/game-art.js?v=1217c';
const banner=document.createElement('div');
banner.id='lesson-game-strip';
const text=document.createElement('span'),title=document.createElement('strong'),area=document.createElement('small');
area.textContent=course[0];title.textContent=item[0];text.append(area,title);
const tools=document.createElement('button');
tools.type='button';tools.textContent='도구';tools.title='소리·수업 도구 표시';tools.setAttribute('aria-pressed','false');
tools.addEventListener('click',()=>{
 const open=root.toggleAttribute('data-play-extras');
 tools.textContent=open?'접기':'도구';tools.setAttribute('aria-pressed',String(open));
});
banner.append(text,tools);
picture.onload=()=>{
 const img=window.lessonPicture?.(dir,id);
 if(img)banner.insertAdjacentHTML('afterbegin',img);
};
document.head.append(picture);
function light(doc){
 const col=doc.defaultView.getComputedStyle(doc.body).color.match(/[0-9.]+/g);
 return col&&(+col[0]*.3 + +col[1]*.6 + +col[2]*.1)<155;
}
function mount(){
 if(!document.body)return;
 if(dir!=='semicon-maintenance-master'&&[...document.querySelectorAll('input[type=password],#lockPw')].some(el=>el.getClientRects().length)){
   setTimeout(mount,750);return;
 }
 root.setAttribute('data-play-tone',course[1]);
 root.dataset.playCourse=dir;
 // 과목 자체 메뉴에서 다른 게임을 고른 경우 이전 게임 이름을 남기지 않는다.
 document.addEventListener('click',e=>{
   if(!e.isTrusted||!e.target.closest('.gcard,.gamecard,.gbox,.mode-card,.dept-card,.tab,button[data-v],button[data-ch],button[data-view],button[data-game],button[data-g],button.acard,button.tile,.mode,.ar-mode,.hcard,.gm,.mcard,button[data-t]'))return;
   if(e.target.closest('#lesson-game-strip'))return;
   title.textContent=course[0];area.textContent='수업 게임';
   banner.querySelector('svg')?.remove();
 },true);
 root.toggleAttribute('data-play-light',light(document));
 if(dir==='social-life-tools'){
  const frame=document.getElementById('frame');
  function applyFrame(){
   const doc=frame?.contentDocument;
   if(!doc?.body||doc.querySelector('link[data-game-theme]'))return;
   const copy=css.cloneNode();copy.dataset.gameTheme='';
   doc.head.append(copy);doc.documentElement.dataset.playTone=course[1];
   doc.documentElement.toggleAttribute('data-play-light',light(doc));
   doc.body.prepend(banner);tools.hidden=true;
  }
  frame?.addEventListener('load',applyFrame);applyFrame();return;
 }
 document.body.prepend(banner);
 tools.hidden=!document.querySelector('[data-mission-entry],#bb-btn,#ck-btn,#rb-btn,#rk-badge,.tr-btn,#fxSnd,.lnav,#weeklyPapers');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
else mount();
})();