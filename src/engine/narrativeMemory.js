// 서사 기억(Momentum) · 반복 감쇠 · 성향 길항 · 직책 태그 정리 · 인연 고유 인명 · 환경 위험 변주 · 영혼의 전당 중요도 정렬 모듈 (무순환 DAG)
import {
  ALIGNMENT_KEYS,
  BOND_TAG_KEYS,
  BOND_TAG_KEY_SET,
  clamp,
  josa,
  normalizeAlignment
} from "./formatters.js";
import { ACQUIRED_TRAIT_EFFECTS, ANOMALY_TAG_EFFECTS } from "./statCaps.js";

// 상위 계급 취임 시 하위 현역 직무 태그 자동 정리 (21개 세력 계급 사다리 Post-Join 정본)
export const SUPERSEDE_TAG_RULES = {
  // 시민 · 길드 · 암흑가
  guild_magnate: ["guild_artisan"],
  hive_crime_lord: ["gang_leader", "ganger_baron"],
  // 밀리타룸
  militarum_officer: ["sergeant"],
  militarum_general: ["sergeant", "scion"],
  warmaster: ["sergeant", "scion"],
  lord_commander_militant: ["sergeant", "scion"],
  tempestus_prime_cmd: ["sergeant"],
  // 커미사르
  commissar: ["commissar_cadet"],
  lord_commissar: ["commissar_cadet"],
  commissar_general: ["commissar_cadet"],
  // 소로리타스
  adepta_sororitas: ["sororitas_novitiate"],
  sororitas_celestian: ["sororitas_novitiate"],
  canoness: ["sororitas_novitiate"],
  abbess_sanctorum: ["sororitas_novitiate"],
  // 에클레시아키
  ecclesiarchy_cardinal: ["confessor"],
  ecclesiarch: ["confessor"],
  // 이단심문소
  inquisition_interrogator: ["inquisition_agent"],
  inquisitor: ["inquisition_agent", "interrogator_rank"],
  lord_inquisitor: ["inquisition_agent", "interrogator_rank"],
  inquisitor_representative: ["inquisition_agent", "interrogator_rank"],
  // 해군
  navy_admiral: ["navy_captain", "navy_commodore"],
  lord_high_admiral: ["navy_captain", "navy_commodore"],
  // 아르비테스
  arbites_marshal: ["arbites_judge"],
  grand_provost_marshal: ["arbites_judge"],
  // 행정부
  admin_departmento_head: ["admin_prefect"],
  master_of_administratum: ["admin_prefect"],
  // 기계교
  fabricator_general: ["fabricator_locum"],
  // 아스타르테스 · 쿠스토데스
  astartes_veteran: ["astartes_sergeant"],
  astartes_captain: ["astartes_sergeant"],
  chapter_master: ["astartes_sergeant", "astartes_captain"],
  custodes_shield_captain: ["custodes_warden"],
  custodes_captain_general: ["custodes_warden", "shield_captain"],
  // 로그 트레이더
  rogue_trader: ["rt_seneschal"],
  rt_lord_captain: ["rt_seneschal"],
  // 항법사
  nav_novator: ["navis_officer"],
  paternoval_envoy: ["navis_officer"],
  // 임페리얼 나이트 · 살아 있는 성자
  knight_high_king: ["knight_scion", "knight_freeblade"],
  living_saint: ["saint_vessel"]
};

// 카오스 트리 전향 시 정리되는 현역 제국 직무·권위 태그 (신체·출신·선천 자질 태그는 유지, 과거 경력은 careerHistory에 보존)
export const CHAOS_REVOKED_IMPERIAL_TAGS = [
  "militarum",
  "imperial_military",
  "officer",
  "sergeant",
  "scion",
  "tempestus_prime",
  "general_rank",
  "commissar_cadet",
  "commissar",
  "lord_commissar",
  "commissar_general",
  "sororitas_novitiate",
  "sororitas",
  "celestian",
  "canoness",
  "ecclesiarchy",
  "confessor",
  "cardinal",
  "pious",
  "inquisition_agent",
  "inquisition_favor",
  "interrogator_rank",
  "inquisitor",
  "lord_inquisitor",
  "rosette",
  "ordo_hereticus",
  "ordo_xenos",
  "ordo_malleus",
  "navy",
  "navy_captain",
  "navy_commodore",
  "navy_admiral",
  "arbites",
  "arbites_judge",
  "arbites_marshal",
  "administratum",
  "admin_prefect",
  "departmento_head",
  "fabricator_locum",
  "fabricator_general",
  "grand_master_assassins",
  "high_lord_terra",
  "warmaster",
  "sector_lord",
  "planetary_governor",
  "rogue_trader",
  "rt_seneschal",
  "rt_lord_captain",
  "astartes_sergeant",
  "astartes_captain",
  "chapter_master",
  "navis_officer",
  "nav_novator",
  "paternoval_envoy",
  "knight_scion",
  "knight_freeblade",
  "knight_high_king",
  "sacristan_oath",
  "sanctioned_psyker",
  "psyker_primaris",
  "saint_vessel"
];

export function applySupersedeTags(state, career, isChaosOverride = false) {
  if (!state || !Array.isArray(state.tags) || !career) return;
  const toRemove = new Set();
  const specific = SUPERSEDE_TAG_RULES[career.id];
  if (Array.isArray(specific)) {
    for (let i = 0; i < specific.length; i++) toRemove.add(specific[i]);
  }
  if (isChaosOverride || career.tree === "chaos") {
    for (let i = 0; i < CHAOS_REVOKED_IMPERIAL_TAGS.length; i++) {
      toRemove.add(CHAOS_REVOKED_IMPERIAL_TAGS[i]);
    }
  }
  if (toRemove.size === 0) return;
  state.tags = state.tags.filter((t) => !toRemove.has(t));
}

