import type { ChapterScenario, TrialSpec } from "../types";

export const V4_TRIALS: TrialSpec[] = [
  {
    id: "trial_krieg_survivor",
    title: "비타-움의 산증인",
    summary: "크리그의 가혹한 소모 속에서 배양 동기 한 명 이상을 살려 둔 채 38세를 넘기거나 성인 전선 국면 2개를 돌파한다.",
    goalText: "크리그 출신으로 배양 동기 1인 이상 생존 상태에서 38세 돌파 또는 성인 전선 국면 2개 완수",
    fixedWorldId: "krieg",
    fixedEraId: "era_sabbat_vraks",
    fixedArchetypeId: "astra_militarum",
    startingAspects: [
      {
        id: "asp_vita_womb",
        label: "비타-움 배양 개체",
        kind: "origin",
        effectSummary: "크리그 참호·소모전 선택지에서 공포 대가 경감",
        permanent: true
      }
    ],
    entropyMultiplier: 1.2,
    rewardTitle: "비타-움의 산증인",
    rewardNote: "후속 회차에서 크리그 88연대 참호 유품 서사 해금"
  },
  {
    id: "trial_hive_ascension",
    title: "강철의 자수성가",
    summary: "제국 하이브 월드 하층민에서 시작해 영구 상흔이나 배급 붕괴를 뚫고 연대 장교 또는 이단심문소 원형에 오른다.",
    goalText: "하층민 출발 후 아스트라 밀리타룸 3계급 이상 또는 이단심문소 도달",
    fixedWorldId: "generic_hive",
    fixedEraId: "era_indomitus",
    fixedArchetypeId: "menial_citizen",
    startingAspects: [
      {
        id: "asp_hive_grit",
        label: "하층 첨탑의 깡다구",
        kind: "origin",
        effectSummary: "배급·암시장 갈림길에서 입지 손실 경감",
        permanent: true
      }
    ],
    entropyMultiplier: 1.15,
    rewardTitle: "강철의 자수성가",
    rewardNote: "후속 회차에서 하층 구역 반란 문서 비밀 분기 해금"
  },
  {
    id: "trial_radical_edge",
    title: "그림자 심문관",
    summary: "아이젠혼 시대 이단심문소 수행원으로 출발해 황제 신앙 60 이상과 워프 오염 30 이상을 동시에 품은 채 50세를 넘긴다.",
    goalText: "신앙 60 이상과 워프 오염 30 이상을 동시에 유지하며 50세 도달",
    fixedWorldId: "terra",
    fixedEraId: "era_eisenhorn",
    fixedArchetypeId: "inquisition",
    startingAspects: [
      {
        id: "asp_radical_dossier",
        label: "급진파 비밀 수첩",
        kind: "origin",
        effectSummary: "이단심문소 금기 조사 시 지략 보상 증가",
        permanent: true
      }
    ],
    entropyMultiplier: 1.2,
    rewardTitle: "그림자 심문관",
    rewardNote: "후속 회차에서 오르도 봉인 서고 비밀 분기 해금"
  },
  {
    id: "trial_commissar_line",
    title: "무너지지 않는 방어선",
    summary: "카디아 붕괴 전야의 스콜라 생도로 출발해 결속 신뢰를 지켜 내며 정식 커미사르 이상 계급으로 대균열 이후까지 살아남는다.",
    goalText: "정식 커미사르 이상 계급과 생존 결속 신뢰 60 이상으로 000.M42 돌파",
    fixedWorldId: "cadia",
    fixedEraId: "era_indomitus",
    fixedArchetypeId: "schola_commissariat",
    startingAspects: [
      {
        id: "asp_cadia_discipline",
        label: "카스르 강철 기강",
        kind: "origin",
        effectSummary: "전선 공황과 지휘 갈림길에서 권위·규율 유지에 유리",
        permanent: true
      }
    ],
    entropyMultiplier: 1.15,
    rewardTitle: "카디아의 철혈 감찰관",
    rewardNote: "후속 회차에서 카디아 카스르 지휘부 기밀 명령 선택지 해금"
  },
  {
    id: "trial_astartes_centurion",
    title: "두 세기의 맹세",
    summary: "마크라그에서 아스타르테스 신병으로 출발해 두 세기의 전란을 돌파하고 베테랑 서전트 이상으로 챕터 명예선을 지켜 낸다.",
    goalText: "아스타르테스 베테랑 서전트 이상과 챕터 명예선 60 이상으로 200세 돌파",
    fixedWorldId: "macragge",
    fixedEraId: "era_sabbat_vraks",
    fixedArchetypeId: "astartes",
    startingAspects: [
      {
        id: "asp_ultramar_oath",
        label: "울트라마의 전술 서약",
        kind: "origin",
        effectSummary: "아스타르테스 장기전 및 지휘 국면에서 명예선 손실 경감",
        permanent: true
      }
    ],
    entropyMultiplier: 1.1,
    rewardTitle: "두 세기의 백전노장",
    rewardNote: "후속 회차에서 고대 챕터 무기고 유물 선택지 해금"
  },
  {
    id: "trial_tanith_ghost",
    title: "유령 연대의 생존자",
    summary: "타니스 멸망 직전 방위군으로 출발해 모성 소멸 이후에도 워프 오염 0을 지키며 성인 전선 국면 2개 이상을 넘어 45세까지 살아남는다.",
    goalText: "타니스 소멸 후 워프 오염 0과 성인 국면 2개 이상 달성하며 45세 돌파",
    fixedWorldId: "tanith",
    fixedEraId: "era_sabbat_vraks",
    fixedArchetypeId: "astra_militarum",
    startingAspects: [
      {
        id: "asp_tanith_cloak",
        label: "타니스 카멜레온 망토",
        kind: "origin",
        effectSummary: "정찰·매복 전선 국면에서 부상 위험 경감",
        permanent: true
      }
    ],
    entropyMultiplier: 1.15,
    rewardTitle: "타니스의 마지막 그림자",
    rewardNote: "후속 회차에서 타니스 정찰대 유품 선택지 해금"
  }
];

