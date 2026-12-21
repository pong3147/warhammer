// 상태 기반 서사 디렉터 모듈 (5대 대표 3막 아크 · scheduledEvents · actors · memoryHooks · worldLedger · 030.M42+ 은하 위기)
import {
  BOND_TAG_KEYS,
  BOND_TAG_KEY_SET,
  clamp,
  formatImperialYear,
  josa
} from "./formatters.js";
import {
  BOND_FALLBACK_NOUNS,
  BOND_TRANSITION_SOURCES
} from "./narrativeMemory.js";

const FORBIDDEN_PROTO_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export const COMPANION_BOND_SLOTS = new Set([
  "bond_battle_brother",
  "bond_ordo_partner",
  "bond_void_companion",
  "bond_heretic_pact"
]);

export const EPOCH_CRISES = [
  {
    id: "epoch_frontier_waaagh",
    name: "변경 대와아아! — 그린스킨 대침공",
    shortName: "변경 대와아아!",
    enemy: "오크 대부대",
    news: "제국 변경 전역에서 수십 개 오크 워보스가 합류한 거대 와아아!가 터져 나와 성역 방위군 총동원령이 내려졌다.",
    source: "Codex: Orks / War Zone Octarius"
  },
  {
    id: "epoch_warp_tempest",
    name: "워프 대폭풍 격화 — 항로 단절기",
    shortName: "워프 대폭풍",
    enemy: "워프 이변과 악마 떼",
    news: "아스트로노미칸의 빛이 여러 성역에서 일시적으로 흐려지며 광란의 워프 폭풍과 이단 소요가 동시다발적으로 번졌다.",
    source: "Psychic Awakening / Imperium Nihilus"
  },
  {
    id: "epoch_necron_awakening",
    name: "네크론 툼 월드 연쇄 각성",
    shortName: "네크론 각성",
    enemy: "네크론 왕조 군단",
    news: "잊힌 제국 변경 행성들의 지각 아래 잠들어 있던 고대 네크론 거석들이 일제히 가동되며 침묵의 정복전이 시작되었다.",
    source: "Codex: Necrons / Pariah Nexus"
  },
  {
    id: "epoch_tyranid_tendril",
    name: "하이브 함대 심연 촉수 침공",
    shortName: "타이라니드 촉수",
    enemy: "하이브 함대 생체 군집",
    news: "은하 외곽 어둠에서 미지의 생체 함대 촉수가 쇄도하며 아스트로패스 합창대가 그림자 간섭으로 침묵했다.",
    source: "Codex: Tyranids / Leviathan"
  },
  {
    id: "epoch_chaos_black_crusade",
    name: "카오스 약탈 함대 연쇄 침탈",
    shortName: "카오스 연쇄 침탈",
    enemy: "배신자 군단 워밴드",
    news: "대균열 틈새를 뚫고 쏟아진 배신자 군단 함대들이 제국 보급선을 습격하며 각 성계의 요새를 위협하고 있다.",
    source: "Codex: Chaos Space Marines"
  },
  {
    id: "epoch_high_lords_schism",
    name: "테라 궁정 분열 — 칙령 암투기",
    shortName: "테라 궁정 위기",
    enemy: "부패 파벌과 사설 무장단",
    news: "테라 상층부 파벌 간 군수 배분과 성전 우선권을 둘러싼 대립이 격화되며 전 은하의 행정·보급 명령이 충돌하고 있다.",
    source: "Watchers of the Throne: The Regent's Shadow"
  }
];

export const FLAGSHIP_ARCS = [
  {
    id: "arc_inquisition_cell",
    title: "이단 세포와 총독부 암투",
    trees: ["inquisition", "arbites", "commissariat", "sororitas", "ecclesiarchy"],
    source: "Dark Heresy 2e: Core Rulebook / Eisenhorn"
  },
  {
    id: "arc_frontline_campaign",
    title: "성계 교두보 사수 전역",
    trees: ["militarum", "astartes", "grey_knights", "custodes", "imperial_knight", "commissariat", "sororitas"],
    source: "Codex: Astra Militarum / Only War"
  },
  {
    id: "arc_frontier_expedition",
    title: "변경 미지 성계 개척 원정",
    trees: ["rogue_trader", "navy", "navis_navigator", "governor"],
    source: "Rogue Trader Core Rulebook"
  },
  {
    id: "arc_archeotech_dig",
    title: "고대 아키오테크 · STC 유적 해독",
    trees: ["mechanicus", "administratum", "psyker", "civil"],
    source: "Codex: Adeptus Mechanicus / Forge of Mars"
  },
  {
    id: "arc_chaos_uprising",
    title: "지하 암흑 세포 봉기 모의",
    trees: ["chaos", "civil", "officio_assassinorum"],
    source: "Black Crusade Core Rulebook"
  }
];

export function matchFlagshipArcForState(state, career) {
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  const tree = (career && career.tree) || "civil";
  const cid = (career && career.id) || (state && state.careerId) || "child";
  const isChaos =
    tree === "chaos" ||
    tags.includes("heretic") ||
    tags.includes("chaos_aligned") ||
    cid === "underhive_ganger" ||
    cid === "underhive_boss" ||
    cid === "hive_crime_lord";
  if (isChaos) return FLAGSHIP_ARCS[4];
  if (["inquisition", "arbites"].includes(tree)) return FLAGSHIP_ARCS[0];
  if (["militarum", "astartes", "grey_knights", "custodes", "imperial_knight", "commissariat", "sororitas"].includes(tree)) {
    return FLAGSHIP_ARCS[1];
  }
  if (["rogue_trader", "navy", "navis_navigator", "governor"].includes(tree)) return FLAGSHIP_ARCS[2];
  if (["mechanicus", "administratum", "psyker"].includes(tree)) return FLAGSHIP_ARCS[3];
  if (tree === "ecclesiarchy") return FLAGSHIP_ARCS[0];
  if (tree === "officio_assassinorum") return FLAGSHIP_ARCS[0];
  return FLAGSHIP_ARCS[3];
}

function sanitizeSafeStr(val, maxLen = 120) {
  return typeof val === "string" ? val.trim().slice(0, maxLen) : "";
}

