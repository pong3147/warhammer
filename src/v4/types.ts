export type PlayMode = "fate" | "trial" | "free";

export type FlowSpeed = "slow" | "normal" | "fast" | "turbo";

export type StanceId = "cautious" | "balanced" | "bold";

export type FocusId = "survival" | "duty" | "craft" | "faith" | "bonds" | "forbidden";

export type AptitudeKey = "might" | "cunning" | "authority";

export type AptitudeRank = 0 | 1 | 2 | 3 | 4;

export type ArchetypeId =
  | "menial_citizen"
  | "astra_militarum"
  | "schola_commissariat"
  | "inquisition"
  | "astartes"
  | "adepta_sororitas"
  | "ecclesiarchy"
  | "adeptus_mechanicus"
  | "arbites_administratum"
  | "imperial_nobility"
  | "imperial_navy_rt"
  | "sanctioned_psyker"
  | "imperial_apex_elite"
  | "chaos_heretic";

export type Stage1ArchetypeId =
  | "menial_citizen"
  | "astra_militarum"
  | "schola_commissariat"
  | "inquisition"
  | "astartes";

export type FateCostKind = "scar" | "bond" | "corruption";

export type AspectKind = "origin" | "talent" | "scar" | "vow" | "deed";

export interface CoreGauges {
  body: number;
  standing: number;
  faith: number;
  corruption: number;
  corruptionIgnited: boolean;
}

export interface AptitudeState {
  might: number;
  cunning: number;
  authority: number;
}

export interface BondActor {
  id: string;
  name: string;
  role: string;
  relation: "family" | "vat_kin" | "cohort" | "comrade" | "mentor" | "rival" | "spouse";
  trust: number;
  alive: boolean;
  metAge: number;
  diedAge?: number;
  deathNote?: string;
  worldName: string;
}

export interface AspectEntry {
  id: string;
  label: string;
  kind: AspectKind;
  effectSummary: string;
  permanent?: boolean;
}

export interface YearLogEntry {
  id: string;
  year: number;
  yearSpanLabel: string;
  age: number;
  archetypeId: ArchetypeId;
  rankTitle: string;
  worldName: string;
  kind: "life" | "decision" | "history" | "reflection" | "promotion" | "legacy" | "death";
  badge: string;
  title?: string;
  text: string;
  choiceSummary?: string;
  deltaSummary?: string;
  isHighlight?: boolean;
}

export interface OutcomeDelta {
  body?: number;
  standing?: number;
  faith?: number;
  corruption?: number;
  aptitudePoints?: Partial<Record<AptitudeKey, number>>;
  bondTrustDelta?: number;
  bondDies?: boolean;
  bondDeathNote?: string;
  addAspect?: AspectEntry;
  removeAspectId?: string;
  shiftArchetype?: Stage1ArchetypeId;
  promoteRank?: boolean;
  setVow?: string;
  setStance?: StanceId;
  nextBeatIndex?: number | "end";
  triggerDeath?: string;
}

export interface DecisionChoice {
  id: string;
  label: string;
  costSummary: string;
  mode: "tradeoff" | "gamble";
  aptitude?: AptitudeKey;
  baseChance?: number;
  requiredAspectId?: string;
  requiredTrialId?: string;
  crisisFateCost?: FateCostKind;
  discountedByAspectId?: string;
  discountedByAptitude?: { key: AptitudeKey; minRank: AptitudeRank };
  outcomeText: string;
  delta: OutcomeDelta;
  discountedText?: string;
  discountedDelta?: OutcomeDelta;
  failText?: string;
  failDelta?: OutcomeDelta;
}

export interface PendingDecision {
  id: string;
  kind: "chapter" | "history" | "reflection" | "will" | "crisis" | "legacy" | "promotion_offer";
  chapterId?: string;
  beatIndex?: number;
  bondActorId?: string;
  legacyEchoSoulId?: string;
  crisisCategory?: V4Obituary["causeCategory"];
  title: string;
  subtitle: string;
  text: string;
  source?: string;
  choices: DecisionChoice[];
  allowFatePoint?: boolean;
}

export interface ChapterBeat {
  beatIndex: number;
  title: string;
  text: string;
  choices: DecisionChoice[];
}

export interface ChapterScenario {
  id: string;
  title: string;
  archetypes: Stage1ArchetypeId[];
  minAge: number;
  maxAge: number;
  kriegOnly?: boolean;
  excludeKrieg?: boolean;
  minStanding?: number;
  maxStanding?: number;
  requiresCorruptionIgnited?: boolean;
  requiredAspectId?: string;
  requiredTrialId?: string;
  preferredBondRelations?: BondActor["relation"][];
  source: string;
  beats: ChapterBeat[];
}

export interface HistoricalBeat {
  id: string;
  year: number;
  title: string;
  scope: "galaxy" | "sector";
  segmenta?: string[];
  infantSummary: string;
  adultText: string;
  source: string;
  choices: DecisionChoice[];
}

