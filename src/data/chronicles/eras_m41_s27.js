// 일상 연대기 — Stage 27 C-3 Pack 1: M41 초중반 시대 분위기 및 그림다크 일상 (139~945.M41, 13종)
// 대균열(999.M41) 이전 시대 전용 — 그림다크 2종(priority: 2, 비치사 마모) + 시대 풍미 11종(priority: 3)
export default [
  {
    id: "ch_s27_era_01",
    badge: "전시 십일조의 기근",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 14,
      maxYear: 430,
      greatRift: false,
      maxSocialTier: "common",
      sceneNeeds: { minUrban: "settlement" },
      excludeWorldTags: ["feral"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["cloistered", "heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeHabitats: ["void"],
      or: [
        { minYear: 139, maxYear: 153 },
        { minYear: 392, maxYear: 430 }
      ]
    },
    text: "대규모 원정 함대와 성전 유지비를 충당하려는 전시 십일조 징수가 겹치며 구역 곡물 창고가 바닥을 드러냈다. 묽은 영양죽으로 연명하는 동안 머나먼 승전보보다 당장의 굶주림이 뼈에 사무쳤다.",
    effect: { wounds: -2, faith: -1, stats: { WP: 1 } },
    source: "Lexicanum: Gothic War / Macharian Crusade Tithes (M41)"
  },
  {
    id: "ch_s27_era_02",
    badge: "침묵의 검열망",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 14,
      minYear: 445,
      maxYear: 560,
      greatRift: false,
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "living_saint", "inquisitor", "lord_inquisitor", "high_lord_terra", "warmaster"]
    },
    text: "제1차 아마겟돈 전역 이후 성계 통신망에 짙은 검열의 그림자가 깔렸다. 지나간 전쟁의 이름을 무심코 꺼냈던 동료가 밤사이 자취를 감춘 뒤로, 모두가 눈빛만 스쳐도 입을 굳게 다물었다.",
    effect: { wounds: -2, stats: { WP: 1, Fel: -1 } },
    source: "Lexicanum: Months of Shame / The Emperor's Gift (445~560.M41)"
  },
  {
    id: "ch_s27_era_03",
    badge: "포트 모 비상 등화",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 139,
      maxYear: 151,
      greatRift: false,
      excludeWorldTags: ["feral"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "daemon_prince"]
    },
    text: "고딕 섹터 항로의 워프 난기류와 카오스 약탈선 경보가 잦아지며, 포트 모 조선소로 향하는 호송 함대들의 비상 등화가 성계 궤도를 길게 수놓았다.",
    effect: { stats: { BS: 1 } },
    source: "Lexicanum: Port Maw / Battlefleet Gothic Rulebook (139~151.M41)"
  },
  {
    id: "ch_s27_era_04",
    badge: "표류 전함의 기억",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 152,
      maxYear: 237,
      greatRift: false,
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "daemon_prince"],
      or: [{ anyHabitats: ["void"] }, { sceneNeeds: { minUrban: "settlement" } }]
    },
    text: "고딕 전쟁의 포화가 멎은 뒤에도 부서진 순양함 잔해가 종종 예인되어 왔고, 항구 인양꾼들 사이에서는 사라진 블랙스톤 요새에 관한 나지막한 소문이 끊이지 않았다.",
    effect: { stats: { Int: 1 } },
    source: "Lexicanum: Gothic War / Blackstone Fortresses (152~237.M41)"
  },
  {
    id: "ch_s27_era_05",
    badge: "콜룸누스 병참 긴급령",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 260,
      maxYear: 264,
      greatRift: false,
      excludeWorldTags: ["feral"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "daemon_prince"]
    },
    text: "콜룸누스 방면에서 오크 '위어드와아아!' 공방전이 격화되면서, 인근 포지 월드와 보급 항구마다 예비 탄약과 기갑 부품 생산량이 쉴 새 없이 끌어올려졌다.",
    effect: { stats: { T: 1 } },
    source: "Lexicanum: Battle for Columnus / Clan Raukaan (260~264.M41)"
  },
  {
    id: "ch_s27_era_06",
    badge: "봉인 전령선의 통과",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 305,
      maxYear: 399,
      greatRift: false,
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "inquisitor", "lord_inquisitor", "high_lord_terra", "heretic", "daemon_prince"],
      or: [{ anyHabitats: ["void"] }, { sceneNeeds: { minUrban: "settlement" } }]
    },
    text: "오르도 말레우스와 오르도 제노스의 검은 인장을 단 쾌속 전령선이 항로를 가로지를 때마다, 통관 검사가 평소보다 몇 배는 삼엄해지며 팽팽한 긴장이 감돌았다.",
    effect: { stats: { WP: 1 } },
    source: "Lexicanum: Ordo Malleus / Eisenhorn Era (305~399.M41)"
  },
  {
    id: "ch_s27_era_07",
    badge: "지워진 항해 기록",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 447,
      maxYear: 520,
      greatRift: false,
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "daemon_prince"],
      or: [{ anyHabitats: ["void"] }, { sceneNeeds: { minUrban: "settlement" } }]
    },
    text: "아마겟돈 방면 항로 장부의 수십 쪽이 먹물로 덧칠되어 있다는 사실이 항구 서기들 사이에 회자되었다. 스페이스 울프와 이단심문소의 옛 대치를 입에 올리는 이는 아무도 없었다.",
    effect: { stats: { Int: 1, WP: 1 } },
    source: "Lexicanum: Months of Shame / The Emperor's Gift (447~520.M41)"
  },
  {
    id: "ch_s27_era_08",
    badge: "서부 항로의 재건",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 521,
      maxYear: 599,
      greatRift: false,
      sceneNeeds: { minUrban: "settlement" },
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "daemon_prince"]
    },
    text: "지난 세기 마카리우스 내전의 혼란이 잦아들며 세그멘툼 파시피쿠스의 십일조 항로가 서서히 복구되었고, 아드미니스트라툼 서기들이 오래된 성계 지도를 새로 고쳐 적었다.",
    effect: { stats: { Int: 1, Inf: 1 } },
    source: "Lexicanum: Macharian Heresy / Segmentum Pacificus (521~599.M41)"
  },
  {
    id: "ch_s27_era_09",
    badge: "다모클레스 만의 풍문",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 680,
      maxYear: 741,
      greatRift: false,
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "daemon_prince"],
      or: [{ anyHabitats: ["void"] }, { sceneNeeds: { minUrban: "settlement" } }]
    },
    text: "동부 변경 다모클레스 만 너머에서 낯선 외계 세력이 교역과 '대의'를 내세워 변경 행성들을 회유하고 있다는 풍문이 원거리 화물선 선원들 사이에 조용히 퍼져 나갔다.",
    effect: { stats: { Int: 1 } },
    source: "Lexicanum: Damocles Gulf / Tau Empire Expansion (680~741.M41)"
  },
  {
    id: "ch_s27_era_10",
    badge: "마크라그의 종소리",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 745,
      maxYear: 754,
      greatRift: false,
      sceneNeeds: { minUrban: "settlement" },
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "daemon_prince"]
    },
    text: "하이브 함대 베헤모스를 꺾고 산화한 울트라마린 제1중대를 기리는 엄숙한 조종이 울리는 가운데, 동부 변경에서 입항하는 모든 수송선에 까다로운 생체 검역령이 시행되었다.",
    effect: { stats: { WP: 1 }, faith: 2 },
    source: "Lexicanum: First Tyrannic War / Battle for Macragge (745~754.M41)"
  },
  {
    id: "ch_s30_era_eisenhorn_early",
    badge: "스카루스 항로의 비밀 문건",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 235,
      maxYear: 304,
      greatRift: false,
      sceneNeeds: { minUrban: "settlement" },
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "chaos_aligned", "daemon_prince"]
    },
    text: "스카루스 섹터 무역로를 오가는 길드 상단들 사이에서, 오르도 제노스 요원들이 고대 외계 석판과 불경한 필사본의 암거래를 쫓아 은밀히 항구 기록 보관소를 뒤지고 있다는 이야기가 돌았다.",
    effect: { stats: { Int: 1, WP: 1 } },
    source: "Lexicanum: Eisenhorn (Novel Series) / Scarus Sector (240.M41)"
  },
  {
    id: "ch_s30_era_mid_m41",
    badge: "서부 변경 십일조 재편",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 600,
      maxYear: 679,
      greatRift: false,
      sceneNeeds: { minUrban: "settlement" },
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "chaos_aligned", "daemon_prince"]
    },
    text: "세그멘툼 옵스쿠러스 외곽의 새 정복 성역들을 제국 행정망에 편입하는 대대적인 십일조 재편 작업이 이어지며, 변경 항만마다 호송 순양함과 측량 서기관들이 분주히 드나들었다.",
    effect: { stats: { Int: 1, Inf: 1 } },
    source: "Lexicanum: Calixis Sector / M41 Imperial History (600~679.M41)"
  },
  {
    id: "ch_s30_era_armageddon2",
    badge: "제2차 아마겟돈 속보",
    priority: 3,
    req: {
      minAge: 14,
      minYear: 941,
      maxYear: 945,
      greatRift: false,
      sceneNeeds: { minUrban: "outpost" },
      excludeWorldTags: ["feral"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "heretic", "chaos_aligned", "daemon_prince"]
    },
    text: "거대한 오크 워보스 가즈쿨 스라카의 붉은 무리가 아마겟돈 하이브 행성을 덮쳤으나 하데스 하이브의 커미사르 야릭이 끝까지 버텨 냈다는 속보가 성계 장병들의 피를 끓어오르게 했다.",
    effect: { stats: { WP: 1 }, faith: 2 },
    source: "Lexicanum: Second War for Armageddon (941.M41)"
  }
];
