// 일상 연대기 — Stage 29-C Track 4: 고유 인명 인연(6종) · 청년 전선 및 가혹 행성 생존(4종) · 그림다크 전용 마모(4종)
export default [
  // === Part 1: 고유 인명 인연 체감 연대기 (6종, priority: 3) ===
  {
    id: "ch_s29_bond_01",
    badge: "전우의 온기",
    priority: 3,
    alignBias: "humane",
    req: {
      minAge: 16,
      maxAge: 75,
      maxCareerTier: 4,
      allTags: ["bond_comrade"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought", "assassin",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "교대 후 좁은 휴게 구역에서 전우 {bond_comrade:와/과} 아껴 둔 보급품과 식량을 조용히 나눠 가졌다. 말없이 건넨 작은 호의가 고된 일상을 버틸 온기가 되었다.",
    effect: { wounds: 2, stats: { WP: 1, Fel: 1 }, align: { humane: 1 } }
  },
  {
    id: "ch_s29_bond_02",
    badge: "스승의 문답",
    priority: 3,
    req: {
      minAge: 16,
      maxAge: 75,
      maxCareerTier: 4,
      allTags: ["bond_mentor"],
      excludeRealms: ["mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "ogryn", "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "mechanicus", "assassin",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "일과가 끝난 뒤 스승 {bond_mentor:와/과} 마주 앉아 따뜻한 리카프를 나누며 최근 현장에서 겪은 실수를 하나씩 복기했다. 에둘러 말하지 않는 따끔한 지적 덕분에 흐릿했던 해법이 또렷해졌다.",
    effect: { stats: { Int: 1, WP: 1 } }
  },
  {
    id: "ch_s29_bond_03",
    badge: "배우자의 안부",
    priority: 3,
    alignBias: "humane",
    req: {
      minAge: 20,
      maxAge: 85,
      allTags: ["bond_family"],
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord",
        "sororitas", "mechanicus", "assassin", "navigator"
      ]
    },
    text: "문을 나서기 전, 배우자 {bond_family:이/가} 손수 챙겨 준 작은 아퀼라 부적과 식사 꾸러미를 품에 넣었다. 무사히 돌아오라는 짧은 안부가 거친 하루를 견디게 해 주는 버팀목이 되었다.",
    effect: { wounds: 2, stats: { WP: 1, Fel: 1 }, align: { humane: 1 } }
  },
  {
    id: "ch_s29_bond_04",
    badge: "자녀의 물음",
    priority: 3,
    alignBias: "humane",
    req: {
      minAge: 26,
      maxAge: 52,
      allTags: ["bond_heir"],
      minTagAge: { bond_heir: 6 },
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord",
        "sororitas", "mechanicus", "assassin", "navigator"
      ]
    },
    text: "촛불이 타오르는 저녁, 어느새 훌쩍 자란 자녀 {bond_heir:이/가} 오래된 삽화책을 펼치며 제국의 역사와 머나먼 성계 이야기를 물었다. 호기심 어린 눈빛 앞에서 다음 세대에게 물려줄 기억의 무게를 실감했다.",
    effect: { stats: { Int: 1, Fel: 1 }, faith: 1, align: { humane: 1 } }
  },
  {
    id: "ch_s29_bond_05",
    badge: "전투 형제의 대련",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["bond_battle_brother"],
      anyTags: ["battle_brother", "grey_knight"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: [
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord",
        "daemon_prince", "dreadnought", "custodes", "living_saint"
      ]
    },
    text: "챕터 훈련장에서 {bond_battle_brother:와/과} 실전에 가까운 대련으로 호흡을 맞춘 뒤, 나란히 예배당에 무릎을 꿇고 짧은 침묵 기도를 올렸다. 격렬한 격돌 끝에 남은 묵직한 신뢰가 다음 전장을 지탱하는 방패가 되었다.",
    effect: { stats: { WS: 1, T: 1 }, faith: 1 }
  },
  {
    id: "ch_s29_bond_06",
    badge: "숙명의 대립",
    priority: 3,
    req: {
      minAge: 16,
      maxAge: 75,
      maxCareerTier: 4,
      allTags: ["bond_rival"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "ogryn", "astartes", "custodes", "grey_knight", "dreadnought", "assassin",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "업무 배정 회의가 끝난 복도에서 정적 {bond_rival:와/과} 마주쳐 인력과 성과를 두고 날 선 신경전을 벌였다. 한 치도 물러서지 않겠다는 오기가 식어 가던 투지에 다시 불을 지폈다.",
    effect: { stats: { WP: 1, Inf: 1 } }
  },

  // === Part 2: 청년 전선 · 크리그 · 가혹 행성 생존 연대기 (4종, priority: 3) ===
  {
    id: "ch_s29_youth_01",
    badge: "크리그의 참호",
    priority: 3,
    alignBias: "dogmatic",
    req: {
      minAge: 14,
      maxAge: 35,
      anyHomeWorlds: ["krieg"],
      anyCareers: ["astra_militarum", "militarum_sergeant", "pdf_trooper"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "질퍽한 진흙 참호 벽에 몸을 기댄 채 막힌 방독면 필터를 새것으로 갈아 끼우고 야전 삽날의 흙을 긁어냈다. 이름 대신 부여받은 번호가 다 닳을 때까지 참호를 지킬 뿐이다.",
    effect: { stats: { T: 1, WP: 1 }, align: { dogmatic: 1 } }
  },
  {
    id: "ch_s29_youth_02",
    badge: "전선의 밤",
    priority: 3,
    req: {
      minAge: 16,
      maxAge: 38,
      anyHabitats: ["frontline"],
      excludeTrees: ["imperial_knight"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["mechanicus", "heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "mechanicus"
      ]
    },
    text: "야전 의무소 천막 너머로 멀리 포성이 울릴 때마다 목에 걸린 낡은 금속 인식표를 손끝으로 확인했다. 아직 숨이 붙어 있다는 감각을 되새기며 다음 출격 명령을 기다렸다.",
    effect: { stats: { WP: 1, T: 1 } }
  },
  {
    id: "ch_s29_youth_03",
    badge: "가혹한 생존",
    priority: 3,
    req: {
      minAge: 14,
      maxAge: 38,
      maxSocialTier: "common",
      anyWorldTags: ["death", "radiation", "underhive"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "독기와 야수의 위협, 거친 풍토가 가시지 않는 척박한 터전에서 날 선 경계로 하루를 또 버텨 냈다. 젊은 몸에 쌓인 흉터와 굳은살이 이곳에서 살아남는 유일한 증명이었다.",
    effect: { stats: { T: 1, Ag: 1 } }
  },
  {
    id: "ch_s29_youth_04",
    badge: "사선의 흉터",
    priority: 3,
    req: {
      minAge: 16,
      maxAge: 44,
      allTags: ["battle_hardened"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "죽을 고비를 넘겼던 날의 깊은 흉터를 조용히 매만지며 무뎌진 호흡을 가다듬었다. 한 번 사선을 건너 돌아온 몸으로 남은 생을 헛되이 쓰지 않겠다고 다짐했다.",
    effect: { wounds: 1, stats: { WP: 1, T: 1 } }
  },

  // === Part 3: 그림다크 전용 연대기 트랙 (4종, priority: 2, 비치명 wounds >= -3) ===
  {
    id: "ch_s29_grim_01",
    badge: "그림다크 참호",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 14,
      maxAge: 44,
      anyHomeWorlds: ["krieg"],
      or: [{ anyWorlds: ["krieg"] }, { anyHabitats: ["frontline"] }, { anyRealms: ["military"] }],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "그칠 줄 모르는 포격에 무너진 진흙 참호 속에서 축축하게 젖은 방독면 너머로 거친 숨을 들이켰다. 병사들의 일련번호가 하루가 멀다 하고 명부에서 지워지는 소모전이 이어졌다.",
    effect: { wounds: -2, stats: { WP: 1 } }
  },
  {
    id: "ch_s29_grim_02",
    badge: "그림다크 의무소",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 16,
      maxAge: 44,
      anyHabitats: ["frontline"],
      excludeTrees: ["imperial_knight"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["mechanicus", "heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "mechanicus"
      ]
    },
    text: "마취제와 깨끗한 붕대가 바닥난 야전 의무소 천막 안을 무거운 신음과 침묵이 짓눌렀다. 식어 가는 부상자들 곁을 지나 붉게 충혈된 눈으로 다시 야간 경계에 섰다.",
    effect: { wounds: -2, stats: { T: 1 } }
  },
  {
    id: "ch_s29_grim_03",
    badge: "그림다크 불면",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      maxAge: 60,
      allTags: ["bond_comrade"],
      anyRealms: ["military"],
      excludeHabitats: ["void"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "복귀 예정 시각이 한참 지나도록 어둠 속 전선에 나간 전우 {bond_comrade:이/가} 돌아오지 않아 뜬눈으로 밤을 지새웠다. 끝내 들려온 익숙한 발소리에 안도하면서도 내일의 이별이 두려웠다.",
    effect: { wounds: -1, stats: { WP: 1 } }
  },
  {
    id: "ch_s29_grim_04",
    badge: "그림다크 유품",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      allTags: ["bond_fallen_comrade"],
      anyRealms: ["military"],
      excludeHabitats: ["void"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince",
        "heretic", "chaos_aligned", "renegade_marine", "chaos_lord"
      ]
    },
    text: "차가운 빗속을 묵묵히 행군하는 동안 품속에 간직한 {bond_fallen_comrade}의 식어 버린 인식표가 가슴을 무겁게 짓눌렀다. 먼저 떠난 이름을 속으로 되뇌며 무뎌진 걸음을 다시 내디뎠다.",
    effect: { wounds: -1, stats: { WP: 1 }, faith: 1 }
  }
];
