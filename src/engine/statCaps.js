// 종족 · 계급 · 전공 · 모성 · 선천 재능 · 후천 특성 이중 스탯 상한 및 특전 SSOT (Stage 21 · Stage 23.5)
import { STAT_META, clamp, computeBodyClass } from "./formatters.js";
import { isIncorruptibleTags } from "./careerRules.js";

export const PHYSICAL_STATS = new Set(["WS", "BS", "T", "Ag"]);
export const MENTAL_STATS = new Set(["Int", "WP", "Fel", "Inf"]);

// 4대 규격 외 특이점 태그 효과 (출생 자질과 중복 적용 방지를 위해 별도 맵으로 관리)
export const ANOMALY_TAG_EFFECTS = {
  alpha_plus_psyker: {
    key: "alpha_plus_psyker",
    name: "알파 플러스 사이커",
    summary: "의지 상한 +20 · 지성 상한 +8",
    capMods: { WP: 20, Int: 8 }
  },
  freak_physique: {
    key: "freak_physique",
    name: "규격 외 피지컬",
    summary: "백병·강인 상한 +14 · 민첩 상한 +12 · 사격 상한 +8",
    capMods: { WS: 14, BS: 8, T: 14, Ag: 12 }
  },
  savant_genius: {
    key: "savant_genius",
    name: "전략·지성 사반트",
    summary: "지성·교섭 상한 +16 · 권위 상한 +10",
    capMods: { Int: 16, Fel: 16, Inf: 10 }
  },
  omega_pariah: {
    key: "omega_pariah",
    name: "절대 무혼(오메가-마이너스)",
    summary: "의지 상한 +18 · 교섭 상한 -20 · 워프 오염 85% 감쇠",
    capMods: { WP: 18, Fel: -20 }
  }
};

export function getAwakenedAnomalies(state) {
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  const birthTraitId = (state && state.traitId) || "none";
  const res = [];
  for (const [key, eff] of Object.entries(ANOMALY_TAG_EFFECTS)) {
    if (tags.includes(key) && birthTraitId !== key) {
      res.push(eff);
    }
  }
  return res;
}

// 12대 후천 특성 (긍정 6 · 부정 6) — 치유/극복/상실(removeTags)과 실시간 연동
export const ACQUIRED_TRAIT_EFFECTS = {
  iron_nerves: {
    key: "iron_nerves",
    name: "강철의 신경",
    kind: "positive",
    summary: "의지 상한 +4 · 공포/의지 판정 +5",
    capMods: { WP: 4 },
    checkMods: { WP: 5 }
  },
  blade_master: {
    key: "blade_master",
    name: "검성의 경지",
    kind: "positive",
    summary: "백병 상한 +5 · 백병 판정 +5",
    capMods: { WS: 5 },
    checkMods: { WS: 5 }
  },
  deadeye_marksman: {
    key: "deadeye_marksman",
    name: "백발백중 명사수",
    kind: "positive",
    summary: "사격 상한 +5 · 사격 판정 +5",
    capMods: { BS: 5 },
    checkMods: { BS: 5 }
  },
  silver_tongue: {
    key: "silver_tongue",
    name: "은빛 혀",
    kind: "positive",
    summary: "교섭 상한 +5 · 권위 상한 +4 · 교섭 판정 +5",
    capMods: { Fel: 5, Inf: 4 },
    checkMods: { Fel: 5 }
  },
  tactician_eye: {
    key: "tactician_eye",
    name: "백전노장의 전술안",
    kind: "positive",
    summary: "지성 상한 +5 · 지성 판정 +5",
    capMods: { Int: 5 },
    checkMods: { Int: 5 }
  },
  battle_hardened: {
    key: "battle_hardened",
    name: "백전의 생존자",
    kind: "positive",
    summary: "강인 상한 +5 · 환경 위험 25% 경감",
    capMods: { T: 5 },
    hazardMult: 0.75
  },
  crippled_limb: {
    key: "crippled_limb",
    name: "불구",
    kind: "negative",
    summary: "민첩 상한 -8 · 백병 상한 -5 (기계교 의체로 치유 가능)",
    capMods: { Ag: -8, WS: -5 }
  },
  shell_shocked: {
    key: "shell_shocked",
    name: "포탄 충격",
    kind: "negative",
    summary: "의지 상한 -8 · 공포/의지 판정 -6 (성당 정화 고행으로 극복 가능)",
    capMods: { WP: -8 },
    checkMods: { WP: -6 }
  },
  warp_scarred: {
    key: "warp_scarred",
    name: "워프 흉터",
    kind: "negative",
    summary: "교섭 상한 -6 · 연간 오염 +1 (성당 정화 고행으로 정화 가능)",
    capMods: { Fel: -6 },
    corrDelta: 1
  },
  chronic_toxins: {
    key: "chronic_toxins",
    name: "만성 독소",
    kind: "negative",
    summary: "강인 상한 -7 · 연간 회복 -1 (의체/리주버냇으로 치유 가능)",
    capMods: { T: -7 },
    healMod: -1
  },
  notorious_ruthless: {
    key: "notorious_ruthless",
    name: "악명 높은 냉혈한",
    kind: "negative",
    summary: "교섭 상한 -6 · 권위 상한 +4",
    capMods: { Fel: -6, Inf: 4 }
  },
  imperial_debt: {
    key: "imperial_debt",
    name: "거액의 채무",
    kind: "negative",
    summary: "권위 상한 -8 · 권위 판정 -5",
    capMods: { Inf: -8 },
    checkMods: { Inf: -5 }
  }
};