export function sanitizePhase2State(state, worldsList = [], randIntFn = null) {
  if (!state || typeof state !== "object") return;
  const pickInt = typeof randIntFn === "function" ? randIntFn : (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const worldSet = new Set(Array.isArray(worldsList) ? worldsList.map((w) => w.id) : []);

  state.quietStartYear = Number.isFinite(state.quietStartYear) ? Math.floor(state.quietStartYear) : null;
  state.lastFactionDutyYear = Number.isFinite(state.lastFactionDutyYear) ? Math.floor(state.lastFactionDutyYear) : -999;
  state.lastEpochEndYear = Number.isFinite(state.lastEpochEndYear) ? Math.floor(state.lastEpochEndYear) : -999;

  if (
    state.activeEpoch &&
    typeof state.activeEpoch === "object" &&
    !Array.isArray(state.activeEpoch) &&
    typeof state.activeEpoch.id === "string" &&
    typeof state.activeEpoch.name === "string"
  ) {
    state.activeEpoch = {
      id: sanitizeSafeStr(state.activeEpoch.id, 48),
      name: sanitizeSafeStr(state.activeEpoch.name, 80),
      shortName: sanitizeSafeStr(state.activeEpoch.shortName || state.activeEpoch.name, 36),
      startYear: Number.isFinite(state.activeEpoch.startYear) ? Math.floor(state.activeEpoch.startYear) : state.year,
      endYear: Number.isFinite(state.activeEpoch.endYear) ? Math.floor(state.activeEpoch.endYear) : state.year + 12,
      beatsSeen: Number.isFinite(state.activeEpoch.beatsSeen) ? Math.max(0, Math.floor(state.activeEpoch.beatsSeen)) : 0
    };
  } else {
    state.activeEpoch = null;
  }

  if (Array.isArray(state.activeArcs)) {
    const cleanArcs = [];
    const seenArcIds = new Set();
    for (const a of state.activeArcs) {
      if (!a || typeof a !== "object" || typeof a.id !== "string" || seenArcIds.has(a.id)) continue;
      seenArcIds.add(a.id);
      cleanArcs.push({
        id: sanitizeSafeStr(a.id, 48),
        title: sanitizeSafeStr(a.title || a.id, 80),
        step: clamp(Math.floor(Number(a.step) || 1), 1, 3),
        startedYear: Number.isFinite(a.startedYear) ? Math.floor(a.startedYear) : state.year,
        worldId: typeof a.worldId === "string" && (!worldSet.size || worldSet.has(a.worldId)) ? a.worldId : state.worldId
      });
      if (cleanArcs.length >= 2) break;
    }
    state.activeArcs = cleanArcs;
  } else {
    state.activeArcs = [];
  }

  if (Array.isArray(state.completedArcs)) {
    state.completedArcs = Array.from(
      new Set(state.completedArcs.filter((x) => typeof x === "string" && x.trim() && !FORBIDDEN_PROTO_KEYS.has(x)).map((x) => x.trim().slice(0, 48)))
    );
  } else {
    state.completedArcs = [];
  }

  if (Array.isArray(state.scheduledEvents)) {
    const cleanSched = [];
    for (const s of state.scheduledEvents) {
      if (!s || typeof s !== "object" || typeof s.kind !== "string") continue;
      cleanSched.push({
        id: sanitizeSafeStr(s.id || `sched_${cleanSched.length}`, 64),
        kind: sanitizeSafeStr(s.kind, 32),
        arcId: typeof s.arcId === "string" ? sanitizeSafeStr(s.arcId, 48) : null,
        step: Number.isFinite(s.step) ? clamp(Math.floor(s.step), 1, 3) : 1,
        actorKey: typeof s.actorKey === "string" ? sanitizeSafeStr(s.actorKey, 40) : null,
        dueYear: Number.isFinite(s.dueYear) ? Math.floor(s.dueYear) : state.year + 1,
        dueQuarter: Number.isFinite(s.dueQuarter) ? clamp(Math.floor(s.dueQuarter), 1, 3) : 1
      });
      if (cleanSched.length >= 8) break;
    }
    state.scheduledEvents = cleanSched;
  } else {
    state.scheduledEvents = [];
  }

  if (Array.isArray(state.memoryHooks)) {
    const cleanHooks = [];
    const seenH = new Set();
    for (const h of state.memoryHooks) {
      if (!h || typeof h !== "object" || typeof h.id !== "string" || !h.label || seenH.has(h.id)) continue;
      seenH.add(h.id);
      cleanHooks.push({
        id: sanitizeSafeStr(h.id, 64),
        label: sanitizeSafeStr(h.label, 48),
        category: sanitizeSafeStr(h.category || "일반", 24),
        statHint: sanitizeSafeStr(h.statHint || "any", 8),
        bonus: clamp(Math.floor(Number(h.bonus) || 4), 2, 8),
        year: Number.isFinite(h.year) ? Math.floor(h.year) : state.year,
        usesLeft: clamp(Math.floor(Number(h.usesLeft) || 1), 1, 3),
        lastUsedYear: Number.isFinite(h.lastUsedYear) ? Math.floor(h.lastUsedYear) : -999,
        leadText: sanitizeSafeStr(h.leadText || "", 120)
      });
      if (cleanHooks.length >= 8) break;
    }
    state.memoryHooks = cleanHooks;
  } else {
    state.memoryHooks = [];
  }

  if (state.worldLedger && typeof state.worldLedger === "object" && !Array.isArray(state.worldLedger)) {
    const cleanLedger = {};
    let wCount = 0;
    for (const [wid, entries] of Object.entries(state.worldLedger)) {
      if (FORBIDDEN_PROTO_KEYS.has(wid) || typeof wid !== "string") continue;
      if (worldSet.size && !worldSet.has(wid)) continue;
      if (!Array.isArray(entries)) continue;
      const cleanEntries = [];
      for (const e of entries) {
        if (!e || typeof e !== "object" || typeof e.summary !== "string" || !e.summary.trim()) continue;
        cleanEntries.push({
          year: Number.isFinite(e.year) ? Math.floor(e.year) : state.year,
          kind: sanitizeSafeStr(e.kind || "deed", 24),
          summary: sanitizeSafeStr(e.summary, 90)
        });
        if (cleanEntries.length >= 3) break;
      }
      if (cleanEntries.length > 0) {
        cleanLedger[wid] = cleanEntries;
        wCount += 1;
        if (wCount >= 12) break;
      }
    }
    state.worldLedger = cleanLedger;
  } else {
    state.worldLedger = {};
  }

  if (
    state.preparedCheck &&
    typeof state.preparedCheck === "object" &&
    !Array.isArray(state.preparedCheck) &&
    typeof state.preparedCheck.label === "string" &&
    Number.isFinite(state.preparedCheck.bonus)
  ) {
    state.preparedCheck = {
      label: sanitizeSafeStr(state.preparedCheck.label, 40),
      bonus: clamp(Math.floor(state.preparedCheck.bonus), 2, 10),
      expiresYear: Number.isFinite(state.preparedCheck.expiresYear) ? Math.floor(state.preparedCheck.expiresYear) : state.year + 6
    };
  } else {
    state.preparedCheck = null;
  }

  if (Array.isArray(state.recentStorylets)) {
    state.recentStorylets = state.recentStorylets
      .filter((x) => typeof x === "string" && x.trim())
      .slice(0, 8);
  } else {
    state.recentStorylets = [];
  }

  // state.actors 새니타이징 + state.bonds 양방향 백필
  const rawActors = state.actors && typeof state.actors === "object" && !Array.isArray(state.actors) ? state.actors : {};
  const cleanActors = {};
  const tagSet = new Set(Array.isArray(state.tags) ? state.tags : []);
  const bonds = state.bonds && typeof state.bonds === "object" ? state.bonds : {};
  for (const k of BOND_TAG_KEYS) {
    if (FORBIDDEN_PROTO_KEYS.has(k) || !tagSet.has(k)) continue;
    const raw = Object.prototype.hasOwnProperty.call(rawActors, k) ? rawActors[k] : null;
    const bondName =
      Object.prototype.hasOwnProperty.call(bonds, k) && typeof bonds[k] === "string" && bonds[k].trim()
        ? bonds[k].trim()
        : BOND_FALLBACK_NOUNS[k] || "동료";
    const isTransition = Boolean(BOND_TRANSITION_SOURCES[k]);
    const wId =
      raw && typeof raw.worldId === "string" && (!worldSet.size || worldSet.has(raw.worldId))
        ? raw.worldId
        : state.worldId;
    const defaultStatus = isTransition
      ? "deceased"
      : !COMPANION_BOND_SLOTS.has(k) && wId !== state.worldId
        ? "distant"
        : "active";
    cleanActors[k] = {
      name: sanitizeSafeStr((raw && raw.name) || bondName, 40),
      role: sanitizeSafeStr((raw && raw.role) || (BOND_FALLBACK_NOUNS[k] || "동료"), 32),
      worldId: wId,
      careerTag: sanitizeSafeStr((raw && raw.careerTag) || state.careerId, 36),
      metAge: raw && Number.isFinite(raw.metAge) ? clamp(Math.floor(raw.metAge), 0, 5000) : Math.max(0, (state.age || 0) - 2),
      status: raw && ["active", "distant", "deceased"].includes(raw.status) ? raw.status : defaultStatus,
      affinity: raw && Number.isFinite(raw.affinity) ? clamp(Math.floor(raw.affinity), -5, 10) : 2,
      nextBeatDueAge:
        raw && Number.isFinite(raw.nextBeatDueAge)
          ? clamp(Math.floor(raw.nextBeatDueAge), 6, 5500)
          : (state.age || 0) + pickInt(10, 16),
      lastBeatYear: raw && Number.isFinite(raw.lastBeatYear) ? Math.floor(raw.lastBeatYear) : -999
    };
  }
  state.actors = cleanActors;
}

export function syncActorsWithBonds(state, randIntFn = null) {
  if (!state || typeof state !== "object") return;
  const pickInt = typeof randIntFn === "function" ? randIntFn : (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  if (!state.actors || typeof state.actors !== "object" || Array.isArray(state.actors)) {
    state.actors = {};
  }
  const tagSet = new Set(Array.isArray(state.tags) ? state.tags : []);
  const bonds = state.bonds && typeof state.bonds === "object" ? state.bonds : {};

  // 제거된 bond_* 태그 정리
  for (const k of Object.keys(state.actors)) {
    if (!BOND_TAG_KEY_SET.has(k) || !tagSet.has(k)) {
      delete state.actors[k];
    }
  }
  // 활성 bond_* 태그 동기화
  for (const k of BOND_TAG_KEYS) {
    if (!tagSet.has(k)) continue;
    const bondName =
      Object.prototype.hasOwnProperty.call(bonds, k) && typeof bonds[k] === "string" && bonds[k].trim()
        ? bonds[k].trim()
        : BOND_FALLBACK_NOUNS[k] || "동료";
    const isTransition = Boolean(BOND_TRANSITION_SOURCES[k]);
    const existing = Object.prototype.hasOwnProperty.call(state.actors, k) ? state.actors[k] : null;
    if (!existing || typeof existing !== "object") {
      state.actors[k] = {
        name: bondName,
        role: BOND_FALLBACK_NOUNS[k] || "동료",
        worldId: state.worldId,
        careerTag: state.careerId || "child",
        metAge: Number.isFinite(state.age) ? state.age : 0,
        status: isTransition ? "deceased" : "active",
        affinity: 2,
        nextBeatDueAge: (state.age || 0) + pickInt(10, 16),
        lastBeatYear: -999
      };
    } else {
      existing.name = bondName;
      if (isTransition) existing.status = "deceased";
    }
  }
}

export function onWorldMovedActors(state, newWorldId) {
  if (!state || !state.actors || typeof state.actors !== "object" || !newWorldId) return;
  for (const [slot, act] of Object.entries(state.actors)) {
    if (!act || typeof act !== "object" || act.status === "deceased") continue;
    if (COMPANION_BOND_SLOTS.has(slot)) {
      act.worldId = newWorldId;
      act.status = "active";
    } else if (act.worldId === newWorldId) {
      act.status = "active";
    } else {
      act.status = "distant";
    }
  }
}

export function recordWorldDeed(state, worldId, kind, summary) {
  if (!state || !worldId || typeof summary !== "string" || !summary.trim()) return;
  if (!state.worldLedger || typeof state.worldLedger !== "object" || Array.isArray(state.worldLedger)) {
    state.worldLedger = {};
  }
  if (FORBIDDEN_PROTO_KEYS.has(worldId)) return;
  const cleanSummary = summary.trim().slice(0, 90);
  const existing = Array.isArray(state.worldLedger[worldId]) ? state.worldLedger[worldId] : [];
  if (existing.some((e) => e && e.summary === cleanSummary)) return;
  const next = [{ year: state.year || 0, kind: kind || "deed", summary: cleanSummary }, ...existing].slice(0, 3);
  state.worldLedger[worldId] = next;

  const keys = Object.keys(state.worldLedger);
  if (keys.length > 12) {
    const victim = keys.find((k) => k !== state.worldId && k !== state.homeWorldId && k !== worldId) || keys[0];
    if (victim) delete state.worldLedger[victim];
  }
}

export function recordMemoryHook(state, hook) {
  if (!state || !hook || typeof hook !== "object" || !hook.id || !hook.label) return;
  if (!Array.isArray(state.memoryHooks)) state.memoryHooks = [];
  const cleanId = sanitizeSafeStr(hook.id, 64);
  if (state.memoryHooks.some((h) => h && h.id === cleanId)) return;
  const item = {
    id: cleanId,
    label: sanitizeSafeStr(hook.label, 48),
    category: sanitizeSafeStr(hook.category || "일반", 24),
    statHint: sanitizeSafeStr(hook.statHint || "any", 8),
    bonus: clamp(Math.floor(Number(hook.bonus) || 5), 2, 8),
    year: Number.isFinite(state.year) ? state.year : 0,
    usesLeft: clamp(Math.floor(Number(hook.usesLeft) || 2), 1, 3),
    lastUsedYear: -999,
    leadText: sanitizeSafeStr(hook.leadText || "", 120)
  };
  state.memoryHooks.unshift(item);
  if (state.memoryHooks.length > 8) {
    state.memoryHooks = state.memoryHooks.slice(0, 8);
  }
}

export function createNarrativeDirectorModule(deps) {
  const {
    getWorld,
    getCareer,
    getCareerDisplayTitle,
    randInt,
    addLog,
    extractEventPremise
  } = deps;

  function scheduleEvent(state, spec) {
    if (!state || !spec || !spec.kind) return false;
    if (!Array.isArray(state.scheduledEvents)) state.scheduledEvents = [];
    const entry = {
      id: sanitizeSafeStr(spec.id || `sched_${spec.kind}_${state.year}_${randInt(10, 99)}`, 64),
      kind: sanitizeSafeStr(spec.kind, 32),
      arcId: spec.arcId ? sanitizeSafeStr(spec.arcId, 48) : null,
      step: Number.isFinite(spec.step) ? clamp(Math.floor(spec.step), 1, 3) : 1,
      actorKey: spec.actorKey ? sanitizeSafeStr(spec.actorKey, 40) : null,
      dueYear: Number.isFinite(spec.dueYear) ? Math.floor(spec.dueYear) : state.year + 2,
      dueQuarter: Number.isFinite(spec.dueQuarter) ? clamp(Math.floor(spec.dueQuarter), 1, 3) : 1
    };
    if (entry.arcId && state.scheduledEvents.some((s) => s.arcId === entry.arcId && s.step === entry.step)) {
      return false;
    }
    state.scheduledEvents.push(entry);
    state.scheduledEvents.sort((a, b) => (a.dueYear !== b.dueYear ? a.dueYear - b.dueYear : a.dueQuarter - b.dueQuarter));
    if (state.scheduledEvents.length > 8) state.scheduledEvents = state.scheduledEvents.slice(0, 8);
    return true;
  }

  function startArc(state, arcId = null, meta = null) {
    if (!state) return false;
    if (!Array.isArray(state.activeArcs)) state.activeArcs = [];
    if (!Array.isArray(state.completedArcs)) state.completedArcs = [];
    const career = getCareer(state.careerId);
    const arcDef =
      (arcId && FLAGSHIP_ARCS.find((a) => a.id === arcId)) ||
      matchFlagshipArcForState(state, career);
    if (!arcDef) return false;
    if (state.activeArcs.some((a) => a.id === arcDef.id) || state.completedArcs.includes(arcDef.id)) {
      return false;
    }
    if (state.activeArcs.length >= 2) return false;
    state.activeArcs.push({
      id: arcDef.id,
      title: arcDef.title,
      step: 1,
      startedYear: state.year,
      worldId: state.worldId
    });
    const delayQ = (meta && Number.isFinite(meta.delayQuarters) ? meta.delayQuarters : randInt(3, 6));
    const totalQ = (state.quarter || 1) - 1 + delayQ;
    scheduleEvent(state, {
      id: `sched_${arcDef.id}_2_${state.year}`,
      kind: "arc_beat",
      arcId: arcDef.id,
      step: 2,
      dueYear: state.year + Math.floor(totalQ / 3),
      dueQuarter: (totalQ % 3) + 1
    });
    return true;
  }

  function advanceArc(state, arcId, nextStep = null, complete = false) {
    if (!state || !arcId || !Array.isArray(state.activeArcs)) return false;
    const idx = state.activeArcs.findIndex((a) => a.id === arcId);
    if (idx === -1) return false;
    const arc = state.activeArcs[idx];
    const targetStep = Number.isFinite(nextStep) ? nextStep : arc.step + 1;
    if (complete || targetStep >= 3 && complete) {
      state.activeArcs.splice(idx, 1);
      if (!Array.isArray(state.completedArcs)) state.completedArcs = [];
      if (!state.completedArcs.includes(arcId)) state.completedArcs.push(arcId);
      return true;
    }
    arc.step = clamp(targetStep, 1, 3);
    if (arc.step === 2) {
      const delayQ = randInt(3, 5);
      const totalQ = (state.quarter || 1) - 1 + delayQ;
      scheduleEvent(state, {
        id: `sched_${arcId}_3_${state.year}`,
        kind: "arc_beat",
        arcId,
        step: 3,
        dueYear: state.year + Math.floor(totalQ / 3),
        dueQuarter: (totalQ % 3) + 1
      });
    }
    return true;
  }

  function hasScheduledBeatNearYear(state, targetYear) {
    if (!state) return false;
    const sched = Array.isArray(state.scheduledEvents) ? state.scheduledEvents : [];
    if (sched.some((s) => s && s.dueYear <= targetYear + 1)) return true;
    if (state.actors && typeof state.actors === "object") {
      for (const act of Object.values(state.actors)) {
        if (act && act.status !== "deceased" && Number.isFinite(act.nextBeatDueAge) && act.nextBeatDueAge <= state.age + 1) {
          return true;
        }
      }
    }
    if (targetYear >= 1030) {
      if (state.activeEpoch && targetYear >= state.activeEpoch.endYear) return true;
      if (!state.activeEpoch && (state.lastEpochEndYear < 0 || targetYear - state.lastEpochEndYear >= 26)) return true;
    }
    return false;
  }

  function buildArcBeatEvent(state, sched) {
    const arcDef = FLAGSHIP_ARCS.find((a) => a.id === sched.arcId) || FLAGSHIP_ARCS[0];
    const world = getWorld(state.worldId);
    const career = getCareer(state.careerId);
    const title = getCareerDisplayTitle(state, career);
    const step = sched.step || 2;
    const isChaos = career.tree === "chaos" || (state.tags || []).includes("heretic");

    if (arcDef.id === "arc_inquisition_cell") {
      const caps = (world && world.capabilities) || {};
      const isHarshNonCivic =
        !caps.hasCivicMarkets ||
        ["krieg", "baal", "fenris", "catachan", "generic_feral"].includes(world.id);
      const venuePhrase =
        world.id === "terra"
          ? "테라 하이 로드 직속 행정 구획 내부"
          : world.id === "mars"
          ? "화성의 아뎁투스 메카니쿠스 대포지 내부"
          : world.id === "voidborn"
          ? "성간 함대 핵심 지휘 함교와 항해 구획"
          : isHarshNonCivic
          ? `${world.name} 성역 방위 사령 거점 내부`
          : `${world.name} 행성 총독부 내부`;
      const culpritPhrase =
        world.id === "terra"
          ? "고위 정무관"
          : world.id === "mars"
          ? "이단 테크프리스트"
          : world.id === "voidborn"
          ? "선단 배교 사관"
          : isHarshNonCivic
          ? "배교 지휘관"
          : "반역 총독";
      const collateralPhrase =
        world.id === "voidborn"
          ? "수만 명의 선단 승조원"
          : world.id === "krieg"
          ? "수많은 크리그 예비 병력"
          : isHarshNonCivic
          ? "성역의 수많은 방위 병력과 주민"
          : "수백만 시민";
      const venueShort =
        world.id === "terra"
          ? "테라 행정 구획"
          : world.id === "mars"
          ? "화성 대포지"
          : world.id === "voidborn"
          ? "함대 지휘 구획"
          : isHarshNonCivic
          ? `${world.name} 방위 사령부`
          : `${world.name} 총독부`;
      if (step === 2) {
        return {
          id: `dyn_arc_${arcDef.id}_2_${state.year}`,
          isTimeline: false,
          category: "서사 아크",
          reqLabel: `${arcDef.title} · 제2막`,
          title: `[서사 아크 2막] ${venueShort}의 봉인 장부`,
          text: `${arcDef.title} 추적 끝에, 이단 비밀 결사에게 군수 통행증을 묵인한 배후가 ${venuePhrase}의 고위 참모진임이 드러났다. 이제 [${title}]로서 결정적 증거를 탈취해 정면 돌파할 순간이다.`,
          choices: [
            {
              label: `[지성 판정] ${venueShort} 전산 서고를 급습해 이단 자금 장부 원본을 확보한다`,
              check: { stat: "Int", diff: -6 },
              success: {
                text: `경비대의 포위망을 뚫고 ${venueShort} 참모진과 이단 세포의 비밀 결탁 서명본을 손에 넣었다!`,
                stats: { Int: 2, Inf: 2 },
                advanceArc: { id: arcDef.id, step: 2 },
                recordMemory: {
                  id: `mem_inq_ledger_${state.year}`,
                  label: "이단 결탁 장부 해독",
                  category: "수사",
                  statHint: "Int",
                  bonus: 5,
                  leadText: "예전에 탈취해 해독했던 비밀 장부의 암호 패턴이 지금 눈앞의 사건과 겹쳐 보였다."
                }
              },
              fail: {
                text: "매복한 사설 암살대의 총격 속에 간신히 핵심 좌표만 베낀 채 철수했다.",
                wounds: -12,
                advanceArc: { id: arcDef.id, step: 2 }
              }
            },
            {
              label: `[권위 · 교조] 공개 심문 위협으로 ${venueShort} 내부 고발자를 끌어낸다`,
              check: { stat: "Inf", diff: -4 },
              success: {
                text: "이단심문소의 이름 앞에 겁에 질린 서기관 하나가 흑막의 아지트 열쇠를 내놓았다.",
                stats: { Inf: 1, WP: 1 },
                align: { dogmatic: 2 },
                advanceArc: { id: arcDef.id, step: 2 }
              },
              fail: {
                text: "고발자가 입막음으로 제거되며 단서가 절반만 남았다. 그래도 최후의 소굴 위치는 좁혀졌다.",
                wounds: -8,
                advanceArc: { id: arcDef.id, step: 2 }
              }
            },
            {
              label: "정면 충돌을 피하고 주변 감시 초소의 순찰 일지만 추적해 제3막 결전을 준비한다",
              effect: {
                text: "시간이 다소 걸렸으나 병력 손실 없이 적 소굴의 외곽 방어 배치를 완전히 파악했다.",
                stats: { Int: 1 },
                grantPreparedCheck: { label: "결사 소굴 포위망", bonus: 6 },
                advanceArc: { id: arcDef.id, step: 2 }
              }
            }
          ],
          source: arcDef.source
        };
      }
      return {
        id: `dyn_arc_${arcDef.id}_3_${state.year}`,
        isTimeline: false,
        category: "서사 아크",
        reqLabel: `${arcDef.title} · 제3막 결전`,
        title: `[서사 아크 3막] 타락한 ${venueShort} 소탕과 후폭풍`,
        text: `드디어 ${venueShort} 깊은 곳에 숨은 이단 세포 본거지가 드러났다. ${culpritPhrase}의 비호 아래 워프 의식이 개시되기 직전, 그대의 결단이 ${collateralPhrase}의 운명을 가른다.`,
        choices: [
          {
            label: `[의지 판정] 결사의 핵심 제단을 파괴하고 ${culpritPhrase} 일당을 공개 처단한다`,
            check: { stat: "WP", diff: -10 },
            success: {
              text: `악마 소환 의식을 저지하고 ${culpritPhrase} 일당을 섬멸했다. ${venueShort} 전역에 배교자 숙청과 정화의 포고가 울려 퍼졌다.`,
              stats: { WP: 2, Inf: 3 },
              faith: isChaos ? 0 : 4,
              align: { dogmatic: 3 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} ${culpritPhrase} 및 이단 결사 숙청`,
              recordMemory: {
                id: `mem_inq_purge_${state.year}`,
                label: "이단 결사 청산의 위명",
                category: "수사",
                statHint: "Inf",
                bonus: 5,
                leadText: "거대한 배교 음모를 뿌리 뽑았던 단호한 결단이 여전히 그대의 눈빛에 서려 있다."
              }
            },
            fail: {
              text:
                world.id === "voidborn"
                  ? `제단은 붕괴시켰으나 워프 역류 속에 큰 상처를 입고 ${culpritPhrase} 잔당을 놓쳤다. 결국 함대 격실 일대가 전면 봉쇄되었다.`
                  : `제단은 붕괴시켰으나 워프 역류 속에 큰 상처를 입고 ${culpritPhrase} 잔당을 놓쳤다. 결국 행성 궤도 봉쇄가 선포되었다.`,
              wounds: -18,
              corruption: 3,
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 이단 의식 붕괴 및 구역 봉쇄`
            }
          },
          {
            label:
              world.id === "voidborn"
                ? "[자비 · 보호] 거주 격실 대피를 우선 엄호한 뒤 최소한의 교전으로 핵심만 제거한다"
                : "[자비 · 보호] 민간 거주 구획 대피를 우선 엄호한 뒤 최소한의 교전으로 핵심만 제거한다",
            effect: {
              text:
                world.id === "voidborn"
                  ? `함대 전면 격실 폐쇄와 어뢰 소각을 막아 ${collateralPhrase}의 생명을 지켜 냈고, 배후의 이단 수괴 역시 침묵시켰다.`
                  : caps.urbanLevel === "none" || caps.urbanLevel === "outpost"
                  ? `전초 구역 전면 숙청을 막아 ${collateralPhrase}의 생명을 지켜 냈고, 배후의 이단 수괴 역시 침묵시켰다.`
                  : `대규모 궤도 폭격을 막아 ${collateralPhrase}의 생명을 지켜 냈고, 배후의 이단 수괴 역시 침묵시켰다.`,
              stats: { Fel: 2, WP: 1 },
              faith: 2,
              align: { humane: 4 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed:
                world.id === "voidborn"
                  ? `${world.name} 거주 격실 구호 및 이단 수괴 제거`
                  : `${world.name} 민간 구획 구호 및 이단 수괴 제거`
            }
          }
        ],
        source: arcDef.source
      };
    }

    if (arcDef.id === "arc_frontline_campaign") {
      if (step === 2) {
        const eliteFrontHook =
          career && ["custodes", "grey_knights", "living_saint", "imperial_knight"].includes(career.tree)
            ? `${world.name} 주전선 후방 교두보의 병참·보급 통로가 적의 측방 기습으로 끊길 위기에 놓였다. [${title}]의 위압적인 돌파와 지휘가 전선의 사활을 가른다.`
            : `${world.name} 전선 교두보의 탄약과 의료 보급선이 적의 측방 기습으로 끊길 위기에 놓였다. [${title}]의 지휘와 돌파가 없다면 전선이 붕괴한다.`;
        const supplyConveyance = world.id === "voidborn" ? "보급 셔틀" : "보급 트럭";
        return {
          id: `dyn_arc_${arcDef.id}_2_${state.year}`,
          isTimeline: false,
          category: "서사 아크",
          reqLabel: `${arcDef.title} · 제2막`,
          title: `[서사 아크 2막] 포위된 보급선과 ${world.name} 돌파전`,
          text: eliteFrontHook,
          choices: [
            {
              label: "[백병 · 강행 돌파] 선봉 부대를 이끌고 적 매복 거점을 정면 격파한다",
              check: { stat: "WS", diff: -6 },
              success: {
                text: "기습 부대를 분쇄하고 탄약 수송 행렬을 무사히 본진으로 이끌었다.",
                stats: { WS: 2, T: 1 },
                advanceArc: { id: arcDef.id, step: 2 },
                recordMemory: {
                  id: `mem_front_break_${state.year}`,
                  label: "포위망 돌파의 전술 감각",
                  category: "전투",
                  statHint: "WS",
                  bonus: 5,
                  leadText: "포위된 보급로를 피로 뚫어 냈던 돌파전의 감각이 몸에 생생히 배어 있다."
                }
              },
              fail: {
                text: `격전 끝에 ${supplyConveyance} 절반만 구출하고 깊은 전상을 입었다.`,
                wounds: -14,
                advanceArc: { id: arcDef.id, step: 2 }
              }
            },
            {
              label: "화력 지원 좌표를 정비해 우회 야간 수송로를 확보한다",
              effect: {
                text: "병력을 보존한 채 예비 보급로를 열어 최후 반격의 발판을 다졌다.",
                stats: { Int: 1 },
                grantPreparedCheck: { label: "전선 반격 화력 정렬", bonus: 6 },
                advanceArc: { id: arcDef.id, step: 2 }
              }
            }
          ],
          source: arcDef.source
        };
      }
      return {
        id: `dyn_arc_${arcDef.id}_3_${state.year}`,
        isTimeline: false,
        category: "서사 아크",
        reqLabel: `${arcDef.title} · 제3막 결전`,
        title: `[서사 아크 3막] ${world.name} 요새 최후 공세`,
        text: `전 전선의 포화가 ${world.name} 중심 요새로 집중되었다. 적 사령부 지휘탑을 무너뜨려 수개월간의 소모전을 끝낼 최후 공세 시간이다.`,
        choices: [
          {
            label: "[사격 · 전술 지휘] 집중 포격과 선봉 돌격으로 적 지휘탑을 함락시킨다",
            check: { stat: "BS", diff: -8 },
            success: {
              text: "황제의 깃발이 폐허가 된 적 지휘탑 위에 꽂혔다. 성계 방위선이 마침내 탈환되었다!",
              stats: { BS: 2, Inf: 3 },
              align: { dogmatic: 2 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 성계 교두보 최후 공세 승리`,
              recordMemory: {
                id: `mem_front_win_${state.year}`,
                label: "성계 탈환전의 훈장",
                category: "전투",
                statHint: "BS",
                bonus: 5,
                leadText: "대포병 사격과 돌격 신호를 맞추던 성계 탈환전의 기억이 되살아난다."
              }
            },
            fail: {
              text: "치열한 시가전 끝에 전선을 지켜 냈으나 뼈아픈 부상과 희생이 뒤따랐다.",
              wounds: -16,
              stats: { T: 1 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 전선 결사 방어`
            }
          },
          {
            label: "전열의 부상병 철수를 엄호하며 방어선을 안전하게 고착시킨다",
            effect: {
              text: "무리한 돌격을 접고 수많은 전우의 생명을 지킨 채 전역의 주도권을 지켰다.",
              stats: { WP: 2 },
              align: { humane: 3 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 전역 방어선 보존 및 부상병 철수`
            }
          }
        ],
        source: arcDef.source
      };
    }

    if (arcDef.id === "arc_frontier_expedition") {
      const isRogueTrader = career.tree === "rogue_trader" || (state.tags || []).includes("rogue_trader");
      const warrantPhrase = isRogueTrader ? "무역 영장" : "제국 성간 항행 칙령";
      const warrantBanner = isRogueTrader ? "무역 영장" : "개척 깃발";
      if (step === 2) {
        return {
          id: `dyn_arc_${arcDef.id}_2_${state.year}`,
          isTimeline: false,
          category: "서사 아크",
          reqLabel: `${arcDef.title} · 제2막`,
          title: `[서사 아크 2막] 미지 성계의 해적 매복`,
          text: `변경 미지 성계의 새로운 교역 항로를 측량하던 중, 암초 지대에 매복해 있던 외계 해적 순양함대가 기함의 앞길을 막아섰다.`,
          choices: [
            {
              label: "[교섭 · 기만] 제국 해군 호위대 증원을 가장한 무전으로 상대를 물러서게 한다",
              check: { stat: "Fel", diff: -6 },
              success: {
                text: "대담한 심리전과 함대 위장 신호에 속은 해적 함대가 교전을 피하고 성계 외곽으로 물러났다.",
                stats: { Fel: 2, Inf: 1 },
                advanceArc: { id: arcDef.id, step: 2 }
              },
              fail: {
                text: "기만이 간파되어 어뢰 포화 속에서 급속 기동으로 선체를 빼내야 했다.",
                wounds: -12,
                advanceArc: { id: arcDef.id, step: 2 }
              }
            },
            {
              label: "소행성대 우회 항로를 계산해 교전을 피하고 항해 일지를 보전한다",
              effect: {
                text: "치밀한 성도 계산으로 함대 손실 없이 다음 항로 좌표를 확보했다.",
                stats: { Int: 1 },
                grantPreparedCheck: { label: "변경 항해 측량 완성", bonus: 6 },
                advanceArc: { id: arcDef.id, step: 2 }
              }
            }
          ],
          source: arcDef.source
        };
      }
      return {
        id: `dyn_arc_${arcDef.id}_3_${state.year}`,
        isTimeline: false,
        category: "서사 아크",
        reqLabel: `${arcDef.title} · 제3막 결실`,
        title: `[서사 아크 3막] 변경 교역 항로의 봉인 개척`,
        text: `험난한 워프 지대를 건너 풍요로운 광물 위성과 고대 우주 정거장의 궤도에 닿았다. ${warrantPhrase}의 이름으로 제국 판도를 넓힐 순간이다.`,
        choices: [
          {
            label: `[권위 판정] ${isRogueTrader ? "무역 영장 깃발" : warrantBanner}을 꽂고 독점 채굴·교역 거점을 선포한다`,
            check: { stat: "Inf", diff: -8 },
            success: {
              text: "새로운 성간 교역 거점이 제국 성도에 공식 등재되며 막대한 부와 명성이 쏟아졌다!",
              stats: { Inf: 3, Fel: 2 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 방면 변경 교역 항로 개척`,
              recordMemory: {
                id: `mem_rt_charter_${state.year}`,
                label: "미지 성계 영장 개척",
                category: "항해",
                statHint: "Fel",
                bonus: 5,
                leadText: "미지의 변경 성계에 제국 교역 항로를 열어젖혔던 노련함이 협상장에 감돈다."
              }
            },
            fail: {
              text: "경쟁 상단과의 마찰로 수익 일부를 양보했으나 신규 항로 좌표만은 지켜 냈다.",
              stats: { Int: 1 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 변경 항로 좌표 확보`
            }
          },
          {
            label: "안정적 보급 기지 구축과 현지 개척민 보호 협약을 우선 체결한다",
            effect: {
              text: "과욕을 피하고 오래 버틸 수 있는 든든한 변경 보급 전초를 완성했다.",
              stats: { Fel: 1, WP: 1 },
              align: { humane: 3 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 변경 보급 기지 확립`
            }
          }
        ],
        source: arcDef.source
      };
    }

    if (arcDef.id === "arc_archeotech_dig") {
      const isVoidSite = world.id === "voidborn";
      if (step === 2) {
        return {
          id: `dyn_arc_${arcDef.id}_2_${state.year}`,
          isTimeline: false,
          category: "서사 아크",
          reqLabel: `${arcDef.title} · 제2막`,
          title: isVoidSite
            ? `[서사 아크 2막] 표류 우주 폐허의 고대 방화벽`
            : `[서사 아크 2막] 봉인된 지하 성소의 고대 방화벽`,
          text: isVoidSite
            ? `표류 중인 고대 우주 폐허의 봉인 격실에서 인류 암흑기 시절의 연산 코어가 깨어나며 치명적인 자동 방어 포탑과 독가스를 가동했다.`
            : `${world.name} 지하 깊은 유적에서 인류 암흑기 시절의 연산 코어가 깨어나며 치명적인 자동 방어 포탑과 독가스를 가동했다.`,
          choices: [
            {
              label: "[지성 판정] 고대 이진법 찬가와 복호화 프로토콜로 방어망을 정지시킨다",
              check: { stat: "Int", diff: -6 },
              success: {
                text: "고대 기계령이 순순히 잠잠해지며 핵심 데이터 저장고의 봉인이 열렸다.",
                stats: { Int: 2, WP: 1 },
                advanceArc: { id: arcDef.id, step: 2 }
              },
              fail: {
                text: "방어망 해킹 도중 전기 충격과 방사능 누출을 맞고 한 걸음 물러섰다.",
                wounds: -12,
                advanceArc: { id: arcDef.id, step: 2 }
              }
            },
            {
              label: "전력 도관만 물리적으로 차단하고 안전한 접근 경로를 확보한다",
              effect: {
                text: "위험한 코어 직결을 피하고 유적 핵심부로 들어갈 틈새를 열어 두었다.",
                stats: { T: 1 },
                grantPreparedCheck: { label: "유적 봉인 해석 준비", bonus: 6 },
                advanceArc: { id: arcDef.id, step: 2 }
              }
            }
          ],
          source: arcDef.source
        };
      }
      return {
        id: `dyn_arc_${arcDef.id}_3_${state.year}`,
        isTimeline: false,
        category: "서사 아크",
        reqLabel: `${arcDef.title} · 제3막 결단`,
        title: `[서사 아크 3막] 고대 STC 단편의 귀속`,
        text: isVoidSite
          ? `녹슨 격벽을 열어젖힌 고대 우주 폐허 봉인 격실 중앙에서 온전한 고대 STC 설계 파편이 빛을 뿜고 있다. 화성에 바칠 것인가, 스스로 연구할 것인가.`
          : `먼지를 털어 낸 석실 중앙에서 온전한 고대 STC 설계 파편이 빛을 뿜고 있다. 화성에 바칠 것인가, 스스로 연구할 것인가.`,
        choices: [
          {
            label: "[지성 판정] STC 파편을 무결성 손상 없이 적출해 정식 교단 보고서로 봉헌한다",
            check: { stat: "Int", diff: -8 },
            success: {
              text: "고대 설계 도면이 한 점 손상 없이 회수되어 화성과 성역 전체의 극찬을 받았다!",
              stats: { Int: 3, Inf: 2 },
              align: { dogmatic: 2 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 고대 STC 설계 파편 회수`,
              recordMemory: {
                id: `mem_stc_arc_${state.year}`,
                label: "고대 STC 유물 복호화",
                category: "기계",
                statHint: "Int",
                bonus: 5,
                leadText: "고대 암흑기 설계도를 직접 해독해 냈던 정밀한 사고가 다시 가동된다."
              }
            },
            fail: {
              text: "저장 매체가 절반가량 손상되었으나 남은 핵심 설계 청사진만은 확보했다.",
              wounds: -10,
              stats: { Int: 1 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 고대 아키오테크 파편 발굴`
            }
          },
          {
            label: "외부 보고를 늦추고 실무에 유용한 방어 장비 개량안만 안전하게 복제한다",
            effect: {
              text: "불필요한 권력 다툼에 휘말리지 않고 현장에 쓰일 알짜 기술 지식을 손에 넣었다.",
              stats: { Int: 2 },
              align: { ruthless: 1 },
              advanceArc: { id: arcDef.id, step: 3, complete: true },
              recordWorldDeed: `${world.name} 아키오테크 실전 개량 기록`
            }
          }
        ],
        source: arcDef.source
      };
    }

    // arc_chaos_uprising
    const isChaosArc =
      isChaos ||
      (state.tags || []).includes("chaos_aligned") ||
      (state.tags || []).includes("daemon_prince");
    const capsUprising = (world && world.capabilities) || {};
    const checkpointLabel =
      !capsUprising.hasCivicMarkets || (career && ["chaos_lord", "daemon_prince"].includes(career.id))
        ? "방위 경계 초소"
        : "아르비테스";
    if (step === 2) {
      return {
        id: `dyn_arc_${arcDef.id}_2_${state.year}`,
        isTimeline: false,
        category: "서사 아크",
        reqLabel: `${arcDef.title} · 제2막`,
        title: isChaosArc
          ? `[서사 아크 2막] 치안망 교란과 은밀한 병기고 탈취`
          : `[서사 아크 2막] 경비망 교란과 암시장 무기고 탈취`,
        text: isChaosArc
          ? `${world.name} 하층 구역의 봉기를 앞두고 제국 ${checkpointLabel}와 방위군의 경계망이 좁혀 오고 있다. 무기고를 먼저 털어야 결행할 수 있다.`
          : `${world.name} 하층 카르텔 봉기를 앞두고 ${checkpointLabel}와 단속대의 포위망이 좁혀 오고 있다. 암시장 무기고를 먼저 장악해야 판을 뒤집는다.`,
        choices: [
          {
            label: isChaosArc
              ? "[민첩 · 암살] 경비 초소 통신선을 끊고 병기고 탄약고를 기습한다"
              : "[민첩 · 침투] 단속 초소 통신선을 끊고 암시장 무기고를 기습한다",
            check: { stat: "Ag", diff: -6 },
            success: {
              text: isChaosArc
                ? "단 한 발의 경보탄도 쏘지 못하게 제압하고 중화기와 폭약을 빼돌렸다."
                : "경보가 울리기 전에 단속조를 묶어 두고 중화기와 탄약 상자를 챙겼다.",
              stats: { Ag: 2, WS: 1 },
              align: { ruthless: 2 },
              advanceArc: { id: arcDef.id, step: 2 }
            },
            fail: {
              text: isChaosArc
                ? "경비대의 반격에 부상을 입었으나 밀교단 잠복 거점은 지켜 냈다."
                : "단속대의 반격에 부상을 입었으나 조직의 잠복 거점은 지켜 냈다.",
              wounds: -14,
              advanceArc: { id: arcDef.id, step: 2 }
            }
          },
          {
            label: "미끼 소요를 일으켜 치안 병력을 돌린 뒤 그림자 속에 숨는다",
            effect: {
              text: "치안대의 시선을 완벽히 분산시키며 봉기 당일의 돌파구를 확보했다.",
              stats: { Int: 1 },
              grantPreparedCheck: { label: "봉기 기습 주도권", bonus: 6 },
              advanceArc: { id: arcDef.id, step: 2 }
            }
          }
        ],
        source: arcDef.source
      };
    }
    return {
      id: `dyn_arc_${arcDef.id}_3_${state.year}`,
      isTimeline: false,
      category: "서사 아크",
      reqLabel: `${arcDef.title} · 제3막 결전`,
      title: isChaosArc
        ? `[서사 아크 3막] ${world.name} 그림자 봉기와 워프의 응답`
        : `[서사 아크 3막] ${world.name} 하층 봉기와 카르텔 장악`,
      text: isChaosArc
        ? `결전의 밤이 밝았다. 하층 구획의 지하 세포들이 일제히 봉화 신호를 기다리며 [${title}]의 명령만을 바라보고 있다.`
        : `결전의 밤이 밝았다. 하층 거리의 무장 조직원들이 일제히 결행 신호를 기다리며 [${title}]의 명령만을 바라보고 있다.`,
      choices: [
        {
          label: isChaosArc
            ? "[백병 · 강습] 방위군 지휘소를 급습해 구역 전체를 장악한다"
            : "[위압 · 강습] 경쟁 파벌 본거지와 구역 통제소를 급습해 장악한다",
          check: { stat: "WS", diff: -8 },
          success: {
            text: isChaosArc
              ? "피로 물든 구역 지휘소를 점령하고 지하 세계와 워밴드 사이에 불멸의 악명을 떨쳤다!"
              : "경쟁 세력과 치안 초소를 모두 굴복시키고 하층 암흑가의 새로운 패권을 세웠다!",
            stats: { WS: 2, Inf: 3 },
            corruption: isChaosArc ? 4 : 0,
            align: { ruthless: 3 },
            advanceArc: { id: arcDef.id, step: 3, complete: true },
            recordWorldDeed: isChaosArc
              ? `${world.name} 암흑 봉기 및 지하 구역 장악`
              : `${world.name} 하층 카르텔 패권 장악`,
            recordMemory: {
              id: `mem_chaos_uprise_${state.year}`,
              label: isChaosArc ? "그림자 봉기의 전율" : "하층 카르텔 장악",
              category: isChaosArc ? "전투" : "암흑",
              statHint: "WS",
              bonus: 5,
              leadText: isChaosArc
                ? "제국 수비망을 안쪽에서부터 무너뜨렸던 지하 봉기의 기세가 손끝에 남았다."
                : "지하 무장 세력 전체를 손아귀에 넣었던 결전의 기세가 손끝에 남았다."
            }
          },
          fail: {
            text: "토벌군의 중화기 지원에 밀려 뼈아픈 손실을 입고 암흑 속으로 흩어졌다.",
            wounds: -18,
            advanceArc: { id: arcDef.id, step: 3, complete: true },
            recordWorldDeed: isChaosArc
              ? `${world.name} 지하 봉기 후퇴`
              : `${world.name} 하층 파벌 교전 후 잠적`
          }
        },
        {
          label: isChaosArc
            ? "약탈품과 신도 핵심만 거둬들인 채 정예 토벌이 오기 전 잠적한다"
            : "자금과 핵심 조직원만 챙긴 채 대규모 진압이 오기 전 잠적한다",
          effect: {
            text: "헛된 소모전을 피해 실리와 생존을 챙기고 다음 성역으로 세력을 옮겼다.",
            stats: { Ag: 2, Inf: 1 },
            align: { ruthless: 2 },
            advanceArc: { id: arcDef.id, step: 3, complete: true },
            recordWorldDeed: isChaosArc
              ? `${world.name} 암흑 세포 물자 탈취 후 잠적`
              : `${world.name} 암시장 물자 탈취 후 잠적`
          }
        }
      ],
      source: arcDef.source
    };
  }

  function buildActorBeatEvent(state, slot, actor) {
    const world = getWorld(state.worldId);
    const actorWorld = getWorld(actor.worldId || state.worldId);
    const isDistant = actor.status === "distant" && actorWorld.id !== world.id;
    const isKrieg = state.homeWorldId === "krieg";
    const name = actor.name || BOND_FALLBACK_NOUNS[slot] || "동료";
    const nameWithSubj = `${name}${josa(name, "이/가")}`;
    const nameWithCom = `${name}${josa(name, "와/과")}`;

    if (slot === "bond_rival") {
      return {
        id: `dyn_actor_${slot}_${state.year}`,
        isTimeline: false,
        category: "인연 숙명",
        reqLabel: `${name} 서사 결말`,
        title: isDistant ? `먼 성역에서 날아온 정적 ${name}의 도전장` : `숙명의 정적 ${nameWithCom}의 재회`,
        text: isDistant
          ? `${actorWorld.name}에 남아 있던 오랜 정적 ${nameWithSubj} 그대의 명성을 좇아 기밀 암투 또는 결전의 서한을 보내왔다. 이제 오랜 악연에 매듭을 지을 때다.`
          : `세월을 건너 다시 마주 선 정적 ${name}의 눈빛에는 적의와 함께 오랜 세월이 남긴 묘한 경의가 섞여 있었다.`,
        choices: [
          {
            label: "[의지 판정] 오랜 경쟁과 악연을 정면 승부로 끝맺고 서로를 인정한다",
            check: { stat: "WP", diff: -4 },
            success: {
              text: `${nameWithCom}의 오랜 대립이 마침내 승패를 넘어선 상호 경의로 승화되었다.`,
              stats: { WP: 2, Inf: 1 },
              addTags: ["bond_rival_resolved"],
              removeTags: ["bond_rival"],
              recordMemory: {
                id: `mem_rival_${state.year}`,
                label: `${nameWithCom}의 숙명 결말`,
                category: "인연",
                statHint: "WP",
                bonus: 5,
                leadText: `오랜 정적 ${nameWithCom} 매듭지었던 치열한 승부의 기억이 마음을 단단히 붙든다.`
              }
            },
            fail: {
              text: "거친 설전과 암투 끝에 깊은 피로만 남았으나, 더는 서로의 발목을 잡지 않기로 했다.",
              wounds: -8,
              addTags: ["bond_rival_resolved"],
              removeTags: ["bond_rival"]
            }
          },
          {
            label: "서로의 길을 인정하고 무언의 휴전을 받아들인다",
            effect: {
              text: `${nameWithCom} 말없이 고개를 끄덕이며 각자의 성역으로 돌아섰다.`,
              stats: { Int: 1 },
              addTags: ["bond_rival_resolved"],
              removeTags: ["bond_rival"]
            }
          }
        ],
        source: "Dark Heresy 2e: Roleplay & Nemesis Bonds"
      };
    }

    if (slot === "bond_mentor") {
      return {
        id: `dyn_actor_${slot}_${state.year}`,
        isTimeline: false,
        category: "인연 유훈",
        reqLabel: `${name} 서사 결말`,
        title: isDistant ? `옛 스승 ${name}의 마지막 전언` : `노쇠한 스승 ${nameWithCom}의 작별`,
        text: isDistant
          ? `${actorWorld.name}에서 긴 세월을 보낸 스승 ${nameWithSubj} 이제 마지막 소임을 앞두고 자신의 낡은 수첩과 유훈을 그대에게 전해 왔다.`
          : `오래전 그대를 이끌어 주었던 스승 ${nameWithSubj} 이제 쇠약해진 숨을 고르며 마지막 가르침을 전하려 한다.`,
        choices: [
          {
            label: "[지성 · 경청] 스승의 마지막 기록과 가르침을 가슴에 깊이 새긴다",
            effect: {
              text: `스승 ${name}의 가르침은 이제 그대의 신념이 되어 끝없이 이어진다.`,
              stats: { Int: 2, WP: 2 },
              faith: 3,
              addTags: ["bond_mentor_legacy"],
              removeTags: ["bond_mentor"],
              recordMemory: {
                id: `mem_mentor_${state.year}`,
                label: `스승 ${name}의 유훈`,
                category: "인연",
                statHint: "Int",
                bonus: 5,
                leadText: `옛 스승 ${nameWithSubj} 남긴 마지막 수첩의 구절이 머릿속에 또렷이 떠오른다.`
              }
            }
          }
        ],
        source: "Dark Heresy 2e: Mentor Legacy"
      };
    }

    if (slot === "bond_family" || slot === "bond_heir") {
      const labelWord = slot === "bond_heir" ? "후계자" : "배우자";
      const metAge = Number.isFinite(actor && actor.metAge) ? actor.metAge : (state.age || 0);
      const elapsed = (state.age || 0) - metAge;
      const farewellLimit = slot === "bond_heir" ? 85 : 65;
      if (elapsed >= farewellLimit) {
        actor.status = "deceased";
        const isHeir = slot === "bond_heir";
        const farewellTitle = isDistant
          ? `${actorWorld.name}에서 닿은 ${labelWord} ${name}의 마지막 전언`
          : `${labelWord} ${name}의 마지막 숨결`;
        const farewellText = isDistant
          ? isHeir
            ? `긴 세월이 흘러 ${actorWorld.name}에서 가문과 뜻을 지켜 온 필멸자 ${labelWord} ${nameWithSubj} 노환으로 영면했고, 남은 후손들이 그 인장을 이어받았다는 마지막 아스트로패스 부고가 도착했다.`
            : `세월이 무상하게 흘러 ${actorWorld.name}에 남아 평생을 지켜 온 필멸자 ${labelWord} ${nameWithSubj} 노환으로 영면했다는 마지막 아스트로패스 부고와 낡은 성유물 반지가 도착했다.`
          : isHeir
            ? `장구한 세월의 끝에서, 한평생 가문과 사명을 이어 온 필멸자 ${labelWord} ${nameWithSubj} 백발이 성성한 얼굴로 마지막 인사와 인장을 건네고 조용히 황제의 품으로 떠났다.`
            : `장구한 세월을 건너온 그대의 곁에서, 평생을 함께해 온 필멸자 ${labelWord} ${nameWithSubj} 주름진 손을 잡은 채 조용히 황제의 품으로 떠났다.`;
        const memKey = isHeir ? `mem_heir_${state.year}` : `mem_family_${state.year}`;
        const memLead = isHeir
          ? `먼 옛날 세상을 떠난 ${labelWord} ${nameWithSubj} 남긴 가문의 인장이 손끝에서 묵직하게 울린다.`
          : `먼 옛날 세상을 떠난 ${labelWord} ${nameWithSubj} 남긴 낡은 부적의 온기가 가슴을 붙잡아 준다.`;
        return {
          id: `dyn_actor_${slot}_farewell_${state.year}`,
          isTimeline: false,
          category: "인연 작별",
          reqLabel: `${labelWord} ${name} 영면`,
          title: farewellTitle,
          text: farewellText,
          choices: [
            {
              label: `${name}의 이름을 촛불 앞에 새기고 오랜 동행에 마지막 묵념을 올린다`,
              effect: {
                text: `${labelWord} ${nameWithSubj} 남긴 온기는 이제 사라지지 않는 기억이 되어 긴 세월을 지탱한다.`,
                stats: { WP: 2, Fel: 1 },
                faith: 4,
                removeTags: [slot],
                recordMemory: {
                  id: memKey,
                  label: `${name}의 마지막 기억`,
                  category: "인연",
                  statHint: "WP",
                  bonus: 5,
                  leadText: memLead
                }
              }
            },
            {
              label: `남겨진 유품을 봉인하고 슬픔을 삼킨 채 제국의 의무에 집중한다`,
              effect: {
                text: `긴 애도의 시간은 사치다. ${name}의 유품을 품에 갈무리한 채 다시 앞을 향해 걸었다.`,
                stats: { WP: 3, Inf: 1 },
                removeTags: [slot],
                grantPreparedCheck: { label: `${name}의 마지막 유훈`, bonus: 5 }
              }
            }
          ],
          source: "Rogue Trader / Imperium Domestic Correspondence"
        };
      }
      return {
        id: `dyn_actor_${slot}_${state.year}`,
        isTimeline: false,
        category: "인연 소식",
        reqLabel: `${labelWord} ${name}`,
        title: isDistant ? `${actorWorld.name}에서 닿은 ${labelWord} ${name}의 서신` : `${labelWord} ${nameWithCom}의 재회`,
        text: isDistant
          ? `${actorWorld.name}에 남아 가문과 삶을 지키는 ${labelWord} ${nameWithSubj} 천신만고 끝에 보낸 아스트로패스 서신과 작은 성유물 부적이 도착했다.`
          : `바쁜 제국 복무 틈바구니에서 잠깐의 휴식을 얻어 ${labelWord} ${nameWithCom} 마주 앉아 서로의 무사를 확인했다.`,
        choices: [
          {
            label: isDistant
              ? "감사의 답신과 함께 앞날의 무사를 기원하며 마음을 다잡는다"
              : "서로의 안부를 나누며 앞날의 무사를 기원하고 마음을 다잡는다",
            effect: {
              text: `${labelWord} ${name}의 안부를 확인한 그대는 다시 제국의 거친 세월을 버틸 힘을 얻었다.`,
              stats: { WP: 2, Fel: 1 },
              wounds: 8,
              align: isKrieg ? {} : { humane: 2 }
            }
          },
          {
            label: isDistant
              ? "전선에 쓰일 정예 보급품과 호위 지원금을 몰래 송금한다"
              : "정예 보급품과 호위 지원금을 직접 건네며 든든한 뒷받침을 약속한다",
            effect: {
              text: isDistant
                ? `그대의 든든한 뒷받침 덕분에 ${nameWithSubj} ${actorWorld.name}에서 무사히 위기를 넘겼다.`
                : `그대의 아낌없는 지원 덕분에 ${nameWithSubj} 흔들리지 않는 기반을 다질 수 있었다.`,
              stats: { Inf: 1, WP: 1 },
              grantPreparedCheck: { label: `${nameWithCom}의 연대감`, bonus: 5 }
            }
          }
        ],
        source: "Rogue Trader / Imperium Domestic Correspondence"
      };
    }

    const isHereticPact = slot === "bond_heretic_pact";
    const canOathFulfill = Boolean(BOND_TRANSITION_SOURCES.bond_oath_fulfilled && BOND_TRANSITION_SOURCES.bond_oath_fulfilled.includes(slot));
    const roleLabel = isKrieg ? "전우" : (BOND_FALLBACK_NOUNS[slot] || "동료");
    const actorDisplay =
      name.startsWith("형제 ") || name.startsWith("병사 ") ? name : `${roleLabel} ${name}`;
    const actorDisplaySubj = `${actorDisplay}${josa(actorDisplay, "이/가")}`;
    const actorDisplayCom = `${actorDisplay}${josa(actorDisplay, "와/과")}`;
    return {
      id: `dyn_actor_${slot}_${state.year}`,
      isTimeline: false,
      category: "인연 재회",
      reqLabel: actorDisplay,
      title: isDistant ? `${actorWorld.name}에서 온 ${name}의 긴급 전언` : `${actorDisplayCom}의 위기 극복`,
      text: isDistant
        ? `${actorWorld.name} 방면에서 복무하던 ${actorDisplaySubj} 위급한 합동 첩보와 함께 오랜 맹세를 잊지 않았음을 전해 왔다.`
        : `긴 세월을 건너 다시 어깨를 맞댄 ${actorDisplayCom} 예상치 못한 매복 위기를 함께 헤쳐 나갈 때가 왔다.`,
      choices: [
        {
          label: `[의지 판정] 끝까지 등을 맡기고 ${nameWithCom}의 서약을 완수한다`,
          check: { stat: "WP", diff: -4 },
          success: Object.assign(
            {
              text: `${nameWithCom}의 맹세는 세월과 거리를 넘어 마침내 흔들리지 않는 전우애로 완성되었다.`,
              stats: { WP: 2, WS: 1 },
              recordMemory: {
                id: `mem_oath_${state.year}`,
                label: `${nameWithCom}의 서약`,
                category: "인연",
                statHint: "WP",
                bonus: 5,
                leadText: `${nameWithCom} 죽음의 고비를 넘기며 다졌던 서약이 흔들리는 마음을 붙잡아 준다.`
              }
            },
            canOathFulfill && (state.age || 0) >= 35
              ? { addTags: ["bond_oath_fulfilled"], removeTags: [slot] }
              : null
          ),
          fail: {
            text: `난전 속에서 부상을 입었으나 ${nameWithSubj} 끝내 무사히 위기를 빠져나왔다.`,
            wounds: -10
          }
        },
        {
          label: isHereticPact ? "약탈품과 암호를 나누며 다음 음모를 기약한다" : "조용히 안부를 확인하고 후일을 기약하며 물러난다",
          effect: {
            text: `${nameWithCom} 짧은 인사 끝에 각자의 임무 위치로 복귀했다.`,
            stats: { Fel: 1 },
            grantPreparedCheck: { label: `${name}의 지원 약속`, bonus: 5 }
          }
        }
      ],
      source: "Only War / Dark Heresy Bonds"
    };
  }

  function popDueScheduledEvent(state) {
    if (!state || !Array.isArray(state.scheduledEvents) || state.scheduledEvents.length === 0) return null;
    const curQ = state.quarter || 1;
    const dueIdx = state.scheduledEvents.findIndex(
      (s) => s && (s.dueYear < state.year || (s.dueYear === state.year && (s.dueQuarter || 1) <= curQ))
    );
    if (dueIdx === -1) return null;
    const [sched] = state.scheduledEvents.splice(dueIdx, 1);
    if (sched.kind === "arc_beat") {
      const stillActive = Array.isArray(state.activeArcs) && state.activeArcs.some((a) => a.id === sched.arcId);
      if (!stillActive) return null;
      return buildArcBeatEvent(state, sched);
    }
    if (sched.kind === "actor_beat" && sched.actorKey && state.actors && state.actors[sched.actorKey]) {
      const act = state.actors[sched.actorKey];
      act.lastBeatYear = state.year;
      act.nextBeatDueAge = (state.age || 0) + randInt(12, 18);
      return buildActorBeatEvent(state, sched.actorKey, act);
    }
    return null;
  }

  function checkOverdueActorEvent(state) {
    if (!state || !state.actors || typeof state.actors !== "object" || (state.age || 0) < 16) return null;
    const tagSet = new Set(Array.isArray(state.tags) ? state.tags : []);
    for (const slot of BOND_TAG_KEYS) {
      if (!tagSet.has(slot) || BOND_TRANSITION_SOURCES[slot]) continue;
      const act = state.actors[slot];
      if (!act || act.status === "deceased") continue;
      if ((state.age || 0) < (act.nextBeatDueAge || 9999)) continue;
      if (state.year - (act.lastBeatYear ?? -999) < 8) continue;
      act.lastBeatYear = state.year;
      act.nextBeatDueAge = (state.age || 0) + randInt(12, 18);
      return buildActorBeatEvent(state, slot, act);
    }
    return null;
  }

  function findMatchingMemoryHook(state, statKey, evCtx = null) {
    if (!state || !Array.isArray(state.memoryHooks) || state.memoryHooks.length === 0) return null;
    if (evCtx && evCtx.isHonorableEnding) return null;
    for (let i = 0; i < state.memoryHooks.length; i++) {
      const h = state.memoryHooks[i];
      if (!h || (h.usesLeft || 0) <= 0) continue;
      if (state.year - (h.lastUsedYear ?? -999) < 4) continue;
      if (h.statHint === "any" || h.statHint === statKey) {
        return h;
      }
    }
    return null;
  }

  function consumeMemoryHook(state, hookId) {
    if (!state || !Array.isArray(state.memoryHooks) || !hookId) return;
    const idx = state.memoryHooks.findIndex((h) => h && h.id === hookId);
    if (idx === -1) return;
    const h = state.memoryHooks[idx];
    h.usesLeft = Math.max(0, (h.usesLeft || 1) - 1);
    h.lastUsedYear = state.year;
    if (h.usesLeft <= 0) {
      state.memoryHooks.splice(idx, 1);
    }
  }

  function attachMemoryLead(ev, state) {
    if (!ev || !state || ev.hasLeadVariant || !Array.isArray(state.memoryHooks) || state.memoryHooks.length === 0) return ev;
    if (ev.isTimeline || ev.isCrisisBrink || ev.isHonorableEnding || ev.isCareerOffer || ev.isComingOfAge || ev.isEpochStorylet) {
      return ev;
    }
    const cat = String(ev.category || "");
    const compatible = state.memoryHooks.find((h) => {
      if (!h || !h.leadText || (h.usesLeft || 0) <= 0) return false;
      if (state.year - (h.lastUsedYear ?? -999) < 4) return false;
      if (h.category === "전투" && /전투|전선|작전|위기|군사/.test(cat)) return true;
      if (h.category === "수사" && /수사|심문|음모|치안|법/.test(cat)) return true;
      if (h.category === "항해" && /항해|우주|보이드|무역|개척/.test(cat)) return true;
      if (h.category === "기계" && /기계|포지|유물|기술/.test(cat)) return true;
      if (h.category === "인연" && /인연|동료|전우/.test(cat)) return true;
      if (h.category === "신앙" && /신앙|성소|순교|국교|사이킥|워프|정화|성인/.test(cat)) return true;
      if (h.category === "정무" && /정무|행정|귀족|총독|세금|십일조|정치|조합|생도/.test(cat)) return true;
      if (h.category === "암흑" && /암흑|하층|갱단|밀수|범죄|음모/.test(cat)) return true;
      return false;
    });
    if (!compatible) return ev;
    const basePremise = ev.logPremise || (typeof extractEventPremise === "function" ? extractEventPremise(ev.text) : "");
    return Object.assign({}, ev, {
      logPremise: basePremise || undefined,
      text: `${compatible.leadText} ${ev.text}`
    });
  }

  function tickProceduralEpoch(state) {
    if (!state || !state.alive || (state.year || 0) < 1030) return null;
    if (state.activeEpoch) {
      if (state.year >= state.activeEpoch.endYear) {
        const finished = state.activeEpoch;
        state.activeEpoch = null;
        state.lastEpochEndYear = state.year;
        recordWorldDeed(state, state.worldId, "epoch", `${finished.shortName}의 대격변을 버텨낸 생존`);
        if ((state.age || 0) >= 6 && typeof addLog === "function") {
          addLog(state, `${formatImperialYear(state.year)} 무렵 '${finished.name}'의 격랑이 점차 잦아들었다.`, "event", null, {
            badge: "은하 위기 종결"
          });
        }
      }
      return null;
    }

    const firstPostCanon = (state.lastEpochEndYear ?? -999) < 0;
    const gapPassed = firstPostCanon
      ? state.year >= 1030 + ((state.birthYear || 0) % 5)
      : state.year - state.lastEpochEndYear >= 26;
    if (!gapPassed) return null;

    const idx = Math.abs((state.year || 0) + (state.birthYear || 0)) % EPOCH_CRISES.length;
    const tpl = EPOCH_CRISES[idx];
    const duration = randInt(12, 16);
    state.activeEpoch = {
      id: tpl.id,
      name: tpl.name,
      shortName: tpl.shortName,
      startYear: state.year,
      endYear: state.year + duration,
      beatsSeen: 0
    };
    const world = getWorld(state.worldId);
    const wTags = (world && world.tags) || [];
    if ((state.age || 0) >= 6 && !wTags.includes("feral") && typeof addLog === "function") {
      addLog(state, tpl.news, "event", null, {
        badge: "은하 위기 속보",
        isHighlight: true
      });
    }
    return state.activeEpoch;
  }

  return {
    scheduleEvent,
    startArc,
    advanceArc,
    hasScheduledBeatNearYear,
    popDueScheduledEvent,
    checkOverdueActorEvent,
    findMatchingMemoryHook,
    consumeMemoryHook,
    attachMemoryLead,
    tickProceduralEpoch,
    syncActorsWithBonds: (st) => syncActorsWithBonds(st, randInt),
    onWorldMovedActors,
    recordWorldDeed,
    recordMemoryHook
  };
}