export interface TrialSpec {
  id: string;
  title: string;
  summary: string;
  goalText: string;
  fixedWorldId: string;
  fixedEraId: string;
  fixedArchetypeId: Stage1ArchetypeId;
  startingAspects: AspectEntry[];
  entropyMultiplier: number;
  rewardTitle: string;
  rewardNote: string;
}

export interface ActiveChapterState {
  chapterId: string;
  nextBeatIndex: number;
  nextTriggerYear: number;
}

export interface LegacyEcho {
  soulId: string;
  soulName: string;
  worldName: string;
  rankTitle: string;
  deathYear: number;
  epitaph: string;
  used: boolean;
}

export interface V4Obituary {
  truthHeadline: string;
  truthSummary: string;
  officialRecord: string;
  causeOfDeath: string;
  causeCategory: "violent" | "attrition" | "aging" | "warp";
  vowOutcome: string;
  willSummary: string;
  trialCleared: boolean;
  trialRewardTitle?: string;
  survivedBonds: string[];
  fallenBonds: string[];
}

export interface V4HallSoul {
  id: string;
  name: string;
  mode: PlayMode;
  eraName: string;
  worldId: string;
  worldName: string;
  archetypeId: ArchetypeId;
  finalRankTitle: string;
  birthYear: number;
  deathYear: number;
  age: number;
  causeOfDeath: string;
  causeCategory: "violent" | "attrition" | "aging" | "warp";
  vowLabel: string;
  truthHeadline: string;
  officialRecord: string;
  trialId?: string;
  trialCleared?: boolean;
  trialRewardTitle?: string;
  epitaph: string;
  savedAt: number;
}

export interface V4State {
  saveVersion: number;
  id: string;
  mode: PlayMode;
  trialId: string | null;
  trialClearedDuringLife?: boolean;
  unlockedTrials?: string[];
  crisisMiracleUsed?: boolean;
  legacyEncounterDone?: boolean;
  name: string;
  gender: "male" | "female";
  eraId: string;
  eraName: string;
  worldId: string;
  worldName: string;
  segmentum: string;
  birthYear: number;
  year: number;
  age: number;
  alive: boolean;
  archetypeId: Stage1ArchetypeId;
  rankIndex: number;
  yearsInRank: number;
  gauges: CoreGauges;
  corruptionImmune: boolean;
  aptitudePoints: AptitudeState;
  aspects: AspectEntry[];
  bonds: BondActor[];
  focus: FocusId;
  stance: StanceId;
  vowLabel: string;
  fatePoints: number;
  maxFatePoints: number;
  activeChapter: ActiveChapterState | null;
  completedChapters: string[];
  seenHistoryIds: string[];
  seenReflections: number[];
  willResolved: boolean;
  willSummary: string;
  lastDecisionAge: number;
  lastProactiveYear: number;
  proactiveCooldownYears: number;
  entropyMultiplier: number;
  legacyEchoes: LegacyEcho[];
  pendingDecision: PendingDecision | null;
  logs: YearLogEntry[];
  obituary: V4Obituary | null;
}

export interface V4StartConfig {
  mode: PlayMode;
  trialId?: string;
  eraId?: string;
  worldId?: string;
  archetypeId?: Stage1ArchetypeId;
  gender?: "male" | "female" | "random";
  seed?: number;
}

export interface V4Prefs {
  speed: FlowSpeed;
  srAnnounce: boolean;
  autoResume: boolean;
}

export interface ImperiumPopulationStats {
  totalOfficialSouls: number;
  avgAge: number;
  violentOrAttritionPct: number;
  deadliestWorldName: string;
  deadliestWorldCount: number;
  trialsClearedCount: number;
  topArchetypeName: string;
}

export const FLOW_SPEED_MS: Record<FlowSpeed, number> = {
  slow: 12000,
  normal: 7000,
  fast: 3500,
  turbo: 1500
};

export const FLOW_SPEED_LABELS: Record<FlowSpeed, string> = {
  slow: "느림",
  normal: "보통",
  fast: "빠름",
  turbo: "초고속"
};

export const STANCE_LABELS: Record<StanceId, string> = {
  cautious: "신중",
  balanced: "균형",
  bold: "과감"
};

export const FOCUS_META: Record<FocusId, { label: string; desc: string }> = {
  survival: { label: "생존과 회복", desc: "육신을 추스르고 위험을 피함" },
  duty: { label: "직무와 공훈", desc: "입지 유지선을 방어하고 무력·권위를 다짐" },
  craft: { label: "수련과 지략", desc: "지략과 무력을 연마해 승부처를 대비함" },
  faith: { label: "기도와 교리", desc: "황제 신앙을 다지고 정신을 바로 세움" },
  bonds: { label: "인연과 결속", desc: "가족과 전우의 신뢰를 지키고 돌봄" },
  forbidden: { label: "금기와 암거래", desc: "큰 입지·지략을 노리되 워프 오염 위험을 감수함" }
};

export const APTITUDE_LABELS: Record<AptitudeKey, string> = {
  might: "무력",
  cunning: "지략",
  authority: "권위"
};

export const APTITUDE_RANK_LABELS: Record<AptitudeRank, string> = {
  0: "미숙",
  1: "보통",
  2: "숙련",
  3: "정예",
  4: "전설"
};
