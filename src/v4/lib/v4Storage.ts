import { ARCHETYPES_META } from "../data/archetypes";
import type { ImperiumPopulationStats, V4HallSoul, V4Prefs, V4State } from "../types";

export const V4_ACTIVE_KEY = "imperium_vita_v4_active_v1";
export const V4_HALL_KEY = "imperium_vita_v4_hall_v1";
export const V4_PREFS_KEY = "imperium_vita_v4_prefs_v1";

const DEFAULT_PREFS: V4Prefs = {
  speed: "normal",
  srAnnounce: true,
  autoResume: true
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadV4Prefs(): V4Prefs {
  if (!canUseStorage()) return { ...DEFAULT_PREFS };
  try {
    const raw = window.localStorage.getItem(V4_PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<V4Prefs>;
    return {
      speed: parsed.speed === "slow" || parsed.speed === "normal" || parsed.speed === "fast" || parsed.speed === "turbo"
        ? parsed.speed
        : DEFAULT_PREFS.speed,
      srAnnounce: typeof parsed.srAnnounce === "boolean" ? parsed.srAnnounce : DEFAULT_PREFS.srAnnounce,
      autoResume: typeof parsed.autoResume === "boolean" ? parsed.autoResume : DEFAULT_PREFS.autoResume
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function saveV4Prefs(prefs: V4Prefs): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(V4_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // 저장 공간 부족 시 조용히 무시
  }
}

export function loadV4ActiveState(): V4State | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(V4_ACTIVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as V4State;
    if (!parsed || typeof parsed !== "object" || parsed.saveVersion !== 1 || !parsed.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveV4ActiveState(state: V4State): boolean {
  if (!canUseStorage()) return false;
  try {
    window.localStorage.setItem(V4_ACTIVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearV4ActiveState(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(V4_ACTIVE_KEY);
  } catch {
    // 무시
  }
}

export function loadV4Hall(): V4HallSoul[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(V4_HALL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is V4HallSoul => Boolean(item && typeof item === "object" && "id" in item));
  } catch {
    return [];
  }
}

export function saveV4SoulToHallWithStatus(state: V4State, epitaph = ""): { souls: V4HallSoul[]; saved: boolean } {
  const existing = loadV4Hall().filter((s) => s.id !== state.id);
  const obit = state.obituary;
  const entry: V4HallSoul = {
    id: state.id,
    name: state.name,
    mode: state.mode,
    eraName: state.eraName,
    worldId: state.worldId,
    worldName: state.worldName,
    archetypeId: state.archetypeId,
    finalRankTitle:
      state.logs.length > 0 ? state.logs[0].rankTitle : ARCHETYPES_META[state.archetypeId].ranks[0].title,
    birthYear: state.birthYear,
    deathYear: state.year,
    age: state.age,
    causeOfDeath: obit ? obit.causeOfDeath : "미상",
    causeCategory: obit ? obit.causeCategory : "attrition",
    vowLabel: state.vowLabel,
    truthHeadline: obit ? obit.truthHeadline : `${state.name}, 제국에서 생을 마치다`,
    officialRecord: obit ? obit.officialRecord : "행정 기록 누락.",
    trialId: state.trialId || undefined,
    trialCleared: obit ? obit.trialCleared : false,
    trialRewardTitle: obit ? obit.trialRewardTitle : undefined,
    epitaph: epitaph.trim().slice(0, 140),
    savedAt: Date.now()
  };
  const next = [entry, ...existing].slice(0, 80);
  let saved = false;
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(V4_HALL_KEY, JSON.stringify(next));
      saved = true;
    } catch {
      saved = false;
    }
  }
  return { souls: next, saved };
}

export function saveV4SoulToHall(state: V4State, epitaph = ""): V4HallSoul[] {
  return saveV4SoulToHallWithStatus(state, epitaph).souls;
}

export function updateSoulEpitaphWithStatus(soulId: string, epitaph: string): { souls: V4HallSoul[]; saved: boolean } {
  const cleaned = epitaph.trim().slice(0, 140);
  const next = loadV4Hall().map((s) => (s.id === soulId ? { ...s, epitaph: cleaned } : s));
  let saved = false;
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(V4_HALL_KEY, JSON.stringify(next));
      saved = true;
    } catch {
      saved = false;
    }
  }
  return { souls: next, saved };
}

export function updateSoulEpitaph(soulId: string, epitaph: string): V4HallSoul[] {
  return updateSoulEpitaphWithStatus(soulId, epitaph).souls;
}

export function getClearedTrialIds(souls: V4HallSoul[]): string[] {
  const set = new Set<string>();
  for (const s of souls) {
    if (s.trialId && s.trialCleared) set.add(s.trialId);
  }
  return [...set];
}

export function computeMyImperiumStats(souls: V4HallSoul[]): ImperiumPopulationStats {
  const official = souls.filter((s) => s.mode !== "free");
  if (official.length === 0) {
    return {
      totalOfficialSouls: 0,
      avgAge: 0,
      violentOrAttritionPct: 0,
      deadliestWorldName: "기록 없음",
      deadliestWorldCount: 0,
      trialsClearedCount: 0,
      topArchetypeName: "기록 없음"
    };
  }

  let ageSum = 0;
  let violentOrAttrition = 0;
  const worldCounts = new Map<string, number>();
  const archCounts = new Map<string, number>();
  const clearedTrials = new Set<string>();

  for (const s of official) {
    ageSum += s.age;
    if (s.causeCategory === "violent" || s.causeCategory === "attrition" || s.causeCategory === "warp") {
      violentOrAttrition += 1;
    }
    worldCounts.set(s.worldName, (worldCounts.get(s.worldName) || 0) + 1);
    const archName = ARCHETYPES_META[s.archetypeId]?.name || s.archetypeId;
    archCounts.set(archName, (archCounts.get(archName) || 0) + 1);
    if (s.trialId && s.trialCleared) clearedTrials.add(s.trialId);
  }

  let deadliestWorldName = "기록 없음";
  let deadliestWorldCount = 0;
  for (const [w, cnt] of worldCounts.entries()) {
    if (cnt > deadliestWorldCount) {
      deadliestWorldName = w;
      deadliestWorldCount = cnt;
    }
  }

  let topArchetypeName = "기록 없음";
  let topArchetypeCount = 0;
  for (const [a, cnt] of archCounts.entries()) {
    if (cnt > topArchetypeCount) {
      topArchetypeName = a;
      topArchetypeCount = cnt;
    }
  }

  return {
    totalOfficialSouls: official.length,
    avgAge: Number((ageSum / official.length).toFixed(1)),
    violentOrAttritionPct: Math.round((violentOrAttrition / official.length) * 100),
    deadliestWorldName,
    deadliestWorldCount,
    trialsClearedCount: clearedTrials.size,
    topArchetypeName
  };
}
