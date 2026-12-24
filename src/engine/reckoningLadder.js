// v3.0 Phase 2: 제국식 복리 압박(reckoning) · 4대 도약 사다리 · 40/70/95 3단계 청산 · 비치명적 생존 탈출로 모듈
import {
  LEAP_LADDER_META,
  RECKONING_AXES,
  RECKONING_KEYS,
  clamp,
  josa
} from "./formatters.js";
import { isIncorruptibleTags } from "./careerRules.js";

const FORBIDDEN_PROTO_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const THRESHOLD_LEVELS = [95, 70, 40];
const THRESHOLD_COOLDOWN_YEARS = 6;
const LEAP_ACTION_COOLDOWN_YEARS = 10;

const LADDER_FEED_RATES = {
  ladder_guild: { debt: 4 },
  ladder_cold_trade: { scrutiny: 4, temptation: 1 },
  ladder_rogue_patron: { rivals: 4, debt: 1 },
  ladder_rosette: { temptation: 3, scrutiny: 2 }
};

const AXIS_DEFAULT_SCAR = {
  scrutiny: "scar_burn_brand",
  debt: "scar_blood_feud",
  rivals: "scar_phantom_pain",
  temptation: "scar_warp_tinnitus"
};

const AXIS_LABEL_KO = {
  scrutiny: "감시",
  debt: "채무",
  rivals: "정적",
  temptation: "유혹"
};

function isBlankState(state) {
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  return (
    tags.includes("blank") ||
    tags.includes("omega_pariah") ||
    state?.traitId === "blank" ||
    state?.traitId === "omega_pariah"
  );
}

function safeScarForAxis(state, axis) {
  const candidate = AXIS_DEFAULT_SCAR[axis] || "scar_burn_brand";
  if (candidate === "scar_warp_tinnitus" && isTemptationImmuneState(state)) {
    return "scar_burn_brand";
  }
  return candidate;
}

export function createDefaultReckoning() {
  return {
    scrutiny: 0,
    debt: 0,
    rivals: 0,
    temptation: 0,
    ladders: {},
    triggeredThresholds: {},
    lastThresholdYear: -999,
    lastLeapActionYear: -999,
    resolvedCount: 0,
    survivedCataclysm: 0,
    ruinedCount: 0
  };
}

export function sanitizeReckoningState(raw) {
  const def = createDefaultReckoning();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return def;
  for (let i = 0; i < RECKONING_KEYS.length; i++) {
    const k = RECKONING_KEYS[i];
    const v = raw[k];
    def[k] = Number.isFinite(v) ? clamp(Math.round(v), 0, 100) : 0;
  }
  if (raw.ladders && typeof raw.ladders === "object" && !Array.isArray(raw.ladders)) {
    for (const [lid, entry] of Object.entries(raw.ladders)) {
      if (FORBIDDEN_PROTO_KEYS.has(lid) || !Object.prototype.hasOwnProperty.call(LEAP_LADDER_META, lid)) continue;
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const startedYear = Number.isFinite(entry.startedYear) ? Math.floor(entry.startedYear) : 980;
      const stage = Number.isFinite(entry.stage) ? clamp(Math.floor(entry.stage), 1, 3) : 1;
      def.ladders[lid] = { startedYear, stage };
    }
  }
  if (raw.triggeredThresholds && typeof raw.triggeredThresholds === "object" && !Array.isArray(raw.triggeredThresholds)) {
    const re = /^(scrutiny|debt|rivals|temptation)_(40|70|95)$/;
    for (const [tk, tv] of Object.entries(raw.triggeredThresholds)) {
      if (FORBIDDEN_PROTO_KEYS.has(tk) || !re.test(tk)) continue;
      if (Number.isFinite(tv)) def.triggeredThresholds[tk] = Math.floor(tv);
    }
  }
  def.lastThresholdYear = Number.isFinite(raw.lastThresholdYear) ? Math.floor(raw.lastThresholdYear) : -999;
  def.lastLeapActionYear = Number.isFinite(raw.lastLeapActionYear) ? Math.floor(raw.lastLeapActionYear) : -999;
  def.resolvedCount = Number.isFinite(raw.resolvedCount) && raw.resolvedCount >= 0 ? Math.floor(raw.resolvedCount) : 0;
  def.survivedCataclysm = Number.isFinite(raw.survivedCataclysm) && raw.survivedCataclysm >= 0 ? Math.floor(raw.survivedCataclysm) : 0;
  def.ruinedCount = Number.isFinite(raw.ruinedCount) && raw.ruinedCount >= 0 ? Math.floor(raw.ruinedCount) : 0;
  return def;
}

