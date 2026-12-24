// 경량 공통 포매터 · 메타 상수 · 조건 설명기 (SSOT)
// Astro 정적 페이지(/codex/*, /hall/)와 핵심 시뮬레이션 엔진(createEngine.js)이 단일 정본을 공유해
// 코덱스·전당 페이지에 4,100줄 규모의 전체 시뮬레이션 엔진이 번들링되지 않도록 분리한다.

export const SAVE_VERSION = 11;

export const RECKONING_KEYS = ["scrutiny", "debt", "rivals", "temptation"];

export const RECKONING_AXES = {
  scrutiny: { key: "scrutiny", name: "감시", desc: "이단심문소·아르비테스·상급 기관의 사찰과 의혹" },
  debt: { key: "debt", name: "채무", desc: "길드·귀족·암흑가 후원자에게 누적된 빚과 약정" },
  rivals: { key: "rivals", name: "정적", desc: "권력 다툼과 출세 과정에서 생긴 원한과 표적화" },
  temptation: { key: "temptation", name: "유혹", desc: "금기 거래와 어둠의 지식에서 번지는 타락의 압력" }
};

export const LEAP_LADDER_META = {
  ladder_guild: {
    id: "ladder_guild",
    actionId: "leap_guild",
    name: "길드 후원 약정",
    shortName: "길드 약정",
    axis: "debt",
    desc: "상업 길드·행정 서기관의 후원으로 발탁과 권위를 앞당기는 대신 채무 압박을 안는다."
  },
  ladder_cold_trade: {
    id: "ladder_cold_trade",
    actionId: "leap_cold_trade",
    name: "냉무역 밀약",
    shortName: "냉무역",
    axis: "scrutiny",
    desc: "금지된 외계 유물·밀수선 거래로 급성장하는 대신 심문소 감시가 치솟는다."
  },
  ladder_rogue_patron: {
    id: "ladder_rogue_patron",
    actionId: "leap_rogue_patron",
    name: "변방 군주 밀약",
    shortName: "변방 밀약",
    axis: "rivals",
    desc: "로그 트레이더·대귀족 파벌의 칼날이 되어 기회를 얻는 대신 정적의 원한을 쌓는다."
  },
  ladder_rosette: {
    id: "ladder_rosette",
    actionId: "leap_rosette",
    name: "로제트 비공식 차출",
    shortName: "로제트 차출",
    axis: "temptation",
    desc: "기밀 수사와 금지된 자료에 접근하는 대신 유혹과 심문소 감시가 누적된다."
  }
};

export const CAMPAIGN_THEATER_LABELS = {
  vraks: "브락스 공성전",
  sabbat: "사바트 월드 성전",
  armageddon: "아마겟돈 전선",
  cadia: "카디아 항전",
  indomitus: "인도미투스 성전",
  frontier_trench: "변경 참호 소모전",
  hive_siege: "하이브 포위전"
};

export const STANCES = {
  cautious: {
    id: "cautious",
    name: "신중",
    shortLabel: "신중",
    desc: "위험한 도박을 피하고 안전하게 일상을 처리한다. 자동 연대기 부상 위험 최소화."
  },
  balanced: {
    id: "balanced",
    name: "균형",
    shortLabel: "균형",
    desc: "자신 있는 능력치 영역에서만 도전하고 불리한 판정은 회피한다."
  },
  bold: {
    id: "bold",
    name: "과감",
    shortLabel: "과감",
    desc: "공훈과 성장을 노려 적극 도전한다(승부처 간격 단축 · 경미한 부상 감수)."
  }
};

export const BOND_TAG_KEYS = [
  "bond_childhood_friend",
  "bond_comrade",
  "bond_guard_comrade",
  "bond_battle_brother",
  "bond_ordo_partner",
  "bond_void_companion",
  "bond_heretic_pact",
  "bond_mentor",
  "bond_rival",
  "bond_family",
  "bond_heir",
  "bond_fallen_comrade",
  "bond_mentor_legacy",
  "bond_rival_resolved",
  "bond_oath_fulfilled"
];
export const BOND_TAG_KEY_SET = new Set(BOND_TAG_KEYS);
export const BOND_ALLOWED_JOSA_PAIRS = [
  "이/가",
  "은/는",
  "을/를",
  "와/과",
  "과/와",
  "으로/로",
  "이라/라",
  "이나/나",
  "이란/란",
  "아/야"
];
export const BOND_ALLOWED_JOSA_SET = new Set(BOND_ALLOWED_JOSA_PAIRS);

export function formatBondTagLabel(tag, bonds, tagLabels, style = "colon", distantWorldName = "") {
  const base =
    tagLabels && Object.prototype.hasOwnProperty.call(tagLabels, tag) ? tagLabels[tag] : tag;
  const person =
    bonds &&
    typeof bonds === "object" &&
    Object.prototype.hasOwnProperty.call(bonds, tag) &&
    typeof bonds[tag] === "string" &&
    bonds[tag].trim()
      ? bonds[tag].trim()
      : "";
  const distantSuffix =
    typeof distantWorldName === "string" && distantWorldName.trim()
      ? ` (원거리 · ${distantWorldName.trim()})`
      : "";
  if (!person) return `${base}${distantSuffix}`;
  const core = style === "paren" ? `${base}(${person})` : `${base}: ${person}`;
  return `${core}${distantSuffix}`;
}

export const PEACEFUL_DEATH_RE = /퇴임|영면|은퇴|안식|승화|합일/;
export const NON_VIOLENT_DEATH_RE = /노환|고령|수명|퇴임|영면|은퇴|안식|승화|합일/;
export function isNonViolentDeathCause(cause) {
  return NON_VIOLENT_DEATH_RE.test(cause || "");
}

export const ALIGNMENT_KEYS = ["humane", "dogmatic", "ruthless"];

export const ALIGNMENT_META = {
  humane: {
    key: "humane",
    name: "자비",
    fullName: "자비 · 인본",
    biasLabel: "자비 성향 우대",
    tiers: ["실리적 중립", "자비의 실천가", "자비의 수호자", "자비의 성자"]
  },
  dogmatic: {
    key: "dogmatic",
    name: "교조",
    fullName: "교조 · 광신",
    biasLabel: "교조 성향 우대",
    tiers: ["실리적 중립", "교조의 준수자", "철혈의 교조주의자", "광신의 화신"]
  },
  ruthless: {
    key: "ruthless",
    name: "암흑",
    fullName: "암흑 · 탐욕",
    biasLabel: "암흑 성향 우대",
    tiers: ["실리적 중립", "암흑의 기회주의자", "냉혹한 암흑의 지배자", "무자비한 암흑 군주"]
  }
};

export const SOCIAL_TIER_ORDER = ["underclass", "common", "elite", "apex"];

export const SOCIAL_TIER_LABELS = {
  underclass: "하층민",
  common: "일반 시민·실무",
  elite: "귀족·고위 계급",
  apex: "초인·최고위"
};

export const LIFE_REALM_KEYS = ["civilian", "cloistered", "military", "void", "mechanicus", "heretic"];

export const LIFE_REALM_LABELS = {
  civilian: "민간·행성 사회",
  cloistered: "폐쇄 수도·양성 기관",
  military: "군사·전선 복무",
  void: "우주 함대·보이드",
  mechanicus: "기계교·포지 성소",
  heretic: "이단·카오스 영역"
};

export const BODY_CLASS_KEYS = ["mortal", "augmetic", "transhuman", "dreadnought", "daemonic"];

export const BODY_CLASS_LABELS = {
  mortal: "필멸 인류",
  augmetic: "기계 의체·개조체",
  transhuman: "초인 개조체",
  dreadnought: "드레드노트 석관",
  daemonic: "악마·워프 승천체"
};

export const ORIGIN_CLASS_KEYS = [
  "underclass",
  "common",
  "military_caste",
  "schola",
  "noble",
  "high_noble",
  "disowned"
];

