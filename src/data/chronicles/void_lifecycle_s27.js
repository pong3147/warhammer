// 일상 연대기 — 공허(성간 함선) 그림다크 마모 2종 · 초점·성향·노년·동반자·일상 6종 (Stage 27 · 8건)
export default [
  // ===== 그림다크 전용 공허 마모 2종 (ch_s27_void_01 ~ 02, priority: 2) =====
  {
    id: "ch_s27_void_01",
    badge: "재활용 공기의 악취",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 14,
      anyHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "heretic", "chaos_aligned", "daemon_prince"]
    },
    text: "장기 워프 항해 끝에 공기 정화탑의 활성탄 필터가 포화되어, 통풍구마다 묵은 땀과 녹슨 구리, 소독 약품이 뒤섞인 텁텁한 악취가 내려앉았다. 습하고 탁한 숨을 들이마시며 당직을 버티는 사이 폐부 깊숙이 묵직한 피로가 쌓여 갔다.",
    effect: { wounds: -2, stats: { T: 1 } },
    source: "Rogue Trader: Into the Storm / Imperium Maledictum Core"
  },
  {
    id: "ch_s27_void_02",
    badge: "포열 장전반의 탈진",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 14,
      anyHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "heretic", "chaos_aligned", "daemon_prince"]
    },
    text: "연속 기동 훈련 동안 육중한 매크로 캐논 포탄을 쇠사슬로 끌어올리던 하층 장전반의 지친 신음이 복스 잡음 너머로 들려왔다. 식을 틈 없는 포열 갑판의 열기와 화약 매연 속에서 소모되는 인간 부품의 무게가 어깨를 짓눌렀다.",
    effect: { wounds: -3, stats: { WP: 1 } },
    source: "Battlefleet Gothic Rulebook / Lexicanum: Voidship Crew"
  },

  // ===== 공허 초점 · 성향 · 원로 · 동반자 · 일상 연대기 6종 (ch_s27_void_03 ~ 08) =====
  {
    id: "ch_s27_void_03",
    badge: "격벽 비상 수칙",
    priority: 3,
    req: {
      minAge: 14,
      anyHabitats: ["void"],
      anyFocus: ["survival", "combat"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "living_saint", "dreadnought", "daemon_prince"]
    },
    text: "인공 중력판 출력이 낮아진 외곽 포열 회랑에서 비상 방폭문 폐쇄 절차와 호흡기 착용 동작을 되풀이해 익혔다. 성간 함선에서 반 박자 늦은 대응은 곧 진공으로 빨려 나가는 죽음을 뜻하기에, 몸이 먼저 움직일 때까지 훈련을 멈추지 않았다.",
    effect: { stats: { T: 1, Ag: 1 } },
    source: "Kill Team: Into the Dark / Battlefleet Gothic Rulebook"
  },
  {
    id: "ch_s27_void_04",
    badge: "아스트로노미칸 성도",
    priority: 3,
    req: {
      minAge: 14,
      anyHabitats: ["void"],
      anyFocus: ["lore", "faith"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["imperial_nihilus", "heretic", "chaos_aligned", "dreadnought", "daemon_prince"]
    },
    text: "함선 성소 옆 항해 성도실에서 낡은 황동 성반과 워프 조류 기록을 대조하며 잠시 고개를 숙였다. 수만 광년 너머 테라에서 비추는 아스트로노미칸의 가느다란 등불이 칠흑 같은 성간 항로를 붙들어 준다는 사실에 경외가 스몄다.",
    effect: { stats: { Int: 1, WP: 1 }, faith: 1 },
    source: "Lexicanum: Astronomican / Rogue Trader: Core Rulebook"
  },
  {
    id: "ch_s27_void_05",
    badge: "갑판의 온정",
    priority: 3,
    alignBias: "humane",
    req: {
      minAge: 16,
      anyHabitats: ["void"],
      minAlign: { humane: 15 },
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "heretic", "chaos_aligned", "daemon_prince"]
    },
    text: "야간 교대 종이 울린 뒤 열기 가득한 하층 기관 갑판에 들러 지친 정비조에게 여분의 따뜻한 리카프와 정화수 필터를 건넸다. 차가운 강철 격벽 사이에서도 이름 없는 숨결들을 챙기는 온정이 조용히 번져 나갔다.",
    effect: { stats: { Fel: 1 }, align: { humane: 1 } },
    source: "Rogue Trader: Into the Storm / Imperium Maledictum Core"
  },
  {
    id: "ch_s27_void_06",
    badge: "공허의 노장",
    priority: 3,
    req: {
      minAge: 50,
      anyHabitats: ["void"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "daemon_prince"]
    },
    text: "어느덧 쉰 해를 넘긴 나이에도 성간 함선의 강철 격벽 사이를 지키며, 이제는 오스펙스 계기판을 보지 않고도 발밑 떨림과 환기음만으로 선체의 피로를 읽어 낸다. 젊은 승무원들이 지나갈 때마다 고개를 숙여 예를 표하는 시선 속에서 원로의 항해가 조용히 무르익었다.",
    effect: { stats: { WP: 1, Int: 1, Inf: 1 } },
    source: "Dark Heresy 2e: Core Rulebook (Voidborn)"
  },
  {
    id: "ch_s27_void_07",
    badge: "공허 동반자의 기억",
    priority: 3,
    alignBias: "humane",
    req: {
      minAge: 16,
      anyHabitats: ["void"],
      allTags: ["bond_void_companion"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "heretic", "chaos_aligned", "daemon_prince"]
    },
    text: "겔러 필드 경보가 멎은 야간 주기, 예전에 등을 맞대고 위기를 넘겼던 함선 동반자와 나누어 마셨던 씁쓸한 리카프 향과 격벽 타전 암호가 문득 떠올랐다. 끝없는 암흑을 건너는 철제 선체 안에서도 서로의 이름을 기억해 주는 이가 있다는 사실이 버팀목이 되었다.",
    effect: { stats: { WP: 1, Fel: 1 }, align: { humane: 1 } },
    source: "Rogue Trader: Core Rulebook / Battlefleet Gothic"
  },
  {
    id: "ch_s27_void_08",
    badge: "인공 중력과 교대 주기",
    priority: 2,
    req: {
      minAge: 14,
      anyHabitats: ["void"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "daemon_prince"]
    },
    text: "주기 종소리가 길게 울리며 상부 회랑의 루멘 조명이 야간 황색으로 바뀌는 사이, 강철 방폭문이 차례로 잠기는 둔탁한 진동이 발밑을 스쳤다. 성간 항해의 시간은 오직 원자로 출력과 공기 정화 주기, 그리고 교대 일지의 눈금으로만 묵묵히 흘러갔다.",
    effect: { stats: { WP: 1 } },
    source: "Battlefleet Gothic Rulebook / Lexicanum: Voidship"
  }
];
