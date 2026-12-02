import {
  ALIGNMENT_KEYS,
  ALIGNMENT_META,
  BODY_CLASS_KEYS,
  BODY_CLASS_LABELS,
  BOND_ALLOWED_JOSA_PAIRS,
  BOND_TAG_KEYS,
  FACTION_ENDING_KEYS,
  FOCUSES,
  HABITAT_KEYS,
  HABITAT_LABELS,
  LIFE_REALM_KEYS,
  LIFE_REALM_LABELS,
  ORIGIN_CLASS_KEYS,
  ORIGIN_CLASS_LABELS,
  PEACEFUL_DEATH_RE,
  QUARTER_LABELS,
  SAVE_VERSION,
  SOCIAL_TIER_LABELS,
  SOCIAL_TIER_ORDER,
  STAT_META,
  clamp,
  computeBodyClass,
  computeLifeChapterLabel,
  createCoreFormatters,
  formatBondTagLabel,
  formatImperialDate,
  formatImperialYear,
  getAlignmentInfo,
  getWorldShortTag,
  hasBatchim,
  isImmortalBodyClass,
  isNonViolentDeathCause,
  josa,
  normalizeAlignment,
  resolveFactionEndingKey
} from "./formatters.js";
import { createReqEvaluatorModule } from "./reqEvaluator.js";
import { createStateLifecycleModule } from "./stateLifecycle.js";
import { createCrisisEndingsModule } from "./crisisEndings.js";
import { createObituaryModule } from "./obituary.js";
import { createTravelModule } from "./travel.js";
import {
  UNBOUND_CAREERS,
  NOBLE_HIDDEN_LOW_CAREERS,
  isUnboundCareer,
  isParachuteNobleOfficer,
  isIncorruptibleTags,
  isDirectSuccessorReq,
  isClosedVowCrossBlocked,
  createCareerRulesModule
} from "./careerRules.js";
import { createCareerActionsModule } from "./careerActions.js";
import {
  ACQUIRED_TRAIT_EFFECTS,
  ANOMALY_TAG_EFFECTS,
  getAcquiredTraits,
  getAwakenedAnomalies,
  getStatCap,
  getAllStatCaps,
  scalePositiveCorruption,
  scaleWoundDamage,
  isTraitImmune as isTraitImmunePure
} from "./statCaps.js";
import { createDynamicCentenarianEvent } from "./centenarianOps.js";
import {
  applyAlignDeltaWithOpposition,
  applyChaosAlignmentShift,
  applySupersedeTags,
  buildQuarterlyWoundsDeathCause,
  computeNamedEncounterMultiplier,
  extractEventPremise,
  isBondFollowUpEvent,
  markCareerChanged,
  markWorldMoved,
  pickEnvHazardText,
  recordTagAcquisition,
  resolveBondText,
  resolveEventBonds,
  sortTagsByImportance,
  summarizeChoiceLabel
} from "./narrativeMemory.js";
import { createOutcomeChronicleModule } from "./outcomeChronicle.js";