// 3축 도덕 성향 갱신: 고구간 수확 체감(55+ 0.75배, 75+ 0.5배) + 자비 <-> 암흑 실질 길항, lastAlignKey 기록
export function applyAlignDeltaWithOpposition(state, deltaObj) {
  if (!state || !deltaObj || typeof deltaObj !== "object") return;
  const cur = normalizeAlignment(state);
  const posHumane = Number(deltaObj.humane) || 0;
  const posRuthless = Number(deltaObj.ruthless) || 0;

  let maxPos = 0;
  let maxKey = null;
  let tiedMax = false;

  for (let i = 0; i < ALIGNMENT_KEYS.length; i++) {
    const k = ALIGNMENT_KEYS[i];
    const rawD = Number(deltaObj[k]) || 0;
    if (rawD !== 0) {
      let effD = rawD;
      if (rawD > 0) {
        if (cur[k] >= 75) effD = Math.max(1, Math.round(rawD * 0.5));
        else if (cur[k] >= 55) effD = Math.max(1, Math.round(rawD * 0.75));
      }
      cur[k] = clamp(Math.round(cur[k] + effD), 0, 100);
      if (rawD > 0) {
        if (rawD > maxPos) {
          maxPos = rawD;
          maxKey = k;
          tiedMax = false;
        } else if (rawD === maxPos) {
          tiedMax = true;
        }
      }
    }
  }

  // 자비 <-> 암흑 실질 길항 및 극단 교조 <-> 자비 상호 길항 (동시에 양수로 오르는 경우는 상호 감쇠 생략)
  const posDogmatic = Number.isFinite(deltaObj.dogmatic) && deltaObj.dogmatic > 0 ? deltaObj.dogmatic : 0;
  if (posHumane >= 3 && posRuthless <= 0 && cur.ruthless > 25) {
    const drain = Math.max(2, Math.round(posHumane * 0.6));
    cur.ruthless = clamp(cur.ruthless - drain, 0, 100);
  }
  if (posRuthless >= 3 && posHumane <= 0 && cur.humane > 25) {
    const drain = Math.max(2, Math.round(posRuthless * 0.6));
    cur.humane = clamp(cur.humane - drain, 0, 100);
  }
  if (posDogmatic >= 3 && posHumane <= 0 && cur.dogmatic >= 45 && cur.humane > 35) {
    const drain = Math.max(2, Math.round(posDogmatic * 0.5));
    cur.humane = Math.max(30, clamp(cur.humane - drain, 0, 100));
  }
  if (posHumane >= 3 && posDogmatic <= 0 && cur.humane >= 45 && cur.dogmatic > 35) {
    const drain = Math.max(2, Math.round(posHumane * 0.5));
    cur.dogmatic = Math.max(30, clamp(cur.dogmatic - drain, 0, 100));
  }

  state.alignment = cur;
  if (maxPos > 0) {
    state.lastAlignKey = tiedMax ? null : maxKey;
  }
}

// 카오스 트리 진입 시 자비·교조 50% 감쇠 ("코른 카오스 챔피언 = 자비의 성자" 모순 원천 차단)
export function applyChaosAlignmentShift(state) {
  if (!state) return;
  const cur = normalizeAlignment(state);
  cur.humane = Math.floor(cur.humane * 0.5);
  cur.dogmatic = Math.floor(cur.dogmatic * 0.5);
  state.alignment = cur;
  if (cur.ruthless >= 10 && cur.ruthless >= cur.humane && cur.ruthless >= cur.dogmatic) {
    state.lastAlignKey = "ruthless";
  } else if (state.lastAlignKey === "humane" || state.lastAlignKey === "dogmatic") {
    state.lastAlignKey = null;
  }
}

export function ensureRecentContext(state) {
  if (!state.recentContext || typeof state.recentContext !== "object" || Array.isArray(state.recentContext)) {
    state.recentContext = {
      careerChangedAtYear: -999,
      movedWorldAtYear: -999,
      lastMajorTag: null,
      lastMajorYear: -999
    };
  }
  return state.recentContext;
}

export function markCareerChanged(state) {
  if (!state) return;
  const rc = ensureRecentContext(state);
  rc.careerChangedAtYear = Number.isFinite(state.year) ? state.year : 0;
}

export function recordWorldVisit(state, worldId = null, isInit = false) {
  if (!state) return;
  const wid = worldId || state.worldId;
  if (!wid || typeof wid !== "string") return;
  if (!state.worldVisits || typeof state.worldVisits !== "object" || Array.isArray(state.worldVisits)) {
    state.worldVisits = {};
  }
  const yr = Number.isFinite(state.year) ? state.year : 0;
  const q = Number.isFinite(state.quarter) ? state.quarter : 1;
  const existing = Object.prototype.hasOwnProperty.call(state.worldVisits, wid) ? state.worldVisits[wid] : null;
  if (existing && typeof existing === "object") {
    state.worldVisits[wid] = {
      firstArrivedYear: Number.isFinite(existing.firstArrivedYear) ? existing.firstArrivedYear : yr,
      arrivedYear: yr,
      arrivedQuarter: q,
      visits: isInit ? Math.max(1, existing.visits || 1) : (Number.isFinite(existing.visits) ? existing.visits + 1 : 2)
    };
  } else {
    state.worldVisits[wid] = {
      firstArrivedYear: yr,
      arrivedYear: yr,
      arrivedQuarter: q,
      visits: 1
    };
  }
}

export function markWorldMoved(state, worldId = null) {
  if (!state) return;
  const rc = ensureRecentContext(state);
  rc.movedWorldAtYear = Number.isFinite(state.year) ? state.year : 0;
  recordWorldVisit(state, worldId || state.worldId, false);
}

export const MAJOR_TAG_PREFIXES = [
  "bond_",
  "mark_",
  "clade_",
  "role_",
  "align_",
  "saint_",
  "shame_",
  "macro_",
  "ordo_"
];

export const MAJOR_TAG_EXACT = new Set([
  "living_miracle",
  "hero_of_imperium",
  "stc_finder",
  "cadia_stands",
  "tanith_ghost",
  "tanith_survivor",
  "baal_survivor",
  "armageddon_hero",
  "armageddon_3_vet",
  "vraks_veteran",
  "badab_veteran",
  "indomitus_crusader",
  "sabbat_veteran",
  "macharian_veteran",
  "damocles_veteran",
  "vigilus_veteran",
  "tyranic_war_vet",
  "lions_gate_vet",
  "rift_survivor",
  "gothic_war_vet",
  "kryptman_cordon_vet",
  "octarius_survivor",
  "plague_war_vet",
  "crossover_oath",
  "solemnace_debt",
  "disowned_noble",
  "noble_commission",
  "shore_leave_void",
  "silver_legacy",
  "frontier_patron",
  "wanted_by_inquisition",
  "xenos_contact",
  "tech_heresy"
]);

export function isMajorMemoryTag(tag) {
  if (!tag || typeof tag !== "string") return false;
  if (ACQUIRED_TRAIT_EFFECTS[tag] || ANOMALY_TAG_EFFECTS[tag] || MAJOR_TAG_EXACT.has(tag)) return true;
  for (let i = 0; i < MAJOR_TAG_PREFIXES.length; i++) {
    if (tag.startsWith(MAJOR_TAG_PREFIXES[i])) return true;
  }
  return false;
}

export function recordTagAcquisition(state, tag) {
  if (!state || !tag || typeof tag !== "string") return;
  if (!state.tagAcquiredAge || typeof state.tagAcquiredAge !== "object" || Array.isArray(state.tagAcquiredAge)) {
    state.tagAcquiredAge = {};
  }
  if (state.tagAcquiredAge[tag] === undefined) {
    state.tagAcquiredAge[tag] = Number.isFinite(state.age) ? state.age : 0;
  }
  if (isMajorMemoryTag(tag)) {
    const rc = ensureRecentContext(state);
    rc.lastMajorTag = tag;
    rc.lastMajorYear = Number.isFinite(state.year) ? state.year : 0;
  }
}