export const ORIGIN_CLASS_LABELS = {
  underclass: "하층민",
  common: "일반 시민",
  military_caste: "군인 가문",
  schola: "스콜라 프로제니움",
  noble: "귀족·유력 가문",
  high_noble: "테라 고위 귀족",
  disowned: "의절한 귀족"
};

export const HABITAT_KEYS = ["void", "surface", "frontline", "cloister"];

export const HABITAT_LABELS = {
  void: "성간 함선·공허",
  surface: "행성 지표면",
  frontline: "최전선·군사 구역",
  cloister: "폐쇄 성소·수도원"
};

export const ROLE_BAND_ORDER = [
  "menial",
  "rank_and_file",
  "specialist_officer",
  "command_elite",
  "apex_sovereign"
];

export const ROLE_BAND_LABELS = {
  menial: "하층·노역",
  rank_and_file: "사병·실무",
  specialist_officer: "장교·전문직",
  command_elite: "고위 지휘·심문자",
  apex_sovereign: "최고위·초인·통치자"
};

export const URBAN_LEVEL_ORDER = [
  "none",
  "outpost",
  "settlement",
  "hive",
  "ecumenopolis"
];

export const URBAN_LEVEL_LABELS = {
  none: "미개척·야생",
  outpost: "전초·기지",
  settlement: "정착지·문명 도시",
  hive: "하이브 도시",
  ecumenopolis: "왕좌 행성급 대도시"
};

export const CLIMATE_LABELS = {
  jungle: "밀림",
  ash: "잿빛 공업",
  ice: "혹한·빙하",
  desert: "사막",
  void: "우주 함선",
  temperate: "온대",
  irradiated: "방사능 황무지",
  volcanic: "화산"
};

const APEX_SOCIAL_TAGS = [
  "astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "saint_vessel", "daemon_prince",
  "high_lord_terra", "warmaster", "chapter_master", "sector_lord", "planetary_governor",
  "inquisitor", "lord_inquisitor", "knight_high_king", "nav_novator", "paternoval_envoy",
  "rt_lord_captain", "canoness", "cardinal", "commissar_general", "arbites_marshal",
  "departmento_head", "fabricator_locum", "fabricator_general", "navy_admiral",
  "gk_grand_master", "gk_supreme_master", "shield_captain", "captain_general",
  "grand_master_assassins", "chaos_lord", "renegade_marine"
];

const ELITE_SOCIAL_TAGS = [
  "noble", "wealthy", "terra_elite", "rogue_trader_blood", "navigator", "knight_blood",
  "officer", "rogue_trader", "imperial_knight", "assassin", "sister_of_silence",
  "guild_magnate", "crime_lord", "magos", "general_rank",
  "lord_commissar", "tempestus_prime", "navy_captain", "arbites_judge",
  "navis_officer", "knight_scion", "knight_freeblade"
];

const BIRTH_PRIVILEGE_TAGS = new Set(["noble", "wealthy", "terra_elite", "rogue_trader_blood", "knight_blood"]);

export function computeBodyClass(state, career, tagSet) {
  const tags = tagSet || new Set((state && state.tags) || []);
  const c = career || null;
  if ((c && c.id === "daemon_prince") || tags.has("daemon_prince")) return "daemonic";
  if (tags.has("dreadnought")) return "dreadnought";
  if (
    (c && c.isTranshuman) ||
    tags.has("astartes") ||
    tags.has("custodes") ||
    tags.has("grey_knight") ||
    tags.has("living_saint") ||
    tags.has("transhuman") ||
    tags.has("renegade_marine") ||
    tags.has("chaos_lord")
  ) {
    return "transhuman";
  }
  if (
    (c && c.tree === "mechanicus") ||
    tags.has("bionic") ||
    tags.has("magos") ||
    ((state && state.augmeticsCount) || 0) > 0
  ) {
    return "augmetic";
  }
  return "mortal";
}

export function isImmortalBodyClass(bodyClass) {
  return bodyClass === "transhuman" || bodyClass === "dreadnought" || bodyClass === "daemonic";
}

export function computeLifeChapterLabel(age, opts = {}) {
  const safeAge = Number.isFinite(age) ? Math.max(0, Math.floor(age)) : 0;
  if (safeAge <= 5) return "유아기 (0~5세)";
  if (safeAge <= 13) return "아동기 (6~13세)";
  const bodyClass = opts && opts.bodyClass ? opts.bodyClass : "mortal";
  const lifeExpectancy = Math.max(
    24,
    Number.isFinite(opts && opts.lifeExpectancy) ? opts.lifeExpectancy : 70
  );
  if (isImmortalBodyClass(bodyClass)) {
    if (safeAge < 100) return "제1세기 · 초월의 시대";
    const century = Math.floor(safeAge / 100) + 1;
    const startAge = (century - 1) * 100;
    const endAge = century * 100 - 1;
    return `제${century}세기 (${startAge}~${endAge}세)`;
  }
  if (safeAge >= 100 && lifeExpectancy >= 220) {
    const century = Math.floor(safeAge / 100) + 1;
    const startAge = (century - 1) * 100;
    const endAge = century * 100 - 1;
    return `제${century}세기 (${startAge}~${endAge}세)`;
  }
  const lifeRatio =
    opts && Number.isFinite(opts.lifeRatio) ? opts.lifeRatio : safeAge / lifeExpectancy;
  const rejuvenatCount = opts && Number.isFinite(opts.rejuvenatCount) ? opts.rejuvenatCount : 0;
  if (safeAge >= 45 && lifeRatio >= 0.88) return "황혼기";
  if (safeAge >= 30 && safeAge < 45 && lifeRatio >= 0.88) return "한계와 소모기";
  if (safeAge >= 40 && lifeRatio >= 0.72) return "노년과 관록";
  if (safeAge <= 25) return "청년과 입문기";
  if (
    rejuvenatCount > 0 &&
    safeAge >= 50 &&
    lifeRatio < 0.72 &&
    !(bodyClass === "augmetic" && lifeExpectancy >= 220)
  ) {
    return "연장된 전성기 (리주버냇)";
  }
  return "전성기와 전선";
}

export function computeSocialTier(state, career, tagSet) {
  const tags = tagSet || new Set((state && state.tags) || []);
  const c = career || null;
  if (c && (c.tier >= 5 || c.isTranshuman)) return "apex";
  for (let i = 0; i < APEX_SOCIAL_TAGS.length; i++) {
    if (tags.has(APEX_SOCIAL_TAGS[i])) return "apex";
  }
  if (c && c.tier >= 3 && c.id !== "chaos_cultist" && c.id !== "sanctioned_psyker") {
    return "elite";
  }
  if (c && ["navis_navigator", "imperial_knight", "rogue_trader", "officio_assassinorum", "governor", "inquisition"].includes(c.tree)) {
    return "elite";
  }
  const isDisowned = tags.has("disowned_noble");
  for (let i = 0; i < ELITE_SOCIAL_TAGS.length; i++) {
    const et = ELITE_SOCIAL_TAGS[i];
    if (isDisowned && BIRTH_PRIVILEGE_TAGS.has(et)) continue;
    if (tags.has(et)) return "elite";
  }
  const cid = (c && c.id) || (state && state.careerId) || "child";
  if (cid === "underhive_ganger" || cid === "underhive_boss") return "underclass";
  if ((cid === "child" || cid === "menial_worker" || cid === "chaos_cultist") && tags.has("lowborn")) {
    return "underclass";
  }
  return "common";
}

export function computeRoleBand(state, career, tagSet) {
  const tags = tagSet || new Set((state && state.tags) || []);
  const c = career || null;
  const cid = (c && c.id) || (state && state.careerId) || "child";
  const tier = (c && Number.isFinite(c.tier)) ? c.tier : 0;
  if (
    tier >= 5 ||
    (c && c.isTranshuman) ||
    tags.has("astartes") ||
    tags.has("custodes") ||
    tags.has("grey_knight") ||
    tags.has("dreadnought") ||
    tags.has("living_saint") ||
    tags.has("daemon_prince") ||
    tags.has("high_lord_terra")
  ) {
    return "apex_sovereign";
  }
  if (tier === 4) return "command_elite";
  if (tier === 3) return "specialist_officer";
  if (tier === 2) return "rank_and_file";
  if (cid === "pdf_trooper" || cid === "schola_cadet") return "rank_and_file";
  if (cid === "child" && !tags.has("lowborn") && (tags.has("noble") || tags.has("schola") || tags.has("terra_elite"))) {
    return "rank_and_file";
  }
  return "menial";
}