export const ACQUIRED_TRAIT_KEYS = Object.keys(ACQUIRED_TRAIT_EFFECTS);

export function getAcquiredTraits(state) {
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  const res = [];
  for (let i = 0; i < tags.length; i++) {
    const eff = ACQUIRED_TRAIT_EFFECTS[tags[i]];
    if (eff) res.push(eff);
  }
  return res;
}

// v3.0 Phase 2: 불가역 영구 상흔 5종 — 치유 가능 후천 특성 12종과 분리 관리 (Gate 9H 비오염 · removeTags/의체/고행/리주버냇 제거 불가)
export const PERMANENT_SCAR_EFFECTS = {
  scar_phantom_pain: {
    key: "scar_phantom_pain",
    name: "환상통",
    kind: "scar",
    summary: "민첩 상한 -3 · 백병 상한 -2 · 백병 판정 -2 (치유 불가)",
    capMods: { Ag: -3, WS: -2 },
    checkMods: { WS: -2 }
  },
  scar_trench_lung: {
    key: "scar_trench_lung",
    name: "참호 폐 손상",
    kind: "scar",
    summary: "강인 상한 -4 · 연간 자연 회복 -1 (치유 불가)",
    capMods: { T: -4 },
    healMod: -1
  },
  scar_burn_brand: {
    key: "scar_burn_brand",
    name: "화상 낙인",
    kind: "scar",
    summary: "교섭 상한 -4 · 권위 상한 +2 · 교섭 -2 / 권위 +2 (치유 불가)",
    capMods: { Fel: -4, Inf: 2 },
    checkMods: { Fel: -2, Inf: 2 }
  },
  scar_warp_tinnitus: {
    key: "scar_warp_tinnitus",
    name: "워프 이명",
    kind: "scar",
    summary: "의지 상한 -3 · 지성 상한 -2 · 의지 판정 -3 (치유 불가)",
    capMods: { WP: -3, Int: -2 },
    checkMods: { WP: -3 }
  },
  scar_blood_feud: {
    key: "scar_blood_feud",
    name: "피의 원한",
    kind: "scar",
    summary: "교섭 상한 -3 · 권위 -2 / 의지 +2 · 연간 정적 +1 (치유 불가)",
    capMods: { Fel: -3 },
    checkMods: { Inf: -2, WP: 2 }
  }
};

