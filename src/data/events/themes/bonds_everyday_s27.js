// 분기 사건 — Stage 27 C-3 Pack 2: 인연 2막 후속(6종) · 평온한 일상 경제 및 필멸자 딜레마(6종)
export default [
  // === Part 1: 기존 인연 2막 후속 사건 (6종) ===
  {
    id: "ev_s27_bond_01",
    title: "등불 아래의 가계부 — 혼약 기념일과 진료비 영수증",
    category: "인연 후속",
    once: true,
    req: {
      minAge: 23,
      maxSocialTier: "common",
      allTags: ["bond_family"],
      minTagAge: { bond_family: 3 },
      excludeHabitats: ["void"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTrees: ["navis_navigator", "officio_assassinorum", "living_saint"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "assassin", "navigator",
        "sororitas", "sororitas_novitiate", "celestian", "canoness",
        "mechanicus", "magos", "fabricator_locum", "fabricator_general",
        "cardinal", "inquisitor", "lord_inquisitor", "rt_lord_captain", "knight_high_king",
        "planetary_governor", "sector_lord", "high_lord_terra", "warmaster",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "daemon_prince"
      ]
    },
    reqLabel: "이력: 가정과 배우자(3년+) · 23세+ · 일반 시민 이하 · 행성 지표 · 비폐쇄·비기계교·비이단 필멸자 · 크리그·야만 행성 제외",
    weight: 34,
    text: "혼약을 맺은 지 어느덧 세 해가 지난 저녁, 배우자 {bond_family:은/는} 낡은 등불 아래에 조촐한 귀리 과자와 따뜻한 차를 올려 두었다. 그러나 식탁 구석에는 지난겨울 호흡기 질환으로 구역 의원에 다녀온 미납 진료비 청구서와 다음 분기 식수 배급권 갱신 전표가 가지런히 포개져 있다. 팍팍한 살림 속에서도 서로의 손을 놓지 않으려 애쓰는 {bond_family}의 지친 눈가 앞에서, 이 조용한 기념일을 어떻게 지켜 낼지 결단해야 한다.",
    choices: [
      {
        label: "[교섭 판정] 의원 원장과 배급 관리인을 찾아가 장기 분할 납부와 진료비 감면을 정중히 협의한다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "진심 어린 설득이 통해 진료비를 크게 감면받았고 묵은 채무 정리까지 매끄럽게 풀렸다. 가계부를 덮고 {bond_family:와/과} 맞잡은 손에 모처럼 온기가 돌았다.",
          stats: { Fel: 6, Inf: 5, WP: 4 },
          removeTags: ["imperial_debt"],
          align: { humane: 7 }
        },
        success: {
          text: "차분한 협상 끝에 무리 없는 분할 상환 약정을 받아 냈다. 가계부의 붉은 줄을 지우고 돌아온 밤, {bond_family:와/과} 모처럼 마음 편히 웃었다.",
          stats: { Fel: 4, WP: 3 },
          removeTags: ["imperial_debt"],
          align: { humane: 5 }
        },
        fail: {
          text: "관리인의 차가운 거절에 빈손으로 돌아왔지만, {bond_family:와/과} 밤새 지출 항목을 다시 쪼개며 버틸 길을 찾았다.",
          stats: { WP: 2, Inf: -2 },
          align: { humane: 3 }
        }
      },
      {
        label: "[의지 판정] 야간 연장 교대를 자처해 진료비를 메우고 {bond_family}의 손을 잡으며 기념일 밤을 지킨다",
        check: { stat: "WP", diff: 0 },
        critSuccess: {
          text: "고된 야근을 버텨 내고도 촛불 앞에 {bond_family:와/과} 나란히 앉아 속내를 나눴다. 오래도록 가슴을 죄던 전선의 악몽과 포탄 충격마저 따뜻한 온기 속에 말끔히 씻겼다.",
          stats: { WP: 6, Fel: 4 },
          faith: 4,
          removeTags: ["shell_shocked"],
          align: { humane: 8 }
        },
        success: {
          text: "몸은 천근만근이었으나 빚을 남기지 않고 청구서를 정리했다. 지친 어깨를 기대어 준 {bond_family}의 숨결이 오랜 긴장을 녹여 주었다.",
          wounds: -3,
          stats: { WP: 4, T: 2 },
          removeTags: ["shell_shocked"],
          align: { humane: 5 }
        },
        fail: {
          text: "무리한 야근 탓에 심한 몸살을 앓았으나, {bond_family}의 정성스러운 간호 속에 금세 기운을 차렸다.",
          wounds: -6,
          stats: { WP: 2 },
          align: { humane: 4 }
        }
      },
      {
        label: "형편에 맞춰 작은 촛불 하나만 켜고 조용히 서로의 안녕을 빌며 밤을 보낸다",
        effect: {
          text: "화려한 선물도 넉넉한 지갑도 없었지만, {bond_family:와/과} 같은 지붕 아래 살아 숨 쉰다는 사실만으로 충분한 밤이었다.",
          stats: { WP: 3, Fel: 3 },
          faith: 3,
          align: { humane: 4 }
        }
      }
    ],
    source: "Warhammer Crime: Bloodlines / Imperium Maledictum"
  },
  {
    id: "ev_s27_bond_02",
    title: "열네 살의 문턱 — 후계자의 도제 진로와 첫 선택",
    category: "인연 후속",
    once: true,
    req: {
      minAge: 34,
      maxSocialTier: "common",
      allTags: ["bond_heir"],
      minTagAge: { bond_heir: 10 },
      excludeHabitats: ["void"],
      excludeWorlds: ["krieg", "nocturne"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTrees: ["navis_navigator", "officio_assassinorum", "living_saint"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "assassin", "navigator", "ogryn",
        "sororitas", "sororitas_novitiate", "celestian", "canoness",
        "mechanicus", "magos", "fabricator_locum", "fabricator_general",
        "cardinal", "inquisitor", "lord_inquisitor", "rt_lord_captain", "knight_high_king",
        "planetary_governor", "sector_lord", "high_lord_terra", "warmaster",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "daemon_prince"
      ]
    },
    reqLabel: "이력: 후계자·자녀(10년+) · 34세+ · 상업 도시 · 일반 시민 이하 · 비폐쇄·비기계교·비이단 필멸자 · 크리그·녹턴·야만·오그린 제외",
    weight: 34,
    text: "어느새 훌쩍 자란 자녀 {bond_heir:이/가} 상업 길드의 도제 견습 계약서와 관립 스콜람(Scholam) 학원 추천 의뢰서를 식탁에 나란히 올려놓았다. 길드 장부를 배우면 당장 굶지 않을 안정된 밥줄이 열리지만, 제국 교육 기관의 추천서를 밀어붙이면 더 높은 계단으로 오를 기회가 생긴다. 정작 아이는 두 서류 사이에서 눈치를 살피며 아직 스스로 고를 용기를 내지 못하고 있다.",
    choices: [
      {
        label: "[지성 판정] 상업 길드 장부와 계약 조항을 꼼꼼히 따져 실속 있는 도제 자리를 골라 준다",
        check: { stat: "Int", diff: 0 },
        critSuccess: {
          text: "불리한 독소 조항을 단번에 짚어 내자 길드 장인이 감탄하며 최우대 수습 조건을 내걸었다. 실무 감각과 안목이 {bond_heir}에게 고스란히 전해졌다.",
          stats: { Int: 6, Inf: 4, Fel: 3 },
          align: { humane: 4 }
        },
        success: {
          text: "허황된 출세보다 튼튼한 기술과 셈법이 평생을 먹여 살린다는 조언에 {bond_heir}도 고개를 끄덕였다. 성실한 도제 생활이 시작되었다.",
          stats: { Int: 4, Inf: 2 }
        },
        fail: {
          text: "까다로운 길드 규정에 애를 먹어 소정의 보증금만 더 들었지만, {bond_heir:은/는} 무사히 견습 자리에 발을 들였다.",
          stats: { Int: 2, Inf: -2 }
        }
      },
      {
        label: "[권위 판정] 인맥과 추천서를 총동원해 관립 스콜람(Scholam) 학원 장학생 면접 자리를 열어 준다",
        check: { stat: "Inf", diff: -5 },
        critSuccess: {
          text: "면접관들이 {bond_heir}의 단정한 태도와 그대의 평판에 깊은 인상을 받아 전액 장학 입학을 승인했다. 가문의 이름값이 한층 높아졌다.",
          stats: { Inf: 6, Fel: 4, WP: 3 },
          faith: 3,
          align: { dogmatic: 5 }
        },
        success: {
          text: "수차례의 청탁과 보증 서명 끝에 합격 통지서를 받아 냈다. {bond_heir:은/는} 벅찬 표정으로 새 제복을 받아 들었다.",
          stats: { Inf: 4, WP: 3 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "문턱 높은 추천 심사에서 아쉽게 고배를 마셨으나, 준비 과정에서 {bond_heir}의 독해와 예법이 부쩍 늘었다.",
          stats: { Inf: -2, WP: 2 }
        }
      },
      {
        label: "두 서류를 모두 치우고 {bond_heir:이/가} 스스로 가고 싶은 길을 고르도록 조용히 믿고 맡긴다",
        effect: {
          text: "내 인생을 대신 살 필요는 없다는 짧은 한마디에 {bond_heir}의 어깨에서 무거운 짐이 내려앉았고, 환한 미소가 식탁을 채웠다.",
          stats: { Fel: 4, WP: 4 },
          align: { humane: 6 }
        }
      }
    ],
    source: "Lexicanum: Imperial Citizenry / Warhammer Crime: Flesh and Steel"
  },
  {
    id: "ev_s27_bond_03",
    title: "봉인된 사건철 위의 리카프 — 심문과 성소의 짧은 휴식",
    category: "인연 후속",
    once: true,
    req: {
      minAge: 21,
      allTags: ["bond_ordo_partner"],
      minTagAge: { bond_ordo_partner: 3 },
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "high_lord_terra", "warmaster",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "daemon_prince"
      ]
    },
    reqLabel: "이력: 심문·성직 동료(3년+) · 21세+ · 비이단 필멸자 · 크리그·야만 행성 제외",
    weight: 34,
    logPremise: "사건철을 마감하던 늦은 밤, 오랜 심문·성직 동료가 서고 구석에서 따뜻한 리카프 두 잔을 내밀었다.",
    text: "몇 달을 매달린 사건철에 마침내 붉은 종결 밀랍을 찍던 늦은 밤, 오랜 동반자 {bond_ordo_partner:이/가} 서고 구석에서 귀한 원두 리카프 두 잔을 김이 오르게 내밀었다. 서로를 감시하고 고발하는 제국 기관 속에서, 총구와 조서를 잠시 내려놓고 의심 없이 등을 맡길 수 있는 사람은 이제 {bond_ordo_partner}뿐이다. 회랑 너머 성소의 종소리가 멀리 울리는 사이, 동료가 조용히 지난날의 악몽과 흔들리던 믿음에 대해 입을 열었다.",
    choices: [
      {
        label: "[의지 판정] {bond_ordo_partner}에게 숨겨 두었던 두려움과 회의까지 솔직히 털어놓으며 정신적 방벽을 다진다",
        check: { stat: "WP", diff: 0 },
        critSuccess: {
          text: "깊은 밤 {bond_ordo_partner:와/과} 나눈 진심 어린 대화가 묵은 트라우마를 걷어 냈다. 포탄 충격의 잔흔이 사라지고 어떤 심연 앞에서도 흔들리지 않는 강철의 신경이 자리 잡았다.",
          stats: { WP: 6, Fel: 4 },
          faith: 5,
          corruption: -3,
          removeTags: ["shell_shocked"],
          addTags: ["iron_nerves"],
          align: { humane: 6 }
        },
        success: {
          text: "{bond_ordo_partner} 앞에서 마음속 응어리를 꺼내 놓자 숨통이 트였다. 포탄 충격의 그림자가 옅어지고 두 사람의 공조는 한층 단단해졌다.",
          stats: { WP: 4, Fel: 3 },
          faith: 3,
          removeTags: ["shell_shocked"],
          align: { humane: 4 }
        },
        fail: {
          text: "오래된 경계심 탓에 끝내 속내를 다 열지 못하고 차가운 침묵만 길어져 피로가 겹쳤다. 말없이 리카프만 비우고 어색하게 자리를 떴다.",
          wounds: -4,
          stats: { WP: 1, Fel: -2 }
        }
      },
      {
        label: "[지성 판정] 종결된 사건철의 미심쩍은 여백을 함께 짚어 보며 다음 조사에 쓸 공조 암호를 정비한다",
        check: { stat: "Int", diff: 0 },
        critSuccess: {
          text: "종결 기록의 행간에서 숨은 배후망의 연결 고리를 찾아냈다. {bond_ordo_partner:와/과} 펼친 날카로운 합동 분석이 상부의 깊은 신임을 얻었다.",
          stats: { Int: 6, Inf: 4, WP: 3 },
          align: { dogmatic: 5 }
        },
        success: {
          text: "{bond_ordo_partner:와/과} 사소한 오차까지 깔끔히 대조하며 다음 임무를 위한 완벽한 공조 체계를 세웠다.",
          stats: { Int: 4, Inf: 2 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "피로가 겹쳐 사건철 핵심 수치를 잘못 대조하는 바람에 상부의 가벼운 경고를 받았다. 그래도 {bond_ordo_partner:이/가} 수습을 도와 최악은 피했다.",
          stats: { Inf: -2, Int: 1 }
        }
      },
      {
        label: "무거운 사건 이야기는 덮어 두고 따뜻한 리카프 향기를 음미하며 조용히 밤을 넘긴다",
        effect: {
          text: "{bond_ordo_partner:와/과} 말을 아낀 침묵 속에서 오랜 긴장이 서서히 풀렸다. 내일 다시 차가운 법정과 성소로 나설 힘이 채워졌다.",
          wounds: 4,
          stats: { WP: 3, Fel: 2 },
          faith: 2
        }
      }
    ],
    source: "Dark Heresy / Eisenhorn Series"
  },
  {
    id: "ev_s27_bond_04",
    title: "도약 전의 관측 돔 — 공허 동반자와 나눈 보존식 깡통",
    category: "인연 후속",
    once: true,
    req: {
      minAge: 21,
      allTags: ["bond_void_companion"],
      minTagAge: { bond_void_companion: 3 },
      anyHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "high_lord_terra", "warmaster",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "daemon_prince"
      ]
    },
    reqLabel: "이력: 함선·기계교 동반자(3년+) · 21세+ · 성간 함선 · 비이단 필멸자 · 크리그·야만 행성 제외",
    weight: 34,
    logPremise: "워프 도약 한 시간 전, 관측 돔에서 교대를 마친 공허의 동반자가 보존식 깡통과 차를 내밀었다.",
    text: "워프 도약 경보가 울리기 한 시간 전, 함교 아래 좁은 관측 돔에서 교대 근무를 마친 공허의 동반자 {bond_void_companion:이/가} 찌그러진 보존식 깡통과 미지근한 차를 내밀었다. 두꺼운 방폭 셔터가 천천히 닫히며 먼 별빛을 가리는 동안, 기관실의 낮은 진동만이 두 사람 사이의 침묵을 채운다. 끝없는 항로와 기계음 속에서 몇 해째 생사를 함께해 온 동료가 조용히 겔러 필드 점검 이야기를 꺼내며 긴장을 풀어 주려 한다.",
    choices: [
      {
        label: "[의지 판정] 워프 도약 직전의 서늘한 감각을 함께 견디며 {bond_void_companion:와/과} 호흡을 맞춘다",
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "{bond_void_companion:와/과} 닫히는 방폭 셔터 너머의 어둠을 응시하고도 마음이 고요했다. 워프 흉터의 잔여 떨림이 가라앉고 강철의 신경이 벼려졌다.",
          stats: { WP: 6, Int: 3 },
          corruption: -4,
          removeTags: ["warp_scarred"],
          addTags: ["iron_nerves"],
          align: { humane: 5 }
        },
        success: {
          text: "{bond_void_companion}의 차분한 농담에 맞춰 숨을 고르자 워프의 한기가 물러갔다. 묵은 워프 흉터의 통증도 한결 누그러졌다.",
          stats: { WP: 4, Fel: 3 },
          corruption: -2,
          removeTags: ["warp_scarred"]
        },
        fail: {
          text: "도약 충격과 겔러 필드 진동에 잠시 어지러웠으나, {bond_void_companion:이/가} 어깨를 붙잡아 주어 무사히 자리를 지켰다.",
          wounds: -4,
          stats: { WP: 2 }
        }
      },
      {
        label: "[지성 판정] {bond_void_companion:이/가} 적어 온 항로 오차와 보급 수치를 대조하며 숨은 결함을 미리 잡아낸다",
        check: { stat: "Int", diff: 0 },
        critSuccess: {
          text: "보조 냉각 밸브의 미세한 편차를 도약 전에 완벽히 교정했다. 함선 기관장과 항해 장교 모두 {bond_void_companion:와/과} 맞춘 꼼꼼한 공조를 높이 샀다.",
          stats: { Int: 6, Inf: 5, Fel: 2 },
          align: { dogmatic: 4 }
        },
        success: {
          text: "{bond_void_companion:와/과} 장부의 누락 항목과 정비 일정을 깔끔히 맞물려 항해 중 돌발 사고를 미리 막아 냈다.",
          stats: { Int: 4, Inf: 3 }
        },
        fail: {
          text: "{bond_void_companion:와/과} 도표 오차를 따지다 워프 도약 진동에 휩쓸려 가벼운 타박상을 입고 보고도 늦어져 질책을 들었다.",
          wounds: -4,
          stats: { Inf: -2, Int: 1 }
        }
      },
      {
        label: "말없이 보존식 깡통을 나누어 비우며 방폭 셔터가 닫히는 소리를 함께 듣는다",
        effect: {
          text: "거대한 함선 안에서 {bond_void_companion:와/과} 같은 식탁을 나눌 수 있다면 공허는 그리 춥지 않다.",
          wounds: 4,
          stats: { WP: 3, Fel: 3 },
          align: { humane: 4 }
        }
      }
    ],
    source: "Rogue Trader / Battlefleet Gothic"
  },
  {
    id: "ev_s27_bond_05",
    title: "낡은 작업실의 저녁 차 — 스승의 마지막 실무 비결",
    category: "인연 후속",
    once: true,
    req: {
      minAge: 20,
      allTags: ["bond_mentor"],
      minTagAge: { bond_mentor: 4 },
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTrees: ["navis_navigator", "officio_assassinorum", "living_saint"],
      excludeTags: [
        "bond_mentor_legacy",
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "assassin", "navigator", "ogryn",
        "high_lord_terra", "warmaster", "planetary_governor", "sector_lord", "departmento_head",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "daemon_prince"
      ]
    },
    reqLabel: "이력: 인생의 스승(4년+) · 20세+ · 비이단 필멸자 · 크리그·야만 행성·오그린·최고위 제외",
    weight: 32,
    text: "쉬는 날 저녁, 기름 냄새와 오래된 양피지 냄새가 배어 있는 스승 {bond_mentor}의 소박한 숙소 겸 작업실을 찾았다. 백발이 한층 짙어진 스승은 낡은 주전자에 차를 데우며, 평생 모은 실무 도표와 현장 비망록을 책상 위에 펼쳐 놓았다. 이제 손이 예전처럼 빠르지 않으니 헛된 거드름은 버리고, 살아남아 일을 끝맺는 진짜 요령만 가져가라며 조용히 웃는다.",
    choices: [
      {
        label: "[지성 판정] 스승 {bond_mentor}의 평생 노하우와 현장 판단 기준을 정식으로 전수받아 그 유훈을 잇는다",
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "수십 년의 시행착오가 담긴 핵심 원리를 단숨에 꿰뚫어 보았다. {bond_mentor_legacy:은/는} 흐뭇하게 수첩을 건네며 물러났고, 판세를 읽는 백전노장의 전술안이 열렸다.",
          stats: { Int: 6, WP: 4, Inf: 4 },
          removeTags: ["bond_mentor"],
          addTags: ["bond_mentor_legacy", "tactician_eye"],
          align: { humane: 5 }
        },
        success: {
          text: "{bond_mentor_legacy:이/가} 평생 다듬은 실무 비결을 빠짐없이 받아 적고 정식으로 뒤를 이었다. 노인의 어깨에서 긴 세월의 짐이 내려앉았다.",
          stats: { Int: 5, WP: 3, Inf: 2 },
          removeTags: ["bond_mentor"],
          addTags: ["bond_mentor_legacy"],
          align: { humane: 4 }
        },
        fail: {
          text: "방대한 도표를 옮겨 적다 실수를 저질러 스승 {bond_mentor}의 꾸지람을 듣고 야단맞으며 밤샘 피로만 쌓였다. 아직 정식으로 유훈을 물려받기엔 설익었다는 뼈아픈 자각이 남았다.",
          wounds: -4,
          stats: { Int: 1, Inf: -2 }
        }
      },
      {
        label: "[교섭 판정] 무거운 승계 이야기는 미루고 작업실을 정돈하며 {bond_mentor:와/과} 옛 추억을 나눈다",
        check: { stat: "Fel", diff: 0 },
        critSuccess: {
          text: "웃음소리 속에 작업실이 말끔히 정리되었다. {bond_mentor:은/는} 고마운 눈빛으로 아끼던 인맥 편지 한 통을 덤으로 쥐여 주었다.",
          stats: { Fel: 6, Inf: 4, WP: 3 },
          align: { humane: 7 }
        },
        success: {
          text: "서투르던 초년 시절의 실수담을 주고받으며 밤이 깊도록 웃었다. {bond_mentor}의 안색이 한결 밝아졌다.",
          stats: { Fel: 4, WP: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "{bond_mentor} 앞에서 어색하게 말을 돌리다 섭섭한 마음을 건드려 잔소리를 한 바가지 들었고, 어색한 침묵 속에 자리를 나와야 했다.",
          stats: { Fel: -2, WP: 2 }
        }
      },
      {
        label: "{bond_mentor:이/가} 따라 준 따뜻한 차를 조용히 비우고 다음 방문을 기약하며 작업실을 나선다",
        effect: {
          text: "문밖까지 배웅하는 {bond_mentor}의 야윈 손을 잠시 맞잡았다. 거창한 의식 없이도 가르침은 이미 몸에 배어 있다.",
          stats: { WP: 3, Int: 2 },
          align: { humane: 4 }
        }
      }
    ],
    source: "Imperium Maledictum Core / Warhammer Crime: Bloodlines"
  },
  {
    id: "ev_s27_bond_06",
    title: "감찰 장부 앞의 휴전 — 숙명의 정적과 나눈 뜻밖의 한 잔",
    category: "인연 후속",
    once: true,
    req: {
      minAge: 21,
      maxSocialTier: "elite",
      allTags: ["bond_rival"],
      minTagAge: { bond_rival: 4 },
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTrees: ["navis_navigator", "officio_assassinorum", "living_saint"],
      excludeTags: [
        "bond_rival_resolved",
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "assassin", "navigator", "ogryn",
        "high_lord_terra", "warmaster", "planetary_governor", "sector_lord", "departmento_head",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "daemon_prince"
      ]
    },
    reqLabel: "이력: 숙명의 정적(4년+) · 21세+ · 상류 이하 비이단 필멸자 · 크리그·야만 행성·오그린·최고위 제외",
    weight: 32,
    logPremise: "불시 보급 감사로 구역이 뒤집힌 밤, 야근 서류 더미 너머에서 숙명의 정적과 마주 앉았다.",
    text: "상부의 불시 보급 감사가 떨어져 구역 전체가 발칵 뒤집힌 밤, 야근 서류 더미 너머에서 수년간 사사건건 맞부딪치던 숙명의 정적 {bond_rival:와/과} 마주 앉게 되었다. 둘 중 누구라도 장부 책임을 떠넘기면 상대가 그대로 문책을 뒤집어쓸 판이지만, 막상 뚜껑을 열어 보니 오류의 원인은 무능한 상급 행정국의 지연 통보였다. 피곤에 절어 깃을 풀어 헤친 {bond_rival:이/가} 헛웃음을 치며 탁자 위로 싼 아마섹 잔 하나를 밀어 보낸다.",
    choices: [
      {
        label: "[교섭 판정] 묵은 자존심을 접고 {bond_rival:와/과} 공동 소명서를 작성해 서로를 지키는 정중한 휴전을 맺는다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "{bond_rival_resolved:와/과} 호흡을 맞춰 작성한 완벽한 반박 보고서에 감찰관마저 혀를 내둘렀다. 묵은 악연이 든든한 신뢰로 승화되며 은빛 혀의 품격이 빛났다.",
          stats: { Fel: 6, Inf: 6, Int: 3 },
          removeTags: ["bond_rival"],
          addTags: ["bond_rival_resolved", "silver_tongue"],
          align: { humane: 7 }
        },
        success: {
          text: "{bond_rival_resolved:와/과} 공동 서명을 마치고 잔을 부딪쳤다. 다음에는 정정당당히 실력으로 붙자는 농담과 함께 날 선 원한이 존중으로 매듭지어졌다.",
          stats: { Fel: 5, Inf: 4, WP: 3 },
          removeTags: ["bond_rival"],
          addTags: ["bond_rival_resolved"],
          align: { humane: 5 }
        },
        fail: {
          text: "서류를 조율하다 감정이 격해져 끝내 서로에게 날 선 탓을 돌리고 말았다. 감찰 위기는 간신히 넘겼으나 시말서와 감봉 처분을 떠안았고, {bond_rival:와/과} 맺힌 앙금은 풀리지 않은 채 남았다.",
          stats: { Inf: -3, Fel: -2, WP: 2 }
        }
      },
      {
        label: "[지성 판정] 상급 행정국의 지연 기록을 치밀하게 증빙해 {bond_rival:와/과} 각자의 결백만 깔끔히 분리한다",
        check: { stat: "Int", diff: 0 },
        critSuccess: {
          text: "빈틈없는 수치 대조로 상부의 책임을 명쾌히 가려내자, {bond_rival_resolved}조차 고개를 끄덕이며 경쟁의 패배를 인정했다.",
          stats: { Int: 6, Inf: 5 },
          removeTags: ["bond_rival"],
          addTags: ["bond_rival_resolved"],
          align: { dogmatic: 5 }
        },
        success: {
          text: "감정에 휘둘리지 않고 정확히 장부를 바로잡아 문책을 피했다. {bond_rival:은/는} 씁쓸한 눈빛을 남긴 채 자리에서 물러났다.",
          stats: { Int: 4, Inf: 3 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "철야 계산 끝에 작은 누락이 남아 경징계 경고만 함께 나눠 졌지만, {bond_rival:와/과} 벌이는 승부는 아직 끝나지 않았다.",
          stats: { Int: 2, Inf: -2 }
        }
      },
      {
        label: "말없이 아마섹 한 모금만 받아 마시고 새벽까지 각자의 서류를 처리한 뒤 헤어진다",
        effect: {
          text: "{bond_rival_resolved:와/과} 긴 밤을 함께 버틴 뒤라 예전 같은 살벌한 독기는 사라졌다. 말없는 고개 끄덕임으로 기나긴 악연에 마침표를 찍었다.",
          stats: { WP: 4, Fel: 2 },
          removeTags: ["bond_rival"],
          addTags: ["bond_rival_resolved"]
        }
      }
    ],
    source: "Warhammer Crime: Flesh and Steel / Imperium Maledictum"
  },

  // === Part 2: 평온한 일상 경제 · 소소한 필멸자 딜레마 (6종) ===
  {
    id: "ev_s27_bond_07",
    title: "거주구의 임대료 고지서 — 식수 할증과 세입자 협상",
    category: "일상 경제",
    once: true,
    req: {
      minAge: 18,
      maxSocialTier: "common",
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg", "nocturne"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "astartes", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "assassin",
        "high_lord_terra", "warmaster", "planetary_governor", "sector_lord",
        "heretic", "chaos_aligned"
      ]
    },
    reqLabel: "18세 이상 · 상업 도시 · 일반 시민 이하 · 비폐쇄·비기계교·비이단 · 크리그·녹턴·야만 행성 제외",
    weight: 28,
    text: "분기 말 아침, 좁은 거주구 철문 틈새로 두꺼운 임대료 인상 통지서와 정화수 할증 고지서가 함께 밀려 들어왔다. 구역 관리소는 상층 펌프장 보수 비용을 명목으로 석 달 치 방세와 물값을 한꺼번에 올려 받겠다고 통보했다. 복도에 모인 이웃들은 저마다 한숨을 내쉬며 고지서를 흔들지만, 관리인의 차가운 장부 앞에 선뜻 나서는 이가 없다.",
    choices: [
      {
        label: "[교섭 판정] 이웃들의 연명부를 모아 관리소장과 담판을 지어 할증률 인하를 끌어낸다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "조리 있는 항의와 연대 서명이 통해 부당한 할증안이 전면 철회되었고 묵은 연체 이자마저 탕감받았다. 복도 이웃들의 뜨거운 박수 속에 굳건한 신망을 쌓았다.",
          stats: { Fel: 6, Inf: 6, WP: 3 },
          removeTags: ["imperial_debt"],
          align: { humane: 7 }
        },
        success: {
          text: "끈질긴 설득 끝에 식수 할증을 절반으로 깎고 분납 약정까지 받아 냈다. 복도 이웃들이 고마움을 담아 건넨 인사가 마음을 데웠다.",
          stats: { Fel: 4, Inf: 3 },
          removeTags: ["imperial_debt"],
          align: { humane: 5 }
        },
        fail: {
          text: "관리소장이 소란 주동자로 눈여겨보며 연체 가산금을 얹었다. 얇아진 지갑에 부담이 무겁게 내려앉았다.",
          stats: { Inf: -2, WP: 2 }
        },
        critFail: {
          text: "감정이 격해져 언성이 높아지자 관리소가 곧장 보증금 몰수와 위약금을 청구했다. 억울하지만 당장 갚을 길 없는 거액의 채무를 떠안았다.",
          stats: { Inf: -4, Fel: -2 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "[지성 판정] 지난 분기 정화수 검침 기록과 구역 조례를 대조해 과다 청구 항목을 조목조목 따진다",
        check: { stat: "Int", diff: 0 },
        critSuccess: {
          text: "장부에 숨겨진 이중 부과 실수를 정확히 짚어 내자 관리소가 서둘러 환급 전표를 끊어 주었다. 묵은 채무까지 말끔히 덜어 냈다.",
          stats: { Int: 6, Inf: 4 },
          removeTags: ["imperial_debt"],
          align: { dogmatic: 4 }
        },
        success: {
          text: "조례 위반 소지를 지적하자 관리인이 꼬리를 내리고 정상 요금으로 고지서를 고쳐 적어 주었다.",
          stats: { Int: 4, WP: 2 }
        },
        fail: {
          text: "복잡한 제국 행정 조항에 발목을 잡혀 시간만 허비한 끝에 고지서 금액을 고스란히 물어야 했다.",
          stats: { Int: 1, Inf: -2 }
        },
        critFail: {
          text: "서류 오기 탓에 오히려 구역 조례 위반 과태료까지 덧붙어 감당하기 힘든 거액의 채무를 떠안았다.",
          stats: { Int: -1, Inf: -4 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "다툼을 피하고 식비와 난방비를 줄여 올려 받은 방세와 물값을 조용히 맞춰 낸다",
        effect: {
          text: "몇 주간 얇은 수프와 찬물로 버티며 고지서를 정산했다. 서글프지만 쫓겨나지 않고 지붕을 지킨 것만으로 다행이다.",
          wounds: -2,
          stats: { WP: 3, T: 1 }
        }
      }
    ],
    source: "Warhammer Crime: Bloodlines / Imperium Maledictum"
  },
  {
    id: "ev_s27_bond_08",
    title: "생귀날라의 붉은 촛불 — 축일의 작은 선물과 구호 상자",
    category: "일상 축일",
    once: true,
    req: {
      minAge: 18,
      excludeRealms: ["mechanicus", "heretic"],
      excludeWorlds: ["krieg", "nocturne"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "dreadnought",
        "daemon_prince", "assassin",
        "mechanicus", "magos", "fabricator_locum", "fabricator_general",
        "heretic", "chaos_aligned"
      ]
    },
    reqLabel: "18세 이상 · 제국 도시 · 비기계교·비이단 (드레드노트·쿠스토데스·그레이 나이트·암살청·크리그·녹턴 제외)",
    weight: 28,
    textVariants: [
      {
        req: { anyTags: ["astartes"] },
        text: "대천사 생귀니우스의 희생을 기리는 생귀날라 축일이 돌아오자, 챕터 성당과 요새 회랑에도 진홍빛 휘장과 장엄한 밀랍초가 내걸렸다. 전우들과 함께하는 영예의 만찬과 수도회 철야 묵념 속에서, 1만 년 전 황제 폐하를 위해 날개를 꺾였던 프라이마크의 숭고한 헌신을 되새긴다."
      },
      {
        req: { minRoleBand: "command_elite" },
        text: "대천사 생귀니우스의 희생을 기리는 생귀날라 축일이 돌아오자, 대성당과 총독궁 연회장에도 진홍빛 휘장과 수천 개의 밀랍초가 장엄하게 내걸렸다. 성역의 지도자들과 귀족들이 모이는 생귀날라 자선 연회에서 하층 구호 기금을 넉넉히 희사하고 군민의 신심을 북돋을지, 아니면 소란스러운 연회를 뒤로하고 내실에서 고요히 묵상할지 결단해야 한다."
      }
    ],
    text: "대천사 생귀니우스의 희생을 기리는 생귀날라 축일이 돌아오자, 잿빛 거리와 예배당 처마마다 붉은 천과 작은 밀랍초가 내걸렸다. 일 년에 한 번뿐인 축일이라 이웃과 동료들 사이에서는 소박한 향신 과자나 따뜻한 외투를 나누고, 예배당 구호 상자에 제국 스론 동전을 넣는 풍습이 이어진다. 빠듯한 주머니 사정을 생각하면 동전 한 닢도 아쉽지만, 찬 바람 부는 겨울밤에 작은 온기를 보탤지 고민이 깊어진다.",
    choices: [
      {
        label: "[교섭 판정] 아껴 둔 스론 동전을 털어 작은 선물과 구호 기부를 나누며 이웃들과 축일을 함께한다",
        req: { maxRoleBand: "specialist_officer", excludeTags: ["astartes", "living_saint", "saint_vessel"] },
        check: { stat: "Fel", diff: 0 },
        critSuccess: {
          text: "정성껏 준비한 과자와 모포가 추위에 떨던 이웃들의 얼굴에 환한 미소를 피워 냈다. 축일 밤의 따뜻한 평판이 구역 곳곳에 잔잔히 퍼졌다.",
          stats: { Fel: 6, Inf: 4, WP: 3 },
          faith: 6,
          align: { humane: 8 }
        },
        success: {
          text: "지갑은 가벼워졌으나 주고받은 축복 인사와 따뜻한 차 한 잔이 긴 겨울을 버틸 기운을 채워 주었다.",
          stats: { Fel: 4, WP: 3 },
          faith: 4,
          align: { humane: 6 }
        },
        fail: {
          text: "선물 값을 치르느라 생활비가 빠듯해졌지만, 예배당 촛불 앞에서 나눈 온기만큼은 아깝지 않았다.",
          stats: { Fel: 2, Inf: -1 },
          faith: 3,
          align: { humane: 4 }
        }
      },
      {
        label: "[의지 판정] 생귀니우스 영예 만찬에서 형제들과 순례 수비대의 노고를 기리고 수도회 묵념을 올린다",
        req: { anyTags: ["astartes"] },
        check: { stat: "WP", diff: 0 },
        critSuccess: {
          text: "챕터 성가를 합창하며 기울인 영예의 잔 끝에 형제들의 결속이 한층 뜨거워졌고, 수비대 필멸자들도 천사들의 격려 속에 두려움을 떨쳐 냈다.",
          stats: { WP: 6, Fel: 4, Inf: 5 },
          faith: 8,
          align: { dogmatic: 6, humane: 4 }
        },
        success: {
          text: "묵묵한 수도회 묵념과 영예 만찬을 통해 대천사의 고귀한 희생을 기리며 전투 서약을 새로 다졌다.",
          stats: { WP: 4, Inf: 3 },
          faith: 5,
          align: { dogmatic: 5 }
        },
        fail: {
          text: "지난 전역에서 스러진 형제들의 이름이 묵념 속에 겹치며 무거운 고독이 어깨를 눌렀다.",
          wounds: -4,
          stats: { WP: 1, Fel: -2 },
          faith: 3
        }
      },
      {
        label: "[교섭 판정] 대성당과 총독궁의 생귀날라 자선 연회를 주재하고 막대한 구호 기금을 희사한다",
        req: { minRoleBand: "command_elite", excludeTags: ["astartes"] },
        check: { stat: "Fel", diff: 0 },
        critSuccess: {
          text: "고위 귀족과 성직자들 앞에서 솔선해 거액의 구호 기금을 내놓자 각 가문과 길드의 기부가 물밀듯 뒤따랐다. 자선 연회의 미담이 성계 전역의 민심을 따뜻하게 어루만졌다.",
          stats: { Fel: 6, Inf: 6, WP: 3 },
          faith: 7,
          align: { humane: 8 }
        },
        success: {
          text: "품격 있는 연설과 넉넉한 구호 희사로 성역의 가난한 이들에게 따뜻한 겨울을 선물하고 높은 평판을 얻었다.",
          stats: { Fel: 4, Inf: 3 },
          faith: 5,
          align: { humane: 6 }
        },
        fail: {
          text: "연회 준비 비용과 파벌 간 체면 다툼에 적잖은 영향력을 소모했으나, 구호 기금만큼은 무사히 전달되었다.",
          stats: { Inf: -3, Fel: 1 },
          faith: 3,
          align: { humane: 4 }
        }
      },
      {
        label: "[의지 판정] 화려한 축일 의전 대신 성소 철야 기도에 참여해 대천사의 헌신을 묵상한다",
        check: { stat: "WP", diff: 0 },
        critSuccess: {
          text: "수백 개의 촛불이 흔들리는 고요한 밤, 잡념과 마음의 그늘이 맑게 가라앉으며 깊은 영적 평온을 얻었다.",
          stats: { WP: 6 },
          faith: 8,
          corruption: -3,
          align: { dogmatic: 6 }
        },
        success: {
          text: "차분한 성가 속에서 한 해의 피로를 씻어 내고 흔들림 없는 신앙심을 다졌다.",
          stats: { WP: 4 },
          faith: 5,
          corruption: -1,
          align: { dogmatic: 4 }
        },
        fail: {
          text: "찬 돌바닥에 무릎을 꿇고 밤을 새우다 다리가 저렸으나, 경건한 마음으로 축일을 마무리했다.",
          wounds: -2,
          stats: { WP: 2 },
          faith: 3
        }
      },
      {
        label: "분수에 넘치는 지출을 삼가고 아껴 둔 스론 동전을 다음 분기 비상금으로 챙겨 둔다",
        req: { maxRoleBand: "specialist_officer", excludeTags: ["astartes", "living_saint", "saint_vessel"] },
        effect: {
          text: "창밖으로 들려오는 축일 종소리를 들으며 조용히 가계부를 정리했다. 내일을 대비하는 냉정함도 제국 시민의 미덕이다.",
          stats: { Int: 3, WP: 2 }
        }
      },
      {
        label: "소란스러운 모임을 뒤로하고 고요한 예배당 구석에서 생귀니우스의 희생을 기리며 밤을 보낸다",
        effect: {
          text: "촛불이 흔들리는 침묵 속에서 지나온 세월을 돌아보며, 인류를 위해 쓰러진 순교자들을 마음속으로 추모했다.",
          stats: { WP: 3, Int: 2 },
          faith: 3
        }
      }
    ],
    source: "Lexicanum: Sanguinala / Warhammer Crime"
  },
  {
    id: "ev_s27_bond_09",
    title: "누렇게 바랜 차용증 — 길드 채무 감사와 정산의 갈림길",
    category: "일상 경제",
    once: true,
    req: {
      minAge: 18,
      maxSocialTier: "common",
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg", "nocturne"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "astartes", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "assassin", "ogryn",
        "mechanicus", "magos", "fabricator_locum", "fabricator_general",
        "cardinal", "canoness", "inquisitor", "lord_inquisitor",
        "rt_lord_captain", "knight_high_king", "planetary_governor", "sector_lord",
        "high_lord_terra", "warmaster", "heretic", "chaos_aligned"
      ]
    },
    reqLabel: "18세 이상 · 상업 도시 · 일반 시민 이하 · 비폐쇄·비기계교·비이단 필멸자 · 크리그·녹턴·야만·오그린 제외",
    weight: 34,
    text: "지역 상업 길드의 정기 채무 감사를 앞두고, 낡은 문서함에서 몇 해 전 밀랍 인장이 찍힌 오래된 차용증과 미정산 어음 묶음이 발견되었다. 이자 계산이 겹쳐 눈덩이처럼 불어난 원금 탓에 당장 상환하지 않으면 급료와 인맥이 통째로 압류될 위기다. 길드 회계 서기관이 주판알을 튕기며 차가운 눈빛으로 변제 방안을 묻고 있다.",
    choices: [
      {
        label: "[채무자 전용 · 교섭 판정] 묵은 거액의 채무를 길드 공익 노역과 분할 보증으로 묶어 일괄 청산한다",
        req: { allTags: ["imperial_debt"] },
        check: { stat: "Fel", diff: 0 },
        critSuccess: {
          text: "성실한 상환 계획과 거래처 보증이 길드 장로의 마음을 움직였다. 거액의 채무가 말끔히 소각되었고, 신용을 지켜 낸 정직한 평판이 상업가 곳곳에 퍼졌다.",
          stats: { Fel: 6, Inf: 6, WP: 4 },
          removeTags: ["imperial_debt"],
          align: { humane: 5 }
        },
        success: {
          text: "까다로운 이자 조항을 조정해 묵은 거액의 채무를 깨끗이 청산했다. 붉은 압류 딱지를 떼어 낸 날, 몇 년 만에 깊게 숨을 들이쉬었다.",
          stats: { Fel: 4, Inf: 3, WP: 3 },
          removeTags: ["imperial_debt"]
        },
        fail: {
          text: "일부 원금만 겨우 깎는 데 그쳐 부채의 굴레를 완전히 벗지는 못했으나, 당장의 압류 집행은 미루었다.",
          stats: { WP: 2, Inf: -2 }
        }
      },
      {
        label: "[지성 판정] 낡은 어음의 배서 날짜와 복리 조항을 낱낱이 대조해 위법한 이자 청구를 무효화한다",
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "길드 서기관조차 놓친 시효 만료 어음과 중복 이자를 정확히 밝혀냈다. 채무가 깔끔히 소멸한 데다 회계 감사의 신임까지 얻었다.",
          stats: { Int: 6, Inf: 5 },
          removeTags: ["imperial_debt"],
          align: { dogmatic: 5 }
        },
        success: {
          text: "오래된 장부의 계산 착오를 조목조목 짚어 내어 부당한 청구액을 말끔히 지워 냈다.",
          stats: { Int: 4, Inf: 2 },
          removeTags: ["imperial_debt"]
        },
        fail: {
          text: "서기관의 노련한 법령 해석에 밀려 감사 수수료만 떼이고 기한 유예만 겨우 받아 냈다.",
          stats: { Int: 1, Inf: -3 }
        },
        critFail: {
          text: "서기관의 반박에 말려 연체 위약금과 감사 수수료가 한꺼번에 확정되면서 감당하기 힘든 거액의 채무를 떠안았다.",
          stats: { Int: -1, Inf: -4 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "자존심을 굽히고 소박한 저축을 털어 원금 일부를 선납하며 감사 기한을 연장한다",
        effect: {
          text: "호주머니는 텅 비었으나 정직하게 장부를 마주한 태도 덕분에 압류만은 면했다. 천천히 갚아 나갈 숨통이 트였다.",
          stats: { WP: 3, Fel: 2 }
        }
      }
    ],
    source: "Imperium Maledictum / Warhammer Crime: Grim Repast"
  },
  {
    id: "ev_s27_bond_10",
    title: "골목 이발외과의의 약병 — 만성 기침과 해독 처방",
    category: "일상 건강",
    once: true,
    req: {
      minAge: 18,
      maxSocialTier: "common",
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg", "nocturne"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeBodyClasses: ["augmetic", "transhuman", "dreadnought", "daemonic"],
      excludeTrees: ["mechanicus"],
      excludeTags: [
        "custodes", "grey_knight", "astartes", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "assassin",
        "mechanicus", "magos", "fabricator_locum", "fabricator_general",
        "cardinal", "canoness", "inquisitor", "lord_inquisitor",
        "rt_lord_captain", "knight_high_king", "planetary_governor", "sector_lord",
        "high_lord_terra", "warmaster", "heretic", "chaos_aligned"
      ]
    },
    reqLabel: "18세 이상 · 상업 도시 · 일반 시민 이하 · 비기계화·비폐쇄·비기계교·비이단 필멸자 · 크리그·녹턴·야만 제외",
    weight: 32,
    text: "환기구 매연과 눅눅한 안개가 겹친 환절기가 되자 목 깊은 곳에서 쇳소리 섞인 기침이 좀처럼 가라앉지 않는다. 구역 모퉁이에서 수십 년째 약초와 정화 증류액을 달여 파는 늙은 이발외과의가 청진기를 대 보더니 혀를 끌끌 찬다. 기계교의 비싼 의체 시술을 받을 형편이 못 된다면, 지금이라도 폐에 쌓인 독기를 빼내는 증기 요법과 정화 약제를 꾸준히 들여야 오래 버틸 것이라고 일러 준다.",
    choices: [
      {
        label: "[지성 판정] 약병의 성분과 증기 흡입 주기를 꼼꼼히 따져 부작용 없이 폐부 독소를 정화한다",
        check: { stat: "Int", diff: 0 },
        critSuccess: {
          text: "정확한 용량 조절과 꾸준한 섭생 덕분에 가슴을 짓누르던 쇳소리 기침이 감쪽같이 멎었다. 몸에 배어 있던 만성 독소까지 말끔히 빠져나갔다.",
          wounds: 10,
          stats: { T: 5, Int: 4 },
          removeTags: ["chronic_toxins"]
        },
        success: {
          text: "약사의 처방을 성실히 따른 보람이 있어 호흡이 한결 가벼워졌다. 묵은 만성 독소 증세가 크게 씻겨 내려갔다.",
          wounds: 6,
          stats: { T: 3, Int: 2 },
          removeTags: ["chronic_toxins"]
        },
        fail: {
          text: "독한 약초 냄새에 속이 뒤집혀 며칠 고생했으나, 기침만은 예전보다 조금 누그러졌다.",
          wounds: -3,
          stats: { T: 1 }
        }
      },
      {
        label: "[교섭 판정] 늙은 이발외과의와 말벗이 되어 구역 소식을 나누며 정성스러운 특별 조제약을 부탁한다",
        check: { stat: "Fel", diff: 0 },
        critSuccess: {
          text: "외로웠던 노약사가 반색하며 아껴 둔 상급 정화 증류액을 헐값에 내어 주었다. 막혔던 숨통이 트이고 만성 독소마저 깨끗이 치유되었다.",
          wounds: 8,
          stats: { Fel: 5, T: 4 },
          removeTags: ["chronic_toxins"],
          align: { humane: 5 }
        },
        success: {
          text: "오랜 이웃 이야기를 나누다 보니 노약사가 정성껏 달인 해독 탕약을 넉넉히 싸 주었다. 몸의 독기가 서서히 빠져나갔다.",
          wounds: 5,
          stats: { Fel: 3, T: 2 },
          removeTags: ["chronic_toxins"],
          align: { humane: 3 }
        },
        fail: {
          text: "농담이 엇나가 노약사의 심기를 건드리는 바람에 약방에서 쫓겨나듯 나왔고, 독한 기침만 더 심해졌다.",
          wounds: -4,
          stats: { Fel: -2 }
        }
      },
      {
        label: "값비싼 해독 처방은 사양하고 저렴한 박하 연고와 따뜻한 소금물 양치로 버티기로 한다",
        effect: {
          text: "당장 큰돈을 쓰지 않고 목을 축이며 기침을 달랬다. 완벽히 낫진 않아도 일과를 이어 갈 만큼은 진정되었다.",
          wounds: 3,
          stats: { WP: 2, T: 1 }
        }
      }
    ],
    source: "Warhammer Crime: Bloodlines / Dark Heresy: Medicae Lore"
  },
  {
    id: "ev_s27_bond_11",
    title: "중고 데이터 슬레이트 좌판 — 낡은 회고록과 금서 소책자",
    category: "일상 문화",
    once: true,
    req: {
      minAge: 18,
      maxSocialTier: "common",
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg", "nocturne"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "astartes", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "assassin", "ogryn",
        "mechanicus", "magos", "fabricator_locum", "fabricator_general",
        "cardinal", "canoness", "inquisitor", "lord_inquisitor",
        "rt_lord_captain", "knight_high_king", "planetary_governor", "sector_lord",
        "high_lord_terra", "warmaster", "heretic", "chaos_aligned"
      ]
    },
    reqLabel: "18세 이상 · 상업 도시 · 일반 시민 이하 · 비폐쇄·비기계교·비이단 필멸자 · 크리그·녹턴·야만·오그린 제외",
    weight: 28,
    text: "휴일 오후, 중고 데이터 슬레이트와 낡은 종이책을 쌓아 둔 구역 고물 상점을 구경하다가 회계 교본 사이에 끼어 있는 얇은 인쇄 소책자를 발견했다. 표지에는 닳아 버린 검열 인장이 찍혀 있는데, 펼쳐 보니 백 년 전 은퇴한 제국 병참 장교가 몰래 쓴 연애 회고록이자 평범한 시민들의 소소한 일상을 담은 비인가 수기다. 이단적 내용은 눈을 씻고 찾아봐도 없지만, 행정청 허가 번호가 빠진 책자를 품에 넣는 것 자체가 제국에서는 꽤 아슬아슬한 일탈이다.",
    choices: [
      {
        label: "[지성 판정] 낡은 데이터 슬레이트 한 대와 함께 소책자를 사들여 밤늦도록 행간의 옛 역사를 읽어 본다",
        check: { stat: "Int", diff: 0 },
        critSuccess: {
          text: "백 년 전 평범한 시민들이 남긴 섬세한 기록 속에서 세월이 흘러도 변치 않는 인간미와 행성의 숨은 연혁을 깊이 깨달았다.",
          stats: { Int: 6, WP: 4, Fel: 3 },
          align: { humane: 6 }
        },
        success: {
          text: "조용한 등불 아래에서 낡은 연애 수기를 끝까지 읽었다. 거대한 전쟁사엔 적히지 않은 소소한 삶이 마음을 따뜻하게 적셨다.",
          stats: { Int: 4, Fel: 3 },
          align: { humane: 4 }
        },
        fail: {
          text: "오래된 활자가 절반쯤 지워진 불량 슬레이트에 쌈짓돈만 날리고 밤새 눈만 버렸다.",
          wounds: -4,
          stats: { Int: 1, Inf: -2 }
        }
      },
      {
        label: "[교섭 판정] 상점 주인에게 검열 규정 위반의 위험을 넌지시 일러 주며 조용히 보관하도록 권한다",
        check: { stat: "Fel", diff: 0 },
        critSuccess: {
          text: "단속의 칼날 대신 친절한 귀띔으로 위기를 막아 주자, 상점 주인이 감사하며 숨겨 둔 희귀 제국 사료 슬레이트를 선물로 건넸다.",
          stats: { Fel: 5, Int: 4, Inf: 3 },
          align: { humane: 6 }
        },
        success: {
          text: "주인은 안도의 한숨을 쉬며 소책자를 서랍 깊숙이 치우고, 단골 할인 약조와 감사의 인사를 전했다.",
          stats: { Fel: 4, Inf: 2 },
          align: { humane: 4 }
        },
        fail: {
          text: "주인이 괜히 밀고자로 오해해 경계하는 바람에 어색하게 가게를 나서야 했다.",
          stats: { Fel: -1, WP: 2 }
        }
      },
      {
        label: "규정에 어긋난 인쇄물에 엮이지 않도록 조용히 제자리에 꽂아 두고 발길을 돌린다",
        effect: {
          text: "쓸데없는 호기심이 화를 부르는 법이다. 정식 인가를 받은 성인전 슬레이트만 한 권 고른 뒤 차분히 상점을 나섰다.",
          stats: { WP: 3, Int: 1 },
          faith: 2,
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Warhammer Crime: No Good Men / Ciaphas Cain Novels"
  },
  {
    id: "ev_s27_bond_12",
    title: "심야 리카프 찻집의 노병 — 퇴역 상병과 나눈 긴 밤",
    category: "일상 인연",
    once: true,
    req: {
      minAge: 18,
      excludeHabitats: ["void"],
      excludeRealms: ["mechanicus", "heretic"],
      excludeWorlds: ["krieg", "nocturne"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "dreadnought",
        "daemon_prince", "assassin",
        "mechanicus", "magos", "fabricator_locum", "fabricator_general",
        "heretic", "chaos_aligned"
      ]
    },
    reqLabel: "18세 이상 · 제국 도시 · 비기계교·비이단 (드레드노트·쿠스토데스·그레이 나이트·암살청·크리그·녹턴 제외)",
    weight: 30,
    textVariants: [
      {
        req: { anyTags: ["astartes"] },
        text: "전초 기지 외곽의 밤샘 순찰을 마치고 돌아오던 자정 무렵, 낡은 군용 외투를 걸친 늙은 전직 가드맨 노병이 기지 휴게실 벽난로 옆에서 찻잔을 데우고 있었다. 투박한 놋쇠 의수로 찻잔을 감싼 그는 수십 년 전 아스타르테스의 궤도 강하 지원 속에 살아남은 퇴역 상병으로, 초인의 위용 앞에서도 공포 대신 조용한 경외감으로 말없이 목례를 올린다."
      },
      {
        req: { minRoleBand: "command_elite" },
        text: "야간 전선 시찰과 작전 보고를 마치고 돌아오는 자정 무렵, 주둔지 외곽의 좁은 리카프 찻집 처마 아래에 낡은 군용 외투를 걸친 노병이 앉아 있었다. 투박한 놋쇠 의수로 찻잔을 감싼 그는 오래전 변방 전선에서 싸웠던 아스트라 밀리타룸 퇴역 상병으로, 밤늦도록 순찰 도는 지휘관의 그림자를 알아보고 뻣뻣한 의수를 들어 정중히 거수경례를 올린다."
      }
    ],
    text: "야근과 순찰을 마치고 돌아오는 자정 무렵, 증기가 모락모락 피어오르는 좁은 심야 리카프 찻집 구석에 낡은 군용 외투를 걸친 노병이 앉아 있다. 투박한 놋쇠 의수로 찻잔을 감싼 그는 오래전 변방 전선에서 제대한 아스트라 밀리타룸 퇴역 상병으로, 잠들지 못하는 밤이면 늘 이곳에 나와 뜨거운 리카프를 홀짝인다고 한다. 환풍기 소리와 물방울 소리만 잔잔히 울리는 새벽, 노병이 씁쓸하게 웃으며 옆자리 빈 의자를 턱으로 가리킨다.",
    choices: [
      {
        label: "[의지 판정] 노병 옆에 앉아 리카프 한 잔을 대접하며 전장의 악몽과 살아남은 자의 무게를 함께 나눈다",
        req: { excludeTags: ["astartes"] },
        check: { stat: "WP", diff: 0 },
        critSuccess: {
          text: "살아 있다는 건 부끄러운 일이 아니라는 노병의 담담한 위로가 얼어붙은 가슴을 녹였다. 오랜 포탄 충격이 말끔히 가라앉고 깊은 평온이 찾아왔다.",
          wounds: 5,
          stats: { WP: 6, Fel: 4 },
          faith: 3,
          removeTags: ["shell_shocked"],
          align: { humane: 7 }
        },
        success: {
          text: "서로의 흉터와 잠 못 이루는 밤 이야기를 나누며 새벽까지 잔을 기울였다. 가슴속에 묵혀 둔 긴장이 한결 가벼워졌다.",
          wounds: 3,
          stats: { WP: 4, Fel: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "노병의 비극적인 참호 이야기에 옛 상처와 불안이 함께 흔들리며 밤새 뜬눈으로 지새워 심신이 지쳤다.",
          wounds: -4,
          stats: { WP: -1, Fel: 1 },
          align: { humane: 3 }
        }
      },
      {
        label: "[의지 판정] 걸음을 멈추고 노병이 지켜 낸 옛 전역의 기억을 묵묵히 경청하며 전사들에게 묵념을 바친다",
        req: { anyTags: ["astartes"] },
        check: { stat: "WP", diff: 0 },
        critSuccess: {
          text: "이름 없이 스러진 필멸자 병사들의 희생이 스페이스 마린의 기억에 깊이 새겨졌다. 노병은 천사가 자신의 전우들을 기억해 준다는 사실에 눈시울을 붉혔다.",
          stats: { WP: 6, Fel: 4, Inf: 3 },
          faith: 4,
          align: { humane: 7 }
        },
        success: {
          text: "필멸자가 걸어온 고단한 전장의 세월에 초인의 무거운 고개가 잠깐 숙여졌다. 늙은 병사의 굽은 어깨가 경외 속에 조금 펴졌다.",
          stats: { WP: 4, Fel: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "수십 년 전 구원하지 못했던 필멸자 전우들의 잔상이 스쳐 가며 무거운 고독이 오래 남았다.",
          wounds: -4,
          stats: { WP: -1 },
          align: { humane: 3 }
        }
      },
      {
        label: "[교섭 판정] 노병이 겪은 옛 전선과 행성 보급선의 실전 경험을 경청하며 소소한 지혜를 묻는다",
        check: { stat: "Fel", diff: 0 },
        critSuccess: {
          text: "교본에는 한 줄도 없는 야전 생존 요령과 부대 처세술을 밤새 귀동냥했다. 노병은 모처럼 말벗을 만났다며 활짝 웃었다.",
          stats: { Fel: 5, Int: 4, WP: 3 },
          align: { humane: 5 }
        },
        success: {
          text: "투박한 입담 속에 담긴 노병의 생생한 경험담이 머릿속에 또렷이 남았다.",
          stats: { Fel: 3, Int: 3 },
          align: { humane: 3 }
        },
        fail: {
          text: "노병의 긴 하소연을 밤새 들어 주다 다음 날 복무 시간에 늦어 상부의 꾸지람과 피로를 떠안았다.",
          wounds: -4,
          stats: { Inf: -1, Fel: 1 }
        }
      },
      {
        label: "노병의 찻값을 주인에게 치르거나 말없이 경의를 표한 뒤 방해하지 않고 밤거리로 나선다",
        effect: {
          text: "뒤돌아보지 않았지만 노병이 올린 서투르고도 단단한 경례가 밤공기 속에 오래 남았다.",
          stats: { WP: 3, Fel: 2 },
          align: { humane: 4 }
        }
      }
    ],
    source: "Gaunt's Ghosts / Only War / Warhammer Crime"
  }
];
