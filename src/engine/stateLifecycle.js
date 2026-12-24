// 캐릭터 생성 · 기대수명 · 시대 프리셋 · 저장 마이그레이션 모듈 (무순환 DAG · createEngine 분리)
import {
  FOCUSES,
  LEAP_LADDER_META,
  SAVE_VERSION,
  STAT_META,
  clamp,
  formatImperialYear,
  josa,
  normalizeAlignment
} from "./formatters.js";
import { getStatCap } from "./statCaps.js";
import { sanitizeAndBackfillBonds, sanitizeDeceasedBonds } from "./narrativeMemory.js";
import { sanitizePhase2State, syncActorsWithBonds } from "./narrativeDirector.js";
import {
  createCohortPeers,
  sanitizeCohortPeers,
  sanitizePrevLifeLegacy
} from "./cohortLegacy.js";
import { createDefaultReckoning, sanitizeReckoningState } from "./reckoningLadder.js";
import { sanitizeCampaignState, sanitizeCompletedCampaigns } from "./campaignTheater.js";

const FORBIDDEN_PROTO_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function sanitizeNumericCountMap(rawMap, minVal = 0) {
  const out = {};
  if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) return out;
  const entries = Object.entries(rawMap);
  for (let i = 0; i < entries.length; i++) {
    const [k, v] = entries[i];
    if (typeof k !== "string" || !k || FORBIDDEN_PROTO_KEYS.has(k)) continue;
    if (typeof v !== "number" || !Number.isFinite(v)) continue;
    const floored = Math.floor(v);
    if (floored < minVal) continue;
    out[k] = floored;
  }
  return out;
}

export const ERA_PRESETS = [
  { id: "random", name: "무작위 격동기 (M41 말)", minYear: 930, maxYear: 994, desc: "아마겟돈 전쟁, 카디아 붕괴, 대균열, 인도미투스 성전을 관통하는 핵심 시대." },
  { id: "gothic_war", name: "고딕 전쟁기 (120.M41 · 제12차 블랙 크루세이드)", minYear: 118, maxYear: 123, desc: "139~151.M41 레이븐스버그 제독과 약탈자 아바돈이 블랙스톤 요새를 두고 격돌하는 제국 해군 대혈전의 시대." },
  { id: "eisenhorn", name: "아이젠혼 시대 (225.M41 · 스카루스)", minYear: 222, maxYear: 228, desc: "240.M41~500.M41 오르도 제노스 이단심문관 그레고르 아이젠혼이 활약하던 M41 초중반 시대." },
  { id: "first_armageddon", name: "제1차 아마겟돈과 수치의 달들 (424.M41)", minYear: 422, maxYear: 427, desc: "444.M41 앙그론의 침공과 스페이스 울프 대 이단심문소의 비극적 대립 '수치의 달들'을 정면으로 겪는 시대." },
  { id: "sabbat", name: "사바트 성전기 (746.M41)", minYear: 745, maxYear: 749, desc: "755.M41 사바트 월드 성전 선포와 765.M41 타니스 멸망(이브람 건트)을 겪는 시대." },
  { id: "badab", name: "바답 전쟁기 (882.M41)", minYear: 880, maxYear: 885, desc: "901~912.M41 마엘스트롬 반역과 스페이스 마린 내전을 목격하는 시대." },
  { id: "armageddon", name: "제2·3차 아마겟돈 격동기 (915.M41)", minYear: 913, maxYear: 917, desc: "931.M41 케인의 발할라 제597연대와 941.M41 야릭·단테의 제2차 아마겟돈 전쟁을 맞는 시대." },
  { id: "cadia_rift", name: "카디아 붕괴와 대균열 직전 (980.M41)", minYear: 979, maxYear: 981, desc: "19세 무렵 999.M41 카디아 최후, 바알의 파괴, 사자의 문과 인도미투스 성전을 정면 돌파하는 시대." },
  { id: "indomitus", name: "인도미투스 성전 시대 (998.M41)", minYear: 996, maxYear: 1002, desc: "대균열 이후 프라이머리스, 옥타리우스, 역병 전쟁, 비질루스, 파리아 넥서스, 라이온 귀환, 4차 타이라니드 전쟁의 시대." }
];

