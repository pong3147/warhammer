// 제국 중대 특수 행동 (리주버냇 · 기계교 의체 · 정화 고행 · 블랙 쉽 자진 출두 · 성간 이동 · 명예 마감) 모듈
// Phase 1B: 4년 스탯 자판기(career_action) 폐지 -> 21세력 직군 고유 교리(statCaps.js) + 특화 초점 시너지로 통합
import {
  clamp,
  josa,
  normalizeAlignment
} from "./formatters.js";
import { markWorldMoved } from "./narrativeMemory.js";
import { onWorldMovedActors } from "./narrativeDirector.js";
import { getPermanentScars } from "./statCaps.js";

export function createCareerActionsModule(deps) {
  const {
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
    canUseFactionDuty,
    createFactionDutyEvent,
    canUseLeapLadder,
    createLeapLadderEntryEvent
  } = deps;

  function canUseRejuvenat(state) {
    if (state.tags.includes("astartes") || state.tags.includes("custodes") || state.tags.includes("daemon_prince") || state.tags.includes("living_saint")) {
      return { ok: false, reason: "초인·불멸·성광 개조 신체는 일반 리주버냇 시술이 불필요하다." };
    }
    if (state.rejuvenatCount >= 3) return { ok: false, reason: "세포 한계에 도달해 더 이상 리주버냇 시술을 받을 수 없다." };
    if (state.age < 50) return { ok: false, reason: "50세 이후부터 수명 연장 시술이 가능하다." };
    const career = getCareer(state.careerId);
    const hasStatus =
      career.tier >= 3 ||
      (state.tags.includes("noble") && !state.tags.includes("disowned_noble")) ||
      state.stats.Inf >= 58;
    if (!hasStatus || state.stats.Inf < 50) {
      return { ok: false, reason: "리주버냇은 고위 계급(Tier 3+)·귀족 및 권위 50+ 이상의 막대한 재력이 필요하다." };
    }
    if (state.age - state.lastRejuvenatAge < 15) {
      return { ok: false, reason: "이전 시술로부터 15년이 지나야 재시술할 수 있다." };
    }
    return { ok: true, infCost: 10 };
  }

  function canUseAugmetics(state) {
    if (state.tags.includes("daemon_prince") || state.tags.includes("living_saint")) {
      return { ok: false, reason: "불멸의 초월 육신에는 일반 기계 의체 개조가 무의미하다." };
    }
    if (state.augmeticsCount >= 3) return { ok: false, reason: "이미 3단계 생체 의체 개조를 완료했다." };
    const career = getCareer(state.careerId);
    const world = getWorld(state.worldId);
    const isMech = career.tree === "mechanicus" || state.tags.includes("mechanicus");

    if (isMech) {
      if (state.age < 16) return { ok: false, reason: "기계교 정식 의체 개조는 16세 이상부터 가능하다." };
      if (state.age - (state.lastAugmeticsAge || -99) < 8) return { ok: false, reason: "의체 적응을 위해 8년 간격이 필요하다." };
      return { ok: true, infCost: 0, isMech: true };
    }

    // 비기계교는 엄격한 성년·계급·경제력·환경 제한
    if (state.age < 18) return { ok: false, reason: "비기계교 민간·군인의 의체 개조는 성년(18세+)부터 가능하다." };
    if ((state.worldId === "krieg" || world.tags.includes("feral")) && career.tier < 3) {
      return { ok: false, reason: "크리그 일반 병사 및 변방 야만 행성 주민에게는 고가 기계교 의체 시술이 허락되지 않는다." };
    }
    if (state.age - (state.lastAugmeticsAge || -99) < 10) {
      return { ok: false, reason: "이전 의체 시술 후 10년이 지나야 추가 개조할 수 있다." };
    }
    const isHighRank = career.tier >= 3 && state.stats.Inf >= 42;
    const isRichNoble = state.tags.includes("noble") && !state.tags.includes("disowned_noble") && state.stats.Inf >= 55;
    const isInjuredVet = career.tier >= 2 && state.wounds <= 68 && state.stats.Inf >= 38;
    if (!isHighRank && !isRichNoble && !isInjuredVet) {
      return { ok: false, reason: "기계교 소속이 아니라면 고위 계급(Tier 3+, 권위 42+), 부유한 귀족(권위 55+), 또는 부상 재활 여건이 필요하다." };
    }
    return { ok: true, infCost: 6, isMech: false };
  }

  function canUsePenance(state) {
    if (state.age < 14) return { ok: false, reason: "14세 이상부터 성당 정화 고행을 수행할 수 있다." };
    const hasCurableTrauma =
      state.tags.includes("shell_shocked") || state.tags.includes("warp_scarred");
    if (state.corruption <= 0 && !hasCurableTrauma) {
      return { ok: false, reason: "현재 영혼에 오염 흔적이나 정화할 정신적 상흔이 없다." };
    }
    if (state.tags.includes("heretic")) return { ok: false, reason: "이미 이단자로 낙인찍혀 제국 성당에 출입할 수 없다." };
    const world = getWorld(state.worldId);
    if (world.tags.includes("feral")) return { ok: false, reason: "야만 행성에는 정식 국교 성당이 없다." };
    if (state.year - (state.lastPenanceYear || -999) < 3) return { ok: false, reason: "고행 후 3년이 지나야 다시 참회 의식을 올릴 수 있다." };
    return { ok: true };
  }

  // Phase 1B: 미인가 사이커가 원할 때 직접 블랙 쉽 연행 -> 테라 영혼 결속 서사를 개시할 수 있는 중대 결단
  function canUseBlackShipSurrender(state) {
    if (!state || !state.alive || state.pendingEvent) return { ok: false, reason: "현재 수행할 수 없다." };
    const tags = Array.isArray(state.tags) ? state.tags : [];
    if (!tags.includes("psyker")) return { ok: false, reason: "사이커 자질 보유자만 해당된다." };
    if (tags.includes("sanctioned_psyker") || tags.includes("psyker_primaris") || tags.includes("navigator") || tags.includes("assassin")) {
      return { ok: false, reason: "현재 신분·혈통에서는 블랙 쉽 영혼 결속 절차가 적용되지 않는다." };
    }
    const curCareer = getCareer(state.careerId);
    if (curCareer && (curCareer.tier >= 4 || curCareer.isTranshuman || curCareer.tree === "psyker" || curCareer.tree === "chaos")) {
      return { ok: false, reason: "현재 신분에서는 블랙 쉽 자진 출두가 적용되지 않는다." };
    }
    if (Array.isArray(state.careerHistory) && state.careerHistory.includes("sanctioned_psyker")) {
      return { ok: false, reason: "이미 생션드 사이커 이력을 거쳤다." };
    }
    const retryMap = state.careerRetryAfter || {};
    if (Number.isFinite(retryMap.sanctioned_psyker) && state.year < retryMap.sanctioned_psyker) {
      return { ok: false, reason: `재심사 대기 중이다 (${retryMap.sanctioned_psyker - state.year}년 후 가능).` };
    }
    const sanctionedCareer = getCareer("sanctioned_psyker");
    if (!sanctionedCareer || !checkReq(state, sanctionedCareer.req)) {
      return { ok: false, reason: "아직 테라 영혼 결속 의식에 응할 최소 자격(16세+ · 의지 44+ · 오염 35 이하)을 갖추지 못했다." };
    }
    return { ok: true };
  }

  // Phase 1B: 4년 스탯 자판기 폐지 (호환성 유지용 null 반환; Phase 2 능동 직군 임무는 faction_duty로 분리)
  function getCareerAction() {
    return null;
  }

  function performAction(state, actionId, param) {
    if (!state.alive || state.pendingEvent) return { ok: false, msg: "현재 진행 중인 사건을 먼저 해결해야 한다." };

    if (actionId === "faction_duty") {
      const chk = typeof canUseFactionDuty === "function" ? canUseFactionDuty(state) : { ok: false, reason: "직군 임무 시스템이 준비되지 않았다." };
      if (!chk.ok) return { ok: false, msg: chk.reason };
      const dutyEv = typeof createFactionDutyEvent === "function" ? createFactionDutyEvent(state) : null;
      if (!dutyEv) return { ok: false, msg: "현재 수행할 수 있는 직군 임무가 없다." };
      state.lastFactionDutyYear = state.year;
      state.pendingEvent = dutyEv;
      return { ok: true, openedEvent: dutyEv, msg: `${dutyEv.title} 임무를 발동했다.` };
    }

    if (typeof actionId === "string" && actionId.startsWith("leap_")) {
      if (state.activeCampaign) {
        return { ok: false, msg: "전역 파병 복무 중에는 도약 사다리 거래를 열 수 없다." };
      }
      const ladderMap = {
        leap_guild: "ladder_guild",
        leap_cold_trade: "ladder_cold_trade",
        leap_rogue_patron: "ladder_rogue_patron",
        leap_rosette: "ladder_rosette"
      };
      const ladderId = ladderMap[actionId];
      if (!ladderId || typeof canUseLeapLadder !== "function" || typeof createLeapLadderEntryEvent !== "function") {
        return { ok: false, msg: "현재 도약 사다리 제안을 열 수 없다." };
      }
      const chk = canUseLeapLadder(state, ladderId);
      if (!chk.ok) return { ok: false, msg: chk.reason || "도약 사다리 조건이 충족되지 않았다." };
      const leapEv = createLeapLadderEntryEvent(state, ladderId);
      if (!leapEv) return { ok: false, msg: "도약 사다리 사건을 생성할 수 없다." };
      state.pendingEvent = leapEv;
      return { ok: true, openedEvent: leapEv, msg: `${leapEv.title} 결단을 열었다.` };
    }

    if (actionId === "black_ship_surrender") {
      const chk = canUseBlackShipSurrender(state);
      if (!chk.ok) return { ok: false, msg: chk.reason };
      const offerEv = createDynamicCareerOfferEvent(state, null, {
        forceOffer: true,
        ignoreCooldown: true,
        targetCareerId: "sanctioned_psyker"
      });
      if (!offerEv) return { ok: false, msg: "현재 블랙 쉽 호송 소환을 열 수 없다." };
      state.pendingEvent = offerEv;
      const openMsg =
        state.worldId === "terra"
          ? "신성한 테라 스콜라스티카 사이카나 영혼 결속 소환을 열었다."
          : "아스트라 텔레파티카의 검은 함선 호송 소환을 열었다.";
      return { ok: true, openedEvent: offerEv, msg: openMsg };
    }

    if (actionId === "rejuvenat") {
      const chk = canUseRejuvenat(state);
      if (!chk.ok) return { ok: false, msg: chk.reason };

      state.rejuvenatCount += 1;
      state.lastRejuvenatAge = state.age;
      state.extraLifeBonus += 55;
      applyDiminishedStatGain(state, "Inf", -chk.infCost, "event");
      const tGain = applyDiminishedStatGain(state, "T", 4, "event");
      state.wounds = clamp(state.wounds + 30, 1, state.maxWounds);
      if (!state.tags.includes("rejuvenat")) state.tags.push("rejuvenat");
      const healed = [];
      const toxIdx = state.tags.indexOf("chronic_toxins");
      if (toxIdx !== -1) {
        state.tags.splice(toxIdx, 1);
        healed.push("특성 치유: 만성 독소");
      }
      const scarNote = getPermanentScars(state).length > 0 ? " 다만 새겨진 영구 상흔은 되돌릴 수 없었다." : "";
      const deltaParts = [`기대수명 +55년`, `생명력 +30`, `권위 -${chk.infCost}`];
      if (tGain > 0) deltaParts.push(`강인 +${tGain}`);
      if (healed.length) deltaParts.push(...healed);
      const deltaText = deltaParts.join(" · ");
      addLog(state, `막대한 재력과 인맥을 동원해 리주버냇 수명 연장 시술(${state.rejuvenatCount}/3회)을 받았다.${scarNote}`, "success", null, {
        badge: "수명 연장",
        deltaText,
        isHighlight: true
      });
      return { ok: true, msg: `리주버냇 수명 연장 시술(${state.rejuvenatCount}/3회)을 완료했다.${scarNote} 변화: ${deltaText}` };
    }

    if (actionId === "augmetics") {
      const chk = canUseAugmetics(state);
      if (!chk.ok) return { ok: false, msg: chk.reason };

      state.augmeticsCount += 1;
      state.lastAugmeticsAge = state.age;
      if (chk.infCost) applyDiminishedStatGain(state, "Inf", -chk.infCost, "event");
      if (!state.tags.includes("bionic")) state.tags.push("bionic");
      const tGain = applyDiminishedStatGain(state, "T", 5, "event");
      const wsGain = applyDiminishedStatGain(state, "WS", 3, "event");
      const intGain = applyDiminishedStatGain(state, "Int", 3, "event");
      const felDelta = applyDiminishedStatGain(state, "Fel", -2, "event");
      state.maxWounds += 10;
      state.wounds = clamp(state.wounds + 15, 1, state.maxWounds);
      state.extraLifeBonus += 18;
      const healed = [];
      for (const [tagKey, label] of [["crippled_limb", "불구"], ["chronic_toxins", "만성 독소"]]) {
        const idx = state.tags.indexOf(tagKey);
        if (idx !== -1) {
          state.tags.splice(idx, 1);
          healed.push(`특성 치유: ${label}`);
        }
      }
      const scarNote = getPermanentScars(state).length > 0 ? " 의체로도 기존의 영구 상흔은 지워지지 않았다." : "";
      const deltaParts = ["최대 생명력 +10", "생명력 +15", "기대수명 +18년"];
      if (tGain > 0) deltaParts.push(`강인 +${tGain}`);
      if (wsGain > 0) deltaParts.push(`백병 +${wsGain}`);
      if (intGain > 0) deltaParts.push(`지성 +${intGain}`);
      if (felDelta < 0) deltaParts.push(`교섭 ${felDelta}`);
      if (chk.infCost) deltaParts.push(`권위 -${chk.infCost}`);
      if (healed.length) deltaParts.push(...healed);
      const deltaText = deltaParts.join(" · ");
      const via = chk.isMech ? "기계교 성소의 교리 의례로" : "막대한 비용과 계급 특권을 들여";
      addLog(state, `${via} 생체 의체 개조(${state.augmeticsCount}/3단계)를 시술받았다.${scarNote}`, "success", null, {
        badge: "의체 개조",
        deltaText,
        isHighlight: true
      });
      return { ok: true, msg: `생체 의체 개조(${state.augmeticsCount}/3단계)를 마쳤다.${scarNote} 변화: ${deltaText}` };
    }

    if (actionId === "penance") {
      const chk = canUsePenance(state);
      if (!chk.ok) return { ok: false, msg: chk.reason };

      state.lastPenanceYear = state.year;
      const prevCorr = state.corruption;
      state.corruption = clamp(state.corruption - 14, 0, 100);
      const corrDiff = state.corruption - prevCorr;
      state.faith = clamp(state.faith + 7, 0, 100);
      const woundLoss = scaleWoundDamage ? scaleWoundDamage(state, -7) : -7;
      state.wounds = clamp(state.wounds + woundLoss, Math.min(state.wounds, 5), state.maxWounds);
      const deltaParts = [];
      if (corrDiff < 0) deltaParts.push(`오염 ${corrDiff}`);
      deltaParts.push("신앙 +7", `생명력 ${woundLoss}`);
      if (normalizeAlignment(state).ruthless > 0) {
        applyAlignDelta(state, { ruthless: -3, dogmatic: 1 });
        deltaParts.push("암흑 -3", "교조 +1");
      }
      const healedNames = [];
      for (const [tagKey, label] of [["shell_shocked", "포탄 충격"], ["warp_scarred", "워프 흉터"]]) {
        const idx = state.tags.indexOf(tagKey);
        if (idx !== -1) {
          state.tags.splice(idx, 1);
          deltaParts.push(`특성 치유: ${label}`);
          healedNames.push(label);
        }
      }
      const scarNote = getPermanentScars(state).length > 0 ? " 참회 기도에도 영구 상흔은 남았다." : "";
      const logMsg = (corrDiff < 0
        ? "성당에서 혹독한 고행과 참회 기도를 올려 워프 오염을 정화했다."
        : `성당에서 혹독한 고행과 참회 기도를 올려 ${healedNames.join("·")}의 상흔을 씻어냈다.`) + scarNote;
      const deltaText = deltaParts.join(" · ");
      addLog(state, logMsg, "event", null, {
        badge: "정화 고행",
        deltaText
      });
      return { ok: true, msg: `${logMsg} 변화: ${deltaText}` };
    }

    if (actionId === "travel") {
      const evalRes = evaluateTravelAttempt(state, param);
      if (!evalRes.valid) return { ok: false, msg: evalRes.reason || "이동할 수 없다." };

      const target = getWorld(param);
      state.lastTravelYear = state.year;

      if (!evalRes.autoApprove) {
        const roll = randInt(1, 100);
        const success = roll <= evalRes.chance;
        const rollMeta = {
          statKey: evalRes.statKey || "Inf",
          statName: evalRes.authority,
          target: evalRes.chance,
          roll,
          success,
          critSuccess: roll <= 5,
          critFail: roll >= 96,
          diff: 0
        };
        state.lastRoll = rollMeta;

        if (!success) {
          if (evalRes.denyStats) {
            for (const [k, d] of Object.entries(evalRes.denyStats)) {
              if (state.stats[k] !== undefined) applyDiminishedStatGain(state, k, d, "event");
            }
          }
          if (evalRes.denyWounds) {
            state.wounds = clamp(state.wounds + evalRes.denyWounds, Math.min(state.wounds, 5), state.maxWounds);
          }
          const denyText = evalRes.denyText || "상부의 불허로 성간 이동 청원이 기각되었다.";
          addLog(state, `[${target.name} 이동 청원 기각] ${denyText}`, "danger", rollMeta, { badge: "이동 불허" });
          return { ok: false, denied: true, roll: rollMeta, msg: `이동 청원 기각! (주사위 ${roll} / 승인율 ${evalRes.chance}%)` };
        }
      }

      state.worldId = target.id;
      if (!state.visitedWorlds.includes(target.id)) state.visitedWorlds.push(target.id);
      if (target.segmentum !== "random") state.segmentum = target.segmentum;

      syncImperialNihilus(state);
      markWorldMoved(state, target.id);
      onWorldMovedActors(state, target.id);

      const authClean = String(evalRes.authority || "상급 기관 승인")
        .replace(/\s*\([^)]*\)/g, "")
        .trim();
      let modeText;
      if (evalRes.autoApprove) {
        modeText = "자율 지휘권으로";
      } else if (/(승인|허가)$/.test(authClean)) {
        modeText = `${authClean}${josa(authClean, "을/를")} 받아`;
      } else if (/(도약|편승|통행|탑승)$/.test(authClean)) {
        modeText = `${authClean}${josa(authClean, "으로/로")}`;
      } else {
        const authWithApproval = `${authClean} 승인`;
        modeText = `${authWithApproval}${josa(authWithApproval, "을/를")} 받아`;
      }
      const segName = (DATA.SEGMENTA[state.segmentum] && DATA.SEGMENTA[state.segmentum].name) || state.segmentum;
      const transitPhrase = authClean.includes("워프") ? "" : " 워프 항해를 거쳐";
      const isHereticTransit = /(약탈선|밀항선)/.test(authClean);
      const moveVerb = isHereticTransit ? "이동했다" : "파견·이동했다";
      const travelLogText = `${modeText}${transitPhrase} ${segName}의 ${target.name}에 ${moveVerb}.`;
      addLog(
        state,
        travelLogText,
        "career",
        evalRes.autoApprove ? null : state.lastRoll,
        { badge: "성간 이동" }
      );
      return { ok: true, target, autoApprove: evalRes.autoApprove, msg: travelLogText };
    }

    if (actionId === "retire_honorable") {
      const chk = canRetireHonorably(state);
      if (!chk.ok) return { ok: false, msg: chk.reason };
      const ev = createHonorableEndingEvent(state);
      state.pendingEvent = ev;
      return { ok: true, openedEvent: ev, msg: "생애를 갈무리할 최후의 결단을 열었다." };
    }

    return { ok: false, msg: "알 수 없는 행동이다." };
  }

  return {
    canUseRejuvenat,
    canUseAugmetics,
    canUsePenance,
    canUseBlackShipSurrender,
    getCareerAction,
    performAction
  };
}