export function extractEventPremise(text, overridePremise = null) {
  if (typeof overridePremise === "string" && overridePremise.trim().length > 0) {
    return overridePremise.replace(/\s+/g, " ").trim();
  }
  if (typeof text !== "string") return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  // 마침표/느낌표/물음표 뒤 공백 또는 문장 끝에서 첫 완결 문장만 추출 (999.M41 연도 및 영문 이니셜 E. 보호)
  const match = clean.match(/^.+?(?<![A-Z])[.!?](?:["'”’)\]]*)(?=\s|$)/);
  return match ? match[0].trim() : clean;
}

export function summarizeChoiceLabel(label, overrideSummary = null) {
  if (typeof overrideSummary === "string" && overrideSummary.trim().length > 0) {
    return overrideSummary.replace(/\s+/g, " ").trim();
  }
  if (typeof label !== "string") return "";
  let clean = label.trim();
  // 선두 [의지 판정], [근접전 · 난제] 등 판정 브래킷은 제거하되, [테라] 방면처럼 목적지 지명 브래킷은 괄호만 풀어 보존
  const TAG_BRACKET_RE = /판정|전용|난제|극난이도|난이도|자비|교조|암흑|금단|권위|강인|백병|사격|민첩|지성|의지|교섭|오르도|챕터|시련|특수|귀족|군사|신앙|이단|카오스|기계교|사이커|행성|출신|특성|재능|후천|경고|위험|주의|도전|결단|복귀|파견|수락|거절|지원|순례|정화|의체|리주버냇|칙령|서약|칙서|훈령|규율|감시|교리|선포|중재|엄명|청원|채무|지식|템플|자매|부름|보유/;
  const DEST_FOLLOW_RE = /^\s*(?:방면|성계|교구|성지|궁정|행\b)/;
  let cursor = clean;
  while (cursor.startsWith("[")) {
    const m = cursor.match(/^\[([^\]]+)\]([\s\S]*)$/);
    if (!m) break;
    const inner = m[1].trim();
    const rest = m[2];
    if (!TAG_BRACKET_RE.test(inner) && DEST_FOLLOW_RE.test(rest)) {
      cursor = `${inner}${rest}`.trim();
      break;
    }
    const next = rest.trim();
    if (next.length < 4) break;
    cursor = next;
  }
  clean = cursor;
  // 기계적 UI 미리보기 수치·쿨다운 괄호는 길이에 무관하게 제거하되 목적지 설명 괄호((블러드 엔젤 모성) 등)는 보존
  const MECHANICAL_PREVIEW_PAREN_RE = /\s*\((?:[^()]*(?:성공\s*시|대성공\s*시|실패\s*시|재제안\s*보류|재사용|하위\s*직군\s*해금|[+-]\d+))[^()]*\)\s*$/;
  let prevClean;
  do {
    prevClean = clean;
    const stripped = clean.replace(MECHANICAL_PREVIEW_PAREN_RE, "").trim();
    if (stripped.length >= 6) clean = stripped;
  } while (clean !== prevClean);
  // 85자를 넘을 때만 말미 수치·부연 괄호 정리 (전 코퍼스 어절 절단 0건)
  if (clean.length > 85) {
    const noTailParen = clean.replace(/\s*\([^)]{6,}\)\s*$/, "").trim();
    if (noTailParen.length >= 6) clean = noTailParen;
  }
  clean = clean.replace(/\s+/g, " ").trim();
  if (clean.length > 96) {
    const cutAt = clean.lastIndexOf(" ", 95);
    clean = cutAt >= 48 ? clean.slice(0, cutAt).trim() : clean.slice(0, 96).trim();
  }
  return clean;
}

const INJURY_RECOVERY_RE = /상처|부상|고통|통증|회복|치료|병상|후유증|붕대|의무|의체|흉터|진통/;

// 도덕 성향 Tier 2+(35점+) 확립 시 반대 alignBias 패시브 연대기 0% 하드 차단 (Character Integrity Gate)
export function isChronicleAlignBlocked(ch, alignInfo) {
  if (!ch || !ch.alignBias || !alignInfo) return false;
  if (alignInfo.dominant === "neutral" || (alignInfo.tier || 0) < 2) return false;
  return ch.alignBias !== alignInfo.dominant;
}

export function isChronicleLowRelevance(ch, state, curCareerTree = null) {
  if (!ch) return false;
  const req = ch.req || null;
  if (!req) return (ch.priority || 1) <= 1;
  const hasSpecificAnchor = Boolean(
    (Array.isArray(req.anyCareers) && req.anyCareers.length > 0) ||
    (Array.isArray(req.anyTrees) && req.anyTrees.length > 0) ||
    (Array.isArray(req.anyWorlds) && req.anyWorlds.length > 0) ||
    (Array.isArray(req.anyHomeWorlds) && req.anyHomeWorlds.length > 0) ||
    (Array.isArray(req.anyChapters) && req.anyChapters.length > 0) ||
    (Array.isArray(req.allTags) && req.allTags.length > 0) ||
    (Array.isArray(req.anyTags) && req.anyTags.length > 0) ||
    (Array.isArray(req.anyPastCareers) && req.anyPastCareers.length > 0) ||
    req.minYear !== undefined ||
    req.maxYear !== undefined ||
    req.difficulty === "grimdark" ||
    ch.alignBias
  );
  if (hasSpecificAnchor) return false;
  return (ch.priority || 1) <= 1;
}

export function computeChronicleWeight(ch, state, alignInfo, curCareerTree = null) {
  if (isChronicleAlignBlocked(ch, alignInfo)) return 0;
  let w = ch.priority === 3 ? 9 : ch.priority === 2 ? 3 : 1.2;
  const req = ch.req || null;

  if (req && req.anyCareers && req.anyCareers.includes(state.careerId)) w *= 1.55;
  else if (req && curCareerTree && req.anyTrees && req.anyTrees.includes(curCareerTree)) w *= 1.3;
  if (req && req.anyWorlds && req.anyWorlds.includes(state.worldId)) w *= 1.35;
  if (req && req.anyChapters && state.chapterId && req.anyChapters.includes(state.chapterId)) w *= 1.5;
  if (req && (req.minYear !== undefined || req.maxYear !== undefined)) w *= 1.35;

  if (ch.alignBias && alignInfo && alignInfo.dominant !== "neutral") {
    if (ch.alignBias === alignInfo.dominant) w *= 2.0;
    else w *= 0.45;
  }

  // 생애 누적 반복 감쇠 (Soft Decay — 장수 생애 포함 반복률 억제)
  const seenN = (state.chronicleCounts && state.chronicleCounts[ch.id]) || 0;
  if (seenN === 1) w *= 0.04;
  else if (seenN === 2) w *= 0.008;
  else if (seenN >= 3) w *= 0.002;

  // 단기 서사 기억 (Momentum)
  const rc = state.recentContext || {};
  const year = Number.isFinite(state.year) ? state.year : 0;

  if (year - (rc.careerChangedAtYear ?? -999) <= 3 && req) {
    const matchesCareer =
      (Array.isArray(req.anyCareers) && req.anyCareers.includes(state.careerId)) ||
      (Array.isArray(req.anyPastCareers) && req.anyPastCareers.includes(state.careerId));
    if (matchesCareer) {
      w *= 10.5;
    } else if (curCareerTree && Array.isArray(req.anyTrees) && req.anyTrees.includes(curCareerTree)) {
      w *= 5.5;
    }
  }

  if (year - (rc.movedWorldAtYear ?? -999) <= 2 && req) {
    if (Array.isArray(req.anyWorlds) && req.anyWorlds.includes(state.worldId)) {
      w *= 2.5;
    }
  }

  if (rc.lastMajorTag && year - (rc.lastMajorYear ?? -999) <= 3 && req) {
    const matchesTag =
      (Array.isArray(req.allTags) && req.allTags.includes(rc.lastMajorTag)) ||
      (Array.isArray(req.anyTags) && req.anyTags.includes(rc.lastMajorTag));
    if (matchesTag) {
      w *= 3.0;
    }
  }

  // 중상 상태(wounds <= 35) 시 상처·회복 관련 연대기 우대
  if ((state.wounds ?? 100) <= 35) {
    const woundSpecific =
      (req && req.maxWounds !== undefined) ||
      (typeof ch.text === "string" && INJURY_RECOVERY_RE.test(ch.text)) ||
      (typeof ch.badge === "string" && INJURY_RECOVERY_RE.test(ch.badge));
    if (woundSpecific) w *= 1.8;
  }

  return w;
}

// 네임드 인물 조우 희소성 예산 · 쿨다운 · 비인플레이션 체감 곡선 (Phase 1B)
export const NAMED_COOLDOWN_YEARS = 10;

export function getNamedEncounterBudget(state, career) {
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  const isEliteOrTranshuman =
    Boolean(career && (career.isTranshuman || career.tier >= 5)) ||
    tags.includes("astartes") ||
    tags.includes("custodes") ||
    tags.includes("grey_knight") ||
    tags.includes("living_saint") ||
    tags.includes("daemon_prince") ||
    tags.includes("high_lord_terra");
  return isEliteOrTranshuman ? 4 : 3;
}

export function computeNamedEncounterMultiplier(metCount) {
  const n = Number(metCount) || 0;
  if (n <= 0) return 1.0;
  if (n === 1) return 0.85;
  if (n === 2) return 0.55;
  return 0.3;
}

function hasBondTagInReq(req) {
  if (!req || typeof req !== "object") return false;
  if (Array.isArray(req.allTags) && req.allTags.some((t) => typeof t === "string" && t.startsWith("bond_"))) {
    return true;
  }
  if (Array.isArray(req.anyTags) && req.anyTags.some((t) => typeof t === "string" && t.startsWith("bond_"))) {
    return true;
  }
  if (Array.isArray(req.or)) {
    for (let i = 0; i < req.or.length; i++) {
      if (hasBondTagInReq(req.or[i])) return true;
    }
  }
  return false;
}

export function isBondFollowUpEvent(ev) {
  return Boolean(ev && ev.req && hasBondTagInReq(ev.req));
}

const POLITICAL_OFFICE_TAGS = new Set([
  "high_lord_terra",
  "warmaster",
  "sector_lord",
  "planetary_governor",
  "cardinal",
  "departmento_head",
  "inquisitor",
  "lord_inquisitor",
  "rt_lord_captain",
  "nav_novator",
  "knight_high_king"
]);

// 환경 위험 연령·신체·영역·공간·계층 정밀 변주 테이블
export function pickEnvHazardText(state, world, stratOrHabitat, socialTierOrRand, maybeRandInt) {
  const isStratObj = stratOrHabitat && typeof stratOrHabitat === "object";
  const habitat = isStratObj ? stratOrHabitat.habitat : stratOrHabitat;
  const originClass = isStratObj ? stratOrHabitat.originClass : null;
  const bodyClass = isStratObj ? stratOrHabitat.bodyClass : null;
  const lifeRealm = isStratObj ? stratOrHabitat.lifeRealm : null;
  const randInt = isStratObj ? socialTierOrRand : maybeRandInt;

  const age = state.age || 0;
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const worldTags = Array.isArray(world && world.tags) ? world.tags : [];
  const pick = (arr) => arr[randInt(0, arr.length - 1)];

  // 1) 악마·드레드노트·초인·배교 영역 최우선 분기 (정치 독살·유년 노역 오발동 원천 차단)
  if (bodyClass === "daemonic" || tags.includes("daemon_prince")) {
    return pick([
      `${world.name} 전선에서 워프 균열이 흔들리며 물질 우주 현현이 잠시 불안정해져 깊은 반동을 입었다.`,
      `제국 퇴마 부대의 집중 성광과 대악마 의식 포화에 휘말려 불멸의 육신에 거친 균열이 스쳤다.`
    ]);
  }
  if (bodyClass === "dreadnought" || tags.includes("dreadnought")) {
    return pick([
      `고대 드레드노트 석관의 원자로 과부하와 신경 접속 반동으로 아다만티움 장갑 내부가 심하게 흔들렸다.`,
      `${world.name} 전장에서 적 대전차 중화기의 직격탄을 견뎌 냈으나 석관 생명 유지 계통에 손상이 누적되었다.`
    ]);
  }
  if (bodyClass === "transhuman" || tags.includes("astartes") || tags.includes("custodes") || tags.includes("grey_knight")) {
    if (age < 14) {
      return pick([
        `초인 수련 구획의 실탄 강습 훈련과 극한 생존 시련 도중 중상을 입고 의무동으로 옮겨졌다.`,
        `신체 개조 적응기와 혹독한 실전 야외 시험을 버텨 내며 뼈와 장기에 거친 충격을 입었다.`
      ]);
    }
    return pick([
      `${world.name} 작전 구역의 기습 매복과 중화기 포화를 정면 돌파하는 과정에서 깊은 전상을 입었다.`,
      `장기 고강도 강하 작전과 적 정예 부대와의 백병전 끝에 초인의 육신에도 적지 않은 손상이 쌓였다.`
    ]);
  }
  if (lifeRealm === "heretic") {
    return pick([
      `${world.name} 외곽에서 이단심문소 추격대의 기습과 워밴드 내부의 배신에 휘말려 깊은 상처를 입었다.`,
      `불안정한 워프 의식의 역류와 암흑 파벌 간 유혈 다툼 끝에 심신이 크게 상했다.`
    ]);
  }

  // 2) 유아기 (0~5세)
  if (age < 6) {
    if (world.id === "krieg") {
      return "크리그 지하 비타-움 보육 구획의 여과기 이상과 혹독한 적성 검사 속에 어린 몸이 크게 쇠약해졌다.";
    }
    if (habitat === "void" || world.id === "voidborn") {
      return "함선 거주 구획의 대기 순환 장애와 차가운 결로 속에 어린 몸에 지독한 열병이 돌았다.";
    }
    if (worldTags.includes("feral")) {
      return `${world.name}의 매서운 계절 한파와 거친 야생 열병이 부족 천막을 덮쳐 어린 몸이 심하게 앓았다.`;
    }
    if (worldTags.includes("paradise") || originClass === "noble" || originClass === "high_noble") {
      return `${world.name}에 돌연 번진 계절성 열병이 영아실까지 스며들어 한동안 심하게 앓았다.`;
    }
    return pick([
      `어린 나이에 ${world.name}의 거친 기후와 유행성 열병을 겪으며 심하게 앓았다.`,
      `${world.name}의 혹독한 계절 변화와 열악한 보급 여파로 유아기 발열과 탈수에 시달렸다.`
    ]);
  }

  // 3) 아동기 (6~13세)
  if (age < 14) {
    if (world.id === "krieg") {
      return "크리그 지하 훈련장의 방독면 실전 점검과 강행군 도중 독가스 누출에 휘말려 부상을 입었다.";
    }
    if (habitat === "void" || world.id === "voidborn") {
      return "함선 하층 통로의 급격한 중력 변동과 증기관 파열 사고에 휘말려 다쳤다.";
    }
    if (worldTags.includes("feral")) {
      return `${world.name}의 험준한 숲과 바위 지대를 오가다 야생 짐승의 습격과 낙상 사고로 상처를 입었다.`;
    }
    if (worldTags.includes("paradise") || originClass === "noble" || originClass === "high_noble") {
      return `${world.name}의 가문 승마·검술 기초 수업과 계절 열병이 겹치며 한동안 병상에서 앓았다.`;
    }
    return pick([
      `${world.name}의 험한 구역과 작업장을 오가던 중 낙하물 사고와 급성 열병으로 상처를 입었다.`,
      `${world.name}의 혹독한 기후와 거친 수습 일정 끝에 급성 열병과 타박상을 얻었다.`
    ]);
  }

  // 4) 공허 함선
  if (habitat === "void" || world.id === "voidborn") {
    return pick([
      "함선 구획의 미세 감압과 원자로 방사선 누출 사고에 노출되어 깊은 내상을 입었다.",
      "워프 항해 여진으로 흔들린 강철 격벽과 증기 배관 파열 속에 중상을 입었다."
    ]);
  }

  // 5) 필멸·의체 충성파 고위 정치/통치 직책자 한정
  const hasPoliticalOffice = tags.some((t) => POLITICAL_OFFICE_TAGS.has(t));
  if (hasPoliticalOffice) {
    return pick([
      `${world.name} 정계의 끝없는 격무와 정적이 사주한 독극물 암살 기도 여파로 심신이 크게 상했다.`,
      `과도한 통치 격무와 의전 이동 중 벌어진 기습 후유증으로 깊은 손상을 입었다.`
    ]);
  }

  if (world.id === "krieg") {
    return "크리그 지표의 방사능 재와 참호 독가스 누출 속에 폐부와 육신이 크게 손상되었다.";
  }

  if (worldTags.includes("paradise")) {
    return pick([
      `${world.name}의 화려한 이면에 숨겨진 음모와 돌발 열병에 휘말려 한동안 심하게 앓았다.`,
      `${world.name} 직무 중 불의의 사고와 과로가 겹치며 깊은 부상을 입었다.`
    ]);
  }

  return pick([
    `${world.name}의 가혹한 환경과 직무 중 불의의 사고로 깊은 부상을 입거나 심한 질환을 앓았다.`,
    `${world.name}의 혹독한 풍토와 누적된 과로 끝에 심한 질환을 앓았다.`
  ]);
}

// 분기 사건 도중 생명력 0 도달 시 세력·연령·직군 정합 사인 생성
export function buildDynamicWoundsDeathCause(state, world, eventContext, factionKey, careerTree) {
  const title = eventContext && eventContext.eventTitle ? eventContext.eventTitle : "";
  if (factionKey === "daemon_prince") {
    return title
      ? `${world.name}에서 '${title}' 도중 물질 우주의 현현이 무너져 워프 심연으로 추방됨`
      : `${world.name}에서 물질 우주의 현현이 무너져 워프 심연으로 추방됨`;
  }
  if (factionKey === "chaos_heretic") {
    return title
      ? `${world.name}에서 '${title}' 도중 치명상을 입고 어둠 속으로 스러짐`
      : `${world.name}에서 치명적인 부상을 견디지 못하고 어둠 속으로 스러짐`;
  }
  if ((state.age || 0) < 14 || careerTree === "civil") {
    return title
      ? `${world.name}에서 '${title}' 도중 치명상을 입고 숨을 거둠`
      : `${world.name}에서 치명적인 부상과 쇠약을 견디지 못하고 숨을 거둠`;
  }
  return title
    ? `${world.name}에서 '${title}' 도중 치명상을 입고 순직`
    : `${world.name}에서 치명적인 부상과 가혹한 시련 끝에 순직`;
}

// 분기 진행 중 생명력 0 도달 시 노환(45세+) vs 가혹 환경 쇠약(<45세) 정합 사인 생성
export function buildQuarterlyWoundsDeathCause(state, world, lifeExpNow, factionKey) {
  const age = state.age || 0;
  const hitAgingBand = age >= lifeExpNow * 0.78 || state.lastVitalCause === "aging";
  if (hitAgingBand) {
    if (factionKey === "daemon_prince") {
      return `향년 ${age}세, ${world.name}에서 물질 우주의 현현이 무너지며 워프 심연으로 추방됨`;
    }
    const isOldAge = age >= 45;
    if (factionKey === "chaos_heretic") {
      return isOldAge
        ? `향년 ${age}세, ${world.name}에서 노환과 누적된 전상 끝에 워프의 어둠 속으로 스러짐`
        : `향년 ${age}세, ${world.name}의 가혹한 환경과 누적된 전상 끝에 워프의 어둠 속으로 스러짐`;
    }
    if (factionKey === "mechanicus") {
      return isOldAge
        ? `향년 ${age}세, ${world.name}에서 오랜 봉사를 마치고 옴니시아의 품으로 영면`
        : `향년 ${age}세, ${world.name}에서 누적된 과부하와 손상 끝에 끝내 기동이 정지됨`;
    }
    return isOldAge
      ? `향년 ${age}세, ${world.name}에서 노환과 오랜 상처 끝에 황제의 품으로 영면`
      : `향년 ${age}세, ${world.name}의 혹독한 환경으로 누적된 쇠약과 상처 끝에 끝내 스러짐`;
  }
  if (state.lastVitalCause === "forbidden") {
    return `${world.name}에서 금단의 지식을 탐닉하다 심신이 쇠약해져 생을 마감`;
  }
  return `${world.name}의 가혹한 환경과 과로·부상을 이기지 못하고 생을 마감`;
}

const APEX_IMPORTANCE_TAGS = new Set([
  "high_lord_terra",
  "warmaster",
  "living_saint",
  "daemon_prince",
  "chapter_master",
  "captain_general",
  "gk_supreme_master",
  "grand_master_assassins",
  "knight_high_king",
  "sector_lord",
  "lord_inquisitor",
  "rt_lord_captain",
  "nav_novator",
  "dreadnought",
  "chaos_lord",
  "living_miracle",
  "saint_spark",
  "saint_vessel"
]);

const HONOR_CAMPAIGN_TAGS = new Set([
  "hero_of_imperium",
  "stc_finder",
  "terminator_honors",
  "cadia_stands",
  "tanith_ghost",
  "tanith_survivor",
  "baal_survivor",
  "armageddon_hero",
  "armageddon_3_vet",
  "vraks_veteran",
  "badab_veteran",
  "indomitus_crusader",
  "sabbat_veteran",
  "macharian_veteran",
  "damocles_veteran",
  "vigilus_veteran",
  "tyranic_war_vet",
  "lions_gate_vet",
  "rift_survivor",
  "gothic_war_vet",
  "kryptman_cordon_vet",
  "octarius_survivor",
  "plague_war_vet",
  "shame_protector",
  "shame_purger",
  "macro_exterminatus_scar",
  "macro_mercy_sanctuary",
  "crossover_oath",
  "solemnace_debt",
  "silver_legacy",
  "frontier_patron",
  "disowned_noble",
  "noble_commission",
  "shore_leave_void"
]);

function getTagImportanceRank(tag) {
  if (APEX_IMPORTANCE_TAGS.has(tag) || ANOMALY_TAG_EFFECTS[tag]) return 1;
  if (ACQUIRED_TRAIT_EFFECTS[tag]) return 2;
  if (tag.startsWith("bond_")) return 3;
  if (
    HONOR_CAMPAIGN_TAGS.has(tag) ||
    tag.startsWith("mark_") ||
    tag.startsWith("align_") ||
    tag.startsWith("role_") ||
    tag.startsWith("clade_") ||
    tag.startsWith("ordo_") ||
    tag.startsWith("saint_")
  ) {
    return 4;
  }
  return 5;
}

// 영혼의 전당 보존용 태그 정렬: met_* 제외 + 중복 제거 + 중요도 순 + 최대 64슬롯
export function sortTagsByImportance(tags, maxLen = 64) {
  if (!Array.isArray(tags)) return [];
  const filtered = [];
  const seen = new Set();
  for (let i = 0; i < tags.length; i++) {
    const t = tags[i];
    if (typeof t !== "string" || !t || t.startsWith("met_") || seen.has(t)) continue;
    seen.add(t);
    filtered.push({ tag: t, rank: getTagImportanceRank(t), idx: i });
  }
  filtered.sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.idx - b.idx));
  return filtered.slice(0, maxLen).map((x) => x.tag);
}