export function computeOriginClass(state, tagSet) {
  const tags = tagSet || new Set((state && state.tags) || []);
  const oid = (state && state.originId) || "";
  if (tags.has("disowned_noble")) return "disowned";
  if (oid === "terra_high_blood" || tags.has("terra_elite")) return "high_noble";
  if (oid === "schola_progenium" || tags.has("schola")) return "schola";
  if (
    oid === "planetary_noble" ||
    oid === "rogue_trader_scion" ||
    oid === "navigator_house" ||
    oid === "knight_house" ||
    tags.has("noble") ||
    tags.has("rogue_trader_blood") ||
    tags.has("knight_blood") ||
    tags.has("navigator")
  ) {
    return "noble";
  }
  if (oid === "militarum_family" || tags.has("military_blood")) return "military_caste";
  if (oid === "underhive_scum" || tags.has("lowborn")) return "underclass";
  return "common";
}

export function computeHabitat(state, career, world, tagSet) {
  const tags = tagSet || new Set((state && state.tags) || []);
  const c = career || null;
  const w = world || null;
  const cid = (c && c.id) || (state && state.careerId) || "child";
  const tree = (c && c.tree) || "civil";

  if (
    (w && (w.id === "voidborn" || (Array.isArray(w.tags) && w.tags.includes("voidborn")))) ||
    tree === "navy" ||
    tree === "navis_navigator" ||
    tree === "rogue_trader"
  ) {
    return "void";
  }
  if (
    tree === "custodes" ||
    tree === "grey_knights" ||
    tree === "officio_assassinorum" ||
    tree === "sororitas" ||
    tree === "living_saint" ||
    tree === "ecclesiarchy" ||
    cid === "sanctioned_psyker" ||
    cid === "master_of_astronomicum" ||
    cid === "schola_cadet" ||
    (cid === "child" && (tags.has("schola") || tags.has("navigator")))
  ) {
    return "cloister";
  }
  if (
    tree === "militarum" ||
    tree === "commissariat" ||
    tree === "astartes" ||
    tree === "imperial_knight" ||
    cid === "primaris_psyker" ||
    cid === "skitarii" ||
    cid === "skitarii_marshal" ||
    (cid === "child" && w && w.id === "krieg")
  ) {
    return "frontline";
  }
  return "surface";
}

export function computeLifeRealm(state, career, world, tagSet) {
  const tags = tagSet || new Set((state && state.tags) || []);
  const c = career || null;
  const w = world || null;
  const cid = (c && c.id) || (state && state.careerId) || "child";
  const tree = (c && c.tree) || "civil";

  if (tree === "chaos" || tags.has("heretic") || tags.has("chaos_aligned") || tags.has("daemon_prince") || tags.has("renegade_marine")) {
    return "heretic";
  }
  if (tree === "mechanicus") {
    return "mechanicus";
  }
  if (
    tree === "custodes" ||
    tree === "grey_knights" ||
    tree === "officio_assassinorum" ||
    tree === "sororitas" ||
    tree === "living_saint" ||
    tree === "ecclesiarchy" ||
    tree === "inquisition" ||
    cid === "sanctioned_psyker" ||
    cid === "master_of_astronomicum" ||
    cid === "schola_cadet"
  ) {
    return "cloistered";
  }
  if (
    tree === "navy" ||
    tree === "rogue_trader" ||
    tree === "navis_navigator" ||
    (w && w.id === "voidborn")
  ) {
    return "void";
  }
  if (cid === "child" && tags.has("mechanicus_blood")) return "mechanicus";
  if (cid === "child" && (tags.has("schola") || tags.has("navigator"))) return "cloistered";
  if (cid === "child" && tags.has("voidborn")) return "void";
  if (
    tree === "militarum" ||
    tree === "commissariat" ||
    tree === "astartes" ||
    tree === "imperial_knight" ||
    cid === "primaris_psyker" ||
    (cid === "child" && w && w.id === "krieg")
  ) {
    return "military";
  }
  return "civilian";
}

export const FACTION_ENDING_KEYS = [
  "daemon_prince",
  "chaos_heretic",
  "living_saint",
  "custodes",
  "dreadnought",
  "grey_knight",
  "astartes",
  "imperial_knight",
  "officio_assassinorum",
  "navis_navigator",
  "inquisition",
  "governor",
  "rogue_trader",
  "mechanicus",
  "imperial_standard"
];

export function resolveFactionEndingKey(state, career) {
  const tags = (state && state.tags) || [];
  const c = career || {};
  const cid = c.id || (state && state.careerId) || "child";
  const tree = c.tree || "civil";

  if (tags.includes("daemon_prince") || cid === "daemon_prince") return "daemon_prince";
  if (
    tree === "chaos" ||
    tags.includes("heretic") ||
    tags.includes("chaos_lord") ||
    tags.includes("renegade_marine")
  ) {
    return "chaos_heretic";
  }
  if (tags.includes("living_saint") || cid === "living_saint") return "living_saint";
  if (tree === "custodes" || tags.includes("custodes")) return "custodes";
  if (tags.includes("dreadnought")) return "dreadnought";
  if (tree === "grey_knights" || tags.includes("grey_knight")) return "grey_knight";
  if (tree === "astartes" || tags.includes("astartes")) return "astartes";
  if (tree === "imperial_knight" || tags.includes("imperial_knight")) return "imperial_knight";
  if (tree === "officio_assassinorum" || tags.includes("assassin")) return "officio_assassinorum";
  // Active sworn/specialist trees take precedence over historical cross-career tags
  if (tree === "inquisition" && tags.includes("inquisitor")) return "inquisition";
  if (tree === "rogue_trader" && tags.includes("rogue_trader")) return "rogue_trader";
  if (tree === "governor") return "governor";
  if (tree === "navis_navigator") return "navis_navigator";
  if (tree === "mechanicus") return "mechanicus";
  // Historical tag fallbacks when current tree is non-specialized
  if (tags.includes("sector_lord") || tags.includes("planetary_governor")) return "governor";
  if (
    tags.includes("nav_novator") ||
    tags.includes("navis_officer") ||
    tags.includes("paternoval_envoy") ||
    tags.includes("navigator")
  ) {
    return "navis_navigator";
  }
  if (tags.includes("magos")) return "mechanicus";
  return "imperial_standard";
}

export const STAT_META = {
  WS:  { key: "WS",  name: "백병", en: "Weapon Skill", desc: "근접전·체인소드·도검 전투력" },
  BS:  { key: "BS",  name: "사격", en: "Ballistic Skill", desc: "라스건·볼터·포술 명중률" },
  T:   { key: "T",   name: "강인", en: "Toughness", desc: "생존력·독/방사능 저항·개조 수술 내구" },
  Ag:  { key: "Ag",  name: "민첩", en: "Agility", desc: "기동·잠입·회피·함선 조종" },
  Int: { key: "Int", name: "지성", en: "Intelligence", desc: "기계교 교리·전술·수사·행정" },
  WP:  { key: "WP",  name: "의지", en: "Willpower", desc: "신앙·공포 저항·사이킥 통제" },
  Fel: { key: "Fel", name: "교섭", en: "Fellowship", desc: "지휘력·선동·사교·외교" },
  Inf: { key: "Inf", name: "권위", en: "Influence", desc: "제국 내 서열·인맥·물자·수명연장 접근성" }
};

