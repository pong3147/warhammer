import { ARCHETYPES_META, getRankTitle, STAGE1_ARCHETYPES } from "../data/archetypes";
import { V4_CHAPTERS_ALL } from "../data/chapters/index";
import { V4_TRIALS } from "../data/chaptersStage1A";
import { getV4Era, getV4World, V4_ERAS, V4_HISTORY, V4_WORLDS } from "../data/worldsAndEras";
import {
  formatCohortSurvival,
  formatImperialYear,
  formatYearSpan,
  getAptitudeRank,
  josa,
  type JosaPair
} from "./koreanJosa";
import {
  APTITUDE_LABELS,
  APTITUDE_RANK_LABELS,
  type AptitudeKey,
  type AspectEntry,
  type BondActor,
  type ChapterScenario,
  type DecisionChoice,
  type FateCostKind,
  type FocusId,
  type LegacyEcho,
  type OutcomeDelta,
  type PendingDecision,
  type Stage1ArchetypeId,
  type V4HallSoul,
  type V4Obituary,
  type V4StartConfig,
  type V4State,
  type YearLogEntry
} from "../types";

const MALE_NAMES = [
  "마르쿠스", "세바스찬", "티투스", "루시우스", "발레리안", "가브리엘", "알라릭", "카시우스", "토비아스", "율리안"
];
const FEMALE_NAMES = [
  "클라라", "베로니카", "엘레나", "카타리나", "세라피나", "미리암", "율리아", "발레리아", "마르타", "아스트리드"
];
const SURNAMES = [
  "콜드웰", "보스", "스털링", "울프슨", "반스", "크로프트", "도른", "하크니스", "케인", "모르간"
];

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function createRng(seed?: number): () => number {
  if (typeof seed !== "number" || !Number.isFinite(seed)) {
    return () => Math.random();
  }
  let a = (seed >>> 0) || 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

function pickWeighted<T>(items: T[], weightFn: (item: T) => number, rng: () => number): T {
  let total = 0;
  for (const item of items) total += Math.max(0, weightFn(item));
  if (total <= 0) return items[0];
  let r = rng() * total;
  for (const item of items) {
    r -= Math.max(0, weightFn(item));
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

function randInt(lo: number, hi: number, rng: () => number): number {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function makeName(gender: "male" | "female", isKrieg: boolean, rng: () => number): string {
  if (isKrieg) {
    const code = randInt(104, 987, rng);
    const batch = randInt(12, 89, rng);
    return `크리그 개체 ${batch}-${code}`;
  }
  const firstPool = gender === "male" ? MALE_NAMES : FEMALE_NAMES;
  const first = firstPool[randInt(0, firstPool.length - 1, rng)];
  const last = SURNAMES[randInt(0, SURNAMES.length - 1, rng)];
  return `${first} ${last}`;
}

function makeUniqueName(
  gender: "male" | "female",
  isKrieg: boolean,
  usedNames: Set<string>,
  rng: () => number
): string {
  let candidate = makeName(gender, isKrieg, rng);
  for (let i = 0; i < 16 && usedNames.has(candidate); i += 1) {
    candidate = makeName(gender, isKrieg, rng);
  }
  usedNames.add(candidate);
  return candidate;
}

function getPrimaryLivingBond(state: V4State): BondActor | null {
  const living = state.bonds.filter((b) => b.alive);
  if (living.length === 0) return null;
  return living.sort((a, b) => b.trust - a.trust)[0];
}

function getBondFallbackLabel(preferredRelations?: BondActor["relation"][]): string {
  if (!preferredRelations || preferredRelations.length === 0) return "이름 없는 동료";
  if (preferredRelations.every((r) => r === "cohort")) return "이름 없는 동기";
  if (preferredRelations.includes("comrade") || preferredRelations.includes("vat_kin")) return "이름 없는 전우";
  return "이름 없는 동료";
}

function getBondForContext(
  state: V4State,
  preferredRelations?: BondActor["relation"][],
  pinnedBondId?: string
): BondActor | null {
  if (pinnedBondId) {
    const pinned = state.bonds.find((b) => b.id === pinnedBondId && b.alive);
    if (pinned) return pinned;
  }
  const living = state.bonds.filter((b) => b.alive);
  if (living.length === 0) return null;
  if (preferredRelations && preferredRelations.length > 0) {
    const matched = living.filter((b) => preferredRelations.includes(b.relation));
    if (matched.length === 0) return null;
    return matched.sort((a, b) => b.trust - a.trust)[0];
  }
  return living.sort((a, b) => b.trust - a.trust)[0];
}

function replaceBondTokens(
  text: string,
  state: V4State,
  bond?: BondActor | null,
  fallbackLabel = "이름 없는 동료"
): string {
  const resolved = bond !== undefined ? bond : getPrimaryLivingBond(state);
  const bondLabel = resolved ? resolved.name : fallbackLabel;
  return text.replace(
    /\{bond(?::(은\/는|이\/가|을\/를|와\/과|으로\/로|와의\/과의))?\}/g,
    (_match, pair?: JosaPair) => (pair ? josa(bondLabel, pair) : bondLabel)
  );
}

export function getAvailableFateCosts(state: V4State): FateCostKind[] {
  const costs: FateCostKind[] = ["scar"];
  if (state.bonds.some((b) => b.alive)) {
    costs.push("bond");
  }
  if (!state.corruptionImmune) {
    costs.push("corruption");
  }
  return costs;
}

function ensureAdultRoleBond(state: V4State, rng: () => number): void {
  const world = getV4World(state.worldId);
  const usedNames = new Set<string>([state.name, ...state.bonds.map((b) => b.name)]);
  if (state.archetypeId === "astartes") {
    if (!state.bonds.some((b) => b.alive && b.relation === "cohort")) {
      state.bonds.push({
        id: `bond_astartes_cohort_${state.year}_${state.bonds.length}`,
        name: makeUniqueName("male", false, usedNames, rng),
        role: "아스타르테스 동기 후보생",
        relation: "cohort",
        trust: 58,
        alive: true,
        metAge: state.age,
        worldName: state.worldName
      });
    }
    return;
  }
  if (state.archetypeId === "astra_militarum") {
    if (!world.isKrieg && !state.bonds.some((b) => b.alive && (b.relation === "comrade" || b.relation === "vat_kin"))) {
      state.bonds.push({
        id: `bond_guard_comrade_${state.year}_${state.bonds.length}`,
        name: makeUniqueName(rng() < 0.5 ? "male" : "female", false, usedNames, rng),
        role: "분대 전우",
        relation: "comrade",
        trust: 56,
        alive: true,
        metAge: state.age,
        worldName: state.worldName
      });
    }
    return;
  }
  if (state.archetypeId === "inquisition") {
    if (!state.bonds.some((b) => b.alive && b.relation === "comrade")) {
      state.bonds.push({
        id: `bond_inq_comrade_${state.year}_${state.bonds.length}`,
        name: makeUniqueName(rng() < 0.5 ? "male" : "female", false, usedNames, rng),
        role: "심문소 동료 수행원",
        relation: "comrade",
        trust: 54,
        alive: true,
        metAge: state.age,
        worldName: state.worldName
      });
    }
    return;
  }
  if (state.archetypeId === "menial_citizen") {
    if (!world.isKrieg && !state.bonds.some((b) => b.alive && b.relation === "comrade")) {
      state.bonds.push({
        id: `bond_menial_comrade_${state.year}_${state.bonds.length}`,
        name: makeUniqueName(rng() < 0.5 ? "male" : "female", false, usedNames, rng),
        role: "작업반 동료",
        relation: "comrade",
        trust: 52,
        alive: true,
        metAge: state.age,
        worldName: state.worldName
      });
    }
  }
}

export function computeLifeExpectancyV4(state: V4State): number {
  const world = getV4World(state.worldId);
  const arch = ARCHETYPES_META[state.archetypeId];
  const rankSpec = arch.ranks[Math.min(state.rankIndex, arch.ranks.length - 1)];
  const scarPenalty = state.aspects.filter((a) => a.kind === "scar").length * 3;
  return Math.max(26, world.baseLifeExp + arch.lifeBonus + (rankSpec.lifeBonus || 0) - scarPenalty);
}

export function computeChoiceChance(state: V4State, choice: DecisionChoice): number {
  const base = choice.baseChance ?? 55;
  const aptKey: AptitudeKey = choice.aptitude || "might";
  const rank = getAptitudeRank(state.aptitudePoints[aptKey]);
  const rankBonus = (rank - 1) * 9;
  const stanceBonus = state.stance === "bold" ? 4 : state.stance === "cautious" ? -2 : 0;
  const aspectBonus =
    choice.discountedByAspectId && state.aspects.some((a) => a.id === choice.discountedByAspectId) ? 10 : 0;
  return clamp(base + rankBonus + stanceBonus + aspectBonus, 15, 92);
}

function createStartingBonds(
  worldName: string,
  isKrieg: boolean,
  archetypeId: Stage1ArchetypeId,
  rng: () => number
): BondActor[] {
  if (isKrieg) {
    return [
      {
        id: "bond_vat_1",
        name: makeName("male", true, rng),
        role: "비타-움 배양 동기",
        relation: "vat_kin",
        trust: 62,
        alive: true,
        metAge: 0,
        worldName
      },
      {
        id: "bond_vat_2",
        name: makeName("female", true, rng),
        role: "비타-움 배양 동기",
        relation: "vat_kin",
        trust: 56,
        alive: true,
        metAge: 0,
        worldName
      },
      {
        id: "bond_drill",
        name: `훈련 교관 ${randInt(11, 79, rng)}호`,
        role: "지하 훈련소 교관",
        relation: "mentor",
        trust: 45,
        alive: true,
        metAge: 4,
        worldName
      }
    ];
  }
  if (archetypeId === "schola_commissariat") {
    return [
      {
        id: "bond_cohort_1",
        name: makeName("female", false, rng),
        role: "스콜라 기숙사 동기",
        relation: "cohort",
        trust: 60,
        alive: true,
        metAge: 0,
        worldName
      },
      {
        id: "bond_cohort_2",
        name: makeName("male", false, rng),
        role: "스콜라 기숙사 동기",
        relation: "cohort",
        trust: 54,
        alive: true,
        metAge: 0,
        worldName
      }
    ];
  }
  return [
    {
      id: "bond_parent",
      name: makeName(rng() < 0.5 ? "male" : "female", false, rng),
      role: "보호자",
      relation: "family",
      trust: 68,
      alive: true,
      metAge: 0,
      worldName
    },
    {
      id: "bond_sibling",
      name: makeName(rng() < 0.5 ? "female" : "male", false, rng),
      role: "손아래 형제",
      relation: "family",
      trust: 64,
      alive: true,
      metAge: 0,
      worldName
    }
  ];
}

export function createV4Life(
  config: V4StartConfig,
  legacySouls: V4HallSoul[] = [],
  unlockedTrials: string[] = []
): V4State {
  const rng = createRng(config.seed);
  const mode = config.mode || "fate";
  const trial = mode === "trial" ? V4_TRIALS.find((t) => t.id === config.trialId) || V4_TRIALS[0] : null;

  let era = trial
    ? getV4Era(trial.fixedEraId)
    : mode === "free" && config.eraId
      ? getV4Era(config.eraId)
      : pickWeighted(V4_ERAS, (e) => e.spawnWeight, rng);

  let birthYear = randInt(era.minYear, era.maxYear, rng);

  const validWorlds = V4_WORLDS.filter((w) => !w.destroyedYear || birthYear < w.destroyedYear - 6);
  const world = trial
    ? getV4World(trial.fixedWorldId)
    : mode === "free" && config.worldId
      ? getV4World(config.worldId)
      : pickWeighted(validWorlds, (w) => w.spawnWeight, rng);

  if (world.destroyedYear && birthYear >= world.destroyedYear - 6) {
    birthYear = world.destroyedYear - 18;
    const matchedEra = V4_ERAS.find((e) => birthYear >= e.minYear && birthYear <= e.maxYear);
    if (matchedEra) {
      era = matchedEra;
    }
  }

  const archetypeId: Stage1ArchetypeId = trial
    ? trial.fixedArchetypeId
    : mode === "free" && config.archetypeId
      ? config.archetypeId
      : pickWeighted(STAGE1_ARCHETYPES, (id) => world.startingArchetypeWeights[id] || 5, rng);

  const gender: "male" | "female" =
    archetypeId === "astartes"
      ? "male"
      : config.gender === "male" || config.gender === "female"
        ? config.gender
        : rng() < 0.5
          ? "male"
          : "female";

  const name = makeName(gender, Boolean(world.isKrieg), rng);
  const aspects: AspectEntry[] = trial ? [...trial.startingAspects] : [];

  // 선천 자질 1종 (블랭크 면역 포함, 아스타르테스는 고증상 블랭크 제외)
  const talentRoll = rng();
  let corruptionImmune = false;
  if (!trial) {
    if (archetypeId !== "astartes" && talentRoll < 0.1) {
      corruptionImmune = true;
      aspects.push({
        id: "asp_blank",
        label: "무혼의 블랭크",
        kind: "talent",
        effectSummary: "워프 오염 완전 면역, 단 주위와 거리감 형성",
        permanent: true
      });
    } else if (talentRoll < 0.4) {
      aspects.push({
        id: "asp_iron_nerves",
        label: "강철 신경",
        kind: "talent",
        effectSummary: "전선 공포와 압박 속에서 침착 유지"
      });
    } else if (talentRoll < 0.7) {
      aspects.push({
        id: "asp_sharp_eye",
        label: "예리한 눈썰미",
        kind: "talent",
        effectSummary: "지략 성장과 암거래 탐색에 유리"
      });
    } else {
      aspects.push({
        id: "asp_devout_heart",
        label: "경건한 심성",
        kind: "talent",
        effectSummary: "황제 신앙 유지와 교단 갈림길에 유리"
      });
    }
  }

  if (world.isKrieg && !aspects.some((a) => a.id === "asp_vita_womb")) {
    aspects.push({
      id: "asp_vita_womb",
      label: "비타-움 배양 개체",
      kind: "origin",
      effectSummary: "크리그 참호·소모전 선택지에서 공포 대가 경감",
      permanent: true
    });
  }

  const bonds = createStartingBonds(world.name, Boolean(world.isKrieg), archetypeId, rng);
  const legacyEchoes: LegacyEcho[] = legacySouls
    .filter((s) => s.deathYear <= birthYear + 60)
    .slice(0, 3)
    .map((s) => ({
      soulId: s.id,
      soulName: s.name,
      worldName: s.worldName,
      rankTitle: s.finalRankTitle,
      deathYear: s.deathYear,
      epitaph: s.epitaph,
      used: false
    }));

  const birthText = world.isKrieg
    ? `${formatImperialYear(birthYear)}, 크리그 지하 비타-움 배양실에서 ${josa(name, "이/가")} 일련번호를 부여받았다. 곁에는 배양 동기 ${josa(bonds[0].name, "와/과")} ${josa(bonds[1].name, "이/가")} 함께 등록되었다.`
    : `${formatImperialYear(birthYear)}, ${world.name}에서 ${josa(name, "이/가")} 태어났다. 출발선에는 ${bonds.map((b) => `${b.role} ${b.name}`).join(", ")}의 숨결이 함께한다.`;

  const initialLog: YearLogEntry = {
    id: `log_${birthYear}_0`,
    year: birthYear,
    yearSpanLabel: formatImperialYear(birthYear),
    age: 0,
    archetypeId,
    rankTitle: getRankTitle(archetypeId, 0, 0, Boolean(world.isKrieg)),
    worldName: world.name,
    kind: "life",
    badge: world.isKrieg ? "배양 등록" : "탄생",
    text: birthText,
    isHighlight: true
  };

  return {
    saveVersion: 1,
    id: `v4_${Date.now()}_${Math.floor(rng() * 100000)}`,
    mode,
    trialId: trial ? trial.id : null,
    trialClearedDuringLife: false,
    unlockedTrials: [...unlockedTrials],
    crisisMiracleUsed: false,
    legacyEncounterDone: false,
    name,
    gender,
    eraId: era.id,
    eraName: era.name,
    worldId: world.id,
    worldName: world.name,
    segmentum: world.segmentum,
    birthYear,
    year: birthYear,
    age: 0,
    alive: true,
    archetypeId,
    rankIndex: 0,
    yearsInRank: 0,
    gauges: {
      body: 86,
      standing: 54,
      faith: 48,
      corruption: 0,
      corruptionIgnited: false
    },
    corruptionImmune,
    aptitudePoints: {
      might: archetypeId === "astartes" ? 18 : 6,
      cunning: archetypeId === "inquisition" ? 16 : 6,
      authority: archetypeId === "schola_commissariat" ? 16 : 6
    },
    aspects,
    bonds,
    focus: "duty",
    stance: "balanced",
    vowLabel: "아직 정해지지 않음",
    fatePoints: 2,
    maxFatePoints: 2,
    activeChapter: null,
    completedChapters: [],
    seenHistoryIds: [],
    seenReflections: [],
    willResolved: false,
    willSummary: "유언을 남기지 못함",
    lastDecisionAge: -5,
    lastProactiveYear: birthYear - 10,
    proactiveCooldownYears: 3,
    entropyMultiplier: trial ? trial.entropyMultiplier : 1.0,
    legacyEchoes,
    pendingDecision: null,
    logs: [initialLog],
    obituary: null
  };
}

function checkTrialCleared(state: V4State): { cleared: boolean; rewardTitle?: string } {
  if (!state.trialId) return { cleared: false };
  const trial = V4_TRIALS.find((t) => t.id === state.trialId);
  if (!trial) return { cleared: false };

  if (trial.id === "trial_krieg_survivor") {
    const livingVatKin = state.bonds.some((b) => b.relation === "vat_kin" && b.alive);
    const adultChapters = state.completedChapters.filter((id) => !id.startsWith("ch_child_"));
    const ok = state.worldId === "krieg" && livingVatKin && (state.age >= 38 || adultChapters.length >= 2);
    return { cleared: ok, rewardTitle: ok ? trial.rewardTitle : undefined };
  }
  if (trial.id === "trial_hive_ascension") {
    const ok =
      (state.archetypeId === "astra_militarum" && state.rankIndex >= 2) || state.archetypeId === "inquisition";
    return { cleared: ok, rewardTitle: ok ? trial.rewardTitle : undefined };
  }
  if (trial.id === "trial_radical_edge") {
    const ok = state.age >= 50 && state.gauges.faith >= 60 && state.gauges.corruption >= 30;
    return { cleared: ok, rewardTitle: ok ? trial.rewardTitle : undefined };
  }
  if (trial.id === "trial_commissar_line") {
    const strongBond = state.bonds.some((b) => b.alive && b.trust >= 60);
    const ok =
      state.archetypeId === "schola_commissariat" && state.rankIndex >= 2 && state.year >= 1000 && strongBond;
    return { cleared: ok, rewardTitle: ok ? trial.rewardTitle : undefined };
  }
  if (trial.id === "trial_astartes_centurion") {
    const ok =
      state.archetypeId === "astartes" && state.age >= 200 && state.rankIndex >= 2 && state.gauges.standing >= 60;
    return { cleared: ok, rewardTitle: ok ? trial.rewardTitle : undefined };
  }
  if (trial.id === "trial_tanith_ghost") {
    const adultChapters = state.completedChapters.filter((id) => !id.startsWith("ch_child_"));
    const ok =
      state.worldId === "tanith" &&
      state.year > 765 &&
      state.age >= 45 &&
      state.gauges.corruption === 0 &&
      adultChapters.length >= 2;
    return { cleared: ok, rewardTitle: ok ? trial.rewardTitle : undefined };
  }
  return { cleared: false };
}

function syncTrialClearedFlag(state: V4State): void {
  if (!state.trialClearedDuringLife && checkTrialCleared(state).cleared) {
    state.trialClearedDuringLife = true;
  }
}

function buildObituary(state: V4State, causeOfDeath: string, causeCategory: V4Obituary["causeCategory"]): V4Obituary {
  const world = getV4World(state.worldId);
  const rankTitle = getRankTitle(state.archetypeId, state.rankIndex, state.age, Boolean(world.isKrieg));
  const survivedBonds = state.bonds.filter((b) => b.alive).map((b) => `${b.role} ${b.name}`);
  const fallenBonds = state.bonds
    .filter((b) => !b.alive)
    .map((b) => `${b.role} ${b.name} (${b.deathNote || "영면"})`);
  const scars = state.aspects.filter((a) => a.kind === "scar").map((a) => a.label);
  const trialSpec = state.trialId ? V4_TRIALS.find((t) => t.id === state.trialId) : undefined;
  const trialResult = checkTrialCleared(state);
  const trialCleared = Boolean(state.trialClearedDuringLife || trialResult.cleared);
  const trialRewardTitle = trialCleared ? trialResult.rewardTitle || trialSpec?.rewardTitle : undefined;

  const truthHeadline = `${state.name}, ${state.age}세에 ${josa(rankTitle, "으로/로")} 생을 마감하다`;
  const scarSentence = scars.length > 0 ? `몸에는 ${scars.join(", ")}의 흔적이 끝내 지워지지 않았다.` : "";
  const vowSentence =
    state.vowLabel !== "아직 정해지지 않음"
      ? `평생 붙든 서원은 "${state.vowLabel}"였다.`
      : "거창한 서원 대신 하루하루를 버텨 냈다.";

  const truthSummary = `${formatImperialYear(state.birthYear)}부터 ${formatImperialYear(state.year)}까지 ${world.name}에서 출발해 ${josa(causeOfDeath, "으로/로")} 눈을 감았다. ${vowSentence} ${scarSentence} ${state.willSummary}`.trim();

  const officialRecord =
    causeCategory === "warp"
      ? `제국 행정부 공보: 해당 인원은 정화 대상 이단 오염으로 기록 말소 처리됨.`
      : state.rankIndex >= 2
        ? `제국 행정부 공보: ${world.name} 소속 ${rankTitle} ${state.name}, 황제 폐하께 충성을 다하고 영광스럽게 순직함.`
        : `제국 행정부 공보: ${world.name} 십일조 인력 1단위 손실 확인. 대체 인원 배정 완료.`;

  return {
    truthHeadline,
    truthSummary,
    officialRecord,
    causeOfDeath,
    causeCategory,
    vowOutcome: state.vowLabel,
    willSummary: state.willSummary,
    trialCleared,
    trialRewardTitle,
    survivedBonds,
    fallenBonds
  };
}

function isChoiceEligible(state: V4State, choice: DecisionChoice): boolean {
  if (choice.requiredAspectId && !state.aspects.some((a) => a.id === choice.requiredAspectId)) {
    return false;
  }
  if (choice.requiredTrialId && !state.unlockedTrials?.includes(choice.requiredTrialId)) {
    return false;
  }
  return true;
}

function shouldTriggerCrisis(state: V4State, fatalCategory: V4Obituary["causeCategory"]): boolean {
  return Boolean(!state.crisisMiracleUsed && state.fatePoints > 0 && fatalCategory !== "aging" && state.age >= 14);
}

function createCrisisDecision(
  state: V4State,
  fatalCause: string,
  fatalCategory: V4Obituary["causeCategory"]
): PendingDecision {
  const available = getAvailableFateCosts(state).filter((c) => !(fatalCategory === "warp" && c === "corruption"));
  const choices: DecisionChoice[] = [
    {
      id: "crisis_accept_death",
      label: "기적을 거부하고 제국 신민의 운명을 받아들인다",
      costSummary: "황제의 은총 미사용 · 그대로 영면",
      mode: "tradeoff",
      outcomeText: `${josa(fatalCause, "을/를")} 피하지 않고 조용히 눈을 감았다.`,
      delta: { triggerDeath: fatalCause }
    }
  ];

  if (available.includes("scar")) {
    choices.push({
      id: "crisis_miracle_scar",
      label: "황제의 은총 — 영구 상흔을 각인하고 죽음의 문턱에서 기적적으로 살아난다",
      costSummary: "황제의 은총 1회 소모 · 영구 상흔 각인 · 치명 위기 탈출",
      mode: "tradeoff",
      crisisFateCost: "scar",
      outcomeText: "죽음의 문턱에서 황제의 빛이 스쳐 지나갔다. 뼈아픈 영구 상흔을 남긴 채 간신히 숨을 되찾았다.",
      delta: {}
    });
  }
  if (available.includes("bond")) {
    const primary = getPrimaryLivingBond(state);
    const bondName = primary ? primary.name : "결속 동료";
    choices.push({
      id: "crisis_miracle_bond",
      label: `황제의 은총 — ${josa(bondName, "이/가")} 대신 몸을 던져 목숨을 건진다`,
      costSummary: `황제의 은총 1회 소모 · ${bondName} 영면 · 치명 위기 탈출`,
      mode: "tradeoff",
      crisisFateCost: "bond",
      outcomeText: `절체절명의 순간 ${josa(bondName, "이/가")} 앞을 가로막으며 목숨을 건져 냈다.`,
      delta: {}
    });
  }
  if (available.includes("corruption")) {
    choices.push({
      id: "crisis_miracle_corruption",
      label: "황제의 은총 — 금지된 워프의 힘으로 죽음을 비틀어 되돌린다",
      costSummary: "황제의 은총 1회 소모 · 워프 오염 +25 점화 · 치명 위기 탈출",
      mode: "tradeoff",
      crisisFateCost: "corruption",
      outcomeText: "금지된 기적으로 운명을 비틀어 목숨을 이었다. 영혼 깊은 곳에 서늘한 워프의 낙인이 남았다.",
      delta: {}
    });
  }

  return {
    id: `crisis_${state.year}_${state.logs.length}`,
    kind: "crisis",
    crisisCategory: fatalCategory,
    title: "치명적 위기 — 황제의 은총의 갈림길",
    subtitle: `${state.age}세 · ${formatImperialYear(state.year)} · 남은 은총 ${state.fatePoints}회`,
    text: `${josa(fatalCause, "이/가")} 목숨을 끊으려 덮쳐 온다. 지금 황제의 은총을 빌려 뼈아픈 대가를 치르고 살아남을지, 운명을 받아들일지 결단해야 한다.`,
    choices,
    allowFatePoint: false
  };
}

function createLegacyDecision(state: V4State, echo: LegacyEcho): PendingDecision {
  const epitaphLine = echo.epitaph ? ` 그 아래에는 "${echo.epitaph}"라는 비문이 선명히 남아 있다.` : "";
  return {
    id: `legacy_${echo.soulId}_${state.year}`,
    kind: "legacy",
    legacyEchoSoulId: echo.soulId,
    title: `선대의 유품 — ${echo.soulName}의 흔적`,
    subtitle: `${state.age}세 · ${formatImperialYear(state.year)} · 공유 은하 원장`,
    text: `보관함 구석에서 과거 ${echo.worldName}의 ${echo.rankTitle} ${josa(echo.soulName, "이/가")} ${formatImperialYear(echo.deathYear)}에 남긴 유품과 기록을 마주쳤다.${epitaphLine}`,
    source: "1 / QUADRILLION: Shared Galaxy Ledger",
    choices: [
      {
        id: "legacy_inherit_relic",
        label: `${echo.soulName}의 낡은 인식표와 교훈을 품고 길을 이어 간다`,
        costSummary: "서사 양상 각인: 선대의 유품 계승 · 신앙 +8 · 결속 신뢰 +8",
        mode: "tradeoff",
        outcomeText: `${echo.soulName}의 흔적을 가슴에 품고 선대가 끝내 보지 못한 내일을 향해 발을 디뎠다.`,
        delta: {
          faith: 8,
          bondTrustDelta: 8,
          addAspect: {
            id: "asp_legacy_heir",
            label: "선대의 유품 계승",
            kind: "deed",
            effectSummary: "역대 영혼의 교훈을 이어받아 결단과 신앙을 지탱함",
            permanent: true
          }
        }
      },
      {
        id: "legacy_archive_honor",
        label: "유품과 기록을 제국 기록원에 정식 봉납해 공적을 인정받는다",
        costSummary: "입지 +14 · 신앙 +4 · 권위 단련",
        mode: "tradeoff",
        outcomeText: "선대의 공적이 제국 행정 기록에 정식으로 등재되었고, 그 예우가 너의 입지로 돌아왔다.",
        delta: { standing: 14, faith: 4, aptitudePoints: { authority: 6 } }
      },
      {
        id: "legacy_decode_notes",
        label: "유품 안쪽에 숨겨진 금지된 비망록 주석을 몰래 해독한다",
        costSummary: "지략 크게 단련 · 입지 +6 · 워프 오염 +8 위험",
        mode: "tradeoff",
        outcomeText: "선대가 경고해 둔 금기의 행간을 읽어 내며 위험하지만 값진 통찰을 얻었다.",
        delta: { standing: 6, corruption: 8, aptitudePoints: { cunning: 10 } }
      }
    ],
    allowFatePoint: false
  };
}

function createWillDecision(state: V4State, pendingCause: string): PendingDecision {
  const living = getPrimaryLivingBond(state);
  const bondName = living ? living.name : "남겨진 동료들";
  return {
    id: `will_${state.year}`,
    kind: "will",
    title: "임종의 문턱 — 마지막 유언",
    subtitle: `${state.age}세 · ${formatImperialYear(state.year)}`,
    text: `${pendingCause}의 그림자가 시야를 덮어 온다. 숨이 멎기 전, 이 생애에서 마지막으로 남길 유언과 유품의 방향을 정해야 한다.`,
    choices: [
      {
        id: "will_to_bond",
        label: `낡은 인식표와 남은 물자를 ${bondName} 앞으로 남긴다`,
        costSummary: "유언 확정 · 결속에 기억 계승",
        mode: "tradeoff",
        outcomeText: `${josa(bondName, "을/를")} 향한 마지막 인사를 남기고 조용히 눈을 감았다.`,
        delta: { triggerDeath: pendingCause }
      },
      {
        id: "will_to_imperium",
        label: "남은 기록과 충성을 황제 폐하와 소속 조직에 바친다",
        costSummary: "유언 확정 · 신앙과 공적 각인",
        mode: "tradeoff",
        outcomeText: "황제의 이름을 마지막으로 읊조리며 제국의 역사 속 한 줄로 스러졌다.",
        delta: { faith: 6, triggerDeath: pendingCause }
      },
      {
        id: "will_burn_truth",
        label: "모든 사적 기록을 불태워 진실만 스스로 안고 떠난다",
        costSummary: "유언 확정 · 침묵의 마감",
        mode: "tradeoff",
        outcomeText: "아무도 모르는 진실을 가슴에 묻은 채 차가운 침묵 속으로 걸어 들어갔다.",
        delta: { triggerDeath: pendingCause }
      }
    ]
  };
}

function createReflectionDecision(state: V4State, milestoneAge: number): PendingDecision {
  const { survived, topPct } = formatCohortSurvival(milestoneAge, state.worldId);
  return {
    id: `reflect_${milestoneAge}`,
    kind: "reflection",
    title: `${milestoneAge}세의 성찰 — 살아남은 자의 질문`,
    subtitle: `같은 해 태어난 100만 명 중 약 ${survived.toLocaleString("ko-KR")}명 생존 (상위 ${topPct}%)`,
    text: `어느덧 ${milestoneAge}세다. 같은 해 제국 전역에서 숨을 내쉰 동기 100만 명 가운데 이제 약 ${survived.toLocaleString("ko-KR")}명만이 남아 있다. 여기까지 버텨 온 대가로 무엇을 잃었고, 앞으로 무엇을 붙들고 살 것인가.`,
    choices: [
      {
        id: "ref_vow_bonds",
        label: "거창한 제국보다 곁에 남은 사람들의 이름만은 끝까지 지킨다",
        costSummary: "서원 설정: 곁의 이름을 지킨다 · 결속 신뢰 +12",
        mode: "tradeoff",
        outcomeText: "남은 세월의 이유를 곁의 얼굴들에서 찾기로 다짐했다.",
        delta: { setVow: "곁의 이름을 끝까지 지킨다", setStance: "cautious", bondTrustDelta: 12 }
      },
      {
        id: "ref_vow_climb",
        label: "밟히지 않기 위해 더 높은 계급과 권한의 정점으로 오른다",
        costSummary: "서원 설정: 정점을 향해 오른다 · 입지 +10 · 권위 단련",
        mode: "tradeoff",
        outcomeText: "제국에서 살아남는 유일한 길은 명령받는 쪽이 아니라 명령하는 쪽에 서는 것임을 새겼다.",
        delta: { setVow: "정점을 향해 오른다", setStance: "bold", standing: 10, aptitudePoints: { authority: 6 } }
      },
      {
        id: "ref_vow_faith",
        label: "고통마저 황제 폐하의 뜻으로 받아들이며 신앙을 증명한다",
        costSummary: "서원 설정: 신앙으로 시대를 버틴다 · 신앙 +12",
        mode: "tradeoff",
        outcomeText: "흔들리는 은하 속에서 신념 하나만은 꺾이지 않겠다고 맹세했다.",
        delta: { setVow: "신앙으로 시대를 버틴다", setStance: "balanced", faith: 12 }
      }
    ]
  };
}

function applyOutcomeDelta(
  state: V4State,
  delta: OutcomeDelta,
  pinnedBondId?: string,
  rng?: () => number
): string[] {
  const notes: string[] = [];
  const standingLabel = ARCHETYPES_META[state.archetypeId].standingLabel;

  if (delta.body) {
    state.gauges.body = clamp(state.gauges.body + delta.body, 0, 100);
    notes.push(`육신 ${delta.body > 0 ? `+${delta.body}` : delta.body}`);
  }
  if (delta.standing) {
    state.gauges.standing = clamp(state.gauges.standing + delta.standing, 0, 100);
    notes.push(`${standingLabel} ${delta.standing > 0 ? `+${delta.standing}` : delta.standing}`);
  }
  if (delta.faith) {
    state.gauges.faith = clamp(state.gauges.faith + delta.faith, 0, 100);
    notes.push(`신앙 ${delta.faith > 0 ? `+${delta.faith}` : delta.faith}`);
  }
  if (delta.corruption && delta.corruption > 0) {
    if (state.corruptionImmune) {
      notes.push("무혼 면역으로 워프 오염 차단");
    } else {
      const wasIgnited = state.gauges.corruptionIgnited;
      state.gauges.corruption = clamp(state.gauges.corruption + delta.corruption, 0, 100);
      if (state.gauges.corruption > 0) state.gauges.corruptionIgnited = true;
      notes.push(
        wasIgnited
          ? `워프 오염 +${delta.corruption}`
          : `워프 오염 점화 +${delta.corruption}`
      );
    }
  }
  if (delta.aptitudePoints) {
    (Object.keys(delta.aptitudePoints) as AptitudeKey[]).forEach((k) => {
      const add = delta.aptitudePoints?.[k] || 0;
      if (add > 0) {
        const beforeRank = getAptitudeRank(state.aptitudePoints[k]);
        state.aptitudePoints[k] = clamp(state.aptitudePoints[k] + add, 0, 100);
        const afterRank = getAptitudeRank(state.aptitudePoints[k]);
        if (afterRank > beforeRank) {
          notes.push(`${APTITUDE_LABELS[k]} ${APTITUDE_RANK_LABELS[afterRank]} 승급`);
        } else {
          notes.push(`${APTITUDE_LABELS[k]} 단련`);
        }
      }
    });
  }
  if (delta.bondTrustDelta) {
    const target = getBondForContext(state, undefined, pinnedBondId);
    if (target) {
      target.trust = clamp(target.trust + delta.bondTrustDelta, 0, 100);
      notes.push(`${target.name} 신뢰 ${delta.bondTrustDelta > 0 ? `+${delta.bondTrustDelta}` : delta.bondTrustDelta}`);
    }
  }
  if (delta.bondDies) {
    const target = getBondForContext(state, undefined, pinnedBondId);
    if (target) {
      target.alive = false;
      target.diedAge = state.age;
      target.deathNote = delta.bondDeathNote || "전선에서 영면";
      notes.push(`${target.name} 영면`);
    }
  }
  if (delta.addAspect && !state.aspects.some((a) => a.id === delta.addAspect?.id)) {
    state.aspects.push(delta.addAspect);
    notes.push(`양상 각인: ${delta.addAspect.label}`);
  }
  if (delta.removeAspectId) {
    state.aspects = state.aspects.filter((a) => a.permanent || a.id !== delta.removeAspectId);
  }
  if (delta.shiftArchetype && delta.shiftArchetype !== state.archetypeId) {
    state.archetypeId = delta.shiftArchetype;
    state.rankIndex = 0;
    state.yearsInRank = 0;
    ensureAdultRoleBond(state, rng || createRng(state.year * 17 + state.age));
    notes.push(`진로 전환: ${ARCHETYPES_META[delta.shiftArchetype].name}`);
  }
  if (delta.promoteRank) {
    const maxRank = ARCHETYPES_META[state.archetypeId].ranks.length - 1;
    if (state.rankIndex < maxRank) {
      state.rankIndex += 1;
      state.yearsInRank = 0;
      const world = getV4World(state.worldId);
      notes.push(`계급 승급: ${getRankTitle(state.archetypeId, state.rankIndex, state.age, Boolean(world.isKrieg))}`);
    }
  }
  if (delta.setVow) {
    state.vowLabel = delta.setVow;
    notes.push(`생애 서원: ${delta.setVow}`);
  }
  if (delta.setStance) {
    state.stance = delta.setStance;
  }

  return notes;
}

function finalizeDeath(state: V4State, causeOfDeath: string, causeCategory: V4Obituary["causeCategory"]): void {
  const world = getV4World(state.worldId);
  state.alive = false;
  state.pendingDecision = null;
  state.obituary = buildObituary(state, causeOfDeath, causeCategory);
  state.logs.unshift({
    id: `log_death_${state.year}_${state.logs.length}`,
    year: state.year,
    yearSpanLabel: formatImperialYear(state.year),
    age: state.age,
    archetypeId: state.archetypeId,
    rankTitle: getRankTitle(state.archetypeId, state.rankIndex, state.age, Boolean(world.isKrieg)),
    worldName: state.worldName,
    kind: "death",
    badge: "영면",
    title: state.obituary.truthHeadline,
    text: state.obituary.truthSummary,
    isHighlight: true
  });
}

function tryAutoRankPromotion(state: V4State): string | null {
  if (state.age < 14) return null;
  const arch = ARCHETYPES_META[state.archetypeId];
  const nextIndex = state.rankIndex + 1;
  if (nextIndex >= arch.ranks.length) return null;
  const nextRank = arch.ranks[nextIndex];
  if (state.age < nextRank.minAge) return null;
  if (state.gauges.standing < nextRank.minStanding) return null;
  if (nextRank.minAptitude) {
    const curRank = getAptitudeRank(state.aptitudePoints[nextRank.minAptitude.key]);
    if (curRank < nextRank.minAptitude.rank) return null;
  }
  state.rankIndex = nextIndex;
  state.yearsInRank = 0;
  return `꾸준한 공적과 유지선 관리가 인정받아 ${josa(nextRank.title, "으로/로")} 승급했다.`;
}

function pickNextChapter(state: V4State, rng: () => number): ChapterScenario | null {
  const world = getV4World(state.worldId);
  const eligible = V4_CHAPTERS_ALL.filter((ch) => {
    if (state.completedChapters.includes(ch.id)) return false;
    if (state.age < ch.minAge || state.age > ch.maxAge) return false;
    if (!ch.archetypes.includes(state.archetypeId)) return false;
    if (ch.kriegOnly && !world.isKrieg) return false;
    if (ch.excludeKrieg && world.isKrieg) return false;
    if (typeof ch.minStanding === "number" && state.gauges.standing < ch.minStanding) return false;
    if (typeof ch.maxStanding === "number" && state.gauges.standing > ch.maxStanding) return false;
    if (ch.requiresCorruptionIgnited && !state.gauges.corruptionIgnited) return false;
    if (ch.requiredAspectId && !state.aspects.some((a) => a.id === ch.requiredAspectId)) return false;
    if (ch.requiredTrialId && !state.unlockedTrials?.includes(ch.requiredTrialId)) return false;
    return true;
  });
  if (eligible.length === 0) return null;
  return eligible[randInt(0, eligible.length - 1, rng)];
}

export function advanceOneYear(prevState: V4State, seed?: number): V4State {
  if (!prevState.alive || prevState.pendingDecision) return prevState;
  const rng = createRng(seed);
  const state: V4State = JSON.parse(JSON.stringify(prevState)) as V4State;
  const world = getV4World(state.worldId);
  const arch = ARCHETYPES_META[state.archetypeId];

  // 초장수 압축 보폭: 필멸자 1년(1.0배), 100세+ 5년(1.8배), 150세+ 10년(2.5배)
  const stepYears = state.age >= 150 ? 10 : state.age >= 100 ? 5 : 1;
  const paceMult = stepYears === 10 ? 2.5 : stepYears === 5 ? 1.8 : 1.0;
  const startYear = state.year + 1;
  state.age += stepYears;
  state.year += stepYears;
  state.yearsInRank += stepYears;
  const yearSpanLabel = formatYearSpan(startYear, state.year);
  const rankTitle = getRankTitle(state.archetypeId, state.rankIndex, state.age, Boolean(world.isKrieg));
  const lifeExp = computeLifeExpectancyV4(state);

  const sentences: string[] = [];

  // 1. 제국 엔트로피 (성인기 입지 자연 감쇠) & 연간 초점 정산
  if (state.age >= 14) {
    const entropyLoss = Math.round((arch.baseEntropy + (world.entropyBase - 4)) * state.entropyMultiplier * paceMult);
    state.gauges.standing = clamp(state.gauges.standing - entropyLoss, 0, 100);
  }

  const focus: FocusId = state.focus;
  if (focus === "survival") {
    // 불사 루프 차단: 기대수명 70% 이하에서만 소폭 회복
    const heal = state.age <= lifeExp * 0.7 ? Math.round(3 * paceMult) : 0;
    state.gauges.body = clamp(state.gauges.body + heal, 0, 100);
  } else if (focus === "duty") {
    state.gauges.standing = clamp(state.gauges.standing + Math.round(6 * paceMult), 0, 100);
    state.aptitudePoints.might = clamp(state.aptitudePoints.might + Math.round(2 * paceMult), 0, 100);
    state.aptitudePoints.authority = clamp(state.aptitudePoints.authority + Math.round(2 * paceMult), 0, 100);
  } else if (focus === "craft") {
    state.gauges.standing = clamp(state.gauges.standing + Math.round(3 * paceMult), 0, 100);
    state.aptitudePoints.cunning = clamp(state.aptitudePoints.cunning + Math.round(3 * paceMult), 0, 100);
    state.aptitudePoints.might = clamp(state.aptitudePoints.might + Math.round(2 * paceMult), 0, 100);
  } else if (focus === "faith") {
    state.gauges.faith = clamp(state.gauges.faith + Math.round(4 * paceMult), 0, 100);
    state.gauges.standing = clamp(state.gauges.standing + Math.round(2 * paceMult), 0, 100);
  } else if (focus === "bonds") {
    const b = getPrimaryLivingBond(state);
    if (b) b.trust = clamp(b.trust + Math.round(4 * paceMult), 0, 100);
    state.gauges.standing = clamp(state.gauges.standing + Math.round(1 * paceMult), 0, 100);
  } else if (focus === "forbidden") {
    state.gauges.standing = clamp(state.gauges.standing + Math.round(7 * paceMult), 0, 100);
    state.aptitudePoints.cunning = clamp(state.aptitudePoints.cunning + Math.round(4 * paceMult), 0, 100);
    if (!state.corruptionImmune) {
      state.gauges.corruption = clamp(state.gauges.corruption + Math.round(5 * paceMult), 0, 100);
      if (state.gauges.corruption > 0) state.gauges.corruptionIgnited = true;
    }
  }

  // 2. 노화 및 환경 소모
  let fatalCause: string | null = null;
  let fatalCategory: V4Obituary["causeCategory"] = "attrition";

  if (state.age > lifeExp * 0.75) {
    const over = (state.age - lifeExp * 0.75) / Math.max(8, lifeExp * 0.25);
    const decay = Math.max(2, Math.round((3 + over * 5) * (arch.transhuman ? 0.5 : 1.0) * paceMult));
    state.gauges.body = clamp(state.gauges.body - decay, 0, 100);
    if (state.gauges.body <= 0) {
      if (state.age < 52 && !arch.transhuman) {
        fatalCause = "과로와 열악한 환경에 의한 조기 소모사";
        fatalCategory = "attrition";
      } else {
        fatalCause = "노환에 따른 영면";
        fatalCategory = "aging";
      }
    }
  } else if (state.age >= 14 && rng() < 0.22) {
    const attrition = Math.round((state.stance === "bold" ? 6 : 4) * (arch.transhuman && stepYears > 1 ? 1.2 : 1.0));
    state.gauges.body = clamp(state.gauges.body - attrition, 0, 100);
    if (state.gauges.body <= 0) {
      fatalCause = "전선 소모와 과로 누적";
      fatalCategory = "attrition";
    }
  }

  if (state.gauges.corruption >= 100) {
    fatalCause = "워프 오염 임계 돌파에 따른 영혼 붕괴";
    fatalCategory = "warp";
  }

  // 3. 기본 한 해 완결 문단 합성 (배경 통계-생활 시뮬레이터)
  const flavorPool =
    world.destroyedYear && state.year >= world.destroyedYear && world.postDestructionFlavor?.length
      ? world.postDestructionFlavor
      : world.dailyFlavor;
  const flavor = flavorPool[randInt(0, flavorPool.length - 1, rng)];
  sentences.push(flavor);

  const primaryBond = getPrimaryLivingBond(state);
  if (primaryBond && state.age >= 5) {
    if (primaryBond.relation === "family" && state.age >= 46 && rng() < 0.16) {
      primaryBond.alive = false;
      primaryBond.diedAge = state.age;
      primaryBond.deathNote = "세월을 이기지 못하고 영면";
      sentences.push(`${primaryBond.role} ${josa(primaryBond.name, "이/가")} 오랜 세월 끝에 숨을 거두었다.`);
    } else if (rng() < 0.45) {
      sentences.push(`${primaryBond.role} ${josa(primaryBond.name, "와/과")} 짧은 안부를 나누며 한 해를 버텼다.`);
    }
  }

  // 역대 영혼 공유 은하 원장 교차 문단 (생애 중 1~2회)
  const unusedEcho = state.legacyEchoes.find((e) => !e.used);
  if (unusedEcho && state.age >= 16 && rng() < 0.12) {
    unusedEcho.used = true;
    const epitaphNote = unusedEcho.epitaph ? ` 그 아래에는 "${unusedEcho.epitaph}"라는 문구가 남아 있었다.` : "";
    sentences.push(
      `추모비 기록 속에서 과거 ${unusedEcho.worldName}의 ${unusedEcho.rankTitle} ${unusedEcho.soulName}의 흔적을 마주쳤다.${epitaphNote}`
    );
  }

  // 14세 성인기 입문 문단 및 조직 인연 생성
  if (state.age === 14) {
    ensureAdultRoleBond(state, rng);
    sentences.push(
      `만 14세 성년에 이르러 ${ARCHETYPES_META[state.archetypeId].name} 소속 ${josa(rankTitle, "으로/로")} 공식 편입되었다.`
    );
  }

  // 이단심문소 만 18세 정식 수행원 전환
  if (state.age === 18 && state.archetypeId === "inquisition" && state.rankIndex === 0) {
    sentences.push("만 18세에 이르러 정식 심문소 수행원 신분패를 수여받았다.");
  }

  // 자동 승급 점검
  const promoText = tryAutoRankPromotion(state);
  if (promoText) {
    sentences.push(promoText);
  }

  syncTrialClearedFlag(state);

  // 입지 20 미만 추락 경고
  if (state.age >= 16 && state.gauges.standing < 20) {
    state.gauges.body = clamp(state.gauges.body - 5, 0, 100);
    sentences.push(`${josa(arch.standingLabel, "이/가")} 위험선 아래로 떨어져 강제 노역과 징벌 압박이 육신을 갉아먹었다.`);
    if (state.gauges.body <= 0 && !fatalCause) {
      fatalCause = `${arch.standingLabel} 붕괴에 따른 징벌과 소모사`;
      fatalCategory = "attrition";
    }
  }

  state.logs.unshift({
    id: `log_${state.year}_${state.logs.length}`,
    year: state.year,
    yearSpanLabel,
    age: state.age,
    archetypeId: state.archetypeId,
    rankTitle: getRankTitle(state.archetypeId, state.rankIndex, state.age, Boolean(world.isKrieg)),
    worldName: state.worldName,
    kind: promoText ? "promotion" : "life",
    badge: promoText ? "승급" : stepYears > 1 ? `${stepYears}년 연대기` : "한 해의 기록",
    text: sentences.join(" "),
    isHighlight: Boolean(promoText || state.age === 14)
  });

  // 4. 치명 위기 황제의 은총 반전 -> 임종 유언장 및 사망 분기
  if (fatalCause) {
    if (shouldTriggerCrisis(state, fatalCategory)) {
      state.crisisMiracleUsed = true;
      state.pendingDecision = createCrisisDecision(state, fatalCause, fatalCategory);
      return state;
    }
    if (!state.willResolved && state.age >= 14) {
      state.willResolved = true;
      state.pendingDecision = createWillDecision(state, fatalCause);
      return state;
    }
    finalizeDeath(state, fatalCause, fatalCategory);
    return state;
  }

  // 5. 역사 대사건 점검 (연도 통과 시)
  for (const h of V4_HISTORY) {
    if (state.seenHistoryIds.includes(h.id)) continue;
    if (state.year >= h.year && startYear <= h.year) {
      state.seenHistoryIds.push(h.id);
      if (state.age < 14) {
        state.logs.unshift({
          id: `log_hist_${h.id}_${state.year}`,
          year: state.year,
          yearSpanLabel: formatImperialYear(h.year),
          age: state.age,
          archetypeId: state.archetypeId,
          rankTitle,
          worldName: state.worldName,
          kind: "history",
          badge: "유년기 역사 목격",
          title: h.title,
          text: h.infantSummary,
          isHighlight: true
        });
      } else {
        const eligibleChoices = h.choices.filter((c) => isChoiceEligible(state, c));
        state.pendingDecision = {
          id: `dec_${h.id}`,
          kind: "history",
          title: h.title,
          subtitle: `${formatImperialYear(h.year)} · 은하 역사 대사건`,
          text: h.adultText,
          source: h.source,
          choices: eligibleChoices.length > 0 ? eligibleChoices : h.choices,
          allowFatePoint: (eligibleChoices.length > 0 ? eligibleChoices : h.choices).some((c) => c.mode === "gamble")
        };
        state.lastDecisionAge = state.age;
        return state;
      }
    }
  }

  // 5.5 공유 은하 원장 선대 유품 특수 갈림길 (성인기 생애 1회)
  if (!state.legacyEncounterDone && !state.activeChapter && state.age >= 18) {
    const nextEcho = state.legacyEchoes.find((e) => !e.used);
    if (nextEcho && (state.age >= 24 || rng() < 0.25)) {
      state.legacyEncounterDone = true;
      nextEcho.used = true;
      state.pendingDecision = createLegacyDecision(state, nextEcho);
      state.lastDecisionAge = state.age;
      return state;
    }
  }

  // 6. 연령 마일스톤 성찰 질문 (15, 30, 50, 70세 및 초장수 매 세기)
  const milestones = arch.transhuman ? [15, 30, 50, 100, 200, 300] : [15, 30, 50, 70];
  for (const m of milestones) {
    if (state.age >= m && !state.seenReflections.includes(m)) {
      state.seenReflections.push(m);
      state.pendingDecision = createReflectionDecision(state, m);
      state.lastDecisionAge = state.age;
      return state;
    }
  }

  // 7. 진행 중인 멀티액트 국면 다음 막 전개
  if (state.activeChapter && state.year >= state.activeChapter.nextTriggerYear) {
    const ch = V4_CHAPTERS_ALL.find((c) => c.id === state.activeChapter?.chapterId);
    const beat = ch?.beats.find((b) => b.beatIndex === state.activeChapter?.nextBeatIndex);
    if (ch && beat) {
      const targetBond = getBondForContext(state, ch.preferredBondRelations);
      const fallbackLabel = getBondFallbackLabel(ch.preferredBondRelations);
      const filteredChoices = beat.choices.filter((c) => isChoiceEligible(state, c));
      const activeChoices = filteredChoices.length > 0 ? filteredChoices : beat.choices;
      state.pendingDecision = {
        id: `dec_${ch.id}_b${beat.beatIndex}`,
        kind: "chapter",
        chapterId: ch.id,
        beatIndex: beat.beatIndex,
        bondActorId: targetBond?.id,
        title: `${ch.title} — ${beat.title}`,
        subtitle: `${state.age}세 · ${formatImperialYear(state.year)}`,
        text: replaceBondTokens(beat.text, state, targetBond, fallbackLabel),
        source: ch.source,
        choices: activeChoices.map((c) => ({
          ...c,
          label: replaceBondTokens(c.label, state, targetBond, fallbackLabel)
        })),
        allowFatePoint: activeChoices.some((c) => c.mode === "gamble")
      };
      state.lastDecisionAge = state.age;
      return state;
    }
    state.activeChapter = null;
  }

  // 8. 신규 멀티액트 국면 개시 (성인기 12~16회 핵심 갈림길 리듬 통제)
  const cooldownGap = state.age < 14 ? 3 : arch.transhuman && state.age >= 100 ? 25 : 3;
  if (!state.activeChapter && state.age >= 7 && state.age - state.lastDecisionAge >= cooldownGap) {
    const ch = pickNextChapter(state, rng);
    if (ch && rng() < 0.65) {
      const beat = ch.beats[0];
      const targetBond = getBondForContext(state, ch.preferredBondRelations);
      const fallbackLabel = getBondFallbackLabel(ch.preferredBondRelations);
      const filteredChoices = beat.choices.filter((c) => isChoiceEligible(state, c));
      const activeChoices = filteredChoices.length > 0 ? filteredChoices : beat.choices;
      state.activeChapter = {
        chapterId: ch.id,
        nextBeatIndex: 0,
        nextTriggerYear: state.year
      };
      state.pendingDecision = {
        id: `dec_${ch.id}_b0`,
        kind: "chapter",
        chapterId: ch.id,
        beatIndex: 0,
        bondActorId: targetBond?.id,
        title: `${ch.title} — ${beat.title}`,
        subtitle: `${state.age}세 · ${formatImperialYear(state.year)}`,
        text: replaceBondTokens(beat.text, state, targetBond, fallbackLabel),
        source: ch.source,
        choices: activeChoices.map((c) => ({
          ...c,
          label: replaceBondTokens(c.label, state, targetBond, fallbackLabel)
        })),
        allowFatePoint: activeChoices.some((c) => c.mode === "gamble")
      };
      state.lastDecisionAge = state.age;
      return state;
    }
  }

  return state;
}

export function resolveV4Decision(
  prevState: V4State,
  choiceId: string,
  opts?: { useFatePoint?: boolean; fateCost?: FateCostKind; seed?: number }
): V4State {
  if (!prevState.alive || !prevState.pendingDecision) return prevState;
  const rng = createRng(opts?.seed);
  const state: V4State = JSON.parse(JSON.stringify(prevState)) as V4State;
  const pending = state.pendingDecision!;
  const choice = pending.choices.find((c) => c.id === choiceId) || pending.choices[0];
  const world = getV4World(state.worldId);
  const chapterMeta = pending.chapterId ? V4_CHAPTERS_ALL.find((c) => c.id === pending.chapterId) : undefined;
  const fallbackLabel = getBondFallbackLabel(chapterMeta?.preferredBondRelations);
  const targetBond = getBondForContext(state, chapterMeta?.preferredBondRelations, pending.bondActorId);

  let appliedDelta: OutcomeDelta = choice.delta;
  let resultText = replaceBondTokens(choice.outcomeText, state, targetBond, fallbackLabel);
  let badge =
    pending.kind === "reflection"
      ? "성찰"
      : pending.kind === "history"
        ? "역사 결단"
        : pending.kind === "legacy"
          ? "은하 원장"
          : pending.kind === "crisis"
            ? "치명 위기"
            : "갈림길";

  if (pending.kind === "crisis" && choice.crisisFateCost && state.fatePoints > 0) {
    state.fatePoints -= 1;
    badge = "황제의 은총";
    const availableCosts = getAvailableFateCosts(state).filter(
      (c) => !(pending.crisisCategory === "warp" && c === "corruption")
    );
    const costKind: FateCostKind = availableCosts.includes(choice.crisisFateCost) ? choice.crisisFateCost : "scar";
    if (costKind === "scar") {
      state.aspects.push({
        id: `scar_crisis_${state.year}`,
        label: "영구 상흔: 죽음의 문턱",
        kind: "scar",
        effectSummary: "치명적 위기에서 황제의 은총으로 살아난 각인",
        permanent: true
      });
    } else if (costKind === "bond") {
      const b = getPrimaryLivingBond(state);
      if (b) {
        b.alive = false;
        b.diedAge = state.age;
        b.deathNote = "치명적 위기에서 대신 몸을 던져 영면";
      }
    } else if (costKind === "corruption") {
      state.gauges.corruption = clamp(state.gauges.corruption + 25, 0, 100);
      state.gauges.corruptionIgnited = true;
    }
    if (pending.crisisCategory === "warp") {
      state.gauges.corruption = Math.min(state.gauges.corruption, 72);
    }
    if (state.gauges.body <= 0) {
      state.gauges.body = 24;
    }
  }

  const hasDiscountAspect = Boolean(
    choice.discountedByAspectId && state.aspects.some((a) => a.id === choice.discountedByAspectId)
  );
  const hasDiscountAptitude = Boolean(
    choice.discountedByAptitude &&
      getAptitudeRank(state.aptitudePoints[choice.discountedByAptitude.key]) >= choice.discountedByAptitude.minRank
  );

  if (choice.mode === "tradeoff") {
    if ((hasDiscountAspect || hasDiscountAptitude) && choice.discountedDelta) {
      appliedDelta = choice.discountedDelta;
      resultText = replaceBondTokens(choice.discountedText || choice.outcomeText, state, targetBond, fallbackLabel);
    }
  } else if (choice.mode === "gamble") {
    const chance = computeChoiceChance(state, choice);
    const roll = Math.floor(rng() * 100) + 1;
    const succeeded = roll <= chance;

    if (!succeeded && opts?.useFatePoint && state.fatePoints > 0) {
      state.fatePoints -= 1;
      badge = "황제의 은총";
      const availableCosts = getAvailableFateCosts(state);
      const costKind: FateCostKind =
        opts.fateCost && availableCosts.includes(opts.fateCost) ? opts.fateCost : "scar";
      if (costKind === "scar") {
        const scar: AspectEntry = {
          id: `scar_fate_${state.year}`,
          label: "영구 상흔: 기적의 대가",
          kind: "scar",
          effectSummary: "황제의 은총을 빌려 쓴 몸의 각인",
          permanent: true
        };
        state.aspects.push(scar);
        resultText = `치명적인 실패의 순간 황제의 은총이 내려앉았다. ${resultText} 그러나 그 대가로 몸에 지워지지 않는 상흔이 남았다.`;
      } else if (costKind === "bond") {
        const b = getPrimaryLivingBond(state);
        if (b) {
          b.alive = false;
          b.diedAge = state.age;
          b.deathNote = "기적의 순간 대신 몸을 던져 영면";
          resultText = `절체절명의 순간 ${josa(b.name, "이/가")} 대신 몸을 던졌다. ${resultText}`;
        }
      } else if (costKind === "corruption") {
        state.gauges.corruption = clamp(state.gauges.corruption + 25, 0, 100);
        state.gauges.corruptionIgnited = true;
        resultText = `금지된 기적으로 운명을 비틀었다. ${resultText} 영혼 깊은 곳에 서늘한 워프 오염이 스며들었다.`;
      }
    } else if (!succeeded) {
      appliedDelta = choice.failDelta || { body: -14, standing: -6 };
      resultText = replaceBondTokens(
        choice.failText || "극한 승부처에서 밀려나 뼈아픈 대가를 치렀다.",
        state,
        targetBond,
        fallbackLabel
      );
      badge = "승부처 실패";
    } else {
      badge = "승부처 돌파";
    }
  }

  if (pending.kind === "will") {
    state.willSummary = `임종 유언: ${choice.label}.`;
  }

  const deltaNotes = applyOutcomeDelta(state, appliedDelta, targetBond?.id || pending.bondActorId, rng);
  syncTrialClearedFlag(state);

  // 멀티액트 국면 상태 전이
  if (pending.kind === "chapter" && pending.chapterId) {
    if (appliedDelta.nextBeatIndex === "end" || appliedDelta.nextBeatIndex === undefined) {
      if (!state.completedChapters.includes(pending.chapterId)) {
        state.completedChapters.push(pending.chapterId);
      }
      state.activeChapter = null;
    } else {
      state.activeChapter = {
        chapterId: pending.chapterId,
        nextBeatIndex: appliedDelta.nextBeatIndex,
        nextTriggerYear: state.year + 1
      };
    }
  }

  state.pendingDecision = null;
  state.logs.unshift({
    id: `log_dec_${state.year}_${state.logs.length}`,
    year: state.year,
    yearSpanLabel: formatImperialYear(state.year),
    age: state.age,
    archetypeId: state.archetypeId,
    rankTitle: getRankTitle(state.archetypeId, state.rankIndex, state.age, Boolean(world.isKrieg)),
    worldName: state.worldName,
    kind:
      pending.kind === "reflection"
        ? "reflection"
        : pending.kind === "history"
          ? "history"
          : pending.kind === "legacy"
            ? "legacy"
            : "decision",
    badge,
    title: pending.title,
    text: resultText,
    choiceSummary: choice.label,
    deltaSummary: deltaNotes.join(", "),
    isHighlight: true
  });

  if (appliedDelta.triggerDeath) {
    const cat: V4Obituary["causeCategory"] = appliedDelta.triggerDeath.includes("노환")
      ? "aging"
      : appliedDelta.triggerDeath.includes("오염")
        ? "warp"
        : "attrition";
    finalizeDeath(state, appliedDelta.triggerDeath, cat);
  } else if (state.gauges.body <= 0) {
    if (shouldTriggerCrisis(state, "violent")) {
      state.crisisMiracleUsed = true;
      state.pendingDecision = createCrisisDecision(state, "치명상과 소모 누적", "violent");
    } else {
      finalizeDeath(state, "치명상과 소모 누적", "violent");
    }
  } else if (state.gauges.corruption >= 100) {
    if (shouldTriggerCrisis(state, "warp")) {
      state.crisisMiracleUsed = true;
      state.pendingDecision = createCrisisDecision(state, "워프 오염 임계 돌파에 따른 영혼 붕괴", "warp");
    } else {
      finalizeDeath(state, "워프 오염 임계 돌파에 따른 영혼 붕괴", "warp");
    }
  }

  return state;
}

export function triggerProactiveAction(prevState: V4State, actionId: string): V4State {
  if (!prevState.alive || prevState.pendingDecision) return prevState;
  const state: V4State = JSON.parse(JSON.stringify(prevState)) as V4State;
  const arch = ARCHETYPES_META[state.archetypeId];
  const act = arch.proactiveActions.find((a) => a.id === actionId);
  if (!act) return prevState;
  if (state.age < act.minAge) return prevState;
  if (typeof act.minStanding === "number" && state.gauges.standing < act.minStanding) return prevState;
  if (state.year - state.lastProactiveYear < state.proactiveCooldownYears) return prevState;

  state.lastProactiveYear = state.year;
  const delta: OutcomeDelta = {
    body: act.costBody ? -act.costBody : undefined,
    standing: (act.gainStanding || 0) - (act.costStanding || 0) || undefined,
    corruption: act.igniteCorruption,
    aptitudePoints: act.gainAptitude ? { [act.gainAptitude.key]: act.gainAptitude.points } : undefined,
    shiftArchetype: act.targetArchetype
  };
  const notes = applyOutcomeDelta(state, delta, undefined, createRng(state.year * 31 + state.age));
  syncTrialClearedFlag(state);
  const world = getV4World(state.worldId);

  state.logs.unshift({
    id: `log_act_${state.year}_${state.logs.length}`,
    year: state.year,
    yearSpanLabel: formatImperialYear(state.year),
    age: state.age,
    archetypeId: state.archetypeId,
    rankTitle: getRankTitle(state.archetypeId, state.rankIndex, state.age, Boolean(world.isKrieg)),
    worldName: state.worldName,
    kind: act.targetArchetype ? "promotion" : "decision",
    badge: "능동 결단",
    title: act.label,
    text: `${josa(act.label, "을/를")} 직접 밀어붙였다. ${act.summary}.`,
    deltaSummary: notes.join(", "),
    isHighlight: true
  });

  if (state.gauges.body <= 0) {
    if (shouldTriggerCrisis(state, "violent")) {
      state.crisisMiracleUsed = true;
      state.pendingDecision = createCrisisDecision(state, "무리한 능동 결단 중 순직", "violent");
    } else {
      finalizeDeath(state, "무리한 능동 결단 중 순직", "violent");
    }
  } else if (state.gauges.corruption >= 100) {
    if (shouldTriggerCrisis(state, "warp")) {
      state.crisisMiracleUsed = true;
      state.pendingDecision = createCrisisDecision(state, "워프 오염 임계 돌파에 따른 영혼 붕괴", "warp");
    } else {
      finalizeDeath(state, "워프 오염 임계 돌파에 따른 영혼 붕괴", "warp");
    }
  }

  return state;
}

export function buildPlainTextV4Chronicle(state: V4State): string {
  const lines: string[] = [];
  lines.push(`1 / QUADRILLION v4.0 생애 전기 — ${state.name}`);
  lines.push(`시대: ${state.eraName} | 출신 행성: ${state.worldName} | 생애 서원: ${state.vowLabel}`);
  lines.push("");

  const chronological = [...state.logs].reverse();
  for (const entry of chronological) {
    lines.push(`[${entry.yearSpanLabel} · ${entry.age}세 · ${entry.rankTitle}] ${entry.badge}`);
    if (entry.title) lines.push(`제목: ${entry.title}`);
    if (entry.choiceSummary) lines.push(`선택: ${entry.choiceSummary}`);
    lines.push(entry.text);
    if (entry.deltaSummary) lines.push(`변화: ${entry.deltaSummary}`);
    lines.push("");
  }

  if (state.obituary) {
    lines.push("진실의 부고");
    lines.push(state.obituary.truthHeadline);
    lines.push(state.obituary.truthSummary);
    lines.push("");
    lines.push("제국 공식 공보");
    lines.push(state.obituary.officialRecord);
  }

  return lines.join("\n");
}