// ============================================================================
// Stage 29-A: 인연 고유 인명 슬롯 (state.bonds · 11 인물 + 4 상태 전이 승계)
// ============================================================================

export const BOND_TRANSITION_SOURCES = {
  bond_fallen_comrade: [
    "bond_comrade",
    "bond_guard_comrade",
    "bond_battle_brother",
    "bond_ordo_partner",
    "bond_void_companion"
  ],
  bond_mentor_legacy: ["bond_mentor"],
  bond_rival_resolved: ["bond_rival"],
  bond_oath_fulfilled: [
    "bond_guard_comrade",
    "bond_battle_brother",
    "bond_ordo_partner",
    "bond_void_companion",
    "bond_comrade",
    "bond_childhood_friend"
  ]
};

export const BOND_FALLBACK_NOUNS = {
  bond_childhood_friend: "어린 날의 소꿉친구",
  bond_comrade: "등을 맡긴 전우",
  bond_guard_comrade: "분대 전우",
  bond_battle_brother: "배틀 브라더",
  bond_ordo_partner: "동료 요원",
  bond_void_companion: "함선 동반자",
  bond_heretic_pact: "혈맹 동료",
  bond_mentor: "스승",
  bond_rival: "숙명의 정적",
  bond_family: "배우자",
  bond_heir: "후계자",
  bond_fallen_comrade: "먼저 떠난 전우",
  bond_mentor_legacy: "옛 스승",
  bond_rival_resolved: "옛 정적",
  bond_oath_fulfilled: "서약의 전우"
};