export const FOCUSES = {
  survival: {
    id: "survival",
    name: "생존과 보양",
    en: "Endurance",
    desc: "체력 회복, 강인(T) 상승, 연간 사고 위험 감소",
    statDelta: { T: 1.2, Ag: 0.5 },
    woundsDelta: 2,
    faithDelta: 0,
    corruptionDelta: 0,
    hazardMult: 0.65
  },
  combat: {
    id: "combat",
    name: "무예와 전투 훈련",
    en: "Martial Drill",
    desc: "백병(WS)·사격(BS)·민첩(Ag) 집중 육성",
    statDelta: { WS: 1.6, BS: 1.6, Ag: 0.8 },
    woundsDelta: 0,
    faithDelta: 0,
    corruptionDelta: 0,
    hazardMult: 1.0
  },
  faith: {
    id: "faith",
    name: "황제 신앙과 기도",
    en: "Imperial Creed",
    desc: "의지(WP)·신앙 상승, 워프 오염 정화",
    statDelta: { WP: 1.8, Fel: 0.6 },
    woundsDelta: 1,
    faithDelta: 5,
    corruptionDelta: -3,
    hazardMult: 0.9
  },
  lore: {
    id: "lore",
    name: "학문과 기계 교리",
    en: "Scholastica",
    desc: "지성(Int) 집중 육성 · 기계교/이단심문소/관료 길 개척",
    statDelta: { Int: 2.0, WP: 0.5 },
    woundsDelta: 0,
    faithDelta: 0,
    corruptionDelta: 0,
    hazardMult: 0.85
  },
  politics: {
    id: "politics",
    name: "인맥과 출세 도모",
    en: "Patronage",
    desc: "교섭(Fel)·권위(Inf) 집중 육성 · 승진 및 귀족 루트",
    statDelta: { Fel: 1.5, Inf: 1.8 },
    woundsDelta: 0,
    faithDelta: -0.5,
    corruptionDelta: 0,
    hazardMult: 0.95
  },
  forbidden: {
    id: "forbidden",
    name: "금단의 지식 탐구",
    en: "Forbidden Lore",
    desc: "지성(Int) 대폭 상승 · 의지(WP) 상승, 단 오염 급증(카오스/비밀 분기 해금)",
    statDelta: { Int: 2.5, WP: 1.2 },
    woundsDelta: -1,
    faithDelta: -5,
    corruptionDelta: 5,
    hazardMult: 1.2
  }
};

export const QUARTER_LABELS = { 1: "상반기", 2: "중반기", 3: "하반기" };

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function normalizeAlignment(state) {
  const src = state && state.alignment && typeof state.alignment === "object" ? state.alignment : {};
  return {
    humane: clamp(Math.round(Number(src.humane) || 0), 0, 100),
    dogmatic: clamp(Math.round(Number(src.dogmatic) || 0), 0, 100),
    ruthless: clamp(Math.round(Number(src.ruthless) || 0), 0, 100)
  };
}

export function getAlignmentInfo(state) {
  const scores = normalizeAlignment(state);
  const ranked = ALIGNMENT_KEYS
    .map((k) => ({ key: k, val: scores[k] }))
    .sort((a, b) => b.val - a.val);
  const top = ranked[0];
  const second = ranked[1];
  if (top.val < 10) {
    return {
      scores,
      dominant: "neutral",
      tier: 0,
      label: "실리적 중립",
      fullLabel: "실리적 중립",
      detail: `자비 ${scores.humane} · 교조 ${scores.dogmatic} · 암흑 ${scores.ruthless}`,
      tied: false
    };
  }
  let chosen = top;
  if (top.val === second.val) {
    const lastKey = state && typeof state.lastAlignKey === "string" ? state.lastAlignKey : null;
    const tiedTop = ranked.filter((r) => r.val === top.val);
    const preferred = lastKey ? tiedTop.find((r) => r.key === lastKey) : null;
    if (preferred) {
      chosen = preferred;
    } else {
      return {
        scores,
        dominant: "neutral",
        tier: top.val >= 60 ? 3 : top.val >= 35 ? 2 : 1,
        label: "갈등하는 신념",
        fullLabel: "갈등하는 신념",
        detail: `자비 ${scores.humane} · 교조 ${scores.dogmatic} · 암흑 ${scores.ruthless}`,
        tied: true
      };
    }
  }
  const tier = chosen.val >= 60 ? 3 : chosen.val >= 35 ? 2 : 1;
  const meta = ALIGNMENT_META[chosen.key];
  const label = meta.tiers[tier];
  return {
    scores,
    dominant: chosen.key,
    tier,
    label,
    fullLabel: `${label} (${tier}단계)`,
    detail: `자비 ${scores.humane} · 교조 ${scores.dogmatic} · 암흑 ${scores.ruthless}`,
    tied: false
  };
}

export function formatImperialYear(absYear) {
  if (absYear < 1000) {
    return `${String(absYear).padStart(3, "0")}.M41`;
  }
  const millennium = 41 + Math.floor(absYear / 1000);
  const yr = absYear % 1000;
  return `${String(yr).padStart(3, "0")}.M${millennium}`;
}

export function formatImperialDate(absYear, quarter = 1) {
  return `${formatImperialYear(absYear)} ${QUARTER_LABELS[quarter] || "상반기"}`;
}

export function formatRollOutcomeLabel(roll) {
  if (!roll) return "";
  if (roll.success) return roll.critSuccess ? "대성공" : "성공";
  return roll.critFail ? "대실패" : "실패";
}

export function getWorldShortTag(world) {
  if (!world) return "";
  if (world.id === "terra") return "제국 수도 · 황궁";
  if (world.id === "mars") return "기계교 총본산";
  if (world.id === "cadia") return "최전선 요새";
  if (world.id === "krieg") return "방사능 징병 행성";
  if (world.id === "armageddon") return "오크 대격전지";
  if (world.id === "necromunda") return "거대 갱단 하이브";
  if (world.id === "macragge") return "안전한 울트라마 수도";
  if (world.id === "baal") return "블러드 엔젤 모성";
  if (world.id === "fenris") return "스페이스 울프 빙원";
  if (world.id === "catachan") return "치명적 밀림 행성";
  if (world.id === "vostroya") return "혹한 공업 하이브";
  if (world.id === "valhalla") return "지하 빙하 행성";
  if (world.id === "tanith") return "안개 삼림 행성";
  if (world.id === "nocturne") return "화산 장인 행성";
  if (world.id === "ophelia7") return "국교·수녀회 성지";
  if (world.id === "generic_knight") return "봉건 기사 행성";
  return world.worldClass.split(" (")[0];
}

