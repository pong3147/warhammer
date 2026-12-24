// 동적 시간 보폭 · 연간 정산 · 환경 위험 4년 쿨다운 · 네임드 예산/스포트라이트 분리 · 분기 진행 모듈 (14모듈 DAG)
import {
  FOCUSES,
  STAT_META,
  clamp,
  computeBodyClass,
  formatImperialDate,
  formatImperialYear,
  getAlignmentInfo,
  isImmortalBodyClass
} from "./formatters.js";
import { getCareerDoctrine, scalePositiveCorruption, scaleWoundDamage } from "./statCaps.js";
import { UNBOUND_CAREERS } from "./careerRules.js";
import {
  NAMED_COOLDOWN_YEARS,
  applyChaosAlignmentShift,
  applySupersedeTags,
  buildQuarterlyWoundsDeathCause,
  computeNamedEncounterMultiplier,
  getNamedEncounterBudget,
  isBondFollowUpEvent,
  markCareerChanged,
  markWorldMoved,
  pickEnvHazardText,
  recordTagAcquisition,
  resolveEventBonds
} from "./narrativeMemory.js";
import { createDynamicCentenarianEvent } from "./centenarianOps.js";
import { formatYearSpanLabel } from "./proseSynthesizer.js";
import { onWorldMovedActors } from "./narrativeDirector.js";
import {
  buildCohortDecadeLog,
  buildCohortPeerMilestoneLog,
  createPrevLifeCrossingEvent
} from "./cohortLegacy.js";

function isFollowUpToAlreadyMet(ev, directMetSet) {
  const chars = Array.isArray(ev && ev.characters) ? ev.characters : [];
  if (!chars.length) return false;
  return chars.every((cid) => directMetSet.has(cid));
}