const KRIEG_DESIGNATION_SLOTS = new Set([
  "bond_childhood_friend",
  "bond_comrade",
  "bond_guard_comrade",
  "bond_mentor",
  "bond_rival",
  "bond_fallen_comrade",
  "bond_mentor_legacy",
  "bond_rival_resolved",
  "bond_oath_fulfilled"
]);

const FORBIDDEN_BOND_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const BOND_PLACEHOLDER_RE = /\{(bond_[a-z0-9_]+)(?::([^}]+))?\}/g;

const DEFAULT_FALLBACK_NAMES = {
  male: ["마르쿠스", "카시안", "티투스", "알라릭", "빅토르", "기데온", "세바스찬", "가브리엘"],
  female: ["발레리아", "카타리나", "베로니카", "엘레나", "옥타비아", "아스트리드", "리디아", "클라라"],
  surnames: ["보스", "크로우스", "스털링", "마르텔", "베인", "그레이", "칼리스", "로만"],
  kriegNumbers: ["DK-4821", "DK-7094", "DK-1182", "DK-9305", "DK-3347", "DK-6219", "DK-8840"]
};

function defaultRandInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function extractSurname(fullName) {
  if (typeof fullName !== "string") return "";
  const trimmed = fullName.trim();
  if (!trimmed || trimmed.startsWith("병사 ")) return "";
  const sp = trimmed.indexOf(" ");
  if (sp <= 0) return "";
  return trimmed.slice(sp + 1).trim();
}

