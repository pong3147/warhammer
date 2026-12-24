// 사건 결과 적용(applyOutcome) · 선택지 해소(resolvePendingChoice) · 일상 연대기(applyChronicle) 모듈
// 무순환 DAG 분리 (Stage 27 C-1 — createEngine.js 1,500줄 미만 유지)
import {
  FOCUSES,
  clamp,
  getAlignmentInfo,
  josa,
  resolveFactionEndingKey
} from "./formatters.js";
import {
  ACQUIRED_TRAIT_EFFECTS,
  PERMANENT_SCAR_EFFECTS,
  getAcquiredTraits,
  getSpecialtyStatSet,
  isPermanentScarTag,
  scalePositiveCorruption,
  scaleWoundDamage
} from "./statCaps.js";
import { UNBOUND_CAREERS, isParachuteNobleOfficer } from "./careerRules.js";
import {
  applyChaosAlignmentShift,
  applySupersedeTags,
  buildDynamicWoundsDeathCause,
  cleanupRemovedBonds,
  computeChronicleWeight,
  extractEventPremise,
  isChronicleAlignBlocked,
  isChronicleLowRelevance,
  markCareerChanged,
  markWorldMoved,
  recordTagAcquisition,
  resolveBondText,
  resolveEventBonds,
  summarizeChoiceLabel,
  syncBondsBeforeOutcomeText
} from "./narrativeMemory.js";
import {
  buildQuietMontageText as synthesizeQuietMontageText,
  synthesizeContextualChronicle
} from "./proseSynthesizer.js";
import {
  onWorldMovedActors,
  recordMemoryHook,
  recordWorldDeed,
  syncActorsWithBonds
} from "./narrativeDirector.js";
import { normalizeEventOutcome } from "./eventAdapter.js";

