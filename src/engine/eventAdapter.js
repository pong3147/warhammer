// v3.0 Phase 1: 비파괴 이벤트 어댑터 (3등급 분류 · 제국 현실성 가드 · 승부처 쿨다운 · 방침 자동 연대기 · 보상 정규화)
import {
  FOCUSES,
  STANCES,
  clamp,
  computeRoleBand,
  getAlignmentInfo
} from "./formatters.js";
import { ACQUIRED_TRAIT_EFFECTS, ANOMALY_TAG_EFFECTS } from "./statCaps.js";
import { UNBOUND_CAREERS } from "./careerRules.js";
import { resolveBondText } from "./narrativeMemory.js";

const NO_GOVERNOR_WORLDS = new Set(["ophelia7", "terra", "mars", "titan", "voidborn"]);

const PROTECTED_EXACT_TAGS = new Set([
  "heretic",
  "psyker",
  "sanctioned_psyker",
  "schola",
  "disowned_noble",
  "primaris",
  "dreadnought",
  "living_saint",
  "daemon_prince",
  "saint_spark",
  "living_miracle",
  "wanted_by_inquisition",
  "chaos_aligned",
  "noble_commission",
  "cadia_stands",
  "baal_survivor",
  "tanith_ghost",
  "renegade_marine",
  "chaos_lord",
  ...Object.keys(ANOMALY_TAG_EFFECTS),
  ...Object.keys(ACQUIRED_TRAIT_EFFECTS)
]);

const PROTECTED_TAG_PREFIXES = ["bond_", "ordo_", "chapter_", "clade_", "mark_", "met_"];

function isProtectedStoryTag(tag) {
  if (typeof tag !== "string" || !tag) return false;
  if (PROTECTED_EXACT_TAGS.has(tag)) return true;
  for (let i = 0; i < PROTECTED_TAG_PREFIXES.length; i++) {
    if (tag.startsWith(PROTECTED_TAG_PREFIXES[i])) return true;
  }
  return false;
}

function collectChoiceOutcomes(choices) {
  const out = [];
  if (!Array.isArray(choices)) return out;
  for (let i = 0; i < choices.length; i++) {
    const ch = choices[i];
    if (!ch || typeof ch !== "object") continue;
    if (ch.effect) out.push(ch.effect);
    if (ch.outcome) out.push(ch.outcome);
    if (ch.success) out.push(ch.success);
    if (ch.fail) out.push(ch.fail);
    if (ch.critSuccess) out.push(ch.critSuccess);
    if (ch.critFail) out.push(ch.critFail);
  }
  return out;
}

function reqUsesProtectedTag(req) {
  if (!req || typeof req !== "object") return false;
  const tagLists = [req.allTags, req.anyTags];
  for (let i = 0; i < tagLists.length; i++) {
    const arr = tagLists[i];
    if (!Array.isArray(arr)) continue;
    for (let j = 0; j < arr.length; j++) {
      const t = arr[j];
      if (isProtectedStoryTag(t) && t !== "schola" && t !== "psyker" && t !== "sanctioned_psyker") {
        return true;
      }
    }
  }
  if (Array.isArray(req.or)) {
    for (let i = 0; i < req.or.length; i++) {
      if (reqUsesProtectedTag(req.or[i])) return true;
    }
  }
  return false;
}