export function generateBondName(state, slot, namesPool, randIntFn) {
  const pool = namesPool && typeof namesPool === "object" ? namesPool : DEFAULT_FALLBACK_NAMES;
  const male = Array.isArray(pool.male) && pool.male.length ? pool.male : DEFAULT_FALLBACK_NAMES.male;
  const female = Array.isArray(pool.female) && pool.female.length ? pool.female : DEFAULT_FALLBACK_NAMES.female;
  const surnames = Array.isArray(pool.surnames) && pool.surnames.length ? pool.surnames : DEFAULT_FALLBACK_NAMES.surnames;
  const kriegNums =
    Array.isArray(pool.kriegNumbers) && pool.kriegNumbers.length
      ? pool.kriegNumbers
      : DEFAULT_FALLBACK_NAMES.kriegNumbers;
  const pickInt = typeof randIntFn === "function" ? randIntFn : defaultRandInt;
  const pickFrom = (arr) => arr[pickInt(0, arr.length - 1)];

  const used = new Set();
  if (state && typeof state.name === "string" && state.name.trim()) used.add(state.name.trim());
  if (state && state.bonds && typeof state.bonds === "object") {
    for (const k of BOND_TAG_KEYS) {
      if (typeof state.bonds[k] === "string" && state.bonds[k].trim()) {
        used.add(state.bonds[k].trim());
      }
    }
  }

  const isKriegContext = Boolean(state && state.homeWorldId === "krieg");
  const ownSurname = state ? extractSurname(state.name) : "";

  for (let attempt = 0; attempt < 24; attempt++) {
    let candidate = "";
    if (slot === "bond_battle_brother") {
      candidate = `형제 ${pickFrom(male)}`;
    } else if (slot === "bond_heir") {
      const firstPool = pickInt(0, 1) === 0 ? male : female;
      const first = pickFrom(firstPool);
      const sur = ownSurname || pickFrom(surnames);
      candidate = `${first} ${sur}`;
    } else if (isKriegContext && KRIEG_DESIGNATION_SLOTS.has(slot)) {
      candidate = `병사 ${pickFrom(kriegNums)}-${pickInt(10, 99)}`;
    } else if (slot === "bond_family") {
      const firstPool =
        state && state.gender === "male"
          ? female
          : state && state.gender === "female"
            ? male
            : pickInt(0, 1) === 0
              ? male
              : female;
      const altSurnames = ownSurname ? surnames.filter((s) => s !== ownSurname) : surnames;
      const surPool = altSurnames.length ? altSurnames : surnames;
      candidate = `${pickFrom(firstPool)} ${pickFrom(surPool)}`;
    } else {
      const firstPool = pickInt(0, 1) === 0 ? male : female;
      candidate = `${pickFrom(firstPool)} ${pickFrom(surnames)}`;
    }

    if (candidate && !used.has(candidate)) {
      return candidate;
    }
  }

  // Fallback with disambiguating suffix if pool exhausted
  if (slot === "bond_battle_brother") return `형제 ${pickFrom(male)}`;
  if (isKriegContext && KRIEG_DESIGNATION_SLOTS.has(slot)) {
    return `병사 ${pickFrom(kriegNums)}-${pickInt(10, 99)}`;
  }
  return `${pickFrom(male)} ${pickFrom(surnames)}`;
}