export function ensureReckoningState(state) {
  if (!state.reckoning || typeof state.reckoning !== "object") {
    state.reckoning = createDefaultReckoning();
  }
  return state.reckoning;
}

export function getActiveReckoningAxes(state, minVal = 25) {
  const rk = state && state.reckoning;
  if (!rk || typeof rk !== "object") return [];
  const active = [];
  for (let i = 0; i < RECKONING_KEYS.length; i++) {
    const key = RECKONING_KEYS[i];
    const val = Number.isFinite(rk[key]) ? Math.round(rk[key]) : 0;
    if (val >= minVal) {
      const meta = RECKONING_AXES[key];
      active.push({ key, name: (meta && meta.name) || AXIS_LABEL_KO[key] || key, value: val });
    }
  }
  active.sort((a, b) => b.value - a.value);
  return active;
}

function isTemptationImmuneState(state, incorruptibleCheck = null) {
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  const incorr = typeof incorruptibleCheck === "function"
    ? Boolean(incorruptibleCheck(state))
    : isIncorruptibleTags(tags);
  return incorr || isBlankState(state) || tags.includes("sister_of_silence");
}

export function applyReckoningDelta(state, deltaObj, incorruptibleCheck = null) {
  if (!state || !deltaObj || typeof deltaObj !== "object") return null;
  const rk = ensureReckoningState(state);
  const noTemptation = isTemptationImmuneState(state, incorruptibleCheck);
  const applied = {};
  for (let i = 0; i < RECKONING_KEYS.length; i++) {
    const k = RECKONING_KEYS[i];
    const rawD = deltaObj[k];
    if (!Number.isFinite(rawD) || rawD === 0) continue;
    if (k === "temptation" && noTemptation && rawD > 0) continue;
    const prev = Number.isFinite(rk[k]) ? rk[k] : 0;
    const next = clamp(Math.round(prev + rawD), 0, 100);
    if (next !== prev) {
      rk[k] = next;
      applied[k] = next - prev;
    }
  }
  if (noTemptation && rk.temptation > 0) {
    rk.temptation = 0;
  }
  return Object.keys(applied).length > 0 ? applied : null;
}

export function addLeapLadder(state, ladderId, recordTagAcquisition = null) {
  if (!state || !Object.prototype.hasOwnProperty.call(LEAP_LADDER_META, ladderId)) return false;
  const rk = ensureReckoningState(state);
  if (!rk.ladders || typeof rk.ladders !== "object") rk.ladders = {};
  const isNew = !rk.ladders[ladderId];
  if (isNew) {
    rk.ladders[ladderId] = { startedYear: state.year || 980, stage: 1 };
    rk.lastLeapActionYear = state.year || 980;
  }
  if (!Array.isArray(state.tags)) state.tags = [];
  if (!state.tags.includes(ladderId)) {
    state.tags.push(ladderId);
    if (typeof recordTagAcquisition === "function") recordTagAcquisition(state, ladderId);
  }
  return true;
}

export function resolveLeapLadder(state, ladderId) {
  if (!state || !state.reckoning) return false;
  const rk = state.reckoning;
  let changed = false;
  if (rk.ladders && Object.prototype.hasOwnProperty.call(rk.ladders, ladderId)) {
    delete rk.ladders[ladderId];
    changed = true;
  }
  if (Array.isArray(state.tags)) {
    const idx = state.tags.indexOf(ladderId);
    if (idx !== -1) {
      state.tags.splice(idx, 1);
      changed = true;
    }
  }
  if (changed) {
    rk.resolvedCount = (rk.resolvedCount || 0) + 1;
  }
  return changed;
}

