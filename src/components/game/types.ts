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

export type ActionStance = "cautious" | "balanced" | "bold";

export interface StanceMeta {
  id: string;
  name: string;
  shortLabel: string;
  desc: string;
}

export interface CohortPeer {
  name: string;
  homeWorldId: string;
  homeWorldName: string;
  careerId: string;
  careerName: string;
  destiny: string;
}

export interface PrevLifeLegacy {
  name: string;
  homeWorldId: string;
  careerTitle: string;
  deathCause: string;
  deathYear: number;
  age: number;
  isHeretic: boolean;
}

export interface StartConfig {
  mode: "random" | "custom";
  difficulty?: "standard" | "grimdark";
  eraId?: string;
  worldId?: string;
  originId?: string;
  traitId?: string;
  gender?: string;
  customName?: string;
  prevLifeLegacy?: PrevLifeLegacy | null;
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
  // Stage 26 / Phase 1A 확장 (선택 필드 — v4~v6 세이브 100% 하위 호환)
  eventId?: string | null;
  eventTitle?: string | null;
  eventPremise?: string | null;
  choiceSummary?: string | null;
  lifeChapter?: string | null;
  isHighlight?: boolean;
  isEpochMontage?: boolean;
  isAutoResolvedEvent?: boolean;
}

export interface AlignmentScores {
  humane: number;
  dogmatic: number;
  ruthless: number;
}

export interface AlignmentInfo {
  dominant: string;
  tier: number;
  label: string;
  fullLabel: string;
  detail: string;
  scores?: AlignmentScores;
}

export interface AlignmentMetaItem {
  key?: string;
  label?: string;
  biasLabel: string;
  [key: string]: unknown;
}