export function ensureBondName(state, slot, namesPool, randIntFn) {
  if (!state || !BOND_TAG_KEY_SET.has(slot) || FORBIDDEN_BOND_KEYS.has(slot)) return "";
  if (!state.bonds || typeof state.bonds !== "object" || Array.isArray(state.bonds)) {
    state.bonds = {};
  }
  const existing = Object.prototype.hasOwnProperty.call(state.bonds, slot) ? state.bonds[slot] : "";
  if (typeof existing === "string" && existing.trim()) {
    return existing.trim();
  }
  const generated = generateBondName(state, slot, namesPool, randIntFn);
  state.bonds[slot] = generated;
  return generated;
}

// outcome.text / instantDeath 치환 직전에 호출: 전이 인연 이름 자동 승계 + 신규 인연 이름 생성
export function syncBondsBeforeOutcomeText(state, addTags, removeTags, namesPool, randIntFn) {
  if (!state) return;
  if (!state.bonds || typeof state.bonds !== "object" || Array.isArray(state.bonds)) {
    state.bonds = {};
  }
  const adds = Array.isArray(addTags) ? addTags : [];
  const rems = Array.isArray(removeTags) ? removeTags : [];
  const remSet = new Set(rems);

  // 1) 상태 전이 태그(전우의 유품·스승의 유훈·숙명의 결말·지켜 낸 전우애) 이름 자동 승계
  for (let i = 0; i < adds.length; i++) {
    const t = adds[i];
    if (!BOND_TAG_KEY_SET.has(t) || FORBIDDEN_BOND_KEYS.has(t)) continue;
    const sources = BOND_TRANSITION_SOURCES[t];
    if (!sources) continue;

    let inheritedFromRemoved = "";
    // removeTags에서 방금 제거된 원천 인연이 있으면 기존 전이 슬롯을 최신 인물로 갱신 승계
    for (let j = 0; j < sources.length; j++) {
      const src = sources[j];
      if (
        remSet.has(src) &&
        Object.prototype.hasOwnProperty.call(state.bonds, src) &&
        typeof state.bonds[src] === "string" &&
        state.bonds[src].trim()
      ) {
        inheritedFromRemoved = state.bonds[src].trim();
        break;
      }
    }
    if (inheritedFromRemoved) {
      state.bonds[t] = inheritedFromRemoved;
      continue;
    }

    if (typeof state.bonds[t] === "string" && state.bonds[t].trim()) continue;

    // removeTags에 원천이 없고 대상 슬롯이 비어 있으면 현재 활성 원천 인연에서 승계
    for (let j = 0; j < sources.length; j++) {
      const src = sources[j];
      if (
        Object.prototype.hasOwnProperty.call(state.bonds, src) &&
        typeof state.bonds[src] === "string" &&
        state.bonds[src].trim()
      ) {
        state.bonds[t] = state.bonds[src].trim();
        break;
      }
    }
  }

  // 2) 새로 추가된 모든 bond_* 태그에 이름이 비어 있으면 로어 고증 이름 생성
  for (let i = 0; i < adds.length; i++) {
    const t = adds[i];
    if (!BOND_TAG_KEY_SET.has(t) || FORBIDDEN_BOND_KEYS.has(t)) continue;
    ensureBondName(state, t, namesPool, randIntFn);
  }
}

const DECEASED_BOND_SLOTS = [
  "bond_family",
  "bond_heir",
  "bond_comrade",
  "bond_guard_comrade",
  "bond_battle_brother"
];

// outcome.text / instantDeath 치환 직후에 호출: state.tags에서 제거된 단절 인연 슬롯 정리
// 단, 노환 작별(actor.status === "deceased")로 영면한 배우자·후계자는 부고 전용 state.deceasedBonds에 경량 보관
export function cleanupRemovedBonds(state, removeTags) {
  if (!state || !state.bonds || typeof state.bonds !== "object" || !Array.isArray(removeTags)) return;
  const tagSet = new Set(Array.isArray(state.tags) ? state.tags : []);
  const actors = state.actors && typeof state.actors === "object" && !Array.isArray(state.actors) ? state.actors : null;
  for (let i = 0; i < removeTags.length; i++) {
    const t = removeTags[i];
    if (BOND_TAG_KEY_SET.has(t) && !FORBIDDEN_BOND_KEYS.has(t) && !tagSet.has(t)) {
      if (
        DECEASED_BOND_SLOTS.includes(t) &&
        actors &&
        Object.prototype.hasOwnProperty.call(actors, t) &&
        actors[t] &&
        actors[t].status === "deceased"
      ) {
        const bondName =
          Object.prototype.hasOwnProperty.call(state.bonds, t) &&
          typeof state.bonds[t] === "string" &&
          state.bonds[t].trim()
            ? state.bonds[t].trim().slice(0, 40)
            : typeof actors[t].name === "string" && actors[t].name.trim()
            ? actors[t].name.trim().slice(0, 40)
            : "";
        if (bondName) {
          if (!state.deceasedBonds || typeof state.deceasedBonds !== "object" || Array.isArray(state.deceasedBonds)) {
            state.deceasedBonds = {};
          }
          state.deceasedBonds[t] = bondName;
        }
      }
      delete state.bonds[t];
    }
  }
}