export function tickAnnualReckoning(state, deps = null) {
  if (!state || !state.alive || (state.age || 0) < 14) return null;
  const rk = ensureReckoningState(state);
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const noTemptation = isTemptationImmuneState(state, deps && deps.isIncorruptibleState);

  const delta = { scrutiny: 0, debt: 0, rivals: 0, temptation: 0 };
  const activeFeeds = { scrutiny: false, debt: false, rivals: false, temptation: false };

  const ladders = rk.ladders || {};
  for (const lid of Object.keys(ladders)) {
    const rate = LADDER_FEED_RATES[lid];
    if (!rate) continue;
    for (const [axis, amt] of Object.entries(rate)) {
      delta[axis] += amt;
      activeFeeds[axis] = true;
    }
  }
  if (tags.includes("scar_blood_feud")) {
    delta.rivals += 1;
    activeFeeds.rivals = true;
  }
  if (tags.includes("imperial_debt")) {
    delta.debt += 2;
    activeFeeds.debt = true;
  }
  if (tags.includes("wanted_by_inquisition")) {
    delta.scrutiny += 3;
    activeFeeds.scrutiny = true;
  }

  for (let i = 0; i < RECKONING_KEYS.length; i++) {
    const k = RECKONING_KEYS[i];
    if (!activeFeeds[k] && (rk[k] || 0) > 0 && (rk[k] || 0) < 25) {
      delta[k] -= 1;
    }
  }
  if (noTemptation) {
    delta.temptation = 0;
    rk.temptation = 0;
  }
  return applyReckoningDelta(state, delta, () => noTemptation);
}

export function canUseLeapLadder(state, ladderId, deps = null) {
  if (!state || !state.alive || state.pendingEvent) return { ok: false, reason: "현재 수행할 수 없다." };
  if (state.activeCampaign) return { ok: false, reason: "전역 파병 복무 중에는 사적 도약 밀약을 맺을 수 없다." };
  if ((state.age || 0) < 18) return { ok: false, reason: "성년(18세+)부터 결단할 수 있다." };
  const meta = LEAP_LADDER_META[ladderId];
  if (!meta) return { ok: false, reason: "존재하지 않는 도약 사다리다." };

  const tags = Array.isArray(state.tags) ? state.tags : [];
  if (tags.includes(ladderId) || (state.reckoning && state.reckoning.ladders && state.reckoning.ladders[ladderId])) {
    return { ok: false, reason: "이미 해당 약정을 체결해 압박이 누적 중이다." };
  }
  const rk = ensureReckoningState(state);
  if ((state.year || 0) - (rk.lastLeapActionYear ?? -999) < LEAP_ACTION_COOLDOWN_YEARS) {
    return { ok: false, reason: "이전 도약 결단의 여파가 아직 가라앉지 않았다(10년 쿨다운)." };
  }

  const getCareer = deps && deps.getCareer;
  const career = getCareer ? getCareer(state.careerId) : null;
  if (career && career.id === "schola_cadet") {
    return { ok: false, reason: "스콜라 생도는 졸업 전 사적 도약 약정을 맺을 수 없다." };
  }
  const tier = (career && career.tier) || 1;
  const tree = (career && career.tree) || "civil";
  const isTranshuman =
    Boolean(career && career.isTranshuman) ||
    tags.includes("astartes") ||
    tags.includes("custodes") ||
    tags.includes("grey_knight") ||
    tags.includes("dreadnought") ||
    tags.includes("living_saint") ||
    tags.includes("daemon_prince");
  const isSilent = tags.includes("sister_of_silence");
  const isKrieg = state.homeWorldId === "krieg" || state.worldId === "krieg";
  const isHeretic = tree === "chaos" || tags.includes("heretic") || tags.includes("chaos_aligned");

  if (ladderId === "ladder_guild") {
    if (isKrieg || isTranshuman || isSilent || tier >= 5 || isHeretic) {
      return { ok: false, reason: "해당 신분에서는 길드 후원 약정을 맺을 수 없다." };
    }
    return { ok: true };
  }
  if (ladderId === "ladder_cold_trade") {
    if (tree === "custodes" || isTranshuman || isSilent || tier >= 6) {
      return { ok: false, reason: "해당 신분은 냉무역 밀약 대상이 아니다." };
    }
    if (!isHeretic && isKrieg) {
      return { ok: false, reason: "크리그 지하 요새에는 냉무역 암시장이 없다." };
    }
    return { ok: true };
  }
  if (ladderId === "ladder_rogue_patron") {
    if (isKrieg || isTranshuman || isSilent || tree === "custodes" || tree === "grey_knights" || tier >= 6) {
      return { ok: false, reason: "해당 신분은 변방 군주 후원을 받지 않는다." };
    }
    if (((state.stats && state.stats.Inf) || 0) < 22 && tier < 2) {
      return { ok: false, reason: "최소 권위 22 이상 또는 Tier 2+ 경력이 필요하다." };
    }
    return { ok: true };
  }
  if (ladderId === "ladder_rosette") {
    if (
      isHeretic ||
      tree === "chaos" ||
      tree === "custodes" ||
      tree === "inquisition" ||
      tags.includes("inquisitor") ||
      tags.includes("rosette") ||
      isTranshuman ||
      isSilent ||
      tier >= 6
    ) {
      return { ok: false, reason: "해당 신분에서는 로제트 비공식 차출에 응할 수 없다." };
    }
    if ((state.faith || 0) < 35 && ((state.stats && state.stats.Int) || 0) < 32) {
      return { ok: false, reason: "신앙 35+ 또는 지성 32+가 필요하다." };
    }
    return { ok: true };
  }
  return { ok: false, reason: "조건 미충족" };
}