export const PERMANENT_SCAR_KEYS = Object.keys(PERMANENT_SCAR_EFFECTS);

export function isPermanentScarTag(tag) {
  return typeof tag === "string" && Object.prototype.hasOwnProperty.call(PERMANENT_SCAR_EFFECTS, tag);
}

export function getPermanentScars(state) {
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  const res = [];
  for (let i = 0; i < tags.length; i++) {
    const eff = PERMANENT_SCAR_EFFECTS[tags[i]];
    if (eff) res.push(eff);
  }
  return res;
}

export function getSpecialtyStatSet(career) {
  const set = new Set();
  if (!career) return set;
  if (career.annualGrowth) {
    for (const [k, v] of Object.entries(career.annualGrowth)) {
      if (v > 0) set.add(k);
    }
  }
  if (career.req && career.req.stats) {
    for (const [k, v] of Object.entries(career.req.stats)) {
      if (v > 0) set.add(k);
    }
  }
  return set;
}

function isChildApprentice(state, tags) {
  if (!state || state.careerId !== "child") return false;
  return (
    state.age >= 14 &&
    (tags.includes("noble") || tags.includes("schola") || tags.includes("terra_elite") || tags.includes("knight_blood"))
  );
}

function getBasePhysicalCap(state, career, tags) {
  const cid = (career && career.id) || (state && state.careerId) || "child";
  const tree = (career && career.tree) || "civil";
  const tier = (career && career.tier) || 1;
  const bodyClass = computeBodyClass(state, career);

  if (cid === "child") {
    return isChildApprentice(state, tags) ? 54 : 44;
  }
  if (cid === "daemon_prince" || tags.includes("daemon_prince") || bodyClass === "daemonic") {
    return 100;
  }
  if (cid === "living_saint" || tags.includes("living_saint")) {
    return 92;
  }
  if (tree === "custodes" || tags.includes("custodes")) {
    if (cid === "custodes_captain_general") return 100;
    if (cid === "custodes_warden" || cid === "custodes_shield_captain") return 95;
    return 90;
  }
  if (tree === "grey_knights" || tags.includes("grey_knight")) {
    if (cid === "gk_supreme_grand_master") return 94;
    if (cid === "gk_paladin" || cid === "gk_grand_master") return 90;
    return 84;
  }
  if (
    tree === "astartes" ||
    tags.includes("astartes") ||
    cid === "renegade_marine" ||
    cid === "chaos_lord" ||
    tags.includes("renegade_marine") ||
    tags.includes("chaos_lord")
  ) {
    let base = 82;
    if (cid === "chapter_master" || bodyClass === "dreadnought" || tags.includes("dreadnought")) base = 92;
    else if (cid === "astartes_veteran" || cid === "astartes_captain" || cid === "chaos_lord" || tags.includes("chaos_lord")) base = 88;
    else if (cid === "astartes_scout") base = 74;
    if (tags.includes("primaris")) base = Math.min(94, base + 2);
    return base;
  }
  if (tree === "officio_assassinorum" || tags.includes("assassin")) {
    if (cid === "grand_master_of_assassins") return 82;
    if (cid === "assassin_operative") return 78;
    return 66;
  }
  if (cid === "saint_vessel" || tags.includes("saint_vessel")) {
    return 74;
  }
  if (cid === "chaos_cultist") return 58;
  if (cid === "chaos_champion") return 66;

  // 일반 필멸자
  if (tier >= 6) return 70;
  if (tier >= 4) return 66;
  if (tier === 3) return 62;
  return 55;
}