export function createStateLifecycleModule(deps) {
  const {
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
  } = deps;

  function generateName(gender, world) {
    if (world.id === "krieg") {
      const base = DATA.NAMES.kriegNumbers[randInt(0, DATA.NAMES.kriegNumbers.length - 1)];
      return `병사 ${base}-${randInt(10, 99)}`;
    }
    const firstPool = gender === "female" ? DATA.NAMES.female : DATA.NAMES.male;
    const first = firstPool[randInt(0, firstPool.length - 1)];
    const sur = DATA.NAMES.surnames[randInt(0, DATA.NAMES.surnames.length - 1)];
    return `${first} ${sur}`;
  }

  function computeLifeExpectancy(state) {
    const world = getWorld(state.worldId);
    const homeWorld = getWorld(state.homeWorldId || state.worldId);
    const origin = getOrigin(state.originId);
    const career = getCareer(state.careerId);
    const tMod = clamp(Math.floor(((state.stats.T || 25) - 25) * 0.35), -8, 18);
    const homeLifePerk = homeWorld.id === "generic_agri" ? 5 : (homeWorld.id === "generic_paradise" ? 8 : 0);
    return Math.max(24, Math.round(
      world.baseLifeExpectancy +
      (origin.lifeMod || 0) +
      (career.lifeBonus || 0) +
      (state.extraLifeBonus || 0) +
      homeLifePerk +
      tMod
    ));
  }

  function createCharacter(config = {}) {
    const mode = config.mode || "random";
    const difficulty = config.difficulty === "grimdark" ? "grimdark" : "standard";

    // 1. 시대 / 출생 연도
    let birthYear;
    if (mode === "custom" && config.eraId) {
      let preset = ERA_PRESETS.find((e) => e.id === config.eraId);
      if (!preset) {
        warnUnknownId("eraId", config.eraId);
        preset = ERA_PRESETS[0];
      }
      birthYear = randInt(preset.minYear, preset.maxYear);
    } else {
      // 운명 모드: 85% 확률로 카디아/아마겟돈/대균열을 관통하는 핵심 격동기, 15% 확률로 사바트~바답 시대
      birthYear = Math.random() < 0.85 ? randInt(935, 992) : randInt(745, 934);
    }

    // 2. 행성 선택 (이미 파괴된 행성 고증 보정)
    let world;
    if (mode === "custom" && config.worldId && config.worldId !== "random") {
      if (!WORLD_BY_ID.has(config.worldId)) warnUnknownId("worldId", config.worldId);
      world = getWorld(config.worldId);
      if (world.destroyedYear && birthYear >= world.destroyedYear - 4) {
        birthYear = world.destroyedYear - 18;
      }
    } else {
      const validWorlds = DATA.WORLDS.filter((w) => !w.destroyedYear || birthYear < w.destroyedYear - 5);
      world = pickWeighted(validWorlds, "spawnWeight");
    }

    // 세그멘툼 결정
    const segKeys = Object.keys(DATA.SEGMENTA);
    const segmentum = world.segmentum === "random" ? segKeys[randInt(0, segKeys.length - 1)] : world.segmentum;

    // 3. 성별
    const gender = (mode === "custom" && config.gender && config.gender !== "random")
      ? config.gender
      : (Math.random() < 0.5 ? "male" : "female");

    // 4. 출생 신분 (보이드본 출생 시 로그 트레이더 방계 가중치 우대)
    let origin;
    if (mode === "custom" && config.originId && config.originId !== "random") {
      if (!ORIGIN_BY_ID.has(config.originId)) warnUnknownId("originId", config.originId);
      origin = getOrigin(config.originId);
    } else {
      const worldTags = world.tags || [];
      const eligibleOrigins = DATA.ORIGINS.filter((o) => {
        if (o.worldFilter && !o.worldFilter.includes(world.id)) return false;
        if (o.excludeWorlds && o.excludeWorlds.includes(world.id)) return false;
        if (o.excludeWorldTags && o.excludeWorldTags.some((wt) => worldTags.includes(wt))) return false;
        return true;
      });
      const basePool = eligibleOrigins.length ? eligibleOrigins : DATA.ORIGINS;
      const weightedPool = basePool.map((o) => {
        let w = o.weight || 1;
        if (world.id === "voidborn" && o.id === "rogue_trader_scion") {
          w *= difficulty === "grimdark" ? 3.0 : 4.5;
        }
        if (difficulty === "grimdark") {
          const isCommoner = (o.tags || []).some((t) => t === "lowborn" || t === "citizen");
          if (isCommoner) w *= 2.6;
        }
        return { item: o, w };
      });
      origin = pickWeighted(weightedPool, "w").item;
    }

    // 5. 선천 자질
    let trait;
    if (mode === "custom" && config.traitId && config.traitId !== "random") {
      if (!TRAIT_BY_ID.has(config.traitId)) warnUnknownId("traitId", config.traitId);
      trait = getTrait(config.traitId);
    } else {
      let eligibleTraits = DATA.TRAITS;
      if (origin && origin.id === "navigator_house") {
        const blocked = new Set(["blank", "omega_pariah", "abhuman_ogryn", "abhuman_ratling", "psyker", "alpha_plus_psyker"]);
        eligibleTraits = DATA.TRAITS.filter((t) => !blocked.has(t.id));
      } else if (
        world.id === "krieg" ||
        (origin && (
          origin.id === "terra_high_blood" ||
          origin.id === "knight_house" ||
          origin.id === "schola_progenium" ||
          origin.id === "planetary_noble" ||
          origin.id === "rogue_trader_scion"
        ))
      ) {
        const blocked = new Set(["abhuman_ogryn", "abhuman_ratling"]);
        eligibleTraits = DATA.TRAITS.filter((t) => !blocked.has(t.id));
      }
      trait = pickWeighted(eligibleTraits, "weight");
    }

    // 6. 8대 고증 특성치 생성 (Dark Heresy 2d10+18 스타일 + 보정)
    /** @type {Record<string, number>} */
    const stats = {};
    for (const key of Object.keys(STAT_META)) {
      const base = 18 + randInt(1, 10) + randInt(1, 10);
      const wMod = (world.statMods && world.statMods[key]) || 0;
      const oMod = (origin.statMods && origin.statMods[key]) || 0;
      const tMod = (trait.statMods && trait.statMods[key]) || 0;
      stats[key] = clamp(base + wMod + oMod + tMod, 8, 85);
    }

    // 보이드본 출생 일원화: 오직 world.id === "voidborn" 출생자만 선천 voidborn 태그를 부여한다.
    const rawTags = [...(origin.tags || []), ...(trait.tags || [])];
    if (world.id === "voidborn") rawTags.push("voidborn");
    const tags = Array.from(new Set(rawTags));

    const capProbeState = {
      age: 0,
      careerId: "child",
      worldId: world.id,
      homeWorldId: world.id,
      traitId: trait.id,
      tags,
      augmeticsCount: 0
    };
    for (const key of Object.keys(STAT_META)) {
      const cap = getStatCap(capProbeState, key, { getWorld, getCareer, getTrait });
      stats[key] = clamp(stats[key], 8, cap);
    }

    const name = (mode === "custom" && config.customName && config.customName.trim())
      ? config.customName.trim()
      : generateName(gender, world);

    const faith = clamp(48 + (origin.faithMod || 0) + (trait.faithBonus || 0), 5, 100);
    const corruption = clamp(trait.corruptionStart || 0, 0, 100);
    const maxWounds = tags.includes("ogryn") ? 120 : 100;
    const wounds = clamp(82 + Math.floor((stats.T - 25) / 2) + (tags.includes("ogryn") ? 15 : 0), 65, maxWounds);

    const state = {
      saveVersion: SAVE_VERSION,
      id: `soul_${Date.now()}_${randInt(100, 999)}`,
      mode,
      difficulty,
      name,
      gender,
      birthYear,
      year: birthYear,
      quarter: 1,
      age: 0,
      alive: true,
      deathCause: null,
      worldId: world.id,
      homeWorldId: world.id,
      visitedWorlds: [world.id],
      worldVisits: {
        [world.id]: {
          firstArrivedYear: birthYear,
          arrivedYear: birthYear,
          arrivedQuarter: 1,
          visits: 1
        }
      },
      segmentum,
      originId: origin.id,
      traitId: trait.id,
      careerId: "child",
      careerHistory: ["child"],
      deceasedBonds: {},
      chapterId: null,
      chapterName: world.astartesChapter || null,
      focus: "survival",
      stats,
      wounds,
      maxWounds,
      faith,
      corruption,
      alignment: { humane: 0, dogmatic: 0, ruthless: 0 },
      lastAlignKey: null,
      extraLifeBonus: 0,
      rejuvenatCount: 0,
      augmeticsCount: 0,
      lastRejuvenatAge: -99,
      lastAugmeticsAge: -99,
      lastPenanceYear: -999,
      lastTravelYear: -999,
      lastCareerActionYear: -999,
      lastCareerOfferYear: -999,
      lastCareerChangeYear: -999,
      lastCentenarianOpYear: -999,
      lastNamedEncounterYear: -999,
      lastEnvHazardYear: -999,
      recentCentenarianOps: [],
      quietAdultQuarters: 0,
      consecutiveDailyQuarters: 0,
      quietCompressedCount: 0,
      quietStartYear: null,
      lastFactionDutyYear: -999,
      lastEpochEndYear: -999,
      activeEpoch: null,
      activeArcs: [],
      completedArcs: [],
      scheduledEvents: [],
      actors: {},
      memoryHooks: [],
      worldLedger: {},
      preparedCheck: null,
      recentStorylets: [],
      childEventsSeen: 0,
      milestoneCounters: {
        wsWins: 0,
        bsWins: 0,
        intWins: 0,
        wpWins: 0,
        felInfWins: 0,
        severeSurvivals: 0
      },
      milestoneAwakenings: 0,
      careerRetryAfter: {},
      declinedCareers: {},
      tags,
      tagAcquiredAge: Object.fromEntries(tags.map((t) => [t, 0])),
      seenEvents: [],
      recentEvents: [],
      eventCounts: {},
      seenTimeline: [],
      heardNews: [],
      recentChronicles: [],
      chronicleCounts: {},
      recentContext: {
        careerChangedAtYear: -999,
        movedWorldAtYear: -999,
        lastMajorTag: null,
        lastMajorYear: -999
      },
      metCharacters: [],
      directMetCharacters: [],
      seenCharacterSpotlights: [],
      bonds: {},
      usedCorruptionBrink: false,
      usedTwilightBedside: false,
      usedYouthFatalStand: false,
      youthFatalStandAge: null,
      lastVitalCause: null,
      globalFlags: {
        greatRiftOpened: birthYear >= 999
      },
      pendingEvent: null,
      deployReturn: null,
      lastRoll: null,
      stance: "balanced",
      lastMajorEventQuarterAbs: -999,
      cohortPeers: createCohortPeers({ birthYear }, { DATA, randInt }),
      cohortDecadesLogged: [],
      cohortPeerMilestonesLogged: [],
      prevLifeLegacy: sanitizePrevLifeLegacy(config.prevLifeLegacy),
      prevLifeCrossingDone: false,
      reckoning: createDefaultReckoning(),
      activeCampaign: null,
      completedCampaigns: [],
      lastCampaignEndYear: -999,
      logs: []
    };

    syncImperialNihilus(state);

    const genderLabel = gender === "male" ? "남성" : "여성";
    const worldShortClass = (world.worldClass || "").split(" (")[0];
    const worldLabel = worldShortClass && !world.name.includes(worldShortClass)
      ? `${world.name}(${worldShortClass})`
      : world.name;
    const nameWithSubj = `${name}${josa(name, "이/가")}`;
    let birthLogText;
    if (world.id === "krieg") {
      birthLogText = `${formatImperialYear(birthYear)} — 크리그 지하 비타-움(인공 배양실)에서 ${genderLabel} 지정 개체 ${nameWithSubj} 배양·등록되었다. 배속 분류: [${origin.name}] · 선천 자질: [${trait.name}].`;
    } else if (origin.id === "schola_progenium") {
      birthLogText = `${formatImperialYear(birthYear)} — ${worldLabel}의 스콜라 프로제니움에 ${genderLabel} 고아 ${nameWithSubj} 위탁되어 자라기 시작했다. 선천 자질: [${trait.name}].`;
    } else {
      let originLoc;
      if (origin.id === "underhive_scum") {
        originLoc = world.id === "voidborn" ? "하층 갑판 선원 씨족에서" : "하층 구역 빈민 가정에서";
      } else if (origin.id === "terra_high_blood") {
        originLoc = world.id === "terra" ? "황궁 인근 최상류 귀족 가문에서" : "테라 최상류 귀족 가문에서";
      } else if (origin.id === "knight_house") {
        originLoc = world.id === "generic_knight" ? "유서 깊은 기사 가문 성채에서" : "임페리얼 나이트 기사 가문 성채에서";
      } else if (origin.id === "navigator_house") {
        originLoc = "나비스 노빌리테 항해사 가문에서";
      } else if (origin.id === "rogue_trader_scion") {
        originLoc = "로그 트레이더 방계 가문에서";
      } else if (origin.id === "planetary_noble") {
        originLoc = world.id === "voidborn" ? "선단 귀족 가문에서" : "상층 귀족 가문에서";
      } else if (origin.id === "mechanicus_menial") {
        originLoc = world.id === "voidborn"
          ? "함선 기관실 기계교 도제 구획에서"
          : (world.tags || []).includes("forge") ? "기계교 도제 구역에서" : "기계교 포지 도제 구역에서";
      } else if (origin.id === "ecclesiarchy_novice") {
        originLoc = "국교 순례자 가정에서";
      } else if (origin.id === "militarum_family") {
        originLoc = "군인·방위군 가문에서";
      } else {
        originLoc = world.id === "voidborn" ? "일반 승무원 가정에서" : "일반 제국 시민 가정에서";
      }
      birthLogText = `${formatImperialYear(birthYear)} — ${worldLabel}의 ${originLoc} ${genderLabel} ${nameWithSubj} 태어났다. 선천 자질: [${trait.name}].`;
    }

    addLog(state, birthLogText, "birth");

    return state;
  }

  function migrateState(raw) {
    if (
      !raw ||
      typeof raw !== "object" ||
      Array.isArray(raw) ||
      !raw.id ||
      !raw.stats ||
      typeof raw.stats !== "object" ||
      Array.isArray(raw.stats) ||
      !Array.isArray(raw.logs)
    ) {
      return null;
    }
    const st = raw;
    if (raw.stats && typeof raw.stats === "object" && !Array.isArray(raw.stats)) {
      const cleanStats = {};
      for (const [k, v] of Object.entries(raw.stats)) {
        if (!FORBIDDEN_PROTO_KEYS.has(k)) cleanStats[k] = v;
      }
      st.stats = cleanStats;
    }
    if (!WORLD_BY_ID.has(st.worldId)) {
      warnUnknownId("worldId", st.worldId);
      st.worldId = DATA.WORLDS[0].id;
    }
    if (!WORLD_BY_ID.has(st.homeWorldId)) {
      st.homeWorldId = st.worldId;
    }
    if (!ORIGIN_BY_ID.has(st.originId)) {
      warnUnknownId("originId", st.originId);
      st.originId = DATA.ORIGINS[0].id;
    }
    if (!TRAIT_BY_ID.has(st.traitId)) {
      warnUnknownId("traitId", st.traitId);
      st.traitId = DATA.TRAITS[0].id;
    }
    if (!CAREER_BY_ID.has(st.careerId)) {
      warnUnknownId("careerId", st.careerId);
      st.careerId = "child";
    }
    if (st.chapterId && !CHAPTER_BY_ID.has(st.chapterId)) {
      warnUnknownId("chapterId", st.chapterId);
      st.chapterId = null;
    }
    if (!DATA.SEGMENTA[st.segmentum]) {
      const curW = getWorld(st.worldId);
      st.segmentum = curW.segmentum === "random" ? "solar" : curW.segmentum;
    }
    if (typeof st.focus !== "string" || !Object.prototype.hasOwnProperty.call(FOCUSES, st.focus)) {
      st.focus = "survival";
    }
    st.difficulty = st.difficulty === "grimdark" ? "grimdark" : "standard";
    const finiteNum = (v) => (v !== null && v !== "" && typeof v !== "boolean" ? Number(v) : NaN);
    const qNum = finiteNum(st.quarter);
    st.quarter = Number.isFinite(qNum) ? clamp(Math.floor(qNum), 1, 3) : 1;
    const ageNum = finiteNum(st.age);
    st.age = Number.isFinite(ageNum) ? clamp(Math.floor(ageNum), 0, 5000) : 0;
    const birthYearNum = finiteNum(st.birthYear);
    st.birthYear = Number.isFinite(birthYearNum) ? Math.floor(birthYearNum) : 980;
    const yearNum = finiteNum(st.year);
    st.year = Number.isFinite(yearNum) ? Math.floor(yearNum) : st.birthYear + st.age;
    const maxWNum = finiteNum(st.maxWounds);
    st.maxWounds = Number.isFinite(maxWNum) ? clamp(Math.round(maxWNum), 50, 500) : 100;
    const woundsNum = finiteNum(st.wounds);
    st.wounds = Number.isFinite(woundsNum) ? clamp(Math.round(woundsNum), 0, st.maxWounds) : st.maxWounds;
    const faithNum = finiteNum(st.faith);
    st.faith = Number.isFinite(faithNum) ? clamp(Math.round(faithNum), 0, 100) : 50;
    const corrNum = finiteNum(st.corruption);
    st.corruption = Number.isFinite(corrNum) ? clamp(Math.round(corrNum), 0, 100) : 0;
    st.alignment = normalizeAlignment(st);

    for (const key of Object.keys(STAT_META)) {
      if (!Number.isFinite(st.stats[key])) st.stats[key] = 25;
      else st.stats[key] = clamp(Math.round(st.stats[key]), 5, 100);
    }

    const extraLifeNum = finiteNum(st.extraLifeBonus);
    st.extraLifeBonus = Number.isFinite(extraLifeNum) ? clamp(Math.round(extraLifeNum), -100, 3000) : 0;
    const rejNum = finiteNum(st.rejuvenatCount);
    st.rejuvenatCount = Number.isFinite(rejNum) ? clamp(Math.floor(rejNum), 0, 10) : 0;
    const augNum = finiteNum(st.augmeticsCount);
    st.augmeticsCount = Number.isFinite(augNum) ? clamp(Math.floor(augNum), 0, 10) : 0;
    st.lastRejuvenatAge = Number.isFinite(st.lastRejuvenatAge) ? st.lastRejuvenatAge : -99;
    st.lastAugmeticsAge = Number.isFinite(st.lastAugmeticsAge) ? st.lastAugmeticsAge : -99;
    st.lastPenanceYear = Number.isFinite(st.lastPenanceYear) ? st.lastPenanceYear : -999;
    st.lastTimelineDeployYear = Number.isFinite(st.lastTimelineDeployYear) ? Math.floor(st.lastTimelineDeployYear) : null;
    st.lastTravelYear = Number.isFinite(st.lastTravelYear) ? st.lastTravelYear : -999;
    st.lastCareerActionYear = Number.isFinite(st.lastCareerActionYear) ? st.lastCareerActionYear : -999;
    st.lastCareerOfferYear = Number.isFinite(st.lastCareerOfferYear) ? st.lastCareerOfferYear : -999;
    st.lastCareerChangeYear = Number.isFinite(st.lastCareerChangeYear) ? st.lastCareerChangeYear : -999;
    const saveVerNum = finiteNum(st.saveVersion);
    const prevSaveVer = Number.isFinite(saveVerNum) ? Math.floor(saveVerNum) : 1;
    st.lastCentenarianOpYear = Number.isFinite(st.lastCentenarianOpYear) ? st.lastCentenarianOpYear : -999;
    st.lastNamedEncounterYear = Number.isFinite(st.lastNamedEncounterYear) ? st.lastNamedEncounterYear : -999;
    st.lastEnvHazardYear = Number.isFinite(st.lastEnvHazardYear) ? st.lastEnvHazardYear : -999;
    if (!Array.isArray(st.recentCentenarianOps)) st.recentCentenarianOps = [];
    st.quietAdultQuarters = Number.isFinite(st.quietAdultQuarters) && st.quietAdultQuarters >= 0 ? Math.floor(st.quietAdultQuarters) : 0;
    st.consecutiveDailyQuarters = Number.isFinite(st.consecutiveDailyQuarters) && st.consecutiveDailyQuarters >= 0 ? Math.floor(st.consecutiveDailyQuarters) : 0;
    st.quietCompressedCount = Number.isFinite(st.quietCompressedCount) && st.quietCompressedCount >= 0 ? Math.floor(st.quietCompressedCount) : 0;
    st.childEventsSeen = Number.isFinite(st.childEventsSeen) && st.childEventsSeen >= 0 ? Math.floor(st.childEventsSeen) : 0;

    // SAVE_VERSION 6 -> 7: 생애 마일스톤 각성 카운터 정규화
    const rawMc = st.milestoneCounters && typeof st.milestoneCounters === "object" && !Array.isArray(st.milestoneCounters)
      ? st.milestoneCounters
      : {};
    st.milestoneCounters = {
      wsWins: Number.isFinite(rawMc.wsWins) && rawMc.wsWins >= 0 ? Math.floor(rawMc.wsWins) : 0,
      bsWins: Number.isFinite(rawMc.bsWins) && rawMc.bsWins >= 0 ? Math.floor(rawMc.bsWins) : 0,
      intWins: Number.isFinite(rawMc.intWins) && rawMc.intWins >= 0 ? Math.floor(rawMc.intWins) : 0,
      wpWins: Number.isFinite(rawMc.wpWins) && rawMc.wpWins >= 0 ? Math.floor(rawMc.wpWins) : 0,
      felInfWins: Number.isFinite(rawMc.felInfWins) && rawMc.felInfWins >= 0 ? Math.floor(rawMc.felInfWins) : 0,
      severeSurvivals: Number.isFinite(rawMc.severeSurvivals) && rawMc.severeSurvivals >= 0 ? Math.floor(rawMc.severeSurvivals) : 0
    };
    st.milestoneAwakenings = Number.isFinite(st.milestoneAwakenings) && st.milestoneAwakenings >= 0 ? Math.floor(st.milestoneAwakenings) : 0;

    st.careerRetryAfter = sanitizeNumericCountMap(st.careerRetryAfter, -10000);
    st.declinedCareers = sanitizeNumericCountMap(st.declinedCareers, -10000);
    st.eventCounts = sanitizeNumericCountMap(st.eventCounts, 0);
    if (!st.globalFlags || typeof st.globalFlags !== "object" || Array.isArray(st.globalFlags)) {
      st.globalFlags = { greatRiftOpened: st.year >= 999 };
    } else {
      const cleanFlags = {};
      for (const [fk, fv] of Object.entries(st.globalFlags)) {
        if (!FORBIDDEN_PROTO_KEYS.has(fk)) cleanFlags[fk] = Boolean(fv);
      }
      st.globalFlags = cleanFlags;
    }
    st.visitedWorlds = Array.isArray(st.visitedWorlds)
      ? Array.from(new Set(st.visitedWorlds.filter((w) => typeof w === "string" && w && !FORBIDDEN_PROTO_KEYS.has(w) && WORLD_BY_ID.has(w))))
      : [];
    if (!st.visitedWorlds.length) st.visitedWorlds = [st.worldId];
    if (!st.visitedWorlds.includes(st.worldId)) st.visitedWorlds.push(st.worldId);

    // SAVE_VERSION 6 -> 7: 행성 체류 원장(worldVisits) 새니타이징 및 백필
    const rawVisits = st.worldVisits && typeof st.worldVisits === "object" && !Array.isArray(st.worldVisits)
      ? st.worldVisits
      : {};
    const cleanVisits = {};
    for (const wid of st.visitedWorlds) {
      if (typeof wid !== "string" || FORBIDDEN_PROTO_KEYS.has(wid) || !WORLD_BY_ID.has(wid)) continue;
      const v = Object.prototype.hasOwnProperty.call(rawVisits, wid) ? rawVisits[wid] : null;
      const fallbackArr =
        wid === st.homeWorldId
          ? st.birthYear
          : (wid === st.worldId && st.recentContext && Number.isFinite(st.recentContext.movedWorldAtYear) && st.recentContext.movedWorldAtYear >= 0
              ? st.recentContext.movedWorldAtYear
              : st.year);
      if (v && typeof v === "object") {
        const arrY = Number.isFinite(v.arrivedYear) ? Math.floor(v.arrivedYear) : fallbackArr;
        cleanVisits[wid] = {
          firstArrivedYear: Number.isFinite(v.firstArrivedYear) ? Math.floor(v.firstArrivedYear) : arrY,
          arrivedYear: arrY,
          arrivedQuarter: Number.isFinite(v.arrivedQuarter) ? clamp(Math.floor(v.arrivedQuarter), 1, 3) : 1,
          visits: Number.isFinite(v.visits) && v.visits >= 1 ? Math.floor(v.visits) : 1
        };
      } else {
        cleanVisits[wid] = {
          firstArrivedYear: fallbackArr,
          arrivedYear: fallbackArr,
          arrivedQuarter: wid === st.worldId ? st.quarter : 1,
          visits: 1
        };
      }
    }
    st.worldVisits = cleanVisits;

    if (!Array.isArray(st.careerHistory) || !st.careerHistory.length) st.careerHistory = [st.careerId];
    if (!Array.isArray(st.tags)) st.tags = [];
    if (!Array.isArray(st.seenEvents)) st.seenEvents = [];
    if (!Array.isArray(st.recentEvents)) st.recentEvents = [];
    if (!Array.isArray(st.seenTimeline)) st.seenTimeline = [];
    if (!Array.isArray(st.heardNews)) st.heardNews = [];
    if (!Array.isArray(st.recentChronicles)) st.recentChronicles = [];
    if (!Array.isArray(st.metCharacters)) st.metCharacters = [];
    const hadDirectMetArray = Array.isArray(st.directMetCharacters);
    if (!hadDirectMetArray) st.directMetCharacters = [];
    if (!Array.isArray(st.seenCharacterSpotlights)) st.seenCharacterSpotlights = [];

    const cleanIdArr = (arr) =>
      arr.filter((x) => typeof x === "string" && x.length > 0 && !FORBIDDEN_PROTO_KEYS.has(x));
    st.seenEvents = cleanIdArr(st.seenEvents);
    st.recentEvents = cleanIdArr(st.recentEvents);
    st.seenTimeline = cleanIdArr(st.seenTimeline);
    st.heardNews = cleanIdArr(st.heardNews);
    st.recentChronicles = cleanIdArr(st.recentChronicles);
    st.recentCentenarianOps = Array.from(new Set(cleanIdArr(st.recentCentenarianOps))).slice(0, 6);
    st.careerHistory = cleanIdArr(st.careerHistory).filter((cid) => CAREER_BY_ID.has(cid));
    if (!st.careerHistory.length) st.careerHistory = [st.careerId];

    // SAVE_VERSION 4 -> 5: state.tags에 남아 있던 met_* raw ID를 directMetCharacters/metCharacters로 무손실 이관
    const cleanedTags = [];
    for (let i = 0; i < st.tags.length; i++) {
      const t = st.tags[i];
      if (typeof t !== "string" || !t || FORBIDDEN_PROTO_KEYS.has(t)) continue;
      if (t.startsWith("met_")) {
        const cid = t.slice(4);
        if (cid && !FORBIDDEN_PROTO_KEYS.has(cid)) {
          if (!st.directMetCharacters.includes(cid)) st.directMetCharacters.push(cid);
          if (!st.metCharacters.includes(cid)) st.metCharacters.push(cid);
          if (!st.seenCharacterSpotlights.includes(cid)) st.seenCharacterSpotlights.push(cid);
        }
      } else if (!cleanedTags.includes(t)) {
        cleanedTags.push(t);
      }
    }
    st.tags = cleanedTags;

    // SAVE_VERSION 6 -> 7: seenCharacterSpotlights 분리 및 metCharacters = directMetCharacters 단일 정본화
    // 주의: v5~v6 세이브에서 directMetCharacters가 명시적으로 []이고 metCharacters에 TIMELINE 유령 인물만 있던 경우는
    // seenCharacterSpotlights로만 이관하고 directMetCharacters로 역승격하지 않는다.
    for (let i = 0; i < st.metCharacters.length; i++) {
      const cid = st.metCharacters[i];
      if (typeof cid === "string" && cid && !FORBIDDEN_PROTO_KEYS.has(cid) && !st.seenCharacterSpotlights.includes(cid)) {
        st.seenCharacterSpotlights.push(cid);
      }
    }
    if (prevSaveVer < 5 && !hadDirectMetArray && st.directMetCharacters.length === 0 && st.metCharacters.length > 0) {
      st.directMetCharacters = Array.from(new Set(cleanIdArr(st.metCharacters)));
    }
    st.directMetCharacters = Array.from(new Set(cleanIdArr(st.directMetCharacters)));
    st.metCharacters = [...st.directMetCharacters];
    st.seenCharacterSpotlights = Array.from(
      new Set([
        ...cleanIdArr(st.seenCharacterSpotlights),
        ...st.directMetCharacters
      ])
    );

    st.chronicleCounts = sanitizeNumericCountMap(st.chronicleCounts, 0);
    if (!st.recentContext || typeof st.recentContext !== "object" || Array.isArray(st.recentContext)) {
      st.recentContext = {
        careerChangedAtYear: Number.isFinite(st.lastCareerChangeYear) ? st.lastCareerChangeYear : -999,
        movedWorldAtYear: Number.isFinite(st.lastTravelYear) ? st.lastTravelYear : -999,
        lastMajorTag: null,
        lastMajorYear: -999
      };
    } else {
      if (!Number.isFinite(st.recentContext.careerChangedAtYear)) st.recentContext.careerChangedAtYear = -999;
      if (!Number.isFinite(st.recentContext.movedWorldAtYear)) st.recentContext.movedWorldAtYear = -999;
      if (typeof st.recentContext.lastMajorTag !== "string" || FORBIDDEN_PROTO_KEYS.has(st.recentContext.lastMajorTag)) {
        st.recentContext.lastMajorTag = null;
      }
      if (!Number.isFinite(st.recentContext.lastMajorYear)) st.recentContext.lastMajorYear = -999;
    }
    st.tagAcquiredAge = sanitizeNumericCountMap(st.tagAcquiredAge, 0);
    if (!["humane", "dogmatic", "ruthless"].includes(st.lastAlignKey)) {
      st.lastAlignKey = null;
    }
    st.usedCorruptionBrink = Boolean(st.usedCorruptionBrink);
    st.usedTwilightBedside = Boolean(st.usedTwilightBedside);
    st.usedYouthFatalStand = Boolean(st.usedYouthFatalStand);
    const youthAgeNum = finiteNum(st.youthFatalStandAge);
    st.youthFatalStandAge = Number.isFinite(youthAgeNum) ? clamp(Math.floor(youthAgeNum), 0, 5000) : null;
    if (!["aging", "forbidden", "env_hazard"].includes(st.lastVitalCause)) {
      st.lastVitalCause = null;
    }

    // SAVE_VERSION 5 -> 6: state.bonds 새니타이징 및 기존 bond_* 태그 누락 고유 인명 자동 백필
    sanitizeAndBackfillBonds(st, DATA.NAMES, randInt);
    // SAVE_VERSION 7 -> 8: 서사 디렉터·스토리렛·은하 위기·인연 개체(actors) 무손실 백필 및 새니타이징
    sanitizePhase2State(st, DATA.WORLDS, randInt);
    syncActorsWithBonds(st, randInt);
    // SAVE_VERSION 8 -> 9: 부고용 영면 배우자·후계자(deceasedBonds) 새니타이징 및 구버전 memoryHooks 무손실 백필
    sanitizeDeceasedBonds(st, { allowMemoryBackfill: prevSaveVer < 9 });

    // SAVE_VERSION 9 -> 10: v3.0 Phase 1 행동 방침 · 승부처 쿨다운 · 랜덤 동기 3인 · 전생 유산 무손실 백필
    if (st.stance !== "cautious" && st.stance !== "balanced" && st.stance !== "bold") {
      st.stance = "balanced";
    }
    const maxCurQAbs = st.year * 3 + ((st.quarter || 1) - 1);
    const lastMajNum = finiteNum(st.lastMajorEventQuarterAbs);
    st.lastMajorEventQuarterAbs = Number.isFinite(lastMajNum)
      ? Math.min(Math.floor(lastMajNum), maxCurQAbs)
      : -999;
    st.cohortPeers = sanitizeCohortPeers(st.cohortPeers);
    if (st.cohortPeers.length === 0) {
      let seed = Math.abs((st.birthYear || 980) * 2654435761) >>> 0;
      const seededRandInt = (a, b) => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return a + (seed % Math.max(1, b - a + 1));
      };
      st.cohortPeers = createCohortPeers({ birthYear: st.birthYear }, { DATA, randInt: seededRandInt });
    }
    st.cohortDecadesLogged = Array.isArray(st.cohortDecadesLogged)
      ? Array.from(new Set(st.cohortDecadesLogged.filter((n) => Number.isFinite(n)).map((n) => Math.floor(n)))).slice(0, 20)
      : [];
    st.cohortPeerMilestonesLogged = Array.isArray(st.cohortPeerMilestonesLogged)
      ? Array.from(new Set(st.cohortPeerMilestonesLogged.filter((n) => Number.isFinite(n)).map((n) => Math.floor(n)))).slice(0, 10)
      : [];
    st.prevLifeLegacy = sanitizePrevLifeLegacy(st.prevLifeLegacy);
    st.prevLifeCrossingDone = Boolean(st.prevLifeCrossingDone);

    // SAVE_VERSION 10 -> 11: v3.0 Phase 2 복리 청산 압박 · 도약 사다리 · 장기 전역 파병 원장 무손실 백필
    st.reckoning = sanitizeReckoningState(st.reckoning);
    for (const lid of Object.keys(LEAP_LADDER_META)) {
      const inMap = Boolean(st.reckoning.ladders && Object.prototype.hasOwnProperty.call(st.reckoning.ladders, lid));
      const inTags = st.tags.includes(lid);
      if (inMap && !inTags) {
        st.tags.push(lid);
      } else if (inTags && !inMap) {
        st.reckoning.ladders[lid] = { startedYear: st.year || 980, stage: 1 };
      }
    }
    st.activeCampaign = sanitizeCampaignState(st.activeCampaign);
    st.completedCampaigns = sanitizeCompletedCampaigns(st.completedCampaigns);
    const campEndNum = finiteNum(st.lastCampaignEndYear);
    st.lastCampaignEndYear = Number.isFinite(campEndNum) ? Math.floor(campEndNum) : -999;
    const campActIdx = st.tags.indexOf("campaign_active");
    if (st.activeCampaign) {
      if (campActIdx === -1) st.tags.push("campaign_active");
    } else if (campActIdx !== -1) {
      st.tags.splice(campActIdx, 1);
    }

    st.logs = st.logs.filter(
      (entry) => entry && typeof entry === "object" && !Array.isArray(entry) && typeof entry.text === "string"
    );

    if (st.pendingEvent) {
      if (
        typeof st.pendingEvent !== "object" ||
        Array.isArray(st.pendingEvent) ||
        !Array.isArray(st.pendingEvent.choices)
      ) {
        st.pendingEvent = null;
      } else {
        st.pendingEvent.choices = st.pendingEvent.choices.filter(
          (ch) => ch && typeof ch === "object" && !Array.isArray(ch) && typeof ch.label === "string"
        );
        if (st.pendingEvent.choices.length === 0) {
          st.pendingEvent = null;
        }
      }
    }
    if (
      !st.deployReturn ||
      typeof st.deployReturn !== "object" ||
      Array.isArray(st.deployReturn) ||
      typeof st.deployReturn.worldId !== "string" ||
      !WORLD_BY_ID.has(st.deployReturn.worldId) ||
      typeof st.deployReturn.forTimelineId !== "string" ||
      !st.pendingEvent ||
      st.pendingEvent.id !== st.deployReturn.forTimelineId
    ) {
      st.deployReturn = null;
    } else if (
      typeof st.deployReturn.segmentum !== "string" ||
      !DATA.SEGMENTA ||
      !DATA.SEGMENTA[st.deployReturn.segmentum]
    ) {
      st.deployReturn.segmentum = st.segmentum;
    }
    if (
      st.lastRoll &&
      (typeof st.lastRoll !== "object" ||
        Array.isArray(st.lastRoll) ||
        !Number.isFinite(st.lastRoll.roll) ||
        !Number.isFinite(st.lastRoll.target))
    ) {
      st.lastRoll = null;
    }

    syncImperialNihilus(st);
    st.saveVersion = SAVE_VERSION;
    return st;
  }

  return {
    ERA_PRESETS,
    generateName,
    computeLifeExpectancy,
    createCharacter,
    migrateState
  };
}