export function createOutcomeChronicleModule(deps) {
  const {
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
    startArc,
    advanceArc,
    scheduleEvent,
    consumeMemoryHook,
    attachMemoryLead,
    applyReckoningDelta,
    addLeapLadder,
    resolveLeapLadder,
    startCampaign,
    endCampaign,
    applyComradeTrustDelta,
    markComradeDied
  } = deps;

  function applyOutcome(state, outcome, rollInfo = null, statSource = "event", eventContext = null) {
    if (!outcome) return;

    const isOrdinaryCheckFail = Boolean(
      rollInfo &&
      !rollInfo.success &&
      !outcome.instantDeath &&
      !outcome.trialFailFor
    );

    if (outcome.chooseChapter) {
      const chap = getChapter(outcome.chooseChapter);
      if (chap) {
        state.chapterId = chap.id;
        state.chapterName = chap.name;
        const targetChapWorld = chap.homeworldId || "voidborn";
        if (state.worldId !== targetChapWorld) {
          const cw = getWorld(targetChapWorld);
          if (cw) {
            state.worldId = cw.id;
            if (!Array.isArray(state.visitedWorlds)) state.visitedWorlds = [];
            if (!state.visitedWorlds.includes(cw.id)) state.visitedWorlds.push(cw.id);
            if (cw.segmentum && cw.segmentum !== "random") state.segmentum = cw.segmentum;
            if (typeof syncImperialNihilus === "function") syncImperialNihilus(state);
            markWorldMoved(state, cw.id);
            onWorldMovedActors(state, cw.id);
          }
        }
      }
    }

    let appliedOutcomeStats = null;
    if (outcome.stats) {
      appliedOutcomeStats = {};
      for (const [k, delta] of Object.entries(outcome.stats)) {
        if (state.stats[k] !== undefined) {
          const effDelta = isOrdinaryCheckFail && delta > 0 ? 0 : delta;
          const actual = effDelta !== 0 ? applyDiminishedStatGain(state, k, effDelta, statSource) : 0;
          if (actual !== 0) appliedOutcomeStats[k] = actual;
        }
      }
    }
    if (outcome.woundsBonus) {
      state.maxWounds += outcome.woundsBonus;
      state.wounds = clamp(state.wounds + outcome.woundsBonus, 1, state.maxWounds);
    }
    let appliedOutcomeWounds = outcome.wounds || 0;
    if (outcome.wounds) {
      appliedOutcomeWounds = outcome.wounds < 0 ? scaleWoundDamage(state, outcome.wounds) : outcome.wounds;
      const floor = outcome.nonLethal && appliedOutcomeWounds < 0 ? Math.min(state.wounds, 5) : 0;
      state.wounds = clamp(state.wounds + appliedOutcomeWounds, floor, state.maxWounds);
    }
    if (outcome.faith) {
      const rawFaith = outcome.faith;
      const isSaintJoin = statSource === "join" && (state.careerId === "living_saint" || state.careerId === "saint_vessel");
      const effFaith =
        rawFaith > 0 && !isSaintJoin && state.faith >= 80
          ? Math.max(1, Math.round(rawFaith * 0.6))
          : rawFaith;
      state.faith = clamp(state.faith + effFaith, 0, 100);
    }
    let appliedOutcomeCorr = outcome.corruption || 0;
    if (outcome.corruption) {
      if (outcome.corruption > 0) {
        appliedOutcomeCorr = scalePositiveCorruption(state, outcome.corruption);
        if (appliedOutcomeCorr > 0) {
          state.corruption = clamp(state.corruption + appliedOutcomeCorr, 0, 100);
        }
      } else {
        state.corruption = clamp(state.corruption + outcome.corruption, 0, 100);
      }
    }
    if (outcome.corruptionReset) {
      state.corruption = 0;
    }
    if (outcome.align) {
      applyAlignDelta(state, outcome.align);
    }
    if (outcome.lifeBonusExtra || outcome.extraLifeBonus) {
      state.extraLifeBonus += (outcome.lifeBonusExtra || outcome.extraLifeBonus);
    }
    if (outcome.incrementRejuvenat) {
      state.rejuvenatCount = (state.rejuvenatCount || 0) + 1;
      state.lastRejuvenatAge = state.age;
    }
    const addedTagsForDelta = [];
    let addedDirectMet = false;
    let addedMilestoneTag = false;
    if (outcome.addTags) {
      if (!Array.isArray(state.directMetCharacters)) state.directMetCharacters = [];
      if (!Array.isArray(state.metCharacters)) state.metCharacters = [];
      if (!Array.isArray(state.seenCharacterSpotlights)) state.seenCharacterSpotlights = [];
      for (const t of outcome.addTags) {
        if (typeof t === "string" && t.startsWith("met_")) {
          const cid = t.slice(4);
          if (cid) {
            addedDirectMet = true;
            const isNewMet = !state.directMetCharacters.includes(cid);
            if (isNewMet) state.directMetCharacters.push(cid);
            if (!state.metCharacters.includes(cid)) state.metCharacters.push(cid);
            if (!state.seenCharacterSpotlights.includes(cid)) state.seenCharacterSpotlights.push(cid);
            if (isNewMet) state.lastNamedEncounterYear = state.year;
          }
          continue;
        }
        if (isTraitImmune(state, t, getCareer)) continue;
        if (!state.tags.includes(t)) {
          state.tags.push(t);
          recordTagAcquisition(state, t);
          if (t === "reckoning_ruined" && state.reckoning && typeof state.reckoning === "object") {
            state.reckoning.ruinedCount = (state.reckoning.ruinedCount || 0) + 1;
          }
          if (ACQUIRED_TRAIT_EFFECTS[t] || PERMANENT_SCAR_EFFECTS[t]) addedTagsForDelta.push(t);
          if (
            typeof t === "string" &&
            (t.startsWith("ordo_") ||
              t.startsWith("chapter_") ||
              t.startsWith("clade_") ||
              t.startsWith("mark_") ||
              t.startsWith("scar_") ||
              t === "schola" ||
              t === "psyker" ||
              t === "sanctioned_psyker" ||
              t === "alpha_plus_psyker" ||
              t === "omega_pariah" ||
              t === "freak_physique" ||
              t === "savant_genius" ||
              t === "living_miracle" ||
              t === "saint_spark")
          ) {
            addedMilestoneTag = true;
          }
        } else if (
          t === "reckoning_ruined" &&
          eventContext &&
          eventContext.isReckoningCataclysm &&
          state.reckoning &&
          typeof state.reckoning === "object"
        ) {
          state.reckoning.ruinedCount = (state.reckoning.ruinedCount || 0) + 1;
        }
      }
      if (
        eventContext &&
        eventContext.isReckoningCataclysm &&
        outcome.addTags.includes("heretic") &&
        !isIncorruptibleState(state) &&
        !(
          state.tags.includes("blank") ||
          state.tags.includes("omega_pariah") ||
          state.tags.includes("sister_of_silence")
        )
      ) {
        applyChaosAlignmentShift(state);
      }
      if (
        state.activeCampaign &&
        typeof endCampaign === "function" &&
        (outcome.addTags.includes("dreadnought") ||
          outcome.addTags.includes("daemon_prince") ||
          outcome.addTags.includes("living_saint") ||
          outcome.addTags.includes("sister_of_silence"))
      ) {
        endCampaign(state, "전직·변모로 이탈");
      }
    }
    const removedTagsForDelta = [];
    const safeRemovedTags = [];
    if (outcome.removeTags) {
      for (const t of outcome.removeTags) {
        if (isPermanentScarTag(t)) continue;
        safeRemovedTags.push(t);
        const idx = state.tags.indexOf(t);
        if (idx !== -1) {
          state.tags.splice(idx, 1);
          if (ACQUIRED_TRAIT_EFFECTS[t]) removedTagsForDelta.push(t);
        }
      }
    }
    if ((outcome.addTags && outcome.addTags.length) || safeRemovedTags.length) {
      syncBondsBeforeOutcomeText(state, outcome.addTags, safeRemovedTags, DATA && DATA.NAMES, randInt);
    }
    if (outcome.trialTransitFor && typeof applyTrialTransit === "function") {
      const trCareer = getCareer(outcome.trialTransitFor);
      if (trCareer) applyTrialTransit(state, trCareer);
    }
    if (outcome.deployReturn && outcome.deployReturn.worldId && outcome.deployReturn.forTimelineId) {
      state.deployReturn = {
        worldId: outcome.deployReturn.worldId,
        segmentum: outcome.deployReturn.segmentum || state.segmentum,
        forTimelineId: outcome.deployReturn.forTimelineId
      };
    }
    if (outcome.moveWorld) {
      const nextWorld = getWorld(outcome.moveWorld);
      state.worldId = nextWorld.id;
      if (!state.visitedWorlds.includes(nextWorld.id)) state.visitedWorlds.push(nextWorld.id);
      if (nextWorld.segmentum !== "random") {
        state.segmentum = nextWorld.segmentum;
      } else if (outcome.moveSegmentum && DATA && DATA.SEGMENTA && DATA.SEGMENTA[outcome.moveSegmentum]) {
        state.segmentum = outcome.moveSegmentum;
      }
      syncImperialNihilus(state);
      markWorldMoved(state, nextWorld.id);
      onWorldMovedActors(state, nextWorld.id);
    }
    if (outcome.warpYearShift && Number.isInteger(outcome.warpYearShift)) {
      state.year += outcome.warpYearShift;
      syncImperialNihilus(state);
    }
    if (outcome.declineCareerOffer) {
      state.declinedCareers = state.declinedCareers || {};
      state.declinedCareers[outcome.declineCareerOffer] = state.year;
    }

    let appliedReckoning = null;
    if (outcome.reckoning && typeof applyReckoningDelta === "function") {
      appliedReckoning = applyReckoningDelta(state, outcome.reckoning);
    }
    if (outcome.addLadder && typeof addLeapLadder === "function") {
      addLeapLadder(state, outcome.addLadder);
      addedMilestoneTag = true;
    }
    if (outcome.resolveLadder && typeof resolveLeapLadder === "function") {
      resolveLeapLadder(state, outcome.resolveLadder);
    }
    if (outcome.startCampaign && typeof startCampaign === "function" && !state.activeCampaign) {
      startCampaign(state, outcome.startCampaign);
      addedMilestoneTag = true;
    }
    if (Number.isFinite(outcome.comradeTrustDelta) && outcome.comradeTrustDelta !== 0 && typeof applyComradeTrustDelta === "function") {
      applyComradeTrustDelta(state, outcome.comradeTrustDelta);
    }
    if (outcome.comradeDied && typeof markComradeDied === "function") {
      markComradeDied(state);
    }
    if (outcome.endCampaign && typeof endCampaign === "function" && state.activeCampaign) {
      endCampaign(state, typeof outcome.endCampaign === "string" ? outcome.endCampaign : "복귀");
      addedMilestoneTag = true;
    }

    if (outcome.trialFailFor) {
      const failedCareer = getCareer(outcome.trialFailFor);
      const tc = failedCareer && failedCareer.trialCheck;
      state.declinedCareers = state.declinedCareers || {};
      state.declinedCareers[outcome.trialFailFor] = failedCareer && failedCareer.tier >= 6 ? state.year + 8 : state.year;
      state.careerRetryAfter = state.careerRetryAfter || {};
      state.careerRetryAfter[outcome.trialFailFor] = state.year + 2;
      if (tc && Math.random() < (tc.failDeathChance || 0.25)) {
        const cause = tc.failDeathCause || `${tc.title} 도중 치명적 거부 반응으로 순직`;
        const trialLabel = tc.title.includes("시련") ? `[${tc.title}]` : `[${tc.title}] 시련`;
        addLog(state, `${trialLabel} 실패! ${cause}`, "death", rollInfo, {
          badge: "시련 실패",
          eventId: eventContext && eventContext.eventId ? eventContext.eventId : null,
          eventTitle: eventContext && eventContext.eventTitle ? eventContext.eventTitle : null,
          eventPremise: eventContext && eventContext.eventPremise ? eventContext.eventPremise : null,
          choiceSummary: eventContext && eventContext.choiceSummary ? eventContext.choiceSummary : null,
          isHighlight: true
        });
        finalizeDeath(state, cause);
        return;
      }
    }

    let acceptedJoinEff = null;
    if (outcome.acceptCareerOffer) {
      const targetCareer = getCareer(outcome.acceptCareerOffer);
      if (targetCareer && targetCareer.selectable) {
        const prevCareer = getCareer(state.careerId);
        const grantNobleCommission = isParachuteNobleOfficer(state, targetCareer.id);
        state.careerId = targetCareer.id;
        if (!UNBOUND_CAREERS.has(targetCareer.id)) {
          state.lastCareerChangeYear = state.year;
        }
        if (!state.careerHistory.includes(targetCareer.id)) state.careerHistory.push(targetCareer.id);
        if (targetCareer.tree === "chaos" && prevCareer.tree !== "chaos") {
          applyChaosAlignmentShift(state);
        }
        markCareerChanged(state);
        if (targetCareer.useChapterName && !state.chapterName) {
          const hw = getWorld(state.homeWorldId);
          state.chapterName = hw.astartesChapter || "울트라마린 후계 챕터";
        }
        if (targetCareer.onJoin) {
          acceptedJoinEff = applyCareerJoinEffects(state, targetCareer.onJoin);
        }
        // Post-Join 계급 사다리 자동 태그 치환 (onJoin.addTags 이후 실행해 하위 태그 부활 차단)
        applySupersedeTags(state, targetCareer);
        if (grantNobleCommission && !state.tags.includes("noble_commission")) {
          state.tags.push("noble_commission");
          recordTagAcquisition(state, "noble_commission");
        }
        if (
          state.activeCampaign &&
          typeof endCampaign === "function" &&
          (targetCareer.tree === "chaos" ||
            targetCareer.tree === "custodes" ||
            targetCareer.id === "daemon_prince" ||
            targetCareer.id === "living_saint" ||
            state.tags.includes("dreadnought") ||
            state.tags.includes("sister_of_silence"))
        ) {
          endCampaign(state, "전직·변모로 이탈");
        }
      }
    }

    if (outcome.forceCareer) {
      let resolvedId = outcome.forceCareer;
      if (resolvedId === "chaos_cultist" && state.tags.includes("astartes") && !isIncorruptibleState(state)) {
        resolvedId = "renegade_marine";
      }
      const targetCareer = getCareer(resolvedId);
      const curCareer = getCareer(state.careerId);
      const isTranshuman =
        Boolean(curCareer.isTranshuman) ||
        state.tags.includes("astartes") ||
        state.tags.includes("custodes") ||
        state.tags.includes("grey_knight") ||
        state.tags.includes("daemon_prince") ||
        state.tags.includes("living_saint");
      const targetIsTranshuman = Boolean(targetCareer.isTranshuman);
      const isIncorruptible = isIncorruptibleState(state) && targetCareer.tree === "chaos";
      const isChaosDemotion = curCareer.tree === "chaos" && targetCareer.tree === "chaos" && curCareer.tier >= targetCareer.tier;
      const isSecretLocked =
        (state.tags.includes("assassin") && targetCareer.tree !== "officio_assassinorum" && targetCareer.tree !== "chaos") ||
        (state.tags.includes("living_saint") && targetCareer.tree !== "living_saint");
      const preventDowngrade =
        isIncorruptible ||
        isChaosDemotion ||
        isSecretLocked ||
        (targetCareer.tree !== "chaos" &&
          (curCareer.tier > targetCareer.tier || (isTranshuman && !targetIsTranshuman)));

      if (!preventDowngrade) {
        state.careerId = targetCareer.id;
        if (!UNBOUND_CAREERS.has(targetCareer.id)) {
          state.lastCareerChangeYear = state.year;
        }
        if (!state.careerHistory.includes(targetCareer.id)) state.careerHistory.push(targetCareer.id);
        if (targetCareer.tree === "chaos" && curCareer.tree !== "chaos") {
          applyChaosAlignmentShift(state);
        }
        markCareerChanged(state);
        if (targetCareer.useChapterName && !state.chapterName) {
          const hw = getWorld(state.homeWorldId);
          state.chapterName = hw.astartesChapter || "제국 아스타르테스 챕터";
        }
        if (targetCareer.onJoin && targetCareer.onJoin.addTags) {
          for (const t of targetCareer.onJoin.addTags) {
            if (!state.tags.includes(t)) {
              state.tags.push(t);
              recordTagAcquisition(state, t);
            }
          }
        }
        // Post-Join 계급 사다리 자동 태그 치환
        applySupersedeTags(state, targetCareer);
        if (
          state.activeCampaign &&
          typeof endCampaign === "function" &&
          (targetCareer.tree === "chaos" ||
            targetCareer.tree === "custodes" ||
            targetCareer.id === "daemon_prince" ||
            targetCareer.id === "living_saint" ||
            state.tags.includes("dreadnought") ||
            state.tags.includes("sister_of_silence"))
        ) {
          endCampaign(state, "전직·변모로 이탈");
        }
      }
    }

    if (state.tags.includes("daemon_prince") && state.corruption >= 100) {
      state.corruption = 99;
    }
    if (isIncorruptibleState(state) && state.corruption >= 100) {
      state.corruption = 0;
    }

    const isCareerJoin = Boolean(eventContext && eventContext.isCareerJoin);
    const willDieByWounds = !outcome.instantDeath && state.wounds <= 0;
    const hitCorrThreshold =
      !outcome.instantDeath &&
      !willDieByWounds &&
      state.corruption >= 100 &&
      !state.tags.includes("daemon_prince") &&
      !isIncorruptibleState(state);
    const willDieByCorr = hitCorrThreshold && Boolean(state.usedCorruptionBrink);

    let logText = resolveBondText(outcome.text, state);
    const resolvedInstantDeath = outcome.instantDeath ? resolveBondText(outcome.instantDeath, state) : null;
    if (outcome.removeTags && outcome.removeTags.length) {
      cleanupRemovedBonds(state, outcome.removeTags);
    }
    if ((outcome.addTags && outcome.addTags.length) || (outcome.removeTags && outcome.removeTags.length)) {
      syncActorsWithBonds(state, randInt);
    }

    if (outcome.startArc && typeof startArc === "function") {
      const arcSpec = typeof outcome.startArc === "string" ? { id: outcome.startArc } : outcome.startArc;
      startArc(state, arcSpec.id, arcSpec);
    }
    if (outcome.advanceArc && typeof advanceArc === "function") {
      const advSpec = typeof outcome.advanceArc === "string" ? { id: outcome.advanceArc } : outcome.advanceArc;
      advanceArc(state, advSpec.id, advSpec.step, Boolean(advSpec.complete));
    }
    if (outcome.scheduleEvent && typeof scheduleEvent === "function") {
      const delayQ = Number.isFinite(outcome.scheduleEvent.delayQuarters) ? outcome.scheduleEvent.delayQuarters : randInt(2, 5);
      const totalQ = (state.quarter || 1) - 1 + delayQ;
      scheduleEvent(
        state,
        Object.assign({}, outcome.scheduleEvent, {
          dueYear: state.year + Math.floor(totalQ / 3),
          dueQuarter: (totalQ % 3) + 1
        })
      );
    }
    if (outcome.recordWorldDeed) {
      const deedSummary = typeof outcome.recordWorldDeed === "string" ? outcome.recordWorldDeed : outcome.recordWorldDeed.summary;
      const deedWorld = (typeof outcome.recordWorldDeed === "object" && outcome.recordWorldDeed.worldId) || state.worldId;
      if (deedSummary) recordWorldDeed(state, deedWorld, "deed", deedSummary);
    } else if (eventContext && eventContext.isTimeline && state.age >= 14 && eventContext.eventTitle) {
      recordWorldDeed(state, state.worldId, "timeline", `${eventContext.eventTitle.slice(0, 60)} 참전`);
    }
    if (outcome.recordMemory) {
      recordMemoryHook(state, outcome.recordMemory);
    } else if (eventContext && eventContext.isTimeline && state.age >= 14 && rollInfo && rollInfo.success && eventContext.eventId) {
      const tlTitle = String(eventContext.eventTitle || "역사적 대사건").slice(0, 32);
      recordMemoryHook(state, {
        id: `mem_tl_${eventContext.eventId}`,
        label: tlTitle,
        category: "전투",
        statHint: rollInfo.statKey || "any",
        bonus: 5,
        leadText: `'${tlTitle}'의 격변을 헤쳐 냈던 생생한 경험이 여전히 판단을 돕는다.`
      });
    }
    if (outcome.grantPreparedCheck && typeof outcome.grantPreparedCheck === "object") {
      state.preparedCheck = {
        label: String(outcome.grantPreparedCheck.label || "전술 준비").slice(0, 40),
        bonus: clamp(Math.floor(Number(outcome.grantPreparedCheck.bonus) || 6), 2, 10),
        expiresYear: state.year + 6
      };
    }

    if (willDieByWounds) {
      logText = `${logText} 그러나 누적된 치명상과 탈진은 끝내 육신의 한계를 넘고 말았다.`;
    } else if (willDieByCorr) {
      logText = `${logText} 그러나 그 찰나, 억제되지 않은 워프의 탁류가 혈관을 찢고 육신을 뒤틀었다.`;
    }

    const logKind = resolvedInstantDeath
      ? "death"
      : (outcome.chooseChapter || outcome.acceptCareerOffer || isCareerJoin
          ? "career"
          : (rollInfo ? (rollInfo.success ? "success" : "danger") : "event"));
    const outcomeForDelta = Object.assign(
      {},
      outcome,
      appliedOutcomeStats ? { stats: appliedOutcomeStats } : null,
      outcome.wounds ? { wounds: appliedOutcomeWounds } : null,
      outcome.corruption ? { corruption: appliedOutcomeCorr } : null,
      appliedReckoning ? { reckoning: appliedReckoning } : null,
      { addTags: addedTagsForDelta, removeTags: removedTagsForDelta }
    );
    const deltaText = formatDeltaText(acceptedJoinEff || outcomeForDelta);
    const badge = resolvedInstantDeath
      ? "최후의 기록"
      : outcome.chooseChapter
      ? "챕터 서약"
      : isCareerJoin
      ? "직군 취임"
      : outcome.acceptCareerOffer
      ? "진로 발탁 · 승급"
      : eventContext && eventContext.isTimeline
      ? "역사 사건"
      : eventContext && eventContext.isTimelineDeployOffer
      ? "전구 파견"
      : outcome.startCampaign || outcome.endCampaign
      ? "전역 정박"
      : outcome.addLadder || outcome.resolveLadder
      ? "도약 사다리"
      : addedTagsForDelta.some((t) => isPermanentScarTag(t))
      ? "영구 상흔"
      : appliedReckoning
      ? "복리 청산"
      : rollInfo
      ? "판정 결과"
      : "분기 기록";
    const isHighlight = Boolean(
      isCareerJoin ||
      (eventContext && eventContext.isMajor) ||
      addedDirectMet ||
      addedMilestoneTag ||
      addedTagsForDelta.length > 0 ||
      removedTagsForDelta.length > 0 ||
      outcome.chooseChapter ||
      outcome.acceptCareerOffer ||
      outcome.forceCareer ||
      outcome.startArc ||
      outcome.startCampaign ||
      outcome.endCampaign ||
      outcome.addLadder ||
      outcome.resolveLadder ||
      (outcome.advanceArc && outcome.advanceArc.complete) ||
      resolvedInstantDeath
    );
    state.consecutiveDailyQuarters = 0;
    state.quietCompressedCount = 0;
    state.quietStartYear = null;
    addLog(state, logText, logKind, rollInfo, {
      badge,
      deltaText,
      eventId: eventContext && eventContext.eventId ? eventContext.eventId : null,
      eventTitle: eventContext && eventContext.eventTitle ? eventContext.eventTitle : null,
      eventPremise: eventContext && eventContext.eventPremise ? eventContext.eventPremise : null,
      choiceSummary: eventContext && eventContext.choiceSummary ? eventContext.choiceSummary : null,
      isHighlight
    });

    if (resolvedInstantDeath) {
      finalizeDeath(state, resolvedInstantDeath);
    } else if (willDieByWounds) {
      if (state.corruption >= 100) state.corruption = 99;
      const curWorld = getWorld(state.worldId);
      const curCareerObj = getCareer(state.careerId);
      const dynamicCause = buildDynamicWoundsDeathCause(
        state,
        curWorld,
        eventContext,
        resolveFactionEndingKey(state, curCareerObj),
        curCareerObj.tree
      );
      finalizeDeath(state, dynamicCause);
    } else if (hitCorrThreshold) {
      if (!state.usedCorruptionBrink) {
        state.usedCorruptionBrink = true;
        state.pendingEvent = createCorruptionBrinkEvent(state);
      } else {
        const curWorld = getWorld(state.worldId);
        finalizeDeath(state, `${curWorld.name}에서 워프 오염이 임계치를 돌파하여 카오스 스폰으로 변이 후 정화됨`);
      }
    } else if ((outcome.forceCareer === "astartes_scout" || outcome.acceptCareerOffer === "astartes_scout") && state.careerId === "astartes_scout" && !state.chapterId && !state.pendingEvent) {
      const chapEv = createChapterSelectionEvent(state);
      if (chapEv) state.pendingEvent = chapEv;
    } else if ((outcome.forceCareer === "assassin_initiate" || outcome.acceptCareerOffer === "assassin_initiate") && state.careerId === "assassin_initiate" && !hasAssassinClade(state) && !state.pendingEvent) {
      const cladeEv = createAssassinCladeEvent(state);
      if (cladeEv) state.pendingEvent = cladeEv;
    } else if (
      ["inquisitor", "lord_inquisitor", "inquisitor_representative"].includes(state.careerId) &&
      ["inquisitor", "lord_inquisitor", "inquisitor_representative"].includes(outcome.acceptCareerOffer || outcome.forceCareer || "") &&
      !state.pendingEvent &&
      typeof createOrdoSelectionEvent === "function"
    ) {
      const ordoEv = createOrdoSelectionEvent(state);
      if (ordoEv) state.pendingEvent = ordoEv;
    } else if (outcome.chainTimelineId && !state.pendingEvent && DATA && Array.isArray(DATA.TIMELINE)) {
      const tl = DATA.TIMELINE.find((item) => item && item.id === outcome.chainTimelineId);
      if (tl) {
        const chainCtx = makeReqContext(state);
        const isAuthorizedChain =
          !tl.filter ||
          checkReq(state, tl.filter, chainCtx) ||
          (Boolean(eventContext && eventContext.isTimelineDeployOffer) &&
            Boolean(tl.deployOffer && tl.deployOffer.eligibleReq) &&
            checkReq(state, tl.deployOffer.eligibleReq, chainCtx));
        if (isAuthorizedChain) {
          if (eventContext && eventContext.isTimelineDeployOffer) {
            state.lastTimelineDeployYear = state.year;
          }
          const chars = Array.isArray(tl.characters) ? tl.characters : [];
          let previouslyMetCharacters = null;
          if (chars.length > 0) {
            const seenSpots = Array.isArray(state.seenCharacterSpotlights)
              ? state.seenCharacterSpotlights
              : (state.seenCharacterSpotlights = []);
            const directMetList = Array.isArray(state.directMetCharacters) ? state.directMetCharacters : [];
            const metList = Array.isArray(state.metCharacters) ? state.metCharacters : [];
            const tags = Array.isArray(state.tags) ? state.tags : [];
            previouslyMetCharacters = chars.filter(
              (cid) => seenSpots.includes(cid) || directMetList.includes(cid) || metList.includes(cid) || tags.includes(`met_${cid}`)
            );
            for (const cid of chars) {
              if (!seenSpots.includes(cid)) seenSpots.push(cid);
            }
          }
          const resolvedText = typeof resolveEventText === "function" ? resolveEventText(tl, state, chainCtx) : tl.text;
          const hasLeadVariant = Boolean(
            Array.isArray(tl.leadVariants) &&
            tl.leadVariants.some(
              (lv) => lv && typeof lv.lead === "string" && lv.lead.trim() && (!lv.req || checkReq(state, lv.req, chainCtx))
            )
          );
          const chainedBase = Object.assign(
            { isTimeline: true, category: "역사 사건" },
            tl,
            { text: resolvedText, hasLeadVariant },
            previouslyMetCharacters ? { previouslyMetCharacters } : null
          );
          const bondResolved = resolveEventBonds(chainedBase, state);
          state.pendingEvent =
            typeof attachMemoryLead === "function"
              ? attachMemoryLead(bondResolved, state)
              : bondResolved;
        } else if (state.deployReturn && state.deployReturn.forTimelineId === outcome.chainTimelineId) {
          state.deployReturn = null;
        }
      }
    }
  }

  // Phase 1B: 투명 이력 카운터 기반 후천 특성 생애 마일스톤 각성 (보유 긍정 2개 미만 · 생애 최대 2회 상한)
  const MILESTONE_TRAIT_RULES = [
    { counter: "wsWins", threshold: 4, trait: "blade_master", prose: "수차례의 근접 사투 끝에 칼끝과 호흡이 하나로 맞물리며 '검성의 경지'에 이르렀다." },
    { counter: "bsWins", threshold: 4, trait: "deadeye_marksman", prose: "포화 속에서도 흔들리지 않는 조준 감각이 단련되어 '백발백중 명사수'의 경지에 올랐다." },
    { counter: "intWins", threshold: 4, trait: "tactician_eye", prose: "숱한 국면 분석과 전술 판단이 쌓여 판세를 꿰뚫는 '백전노장의 전술안'이 트였다." },
    {
      counter: "wpWins",
      threshold: 4,
      trait: "iron_nerves",
      overcome: "shell_shocked",
      prose: "공포와 워프의 압박을 거듭 버텨 낸 끝에 흔들리지 않는 '강철의 신경'을 단련했다.",
      overcomeProse: "공포와 워프의 압박을 거듭 버텨 낸 끝에 포탄 충격의 악몽마저 떨쳐 내고 흔들리지 않는 '강철의 신경'을 단련했다."
    },
    { counter: "felInfWins", threshold: 4, trait: "silver_tongue", prose: "냉혹한 교섭과 설득의 국면을 거듭 돌파하며 사람을 움직이는 '은빛 혀'를 얻었다." },
    { counter: "severeSurvivals", threshold: 3, trait: "battle_hardened", prose: "몇 번이나 사선 너머에서 살아 돌아온 육신과 정신이 '백전의 생존자'로 단단히 굳어졌다." }
  ];

  function checkMilestoneTraitAwakening(state) {
    if (!state || !state.alive || state.age < 18) return null;
    const positiveCount = getAcquiredTraits(state).filter((t) => t.kind === "positive").length;
    if (positiveCount >= 2 || (state.milestoneAwakenings || 0) >= 2) return null;
    const mc = state.milestoneCounters;
    if (!mc || typeof mc !== "object") return null;

    for (let i = 0; i < MILESTONE_TRAIT_RULES.length; i++) {
      const rule = MILESTONE_TRAIT_RULES[i];
      if ((mc[rule.counter] || 0) < rule.threshold) continue;
      if (state.tags.includes(rule.trait)) continue;
      if (isTraitImmune(state, rule.trait, getCareer)) continue;
      const traitMeta = ACQUIRED_TRAIT_EFFECTS[rule.trait];
      if (!traitMeta) continue;

      state.tags.push(rule.trait);
      recordTagAcquisition(state, rule.trait);
      state.milestoneAwakenings = (state.milestoneAwakenings || 0) + 1;

      const deltaParts = [`특성 획득: ${traitMeta.name} (${traitMeta.summary})`];
      let text = rule.prose;
      if (rule.overcome && state.tags.includes(rule.overcome)) {
        state.tags = state.tags.filter((t) => t !== rule.overcome);
        const negMeta = ACQUIRED_TRAIT_EFFECTS[rule.overcome];
        if (negMeta) {
          deltaParts.push(`특성 극복: ${negMeta.name}`);
          text = rule.overcomeProse || `${rule.prose} (${negMeta.name} 극복)`;
        }
      }
      addLog(state, text, "success", null, {
        badge: "특성 각성",
        deltaText: deltaParts.join(" · "),
        isHighlight: true
      });
      return rule.trait;
    }
    return null;
  }

  function resolvePendingChoice(state, choiceIndex) {
    if (!state.pendingEvent || !state.alive) return null;
    const ev = state.pendingEvent;
    const choice = ev.choices[choiceIndex];
    if (!choice) return null;
    if (choice.req && !checkReq(state, choice.req)) return null;

    if (ev.setGlobalFlag) {
      state.globalFlags[ev.setGlobalFlag] = true;
    }

    const prevWounds = state.wounds;
    let rollResult = null;
    let outcome = null;

    if (choice.check) {
      rollResult = rollD100(state, choice.check, ev);
      if (rollResult && rollResult.usedPreparedCheck) {
        state.preparedCheck = null;
      }
      if (rollResult && rollResult.usedMemoryHookId && typeof consumeMemoryHook === "function") {
        consumeMemoryHook(state, rollResult.usedMemoryHookId);
      }
      outcome = rollResult.success
        ? (rollResult.critSuccess && choice.critSuccess ? choice.critSuccess : choice.success)
        : (rollResult.critFail && choice.critFail ? choice.critFail : choice.fail);
    } else {
      outcome = choice.effect || choice.success;
    }

    state.lastRoll = rollResult;
    state.pendingEvent = null;

    const eventContext = {
      eventId: ev.id || null,
      eventTitle: ev.title || null,
      eventPremise: extractEventPremise(ev.text, ev.logPremise),
      choiceSummary: summarizeChoiceLabel(choice.label, choice.logSummary),
      isTimeline: Boolean(ev.isTimeline),
      isTimelineDeployOffer: Boolean(ev.isTimelineDeployOffer),
      isReckoningCataclysm: Boolean(ev.isReckoningCataclysm),
      isMajor: Boolean(
        ev.isTimeline ||
        ev.isTimelineDeployOffer ||
        ev.isHonorableEnding ||
        ev.isCrisisBrink ||
        ev.isReckoningEvent ||
        ev.isLeapLadderEvent ||
        ev.isCampaignEvent ||
        (typeof ev.category === "string" &&
          (ev.category.includes("인연") ||
            ev.category.includes("성년") ||
            ev.category.includes("갈무리") ||
            ev.category.includes("병상") ||
            ev.category.includes("임계") ||
            ev.category.includes("서약") ||
            ev.category.includes("각성") ||
            ev.category.includes("아크") ||
            ev.category.includes("조우"))) ||
        (outcome &&
          (outcome.chooseChapter ||
            outcome.acceptCareerOffer ||
            outcome.forceCareer ||
            outcome.instantDeath))
      )
    };

    const skipMajorNorm = Boolean(
      !outcome ||
      outcome.acceptCareerOffer ||
      outcome.chooseChapter ||
      ev.isCareerOffer ||
      ev.isHonorableEnding ||
      ev.isCrisisBrink ||
      ev.isReckoningEvent ||
      ev.isLeapLadderEvent ||
      ev.isCampaignEvent ||
      ev.isComingOfAge ||
      ev.id === "ev_inquisitor_ordo" ||
      (typeof ev.id === "string" &&
        (ev.id.startsWith("dyn_chapter_oath_") || ev.id.startsWith("dyn_assassin_clade_")))
    );
    const effectiveOutcome = skipMajorNorm
      ? outcome
      : normalizeEventOutcome(outcome, rollResult, "major");

    applyOutcome(state, effectiveOutcome, rollResult, "event", eventContext);
    if (ev.setGlobalFlag === "greatRiftOpened") {
      syncImperialNihilus(state);
    }

    if (state.alive) {
      if (ev.isReckoningCataclysm && state.reckoning && typeof state.reckoning === "object") {
        state.reckoning.survivedCataclysm = (state.reckoning.survivedCataclysm || 0) + 1;
      }
      if (state.deployReturn && state.deployReturn.forTimelineId === ev.id) {
        // v3.0 Phase 1: 1분기 순간이동 복귀 폐지 (전구 실파병 체류)
        state.deployReturn = null;
      }
      if (!state.milestoneCounters || typeof state.milestoneCounters !== "object") {
        state.milestoneCounters = { wsWins: 0, bsWins: 0, intWins: 0, wpWins: 0, felInfWins: 0, severeSurvivals: 0 };
      }
      if (rollResult && rollResult.success) {
        const sk = rollResult.statKey;
        if (sk === "WS") state.milestoneCounters.wsWins += 1;
        else if (sk === "BS") state.milestoneCounters.bsWins += 1;
        else if (sk === "Int") state.milestoneCounters.intWins += 1;
        else if (sk === "WP") state.milestoneCounters.wpWins += 1;
        else if (sk === "Fel" || sk === "Inf") state.milestoneCounters.felInfWins += 1;
      }
      if ((effectiveOutcome && (effectiveOutcome.wounds || 0) < 0 && state.wounds <= 35) || (prevWounds <= 35 && state.wounds > 0 && ev.isCrisisBrink)) {
        state.milestoneCounters.severeSurvivals += 1;
      }
      if (!state.pendingEvent) {
        checkMilestoneTraitAwakening(state);
      }
    }

    return {
      eventTitle: ev.title,
      choiceLabel: choice.label,
      rollResult,
      outcome: effectiveOutcome
    };
  }

  function generateDailyFlavor(state) {
    const world = getWorld(state.worldId);
    const career = getCareer(state.careerId);
    const focus = FOCUSES[state.focus];
    const logs = Array.isArray(state.logs) ? state.logs : [];
    const lastText = logs.length > 0 && logs[0] ? logs[0].text : "";
    const pickLeastUsed = (variants) => {
      const counts = new Map();
      for (let i = 0; i < logs.length; i++) {
        const t = logs[i] && logs[i].text;
        if (t) counts.set(t, (counts.get(t) || 0) + 1);
      }
      const start = Math.abs((state.year || 0) + (state.age || 0) + logs.length) % variants.length;
      let best = variants[start];
      let bestScore = Infinity;
      for (let i = 0; i < variants.length; i++) {
        const cand = variants[(start + i) % variants.length];
        const repeatPenalty = variants.length > 1 && cand === lastText ? 1000 : 0;
        const score = (counts.get(cand) || 0) + repeatPenalty;
        if (score < bestScore) {
          bestScore = score;
          best = cand;
        }
      }
      return best;
    };

    if (state.age < 14) {
      if (world.id === "krieg") {
        return pickLeastUsed([
          "크리그 지하 비타-움 보육 구획에서 속죄 교리 방송을 들으며 자랐다.",
          "배양 구획 교관의 점호 구호에 맞춰 제식 걸음과 방독면 착용 순서를 익혔다.",
          "회색 잿빛이 스미는 지하 훈련 통로에서 무언의 규율과 복종 수칙을 되뇌었다.",
          "동일 기수 훈련생들과 나란히 줄지어 배급 식사와 기초 체력 검사를 받았다.",
          "고정된 조명 아래서 황제께 바치는 속죄 서약문과 장비 번호 암기를 반복했다."
        ]);
      }
      if (world.id === "voidborn") {
        return pickLeastUsed([
          `${world.name}의 강철 격벽 아래서 황제 찬송가와 선내 생존 수칙을 익히며 자랐다.`,
          "낮은 엔진 진동이 울리는 선내 구획에서 격벽 봉쇄 신호와 비상 등불을 외웠다.",
          "순환 공기의 쇠 냄새 속에서 구획 원로들이 전하는 항해 수칙을 귀담아들었다.",
          "흔들리는 강철 복도를 오가며 야간 소등 교리와 기름등 점검 요령을 배웠다.",
          "어두운 현창 너머 성간 공간을 바라보며 선내 규율과 묵묵한 인내를 익혔다."
        ]);
      }
      return pickLeastUsed([
        `${world.name}의 하늘 아래서 황제 찬송가와 생존 수칙을 익히며 자랐다.`,
        `${world.name}의 거친 바람 속에서 하루를 버티는 요령과 기본 규율을 몸에 익혔다.`,
        `해 질 녘 울리는 황제 예배의 구호를 따라 부르며 ${world.name}의 일상에 적응했다.`,
        `${world.name}의 낯선 풍토와 계절 변화를 지켜보며 성인 편입을 위한 체력을 길렀다.`,
        "주변 어른들의 지시를 묵묵히 따르며 인류제국의 일원으로서 살아가는 법을 배웠다."
      ]);
    }
    if (
      state.tags.includes("daemon_prince") ||
      career.tree === "chaos" ||
      state.tags.includes("renegade_marine") ||
      state.tags.includes("chaos_lord")
    ) {
      return pickLeastUsed([
        "워프의 속삭임 속에서 세력을 키우며 암흑 신들의 뜻을 좇았다.",
        "금지된 제단의 기운을 가다듬으며 워밴드의 결속과 야심을 다졌다.",
        "균열 너머의 징조를 살피며 다음 약탈과 의식을 위한 때를 엿보았다."
      ]);
    }
    if (state.tags.includes("astartes")) {
      return pickLeastUsed([
        "챕터의 전투 교리와 무구 정비를 반복하며 끝없는 성전을 준비했다.",
        "전술 강론과 갑옷 축성을 되풀이하며 형제들과의 호흡을 날카롭게 다듬었다.",
        "장갑의 스크래치를 닦고 탄약을 점검하며 다음 강습 출격 명령을 기다렸다."
      ]);
    }
    if (state.tags.includes("custodes")) {
      return world.id === "terra"
        ? pickLeastUsed([
            "황궁의 금빛 회랑에서 철학과 무예를 연마하며 황금 옥좌를 수호했다.",
            "천년의 침묵 속에서 경계 순찰과 고전 논술을 오가며 사명을 지켰다.",
            "광택을 잃지 않는 창날을 점검하며 옥좌로 향하는 모든 기척을 살폈다."
          ])
        : pickLeastUsed([
            "실드 호스트의 원정 길에서 무예와 경계를 늦추지 않으며 황제의 뜻을 수호했다.",
            "멀리 떨어진 성역에서도 황금 옥좌의 법도를 품고 조용히 위협을 감시했다.",
            "함내 훈련장에서 단련을 거듭하며 황제가 맡긴 원정 임무에 대비했다."
          ]);
    }
    if (state.tags.includes("living_saint")) {
      return pickLeastUsed([
        "황제의 성광을 품고 절망에 빠진 제국 전선들을 순례하며 기적을 이어 갔다.",
        "쓰러진 신도들의 기도를 들으며 어두운 성역에 신앙의 불씨를 밝혔다.",
        "끝없는 전선의 한복판에서 묵묵히 황제의 이름을 부르며 희망을 전했다."
      ]);
    }
    const title = getCareerDisplayTitle(state, career);
    return pickLeastUsed([
      `[${title}] 복무 중 '${focus.name}'에 매진하며 한 해를 넘겼다.`,
      `[${title}]의 일과를 묵묵히 소화하며 '${focus.name}'에 힘을 쏟았다.`,
      `주어진 임무와 규율을 지키며 [${title}]로서 '${focus.name}'${josa(focus.name, "을/를")} 이어 갔다.`
    ]);
  }

  function applyChronicle(state, reqCtx, opts = null) {
    const ctx = reqCtx || makeReqContext(state);
    const minReqAge = opts && Number.isFinite(opts.minReqAge) ? opts.minReqAge : 0;
    const alignInfo = ctx.alignInfo || getAlignmentInfo(state);
    const counts = state.chronicleCounts && typeof state.chronicleCounts === "object"
      ? state.chronicleCounts
      : (state.chronicleCounts = {});
    const buckets = getChronicleBuckets(state, ctx);
    const pool = [];
    for (let b = 0; b < buckets.length; b++) {
      const arr = buckets[b];
      for (let i = 0; i < arr.length; i++) {
        const ch = arr[i];
        // Phase 1B: 연대기 기본 maxRepeats: 1 (반복 명시 항목만 2) + 성향 Tier 2+ 반대 alignBias 0% 하드 차단
        const maxRep = ch.once ? 1 : (Number.isFinite(ch.maxRepeats) ? ch.maxRepeats : (ch.allowRepeat ? 2 : 1));
        if ((counts[ch.id] || 0) >= maxRep) continue;
        if (isChronicleAlignBlocked(ch, alignInfo)) continue;
        if (minReqAge > 0 && !((ch.req && typeof ch.req.minAge === "number" ? ch.req.minAge : 0) >= minReqAge)) continue;
        if (checkReq(state, ch.req, ctx)) pool.push(ch);
      }
    }
    if (pool.length === 0) {
      if (state.age < 14 || (opts && opts.forceEmitFlavor)) {
        addLog(state, generateDailyFlavor(state), "normal", null, { badge: "일상 기록" });
        return { emitted: true, exhausted: true };
      }
      return { emitted: false, exhausted: true };
    }

    const recent = state.recentChronicles || [];
    const recentSet = new Set(recent);
    const shortLimit = Math.min(8, Math.max(1, pool.length - 1));
    const shortRecentSet = new Set(recent.slice(0, shortLimit));
    const curCareerObj = getCareer(state.careerId);
    const curTree = curCareerObj ? curCareerObj.tree : null;
    const rc = state.recentContext || {};
    const yearsSinceCareer = (state.year || 0) - (rc.careerChangedAtYear ?? -999);
    const isCareerMatch = (ch) => {
      const rq = ch.req;
      if (!rq) return false;
      if (Array.isArray(rq.anyCareers) && rq.anyCareers.includes(state.careerId)) return true;
      if (Array.isArray(rq.anyPastCareers) && rq.anyPastCareers.includes(state.careerId)) return true;
      if (curTree && Array.isArray(rq.anyTrees) && rq.anyTrees.includes(curTree)) return true;
      return false;
    };
    const fresh = [];
    const notRecentShort = [];
    const relevantUnseen = [];
    const lowRelUnseen = [];
    const unseenCareer = [];
    const seenFreshCareer = [];
    for (let i = 0; i < pool.length; i++) {
      const ch = pool[i];
      const isUnseen = !counts[ch.id];
      const isFresh = !recentSet.has(ch.id);
      if (isFresh) {
        fresh.push(ch);
        if (isUnseen) {
          if (isChronicleLowRelevance(ch, state, curTree)) {
            lowRelUnseen.push(ch);
          } else {
            relevantUnseen.push(ch);
          }
          if (isCareerMatch(ch)) unseenCareer.push(ch);
        } else if (yearsSinceCareer <= 1 && isCareerMatch(ch)) {
          seenFreshCareer.push(ch);
        }
      }
      if (!shortRecentSet.has(ch.id)) notRecentShort.push(ch);
    }
    // Phase 1B: unseenFresh 적합도 컷오프 — 고적합 미출력 풀 우선, 저우선 무연고 소문의 독점 방지
    const unseenPrimary = relevantUnseen.length > 0 ? relevantUnseen : lowRelUnseen;
    const candidates =
      unseenPrimary.length > 0
        ? (yearsSinceCareer <= 1 && unseenCareer.length === 0 && seenFreshCareer.length > 0
            ? [...unseenPrimary, ...seenFreshCareer]
            : unseenPrimary)
        : fresh.length > 0
        ? fresh
        : notRecentShort.length > 0
        ? notRecentShort
        : pool;

    // priority 가중치 + 생애 누적 반복 감쇠(Soft Decay) + 단기 서사 기억(Momentum)
    const weighted = candidates.map((ch) => ({
      item: ch,
      w: Math.max(0.001, computeChronicleWeight(ch, state, alignInfo, curTree))
    }));
    const picked = pickWeighted(weighted, "w").item;

    state.recentChronicles = [picked.id, ...recent].slice(0, 28);
    counts[picked.id] = (counts[picked.id] || 0) + 1;

    const eff = picked.effect || {};
    let appliedStats = null;
    if (eff.stats) {
      appliedStats = {};
      const entries = Object.entries(eff.stats);
      const hasNeg = entries.some(([, v]) => v < 0);
      const specSet = getSpecialtyStatSet(curCareerObj);
      for (const [k, delta] of entries) {
        if (state.stats[k] === undefined) continue;
        if (hasNeg || delta < 0) {
          const cappedDelta = delta > 0 ? Math.min(delta, 2) : delta;
          const actual = applyDiminishedStatGain(state, k, cappedDelta, "passive");
          if (actual !== 0) appliedStats[k] = actual;
        } else {
          const isSpec = specSet.has(k);
          const prob = isSpec ? (picked.priority === 3 ? 0.55 : 0.36) : 0.12;
          if (Math.random() < prob) {
            const cappedDelta = isSpec ? Math.min(delta, 2) : Math.min(delta, 1);
            const actual = applyDiminishedStatGain(state, k, cappedDelta, "passive");
            if (actual !== 0) appliedStats[k] = actual;
          }
        }
      }
    }
    let appliedChronWounds = eff.wounds || 0;
    if (eff.wounds) {
      appliedChronWounds = eff.wounds < 0 ? scaleWoundDamage(state, eff.wounds) : eff.wounds;
      const floor = appliedChronWounds < 0 ? Math.min(state.wounds, 5) : 0;
      state.wounds = clamp(state.wounds + appliedChronWounds, floor, state.maxWounds);
    }
    if (eff.faith) {
      const effChronFaith = eff.faith > 0 && state.faith >= 80 ? Math.max(1, Math.round(eff.faith * 0.5)) : eff.faith;
      state.faith = clamp(state.faith + effChronFaith, 0, 100);
    }
    let appliedChronCorr = eff.corruption || 0;
    if (eff.corruption) {
      if (eff.corruption > 0) {
        appliedChronCorr = scalePositiveCorruption(state, eff.corruption);
        if (appliedChronCorr > 0) {
          state.corruption = clamp(state.corruption + appliedChronCorr, 0, 99);
        }
      } else {
        state.corruption = clamp(state.corruption + eff.corruption, 0, 99);
      }
    }
    if (eff.align) {
      applyAlignDelta(state, eff.align);
    }
    const removedChronTags = [];
    const safeChronRemovedTags = [];
    if (eff.removeTags) {
      for (const t of eff.removeTags) {
        if (isPermanentScarTag(t)) continue;
        safeChronRemovedTags.push(t);
        const idx = state.tags.indexOf(t);
        if (idx !== -1) {
          state.tags.splice(idx, 1);
          if (ACQUIRED_TRAIT_EFFECTS[t]) removedChronTags.push(t);
        }
      }
    }

    const chronText = resolveBondText(picked.text, state);
    if (safeChronRemovedTags.length) {
      cleanupRemovedBonds(state, safeChronRemovedTags);
      syncActorsWithBonds(state, randInt);
    }

    const effForDelta = Object.assign(
      {},
      eff,
      appliedStats ? { stats: appliedStats } : null,
      eff.wounds ? { wounds: appliedChronWounds } : null,
      eff.corruption ? { corruption: appliedChronCorr } : null,
      { removeTags: removedChronTags }
    );
    const deltaText = formatDeltaText(effForDelta);
    const kind = (appliedChronWounds < 0) || appliedChronCorr > 0
      ? "chronicle-grim"
      : "chronicle";

    addLog(state, chronText, kind, null, {
      badge: picked.badge || "제국 일상",
      deltaText,
      chronicleId: picked.id
    });
    return { emitted: true, exhausted: false };
  }

  function hasUnseenFreshChronicle(state, reqCtx, minReqAge = 0) {
    const ctx = reqCtx || makeReqContext(state);
    const alignInfo = ctx.alignInfo || getAlignmentInfo(state);
    const counts = state.chronicleCounts && typeof state.chronicleCounts === "object" ? state.chronicleCounts : {};
    const recentSet = new Set(state.recentChronicles || []);
    const buckets = getChronicleBuckets(state, ctx);
    for (let b = 0; b < buckets.length; b++) {
      const arr = buckets[b];
      for (let i = 0; i < arr.length; i++) {
        const ch = arr[i];
        const maxRep = ch.once ? 1 : (Number.isFinite(ch.maxRepeats) ? ch.maxRepeats : (ch.allowRepeat ? 2 : 1));
        if ((counts[ch.id] || 0) >= maxRep) continue;
        if (isChronicleAlignBlocked(ch, alignInfo)) continue;
        if (minReqAge > 0 && !((ch.req && typeof ch.req.minAge === "number" ? ch.req.minAge : 0) >= minReqAge)) continue;
        if (!counts[ch.id] && !recentSet.has(ch.id) && checkReq(state, ch.req, ctx)) {
          return true;
        }
      }
    }
    return false;
  }

  function buildQuietMontageText(state, yearsElapsed = 1, extraDeps = null) {
    return synthesizeQuietMontageText(
      state,
      yearsElapsed,
      Object.assign(
        {
          getWorld,
          getCareer,
          getCareerDisplayTitle
        },
        extraDeps || null
      )
    );
  }

  function emitSynthesizedChronicle(state) {
    const synth = synthesizeContextualChronicle(state, {
      getWorld,
      getCareer,
      getCareerDisplayTitle
    });
    if (synth && synth.exhausted) {
      return { emitted: false, synthesized: false, exhausted: true };
    }
    addLog(state, synth.text, synth.kind || "chronicle", null, {
      badge: synth.badge || "복무 일지"
    });
    return { emitted: true, synthesized: true, skeletonId: synth.skeletonId };
  }

  return {
    applyOutcome,
    resolvePendingChoice,
    applyChronicle,
    hasUnseenFreshChronicle,
    checkMilestoneTraitAwakening,
    buildQuietMontageText,
    emitSynthesizedChronicle,
    generateDailyFlavor
  };
}