function getBaseMentalCap(state, career, statKey, tags) {
  const cid = (career && career.id) || (state && state.careerId) || "child";
  const tree = (career && career.tree) || "civil";
  const tier = (career && career.tier) || 1;
  const specSet = getSpecialtyStatSet(career);
  const isSpec = specSet.has(statKey);

  if (cid === "child") {
    if (isChildApprentice(state, tags)) return 56;
    return isSpec ? 46 : 42;
  }
  if (cid === "daemon_prince" || tags.includes("daemon_prince")) {
    return 100;
  }
  if (tree === "grey_knights" && statKey === "WP") {
    if (cid === "gk_supreme_grand_master") return 98;
    if (cid === "gk_paladin" || cid === "gk_grand_master") return 94;
    return 86;
  }

  let cap;
  if (tier >= 6) cap = isSpec ? 100 : 80;
  else if (tier === 5) cap = isSpec ? 92 : 74;
  else if (tier === 4) {
    if (isSpec && (cid === "militarum_general" || cid === "primaris_psyker" || cid === "assassin_operative")) {
      cap = 88;
    } else {
      cap = isSpec ? 82 : 66;
    }
  } else if (tier === 3) {
    cap = isSpec ? 72 : 58;
  } else {
    cap = isSpec ? 60 : 50;
  }

  // T5 특화 예외 (기계교 Int, 성녀 그릇 WP)
  if (tier === 5) {
    if (tree === "mechanicus" && statKey === "Int") cap = Math.max(cap, 94);
    if (cid === "saint_vessel" && statKey === "WP") cap = Math.max(cap, 94);
  }
  return cap;
}

export function getStatCap(state, statKey, deps) {
  if (!state || !STAT_META[statKey]) return 100;
  const getWorld = deps && deps.getWorld;
  const getCareer = deps && deps.getCareer;
  const getTrait = deps && deps.getTrait;

  const career = getCareer ? getCareer(state.careerId) : null;
  const homeWorld = getWorld ? getWorld(state.homeWorldId || state.worldId) : null;
  const trait = getTrait ? getTrait(state.traitId || "none") : null;
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const cid = (career && career.id) || state.careerId || "child";
  const tree = (career && career.tree) || "civil";
  const tier = (career && career.tier) || 1;
  const isPhysical = PHYSICAL_STATS.has(statKey);

  let baseCap = isPhysical
    ? getBasePhysicalCap(state, career, tags)
    : getBaseMentalCap(state, career, statKey, tags);

  // 특이 직군/장비/의체 보정
  if (cid === "assassin_operative" && (statKey === "Ag" || statKey === "WS")) {
    baseCap = Math.max(baseCap, 80);
  }
  const hasBionic = tags.includes("bionic") || tree === "mechanicus" || (state.augmeticsCount || 0) > 0;
  if (hasBionic && (statKey === "T" || statKey === "BS") && cid !== "child") {
    if (baseCap < 85) baseCap += 5;
  }
  const hasPowerArmor =
    tags.includes("power_armor") ||
    (tree === "sororitas" && tier >= 4) ||
    (tree === "imperial_knight" && tier >= 4);
  if (hasPowerArmor && (statKey === "WS" || statKey === "BS") && cid !== "child") {
    if (baseCap < 85) baseCap += 2;
  }

  // 모성 평생 특전 capMods
  const worldMod = (homeWorld && homeWorld.capMods && homeWorld.capMods[statKey]) || 0;
  // 선천 재능 capMods
  const traitMod = (trait && trait.capMods && trait.capMods[statKey]) || 0;
  // 후천 각성 특이점 태그 capMods (출생 자질과 동일 ID면 중복 가산 금지)
  let anomalyTagMod = 0;
  for (const [aKey, aEff] of Object.entries(ANOMALY_TAG_EFFECTS)) {
    if (tags.includes(aKey) && (!trait || trait.id !== aKey)) {
      anomalyTagMod += (aEff.capMods && aEff.capMods[statKey]) || 0;
    }
  }
  // 12종 후천 특성 + 불가역 영구 상흔 5종 capMods
  let acquiredMod = 0;
  for (let i = 0; i < tags.length; i++) {
    const eff = ACQUIRED_TRAIT_EFFECTS[tags[i]] || PERMANENT_SCAR_EFFECTS[tags[i]];
    if (eff && eff.capMods && eff.capMods[statKey]) {
      acquiredMod += eff.capMods[statKey];
    }
  }

  let total = baseCap + worldMod + traitMod + anomalyTagMod + acquiredMod;

  // 종족별 중첩 상한 안전선: 일반 필멸자(초인/암살청/성녀그릇 제외)는 모성+재능+후천 중첩 시에도 초인 영역 침범 차단
  const isSuperOrSpecialBody =
    cid === "daemon_prince" ||
    cid === "living_saint" ||
    cid === "saint_vessel" ||
    Boolean(career && career.isTranshuman) ||
    tree === "custodes" ||
    tree === "grey_knights" ||
    tree === "astartes" ||
    tree === "officio_assassinorum" ||
    tags.includes("astartes") ||
    tags.includes("custodes") ||
    tags.includes("grey_knight") ||
    tags.includes("living_saint") ||
    tags.includes("daemon_prince") ||
    tags.includes("renegade_marine") ||
    tags.includes("chaos_lord") ||
    tags.includes("assassin");

  if (isPhysical && !isSuperOrSpecialBody && cid !== "child") {
    const hasFreak = tags.includes("freak_physique") || (trait && trait.id === "freak_physique");
    const mortalCeiling = hasFreak ? 86 : 76;
    if (total > mortalCeiling) total = mortalCeiling;
  }

  // v3.0 Phase 1 제국 현실성 가드: 무혼(블랭크/오메가 파리아)은 본능적 불쾌감으로 인해 매력(Fel) 하드 캡 적용
  if (statKey === "Fel") {
    if (tags.includes("omega_pariah") || (trait && trait.id === "omega_pariah")) {
      total = Math.min(total, 35);
    } else if (tags.includes("blank") || (trait && trait.id === "blank")) {
      total = Math.min(total, 45);
    }
  }

  return clamp(Math.round(total), 20, 100);
}