export function createTimeStepperModule(deps) {
  const {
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
    pickDynamicStorylet,
    canAccessWorld,
    eventAdapter,
    tryAutoVerticalPromotion,
    tickAnnualReckoning,
    checkReckoningThresholdEvent,
    tickCampaignQuarter,
    createCampaignEntryOfferEvent,
    buildCampaignAutoChronicle
  } = deps;

  const TIMELINE_DEPLOY_TO_THEATER = {
    tl_vraks_siege: "vraks",
    tl_sabbat_crusade: "sabbat",
    tl_armageddon_2: "armageddon",
    tl_armageddon_3: "armageddon",
    tl_vigilus_war: "indomitus",
    tl_plague_wars: "indomitus"
  };

  function countTimelineNewNamed(tl, directMetSet, state = null, reqCtx = null) {
    if (!tl || typeof tl !== "object") return 0;
    let maxUnmet = Array.isArray(tl.characters)
      ? tl.characters.filter((cid) => !directMetSet.has(cid)).length
      : 0;
    const choices = Array.isArray(tl.choices) ? tl.choices : [];
    for (let i = 0; i < choices.length; i++) {
      const ch = choices[i];
      if (!ch) continue;
      if (ch.req && state && !checkReq(state, ch.req, reqCtx)) continue;
      const outs = [ch && ch.effect, ch && ch.success, ch && ch.critSuccess, ch && ch.fail, ch && ch.critFail];
      for (let j = 0; j < outs.length; j++) {
        const tags = outs[j] && Array.isArray(outs[j].addTags) ? outs[j].addTags : null;
        if (!tags) continue;
        let unmet = 0;
        const seenInOut = new Set();
        for (let k = 0; k < tags.length; k++) {
          const t = tags[k];
          if (typeof t === "string" && t.startsWith("met_")) {
            const cid = t.slice(4);
            if (!directMetSet.has(cid) && !seenInOut.has(cid)) {
              seenInOut.add(cid);
              unmet += 1;
            }
          }
        }
        if (unmet > maxUnmet) maxUnmet = unmet;
      }
    }
    return maxUnmet;
  }

  function canReceiveTimelineDeployOffer(state, tl, reqCtx) {
    if (state.activeCampaign) return false;
    if (!tl || !tl.deployOffer || !tl.deployOffer.eligibleReq) return false;
    if ((state.age || 0) < 14) return false;
    if (state.careerId === "child" || state.careerId === "schola_cadet") return false;
    const curCareer = getCareer(state.careerId);
    const curWorld = getWorld(state.worldId);
    const curWorldCaps = (curWorld && curWorld.capabilities) || {};
    if (
      state.careerId === "pdf_trooper" &&
      (!curWorldCaps.hasSpaceportTraffic ||
        ["baal", "fenris", "macragge", "nocturne", "generic_feral", "catachan"].includes(state.worldId))
    ) {
      return false;
    }
    if (curCareer && (curCareer.tree === "civil" || curCareer.tree === "administratum" || curCareer.tree === "ecclesiarchy")) {
      return false;
    }
    const targetWorld = tl.deployOffer.targetWorldId ? getWorld(tl.deployOffer.targetWorldId) : null;
    if (!targetWorld || targetWorld.id !== tl.deployOffer.targetWorldId) return false;
    if (
      targetWorld.id === "voidborn" &&
      curCareer &&
      !["navy", "rogue_trader", "inquisition", "astartes", "grey_knights", "custodes", "chaos", "navis_navigator", "militarum", "commissariat", "sororitas", "mechanicus", "imperial_knight", "officio_assassinorum", "psyker", "arbites"].includes(curCareer.tree)
    ) {
      return false;
    }
    if (targetWorld.destroyedYear && (state.year || 0) >= targetWorld.destroyedYear) return false;
    if (typeof canAccessWorld === "function" && !canAccessWorld(state, targetWorld).allowed) {
      return false;
    }
    if (Number.isFinite(state.lastTimelineDeployYear) && (state.year - state.lastTimelineDeployYear) < 10) {
      return false;
    }
    const directMet = new Set(Array.isArray(state.directMetCharacters) ? state.directMetCharacters : []);
    const unmetCount = countTimelineNewNamed(tl, directMet, state, reqCtx);
    if (unmetCount > 0 && directMet.size + unmetCount > getNamedEncounterBudget(state, curCareer)) {
      return false;
    }
    if (eventAdapter && typeof eventAdapter.isEventBlockedByRealismGuard === "function" && eventAdapter.isEventBlockedByRealismGuard(state, tl, reqCtx)) {
      return false;
    }
    return checkReq(state, tl.deployOffer.eligibleReq, reqCtx);
  }

  function hasTimelineWindowAtYear(state, targetYear) {
    const seen = state.seenTimeline || [];
    const heard = state.heardNews || [];
    const reqCtx = makeReqContext(state);
    for (let i = 0; i < DATA.TIMELINE.length; i++) {
      const tl = DATA.TIMELINE[i];
      const maxYear = tl.exactYear ? tl.year : (tl.endYear || tl.year + 1);
      if (targetYear < tl.year || targetYear > maxYear) continue;
      if (!seen.includes(tl.id) && (checkReq(state, tl.filter, reqCtx) || canReceiveTimelineDeployOffer(state, tl, reqCtx))) return true;
      if (tl.dispatchText && targetYear === tl.year && !heard.includes(tl.id)) return true;
    }
    return false;
  }

  function shouldZoomInQuarter(state, options) {
    if (options && options.forceQuarterly) return true;
    if (state.activeCampaign) return true;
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
    if (director && typeof director.hasScheduledBeatNearYear === "function" && director.hasScheduledBeatNearYear(state, state.year)) {
      return true;
    }
    return false;
  }

  function parseLogStartYear(yrStr) {
    const m = typeof yrStr === "string" ? yrStr.match(/(\d{3})\.(M\d+)/) : null;
    if (!m) return null;
    return (parseInt(m[2].slice(1), 10) - 41) * 1000 + parseInt(m[1], 10);
  }

  function parseLogEndYear(yrStr) {
    if (typeof yrStr !== "string") return null;
    const matches = [...yrStr.matchAll(/(\d{3})\.(M\d+)/g)];
    if (matches.length === 0) return null;
    const last = matches[matches.length - 1];
    return (parseInt(last[2].slice(1), 10) - 41) * 1000 + parseInt(last[1], 10);
  }

  function flushQuietMontage(state, yearsElapsed = 1, yearLabel = null, ageOverride = null, montageOpts = null) {
    let effYears = yearsElapsed;
    let effLabel = yearLabel;
    let effAge = Number.isFinite(ageOverride) ? ageOverride : undefined;
    let newerLogs = null;

    if (!effLabel && Number.isFinite(state.quietStartYear) && state.quietStartYear <= state.year) {
      const qStart = state.quietStartYear;
      let leadCount = 0;
      let minLeadYear = Infinity;
      while (leadCount < state.logs.length) {
        const ly = parseLogStartYear(state.logs[leadCount] && state.logs[leadCount].year);
        if (ly === null || ly < qStart) break;
        if (ly < minLeadYear) minLeadYear = ly;
        leadCount += 1;
      }
      if (leadCount > 0 && Number.isFinite(minLeadYear)) {
        if (qStart < minLeadYear) {
          const endY = minLeadYear - 1;
          effYears = Math.max(1, endY - qStart + 1);
          effLabel = effYears > 1 ? formatYearSpanLabel(qStart, endY) : formatImperialYear(endY);
          effAge = state.age - Math.max(0, state.year - endY);
          newerLogs = state.logs.splice(0, leadCount);
        } else {
          state.quietCompressedCount = 0;
          state.quietStartYear = null;
          state.consecutiveDailyQuarters = 0;
          return;
        }
      } else {
        effYears = Math.max(effYears, state.year - qStart + 1);
        effLabel = effYears > 1 ? formatYearSpanLabel(qStart, state.year) : undefined;
      }
    } else if (effLabel) {
      const effEndYear = parseLogEndYear(effLabel);
      if (Number.isFinite(effEndYear)) {
        let leadCount = 0;
        while (leadCount < state.logs.length) {
          const ly = parseLogStartYear(state.logs[leadCount] && state.logs[leadCount].year);
          if (ly === null || ly <= effEndYear) break;
          leadCount += 1;
        }
        if (leadCount > 0) {
          newerLogs = state.logs.splice(0, leadCount);
        }
      }
    }
    const montageText = buildQuietMontageText(state, effYears, montageOpts);
    addLog(state, montageText, "normal", null, {
      badge: "세월의 기록",
      yearLabel: effLabel || undefined,
      ageOverride: effAge,
      isEpochMontage: effYears >= 2
    });
    if (newerLogs && newerLogs.length > 0) {
      state.logs.unshift(...newerLogs);
      if (typeof pruneLogsToMax === "function") pruneLogsToMax(state);
    }
    state.quietCompressedCount = 0;
    state.quietStartYear = null;
    state.consecutiveDailyQuarters = 0;
  }

  function insertMontageBeforeNewLogs(state, prevHead, years, spanLabel, ageOverride, montageOpts = null) {
    let added = 0;
    while (added < state.logs.length && state.logs[added] !== prevHead) added++;
    const newerLogs = state.logs.splice(0, added);
    flushQuietMontage(state, years, spanLabel, ageOverride, montageOpts);
    state.logs.unshift(...newerLogs);
    if (typeof pruneLogsToMax === "function") pruneLogsToMax(state);
  }

  function finalizePendingEvent(state, evObj, beforeDispatch = null) {
    if (typeof beforeDispatch === "function") {
      beforeDispatch();
    } else if ((state.quietCompressedCount || 0) >= 2) {
      flushQuietMontage(state, 1);
    }
    state.quietAdultQuarters = 0;
    state.consecutiveDailyQuarters = 0;
    state.quietCompressedCount = 0;
    state.quietStartYear = null;
    if (state.age >= 14 && eventAdapter && typeof eventAdapter.markMajorEventFired === "function") {
      eventAdapter.markMajorEventFired(state);
    }
    if (state.age >= 6 && state.age < 14) {
      state.childEventsSeen = (state.childEventsSeen || 0) + 1;
    }
    const bondResolved = resolveEventBonds(evObj, state);
    state.pendingEvent =
      director && typeof director.attachMemoryLead === "function"
        ? director.attachMemoryLead(bondResolved, state)
        : bondResolved;
    return { status: "event", event: state.pendingEvent };
  }

  function runAnnualSettlement(state, { allowHazard = true } = {}) {
    const world = getWorld(state.worldId);
    const focus = FOCUSES[state.focus] || FOCUSES.survival;
    let hazardLogged = false;

    if (state.preparedCheck && Number.isFinite(state.preparedCheck.expiresYear) && state.year > state.preparedCheck.expiresYear) {
      state.preparedCheck = null;
    }
    if (director && typeof director.tickProceduralEpoch === "function") {
      director.tickProceduralEpoch(state);
    }

    // 14세 도달 시 출신 배경 및 행성 능력(world.capabilities)에 맞는 자연스러운 첫 직무 편입
    if (state.age === 14 && state.careerId === "child") {
      const knightSquireCareer = getCareer("knight_squire");
      const worldCaps = (world && world.capabilities) || {};
      const isHarshFrontierNoFactory =
        !worldCaps.hasManufactorum &&
        (worldCaps.urbanLevel === "none" || worldCaps.urbanLevel === "outpost") &&
        world.id !== "voidborn" &&
        world.id !== "krieg";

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
      } else if (
        state.tags.includes("schola") &&
        !state.tags.includes("heretic") &&
        !state.tags.includes("abhuman") &&
        !state.tags.includes("navigator")
      ) {
        state.careerId = "schola_cadet";
        if (!state.careerHistory.includes("schola_cadet")) state.careerHistory.push("schola_cadet");
        addLog(
          state,
          "14세가 되어 스콜라 프로제니움 정식 생도 과정에 편입되었다. 만 18세까지 커미사르·소로리타스·템페스투스 사이온·아르비테스·심문소 등 엘리트 기관에 지원할 수 있다.",
          "career",
          null,
          { badge: "스콜라 편입", isHighlight: true }
        );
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
      } else if (isHarshFrontierNoFactory && !state.tags.includes("heretic")) {
        state.careerId = "pdf_trooper";
        state.careerHistory.push("pdf_trooper");
        const frontierMsg =
          world.id === "catachan"
            ? "14세가 되어 카타찬 정글 전초의 생존 시험을 통과하고 토착 정글 수비대(PDF)에 편입되었다."
            : world.id === "baal"
            ? "14세가 되어 방사능 사막의 성인 시련을 버텨 내고 바알 유목 부족의 전사로 자리 잡았다."
            : world.id === "fenris"
            ? "14세가 되어 혹한의 성인 사냥을 마치고 펜리스 부족 전사단의 창을 들었다."
            : `${world.name}의 척박한 야생에서 살아남아 14세에 토착 부족 방위 전사로 자리 잡았다.`;
        addLog(state, frontierMsg, "career", null, { badge: "직무 편입" });
      } else if (!state.tags.includes("schola")) {
        state.careerId = "menial_worker";
        state.careerHistory.push("menial_worker");
        addLog(state, "성년 노동 연령에 도달해 제국 시민으로서 첫 작업 배치를 받았다. 스탯을 키워 다양한 병종에 지원할 수 있다.", "career", null, { badge: "직무 편입" });
      }
      if (state.careerId !== "child") {
        markCareerChanged(state);
      }
    }

    // 79->80세 전환 시 분기 단위 압축 원장이 연 단위 몽타주 계산에 혼입되지 않도록 초기화
    if (state.age === 80) {
      state.quietCompressedCount = 0;
      state.quietStartYear = null;
    }

    // 19세 진입 시 스콜라 생도(schola_cadet) · 귀족 가문 수습 종료 안전망 자동 배치 (영구 수습 고착 방지)
    if (state.age >= 19 && (state.careerId === "child" || state.careerId === "schola_cadet")) {
      let gradCareerId = "pdf_trooper";
      let gradMsg = "스콜라 프로제니움 과정을 수료하고 행성 방위군(PDF) 기간병으로 배치되었다. 이제 커미사르·사이온·소로리타스·심문소 등 상위 진로를 노릴 수 있다.";
      if (state.tags.includes("heretic")) {
        gradCareerId = "chaos_cultist";
        gradMsg = "이미 이단 낙인이 찍혀 정규 제국 기관 입단이 막히자 지하 카오스 밀교단에 몸을 의탁했다.";
      } else if (state.careerId === "schola_cadet" || state.tags.includes("schola")) {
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
      applySupersedeTags(state, gradCareer);
      addLog(state, gradMsg, "career", null, {
        badge: gradCareerId === "chaos_cultist" ? "배교 이탈" : "졸업 배치",
        isHighlight: true
      });
    }

    const activeCareer = getCareer(state.careerId);
    const doctrine = getCareerDoctrine(state, activeCareer, getLivingSaintAspect);
    const focusMatchesDoctrine = Boolean(doctrine && doctrine.focusId && state.focus === doctrine.focusId);

    // 연간 스탯 성장 (초점 + 현재 병종 + 직군 특화 초점 시너지 — 강화된 수확 체감 적용)
    for (const key of Object.keys(STAT_META)) {
      const fGain = (focus.statDelta && focus.statDelta[key]) || 0;
      const cGain = (activeCareer.annualGrowth && activeCareer.annualGrowth[key]) || 0;
      const synergyBonus =
        focusMatchesDoctrine && doctrine.checkMods && doctrine.checkMods[key] > 0 && (fGain > 0 || cGain > 0)
          ? 0.45
          : 0;
      const raw = fGain + cGain + synergyBonus;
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
    if (state.tags.includes("scar_trench_lung")) baseNaturalHeal = Math.max(0, baseNaturalHeal - 1);
    if (typeof tickAnnualReckoning === "function") tickAnnualReckoning(state);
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
    const rawFaithGain =
      (focus.faithDelta || 0) +
      (homeWorld.id === "ophelia7" && (focus.faithDelta || 0) > 0 ? 1 : 0) +
      (activeCareer.tree === "ecclesiarchy" && focus.id === "faith" ? 1 : 0);
    if (rawFaithGain > 0) {
      const effFaithGain =
        state.faith >= 85
          ? Math.max(1, Math.round(rawFaithGain * 0.5))
          : state.faith >= 70
            ? Math.max(1, Math.round(rawFaithGain * 0.75))
            : rawFaithGain;
      state.faith = clamp(state.faith + effFaithGain, 0, 100);
    }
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

    // Phase 1B: [환경 위험] 최소 4년 쿨다운 + T/Ag 회피 경감 + 직군 교리 hazardMult 적용
    const envCooldownOk = state.year - (state.lastEnvHazardYear ?? -999) >= 4;
    if (allowHazard && envCooldownOk) {
      const nihilusHaz = state.tags.includes("imperial_nihilus") ? 0.008 : 0;
      let perkHazMult = 1.0;
      if (homeWorld.id === "catachan" && ((world.tags && (world.tags.includes("death") || world.tags.includes("feral"))))) perkHazMult *= 0.5;
      if (homeWorld.id === "armageddon") perkHazMult *= 0.85;
      if (state.tags.includes("battle_hardened")) perkHazMult *= 0.75;
      if (state.tags.includes("saint_spark") && state.faith >= 70) perkHazMult *= 0.8;
      if (doctrine && Number.isFinite(doctrine.hazardMult)) perkHazMult *= doctrine.hazardMult;
      const bodyAvg = ((state.stats.T || 25) + (state.stats.Ag || 25)) / 2;
      const evasionMult = bodyAvg > 40 ? Math.max(0.65, 1 - (bodyAvg - 40) * 0.008) : 1.0;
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
          evasionMult *
          diffHazMult
      );

      if (Math.random() < totalHazard * 2.0) {
        const dmgMitigation = bodyAvg >= 60 ? 3 : bodyAvg >= 45 ? 1 : 0;
        const rawDmg = Math.max(3, randInt(5, 13) - dmgMitigation);
        const dmg = -scaleWoundDamage(state, -rawDmg);
        state.wounds = clamp(state.wounds - dmg, 0, state.maxWounds);
        state.lastVitalCause = "env_hazard";
        state.lastEnvHazardYear = state.year;
        const hazStrat = getStratification(state);
        const hazText = pickEnvHazardText(state, world, hazStrat, randInt);
        addLog(state, hazText, "danger", null, {
          badge: "환경 위험",
          deltaText: `생명력 -${dmg}`
        });
        if (state.wounds > 0 && state.wounds <= 35) {
          if (!state.milestoneCounters || typeof state.milestoneCounters !== "object") {
            state.milestoneCounters = { wsWins: 0, bsWins: 0, intWins: 0, wpWins: 0, felInfWins: 0, severeSurvivals: 0 };
          }
          state.milestoneCounters.severeSurvivals += 1;
          if (typeof checkMilestoneTraitAwakening === "function") {
            checkMilestoneTraitAwakening(state);
          }
        }
        hazardLogged = true;
      }
    }

    // v3.0 Phase 1: 동일 조직 수직 자동 승급 · 10년 주기 제국 동기 생존율 · 15/30/50세 동기 3인 궤적
    let promoPendingEvent = null;
    if (state.alive && !state.pendingEvent && state.age >= 16 && typeof tryAutoVerticalPromotion === "function") {
      const promoRes = tryAutoVerticalPromotion(state, makeReqContext(state));
      if (promoRes && promoRes.pendingEvent) promoPendingEvent = promoRes.pendingEvent;
    }
    if (state.alive && state.age >= 10 && state.age <= 70 && state.age % 10 === 0) {
      if (!Array.isArray(state.cohortDecadesLogged)) state.cohortDecadesLogged = [];
      if (!state.cohortDecadesLogged.includes(state.age)) {
        state.cohortDecadesLogged.push(state.age);
        addLog(
          state,
          buildCohortDecadeLog(state, { getWorld, getCareer }),
          "event",
          null,
          { badge: "제국 동기", isHighlight: true }
        );
      }
    }
    if (state.alive && (state.age === 15 || state.age === 30 || state.age === 50)) {
      if (!Array.isArray(state.cohortPeerMilestonesLogged)) state.cohortPeerMilestonesLogged = [];
      if (!state.cohortPeerMilestonesLogged.includes(state.age)) {
        state.cohortPeerMilestonesLogged.push(state.age);
        const peerText = buildCohortPeerMilestoneLog(state, state.age, { getCareer });
        if (peerText) {
          addLog(state, peerText, "event", null, { badge: "동기 궤적" });
        }
      }
    }

    return { hazardLogged, pendingEvent: promoPendingEvent };
  }

  function evaluateBeatTriggers(state, isNewYear, beforeDispatch = null, isYearlyStep = false) {
    const world = getWorld(state.worldId);

    // Phase 1B: seenCharacterSpotlights 분리 (스포트라이트 열람만 기록하고, metCharacters는 실제 met_* 획득 시에만 등록)
    function captureAndMarkSpotlights(ev) {
      const chars = Array.isArray(ev && ev.characters) ? ev.characters : [];
      if (!chars.length) return null;
      const seenSpots = Array.isArray(state.seenCharacterSpotlights)
        ? state.seenCharacterSpotlights
        : (state.seenCharacterSpotlights = []);
      const directMetList = Array.isArray(state.directMetCharacters)
        ? state.directMetCharacters
        : (state.directMetCharacters = []);
      const metList = Array.isArray(state.metCharacters) ? state.metCharacters : (state.metCharacters = []);
      const tags = Array.isArray(state.tags) ? state.tags : [];
      const previouslyMetCharacters = chars.filter(
        (cid) => seenSpots.includes(cid) || directMetList.includes(cid) || metList.includes(cid) || tags.includes(`met_${cid}`)
      );
      for (const cid of chars) {
        if (!seenSpots.includes(cid)) seenSpots.push(cid);
      }
      return previouslyMetCharacters;
    }

    const dispatchPending = (evObj) => finalizePendingEvent(state, evObj, beforeDispatch);

    // 아스타르테스 드레드노트 긴급 발동 체크
    if (state.wounds <= 38 && state.wounds > 0 && state.tags.includes("astartes") && !state.tags.includes("dreadnought") && !state.seenEvents.includes("ev_dreadnought_choice")) {
      const dreadEv = EVENT_BY_ID.get("ev_dreadnought_choice");
      if (dreadEv && checkReq(state, dreadEv.req)) {
        state.seenEvents.push(dreadEv.id);
        const previouslyMetCharacters = captureAndMarkSpotlights(dreadEv);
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
    const hasMatchedLeadVariant = (ev, st, ctx) =>
      Boolean(
        ev &&
        Array.isArray(ev.leadVariants) &&
        ev.leadVariants.some(
          (lv) => lv && typeof lv.lead === "string" && lv.lead.trim() && (!lv.req || checkReq(st, lv.req, ctx))
        )
      );

    // 1순위: 역사 연표(TIMELINE) 직접 체험 (네임드 예산·쿨다운 예외) + 영아기 목격·자동 탈출 + 원격 속보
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
                markWorldMoved(state, evacWorld.id);
                onWorldMovedActors(state, evacWorld.id);
                reqCtx = makeReqContext(state);
              }
              addLog(state, tl.infantLog, "event", null, { badge: "유아기 역사 목격", isHighlight: true });
              infantWitnessLogged = true;
            }
          }
          continue;
        }
        const isSegOnlyDispatchable = Boolean(
          tl.dispatchText &&
          tl.filter &&
          Array.isArray(tl.filter.anySegmenta) &&
          !Array.isArray(tl.filter.anyWorlds)
        );
        let segNamedBudgetExceeded = false;
        if (isSegOnlyDispatchable) {
          const directMetSet = new Set(Array.isArray(state.directMetCharacters) ? state.directMetCharacters : []);
          const unmetCount = countTimelineNewNamed(tl, directMetSet, state, reqCtx);
          if (
            unmetCount > 0 &&
            directMetSet.size + unmetCount > getNamedEncounterBudget(state, getCareer(state.careerId))
          ) {
            segNamedBudgetExceeded = true;
          }
        }
        const tlRealismBlocked = Boolean(
          eventAdapter &&
          typeof eventAdapter.isEventBlockedByRealismGuard === "function" &&
          eventAdapter.isEventBlockedByRealismGuard(state, tl, reqCtx)
        );
        if (!tlRealismBlocked && !segNamedBudgetExceeded && checkReq(state, tl.filter, reqCtx)) {
          state.seenTimeline.push(tl.id);
          if (!state.heardNews.includes(tl.id)) state.heardNews.push(tl.id);
          const previouslyMetCharacters = captureAndMarkSpotlights(tl);
          return {
            result: dispatchPending(Object.assign(
              { isTimeline: true, category: "역사 사건" },
              tl,
              {
                text: resolveEventText(tl, state, reqCtx),
                hasLeadVariant: hasMatchedLeadVariant(tl, state, reqCtx)
              },
              previouslyMetCharacters ? { previouslyMetCharacters } : null
            ))
          };
        } else if (canReceiveTimelineDeployOffer(state, tl, reqCtx)) {
          state.seenTimeline.push(tl.id);
          if (!state.heardNews.includes(tl.id)) state.heardNews.push(tl.id);
          const dOffer = tl.deployOffer;
          const acceptEffect = {
            text: dOffer.acceptText || `${tl.title} 전구 파견 명령을 수락해 전선으로 급파되었다.`,
            moveWorld: dOffer.targetWorldId,
            chainTimelineId: tl.id
          };
          const mappedTheaterId = TIMELINE_DEPLOY_TO_THEATER[tl.id];
          if (mappedTheaterId && !state.activeCampaign) {
            acceptEffect.startCampaign = mappedTheaterId;
          }
          if (dOffer.targetSegmentum) acceptEffect.moveSegmentum = dOffer.targetSegmentum;
          // v3.0 Phase 1: 1분기 원행성 즉시 복귀(deployReturn) 폐지 — 실제 전구에 파병 체류
          const offerEv = {
            id: `dyn_tl_deploy_${tl.id}`,
            isTimeline: false,
            isTimelineDeployOffer: true,
            category: "전구 파견 제안",
            reqLabel: tl.scope || "역사 전구 파견",
            title: dOffer.offerTitle,
            text: dOffer.offerText,
            source: tl.source,
            choices: [
              {
                label: dOffer.acceptLabel,
                effect: acceptEffect
              },
              {
                label: dOffer.declineLabel,
                effect: dOffer.declineEffect
              }
            ]
          };
          return { result: dispatchPending(offerEv) };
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

    // 1.1순위: 서사 디렉터 예약 비트(3막 아크 후속 · 인연 예고)
    if (state.age >= 14 && director && typeof director.popDueScheduledEvent === "function") {
      const schedEv = director.popDueScheduledEvent(state);
      if (schedEv) {
        return { result: dispatchPending(schedEv) };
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

    const majorCooldownReady =
      !eventAdapter || typeof eventAdapter.canFireMajorEvent !== "function"
        ? true
        : eventAdapter.canFireMajorEvent(state);

    // 1.35순위: 장기 전역 정박 4막 진행 (비공개 파병 루프 — 분기 진행 시 1~4막 자동 전개)
    if (state.activeCampaign && typeof tickCampaignQuarter === "function") {
      const campEv = tickCampaignQuarter(state);
      if (campEv) {
        return { result: dispatchPending(campEv) };
      }
    }

    // 1.4순위: 직전 생애 영혼의 1회 실제 교차 사건 (22~45세)
    if (
      majorCooldownReady &&
      state.prevLifeLegacy &&
      Number.isFinite(state.prevLifeLegacy.deathYear) &&
      state.year >= state.prevLifeLegacy.deathYear &&
      !state.prevLifeCrossingDone &&
      state.age >= 22 &&
      state.age <= 45 &&
      (Math.random() < 0.16 || state.age >= 38)
    ) {
      const crossEv = createPrevLifeCrossingEvent(state, { getWorld });
      if (crossEv) {
        state.prevLifeCrossingDone = true;
        return { result: dispatchPending(crossEv) };
      }
    }

    // 1.45순위: 복리 압박(40/70/95) 임계 청산 사건
    if (majorCooldownReady && state.age >= 18 && typeof checkReckoningThresholdEvent === "function") {
      const rkEv = checkReckoningThresholdEvent(state);
      if (rkEv) {
        return { result: dispatchPending(rkEv) };
      }
    }

    // 1.5순위: 동적 승급 · 평행 횡단 · 최고위 추대 진로 제안 이벤트 (승부처 쿨다운 존중, 스콜라/아동 예외)
    if (state.age >= 10 && (majorCooldownReady || state.age < 14 || state.careerId === "schola_cadet")) {
      const offerEv = createDynamicCareerOfferEvent(state, reqCtx, { yearlyStep: isYearlyStep });
      if (offerEv) {
        return { result: dispatchPending(offerEv) };
      }
    }

    // 1.8순위: 10~18년 지연 인연 재회·원거리 전언·숙명 결말 이벤트
    if (majorCooldownReady && state.age >= 16 && director && typeof director.checkOverdueActorEvent === "function") {
      const actorEv = director.checkOverdueActorEvent(state);
      if (actorEv) {
        return { result: dispatchPending(actorEv) };
      }
    }

    // 2순위: v3.0 Phase 1 비파괴 어댑터 파이프라인 (major 승부처 2~3년당 1회 vs auto 방침 기반 일상 연대기)
    const adultQuietQ = state.age >= 14 ? (state.quietAdultQuarters || 0) : 0;
    const childEvents = state.childEventsSeen || 0;
    const baseMajorChance =
      state.age >= 6 && state.age <= 13
        ? childEvents < 2 && state.age >= 11
          ? 0.78
          : childEvents < 2 && state.age >= 8
            ? 0.48
            : 0.34
        : state.age >= 14 && state.age <= 18
          ? 0.42
          : 0.38;
    const majorChance =
      adultQuietQ >= 14
        ? 1.0
        : adultQuietQ >= 11
          ? 0.78
          : baseMajorChance;
    const autoChance = state.age >= 14 ? 0.38 : 0.0;

    let staticEventsExhausted = false;
    let autoEventEmitted = false;
    if (state.age >= 6) {
      const wantMajor = majorCooldownReady && Math.random() < majorChance;
      const wantAuto =
        state.age >= 14 &&
        Boolean(eventAdapter && typeof eventAdapter.resolveAutoChronicleEvent === "function") &&
        Math.random() < autoChance;
      const needExhaustCheck = !wantMajor && !wantAuto && majorCooldownReady && adultQuietQ >= 5 && adultQuietQ < 9;

      if (wantMajor || wantAuto || needExhaustCheck) {
        const countsMap = state.eventCounts || {};
        const seenSet = new Set(state.seenEvents || []);
        const recentEvs = state.recentEvents || [];
        const recentSet = new Set(recentEvs);
        const recentShortSet = new Set(recentEvs.slice(0, 6));
        const directMetList = Array.isArray(state.directMetCharacters) ? state.directMetCharacters : [];
        const directMetSet = new Set(directMetList);
        const namedBudget = getNamedEncounterBudget(state, curCareerForCrisis);
        const namedCooldownActive = state.year - (state.lastNamedEncounterYear ?? -999) < NAMED_COOLDOWN_YEARS;
        const freshMajor = [];
        const shortMajor = [];
        const freshAuto = [];
        const shortAuto = [];
        const needMajorScan = wantMajor || needExhaustCheck;
        let foundAnyEligible = false;

        const buckets = getEventBuckets(state, reqCtx);
        for (let b = 0; b < buckets.length && !(needExhaustCheck && foundAnyEligible); b++) {
          const arr = buckets[b];
          for (let i = 0; i < arr.length; i++) {
            const ev = arr[i];
            if (ev.once && seenSet.has(ev.id)) continue;
            const limit = ev.once ? 1 : (ev.maxRepeats || 2);
            if ((countsMap[ev.id] || 0) >= limit) continue;
            const tier = eventAdapter && typeof eventAdapter.classifyEventTier === "function"
              ? eventAdapter.classifyEventTier(ev)
              : "major";
            if (tier === "quarantine") continue;
            const isAutoTier = tier === "auto" && state.age >= 14;
            if (isAutoTier && !wantAuto && !needExhaustCheck) continue;
            if (!isAutoTier && !needMajorScan) continue;
            if (!checkReq(state, ev.req, reqCtx)) continue;
            if (eventAdapter && typeof eventAdapter.isEventBlockedByRealismGuard === "function" && eventAdapter.isEventBlockedByRealismGuard(state, ev, reqCtx)) {
              continue;
            }
            // Phase 1B: 신규 네임드 랜덤 사건에만 예산(필멸 3명/초인·Tier5+ 4명)과 10년 쿨다운 적용 (기조우 후속 사건 예외)
            if (Array.isArray(ev.characters) && ev.characters.length > 0 && !isFollowUpToAlreadyMet(ev, directMetSet)) {
              const unmetCount = ev.characters.filter((cid) => !directMetSet.has(cid)).length;
              if (unmetCount > 0 && (directMetList.length + unmetCount > namedBudget || namedCooldownActive)) continue;
            }
            foundAnyEligible = true;
            if (needExhaustCheck) break;
            if (isAutoTier) {
              if (!recentSet.has(ev.id)) freshAuto.push(ev);
              if (!recentShortSet.has(ev.id)) shortAuto.push(ev);
            } else {
              if (!recentSet.has(ev.id)) freshMajor.push(ev);
              if (!recentShortSet.has(ev.id)) shortMajor.push(ev);
            }
          }
        }

        const majorPool = freshMajor.length > 0 ? freshMajor : shortMajor;
        const autoPool = freshAuto.length > 0 ? freshAuto : shortAuto;
        const hasChaosMark =
          reqCtx.tagSet.has("mark_khorne") ||
          reqCtx.tagSet.has("mark_tzeentch") ||
          reqCtx.tagSet.has("mark_nurgle") ||
          reqCtx.tagSet.has("mark_slaanesh");
        const needsChaosMark = reqCtx.tagSet.has("heretic") && !hasChaosMark;
        const alignInfo = getAlignmentInfo(state);
        const alignBoost = alignInfo.tier >= 3 ? 2.6 : alignInfo.tier === 2 ? 2.1 : 1.7;
        const namedMult = computeNamedEncounterMultiplier(directMetList.length);
        const curDoctrine = getCareerDoctrine(state, curCareerForCrisis, getLivingSaintAspect);
        const focusSynergyActive = Boolean(curDoctrine && curDoctrine.focusId && state.focus === curDoctrine.focusId);

        const weightEvent = (ev) => {
          let w = ev.weight || 15;
          const isWorldSpecific = ev.req && ev.req.anyWorlds && ev.req.anyWorlds.includes(state.worldId);
          const isCareerSpecific =
            (ev.req && ev.req.anyCareers && ev.req.anyCareers.includes(state.careerId)) ||
            (ev.req && curCareerForCrisis && ev.req.anyTrees && ev.req.anyTrees.includes(curCareerForCrisis.tree));
          const isPastContrast = ev.req && Array.isArray(ev.req.anyPastCareers) && ev.req.anyPastCareers.length > 0;
          const isChapterSpecific = ev.req && ev.req.anyChapters && state.chapterId && ev.req.anyChapters.includes(state.chapterId);
          const isEraSpecific = ev.req && (ev.req.minYear !== undefined || ev.req.maxYear !== undefined);
          const isNamedEncounter = Array.isArray(ev.characters) && ev.characters.length > 0;
          if (needsChaosMark && ev.id === "ev_chaos_whispers") w *= 5.0;
          else if (isChapterSpecific) w *= 3.0;
          else if (isNamedEncounter) w *= namedMult;
          else if (isPastContrast) w *= 2.8;
          else if (isCareerSpecific) w *= focusSynergyActive ? 3.5 : 2.6;
          else if (isWorldSpecific || isEraSpecific) w *= 2.6;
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
        };

        if (wantMajor) {
          if (majorPool.length > 0) {
            const picked = pickWeighted(majorPool.map(weightEvent), "w").item;
            if (picked.once) state.seenEvents.push(picked.id);
            state.eventCounts = countsMap;
            state.eventCounts[picked.id] = (state.eventCounts[picked.id] || 0) + 1;
            state.recentEvents = [picked.id, ...recentEvs].slice(0, 14);
            const previouslyMetCharacters = captureAndMarkSpotlights(picked);
            return {
              result: dispatchPending(Object.assign(
                { isTimeline: false },
                picked,
                {
                  text: resolveEventText(picked, state, reqCtx),
                  hasLeadVariant: hasMatchedLeadVariant(picked, state, reqCtx)
                },
                previouslyMetCharacters ? { previouslyMetCharacters } : null
              ))
            };
          }
          staticEventsExhausted = true;
        }

        if (wantAuto && autoPool.length > 0) {
          const pickedAuto = pickWeighted(autoPool.map(weightEvent), "w").item;
          if ((state.quietCompressedCount || 0) >= 2) {
            if (typeof beforeDispatch === "function") {
              beforeDispatch();
            } else {
              flushQuietMontage(state, 1);
            }
          }
          const autoRes = eventAdapter.resolveAutoChronicleEvent(state, pickedAuto, reqCtx);
          if (autoRes && autoRes.emitted) {
            autoEventEmitted = true;
          }
        }
        if (needExhaustCheck && !foundAnyEligible) {
          staticEventsExhausted = true;
        } else if (wantMajor && majorPool.length === 0 && (!wantAuto || autoPool.length === 0)) {
          staticEventsExhausted = true;
        }
      }
    }

    // 2.1순위: 장기 전역 파병 제안 (비파병 성인 대상 · 생애 최대 2회 / 12년 쿨다운)
    if (
      majorCooldownReady &&
      !state.activeCampaign &&
      state.age >= 18 &&
      typeof createCampaignEntryOfferEvent === "function" &&
      Math.random() < 0.06
    ) {
      const campOfferEv = createCampaignEntryOfferEvent(state);
      if (campOfferEv) {
        return { result: dispatchPending(campOfferEv) };
      }
    }

    // 2.2순위: 파라미터화 동적 Storylet (030.M42+ 은하 위기 · 100세+ 초장수/데몬 프린스/원로 · 풀 고갈/피티 구간 보조)
    const isDaemonPrinceNow = state.careerId === "daemon_prince" || state.tags.includes("daemon_prince");
    const isTranshumanNow =
      Boolean(curCareerForCrisis.isTranshuman) ||
      state.tags.includes("astartes") ||
      state.tags.includes("custodes") ||
      state.tags.includes("grey_knight") ||
      state.tags.includes("dreadnought") ||
      state.tags.includes("living_saint");
    const isChaosNow =
      curCareerForCrisis.tree === "chaos" ||
      state.tags.includes("heretic") ||
      state.tags.includes("chaos_aligned") ||
      isDaemonPrinceNow ||
      state.tags.includes("renegade_marine");
    const allowVetFallbackNow =
      (isTranshumanNow && state.age >= 25 && adultQuietQ >= 12) ||
      (state.age >= 60 && adultQuietQ >= 14);
    const centEligibleNow =
      state.age >= 100 ||
      isDaemonPrinceNow ||
      (isChaosNow && state.age >= 14 && adultQuietQ >= 10) ||
      allowVetFallbackNow;
    const centChance = adultQuietQ >= 14 ? 1.0 : adultQuietQ >= 10 ? 0.55 : 0.25;
    const shouldTryEpoch = Boolean(
      state.activeEpoch &&
      state.age >= 14 &&
      (((state.activeEpoch.beatsSeen || 0) === 0 && adultQuietQ >= 2) || adultQuietQ >= 8)
    );
    const shouldTryCent = Boolean(centEligibleNow && Math.random() < centChance);
    const shouldTryGeneral = Boolean(state.age >= 14 && ((staticEventsExhausted && adultQuietQ >= 5) || adultQuietQ >= 9));

    if ((majorCooldownReady || adultQuietQ >= 12) && (shouldTryEpoch || shouldTryCent || shouldTryGeneral)) {
      const dynStoryEv =
        typeof pickDynamicStorylet === "function"
          ? pickDynamicStorylet(state, reqCtx, {
              skipEpoch: !shouldTryEpoch,
              centEligible: shouldTryCent,
              allowEarlyChaosFallback: isChaosNow && adultQuietQ >= 10,
              allowVeteranFallback: allowVetFallbackNow,
              cooldownYears: adultQuietQ >= 14 ? 2 : 4,
              quietAdultQ: adultQuietQ,
              allowGeneral: shouldTryGeneral
            })
          : shouldTryCent
            ? createDynamicCentenarianEvent(
                state,
                reqCtx,
                { getWorld, getCareer, isIncorruptibleState },
                {
                  allowEarlyChaosFallback: isChaosNow && adultQuietQ >= 10,
                  allowVeteranFallback: allowVetFallbackNow,
                  cooldownYears: adultQuietQ >= 14 ? 2 : 4
                }
              )
            : null;
      if (dynStoryEv) {
        return { result: dispatchPending(dynStoryEv) };
      }
    }

    // 2.5순위: 업무 특성 및 계급에 따른 강제 파견 / 작전 배치 / 성간 이주 기회 (스콜라 생도 · 행성 고정 PDF는 성간 강제 파병 제외)
    const curWorldCaps = (world && world.capabilities) || {};
    const isPlanetBoundPdf =
      curCareerForCrisis.id === "pdf_trooper" &&
      (!curWorldCaps.hasSpaceportTraffic ||
        ["baal", "fenris", "macragge", "nocturne", "generic_feral", "catachan"].includes(state.worldId));
    const blockDynamicTransit = Boolean(state.activeCampaign) || curCareerForCrisis.id === "schola_cadet" || isPlanetBoundPdf;
    const isForcedDuty =
      !blockDynamicTransit &&
      (curCareerForCrisis.transitTier === "forced" || curCareerForCrisis.transitTier === "astartes_scout");
    const transitCooldown = isForcedDuty ? 5 : 7;
    const transitChance = isForcedDuty ? 0.10 : 0.05;
    if (majorCooldownReady && !blockDynamicTransit && state.age >= 16 && state.year - state.lastTravelYear >= transitCooldown && Math.random() < transitChance) {
      const transitEv = createDynamicTransitEvent(state);
      if (transitEv) {
        state.lastTravelYear = state.year;
        return { result: dispatchPending(transitEv) };
      }
    }

    return { result: null, reqCtx, infantWitnessLogged, autoEventEmitted };
  }

  function advanceQuarter(state, options = {}) {
    if (!state.alive || state.pendingEvent) return { status: "blocked" };

    // 5구간 동적 시간 압축 (Phase 1A/1B):
    // 0세 첫 틱(0세 전용 연대기 소화) + 1~5세 연 1틱 / 6~13세 반기 1틱(연 2틱) / 14~79세 분기 1틱 / 80~149세 연 1틱 / 150세+ 3~5년 에포크 틱
    const zoomedIn = shouldZoomInQuarter(state, options);

    // 150세+ 초장수·영원기: 평시 3~5년 에포크 점프 (단일 연도 라벨 보정 포함)
    if (state.age >= 150 && !zoomedIn) {
      if (
        (state.quietCompressedCount || 0) >= 1 &&
        Number.isFinite(state.quietStartYear) &&
        state.quietStartYear <= state.year
      ) {
        const flushEndYear = state.quietStartYear < state.year ? state.year - 1 : state.year;
        const flushYears = Math.max(1, flushEndYear - state.quietStartYear + 1);
        const flushLabel = formatYearSpanLabel(state.quietStartYear, flushEndYear);
        const flushAge = Math.max(0, state.age - (state.year - flushEndYear));
        flushQuietMontage(state, flushYears, flushLabel, flushAge);
      }
      state.quietCompressedCount = 0;
      state.quietStartYear = null;
      const insertMontageHere = (prevHead, years, spanLabel, ageOverride, montageOpts = null) =>
        insertMontageBeforeNewLogs(state, prevHead, years, spanLabel, ageOverride, montageOpts);

      const targetSpan = randInt(3, 5);
      const epochStartYear = state.year + 1;
      let segStartYear = epochStartYear;
      let segYears = 0;
      let yearsElapsed = 0;
      let hazardUsed = false;

      for (let stepY = 0; stepY < targetSpan; stepY++) {
        state.quarter = 1;
        state.age += 1;
        state.year += 1;
        yearsElapsed += 1;

        const prevHeadSettle = state.logs[0];
        const prevActiveEpoch = state.activeEpoch ? { ...state.activeEpoch } : null;
        const settle = runAnnualSettlement(state, { allowHazard: !hazardUsed });
        if (settle.hazardLogged) hazardUsed = true;
        if (state.logs[0] !== prevHeadSettle) {
          if (segYears >= 1) {
            insertMontageHere(
              prevHeadSettle,
              segYears,
              formatYearSpanLabel(segStartYear, state.year - 1),
              state.age - 1,
              { activeEpochOverride: prevActiveEpoch }
            );
          }
          segStartYear = state.year + 1;
          segYears = 0;
        } else {
          segYears += 1;
        }
        if (settle && settle.pendingEvent) {
          const disp = finalizePendingEvent(state, settle.pendingEvent, () => {
            if (segYears >= 2) {
              insertMontageHere(
                prevHeadSettle,
                segYears - 1,
                formatYearSpanLabel(segStartYear, state.year - 1),
                state.age - 1,
                { activeEpochOverride: prevActiveEpoch }
              );
              segStartYear = state.year + 1;
              segYears = 0;
            }
          });
          return Object.assign({ isNewYear: true, yearsElapsed }, disp);
        }
        if (state.pendingEvent) {
          return { status: "event", event: state.pendingEvent, isNewYear: true, yearsElapsed };
        }

        const prevHeadBeat = state.logs[0];
        const beat = evaluateBeatTriggers(
          state,
          true,
          () => {
            if (segYears >= 2) {
              insertMontageHere(
                prevHeadBeat,
                segYears - 1,
                formatYearSpanLabel(segStartYear, state.year - 1),
                state.age - 1,
                { activeEpochOverride: prevActiveEpoch }
              );
              segStartYear = state.year + 1;
              segYears = 0;
            }
          },
          true
        );
        if (beat.result) {
          return Object.assign({ isNewYear: true, yearsElapsed }, beat.result);
        }
        // 미출력 100세+ 수작업 마일스톤 연대기가 열리면 에포크 몽타주보다 우선 출력 (단일 연도 라벨 중복 보정)
        if (!beat.infantWitnessLogged && hasUnseenFreshChronicle(state, beat.reqCtx, 100)) {
          if (segYears >= 2) {
            insertMontageHere(
              prevHeadBeat,
              segYears - 1,
              formatYearSpanLabel(segStartYear, state.year - 1),
              state.age - 1,
              { activeEpochOverride: prevActiveEpoch }
            );
            segStartYear = state.year + 1;
            segYears = 0;
          }
          applyChronicle(state, beat.reqCtx, { minReqAge: 100 });
          state.quietAdultQuarters = (state.quietAdultQuarters || 0) + Math.max(1, yearsElapsed) * 3;
          return { status: "ok", isNewYear: true, yearsElapsed, quietCompressed: false };
        }
        if (state.logs[0] !== prevHeadBeat) {
          if (segYears >= 2) {
            insertMontageHere(
              prevHeadBeat,
              segYears - 1,
              formatYearSpanLabel(segStartYear, state.year - 1),
              state.age - 1,
              { activeEpochOverride: prevActiveEpoch }
            );
          }
          segStartYear = state.year + 1;
          segYears = 0;
        }
        if (shouldZoomInQuarter(state, options)) {
          break;
        }
      }

      if (segYears >= 1) {
        const spanLabel =
          segYears > 1
            ? formatYearSpanLabel(segStartYear, state.year)
            : formatImperialDate(state.year, state.quarter || 1);
        flushQuietMontage(state, segYears, spanLabel);
      }
      state.quietAdultQuarters = (state.quietAdultQuarters || 0) + Math.max(1, yearsElapsed) * 3;
      return { status: "ok", isNewYear: true, yearsElapsed, quietCompressed: false };
    }

    let isNewYear = false;
    let isYearlyStep = false;
    const fastKid = Boolean(options && options.fastChildhood && state.age < 13);

    if (state.age === 0 && (state.quarter || 1) === 1) {
      state.quarter = 3;
    } else if (state.age < 6 || fastKid) {
      state.quarter = 1;
      state.age += 1;
      state.year += 1;
      isNewYear = true;
      isYearlyStep = true;
    } else if (state.age < 14) {
      if (!state.quarter || state.quarter >= 2) {
        state.quarter = 1;
        state.age += 1;
        state.year += 1;
        isNewYear = true;
      } else {
        state.quarter = 3;
      }
    } else if (state.age >= 80 && !zoomedIn) {
      state.quarter = 1;
      state.age += 1;
      state.year += 1;
      isNewYear = true;
      isYearlyStep = true;
    } else {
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
    let settlePendingEvent = null;
    if (isNewYear) {
      const prevHeadSettle = state.logs[0];
      const prevActiveEpoch = state.activeEpoch ? { ...state.activeEpoch } : null;
      const settle = runAnnualSettlement(state, { allowHazard: true });
      hazardThisTick = Boolean(settle && settle.hazardLogged);
      settlePendingEvent = settle && settle.pendingEvent ? settle.pendingEvent : null;
      if (
        state.logs[0] !== prevHeadSettle &&
        (state.quietCompressedCount || 0) >= 1 &&
        Number.isFinite(state.quietStartYear) &&
        state.quietStartYear < state.year
      ) {
        insertMontageBeforeNewLogs(
          state,
          prevHeadSettle,
          Math.max(1, state.year - state.quietStartYear),
          formatYearSpanLabel(state.quietStartYear, state.year - 1),
          state.age - 1,
          { activeEpochOverride: prevActiveEpoch }
        );
      }
    }

    if (settlePendingEvent) {
      const disp = finalizePendingEvent(state, settlePendingEvent);
      return Object.assign({ isNewYear, yearsElapsed: isNewYear ? 1 : 0 }, disp);
    }
    if (state.pendingEvent) {
      return { status: "event", event: state.pendingEvent, isNewYear, yearsElapsed: isNewYear ? 1 : 0 };
    }

    const beat = evaluateBeatTriggers(state, isNewYear, null, isYearlyStep);
    if (beat.result) {
      return Object.assign({ isNewYear, yearsElapsed: isNewYear ? 1 : 0 }, beat.result);
    }

    // 3순위: 일상·부조리 연대기 기록, 풀 고갈 시 절차적 문장 보조 및 성인기 조용한 구간 압축 (단일 연도 원장 quietStartYear)
    let quietCompressed = false;
    if (beat.autoEventEmitted) {
      state.consecutiveDailyQuarters = (state.consecutiveDailyQuarters || 0) + 1;
      state.quietCompressedCount = 0;
      state.quietStartYear = null;
    } else if (!beat.infantWitnessLogged && !hazardThisTick) {
      if (state.age < 14) {
        applyChronicle(state, beat.reqCtx);
        state.quietStartYear = null;
      } else if (state.activeCampaign && typeof buildCampaignAutoChronicle === "function") {
        const campLine = buildCampaignAutoChronicle(state);
        if (campLine) {
          addLog(state, campLine, "chronicle", null, { badge: "전역 일지" });
          state.consecutiveDailyQuarters = (state.consecutiveDailyQuarters || 0) + 1;
          state.quietCompressedCount = 0;
          state.quietStartYear = null;
        }
      } else {
        const hasFresh = hasUnseenFreshChronicle(state, beat.reqCtx);
        if ((state.consecutiveDailyQuarters || 0) < 2 && hasFresh) {
          const chronRes = applyChronicle(state, beat.reqCtx);
          if (chronRes && chronRes.emitted) {
            state.consecutiveDailyQuarters = (state.consecutiveDailyQuarters || 0) + 1;
            state.quietCompressedCount = 0;
            state.quietStartYear = null;
          } else {
            if (!Number.isFinite(state.quietStartYear)) state.quietStartYear = state.year;
            state.quietCompressedCount = (state.quietCompressedCount || 0) + 1;
            if (isYearlyStep && (state.quietCompressedCount >= 2 || state.year > state.quietStartYear)) {
              flushQuietMontage(state, Math.max(1, state.year - state.quietStartYear + 1));
            } else if (!isYearlyStep && state.quarter === 3 && state.quietCompressedCount >= 2) {
              flushQuietMontage(state, 1);
            } else {
              quietCompressed = true;
            }
          }
        } else {
          let emittedSynth = false;
          if (
            !hasFresh &&
            !isYearlyStep &&
            (state.consecutiveDailyQuarters || 0) === 0 &&
            typeof emitSynthesizedChronicle === "function" &&
            Math.random() < 0.6
          ) {
            const synthRes = emitSynthesizedChronicle(state);
            if (synthRes && synthRes.emitted) {
              state.consecutiveDailyQuarters = (state.consecutiveDailyQuarters || 0) + 1;
              state.quietCompressedCount = 0;
              state.quietStartYear = null;
              emittedSynth = true;
            }
          }
          if (!emittedSynth) {
            if (!Number.isFinite(state.quietStartYear)) state.quietStartYear = state.year;
            state.quietCompressedCount = (state.quietCompressedCount || 0) + 1;
            if (isYearlyStep) {
              if (state.quietCompressedCount >= 2 || state.year > state.quietStartYear) {
                flushQuietMontage(state, Math.max(1, state.year - state.quietStartYear + 1));
              } else {
                quietCompressed = true;
              }
            } else if (state.quarter === 3 && state.quietCompressedCount >= 2) {
              flushQuietMontage(state, 1);
            } else {
              quietCompressed = true;
            }
          }
        }
      }
    }

    if (
      state.age >= 18 &&
      state.age <= 78 &&
      !isYearlyStep &&
      director &&
      typeof director.startArc === "function" &&
      (!Array.isArray(state.activeArcs) || state.activeArcs.length === 0) &&
      (!Array.isArray(state.completedArcs) || state.completedArcs.length < 2) &&
      (state.quietAdultQuarters || 0) >= 7 &&
      Math.random() < 0.16
    ) {
      if (director.startArc(state)) {
        const opened = state.activeArcs[state.activeArcs.length - 1];
        if (opened) {
          addLog(state, `${opened.title}의 전조가 성계 외곽에서 암암리에 포착되었다.`, "event", null, {
            badge: "서사 아크"
          });
          quietCompressed = false;
        }
      }
    }

    if (state.age >= 14) {
      state.quietAdultQuarters = (state.quietAdultQuarters || 0) + (isYearlyStep ? 3 : 1);
    }
    return { status: "ok", isNewYear, yearsElapsed: isNewYear ? 1 : 0, quietCompressed };
  }

  function advanceYear(state) {
    let res = { status: "ok" };
    for (let i = 0; i < 3; i++) {
      res = advanceQuarter(state);
      if (res.status !== "ok" || res.isNewYear) return res;
    }
    return res;
  }

  return {
    hasTimelineWindowAtYear,
    shouldZoomInQuarter,
    flushQuietMontage,
    runAnnualSettlement,
    evaluateBeatTriggers,
    advanceQuarter,
    advanceYear
  };
}
