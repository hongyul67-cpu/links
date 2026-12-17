/* 허브와 과목에서 함께 쓰는 게임 목록. 공개 메뉴 이름과 경로만 보관한다. */
(function(){
'use strict';
const subjects=[
  {
    "repo": "smart-factory-master",
    "name": "스마트공장",
    "band": 0,
    "alias": "투명 용기 무게 센서",
    "games": [
      {
        "name": "OSI 7계층 쌓기",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "button.gbox|OSI 7계층 쌓기"
        ]
      },
      {
        "name": "센서 골라 쓰기",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "button.gbox|센서 골라 쓰기"
        ]
      },
      {
        "name": "PLC 래더 참거짓",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "button.gbox|PLC 래더 참거짓"
        ]
      },
      {
        "name": "약어 카드 뒤집기",
        "id": "p4",
        "steps": [
          "[data-view=game]",
          "button.gbox|약어 카드 뒤집기"
        ]
      }
    ]
  },
  {
    "repo": "automation-practical-exam",
    "name": "자동화설비 도면",
    "band": 0,
    "alias": "실기 도면해독",
    "games": [
      {
        "name": "도면 해독 퀴즈",
        "id": "p1",
        "steps": [
          "button.card|도면 해독 퀴즈"
        ]
      },
      {
        "name": "투상도와 입체 짝짓기",
        "id": "p2",
        "steps": [
          "button.card|투상도"
        ]
      },
      {
        "name": "모델링 치수 찾기",
        "id": "p3",
        "steps": [
          "button.card|모델링 치수 찾기"
        ]
      }
    ]
  },
  {
    "repo": "sequence-plc-master",
    "name": "시퀀스·PLC",
    "band": 0,
    "alias": "자동화 병렬 직렬",
    "games": [
      {
        "name": "제어반 배선",
        "id": "p1",
        "steps": [
          "div.mode-card|단계 1"
        ],
        "hint": "자동화 공장 가동 · 1단계"
      },
      {
        "name": "회로 실습",
        "id": "p2",
        "steps": [
          "div.mode-card|단계 2"
        ],
        "hint": "자동화 공장 가동 · 2단계"
      },
      {
        "name": "자기유지·정역",
        "id": "p3",
        "steps": [
          "div.mode-card|단계 3"
        ],
        "hint": "자동화 공장 가동 · 3단계"
      },
      {
        "name": "래더·PLC",
        "id": "p4",
        "steps": [
          "div.mode-card|단계 4"
        ],
        "hint": "자동화 공장 가동 · 4단계"
      },
      {
        "name": "주회로 배선",
        "id": "p5",
        "steps": [
          "div.mode-card|단계 5"
        ],
        "hint": "자동화 공장 가동 · 5단계"
      },
      {
        "name": "PLC 기본",
        "id": "p6",
        "steps": [
          "div.mode-card|단계 6"
        ],
        "hint": "자동화 공장 가동 · 6단계"
      },
      {
        "name": "XG5000 래더",
        "id": "p7",
        "steps": [
          "div.mode-card|단계 7"
        ],
        "hint": "자동화 공장 가동 · 7단계"
      },
      {
        "name": "응용 회로 도전",
        "id": "p8",
        "steps": [
          "div.mode-card|단계 8"
        ],
        "hint": "자동화 공장 가동 · 8단계"
      },
      {
        "name": "응용 명령·데이터",
        "id": "p9",
        "steps": [
          "div.mode-card|단계 9"
        ],
        "hint": "자동화 공장 가동 · 9단계"
      }
    ]
  },
  {
    "repo": "digital-logic-master",
    "name": "디지털 논리 회로",
    "band": 0,
    "alias": "전기 반전",
    "games": [
      {
        "name": "진리표 채우기",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "button.gcard|진리표 채우기"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "회로 조립",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "button.gcard|회로 조립"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "카노맵 묶기",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "button.gcard|카노맵 묶기"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "2진 변환 속도전",
        "id": "p4",
        "steps": [
          "[data-view=game]",
          "button.gcard|2진 변환 속도전"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "숨은 게이트 실험",
        "id": "p5",
        "steps": [
          "[data-view=game]",
          "button.gcard|숨은 게이트 실험"
        ],
        "hint": "수업 코드 입력 후 시작"
      }
    ]
  },
  {
    "repo": "sequence-master",
    "name": "시퀀스 제어",
    "band": 0,
    "alias": "버튼 기억 자기유지",
    "games": [
      {
        "name": "기호 판별",
        "id": "p1",
        "steps": [
          "button.hcard|3게임",
          "button.hcard|기호 판별"
        ]
      },
      {
        "name": "타임차트 예측",
        "id": "p2",
        "steps": [
          "button.hcard|3게임",
          "button.hcard|타임차트 예측"
        ]
      },
      {
        "name": "고장 찾기",
        "id": "p3",
        "steps": [
          "button.hcard|3게임",
          "button.hcard|고장 찾기"
        ]
      },
      {
        "name": "회로 시뮬레이터",
        "id": "p4",
        "steps": [],
        "route": "sim.html",
        "hint": "미션·고장 찾기"
      },
      {
        "name": "손을 떼면 어떻게 될까?",
        "id": "p5",
        "steps": [],
        "route": "sim.html?c=2#predict",
        "hint": "자기 유지 예측"
      }
    ]
  },
  {
    "repo": "semicon-maintenance-master",
    "name": "반도체 필기",
    "band": 0,
    "alias": "반도체설비보전기능사",
    "games": [
      {
        "name": "8대 공정 라인 세우기",
        "id": "p1",
        "steps": [
          "button[data-ch=g1]"
        ]
      },
      {
        "name": "설비 이상 진단실",
        "id": "p2",
        "steps": [
          "button[data-ch=g2]"
        ]
      },
      {
        "name": "설비 계산소",
        "id": "p3",
        "steps": [
          "button[data-ch=g3]"
        ]
      }
    ]
  },
  {
    "repo": "semicon-practical-master",
    "name": "반도체 실기",
    "band": 0,
    "alias": "반도체설비보전기능사 구멍",
    "games": [
      {
        "name": "도면 치수 읽기",
        "id": "p1",
        "steps": [
          "button.big|도면 치수 읽기"
        ]
      },
      {
        "name": "동작 시뮬레이터",
        "id": "p2",
        "steps": [
          "button.big|동작 시뮬레이터"
        ]
      },
      {
        "name": "동작 순서 맞추기",
        "id": "p3",
        "steps": [
          "button.big|동작 순서 맞추기"
        ]
      },
      {
        "name": "실격조건 O·X",
        "id": "p4",
        "steps": [
          "button.big|실격조건 O·X"
        ]
      },
      {
        "name": "실기 점검 20문항",
        "id": "p5",
        "steps": [
          "button.big|실기 점검 20문항"
        ]
      }
    ]
  },
  {
    "repo": "electronic-circuit-master",
    "name": "전자 회로",
    "band": 0,
    "alias": "전기 주기 진폭",
    "games": [
      {
        "name": "소자 기호 판별",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "button.gcard|소자 기호 판별"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "파형 맞히기",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "button.gcard|파형 맞히기"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "회로 계산 속도전",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "button.gcard|회로 계산 속도전"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "갈래 나누기",
        "id": "p4",
        "steps": [
          "[data-view=game]",
          "button.gcard|갈래 나누기"
        ],
        "hint": "수업 코드 입력 후 시작"
      }
    ]
  },
  {
    "repo": "jeonja-gigye-master",
    "name": "전자기계",
    "band": 0,
    "alias": "",
    "games": [
      {
        "name": "짝 맞추기",
        "id": "p1",
        "steps": [
          "[data-go=sheet]"
        ]
      },
      {
        "name": "스피드 퀴즈",
        "id": "p2",
        "steps": [
          "[data-go=speed]"
        ]
      },
      {
        "name": "신호 사슬",
        "id": "p3",
        "steps": [
          "[data-go=chain]"
        ]
      }
    ]
  },
  {
    "repo": "pneumatic-master",
    "name": "공압",
    "band": 0,
    "alias": "",
    "games": [
      {
        "name": "기호 맞히기",
        "id": "p1",
        "steps": [
          "[data-view=symgame]"
        ]
      },
      {
        "name": "회로 실습",
        "id": "p2",
        "steps": [
          "[data-view=circuit]"
        ]
      }
    ]
  },
  {
    "repo": "automation-plc-exam",
    "name": "PLC 공개문제",
    "band": 0,
    "alias": "",
    "games": [
      {
        "name": "모둠 대결",
        "id": "p1",
        "steps": [
          "button.btn|실습 수업 도구",
          "[data-t=quiz]"
        ]
      },
      {
        "name": "멈춘 공정 탐정",
        "id": "p2",
        "steps": [],
        "route": "detective.html"
      },
      {
        "name": "공개문제 뽑기",
        "id": "p3",
        "steps": [
          "button.btn|실습 수업 도구",
          "[data-t=pick]"
        ]
      }
    ]
  },
  {
    "repo": "block-view-matching",
    "name": "정투상 블록",
    "band": 1,
    "alias": "투상도 정투상도 제도",
    "games": [
      {
        "name": "정투상도 매칭",
        "id": "p1",
        "steps": [],
        "hint": "난이도 선택"
      }
    ]
  },
  {
    "repo": "heat-treatment-master",
    "name": "열처리",
    "band": 1,
    "alias": "금속 강종",
    "games": [
      {
        "name": "냉각·경도 퀴즈",
        "id": "p1",
        "steps": [
          "button.menu|훈련 게임",
          "button.menu|냉각·경도 퀴즈"
        ]
      },
      {
        "name": "조직 퀴즈",
        "id": "p2",
        "steps": [
          "button.menu|훈련 게임",
          "button.menu|조직 퀴즈"
        ]
      },
      {
        "name": "강종 짝맞추기",
        "id": "p3",
        "steps": [
          "button.menu|훈련 게임",
          "button.menu|강종 짝맞추기"
        ]
      },
      {
        "name": "불꽃시험 퀴즈",
        "id": "p4",
        "steps": [
          "button.menu|훈련 게임",
          "button.menu|불꽃시험 퀴즈"
        ]
      },
      {
        "name": "실기 공개문제 퀴즈",
        "id": "p5",
        "steps": [
          "button.menu|훈련 게임",
          "button.menu|실기 공개문제 퀴즈"
        ]
      }
    ]
  },
  {
    "repo": "cnc-master",
    "name": "CNC 가공",
    "band": 1,
    "alias": "컴퓨터응용가공 수치제어",
    "games": [
      {
        "name": "코드 맞히기",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          ".gamecard|코드 맞히기"
        ]
      },
      {
        "name": "절삭조건 계산",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          ".gamecard|절삭조건 계산"
        ]
      },
      {
        "name": "프로그램 조립",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          ".gamecard|프로그램 조립"
        ]
      }
    ]
  },
  {
    "repo": "metal-materials-master",
    "name": "금속재료시험",
    "band": 1,
    "alias": "무늬 경도",
    "games": [
      {
        "name": "불꽃 판별",
        "id": "p1",
        "steps": [
          "button[data-go=games]",
          "[data-game=spark]"
        ]
      },
      {
        "name": "조직 판별",
        "id": "p2",
        "steps": [
          "button[data-go=games]",
          "[data-game=struct]"
        ]
      },
      {
        "name": "계산 훈련",
        "id": "p3",
        "steps": [
          "button[data-go=games]",
          "[data-game=calc]"
        ]
      },
      {
        "name": "개념 매칭",
        "id": "p4",
        "steps": [
          "button[data-go=games]",
          "[data-game=match]"
        ]
      }
    ]
  },
  {
    "repo": "manual-assembly-master",
    "name": "기계수동조립",
    "band": 1,
    "alias": "조립 순서",
    "games": [
      {
        "name": "공구 고르기",
        "id": "p1",
        "steps": [
          "button[data-view=tool]"
        ]
      },
      {
        "name": "조립 순서",
        "id": "p2",
        "steps": [
          "button[data-view=order]"
        ]
      },
      {
        "name": "눈금 읽기",
        "id": "p3",
        "steps": [
          "button[data-view=gauge]"
        ]
      },
      {
        "name": "기호 고르기",
        "id": "p4",
        "steps": [
          "button[data-view=sym]"
        ]
      }
    ]
  },
  {
    "repo": "welding-master",
    "name": "용접",
    "band": 1,
    "alias": "용접기호",
    "games": [
      {
        "name": "불꽃 조절",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "[data-g=flame]"
        ]
      },
      {
        "name": "자세 맞히기",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "[data-g=pos]"
        ]
      },
      {
        "name": "회로 잇기",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "[data-g=circuit]"
        ]
      },
      {
        "name": "용접봉 해독",
        "id": "p4",
        "steps": [
          "[data-view=game]",
          "[data-g=rod]"
        ]
      }
    ]
  },
  {
    "repo": "machining-master",
    "name": "기계공작법",
    "band": 1,
    "alias": "절삭가공 공구",
    "games": [
      {
        "name": "절삭 계산 도장깨기",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "button.gcard|절삭 계산 도장깨기"
        ]
      },
      {
        "name": "칩·마모 판별",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "button.gcard|칩·마모 판별"
        ]
      },
      {
        "name": "연삭 숫돌 표시 읽기",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "button.gcard|연삭 숫돌 표시 읽기"
        ]
      },
      {
        "name": "가공↔기계 잇기",
        "id": "p4",
        "steps": [
          "[data-view=game]",
          "button.gcard|가공↔기계 잇기"
        ]
      }
    ]
  },
  {
    "repo": "autocad-master",
    "name": "오토캐드",
    "band": 1,
    "alias": "AutoCAD CAD",
    "games": [
      {
        "name": "단축키 러시",
        "id": "p1",
        "steps": [
          "button.hcard|3게임",
          "button.hcard|단축키 러시"
        ]
      },
      {
        "name": "명령 순서 맞추기",
        "id": "p2",
        "steps": [
          "button.hcard|3게임",
          "button.hcard|명령 순서 맞추기"
        ]
      },
      {
        "name": "도면층 상황 판단",
        "id": "p3",
        "steps": [
          "button.hcard|3게임",
          "button.hcard|도면층 상황 판단"
        ]
      },
      {
        "name": "명령행 시뮬레이터",
        "id": "p4",
        "steps": [],
        "route": "sim.html",
        "hint": "12개 미션"
      }
    ]
  },
  {
    "repo": "basic-construction-master",
    "name": "기본 작도",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "컴퍼스 놓기",
        "id": "p1",
        "steps": [
          "#tabCompass"
        ]
      },
      {
        "name": "다음 단계",
        "id": "p2",
        "steps": [
          "#tabOrder"
        ]
      },
      {
        "name": "무슨 작도",
        "id": "p3",
        "steps": [
          "#tabName"
        ]
      },
      {
        "name": "60초 러시",
        "id": "p4",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=rush]"
        ],
        "hint": "아케이드"
      },
      {
        "name": "서바이벌",
        "id": "p5",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=survival]"
        ],
        "hint": "아케이드"
      },
      {
        "name": "10문제 스피드런",
        "id": "p6",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=sprint]"
        ],
        "hint": "아케이드"
      }
    ]
  },
  {
    "repo": "material-symbol-master",
    "name": "재료 기호",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "기호 조립",
        "id": "p1",
        "steps": [
          "#tabBuild"
        ]
      },
      {
        "name": "기호 해독",
        "id": "p2",
        "steps": [
          "#tabRead"
        ]
      },
      {
        "name": "부품란 읽기",
        "id": "p3",
        "steps": [
          "#tabPart"
        ]
      },
      {
        "name": "60초 러시",
        "id": "p4",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=rush]"
        ],
        "hint": "아케이드"
      },
      {
        "name": "서바이벌",
        "id": "p5",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=survival]"
        ],
        "hint": "아케이드"
      },
      {
        "name": "10문제 스피드런",
        "id": "p6",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=sprint]"
        ],
        "hint": "아케이드"
      }
    ]
  },
  {
    "repo": "weld-symbol-master",
    "name": "용접 기호",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "어느 쪽",
        "id": "p1",
        "steps": [
          "#tabSide"
        ]
      },
      {
        "name": "기호 이름",
        "id": "p2",
        "steps": [
          "#tabName"
        ]
      },
      {
        "name": "치수 읽기",
        "id": "p3",
        "steps": [
          "#tabDim"
        ]
      },
      {
        "name": "60초 러시",
        "id": "p4",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=rush]"
        ],
        "hint": "아케이드"
      },
      {
        "name": "서바이벌",
        "id": "p5",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=survival]"
        ],
        "hint": "아케이드"
      },
      {
        "name": "10문제 스피드런",
        "id": "p6",
        "steps": [
          "#tabArcade",
          "button.ar-mode[data-m=sprint]"
        ],
        "hint": "아케이드"
      }
    ]
  },
  {
    "repo": "three-view-trainer",
    "name": "삼면도 훈련",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "도면 → 입체",
        "id": "p1",
        "steps": [
          "#tabToSolid"
        ]
      },
      {
        "name": "입체 → 투상도",
        "id": "p2",
        "steps": [
          "#tabToView"
        ]
      },
      {
        "name": "각법 구분",
        "id": "p3",
        "steps": [
          "#tabAngle"
        ]
      }
    ]
  },
  {
    "repo": "section-view-explorer",
    "name": "단면도 탐구",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "매칭",
        "id": "p1",
        "steps": [
          "#tabMatch"
        ]
      },
      {
        "name": "탐정",
        "id": "p2",
        "steps": [
          "#tabDetect"
        ]
      },
      {
        "name": "단면 종류",
        "id": "p3",
        "steps": [
          "#tabType"
        ]
      }
    ]
  },
  {
    "repo": "jeongaedo-master",
    "name": "전개도",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "접으면 만날 두 변",
        "id": "p1",
        "steps": [
          "#tabEdges"
        ]
      },
      {
        "name": "전개도법",
        "id": "p2",
        "steps": [
          "#tabMethod"
        ]
      },
      {
        "name": "전개도 → 입체",
        "id": "p3",
        "steps": [
          "#tabWhich"
        ]
      }
    ]
  },
  {
    "repo": "teuksu-tusang-master",
    "name": "특수 투상",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "투상법 판별",
        "id": "p1",
        "steps": [
          "#tabKind"
        ]
      },
      {
        "name": "소실점 개수",
        "id": "p2",
        "steps": [
          "#tabVP"
        ]
      }
    ]
  },
  {
    "repo": "tusang-master",
    "name": "투상법",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "투상법 종류",
        "id": "p1",
        "steps": [
          ".mode-card|모드 1"
        ]
      },
      {
        "name": "3면도 배치",
        "id": "p2",
        "steps": [
          ".mode-card|모드 2"
        ]
      },
      {
        "name": "입체 → 투상",
        "id": "p3",
        "steps": [
          ".mode-card|모드 3"
        ]
      }
    ]
  },
  {
    "repo": "danmyeon-master",
    "name": "단면도",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "단면도 종류",
        "id": "p1",
        "steps": [
          ".mode-card|모드 1"
        ]
      },
      {
        "name": "해칭·절단선",
        "id": "p2",
        "steps": [
          ".mode-card|모드 2"
        ]
      },
      {
        "name": "단면하지 않는 부품",
        "id": "p3",
        "steps": [
          ".mode-card|모드 3"
        ]
      }
    ]
  },
  {
    "repo": "domyeon-master",
    "name": "기초제도",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "용지 고르기",
        "id": "p1",
        "steps": [
          "div.dept-card|부서 1",
          "div.mode-card|도전 1"
        ],
        "hint": "도면 양식"
      },
      {
        "name": "척도 계산",
        "id": "p2",
        "steps": [
          "div.dept-card|부서 1",
          "div.mode-card|도전 2"
        ],
        "hint": "도면 양식"
      },
      {
        "name": "양식·표제란",
        "id": "p3",
        "steps": [
          "div.dept-card|부서 1",
          "div.mode-card|도전 3"
        ],
        "hint": "도면 양식"
      },
      {
        "name": "선 식별",
        "id": "p4",
        "steps": [
          "div.dept-card|부서 2",
          "div.mode-card|MODE 1"
        ],
        "hint": "선의 종류"
      },
      {
        "name": "오류 찾기",
        "id": "p5",
        "steps": [
          "div.dept-card|부서 2",
          "div.mode-card|MODE 2"
        ],
        "hint": "선의 종류"
      },
      {
        "name": "짝 맞추기",
        "id": "p6",
        "steps": [
          "div.dept-card|부서 2",
          "div.mode-card|MODE 3"
        ],
        "hint": "선의 종류"
      },
      {
        "name": "빈칸",
        "id": "p7",
        "steps": [
          "div.dept-card|부서 2",
          "div.mode-card|MODE 4"
        ],
        "hint": "선의 종류"
      },
      {
        "name": "기호 해독",
        "id": "p8",
        "steps": [
          "div.dept-card|부서 3",
          "div.mode-card|도크 1"
        ],
        "hint": "치수 기입·읽기"
      },
      {
        "name": "계측 도크",
        "id": "p9",
        "steps": [
          "div.dept-card|부서 3",
          "div.mode-card|도크 2"
        ],
        "hint": "치수 기입·읽기"
      },
      {
        "name": "정밀 계산",
        "id": "p10",
        "steps": [
          "div.dept-card|부서 3",
          "div.mode-card|도크 3"
        ],
        "hint": "치수 기입·읽기"
      },
      {
        "name": "품질 검사",
        "id": "p11",
        "steps": [
          "div.dept-card|부서 3",
          "div.mode-card|도크 4"
        ],
        "hint": "치수 기입·읽기"
      },
      {
        "name": "부품 창고",
        "id": "p12",
        "steps": [
          "div.dept-card|부서 4",
          "div.mode-card|미션 1"
        ],
        "hint": "기계요소 약도"
      },
      {
        "name": "부품 감별",
        "id": "p13",
        "steps": [
          "div.dept-card|부서 4",
          "div.mode-card|미션 2"
        ],
        "hint": "기계요소 약도"
      },
      {
        "name": "고장 진단",
        "id": "p14",
        "steps": [
          "div.dept-card|부서 4",
          "div.mode-card|미션 3"
        ],
        "hint": "기계요소 약도"
      },
      {
        "name": "실전 종합",
        "id": "p15",
        "steps": [
          "div.dept-card|부서 4",
          "div.mode-card|미션 4"
        ],
        "hint": "기계요소 약도"
      }
    ]
  },
  {
    "repo": "cad-3d-master",
    "name": "CAD·3D 설계",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "좌표 입력",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "button.gm|좌표 입력"
        ]
      },
      {
        "name": "명령어 찾기",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "button.gm|명령어 찾기"
        ]
      },
      {
        "name": "레이어 배정",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "button.gm|레이어 배정"
        ]
      },
      {
        "name": "피처 고르기",
        "id": "p4",
        "steps": [
          "[data-view=game]",
          "button.gm|피처 고르기"
        ]
      }
    ]
  },
  {
    "repo": "machine-element-master",
    "name": "기계요소",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "기어비",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "button.gcard|기어비"
        ]
      },
      {
        "name": "그림 이름 맞히기",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "button.gcard|그림 이름 맞히기"
        ]
      },
      {
        "name": "규격 읽기",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "button.gcard|규격 읽기"
        ]
      }
    ]
  },
  {
    "repo": "3dprinter-master",
    "name": "3D 프린터",
    "band": 1,
    "alias": "",
    "games": [
      {
        "name": "짝 맞추기",
        "id": "p1",
        "steps": [
          "button[data-ch=match]"
        ]
      }
    ]
  },
  {
    "repo": "aircraft-airframe-master",
    "name": "항공기 기체정비",
    "band": 2,
    "alias": "버니어 캘리퍼스 측정",
    "games": [
      {
        "name": "파이프 배관 길이 계산",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "button.gcard|파이프 배관 길이 계산"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "마이크로미터 눈금 읽기",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "button.gcard|마이크로미터 눈금 읽기"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "버니어 캘리퍼스 눈금 읽기",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "button.gcard|버니어 캘리퍼스 눈금 읽기"
        ],
        "hint": "수업 코드 입력 후 시작"
      },
      {
        "name": "명칭 잇기",
        "id": "p4",
        "steps": [
          "[data-view=game]",
          "button.gcard|명칭 잇기"
        ],
        "hint": "수업 코드 입력 후 시작"
      }
    ]
  },
  {
    "repo": "hvac-master",
    "name": "공기조화설비",
    "band": 2,
    "alias": "공조 필터 코일",
    "games": [
      {
        "name": "짝맞추기",
        "id": "p1",
        "steps": [
          "@unit",
          "button.mode|짝맞추기"
        ],
        "route": "game.html",
        "hint": "단원 선택 후 시작"
      },
      {
        "name": "분류하기",
        "id": "p2",
        "steps": [
          "@unit",
          "button.mode|분류하기"
        ],
        "route": "game.html",
        "hint": "단원 선택 후 시작"
      },
      {
        "name": "순서맞추기",
        "id": "p3",
        "steps": [
          "@unit",
          "button.mode|순서맞추기"
        ],
        "route": "game.html",
        "hint": "단원 선택 후 시작"
      }
    ]
  },
  {
    "repo": "gongjo-master",
    "name": "공조 자동제어",
    "band": 2,
    "alias": "냉난방 에너지",
    "games": [
      {
        "name": "회로 이름 맞히기",
        "id": "p1",
        "steps": [
          "button[data-tab=play]",
          "button[data-game=circuit]"
        ]
      },
      {
        "name": "냉동 사이클 순서",
        "id": "p2",
        "steps": [
          "button[data-tab=play]",
          "button[data-game=cycle]"
        ]
      },
      {
        "name": "부품 역할 맞히기",
        "id": "p3",
        "steps": [
          "button[data-tab=play]",
          "button[data-game=part]"
        ]
      },
      {
        "name": "계통도 위치 찾기",
        "id": "p4",
        "steps": [
          "button[data-tab=play]",
          "button[data-game=locate]"
        ]
      },
      {
        "name": "안전 OX",
        "id": "p5",
        "steps": [
          "button[data-tab=play]",
          "button[data-game=safety]"
        ]
      }
    ]
  },
  {
    "repo": "drone-master",
    "name": "드론 제작",
    "band": 2,
    "alias": "항공드론",
    "games": [
      {
        "name": "종류 분류 · 기체 카드",
        "id": "p4",
        "steps": [],
        "route": "01-drone-overview.html",
        "hint": "1차시 · 배우기부터 순서대로"
      },
      {
        "name": "네 가지 힘 · 직접 조종 · 축 매칭",
        "id": "p5",
        "steps": [],
        "route": "02-flight-principle.html",
        "hint": "2차시 · 배우기부터 순서대로"
      },
      {
        "name": "기체 조립 게임",
        "id": "p9",
        "steps": [
          ".step[data-go=build]"
        ],
        "route": "03-drone-structure.html",
        "hint": "3차시 · 기본 구조"
      },
      {
        "name": "센서 게임",
        "id": "p10",
        "steps": [
          ".step[data-go=sensor]"
        ],
        "route": "03-drone-structure.html",
        "hint": "3차시 · 기본 구조"
      },
      {
        "name": "무게 등급 · 준수사항 판단",
        "id": "p6",
        "steps": [],
        "route": "04-drone-law.html",
        "hint": "4차시 · 배우기부터 순서대로"
      },
      {
        "name": "센서 매칭 · 검사 분류 · 안전 판단",
        "id": "p7",
        "steps": [],
        "route": "05-battery-sensor-check.html",
        "hint": "5차시 · 배우기부터 순서대로"
      },
      {
        "name": "신고번호 · 공역 등급과 분류",
        "id": "p8",
        "steps": [],
        "route": "06-registration-airspace.html",
        "hint": "6차시 · 배우기부터 순서대로"
      },
      {
        "name": "임무장치 제작",
        "id": "p3",
        "steps": [],
        "route": "build-mission-device.html"
      },
      {
        "name": "아두이노 나노 조립",
        "id": "p2",
        "steps": [],
        "route": "build-sim-arduino.html"
      },
      {
        "name": "픽스호크 조립",
        "id": "p1",
        "steps": [],
        "route": "build-sim-pixhawk.html"
      }
    ]
  },
  {
    "repo": "gas-craftsman-master",
    "name": "가스기능사",
    "band": 2,
    "alias": "자료 분류",
    "games": [
      {
        "name": "가스 성질 분류",
        "id": "p1",
        "steps": [
          "[data-view=game]",
          "button.gbox|가스 성질 분류"
        ]
      },
      {
        "name": "폭발범위 막대 맞히기",
        "id": "p2",
        "steps": [
          "[data-view=game]",
          "button.gbox|폭발범위 막대 맞히기"
        ]
      },
      {
        "name": "용기 도색 짝 맞추기",
        "id": "p3",
        "steps": [
          "[data-view=game]",
          "button.gbox|용기 도색 짝 맞추기"
        ]
      }
    ]
  },
  {
    "repo": "cheolgyoan-master",
    "name": "철도교통안전",
    "band": 2,
    "alias": "",
    "games": [
      {
        "name": "OX 스피드",
        "id": "p1",
        "steps": [
          "button[data-ch=ox]"
        ],
        "route": "law.html",
        "hint": "법령"
      },
      {
        "name": "랠리",
        "id": "p2",
        "steps": [
          "button[data-ch=rally]"
        ],
        "route": "law.html",
        "hint": "법령"
      },
      {
        "name": "OX 스피드",
        "id": "p3",
        "steps": [
          "button[data-ch=ox]"
        ],
        "route": "mgmt.html",
        "hint": "교통안전관리론"
      },
      {
        "name": "랠리",
        "id": "p4",
        "steps": [
          "button[data-ch=rally]"
        ],
        "route": "mgmt.html",
        "hint": "교통안전관리론"
      },
      {
        "name": "OX 스피드",
        "id": "p5",
        "steps": [
          "button[data-ch=ox]"
        ],
        "route": "raileng.html",
        "hint": "철도공학"
      },
      {
        "name": "랠리",
        "id": "p6",
        "steps": [
          "button[data-ch=rally]"
        ],
        "route": "raileng.html",
        "hint": "철도공학"
      },
      {
        "name": "계산",
        "id": "p7",
        "steps": [
          "button[data-ch=calc]"
        ],
        "route": "raileng.html",
        "hint": "철도공학"
      },
      {
        "name": "OX 스피드",
        "id": "p8",
        "steps": [
          "button[data-ch=ox]"
        ],
        "route": "elective.html",
        "hint": "선택과목"
      },
      {
        "name": "랠리",
        "id": "p9",
        "steps": [
          "button[data-ch=rally]"
        ],
        "route": "elective.html",
        "hint": "선택과목"
      },
      {
        "name": "차량 미션 도전",
        "id": "p10",
        "steps": [],
        "route": "vehicle-lab.html",
        "hint": "상단 미션 도전 선택"
      },
      {
        "name": "환승 설계실",
        "id": "p11",
        "steps": [],
        "route": "timetable.html"
      },
      {
        "name": "복습 카드",
        "id": "p12",
        "steps": [],
        "route": "review-cards.html"
      }
    ]
  },
  {
    "repo": "comhwal",
    "name": "컴활 1급",
    "band": 3,
    "alias": "컴퓨터활용능력1급 엑셀 전표",
    "games": [
      {
        "name": "개념 카드",
        "id": "p1",
        "steps": [
          "@unit",
          "div.mode|개념 카드"
        ],
        "hint": "과목과 단원 선택 후 시작"
      },
      {
        "name": "스피드 퀴즈",
        "id": "p2",
        "steps": [
          "@unit",
          "div.mode|스피드 퀴즈"
        ],
        "hint": "과목과 단원 선택 후 시작"
      },
      {
        "name": "OX 퀴즈",
        "id": "p3",
        "steps": [
          "@unit",
          "div.mode|OX 퀴즈"
        ],
        "hint": "과목과 단원 선택 후 시작"
      },
      {
        "name": "용어 매칭",
        "id": "p4",
        "steps": [
          "@unit",
          "div.mode|용어 매칭"
        ],
        "hint": "과목과 단원 선택 후 시작"
      }
    ]
  },
  {
    "repo": "comhwal2",
    "name": "컴활 2급",
    "band": 3,
    "alias": "컴퓨터활용능력2급 엑셀 고정",
    "games": [
      {
        "name": "개념 카드",
        "id": "p1",
        "steps": [
          "@unit",
          "div.mode|개념 카드"
        ],
        "hint": "과목과 단원 선택 후 시작"
      },
      {
        "name": "스피드 퀴즈",
        "id": "p2",
        "steps": [
          "@unit",
          "div.mode|스피드 퀴즈"
        ],
        "hint": "과목과 단원 선택 후 시작"
      },
      {
        "name": "OX 퀴즈",
        "id": "p3",
        "steps": [
          "@unit",
          "div.mode|OX 퀴즈"
        ],
        "hint": "과목과 단원 선택 후 시작"
      },
      {
        "name": "용어 매칭",
        "id": "p4",
        "steps": [
          "@unit",
          "div.mode|용어 매칭"
        ],
        "hint": "과목과 단원 선택 후 시작"
      }
    ]
  },
  {
    "repo": "ai-literacy-master",
    "name": "AI 활용",
    "band": 3,
    "alias": "인공지능 리터러시",
    "games": [
      {
        "name": "RCIF 분해기",
        "id": "p1",
        "steps": [
          "button.mcard.step|게임 3종",
          "button.mcard|RCIF 분해기"
        ]
      },
      {
        "name": "확인 먼저",
        "id": "p2",
        "steps": [
          "button.mcard.step|게임 3종",
          "button.mcard|확인 먼저"
        ]
      },
      {
        "name": "받아들일까, 버릴까",
        "id": "p3",
        "steps": [
          "button.mcard.step|게임 3종",
          "button.mcard|받아들일까"
        ]
      }
    ]
  },
  {
    "repo": "ncs-master",
    "name": "NCS 직업기초",
    "band": 3,
    "alias": "직업기초능력 자원관리",
    "games": [
      {
        "name": "대우 만들기",
        "id": "p1",
        "steps": [
          "button.acard|문제해결능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('daewoo')\"]"
        ],
        "hint": "문제해결능력"
      },
      {
        "name": "삼단논법 결론",
        "id": "p2",
        "steps": [
          "button.acard|문제해결능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('syllog')\"]"
        ],
        "hint": "문제해결능력"
      },
      {
        "name": "참거짓 추리",
        "id": "p3",
        "steps": [
          "button.acard|문제해결능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('liar')\"]"
        ],
        "hint": "문제해결능력"
      },
      {
        "name": "조건 배열",
        "id": "p4",
        "steps": [
          "button.acard|문제해결능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('seq')\"]"
        ],
        "hint": "문제해결능력"
      },
      {
        "name": "전략·유형 분류",
        "id": "p5",
        "steps": [
          "button.acard|문제해결능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('swot')\"]"
        ],
        "hint": "문제해결능력"
      },
      {
        "name": "실전 복합",
        "id": "p6",
        "steps": [
          "button.acard|문제해결능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('combo')\"]"
        ],
        "hint": "문제해결능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p7",
        "steps": [
          "button.acard|문제해결능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "문제해결능력"
      },
      {
        "name": "비율·백분율",
        "id": "p8",
        "steps": [
          "button.acard|수리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('ratio')\"]"
        ],
        "hint": "수리능력"
      },
      {
        "name": "거속시·농도·일률",
        "id": "p9",
        "steps": [
          "button.acard|수리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('rate')\"]"
        ],
        "hint": "수리능력"
      },
      {
        "name": "경우의 수·확률",
        "id": "p10",
        "steps": [
          "button.acard|수리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('prob')\"]"
        ],
        "hint": "수리능력"
      },
      {
        "name": "자료해석",
        "id": "p11",
        "steps": [
          "button.acard|수리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('data')\"]"
        ],
        "hint": "수리능력"
      },
      {
        "name": "통계",
        "id": "p12",
        "steps": [
          "button.acard|수리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('stat')\"]"
        ],
        "hint": "수리능력"
      },
      {
        "name": "실전 복합",
        "id": "p13",
        "steps": [
          "button.acard|수리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('combo')\"]"
        ],
        "hint": "수리능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p14",
        "steps": [
          "button.acard|수리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "수리능력"
      },
      {
        "name": "어휘",
        "id": "p15",
        "steps": [
          "button.acard|의사소통능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('vocab')\"]"
        ],
        "hint": "의사소통능력"
      },
      {
        "name": "맞춤법",
        "id": "p16",
        "steps": [
          "button.acard|의사소통능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('spell')\"]"
        ],
        "hint": "의사소통능력"
      },
      {
        "name": "높임법",
        "id": "p17",
        "steps": [
          "button.acard|의사소통능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('honor')\"]"
        ],
        "hint": "의사소통능력"
      },
      {
        "name": "독해",
        "id": "p18",
        "steps": [
          "button.acard|의사소통능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('read')\"]"
        ],
        "hint": "의사소통능력"
      },
      {
        "name": "문서",
        "id": "p19",
        "steps": [
          "button.acard|의사소통능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('doc')\"]"
        ],
        "hint": "의사소통능력"
      },
      {
        "name": "실전 복합",
        "id": "p20",
        "steps": [
          "button.acard|의사소통능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('combo')\"]"
        ],
        "hint": "의사소통능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p21",
        "steps": [
          "button.acard|의사소통능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "의사소통능력"
      },
      {
        "name": "자기개발 개념",
        "id": "p22",
        "steps": [
          "button.acard|자기개발능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('sub')\"]"
        ],
        "hint": "자기개발능력"
      },
      {
        "name": "조하리의 창",
        "id": "p23",
        "steps": [
          "button.acard|자기개발능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('johari')\"]"
        ],
        "hint": "자기개발능력"
      },
      {
        "name": "SMART 목표",
        "id": "p24",
        "steps": [
          "button.acard|자기개발능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('smart')\"]"
        ],
        "hint": "자기개발능력"
      },
      {
        "name": "경력개발",
        "id": "p25",
        "steps": [
          "button.acard|자기개발능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('career')\"]"
        ],
        "hint": "자기개발능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p26",
        "steps": [
          "button.acard|자기개발능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "자기개발능력"
      },
      {
        "name": "4대 자원 분류",
        "id": "p27",
        "steps": [
          "button.acard|자원관리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('four')\"]"
        ],
        "hint": "자원관리능력"
      },
      {
        "name": "시간관리 매트릭스",
        "id": "p28",
        "steps": [
          "button.acard|자원관리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('matrix')\"]"
        ],
        "hint": "자원관리능력"
      },
      {
        "name": "직접비·간접비",
        "id": "p29",
        "steps": [
          "button.acard|자원관리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('cost')\"]"
        ],
        "hint": "자원관리능력"
      },
      {
        "name": "자원관리 과정·원칙",
        "id": "p30",
        "steps": [
          "button.acard|자원관리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('process')\"]"
        ],
        "hint": "자원관리능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p31",
        "steps": [
          "button.acard|자원관리능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "자원관리능력"
      },
      {
        "name": "대인관계 개념",
        "id": "p32",
        "steps": [
          "button.acard|대인관계능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('sub')\"]"
        ],
        "hint": "대인관계능력"
      },
      {
        "name": "리더 vs 관리자",
        "id": "p33",
        "steps": [
          "button.acard|대인관계능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('leader')\"]"
        ],
        "hint": "대인관계능력"
      },
      {
        "name": "갈등해결",
        "id": "p34",
        "steps": [
          "button.acard|대인관계능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('conflict')\"]"
        ],
        "hint": "대인관계능력"
      },
      {
        "name": "협상·고객서비스",
        "id": "p35",
        "steps": [
          "button.acard|대인관계능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('service')\"]"
        ],
        "hint": "대인관계능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p36",
        "steps": [
          "button.acard|대인관계능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "대인관계능력"
      },
      {
        "name": "자료·정보·지식",
        "id": "p37",
        "steps": [
          "button.acard|정보능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('dik')\"]"
        ],
        "hint": "정보능력"
      },
      {
        "name": "5W2H",
        "id": "p38",
        "steps": [
          "button.acard|정보능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('w5h2')\"]"
        ],
        "hint": "정보능력"
      },
      {
        "name": "엑셀 함수",
        "id": "p39",
        "steps": [
          "button.acard|정보능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('excel')\"]"
        ],
        "hint": "정보능력"
      },
      {
        "name": "보안·개인정보",
        "id": "p40",
        "steps": [
          "button.acard|정보능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('security')\"]"
        ],
        "hint": "정보능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p41",
        "steps": [
          "button.acard|정보능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "정보능력"
      },
      {
        "name": "기술 개념",
        "id": "p42",
        "steps": [
          "button.acard|기술능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('concept')\"]"
        ],
        "hint": "기술능력"
      },
      {
        "name": "벤치마킹",
        "id": "p43",
        "steps": [
          "button.acard|기술능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('bench')\"]"
        ],
        "hint": "기술능력"
      },
      {
        "name": "매뉴얼·기술선택",
        "id": "p44",
        "steps": [
          "button.acard|기술능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('manual')\"]"
        ],
        "hint": "기술능력"
      },
      {
        "name": "산업재산권",
        "id": "p45",
        "steps": [
          "button.acard|기술능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('ip')\"]"
        ],
        "hint": "기술능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p46",
        "steps": [
          "button.acard|기술능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "기술능력"
      },
      {
        "name": "조직 유형",
        "id": "p47",
        "steps": [
          "button.acard|조직이해능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('type')\"]"
        ],
        "hint": "조직이해능력"
      },
      {
        "name": "경영전략",
        "id": "p48",
        "steps": [
          "button.acard|조직이해능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('strategy')\"]"
        ],
        "hint": "조직이해능력"
      },
      {
        "name": "부서-업무 매칭",
        "id": "p49",
        "steps": [
          "button.acard|조직이해능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('dept')\"]"
        ],
        "hint": "조직이해능력"
      },
      {
        "name": "업무·국제감각",
        "id": "p50",
        "steps": [
          "button.acard|조직이해능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('global')\"]"
        ],
        "hint": "조직이해능력"
      },
      {
        "name": "실전 5지선다",
        "id": "p51",
        "steps": [
          "button.acard|조직이해능력",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "조직이해능력"
      },
      {
        "name": "윤리 구분",
        "id": "p52",
        "steps": [
          "button.acard|직업윤리",
          "button[data-v=play]",
          "button.tile[onclick*=\"('two')\"]"
        ],
        "hint": "직업윤리"
      },
      {
        "name": "덕목 알기",
        "id": "p53",
        "steps": [
          "button.acard|직업윤리",
          "button[data-v=play]",
          "button.tile[onclick*=\"('virtue')\"]"
        ],
        "hint": "직업윤리"
      },
      {
        "name": "직장 예절",
        "id": "p54",
        "steps": [
          "button.acard|직업윤리",
          "button[data-v=play]",
          "button.tile[onclick*=\"('manner')\"]"
        ],
        "hint": "직업윤리"
      },
      {
        "name": "윤리적 판단",
        "id": "p55",
        "steps": [
          "button.acard|직업윤리",
          "button[data-v=play]",
          "button.tile[onclick*=\"('judge')\"]"
        ],
        "hint": "직업윤리"
      },
      {
        "name": "실전 5지선다",
        "id": "p56",
        "steps": [
          "button.acard|직업윤리",
          "button[data-v=play]",
          "button.tile[onclick*=\"('real5')\"]"
        ],
        "hint": "직업윤리"
      }
    ]
  },
  {
    "repo": "social-life-tools",
    "name": "사회생활",
    "band": 3,
    "alias": "",
    "games": [
      {
        "name": "직장 매너 게임",
        "id": "p1",
        "steps": [],
        "route": "?tool=24"
      },
      {
        "name": "현장 안전 게임",
        "id": "p2",
        "steps": [],
        "route": "?tool=26"
      },
      {
        "name": "다크패턴 헌터",
        "id": "p3",
        "steps": [],
        "route": "?tool=6"
      },
      {
        "name": "내가 중앙은행 총재",
        "id": "p4",
        "steps": [],
        "route": "?tool=2"
      },
      {
        "name": "보이스피싱 신호 찾기",
        "id": "p5",
        "steps": [],
        "route": "?tool=11"
      },
      {
        "name": "근로계약서 독소조항 찾기",
        "id": "p6",
        "steps": [],
        "route": "?tool=23"
      },
      {
        "name": "채용공고 빨간불",
        "id": "p7",
        "steps": [],
        "route": "?tool=25"
      },
      {
        "name": "군 봉급 진급 릴레이",
        "id": "p8",
        "steps": [],
        "route": "?tool=27"
      },
      {
        "name": "작업중지권 판단",
        "id": "p9",
        "steps": [],
        "route": "?tool=18"
      },
      {
        "name": "하이퍼인플레이션 체험",
        "id": "p10",
        "steps": [],
        "route": "?tool=1"
      },
      {
        "name": "신용점수 시뮬레이터",
        "id": "p11",
        "steps": [],
        "route": "?tool=22"
      }
    ]
  },
  {
    "repo": "baby-coloring",
    "name": "색칠놀이",
    "band": 3,
    "alias": "",
    "games": [
      {
        "name": "짝 맞추기",
        "id": "p1",
        "steps": [],
        "route": "match.html"
      },
      {
        "name": "그림자 찾기",
        "id": "p2",
        "steps": [],
        "route": "shadow.html"
      }
    ]
  },
  {
    "repo": "pinball-picker",
    "name": "교실 놀이",
    "band": 3,
    "alias": "",
    "games": [
      {
        "name": "구슬 낙하 뽑기",
        "id": "p1",
        "steps": []
      }
    ]
  }
];
if(location.pathname==='/links-master/master.html'){
  window.subjectGameList=subjects;
  return;
}
// 허브에서 지정한 과목과 파일에 한해 미리 정한 메뉴만 연다.
const id=new URLSearchParams(location.search).get('hubPlay');
const subject=subjects.find(s=>location.pathname.split('/')[1]===s.repo);
const game=subject && subject.games.find(g=>g.id===id && g.steps.length &&
  location.pathname==='/'+subject.repo+'/'+(g.route||''));
if(!game)return;
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣]/g,'');
const shown=el=>el && el.getClientRects().length && !el.closest('[hidden],[inert],[aria-hidden=true]') &&
  getComputedStyle(el).visibility==='visible' && !el.disabled;
// 반도체 필기는 문제은행에만 코드가 필요하고 게임은 공개되어 있다.
const locked=()=>subject.repo!=='semicon-maintenance-master' && [...document.querySelectorAll('input[type=password],#lockPw,#gimPw')].some(shown);
let i=0,delay=0,stopped=false,tip,timer;
function stop(){
  stopped=true;
  clearTimeout(timer);
  document.removeEventListener('click',userChoice,true);
  if(tip)tip.remove();
}
function userChoice(e){
  if(!e.isTrusted || locked())return;
  if(game.steps[i]==='@unit'){
    if(e.target.closest('.unit,.utile')){
      i++;
      if(tip)tip.remove();
      schedule(80);
      return;
    }
    if(e.target.closest('.subject'))return;
  }
  stop();
}
function notice(msg){
  tip=document.createElement('button');
  tip.type='button';
  tip.style.cssText='position:fixed;bottom:74px;left:50%;transform:translateX(-50%);z-index:9999;width:max-content;max-width:88vw;white-space:normal;word-break:keep-all;background:#113746;color:#fff;border:1px solid #71c7be;border-radius:14px;padding:11px 15px;box-shadow:0 3px 16px #0004;font:600 14px/1.45 system-ui;cursor:pointer';
  tip.textContent=msg+'  ×';
  tip.addEventListener('click',stop);
  document.body.append(tip);
}
function schedule(ms){
  clearTimeout(timer);
  timer=setTimeout(next,ms);
}
function next(){
  if(stopped)return;
  if(locked()){schedule(550);return;}
  const item=game.steps[i];
  if(item==='@unit'){
    if(!tip)notice('단원을 고르면 ‘'+game.name+'’ 시작');
    return;
  }
  const [selector,caption]=item.split('|');
  const btn=[...document.querySelectorAll(selector)].find(el=>shown(el)&&
    (!caption||clean(el.innerText).includes(clean(caption))));
  if(!btn){
    if(++delay<65){schedule(120);return;}
    stop();
    notice('메뉴에서 ‘'+game.name+'’ 선택');
    setTimeout(stop,6500);
    return;
  }
  delay=0;
  btn.click();
  if(++i<game.steps.length){schedule(85);return;}
  document.documentElement.dataset.courseGame=game.id;
  stop();
}
function start(){
  document.addEventListener('click',userChoice,true);
  schedule(110);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
else start();
})();