/** @returns {Record<string, number>} */
export function getAllStatCaps(state, deps) {
  /** @type {Record<string, number>} */
  const caps = {};
  for (const key of Object.keys(STAT_META)) {
    caps[key] = getStatCap(state, key, deps);
  }
  return caps;
}

export const CAREER_DOCTRINES = {
  civil: {
    key: "civil",
    name: "제국 길드의 실무",
    summary: "교섭 판정 +4 · 상공 길드 인맥 우대 · 특화 초점: 인맥과 출세 도모",
    checkMods: { Fel: 4 },
    focusId: "politics",
    focusLabel: "길드 인맥"
  },
  schola_cadet: {
    key: "schola_cadet",
    name: "스콜라 프로제니움 규율",
    summary: "의지 판정 +4 · 엘리트 기관 입단 심사 +8% · 특화 초점: 학문과 기계 교리",
    checkMods: { WP: 4 },
    focusId: "lore",
    focusLabel: "스콜라 교과"
  },
  underworld: {
    key: "underworld",
    name: "언더하이브의 생존술",
    summary: "민첩 판정 +4 · 환경 위험 15% 경감 · 특화 초점: 생존과 보양",
    checkMods: { Ag: 4 },
    hazardMult: 0.85,
    focusId: "survival",
    focusLabel: "지하 은신"
  },
  militarum: {
    key: "militarum",
    name: "제국의 망치",
    summary: "사격 판정 +4 · 전선 환경 위험 15% 경감 · 특화 초점: 전투 훈련",
    checkMods: { BS: 4 },
    hazardMult: 0.85,
    focusId: "combat",
    focusLabel: "야전 실탄 훈련"
  },
  commissariat: {
    key: "commissariat",
    name: "즉결 처형과 군기",
    summary: "의지 판정 +5 · 교조 신념 유지 · 특화 초점: 황제 신앙과 기도",
    checkMods: { WP: 5 },
    focusId: "faith",
    focusLabel: "연대 군기"
  },
  sororitas: {
    key: "sororitas",
    name: "순교자의 성화",
    summary: "의지 판정 +5 · 신앙 60+ 시 워프 오염 25% 경감 · 특화 초점: 황제 신앙과 기도",
    checkMods: { WP: 5 },
    faithCorrMult: 0.75,
    focusId: "faith",
    focusLabel: "축성 기도"
  },
  ecclesiarchy: {
    key: "ecclesiarchy",
    name: "임페리얼 크리드 설교",
    summary: "교섭 판정 +5 · 신앙 성장 우대 · 특화 초점: 황제 신앙과 기도",
    checkMods: { Fel: 5 },
    focusId: "faith",
    focusLabel: "대성당 설교"
  },
  astartes: {
    key: "astartes",
    name: "죽음의 천사 전술",
    summary: "백병·사격 판정 +5 · 포탄 충격 면역 · 특화 초점: 전투 훈련",
    checkMods: { WS: 5, BS: 5 },
    focusId: "combat",
    focusLabel: "무기고 실전"
  },
  grey_knights: {
    key: "grey_knights",
    name: "타이탄 666의 이지스",
    summary: "의지·백병 판정 +6 · 워프 오염 완전 면역 · 특화 초점: 황제 신앙과 기도",
    checkMods: { WP: 6, WS: 6 },
    focusId: "faith",
    focusLabel: "666 정화 명상"
  },
  custodes: {
    key: "custodes",
    name: "만 명의 황금 수호",
    summary: "백병·지성 판정 +6 · 워프 오염 완전 면역 · 특화 초점: 전투 훈련",
    checkMods: { WS: 6, Int: 6 },
    focusId: "combat",
    focusLabel: "황궁 연무"
  },
  inquisition: {
    key: "inquisition",
    name: "로제트의 절대 권위",
    summary: "지성·권위 판정 +5 · 비밀 첩보망 운용 · 특화 초점: 인맥과 출세 도모",
    checkMods: { Int: 5, Inf: 5 },
    focusId: "politics",
    focusLabel: "비밀 첩보망"
  },
  mechanicus: {
    key: "mechanicus",
    name: "옴니시아의 누스피어",
    summary: "지성 판정 +5 · 기계교 의체 무료(8년 간격) · 특화 초점: 학문과 기계 교리",
    checkMods: { Int: 5 },
    focusId: "lore",
    focusLabel: "누스피어 해독"
  },
  navy: {
    key: "navy",
    name: "성간 함대 포격",
    summary: "사격·지성 판정 +4 · 보이드 항행 적응 · 특화 초점: 전투 훈련",
    checkMods: { BS: 4, Int: 4 },
    focusId: "combat",
    focusLabel: "함교 포격술"
  },
  arbites: {
    key: "arbites",
    name: "렉스 임페리알리스 집행",
    summary: "의지·백병 판정 +4 · 치안 진압 권위 · 특화 초점: 전투 훈련",
    checkMods: { WP: 4, WS: 4 },
    focusId: "combat",
    focusLabel: "제국법 집행"
  },
  administratum: {
    key: "administratum",
    name: "십일조와 관료망",
    summary: "지성·권위 판정 +4 · 제국 행정망 장악 · 특화 초점: 학문과 기계 교리",
    checkMods: { Int: 4, Inf: 4 },
    focusId: "lore",
    focusLabel: "십일조 감사"
  },
  governor: {
    key: "governor",
    name: "행성 통치권",
    summary: "권위·교섭 판정 +5 · 궁정·귀족 의회 장악 · 특화 초점: 인맥과 출세 도모",
    checkMods: { Inf: 5, Fel: 5 },
    focusId: "politics",
    focusLabel: "첨탑 궁정 통치"
  },
  rt_seneschal: {
    key: "rt_seneschal",
    name: "무역 영장의 참모",
    summary: "교섭·권위 판정 +5 · 변경 교역·외교 실무 우대 · 특화 초점: 인맥과 출세 도모",
    checkMods: { Fel: 5, Inf: 5 },
    focusId: "politics",
    focusLabel: "변경 교역"
  },
  rogue_trader: {
    key: "rogue_trader",
    name: "무역 영장의 자유",
    summary: "교섭·권위 판정 +5 · 은하 전역 즉시 출항 · 특화 초점: 인맥과 출세 도모",
    checkMods: { Fel: 5, Inf: 5 },
    focusId: "politics",
    focusLabel: "변경 항로 개척"
  },
  psyker: {
    key: "psyker",
    name: "영혼 결속의 제동",
    summary: "의지·지성 판정 +5 · 워프 폭주 저항 · 특화 초점: 학문과 기계 교리",
    checkMods: { WP: 5, Int: 5 },
    focusId: "lore",
    focusLabel: "사이킥 제동"
  },
  navis_navigator: {
    key: "navis_navigator",
    name: "제3의 눈 워프 조타",
    summary: "의지·지성 판정 +5 · 아스트로노미칸 항로 독해 · 특화 초점: 학문과 기계 교리",
    checkMods: { WP: 5, Int: 5 },
    focusId: "lore",
    focusLabel: "워프 항로 측량"
  },
  officio_assassinorum: {
    key: "officio_assassinorum",
    name: "침묵의 일격",
    summary: "민첩·사격 판정 +6 · 은밀 침투 전문 · 특화 초점: 전투 훈련",
    checkMods: { Ag: 6, BS: 6 },
    focusId: "combat",
    focusLabel: "은밀 침투"
  },
  imperial_knight: {
    key: "imperial_knight",
    name: "기계령의 기사도",
    summary: "백병·의지 판정 +5 · 기사 가문 명예 결투 우대 · 특화 초점: 전투 훈련",
    checkMods: { WS: 5, WP: 5 },
    focusId: "combat",
    focusLabel: "기계령 동조"
  },
  saint_vessel: {
    key: "saint_vessel",
    name: "성광의 그릇",
    summary: "의지·교섭 판정 +6 · 성광 승천 지향 · 특화 초점: 황제 신앙과 기도",
    checkMods: { WP: 6, Fel: 6 },
    focusId: "faith",
    focusLabel: "성광 기적 순례"
  },
  living_saint: {
    key: "living_saint",
    name: "황제의 성광 현현",
    summary: "의지·교섭 판정 +6 · 워프 오염 완전 면역 · 특화 초점: 황제 신앙과 기도",
    checkMods: { WP: 6, Fel: 6 },
    focusId: "faith",
    focusLabel: "성광 기적 순례"
  },
  living_saint_wrath: {
    key: "living_saint_wrath",
    name: "심판의 성광",
    summary: "백병·의지 판정 +8 · 워프 오염 완전 면역 · 특화 초점: 황제 신앙과 기도",
    checkMods: { WS: 8, WP: 8 },
    focusId: "faith",
    focusLabel: "심판의 성광"
  },
  living_saint_mercy: {
    key: "living_saint_mercy",
    name: "자비의 성광",
    summary: "교섭·의지 판정 +8 · 워프 오염 완전 면역 · 특화 초점: 황제 신앙과 기도",
    checkMods: { Fel: 8, WP: 8 },
    focusId: "faith",
    focusLabel: "자비의 성광"
  },
  chaos: {
    key: "chaos",
    name: "암흑 신의 은총",
    summary: "백병·의지 판정 +5 · 오염 판정 페널티 면제 · 특화 초점: 금단의 지식 탐구",
    checkMods: { WS: 5, WP: 5 },
    focusId: "forbidden",
    focusLabel: "워프 의식"
  }
};

