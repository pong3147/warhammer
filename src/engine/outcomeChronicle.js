// 사건 결과 적용(applyOutcome) · 선택지 해소(resolvePendingChoice) · 일상 연대기(applyChronicle) 모듈
// 무순환 DAG 분리 (Stage 27 C-1 — createEngine.js 1,500줄 미만 유지)
import {
  FOCUSES,
  clamp,
  getAlignmentInfo,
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
    if (outcome.addTags) {
      if (!Array.isArray(state.directMetCharacters)) state.directMetCharacters = [];
      for (const t of outcome.addTags) {
        if (typeof t === "string" && t.startsWith("met_")) {
          const cid = t.slice(4);
          if (cid) {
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
      outcome.chooseChapter ||
      outcome.acceptCareerOffer ||
      outcome.forceCareer ||
      resolvedInstantDeath
    );
    addLog(state, logText, logKind, rollInfo, {
      badge,
      deltaText,
      eventId: eventContext && eventContext.eventId ? eventContext.eventId : null,
      eventTitle: eventContext && eventContext.eventTitle ? eventContext.eventTitle : null,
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
      choiceSummary: summarizeChoiceLabel(choice.label),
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
            ev.category.includes("임계"))) ||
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
    if (state.tags.includes("astartes")) {
      return "챕터의 전투 교리와 무구 정비를 반복하며 끝없는 성전을 준비했다.";
    }
    if (state.tags.includes("custodes")) {
      return "황궁의 금빛 회랑에서 철학과 무예를 연마하며 황금 옥좌를 수호했다.";
    }
    if (state.tags.includes("living_saint")) {
      return "황제의 성광을 품고 절망에 빠진 제국 전선들을 순례하며 기적을 이어 갔다.";
    }
    return `[${getCareerDisplayTitle(state, career)}] 복무 중 '${focus.name}'에 매진하며 한 해를 넘겼다.`;
  }

  function applyChronicle(state, reqCtx) {
    const ctx = reqCtx || makeReqContext(state);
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

  return {
    applyOutcome,
    resolvePendingChoice,
    applyChronicle,
    generateDailyFlavor
  };
}
