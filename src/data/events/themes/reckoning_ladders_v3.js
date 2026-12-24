// 분기 사건 — v3.0 Phase 2 복리 압박(reckoning) · 4대 도약 사다리 · 청산 결과 · 영구 상흔 에코 (22종)
export default [
  // ===========================================================================
  // 1. 4대 도약 사다리 진입 · 확장 사건 (4종: ev_v3_leap_01 ~ 04)
  // ===========================================================================
  {
    id: "ev_v3_leap_01",
    title: "길드 인장의 초대 — 빚으로 여는 상층 회랑",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 18,
      maxCareerTier: 4,
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg", "feral"],
      excludeTrees: ["custodes", "grey_knights", "astartes", "chaos"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["ladder_guild", "campaign_active", "astartes", "custodes", "grey_knight", "heretic", "chaos_aligned", "dreadnought", "living_saint", "sister_of_silence"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true }
    },
    reqLabel: "18세 이상 · Tier 4 이하 필멸자 · 전역 중/크리그/야만/초인/성인/침묵의 자매/카오스 제외 · 정착지 상권 · 길드 후원 약정 미보유",
    weight: 28,
    logPremise: "상업 길드와 아드미니스트라툼 서기관이 추천서와 자금을 미끼로 후원 약정을 제안했다.",
    text: "밀랍 인장이 마르지 않은 양피지 계약서가 집무탁 위로 미끄러져 들어왔다. 거대 상업 길드와 아드미니스트라툼 감사관들이 그대의 야심에 자금을 붓고 추천서를 열어 주겠다고 제안한 것이다. 상층 회랑의 출입증이 손에 닿을 듯 가깝지만, 어음 뒷면에는 해마다 불어나는 복리 채무 조항이 붉은 잉크로 박혀 있다.",
    choices: [
      {
        label: "[교섭 판정] 이자율을 깎고 더 큰 추천권까지 조건에 끼워 넣는다",
        check: { stat: "Fel", diff: -6 },
        critSuccess: {
          text: "날카로운 화술과 장부 분석으로 길드 대리인들의 기세를 꺾었다. 우대 추천서와 초기 자본을 넉넉히 확보하면서도 채무 부담을 최소화하는 데 성공했다.",
          stats: { Inf: 6, Fel: 4, Int: 2 },
          addLadder: "ladder_guild",
          reckoning: { debt: 10 },
          addTags: ["silver_tongue"],
          align: { ruthless: 4 }
        },
        success: {
          text: "장부 구석의 독소 조항을 몇 줄 지워 내며 체면을 챙겼다. 후원 약정이 체결되면서 상위 회랑으로 통하는 길이 활짝 열렸다.",
          stats: { Inf: 4, Fel: 3 },
          addLadder: "ladder_guild",
          reckoning: { debt: 14 },
          align: { ruthless: 2 }
        },
        fail: {
          text: "무리한 조건을 요구했다가 감사관의 심기를 건드렸다. 추천권은 무산되었고, 그간의 검토 비용이라는 명목으로 빚과 앙금만 먼저 장부에 올랐다.",
          stats: { Fel: -2, Inf: -2 },
          reckoning: { debt: 16, rivals: 6 }
        },
        critFail: {
          text: "오만한 언사가 길드 원로원의 분노를 샀다. 문밖으로 쫓겨난 것도 모자라 보증금 몰수와 모멸스러운 채무 기록이 섹터 상인망 전체에 퍼졌다.",
          wounds: -8,
          stats: { Fel: -3, Inf: -4 },
          reckoning: { debt: 24, rivals: 12 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "표준 길드 후원 약정에 서명하고 즉시 권위와 자원을 받아들인다",
        effect: {
          text: "청동 인장을 약정서에 내리찍었다. 당장 쓸 수 있는 추천서와 거래 자본이 쏟아졌지만, 해마다 돌아오는 상환 기일이 목줄처럼 조여 올 것이다.",
          stats: { Inf: 4, Fel: 3, Int: 1 },
          addLadder: "ladder_guild",
          reckoning: { debt: 20 },
          align: { ruthless: 3 }
        }
      },
      {
        label: "복리 채무의 덫을 경계하며 계약서를 정중히 돌려보낸다",
        effect: {
          text: "달콤한 지름길에서 한 걸음 물러났다. 폭발적인 도약 기회는 사라졌으나, 제국 관료의 빚에 영혼을 저당 잡히지는 않았다.",
          stats: { WP: 2 },
          faith: 1,
          align: { dogmatic: 2 }
        }
      }
    ],
    source: "Dark Heresy 2e: Guild Patronage / Imperial Administratum"
  },
  {
    id: "ev_v3_leap_02",
    title: "검열을 피한 봉인 컨테이너 — 냉무역의 문턱",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 18,
      maxCareerTier: 5,
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeTrees: ["custodes", "grey_knights", "living_saint", "astartes"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["ladder_cold_trade", "campaign_active", "custodes", "grey_knight", "living_saint", "sister_of_silence", "astartes", "dreadnought"],
      sceneNeeds: { hasSpaceportTraffic: true }
    },
    reqLabel: "18세 이상 · Tier 5 이하 필멸자 · 전역 중/크리그/초인/성인/침묵의 자매 제외 · 우주항 · 냉무역 미보유",
    weight: 28,
    logPremise: "우주항 봉인 구획에서 밀수업자가 미등록 외계 유물 거래망의 열쇠를 내밀었다.",
    text: "서보 스컬의 탐조등이 비껴가는 항만 격납고 구석에서 납으로 감싼 컨테이너가 낮게 웅웅거렸다. 정체를 숨긴 냉무역 중개인이 제노스 유물과 미등록 고대 유물 유통망에 합류하라고 속삭인다. 단숨에 막대한 부와 영향력을 거머쥘 통로이지만, 발각되는 순간 이단심문소의 눈초리가 등 뒤에 꽂힌다.",
    choices: [
      {
        label: "[지성 판정] 적하의 진위와 밀수 항로를 꿰뚫어 보고 주도권을 쥔다",
        check: { stat: "Int", diff: -8 },
        critSuccess: {
          text: "컨테이너 봉인에 숨은 위조 부호를 간파해 밀수업자들의 입을 틀어막았다. 거래망의 최상위 배당을 확보하면서도 이단심문소의 추적 흔적을 능숙하게 지웠다.",
          stats: { Int: 5, Inf: 6 },
          addLadder: "ladder_cold_trade",
          addTags: ["xenos_contact"],
          reckoning: { scrutiny: 12, temptation: 6 },
          align: { ruthless: 5 }
        },
        success: {
          text: "위험한 항로의 교신 규약을 익히고 첫 수익 분배를 확정했다. 검은 인장이 찍힌 적하 목록이 품에 안기며 시야가 넓어졌다.",
          stats: { Int: 3, Inf: 4 },
          addLadder: "ladder_cold_trade",
          reckoning: { scrutiny: 16, temptation: 8 },
          align: { ruthless: 3 }
        },
        fail: {
          text: "거래 암호를 오독한 사이 항만 보안대의 검문 빛이 격납고를 스쳤다. 겨우 빠져나왔으나 신원 단서가 이단심문소 기록관의 서랍으로 넘어갔다.",
          wounds: -10,
          stats: { Int: -2, WP: -1 },
          reckoning: { scrutiny: 18, temptation: 6 }
        },
        critFail: {
          text: "개봉하지 말아야 할 제노스 봉인구가 열리며 차가운 화학 연기가 튀어나왔다. 화상을 입은 채 도주했지만, 항만 전체에 적색 보안 경보가 울려 퍼졌다.",
          wounds: -18,
          stats: { T: -2, Fel: -2 },
          corruption: 4,
          reckoning: { scrutiny: 24, temptation: 10 },
          addTags: ["scar_burn_brand"]
        }
      },
      {
        label: "밀약 암호를 받아들이고 냉무역 배당선에 이름을 올린다",
        effect: {
          text: "검은 거래선에 인장을 넘겼다. 미등록 유물과 자금이 흘러들기 시작했으나, 사찰관들의 서늘한 시선이 하루하루 짙어질 것이다.",
          stats: { Inf: 5, Int: 2 },
          addLadder: "ladder_cold_trade",
          reckoning: { scrutiny: 20, temptation: 10 },
          align: { ruthless: 4 }
        }
      },
      {
        label: "제노스 오염의 위험을 경계해 거래를 거절하고 조용히 물러난다",
        effect: {
          text: "밀수품에서 시선을 떼고 정식 항만 규율에 맞춰 자리를 떠났다. 손에 쥔 이익은 없었으나 의심받을 흔적도 남기지 않았다.",
          stats: { WP: 2 },
          faith: 2,
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Rogue Trader Core Rulebook: Cold Trade / Dark Heresy 2e"
  },
  {
    id: "ev_v3_leap_03",
    title: "변방 군주의 밤 — 경쟁 가문을 겨눈 비공식 인장",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 20,
      maxCareerTier: 5,
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeTrees: ["custodes", "grey_knights", "astartes"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["ladder_rogue_patron", "campaign_active", "astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "sister_of_silence"],
      sceneNeeds: { hasSpaceportTraffic: true }
    },
    reqLabel: "20세 이상 · Tier 5 이하 필멸자 · 전역 중/크리그/초인/성인/침묵의 자매 제외 · 우주항 · 변방 군주 밀약 미보유",
    weight: 28,
    logPremise: "변경 무역 영장을 쥔 파벌 군주가 대리인으로 나설 칼날을 찾고 있다.",
    text: "정박 중인 기함의 사설 살롱에서 변경의 거물 군주가 향로 연기를 뚫고 손을 내밀었다. 제국의 눈길이 닿지 않는 외곽 성계에서 경쟁 가문들을 견제할 대리인을 찾는다는 제안이다. 인장을 받으면 단숨에 거대한 뒷배를 얻지만, 그 순간 상대 가문들의 자객과 정치적 원한이 그대를 정조준하게 된다.",
    choices: [
      {
        label: "[권위 판정] 군주와 대등한 동업자 지분을 요구하며 협상을 압도한다",
        check: { stat: "Inf", diff: -6 },
        critSuccess: {
          text: "주종이 아닌 동맹에 가까운 이례적 맹약을 끌어냈다. 막강한 기함 지원과 사설 병력을 확보하면서도 상대 파벌에 노출되는 꼬리를 최소화했다.",
          stats: { Inf: 7, Fel: 3, WS: 2 },
          addLadder: "ladder_rogue_patron",
          reckoning: { rivals: 12, debt: 4 },
          align: { ruthless: 4 }
        },
        success: {
          text: "단호한 태도로 보수 조항을 굳혔다. 군주의 은빛 인장이 손에 놓이자 변경 성계 전역의 문지기들이 고개를 숙이기 시작했다.",
          stats: { Inf: 4, Fel: 2, WS: 2 },
          addLadder: "ladder_rogue_patron",
          reckoning: { rivals: 16, debt: 6 },
          align: { ruthless: 3 }
        },
        fail: {
          text: "대담한 요구가 군주의 자존심을 긁어 놓았다. 계약은 결렬되었고, 회담장에 스며든 적대 세력의 첩자가 그대의 얼굴과 이름을 기록해 갔다.",
          stats: { Inf: -3, Fel: -1 },
          reckoning: { rivals: 18, debt: 6 }
        },
        critFail: {
          text: "협상 도중 독이 든 독주 잔과 암습자의 단검이 동시에 번득였다. 간신히 목숨은 건졌으나, 적대 가문이 그대를 배신자로 낙인찍어 피의 원한을 선포했다.",
          wounds: -18,
          stats: { Inf: -3, Ag: -2 },
          reckoning: { rivals: 24, debt: 8 },
          addTags: ["scar_blood_feud"]
        }
      },
      {
        label: "비공식 인장을 품고 변방 군주의 대리인으로 움직이기로 맹세한다",
        effect: {
          text: "밀랍으로 봉인된 맹약서에 서명했다. 변경의 문이 열리고 권위가 치솟았지만, 이제부터 등 뒤의 암습자를 평생 경계해야 한다.",
          stats: { Inf: 5, WS: 2, Fel: 2 },
          addLadder: "ladder_rogue_patron",
          reckoning: { rivals: 20, debt: 8 },
          align: { ruthless: 3 }
        }
      },
      {
        label: "귀족 파벌의 피비린내 나는 암투에 휘말리지 않고 정중히 물러난다",
        effect: {
          text: "찬란한 보석 인장을 외면하고 본래의 직분으로 돌아갔다. 권력의 뒷배는 없으나 밤길에 드리우는 살기는 한결 옅어졌다.",
          stats: { WP: 2, Int: 1 },
          align: { humane: 2 }
        }
      }
    ],
    source: "Rogue Trader: Edge of the Abyss / Koronus Expanse"
  },
  {
    id: "ev_v3_leap_04",
    title: "장미 인장의 사본 — 이름 없는 심야 차출",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 20,
      maxCareerTier: 5,
      excludeTrees: ["chaos", "custodes", "living_saint", "astartes", "grey_knights", "inquisition"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["ladder_rosette", "campaign_active", "heretic", "chaos_aligned", "astartes", "grey_knight", "custodes", "living_saint", "sister_of_silence", "dreadnought", "inquisitor", "lord_inquisitor", "rosette"]
    },
    reqLabel: "20세 이상 · Tier 5 이하 필멸자 · 전역 중/카오스/이단심문관/초인/성인/침묵의 자매/드레드노트 제외 · 로제트 비공식 차출 미보유",
    weight: 28,
    logPremise: "익명의 대리인이 황제 장미 인장의 사본을 내밀며 비공식 기밀 조사를 요청했다.",
    text: "서류철을 끼고 나타난 정체불명의 대리인이 제국 기록에 없는 검은 사건 파일을 펼쳐 보였다. 이단심문관의 로제트 사본을 빌려줄 테니 공식 계통을 거치지 않은 금서 해독과 비밀 수사를 맡아 달라는 제안이다. 비약적인 통찰과 권위가 약속되지만, 감시망의 사찰과 어둠의 유혹이 짙은 그림자처럼 따라붙는다.",
    choices: [
      {
        label: "[의지 판정] 금기 자료의 독기를 통제할 정신력을 증명하고 권한을 확대한다",
        check: { stat: "WP", diff: -8 },
        critSuccess: {
          text: "서류 속 잔혹한 진실과 이단 기록 앞에서도 눈썹 하나 흔들리지 않았다. 대리인은 감탄하며 정식 보호 암호와 높은 수준의 기밀 열람권을 넘겨주었다.",
          stats: { Int: 5, WP: 4, Inf: 4 },
          addLadder: "ladder_rosette",
          reckoning: { temptation: 10, scrutiny: 8 },
          align: { dogmatic: 4 }
        },
        success: {
          text: "날카로운 집중력으로 사건 파일의 핵심을 짚어냈다. 이름 없는 조사관의 서약이 체결되며 보통은 평생 보지 못할 서고의 열쇠가 주어졌다.",
          stats: { Int: 4, WP: 2, Inf: 3 },
          addLadder: "ladder_rosette",
          reckoning: { temptation: 14, scrutiny: 10 },
          align: { dogmatic: 2 }
        },
        fail: {
          text: "금서 사본을 넘기던 중 머릿속이 얼어붙는 충격을 받았다. 대리인은 실망하며 차출을 보류했고, 기밀을 엿보았다는 이유로 사찰 목록에 이름이 올랐다.",
          wounds: -8,
          stats: { WP: -2, Int: -2 },
          corruption: 3,
          reckoning: { scrutiny: 16, temptation: 12 }
        },
        critFail: {
          text: "저주받은 봉인문이 열리며 차가운 백열이 손등과 관자놀이를 지졌다. 차출은 취소되었으나 끔찍한 화상 낙인과 함께 이단심문소의 정밀 사찰이 개시되었다.",
          wounds: -16,
          stats: { WP: -3, Fel: -2 },
          corruption: 5,
          reckoning: { scrutiny: 24, temptation: 16 },
          addTags: ["scar_burn_brand"]
        }
      },
      {
        label: "비공식 로제트 사본을 수령하고 비밀 조사 임무를 수락한다",
        effect: {
          text: "서약서에 혈인을 남기듯 인장을 찍었다. 제국의 숨겨진 이면이 손바닥에 잡히기 시작했지만, 유혹과 사찰의 늪에서 빠져나오기는 쉽지 않을 것이다.",
          stats: { Int: 4, WP: 2, Inf: 3 },
          addLadder: "ladder_rosette",
          reckoning: { temptation: 18, scrutiny: 12 },
          align: { dogmatic: 2, ruthless: 2 }
        }
      },
      {
        label: "정식 명령서 없는 비밀 차출은 월권이라며 정중히 사양한다",
        effect: {
          text: "수상한 파일을 덮고 본연의 임무로 발걸음을 돌렸다. 은밀한 권한은 얻지 못했으나 신앙과 평정은 온전히 보전되었다.",
          faith: 3,
          stats: { WP: 2 },
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Dark Heresy 2e: Inquisition Conclave / Eisenhorn Era Files"
  },

  // ===========================================================================
  // 2. 사다리 심화 · 보상 · 청산(resolveLadder) 사건 (8종: ev_v3_leap_05 ~ 12)
  // ===========================================================================
  {
    id: "ev_v3_leap_05",
    title: "길드 어음 만기 — 회랑 연회와 연체 이자",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 20,
      allTags: ["ladder_guild"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeTrees: ["custodes", "grey_knights", "astartes"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought"]
    },
    reqLabel: "길드 후원 약정 보유 · 20세 이상 필멸자 · 크리그/초인 제외",
    weight: 38,
    logPremise: "만기가 다가온 길드 어음을 연장하기 위해 채권자 대표가 호화 연회에 초대했다.",
    text: "전령 편에 도착한 붉은 어음 통지서가 만기일을 알렸다. 후원 길드 대표는 차기 분기 거래 수익을 배당해 줄 수 있다며 은밀한 회동 자리를 지정했다. 이 연회에서 체면을 지켜 내면 커다란 이익을 얻지만, 빈틈을 보이면 걷잡을 수 없는 이자가 쏟아진다.",
    choices: [
      {
        label: "[교섭 판정] 미래의 독점 계약권을 담보로 배당을 끌어내고 채무를 낮춘다",
        check: { stat: "Fel", diff: -8 },
        critSuccess: {
          text: "유려한 언변으로 길드 감사들을 완전히 매료시켰다. 예정보다 큰 배당금은 물론, 연체 이자 절반을 탕감받고 은빛 혀라는 평판까지 얻었다.",
          stats: { Inf: 6, Fel: 5 },
          reckoning: { debt: -14 },
          addTags: ["silver_tongue"],
          align: { ruthless: 3 }
        },
        success: {
          text: "장부상의 수익률을 정확히 짚어 내어 채권자들의 박수를 받았다. 배당이 지급되며 숨통이 트이고 권위가 한층 단단해졌다.",
          stats: { Inf: 4, Fel: 3 },
          reckoning: { debt: -8 }
        },
        fail: {
          text: "상대의 함정 질문에 말려 계약 조건이 불리하게 재작성되었다. 몫은 줄어든 채 원금에 가산 이자만 더 얹히고 말았다.",
          stats: { Fel: -2, Inf: -3 },
          reckoning: { debt: 16, rivals: 6 }
        },
        critFail: {
          text: "장부 조작 의혹이 터지며 연회장이 순식간에 얼어붙었다. 경비병들의 시선 속에서 빚이 눈덩이처럼 불어났고 공식 채무 낙인까지 찍혔다.",
          wounds: -8,
          stats: { Fel: -3, Inf: -4 },
          reckoning: { debt: 24, scrutiny: 10 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "[지성 판정] 위조 인장이 찍힌 하위 납품 서류를 역이용해 빚을 줄인다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "길드 서기관들의 횡령 흔적을 조용히 들이밀었다. 상대는 낯빛이 하얗게 질리며 어음의 이자를 크게 깎아 주었다.",
          stats: { Int: 3, Inf: 3 },
          reckoning: { debt: -12 },
          align: { ruthless: 4 }
        },
        fail: {
          text: "협박용 서류가 오히려 감찰관에게 역추적당했다. 분노한 길드가 원한을 품으며 이자와 감시망을 동시에 조여 왔다.",
          stats: { Inf: -2, WP: -2 },
          reckoning: { debt: 14, rivals: 10, scrutiny: 8 }
        }
      },
      {
        label: "정해진 최소 상환금만 보내고 불필요한 거래 확장을 보류한다",
        effect: {
          text: "화려한 연회를 사양하고 묵묵히 약정된 이자를 치렀다. 큰 도약은 없었으나 빚의 폭주는 일단 멈춰 세웠다.",
          stats: { WP: 2 },
          reckoning: { debt: -4 }
        }
      }
    ],
    source: "Dark Heresy 2e: Imperial Mercantile Debt / Administratum"
  },
  {
    id: "ev_v3_leap_06",
    title: "원로원 최종 감사 — 채권 소각의 결단",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 22,
      allTags: ["ladder_guild"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeTrees: ["custodes", "grey_knights", "astartes"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought"]
    },
    reqLabel: "길드 후원 약정 보유 · 22세 이상 필멸자 · 크리그/초인 제외",
    weight: 40,
    logPremise: "길드 원로원이 잔여 채권 전액을 일시 상환하고 약정을 파기할 마지막 기회를 제시했다.",
    text: "묵직한 금고 상자를 앞세운 길드 집행관들이 감사장을 펼쳐 들었다. 그동안 누적된 수익과 연줄을 정산하고 후원 약정을 완전히 해지할지, 아니면 더 큰 빚을 감수하고 이권을 유지할지 결정해야 할 때다. 채권이 불태워지면 발목의 족쇄는 풀리지만, 길드가 주던 특혜 역시 끝난다.",
    choices: [
      {
        label: "[권위 판정] 수익 지분을 넘기고 채무 약정을 유리하게 완전히 청산한다",
        check: { stat: "Inf", diff: -6 },
        critSuccess: {
          text: "감사관의 서명이 떨어진 순간 원본 어음이 은쟁반 위에서 재가 되었다. 오랜 빚을 단번에 털어 낸 것은 물론, 미뤄 두었던 공식 채무 기록까지 깔끔하게 말소했다.",
          stats: { WP: 5, Inf: 4, Fel: 3 },
          resolveLadder: "ladder_guild",
          reckoning: { debt: -32 },
          removeTags: ["imperial_debt"],
          align: { humane: 4 }
        },
        success: {
          text: "쌓아 둔 공적과 자산을 헐어 마지막 어음을 소각했다. 길드의 달콤한 후원은 끝났지만, 두 발로 딛고 선 자유와 깨끗한 이름을 되찾았다.",
          stats: { WP: 4, Inf: 2 },
          resolveLadder: "ladder_guild",
          reckoning: { debt: -26 }
        },
        fail: {
          text: "감사 도중 누락된 부가세가 튀어나오며 청산이 무산되었다. 길드의 신임이 꺾인 데다 연체 페널티까지 덧씌워졌다.",
          stats: { Inf: -3, Fel: -2 },
          reckoning: { debt: 18, scrutiny: 8 }
        },
        critFail: {
          text: "잔고 부족이 드러나며 집행관의 호위대가 무력을 행사했다. 상처를 입은 채 도망쳤고, 길드는 가문과 평판에 피의 원한을 선언했다.",
          wounds: -14,
          stats: { Inf: -4, WP: -3 },
          reckoning: { debt: 24, rivals: 12 },
          addTags: ["scar_blood_feud"]
        }
      },
      {
        label: "보유 자산을 모두 털어 위약금을 치르고 길드 약정을 즉시 해지한다",
        effect: {
          text: "쓰라린 손실을 감수하고 원본 증서를 불길에 던졌다. 당장의 권위와 여유는 줄었지만, 매년 불어나던 복리 채무의 고리를 완전히 끊어 냈다.",
          stats: { Inf: -2, WP: 3 },
          resolveLadder: "ladder_guild",
          reckoning: { debt: -22 },
          align: { dogmatic: 2 }
        }
      },
      {
        label: "약정을 연장해 당장의 이권과 상층 회랑 출입권을 계속 유지한다",
        effect: {
          text: "결산을 다음 해로 미루며 금고의 문을 다시 닫았다. 당장은 권위를 누릴 수 있으나 빚의 사슬은 더욱 무거워졌다.",
          stats: { Inf: 3 },
          reckoning: { debt: 12 },
          align: { ruthless: 2 }
        }
      }
    ],
    source: "Dark Heresy 2e: Guild Ledger Settlement"
  },
  {
    id: "ev_v3_leap_07",
    title: "무적 화물선의 암시장 배당 — 검열선 너머의 유물",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 20,
      allTags: ["ladder_cold_trade"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "living_saint", "sister_of_silence", "astartes", "dreadnought"]
    },
    reqLabel: "냉무역 밀약 보유 · 20세 이상 필멸자 · 초인/성인/침묵의 자매/드레드노트 제외",
    weight: 38,
    logPremise: "밀수 항로로 들어온 외계 유물 선박이 검열을 피하기 위해 긴급 하역을 요청했다.",
    text: "궤도 경비망의 주파수가 잠시 비는 새벽, 밀약으로 묶인 화물선이 무적 암호를 보내왔다. 선창에는 제국 법령으로 엄격히 금지된 외계 인공물과 정체불명의 수정 기구가 가득하다. 성공하면 엄청난 이득을 챙기지만, 오르도 제노스의 추적망이 턱밑까지 바짝 다가와 있다.",
    choices: [
      {
        label: "[지성 판정] 위장 화물 목록을 작성해 유물을 빼돌리고 배당을 독식한다",
        check: { stat: "Int", diff: -8 },
        critSuccess: {
          text: "보안 서보 스컬의 시선까지 계산해 완벽한 위장 통관에 성공했다. 금지된 지식을 흡수하고 거대한 뒷돈을 챙기면서도 추적자의 눈을 따돌렸다.",
          stats: { Int: 6, Inf: 5 },
          addTags: ["xenos_contact", "tactician_eye"],
          reckoning: { scrutiny: -10, temptation: 8 },
          align: { ruthless: 5 }
        },
        success: {
          text: "기민한 손놀림으로 핵심 화물을 암시장 중개인에게 넘겼다. 권위와 안목이 크게 뛰었지만 금지된 거래의 흔적은 더욱 깊어졌다.",
          stats: { Int: 3, Inf: 4 },
          addTags: ["xenos_contact"],
          reckoning: { scrutiny: 10, temptation: 10 },
          align: { ruthless: 3 }
        },
        fail: {
          text: "위장 코드 한 줄이 맞지 않아 아르비테스 검문정이 급습했다. 화물은 버리고 달아났으며, 의심이 커지며 수배령의 문턱까지 내몰렸다.",
          wounds: -12,
          stats: { Inf: -3, Int: -2 },
          reckoning: { scrutiny: 20, temptation: 8 }
        },
        critFail: {
          text: "선창에서 폭발한 제노스 방어 기제가 살갗을 깊게 지졌다. 끔찍한 흉터와 함께 이단심문소의 정식 수배 표적이 되고 말았다.",
          wounds: -20,
          stats: { T: -2, Inf: -4 },
          corruption: 5,
          reckoning: { scrutiny: 28, temptation: 14 },
          addTags: ["wanted_by_inquisition", "scar_burn_brand"]
        }
      },
      {
        label: "[교섭 판정] 항만 감독관을 매수해 적하 검사를 무사히 넘긴다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "묵직한 보상을 받은 감독관이 서류를 보지 않은 채 도장을 찍었다. 수익을 떼어 주긴 했으나 위험한 선적을 무사히 마쳤다.",
          stats: { Fel: 3, Inf: 3 },
          reckoning: { scrutiny: 6, temptation: 8 }
        },
        fail: {
          text: "감독관은 뇌물을 받은 직후 상부에 밀고했다. 급히 궤도 셔틀을 빠져나오느라 부상과 깊은 사찰 기록을 떠안았다.",
          wounds: -10,
          stats: { Fel: -2, WP: -2 },
          reckoning: { scrutiny: 18, rivals: 8 }
        }
      },
      {
        label: "이번 선적은 위험하다고 판단해 하역을 취소하고 잠적한다",
        effect: {
          text: "신호등을 끄고 연락선을 닫았다. 눈앞의 이득은 놓쳤으나 치명적인 검열망의 그물은 일단 피했다.",
          stats: { WP: 2 },
          reckoning: { scrutiny: -6 }
        }
      }
    ],
    source: "Rogue Trader: Cold Trade & Ordo Xenos"
  },
  {
    id: "ev_v3_leap_08",
    title: "항만 봉쇄령 — 밀수선 소각과 냉무역 결별",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 22,
      allTags: ["ladder_cold_trade"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "living_saint", "sister_of_silence", "astartes", "dreadnought"]
    },
    reqLabel: "냉무역 밀약 보유 · 22세 이상 필멸자 · 초인/성인/침묵의 자매/드레드노트 제외",
    weight: 40,
    logPremise: "심문소 함대가 봉쇄선을 좁혀 오자 밀수 증거를 소각하고 밀약을 끊을 마지막 순간이 왔다.",
    text: "이단심문소의 정찰 순양함이 항로 외곽에 모습을 드러냈다. 오래전 맺은 냉무역 밀약의 흔적이 언제든 목덜미를 덮칠 수 있는 위기다. 증거 화물을 통째로 우주로 날려 버리고 밀고로 죄를 씻을 것인지, 위험한 거래선을 끝까지 유지할 것인지 선택해야 한다.",
    choices: [
      {
        label: "[지성 판정] 공범들의 통신망을 심문소에 넘기고 면죄부와 사찰 해제를 끌어낸다",
        check: { stat: "Int", diff: -6 },
        critSuccess: {
          text: "정교하게 정리된 장부 사본을 익명으로 제출해 밀수 총책을 한꺼번에 엮어 넣었다. 밀약의 사슬이 완전히 끊어지고, 감시와 유혹이 거짓말처럼 걷혔다.",
          stats: { Int: 4, WP: 4, Inf: 3 },
          resolveLadder: "ladder_cold_trade",
          reckoning: { scrutiny: -30, temptation: -18 },
          align: { dogmatic: 4, ruthless: 4 }
        },
        success: {
          text: "밀수 창고를 통째로 불태운 뒤 일부 기록을 협상 카드로 썼다. 냉무역 밀약은 해지되었고 사찰의 눈길이 크게 잦아들었다.",
          stats: { WP: 3, Int: 2 },
          resolveLadder: "ladder_cold_trade",
          reckoning: { scrutiny: -24, temptation: -12 },
          align: { ruthless: 3 }
        },
        fail: {
          text: "제보 경로가 노출되며 양쪽의 표적이 되었다. 옛 공범들이 보복 습격을 가했고 심문소 역시 의심을 거두지 않았다.",
          wounds: -14,
          stats: { WP: -2, Inf: -3 },
          reckoning: { scrutiny: 14, rivals: 16 }
        },
        critFail: {
          text: "양면 공작이 탄로 나며 자객의 화살과 심문소의 체포 영장이 동시에 날아들었다. 피의 원한을 산 채 겨우 몸만 피신했다.",
          wounds: -20,
          stats: { Ag: -2, Inf: -4 },
          reckoning: { scrutiny: 22, rivals: 20 },
          addTags: ["scar_blood_feud"]
        }
      },
      {
        label: "보유한 외계 유물과 비밀 암호를 전량 소각하고 거래에서 손을 뗀다",
        effect: {
          text: "수억 스론의 가치를 지닌 적하를 플라스마 화염으로 재로 만들었다. 손해는 막심했으나 냉무역 밀약을 끊어 내며 치명적인 감시를 크게 덜었다.",
          stats: { Inf: -2, WP: 3 },
          faith: 2,
          resolveLadder: "ladder_cold_trade",
          reckoning: { scrutiny: -22, temptation: -14 },
          align: { dogmatic: 3 }
        }
      },
      {
        label: "봉쇄의 틈을 노려 밀약선을 숨기고 검은 거래를 이어 간다",
        effect: {
          text: "은밀한 궤도 틈새로 유물을 다시 감추었다. 권위는 여전했으나 발각의 순간이 코앞으로 바짝 다가왔다.",
          stats: { Inf: 3 },
          reckoning: { scrutiny: 14, temptation: 8 },
          align: { ruthless: 3 }
        }
      }
    ],
    source: "Dark Heresy: Purge the Unclean / Cold Trade Crackdown"
  },
  {
    id: "ev_v3_leap_09",
    title: "파벌 대리전 — 밤안개 속의 숙청 의뢰",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 20,
      allTags: ["ladder_rogue_patron"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeTrees: ["custodes", "grey_knights", "astartes"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought"]
    },
    reqLabel: "변방 군주 밀약 보유 · 20세 이상 필멸자 · 크리그/초인 제외",
    weight: 38,
    logPremise: "후원자인 변방 군주가 경쟁 가문의 핵심 대리인을 제거하라는 밀명을 내려보냈다.",
    text: "파벌 군주의 은빛 까마귀 인장이 찍힌 밀서가 도착했다. 경쟁 가문의 무장 대리인이 외곽 부두를 통과하니 흔적 없이 제압하거나 회유하라는 명령이다. 완수하면 막강한 보상과 권위가 쏟아지지만, 실수하면 수많은 정적들이 피의 보복을 시작할 것이다.",
    choices: [
      {
        label: "[백병 판정] 정면 매복으로 대리인의 호위를 꺾고 비밀 증서를 탈취한다",
        check: { stat: "WS", diff: -8 },
        critSuccess: {
          text: "어둠 속에서 번개처럼 파고들어 단 몇 합 만에 호위대를 무력화했다. 군주의 신임이 치솟았으며 적대 파벌조차 그대의 악명을 두려워하며 숨을 죽였다.",
          stats: { WS: 5, Inf: 6, Ag: 2 },
          addTags: ["blade_master"],
          reckoning: { rivals: -8, debt: -6 },
          align: { ruthless: 5 }
        },
        success: {
          text: "짧고 치열한 백병전 끝에 표적을 굴복시키고 증서를 빼앗았다. 변방 군주가 두둑한 상찬을 보내왔으나 패배한 가문의 증오가 짙어졌다.",
          stats: { WS: 3, Inf: 4 },
          reckoning: { rivals: 12 },
          align: { ruthless: 3 }
        },
        fail: {
          text: "상대의 호위가 예상보다 강했다. 깊은 자상을 입고 후퇴했으며, 적의 생존자가 그대의 이름을 파벌 암살자 명부에 새겼다.",
          wounds: -18,
          stats: { WS: -2, Inf: -2 },
          reckoning: { rivals: 18 }
        },
        critFail: {
          text: "함정에 역으로 걸려들어 뼈가 으스러지는 중상을 입었다. 간신히 살아 돌아왔으나 끊어진 신경에서 잦은 환상통이 되살아나게 되었다.",
          wounds: -24,
          stats: { Ag: -3, WS: -3 },
          reckoning: { rivals: 24, debt: 8 },
          addTags: ["scar_phantom_pain"]
        }
      },
      {
        label: "[교섭 판정] 대리인을 매수해 이중 첩자로 포섭하고 유혈을 피한다",
        check: { stat: "Fel", diff: -6 },
        success: {
          text: "양측이 파멸하는 대신 이익을 나누자고 설득했다. 피 한 방울 흘리지 않고 기밀을 넘겨받아 군주의 기대를 충족시켰다.",
          stats: { Fel: 4, Inf: 3 },
          reckoning: { rivals: -6 },
          align: { humane: 3, ruthless: 2 }
        },
        fail: {
          text: "대리인이 밀서를 경쟁 가문 수뇌부에 바쳤다. 양쪽 모두에서 배신감을 사며 정적의 표적이 훨씬 늘어났다.",
          stats: { Fel: -2, Inf: -3 },
          reckoning: { rivals: 20, debt: 8 }
        }
      },
      {
        label: "무리한 살상 의뢰를 미루고 방어적 정찰 보고만 올려 보낸다",
        effect: {
          text: "적의 호위를 살핀 뒤 칼을 뽑지 않고 물러났다. 큰 포상은 놓쳤으나 원한의 불씨를 더 키우지는 않았다.",
          stats: { WP: 2, Int: 1 }
        }
      }
    ],
    source: "Rogue Trader: Hostile Acquisitions"
  },
  {
    id: "ev_v3_leap_10",
    title: "맹약의 해지 — 변방 군주와의 결별 의식",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 22,
      allTags: ["ladder_rogue_patron"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeTrees: ["custodes", "grey_knights", "astartes"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought"]
    },
    reqLabel: "변방 군주 밀약 보유 · 22세 이상 필멸자 · 크리그/초인 제외",
    weight: 40,
    logPremise: "변방 군주와의 은밀한 동맹을 끊고 정적들의 표적에서 벗어날 결별 회담이 열렸다.",
    text: "파벌 전쟁이 격화되자 변경 군주의 대리인이 붉은 봉랍 인장을 회수하러 찾아왔다. 지금까지 쌓은 무공과 거래망을 정리해 중립으로 빠져나갈지, 아니면 더욱 깊은 혈투의 늪으로 걸어 들어갈지 선택할 기로다. 인장을 반납하면 정적의 칼날이 크게 꺾이지만, 군주의 비호 역시 사라진다.",
    choices: [
      {
        label: "[권위 판정] 경쟁 가문과 군주 사이에 정전 중재안을 성사시키고 명예롭게 결별한다",
        check: { stat: "Inf", diff: -6 },
        critSuccess: {
          text: "냉철한 균형 감각으로 양 파벌이 물러날 명분을 동시에 안겨 주었다. 인장을 반납하며 밀약은 종료되었고, 원한과 빚마저 말끔히 씻겨 나갔다.",
          stats: { Inf: 4, Fel: 4, WP: 4 },
          resolveLadder: "ladder_rogue_patron",
          reckoning: { rivals: -30, debt: -16 },
          align: { humane: 5 }
        },
        success: {
          text: "축적한 기밀과 신뢰를 내놓고 양쪽의 비무장 약속을 받아 냈다. 변방 군주의 비호는 끝났지만 밤마다 등 뒤를 훑던 살기가 크게 옅어졌다.",
          stats: { WP: 3, Fel: 2 },
          resolveLadder: "ladder_rogue_patron",
          reckoning: { rivals: -24, debt: -12 },
          align: { humane: 3 }
        },
        fail: {
          text: "양측 모두 그대가 정보를 팔아넘길까 두려워했다. 결별 회담은 파탄 났고 살기 띤 협박장이 방마다 날아들었다.",
          wounds: -10,
          stats: { Inf: -3, Fel: -2 },
          reckoning: { rivals: 18, debt: 8 }
        },
        critFail: {
          text: "회담장이 순식간에 기습의 장으로 변했다. 호위를 뚫고 빠져나왔지만 적대 가문이 대대로 이어질 피의 원한을 선포해 버렸다.",
          wounds: -20,
          stats: { Inf: -4, T: -2 },
          reckoning: { rivals: 24, debt: 10 },
          addTags: ["scar_blood_feud"]
        }
      },
      {
        label: "보상을 포기한 채 은빛 인장을 돌려주고 파벌에서 즉시 물러난다",
        effect: {
          text: "수년간 쌓아 온 뒷배의 증표를 탁자 위에 내려놓았다. 권세는 줄어들었으나 정적의 칼날이 향할 이유는 사라졌다.",
          stats: { Inf: -2, WP: 3 },
          resolveLadder: "ladder_rogue_patron",
          reckoning: { rivals: -22, debt: -10 }
        }
      },
      {
        label: "인장을 움켜쥐고 변경 파벌의 전선에 더욱 깊숙이 발을 들인다",
        effect: {
          text: "거두어들이기에는 이미 얻은 권력이 너무 컸다. 군주의 총애는 더 짙어졌지만 정적들의 칼끝 역시 날카로워졌다.",
          stats: { Inf: 3, WS: 2 },
          reckoning: { rivals: 14, debt: 6 },
          align: { ruthless: 3 }
        }
      }
    ],
    source: "Rogue Trader: Dynasty Feuds & Treaties"
  },
  {
    id: "ev_v3_leap_11",
    title: "검은 인장의 밀명 — 금서 사본의 대가",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 22,
      allTags: ["ladder_rosette"],
      excludeTrees: ["chaos", "custodes", "living_saint"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["heretic", "chaos_aligned", "custodes", "living_saint", "dreadnought", "astartes", "grey_knight", "sister_of_silence", "inquisitor", "lord_inquisitor", "rosette"]
    },
    reqLabel: "로제트 비공식 차출 보유 · 22세 이상 필멸자 · 카오스/정식 심문관/초인/성인/침묵의 자매/드레드노트 제외",
    weight: 38,
    logPremise: "비공식 심문관 연락망이 금서 사본을 해독해 은밀한 이단 결사의 좌표를 추적하라고 명령했다.",
    text: "황제 장미 인장의 사본이 붉게 달아오르듯 비밀 회선이 연결되었다. 압수된 금서 사본에서 숨겨진 반역 결사의 접선 좌표를 뽑아내라는 긴급 명령이다. 정확한 해독은 심문소의 깊은 신임과 권위를 안겨 주지만, 활자 속에 깃든 오염과 사찰관의 의심은 뼈를 깎듯 위험하다.",
    choices: [
      {
        label: "[의지 판정] 금서의 유혹을 억누르고 반역 결사의 암호만 정교하게 도려낸다",
        check: { stat: "WP", diff: -10 },
        req: { excludeTags: ["blank", "omega_pariah", "grey_knight", "sister_of_silence"] },
        critSuccess: {
          text: "검은 활자들이 정신을 파고들려 했으나 철벽 같은 신앙과 의지에 부딪혀 산산이 부서졌다. 반역자들의 거점을 완벽히 특정해 심문소의 신임과 강철의 신경을 함께 얻었다.",
          stats: { WP: 5, Int: 4, Inf: 5 },
          faith: 4,
          addTags: ["inquisition_favor", "iron_nerves"],
          reckoning: { scrutiny: -10, temptation: -6 },
          align: { dogmatic: 5 }
        },
        success: {
          text: "이마에 식은땀이 흘렀으나 핵심 좌표 해독에 성공했다. 어둠의 기운이 조금 남았지만 심문소의 평가와 권위가 크게 올랐다.",
          stats: { Int: 4, Inf: 4 },
          addTags: ["inquisition_favor"],
          reckoning: { temptation: 10, scrutiny: -4 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "행간에 스민 광기가 머릿속을 할퀴며 사본을 떨어뜨렸다. 해독이 늦어진 탓에 상부의 의심과 유혹의 속삭임이 한꺼번에 밀려왔다.",
          wounds: -12,
          stats: { WP: -3, Int: -2 },
          corruption: 6,
          reckoning: { temptation: 18, scrutiny: 14 }
        },
        critFail: {
          text: "비물질계의 잡음이 고막 안쪽에서 찢어질 듯 울려 퍼졌다. 기절에서 깨어난 뒤에도 사라지지 않는 워프 이명이 정신을 갉아먹기 시작했고, 감시관들이 문밖까지 다가왔다.",
          wounds: -18,
          stats: { WP: -4, Int: -3 },
          corruption: 9,
          reckoning: { temptation: 22, scrutiny: 20 },
          addTags: ["scar_warp_tinnitus"]
        }
      },
      {
        label: "[지성 판정] 내용을 읽지 않고 기호 빈도와 인쇄 흔적만으로 좌표를 역추적한다",
        check: { stat: "Int", diff: -6 },
        success: {
          text: "뜻을 해석하지 않고 오직 종이 재질과 기호 배열만 분석해 거점을 짚어냈다. 오염의 손길을 피해 완벽하게 임무를 완수했다.",
          stats: { Int: 4, Inf: 3 },
          faith: 2,
          reckoning: { temptation: -8, scrutiny: -4 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "분석이 빗나가며 엉뚱한 창고를 급습하게 만들었다. 시간과 병력을 낭비했다는 질책과 함께 사찰 강도가 한층 올라갔다.",
          wounds: -8,
          stats: { Int: -2, Inf: -3 },
          reckoning: { scrutiny: 16, rivals: 8 }
        }
      },
      {
        label: "사본을 납 상자에 다시 봉인하고 정식 심문관에게 인계한다",
        effect: {
          text: "호기심을 꺾고 위험한 활자를 덮었다. 두드러진 공적은 없었으나 영혼과 정신은 온전히 지켜 냈다.",
          faith: 3,
          stats: { WP: 2 },
          reckoning: { temptation: -6 }
        }
      }
    ],
    source: "Dark Heresy 2e: Forbidden Lore / Ordo Hereticus"
  },
  {
    id: "ev_v3_leap_12",
    title: "회수된 사본 인장 — 비공식 차출 해제 심사",
    category: "도약 사다리",
    once: true,
    req: {
      minAge: 24,
      allTags: ["ladder_rosette"],
      excludeTrees: ["chaos", "custodes", "living_saint"],
      excludeTags: ["heretic", "chaos_aligned", "custodes", "living_saint", "dreadnought", "astartes", "grey_knight", "sister_of_silence"]
    },
    reqLabel: "로제트 비공식 차출 보유 · 24세 이상 · 카오스/초인/성인/침묵의 자매/드레드노트 제외",
    weight: 40,
    logPremise: "심문소 감사관이 비공식 차출 권한을 회수하고 침묵 서약을 받을 최종 심사를 열었다.",
    text: "창백한 빛이 도는 밀실에서 정식 감사관이 황제 장미 인장의 사본을 내놓으라고 요구했다. 그동안 엿본 금지된 진실과 접촉한 자료들을 정식으로 봉인하고 차출에서 완전히 해방될지, 아니면 유혹과 사찰의 칼날 위에 계속 서 있을지 선택해야 한다.",
    choices: [
      {
        label: "[의지 판정] 철저한 청렴과 침묵 서약을 증명해 사찰 기록까지 말소한다",
        check: { stat: "WP", diff: -6 },
        critSuccess: {
          text: "기억의 유혹에 흔들리지 않은 강직함이 감사관의 마음을 움직였다. 사본 인장은 회수되었고, 비공식 차출에 따른 감시와 유혹의 사슬이 깨끗이 소각되었다.",
          stats: { WP: 5, Int: 3, Inf: 3 },
          faith: 5,
          resolveLadder: "ladder_rosette",
          reckoning: { temptation: -28, scrutiny: -24 },
          align: { dogmatic: 5 }
        },
        success: {
          text: "엄숙한 침묵 서약을 마치고 봉인된 문서를 반납했다. 비밀 권한은 사라졌으나 감시망과 유혹의 압박에서 한숨 돌릴 수 있게 되었다.",
          stats: { WP: 3, Int: 1 },
          faith: 3,
          resolveLadder: "ladder_rosette",
          reckoning: { temptation: -22, scrutiny: -18 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "감사관의 추궁 도중 사소한 기록 누락이 드러났다. 차출 해제는 미뤄졌고, 의심의 눈초리가 한층 차갑게 얼어붙었다.",
          stats: { WP: -2, Inf: -3 },
          faith: -3,
          reckoning: { scrutiny: 18, temptation: 10 }
        },
        critFail: {
          text: "이단과의 내통 혐의가 덧씌워지며 심문관의 인두가 어깨를 지졌다. 지워지지 않는 화상 낙인이 새겨진 채 강도 높은 감시 대상이 되었다.",
          wounds: -18,
          stats: { Fel: -3, Inf: -4 },
          faith: -5,
          reckoning: { scrutiny: 24, temptation: 12 },
          addTags: ["scar_burn_brand"]
        }
      },
      {
        label: "남아 있는 메모를 모두 불태우고 즉시 사본 인장을 반납한다",
        effect: {
          text: "재로 변한 보고서를 뒤로하고 비공식 차출의 문에서 걸어 나왔다. 더 이상 금지된 서고를 열 수 없지만 영혼의 무게가 한결 가벼워졌다.",
          stats: { Inf: -2, WP: 2 },
          faith: 3,
          resolveLadder: "ladder_rosette",
          reckoning: { temptation: -20, scrutiny: -18 },
          align: { dogmatic: 3 }
        }
      },
      {
        label: "미완료 임무가 남았다고 보고해 사본 권한을 연장한다",
        effect: {
          text: "감사관은 차갑게 고개를 끄덕이며 자리를 떠났다. 손안의 권력은 유지했으나 감시와 유혹의 시계는 더욱 빠르게 돌아간다.",
          stats: { Int: 2, Inf: 3 },
          reckoning: { temptation: 12, scrutiny: 10 },
          align: { ruthless: 2 }
        }
      }
    ],
    source: "Dark Heresy 2e: Inquisitorial Audit & Sequestration"
  },

  // ===========================================================================
  // 3. 복리 청산 생존 · 몰락 후일담 사건 (4종: ev_v3_leap_13 ~ 16)
  // ===========================================================================
  {
    id: "ev_v3_leap_13",
    title: "청산 이후의 회랑 — 살아남은 이름과 수군거림",
    category: "복리 청산",
    once: true,
    req: {
      minAge: 22,
      anyTags: ["reckoning_survivor", "reckoning_ruined"]
    },
    reqLabel: "청산의 생존자 또는 몰락과 숙청의 낙인 보유 · 22세 이상",
    weight: 36,
    logPremise: "과거의 파국을 건너온 뒤, 회랑의 동료들이 시험하듯 침묵과 의심 섞인 시선을 보냈다.",
    text: "거대한 청산의 폭풍이 지나간 자리에는 차가운 재와 소문만이 남았다. 중요한 회의장이나 집결지에 들어서자, 과거의 사건을 기억하는 이들의 시선이 일제히 쏠린다. 지옥 같은 압박을 살아남은 이의 위엄을 보일 것인지, 무너진 낙인을 딛고 냉혹한 침묵을 지킬 것인지가 지금 태도에 달려 있다.",
    choices: [
      {
        label: "[의지 판정] 청산에서 살아남은 냉정을 드러내 수군거림을 단번에 잠재운다",
        req: { allTags: ["reckoning_survivor"] },
        check: { stat: "WP", diff: -4 },
        critSuccess: {
          text: "파멸의 문턱을 걸어 나온 자만이 지닌 눈빛이 좌중을 얼어붙게 만들었다. 조롱은 존경으로 뒤바뀌었고, 어떤 위협 앞에서도 꺾이지 않을 강철의 신경이 굳어졌다.",
          stats: { WP: 5, Inf: 5 },
          addTags: ["iron_nerves"],
          reckoning: { rivals: -10, scrutiny: -8 },
          align: { dogmatic: 3 }
        },
        success: {
          text: "흔들림 없는 목소리로 지난 결산을 직시하자 소문이 잦아들었다. 오히려 위기 관리 능력을 인정받는 계기가 되었다.",
          stats: { WP: 3, Inf: 3 },
          reckoning: { rivals: -6 }
        },
        fail: {
          text: "침묵을 깨려던 발언이 옛 상처를 들추며 반감을 샀다. 정적들은 아직 그대가 완전히 회복되지 않았다고 여겼다.",
          stats: { Inf: -3, Fel: -2 },
          reckoning: { rivals: 12, scrutiny: 8 }
        }
      },
      {
        label: "[강인 판정] 몰락의 낙인을 숨기지 않고 오히려 독기 어린 끈기를 증명한다",
        req: { allTags: ["reckoning_ruined"] },
        check: { stat: "T", diff: -5 },
        success: {
          text: "조소하는 눈빛을 정면으로 받아 내며 맡은 책무를 끝까지 밀어붙였다. 짓밟혀도 부러지지 않는 모습에 일부 부관들이 다시 고개를 숙였다.",
          stats: { T: 3, WP: 4, Inf: 2 },
          reckoning: { rivals: -8 }
        },
        fail: {
          text: "억지로 세운 자존심이 오히려 모멸적인 비난을 불렀다. 신경이 닳아 빠지고 쌓였던 피로와 분노가 살을 깎아 냈다.",
          wounds: -10,
          stats: { WP: -3, Fel: -2 },
          reckoning: { rivals: 12, debt: 6 }
        }
      },
      {
        label: "말없이 자리에 앉아 실무 기록만 챙기고 쓸데없는 시선을 흘려보낸다",
        effect: {
          text: "변명도 과시도 없이 묵묵히 할 일을 마쳤다. 소문은 금방 사라지지 않았으나 적어도 새 적을 만들지는 않았다.",
          stats: { WP: 2 },
          reckoning: { scrutiny: -4 }
        }
      }
    ],
    source: "Imperialis Vita / Dark Heresy: Aftermath of Disgrace"
  },
  {
    id: "ev_v3_leap_14",
    title: "청산의 여진 — 감찰관과 옛 빚의 독촉",
    category: "복리 청산",
    once: true,
    req: {
      minAge: 22,
      anyTags: ["reckoning_survivor", "reckoning_ruined"],
      excludeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeTrees: ["custodes", "grey_knights"],
      excludeTags: ["custodes", "grey_knight", "dreadnought"]
    },
    reqLabel: "청산의 생존자 또는 몰락과 숙청의 낙인 보유 · 22세 이상 · 크리그/쿠스토데스/그레이 나이트 제외",
    weight: 34,
    logPremise: "과거 청산 사건의 잔여 기록을 들고 찾아온 감사관이 침묵의 대가나 복권 협상을 제안했다.",
    text: "야간 당직이 끝난 뒤 봉인된 인장을 든 감사관이 복도 끝에서 기다리고 있었다. 과거의 파국과 관련된 잔여 조서를 덮어 줄 테니 작은 편의를 제공하라며 은밀한 거래를 건넨다. 다시 얽혀 들지, 정면으로 끊어 낼지 결단해야 한다.",
    choices: [
      {
        label: "[권위 판정] 이미 종결된 사안임을 못 박고 감사관의 월권을 역고발한다",
        check: { stat: "Inf", diff: -6 },
        critSuccess: {
          text: "법전 조항과 과거 결재 번호를 토씨 하나 틀리지 않고 읊어 댔다. 감사관은 사색이 되어 물러났고, 남아 있던 사찰과 채무의 그림자가 대거 걷혔다.",
          stats: { Inf: 5, WP: 3 },
          reckoning: { scrutiny: -16, debt: -10, rivals: -8 },
          align: { dogmatic: 4 }
        },
        success: {
          text: "단호한 태도로 더 이상의 협박을 차단했다. 감사관은 조서를 접고 퇴장했으며, 남은 압박이 한결 가벼워졌다.",
          stats: { Inf: 3, WP: 2 },
          reckoning: { scrutiny: -10 }
        },
        fail: {
          text: "역공이 빗나가며 감사관의 상급 기관이 조서를 다시 열었다. 잠자고 있던 감시와 정적의 기억이 되살아났다.",
          stats: { Inf: -3, WP: -2 },
          reckoning: { scrutiny: 16, rivals: 10 }
        },
        critFail: {
          text: "강경한 항의가 모욕으로 비화해 즉결 구금과 가혹한 신문으로 이어졌다. 풀려났을 때는 몸과 평판이 만신창이가 되어 있었다.",
          wounds: -16,
          stats: { Inf: -4, T: -2 },
          reckoning: { scrutiny: 22, debt: 10 }
        }
      },
      {
        label: "[교섭 판정] 감사관의 체면을 세워 주고 잔여 문서를 영구 파기하도록 타협한다",
        check: { stat: "Fel", diff: -4 },
        success: {
          text: "서로 손해 보지 않을 수준의 선을 제시해 조서를 불태우게 했다. 과거의 찌꺼기가 깨끗이 치워졌다.",
          stats: { Fel: 3, Int: 2 },
          reckoning: { scrutiny: -12, debt: -6 }
        },
        fail: {
          text: "어설픈 타협이 오히려 약점으로 잡혔다. 감사관은 더 큰 요구를 들이밀며 채무와 감시를 덧씌웠다.",
          stats: { Fel: -2, Inf: -2 },
          reckoning: { debt: 14, scrutiny: 12 }
        }
      },
      {
        label: "대답을 미루고 공식 서한이 올 때까지 묵묵히 처분을 기다린다",
        effect: {
          text: "헛된 약점을 잡히지 않기 위해 입을 다물었다. 당장의 위협은 줄었으나 사찰의 여진은 잠시 남았다.",
          stats: { WP: 2 },
          reckoning: { scrutiny: 4 }
        }
      }
    ],
    source: "Dark Heresy 2e: Imperial Audits & Censorship"
  },
  {
    id: "ev_v3_leap_15",
    title: "검열된 조서 — 진실을 덮을 것인가, 새길 것인가",
    category: "복리 청산",
    once: true,
    req: {
      minAge: 22,
      anyTags: ["reckoning_survivor", "reckoning_ruined"]
    },
    reqLabel: "청산의 생존자 또는 몰락과 숙청의 낙인 보유 · 22세 이상",
    weight: 36,
    logPremise: "기록관이 과거 청산 사건을 제국 미담으로 각색한 최종 조서에 서명해 달라고 요청했다.",
    text: "기밀 서고에서 찾아온 고위 서기관이 정갈하게 고쳐 쓴 조서 한 부를 내밀었다. 과거의 뼈아픈 붕괴와 참상을 단정한 교훈담으로 덮어 놓은 문서다. 서명하면 체면을 회복하고 감시가 누그러지지만, 스스로의 신앙과 기억을 왜곡해야 하는 대가가 따른다.",
    choices: [
      {
        label: "미담으로 각색된 조서에 서명하고 잔여 감시망에서 벗어난다",
        effect: {
          text: "진실을 잉크 아래 묻고 서명했다. 제국 기록상 그대의 이름은 깔끔해졌으나, 마음 한구석에는 씁쓸한 그림자가 고였다.",
          faith: -3,
          stats: { Inf: 3 },
          reckoning: { scrutiny: -14, rivals: -6 },
          align: { ruthless: 4 }
        }
      },
      {
        label: "[의지 판정] 거짓된 미담을 거부하고 참상을 사실 그대로 남기라고 요구한다",
        check: { stat: "WP", diff: -6 },
        critSuccess: {
          text: "타협 없는 정직함이 서기관의 손목을 멈추게 했다. 끔찍한 교훈이 정확히 기록되면서 신앙이 깊어지고 살아 있는 증인으로서의 권위가 바로 섰다.",
          stats: { WP: 5, Inf: 4 },
          faith: 6,
          reckoning: { scrutiny: -10 },
          align: { dogmatic: 5, humane: 3 }
        },
        success: {
          text: "끝내 몇 줄의 진실을 복원해 냈다. 상부가 달가워하지는 않으나 양심과 신앙만큼은 꺾이지 않았다.",
          stats: { WP: 3 },
          faith: 4,
          reckoning: { scrutiny: 6 },
          align: { humane: 3 }
        },
        fail: {
          text: "불경한 고집으로 낙인찍혀 조서 원본이 압수당했다. 징계 기록이 더해지며 사찰의 눈길이 다시 차가워졌다.",
          faith: -2,
          stats: { Inf: -3, Fel: -2 },
          reckoning: { scrutiny: 16, rivals: 8 }
        }
      },
      {
        label: "서명란을 비워 둔 채 결정권을 상부 서기국에 넘긴다",
        effect: {
          text: "책임을 피하고 서류를 돌려보냈다. 크게 달라진 것은 없으나 당장의 문책은 비껴갔다.",
          stats: { Int: 1 }
        }
      }
    ],
    source: "Codex: Astra Militarum / Imperial Propaganda Records"
  },
  {
    id: "ev_v3_leap_16",
    title: "재기의 문턱 — 옛 파국을 닮은 위기",
    category: "복리 청산",
    once: true,
    req: {
      minAge: 24,
      anyTags: ["reckoning_survivor", "reckoning_ruined"]
    },
    reqLabel: "청산의 생존자 또는 몰락과 숙청의 낙인 보유 · 24세 이상",
    weight: 38,
    logPremise: "과거 청산 직전과 똑같은 정적들의 압박과 자원의 고갈이 다시 눈앞에 닥쳤다.",
    text: "기시감이 등줄기를 훑고 지나갔다. 연락이 끊기고 적대자들이 숨통을 조여 오며, 모든 책임이 다시 한 사람의 어깨 위로 쏠리는 국면이다. 과거의 생존 경험과 몰락의 교훈이 이제 두 번째 파국 앞에서 시험대에 오른다.",
    choices: [
      {
        label: "[지성 판정] 지난 파국의 실수를 복기해 위기의 맥을 먼저 끊는다",
        check: { stat: "Int", diff: -6 },
        critSuccess: {
          text: "똑같은 함정이 열리기도 전에 상대의 보급선과 통신을 먼저 틀어막았다. 과거의 악몽을 통쾌하게 설욕하며 백전노장의 전술안이 몸에 새겨졌다.",
          stats: { Int: 5, WP: 4, Inf: 4 },
          addTags: ["tactician_eye"],
          reckoning: { rivals: -14, debt: -10, scrutiny: -10 },
          align: { dogmatic: 3 }
        },
        success: {
          text: "지난날 당했던 순서를 정확히 기억해 내어 함정을 비껴갔다. 위기를 수습하고 누적된 압박을 크게 덜어 냈다.",
          stats: { Int: 4, WP: 2 },
          reckoning: { rivals: -10, debt: -8 }
        },
        fail: {
          text: "트라우마에 흔들려 판단이 반 박자 늦었다. 부상과 손실을 입은 채 정적들에게 또다시 꼬리를 잡혔다.",
          wounds: -14,
          stats: { Int: -2, WP: -3 },
          reckoning: { rivals: 14, debt: 8 }
        },
        critFail: {
          text: "똑같은 붕괴가 한 번 더 덮치며 보복성 습격까지 맞았다. 깊은 상흔과 함께 돌이키기 어려운 피의 원한이 다시 불타올랐다.",
          wounds: -20,
          stats: { WP: -4, Inf: -3 },
          reckoning: { rivals: 20, scrutiny: 14 },
          addTags: ["scar_blood_feud"]
        }
      },
      {
        label: "[강인 판정] 물러설 곳 없이 몸으로 버티며 주변의 동요를 억누른다",
        check: { stat: "T", diff: -6 },
        success: {
          text: "피와 땀이 범벅된 채 최후 방어선을 지켰다. 끝내 쓰러지지 않는 모습을 본 동료들이 결속하며 파국이 빗겨 갔다.",
          wounds: -6,
          stats: { T: 4, WP: 3 },
          addTags: ["battle_hardened"],
          reckoning: { rivals: -8 }
        },
        fail: {
          text: "과거의 피로가 겹쳐 몸이 버텨 내지 못했다. 쓰러진 틈을 타 압박과 손실이 걷잡을 수 없이 커졌다.",
          wounds: -18,
          stats: { T: -3, Ag: -2 },
          reckoning: { rivals: 12, debt: 10 }
        }
      },
      {
        label: "무리한 전면 대응을 피하고 핵심 인원과 기록만 챙겨 후퇴한다",
        effect: {
          text: "체면을 버리고 살아남는 길을 택했다. 권위가 조금 꺾였으나 두 번째 완전 몰락만은 막아 냈다.",
          stats: { Inf: -2, WP: 2 },
          reckoning: { rivals: -4, scrutiny: -4 }
        }
      }
    ],
    source: "Only War / Imperium Grim Survival Tales"
  },

  // ===========================================================================
  // 4. 불가역 영구 상흔(scar_*) 에코 · 혹독한 적응 사건 (6종: ev_v3_leap_17 ~ 22)
  // 절대 removeTags로 scar_* 를 제거하지 않는다!
  // ===========================================================================
  {
    id: "ev_v3_leap_17",
    title: "없는 사지의 비명 — 환상통이 깨우는 새벽",
    category: "영구 상흔",
    once: true,
    req: {
      minAge: 18,
      allTags: ["scar_phantom_pain"]
    },
    reqLabel: "영구 상흔: 환상통 보유 · 18세 이상",
    weight: 36,
    logPremise: "지워지지 않는 환상통이 출동 직전의 새벽마다 끊어진 신경을 찢듯 깨워 올렸다.",
    text: "기압이 내려가거나 전운이 짙어지면, 이미 사라지거나 뭉개져 버린 신경 끝에서 끔찍한 고통이 번개처럼 치솟는다. 어떤 의체나 마취제도 뿌리 뽑지 못하는 이 영구적인 환상통은 평생의 동반자가 되었다. 출동 명령이 내려온 이 새벽, 이 비명을 어떻게 길들일지 결정해야 한다.",
    choices: [
      {
        label: "[의지 판정] 고통을 적이 다가오는 신호로 받아들여 싸움의 호흡을 가다듬는다",
        check: { stat: "WP", diff: -6 },
        critSuccess: {
          text: "끓어오르는 환상통을 짓누르지 않고 감각을 벼리는 숫돌로 삼았다. 상흔은 결코 사라지지 않았으나, 어떤 고통에도 무너지지 않는 집중력과 강철의 신경을 얻었다.",
          stats: { WP: 5, WS: 3 },
          addTags: ["iron_nerves"],
          align: { dogmatic: 3 }
        },
        success: {
          text: "고통의 파동 속에서 오히려 호흡이 고요해졌다. 상흔은 여전히 욱신거렸지만 전장에서 칼을 쥐는 손끝은 한결 단단해졌다.",
          stats: { WP: 3, WS: 2 }
        },
        fail: {
          text: "통증을 무시하려다 중심을 잃고 발을 헛디뎠다. 신경 경련이 온몸으로 번지며 격심한 탈진과 상처가 남았다.",
          wounds: -12,
          stats: { WS: -2, Ag: -2 }
        }
      },
      {
        label: "[강인 판정] 고통을 묵살하고 묵직한 모의 교전 훈련으로 몸을 길들인다",
        check: { stat: "T", diff: -5 },
        success: {
          text: "비 오듯 흐르는 땀 속에서도 동작을 바꾸어 새로운 균형점을 찾아냈다. 몸은 불편했으나 생존 본능은 한 차원 더 날카로워졌다.",
          wounds: -4,
          stats: { T: 3, Ag: 2 }
        },
        fail: {
          text: "무리한 훈련 끝에 남은 관절마저 심하게 부어올랐다. 하루 내내 일어설 수 없을 만큼 깊은 통증만 배가되었다.",
          wounds: -16,
          stats: { T: -2, Ag: -2 }
        }
      },
      {
        label: "진통 향료를 태우며 얕은 숨으로 발작이 지나가기를 견딘다",
        effect: {
          text: "어둠 속에서 어금니를 깨문 채 새벽을 버텨 냈다. 상흔은 그대로 남았으나 무리한 손상은 피했다.",
          wounds: -3,
          stats: { WP: 1 }
        }
      }
    ],
    source: "Only War: Critical Injuries / Imperial Medicae"
  },
  {
    id: "ev_v3_leap_18",
    title: "녹슨 호스 너머의 가쁜 숨 — 참호 폐의 한계",
    category: "영구 상흔",
    once: true,
    req: {
      minAge: 18,
      allTags: ["scar_trench_lung"],
      excludeBodyClasses: ["dreadnought", "daemonic"]
    },
    reqLabel: "영구 상흔: 참호 폐 손상 보유 · 18세 이상 · 드레드노트/악마 제외",
    weight: 36,
    logPremise: "자욱한 화약 연기와 먼지 속에서 영구히 손상된 폐가 피 섞인 기침을 터뜨렸다.",
    text: "오염된 전장의 독기가 한 번 찢어 놓은 폐는 그 어떤 기도나 요양으로도 예전처럼 돌아오지 않는다. 탁한 연기가 밀려드는 급박한 이동 중, 흉곽 안쪽에서 쇳소리 같은 천명이 울리며 피가 목구멍으로 넘어온다. 무너질 것인가, 이 훼손된 호흡으로 살아남는 법을 익힐 것인가.",
    choices: [
      {
        label: "[강인 판정] 짧은 흉식 호흡과 방독 필터 관리법을 익혀 연기를 정면 돌파한다",
        check: { stat: "T", diff: -6 },
        critSuccess: {
          text: "피를 뱉어 내면서도 걸음을 멈추지 않고 끝까지 연기를 돌파했다. 손상된 폐는 평생 남겠지만, 극한의 환경에서도 쓰러지지 않는 생존자의 체질을 터득했다.",
          stats: { T: 5, WP: 3 },
          addTags: ["battle_hardened"],
          align: { dogmatic: 2 }
        },
        success: {
          text: "속도를 억지로 높이는 대신 가장 오염이 옅은 지면 가까이를 기어 이동했다. 숨은 여전히 가빴지만 위기를 거뜬히 넘겼다.",
          stats: { T: 3, Int: 2 }
        },
        fail: {
          text: "거센 기침 발작이 멈추지 않아 바닥에 쓰러졌다. 겨우 호흡을 되찾았으나 몸 전체가 쇠약해져 깊은 상흔만 더 짙어졌다.",
          wounds: -14,
          stats: { T: -3, Ag: -1 }
        }
      },
      {
        label: "[지성 판정] 공기의 흐름과 기압 차를 읽어 탁한 구역을 우회한다",
        check: { stat: "Int", diff: -4 },
        success: {
          text: "연기가 뭉치는 지형을 정확히 피해 이동했다. 손상된 몸 덕분에 오히려 주변 환경을 누구보다 먼저 읽게 되었다.",
          stats: { Int: 3, Ag: 1 }
        },
        fail: {
          text: "오판한 우회로가 환기구 역류 지점이었다. 독성 그을음을 들이마시며 심한 발작과 체력 저하를 겪었다.",
          wounds: -12,
          stats: { T: -2, WP: -1 }
        }
      },
      {
        label: "마스크 스트랩을 단단히 조이고 벽을 짚은 채 느린 보폭으로 버틴다",
        effect: {
          text: "가슴을 쥐어짜는 기침을 삼키며 천천히 안전 구역에 도달했다. 폐는 낫지 않았지만 최악의 질식은 피했다.",
          wounds: -4,
          stats: { WP: 1 }
        }
      }
    ],
    source: "Codex: Death Korps of Krieg / Only War Hazard Rules"
  },
  {
    id: "ev_v3_leap_19",
    title: "낙인이 말하는 죄와 위엄 — 타인의 시선 속에서",
    category: "영구 상흔",
    once: true,
    req: {
      minAge: 18,
      allTags: ["scar_burn_brand"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought"]
    },
    reqLabel: "영구 상흔: 화상 낙인 보유 · 18세 이상 · 드레드노트/악마 제외",
    weight: 36,
    logPremise: "살갗에 아로새겨진 화상 낙인을 본 협상 상대가 불길한 시선과 조롱을 던졌다.",
    text: "어떤 연고도 지워 내지 못한 흉터와 화상 낙인이 등불 아래에서 일그러진 그림자를 드리웠다. 맞은편에 앉은 상대의 눈길이 붉게 뭉친 흉터에 머문 채, 호기심과 혐오, 그리고 은근한 경멸을 숨기지 않는다. 지울 수 없는 이 표식을 숨길 것인지, 상대를 짓누르는 공포의 훈장으로 바꿀 것인지 선택할 순간이다.",
    choices: [
      {
        label: "[권위 판정] 화상 낙인을 정면으로 드러내며 지옥에서 돌아온 자의 위압감을 뿜는다",
        check: { stat: "Inf", diff: -6 },
        critSuccess: {
          text: "조용히 등불 쪽으로 고개를 돌리자 상대가 숨을 멈추고 시선을 내리깔았다. 추악한 낙인은 이제 아무도 함부로 도전하지 못하는 공포와 권위의 인장이 되었다.",
          stats: { Inf: 6, WP: 3 },
          reckoning: { rivals: -10 },
          align: { ruthless: 4 }
        },
        success: {
          text: "차갑게 가라앉은 목소리로 한마디를 던지자 조롱이 뚝 끊겼다. 흉터가 주는 거리감이 오히려 협상을 유리하게 이끌었다.",
          stats: { Inf: 4, WP: 2 },
          align: { ruthless: 2 }
        },
        fail: {
          text: "노려본 기세가 상대의 반발심과 경계심만 자극했다. 모욕적인 소문이 번지며 권위와 평판에 깊은 생채기가 났다.",
          stats: { Inf: -3, Fel: -2 },
          reckoning: { rivals: 8, scrutiny: 6 }
        }
      },
      {
        label: "[교섭 판정] 흉터에 얽힌 희생을 담담히 들려주며 상대의 경계를 누그러뜨린다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "꾸밈없는 진심에 상대의 표정이 굳어졌다가 이윽고 숙연해졌다. 낙인은 남았으나 불필요한 혐오를 존중으로 돌려놓았다.",
          stats: { Fel: 4, Inf: 1 },
          faith: 2,
          align: { humane: 4 }
        },
        fail: {
          text: "상대는 동정을 가장한 채 은근한 멸시로 되받아쳤다. 열등감과 분노가 겹치며 마음이 크게 상했다.",
          faith: -2,
          stats: { Fel: -3, WP: -1 }
        }
      },
      {
        label: "망토 깃을 끌어올려 낙인을 가리고 사무적인 용건만 마친다",
        effect: {
          text: "타인의 시선을 피하고 본론에만 집중했다. 특별한 인상은 남기지 못했으나 쓸데없는 마찰은 피했다.",
          stats: { WP: 1 }
        }
      }
    ],
    source: "Dark Heresy 2e: Scars & Brand of the Imperium"
  },
  {
    id: "ev_v3_leap_20",
    title: "멈추지 않는 비물질계의 종소리 — 워프 이명의 밤",
    category: "영구 상흔",
    once: true,
    req: {
      minAge: 18,
      allTags: ["scar_warp_tinnitus"],
      excludeTags: ["blank", "omega_pariah", "custodes", "grey_knight", "living_saint", "sister_of_silence"]
    },
    reqLabel: "영구 상흔: 워프 이명 보유 · 18세 이상 · 블랭크/초인 불가침 제외",
    weight: 36,
    logPremise: "고요한 밤마다 귓속에서 울리는 워프 이명이 아스트로패스 교신과 겹쳐 정신을 흔들었다.",
    text: "주변이 완벽히 고요해져도 두개골 안쪽에서는 가늘고 서늘한 금속 종소리가 결코 멎지 않는다. 인근에서 사이킥 교신이 스치기라도 하면 그 울림은 날카로운 바늘처럼 정신을 찌른다. 영원히 잠들지 않는 이 워프 이명 속에서 어떻게 신앙과 이성을 붙들어야 할까.",
    choices: [
      {
        label: "[의지 판정] 황제께 바치는 기도 구절로 이명의 박자를 덮어 이성을 고정한다",
        req: { excludeTags: ["blank", "omega_pariah"] },
        check: { stat: "WP", diff: -6 },
        critSuccess: {
          text: "끊어지지 않는 기도문이 머릿속의 금속음을 차갑게 눌렀다. 이명 자체는 지워지지 않았으나, 어떤 정신적 교란에도 휘둘리지 않는 강철의 신경이 자리 잡았다.",
          stats: { WP: 5, Int: 2 },
          faith: 5,
          addTags: ["iron_nerves"],
          reckoning: { temptation: -8 },
          align: { dogmatic: 5 }
        },
        success: {
          text: "긴 기도 끝에 울림이 배경 잡음으로 가라앉았다. 귓가는 여전히 쓰렸으나 맑은 정신을 되찾았다.",
          stats: { WP: 3 },
          faith: 3,
          reckoning: { temptation: -4 }
        },
        fail: {
          text: "기도가 엉킨 순간 찢어질 듯한 이명이 시야를 하얗게 물들였다. 코피가 쏟아졌고 사악한 속삭임의 잔영이 깊어졌다.",
          wounds: -10,
          stats: { WP: -3, Int: -1 },
          corruption: 4,
          reckoning: { temptation: 10 }
        }
      },
      {
        label: "[지성 판정] 이명의 음높이 변화를 관찰해 위험한 교신 파동을 미리 감지한다",
        req: { excludeTags: ["blank", "omega_pariah"] },
        check: { stat: "Int", diff: -6 },
        success: {
          text: "저주 같은 증상을 경보 장치로 활용해 위험한 잔류 파장을 조기에 잡아냈다. 그러나 귀를 열어 둔 탓에 오염의 그림자가 조금 스며들었다.",
          stats: { Int: 4, Inf: 2 },
          corruption: 3,
          reckoning: { temptation: 6 }
        },
        fail: {
          text: "울림을 해독하려다 비물질계의 잔향에 정신을 할퀴었다. 두통과 함께 이단의 유혹이 더 짙게 번졌다.",
          wounds: -12,
          stats: { Int: -2, WP: -2 },
          corruption: 6,
          reckoning: { temptation: 12 }
        }
      },
      {
        label: "두 귀를 헝겊으로 동여매고 단순한 작업에만 몰두해 밤을 넘긴다",
        effect: {
          text: "생각을 비우고 기계적으로 몸을 움직여 새벽을 맞았다. 소리는 멎지 않았으나 위험한 심연으로 빨려 들지는 않았다.",
          wounds: -2,
          stats: { WP: 1 }
        }
      }
    ],
    source: "Dark Heresy: Malignancies & Warp Tinnitus"
  },
  {
    id: "ev_v3_leap_21",
    title: "지워지지 않는 피의 채권 — 암습의 그림자",
    category: "영구 상흔",
    once: true,
    req: {
      minAge: 18,
      allTags: ["scar_blood_feud"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought"]
    },
    reqLabel: "영구 상흔: 피의 원한 보유 · 18세 이상 · 드레드노트/악마 제외",
    weight: 36,
    logPremise: "피의 원한으로 묶인 적대 세력이 어두운 회랑에서 숙련된 암살자를 보내왔다.",
    text: "피로 그은 원한은 세월이 지나도 지워지지 않는다. 발자국 소리가 유난히 고요해진 밤, 등 뒤의 그림자 속에서 독이 번들거리는 칼날이 번뜩인다. 이미 새겨진 원한 자체를 없앨 수는 없지만, 이 자객을 어떻게 처리하느냐에 따라 생존과 향후 정적의 움직임이 완전히 달라진다.",
    choices: [
      {
        label: "[백병 판정] 일부러 빈틈을 보인 뒤 자객의 칼날을 흘려내고 역습한다",
        check: { stat: "WS", diff: -8 },
        critSuccess: {
          text: "숨결 하나 흐트러지지 않은 반격으로 자객을 단번에 제압했다. 살아남은 증거를 적진에 되돌려 보내 당분간 정적들이 감히 손대지 못하게 만들었다.",
          stats: { WS: 5, Ag: 3, Inf: 3 },
          reckoning: { rivals: -14 },
          align: { ruthless: 4 }
        },
        success: {
          text: "치열한 단병접전 끝에 칼날을 쳐 내고 자객을 몰아냈다. 소매를 찢겼으나 목숨과 기세를 굳건히 지켜 냈다.",
          wounds: -4,
          stats: { WS: 3, WP: 2 },
          reckoning: { rivals: -8 }
        },
        fail: {
          text: "반 박자 늦은 회피 탓에 옆구리를 깊게 베였다. 자객은 어둠 속으로 사라졌고 원한에 찬 감시만이 더욱 짙어졌다.",
          wounds: -18,
          stats: { WS: -2, T: -2 },
          reckoning: { rivals: 12 }
        }
      },
      {
        label: "[사격 판정] 거리와 엄폐물을 유지하며 그림자를 향해 먼저 방아쇠를 당긴다",
        check: { stat: "BS", diff: -6 },
        success: {
          text: "정확한 일격이 어둠 속 자객의 어깨를 꿰뚫었다. 적이 도주하며 피의 흔적을 남겼고, 경계가 강화되며 당장의 습격 위험을 줄였다.",
          stats: { BS: 4, WP: 2 },
          reckoning: { rivals: -6 }
        },
        fail: {
          text: "총성이 빗나가며 위치를 완전히 노출하고 말았다. 자객의 보복 투척에 다친 데다 치안대의 사찰까지 따라붙었다.",
          wounds: -14,
          stats: { BS: -2, Ag: -1 },
          reckoning: { rivals: 10, scrutiny: 8 }
        }
      },
      {
        label: "경보를 울려 주변 경계 병력을 부르고 방호 구역 안으로 피한다",
        effect: {
          text: "자객은 소란이 커지자 서둘러 자취를 감추었다. 적을 잡지는 못했으나 치명상은 피하고 밤을 무사히 넘겼다.",
          wounds: -4,
          stats: { Int: 1 },
          reckoning: { rivals: 4 }
        }
      }
    ],
    source: "Rogue Trader / Necromunda: Blood Feud Vendettas"
  },
  {
    id: "ev_v3_leap_22",
    title: "남겨진 흉터의 교훈 — 신참에게 건네는 냉혹한 조언",
    category: "영구 상흔",
    once: true,
    req: {
      minAge: 24,
      anyTags: ["scar_phantom_pain", "scar_trench_lung", "scar_burn_brand", "scar_warp_tinnitus", "scar_blood_feud"]
    },
    reqLabel: "영구 상흔 1종 이상 보유 · 24세 이상",
    weight: 34,
    logPremise: "험난한 근무를 앞둔 젊은 신참이 그대의 흉터를 바라보며 살아남는 법을 물었다.",
    text: "이제 막 험한 세상에 발을 디딘 신참 하나가 조심스럽게 다가왔다. 앳된 눈빛이 그대의 몸과 정신에 지워지지 않게 박힌 상흔을 스친 뒤, 어떻게 끝까지 버텨 살아남았느냐고 묻는다. 이 혹독한 제국에서 치유할 수 없는 흉터들이 어떤 대가이자 교훈인지 전해 줄 때가 왔다.",
    choices: [
      {
        label: "[의지 판정] 워프 이명의 공포를 감추지 않고 신앙과 정신 방어의 요령을 전한다",
        req: { allTags: ["scar_warp_tinnitus"], excludeTags: ["blank", "omega_pariah", "custodes", "grey_knight", "living_saint", "sister_of_silence"] },
        check: { stat: "WP", diff: -4 },
        success: {
          text: "침묵 속에 울리는 잡음에 무릎 꿇지 않는 기도 호흡을 가르쳐 주었다. 신참은 깊은 경의를 표했고, 가르치는 동안 자신의 정신마저 한결 또렷해졌다.",
          stats: { WP: 4, Fel: 2 },
          faith: 4,
          align: { dogmatic: 3, humane: 3 }
        },
        fail: {
          text: "옛 고통을 떠올리던 중 귓속의 울림이 다시 날카롭게 솟구쳤다. 말을 잇지 못하고 주저앉으며 부끄러움과 두통이 남았다.",
          wounds: -8,
          stats: { WP: -2, Fel: -2 },
          corruption: 3
        }
      },
      {
        label: "[권위 판정] 상흔이 남는 실수를 냉혹히 짚어 주며 실전 규율을 각인시킨다",
        check: { stat: "Inf", diff: -5 },
        critSuccess: {
          text: "쓸데없는 위로를 거두고 오직 생사를 가르는 냉철한 사실만 들이밀었다. 흉터가 곧 살아 있는 교범이 되어, 주변 후배들까지 깊은 존경을 보내게 되었다.",
          stats: { Inf: 5, WP: 3, Int: 2 },
          addTags: ["tactician_eye"],
          align: { dogmatic: 4 }
        },
        success: {
          text: "뼈아픈 실책과 치유할 수 없는 대가를 차분히 들려주었다. 신참은 등골이 서늘한 얼굴로 고개를 숙이고 규율을 새겼다.",
          stats: { Inf: 3, WP: 2 },
          align: { dogmatic: 2 }
        },
        fail: {
          text: "거친 질책이 공포만 안겨 주었다. 신참의 굳은 표정 속에 불신과 원망이 자리 잡으며 권위가 조금 깎였다.",
          stats: { Inf: -2, Fel: -2 },
          reckoning: { rivals: 6 }
        }
      },
      {
        label: "[교섭 판정] 흉터를 얻은 날의 기억을 담담히 나누며 생존자의 연대를 다진다",
        check: { stat: "Fel", diff: -4 },
        success: {
          text: "담담한 말 한마디가 신참의 떨리는 손을 멈추게 했다. 지워지지 않는 상흔을 짊어진 채 살아가는 것 자체가 희망임을 깨달았다.",
          stats: { Fel: 3, WP: 2 },
          faith: 2,
          align: { humane: 5 }
        },
        fail: {
          text: "상흔에 얽힌 씁쓸한 기억이 목에 걸렸다. 차갑게 식은 침묵 속에서 괜한 상처만 다시 들추고 말았다.",
          stats: { WP: -2, Fel: -2 },
          faith: -2
        }
      },
      {
        label: "대답 대신 짧은 경례만 받고 묵묵히 제 갈 길을 재촉한다",
        effect: {
          text: "긴 말 대신 살아남아 서 있는 모습 자체가 대답이었다. 흉터는 여전했지만 쓸데없는 감상은 남기지 않았다.",
          stats: { WP: 1 }
        }
      }
    ],
    source: "Only War: Veteran Regiments / Imperialis Vita"
  }
];
