import {
  ALIGNMENT_KEYS,
  ALIGNMENT_META,
  BODY_CLASS_KEYS,
  BODY_CLASS_LABELS,
  BOND_ALLOWED_JOSA_PAIRS,
  BOND_TAG_KEYS,
  CAMPAIGN_THEATER_LABELS,
  CLIMATE_LABELS,
  FACTION_ENDING_KEYS,
  FOCUSES,
  HABITAT_KEYS,
  HABITAT_LABELS,
  LEAP_LADDER_META,
  LIFE_REALM_KEYS,
  LIFE_REALM_LABELS,
  ORIGIN_CLASS_KEYS,
  ORIGIN_CLASS_LABELS,
  PEACEFUL_DEATH_RE,
  QUARTER_LABELS,
  RECKONING_AXES,
  RECKONING_KEYS,
  ROLE_BAND_LABELS,
  ROLE_BAND_ORDER,
  SAVE_VERSION,
  SOCIAL_TIER_LABELS,
  SOCIAL_TIER_ORDER,
  STANCES,
  STAT_META,
  URBAN_LEVEL_LABELS,
  URBAN_LEVEL_ORDER,
  clamp,
  computeBodyClass,
  computeLifeChapterLabel,
  computeRoleBand,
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
  getMinCareerYears,
  isUnboundCareer,
  isAutoVerticalPromotionTarget,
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
  CAREER_DOCTRINES,
  PERMANENT_SCAR_EFFECTS,
  PERMANENT_SCAR_KEYS,
  getAcquiredTraits,
  getAwakenedAnomalies,
  getCareerDoctrine,
  getPermanentScars,
  isPermanentScarTag,
  getStatCap,
  getAllStatCaps,
  scaleWoundDamage,
  isTraitImmune as isTraitImmunePure
} from "./statCaps.js";
import {
  applyAlignDeltaWithOpposition,
  extractEventPremise,
  recordTagAcquisition,
  resolveBondText,
  resolveEventBonds,
  sortTagsByImportance,
  summarizeChoiceLabel
} from "./narrativeMemory.js";
import { createOutcomeChronicleModule } from "./outcomeChronicle.js";
import { createTimeStepperModule } from "./timeStepper.js";
import { createReckoningLadderModule } from "./reckoningLadder.js";
import { createCampaignTheaterModule } from "./campaignTheater.js";
import {
  PROSE_SKELETONS,
  formatYearSpanLabel,
  synthesizeContextualChronicle
} from "./proseSynthesizer.js";
import {
  COMPANION_BOND_SLOTS,
  EPOCH_CRISES,
  FLAGSHIP_ARCS,
  matchFlagshipArcForState,
  sanitizePhase2State,
  recordWorldDeed,
  recordMemoryHook,
  createNarrativeDirectorModule
} from "./narrativeDirector.js";
import {
  EPOCH_STORYLETS,
  GENERAL_STORYLETS,
  createStoryletEngineModule
} from "./storyletEngine.js";
import {
  FACTION_DUTY_PROFILES,
  getFactionDutyProfile,
  createFactionDutiesModule
} from "./factionDuties.js";
import { createEventAdapterModule } from "./eventAdapter.js";
import { createCohortPeers } from "./cohortLegacy.js";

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
    describeReq,
    describeUnmetReq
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
    const isOrdinaryMortal =
      !isEliteBody &&
      (!career || career.tree !== "officio_assassinorum") &&
      !tags.includes("living_saint") &&
      !tags.includes("saint_vessel") &&
      !tags.includes("daemon_prince");
    const hasAnomaly =
      tags.some((t) => Boolean(ANOMALY_TAG_EFFECTS[t])) ||
      Boolean(ANOMALY_TAG_EFFECTS[state.traitId]);
    const bionicBonus = Math.min(4, Math.max(tags.includes("bionic") ? 2 : 0, (state.augmeticsCount || 0) * 2));
    const mortalSoftcap =
      (isSpecialty ? 70 : 60) +
      (career && career.tier >= 5 ? 6 : 0) +
      (hasAnomaly ? 8 : 0) +
      bionicBonus;
    const overSoftcap = isOrdinaryMortal && cur >= mortalSoftcap;
    const ratio = cur / Math.max(1, cap);

    if (sourceType === "passive") {
      // Phase 1B 성장 곡선 리밸런싱: 50세 만렙 포화 차단 + 전공 스탯 중심 성장 (Tier 6 도달성 보존)
      let mult = 1.0;
      if (ratio < 0.50) mult = 1.0;
      else if (ratio < 0.72) mult = isSpecialty ? 0.65 : 0.35;
      else if (ratio < 0.86) mult = isSpecialty ? 0.38 : 0.12;
      else mult = ((career && career.tier >= 5 && isSpecialty) || (isEliteBody && isSpecialty) || isMechInt) ? 0.22 : 0;

      if (overSoftcap && mult > 0) {
        mult *= 0.35;
      }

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
      const scaled = Math.max(1, Math.round(rawGain * mult));
      const next = clamp(cur + scaled, 5, cap);
      state.stats[statKey] = next;
      return next - cur;
    }

    // v3.0 Phase 1: 이벤트 출처 수확 체감 강화 (48세 만렙 인플레 차단)
    if (ratio < 0.55) mult = 1.0;
    else if (ratio < 0.72) mult = 0.65;
    else if (ratio < 0.85) mult = 0.35;
    else mult = 0.15;

    if (overSoftcap) {
      mult *= 0.45;
    }

    const eff = rawGain * mult;
    if (eff <= 0) return 0;
    const whole = Math.floor(eff);
    const frac = eff - whole;
    let scaled = whole + (Math.random() < frac ? 1 : 0);
    if (scaled <= 0 && ((career && career.tier >= 5 && isSpecialty) || (isEliteBody && isSpecialty))) {
      scaled = 1;
    }
    if (scaled <= 0) return 0;
    const next = clamp(cur + scaled, 5, cap);
    state.stats[statKey] = next;
    return next - cur;
  }

  function computeCheckPreview(state, check, evCtx = null) {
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

    // 직군 고유 교리(Career Doctrine) 판정 보너스 (Phase 1B)
    const doctrine = getCareerDoctrine(state, career, getLivingSaintAspect);
    if (doctrine && doctrine.checkMods && doctrine.checkMods[statKey]) {
      modifiers.push({ label: `교리(${doctrine.name})`, value: doctrine.checkMods[statKey] });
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
      const sc = PERMANENT_SCAR_EFFECTS[tags[i]];
      if (sc && sc.checkMods && sc.checkMods[statKey]) {
        modifiers.push({ label: `상흔(${sc.name})`, value: sc.checkMods[statKey] });
      }
    }

    let usedPreparedCheck = false;
    const skipBuffs = Boolean(evCtx && evCtx.skipBuffs);
    if (
      !skipBuffs &&
      state &&
      state.preparedCheck &&
      Number.isFinite(state.preparedCheck.bonus) &&
      state.preparedCheck.bonus > 0 &&
      (!Number.isFinite(state.preparedCheck.expiresYear) || state.year <= state.preparedCheck.expiresYear) &&
      (!evCtx || !evCtx.isHonorableEnding)
    ) {
      usedPreparedCheck = true;
      modifiers.push({
        label: `준비(${state.preparedCheck.label || "사전 태세"})`,
        value: clamp(Math.round(state.preparedCheck.bonus), 1, 10)
      });
    }

    let usedMemoryHookId = null;
    if (!skipBuffs && typeof director !== "undefined" && director && typeof director.findMatchingMemoryHook === "function") {
      const matchedHook = director.findMatchingMemoryHook(state, statKey, evCtx);
      if (matchedHook && Number.isFinite(matchedHook.bonus) && matchedHook.bonus > 0) {
        usedMemoryHookId = matchedHook.id;
        modifiers.push({
          label: `기억(${matchedHook.label})`,
          value: clamp(Math.round(matchedHook.bonus), 2, 8)
        });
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
      modText,
      usedPreparedCheck,
      usedMemoryHookId
    };
  }

  function rollD100(state, check, evCtx = null) {
    const preview = computeCheckPreview(state, check, evCtx);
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
      modifiers: preview.modifiers,
      usedPreparedCheck: Boolean(preview.usedPreparedCheck),
      usedMemoryHookId: preview.usedMemoryHookId || null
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

  function pruneLogsToMax(state) {
    if (!state || !Array.isArray(state.logs)) return;
    while (state.logs.length > MAX_LOGS) {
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
    if (extra && extra.isAutoResolvedEvent) entry.isAutoResolvedEvent = true;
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
    pruneLogsToMax(state);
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
    if (eff.grantPreparedCheck && Number.isFinite(eff.grantPreparedCheck.bonus)) {
      parts.push(`준비 태세 +${eff.grantPreparedCheck.bonus}%`);
    }
    if (eff.reckoning && typeof eff.reckoning === "object") {
      for (const [k, d] of Object.entries(eff.reckoning)) {
        if (!Number.isFinite(d) || d === 0) continue;
        const am = RECKONING_AXES[k];
        const rName = am ? am.name : k;
        parts.push(`${rName} 압박 ${d > 0 ? "+" + d : d}`);
      }
    }
    if (Number.isFinite(eff.comradeTrustDelta) && eff.comradeTrustDelta !== 0) {
      parts.push(`전우 신뢰 ${eff.comradeTrustDelta > 0 ? "+" + eff.comradeTrustDelta : eff.comradeTrustDelta}`);
    }
    if (eff.comradeDied) {
      parts.push("전우 전사");
    }
    if (Array.isArray(eff.addTags)) {
      for (let i = 0; i < eff.addTags.length; i++) {
        const tagKey = eff.addTags[i];
        const at = ACQUIRED_TRAIT_EFFECTS[tagKey];
        if (at) parts.push(`특성 획득: ${at.name}(${at.summary})`);
        const sc = PERMANENT_SCAR_EFFECTS[tagKey];
        if (sc) parts.push(`영구 상흔: ${sc.name}(${sc.summary})`);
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

  const director = createNarrativeDirectorModule({
    getWorld,
    getCareer,
    getCareerDisplayTitle,
    randInt,
    addLog,
    extractEventPremise
  });

  const storyletEngine = createStoryletEngineModule({
    getWorld,
    getCareer,
    getCareerDisplayTitle,
    isIncorruptibleState,
    pickWeighted
  });

  const factionDuties = createFactionDutiesModule({
    getWorld,
    getCareer,
    getTrait,
    getCareerDisplayTitle,
    getLivingSaintAspect,
    isIncorruptibleState
  });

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
    getCareerDisplayTitle,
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
    getEventById: (id) => EVENT_BY_ID.get(id) || null,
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
    syncImperialNihilus,
    applyOutcome: (...args) => applyOutcome(...args),
    finalizeDeath,
    consumeMemoryHook: director.consumeMemoryHook,
    formatDeltaText,
    isTraitImmune
  });
  const {
    isCareerTransitionBlocked,
    isManualCareerAllowed,
    getAdmissionPreview,
    resolveTrialTransitWorldId,
    applyTrialTransit,
    hasInquisitorOrdo,
    createOrdoSelectionEvent,
    createChapterSelectionEvent,
    hasAssassinClade,
    createAssassinCladeEvent,
    createComingOfAgeEvent,
    applyCareerJoinEffects,
    createDynamicCareerOfferEvent,
    tryAutoVerticalPromotion,
    attemptCareerChange
  } = careerRulesMod;

  const eventAdapter = createEventAdapterModule({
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
  });

  const reckoningMod = createReckoningLadderModule({
    getCareer,
    isIncorruptibleState,
    recordTagAcquisition
  });

  const campaignMod = createCampaignTheaterModule({
    DATA,
    getCareer,
    randInt
  });

  const outcomeChronicleMod = createOutcomeChronicleModule({
    DATA,
    randInt,
    getWorld,
    getCareer,
    getChapter,
    getCareerDisplayTitle,
    checkReq,
    makeReqContext,
    resolveEventText,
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
    createOrdoSelectionEvent,
    applyTrialTransit,
    applyCareerJoinEffects,
    startArc: director.startArc,
    advanceArc: director.advanceArc,
    scheduleEvent: director.scheduleEvent,
    consumeMemoryHook: director.consumeMemoryHook,
    attachMemoryLead: director.attachMemoryLead,
    applyReckoningDelta: reckoningMod.applyReckoningDelta,
    addLeapLadder: reckoningMod.addLeapLadder,
    resolveLeapLadder: reckoningMod.resolveLeapLadder,
    startCampaign: campaignMod.startCampaign,
    endCampaign: campaignMod.endCampaign,
    applyComradeTrustDelta: campaignMod.applyComradeTrustDelta,
    markComradeDied: campaignMod.markComradeDied
  });
  const {
    applyOutcome,
    resolvePendingChoice,
    applyChronicle,
    hasUnseenFreshChronicle,
    checkMilestoneTraitAwakening,
    buildQuietMontageText,
    emitSynthesizedChronicle
  } = outcomeChronicleMod;

  const timeStepperMod = createTimeStepperModule({
    DATA,
    EVENT_BY_ID,
    getWorld,
    getCareer,
    getLivingSaintAspect,
    randInt,
    pickWeighted,
    makeReqContext,
    getStratification,
    getEventBuckets,
    checkReq,
    resolveEventText,
    computeLifeExpectancy,
    applyDiminishedStatGain,
    syncImperialNihilus,
    isIncorruptibleState,
    resolveFactionEndingKey,
    addLog,
    pruneLogsToMax,
    finalizeDeath,
    createYouthFatalStandEvent,
    createCorruptionBrinkEvent,
    createTwilightBedsideEvent,
    createComingOfAgeEvent,
    createDynamicCareerOfferEvent,
    createDynamicTransitEvent,
    applyChronicle,
    hasUnseenFreshChronicle,
    buildQuietMontageText,
    emitSynthesizedChronicle,
    checkMilestoneTraitAwakening,
    director,
    pickDynamicStorylet: storyletEngine.pickDynamicStorylet,
    canAccessWorld,
    eventAdapter,
    tryAutoVerticalPromotion,
    tickAnnualReckoning: reckoningMod.tickAnnualReckoning,
    checkReckoningThresholdEvent: reckoningMod.checkReckoningThresholdEvent,
    tickCampaignQuarter: campaignMod.tickCampaignQuarter,
    createCampaignEntryOfferEvent: campaignMod.createCampaignEntryOfferEvent,
    buildCampaignAutoChronicle: campaignMod.buildCampaignAutoChronicle
  });
  const {
    advanceQuarter,
    advanceYear
  } = timeStepperMod;

  const careerActionsMod = createCareerActionsModule({
    DATA,
    getWorld,
    getCareer,
    checkReq,
    applyAlignDelta,
    randInt,
    syncImperialNihilus,
    applyDiminishedStatGain,
    addLog,
    scaleWoundDamage,
    canRetireHonorably,
    createHonorableEndingEvent,
    createDynamicCareerOfferEvent,
    evaluateTravelAttempt,
    canUseFactionDuty: factionDuties.canUseFactionDuty,
    createFactionDutyEvent: factionDuties.createFactionDutyEvent,
    canUseLeapLadder: reckoningMod.canUseLeapLadder,
    createLeapLadderEntryEvent: reckoningMod.createLeapLadderEntryEvent
  });
  const {
    canUseRejuvenat,
    canUseAugmetics,
    canUsePenance,
    canUseBlackShipSurrender,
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
            curCareer.id === "schola_cadet" ||
            c.tier > curCareer.tier ||
            (c.tier === curCareer.tier && (c.tree !== curCareer.tree || isDirectSuccessorReq(curCareer.id, c.req))) ||
            c.tree === "chaos";
          if (!isCooling && !closedSourceBlocked && meaningful) readyEventCareers.push(c);
          lockedCareers.push(c);
        } else if (isManualCareerAllowed(state, c, curCareer) && !isAutoVerticalPromotionTarget(curCareer, c)) {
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
        if (curCareer.id !== "child" && curCareer.id !== "schola_cadet" && c.tier < curCareer.tier && c.tree !== "chaos") return false;
        return true;
      })
      .sort((a, b) => {
        const sa = a.tree === curCareer.tree ? 0 : 1;
        const sb = b.tree === curCareer.tree ? 0 : 1;
        if (sa !== sb) return sa - sb;
        return a.tier - b.tier;
      })
      .slice(0, 3);

    // Phase 1B/2: 직군 고유 능동 임무 드라마(4년 쿨다운) + 중대한 인생 결단 특수 행동
    const actions = [];
    const dutyOpt = factionDuties.getFactionDutyActionOption(state);
    if (dutyOpt) {
      actions.push(dutyOpt);
    }
    if (!state.activeCampaign) {
      const leapOpts = reckoningMod.getLeapLadderOptions(state);
      for (let i = 0; i < leapOpts.length; i++) {
        actions.push(leapOpts[i]);
      }
    }
    if (canUseBlackShipSurrender(state).ok) {
      const onTerra = state.worldId === "terra";
      actions.push({
        id: "black_ship_surrender",
        name: onTerra ? "스콜라스티카 사이카나 자진 출두 · 영혼 결속" : "블랙 쉽 자진 출두 · 테라 영혼 결속 지원",
        desc: onTerra
          ? "신성한 테라 스콜라스티카 사이카나에 자진 출두해 황제의 빛 앞에서 영혼 결속 의식에 도전한다 (실패 시 부상 또는 순직 위험)."
          : "아스트라 텔레파티카의 검은 함선에 자진 출두해 신성한 테라로 이송된 뒤 영혼 결속 의식에 도전한다 (실패 시 부상 또는 순직 위험).",
        btnLabel: onTerra ? "영혼 결속 지원" : "검은 함선에 출두"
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
    ROLE_BAND_ORDER,
    ROLE_BAND_LABELS,
    URBAN_LEVEL_ORDER,
    URBAN_LEVEL_LABELS,
    CLIMATE_LABELS,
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
    PERMANENT_SCAR_EFFECTS,
    PERMANENT_SCAR_KEYS,
    ANOMALY_TAG_EFFECTS,
    CAREER_DOCTRINES,
    RECKONING_KEYS,
    RECKONING_AXES,
    LEAP_LADDER_META,
    CAMPAIGN_THEATER_LABELS,
    FOCUSES,
    ERA_PRESETS,
    TAG_LABELS,
    STANCES,
    NOBLE_HIDDEN_LOW_CAREERS,
    clamp,
    hasBatchim,
    josa,
    normalizeAlignment,
    applyAlignDelta,
    getAlignmentInfo,
    getStratification,
    computeRoleBand: (state) => computeRoleBand(state, state ? getCareer(state.careerId) : null),
    getStatCap: (state, statKey) => getStatCap(state, statKey, { getWorld, getCareer, getTrait }),
    getAllStatCaps: (state) => getAllStatCaps(state, { getWorld, getCareer, getTrait }),
    getAcquiredTraits,
    getPermanentScars,
    isPermanentScarTag,
    getAwakenedAnomalies,
    getCareerDoctrine: (state) => getCareerDoctrine(state, state ? getCareer(state.careerId) : null, getLivingSaintAspect),
    isTraitImmune: (state, traitTag) => isTraitImmune(state, traitTag, getCareer),
    getActiveReckoningAxes: reckoningMod.getActiveReckoningAxes,
    applyReckoningDelta: reckoningMod.applyReckoningDelta,
    addLeapLadder: reckoningMod.addLeapLadder,
    resolveLeapLadder: reckoningMod.resolveLeapLadder,
    tickAnnualReckoning: reckoningMod.tickAnnualReckoning,
    canUseLeapLadder: reckoningMod.canUseLeapLadder,
    getLeapLadderOptions: reckoningMod.getLeapLadderOptions,
    createLeapLadderEntryEvent: reckoningMod.createLeapLadderEntryEvent,
    checkReckoningThresholdEvent: reckoningMod.checkReckoningThresholdEvent,
    CAMPAIGN_THEATERS: campaignMod.CAMPAIGN_THEATERS,
    resolveCampaignRole: campaignMod.resolveCampaignRole,
    getCampaignSummary: campaignMod.getCampaignSummary,
    startCampaign: campaignMod.startCampaign,
    endCampaign: campaignMod.endCampaign,
    tickCampaignQuarter: campaignMod.tickCampaignQuarter,
    createCampaignEntryOfferEvent: campaignMod.createCampaignEntryOfferEvent,
    buildCampaignAutoChronicle: campaignMod.buildCampaignAutoChronicle,
    applyDiminishedStatGain,
    computeCheckPreview,
    getMinCareerYears,
    isUnboundCareer,
    isAutoVerticalPromotionTarget,
    isParachuteNobleOfficer,
    isManualCareerAllowed,
    getAdmissionPreview,
    resolveTrialTransitWorldId,
    applyTrialTransit,
    hasInquisitorOrdo,
    createOrdoSelectionEvent,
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
    canUseBlackShipSurrender,
    getCareerDisplayTitle,
    checkReq,
    resolveEventText,
    resolveBondText,
    resolveEventBonds,
    describeReq,
    describeUnmetReq,
    setStance: (state, stanceId) => {
      if (!state || !STANCES[stanceId]) return false;
      state.stance = stanceId;
      return true;
    },
    classifyEventTier: eventAdapter.classifyEventTier,
    isEventBlockedByRealismGuard: eventAdapter.isEventBlockedByRealismGuard,
    createCohortPeers: (st) => createCohortPeers(st, { DATA, randInt }),
    rollD100,
    computeLifeExpectancy,
    createCharacter,
    migrateState,
    applyChronicle,
    buildQuietMontageText,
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
    createDynamicTransitEvent,
    createDynamicCareerOfferEvent,
    createAssassinCladeEvent,
    createComingOfAgeEvent,
    getTravelProfile,
    evaluateTravelAttempt,
    getTravelCandidateWorlds,
    getContextualOptions,
    PROSE_SKELETONS,
    EPOCH_CRISES,
    FLAGSHIP_ARCS,
    EPOCH_STORYLETS,
    GENERAL_STORYLETS,
    FACTION_DUTY_PROFILES,
    COMPANION_BOND_SLOTS,
    formatYearSpanLabel,
    synthesizeContextualChronicle: (state) => synthesizeContextualChronicle(state, { getWorld, getCareer, getCareerDisplayTitle }),
    getFactionDutyProfile,
    canUseFactionDuty: factionDuties.canUseFactionDuty,
    getFactionDutyActionOption: factionDuties.getFactionDutyActionOption,
    createFactionDutyEvent: factionDuties.createFactionDutyEvent,
    pickDynamicStorylet: storyletEngine.pickDynamicStorylet,
    matchFlagshipArcForState: (state) => matchFlagshipArcForState(state, state ? getCareer(state.careerId) : null),
    sanitizePhase2State,
    scheduleEvent: director.scheduleEvent,
    startArc: director.startArc,
    advanceArc: director.advanceArc,
    popDueScheduledEvent: director.popDueScheduledEvent,
    checkOverdueActorEvent: director.checkOverdueActorEvent,
    findMatchingMemoryHook: director.findMatchingMemoryHook,
    consumeMemoryHook: director.consumeMemoryHook,
    attachMemoryLead: director.attachMemoryLead,
    tickProceduralEpoch: director.tickProceduralEpoch,
    syncActorsWithBonds: director.syncActorsWithBonds,
    onWorldMovedActors: director.onWorldMovedActors,
    recordWorldDeed: director.recordWorldDeed,
    recordMemoryHook: director.recordMemoryHook
  };

  return Engine;
}

