// 일상 연대기 — 0세 신생아 전용(12종) · 1~5세 주요 축 보강(16종) · 그림다크 유아·아동기 전용(4종)
export default [
  // ============================================================================
  // 0세 전용 연대기 12종 (크리그 · 보이드본 · 귀족 · 스콜라 · 야만 행성 · 일반 제국 각 2종)
  // ============================================================================
  {
    id: "ch_s26_inf0_krieg_1",
    badge: "크리그 비타-움",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyWorlds: ["krieg"] },
    text: "지하 심층의 비타-움 배양조에서 양수가 빠지자, 무표정한 크리그 배양 의무관과 보육 서비터들이 영아의 심박과 폐활량을 측정한 뒤 발목에 차가운 강철 인식 번호표를 각인했다. 이름도 축복도 없이 제국 병역 대장에 새 번호 하나가 등재되었다.",
    effect: { stats: { T: 1 } },
    source: "Imperial Armour: Siege of Vraks / Lexicanum: Vitae-Womb"
  },
  {
    id: "ch_s26_inf0_krieg_2",
    badge: "크리그 배양 구획",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyWorlds: ["krieg"] },
    text: "멸균 보육 요람 위로 방사능 여과기가 일정한 굉음을 토하며 건조한 공기를 밀어 넣었다. 천장 확성기에서는 500년 내전의 죄과를 씻으라는 속죄 방송이 갓 태어난 개체들의 첫 밤을 빈틈없이 채웠다.",
    effect: { stats: { WP: 1 }, faith: 1 },
    source: "Codex: Astra Militarum / Lexicanum: Death Korps of Krieg"
  },
  {
    id: "ch_s26_inf0_void_1",
    badge: "함선 출생 구획",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyHabitats: ["void"], excludeWorlds: ["krieg"] },
    text: "두꺼운 강철 격벽 너머로 웅장한 플라즈마 기관실의 저주파 진동이 울리는 가운데 성간선 안에서 첫울음을 터뜨렸다. 차가운 순환 공기 장치에서 뿜어지는 금속성 바람이 갓난아기의 피부에 닿았다.",
    effect: { stats: { T: 1 } },
    source: "Rogue Trader Core Rulebook / Lexicanum: Voidborn"
  },
  {
    id: "ch_s26_inf0_void_2",
    badge: "함선 출생 구획",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyHabitats: ["void"], excludeWorlds: ["krieg"] },
    text: "함내 서기관이 선체 구획 번호와 항해 성력, 중력 구역 보정치를 출생 장부에 기록했다. 저중력 선실 천장에 매달린 요람은 함선이 선회할 때마다 미세하게 흔들리며 별들 사이의 탄생을 알렸다.",
    effect: { stats: { Ag: 1 } },
    source: "Imperium Maledictum Core / Lexicanum: Voidborn"
  },
  {
    id: "ch_s26_inf0_noble_1",
    badge: "가문 영아실",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyOriginClasses: ["noble", "high_noble"], excludeHabitats: ["void"], excludeWorlds: ["krieg"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "황금실로 가문 문장을 수놓은 비단 요람에서 전담 유모와 가문 시의의 손길 속에 첫해를 맞았다. 은쟁반에 담긴 정제수와 고급 향유가 갓난아기의 숨결 주위를 감쌌다.",
    effect: { stats: { Fel: 1 } },
    source: "Dark Heresy 2e: Highborn / Imperium Maledictum"
  },
  {
    id: "ch_s26_inf0_noble_2",
    badge: "가문 혈통 등재",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyOriginClasses: ["noble", "high_noble"], excludeHabitats: ["void"], excludeWorlds: ["krieg"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "가문 기록관이 양피지 족보에 새 혈손의 이름을 적고 붉은 밀랍으로 가문 인장을 찍었다. 요람 머리맡에는 선조들의 영광을 기리는 작은 은제 아퀼라 메달이 놓였다.",
    effect: { stats: { Inf: 1 } },
    source: "Rogue Trader Core Rulebook / Dark Heresy 2e"
  },
  {
    id: "ch_s26_inf0_schola_1",
    badge: "스콜라 보육 수도원",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, allTags: ["schola"], excludeWorlds: ["krieg"], excludeHomeWorlds: ["krieg"] },
    text: "전장에서 순직한 제국 공훈자의 유자녀로 분류되어 스콜라 프로제니움 부속 보육 수도원에 위탁되었다. 수녀 교관이 잿빛 담요에 정갈한 원생 번호를 꿰매어 주며 황제의 보호를 선포했다.",
    effect: { faith: 2 },
    source: "Lexicanum: Schola Progenium / Dark Heresy Core"
  },
  {
    id: "ch_s26_inf0_schola_2",
    badge: "스콜라 보육 수도원",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, allTags: ["schola"], excludeWorlds: ["krieg"] },
    text: "높은 석조 아치 회랑 너머에서 울려 퍼지는 상급생들의 황제 성가 합창을 들으며 보육 수도원의 첫해를 보냈다. 흔들림 없는 규율과 향불 냄새가 요람 곁에 고요히 자리 잡았다.",
    effect: { stats: { WP: 1 }, faith: 1 },
    source: "Codex: Militarum Tempestus / Lexicanum: Schola Progenium"
  },
  {
    id: "ch_s26_inf0_feral_1",
    badge: "부족 탄생 의식",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyWorldTags: ["feral"], excludeWorlds: ["krieg"] },
    text: "거친 산짐승의 털가죽에 싸인 채 부족 중앙의 큰 모닥불 앞에서 첫울음을 터뜨렸다. 장로들이 불꽃 위로 뼈 방울을 흔들며 야생의 추위와 짐승의 이빨을 이겨 낼 강인한 숨결을 기원했다.",
    effect: { stats: { T: 1 } },
    source: "Dark Heresy 1e: Feral World / Lexicanum: Feral World"
  },
  {
    id: "ch_s26_inf0_feral_2",
    badge: "부족 주술 축복",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyWorldTags: ["feral"], excludeWorlds: ["krieg"] },
    text: "부족 주술사가 짐승 기름과 약초 즙을 섞어 갓난아기의 손목에 붉은 보호 문양을 그렸다. 밤하늘의 은하수를 가리키며 '황금빛 하늘 전사들의 눈길이 이 아이를 지켜본다'고 주문을 읊었다.",
    effect: { stats: { WP: 1 }, faith: 1 },
    source: "Codex: Space Wolves / Lexicanum: Feral World"
  },
  {
    id: "ch_s26_inf0_std_1",
    badge: "제국 신생아",
    priority: 2,
    once: true,
    req: {
      minAge: 0,
      maxAge: 0,
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeWorlds: ["krieg", "voidborn"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral"],
      excludeOriginClasses: ["noble", "high_noble", "schola"],
      excludeHabitats: ["void"]
    },
    text: "비좁은 시민 거주 구획의 낡은 요람에서 배급 분유와 미지근한 정제수를 받아 마시며 생의 첫 달을 넘겼다. 벽면 한쪽의 소박한 황동 아퀼라 부적이 갓난아기의 잠자리를 지켰다.",
    effect: { stats: { T: 1 } },
    source: "Imperium Maledictum Core / Dark Heresy 1e"
  },
  {
    id: "ch_s26_inf0_std_2",
    badge: "제국 신생아",
    priority: 2,
    once: true,
    req: {
      minAge: 0,
      maxAge: 0,
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true },
      excludeWorlds: ["krieg", "voidborn"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral"],
      excludeOriginClasses: ["noble", "high_noble", "schola"],
      excludeHabitats: ["void"]
    },
    text: "좁은 창가 너머로 먼 교구 성당의 종소리와 제국 행정망의 정시 안내 방송이 번갈아 울렸다. 낡은 천 포대기에 싸인 채 제국의 거대한 톱니바퀴 속에서 생의 첫해를 견뎌 냈다.",
    effect: { stats: { WP: 1 } },
    source: "Imperium Maledictum Core / Warhammer 40k Core Rulebook"
  },
  {
    id: "ch_s30_inf0_death_1",
    badge: "데스 월드 요람",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyWorlds: ["catachan", "baal"], excludeWorlds: ["krieg"], excludeOriginClasses: ["noble", "high_noble", "schola"] },
    text: "가혹한 야영지 방진막 아래 거친 천에 싸여 누운 채, 걸러 낸 정제수 몇 방울로 생의 첫 숨을 고르게 이어 갔다. 사방의 거친 바람과 독기를 견뎌 내는 생존 본능이 첫해부터 몸에 배었다.",
    effect: { stats: { T: 1 } },
    source: "Codex: Astra Militarum / Codex: Blood Angels"
  },
  {
    id: "ch_s30_inf0_death_2",
    badge: "데스 월드 생존 검사",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyWorlds: ["catachan", "baal"], excludeWorlds: ["krieg"], excludeOriginClasses: ["noble", "high_noble", "schola"] },
    text: "부족 연장자와 야영지 의무관이 갓난아기의 숨결과 맥박을 살피며 독기와 방사선 오염에 흔들림이 없는지 확인했다. 이 가혹한 땅에서는 첫해의 숨결조차 치열한 시험이다.",
    effect: { stats: { WP: 1 } },
    source: "Lexicanum: Death World / Baal / Catachan"
  },
  {
    id: "ch_s30_inf0_forge_1",
    badge: "포지 보육 구역",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyWorldTags: ["forge", "mechanicus"], excludeOriginClasses: ["noble", "high_noble", "schola"] },
    text: "붉은 용광로 빛이 새어 드는 포지 월드 하층 보육 구획에서 이진법 점호음과 공기 여과기의 규칙적인 굉음 속에 첫해를 맞았다. 아뎁투스 메카니쿠스 서기관이 생체 식별 부호를 등록하고 돌아갔다.",
    effect: { stats: { Int: 1 } },
    source: "Codex: Adeptus Mechanicus / Lexicanum: Forge World"
  },
  {
    id: "ch_s30_inf0_forge_2",
    badge: "포지 월드 요람",
    priority: 3,
    once: true,
    req: { minAge: 0, maxAge: 0, anyWorldTags: ["forge", "mechanicus"], excludeOriginClasses: ["noble", "high_noble", "schola"] },
    text: "쇳가루와 성유 냄새가 감도는 멸균 요람 위에서 정화 공기를 마시며 첫울음을 터뜨렸다. 기계교 감찰 서보-스컬이 갓난아기의 신체 규격 수치를 조용히 기록해 남겼다.",
    effect: { stats: { T: 1 } },
    source: "Lexicanum: Forge World / Dark Heresy Core"
  },

  // ============================================================================
  // 1~5세 주요 축 보강 16종 (크리그 · 귀족 · 스콜라 · 보이드본 각 +4종)
  // ============================================================================
  {
    id: "ch_s26_inf15_krieg_1",
    badge: "크리그 보육 구획",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyWorlds: ["krieg"] },
    text: "군수 보육관이 캘리퍼스로 두개골과 턱선을 재어 유아용 소형 방독면의 밀폐 치수를 갱신했다. 고무 끈이 볼을 조여 와도 고개를 젓지 않고 정면을 응시하는 자세를 익혔다.",
    effect: { stats: { T: 1 } },
    source: "Imperial Armour: Siege of Vraks / Lexicanum: Death Korps of Krieg"
  },
  {
    id: "ch_s26_inf15_krieg_2",
    badge: "크리그 유아 훈련",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyWorlds: ["krieg"] },
    text: "무딘 나무와 주석으로 만든 소형 모의 야전 삽을 어깨에 메고 지하 복도를 오와 열을 맞춰 행진했다. 걸음걸이가 흐트러진 개체는 보폭 교정 구획으로 즉시 돌려보내졌다.",
    effect: { stats: { WS: 1 } },
    source: "Codex: Astra Militarum / Lexicanum: Krieg"
  },
  {
    id: "ch_s26_inf15_krieg_3",
    badge: "크리그 지하 보육",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyWorlds: ["krieg"] },
    text: "긴 철제 탁자에 말없이 앉아 속죄 기도문을 제창한 뒤에야 미지근한 배급 영양죽에 숟가락을 댔다. 한 방울이라도 흘린 개체는 정화 수건으로 바닥을 닦고 다음 배급까지 대기했다.",
    effect: { stats: { WP: 1 }, faith: 1 },
    source: "Imperial Armour: Siege of Vraks / Lexicanum: Krieg"
  },
  {
    id: "ch_s26_inf15_krieg_4",
    badge: "크리그 비타-움",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyWorlds: ["krieg"] },
    text: "아침 점호마다 비타-움 동일 배양조 출신 동기들의 일련번호가 차례로 호명되었다. 자기 번호가 불릴 때 반 박자라도 늦지 않고 직립해 '황제께 복무합니다'라고 답하는 반사가 몸에 뱄다.",
    effect: { stats: { WP: 1, Ag: 1 } },
    source: "Lexicanum: Vitae-Womb / Death Korps of Krieg"
  },
  {
    id: "ch_s26_inf15_noble_1",
    badge: "가문 서재 교육",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyOriginClasses: ["noble", "high_noble"], excludeHabitats: ["void"], excludeWorlds: ["krieg"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "백발의 전담 가정교사가 상아 지시봉으로 양피지를 짚어 가며 하이 고딕어 알파벳과 제국 성계의 호칭을 가르쳤다. 또박또박 발음에 성공할 때마다 설탕에 절인 과일 조각이 상으로 주어졌다.",
    effect: { stats: { Int: 1 } },
    source: "Dark Heresy 2e: Highborn / Imperium Maledictum"
  },
  {
    id: "ch_s26_inf15_noble_2",
    badge: "상류 가문 예법",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyOriginClasses: ["noble", "high_noble"], excludeHabitats: ["void"], excludeWorlds: ["krieg"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "금박 리브리를 걸친 가문 서비터 하인들이 차와 다과를 나르는 동안, 예법 교사는 시선을 내리깔지 않고 은식기를 다루며 명령을 내리는 품위를 반복해 교정했다.",
    effect: { stats: { Fel: 1 } },
    source: "Dark Heresy 2e: Highborn / Lexicanum: Servitor"
  },
  {
    id: "ch_s26_inf15_noble_3",
    badge: "첨탑 창가",
    priority: 3,
    req: {
      minAge: 1,
      maxAge: 5,
      anyOriginClasses: ["noble", "high_noble"],
      anyWorldTags: ["hive", "terra", "industrial"],
      excludeWorlds: ["krieg", "voidborn"],
      excludeHomeWorlds: ["krieg", "voidborn"],
      excludeHabitats: ["void"]
    },
    text: "높은 첨탑의 두꺼운 색유리 창가에 기대어 발아래 끝없이 깔린 하층 구름층과 점처럼 작은 수송선들을 내려다보았다. 유모는 저 구름 너머 아래 세상은 귀족이 발을 디딜 곳이 아니라고 속삭였다.",
    effect: { stats: { Inf: 1 } },
    source: "Lexicanum: Hive World / Dark Heresy 2e: Highborn"
  },
  {
    id: "ch_s26_inf15_noble_4",
    badge: "가문 초상화 회랑",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyOriginClasses: ["noble", "high_noble"], excludeHabitats: ["void"], excludeWorlds: ["krieg"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "수백 년 묵은 선조들의 유화 초상화가 줄지어 걸린 대리석 회랑을 걸으며 가문의 역사와 문장의 뜻을 외웠다. 촛불 아래 내려다보는 조상들의 시선 속에서 혈통의 무게를 어렴풋이 느꼈다.",
    effect: { stats: { WP: 1, Inf: 1 } },
    source: "Rogue Trader Core Rulebook / Imperium Maledictum"
  },
  {
    id: "ch_s26_inf15_schola_1",
    badge: "스콜라 기숙동",
    priority: 3,
    req: { minAge: 1, maxAge: 5, allTags: ["schola"], excludeWorlds: ["krieg"] },
    text: "새벽 종이 울리자마자 사감 교관이 유아 기숙동 침상 앞을 순회하며 아침 점호를 시작했다. 이불 자락의 각도가 흐트러지지 않게 정돈하고 두 손을 모은 채 단정한 복장을 점검받았다.",
    effect: { stats: { WP: 1 } },
    source: "Lexicanum: Schola Progenium / Dark Heresy Core"
  },
  {
    id: "ch_s26_inf15_schola_2",
    badge: "스콜라 성가대",
    priority: 3,
    req: { minAge: 1, maxAge: 5, allTags: ["schola"], excludeWorlds: ["krieg"] },
    text: "예배당 촛불 앞에 또래 원생들과 나란히 서서 기초 황제 성가를 합창했다. 아직 발음이 서툰 대목이 있어도 성가 지휘 수녀의 박자에 맞춰 끝까지 목소리를 높였다.",
    effect: { faith: 2 },
    source: "Codex: Adepta Sororitas / Lexicanum: Schola Progenium"
  },
  {
    id: "ch_s26_inf15_schola_3",
    badge: "스콜라 교리 수업",
    priority: 3,
    req: { minAge: 1, maxAge: 5, allTags: ["schola"], excludeWorlds: ["krieg"] },
    text: "작은 손에 분필을 쥐고 검은 석판 위에 '황제께서는 보호하신다'는 짧은 교리 구절을 반복해 필사했다. 글줄이 비뚤어질 때마다 처음부터 다시 지우고 바르게 써 내려갔다.",
    effect: { stats: { Int: 1 }, faith: 1 },
    source: "Lexicanum: Schola Progenium / Imperium Maledictum"
  },
  {
    id: "ch_s26_inf15_schola_4",
    badge: "스콜라 규율",
    priority: 3,
    req: { minAge: 1, maxAge: 5, allTags: ["schola"], excludeWorlds: ["krieg"] },
    text: "침묵 시간에 속삭인 원생에게 벌점이 부과되고 저녁 단맛 죽이 몰수되는 장면을 지켜보았다. 스콜라 프로제니움에서는 나이가 어려도 규율 위반에 예외가 없음을 일찍 깨달았다.",
    effect: { stats: { WP: 1, Fel: 1 } },
    source: "Lexicanum: Schola Progenium / Codex: Astra Militarum"
  },
  {
    id: "ch_s26_inf15_void_1",
    badge: "함선 저중력 구획",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyHabitats: ["void"], excludeWorlds: ["krieg"] },
    text: "중력판 출력이 약하게 유지되는 연결 복도에서 낡은 황동 볼트를 공중에 띄우고 잡는 놀이를 하며 균형 감각을 길렀다. 바닥을 딛지 않고 손잡이를 차며 방향을 트는 요령이 자연스레 익혀졌다.",
    effect: { stats: { Ag: 1 } },
    source: "Rogue Trader Core Rulebook / Lexicanum: Voidborn"
  },
  {
    id: "ch_s26_inf15_void_2",
    badge: "함선 생활 갑판",
    priority: 3,
    req: {
      minAge: 1,
      maxAge: 5,
      anyHabitats: ["void"],
      excludeWorlds: ["krieg"],
      excludeOriginClasses: ["noble", "high_noble", "schola"]
    },
    text: "생활 갑판 여과 탱크 앞에 길게 늘어선 여과수 배급 줄에서 금속 수통을 꼭 쥔 채 차례를 기다렸다. 미지근하고 금속 맛이 감도는 물 한 모금도 함선에서는 귀한 생명줄임을 배웠다.",
    effect: { stats: { T: 1 } },
    source: "Imperium Maledictum Core / Lexicanum: Voidborn"
  },
  {
    id: "ch_s26_inf15_void_3",
    badge: "워프 항행 구획",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyHabitats: ["void"], excludeWorlds: ["krieg"] },
    text: "함선이 워프에 진입하자 겔러 필드 발생기가 낮고 묵직한 공명을 선체 전체로 퍼뜨렸다. 미세하게 떨리는 선실 침상 위에서 황제의 축복을 되뇌며 공명음에 익숙해진 채 잠자리에 들었다.",
    effect: { stats: { WP: 1 }, faith: 1 },
    source: "Rogue Trader Core Rulebook / Lexicanum: Geller Field"
  },
  {
    id: "ch_s26_inf15_void_4",
    badge: "함선 상부 갑판",
    priority: 3,
    req: { minAge: 1, maxAge: 5, anyHabitats: ["void"], excludeWorlds: ["krieg"] },
    text: "함교 인근 상부 회랑의 두꺼운 장갑 관측창에 손바닥을 대고 어둠 속에 흩뿌려진 차가운 별빛을 한참 동안 바라보았다. 아득한 공허 너머로 천천히 회전하는 성단의 빛이 어린 눈동자에 새겨졌다.",
    effect: { stats: { Int: 1, WP: 1 } },
    source: "Rogue Trader Core Rulebook / Lexicanum: Voidborn"
  },

  // ============================================================================
  // 그림다크 전용 유아·아동기 연대기 4종 (0~5세 2종 · 6~13세 2종, 즉사·불가역 페널티 금지)
  // ============================================================================
  {
    id: "ch_s26_inf_gd_1",
    badge: "배급난의 유아기",
    priority: 2,
    req: {
      minAge: 0,
      maxAge: 5,
      difficulty: "grimdark",
      excludeWorlds: ["krieg", "voidborn"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "paradise", "death", "krieg"],
      excludeOriginClasses: ["noble", "high_noble", "schola"],
      excludeHabitats: ["void", "cloister"],
      sceneNeeds: { minUrban: "settlement" }
    },
    text: "전시 징발로 구역 식량 창고가 바닥을 드러내자 유아용 영양 분유마저 절반으로 줄었다. 묽게 탄 곡물 죽으로 굶주림을 버티는 밤이 이어지며 어린 몸에 매서운 피로가 스며들었다.",
    effect: { wounds: -2, stats: { T: 1 } },
    source: "Imperium Maledictum Core / Warhammer 40k Core Rulebook"
  },
  {
    id: "ch_s26_inf_gd_2",
    badge: "공허의 정전 한기",
    priority: 2,
    req: {
      minAge: 0,
      maxAge: 5,
      difficulty: "grimdark",
      anyHabitats: ["void"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"]
    },
    text: "보조 열교환기가 고장 나 거주 갑판의 조명과 난방이 사흘 동안 끊겼다. 붉은 비상등만 깜빡이는 선실에서 격벽에 서린 성에와 공허의 한기를 온몸으로 견디며 밤을 지새웠다.",
    effect: { wounds: -2, stats: { WP: 1 } },
    source: "Rogue Trader Core Rulebook / Imperium Maledictum"
  },
  {
    id: "ch_s26_inf_gd_3",
    badge: "혹독한 아동 노역",
    priority: 2,
    req: {
      minAge: 6,
      maxAge: 13,
      difficulty: "grimdark",
      anyOriginClasses: ["underclass", "common"],
      anyWorldTags: ["hive", "industrial", "forge", "fortress", "civilised", "terra"],
      excludeWorlds: ["krieg", "voidborn"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "paradise"],
      excludeHabitats: ["void", "cloister"]
    },
    text: "전시 생산 할당량이 두 배로 치솟으면서 여섯 살을 넘긴 아이들까지 폐열 배관 청소와 탄피 선별 작업에 투입되었다. 쇳가루가 날리는 작업장에서 열두 시간 교대를 버티며 손마디에 굳은살과 상처가 겹겹이 쌓였다.",
    effect: { wounds: -3, stats: { T: 1 } },
    source: "Imperium Maledictum Core / Dark Heresy 1e"
  },
  {
    id: "ch_s26_inf_gd_4",
    badge: "스콜라 혹독 체벌",
    priority: 2,
    req: {
      minAge: 6,
      maxAge: 13,
      difficulty: "grimdark",
      allTags: ["schola"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"]
    },
    text: "전선에서 날아온 비보 뒤 스콜라 프로제니움의 훈육 강도가 한층 매서워졌다. 교리 암송에서 한 구절을 더듬은 대가로 차가운 석조 바닥에 무릎을 꿇고 드릴-애벗의 회초리를 맞으며 불굴의 복종을 새겼다.",
    effect: { wounds: -2, faith: 2 },
    source: "Lexicanum: Schola Progenium / Codex: Astra Militarum"
  }
];
