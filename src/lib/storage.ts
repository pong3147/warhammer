import type { GameState, StorageEngineView } from "../components/game/types";
import { BOND_TAG_KEY_SET } from "../engine/formatters.js";

export const STORAGE_KEY = "imperium_vita_hall_v1";
export const ACTIVE_SAVE_KEY = "imperium_vita_active_v1";
export const PREFS_KEY = "imperium_vita_prefs_v1";

export type SrAnnounceMode = "major" | "all";

export interface UserPrefs {
  srAnnounce: boolean;
  srAnnounceMode: SrAnnounceMode;
  autoResumeAfterEvent: boolean;
  careerAlert: boolean;
  fastChildhood?: boolean;
}

export const DEFAULT_PREFS: UserPrefs = {
  srAnnounce: true,
  srAnnounceMode: "major",
  autoResumeAfterEvent: true,
  careerAlert: false
};

export function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    if (saved && typeof saved === "object") {
      return {
        srAnnounce: saved.srAnnounce !== false,
        srAnnounceMode: saved.srAnnounceMode === "all" ? "all" : "major",
        autoResumeAfterEvent: saved.autoResumeAfterEvent !== false,
        careerAlert: Boolean(saved.careerAlert)
      };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_PREFS };
}

export function savePrefs(prefs: UserPrefs): boolean {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

export function saveActiveState(state: GameState | null, engine: StorageEngineView): boolean {
  if (!state) return false;
  try {
    state.saveVersion = engine.SAVE_VERSION;
    if (state.alive) {
      localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(state));
    } else {
      localStorage.removeItem(ACTIVE_SAVE_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

export function loadActiveState(engine: StorageEngineView): GameState | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const migrated = engine.migrateState(parsed);
    if (!migrated || !migrated.alive || typeof migrated.name !== "string" || migrated.name.trim().length === 0) return null;
    return migrated;
  } catch {
    return null;
  }
}

export function clearActiveState(): void {
  try {
    localStorage.removeItem(ACTIVE_SAVE_KEY);
  } catch {
    // ignore
  }
}

const HALL_STAT_KEYS = ["WS", "BS", "T", "Ag", "Int", "WP", "Fel", "Inf"] as const;
const FORBIDDEN_PROTO_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export interface HallHighlight {
  year: string;
  age: number;
  text: string;
  kind: string;
  badge?: string | null;
  eventTitle?: string | null;
  eventPremise?: string | null;
  choiceSummary?: string | null;
}

export interface HallEntry {
  id: string;
  name: string;
  mode: string;
  difficulty?: "standard" | "grimdark";
  age: number;
  birthYear: number;
  deathYear: number;
  homeWorldId: string;
  visitedWorlds: string[];
  careerId: string;
  careerHistory: string[];
  careerTitle: string;
  chapterId: string | null;
  deathCause: string;
  seenTimeline: string[];
  metCharacters: string[];
  tags: string[];
  bonds?: Record<string, string>;
  deceasedBonds?: Record<string, string>;
  highlights?: HallHighlight[];
  stats?: Record<string, number>;
  alignment?: { humane: number; dogmatic: number; ruthless: number };
  lastAlignKey?: "humane" | "dogmatic" | "ruthless" | null;
  faith: number;
  corruption: number;
  grade: {
    rank?: string;
    title?: string;
    verdict?: string;
    officialRecord?: string;
    scorecardLines?: string[];
    score?: number;
  } | null;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

function parseFiniteNumber(val: unknown): number | null {
  const n = typeof val === "number" ? val : typeof val === "string" && val.trim() !== "" ? Number(val) : NaN;
  return Number.isFinite(n) ? n : null;
}

function asFiniteNumber(val: unknown, fallback: number, min = -Infinity, max = Infinity): number {
  const n = parseFiniteNumber(val);
  if (n === null) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function asStringList(val: unknown, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  const out: string[] = [];
  for (const item of val) {
    if (typeof item === "string") {
      const trimmed = item.trim();
      if (trimmed.length > 0 && trimmed.length <= 120 && !FORBIDDEN_PROTO_KEYS.has(trimmed)) {
        out.push(trimmed);
        if (out.length >= maxLen) break;
      }
    }
  }
  return out;
}

function asSafeText(val: unknown, fallback = "", maxLen = 600): string {
  if (typeof val !== "string") return fallback;
  return val.trim().slice(0, maxLen);
}

export const HALL_MAX_HIGHLIGHTS = 24;

function scoreHallHighlightPriority(h: HallHighlight): number {
  const badge = h.badge || "";
  if (h.kind === "birth" || h.kind === "death") return 4;
  if (
    badge.includes("역사") ||
    badge.includes("특성 각성") ||
    badge.includes("챕터") ||
    badge.includes("승천") ||
    badge.includes("성녀")
  ) {
    return 3;
  }
  if (
    h.kind === "career" ||
    badge.includes("직군") ||
    badge.includes("진로") ||
    badge.includes("네임드") ||
    badge.includes("오르도")
  ) {
    return 2;
  }
  return 1;
}

function sanitizeHighlights(val: unknown, maxLen = HALL_MAX_HIGHLIGHTS): HallHighlight[] | undefined {
  if (!Array.isArray(val) || val.length === 0) return undefined;
  const out: HallHighlight[] = [];
  for (const rawItem of val) {
    if (!isPlainObject(rawItem)) continue;
    const text = asSafeText(rawItem.text, "", 280);
    if (!text) continue;
    const entry: HallHighlight = {
      year: asSafeText(rawItem.year, "", 40),
      age: asFiniteNumber(rawItem.age, 0, 0, 100000),
      text,
      kind: asSafeText(rawItem.kind, "event", 32) || "event"
    };
    const badge = asSafeText(rawItem.badge, "", 60);
    if (badge) entry.badge = badge;
    const eventTitle = asSafeText(rawItem.eventTitle, "", 120);
    if (eventTitle) entry.eventTitle = eventTitle;
    const eventPremise = asSafeText(rawItem.eventPremise, "", 120);
    if (eventPremise) entry.eventPremise = eventPremise;
    const choiceSummary = asSafeText(rawItem.choiceSummary, "", 96);
    if (choiceSummary) entry.choiceSummary = choiceSummary;
    out.push(entry);
    if (out.length >= maxLen) break;
  }
  return out.length > 0 ? out : undefined;
}

export function extractHallHighlights(logs: unknown, maxLen = HALL_MAX_HIGHLIGHTS): HallHighlight[] {
  if (!Array.isArray(logs) || logs.length === 0) return [];
  const asc = [...logs].reverse();
  const picked: HallHighlight[] = [];
  for (const item of asc) {
    if (!isPlainObject(item) || typeof item.text !== "string") continue;
    const kind = typeof item.kind === "string" ? item.kind : "normal";
    const badge = typeof item.badge === "string" ? item.badge : "";
    const isHl =
      Boolean(item.isHighlight) ||
      kind === "birth" ||
      kind === "career" ||
      kind === "death" ||
      badge.includes("역사") ||
      badge.includes("챕터") ||
      badge.includes("직군") ||
      badge.includes("진로") ||
      badge.includes("특성 각성") ||
      badge.includes("네임드");
    if (!isHl) continue;
    picked.push({
      year: asSafeText(item.year, "", 40),
      age: asFiniteNumber(item.age, 0, 0, 100000),
      text: asSafeText(item.text, "", 280),
      kind,
      ...(badge ? { badge: asSafeText(badge, "", 60) } : {}),
      ...(typeof item.eventTitle === "string" && item.eventTitle.trim()
        ? { eventTitle: asSafeText(item.eventTitle, "", 120) }
        : {}),
      ...(typeof item.eventPremise === "string" && item.eventPremise.trim()
        ? { eventPremise: asSafeText(item.eventPremise, "", 120) }
        : {}),
      ...(typeof item.choiceSummary === "string" && item.choiceSummary.trim()
        ? { choiceSummary: asSafeText(item.choiceSummary, "", 96) }
        : {})
    });
  }
  if (picked.length <= maxLen) return picked;
  if (maxLen <= 2) return [picked[0], picked[picked.length - 1]].slice(0, maxLen);

  // 첫 탄생(0)과 최후 사망(말미)을 보존하고, 중간 구간은 우선순위 버킷별 균등 샘플링 후 연대순 복원
  const chosenIdx = new Set<number>([0, picked.length - 1]);
  const innerBudget = maxLen - 2;
  const buckets: Record<number, number[]> = { 3: [], 2: [], 1: [] };
  for (let i = 1; i < picked.length - 1; i++) {
    const prio = Math.min(3, Math.max(1, scoreHallHighlightPriority(picked[i])));
    buckets[prio].push(i);
  }
  let remaining = innerBudget;
  for (const prio of [3, 2, 1]) {
    if (remaining <= 0) break;
    const list = buckets[prio];
    if (list.length <= remaining) {
      for (const idx of list) chosenIdx.add(idx);
      remaining -= list.length;
    } else {
      for (let j = 0; j < remaining; j++) {
        const pickAt = Math.floor((j * list.length) / remaining);
        chosenIdx.add(list[pickAt]);
      }
      remaining = 0;
    }
  }
  return Array.from(chosenIdx)
    .sort((a, b) => a - b)
    .map((idx) => picked[idx]);
}

export function sanitizeHallEntry(raw: unknown): HallEntry | null {
  if (!isPlainObject(raw)) return null;
  const r = raw;
  const id = asSafeText(r.id, "", 120);
  const name = asSafeText(r.name, "", 120);
  if (!id || !name) return null;

  const age = asFiniteNumber(r.age, 0, 0, 100000);
  const parsedBirth = parseFiniteNumber(r.birthYear);
  const parsedDeath = parseFiniteNumber(r.deathYear);
  const birthYear =
    parsedBirth !== null
      ? asFiniteNumber(parsedBirth, 960, 0, 200000)
      : parsedDeath !== null
        ? Math.max(0, asFiniteNumber(parsedDeath, 999, 0, 200000) - age)
        : 960;
  const deathYear =
    parsedDeath !== null
      ? asFiniteNumber(parsedDeath, birthYear + age, 0, 200000)
      : birthYear + age;

  const rawHomeWorld = asSafeText(r.homeWorldId, "generic_hive", 80) || "generic_hive";
  const homeWorldId = FORBIDDEN_PROTO_KEYS.has(rawHomeWorld) ? "generic_hive" : rawHomeWorld;
  const visitedRaw = asStringList(r.visitedWorlds, 40);
  const visitedWorlds = visitedRaw.length ? visitedRaw : [homeWorldId];

  const rawCareerId = asSafeText(r.careerId, "child", 80) || "child";
  const careerId = FORBIDDEN_PROTO_KEYS.has(rawCareerId) ? "child" : rawCareerId;
  const historyRaw = asStringList(r.careerHistory, 40);
  const careerHistory = historyRaw.length ? historyRaw : [careerId];

  let stats: Record<string, number> | undefined;
  if (isPlainObject(r.stats)) {
    const cleanStats: Record<string, number> = {};
    for (const k of HALL_STAT_KEYS) {
      const num = parseFiniteNumber(r.stats[k]);
      if (num !== null) {
        cleanStats[k] = asFiniteNumber(num, 0, 0, 200);
      }
    }
    if (Object.keys(cleanStats).length > 0) stats = cleanStats;
  }

  let alignment: { humane: number; dogmatic: number; ruthless: number } | undefined;
  if (isPlainObject(r.alignment)) {
    alignment = {
      humane: asFiniteNumber(r.alignment.humane, 0, 0, 100),
      dogmatic: asFiniteNumber(r.alignment.dogmatic, 0, 0, 100),
      ruthless: asFiniteNumber(r.alignment.ruthless, 0, 0, 100)
    };
  }

  let grade: HallEntry["grade"] = null;
  if (isPlainObject(r.grade)) {
    const cleanGrade: NonNullable<HallEntry["grade"]> = {};
    if (typeof r.grade.rank === "string" && r.grade.rank.trim()) cleanGrade.rank = asSafeText(r.grade.rank, "", 120);
    if (typeof r.grade.title === "string" && r.grade.title.trim()) cleanGrade.title = asSafeText(r.grade.title, "", 200);
    if (typeof r.grade.verdict === "string" && r.grade.verdict.trim()) cleanGrade.verdict = asSafeText(r.grade.verdict, "", 1400);
    if (typeof r.grade.officialRecord === "string" && r.grade.officialRecord.trim()) {
      cleanGrade.officialRecord = asSafeText(r.grade.officialRecord, "", 400);
    }
    if (Array.isArray(r.grade.scorecardLines)) {
      const cleanLines = r.grade.scorecardLines
        .filter((ln): ln is string => typeof ln === "string" && ln.trim().length > 0)
        .map((ln) => ln.trim().slice(0, 160))
        .slice(0, 5);
      if (cleanLines.length > 0) cleanGrade.scorecardLines = cleanLines;
    }
    const parsedScore = parseFiniteNumber(r.grade.score);
    if (parsedScore !== null) cleanGrade.score = asFiniteNumber(parsedScore, 0, -10000, 100000);
    if (Object.keys(cleanGrade).length > 0) grade = cleanGrade;
  }

  const validLastAlign =
    r.lastAlignKey === "humane" || r.lastAlignKey === "dogmatic" || r.lastAlignKey === "ruthless"
      ? r.lastAlignKey
      : undefined;

  const chapterRaw = asSafeText(r.chapterId, "", 80);
  const rawTags = asStringList(r.tags, 128).filter((t) => !t.startsWith("met_")).slice(0, 64);
  const rawTagSet = new Set(rawTags);
  let bonds: Record<string, string> | undefined;
  if (isPlainObject(r.bonds)) {
    const cleanBonds: Record<string, string> = {};
    let count = 0;
    for (const [k, v] of Object.entries(r.bonds)) {
      if (FORBIDDEN_PROTO_KEYS.has(k) || !BOND_TAG_KEY_SET.has(k)) continue;
      if (!rawTagSet.has(k)) continue;
      const cleanName = asSafeText(v, "", 40);
      if (cleanName) {
        cleanBonds[k] = cleanName;
        count++;
        if (count >= 15) break;
      }
    }
    if (count > 0) bonds = cleanBonds;
  }
  let deceasedBonds: Record<string, string> | undefined;
  if (isPlainObject(r.deceasedBonds)) {
    const cleanDec: Record<string, string> = {};
    let count = 0;
    for (const [k, v] of Object.entries(r.deceasedBonds)) {
      if (FORBIDDEN_PROTO_KEYS.has(k) || !BOND_TAG_KEY_SET.has(k)) continue;
      const cleanName = asSafeText(v, "", 40);
      if (cleanName) {
        cleanDec[k] = cleanName;
        count++;
        if (count >= 15) break;
      }
    }
    if (count > 0) deceasedBonds = cleanDec;
  }
  const highlights = sanitizeHighlights(r.highlights, HALL_MAX_HIGHLIGHTS);

  return {
    id,
    name,
    mode: r.mode === "custom" ? "custom" : "random",
    difficulty: r.difficulty === "grimdark" ? "grimdark" : "standard",
    age,
    birthYear,
    deathYear,
    homeWorldId,
    visitedWorlds,
    careerId,
    careerHistory,
    careerTitle: asSafeText(r.careerTitle, "", 160),
    chapterId: chapterRaw && !FORBIDDEN_PROTO_KEYS.has(chapterRaw) ? chapterRaw : null,
    deathCause: asSafeText(r.deathCause, "", 400),
    seenTimeline: asStringList(r.seenTimeline, 60),
    metCharacters: asStringList(r.metCharacters, 60),
    tags: rawTags,
    ...(bonds ? { bonds } : {}),
    ...(deceasedBonds ? { deceasedBonds } : {}),
    ...(highlights ? { highlights } : {}),
    ...(stats ? { stats } : {}),
    ...(alignment ? { alignment } : {}),
    ...(validLastAlign ? { lastAlignKey: validLastAlign } : {}),
    faith: asFiniteNumber(r.faith, 0, 0, 100),
    corruption: asFiniteNumber(r.corruption, 0, 0, 100),
    grade
  };
}

function writeHallWithFallback(entries: HallEntry[]): boolean {
  const capped = entries.slice(0, 60);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(capped));
    return true;
  } catch {
    // QuotaExceededError 안전 폴백: 최근 15명만 highlights 유지하고 구 영혼의 highlights 경량화 후 재저장
    try {
      const trimmed = capped.map((entry, idx) => {
        if (idx < 15) return entry;
        const { highlights: _drop, ...rest } = entry;
        return rest;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      return true;
    } catch {
      try {
        const minimal = capped.map((entry) => {
          const { highlights: _drop, ...rest } = entry;
          return rest;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(minimal));
        return true;
      } catch {
        return false;
      }
    }
  }
}

export function loadHall(): HallEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const byId = new Map<string, HallEntry>();
    for (const item of parsed) {
      const clean = sanitizeHallEntry(item);
      if (clean && !byId.has(clean.id)) byId.set(clean.id, clean);
    }
    return Array.from(byId.values()).slice(0, 60);
  } catch {
    return [];
  }
}

export interface BackupPayload {
  app: string;
  backupVersion: number;
  saveVersion: number;
  exportedAt: string;
  prefs: UserPrefs;
  activeState: GameState | null;
  hall: HallEntry[];
}

export function saveToHall(charState: GameState, engine: StorageEngineView): boolean {
  const list = loadHall();
  if (list.some((x) => x.id === charState.id)) return true;
  const grade = charState.finalGrade || engine.evaluateLifeGrade(charState);
  const sortedTags =
    engine && typeof engine.sortTagsByImportance === "function"
      ? engine.sortTagsByImportance(charState.tags || [], 64)
      : [...(charState.tags || [])].filter((t: string) => typeof t === "string" && !t.startsWith("met_")).slice(0, 64);
  const highlights = extractHallHighlights(charState.logs || [], HALL_MAX_HIGHLIGHTS);
  const clean = sanitizeHallEntry({
    id: charState.id,
    name: charState.name,
    mode: charState.mode,
    difficulty: charState.difficulty === "grimdark" ? "grimdark" : "standard",
    age: charState.age,
    birthYear: charState.birthYear,
    deathYear: charState.year,
    homeWorldId: charState.homeWorldId,
    visitedWorlds: [...(charState.visitedWorlds || [charState.homeWorldId])],
    careerId: charState.careerId,
    careerHistory: [...(charState.careerHistory || [charState.careerId])],
    careerTitle: engine.getCareerDisplayTitle(charState),
    chapterId: charState.chapterId,
    deathCause: charState.deathCause,
    seenTimeline: [...(charState.seenTimeline || [])],
    metCharacters: [...(charState.metCharacters || [])],
    tags: sortedTags,
    bonds: charState.bonds && typeof charState.bonds === "object" ? { ...charState.bonds } : undefined,
    deceasedBonds: charState.deceasedBonds && typeof charState.deceasedBonds === "object" ? { ...charState.deceasedBonds } : undefined,
    highlights,
    stats: { ...(charState.stats || {}) },
    alignment: engine.normalizeAlignment(charState),
    lastAlignKey: charState.lastAlignKey || null,
    faith: charState.faith,
    corruption: charState.corruption,
    grade
  });
  if (!clean) return false;
  list.unshift(clean);
  return writeHallWithFallback(list);
}

export function clearHall(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function buildBackupPayload(activeState: GameState | null, engine: StorageEngineView): BackupPayload {
  const storedActive = activeState && activeState.alive ? activeState : loadActiveState(engine);
  return {
    app: "1 / QUADRILLION : IMPERIALIS VITA",
    backupVersion: 1,
    saveVersion: engine.SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    prefs: loadPrefs(),
    activeState: storedActive,
    hall: loadHall()
  };
}

export interface ImportBackupResult {
  ok: boolean;
  error?: string;
  restoredHallCount: number;
  skippedHallCount?: number;
  restoredActive: GameState | null;
  restoredPrefs: UserPrefs | null;
}

export function applyImportedBackup(rawText: string, engine: StorageEngineView): ImportBackupResult {
  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch {
    return { ok: false, error: "올바른 JSON 백업 파일이 아니다.", restoredHallCount: 0, skippedHallCount: 0, restoredActive: null, restoredPrefs: null };
  }

  const hasHallArray = isPlainObject(data) && Array.isArray(data.hall);
  const hasPrefsObj = isPlainObject(data) && isPlainObject(data.prefs);
  const hasActiveObj = isPlainObject(data) && isPlainObject(data.activeState);

  if (!isPlainObject(data) || (!hasHallArray && !hasPrefsObj && !hasActiveObj)) {
    return { ok: false, error: "백업 파일 형식이 맞지 않는다.", restoredHallCount: 0, skippedHallCount: 0, restoredActive: null, restoredPrefs: null };
  }

  // Validate and prepare all sections before mutating localStorage (avoid partial writes on malformed activeState)
  let skippedHallCount = 0;
  let validImportedHall = 0;
  let mergedHall: HallEntry[] | null = null;
  let restoredHallCount = 0;

  if (hasHallArray) {
    const importedClean: HallEntry[] = [];
    for (const rawItem of data.hall as unknown[]) {
      const clean = sanitizeHallEntry(rawItem);
      if (clean) {
        importedClean.push(clean);
      } else {
        skippedHallCount++;
      }
    }
    validImportedHall = importedClean.length;
    const existing = loadHall();
    const byId = new Map<string, HallEntry>();
    for (const item of [...importedClean, ...existing]) {
      if (!byId.has(item.id)) byId.set(item.id, item);
    }
    if (validImportedHall > 0 || (data.hall as unknown[]).length === 0) {
      mergedHall = Array.from(byId.values()).slice(0, 60);
      restoredHallCount = mergedHall.length;
    } else {
      restoredHallCount = existing.length;
    }
  }

  let preparedPrefs: UserPrefs | null = null;
  if (hasPrefsObj) {
    const p = data.prefs as Record<string, unknown>;
    preparedPrefs = {
      srAnnounce: p.srAnnounce !== false,
      srAnnounceMode: p.srAnnounceMode === "all" ? "all" : "major",
      autoResumeAfterEvent: p.autoResumeAfterEvent !== false,
      careerAlert: Boolean(p.careerAlert)
    };
  }

  let preparedActive: GameState | null = null;
  if (hasActiveObj) {
    try {
      const migrated = engine.migrateState(data.activeState);
      if (migrated && migrated.alive && typeof migrated.name === "string" && migrated.name.trim()) {
        preparedActive = migrated;
      }
    } catch {
      preparedActive = null;
    }
  }

  const hasLegitEmptyHall = hasHallArray && (data.hall as unknown[]).length === 0;
  const hasRestorableSection = validImportedHall > 0 || hasLegitEmptyHall || preparedPrefs !== null || preparedActive !== null;
  if (!hasRestorableSection) {
    return {
      ok: false,
      error: "유효한 영혼의 전당 또는 생애 기록을 찾을 수 없는 손상된 백업 파일이다.",
      restoredHallCount: 0,
      skippedHallCount,
      restoredActive: null,
      restoredPrefs: null
    };
  }

  if (preparedActive) {
    if (!saveActiveState(preparedActive, engine)) {
      return { ok: false, error: "브라우저 저장 공간 부족으로 진행 중 생애를 복원하지 못했다.", restoredHallCount: 0, skippedHallCount, restoredActive: null, restoredPrefs: null };
    }
  }

  if (mergedHall !== null) {
    if (!writeHallWithFallback(mergedHall)) {
      return { ok: false, error: "브라우저 저장 공간 부족으로 영혼의 전당을 불러오지 못했다.", restoredHallCount: 0, skippedHallCount, restoredActive: preparedActive, restoredPrefs: null };
    }
  }

  if (preparedPrefs) {
    savePrefs(preparedPrefs);
  }

  return { ok: true, restoredHallCount, skippedHallCount, restoredActive: preparedActive, restoredPrefs: preparedPrefs };
}

export function downloadTextFile(filename: string, content: string, mime = "text/plain;charset=utf-8"): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