export interface LifeGrade {
  rank: string;
  title: string;
  verdict: string;
  score?: number;
  officialRecord?: string;
  scorecardLines?: string[];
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

export interface AwakenedAnomalySummary {
  key: string;
  name: string;
  summary: string;
}

export interface StatMetaItem {
  key: string;
  name: string;
  short?: string;
  desc?: string;
}

export interface PerkMeta {
  name: string;
  desc: string;
}

export interface SegmentumSummary {
  name: string;
  nihilusAfterRift?: boolean;
  desc?: string;
}

export interface CareerDoctrineSummary {
  key: string;
  name: string;
  summary: string;
  checkMods?: Record<string, number>;
  focusId?: string;
  focusLabel?: string;
  hazardMult?: number;
}

export interface WorldCapabilities {
  urbanLevel?: string;
  hasManufactorum?: boolean;
  hasCivicMarkets?: boolean;
  hasSpaceportTraffic?: boolean;
  isWarzone?: boolean;
  climate?: string;
}

export interface WorldSummary {
  id: string;
  name: string;
  en?: string;
  classCode?: string;
  worldClass?: string;
  segmentum?: string;
  population?: string;
  baseLifeExpectancy?: number;
  guardRegiment?: string | null;
  astartesChapter?: string | null;
  desc?: string;
  source?: string;
  tags?: string[];
  capabilities?: WorldCapabilities;
  perk?: PerkMeta | null;
}

export interface OriginSummary {
  id: string;
  name: string;
  desc?: string;
}

export interface TraitSummary {
  id: string;
  name: string;
  desc?: string;
  talent?: PerkMeta | null;
}

export interface CareerSummary {
  id: string;
  name: string;
  en?: string;
  faction?: string;
  tree?: string;
  treeName?: string;
  tier?: number;
  selectable?: boolean;
  entryMode?: string;
  lifeBonus?: number;
  req?: Record<string, unknown> | null;
  desc?: string;
  source?: string;
}

export interface ChapterSummary {
  id: string;
  name: string;
  en?: string;
  primarch?: string;
  homeworld?: string;
  battleCry?: string;
  statMods?: Record<string, number>;
  faithBonus?: number;
  allowPsyker?: boolean;
  desc?: string;
  source?: string;
}

export interface EraPreset {
  id: string;
  name: string;
  desc: string;
  minYear?: number;
  maxYear?: number;
}

export interface NamedCharacter {
  id: string;
  name: string;
  en?: string;
  title?: string;
  faction?: string;
  era?: string;
  quote?: string;
  desc?: string;
  source?: string;
}

export interface TimelineDataSummary {
  id: string;
  year: number;
  title: string;
  en?: string;
  scope?: string;
  summary?: string;
  source?: string;
  [key: string]: unknown;
}

export interface EventOutcome {
  text?: string;
  addTags?: string[];
  removeTags?: string[];
  stats?: Record<string, number>;
  wounds?: number;
  faith?: number;
  corruption?: number;
  [key: string]: unknown;
}

export interface EventCheck {
  stat: string;
  diff?: number;
  [key: string]: unknown;
}

export interface EventChoice {
  label: string;
  logSummary?: string;
  req?: Record<string, unknown> | null;
  check?: EventCheck | null;
  effect?: EventOutcome | null;
  success?: EventOutcome | null;
  fail?: EventOutcome | null;
  critSuccess?: EventOutcome | null;
  critFail?: EventOutcome | null;
}

export interface PendingEvent {
  id: string;
  title: string;
  text: string;
  logPremise?: string;
  isTimeline?: boolean;
  year?: number;
  category?: string;
  alignBias?: string;
  reqLabel?: string;
  scope?: string;
  characters?: string[];
  previouslyMetCharacters?: string[];
  choices?: EventChoice[];
  source?: string;
  isHonorableEnding?: boolean;
  isCrisisBrink?: boolean;
}

export interface CheckPreview {
  statName: string;
  target: number;
  capped?: boolean;
  modText?: string;
  usedPreparedCheck?: boolean;
  usedMemoryHookId?: string | null;
}

export interface AdmissionPreview {
  target: number;
  chance?: number;
  statName?: string;
  [key: string]: unknown;
}

export interface TravelEvaluation {
  valid?: boolean;
  reason?: string;
  autoApprove?: boolean;
  chance?: number;
  distanceLabel?: string;
  [key: string]: unknown;
}

export interface FocusMeta {
  id?: string;
  name: string;
  desc: string;
}

export interface ActionResult {
  ok?: boolean;
  dead?: boolean;
  msg?: string;
  reason?: string;
  status?: string;
  isNewYear?: boolean;
  yearsElapsed?: number;
  quietCompressed?: boolean;
  event?: PendingEvent;
  outcome?: EventOutcome;
  [key: string]: unknown;
}

export interface ReckoningAxisEntry {
  key: string;
  name: string;
  value: number;
}

export interface ReckoningLadderEntry {
  startedYear: number;
  stage: number;
}

export interface ReckoningState {
  scrutiny: number;
  debt: number;
  rivals: number;
  temptation: number;
  ladders: Record<string, ReckoningLadderEntry>;
  triggeredThresholds: Record<string, number>;
  lastThresholdYear: number;
  lastLeapActionYear: number;
  resolvedCount: number;
  survivedCataclysm: number;
  ruinedCount: number;
}

export interface ActiveCampaign {
  theaterId: string;
  title: string;
  tag?: string;
  worldId?: string;
  role: string;
  startYear: number;
  startQuarter: number;
  durationQ: number;
  elapsedQ: number;
  act: number;
  comradeName: string;
  comradeRank?: string;
  comradeOrigin?: string;
  bondSlot: string;
  comradeTrust: number;
  comradeAlive: boolean;
  beatsFired?: number[];
}

export interface CompletedCampaign {
  theaterId: string;
  title: string;
  startYear: number;
  endYear: number;
  role: string;
  comradeName: string;
  comradeAlive: boolean;
  outcome: string;
}

export interface CampaignSummary {
  theaterId: string;
  title: string;
  act: number;
  elapsedQ: number;
  durationQ: number;
  roleLabel: string;
  comradeName: string;
  comradeTrust: number;
  comradeAlive: boolean;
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
  bonds?: Record<string, string>;
  deceasedBonds?: Partial<Record<string, string>>;
  deathCause?: string;
  finalGrade?: LifeGrade | null;
  stats: Record<string, number>;
  reckoning?: ReckoningState;
  activeCampaign?: ActiveCampaign | null;
  completedCampaigns?: CompletedCampaign[];
  lastCampaignEndYear?: number;
  logs?: LogEntry[];
}

export interface WorldVisitRecord {
  firstArrivedYear: number;
  arrivedYear: number;
  arrivedQuarter: number;
  visits: number;
}

export interface ActiveArc {
  id: string;
  title: string;
  step: number;
  startedYear?: number;
  worldId?: string;
}

export interface ScheduledEvent {
  id: string;
  kind: string;
  arcId?: string | null;
  step?: number;
  actorKey?: string | null;
  dueYear: number;
  dueQuarter: number;
}

export interface ActorRecord {
  name: string;
  role: string;
  worldId?: string;
  careerTag?: string;
  metAge?: number;
  status: string;
  affinity?: number;
  nextBeatDueAge?: number;
  lastBeatYear?: number;
}

export interface MemoryHook {
  id: string;
  label: string;
  category: string;
  statHint: string;
  bonus: number;
  year?: number;
  usesLeft: number;
  lastUsedYear?: number;
  leadText?: string;
}

export interface WorldLedgerEntry {
  year: number;
  kind: string;
  summary: string;
}

export interface ActiveEpoch {
  id: string;
  name: string;
  shortName: string;
  startYear: number;
  endYear: number;
  beatsSeen?: number;
}

export interface PreparedCheck {
  label: string;
  bonus: number;
  grantedYear?: number;
  expiresYear?: number;
}

export interface GameState extends CharacterSummaryState {
  id: string;
  mode: string;
  gender: string;
  traitId: string;
  focus: string;
  wounds: number;
  maxWounds: number;
  faith: number;
  corruption: number;
  tags: string[];
  bonds?: Record<string, string>;
  deceasedBonds?: Partial<Record<string, string>>;
  usedYouthFatalStand?: boolean;
  youthFatalStandAge?: number | null;
  worldVisits?: Record<string, WorldVisitRecord>;
  seenCharacterSpotlights?: string[];
  lastNamedEncounterYear?: number;
  lastEnvHazardYear?: number;
  milestoneCounters?: Record<string, number>;
  milestoneAwakenings?: number;
  activeArcs?: ActiveArc[];
  completedArcs?: string[];
  scheduledEvents?: ScheduledEvent[];
  actors?: Record<string, ActorRecord>;
  memoryHooks?: MemoryHook[];
  worldLedger?: Record<string, WorldLedgerEntry[]>;
  activeEpoch?: ActiveEpoch | null;
  lastEpochEndYear?: number;
  lastFactionDutyYear?: number;
  preparedCheck?: PreparedCheck | null;
  quietStartYear?: number | null;
  recentStorylets?: string[];
  logs: LogEntry[];
  pendingEvent: PendingEvent | null;
  lastRoll?: RollMeta | null;
  saveVersion?: number;
  lastAlignKey?: "humane" | "dogmatic" | "ruthless" | null;
  globalFlags?: { greatRiftOpened?: boolean; [key: string]: unknown };
  alignment?: AlignmentScores;
  rejuvenatCount?: number;
  augmeticsCount?: number;
  stance?: string;
  lastMajorEventQuarterAbs?: number;
  cohortPeers?: CohortPeer[];
  cohortDecadesLogged?: number[];
  cohortPeerMilestonesLogged?: number[];
  prevLifeLegacy?: PrevLifeLegacy | null;
  prevLifeCrossingDone?: boolean;
  [key: string]: unknown;
}

export interface GameDataBundle {
  WORLDS: WorldSummary[];
  ORIGINS: OriginSummary[];
  TRAITS: TraitSummary[];
  CAREERS: CareerSummary[];
  CHAPTERS: ChapterSummary[];
  CHARACTERS: NamedCharacter[];
  TIMELINE: TimelineDataSummary[];
  EVENTS?: unknown[];
  CHRONICLES?: unknown[];
  [key: string]: unknown;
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
  trialCheck?: EventCheck | null;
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

export interface StorageEngineView {
  SAVE_VERSION: number;
  migrateState: (raw: unknown) => GameState | null;
  evaluateLifeGrade: (state: CharacterSummaryState) => LifeGrade;
  getCareerDisplayTitle: (state: CharacterSummaryState) => string;
  normalizeAlignment: (state: CharacterSummaryState) => AlignmentScores;
  sortTagsByImportance?: (tags: string[], limit?: number) => string[];
}

export interface ChronicleEngineView {
  STAT_META: Record<string, StatMetaItem>;
  TAG_LABELS?: Record<string, string>;
  getWorld: (id: string) => WorldSummary;
  getOrigin: (id: string) => OriginSummary;
  getTrait?: (id: string) => TraitSummary;
  getCareer: (id: string) => CareerSummary;
  getChapter: (id: string) => ChapterSummary | null;
  getCharacter: (id: string) => NamedCharacter | null;
  getCareerDisplayTitle: (state: CharacterSummaryState) => string;
  getAlignmentInfo: (state: CharacterSummaryState) => AlignmentInfo;
  evaluateLifeGrade: (state: CharacterSummaryState) => LifeGrade;
  getAcquiredTraits?: (state: CharacterSummaryState) => AcquiredTraitSummary[];
  getPermanentScars?: (state: CharacterSummaryState) => AcquiredTraitSummary[];
  getActiveReckoningAxes?: (state: CharacterSummaryState, minVal?: number) => ReckoningAxisEntry[];
  getCampaignSummary?: (state: CharacterSummaryState) => CampaignSummary | null;
  getCareerDoctrine?: (state: CharacterSummaryState) => CareerDoctrineSummary | null;
  computeRoleBand?: (state: CharacterSummaryState) => string;
  computeLifeExpectancy?: (state: CharacterSummaryState) => number;
  formatImperialYear: (year: number) => string;
  formatImperialDate: (year: number, quarter: number) => string;
  formatBondTagLabel?: (
    tag: string,
    bonds?: Record<string, string> | null,
    tagLabels?: Record<string, string>,
    style?: "colon" | "paren",
    distantWorldName?: string
  ) => string;
}

export interface ImperiumEngine extends ChronicleEngineView, StorageEngineView {
  FOCUSES: Record<string, FocusMeta>;
  STANCES?: Record<string, StanceMeta>;
  ERA_PRESETS: EraPreset[];
  TAG_LABELS: Record<string, string>;
  ALIGNMENT_META?: Record<string, AlignmentMetaItem>;
  ACQUIRED_TRAIT_EFFECTS?: Record<string, AcquiredTraitSummary>;
  PERMANENT_SCAR_EFFECTS?: Record<string, AcquiredTraitSummary>;
  CAREER_DOCTRINES?: Record<string, CareerDoctrineSummary>;
  getTrait: (id: string) => TraitSummary;
  clamp: (value: number, min: number, max: number) => number;
  computeLifeExpectancy: (state: CharacterSummaryState) => number;
  isImmortalBodyClass?: (bodyClass: string) => boolean;
  computeBodyClass?: (state: CharacterSummaryState, career?: CareerSummary | null, tagSet?: Set<string> | null) => string;
  getAllStatCaps?: (state: GameState) => Record<string, number>;
  getAwakenedAnomalies?: (state: GameState) => AwakenedAnomalySummary[];
  isTraitImmune?: (state: GameState, traitKey: string) => boolean;
  isPermanentScarTag?: (tag: string) => boolean;
  canUseBlackShipSurrender?: (state: GameState) => { ok: boolean; reason?: string };
  checkReq: (state: GameState, req?: Record<string, unknown> | null) => boolean;
  describeReq: (req?: Record<string, unknown> | null) => string;
  describeUnmetReq?: (state: GameState, req?: Record<string, unknown> | null) => string;
  setStance?: (state: GameState, stanceId: ActionStance) => boolean;
  computeCheckPreview?: (state: GameState, check: EventCheck, evCtx?: PendingEvent | Record<string, unknown> | null) => CheckPreview;
  getAdmissionPreview?: (state: GameState, career: ContextualCareerOption) => AdmissionPreview | null;
  evaluateTravelAttempt: (state: GameState, targetWorldId: string) => TravelEvaluation;
  getWorldShortTag: (world: TravelWorldOption) => string;
  getContextualOptions: (state: GameState) => ContextualOptions;
  createCharacter: (config: StartConfig) => GameState;
  advanceQuarter: (state: GameState, options?: { fastChildhood?: boolean; forceQuarterly?: boolean }) => ActionResult;
  resolvePendingChoice: (state: GameState, choiceIdx: number) => ActionResult | null;
  attemptCareerChange: (state: GameState, careerId: string) => ActionResult;
  performAction: (state: GameState, actionId: string, arg?: string) => ActionResult;
  buildStatusSummary: (state: GameState) => string;
}

export interface GameRuntime {
  engine: ImperiumEngine;
  data: GameDataBundle;
}
