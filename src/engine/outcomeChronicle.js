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
  getSpecialtyStatSet,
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
  markCareerChanged,
  markWorldMoved,
  recordTagAcquisition,
  resolveBondText,
  summarizeChoiceLabel,
  syncBondsBeforeOutcomeText
} from "./narrativeMemory.js";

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
  } = deps;

  function applyOutcome(state, outcome, rollInfo = null, statSource = "event", eventContext = null) {
    if (!outcome) return;

    if (outcome.chooseChapter) {
      const chap = getChapter(outcome.chooseChapter);
      if (chap) {
        state.chapterId = chap.id;
        state.chapterName = chap.name;
      }
    }

    let appliedOutcomeStats = null;
    if (outcome.stats) {
      appliedOutcomeStats = {};
      for (const [k, delta] of Object.entries(outcome.stats)) {
        if (state.stats[k] !== undefined) {
          const actual = applyDiminishedStatGain(state, k, delta, statSource);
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
      state.wounds = clamp(state.wounds + appliedOutcomeWounds, 0, state.maxWounds);
    }
    if (outcome.faith) {
      state.faith = clamp(state.faith + outcome.faith, 0, 100);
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
      for (const t of outcome.addTags) {
        if (typeof t === "string" && t.startsWith("met_")) {
          const cid = t.slice(4);
          if (cid) {
            addedDirectMet = true;
            if (!state.directMetCharacters.includes(cid)) state.directMetCharacters.push(cid);
            if (!state.metCharacters.includes(cid)) state.metCharacters.push(cid);
          }
          continue;
        }
        if (isTraitImmune(state, t, getCareer)) continue;
        if (!state.tags.includes(t)) {
          state.tags.push(t);
          recordTagAcquisition(state, t);
          if (ACQUIRED_TRAIT_EFFECTS[t]) addedTagsForDelta.push(t);
          if (
            typeof t === "string" &&
            (t.startsWith("ordo_") ||
              t.startsWith("chapter_") ||
              t.startsWith("clade_") ||
              t.startsWith("mark_") ||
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
        }
      }
    }
    const removedTagsForDelta = [];
    if (outcome.removeTags) {
      for (const t of outcome.removeTags) {
        const idx = state.tags.indexOf(t);
        if (idx !== -1) {
          state.tags.splice(idx, 1);
          if (ACQUIRED_TRAIT_EFFECTS[t]) removedTagsForDelta.push(t);
        }
      }
    }
    if ((outcome.addTags && outcome.addTags.length) || (outcome.removeTags && outcome.removeTags.length)) {
      syncBondsBeforeOutcomeText(state, outcome.addTags, outcome.removeTags, DATA && DATA.NAMES, randInt);
    }
    if (outcome.moveWorld) {
      const nextWorld = getWorld(outcome.moveWorld);
      state.worldId = nextWorld.id;
      if (!state.visitedWorlds.includes(nextWorld.id)) state.visitedWorlds.push(nextWorld.id);
      if (nextWorld.segmentum !== "random") state.segmentum = nextWorld.segmentum;
      syncImperialNihilus(state);
      markWorldMoved(state);
    }
    if (outcome.warpYearShift && Number.isInteger(outcome.warpYearShift)) {
      state.year += outcome.warpYearShift;
      syncImperialNihilus(state);
    }
    if (outcome.declineCareerOffer) {
      state.declinedCareers = state.declinedCareers || {};
      state.declinedCareers[outcome.declineCareerOffer] = state.year;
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
        applySupersedeTags(state, targetCareer);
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
        if (grantNobleCommission && !state.tags.includes("noble_commission")) {
          state.tags.push("noble_commission");
          recordTagAcquisition(state, "noble_commission");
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
        applySupersedeTags(state, targetCareer);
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
      resolvedInstantDeath
    );
    state.consecutiveDailyQuarters = 0;
    state.quietCompressedCount = 0;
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
    }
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

    let rollResult = null;
    let outcome = null;

    if (choice.check) {
      rollResult = rollD100(state, choice.check);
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
      isMajor: Boolean(
        ev.isTimeline ||
        ev.isHonorableEnding ||
        ev.isCrisisBrink ||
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

    applyOutcome(state, outcome, rollResult, "event", eventContext);
    if (ev.setGlobalFlag === "greatRiftOpened") {
      syncImperialNihilus(state);
    }

    return {
      eventTitle: ev.title,
      choiceLabel: choice.label,
      rollResult,
      outcome
    };
  }

  function generateDailyFlavor(state) {
    const world = getWorld(state.worldId);
    const career = getCareer(state.careerId);
    const focus = FOCUSES[state.focus];

    if (state.age < 12) {
      if (world.id === "krieg") {
        return "크리그 지하 비타-움 보육 구획에서 속죄 교리 방송을 들으며 자랐다.";
      }
      if (world.id === "voidborn") {
        return `${world.name}의 강철 격벽 아래서 황제 찬송가와 선내 생존 수칙을 익히며 자랐다.`;
      }
      return `${world.name}의 하늘 아래서 황제 찬송가와 생존 수칙을 익히며 자랐다.`;
    }
    if (
      state.tags.includes("daemon_prince") ||
      career.tree === "chaos" ||
      state.tags.includes("renegade_marine") ||
      state.tags.includes("chaos_lord")
    ) {
      return "워프의 속삭임 속에서 세력을 키우며 암흑 신들의 뜻을 좇았다.";
    }
    if (state.tags.includes("astartes")) {
      return "챕터의 전투 교리와 무구 정비를 반복하며 끝없는 성전을 준비했다.";
    }
    if (state.tags.includes("custodes")) {
      return world.id === "terra"
        ? "황궁의 금빛 회랑에서 철학과 무예를 연마하며 황금 옥좌를 수호했다."
        : "실드 호스트의 원정 길에서 무예와 경계를 늦추지 않으며 황제의 뜻을 수호했다.";
    }
    if (state.tags.includes("living_saint")) {
      return "황제의 성광을 품고 절망에 빠진 제국 전선들을 순례하며 기적을 이어 갔다.";
    }
    return `[${getCareerDisplayTitle(state, career)}] 복무 중 '${focus.name}'에 매진하며 한 해를 넘겼다.`;
  }

  function applyChronicle(state, reqCtx, opts = null) {
    const ctx = reqCtx || makeReqContext(state);
    const minReqAge = opts && Number.isFinite(opts.minReqAge) ? opts.minReqAge : 0;
    const counts = state.chronicleCounts && typeof state.chronicleCounts === "object"
      ? state.chronicleCounts
      : (state.chronicleCounts = {});
    const buckets = getChronicleBuckets(state);
    const pool = [];
    for (let b = 0; b < buckets.length; b++) {
      const arr = buckets[b];
      for (let i = 0; i < arr.length; i++) {
        const ch = arr[i];
        if (ch.once && (counts[ch.id] || 0) >= 1) continue;
        if (minReqAge > 0 && !((ch.req && typeof ch.req.minAge === "number" ? ch.req.minAge : 0) >= minReqAge)) continue;
        if (checkReq(state, ch.req, ctx)) pool.push(ch);
      }
    }
    if (pool.length === 0) {
      addLog(state, generateDailyFlavor(state), "normal", null, { badge: "일상 기록" });
      return;
    }

    const recent = state.recentChronicles || [];
    const recentSet = new Set(recent);
    const shortLimit = Math.min(8, Math.max(1, pool.length - 1));
    const shortRecentSet = new Set(recent.slice(0, shortLimit));
    const curCareerObj = getCareer(state.careerId);
    const rc = state.recentContext || {};
    const yearsSinceCareer = (state.year || 0) - (rc.careerChangedAtYear ?? -999);
    const isCareerMatch = (ch) => {
      const rq = ch.req;
      if (!rq) return false;
      if (Array.isArray(rq.anyCareers) && rq.anyCareers.includes(state.careerId)) return true;
      if (Array.isArray(rq.anyPastCareers) && rq.anyPastCareers.includes(state.careerId)) return true;
      if (curCareerObj && Array.isArray(rq.anyTrees) && rq.anyTrees.includes(curCareerObj.tree)) return true;
      return false;
    };
    const fresh = [];
    const notRecentShort = [];
    const unseenFresh = [];
    const unseenCareer = [];
    const seenFreshCareer = [];
    for (let i = 0; i < pool.length; i++) {
      const ch = pool[i];
      const isUnseen = !counts[ch.id];
      const isFresh = !recentSet.has(ch.id);
      if (isFresh) {
        fresh.push(ch);
        if (isUnseen) {
          unseenFresh.push(ch);
          if (isCareerMatch(ch)) unseenCareer.push(ch);
        } else if (yearsSinceCareer <= 1 && isCareerMatch(ch)) {
          seenFreshCareer.push(ch);
        }
      }
      if (!shortRecentSet.has(ch.id)) notRecentShort.push(ch);
    }
    const candidates =
      unseenFresh.length > 0
        ? (yearsSinceCareer <= 1 && unseenCareer.length === 0 && seenFreshCareer.length > 0
            ? [...unseenFresh, ...seenFreshCareer]
            : unseenFresh)
        : fresh.length > 0
        ? fresh
        : notRecentShort.length > 0
        ? notRecentShort
        : pool;

    // priority 가중치 + 생애 누적 반복 감쇠(Soft Decay) + 단기 서사 기억(Momentum)
    const alignInfo = getAlignmentInfo(state);
    const weighted = candidates.map((ch) => ({
      item: ch,
      w: computeChronicleWeight(ch, state, alignInfo, curCareerObj ? curCareerObj.tree : null)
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
          const prob = isSpec ? (picked.priority === 3 ? 0.60 : 0.42) : 0.16;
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
      state.faith = clamp(state.faith + eff.faith, 0, 100);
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
    if (eff.removeTags) {
      for (const t of eff.removeTags) {
        const idx = state.tags.indexOf(t);
        if (idx !== -1) {
          state.tags.splice(idx, 1);
          if (ACQUIRED_TRAIT_EFFECTS[t]) removedChronTags.push(t);
        }
      }
    }

    const chronText = resolveBondText(picked.text, state);
    if (eff.removeTags && eff.removeTags.length) {
      cleanupRemovedBonds(state, eff.removeTags);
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
  }

  function hasUnseenFreshChronicle(state, reqCtx, minReqAge = 0) {
    const ctx = reqCtx || makeReqContext(state);
    const counts = state.chronicleCounts && typeof state.chronicleCounts === "object" ? state.chronicleCounts : {};
    const recentSet = new Set(state.recentChronicles || []);
    const buckets = getChronicleBuckets(state);
    for (let b = 0; b < buckets.length; b++) {
      const arr = buckets[b];
      for (let i = 0; i < arr.length; i++) {
        const ch = arr[i];
        if (ch.once && (counts[ch.id] || 0) >= 1) continue;
        if (minReqAge > 0 && !((ch.req && typeof ch.req.minAge === "number" ? ch.req.minAge : 0) >= minReqAge)) continue;
        if (!counts[ch.id] && !recentSet.has(ch.id) && checkReq(state, ch.req, ctx)) {
          return true;
        }
      }
    }
    return false;
  }

  function buildQuietMontageText(state, yearsElapsed = 1) {
    const world = getWorld(state.worldId);
    const career = getCareer(state.careerId);
    const focus = FOCUSES[state.focus] || FOCUSES.survival;
    const title = getCareerDisplayTitle(state, career);
    const spanPrefix = yearsElapsed > 1 ? `${yearsElapsed}년의 세월 동안 ` : "큰 사건 없이 지나간 기간 동안 ";
    const fName = focus.name;
    const fObj = `'${fName}'${josa(fName, "을/를")}`;
    const vIdx = (state.year + (Array.isArray(state.logs) ? state.logs.length : 0)) % 3;
    const worldTags = Array.isArray(world.tags) ? world.tags : [];

    // 1. 카오스 / 배신자 아스타르테스 / 데몬 프린스 최우선 (astartes/dreadnought 태그 보유 시 충성파 오발동 차단)
    const isChaosMontage =
      state.tags.includes("daemon_prince") ||
      career.tree === "chaos" ||
      state.tags.includes("renegade_marine") ||
      state.tags.includes("chaos_lord") ||
      state.tags.includes("heretic") ||
      state.tags.includes("chaos_aligned");
    if (isChaosMontage) {
      const chaosPlace = world.id === "voidborn" ? "공허와 워프 변경" : `${world.name} 일대`;
      const chaosFocus = focus.id === "faith" ? "암흑 신의 교리" : fName;
      const chaosFocusObj = `'${chaosFocus}'${josa(chaosFocus, "을/를")}`;
      const variants = [
        `${spanPrefix}${chaosPlace}의 암흑 속에서 [${title}]의 세력을 다지며 '${chaosFocus}'에 몰두했다.`,
        `${spanPrefix}워프의 속삭임을 가다듬으며 [${title}]의 영향력을 키우고 ${chaosFocusObj} 추구했다.`,
        `${spanPrefix}그림자 속 음모와 약탈을 이어 가며 [${title}]의 입지와 '${chaosFocus}'에 집중했다.`
      ];
      return variants[vIdx];
    }

    // 2. 만 14~18세 스콜라 생도 / 귀족 가문 수습생 ([제국의 유년기] 직무/경력 오출력 방지)
    if (career.id === "child") {
      if (state.tags.includes("schola")) {
        const variants = [
          `${spanPrefix}스콜라 프로제니움 수도원 기숙사에서 엄격한 교리와 '${fName}'에 매진했다.`,
          `${spanPrefix}교관들의 감독 아래 학업과 군사 기초, ${fObj} 묵묵히 익혀 나갔다.`,
          `${spanPrefix}스콜라 프로제니움의 종소리에 맞춰 수련을 거듭하며 '${fName}'에 힘썼다.`
        ];
        return variants[vIdx];
      }
      if (state.tags.includes("noble") || state.tags.includes("rogue_trader_blood")) {
        const variants = [
          `${spanPrefix}가문의 저택과 첨탑에서 후계자 예법과 '${fName}'에 매진했다.`,
          `${spanPrefix}가문 원로들의 지도 아래 정무 수습과 ${fObj} 차근히 익혔다.`,
          `${spanPrefix}귀족 가문의 수습 기간을 보내며 식견을 넓히고 '${fName}'에 집중했다.`
        ];
        return variants[vIdx];
      }
      const variants = [
        `${spanPrefix}${world.id === "voidborn" ? "성간 함내 구획" : world.name}에서 성년 편입을 앞두고 '${fName}'에 힘썼다.`,
        `${spanPrefix}성인의 문턱을 넘기 위한 준비와 ${fObj} 묵묵히 이어 갔다.`,
        `${spanPrefix}다가올 직무 배치를 기다리며 몸과 마음을 단련하고 '${fName}'에 매진했다.`
      ];
      return variants[vIdx];
    }

    // 3. 충성파 드레드노트 (챕터 테크마린 정본 표기)
    if (state.tags.includes("dreadnought")) {
      const variants = [
        `${spanPrefix}챕터 성소의 동면과 출정을 반복하며 [${title}]의 임무를 이어 갔다.`,
        `${spanPrefix}석관의 냉기 속에서 고대의 기억을 되새기며 [${title}]의 경계를 지켰다.`,
        `${spanPrefix}챕터 테크마린의 축성을 받으며 [${title}]의 다음 출정을 대비했다.`
      ];
      return variants[vIdx];
    }

    // 4. 충성파 아스타르테스 / 그레이 나이트 (보이드본 지명 결합 정합)
    if (state.tags.includes("astartes") || state.tags.includes("grey_knight")) {
      const marinePlace = world.id === "voidborn" ? "성간 항로와 변방 성역" : `${world.name} 성역`;
      const variants = [
        `${spanPrefix}${marinePlace}을 오가며 [${title}]의 전투 교리와 '${fName}'에 매진했다.`,
        `${spanPrefix}무구 정비와 전술 훈련을 거듭하며 [${title}]의 임무와 ${fObj} 이어 갔다.`,
        `${spanPrefix}끝없는 순찰과 경계 임무 속에서 [${title}]의 규율과 '${fName}'에 집중했다.`
      ];
      return variants[vIdx];
    }

    // 5. 아뎁투스 쿠스토데스 (테라 황궁 vs 외지 실드 호스트 원정 분기)
    if (state.tags.includes("custodes")) {
      const custFocus = focus.id === "forbidden" ? "금지된 위협 감시" : fName;
      const custFocusObj = `'${custFocus}'${josa(custFocus, "을/를")}`;
      if (world.id === "terra") {
        const variants = [
          `${spanPrefix}황금 옥좌의 경계와 [${title}]의 소임을 묵묵히 이어 가며 '${custFocus}'에 힘썼다.`,
          `${spanPrefix}황궁의 회랑을 순찰하며 [${title}]의 무예와 ${custFocusObj} 이어 갔다.`,
          `${spanPrefix}불침번의 침묵 속에서 [${title}]의 사명을 다지며 '${custFocus}'에 매진했다.`
        ];
        return variants[vIdx];
      }
      const expPlace = world.id === "voidborn" ? "성간 항로" : world.name;
      const variants = [
        `${spanPrefix}${expPlace}의 실드 호스트 원정에서 [${title}]의 경계와 '${custFocus}'에 힘썼다.`,
        `${spanPrefix}${expPlace} 성역을 감시하며 [${title}]의 임무와 ${custFocusObj} 이어 갔다.`,
        `${spanPrefix}황제의 특명을 품은 채 ${expPlace}에서 [${title}]의 소임과 '${custFocus}'에 매진했다.`
      ];
      return variants[vIdx];
    }

    // 6. 살아 있는 성인
    if (state.tags.includes("living_saint")) {
      const saintFocus = focus.id === "forbidden" ? "신앙의 성광 수호" : fName;
      const variants = [
        `${spanPrefix}제국의 어두운 전선들을 순례하며 [${title}]의 기적과 기도를 이어 갔다.`,
        `${spanPrefix}황제의 성광을 품은 채 [${title}]의 발걸음으로 절망한 성역을 보듬었다.`,
        `${spanPrefix}끝없는 전선 순례 속에서 [${title}]의 소명과 '${saintFocus}'에 헌신했다.`
      ];
      return variants[vIdx];
    }

    // 7. 오피시오 아사시노룸 (정지장 동면 / 비밀 훈령)
    if (career.tree === "officio_assassinorum") {
      const variants = [
        `${spanPrefix}비밀 사원의 정지장 동면과 작전 대기를 오가며 [${title}]의 훈령을 따랐다.`,
        `${spanPrefix}기록에 남지 않는 암살청 훈련 속에서 [${title}]의 기량과 ${fObj} 갈고닦았다.`,
        `${spanPrefix}다음 표적 지령이 내려올 때까지 그림자 속에서 [${title}]의 임무와 '${fName}'에 집중했다.`
      ];
      return variants[vIdx];
    }

    // 8. 아뎁투스 메카니쿠스 (포지 성소 / 기계령 의례)
    if (career.tree === "mechanicus") {
      const mechPlace = world.id === "voidborn" ? "함대 기관 성소" : `${world.name} 포지 성소`;
      const variants = [
        `${spanPrefix}${mechPlace}에서 기계령 의례와 [${title}]의 연산, '${fName}'에 매진했다.`,
        `${spanPrefix}데이터 사원과 작업장을 오가며 [${title}]의 소임과 ${fObj} 묵묵히 이어 갔다.`,
        `${spanPrefix}옴니시아의 규율 아래 [${title}]의 연구를 지속하며 '${fName}'에 집중했다.`
      ];
      return variants[vIdx];
    }

    // 9. 크리그 출신 및 크리그 주둔 (외지 파견 크리그 병사 및 크리그 행성 체류 모두 속죄·참호 톤 유지)
    if (state.homeWorldId === "krieg" || world.id === "krieg") {
      const kriegPlace =
        world.id === "krieg"
          ? "크리그의 참호와 지하 구획에서"
          : world.id === "voidborn"
          ? "수송선 병영과 격벽 구획에서"
          : `${world.name} 전선의 참호와 막사에서`;
      const variants = [
        `${spanPrefix}${kriegPlace} [${title}]의 규율과 ${fObj} 묵묵히 수행했다.`,
        `${spanPrefix}재와 방독면의 일과 속에서 [${title}]의 소모전 교리와 '${fName}'에 매진했다.`,
        `${spanPrefix}속죄의 대열을 지키며 [${title}]의 복무와 ${fObj} 흔들림 없이 이어 갔다.`
      ];
      return variants[vIdx];
    }

    // 10. 보이드본 / 성간 함대 체류
    if (world.id === "voidborn") {
      const variants = [
        `${spanPrefix}성간 항로 위의 강철 격벽 아래서 [${title}]의 직무와 ${fObj} 이어 갔다.`,
        `${spanPrefix}함내 순환 공기와 엔진 진동 속에서 [${title}]의 당직과 '${fName}'에 힘썼다.`,
        `${spanPrefix}공허의 어둠을 항해하며 [${title}]의 임무를 수행하고 ${fObj} 이어 갔다.`
      ];
      return variants[vIdx];
    }

    // 11. 일반 행성 체류 (데스/야만 행성 및 Tier 5+ 고위직 어조 분기)
    const isHarshWorld = worldTags.includes("death") || worldTags.includes("feral");
    const dailyTone = isHarshWorld ? "거친 환경 속에서" : "분주한 일상 속에서";
    const thirdLine =
      (career.tier || 1) >= 5
        ? `${spanPrefix}${world.name}에서 [${title}]의 무거운 책무를 다하며 '${fName}'에 매진했다.`
        : `${spanPrefix}${world.name}에 머물며 [${title}]의 임무를 이어 가고 '${fName}'에 매진했다.`;
    const variants = [
      `${spanPrefix}${world.name}에서 [${title}]의 직무를 수행하며 '${fName}'에 힘썼다.`,
      `${spanPrefix}${world.name}의 ${dailyTone} [${title}]의 소임과 ${fObj} 묵묵히 이어 갔다.`,
      thirdLine
    ];
    return variants[vIdx];
  }

  return {
    applyOutcome,
    resolvePendingChoice,
    applyChronicle,
    hasUnseenFreshChronicle,
    buildQuietMontageText,
    generateDailyFlavor
  };
}