// migrateState(SAVE_VERSION 8 -> 9) 전용: state.deceasedBonds 엄격 새니타이징 및 memoryHooks 무손실 백필
export function sanitizeDeceasedBonds(state, options = {}) {
  if (!state || typeof state !== "object") return;
  const tagSet = new Set(Array.isArray(state.tags) ? state.tags : []);
  const raw =
    state.deceasedBonds && typeof state.deceasedBonds === "object" && !Array.isArray(state.deceasedBonds)
      ? state.deceasedBonds
      : {};
  const clean = {};
  for (let i = 0; i < DECEASED_BOND_SLOTS.length; i++) {
    const slot = DECEASED_BOND_SLOTS[i];
    if (FORBIDDEN_BOND_KEYS.has(slot) || tagSet.has(slot)) continue;
    if (Object.prototype.hasOwnProperty.call(raw, slot) && typeof raw[slot] === "string") {
      const trimmed = raw[slot].trim().slice(0, 40);
      if (trimmed) clean[slot] = trimmed;
    }
  }
  const allowMemoryBackfill = options.allowMemoryBackfill !== false;
  if (allowMemoryBackfill) {
    const hooks = Array.isArray(state.memoryHooks) ? state.memoryHooks : [];
    for (let i = 0; i < hooks.length; i++) {
      const h = hooks[i];
      if (!h || typeof h !== "object" || typeof h.id !== "string") continue;
      let slot = null;
      if (h.id.startsWith("mem_family_")) slot = "bond_family";
      else if (h.id.startsWith("mem_heir_")) slot = "bond_heir";
      if (!slot || tagSet.has(slot) || Object.prototype.hasOwnProperty.call(clean, slot)) continue;
      let extracted = "";
      if (typeof h.label === "string") {
        const lm = h.label.match(/^(.+)의 마지막 기억$/);
        if (lm && lm[1]) extracted = lm[1].trim().slice(0, 40);
      }
      if (!extracted && typeof h.leadText === "string") {
        const tm = h.leadText.match(/(?:배우자|후계자)\s+(.+?)\s+남긴/);
        if (tm && tm[1]) {
          const stripped = tm[1].trim().replace(/[이가]$/, "").trim();
          if (stripped) extracted = stripped.slice(0, 40);
        }
      }
      if (extracted) clean[slot] = extracted;
    }
  }
  state.deceasedBonds = clean;
}

// migrateState(SAVE_VERSION 5 -> 6) 전용: state.bonds 새니타이징 + 기존 bond_* 태그 누락 인명 자동 백필
export function sanitizeAndBackfillBonds(state, namesPool, randIntFn) {
  if (!state) return;
  const tagSet = new Set(Array.isArray(state.tags) ? state.tags : []);
  const rawBonds = state.bonds && typeof state.bonds === "object" && !Array.isArray(state.bonds) ? state.bonds : {};
  const clean = {};

  for (let i = 0; i < BOND_TAG_KEYS.length; i++) {
    const k = BOND_TAG_KEYS[i];
    if (FORBIDDEN_BOND_KEYS.has(k) || !tagSet.has(k)) continue;
    if (Object.prototype.hasOwnProperty.call(rawBonds, k) && typeof rawBonds[k] === "string") {
      const trimmed = rawBonds[k].trim().slice(0, 40);
      if (trimmed) clean[k] = trimmed;
    }
  }
  state.bonds = clean;

  // 누락된 활성 인연 태그에 로어 고증 이름 백필 (전이 태그보다 원천 인연 먼저 생성)
  for (let i = 0; i < BOND_TAG_KEYS.length; i++) {
    const k = BOND_TAG_KEYS[i];
    if (!tagSet.has(k) || BOND_TRANSITION_SOURCES[k]) continue;
    ensureBondName(state, k, namesPool, randIntFn);
  }
  for (let i = 0; i < BOND_TAG_KEYS.length; i++) {
    const k = BOND_TAG_KEYS[i];
    const sources = BOND_TRANSITION_SOURCES[k];
    if (!tagSet.has(k) || !sources) continue;
    if (!state.bonds[k]) {
      for (let j = 0; j < sources.length; j++) {
        const src = sources[j];
        if (typeof state.bonds[src] === "string" && state.bonds[src].trim()) {
          state.bonds[k] = state.bonds[src].trim();
          break;
        }
      }
    }
    ensureBondName(state, k, namesPool, randIntFn);
  }
}

export function resolveBondText(text, state) {
  if (typeof text !== "string" || text.indexOf("{bond_") === -1) return text;
  const bonds = state && state.bonds && typeof state.bonds === "object" ? state.bonds : null;
  return text.replace(BOND_PLACEHOLDER_RE, (_full, slot, josaPair) => {
    const rawName =
      bonds &&
      Object.prototype.hasOwnProperty.call(bonds, slot) &&
      typeof bonds[slot] === "string" &&
      bonds[slot].trim()
        ? bonds[slot].trim()
        : BOND_FALLBACK_NOUNS[slot] || "동료";
    return josaPair ? `${rawName}${josa(rawName, josaPair)}` : rawName;
  });
}

export function resolveEventBonds(evObj, state) {
  if (!evObj || typeof evObj !== "object") return evObj;
  const hasInTitle = typeof evObj.title === "string" && evObj.title.indexOf("{bond_") !== -1;
  const hasInText = typeof evObj.text === "string" && evObj.text.indexOf("{bond_") !== -1;
  const hasInChoices =
    Array.isArray(evObj.choices) &&
    evObj.choices.some((c) => c && typeof c.label === "string" && c.label.indexOf("{bond_") !== -1);
  if (!hasInTitle && !hasInText && !hasInChoices) return evObj;

  const cloned = Object.assign({}, evObj);
  if (hasInTitle) cloned.title = resolveBondText(evObj.title, state);
  if (hasInText) cloned.text = resolveBondText(evObj.text, state);
  if (hasInChoices) {
    cloned.choices = evObj.choices.map((c) => {
      if (!c || typeof c.label !== "string" || c.label.indexOf("{bond_") === -1) return c;
      return Object.assign({}, c, { label: resolveBondText(c.label, state) });
    });
  }
  return cloned;
}

