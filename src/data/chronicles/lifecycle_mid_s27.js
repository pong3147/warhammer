// 일상 연대기 — Stage 27 중견기(23~45세) 비민간 세력 특화 · 그림다크 중견 마모 팩 (8종)
export default [
  {
    id: "ch_s27_life_01",
    badge: "중견의 마모",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 23,
      maxAge: 45,
      maxCareerTier: 3,
      anyTrees: ["mechanicus", "militarum"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"]
    },
    text: "십여 년 넘게 쉴 틈 없이 굴러온 탓에 낡은 관절과 옛 전상 자리가 교대마다 묵직하게 쑤신다. 제국은 닳아 버린 톱니를 고쳐 줄 여유가 없으니 스스로 버틸 뿐이다.",
    effect: { wounds: -2, stats: { WP: 1 } }
  },
  {
    id: "ch_s27_life_02",
    badge: "중견의 피로",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 23,
      maxAge: 45,
      anyTrees: ["sororitas", "ecclesiarchy", "chaos"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["daemon_prince"]
    },
    text: "끝없이 이어지는 의식과 감시, 피비린내 나는 숙청의 나날 속에서 눈 밑에 짙은 그림자가 내려앉았다. 한때 뜨겁던 사명감마저 이제는 뼈를 갉아먹는 습관처럼 무겁다.",
    effect: { wounds: -2, stats: { WP: 1, Fel: -1 } }
  },
  {
    id: "ch_s27_life_03",
    badge: "중견 기계교도",
    priority: 3,
    req: {
      minAge: 23,
      maxAge: 45,
      anyTrees: ["mechanicus"],
      excludeRealms: ["heretic"]
    },
    text: "오랜 세월 다뤄 온 성소의 코지테이터가 내뿜는 미세한 진동만으로도 냉각 계통의 이상을 단번에 알아차렸다. 교리서 너머로 기계령과 호흡을 맞추는 연륜이 손끝에 쌓여 간다.",
    effect: { stats: { Int: 1, WP: 1 } }
  },
  {
    id: "ch_s27_life_04",
    badge: "중견 성직자",
    priority: 3,
    req: {
      minAge: 23,
      maxAge: 45,
      anyCareers: ["adepta_sororitas", "sororitas_celestian", "canoness", "ecclesiarchy_priest", "ministorum_confessor", "ecclesiarchy_cardinal"],
      excludeRealms: ["heretic"]
    },
    text: "밤늦은 예배당에서 수련생들이 남긴 서툰 기도문과 경비 보고서를 차례로 검수했다. 흔들리는 어린 신앙을 붙들어 주는 일 역시 중견의 무거운 성무다.",
    effect: { stats: { WP: 1, Fel: 1 }, faith: 1 }
  },
  {
    id: "ch_s27_life_05",
    badge: "중견 기사",
    priority: 3,
    req: {
      minAge: 23,
      maxAge: 45,
      anyCareers: ["knight_scion", "knight_freeblade", "knight_high_king"],
      excludeRealms: ["heretic"]
    },
    text: "정비를 마친 나이트 기체의 스론 메카니쿰(기계 옥좌)에 올라 짧게 신경을 맞물리자 선조들의 낮고 묵직한 잔향이 반갑게 울렸다. 이제는 격정보다 냉철한 절제가 강철 거신을 이끈다.",
    effect: { stats: { WP: 1, WS: 1 } }
  },
  {
    id: "ch_s27_life_06",
    badge: "중견 항법사",
    priority: 3,
    req: {
      minAge: 23,
      maxAge: 45,
      anyTrees: ["navis_navigator"],
      excludeRealms: ["heretic"]
    },
    text: "워프 항해를 마친 뒤 격리실 거울 앞에서 제3의 눈을 감싸는 비단 안대를 단정히 매었다. 가문 장로들의 복잡한 눈치를 읽는 솜씨도 항로 판독만큼이나 능숙해졌다.",
    effect: { stats: { Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s27_life_07",
    badge: "백전의 중견",
    priority: 3,
    req: {
      minAge: 23,
      maxAge: 45,
      maxCareerTier: 4,
      or: [
        { anyHomeWorlds: ["krieg"], anyTrees: ["militarum"] },
        { anyWorldTags: ["feral"], anyHomeWorlds: ["fenris", "generic_feral"], anyRealms: ["military", "civilian"], maxSocialTier: "common" },
        { anyWorldTags: ["death"], anyHomeWorlds: ["catachan", "baal", "nocturne"], anyRealms: ["military"] }
      ],
      excludeRealms: ["heretic", "cloistered", "mechanicus"],
      excludeHabitats: ["void"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "daemon_prince",
        "inquisitor", "lord_inquisitor", "assassin", "high_lord_terra", "warmaster",
        "planetary_governor", "sector_lord", "living_saint", "saint_vessel",
        "knight_high_king", "nav_novator"
      ]
    },
    text: "수많은 신참이 흙과 잿더미로 스러지는 사이에도 낡은 무구와 흉터를 끌어안고 또 한 해를 넘겼다. 말보다 먼저 움직이는 생존 본능이 이제 뼛속 깊이 배어 있다.",
    effect: { stats: { T: 1, WP: 1 } }
  },
  {
    id: "ch_s27_life_08",
    badge: "워밴드 중견",
    priority: 3,
    req: {
      minAge: 23,
      maxAge: 45,
      anyTrees: ["chaos"],
      excludeTags: ["daemon_prince"]
    },
    text: "약탈품 분배가 끝난 뒤에도 칼자루에서 손을 떼지 않은 채 부하들의 눈빛을 살폈다. 워밴드에서 중견으로 살아남는 법은 상급자의 빈틈과 하급자의 야심을 동시에 읽는 것이다.",
    effect: { stats: { WS: 1, Inf: 1 } }
  }
];