const ROMAN_TRAIL_RE = /(?:^|[\s·\-(.\[])(XII|XI|IX|X|VIII|VII|VI|IV|V|III|II|I)$/;
const ROMAN_DIGIT_MAP = {
  I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12
};

function analyzeTrailingSound(word) {
  const cleaned = String(word || "")
    .trim()
    .replace(/[\s\]\)'"”’>」』》〉】}.,!?;:]+$/g, "");
  if (!cleaned) return { has: false, isRieul: false };

  const romanMatch = cleaned.match(ROMAN_TRAIL_RE);
  if (romanMatch) {
    const num = ROMAN_DIGIT_MAP[romanMatch[1]];
    const d = num % 10;
    return {
      has: d === 0 || d === 1 || d === 3 || d === 6 || d === 7 || d === 8,
      isRieul: d === 1 || d === 7 || d === 8
    };
  }

  const last = cleaned[cleaned.length - 1];
  const code = last.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    const jong = (code - 0xac00) % 28;
    return { has: jong !== 0, isRieul: jong === 8 };
  }
  if (last >= "0" && last <= "9") {
    return {
      has: /[013678]/.test(last),
      isRieul: /[178]/.test(last)
    };
  }
  if (/[A-Za-z]/.test(last)) {
    if (/(?:ng|ck)$/i.test(cleaned)) {
      return { has: true, isRieul: false };
    }
    const lower = last.toLowerCase();
    return {
      has: /[lmn]/.test(lower),
      isRieul: lower === "l"
    };
  }
  return { has: false, isRieul: false };
}

export function hasBatchim(word) {
  return analyzeTrailingSound(word).has;
}

export function josa(word, pair = "이/가") {
  const { has, isRieul } = analyzeTrailingSound(word);
  switch (pair) {
    case "이/가":
      return has ? "이" : "가";
    case "은/는":
      return has ? "은" : "는";
    case "을/를":
      return has ? "을" : "를";
    case "으로/로":
      return has && !isRieul ? "으로" : "로";
    case "와/과":
    case "과/와":
      return has ? "과" : "와";
    default: {
      const parts = String(pair).split("/");
      if (parts.length === 2) return has ? parts[0] : parts[1];
      return "";
    }
  }
}

export function createCoreFormatters(DATA) {
  const TAG_LABELS = (DATA && DATA.TAG_LABELS) || {};
  const WORLD_TAG_LABELS = (DATA && DATA.WORLD_TAG_LABELS) || {};
  const WORLD_BY_ID = new Map((DATA.WORLDS || []).map((w) => [w.id, w]));
  const ORIGIN_BY_ID = new Map((DATA.ORIGINS || []).map((o) => [o.id, o]));
  const TRAIT_BY_ID = new Map((DATA.TRAITS || []).map((t) => [t.id, t]));
  const CAREER_BY_ID = new Map((DATA.CAREERS || []).map((c) => [c.id, c]));
  const CHAR_BY_ID = new Map((DATA.CHARACTERS || []).map((c) => [c.id, c]));
  const CHAPTER_BY_ID = new Map((DATA.CHAPTERS || []).map((c) => [c.id, c]));
  const TREE_NAME_BY_ID = new Map();
  for (const c of DATA.CAREERS || []) {
    if (c && c.tree && !TREE_NAME_BY_ID.has(c.tree)) {
      TREE_NAME_BY_ID.set(c.tree, c.treeName || c.tree);
    }
  }

  function getWorld(id) {
    return WORLD_BY_ID.get(id) || DATA.WORLDS[0];
  }
  function getOrigin(id) {
    return ORIGIN_BY_ID.get(id) || DATA.ORIGINS[0];
  }
  function getTrait(id) {
    return TRAIT_BY_ID.get(id) || DATA.TRAITS[0];
  }
  function getCareer(id) {
    return CAREER_BY_ID.get(id) || DATA.CAREERS[0];
  }
  function getCharacter(id) {
    return CHAR_BY_ID.get(id) || null;
  }
  function getChapter(id) {
    return CHAPTER_BY_ID.get(id) || null;
  }
  function getCareerShortName(id) {
    const c = getCareer(id);
    if (!c) return id;
    return c.name.replace(/\s*\([^)]*\)/g, "").split(" · ")[0];
  }

  function describeReq(req) {
    if (!req) return "";
    const parts = [];
    if (req.minAge !== undefined && req.maxAge !== undefined) {
      parts.push(`${req.minAge}~${req.maxAge}세`);
    } else if (req.minAge !== undefined) {
      parts.push(`${req.minAge}세+`);
    } else if (req.maxAge !== undefined) {
      parts.push(`${req.maxAge}세 이하`);
    }
    if (req.minLifeRatio !== undefined && req.maxLifeRatio !== undefined) {
      parts.push(`생애 비율 ${Math.round(req.minLifeRatio * 100)}~${Math.round(req.maxLifeRatio * 100)}%`);
    } else if (req.minLifeRatio !== undefined) {
      parts.push(`생애 비율 ${Math.round(req.minLifeRatio * 100)}%+`);
    } else if (req.maxLifeRatio !== undefined) {
      parts.push(`생애 비율 ${Math.round(req.maxLifeRatio * 100)}% 이하`);
    }
    if (req.minYear !== undefined && req.maxYear !== undefined) {
      parts.push(`${formatImperialYear(req.minYear)}~${formatImperialYear(req.maxYear)}`);
    } else if (req.minYear !== undefined) {
      parts.push(`${formatImperialYear(req.minYear)}+`);
    } else if (req.maxYear !== undefined) {
      parts.push(`${formatImperialYear(req.maxYear)} 이하`);
    }
    if (req.gender === "male") parts.push("남성");
    if (req.gender === "female") parts.push("여성");
    if (req.stats) {
      for (const [k, v] of Object.entries(req.stats)) {
        const meta = STAT_META[k];
        parts.push(`${meta ? meta.name : k} ${v}+`);
      }
    }
    if (req.minFaith !== undefined) parts.push(`신앙 ${req.minFaith}+`);
    if (req.maxFaith !== undefined) parts.push(`신앙 ${req.maxFaith} 이하`);
    if (req.minCorruption !== undefined) parts.push(`오염 ${req.minCorruption}+`);
    if (req.maxCorruption !== undefined) parts.push(`오염 ${req.maxCorruption} 이하`);
    if (req.minWounds !== undefined) parts.push(`생명력 ${req.minWounds}+`);
    if (req.maxWounds !== undefined) parts.push(`생명력 ${req.maxWounds} 이하`);
    if (req.minAlign) {
      for (const [k, v] of Object.entries(req.minAlign)) {
        const am = ALIGNMENT_META[k];
        parts.push(`${am ? am.name : k} 성향 ${v}+`);
      }
    }
    if (req.maxAlign) {
      for (const [k, v] of Object.entries(req.maxAlign)) {
        const am = ALIGNMENT_META[k];
        parts.push(`${am ? am.name : k} 성향 ${v} 이하`);
      }
    }
    if (req.anyDominantAlign && req.anyDominantAlign.length) {
      const names = req.anyDominantAlign.map((k) =>
        k === "neutral" ? "중립" : ((ALIGNMENT_META[k] && ALIGNMENT_META[k].name) || k)
      );
      parts.push(`주성향: ${names.join("/")}`);
    }
    if (req.minSocialTier && req.maxSocialTier) {
      const minLbl = SOCIAL_TIER_LABELS[req.minSocialTier] || req.minSocialTier;
      const maxLbl = SOCIAL_TIER_LABELS[req.maxSocialTier] || req.maxSocialTier;
      parts.push(req.minSocialTier === req.maxSocialTier ? `신분 계층: ${minLbl}` : `신분 계층: ${minLbl}~${maxLbl}`);
    } else if (req.minSocialTier) {
      parts.push(`신분 계층: ${SOCIAL_TIER_LABELS[req.minSocialTier] || req.minSocialTier} 이상`);
    } else if (req.maxSocialTier) {
      parts.push(`신분 계층: ${SOCIAL_TIER_LABELS[req.maxSocialTier] || req.maxSocialTier} 이하`);
    }
    if (req.anySocialTiers && req.anySocialTiers.length) {
      parts.push("신분 계층: " + req.anySocialTiers.map((k) => SOCIAL_TIER_LABELS[k] || k).join("/"));
    }
    if (req.minRoleBand && req.maxRoleBand) {
      const minLbl = ROLE_BAND_LABELS[req.minRoleBand] || req.minRoleBand;
      const maxLbl = ROLE_BAND_LABELS[req.maxRoleBand] || req.maxRoleBand;
      parts.push(req.minRoleBand === req.maxRoleBand ? `직급 대역: ${minLbl}` : `직급 대역: ${minLbl}~${maxLbl}`);
    } else if (req.minRoleBand) {
      parts.push(`직급 대역: ${ROLE_BAND_LABELS[req.minRoleBand] || req.minRoleBand} 이상`);
    } else if (req.maxRoleBand) {
      parts.push(`직급 대역: ${ROLE_BAND_LABELS[req.maxRoleBand] || req.maxRoleBand} 이하`);
    }
    if (req.anyRealms && req.anyRealms.length) {
      parts.push("생활권: " + req.anyRealms.map((k) => LIFE_REALM_LABELS[k] || k).join("/"));
    }
    if (req.anyBodyClasses && req.anyBodyClasses.length) {
      parts.push("신체 분류: " + req.anyBodyClasses.map((k) => BODY_CLASS_LABELS[k] || k).join("/"));
    }
    if (req.anyOriginClasses && req.anyOriginClasses.length) {
      parts.push("출신 계급: " + req.anyOriginClasses.map((k) => ORIGIN_CLASS_LABELS[k] || k).join("/"));
    }
    if (req.anyHabitats && req.anyHabitats.length) {
      parts.push("거주 공간: " + req.anyHabitats.map((k) => HABITAT_LABELS[k] || k).join("/"));
    }
    if (req.maxCareerTier !== undefined) {
      parts.push(`진로 Tier ${req.maxCareerTier} 이하`);
    }
    if (req.allTags && req.allTags.length) {
      parts.push(req.allTags.map((t) => TAG_LABELS[t] || t).join(" & "));
    }
    if (req.anyTags && req.anyTags.length) {
      parts.push(req.anyTags.map((t) => TAG_LABELS[t] || t).join("/"));
    }
    if (req.minTagAge && typeof req.minTagAge === "object") {
      for (const [t, yrs] of Object.entries(req.minTagAge)) {
        parts.push(`${TAG_LABELS[t] || t} 경과 ${yrs}년+`);
      }
    }
    if (req.anyCareers && req.anyCareers.length) {
      parts.push("직군: " + req.anyCareers.map((id) => getCareerShortName(id)).join("/"));
    }
    if (req.anyTrees && req.anyTrees.length) {
      parts.push("세력: " + req.anyTrees.map((t) => TREE_NAME_BY_ID.get(t) || t).join("/"));
    }
    if (req.anyPastCareers && req.anyPastCareers.length) {
      parts.push("경력: " + req.anyPastCareers.map((id) => getCareerShortName(id)).join("/"));
    }
    if (req.anyChapters && req.anyChapters.length) {
      parts.push(
        "챕터: " +
          req.anyChapters
            .map((id) => {
              const ch = getChapter(id);
              return ch ? ch.name : id;
            })
            .join("/")
      );
    }
    if (req.anyWorlds && req.anyWorlds.length) {
      parts.push("행성: " + req.anyWorlds.map((id) => getWorld(id).name).join("/"));
    }
    if (req.anyHomeWorlds && req.anyHomeWorlds.length) {
      parts.push("출생지: " + req.anyHomeWorlds.map((id) => getWorld(id).name).join("/"));
    }
    if (req.anyWorldTags && req.anyWorldTags.length) {
      parts.push("행성 유형: " + req.anyWorldTags.map((wt) => WORLD_TAG_LABELS[wt] || wt).join("/"));
    }
    if (req.sceneNeeds && typeof req.sceneNeeds === "object") {
      const sn = req.sceneNeeds;
      const snParts = [];
      if (sn.minUrban) snParts.push(`${URBAN_LEVEL_LABELS[sn.minUrban] || sn.minUrban} 이상`);
      if (sn.hasManufactorum === true) snParts.push("공장 지대");
      else if (sn.hasManufactorum === false) snParts.push("비공업 지대");
      if (sn.hasCivicMarkets === true) snParts.push("민간 시장");
      else if (sn.hasCivicMarkets === false) snParts.push("민간 시장 없음");
      if (sn.hasSpaceportTraffic === true) snParts.push("우주항");
      else if (sn.hasSpaceportTraffic === false) snParts.push("우주항 없음");
      if (sn.frontline === true) snParts.push("분쟁 전선");
      else if (sn.frontline === false) snParts.push("비전선");
      if (Array.isArray(sn.anyClimates) && sn.anyClimates.length) {
        snParts.push(sn.anyClimates.map((c) => CLIMATE_LABELS[c] || c).join("/"));
      }
      if (Array.isArray(sn.excludeClimates) && sn.excludeClimates.length) {
        snParts.push(`${sn.excludeClimates.map((c) => CLIMATE_LABELS[c] || c).join("/")} 기후 제외`);
      }
      if (snParts.length) parts.push(`현장 환경: ${snParts.join(", ")}`);
    }
    if (req.maxYearsOnWorld !== undefined) {
      parts.push(`현재 행성 체류 ${req.maxYearsOnWorld}년 이내`);
    }
    if (req.firstVisitOnly === true) {
      parts.push("행성 첫 방문");
    }
    if (req.anySegmenta && req.anySegmenta.length) {
      parts.push(
        "성역: " +
          req.anySegmenta.map((sid) => (DATA.SEGMENTA[sid] && DATA.SEGMENTA[sid].name) || sid).join("/")
      );
    }
    if (req.anyFocus && req.anyFocus.length) {
      parts.push("초점: " + req.anyFocus.map((fid) => (FOCUSES[fid] && FOCUSES[fid].name) || fid).join("/"));
    }
    if (req.greatRift === true) parts.push("대균열 이후");
    if (req.greatRift === false) parts.push("대균열 이전");
    if (req.difficulty) parts.push(req.difficulty === "grimdark" ? "그림다크 모드" : "표준 모드");
    if (req.or && Array.isArray(req.or)) {
      const orText = req.or.map((sub) => describeReq(sub)).filter(Boolean).join(" 또는 ");
      if (orText) parts.push(`(${orText})`);
    }
    const hasPositive = parts.length > 0;
    if (!hasPositive) {
      if (req.excludeRealms && req.excludeRealms.length) {
        parts.push(req.excludeRealms.map((k) => `${LIFE_REALM_LABELS[k] || k} 제외`).join(", "));
      }
      if (req.excludeBodyClasses && req.excludeBodyClasses.length) {
        parts.push(req.excludeBodyClasses.map((k) => `${BODY_CLASS_LABELS[k] || k} 제외`).join(", "));
      }
      if (req.excludeOriginClasses && req.excludeOriginClasses.length) {
        parts.push(req.excludeOriginClasses.map((k) => `${ORIGIN_CLASS_LABELS[k] || k} 제외`).join(", "));
      }
      if (req.excludeHabitats && req.excludeHabitats.length) {
        parts.push(req.excludeHabitats.map((k) => `${HABITAT_LABELS[k] || k} 제외`).join(", "));
      }
      if (req.excludeTrees && req.excludeTrees.length) {
        parts.push(req.excludeTrees.map((t) => `${TREE_NAME_BY_ID.get(t) || t} 제외`).join(", "));
      }
      if (req.excludePastCareers && req.excludePastCareers.length) {
        parts.push(req.excludePastCareers.map((id) => `${getCareerShortName(id)} 경력 제외`).join(", "));
      }
      if (req.excludeChapters && req.excludeChapters.length) {
        parts.push(
          req.excludeChapters
            .map((id) => `${(getChapter(id) && getChapter(id).name) || id} 제외`)
            .join(", ")
        );
      }
      if (req.excludeWorlds && req.excludeWorlds.length) {
        parts.push(req.excludeWorlds.map((id) => `${getWorld(id).name} 제외`).join(", "));
      }
      if (req.excludeHomeWorlds && req.excludeHomeWorlds.length) {
        parts.push(req.excludeHomeWorlds.map((id) => `${getWorld(id).name} 출신 제외`).join(", "));
      }
      if (req.excludeWorldTags && req.excludeWorldTags.length) {
        parts.push(req.excludeWorldTags.map((wt) => `${WORLD_TAG_LABELS[wt] || wt} 제외`).join(", "));
      }
      if (req.excludeTags && req.excludeTags.length) {
        if (req.excludeTags.length > 4) {
          parts.push("특정 신분·이력 제외");
        } else {
          parts.push(req.excludeTags.map((t) => `${TAG_LABELS[t] || t} 불가`).join(", "));
        }
      }
    }
    return parts.join(" · ");
  }

  function describeUnmetReq(state, req) {
    if (!req || !state) return "조건 미충족";
    const tags = Array.isArray(state.tags) ? state.tags : [];
    const tagSet = new Set(tags);
    const curWorld = getWorld(state.worldId);
    const curHomeWorld = getWorld(state.homeWorldId || state.worldId);
    const curCareer = getCareer(state.careerId);
    const worldTags = (curWorld && Array.isArray(curWorld.tags)) ? curWorld.tags : [];
    const alignScores = normalizeAlignment(state);
    const alignInfo = getAlignmentInfo(state);
    const roleBand = computeRoleBand(state, curCareer, tagSet);
    const roleIdx = ROLE_BAND_ORDER.indexOf(roleBand);
    const socialTier = computeSocialTier(state, curCareer, tagSet);
    const socialIdx = SOCIAL_TIER_ORDER.indexOf(socialTier);
    const lifeRealm = computeLifeRealm(state, curCareer, curWorld, tagSet);
    const bodyClass = computeBodyClass(state, curCareer, tagSet);
    const originClass = computeOriginClass(state, tagSet);
    const habitat = computeHabitat(state, curCareer, curWorld, tagSet);
    const reasons = [];
    const pushReason = (msg) => {
      if (msg && !reasons.includes(msg) && reasons.length < 2) reasons.push(msg);
    };

    if (req.minAge !== undefined && (state.age || 0) < req.minAge) pushReason(`${req.minAge}세 이상 필요`);
    if (req.maxAge !== undefined && (state.age || 0) > req.maxAge) pushReason(`${req.maxAge}세 이하만 가능`);
    if (req.minYear !== undefined && (state.year || 0) < req.minYear) pushReason(`${formatImperialYear(req.minYear)} 이후 가능`);
    if (req.maxYear !== undefined && (state.year || 0) > req.maxYear) pushReason(`${formatImperialYear(req.maxYear)} 이전만 가능`);
    if (req.difficulty && (state.difficulty || "standard") !== req.difficulty) {
      pushReason(req.difficulty === "grimdark" ? "그림다크 모드 전용" : "표준 모드 전용");
    }
    if (req.gender && state.gender !== req.gender) pushReason(req.gender === "male" ? "남성 전용" : "여성 전용");
    if (req.stats && typeof req.stats === "object") {
      for (const [k, v] of Object.entries(req.stats)) {
        if (((state.stats && state.stats[k]) || 0) < v) {
          const meta = STAT_META[k];
          pushReason(`${meta ? meta.name : k} ${v} 필요`);
        }
      }
    }
    if (req.minFaith !== undefined && (state.faith || 0) < req.minFaith) pushReason(`신앙 ${req.minFaith} 필요`);
    if (req.maxFaith !== undefined && (state.faith || 0) > req.maxFaith) pushReason(`신앙 ${req.maxFaith} 이하 필요`);
    if (req.minCorruption !== undefined && (state.corruption || 0) < req.minCorruption) pushReason(`오염 ${req.minCorruption} 필요`);
    if (req.maxCorruption !== undefined && (state.corruption || 0) > req.maxCorruption) pushReason(`오염 ${req.maxCorruption} 이하 필요`);
    if (req.minWounds !== undefined && (state.wounds || 0) < req.minWounds) pushReason(`생명력 ${req.minWounds} 필요`);
    if (req.maxWounds !== undefined && (state.wounds || 0) > req.maxWounds) pushReason(`생명력 ${req.maxWounds} 이하 필요`);
    if (req.maxCareerTier !== undefined && ((curCareer && curCareer.tier) || 0) > req.maxCareerTier) {
      pushReason(`Tier ${req.maxCareerTier} 이하만 가능`);
    }
    if (req.anyCareers && req.anyCareers.length && !req.anyCareers.includes(state.careerId)) {
      pushReason(`${getCareerShortName(req.anyCareers[0])}${req.anyCareers.length > 1 ? " 등" : ""} 직군 필요`);
    }
    if (req.anyTrees && req.anyTrees.length && !req.anyTrees.includes(curCareer.tree)) {
      pushReason(`${TREE_NAME_BY_ID.get(req.anyTrees[0]) || req.anyTrees[0]} 소속 필요`);
    }
    if (req.anyPastCareers && req.anyPastCareers.length) {
      const hist = Array.isArray(state.careerHistory) ? state.careerHistory : [];
      if (!req.anyPastCareers.some((id) => hist.includes(id))) {
        pushReason(`${getCareerShortName(req.anyPastCareers[0])}${req.anyPastCareers.length > 1 ? " 등" : ""} 경력 필요`);
      }
    }
    if (req.excludePastCareers && req.excludePastCareers.length) {
      const hist = Array.isArray(state.careerHistory) ? state.careerHistory : [];
      const hitPast = req.excludePastCareers.find((id) => hist.includes(id));
      if (hitPast) pushReason(`${getCareerShortName(hitPast)} 경력 불가`);
    }
    if (req.anyChapters && req.anyChapters.length && (!state.chapterId || !req.anyChapters.includes(state.chapterId))) {
      const ch = getChapter(req.anyChapters[0]);
      pushReason(`${ch ? ch.name : req.anyChapters[0]} 소속 필요`);
    }
    if (req.anyWorlds && req.anyWorlds.length && !req.anyWorlds.includes(state.worldId)) {
      pushReason(`${getWorld(req.anyWorlds[0]).name} 체류 필요`);
    }
    if (req.anyHomeWorlds && req.anyHomeWorlds.length && !req.anyHomeWorlds.includes(curHomeWorld.id)) {
      pushReason(`${getWorld(req.anyHomeWorlds[0]).name} 출신 필요`);
    }
    if (req.anyWorldTags && req.anyWorldTags.length && !req.anyWorldTags.some((wt) => worldTags.includes(wt))) {
      pushReason(`${WORLD_TAG_LABELS[req.anyWorldTags[0]] || req.anyWorldTags[0]} 행성 필요`);
    }
    if (req.anySegmenta && req.anySegmenta.length && !req.anySegmenta.includes(state.segmentum)) {
      const sObj = DATA.SEGMENTA && DATA.SEGMENTA[req.anySegmenta[0]];
      pushReason(`${(sObj && sObj.name) || req.anySegmenta[0]} 성역 필요`);
    }
    if (req.anyFocus && req.anyFocus.length && !req.anyFocus.includes(state.focus)) {
      const fObj = FOCUSES[req.anyFocus[0]];
      pushReason(`${(fObj && fObj.name) || req.anyFocus[0]} 초점 필요`);
    }
    if (req.allTags && req.allTags.length) {
      for (const t of req.allTags) {
        if (!tagSet.has(t)) pushReason(`${TAG_LABELS[t] || t} 필요`);
      }
    }
    if (req.anyTags && req.anyTags.length && !req.anyTags.some((t) => tagSet.has(t))) {
      pushReason(`${TAG_LABELS[req.anyTags[0]] || req.anyTags[0]}${req.anyTags.length > 1 ? " 등" : ""} 필요`);
    }
    if (req.minTagAge && typeof req.minTagAge === "object") {
      const acqMap = state.tagAcquiredAge && typeof state.tagAcquiredAge === "object" ? state.tagAcquiredAge : {};
      for (const [t, yrs] of Object.entries(req.minTagAge)) {
        if (!tagSet.has(t)) pushReason(`${TAG_LABELS[t] || t} 필요`);
        else if ((state.age || 0) - (Number.isFinite(acqMap[t]) ? acqMap[t] : 0) < yrs) {
          pushReason(`${TAG_LABELS[t] || t} ${yrs}년 경과 필요`);
        }
      }
    }
    if (req.minAlign && typeof req.minAlign === "object") {
      for (const [k, v] of Object.entries(req.minAlign)) {
        if ((alignScores[k] || 0) < v) {
          pushReason(`${(ALIGNMENT_META[k] && ALIGNMENT_META[k].name) || k} 성향 ${v} 필요`);
        }
      }
    }
    if (req.maxAlign && typeof req.maxAlign === "object") {
      for (const [k, v] of Object.entries(req.maxAlign)) {
        if ((alignScores[k] || 0) > v) {
          pushReason(`${(ALIGNMENT_META[k] && ALIGNMENT_META[k].name) || k} 성향 ${v} 이하 필요`);
        }
      }
    }
    if (req.anyDominantAlign && req.anyDominantAlign.length && !req.anyDominantAlign.includes(alignInfo.dominant)) {
      const name = req.anyDominantAlign[0] === "neutral"
        ? "중립"
        : ((ALIGNMENT_META[req.anyDominantAlign[0]] && ALIGNMENT_META[req.anyDominantAlign[0]].name) || req.anyDominantAlign[0]);
      pushReason(`${name} 성향 필요`);
    }
    if (req.minSocialTier) {
      const needS = SOCIAL_TIER_ORDER.indexOf(req.minSocialTier);
      if (needS >= 0 && socialIdx < needS) pushReason(`${SOCIAL_TIER_LABELS[req.minSocialTier] || req.minSocialTier} 이상 필요`);
    }
    if (req.maxSocialTier) {
      const maxS = SOCIAL_TIER_ORDER.indexOf(req.maxSocialTier);
      if (maxS >= 0 && socialIdx > maxS) pushReason(`${SOCIAL_TIER_LABELS[req.maxSocialTier] || req.maxSocialTier} 이하만 가능`);
    }
    if (req.anySocialTiers && req.anySocialTiers.length && !req.anySocialTiers.includes(socialTier)) {
      pushReason(`${SOCIAL_TIER_LABELS[req.anySocialTiers[0]] || req.anySocialTiers[0]} 계층 필요`);
    }
    if (req.minRoleBand) {
      const needIdx = ROLE_BAND_ORDER.indexOf(req.minRoleBand);
      if (needIdx >= 0 && roleIdx < needIdx) pushReason(`${ROLE_BAND_LABELS[req.minRoleBand] || req.minRoleBand} 이상 필요`);
    }
    if (req.maxRoleBand) {
      const maxIdx = ROLE_BAND_ORDER.indexOf(req.maxRoleBand);
      if (maxIdx >= 0 && roleIdx > maxIdx) pushReason(`${ROLE_BAND_LABELS[req.maxRoleBand] || req.maxRoleBand} 이하만 가능`);
    }
    if (req.anyRealms && req.anyRealms.length && !req.anyRealms.includes(lifeRealm)) {
      pushReason(`${LIFE_REALM_LABELS[req.anyRealms[0]] || req.anyRealms[0]} 필요`);
    }
    if (req.excludeRealms && req.excludeRealms.length && req.excludeRealms.includes(lifeRealm)) {
      pushReason("현재 생활권 불가");
    }
    if (req.anyBodyClasses && req.anyBodyClasses.length && !req.anyBodyClasses.includes(bodyClass)) {
      pushReason(`${BODY_CLASS_LABELS[req.anyBodyClasses[0]] || req.anyBodyClasses[0]} 필요`);
    }
    if (req.excludeBodyClasses && req.excludeBodyClasses.length && req.excludeBodyClasses.includes(bodyClass)) {
      pushReason("현재 신체 분류 불가");
    }
    if (req.anyOriginClasses && req.anyOriginClasses.length && !req.anyOriginClasses.includes(originClass)) {
      pushReason(`${ORIGIN_CLASS_LABELS[req.anyOriginClasses[0]] || req.anyOriginClasses[0]} 출신 필요`);
    }
    if (req.excludeOriginClasses && req.excludeOriginClasses.length && req.excludeOriginClasses.includes(originClass)) {
      pushReason("현재 출신 계층 불가");
    }
    if (req.anyHabitats && req.anyHabitats.length && !req.anyHabitats.includes(habitat)) {
      pushReason(`${HABITAT_LABELS[req.anyHabitats[0]] || req.anyHabitats[0]} 환경 필요`);
    }
    if (req.excludeHabitats && req.excludeHabitats.length && req.excludeHabitats.includes(habitat)) {
      pushReason("현재 서식 환경 불가");
    }
    if (req.greatRift === true && !(state.globalFlags && state.globalFlags.greatRiftOpened)) {
      pushReason("대균열 이후 가능");
    }
    if (req.greatRift === false && state.globalFlags && state.globalFlags.greatRiftOpened) {
      pushReason("대균열 이전만 가능");
    }
    if (req.excludeTags && req.excludeTags.length) {
      const hitTag = req.excludeTags.find((t) => tagSet.has(t));
      if (hitTag) {
        const lbl = TAG_LABELS[hitTag] || hitTag;
        pushReason(lbl.length <= 16 ? `${lbl} 불가` : "현재 상태 불가");
      }
    }
    if (req.excludeTrees && req.excludeTrees.length && req.excludeTrees.includes(curCareer.tree)) {
      pushReason("현재 소속 기관 불가");
    }
    if (req.excludeWorlds && req.excludeWorlds.length && req.excludeWorlds.includes(state.worldId)) {
      pushReason("현재 행성 불가");
    }
    if (req.excludeHomeWorlds && req.excludeHomeWorlds.length && req.excludeHomeWorlds.includes(curHomeWorld.id)) {
      pushReason("출생 행성 불가");
    }
    if (req.excludeChapters && req.excludeChapters.length && state.chapterId && req.excludeChapters.includes(state.chapterId)) {
      pushReason("현재 챕터 불가");
    }
    if (req.minLifeRatio !== undefined || req.maxLifeRatio !== undefined) {
      pushReason("해당 생애 구간 전용");
    }
    if (req.maxYearsOnWorld !== undefined) {
      pushReason(`행성 체류 ${req.maxYearsOnWorld}년 이내 가능`);
    }
    if (req.firstVisitOnly === true) {
      pushReason("행성 초회 방문 전용");
    }
    if (req.sceneNeeds && typeof req.sceneNeeds === "object") {
      pushReason("현장 행성 조건 미충족");
    }
    if (reasons.length === 0 && Array.isArray(req.or) && req.or.length > 0) {
      const branchDesc = describeUnmetReq(state, req.or[0]);
      if (branchDesc && branchDesc !== "조건 미충족") pushReason(branchDesc);
    }
    if (reasons.length === 0) {
      const desc = describeReq(req);
      if (desc) {
        if (desc.length <= 48) return desc;
        const cut = desc.slice(0, 48);
        const lastSpace = cut.lastIndexOf(" ");
        return (lastSpace >= 20 ? cut.slice(0, lastSpace) : cut).trim();
      }
    }
    return reasons.length > 0 ? reasons.join(" · ") : "조건 미충족";
  }

  return {
    SAVE_VERSION,
    STANCES,
    BOND_TAG_KEYS,
    BOND_ALLOWED_JOSA_PAIRS,
    ALIGNMENT_KEYS,
    ALIGNMENT_META,
    SOCIAL_TIER_ORDER,
    SOCIAL_TIER_LABELS,
    ROLE_BAND_ORDER,
    ROLE_BAND_LABELS,
    URBAN_LEVEL_ORDER,
    URBAN_LEVEL_LABELS,
    CLIMATE_LABELS,
    LIFE_REALM_KEYS,
    LIFE_REALM_LABELS,
    BODY_CLASS_KEYS,
    BODY_CLASS_LABELS,
    ORIGIN_CLASS_KEYS,
    ORIGIN_CLASS_LABELS,
    HABITAT_KEYS,
    HABITAT_LABELS,
    FACTION_ENDING_KEYS,
    STAT_META,
    FOCUSES,
    QUARTER_LABELS,
    TAG_LABELS,
    WORLD_TAG_LABELS,
    WORLD_BY_ID,
    ORIGIN_BY_ID,
    TRAIT_BY_ID,
    CAREER_BY_ID,
    CHAR_BY_ID,
    CHAPTER_BY_ID,
    TREE_NAME_BY_ID,
    getWorld,
    getOrigin,
    getTrait,
    getCareer,
    getCharacter,
    getChapter,
    getCareerShortName,
    computeSocialTier,
    computeRoleBand,
    computeLifeRealm,
    computeBodyClass,
    isImmortalBodyClass,
    computeLifeChapterLabel,
    computeOriginClass,
    computeHabitat,
    resolveFactionEndingKey,
    formatImperialYear,
    formatImperialDate,
    formatBondTagLabel,
    getWorldShortTag,
    hasBatchim,
    josa,
    normalizeAlignment,
    getAlignmentInfo,
    describeReq,
    describeUnmetReq
  };
}
