// 일상 연대기 — v3.0 Phase 2 그림다크 전용 냉혹한 마모 · 상흔 · 전역 · 청산 여진 (13건)
export default [
  {
    id: "ch_v3_gd_01",
    badge: "제도적 마모",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 16,
      maxSocialTier: "common",
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg", "feral"],
      excludeRealms: ["heretic", "cloistered"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"],
      sceneNeeds: { minUrban: "settlement" }
    },
    text: "어제까지 맞은편 교대석에 앉아 있던 이름 모를 인원이 작업 명부에서 분필 한 줄로 지워졌다. 자리가 식기도 전에 새 일련번호가 덮어씌워졌고, 아무도 그 빈칸이 누구였는지 묻지 않았다.",
    effect: { wounds: -1, stats: { WP: 1 } },
    source: "Warhammer 40,000 Core Rulebook / Lexicanum: Imperium of Man"
  },
  {
    id: "ch_v3_gd_02",
    badge: "배급표 삭감",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 14,
      maxSocialTier: "common",
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg", "feral", "death"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic", "cloistered"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince", "noble", "wealthy", "terra_elite"],
      sceneNeeds: { minUrban: "settlement" }
    },
    text: "회색빛 등불 아래 길게 늘어진 배급 대기줄에서 새 삭감 도장이 찍힌 배급표를 받아 들었다. 묽은 재생 곡분 죽 한 국자를 말없이 삼켰다. 투덜거리는 기색만 보여도 순찰대의 곤봉이 먼저 날아들기 때문이다.",
    effect: { wounds: -2 },
    source: "Lexicanum: Corpse-Starch / Dark Heresy Core Rulebook"
  },
  {
    id: "ch_v3_gd_03",
    badge: "누락된 전사자",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 16,
      anyTags: ["campaign_active", "campaign_veteran"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"]
    },
    text: "성계 공보에는 방어선의 경미한 소모만으로 전선을 유지했다는 짤막한 승전 문구가 실렸다. 진흙과 포연 속에 통째로 삼켜진 중대의 이름은 추모판 대신 수송 손실 각주 한 줄로 조용히 파묻혔다.",
    effect: { faith: -1, stats: { WP: 1 } },
    source: "Lexicanum: Astra Militarum / Imperial Armour: The Siege of Vraks"
  },
  {
    id: "ch_v3_gd_04",
    badge: "채무 추심",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      maxSocialTier: "common",
      anyRealms: ["civilian"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg", "feral", "death"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince", "arbites"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true }
    },
    text: "복도 끝 어둠 속에서 밀린 채무 장부를 든 추심원 둘이 말없이 앞을 가로막았다. 한 푼을 털어 넣어도 연체 이자가 먼저 불어났고, 평생 갚아도 끝나지 않을 족쇄만 더욱 무겁게 감겨 왔다.",
    effect: { wounds: -2 },
    source: "Dark Heresy: The Inquisitor's Handbook / Lexicanum: Hive World"
  },
  {
    id: "ch_v3_gd_05",
    badge: "아르비테스 감사",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      maxSocialTier: "elite",
      anyRealms: ["civilian"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg", "feral", "death"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes",
        "custodes",
        "grey_knight",
        "daemon_prince",
        "arbites",
        "inquisitor",
        "lord_inquisitor",
        "high_lord_terra",
        "planetary_governor",
        "sector_lord"
      ],
      sceneNeeds: { minUrban: "settlement" }
    },
    text: "아뎁투스 아르비테스 감사관의 투구 바이저 너머 시선에는 노여움도 동정도 없었다. 십일조 명부의 사소한 오기를 짚어 내는 동안 구역 서기들은 숨조차 고르지 못한 채 렉스 임페리알리스의 연대책임을 떠올렸다.",
    source: "Lexicanum: Adeptus Arbites / Codex: Imperial Agents"
  },
  {
    id: "ch_v3_gd_06",
    badge: "참호 지하의 환상통",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 16,
      anyTags: ["scar_phantom_pain"],
      excludeHabitats: ["void"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"]
    },
    text: "축축한 지하 참호 대피소의 찬 바닥에서 깨어날 때마다 이미 잃어버린 부위에서 쇠못으로 찌르는 듯한 환상통이 치밀었다. 벽면을 타고 번지는 냉기 속에서 허공을 헛짚은 채 새벽 교대 종이 울리기만을 견뎠다.",
    effect: { wounds: -2 },
    source: "Lexicanum: Augmetic / Dan Abnett, Gaunt's Ghosts"
  },
  {
    id: "ch_v3_gd_07",
    badge: "아물지 않은 낙인",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 16,
      anyTags: ["scar_burn_brand"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"],
      sceneNeeds: { minUrban: "hive" }
    },
    text: "하이브 통로의 호박빛 등불 아래에서 오래된 화상 낙인이 눅눅한 공기를 머금고 다시 당겨 왔다. 소매 끝을 내리기 전에 스쳐 간 행인들이 조용히 시선을 거두며 거리를 벌렸다.",
    effect: { wounds: -1, faith: -1 },
    source: "Lexicanum: Hive / Dark Heresy Core Rulebook"
  },
  {
    id: "ch_v3_gd_08",
    badge: "행정 착오 통지",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      maxSocialTier: "common",
      anyRealms: ["civilian"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg", "feral", "death"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince", "administratum"],
      sceneNeeds: { minUrban: "settlement" }
    },
    text: "수십 년 전 폐지된 분과의 인장만 찍힌 익명의 아드미니스트라툼 오류 통지서가 누런 양피지로 날아왔다. 배급 등급이 말소된 까닭을 따지려면 이의 신청서를 열두 번 다시 제출해야 했고, 기다리는 동안 굶는 쪽이 더 빨랐다.",
    source: "Lexicanum: Adeptus Administratum / Warhammer 40,000 Core Rulebook"
  },
  {
    id: "ch_v3_gd_09",
    badge: "전우의 빈 자리",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 16,
      anyTags: ["militarum", "campaign_active", "campaign_veteran"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"]
    },
    text: "새로 지급된 라스건 개머리판에 전사한 전우의 이름이 긁힌 자국 그대로 남아 있었다. 채 한 달을 버티지 못할 앳된 보충병들이 막사를 채울 때마다, 먼저 간 이들의 얼굴과 씁쓸한 농담만 귓가에 무겁게 가라앉았다.",
    effect: { faith: 1, stats: { WP: 1 } },
    source: "Dan Abnett, Gaunt's Ghosts / Lexicanum: Astra Militarum"
  },
  {
    id: "ch_v3_gd_10",
    badge: "유예된 청산",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      anyTags: ["reckoning_ruined", "reckoning_survivor"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"]
    },
    text: "청산의 수레바퀴에서 목숨을 건졌다는 사실은 안도감이 아니라 집행 유예처럼 다가왔다. 복도 밖에서 낯선 발소리가 멈출 때마다 아직 붉은 잉크로 남은 장부의 다음 차례가 자신일지 모른다는 서늘한 공포가 목을 조여 왔다.",
    effect: { faith: -1, stats: { WP: 1 } },
    source: "Dark Heresy Core Rulebook / Lexicanum: Inquisition"
  },
  {
    id: "ch_v3_gd_11",
    badge: "지워지지 않는 상흔",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 16,
      anyTags: ["scar_phantom_pain", "scar_trench_lung", "scar_burn_brand", "scar_blood_feud"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"]
    },
    text: "살점과 이름에 새겨진 영구적인 상흔은 세월이 지나도 아물지 않았다. 새벽마다 묵은 통증이 솟구치거나 등 뒤의 적의를 의식할 때마다, 제국은 살아남은 자에게 온전한 안식을 허락하지 않는다는 이치만 또렷해졌다.",
    effect: { wounds: -2, stats: { WP: 1 } },
    source: "Warhammer 40,000 Core Rulebook / Dark Heresy: Core Rulebook"
  },
  {
    id: "ch_v3_gd_12",
    badge: "가시지 않는 워프 이명",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 16,
      anyTags: ["scar_warp_tinnitus"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "blank",
        "omega_pariah",
        "custodes",
        "grey_knight",
        "living_saint",
        "sister_of_silence",
        "astartes",
        "daemon_prince"
      ]
    },
    text: "정적이 찾아온 뒤에도 고막 안쪽에서 쇠 긁는 듯한 워프의 이명이 끊기지 않았다. 귀를 틀어막고 찬물로 관자놀이를 적셔도 어딘가에서 흘러나오는 기괴한 울림은 기도문 사이사이로 파고들었다.",
    effect: { wounds: -1, faith: -1 },
    source: "Lexicanum: Warp / Dark Heresy: The Radical's Handbook"
  },
  {
    id: "ch_v3_gd_13",
    badge: "천조 분의 일",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      maxSocialTier: "common",
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"]
    },
    text: "은하를 가득 메운 수많은 행성에서 헤아릴 수 없는 인구가 교대 종과 기도문 속에서 태어나고 스러졌다. 천조 분의 일에 불과한 이 생애가 내일 조용히 지워져도 인류제국의 톱니바퀴는 단 한 치의 오차도 없이 돌아간다는 냉혹한 깨달음이 가슴을 눌렀다.",
    source: "Warhammer 40,000 Core Rulebook / Lexicanum: Imperium of Man"
  }
];
