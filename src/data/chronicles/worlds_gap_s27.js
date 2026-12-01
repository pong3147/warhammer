// 일상 연대기 — 무명 핵심 행성(하이브·기사·낙원) · 그림다크 2건 · 오펠리아 VII 모성 2건 (Stage 27 C-3 Pack 3 · 8건)
export default [
  // ===== 그림다크 난이도 전용 2건 (priority: 2 · 치명상 금지 · 소소한 마모) =====
  {
    id: "ch_s27_world_01",
    badge: "하이브 질식",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 14,
      anyWorlds: ["generic_hive"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"]
    },
    text: "겹겹이 쌓인 거주구 철골 틈으로 누런 공업 매연이 가라앉아 숨을 쉴 때마다 목구멍이 텁텁하게 잠겼다. 좁은 환승 통로를 메운 수만 명의 인파 속에서 어깨가 짓눌린 채 그저 다음 종소리만 기다렸다.",
    effect: { wounds: -2, stats: { T: 1, WP: 1 } },
    source: "Imperium Maledictum Core / Lexicanum: Hive World"
  },
  {
    id: "ch_s27_world_02",
    badge: "낙원의 이면",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 14,
      anyWorlds: ["generic_paradise"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"]
    },
    text: "눈부신 대리석 정원의 꽃향기 뒤편, 감춰진 하역 통로에서는 낡은 청소 서비터들이 삐걱거리는 관절을 끌며 연회 폐기물을 치우고 있었다. 완벽한 휴양의 미소를 유지하려고 얼마나 많은 영혼이 깎여 나가는지 깨닫자 등골이 서늘해졌다.",
    effect: { wounds: -1, stats: { WP: 1, Int: 1 } },
    source: "Dark Heresy 2e: Core Rulebook / Lexicanum: Paradise World"
  },

  // ===== 행성 고유 일상 연대기 6건 (priority: 3) =====
  {
    id: "ch_s27_world_03",
    badge: "하이브 수직 궤도",
    priority: 3,
    req: {
      minAge: 14,
      anyWorlds: ["generic_hive"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"]
    },
    text: "첨탑 중심부를 관통하는 거대 화물 궤도 열차가 굉음을 내며 머리 위 수 킬로미터 허공을 가로질렀다. 톱니와 증기가 뒤엉킨 철골 도시의 맥박을 귓가로 느끼며 복잡한 구역 지름길을 몸에 익혔다.",
    effect: { stats: { Ag: 1, Int: 1 } },
    source: "Lexicanum: Hive World / Imperium Maledictum Core"
  },
  {
    id: "ch_s27_world_04",
    badge: "기사단 연병장",
    priority: 3,
    req: {
      minAge: 14,
      anyWorlds: ["generic_knight"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"]
    },
    text: "안개 낀 고성 외곽 연병장에서 가문 시종들이 창대를 맞부딪히며 봉건 무예를 겨루는 소리가 종일 울려 퍼졌다. 언덕 위 격납고에서는 사크리스탄들이 거대 보행 병기의 관절에 성유를 바르며 조용히 찬가를 읊었다.",
    effect: { stats: { WS: 1, WP: 1 } },
    source: "Codex: Imperial Knights / Lexicanum: Knight World"
  },
  {
    id: "ch_s27_world_05",
    badge: "변경 봉화탑",
    priority: 3,
    req: {
      minAge: 14,
      anyWorlds: ["generic_knight"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"]
    },
    text: "기사 행성 외곽 산맥의 석조 봉화탑마다 해 질 녘이면 푸른 기름 등불이 차례로 점화되었다. 먼 고원 너머 거대 야수의 포효가 바람에 실려 올 때마다 성벽 수비대가 말없이 뿔피리 끈을 고쳐 쥐었다.",
    effect: { stats: { BS: 1, T: 1 } },
    source: "Codex: Imperial Knights / Kingsblade"
  },
  {
    id: "ch_s27_world_06",
    badge: "낙원 행성 음악당",
    priority: 3,
    req: {
      minAge: 14,
      anyWorlds: ["generic_paradise"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"]
    },
    text: "절벽 위 수정 음악당에서 성역 각지의 망명 귀족들과 상단 사절들이 현악 사중주를 감상하며 은밀히 동맹을 타진했다. 잔잔한 파도 소리에 섞인 짧은 눈짓 한 번이 한 성계의 무역로를 뒤바꾸는 곳이었다.",
    effect: { stats: { Fel: 1, Inf: 1 } },
    source: "Dark Heresy 2e: Core Rulebook / Lexicanum: Paradise World"
  },
  {
    id: "ch_s27_world_07",
    badge: "오펠리아 VII의 종",
    priority: 3,
    req: {
      minAge: 14,
      anyHomeWorlds: ["ophelia7"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["grey_knight", "custodes", "astartes", "assassin"]
    },
    text: "해 질 녘 붉은 노을이 유리창을 물들일 때마다 고향 오펠리아 VII 콘벤트 상크토룸의 장엄한 스테인드글라스와 청동 종소리가 떠올랐다. 성지의 향불 속에서 익힌 경건한 기도문이 오늘도 흐트러진 호흡을 다잡아 주었다.",
    effect: { stats: { WP: 1 }, faith: 2 },
    source: "Lexicanum: Ophelia VII / Convent Sanctorum"
  },
  {
    id: "ch_s27_world_08",
    badge: "시노드 성가의 기억",
    priority: 3,
    req: {
      minAge: 14,
      anyHomeWorlds: ["ophelia7"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["grey_knight", "custodes", "astartes", "assassin"]
    },
    text: "유향 냄새와 붉은 봉랍 인장을 마주할 때면 고향 오펠리아 VII 시노드 미니스트라 회랑에 울리던 수만 명의 성가 합창이 귓가에 되살아났다. 성지 토박이로서 품어 온 절도와 신앙심이 낯선 땅에서도 든든한 버팀목이 되었다.",
    effect: { stats: { Fel: 1, Int: 1 }, faith: 2 },
    source: "Lexicanum: Ophelia VII / Synod Ministra"
  }
];
