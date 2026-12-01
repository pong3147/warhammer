export const SPEED_MS: Record<number, number> = {
  1: 20000, // 1년 60초 (1분기 20.0초)
  2: 10000, // 1년 30초 (1분기 10.0초)
  4: 5000,  // 1년 15초 (1분기 5.0초)
  8: 2500,  // 1년 7.5초 (1분기 2.5초)
  16: 1250  // 1년 3.75초 (1분기 1.25초)
};

export const SPEED_OPTIONS = [
  { speed: 1, id: "btn-speed-1", label: "1배속 (1년 60초)" },
  { speed: 2, id: "btn-speed-2", label: "2배속 (1년 30초)" },
  { speed: 4, id: "btn-speed-4", label: "4배속 (1년 15초)" },
  { speed: 8, id: "btn-speed-8", label: "8배속 (1년 7.5초)" },
  { speed: 16, id: "btn-speed-16", label: "16배속 (1년 3.75초)" }
] as const;

export interface StartConfig {
  mode: "random" | "custom";
  difficulty?: "standard" | "grimdark";
  eraId?: string;
  worldId?: string;
  originId?: string;
  traitId?: string;
  gender?: string;
  customName?: string;
}

export interface RollModifier {
  label: string;
  value: number;
}

export interface RollMeta {
  statKey: string;
  statName?: string;
  roll: number;
  target: number;
  success: boolean;
  critSuccess?: boolean;
  critFail?: boolean;
  diff?: number;
  modifiers?: RollModifier[];
}

export interface LogEntry {
  year: string;
  age: number;
  text: string;
  kind: string;
  meta?: RollMeta | null;
  badge?: string | null;
  deltaText?: string | null;
  chronicleId?: string | null;
  // Stage 26 확장 (선택 필드 — v4 세이브 100% 하위 호환)
  eventId?: string | null;
  eventTitle?: string | null;
  choiceSummary?: string | null;
  isHighlight?: boolean;
}

export interface AlignmentInfo {
  dominant: string;
  tier: number;
  label: string;
  fullLabel: string;
  detail: string;
}

export interface LifeGrade {
  rank: string;
  title: string;
  verdict: string;
  score?: number;
}

export interface AcquiredTraitSummary {
  key: string;
  name: string;
  kind: "positive" | "negative" | string;
  summary: string;
  capMods?: Record<string, number>;
  checkMods?: Record<string, number>;
  hazardMult?: number;
  corrDelta?: number;
  healMod?: number;
}

export interface StatMetaItem {
  key: string;
  name: string;
  short?: string;
}

export interface CharacterSummaryState {
  id?: string;
  name: string;
  age: number;
  birthYear: number;
  year: number;
  quarter: number;
  alive: boolean;
  difficulty?: string;
  homeWorldId: string;
  worldId: string;
  originId: string;
  careerId: string;
  careerHistory?: string[];
  chapterId?: string | null;
  visitedWorlds?: string[];
  metCharacters?: string[];
  seenTimeline?: string[];
  tags?: string[];
  deathCause?: string;
  finalGrade?: LifeGrade | null;
  stats: Record<string, number>;
  logs?: LogEntry[];
}

export interface ContextualCareerOption {
  id: string;
  name: string;
  faction: string;
  tree: string;
  treeName: string;
  tier: number;
  desc?: string;
  entryMode?: "open" | "event" | string;
  isTranshuman?: boolean;
  req?: Record<string, unknown> | null;
  trialCheck?: { stat: string; diff?: number; [key: string]: unknown } | null;
}

export interface ContextualActionOption {
  id: string;
  name: string;
  desc: string;
  btnLabel: string;
}

export interface TravelWorldOption {
  id: string;
  name: string;
  segmentum?: string;
  tags?: string[];
}

export interface TravelProfile {
  canAttempt: boolean;
  autoApprove?: boolean;
  forcedLock?: boolean;
  baseChance?: number;
  maxChance?: number;
  statKey?: string;
  authority: string;
  scope?: string;
  actionLabel?: string;
  reason?: string;
  denyText?: string;
}

export interface ContextualOptions {
  unlockedCareers: ContextualCareerOption[];
  readyEventCareers: ContextualCareerOption[];
  lockedCareers: ContextualCareerOption[];
  nearCareers: ContextualCareerOption[];
  actions: ContextualActionOption[];
  isSwornInstitution: boolean;
  manualCareerCooldownLeft: number;
  careerRetryAfter: Record<string, number>;
  travelProfile: TravelProfile | null;
  travelWorlds: TravelWorldOption[];
}

export interface ChronicleEngineView {
  STAT_META: Record<string, StatMetaItem>;
  TAG_LABELS?: Record<string, string>;
  getWorld: (id: string) => { id: string; name: string };
  getOrigin: (id: string) => { id: string; name: string };
  getCareer: (id: string) => { id: string; name: string };
  getChapter: (id: string) => { id: string; name: string } | null;
  getCharacter: (id: string) => { id: string; name: string } | null;
  getCareerDisplayTitle: (state: CharacterSummaryState) => string;
  getAlignmentInfo: (state: CharacterSummaryState) => AlignmentInfo;
  evaluateLifeGrade: (state: CharacterSummaryState) => LifeGrade;
  getAcquiredTraits?: (state: CharacterSummaryState) => AcquiredTraitSummary[];
  formatImperialYear: (year: number) => string;
  formatImperialDate: (year: number, quarter: number) => string;
}