export function getLeapLadderOptions(state, deps = null) {
  const opts = [];
  for (const [id, meta] of Object.entries(LEAP_LADDER_META)) {
    const chk = canUseLeapLadder(state, id, deps);
    if (!chk.ok) continue;
    opts.push({
      id: meta.actionId,
      ladderId: id,
      name: meta.name,
      desc: `${meta.desc} (수락 시 10년 쿨다운)`,
      btnLabel: `${meta.shortName} 수락`
    });
    if (opts.length >= 2) break;
  }
  return opts;
}

export function createLeapLadderEntryEvent(state, ladderId) {
  const meta = LEAP_LADDER_META[ladderId];
  if (!meta) return null;
  ensureReckoningState(state);
  const templates = {
    ladder_guild: {
      title: "길드 후원 약정 — 빚으로 앞당기는 출세",
      text: "상업 길드와 아드미니스트라툼 서기관들이 그대의 가능성에 투자하겠다고 제안했다. 당장의 추천서와 물자가 열리는 대신, 해마다 불어나는 채무 압박이 발목을 잡는다.",
      acceptLabel: "후원 약정에 서명하고 권위와 기회를 앞당긴다 (채무 +18)",
      acceptEffect: {
        text: "밀봉된 길드 약정서에 인장을 찍었다. 상층 회랑의 문이 열렸으나, 장부의 빚이 매년 이자를 불릴 것이다.",
        stats: { Inf: 4, Fel: 3 },
        addLadder: "ladder_guild",
        reckoning: { debt: 18 },
        align: { ruthless: 2 }
      },
      safeLabel: "담보 없는 소규모 거래만 취하고 약정은 미룬다",
      safeEffect: {
        text: "과도한 빚을 피하고 실무 인맥만 소폭 넓혔다.",
        stats: { Int: 1 }
      },
      source: "Dark Heresy 2e: Guild Patronage / Imperial Administratum"
    },
    ladder_cold_trade: {
      title: "냉무역 밀약 — 금지된 외계 유물의 통로",
      text: "봉인된 항만 창고에서 밀수업자가 제노스 유물과 미등록 아키오텍 거래망을 열어 보이겠다고 속삭였다. 눈부신 이득 뒤에는 이단심문소의 감시가 그림자처럼 따라붙는다.",
      acceptLabel: "밀무역 통로를 개통하고 암시장 이득을 취한다 (감시 +18, 유혹 +8)",
      acceptEffect: {
        text: "검은 인장이 찍힌 적하 목록을 받아들였다. 권위와 안목이 치솟았지만, 감시망의 시선이 한층 날카로워졌다.",
        stats: { Inf: 5, Int: 2 },
        addLadder: "ladder_cold_trade",
        reckoning: { scrutiny: 18, temptation: 8 },
        align: { ruthless: 3 }
      },
      safeLabel: "거래선을 끊고 제국 규율에 따라 보고를 보류한다",
      safeEffect: {
        text: "위험한 물품에 손을 대지 않고 현장을 떠났다.",
        stats: { WP: 2 }
      },
      source: "Rogue Trader Core Rulebook: Cold Trade"
    },
    ladder_rogue_patron: {
      title: "변방 군주 밀약 — 대귀족 파벌의 칼날",
      text: "변경 무역 영장을 쥔 파벌 군주가 경쟁 가문을 견제할 대리인을 찾고 있다. 막강한 후원이 약속되는 대신, 원한을 품은 정적들이 그대의 이름을 표적으로 삼게 된다.",
      acceptLabel: "파벌 군주의 맹약을 받아들이고 영향력을 키운다 (정적 +18, 채무 +6)",
      acceptEffect: {
        text: "파벌 군주의 비공식 인장을 품었다. 세력이 급격히 불어났으나, 밤길마다 정적들의 자객을 경계해야 한다.",
        stats: { Inf: 4, WS: 2, Fel: 2 },
        addLadder: "ladder_rogue_patron",
        reckoning: { rivals: 18, debt: 6 },
        align: { ruthless: 2 }
      },
      safeLabel: "파벌 다툼에 휘말리지 않고 중립을 지킨다",
      safeEffect: {
        text: "달콤한 제안을 정중히 사양하고 신중히 처신했다.",
        stats: { WP: 1, Int: 1 }
      },
      source: "Imperialis Vita / Rogue Trader Dynasties"
    },
    ladder_rosette: {
      title: "로제트 비공식 차출 — 금지된 서고의 문",
      text: "익명의 대리인이 황제 장미 인장의 사본을 내밀며 비공식 조사와 금서 해독 임무를 맡아 달라고 요청했다. 위험천만한 지식은 성장을 앞당기지만, 유혹과 사찰의 늪으로 이끈다.",
      acceptLabel: "비공식 차출에 응해 금기 자료에 접근한다 (유혹 +16, 감시 +10)",
      acceptEffect: {
        text: "이름 없는 조사관의 서약서에 서명했다. 심문소의 시선과 어둠의 속삭임이 이제 그대의 일상이 되었다.",
        stats: { Int: 4, WP: 2, Inf: 3 },
        addLadder: "ladder_rosette",
        reckoning: { temptation: 16, scrutiny: 10 },
        align: { dogmatic: 2 }
      },
      safeLabel: "공식 절차가 없는 차출을 정중히 거절한다",
      safeEffect: {
        text: "금기 자료에 눈을 돌리지 않고 본업에 충실했다.",
        faith: 2,
        stats: { WP: 1 }
      },
      source: "Dark Heresy 2e: Inquisition Conclave"
    }
  };
  const tpl = templates[ladderId];
  return {
    id: `dyn_leap_entry_${ladderId}_${state.year}`,
    isTimeline: false,
    isLeapLadderEvent: true,
    category: "도약 사다리",
    reqLabel: meta.name,
    title: tpl.title,
    text: tpl.text,
    source: tpl.source,
    choices: [
      { label: tpl.acceptLabel, effect: tpl.acceptEffect },
      { label: tpl.safeLabel, effect: tpl.safeEffect }
    ]
  };
}