export const V4_CHAPTERS_STAGE1A: ChapterScenario[] = [
  // ===== 유년기 3선 =====
  {
    id: "ch_child_ration_sibling",
    title: "배급 줄의 마지막 덩어리",
    archetypes: ["menial_citizen", "astra_militarum", "inquisition"],
    minAge: 7,
    maxAge: 13,
    excludeKrieg: true,
    preferredBondRelations: ["family"],
    source: "Imperium Maledictum: Hive Childhood",
    beats: [
      {
        beatIndex: 0,
        title: "굶주림의 저울",
        text: "겨울 십일조 징수 뒤 구역 배급이 반 토막 났다. 곰팡이가 핀 시체 전분 한 덩어리만 남았고, 곁의 {bond} 역시 열이 올라 입술이 바짝 말라 있다.",
        choices: [
          {
            id: "child_share_food",
            label: "전분 덩어리를 {bond}에게 양보하고 굶주림을 버틴다",
            costSummary: "육신 -8, 결속 신뢰 크게 상승, 신앙 +4",
            mode: "tradeoff",
            outcomeText: "배가 등가죽에 붙는 밤을 버텼지만, {bond}의 눈빛 속에 너를 향한 단단한 믿음이 자리 잡았다.",
            delta: { body: -8, bondTrustDelta: 18, faith: 4, nextBeatIndex: 1 }
          },
          {
            id: "child_eat_for_test",
            label: "징집 신체검사를 버티기 위해 내가 먼저 먹고 체력을 챙긴다",
            costSummary: "육신 +4, 입지 +8, 결속 신뢰 하락",
            mode: "tradeoff",
            outcomeText: "목구멍으로 억지로 밀어 넣은 전분이 쇠맛처럼 쓰게 남았으나, 쓰러지지 않을 힘은 얻었다.",
            delta: { body: 4, standing: 8, bondTrustDelta: -12, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "감독관의 호명",
        text: "이듬해 봄, 구역 감독관이 체격이 멀쩡한 아이들을 골라 공장 보조와 치안 심부름에 투입한다.",
        choices: [
          {
            id: "child_step_forward",
            label: "앞줄로 나서 힘든 잡역을 떠맡고 배급표를 확보한다",
            costSummary: "육신 -6, 입지 +12, 무력 단련",
            mode: "tradeoff",
            outcomeText: "손바닥이 부르트도록 쇠상자를 나른 끝에 가구 앞으로 추가 배급표가 배정되었다.",
            delta: { body: -6, standing: 12, aptitudePoints: { might: 8 }, nextBeatIndex: "end" }
          },
          {
            id: "child_learn_ledger",
            label: "창고 구석에서 서기의 셈법을 훔쳐보며 눈치를 익힌다",
            costSummary: "입지 +6, 지략 단련",
            mode: "tradeoff",
            outcomeText: "무거운 상자 대신 숫자와 약점을 읽는 법을 배워 훗날 살아남을 밑천을 마련했다.",
            delta: { standing: 6, aptitudePoints: { cunning: 10 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_child_krieg_vat",
    title: "비타-움 제4훈련소 실탄 교련",
    archetypes: ["menial_citizen", "astra_militarum", "schola_commissariat"],
    minAge: 7,
    maxAge: 13,
    kriegOnly: true,
    preferredBondRelations: ["vat_kin"],
    source: "Lexicanum: Death Korps of Krieg / Vita-Womb",
    beats: [
      {
        beatIndex: 0,
        title: "방독면 누출 사고",
        text: "유독가스 실전 교련 도중 배양 동기 {bond}의 방독면 호스가 찢어졌다. 교관은 단 한 걸음도 멈추지 말고 철조망을 넘으라 소리친다.",
        choices: [
          {
            id: "krieg_swap_filter",
            label: "예비 필터를 {bond}에게 건네고 얕은 숨으로 포복을 이어 간다",
            costSummary: "육신 -10, 결속 신뢰 크게 상승, 신앙 +5",
            mode: "tradeoff",
            discountedByAspectId: "asp_vita_womb",
            outcomeText: "폐가 타는 듯한 고통을 견디며 동기 개체를 끌어 올렸다. 교관은 감점 대신 침묵으로 고개를 끄덕였다.",
            delta: { body: -10, bondTrustDelta: 20, faith: 5, nextBeatIndex: "end" },
            discountedText: "비타-움 배양 체질 덕분에 독기를 버텨 내며 동기 개체를 끌어 올렸다.",
            discountedDelta: { body: -5, bondTrustDelta: 20, faith: 5, standing: 6, nextBeatIndex: "end" }
          },
          {
            id: "krieg_obey_drill",
            label: "교범대로 뒤돌아보지 않고 철조망을 가장 먼저 돌파한다",
            costSummary: "입지 +14, 무력 단련, 결속 신뢰 하락",
            mode: "tradeoff",
            outcomeText: "냉혹한 속죄 교리에 따라 최단 기록으로 교련을 마쳤으나, {bond:와의/과의} 간격이 서늘하게 벌어졌다.",
            delta: { standing: 14, aptitudePoints: { might: 10 }, bondTrustDelta: -14, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_child_schola_dorm",
    title: "스콜라 프로제니움 야간 점호",
    archetypes: ["schola_commissariat", "inquisition"],
    minAge: 8,
    maxAge: 14,
    excludeKrieg: true,
    preferredBondRelations: ["cohort"],
    source: "Lexicanum: Schola Progenium",
    beats: [
      {
        beatIndex: 0,
        title: "규율과 연대",
        text: "소등 종이 울린 뒤 기숙사 동기 {bond:이/가} 몰래 고향의 빛바랜 사진을 꺼내다 훈련 교관에게 발각될 위기에 놓였다.",
        choices: [
          {
            id: "schola_cover_peer",
            label: "내가 기도서를 떨어뜨렸다며 연대 벌칙을 대신 떠안는다",
            costSummary: "육신 -8, 입지 -6, 결속 신뢰 크게 상승",
            mode: "tradeoff",
            outcomeText: "찬 돌바닥에서 밤새 무릎을 꿇었지만, {bond:은/는} 평생 잊지 못할 빚을 마음에 새겼다.",
            delta: { body: -8, standing: -6, bondTrustDelta: 18, nextBeatIndex: "end" }
          },
          {
            id: "schola_report_peer",
            label: "교칙대로 즉각 보고해 개인의 감상을 잘라 낸다",
            costSummary: "입지 +14, 권위 단련, 결속 신뢰 하락",
            mode: "tradeoff",
            outcomeText: "교관은 냉철한 기강을 칭찬했고, 기숙사 침상 사이에는 말 없는 침묵이 내려앉았다.",
            delta: { standing: 14, aptitudePoints: { authority: 10 }, bondTrustDelta: -16, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },

  // ===== 하층민·시민 3선 =====
  {
    id: "ch_menial_tithe_smuggler",
    title: "십일조 야간 창고와 밀수 브로커",
    archetypes: ["menial_citizen"],
    minAge: 16,
    maxAge: 45,
    source: "Dark Heresy 2e: Underhive Trade",
    beats: [
      {
        beatIndex: 0,
        title: "장부 밖의 제안",
        text: "구역 십일조가 갑자기 두 배로 뛰면서 합법 임금만으로는 배급선을 지킬 수 없게 되었다. 하층 브로커가 미등록 의약품 운반을 제안한다.",
        choices: [
          {
            id: "menial_accept_smuggle",
            label: "위험을 무릅쓰고 야간 운반을 맡아 배급선을 확보한다",
            costSummary: "입지 +18, 지략 단련, 신앙 -6",
            mode: "tradeoff",
            discountedByAspectId: "asp_hive_grit",
            outcomeText: "아르비테스 순찰을 피해 물건을 넘기고 한숨 돌릴 배급표를 손에 넣었다.",
            delta: { standing: 18, faith: -6, aptitudePoints: { cunning: 10 }, nextBeatIndex: 1 },
            discountedText: "하층 첨탑의 깡다구로 지름길을 꿰뚫어 흔적 없이 거래를 마쳤다.",
            discountedDelta: { standing: 22, faith: -3, aptitudePoints: { cunning: 12 }, nextBeatIndex: 1 }
          },
          {
            id: "menial_refuse_smuggle",
            label: "제안을 거절하고 합법 야간 노역으로 버틴다",
            costSummary: "육신 -10, 입지 +6, 신앙 +5",
            mode: "tradeoff",
            outcomeText: "깨끗한 손은 지켰으나 관절마다 쇳독과 피로가 묵직하게 쌓였다.",
            delta: { body: -10, standing: 6, faith: 5, nextBeatIndex: "end" }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "아르비테스의 불시 검문",
        text: "거래 일주일 뒤, 아뎁투스 아르비테스 진압 분대가 창고 구역을 봉쇄했다. 도망치면 끝장이거나, 브로커를 팔아넘겨야 한다.",
        choices: [
          {
            id: "menial_sell_broker",
            label: "브로커의 접선지를 밀고하고 정보원 몫으로 살아남는다",
            costSummary: "입지 +10, 권위 단련, 결속 신뢰 하락",
            mode: "tradeoff",
            outcomeText: "진압봉을 피하고 합법 신분을 건졌지만, 뒷골목의 시선이 싸늘해졌다.",
            delta: { standing: 10, aptitudePoints: { authority: 8 }, bondTrustDelta: -10, nextBeatIndex: "end" }
          },
          {
            id: "menial_gamble_escape",
            label: "폐배수관을 뚫고 브로커와 함께 검문망을 돌파한다",
            costSummary: "극한 판정 지략, 성공 시 입지 +20 / 실패 시 영구 상흔",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 55,
            outcomeText: "녹슨 환기구를 타고 진압대의 포위망을 완벽히 따돌리며 뒷골목의 신뢰를 얻었다.",
            delta: { standing: 20, aptitudePoints: { cunning: 12 }, nextBeatIndex: "end" },
            failText: "추격 도중 증기 배관이 터지며 왼쪽 팔에 지워지지 않는 화상을 입은 채 간신히 기어 나왔다.",
            failDelta: {
              body: -16,
              standing: -8,
              addAspect: {
                id: "scar_burn_brand",
                label: "영구 상흔: 증기 화상 낙인",
                kind: "scar",
                effectSummary: "지워지지 않는 화상 흔적, 육신 회복 효율 저하",
                permanent: true
              },
              nextBeatIndex: "end"
            }
          }
        ]
      }
    ]
  },
  {
    id: "ch_menial_factory_collapse",
    title: "제4압연소 보일러 파열",
    archetypes: ["menial_citizen"],
    minAge: 18,
    maxAge: 55,
    preferredBondRelations: ["comrade", "family"],
    source: "Imperium Maledictum: Manufactorum",
    beats: [
      {
        beatIndex: 0,
        title: "쇳물 앞의 선택",
        text: "노후한 용광로 압력 밸브가 비명을 지르며 터졌다. {bond:와/과} 작업반원 셋이 출구 아래 갇혔고, 감독관은 기계를 먼저 끄라고 외친다.",
        choices: [
          {
            id: "factory_save_bond",
            label: "감독관 명령을 무시하고 뜨거운 증기 속으로 들어가 {bond:을/를} 끌어낸다",
            costSummary: "육신 -14, 입지 -12, 결속 신뢰 크게 상승",
            mode: "tradeoff",
            outcomeText: "어깨가 데고 임금이 깎였지만, {bond}의 숨이 아직 붙어 있다는 사실만으로 버틸 이유가 남았다.",
            delta: { body: -14, standing: -12, bondTrustDelta: 22, faith: 4, nextBeatIndex: "end" }
          },
          {
            id: "factory_save_machine",
            label: "기계령의 손실을 막기 위해 주 차단 밸브부터 잠근다",
            costSummary: "입지 +18, 권위 단련, 결속 치명 위험",
            mode: "tradeoff",
            outcomeText: "기계교 감찰관은 설비 보존 공로를 인정해 반장 후보에 올렸으나, 연기 너머의 비명은 오래 남았다.",
            delta: { standing: 18, aptitudePoints: { authority: 10 }, bondTrustDelta: -18, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_menial_conscription_crossroad",
    title: "붉은 징집령과 검은 로브의 시선",
    archetypes: ["menial_citizen"],
    minAge: 18,
    maxAge: 34,
    source: "Codex: Astra Militarum / Inquisition",
    beats: [
      {
        beatIndex: 0,
        title: "하층민을 벗어날 문",
        text: "구역 광장에 아스트라 밀리타룸 징집관이 섰고, 그 뒤편 기둥 그림자에서는 이단심문소 정보원이 너의 눈썰미를 주시하고 있다.",
        choices: [
          {
            id: "cross_join_guard",
            label: "징집 명부에 손도장을 찍고 아스트라 밀리타룸으로 입대한다",
            costSummary: "원형 전환: 아스트라 밀리타룸, 입지 +12, 무력 단련",
            mode: "tradeoff",
            outcomeText: "낡은 작업복을 벗고 라스건과 방탄 조끼를 받아 들며 전선의 길로 들어섰다.",
            delta: { shiftArchetype: "astra_militarum", standing: 12, aptitudePoints: { might: 8 }, nextBeatIndex: "end" }
          },
          {
            id: "cross_join_inquisition",
            label: "그림자 속 정보원의 시험에 응해 이단심문소 말단 수행원이 된다",
            costSummary: "원형 전환: 이단심문소, 입지 +8, 결속 신뢰 하락",
            mode: "tradeoff",
            discountedByAptitude: { key: "cunning", minRank: 1 },
            outcomeText: "옛 이름과 구역의 안온함을 반납하는 대가로 심문소 비밀 암호를 부여받았다.",
            delta: { shiftArchetype: "inquisition", standing: 8, bondTrustDelta: -10, aptitudePoints: { cunning: 8 }, nextBeatIndex: "end" },
            discountedText: "이미 검증된 지략 덕분에 심문소 정보원이 즉석에서 정식 수행원 신분패를 건넸다.",
            discountedDelta: { shiftArchetype: "inquisition", standing: 16, aptitudePoints: { cunning: 10 }, nextBeatIndex: "end" }
          },
          {
            id: "cross_stay_citizen",
            label: "어느 쪽에도 이름을 올리지 않고 시민 구역에 남아 가족을 지킨다",
            costSummary: "결속 신뢰 +10, 입지 -4",
            mode: "tradeoff",
            outcomeText: "거대한 전쟁 기계의 부름을 비켜 서서 좁고 낡은 일상을 지키기로 했다.",
            delta: { bondTrustDelta: 10, standing: -4, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },

  // ===== 아스트라 밀리타룸 3선 =====
  {
    id: "ch_guard_trench_attrition",
    title: "진흙 참호의 300일",
    archetypes: ["astra_militarum"],
    minAge: 16,
    maxAge: 50,
    preferredBondRelations: ["comrade", "vat_kin"],
    source: "Imperial Armour: Trench Warfare",
    beats: [
      {
        beatIndex: 0,
        title: "독가스 포격과 전우 엄호",
        text: "적의 중포격이 3번 참호를 갈아엎었다. 전우 {bond:이/가} 무너진 목책 아래 다리가 깔린 채 포연 속에서 손을 뻗는다.",
        choices: [
          {
            id: "trench_pull_comrade",
            label: "방독면이 찢어질 각오로 돌아가 {bond:을/를} 메고 후송한다",
            costSummary: "육신 -14, 영구 상흔 위험, 결속 신뢰 +22, 입지 +6",
            mode: "tradeoff",
            discountedByAspectId: "asp_vita_womb",
            outcomeText: "진흙과 독기를 삼키며 끝내 전우를 구해 냈으나, 폐 깊은 곳에 쇳소리 같은 기침이 남았다.",
            delta: {
              body: -14,
              standing: 6,
              bondTrustDelta: 22,
              addAspect: {
                id: "scar_trench_lung",
                label: "영구 상흔: 참호 폐",
                kind: "scar",
                effectSummary: "만성 호흡 손상, 단 참호 생존 판정 경험 축적",
                permanent: true
              },
              nextBeatIndex: 1
            },
            discountedText: "비타-움의 혹독한 훈련 덕분에 독기를 버텨 내며 {bond:을/를} 온전히 구출했다.",
            discountedDelta: { body: -7, standing: 12, bondTrustDelta: 22, nextBeatIndex: 1 }
          },
          {
            id: "trench_hold_sector",
            label: "중화기 진지를 사수해 중대 전체의 돌파를 막는다",
            costSummary: "입지 +16, 무력 단련, 전우 생사 위태",
            mode: "tradeoff",
            outcomeText: "포화 속에서 방어선은 지켜 냈지만, 포격이 멎은 뒤 무너진 목책 아래서는 침묵만 돌아왔다.",
            delta: { standing: 16, aptitudePoints: { might: 10 }, bondDies: true, bondDeathNote: "3번 참호 포격 속 전사", nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "최후 공세의 호각",
        text: "새벽 안개 속에 돌격 호각이 울렸다. 적 벙커의 중기관총 화망을 뚫고 깃발을 꽂아야 이 지옥 같은 소모전이 끝난다.",
        choices: [
          {
            id: "trench_gamble_charge",
            label: "수류탄을 움켜쥐고 벙커 사각지대로 단독 돌파한다",
            costSummary: "극한 판정 무력, 성공 시 공훈선 +24 및 계급 승급 / 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 54,
            outcomeText: "화망을 뚫고 벙커 총안에 수류탄을 밀어 넣어 전선을 단숨에 무너뜨렸다.",
            delta: { standing: 24, promoteRank: true, aptitudePoints: { might: 12 }, nextBeatIndex: "end" },
            failText: "파편이 옆구리를 찢어 발겼으나 아군 후속 분대가 그 틈에 벙커를 점령해 목숨은 건졌다.",
            failDelta: { body: -22, standing: 6, nextBeatIndex: "end" }
          },
          {
            id: "trench_suppress_fire",
            label: "엄폐 사격으로 아군 측면 이동을 엄호하며 안전하게 전진한다",
            costSummary: "육신 -8, 입지 +10",
            mode: "tradeoff",
            outcomeText: "눈에 띄는 영웅담은 아니었으나, 살아남아 다음 날 아침 배급을 받아 들었다.",
            delta: { body: -8, standing: 10, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_guard_quartermaster",
    title: "보급관의 이중 장부",
    archetypes: ["astra_militarum"],
    minAge: 19,
    maxAge: 52,
    source: "Only War: Departmento Munitorum",
    beats: [
      {
        beatIndex: 0,
        title: "사라진 탄약과 침묵의 값",
        text: "전선 보급관이 신형 라스건 전지를 빼돌린 정황을 잡았다. 고발하면 상부의 보복을 부를 수 있고, 눈감으면 분대에 최신 탄약이 우선 배정된다.",
        choices: [
          {
            id: "qm_expose",
            label: "커미사르에게 이중 장부를 정식 고발한다",
            costSummary: "신앙 +8, 권위 단련, 입지 -6",
            mode: "tradeoff",
            outcomeText: "보급관은 즉결 처분되었고, 상부 행정 장교들의 싸늘한 견제를 받게 되었지만 병사들의 신뢰를 얻었다.",
            delta: { faith: 8, standing: -6, aptitudePoints: { authority: 12 }, bondTrustDelta: 10, nextBeatIndex: "end" }
          },
          {
            id: "qm_deal",
            label: "침묵을 지키는 대가로 우리 분대 보급을 최우선으로 확보한다",
            costSummary: "입지 +14, 육신 +6, 신앙 -8",
            mode: "tradeoff",
            outcomeText: "비겁한 거래였으나 덕분에 분대원들은 겨울 전선에서 동상 없이 탄약을 넉넉히 썼다.",
            delta: { standing: 14, body: 6, faith: -8, aptitudePoints: { cunning: 8 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_guard_warp_relic",
    title: "점령지 지하의 속삭이는 석판",
    archetypes: ["astra_militarum"],
    minAge: 22,
    maxAge: 55,
    source: "Lexicanum: Chaos Artefacts",
    beats: [
      {
        beatIndex: 0,
        title: "금지된 전리품",
        text: "반란군 지휘소 지하에서 차가운 빛을 내뿜는 흑요석 석판을 발견했다. 보기만 해도 관자놀이가 울리지만 적의 배치 암호가 새겨져 있다.",
        choices: [
          {
            id: "guard_smash_slate",
            label: "황제의 이름으로 석판을 개머리판으로 박살 내고 불태운다",
            costSummary: "신앙 +12, 입지 +6",
            mode: "tradeoff",
            outcomeText: "파편이 튀는 순간 귓가의 속삭임이 멎었고, 군종 사제가 너의 경건함을 치하했다.",
            delta: { faith: 12, standing: 6, nextBeatIndex: "end" }
          },
          {
            id: "guard_read_slate",
            label: "적의 암호만 급히 해독해 연대 승리를 끌어낸 뒤 보고를 누락한다",
            costSummary: "워프 오염 점화 +16, 입지 +20, 지략 상승",
            mode: "tradeoff",
            outcomeText: "완벽한 매복 작전으로 대승을 거두었지만, 그날 밤부터 잠결에 낯선 목소리가 이름을 부른다.",
            delta: { corruption: 16, standing: 20, aptitudePoints: { cunning: 12 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },

  // ===== 스콜라·커미사르 2선 =====
  {
    id: "ch_commissar_deserter",
    title: "공황에 빠진 신병과 볼트 피스톨",
    archetypes: ["schola_commissariat"],
    minAge: 19,
    maxAge: 55,
    preferredBondRelations: ["cohort", "comrade"],
    source: "Sandy Mitchell: Ciaphas Cain / Codex: Astra Militarum",
    beats: [
      {
        beatIndex: 0,
        title: "규율의 무게",
        text: "포격에 정신이 무너진 신병 분대가 참호를 버리고 뒤로 밀려난다. 그 선두에 과거 기숙사 인연 {bond}의 어린 동생이 떨고 있다.",
        choices: [
          {
            id: "comm_execute_example",
            label: "교범대로 즉결 처형을 집행해 전선 붕괴를 단숨에 틀어막는다",
            costSummary: "입지 +20, 권위 크게 상승, 결속 신뢰 크게 하락",
            mode: "tradeoff",
            outcomeText: "단 한 발의 총성으로 도주하던 병사들이 얼어붙어 진지로 돌아갔다. 그 대가로 피비린내와 고립을 얻었다.",
            delta: { standing: 20, aptitudePoints: { authority: 14 }, bondTrustDelta: -20, nextBeatIndex: "end" }
          },
          {
            id: "comm_rally_front",
            label: "처형 대신 직접 최전선으로 뛰어올라 신병들을 이끌고 반격한다",
            costSummary: "육신 -12, 결속 신뢰 +16, 신앙 +8, 입지 +8",
            mode: "tradeoff",
            discountedByAptitude: { key: "authority", minRank: 2 },
            outcomeText: "총탄이 스치는 참호 위에서 검을 들어 보이자 울던 신병들이 다시 라스건을 고쳐 잡았다.",
            delta: { body: -12, bondTrustDelta: 16, faith: 8, standing: 8, nextBeatIndex: "end" },
            discountedText: "숙련된 지휘 권위와 냉철한 구령만으로 피 한 방울 흘리지 않고 분대를 재정렬했다.",
            discountedDelta: { body: -4, bondTrustDelta: 18, faith: 10, standing: 16, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_commissar_scion_drop",
    title: "템페스투스 강습 강하 작전",
    archetypes: ["schola_commissariat"],
    minAge: 22,
    maxAge: 55,
    source: "Codex: Militarum Tempestus",
    beats: [
      {
        beatIndex: 0,
        title: "대공포망 아래의 선택",
        text: "반란군 궤도 방어포대를 무력화할 강습선 발키리가 대공 포화에 휩싸였다. 조기 강하로 목표를 칠지, 우회 착륙으로 부대를 보전할지 결정해야 한다.",
        choices: [
          {
            id: "scion_gamble_drop",
            label: "포화 한가운데로 강행 강하해 적 지휘부를 단숨에 도륙한다",
            costSummary: "극한 판정 무력, 성공 시 공훈선 +26 및 승급 / 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 58,
            outcomeText: "구름을 찢고 내려온 정예 강습대가 10분 만에 포대를 침묵시키며 제국 함대의 길을 열었다.",
            delta: { standing: 26, promoteRank: true, aptitudePoints: { might: 12 }, nextBeatIndex: "end" },
            failText: "강하 도중 파편에 휩쓸려 착륙 지점이 빗나갔고, 피투성이 백병전 끝에 간신히 철수했다.",
            failDelta: { body: -20, standing: -6, nextBeatIndex: "end" }
          },
          {
            id: "scion_flank_drop",
            label: "외곽 협곡으로 우회 착륙해 피해를 최소화하며 포위망을 좁힌다",
            costSummary: "입지 +12, 지략 단련, 육신 -6",
            mode: "tradeoff",
            outcomeText: "작전 시간은 늦어졌으나 부대원 대다수를 살린 채 방어포대 탄약고를 폭파했다.",
            delta: { standing: 12, body: -6, aptitudePoints: { cunning: 10 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },

  // ===== 이단심문소 2선 =====
  {
    id: "ch_inq_radical_relic",
    title: "봉인된 악마 서고와 급진파의 유혹",
    archetypes: ["inquisition"],
    minAge: 20,
    maxAge: 70,
    source: "Dan Abnett: Malleus / Dark Heresy",
    beats: [
      {
        beatIndex: 0,
        title: "독으로 독을 칠 것인가",
        text: "행성 전체를 삼킬 카오스 의식의 좌표를 알아낼 유일한 단서가 압수된 금지 서고에 잠들어 있다. 정통파는 즉각 소각을 외치고, 시간은 사흘뿐이다.",
        choices: [
          {
            id: "inq_use_forbidden",
            label: "황제께 용서를 빌며 금서를 열어 의식 좌표를 강제로 추출한다",
            costSummary: "워프 오염 점화 +22, 신앙 +8, 입지 +20, 지략 상승",
            mode: "tradeoff",
            discountedByAspectId: "asp_radical_dossier",
            outcomeText: "이단 의식을 시작 직전에 분쇄하고 수억 명을 구했지만, 너의 그림자 속에 워프의 냉기가 깃들었다.",
            delta: { corruption: 22, faith: 8, standing: 20, aptitudePoints: { cunning: 12 }, nextBeatIndex: 1 },
            discountedText: "급진파 비밀 수첩의 봉인 술식으로 부작용을 줄이면서도 이단 좌표를 완벽히 뽑아냈다.",
            discountedDelta: { corruption: 16, faith: 10, standing: 24, aptitudePoints: { cunning: 16 }, nextBeatIndex: 1 }
          },
          {
            id: "inq_burn_tome",
            label: "금서를 불태우고 발품과 고문 심문으로 정석 추적을 감행한다",
            costSummary: "육신 -10, 입지 -8, 신앙 +14",
            mode: "tradeoff",
            outcomeText: "영혼의 순결은 지켰으나 한 구역이 잿더미가 된 뒤에야 배후를 잡을 수 있었다.",
            delta: { body: -10, standing: -8, faith: 14, nextBeatIndex: "end" }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "정통파 감찰관의 심문",
        text: "동료 이단심문관이 네가 금서에 손을 댄 흔적을 눈치챘다. 이 자리에서 논리로 압도하거나 정치적 거래를 걸어야 한다.",
        choices: [
          {
            id: "inq_gamble_defend",
            label: "수억 명을 구한 전과를 들이밀며 정면으로 정당성을 논증한다",
            costSummary: "극한 판정 권위, 성공 시 권한·감시선 +22 및 승급 / 실패 시 감시 추락",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 55,
            outcomeText: "심문 회의장은 침묵 끝에 너의 결단을 제국의 필요악으로 승인했다.",
            delta: { standing: 22, promoteRank: true, aptitudePoints: { authority: 12 }, nextBeatIndex: "end" },
            failText: "정통파의 공식 경고장이 기록에 박히며 감시선이 크게 깎였다.",
            failDelta: { standing: -18, nextBeatIndex: "end" }
          },
          {
            id: "inq_offer_evidence",
            label: "이단 귀족의 자금 장부를 감찰관의 공적으로 넘겨 입을 막는다",
            costSummary: "입지 -8, 지략 단련, 안전 종결",
            mode: "tradeoff",
            outcomeText: "공적 일부를 양보한 대신 봉인 서고 건은 조용히 덮였다.",
            delta: { standing: -8, aptitudePoints: { cunning: 10 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_inq_noble_conspiracy",
    title: "상층 첨탑의 이단 연회",
    archetypes: ["inquisition"],
    minAge: 24,
    maxAge: 75,
    preferredBondRelations: ["family", "comrade", "cohort"],
    source: "Dark Heresy: Ordo Hereticus",
    beats: [
      {
        beatIndex: 0,
        title: "로제트의 선고",
        text: "행성 총독의 방계 가문이 이단 결사와 내통한 증거를 잡았다. 그러나 그 가문은 네 결속 인연 {bond}의 생계를 쥐고 있다.",
        choices: [
          {
            id: "inq_purge_house",
            label: "로제트를 들어 올려 가문 전체에 즉각 숙청을 선포한다",
            costSummary: "입지 +20, 신앙 +10, 결속 신뢰 크게 하락",
            mode: "tradeoff",
            outcomeText: "불길이 첨탑을 삼키고 이단의 뿌리가 뽑혔다. {bond:은/는} 폐허 앞에서 고개를 돌렸다.",
            delta: { standing: 20, faith: 10, bondTrustDelta: -18, nextBeatIndex: "end" }
          },
          {
            id: "inq_surgical_strike",
            label: "주동자 셋만 암살로 제거하고 가문 하층 인원은 살려 둔다",
            costSummary: "육신 -8, 입지 +8, 결속 신뢰 +12, 지략 단련",
            mode: "tradeoff",
            outcomeText: "위험한 야간 침투를 직접 치러 낸 끝에 최소한의 피로 음모를 끊어 냈다.",
            delta: { body: -8, standing: 8, bondTrustDelta: 12, aptitudePoints: { cunning: 10 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },

  // ===== 아스타르테스 2선 =====
  {
    id: "ch_astartes_trial_blood",
    title: "유전종자 시련과 검은 갑각",
    archetypes: ["astartes"],
    minAge: 14,
    maxAge: 22,
    preferredBondRelations: ["cohort"],
    source: "Codex: Space Marines",
    beats: [
      {
        beatIndex: 0,
        title: "인간을 벗어나는 밤",
        text: "아포세카리의 수술대 위에서 검은 갑각 이식이 시작되었다. 열 명 중 여덟이 쓰러지는 고통 속에서 동기 후보생 {bond:이/가} 옆 침대에서 비명을 지른다.",
        choices: [
          {
            id: "astartes_gamble_endure",
            label: "마취 없이 의지로 거부 반응을 억누르며 시련을 돌파한다",
            costSummary: "극한 판정 무력, 성공 시 챕터 명예 +24 및 배틀 브라더 승급 / 실패 시 영구 상흔",
            mode: "gamble",
            aptitude: "might",
            baseChance: 64,
            outcomeText: "두 개의 심장이 굉음처럼 맞물려 뛰기 시작했다. 너는 마침내 필멸의 껍질을 벗었다.",
            delta: { standing: 24, promoteRank: true, aptitudePoints: { might: 14 }, nextBeatIndex: "end" },
            failText: "신경계에 깊은 거부 반응 흉터가 남았으나, 끈질긴 집념으로 목숨과 갑각은 지켜 냈다.",
            failDelta: {
              body: -18,
              standing: 8,
              addAspect: {
                id: "scar_black_carapace_ache",
                label: "영구 상흔: 갑각 신경통",
                kind: "scar",
                effectSummary: "이식 부위의 만성 통증, 극한 상황에서 의지 각성",
                permanent: true
              },
              nextBeatIndex: "end"
            }
          },
          {
            id: "astartes_chant_oath",
            label: "챕터 서약문을 읊으며 {bond:와/과} 호흡을 맞춰 천천히 버텨 낸다",
            costSummary: "육신 -10, 신앙 +10, 결속 신뢰 +16",
            mode: "tradeoff",
            outcomeText: "두 후보생의 서약이 수술실에 울려 퍼졌고, 날이 밝았을 때 둘 다 숨을 붙이고 있었다.",
            delta: { body: -10, faith: 10, bondTrustDelta: 16, standing: 12, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_astartes_space_hulk",
    title: "세기를 건넌 표류 스페이스 헐크",
    archetypes: ["astartes"],
    minAge: 35,
    maxAge: 450,
    source: "Lexicanum: Space Hulk / Deathwing",
    beats: [
      {
        beatIndex: 0,
        title: "고대 함선 잔해의 선택",
        text: "수천 년을 표류한 스페이스 헐크 내부에서 잃어버린 챕터의 유전종자 보관함과 외계 진스틸러 무리가 동시에 포착되었다. 격벽 붕괴까지 3분뿐이다.",
        choices: [
          {
            id: "hulk_gamble_recover",
            label: "선봉에 서서 진스틸러 무리를 베고 유전종자를 직접 회수한다",
            costSummary: "극한 판정 무력, 성공 시 챕터 명예 +28 및 승급 / 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 60,
            outcomeText: "체인소드가 산성 혈액으로 뒤덮이는 사투 끝에 선배 전사들의 유전종자를 온전히 품에 안고 탈출했다.",
            delta: { standing: 28, promoteRank: true, aptitudePoints: { might: 14 }, nextBeatIndex: "end" },
            failText: "유전종자는 건졌으나 격벽 붕괴 파편에 중상을 입어 긴 치유 동면에 들어야 했다.",
            failDelta: { body: -24, standing: 10, nextBeatIndex: "end" }
          },
          {
            id: "hulk_seal_purge",
            label: "분대원 손실을 막기 위해 구획을 봉쇄하고 멜타 폭약으로 정화한다",
            costSummary: "입지 +10, 결속 보호 및 신뢰 +12, 육신 -6",
            mode: "tradeoff",
            outcomeText: "유물은 불길 속에 남겼지만 형제 전사 전원 생환이라는 냉철한 승리를 택했다.",
            delta: { standing: 10, bondTrustDelta: 12, body: -6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  }
];