export function createImperiumEngine(DATA) {
  function warnUnknownId(kind, id) {
    if (typeof console !== "undefined" && typeof console.warn === "function") {
      console.warn(`[Imperialis Vita] Unknown ${kind} ID "${id}" — falling back to default.`);
    }
  }

  function applyAlignDelta(state, deltaObj) {
    applyAlignDeltaWithOpposition(state, deltaObj);
  }

  const coreFmt = createCoreFormatters(DATA);
  const {
    TAG_LABELS,
    WORLD_TAG_LABELS,
    WORLD_BY_ID,
    ORIGIN_BY_ID,
    TRAIT_BY_ID,
    CAREER_BY_ID,
    CHAR_BY_ID,
    CHAPTER_BY_ID,
    getWorld,
    getOrigin,
    getTrait,
    getCareer,
    getCharacter,
    getChapter,
    getCareerShortName,
    describeReq
  } = coreFmt;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickWeighted(items, weightKey = "weight") {
    const total = items.reduce((sum, item) => sum + (item[weightKey] ?? 1), 0);
    let r = Math.random() * total;
    for (const item of items) {
      r -= (item[weightKey] ?? 1);
      if (r <= 0) return item;
    }
    return items[items.length - 1];
  }

  let computeLifeExpectancyRef = null;
  const reqEvalMod = createReqEvaluatorModule({
    DATA,
    getWorld,
    getCareer,
    getLifeExpectancy: (st) => (typeof computeLifeExpectancyRef === "function" ? computeLifeExpectancyRef(st) : 70)
  });
  const {
    EVENT_BY_ID,
    getEventBuckets,
    getChronicleBuckets,
    getStratification,
    makeReqContext,
    checkReq,
    resolveEventText
  } = reqEvalMod;

  function getLivingSaintAspect(state) {
    const tags = (state && state.tags) || [];
    if (tags.includes("saint_mercy_aspect") && !tags.includes("saint_wrath_aspect")) return "mercy";
    if (tags.includes("saint_wrath_aspect") && !tags.includes("saint_mercy_aspect")) return "wrath";
    const dom = getAlignmentInfo(state).dominant;
    if (dom === "humane") return "mercy";
    if (dom === "dogmatic") return "wrath";
    return "neutral";
  }

  function getCareerDisplayTitle(state, careerObj) {
    const c = careerObj || getCareer(state.careerId);
    const w = getWorld(state.homeWorldId);
    const tags = (state && state.tags) || [];
    if (c.id === "knight_high_king") {
      return state.gender === "female" ? "하이 퀸 (기사 행성 대군주)" : "하이 킹 (기사 행성 대군주)";
    }
    if (c.id === "assassin_operative") {
      if (tags.includes("clade_vindicare")) return "빈디카레 어쌔신 (오피시오 아사시노룸)";
      if (tags.includes("clade_callidus")) return "칼리두스 어쌔신 (오피시오 아사시노룸)";
      if (tags.includes("clade_eversor")) return "에버서 어쌔신 (오피시오 아사시노룸)";
      if (tags.includes("clade_culexus")) return "쿨렉수스 어쌔신 (오피시오 아사시노룸)";
    }
    if (c.id === "living_saint") {
      const baseTitle = state.gender === "female" ? "살아 있는 성녀" : "살아 있는 성인";
      const aspect = getLivingSaintAspect(state);
      if (aspect === "mercy") return `${baseTitle} — 자비의 성광`;
      if (aspect === "wrath") return `${baseTitle} — 심판의 성광`;
      return `${baseTitle} (임페리얼 리빙 세인트)`;
    }
    if (c.useRegimentName && w.guardRegiment) {
      return c.titleSuffix ? `${w.guardRegiment} ${c.titleSuffix}` : `${w.guardRegiment}`;
    }
    if (c.useChapterName) {
      const chap = state.chapterName || w.astartesChapter || "제국 아스타르테스 챕터";
      return c.titleSuffix ? `${chap} ${c.titleSuffix}` : `${chap} ${c.name}`;
    }
    return c.name;
  }

  function syncImperialNihilus(state) {
    if (!state || !state.globalFlags) return;
    if (state.year >= 999 && !state.globalFlags.greatRiftOpened) {
      state.globalFlags.greatRiftOpened = true;
    }
    if (!state.globalFlags.greatRiftOpened) return;
    const w = getWorld(state.worldId);
    const seg = DATA.SEGMENTA[state.segmentum];
    const isNihilus = w && w.sanctusOverride
      ? false
      : Boolean((w && w.nihilusOverride) || (seg && seg.nihilusAfterRift));
    const idx = state.tags.indexOf("imperial_nihilus");
    if (isNihilus && idx === -1) {
      state.tags.push("imperial_nihilus");
    } else if (!isNihilus && idx !== -1) {
      state.tags.splice(idx, 1);
    }
  }

  function applyDiminishedStatGain(state, statKey, rawGain, sourceType = "event") {
    if (!state || !state.stats || state.stats[statKey] === undefined) return 0;
    const cur = state.stats[statKey];
    if (!Number.isFinite(rawGain) || rawGain === 0) return 0;
    if (rawGain < 0) {
      const next = clamp(Math.round(cur + rawGain), 5, 100);
      state.stats[statKey] = next;
      return next - cur;
    }

    const cap = getStatCap(state, statKey, { getWorld, getCareer, getTrait });
    if (cur >= cap) return 0;

    const career = getCareer(state.careerId);
    const homeWorld = getWorld(state.homeWorldId || state.worldId);
    const tags = state.tags || [];
    const bodyClass = computeBodyClass(state, career);
    const reqStats = (career && career.req && career.req.stats) || {};
    const growthStats = (career && career.annualGrowth) || {};
    const isSpecialty = Boolean(
      (growthStats[statKey] && growthStats[statKey] > 0) ||
      (reqStats[statKey] && reqStats[statKey] > 0)
    );
    const isEliteBody = bodyClass === "transhuman" || bodyClass === "dreadnought" || bodyClass === "daemonic";
    const isMechInt = statKey === "Int" && ((career && career.tree === "mechanicus") || tags.includes("mechanicus"));
    const ratio = cur / Math.max(1, cap);

    if (sourceType === "passive") {
      let mult = 1.0;
      if (ratio < 0.58) mult = 1.0;
      else if (ratio < 0.78) mult = isSpecialty ? 0.75 : 0.45;
      else if (ratio < 0.92) mult = isSpecialty ? 0.50 : 0.20;
      else mult = ((career && career.tier >= 5 && isSpecialty) || (isEliteBody && isSpecialty) || isMechInt) ? 0.30 : 0;

      if (mult > 0) {
        if ((tags.includes("prodigy") || tags.includes("savant_genius")) && (statKey === "Int" || statKey === "BS")) {
          mult *= 1.25;
        }
        if (tags.includes("psyker") && statKey === "WP") {
          mult *= 1.2;
        }
        if (homeWorld && homeWorld.id === "macragge" && (statKey === "Int" || statKey === "Fel" || statKey === "Inf")) {
          mult *= 1.15;
        } else if (homeWorld && homeWorld.id === "fenris" && statKey === "WS") {
          mult *= 1.15;
        }
      }

      const eff = rawGain * mult;
      if (eff <= 0) return 0;
      const whole = Math.floor(eff);
      const frac = eff - whole;
      const gain = whole + (Math.random() < frac ? 1 : 0);
      if (gain <= 0) return 0;
      const next = clamp(cur + gain, 5, cap);
      state.stats[statKey] = next;
      return next - cur;
    }

    let mult = 1.0;
    if (sourceType === "join") {
      mult = ratio >= 0.92 ? 0.75 : 1.0;
    } else {
      if (ratio < 0.80) mult = 1.0;
      else if (ratio < 0.92) mult = 0.75;
      else mult = 0.50;
    }

    const scaled = Math.max(1, Math.round(rawGain * mult));
    const next = clamp(cur + scaled, 5, cap);
    state.stats[statKey] = next;
    return next - cur;
  }

  function computeCheckPreview(state, check) {
    const statKey = check && check.stat ? check.stat : "Int";
    const meta = STAT_META[statKey] || { name: statKey, key: statKey };
    const base = state && state.stats && Number.isFinite(state.stats[statKey]) ? state.stats[statKey] : 20;
    const diff = check && Number.isFinite(check.diff) ? check.diff : 0;
    const tags = (state && state.tags) || [];
    const career = state ? getCareer(state.careerId) : null;
    const homeWorld = state ? getWorld(state.homeWorldId || state.worldId) : null;
    const modifiers = [];

    if (diff !== 0) {
      modifiers.push({ label: diff > 0 ? "상황 유리" : "난이도", value: diff });
    }

    const wounds = state && Number.isFinite(state.wounds) ? state.wounds : 100;
    let woundPenalty = wounds <= 25 ? -16 : (wounds <= 50 ? -8 : 0);
    if (woundPenalty < 0 && homeWorld && homeWorld.id === "catachan" && (statKey === "WS" || statKey === "T")) {
      woundPenalty = Math.round(woundPenalty * 0.5);
    }
    if (woundPenalty < 0) {
      modifiers.push({ label: wounds <= 25 ? "중상" : "부상", value: woundPenalty });
    }

    const corruption = state && Number.isFinite(state.corruption) ? state.corruption : 0;
    const isChaosCareer = Boolean(career && career.tree === "chaos");
    const ignoreCorrPenalty = tags.includes("daemon_prince") || isChaosCareer || tags.includes("blank") || tags.includes("omega_pariah");
    if (!ignoreCorrPenalty) {
      if (corruption >= 75) {
        modifiers.push({ label: "심각한 오염", value: -15 });
      } else if (corruption >= 45) {
        modifiers.push({ label: "워프 오염", value: -8 });
      }
    }

    if (tags.includes("imperial_nihilus")) {
      modifiers.push({ label: "임페리움 니힐루스", value: -5 });
    }

    const tier = career ? career.tier : 1;
    if (tier >= 5) {
      modifiers.push({ label: "고위 난제", value: -9 });
    } else if (tier >= 4) {
      modifiers.push({ label: "고위 난제", value: -5 });
    }

    // 모성 · 선천 자질 · 후천 특성 판정 보정
    if (homeWorld) {
      if (homeWorld.id === "krieg" && statKey === "WP") {
        modifiers.push({ label: "비타-움의 무감각", value: 5 });
      } else if (homeWorld.id === "cadia" && statKey === "WP") {
        modifiers.push({ label: "카디아는 버틴다", value: 6 });
      } else if (homeWorld.id === "tanith" && (statKey === "Ag" || statKey === "BS")) {
        modifiers.push({ label: "유령의 발걸음", value: 5 });
      } else if (homeWorld.id === "voidborn" && (statKey === "Int" || statKey === "Ag")) {
        modifiers.push({ label: "성간 항해의 감각", value: 6 });
      } else if (homeWorld.id === "vostroya" && statKey === "BS") {
        modifiers.push({ label: "장자의 가보 화기", value: 3 });
      }
    }
    if (tags.includes("ratling") && (statKey === "BS" || statKey === "Ag")) {
      modifiers.push({ label: "래틀링 감각", value: 6 });
    }
    if (
      check &&
      check.geneseedTrial &&
      (tags.includes("geneseed_compatible") || (state && state.traitId === "geneseed_compatible"))
    ) {
      modifiers.push({ label: "진시드 적합", value: 8 });
    }
    for (let i = 0; i < tags.length; i++) {
      const at = ACQUIRED_TRAIT_EFFECTS[tags[i]];
      if (at && at.checkMods && at.checkMods[statKey]) {
        modifiers.push({ label: at.name, value: at.checkMods[statKey] });
      }
    }

    const modSum = modifiers.reduce((acc, m) => acc + m.value, 0);
    const raw = base + modSum;
    const compressed = raw > 70 ? 70 + (raw - 70) * 0.5 : raw;
    const target = clamp(Math.round(compressed), 5, 90);
    const modText = modifiers
      .map((m) => `${m.label} ${m.value > 0 ? "+" + m.value : m.value}`)
      .join(", ");

    return {
      statKey,
      statName: meta.name,
      base,
      diff,
      modifiers,
      raw: Math.round(raw),
      compressed: raw > 70,
      capped: target === 90,
      target,
      modText
    };
  }

  function rollD100(state, check) {
    const preview = computeCheckPreview(state, check);
    const roll = randInt(1, 100);
    const success = roll <= preview.target;
    const critSuccess = roll <= 5;
    const critFail = roll >= 96;
    return {
      statKey: preview.statKey,
      statName: preview.statName,
      target: preview.target,
      roll,
      success,
      critSuccess,
      critFail,
      diff: preview.diff,
      modifiers: preview.modifiers
    };
  }

  const MAX_LOGS = 2400;
  const PRUNABLE_LOG_KINDS = new Set(["chronicle", "chronicle-grim", "normal"]);
  const MORTAL_CHAPTER_RANK = {
    "청년과 입문기": 2,
    "전성기와 전선": 3,
    "연장된 전성기 (리주버냇)": 4,
    "노년과 관록": 5,
    "한계와 소모기": 6,
    "황혼기": 6
  };

  function addLog(state, text, kind = "normal", meta = null, extra = null) {
    const badge = extra && extra.badge ? extra.badge : null;
    const logAge = extra && Number.isFinite(extra.ageOverride) ? extra.ageOverride : state.age;
    const isHighlight = Boolean(
      (extra && extra.isHighlight) ||
      kind === "birth" ||
      kind === "career" ||
      kind === "death" ||
      badge === "유아기 역사 목격"
    );
    const entry = {
      year: (extra && extra.yearLabel) || formatImperialDate(state.year, state.quarter || 1),
      age: logAge,
      text,
      kind
    };
    if (meta) entry.meta = meta;
    if (badge) entry.badge = badge;
    if (extra && extra.deltaText) entry.deltaText = extra.deltaText;
    if (extra && extra.chronicleId) entry.chronicleId = extra.chronicleId;
    if (extra && extra.eventId) entry.eventId = extra.eventId;
    if (extra && extra.eventTitle) entry.eventTitle = extra.eventTitle;
    if (extra && extra.eventPremise) entry.eventPremise = extra.eventPremise;
    if (extra && extra.choiceSummary) entry.choiceSummary = extra.choiceSummary;
    if (extra && extra.isEpochMontage) entry.isEpochMontage = true;
    if (logAge >= 14) {
      const lifeExpNow = typeof computeLifeExpectancyRef === "function" ? computeLifeExpectancyRef(state) : 70;
      const lifeRatioNow = logAge / Math.max(1, lifeExpNow);
      const careerNow = getCareer(state.careerId);
      const bodyClassNow = computeBodyClass(state, careerNow);
      let chapterLabel = computeLifeChapterLabel(logAge, {
        lifeRatio: lifeRatioNow,
        lifeExpectancy: lifeExpNow,
        bodyClass: bodyClassNow,
        rejuvenatCount: state.rejuvenatCount || 0
      });
      const prevChapter =
        Array.isArray(state.logs) && state.logs.length > 0 && typeof state.logs[0].lifeChapter === "string"
          ? state.logs[0].lifeChapter
          : null;
      if (
        prevChapter &&
        MORTAL_CHAPTER_RANK[prevChapter] !== undefined &&
        MORTAL_CHAPTER_RANK[chapterLabel] !== undefined &&
        MORTAL_CHAPTER_RANK[chapterLabel] < MORTAL_CHAPTER_RANK[prevChapter]
      ) {
        const recentRejuvenat =
          chapterLabel === "연장된 전성기 (리주버냇)" &&
          lifeRatioNow < 0.68 &&
          Number.isFinite(state.lastRejuvenatAge) &&
          logAge - state.lastRejuvenatAge <= 2;
        if (!recentRejuvenat) {
          chapterLabel = prevChapter;
        }
      }
      entry.lifeChapter = chapterLabel;
    }
    if (isHighlight) entry.isHighlight = true;
    state.logs.unshift(entry);
    if (state.logs.length > MAX_LOGS) {
      // 0세 유년기(배열 말미)와 최근 기록(배열 선두)을 보호하고 중반기(25%~75%) 비하이라이트 일상 로그부터 우선 제거
      const len = state.logs.length;
      const midStart = Math.floor(len * 0.25);
      const midEnd = Math.floor(len * 0.75);
      let removeIdx = -1;
      for (let i = midEnd; i >= midStart; i--) {
        const item = state.logs[i];
        if (!item.isHighlight && PRUNABLE_LOG_KINDS.has(item.kind)) {
          removeIdx = i;
          break;
        }
      }
      if (removeIdx === -1) {
        for (let i = len - 1; i >= 0; i--) {
          const item = state.logs[i];
          if (!item.isHighlight && PRUNABLE_LOG_KINDS.has(item.kind)) {
            removeIdx = i;
            break;
          }
        }
      }
      if (removeIdx === -1) {
        for (let i = len - 1; i >= 0; i--) {
          if (state.logs[i].kind !== "birth") {
            removeIdx = i;
            break;
          }
        }
      }
      if (removeIdx !== -1) state.logs.splice(removeIdx, 1);
      else state.logs.pop();
    }
  }

  const stateLifecycleMod = createStateLifecycleModule({
    DATA,
    WORLD_BY_ID,
    ORIGIN_BY_ID,
    TRAIT_BY_ID,
    CAREER_BY_ID,
    CHAPTER_BY_ID,
    getWorld,
    getOrigin,
    getTrait,
    getCareer,
    randInt,
    pickWeighted,
    warnUnknownId,
    syncImperialNihilus,
    addLog
  });
  const {
    ERA_PRESETS,
    computeLifeExpectancy,
    createCharacter,
    migrateState
  } = stateLifecycleMod;
  computeLifeExpectancyRef = computeLifeExpectancy;

  function formatDeltaText(eff) {
    if (!eff) return "";
    const parts = [];
    if (eff.stats) {
      for (const [k, d] of Object.entries(eff.stats)) {
        if (!d) continue;
        const m = STAT_META[k];
        parts.push(`${m ? m.name : k} ${d > 0 ? "+" + d : d}`);
      }
    }
    if (eff.wounds) parts.push(`생명력 ${eff.wounds > 0 ? "+" + eff.wounds : eff.wounds}`);
    if (eff.faith) parts.push(`신앙 ${eff.faith > 0 ? "+" + eff.faith : eff.faith}`);
    if (eff.corruption) parts.push(`오염 ${eff.corruption > 0 ? "+" + eff.corruption : eff.corruption}`);
    if (eff.align) {
      for (const [k, d] of Object.entries(eff.align)) {
        if (!d) continue;
        const am = ALIGNMENT_META[k];
        parts.push(`${am ? am.name : k} ${d > 0 ? "+" + d : d}`);
      }
    }
    if (eff.warpYearShift) parts.push(`워프 시간 왜곡 +${eff.warpYearShift}년`);
    if (Array.isArray(eff.addTags)) {
      for (let i = 0; i < eff.addTags.length; i++) {
        const at = ACQUIRED_TRAIT_EFFECTS[eff.addTags[i]];
        if (at) parts.push(`특성 획득: ${at.name}(${at.summary})`);
      }
    }
    if (Array.isArray(eff.removeTags)) {
      for (let i = 0; i < eff.removeTags.length; i++) {
        const at = ACQUIRED_TRAIT_EFFECTS[eff.removeTags[i]];
        if (at) {
          parts.push(at.kind === "negative" ? `특성 치유: ${at.name}` : `특성 상실: ${at.name}`);
        }
      }
    }
    return parts.join(" · ");
  }


  function isIncorruptibleState(state) {
    return isIncorruptibleTags(state && state.tags);
  }

  function isTraitImmune(state, traitTag) {
    return isTraitImmunePure(state, traitTag, getCareer);
  }

  const crisisEndingsMod = createCrisisEndingsModule({
    getWorld,
    getCareer,
    describeReq,
    getCareerDisplayTitle,
    computeLifeExpectancy,
    getContextualOptions: (st) => getContextualOptions(st)
  });
  const {
    canRetireHonorably,
    createHonorableEndingEvent,
    createCorruptionBrinkEvent,
    createTwilightBedsideEvent,
    createYouthFatalStandEvent,
    buildStatusSummary
  } = crisisEndingsMod;

  const obituaryMod = createObituaryModule({
    getWorld,
    getCareer,
    getCharacter,
    getCareerShortName,
    getLivingSaintAspect,
    addLog
  });
  const {
    evaluateLifeGrade,
    finalizeDeath
  } = obituaryMod;

  const travelMod = createTravelModule({
    DATA,
    getWorld,
    getCareer,
    randInt
  });
  const {
    canAccessWorld,
    getTravelProfile,
    evaluateTravelAttempt,
    getTravelCandidateWorlds,
    createWarpAnomalyTransitEvent,
    createDynamicTransitEvent
  } = travelMod;

  const careerRulesMod = createCareerRulesModule({
    DATA,
    getWorld,
    getCareer,
    describeReq,
    applyAlignDelta,
    randInt,
    pickWeighted,
    makeReqContext,
    getCareerDisplayTitle,
    checkReq,
    applyDiminishedStatGain,
    rollD100,
    addLog,
    isIncorruptibleState,
    applyOutcome: (...args) => applyOutcome(...args),
    finalizeDeath
  });
  const {
    isCareerTransitionBlocked,
    isManualCareerAllowed,
    getAdmissionPreview,
    createChapterSelectionEvent,
    hasAssassinClade,
    createAssassinCladeEvent,
    createComingOfAgeEvent,
    applyCareerJoinEffects,
    createDynamicCareerOfferEvent,
    attemptCareerChange
  } = careerRulesMod;

  const outcomeChronicleMod = createOutcomeChronicleModule({
    DATA,
    randInt,
    getWorld,
    getCareer,
    getChapter,
    getCareerDisplayTitle,
    checkReq,
    makeReqContext,
    getChronicleBuckets,
    applyAlignDelta,
    applyDiminishedStatGain,
    rollD100,
    addLog,
    formatDeltaText,
    pickWeighted,
    isIncorruptibleState,
    isTraitImmune,
    syncImperialNihilus,
    finalizeDeath,
    createCorruptionBrinkEvent,
    createChapterSelectionEvent,
    hasAssassinClade,
    createAssassinCladeEvent,
    applyCareerJoinEffects
  });
  const {
    applyOutcome,
    resolvePendingChoice,
    applyChronicle,
    hasUnseenFreshChronicle,
    buildQuietMontageText,
    generateDailyFlavor
  } = outcomeChronicleMod;

  function hasTimelineWindowAtYear(state, targetYear) {
    const seen = state.seenTimeline || [];
    const heard = state.heardNews || [];
    const reqCtx = makeReqContext(state);
    for (let i = 0; i < DATA.TIMELINE.length; i++) {
      const tl = DATA.TIMELINE[i];
      const maxYear = tl.exactYear ? tl.year : (tl.endYear || tl.year + 1);
      if (targetYear < tl.year || targetYear > maxYear) continue;
      if (!seen.includes(tl.id) && checkReq(state, tl.filter, reqCtx)) return true;
      if (tl.dispatchText && targetYear === tl.year && !heard.includes(tl.id)) return true;
    }
    return false;
  }

  function shouldZoomInQuarter(state, options) {
    if (options && options.forceQuarterly) return true;
    if (state.age >= 14 && state.age < 80) return true;
    if (state.age < 14) return false;
    if (state.wounds <= 30 || state.corruption >= 85) return true;
    if (
      state.wounds <= 38 &&
      state.tags.includes("astartes") &&
      !state.tags.includes("dreadnought") &&
      !state.seenEvents.includes("ev_dreadnought_choice")
    ) {
      return true;
    }
    const career = getCareer(state.careerId);
    const bodyClass = computeBodyClass(state, career);
    if (!isImmortalBodyClass(bodyClass)) {
      const lifeExp = Math.max(1, computeLifeExpectancy(state));
      if (state.age / lifeExp >= 0.88 && lifeExp - state.age <= 12) return true;
    }
    if (hasTimelineWindowAtYear(state, state.year) || hasTimelineWindowAtYear(state, state.year + 1)) {
      return true;
    }
    return false;
  }

  function flushQuietMontage(state, yearsElapsed = 1, yearLabel = null, ageOverride = null) {
    const montageText = buildQuietMontageText(state, yearsElapsed);
    addLog(state, montageText, "normal", null, {
      badge: "세월의 기록",
      yearLabel: yearLabel || undefined,
      ageOverride: Number.isFinite(ageOverride) ? ageOverride : undefined,
      isEpochMontage: yearsElapsed >= 2
    });
    state.quietCompressedCount = 0;
    state.consecutiveDailyQuarters = 0;
  }

  function runAnnualSettlement(state, { allowHazard = true } = {}) {
    const world = getWorld(state.worldId);
    const focus = FOCUSES[state.focus] || FOCUSES.survival;
    let hazardLogged = false;

    // 14세 도달 시 출신 배경에 맞는 자연스러운 첫 직무 편입
    if (state.age === 14 && state.careerId === "child") {
      const knightSquireCareer = getCareer("knight_squire");
      if (state.tags.includes("navigator")) {
        state.careerId = "nav_apprentice";
        state.lastCareerChangeYear = state.year;
        state.careerHistory.push("nav_apprentice");
        if (!state.tags.includes("voidborn")) state.tags.push("voidborn");
        addLog(state, "14세가 되어 나비스 노빌리테 가문의 항법탑에 올라 견습 항법사로 첫 성간 항로를 배웠다.", "career", null, { badge: "직무 편입" });
      } else if (state.tags.includes("knight_blood") && knightSquireCareer && checkReq(state, knightSquireCareer.req)) {
        state.careerId = "knight_squire";
        state.lastCareerChangeYear = state.year;
        state.careerHistory.push("knight_squire");
        if (!state.tags.includes("imperial_knight")) state.tags.push("imperial_knight");
        if (!state.tags.includes("imperial_military")) state.tags.push("imperial_military");
        addLog(state, "14세가 되어 기사 가문의 종자 서약을 올리고 아미저 보행 병기의 헬름 메카니쿰 훈련에 돌입했다.", "career", null, { badge: "직무 편입" });
      } else if (
        state.tags.includes("mechanicus_blood") &&
        !state.tags.includes("abhuman") &&
        !state.tags.includes("psyker") &&
        !state.tags.includes("navigator")
      ) {
        state.careerId = "skitarii";
        state.lastCareerChangeYear = state.year;
        state.careerHistory.push("skitarii");
        if (!state.tags.includes("mechanicus")) state.tags.push("mechanicus");
        if (!state.tags.includes("bionic")) state.tags.push("bionic");
        addLog(state, "14세가 되어 기계교 견습 과정을 마치고 스키타리 예비대에 편입되었다.", "career", null, { badge: "직무 편입" });
      } else if (state.tags.includes("noble") && !state.tags.includes("disowned_noble")) {
        addLog(
          state,
          "14세가 되어 귀족 가문의 수습 기간에 들어갔다. 만 18세 성년 결단 전까지 행정부·해군·국교·아르비테스 등 정규 기관에 지원하거나, 만 18세부터 위관 장교 낙하산 임관·세네샬 승계·가문 의절 중 운명을 고를 수 있다.",
          "career",
          null,
          { badge: "가문 수습" }
        );
      } else if (
        (state.homeWorldId === "krieg" || state.worldId === "krieg") &&
        !state.tags.includes("heretic") &&
        !state.tags.includes("schola")
      ) {
        state.careerId = "astra_militarum";
        state.lastCareerChangeYear = state.year;
        state.careerHistory.push("astra_militarum");
        if (!state.tags.includes("militarum")) state.tags.push("militarum");
        if (!state.tags.includes("imperial_military")) state.tags.push("imperial_military");
        addLog(state, "14세가 되어 크리그 지하 훈련소의 실탄 사격 시험을 마치고 데스 코어 오브 크리그 정식 보병으로 배치되었다.", "career", null, { badge: "직무 편입" });
      } else if (state.tags.includes("military_blood")) {
        state.careerId = "pdf_trooper";
        state.careerHistory.push("pdf_trooper");
        addLog(state, "14세가 되어 가문의 전통에 따라 행성 방위군(PDF) 소년병으로 입대했다.", "career", null, { badge: "직무 편입" });
      } else if (!state.tags.includes("schola")) {
        state.careerId = "menial_worker";
        state.careerHistory.push("menial_worker");
        addLog(state, "성년 노동 연령에 도달해 제국 시민으로서 첫 작업 배치를 받았다. 스탯을 키워 다양한 병종에 지원할 수 있다.", "career", null, { badge: "직무 편입" });
      }
      if (state.careerId !== "child") {
        markCareerChanged(state);
      }
    }

    // 19세 진입 시 스콜라 프로제니움 · 귀족 가문 수습 종료 안전망 자동 배치 (영구 child 고착 방지)
    if (state.age >= 19 && state.careerId === "child") {
      let gradCareerId = "pdf_trooper";
      let gradMsg = "스콜라 프로제니움 과정을 수료하고 행성 방위군(PDF) 기간병으로 배치되었다. 이제 커미사르·사이온·소로리타스·심문소 등 상위 진로를 노릴 수 있다.";
      if (state.tags.includes("heretic")) {
        gradCareerId = "chaos_cultist";
        gradMsg = "이미 이단 낙인이 찍혀 정규 제국 기관 입단이 막히자 지하 카오스 밀교단에 몸을 의탁했다.";
      } else if (state.tags.includes("schola")) {
        if (
          state.faith >= 55 &&
          state.stats.WP >= 38 &&
          !state.tags.includes("abhuman") &&
          !state.tags.includes("psyker") &&
          !state.tags.includes("navigator") &&
          !state.tags.includes("mutant_sanctioned")
        ) {
          gradCareerId = "ecclesiarchy_priest";
          gradMsg = "스콜라 프로제니움 신학 과정을 우수한 성적으로 수료해 에클레시아키 사제로 서품되었다.";
        } else if (state.stats.Int >= 38 && !state.tags.includes("abhuman")) {
          gradCareerId = "administratum";
          gradMsg = "스콜라 프로제니움 행정 과정을 수료해 아드미니스트라툼 서기관으로 임관했다.";
        }
      } else if (state.tags.includes("noble") || state.tags.includes("rogue_trader_blood")) {
        if (state.tags.includes("rogue_trader_blood") && !state.tags.includes("abhuman")) {
          gradCareerId = "rt_seneschal";
          gradMsg = "가문 수습 기간을 마치고 로그 트레이더 기함의 수석 참모 '세네샬'로 정규 취임했다.";
        } else if (!state.tags.includes("abhuman")) {
          gradCareerId = "administratum";
          gradMsg = "가문 수습 기간을 마치고 제국 아드미니스트라툼 서기관으로 정규 임관했다.";
        } else {
          gradCareerId = "pdf_trooper";
          gradMsg = "가문 수습 기간을 마치고 행성 방위군(PDF) 기간병으로 편입되었다.";
        }
      } else {
        gradCareerId = "menial_worker";
        gradMsg = "성년에 도달해 제국 시민으로서 정규 직무에 편입되었다.";
      }
      const gradCareer = getCareer(gradCareerId);
      state.careerId = gradCareer.id;
      if (!UNBOUND_CAREERS.has(gradCareer.id)) {
        state.lastCareerChangeYear = state.year;
      }
      if (!state.careerHistory.includes(gradCareer.id)) state.careerHistory.push(gradCareer.id);
      applySupersedeTags(state, gradCareer);
      if (gradCareer.tree === "chaos") applyChaosAlignmentShift(state);
      markCareerChanged(state);
      if (gradCareer.onJoin && gradCareer.onJoin.addTags) {
        for (const t of gradCareer.onJoin.addTags) {
          if (!state.tags.includes(t)) {
            state.tags.push(t);
            recordTagAcquisition(state, t);
          }
        }
      }
      addLog(state, gradMsg, "career", null, { badge: "졸업 배치" });
    }

    const activeCareer = getCareer(state.careerId);

    // 연간 스탯 성장 (초점 + 현재 병종 — 수확 체감 적용, 억지 하락 0건)
    for (const key of Object.keys(STAT_META)) {
      const fGain = (focus.statDelta && focus.statDelta[key]) || 0;
      const cGain = (activeCareer.annualGrowth && activeCareer.annualGrowth[key]) || 0;
      const raw = fGain + cGain;
      if (raw > 0) {
        applyDiminishedStatGain(state, key, raw, "passive");
      }
    }

    // 하이브리드 체력 회복 · 노화 양극화 보정 · 선천/후천/모성 특전
    state.lastVitalCause = null;
    const homeWorld = getWorld(state.homeWorldId || state.worldId);
    const lifeExp = computeLifeExpectancy(state);
    let baseNaturalHeal = state.age <= lifeExp * 0.72 ? 3 : 0;
    if (state.tags.includes("geneseed_compatible") && state.age <= lifeExp * 0.85) baseNaturalHeal += 1;
    if (homeWorld.id === "necromunda" && state.age <= lifeExp * 0.8) baseNaturalHeal += 1;
    if (state.tags.includes("chronic_toxins")) baseNaturalHeal = Math.max(0, baseNaturalHeal - 1);
    let focusHeal = focus.woundsDelta || 0;
    if (focusHeal > 0) {
      if (state.age > lifeExp * 0.95) focusHeal = 0;
      else if (state.age > lifeExp * 0.82) focusHeal = Math.floor(focusHeal * 0.5);
    }
    const prevWoundsBeforeFocus = state.wounds;
    state.wounds = clamp(state.wounds + baseNaturalHeal + focusHeal, 0, state.maxWounds);
    if (focus.id === "forbidden" && state.wounds < prevWoundsBeforeFocus) {
      state.lastVitalCause = "forbidden";
    }
    const faithGain = (focus.faithDelta || 0) + (homeWorld.id === "ophelia7" && (focus.faithDelta || 0) > 0 ? 1 : 0);
    state.faith = clamp(state.faith + faithGain, 0, 100);
    const rawCorrDelta = (focus.corruptionDelta || 0) + (state.tags.includes("warp_scarred") ? 1 : 0);
    if (rawCorrDelta > 0) {
      const cappedRaw = state.age < 12 ? Math.min(rawCorrDelta, 2) : rawCorrDelta;
      let effCorrDelta = scalePositiveCorruption(state, cappedRaw);
      if (state.tags.includes("heretic") || state.tags.includes("chaos_aligned")) {
        if (state.corruption >= 92) effCorrDelta = 0;
        else if (state.corruption >= 80) effCorrDelta = Math.min(effCorrDelta, 2);
      }
      if (effCorrDelta > 0) state.corruption = clamp(state.corruption + effCorrDelta, 0, 100);
    } else if (rawCorrDelta < 0) {
      state.corruption = clamp(state.corruption + rawCorrDelta, 0, 100);
    }

    if (state.year >= 999 && !state.globalFlags.greatRiftOpened) {
      state.globalFlags.greatRiftOpened = true;
      syncImperialNihilus(state);
    }

    // 노화 처리 (기대수명 0.78 초과 시 점진적 비선형 노화, 초인은 절반 속도)
    if (state.age > lifeExp * 0.78) {
      const overRatio = (state.age - lifeExp * 0.78) / Math.max(10, lifeExp * 0.28);
      const isTranshuman = state.tags.includes("transhuman");
      const ageDamage = Math.max(1, Math.round((2.6 * overRatio + 3.2 * overRatio * overRatio) * (isTranshuman ? 0.45 : 1.0)));
      state.wounds = clamp(state.wounds - ageDamage, 0, state.maxWounds);
      state.lastVitalCause = "aging";
    }

    if (allowHazard) {
      const nihilusHaz = state.tags.includes("imperial_nihilus") ? 0.008 : 0;
      let perkHazMult = 1.0;
      if (homeWorld.id === "catachan" && ((world.tags && (world.tags.includes("death") || world.tags.includes("feral"))))) perkHazMult *= 0.5;
      if (homeWorld.id === "armageddon") perkHazMult *= 0.85;
      if (state.tags.includes("battle_hardened")) perkHazMult *= 0.75;
      if (state.tags.includes("saint_spark") && state.faith >= 70) perkHazMult *= 0.8;
      const diffHazMult =
        state.difficulty === "grimdark"
          ? ["child", "menial_worker", "pdf_trooper", "astra_militarum"].includes(state.careerId)
            ? 1.55
            : 1.25
          : 1.0;
      const totalHazard = Math.max(
        0.002,
        (world.annualHazard + (activeCareer.hazardMod || 0) + nihilusHaz) *
          (focus.hazardMult || 1) *
          perkHazMult *
          diffHazMult
      );

      if (Math.random() < totalHazard * 2.0) {
        const rawDmg = randInt(5, 13);
        const dmg = -scaleWoundDamage(state, -rawDmg);
        state.wounds = clamp(state.wounds - dmg, 0, state.maxWounds);
        state.lastVitalCause = "env_hazard";
        const hazStrat = getStratification(state);
        const hazText = pickEnvHazardText(state, world, hazStrat, randInt);
        addLog(state, hazText, "danger", null, {
          badge: "환경 위험",
          deltaText: `생명력 -${dmg}`
        });
        hazardLogged = true;
      }
    }

    return { hazardLogged };
  }

  function evaluateBeatTriggers(state, isNewYear, beforeDispatch = null, isYearlyStep = false) {
    const world = getWorld(state.worldId);

    function captureAndRegisterEventCharacters(ev) {
      const chars = Array.isArray(ev && ev.characters) ? ev.characters : [];
      if (!chars.length) return null;
      const metList = Array.isArray(state.metCharacters) ? state.metCharacters : (state.metCharacters = []);
      const directMetList = Array.isArray(state.directMetCharacters) ? state.directMetCharacters : (state.directMetCharacters = []);
      const tags = Array.isArray(state.tags) ? state.tags : [];
      const previouslyMetCharacters = chars.filter(
        (cid) => metList.includes(cid) || directMetList.includes(cid) || tags.includes(`met_${cid}`)
      );
      for (const cid of chars) {
        if (!metList.includes(cid)) metList.push(cid);
      }
      return previouslyMetCharacters;
    }

    const dispatchPending = (evObj) => {
      if (typeof beforeDispatch === "function") {
        beforeDispatch();
      } else if ((state.quietCompressedCount || 0) >= 2) {
        flushQuietMontage(state, 1);
      }
      state.quietAdultQuarters = 0;
      state.consecutiveDailyQuarters = 0;
      state.quietCompressedCount = 0;
      if (state.age >= 6 && state.age < 14) {
        state.childEventsSeen = (state.childEventsSeen || 0) + 1;
      }
      state.pendingEvent = resolveEventBonds(evObj, state);
      return { status: "event", event: state.pendingEvent };
    };

    // 아스타르테스 드레드노트 긴급 발동 체크
    if (state.wounds <= 38 && state.wounds > 0 && state.tags.includes("astartes") && !state.tags.includes("dreadnought") && !state.seenEvents.includes("ev_dreadnought_choice")) {
      const dreadEv = EVENT_BY_ID.get("ev_dreadnought_choice");
      if (dreadEv && checkReq(state, dreadEv.req)) {
        state.seenEvents.push(dreadEv.id);
        const previouslyMetCharacters = captureAndRegisterEventCharacters(dreadEv);
        return {
          result: dispatchPending(Object.assign(
            { isTimeline: false },
            dreadEv,
            { text: resolveEventText(dreadEv, state) },
            previouslyMetCharacters ? { previouslyMetCharacters } : null
          ))
        };
      }
    }

    // 사망 체크 (데몬/불굴 오염 클램프 선처리 + 청년 치명상 1회 구제 + 노화/가혹 환경 사인 분리 + 1회성 오염 임계 저항)
    if (state.tags.includes("daemon_prince") && state.corruption >= 100) {
      state.corruption = 99;
    }
    if (isIncorruptibleState(state) && state.corruption >= 100) {
      state.corruption = 0;
    }

    const curCareerForCrisis = getCareer(state.careerId);
    const isMortalForCrisis =
      !curCareerForCrisis.isTranshuman &&
      curCareerForCrisis.tree !== "officio_assassinorum" &&
      !state.tags.includes("transhuman") &&
      !state.tags.includes("astartes") &&
      !state.tags.includes("custodes") &&
      !state.tags.includes("grey_knight") &&
      !state.tags.includes("dreadnought") &&
      !state.tags.includes("daemon_prince") &&
      !state.tags.includes("living_saint");
    const isEligibleYouthStand = () => {
      if (!isMortalForCrisis || state.usedYouthFatalStand || state.age < 14 || state.age >= 45) return false;
      if (state.homeWorldId === "krieg" || state.worldId === "krieg") return true;
      const wTags = (world && world.tags) || [];
      if (
        wTags.some(
          (t) =>
            t === "krieg" ||
            t === "death" ||
            t === "warzone" ||
            t === "radiation" ||
            t === "feral" ||
            t === "underhive"
        )
      ) {
        return true;
      }
      const strat = getStratification(state);
      return strat.habitat === "frontline" || strat.lifeRealm === "military";
    };

    const lifeExpNow = computeLifeExpectancy(state);
    if (state.wounds <= 0) {
      if (isEligibleYouthStand()) {
        state.wounds = 1;
        state.usedYouthFatalStand = true;
        state.youthFatalStandAge = state.age;
        return { result: dispatchPending(createYouthFatalStandEvent(state)) };
      }
      if (state.corruption >= 100) state.corruption = 99;
      const fKey = resolveFactionEndingKey(state, curCareerForCrisis);
      const cause = buildQuarterlyWoundsDeathCause(state, world, lifeExpNow, fKey);
      finalizeDeath(state, cause);
      return { result: { status: "dead" } };
    }
    if (state.corruption >= 100 && !state.tags.includes("daemon_prince") && !isIncorruptibleState(state)) {
      if (!state.usedCorruptionBrink) {
        state.usedCorruptionBrink = true;
        return { result: dispatchPending(createCorruptionBrinkEvent(state)) };
      }
      finalizeDeath(state, `${world.name}에서 워프 오염이 한계를 넘어 육신이 카오스 스폰으로 붕괴됨`);
      return { result: { status: "dead" } };
    }

    // 필멸자 황혼기 임종 전조 1회성 사건 (45세+ & age >= 0.78*lifeExp & wounds <= 25, 크리그·암살청 제외, 청년 치명상 후 10년 경과)
    const isMortalForTwilight =
      isMortalForCrisis &&
      state.homeWorldId !== "krieg" &&
      state.worldId !== "krieg";
    const youthCooldownPassed =
      state.youthFatalStandAge == null || state.age - state.youthFatalStandAge >= 10;
    if (
      isMortalForTwilight &&
      youthCooldownPassed &&
      state.age >= 45 &&
      state.age >= lifeExpNow * 0.78 &&
      state.wounds > 0 &&
      state.wounds <= 25 &&
      !state.usedTwilightBedside
    ) {
      state.usedTwilightBedside = true;
      return { result: dispatchPending(createTwilightBedsideEvent(state)) };
    }

    // 단명·크리그·가혹 현장 청년 치명상 임종 분기 1회성 사건 (14~44세 & wounds <= 25)
    if (state.wounds > 0 && state.wounds <= 25 && isEligibleYouthStand()) {
      state.usedYouthFatalStand = true;
      state.youthFatalStandAge = state.age;
      return { result: dispatchPending(createYouthFatalStandEvent(state)) };
    }

    let reqCtx = makeReqContext(state);

    // 1순위: 역사 연표(TIMELINE) 직접 체험 + 영아기(0~5세) 목격·자동 탈출 전환 + 원격 아스트로패스 속보
    let infantWitnessLogged = false;
    for (const tl of DATA.TIMELINE) {
      const maxYear = tl.exactYear ? tl.year : (tl.endYear || tl.year + 1);
      if (state.year >= tl.year && state.year <= maxYear && !state.seenTimeline.includes(tl.id)) {
        if (state.age < 6) {
          if (tl.infantLog) {
            const infantFilter = tl.filter ? Object.assign({}, tl.filter) : null;
            if (infantFilter && infantFilter.minAge !== undefined) delete infantFilter.minAge;
            if (checkReq(state, infantFilter, reqCtx)) {
              state.seenTimeline.push(tl.id);
              if (!state.heardNews.includes(tl.id)) state.heardNews.push(tl.id);
              if (tl.setGlobalFlag) {
                state.globalFlags[tl.setGlobalFlag] = true;
                if (tl.setGlobalFlag === "greatRiftOpened") syncImperialNihilus(state);
              }
              if (tl.infantEvacWorld && state.worldId !== tl.infantEvacWorld) {
                const evacWorld = getWorld(tl.infantEvacWorld);
                state.worldId = evacWorld.id;
                if (!state.visitedWorlds.includes(evacWorld.id)) state.visitedWorlds.push(evacWorld.id);
                if (evacWorld.segmentum !== "random") state.segmentum = evacWorld.segmentum;
                syncImperialNihilus(state);
                markWorldMoved(state);
                reqCtx = makeReqContext(state);
              }
              addLog(state, tl.infantLog, "event", null, { badge: "유아기 역사 목격", isHighlight: true });
              infantWitnessLogged = true;
            }
          }
          continue;
        }
        if (checkReq(state, tl.filter, reqCtx)) {
          state.seenTimeline.push(tl.id);
          if (!state.heardNews.includes(tl.id)) state.heardNews.push(tl.id);
          const previouslyMetCharacters = captureAndRegisterEventCharacters(tl);
          return {
            result: dispatchPending(Object.assign(
              { isTimeline: true, category: "역사 사건" },
              tl,
              { text: resolveEventText(tl, state, reqCtx) },
              previouslyMetCharacters ? { previouslyMetCharacters } : null
            ))
          };
        }
      }
      if (
        isNewYear &&
        state.year === tl.year &&
        tl.dispatchText &&
        state.age >= 6 &&
        !state.seenTimeline.includes(tl.id) &&
        !state.heardNews.includes(tl.id) &&
        !reqCtx.worldTagSet.has("feral")
      ) {
        const reaches =
          tl.dispatchScope === "galaxy" ||
          (tl.dispatchScope === "sector" && (tl.dispatchSegmenta || []).includes(state.segmentum));
        if (reaches) {
          state.heardNews.push(tl.id);
          addLog(state, tl.dispatchText, "event", null, {
            badge: tl.dispatchScope === "galaxy" ? "은하 속보" : "성역 속보"
          });
        }
      }
    }

    // 1.2순위: 18세 귀족 · 로그 트레이더 · 테라 고위 귀족 성년 진로 결단 분기
    if (
      state.age === 18 &&
      state.quarter >= 2 &&
      state.careerId === "child" &&
      !state.tags.includes("schola") &&
      !state.tags.includes("disowned_noble") &&
      (state.tags.includes("noble") || state.tags.includes("rogue_trader_blood") || state.tags.includes("terra_elite")) &&
      !state.seenEvents.includes("dyn_coming_of_age_noble")
    ) {
      const comeEv = createComingOfAgeEvent(state);
      if (comeEv) {
        state.seenEvents.push("dyn_coming_of_age_noble");
        return { result: dispatchPending(comeEv) };
      }
    }

    // 1.5순위: 동적 승급 · 평행 횡단 · 최고위 추대 진로 제안 이벤트
    if (state.age >= 10) {
      const offerEv = createDynamicCareerOfferEvent(state, reqCtx, { yearlyStep: isYearlyStep });
      if (offerEv) {
        return { result: dispatchPending(offerEv) };
      }
    }

    // 2순위: 동적 조건 이벤트(EVENTS) 발동 — 0~5세 차단 + 6~13세 2~4건 성장 보장 + 성인기 완만 피티
    const adultQuietQ = state.age >= 14 ? (state.quietAdultQuarters || 0) : 0;
    const childEvents = state.childEventsSeen || 0;
    const baseEventChance =
      state.age >= 6 && state.age <= 13
        ? childEvents < 2 && state.age >= 11
          ? 0.78
          : childEvents < 2 && state.age >= 8
            ? 0.48
            : 0.34
        : state.age >= 14 && state.age <= 18
          ? 0.34
          : 0.28;
    const eventChance =
      adultQuietQ >= 15
        ? 1.0
        : adultQuietQ >= 13
          ? 0.78
          : adultQuietQ >= 10
            ? 0.52
            : baseEventChance;
    if (state.age >= 6 && Math.random() < eventChance) {
      const countsMap = state.eventCounts || {};
      const seenSet = new Set(state.seenEvents || []);
      const recentEvs = state.recentEvents || [];
      const recentSet = new Set(recentEvs);
      const recentShortSet = new Set(recentEvs.slice(0, 6));
      const freshEvents = [];
      const shortFreshEvents = [];

      const buckets = getEventBuckets(state);
      for (let b = 0; b < buckets.length; b++) {
        const arr = buckets[b];
        for (let i = 0; i < arr.length; i++) {
          const ev = arr[i];
          if (ev.once && seenSet.has(ev.id)) continue;
          const limit = ev.once ? 1 : (ev.maxRepeats || 2);
          if ((countsMap[ev.id] || 0) >= limit) continue;
          if (!checkReq(state, ev.req, reqCtx)) continue;
          if (!recentSet.has(ev.id)) freshEvents.push(ev);
          if (!recentShortSet.has(ev.id)) shortFreshEvents.push(ev);
        }
      }

      const eventPool = freshEvents.length > 0 ? freshEvents : shortFreshEvents;
      if (eventPool.length > 0) {
        const hasChaosMark =
          reqCtx.tagSet.has("mark_khorne") ||
          reqCtx.tagSet.has("mark_tzeentch") ||
          reqCtx.tagSet.has("mark_nurgle") ||
          reqCtx.tagSet.has("mark_slaanesh");
        const needsChaosMark = reqCtx.tagSet.has("heretic") && !hasChaosMark;
        const alignInfo = getAlignmentInfo(state);
        const alignBoost = alignInfo.tier >= 3 ? 2.6 : alignInfo.tier === 2 ? 2.1 : 1.7;
        const namedMult = computeNamedEncounterMultiplier((state.metCharacters || []).length);
        const weightedPool = eventPool.map((ev) => {
          let w = ev.weight || 15;
          const isWorldSpecific = ev.req && ev.req.anyWorlds && ev.req.anyWorlds.includes(state.worldId);
          const isCareerSpecific = ev.req && ev.req.anyCareers && ev.req.anyCareers.includes(state.careerId);
          const isPastContrast = ev.req && Array.isArray(ev.req.anyPastCareers) && ev.req.anyPastCareers.length > 0;
          const isChapterSpecific = ev.req && ev.req.anyChapters && state.chapterId && ev.req.anyChapters.includes(state.chapterId);
          const isEraSpecific = ev.req && (ev.req.minYear !== undefined || ev.req.maxYear !== undefined);
          const isNamedEncounter = Array.isArray(ev.characters) && ev.characters.length > 0;
          if (needsChaosMark && ev.id === "ev_chaos_whispers") w *= 5.0;
          else if (isChapterSpecific) w *= 3.0;
          else if (isNamedEncounter) w *= namedMult;
          else if (isPastContrast) w *= 2.8;
          else if (isWorldSpecific || isCareerSpecific || isEraSpecific) w *= 2.6;
          if (isBondFollowUpEvent(ev)) {
            w *= 6.5;
          }
          if (ev.alignBias && alignInfo.dominant !== "neutral") {
            if (ev.alignBias === alignInfo.dominant) w *= alignBoost;
            else w *= 0.4;
          }
          if (state.difficulty === "grimdark" && ev.grimdarkMisfortune) {
            w *= 1.65;
          }
          return { item: ev, w };
        });
        const picked = pickWeighted(weightedPool, "w").item;
        if (picked.once) state.seenEvents.push(picked.id);
        state.eventCounts = countsMap;
        state.eventCounts[picked.id] = (state.eventCounts[picked.id] || 0) + 1;
        state.recentEvents = [picked.id, ...recentEvs].slice(0, 14);
        const previouslyMetCharacters = captureAndRegisterEventCharacters(picked);
        return {
          result: dispatchPending(Object.assign(
            { isTimeline: false },
            picked,
            { text: resolveEventText(picked, state, reqCtx) },
            previouslyMetCharacters ? { previouslyMetCharacters } : null
          ))
        };
      }
    }

    // 2.2순위: 100세+ 초장수자 · 조기 승천 데몬 프린스 · 정적 풀 고갈 초인(50+)/원로(60+)/이단자 동적 작전 풀
    const isDaemonPrinceNow = state.careerId === "daemon_prince" || state.tags.includes("daemon_prince");
    const curCareerObj2 = getCareer(state.careerId);
    const isTranshumanNow =
      Boolean(curCareerObj2.isTranshuman) ||
      state.tags.includes("astartes") ||
      state.tags.includes("custodes") ||
      state.tags.includes("grey_knight") ||
      state.tags.includes("dreadnought") ||
      state.tags.includes("living_saint");
    const isChaosNow =
      curCareerObj2.tree === "chaos" ||
      state.tags.includes("heretic") ||
      state.tags.includes("chaos_aligned") ||
      isDaemonPrinceNow ||
      state.tags.includes("renegade_marine");
    const allowVetFallbackNow =
      (isTranshumanNow && state.age >= 50 && adultQuietQ >= 12) ||
      (state.age >= 60 && adultQuietQ >= 14);
    const centEligibleNow =
      state.age >= 100 ||
      isDaemonPrinceNow ||
      (isChaosNow && state.age >= 14 && adultQuietQ >= 10) ||
      allowVetFallbackNow;
    const centChance = adultQuietQ >= 14 ? 1.0 : adultQuietQ >= 10 ? 0.55 : 0.25;
    if (centEligibleNow && Math.random() < centChance) {
      const centEv = createDynamicCentenarianEvent(
        state,
        reqCtx,
        {
          getWorld,
          getCareer,
          isIncorruptibleState
        },
        {
          allowEarlyChaosFallback: isChaosNow && adultQuietQ >= 10,
          allowVeteranFallback: allowVetFallbackNow,
          cooldownYears: adultQuietQ >= 14 ? 2 : 4
        }
      );
      if (centEv) {
        return { result: dispatchPending(centEv) };
      }
    }

    // 2.5순위: 업무 특성 및 계급에 따른 강제 파견 / 작전 배치 / 성간 이주 기회
    const curCareerObj = getCareer(state.careerId);
    const isForcedDuty = curCareerObj.transitTier === "forced" || curCareerObj.transitTier === "astartes_scout";
    const transitCooldown = isForcedDuty ? 5 : 7;
    const transitChance = isForcedDuty ? 0.10 : 0.05;
    if (state.age >= 16 && state.year - state.lastTravelYear >= transitCooldown && Math.random() < transitChance) {
      const transitEv = createDynamicTransitEvent(state);
      if (transitEv) {
        state.lastTravelYear = state.year;
        return { result: dispatchPending(transitEv) };
      }
    }

    return { result: null, reqCtx, infantWitnessLogged };
  }

  function advanceQuarter(state, options = {}) {
    if (!state.alive || state.pendingEvent) return { status: "blocked" };

    // 5구간 동적 시간 압축 (Phase 1A):
    // 0세 첫 틱(0세 전용 연대기 소화) + 1~5세 연 1틱 / 6~13세 반기 1틱(연 2틱) / 14~79세 분기 1틱 / 80~149세 연 1틱 / 150세+ 3~5년 에포크 틱
    // 단 역사 대사건·위기·임종·승급 해에는 분기 단위로 자동 줌인한다.
    const zoomedIn = shouldZoomInQuarter(state, options);

    // 150세+ 초장수·영원기: 평시 3~5년 에포크 점프 (연도별 정산 + 수작업 100+ 마일스톤 우선 + 드라마 줌인 즉시 정지)
    if (state.age >= 150 && !zoomedIn) {
      const targetSpan = randInt(3, 5);
      const epochStartYear = state.year + 1;
      let yearsElapsed = 0;
      let hazardUsed = false;

      for (let stepY = 0; stepY < targetSpan; stepY++) {
        state.quarter = 1;
        state.age += 1;
        state.year += 1;
        yearsElapsed += 1;

        const settle = runAnnualSettlement(state, { allowHazard: !hazardUsed });
        if (settle.hazardLogged) hazardUsed = true;

        const beat = evaluateBeatTriggers(
          state,
          true,
          () => {
            if (yearsElapsed >= 3) {
              flushQuietMontage(
                state,
                yearsElapsed - 1,
                `${formatImperialYear(epochStartYear)} ~ ${formatImperialYear(state.year - 1)}`,
                state.age - 1
              );
            }
          },
          true
        );
        if (beat.result) {
          return Object.assign({ isNewYear: true, yearsElapsed }, beat.result);
        }
        // 미출력 100세+ 수작업 마일스톤 연대기(150/160/170/180/240/320/420세 등)가 열리면 에포크 몽타주보다 우선 출력
        if (!beat.infantWitnessLogged && hasUnseenFreshChronicle(state, beat.reqCtx, 100)) {
          if (yearsElapsed >= 2) {
            flushQuietMontage(
              state,
              yearsElapsed - 1,
              `${formatImperialYear(epochStartYear)} ~ ${formatImperialYear(state.year - 1)}`,
              state.age - 1
            );
          }
          applyChronicle(state, beat.reqCtx, { minReqAge: 100 });
          state.quietAdultQuarters = (state.quietAdultQuarters || 0) + 1;
          return { status: "ok", isNewYear: true, yearsElapsed, quietCompressed: false };
        }
        // 에포크 도중 위기/역사 줌인 조건에 진입하면 정확히 그 해에 멈춘다
        if (shouldZoomInQuarter(state, options)) {
          break;
        }
      }

      // 같은 해에 [환경 위험] 중상으로 즉시 줌인 탈출(yearsElapsed === 1)한 경우 "큰 사건 없이" 몽타주 중첩 차단
      if (!(hazardUsed && yearsElapsed === 1)) {
        const spanLabel =
          yearsElapsed > 1
            ? `${formatImperialYear(epochStartYear)} ~ ${formatImperialYear(state.year)}`
            : formatImperialDate(state.year, state.quarter || 1);
        flushQuietMontage(state, yearsElapsed, spanLabel);
      }
      state.quietAdultQuarters = (state.quietAdultQuarters || 0) + 1;
      return { status: "ok", isNewYear: true, yearsElapsed, quietCompressed: false };
    }

    let isNewYear = false;
    let isYearlyStep = false;
    const fastKid = Boolean(options && options.fastChildhood && state.age < 13);

    if (state.age === 0 && (state.quarter || 1) === 1) {
      // 0세 첫 틱: 0세 신생아 전용 연대기(12종)와 출생 연도 유아 목격 로그를 1회 소화한다
      state.quarter = 3;
    } else if (state.age < 6 || fastKid) {
      // 유아기(1~5세) 및 fastChildhood 호환: 연 1틱
      state.quarter = 1;
      state.age += 1;
      state.year += 1;
      isNewYear = true;
      isYearlyStep = true;
    } else if (state.age < 14) {
      // 아동기(6~13세): 반기 1틱 (상반기 q=1 -> 하반기 q=3 -> 다음 해 q=1)
      if (!state.quarter || state.quarter >= 2) {
        state.quarter = 1;
        state.age += 1;
        state.year += 1;
        isNewYear = true;
      } else {
        state.quarter = 3;
      }
    } else if (state.age >= 80 && !zoomedIn) {
      // 장수기(80~149세) 평시: 연 1틱
      state.quarter = 1;
      state.age += 1;
      state.year += 1;
      isNewYear = true;
      isYearlyStep = true;
    } else {
      // 성인기(14~79세) 및 80세+ 드라마 줌인: 분기 1틱 (연 3분기)
      if (!state.quarter || state.quarter >= 3) {
        state.quarter = 1;
        state.age += 1;
        state.year += 1;
        isNewYear = true;
      } else {
        state.quarter += 1;
      }
    }

    let hazardThisTick = false;
    if (isNewYear) {
      const settle = runAnnualSettlement(state, { allowHazard: true });
      hazardThisTick = Boolean(settle && settle.hazardLogged);
    }

    const beat = evaluateBeatTriggers(state, isNewYear, null, isYearlyStep);
    if (beat.result) {
      return Object.assign({ isNewYear, yearsElapsed: isNewYear ? 1 : 0 }, beat.result);
    }

    // 3순위: 일상·부조리 연대기 기록 및 성인기 조용한 분기 압축
    let quietCompressed = false;
    if (!beat.infantWitnessLogged) {
      if (state.age < 14) {
        applyChronicle(state, beat.reqCtx);
      } else {
        const hasFresh = hasUnseenFreshChronicle(state, beat.reqCtx);
        if ((state.consecutiveDailyQuarters || 0) < 2 && hasFresh) {
          applyChronicle(state, beat.reqCtx);
          state.consecutiveDailyQuarters = (state.consecutiveDailyQuarters || 0) + 1;
          state.quietCompressedCount = 0;
        } else {
          state.quietCompressedCount = (state.quietCompressedCount || 0) + 1;
          if (isYearlyStep) {
            if (!hazardThisTick && state.quietCompressedCount >= 2) {
              const qYears = state.quietCompressedCount;
              flushQuietMontage(
                state,
                qYears,
                `${formatImperialYear(state.year - qYears + 1)} ~ ${formatImperialYear(state.year)}`
              );
            } else {
              quietCompressed = !hazardThisTick;
            }
          } else if (state.quarter === 3 && state.quietCompressedCount >= 2) {
            flushQuietMontage(state, 1);
          } else {
            quietCompressed = true;
          }
        }
      }
    }

    if (state.age >= 14) {
      state.quietAdultQuarters = (state.quietAdultQuarters || 0) + 1;
    }
    return { status: "ok", isNewYear, yearsElapsed: isNewYear ? 1 : 0, quietCompressed };
  }


  function advanceYear(state) {
    // 1년 단위 호출 호환 래퍼 (다음 해 진입 또는 이벤트/사망까지 최대 3분기 진행)
    let res = { status: "ok" };
    for (let i = 0; i < 3; i++) {
      res = advanceQuarter(state);
      if (res.status !== "ok" || res.isNewYear) return res;
    }
    return res;
  }


  const careerActionsMod = createCareerActionsModule({
    DATA,
    getWorld,
    getCareer,
    getChapter,
    applyAlignDelta,
    randInt,
    getLivingSaintAspect,
    syncImperialNihilus,
    applyDiminishedStatGain,
    addLog,
    formatDeltaText,
    isIncorruptibleState,
    scalePositiveCorruption,
    scaleWoundDamage,
    canRetireHonorably,
    createHonorableEndingEvent,
    evaluateTravelAttempt
  });
  const {
    canUseRejuvenat,
    canUseAugmetics,
    canUsePenance,
    getCareerAction,
    performAction
  } = careerActionsMod;

  function getContextualOptions(state) {
    const reqCtx = makeReqContext(state);
    const curCareer = getCareer(state.careerId);
    const alignInfo = reqCtx.alignInfo || getAlignmentInfo(state);
    const history = state.careerHistory || [state.careerId];
    const declined = state.declinedCareers || {};
    const isSwornInstitution = !UNBOUND_CAREERS.has(curCareer.id);
    const lastChange = Number.isFinite(state.lastCareerChangeYear) ? state.lastCareerChangeYear : -999;
    const manualCareerCooldownLeft = Math.max(0, 2 - (state.year - lastChange));
    const careerRetryAfter = state.careerRetryAfter || {};
    const unlockedCareers = [];
    const readyEventCareers = [];
    const lockedCareers = [];

    for (let i = 0; i < DATA.CAREERS.length; i++) {
      const c = DATA.CAREERS[i];
      if (!c.selectable || c.id === state.careerId) continue;
      const blocked = isCareerTransitionBlocked(state, c, curCareer, alignInfo);
      const eligible = !blocked && checkReq(state, c.req, reqCtx);
      const alreadyHeld = history.includes(c.id);
      if (eligible && !alreadyHeld) {
        if (c.entryMode === "event") {
          const isCooling = declined[c.id] !== undefined && state.year - declined[c.id] < 8;
          const closedSourceBlocked = isClosedVowCrossBlocked(curCareer, c);
          const meaningful =
            curCareer.id === "child" ||
            c.tier > curCareer.tier ||
            (c.tier === curCareer.tier && (c.tree !== curCareer.tree || isDirectSuccessorReq(curCareer.id, c.req))) ||
            c.tree === "chaos";
          if (!isCooling && !closedSourceBlocked && meaningful) readyEventCareers.push(c);
          lockedCareers.push(c);
        } else if (isManualCareerAllowed(state, c, curCareer)) {
          unlockedCareers.push(c);
        } else {
          lockedCareers.push(c);
        }
      } else {
        lockedCareers.push(c);
      }
    }

    unlockedCareers.sort((a, b) => {
      const sa = a.tree === curCareer.tree ? 1 : 0;
      const sb = b.tree === curCareer.tree ? 1 : 0;
      if (sa !== sb) return sb - sa;
      return b.tier - a.tier;
    });
    readyEventCareers.sort((a, b) => b.tier - a.tier);

    // 앞으로 가장 가까운 추천 진로 3개 계산 (같은 트리 다음 계급 최우선, 정규 서약 기관은 타 기관 open 쇼핑 제외)
    const nearCareers = lockedCareers
      .filter((c) => {
        if (history.includes(c.id)) return false;
        if (readyEventCareers.includes(c)) return false;
        if (isCareerTransitionBlocked(state, c, curCareer, alignInfo)) return false;
        if (
          isSwornInstitution &&
          c.entryMode !== "event" &&
          c.tree !== curCareer.tree &&
          c.tree !== "chaos" &&
          !c.isTranshuman &&
          c.tree !== "psyker"
        ) {
          return false;
        }
        const r = c.req || {};
        if (r.gender && r.gender !== state.gender) return false;
        if (r.maxAge !== undefined && state.age > r.maxAge) return false;
        if (r.excludeTags && r.excludeTags.some((t) => reqCtx.tagSet.has(t))) return false;
        if (r.allTags && !r.allTags.every((t) => reqCtx.tagSet.has(t))) return false;
        if (r.anyCareers && !r.anyCareers.includes(state.careerId)) return false;
        if (curCareer.id !== "child" && c.tier < curCareer.tier && c.tree !== "chaos") return false;
        return true;
      })
      .sort((a, b) => {
        const sa = a.tree === curCareer.tree ? 0 : 1;
        const sb = b.tree === curCareer.tree ? 0 : 1;
        if (sa !== sb) return sa - sb;
        return a.tier - b.tier;
      })
      .slice(0, 3);

    const actions = [];
    const careerAct = getCareerAction(state);
    if (careerAct) {
      actions.push({
        id: careerAct.id,
        name: careerAct.name,
        desc: careerAct.desc,
        btnLabel: careerAct.btnLabel
      });
    }
    if (canUsePenance(state).ok) {
      const hasRuthless = normalizeAlignment(state).ruthless > 0;
      const penHeal = [];
      if (state.tags.includes("shell_shocked")) penHeal.push("포탄 충격");
      if (state.tags.includes("warp_scarred")) penHeal.push("워프 흉터");
      const corrPart = state.corruption > 0 ? "오염 -14, " : "";
      const healPart = penHeal.length ? `, ${penHeal.join("·")} 치유` : "";
      actions.push({
        id: "penance",
        name: "성당 고해와 정화 의식",
        desc: hasRuthless
          ? `${corrPart}신앙 +7, 암흑 -3, 교조 +1${healPart} (생명력 -7, 재사용 3년)`
          : `${corrPart}신앙 +7${healPart} (생명력 -7, 재사용 3년)`,
        btnLabel: "정화 고행 수행"
      });
    }
    const augChk = canUseAugmetics(state);
    if (augChk.ok) {
      const augHeal = [];
      if (state.tags.includes("crippled_limb")) augHeal.push("불구");
      if (state.tags.includes("chronic_toxins")) augHeal.push("만성 독소");
      const augHealPart = augHeal.length ? `, ${augHeal.join("·")} 치유` : "";
      actions.push({
        id: "augmetics",
        name: `기계교 의체 개조 (${state.augmeticsCount}/3)`,
        desc: `강인 +5, 백병 +3, 지성 +3, 최대 생명력 +10, 생명력 +15, 기대수명 +18년${augHealPart} (${augChk.isMech ? "기계교 의례 · 무료" : "권위 -" + augChk.infCost + " 소모"}, 교섭 -2)`,
        btnLabel: "의체 시술 받기"
      });
    }
    const rejChk = canUseRejuvenat(state);
    if (rejChk.ok) {
      const rejHealPart = state.tags.includes("chronic_toxins") ? " · 만성 독소 치유" : "";
      actions.push({
        id: "rejuvenat",
        name: `리주버냇 수명 연장 시술 (${state.rejuvenatCount}/3)`,
        desc: `권위 -${rejChk.infCost} 소모 · 강인 +4 · 기대수명 +55년 · 생명력 +30 회복${rejHealPart}`,
        btnLabel: "수명 연장 신청"
      });
    }
    const retireChk = canRetireHonorably(state);
    if (retireChk.ok) {
      actions.push({
        id: "retire_honorable",
        name: retireChk.name,
        desc: retireChk.desc,
        btnLabel: retireChk.btnLabel
      });
    }

    return {
      unlockedCareers,
      readyEventCareers,
      lockedCareers,
      nearCareers,
      actions,
      isSwornInstitution,
      manualCareerCooldownLeft,
      careerRetryAfter,
      travelProfile: getTravelProfile(state),
      travelWorlds: getTravelCandidateWorlds(state)
    };
  }

  const Engine = {
    SAVE_VERSION,
    BOND_TAG_KEYS,
    BOND_ALLOWED_JOSA_PAIRS,
    PEACEFUL_DEATH_RE,
    isNonViolentDeathCause,
    ALIGNMENT_KEYS,
    ALIGNMENT_META,
    SOCIAL_TIER_ORDER,
    SOCIAL_TIER_LABELS,
    ORIGIN_CLASS_KEYS,
    ORIGIN_CLASS_LABELS,
    HABITAT_KEYS,
    HABITAT_LABELS,
    LIFE_REALM_KEYS,
    LIFE_REALM_LABELS,
    BODY_CLASS_KEYS,
    BODY_CLASS_LABELS,
    FACTION_ENDING_KEYS,
    STAT_META,
    ACQUIRED_TRAIT_EFFECTS,
    ANOMALY_TAG_EFFECTS,
    FOCUSES,
    ERA_PRESETS,
    TAG_LABELS,
    NOBLE_HIDDEN_LOW_CAREERS,
    clamp,
    hasBatchim,
    josa,
    normalizeAlignment,
    applyAlignDelta,
    getAlignmentInfo,
    getStratification,
    getStatCap: (state, statKey) => getStatCap(state, statKey, { getWorld, getCareer, getTrait }),
    getAllStatCaps: (state) => getAllStatCaps(state, { getWorld, getCareer, getTrait }),
    getAcquiredTraits,
    getAwakenedAnomalies,
    isTraitImmune: (state, traitTag) => isTraitImmune(state, traitTag, getCareer),
    applyDiminishedStatGain,
    computeCheckPreview,
    isUnboundCareer,
    isParachuteNobleOfficer,
    isManualCareerAllowed,
    getAdmissionPreview,
    canAccessWorld,
    formatImperialYear,
    formatImperialDate,
    formatBondTagLabel,
    getWorld,
    getWorldShortTag,
    getOrigin,
    getTrait,
    getCareer,
    getCharacter,
    getChapter,
    getCareerAction,
    getCareerDisplayTitle,
    checkReq,
    resolveEventText,
    resolveBondText,
    resolveEventBonds,
    describeReq,
    rollD100,
    computeLifeExpectancy,
    createCharacter,
    migrateState,
    advanceQuarter,
    advanceYear,
    resolvePendingChoice,
    attemptCareerChange,
    performAction,
    canRetireHonorably,
    createHonorableEndingEvent,
    createCorruptionBrinkEvent,
    createTwilightBedsideEvent,
    createYouthFatalStandEvent,
    sortTagsByImportance,
    extractEventPremise,
    summarizeChoiceLabel,
    computeLifeChapterLabel,
    isImmortalBodyClass,
    resolveFactionEndingKey: (state, career) => resolveFactionEndingKey(state, career || (state ? getCareer(state.careerId) : null)),
    buildStatusSummary,
    evaluateLifeGrade,
    createWarpAnomalyTransitEvent,
    createDynamicCareerOfferEvent,
    createAssassinCladeEvent,
    createComingOfAgeEvent,
    getTravelProfile,
    evaluateTravelAttempt,
    getTravelCandidateWorlds,
    getContextualOptions
  };

  return Engine;
}