export function getCareerDoctrine(state, career, getLivingSaintAspect = null) {
  if (!state || !career || career.id === "child") return null;
  if (career.id === "schola_cadet") return CAREER_DOCTRINES.schola_cadet;
  if (career.id === "rt_seneschal") return CAREER_DOCTRINES.rt_seneschal;
  if (career.id === "saint_vessel") return CAREER_DOCTRINES.saint_vessel;
  if (
    career.id === "underhive_ganger" ||
    career.id === "underhive_boss" ||
    career.id === "hive_crime_lord"
  ) {
    return CAREER_DOCTRINES.underworld;
  }
  if (career.tree === "living_saint") {
    const aspect = typeof getLivingSaintAspect === "function" ? getLivingSaintAspect(state) : null;
    if (aspect === "wrath") return CAREER_DOCTRINES.living_saint_wrath;
    if (aspect === "mercy") return CAREER_DOCTRINES.living_saint_mercy;
    return CAREER_DOCTRINES.living_saint;
  }
  return CAREER_DOCTRINES[career.tree] || CAREER_DOCTRINES.civil;
}

export function scalePositiveCorruption(state, rawCorr) {
  if (!Number.isFinite(rawCorr) || rawCorr <= 0) return rawCorr || 0;
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  if (isIncorruptibleTags(tags)) return 0;
  const homeWorldId = (state && (state.homeWorldId || state.worldId)) || "";
  let val = rawCorr;
  if (tags.includes("omega_pariah")) val = Math.floor(val * 0.15);
  else if (tags.includes("blank")) val = Math.floor(val * 0.5);
  if (val > 0 && homeWorldId === "ophelia7") val = Math.floor(val * 0.85);
  if (
    val > 0 &&
    (state && state.faith >= 60) &&
    (tags.includes("sororitas") || tags.includes("sororitas_novitiate") || tags.includes("canoness"))
  ) {
    val = Math.floor(val * 0.75);
  }
  return Math.max(0, val);
}