function findFeedingLadderForAxis(state, axis) {
  const rk = state && state.reckoning;
  if (!rk || !rk.ladders) return null;
  for (const [lid, meta] of Object.entries(LEAP_LADDER_META)) {
    if (meta.axis === axis && rk.ladders[lid]) return lid;
  }
  return null;
}

export function checkReckoningThresholdEvent(state, deps = null) {
  if (!state || !state.alive || state.pendingEvent || (state.age || 0) < 18) return null;
  const rk = ensureReckoningState(state);
  const year = state.year || 980;
  const incorruptible = deps && typeof deps.isIncorruptibleState === "function"
    ? Boolean(deps.isIncorruptibleState(state))
    : isIncorruptibleTags(state.tags);
  const blank = isBlankState(state);
  const noTemptation = isTemptationImmuneState(state, deps && deps.isIncorruptibleState);

  for (let tIdx = 0; tIdx < THRESHOLD_LEVELS.length; tIdx++) {
    const thr = THRESHOLD_LEVELS[tIdx];
    if (thr < 95 && year - (rk.lastThresholdYear ?? -999) < 2) continue;

    for (let kIdx = 0; kIdx < RECKONING_KEYS.length; kIdx++) {
      const axis = RECKONING_KEYS[kIdx];
      if (axis === "temptation" && noTemptation) continue;
      const val = rk[axis] || 0;
      if (val < thr) continue;
      const trigKey = `${axis}_${thr}`;
      const lastYr = rk.triggeredThresholds[trigKey];
      if (Number.isFinite(lastYr) && year - lastYr < THRESHOLD_COOLDOWN_YEARS) continue;

      rk.triggeredThresholds[trigKey] = year;
      rk.lastThresholdYear = year;

      const axisName = AXIS_LABEL_KO[axis] || axis;
      const feedingLadder = findFeedingLadderForAxis(state, axis);
      const scarTag = safeScarForAxis(state, axis);

      if (thr === 40) {
        return {
          id: `dyn_reckoning_${axis}_40_${year}`,
          isTimeline: false,
          isReckoningEvent: true,
          category: "복리 청산",
          reqLabel: `${axisName} 경고 (40+)`,
          title: `대가의 경고 — 불어나는 ${axisName}의 그림자`,
          text: `그동안 미뤄 둔 선택의 이자가 수면 위로 떠올랐다. ${axisName} 수치가 임계 경고선에 닿아 주변 시선과 압박이 거세지고 있다. 지금 대가를 치르고 털어 낼지, 버티며 다음 기회를 노릴지 선택해야 한다.`,
          source: "Imperialis Vita: Imperial Compound Reckoning",
          choices: [
            {
              label: `[${axis === "rivals" ? "교섭" : "지성"} 판정] 기록과 흔적을 정리해 ${axisName} 압박을 낮춘다`,
              check: { stat: axis === "rivals" ? "Fel" : "Int", diff: -5 },
              success: {
                text: `기민한 대응으로 ${axisName}의 꼬리를 잘라 냈다.`,
                reckoning: { [axis]: -18 },
                stats: { Int: 1 }
              },
              fail: {
                text: `은폐 시도가 엇나가며 오히려 ${axisName}${josa(axisName, "이/가")} 커지고 피로가 쌓였다.`,
                reckoning: { [axis]: 8 },
                wounds: -8
              }
            },
            {
              label: `일부 영향력을 양보하고 ${axisName} 압박을 즉시 눅인다 (권위 -4, ${axisName} -15)`,
              effect: {
                text: `손해를 감수하고 급한 불을 껐다. 그러나 뿌리까지 뽑힌 것은 아니다.`,
                stats: { Inf: -4 },
                reckoning: { [axis]: -15 }
              }
            }
          ]
        };
      }

      if (thr === 70) {
        return {
          id: `dyn_reckoning_${axis}_70_${year}`,
          isTimeline: false,
          isReckoningEvent: true,
          category: "복리 청산",
          reqLabel: `${axisName} 위기 (70+)`,
          title: `임계 위기 — 다가오는 ${axisName}의 청구서`,
          text: `${axisName} 압박이 위험 수위를 돌파했다. 감사관과 정적, 채권자, 또는 어둠의 유혹이 사방에서 포위망을 좁히고 있다. 약정을 파기하고 큰 손실을 감수하든가, 목숨을 건 승부수를 던져야 한다.`,
          source: "Imperialis Vita: Imperial Compound Reckoning",
          choices: [
            {
              label: `손실을 감수하고 급히 정리해 포위망을 벗어난다 (권위 -7, 생명력 -10, ${axisName} -30)`,
              effect: {
                text: `뼈아픈 양보와 출혈 끝에 위기를 한 걸음 뒤로 밀어냈다.`,
                stats: { Inf: -7 },
                wounds: -10,
                reckoning: { [axis]: -30 },
                ...(feedingLadder ? { resolveLadder: feedingLadder } : {})
              }
            },
            {
              label: `[${axis === "debt" ? "교섭" : "의지"} 판정] 정면 돌파로 주도권을 되찾는다`,
              check: { stat: axis === "debt" ? "Fel" : "WP", diff: -12 },
              success: {
                text: `숨 막히는 대치 끝에 주도권을 되찾아 ${axisName} 압박을 크게 걷어 냈다.`,
                reckoning: { [axis]: -40 },
                stats: { WP: 2, Inf: 2 }
              },
              fail: {
                text: `정면 돌파가 좌절되며 깊은 상처를 입고 영구 상흔까지 남을 위기에 몰렸다.`,
                wounds: -18,
                addTags: [scarTag],
                reckoning: { [axis]: -20 }
              }
            }
          ]
        };
      }

      // thr === 95 (Cataclysm): 무조건 생존 탈출로 보장 — 불가피한 즉사 금지
      const choices = [
        {
          label: `모든 체면과 기반을 포기하고 목숨만 건진다 (권위 -12, 생명력 -15, 영구 상흔 각인, ${axisName} 대폭 해소)`,
          effect: {
            text: `지위와 재산 상당수를 몰수당하고 지워지지 않는 상흔을 남겼지만, 간신히 숨을 붙인 채 청산의 늪에서 빠져나왔다.`,
            stats: { Inf: -12 },
            wounds: -15,
            nonLethal: true,
            addTags: [scarTag, "reckoning_ruined"],
            reckoning: { [axis]: -75 },
            ...(feedingLadder ? { resolveLadder: feedingLadder } : {})
          }
        },
        {
          label: `[극한 반전 · ${axis === "scrutiny" ? "지성" : "의지"} 판정] 절체절명의 칼끝에서 판을 뒤집는다`,
          check: { stat: axis === "scrutiny" ? "Int" : "WP", diff: -20 },
          success: {
            text: `누구도 살아 돌아오리라 믿지 못한 청산 심판을 뒤집어 버렸다! 잿더미 속에서 '청산의 생존자'로 다시 일어섰다.`,
            reckoning: { [axis]: -80 },
            addTags: ["reckoning_survivor"],
            stats: { WP: 3, Inf: 3 },
            ...(feedingLadder ? { resolveLadder: feedingLadder } : {})
          },
          fail: {
            text: `반전은 꺾였고, 큰 부상과 지워지지 않는 영구 상흔을 떠안은 채 겨우 목숨만 건졌다.`,
            wounds: -25,
            nonLethal: true,
            addTags: [scarTag, "reckoning_ruined"],
            reckoning: { [axis]: -60 },
            ...(feedingLadder ? { resolveLadder: feedingLadder } : {})
          }
        }
      ];

      if (!incorruptible && !blank && !(state.tags || []).includes("sister_of_silence")) {
        choices.push({
          label: "[금기 거래] 어둠의 목소리에 손을 내밀어 파국을 무마한다 (오염 +18, 이단 낙인)",
          req: { excludeTags: ["custodes", "grey_knight", "living_saint", "sister_of_silence", "blank", "omega_pariah"] },
          effect: {
            text: `금지된 속삭임과 계약을 맺은 순간 포위망이 기괴하게 무너졌다. 살아남았으나 영혼은 돌이킬 수 없이 오염되었다.`,
            corruption: 18,
            addTags: ["heretic", "reckoning_survivor"],
            reckoning: { [axis]: -85 },
            ...(feedingLadder ? { resolveLadder: feedingLadder } : {})
          }
        });
      }

      return {
        id: `dyn_reckoning_${axis}_95_${year}`,
        isTimeline: false,
        isReckoningEvent: true,
        isReckoningCataclysm: true,
        isCrisisBrink: true,
        category: "복리 청산",
        reqLabel: `${axisName} 파국 (95+)`,
        title: `파국의 청산 — ${axisName}의 최후 심판`,
        text: `수년간 불어난 ${axisName}의 복리가 마침내 파국의 문턱을 넘었다. 이제 무사히 빠져나갈 길은 없다. 지위와 살점을 내어 주고 살아남을지, 극한의 역전을 노릴지 결단하라.`,
        source: "Imperialis Vita: Imperial Compound Reckoning",
        choices
      };
    }
  }
  return null;
}

export function createReckoningLadderModule(deps = {}) {
  return {
    createDefaultReckoning,
    sanitizeReckoningState,
    ensureReckoningState,
    getActiveReckoningAxes,
    applyReckoningDelta: (state, deltaObj) => applyReckoningDelta(state, deltaObj, deps.isIncorruptibleState),
    addLeapLadder: (state, ladderId) => addLeapLadder(state, ladderId, deps.recordTagAcquisition),
    resolveLeapLadder,
    tickAnnualReckoning: (state) => tickAnnualReckoning(state, deps),
    canUseLeapLadder: (state, ladderId) => canUseLeapLadder(state, ladderId, deps),
    getLeapLadderOptions: (state) => getLeapLadderOptions(state, deps),
    createLeapLadderEntryEvent,
    checkReckoningThresholdEvent: (state) => checkReckoningThresholdEvent(state, deps)
  };
}