function trimToChronicleLength(rawText, maxChars = 215) {
  const clean = String(rawText || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars);
  const lastPeriod = Math.max(
    slice.lastIndexOf("."),
    slice.lastIndexOf("!"),
    slice.lastIndexOf("?")
  );
  if (lastPeriod >= 70) {
    return slice.slice(0, lastPeriod + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace >= 70) {
    return `${slice.slice(0, lastSpace).trim()}...`;
  }
  return `${slice.trim()}...`;
}

function capPositiveStatsMap(rawStats, maxTotal, maxSingle = null) {
  if (!rawStats || typeof rawStats !== "object") return null;
  const entries = Object.entries(rawStats).filter(([, v]) => Number.isFinite(v) && v !== 0);
  if (entries.length === 0) return null;

  const out = {};
  const positives = [];
  for (let i = 0; i < entries.length; i++) {
    const [k, v] = entries[i];
    if (v < 0) {
      out[k] = v;
    } else {
      positives.push([k, maxSingle !== null ? Math.min(v, maxSingle) : v]);
    }
  }

  positives.sort((a, b) => b[1] - a[1]);
  let remaining = Math.max(0, maxTotal);
  for (let i = 0; i < positives.length; i++) {
    if (remaining <= 0) break;
    const [k, v] = positives[i];
    const take = Math.min(v, remaining);
    if (take > 0) {
      out[k] = take;
      remaining -= take;
    }
  }
  return Object.keys(out).length > 0 ? out : null;
}

export function normalizeEventOutcome(outcome, rollInfo = null, mode = "major") {
  if (!outcome || typeof outcome !== "object") return outcome;
  if (mode === "join") return outcome;

  const cloned = Object.assign({}, outcome);
  if (outcome.stats && typeof outcome.stats === "object") {
    cloned.stats = Object.assign({}, outcome.stats);
  }
  if (Array.isArray(outcome.addTags)) {
    cloned.addTags = [...outcome.addTags];
  }
  if (Array.isArray(outcome.removeTags)) {
    cloned.removeTags = [...outcome.removeTags];
  }

  const isCheckFail = Boolean(rollInfo && !rollInfo.success);

  // 모든 일반 판정 실패·대실패 시 긍정 스탯 상승(delta > 0) 예외 없이 0 차단
  if (isCheckFail && cloned.stats) {
    for (const [k, v] of Object.entries(cloned.stats)) {
      if (Number.isFinite(v) && v > 0) delete cloned.stats[k];
    }
    if (Object.keys(cloned.stats).length === 0) delete cloned.stats;
  }

  if (mode === "auto") {
    // 안전 불변식: 자동 연대기에서는 사망·전직·이동·타락·부정 특성 부여 원천 차단
    delete cloned.instantDeath;
    delete cloned.forceCareer;
    delete cloned.acceptCareerOffer;
    delete cloned.moveWorld;
    delete cloned.moveSegmentum;
    delete cloned.chooseChapter;
    delete cloned.trialFailFor;
    delete cloned.incrementRejuvenat;
    delete cloned.startArc;
    delete cloned.advanceArc;
    delete cloned.scheduleEvent;
    delete cloned.chainTimelineId;
    delete cloned.deployReturn;

    if (Array.isArray(cloned.addTags)) {
      cloned.addTags = cloned.addTags.filter((t) => {
        if (typeof t !== "string") return false;
        if (isProtectedStoryTag(t)) return false;
        return true;
      });
      if (cloned.addTags.length === 0) delete cloned.addTags;
    }
    if (Array.isArray(cloned.removeTags)) {
      cloned.removeTags = cloned.removeTags.filter((t) => !isProtectedStoryTag(t));
      if (cloned.removeTags.length === 0) delete cloned.removeTags;
    }

    if (Number.isFinite(cloned.corruption) && cloned.corruption > 0) {
      delete cloned.corruption;
    }
    if (Number.isFinite(cloned.wounds) && cloned.wounds < -4) {
      cloned.wounds = -4;
    }
    if (Number.isFinite(cloned.wounds) && cloned.wounds > 4) {
      cloned.wounds = 4;
    }
    if (Number.isFinite(cloned.faith) && cloned.faith > 3) cloned.faith = 3;
    if (Number.isFinite(cloned.faith) && cloned.faith < -3) cloned.faith = -3;

    if (!isCheckFail && cloned.stats) {
      const capped = capPositiveStatsMap(cloned.stats, 1, 1);
      if (capped) cloned.stats = capped;
      else delete cloned.stats;
    }
    return cloned;
  }

  // mode === "major"
  if (!rollInfo && cloned.stats) {
    const hasNegStat = Object.values(cloned.stats).some((v) => Number.isFinite(v) && v < 0);
    const hasNegTag =
      Array.isArray(cloned.addTags) &&
      cloned.addTags.some(
        (t) =>
          (ACQUIRED_TRAIT_EFFECTS[t] && ACQUIRED_TRAIT_EFFECTS[t].kind === "negative") ||
          t === "heretic" ||
          t === "disowned_noble" ||
          t === "wanted_by_inquisition" ||
          (typeof t === "string" && t.startsWith("mark_"))
      );
    const hasCost =
      (Number.isFinite(cloned.wounds) && cloned.wounds < 0) ||
      (Number.isFinite(cloned.corruption) && cloned.corruption > 0) ||
      (Number.isFinite(cloned.faith) && cloned.faith < 0) ||
      hasNegStat ||
      hasNegTag;

    if (!hasCost) {
      const capped = capPositiveStatsMap(cloned.stats, 2, 1);
      if (capped) cloned.stats = capped;
      else delete cloned.stats;
    } else {
      const capped = capPositiveStatsMap(cloned.stats, 4, 2);
      if (capped) cloned.stats = capped;
      else delete cloned.stats;
    }
  } else if (rollInfo && rollInfo.success && cloned.stats) {
    const maxTotal = rollInfo.critSuccess ? 8 : 5;
    const maxSingle = rollInfo.critSuccess ? 4 : 3;
    const capped = capPositiveStatsMap(cloned.stats, maxTotal, maxSingle);
    if (capped) cloned.stats = capped;
    else delete cloned.stats;
  }

  return cloned;
}

export function createEventAdapterModule(deps = {}) {
  const {
    getCareer,
    getWorld,
    checkReq,
    computeCheckPreview,
    applyDiminishedStatGain,
    applyAlignDelta,
    addLog,
    formatDeltaText,
    resolveEventText,
    randInt
  } = deps;

  const tierCache = new Map();
  const textScanCache = new Map();

  function getEventHaystack(ev) {
    if (!ev) return "";
    if (ev.id && textScanCache.has(ev.id)) return textScanCache.get(ev.id);
    const hay = `${ev.title || ""} ${ev.text || ""}`;
    if (ev.id) textScanCache.set(ev.id, hay);
    return hay;
  }

  function classifyEventTier(ev) {
    if (!ev || typeof ev !== "object") return "quarantine";
    if (ev.id && tierCache.has(ev.id)) return tierCache.get(ev.id);

    const choices = Array.isArray(ev.choices) ? ev.choices : [];
    if (choices.length === 0) {
      if (ev.id) tierCache.set(ev.id, "quarantine");
      return "quarantine";
    }

    const isMajor =
      Boolean(
        ev.isTimeline ||
        ev.isTimelineDeployOffer ||
        ev.isCareerOffer ||
        ev.isComingOfAge ||
        ev.isCrisisBrink ||
        ev.isHonorableEnding ||
        ev.isPrevLifeCrossing ||
        ev.isArcBeat ||
        ev.grimdarkMisfortune ||
        ev.forceMajor ||
        Boolean(ev.alignBias) ||
        (Array.isArray(ev.characters) && ev.characters.length > 0) ||
        (ev.req && ev.req.maxAge !== undefined && ev.req.maxAge <= 13) ||
        (ev.req && ev.req.minAge !== undefined && ev.req.minAge >= 55) ||
        reqUsesProtectedTag(ev.req)
      );

    if (isMajor) {
      if (ev.id) tierCache.set(ev.id, "major");
      return "major";
    }

    const outcomes = collectChoiceOutcomes(choices);
    for (let i = 0; i < outcomes.length; i++) {
      const out = outcomes[i];
      if (!out || typeof out !== "object") continue;
      if (
        out.forceCareer ||
        out.acceptCareerOffer ||
        out.instantDeath ||
        out.chooseChapter ||
        out.moveWorld ||
        out.incrementRejuvenat ||
        out.startArc ||
        out.advanceArc ||
        out.scheduleEvent ||
        out.chainTimelineId ||
        out.trialFailFor
      ) {
        if (ev.id) tierCache.set(ev.id, "major");
        return "major";
      }
      if (Array.isArray(out.addTags) && out.addTags.some(isProtectedStoryTag)) {
        if (ev.id) tierCache.set(ev.id, "major");
        return "major";
      }
      if (Array.isArray(out.removeTags) && out.removeTags.some(isProtectedStoryTag)) {
        if (ev.id) tierCache.set(ev.id, "major");
        return "major";
      }
    }

    if (ev.id) tierCache.set(ev.id, "auto");
    return "auto";
  }

  function isEventBlockedByRealismGuard(state, ev, reqCtx = null) {
    if (!state || !ev) return true;
    const career = getCareer ? getCareer(state.careerId) : null;
    const world = getWorld ? getWorld(state.worldId) : null;
    const tags = Array.isArray(state.tags) ? state.tags : [];
    const tagSet = (reqCtx && reqCtx.tagSet) || new Set(tags);
    let _hay = null;
    const hay = () => (_hay === null ? (_hay = getEventHaystack(ev)) : _hay);
    const roleBand = (reqCtx && reqCtx.roleBand) || computeRoleBand(state, career);

    // 1. 스콜라 프로제니움 생도 외부 전선·야전 네임드 격리
    if (state.careerId === "schola_cadet") {
      if (ev.id === "ev_s18_named_canis_rex") return true;
      if (ev.req && ev.req.sceneNeeds && ev.req.sceneNeeds.frontline === true) return true;
      if (Array.isArray(ev.characters) && ev.characters.length > 0) {
        const isScholaTargeted =
          (ev.req && Array.isArray(ev.req.anyCareers) && ev.req.anyCareers.includes("schola_cadet")) ||
          hay().includes("스콜라");
        if (!isScholaTargeted) return true;
      }
    }

    // 2. 고위 지휘·최고위 계급 품격 보호 (하층민 쇠파이프 폭행·병영 말단 잡일 차단)
    if (roleBand === "command_elite" || roleBand === "apex_sovereign") {
      if (ev.id === "ev_s8_crisis_ecclesiarchy_riot") return true;
      if (!ev.isTimeline) {
        const h = hay();
        if (h.includes("쇠파이프") || h.includes("소매치기") || h.includes("병영 소문")) {
          return true;
        }
      }
    }

    // 3. 교단·제국 직할 행성(행성 총독 부재) 총독 궁전 사건 차단
    if (
      NO_GOVERNOR_WORLDS.has(state.worldId) &&
      !ev.isTimeline &&
      hay().includes("행성 총독") &&
      !(ev.req && Array.isArray(ev.req.anyWorlds) && ev.req.anyWorlds.includes(state.worldId))
    ) {
      return true;
    }

    // 4. 무혼(블랭크/오메가 파리아) 사이킥 각성·내면 워프 파장·설교 사건 차단 및 기서약자 영입 차단
    const isBlank = tagSet.has("blank") || tagSet.has("omega_pariah") || state.traitId === "blank" || state.traitId === "omega_pariah";
    if (isBlank) {
      if (ev.id === "tl_psychic_awakening") return true;
      const h = hay();
      if (
        h.includes("내면에서 일렁이는 워프") ||
        h.includes("사이킥 각성") ||
        h.includes("워프의 파장")
      ) {
        return true;
      }
      if (
        !ev.isTimeline &&
        (h.includes("대성당 설교") || h.includes("군중을 감동시키는 설교"))
      ) {
        return true;
      }
    }
    if (ev.id === "ev_blank_recruit" && !UNBOUND_CAREERS.has(state.careerId)) {
      return true;
    }

    // 5. 성역·행성 지명 정합성 가드 (이악스 역병 전쟁 등)
    if (ev.id === "ev_s18_macro_plague_iax" && state.segmentum !== "ultima" && state.worldId !== "macragge") {
      return true;
    }
    if (
      !ev.isTimeline &&
      world &&
      state.segmentum !== "ultima" &&
      ev.id &&
      ev.id.includes("plague_iax")
    ) {
      return true;
    }

    return false;
  }

  function getMajorCooldownQuarters(state) {
    const stance = state && state.stance;
    if (stance === "bold") return 6;
    if (stance === "cautious") return 8;
    return 7;
  }

  function canFireMajorEvent(state, opts = {}) {
    if (!state) return false;
    if (opts.urgent || (state.age || 0) < 14) return true;
    if ((state.quietAdultQuarters || 0) >= 10) return true;
    const curQAbs = (state.year || 0) * 3 + ((state.quarter || 1) - 1);
    const lastQAbs = Number.isFinite(state.lastMajorEventQuarterAbs) ? state.lastMajorEventQuarterAbs : -999;
    return curQAbs - lastQAbs >= getMajorCooldownQuarters(state);
  }

  function markMajorEventFired(state) {
    if (!state) return;
    state.lastMajorEventQuarterAbs = (state.year || 0) * 3 + ((state.quarter || 1) - 1);
  }

  function pickAutoChoice(state, ev, reqCtx) {
    const choices = Array.isArray(ev.choices) ? ev.choices : [];
    const unlocked = [];
    for (let i = 0; i < choices.length; i++) {
      const ch = choices[i];
      if (!ch) continue;
      if (!ch.req || (checkReq ? checkReq(state, ch.req, reqCtx) : true)) {
        unlocked.push({ ch, idx: i });
      }
    }
    if (unlocked.length === 0) return null;

    const stance = STANCES[state.stance] ? state.stance : "balanced";
    const focusMeta = FOCUSES[state.focus] || null;
    const focusStats = focusMeta && focusMeta.statDelta ? Object.keys(focusMeta.statDelta) : [];
    const alignInfo = getAlignmentInfo(state);
    const career = getCareer ? getCareer(state.careerId) : null;
    const specStats = career && career.annualGrowth ? Object.keys(career.annualGrowth) : [];

    const scored = unlocked.map(({ ch, idx }) => {
      const hasCheck = Boolean(ch.check);
      const preview = hasCheck && computeCheckPreview
        ? computeCheckPreview(state, ch.check, ev)
        : null;
      const target = preview ? preview.target : 100;
      const statKey = hasCheck ? ch.check.stat : null;
      const isFocusStat = Boolean(statKey && focusStats.includes(statKey));
      const isSpecStat = Boolean(statKey && specStats.includes(statKey));
      const label = ch.label || "";
      const alignBonus =
        alignInfo.dominant === "humane" && (label.includes("보호") || label.includes("구호") || label.includes("숨겨")) ? 12 :
        alignInfo.dominant === "dogmatic" && (label.includes("규율") || label.includes("신고") || label.includes("기도")) ? 12 :
        alignInfo.dominant === "ruthless" && (label.includes("징발") || label.includes("암시장") || label.includes("이익")) ? 12 : 0;

      let score = 0;
      if (stance === "cautious") {
        if (!hasCheck) score = 80;
        else if (target >= 70) score = 60 + (target - 70) * 0.5;
        else score = 10 + target * 0.2;
      } else if (stance === "bold") {
        if (hasCheck && target >= 40) score = 65 + (isFocusStat ? 20 : 0) + (isSpecStat ? 12 : 0) + target * 0.15;
        else if (hasCheck) score = 35 + target * 0.3;
        else score = 20;
      } else {
        if (hasCheck && target >= 55) score = 62 + (isFocusStat ? 16 : 0) + (isSpecStat ? 10 : 0) + (target - 55) * 0.3;
        else if (!hasCheck) score = 58;
        else score = 18 + target * 0.2;
      }
      score += alignBonus;
      return { ch, idx, preview, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored[0];
  }

  function resolveAutoChronicleEvent(state, ev, reqCtx = null) {
    if (!state || !ev || !state.alive) return null;
    const picked = pickAutoChoice(state, ev, reqCtx);
    if (!picked) return null;

    const { ch, preview } = picked;
    const stanceKey = STANCES[state.stance] ? state.stance : "balanced";
    const stanceMeta = STANCES[stanceKey];
    let rollMeta = null;
    let rawOut = null;

    if (ch.check && preview) {
      const roll = randInt ? randInt(1, 100) : Math.floor(Math.random() * 100) + 1;
      const success = roll <= preview.target;
      rollMeta = {
        statKey: ch.check.stat,
        statName: preview.statName,
        roll,
        target: preview.target,
        success,
        critSuccess: roll <= 5,
        critFail: roll >= 96
      };
      rawOut = success ? ch.success : ch.fail;
    } else {
      rawOut = ch.effect || ch.outcome || ch.success;
    }
    if (!rawOut || !rawOut.text) return null;

    const norm = normalizeEventOutcome(rawOut, rollMeta, "auto");

    // 방침별 부상 안전 캡 및 확률적 소소 스탯 성장
    if (Number.isFinite(norm.wounds) && norm.wounds < 0 && stanceKey === "cautious") {
      norm.wounds = Math.max(-2, norm.wounds);
    }
    const statGainChance = stanceKey === "bold" ? 0.50 : stanceKey === "balanced" ? 0.30 : 0.15;
    const appliedStats = {};
    if (norm.stats && applyDiminishedStatGain) {
      for (const [k, d] of Object.entries(norm.stats)) {
        if (!Number.isFinite(d) || d === 0) continue;
        if (d > 0) {
          if (Math.random() < statGainChance) {
            const actual = applyDiminishedStatGain(state, k, 1, "event");
            if (actual !== 0) appliedStats[k] = actual;
          }
        } else {
          const actual = applyDiminishedStatGain(state, k, d, "event");
          if (actual !== 0) appliedStats[k] = actual;
        }
      }
    }
    let appliedWounds = 0;
    if (Number.isFinite(norm.wounds) && norm.wounds !== 0) {
      const prev = state.wounds;
      state.wounds = clamp(state.wounds + norm.wounds, norm.wounds < 0 ? 5 : 0, state.maxWounds);
      appliedWounds = state.wounds - prev;
    }
    if (Number.isFinite(norm.faith) && norm.faith !== 0) {
      state.faith = clamp(state.faith + norm.faith, 0, 100);
    }
    if (norm.align && applyAlignDelta) {
      applyAlignDelta(state, norm.align);
    }

    const baseText = resolveBondText(norm.text, state);
    const cleaned = trimToChronicleLength(baseText, 215);
    if (!cleaned) return null;

    const deltaObj = {};
    if (Object.keys(appliedStats).length > 0) deltaObj.stats = appliedStats;
    if (appliedWounds !== 0) deltaObj.wounds = appliedWounds;
    if (Number.isFinite(norm.faith) && norm.faith !== 0) deltaObj.faith = norm.faith;
    if (norm.align) deltaObj.align = norm.align;
    const deltaText = formatDeltaText ? formatDeltaText(deltaObj) : "";

    if (ev.once && Array.isArray(state.seenEvents) && !state.seenEvents.includes(ev.id)) {
      state.seenEvents.push(ev.id);
    }
    state.eventCounts = state.eventCounts || {};
    state.eventCounts[ev.id] = (state.eventCounts[ev.id] || 0) + 1;
    state.recentEvents = [ev.id, ...(state.recentEvents || [])].slice(0, 14);

    const logKind = rollMeta && !rollMeta.success ? "danger" : "normal";
    const resolvedPremise = resolveEventText ? resolveEventText(ev, state, reqCtx) : ev.text;
    const shortBadge = `일상 · ${stanceMeta.shortLabel}`;
    if (addLog) {
      addLog(state, cleaned, logKind, null, {
        badge: shortBadge,
        deltaText,
        eventId: ev.id || null,
        isAutoResolvedEvent: true
      });
    }

    return {
      emitted: true,
      eventId: ev.id,
      premise: trimToChronicleLength(resolvedPremise, 120),
      text: cleaned,
      stance: stanceKey,
      roll: rollMeta
    };
  }

  return {
    NO_GOVERNOR_WORLDS,
    classifyEventTier,
    isEventBlockedByRealismGuard,
    canFireMajorEvent,
    markMajorEventFired,
    normalizeEventOutcome,
    resolveAutoChronicleEvent
  };
}