export function scaleWoundDamage(state, rawDelta) {
  if (!Number.isFinite(rawDelta) || rawDelta >= 0) return rawDelta || 0;
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  if (tags.includes("ogryn") || (state && state.traitId === "abhuman_ogryn")) {
    return Math.min(-1, Math.round(rawDelta * 0.8));
  }
  return rawDelta;
}

export function isTraitImmune(state, traitTag, getCareer = null) {
  if (!state || !traitTag) return false;
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const homeWorldId = state.homeWorldId || state.worldId;
  if (traitTag === "shell_shocked") {
    const career = getCareer ? getCareer(state.careerId) : null;
    return (
      homeWorldId === "krieg" ||
      Boolean(career && career.isTranshuman) ||
      tags.includes("astartes") ||
      tags.includes("custodes") ||
      tags.includes("grey_knight") ||
      tags.includes("dreadnought") ||
      tags.includes("living_saint") ||
      tags.includes("daemon_prince")
    );
  }
  if (traitTag === "warp_scarred") {
    return (
      isIncorruptibleTags(tags) ||
      tags.includes("blank") ||
      tags.includes("omega_pariah") ||
      state.traitId === "blank" ||
      state.traitId === "omega_pariah"
    );
  }
  if (traitTag === "silver_tongue") {
    return (
      tags.includes("blank") ||
      tags.includes("omega_pariah") ||
      state.traitId === "blank" ||
      state.traitId === "omega_pariah"
    );
  }
  if (traitTag === "scar_warp_tinnitus") {
    return (
      isIncorruptibleTags(tags) ||
      tags.includes("sister_of_silence") ||
      tags.includes("blank") ||
      tags.includes("omega_pariah") ||
      state.traitId === "blank" ||
      state.traitId === "omega_pariah"
    );
  }
  return false;
}
