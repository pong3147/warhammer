// v3.0 Phase 1: 제국 동기 100만 명 생존 곡선 · 랜덤 동기 3인 · 직전 생애 1회 교차 · 이중 부고 · 5줄 성적표 모듈
import { FOCUSES, STANCES, clamp, formatImperialYear, josa } from "./formatters.js";

const FORBIDDEN_PROTO_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const PEER_DESTINIES = ["thrive", "steady", "fallen", "black_ship", "heretic", "vanished"];

const KRIEG_ALLOWED_PEER_TREES = new Set(["militarum", "commissariat", "mechanicus"]);
const COMBAT_PEER_TREES = new Set([
  "militarum",
  "commissariat",
  "sororitas",
  "astartes",
  "grey_knights",
  "custodes",
  "imperial_knight",
  "navy",
  "officio_assassinorum",
  "arbites"
]);
const BLACK_SHIP_EXEMPT_IDS = new Set([
  "nav_apprentice",
  "nav_novator",
  "sanctioned_psyker",
  "primaris_psyker",
  "astartes_scout",
  "astartes_brother",
  "grey_knight",
  "adeptus_custodes"
]);

function pickRandomName(DATA, gender, world, randInt) {
  const names = (DATA && DATA.NAMES) || {};
  if (world && world.id === "krieg" && Array.isArray(names.kriegNumbers) && names.kriegNumbers.length > 0) {
    const base = names.kriegNumbers[randInt(0, names.kriegNumbers.length - 1)];
    return `병사 ${base}-${randInt(10, 99)}`;
  }
  const pool =
    gender === "female"
      ? (Array.isArray(names.female) && names.female.length ? names.female : ["엘레나"])
      : (Array.isArray(names.male) && names.male.length ? names.male : ["마르쿠스"]);
  const surPool = Array.isArray(names.surnames) && names.surnames.length ? names.surnames : ["베인"];
  return `${pool[randInt(0, pool.length - 1)]} ${surPool[randInt(0, surPool.length - 1)]}`;
}

export function sanitizeCohortPeers(rawPeers) {
  if (!Array.isArray(rawPeers)) return [];
  const out = [];
  for (let i = 0; i < rawPeers.length && out.length < 3; i++) {
    const p = rawPeers[i];
    if (!p || typeof p !== "object" || Array.isArray(p)) continue;
    const name = typeof p.name === "string" ? p.name.trim().slice(0, 48) : "";
    const homeWorldId = typeof p.homeWorldId === "string" ? p.homeWorldId.trim().slice(0, 48) : "";
    const homeWorldName = typeof p.homeWorldName === "string" ? p.homeWorldName.trim().slice(0, 48) : "";
    const careerId = typeof p.careerId === "string" ? p.careerId.trim().slice(0, 48) : "";
    const careerName = typeof p.careerName === "string" ? p.careerName.trim().slice(0, 64) : "";
    const destiny = PEER_DESTINIES.includes(p.destiny) ? p.destiny : "steady";
    if (!name || !homeWorldId || !careerId) continue;
    if (FORBIDDEN_PROTO_KEYS.has(homeWorldId) || FORBIDDEN_PROTO_KEYS.has(careerId)) continue;
    out.push({ name, homeWorldId, homeWorldName: homeWorldName || homeWorldId, careerId, careerName: careerName || careerId, destiny });
  }
  return out;
}

export function sanitizePrevLifeLegacy(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 60) : "";
  if (!name) return null;
  const homeWorldId =
    typeof raw.homeWorldId === "string" && raw.homeWorldId.trim() && !FORBIDDEN_PROTO_KEYS.has(raw.homeWorldId)
      ? raw.homeWorldId.trim().slice(0, 60)
      : "generic_hive";
  const careerTitle = typeof raw.careerTitle === "string" ? raw.careerTitle.trim().slice(0, 80) : "제국 시민";
  const deathCause = typeof raw.deathCause === "string" ? raw.deathCause.trim().slice(0, 120) : "기록 미상";
  const deathYear = Number.isFinite(raw.deathYear) ? clamp(Math.floor(raw.deathYear), 0, 200000) : 999;
  const age = Number.isFinite(raw.age) ? clamp(Math.floor(raw.age), 0, 5000) : 0;
  const isHeretic = Boolean(raw.isHeretic);
  return { name, homeWorldId, careerTitle, deathCause, deathYear, age, isHeretic };
}

function isPeerCareerAllowedForWorld(c, world) {
  if (!c || !world) return false;
  if (world.id === "krieg") {
    if (!KRIEG_ALLOWED_PEER_TREES.has(c.tree)) return false;
    if (c.id === "arbites" || c.id === "commissar_cadet") return false;
    return true;
  }
  const wTags = new Set(Array.isArray(world.tags) ? world.tags : []);
  if (c.id === "underhive_ganger" || c.id === "underhive_boss") {
    const urban = world.capabilities && world.capabilities.urbanLevel;
    if (urban === "none" || urban === "outpost" || wTags.has("feral") || wTags.has("agri") || wTags.has("paradise")) {
      return false;
    }
  }
  if (c.id === "knight_squire" && !wTags.has("knight_world")) return false;
  if (c.id === "nav_apprentice" && world.id !== "terra" && world.id !== "voidborn" && !wTags.has("hive")) return false;
  if (c.id === "skitarii" && world.id !== "mars" && !wTags.has("forge")) return false;
  if ((c.id === "sororitas_novitiate" || c.id === "ecclesiarchy_priest") && wTags.has("feral")) return false;
  return true;
}

export function createCohortPeers(state, deps) {
  const { DATA, randInt } = deps;
  const worlds = (DATA && Array.isArray(DATA.WORLDS) ? DATA.WORLDS : []).filter(
    (w) => w && w.id && (!w.destroyedYear || (state.birthYear || 980) < w.destroyedYear - 5)
  );
  // 15세 '입문' 시점에 모순되지 않도록 Tier 1~2 · 선행 직군 요건이 없는 입문 직군 중심으로 추첨한다.
  const entryCareers = (DATA && Array.isArray(DATA.CAREERS) ? DATA.CAREERS : []).filter((c) => {
    if (!c || !c.selectable) return false;
    if (c.id === "child" || c.id === "schola_cadet" || c.id === "daemon_prince" || c.id === "living_saint" || c.id === "underhive_boss") return false;
    if (c.isTranshuman || c.tree === "chaos" || c.tree === "custodes" || c.tree === "grey_knights" || c.tree === "astartes") return false;
    if ((c.tier || 1) > 2) return false;
    if (c.entryMode === "event") return false;
    if (c.req && Array.isArray(c.req.anyCareers) && c.req.anyCareers.length > 0) return false;
    return true;
  });
  const careers = entryCareers.length > 0
    ? entryCareers
    : (DATA && Array.isArray(DATA.CAREERS) ? DATA.CAREERS : []).filter(
        (c) => c && c.selectable && c.id !== "child" && (c.tier || 1) <= 2
      );
  if (worlds.length === 0 || careers.length === 0) return [];

  const usedWorldIds = new Set();
  const usedCareerIds = new Set();
  const usedDestinies = new Set();
  const peers = [];

  for (let i = 0; i < 3; i++) {
    let w = worlds[randInt(0, worlds.length - 1)];
    for (let tries = 0; tries < 8 && usedWorldIds.has(w.id); tries++) {
      w = worlds[randInt(0, worlds.length - 1)];
    }
    usedWorldIds.add(w.id);

    const worldEligible = careers.filter((c) => isPeerCareerAllowedForWorld(c, w));
    const cPool = worldEligible.length > 0 ? worldEligible : careers;
    let c = cPool[randInt(0, cPool.length - 1)];
    for (let tries = 0; tries < 8 && usedCareerIds.has(c.id); tries++) {
      c = cPool[randInt(0, cPool.length - 1)];
    }
    usedCareerIds.add(c.id);

    const destinyPool = BLACK_SHIP_EXEMPT_IDS.has(c.id) || c.tree === "navis_navigator" || c.tree === "psyker"
      ? PEER_DESTINIES.filter((d) => d !== "black_ship")
      : PEER_DESTINIES;
    let destiny = destinyPool[randInt(0, destinyPool.length - 1)];
    for (let tries = 0; tries < 6 && usedDestinies.has(destiny); tries++) {
      destiny = destinyPool[randInt(0, destinyPool.length - 1)];
    }
    usedDestinies.add(destiny);

    const reqGender = c.req && (c.req.gender === "male" || c.req.gender === "female") ? c.req.gender : null;
    const gender = reqGender || (randInt(0, 1) === 0 ? "male" : "female");
    const name = pickRandomName(DATA, gender, w, randInt);
    const shortCareer = String(c.name || c.id).split(" · ")[0].split(" (")[0].trim();
    peers.push({
      name,
      homeWorldId: w.id,
      homeWorldName: w.name,
      careerId: c.id,
      careerName: shortCareer,
      destiny
    });
  }
  return peers;
}

export function computeCohortStanding(state, deps) {
  const { getWorld, getCareer } = deps;
  const age = Math.max(0, state.age || 0);
  const home = getWorld ? getWorld(state.homeWorldId || state.worldId) : null;
  const career = getCareer ? getCareer(state.careerId) : null;
  const baseLife = (home && home.baseLifeExpectancy) || 58;
  const ageFactor = age / Math.max(30, baseLife);

  // 연령에 따라 엄격히 단조 감소하는 제국 동기 100만 명 생존율 (필멸자 기준)
  let survivalPct;
  if (age <= 10) survivalPct = 81 - age * 0.4;
  else if (age <= 20) survivalPct = 77 - (age - 10) * 1.9;
  else if (age <= 30) survivalPct = 58 - (age - 20) * 2.0;
  else if (age <= 40) survivalPct = 38 - (age - 30) * 1.4;
  else if (age <= 50) survivalPct = 24 - (age - 40) * 1.0;
  else if (age <= 65) survivalPct = 14 - (age - 50) * 0.55;
  else if (age <= 85) survivalPct = 5.75 - (age - 65) * 0.21;
  else if (age <= 120) survivalPct = Math.max(0.2, 1.55 - (age - 85) * 0.038);
  else survivalPct = 0.1;

  // 기대 수명 초과 감쇠가 85->86세 경계에서 역상승을 만들지 않도록 0~120세 전반에 일관 적용
  if (ageFactor > 1.0 && age <= 120) {
    survivalPct *= 0.85;
  }
  survivalPct = Math.max(0.1, Math.min(99.0, Math.round(survivalPct * 10) / 10));

  const tier = (career && career.tier) || 1;
  const statVals = state.stats ? Object.values(state.stats).filter((v) => Number.isFinite(v)) : [];
  const avgStat = statVals.length ? statVals.reduce((a, b) => a + b, 0) / statVals.length : 25;
  const metBonus = Array.isArray(state.metCharacters) ? state.metCharacters.length * 4 : 0;
  const tlBonus = Array.isArray(state.seenTimeline) ? state.seenTimeline.length * 5 : 0;
  const standingScore = tier * 16 + avgStat * 0.7 + metBonus + tlBonus + Math.min(20, age * 0.25);

  let topPct;
  if (standingScore >= 145) topPct = 0.1;
  else if (standingScore >= 125) topPct = 0.5;
  else if (standingScore >= 105) topPct = 1.8;
  else if (standingScore >= 88) topPct = 4.2;
  else if (standingScore >= 72) topPct = 9.5;
  else if (standingScore >= 58) topPct = 18.0;
  else if (standingScore >= 46) topPct = 32.0;
  else topPct = 55.0;

  return { survivalPct, topPct };
}

export function buildCohortDecadeLog(state, deps) {
  const { survivalPct, topPct } = computeCohortStanding(state, deps);
  const stanceMeta = STANCES[state.stance] || STANCES.balanced;
  const focusMeta = FOCUSES[state.focus] || null;
  const focusName = focusMeta ? focusMeta.name : "생존 유지";
  return `같은 해 태어난 제국 동기 100만 명 중 생존 ${survivalPct}%(필멸자 동기 기준). 그대는 직위·역량 기준 상위 ${topPct}%다. (방침: ${stanceMeta.name}, 초점: ${focusName})`;
}

export function buildCohortPeerMilestoneLog(state, milestoneAge, deps = null) {
  const peers = Array.isArray(state.cohortPeers) ? state.cohortPeers : [];
  if (peers.length === 0) return "";
  const getCareer = deps && deps.getCareer ? deps.getCareer : null;

  const lines = peers.slice(0, 3).map((p) => {
    const pName = `${p.name}`;
    const cObj = getCareer ? getCareer(p.careerId) : null;
    const isCombat = cObj ? COMBAT_PEER_TREES.has(cObj.tree) : /병사|가드|방위|수녀|해군|아르비테스|커미사르/.test(p.careerName || "");
    if (milestoneAge === 15) {
      return `${p.homeWorldName}의 ${pName}(${p.careerName} 입문)`;
    }
    if (milestoneAge === 30) {
      if (p.destiny === "fallen") {
        if (isCombat) return `${pName}(전선 산화)`;
        if (p.careerId === "underhive_ganger" || p.careerId === "underhive_boss") return `${pName}(항쟁 사망)`;
        return `${pName}(현장 순직)`;
      }
      if (p.destiny === "black_ship") return `${pName}(검은 함선 이송)`;
      if (p.destiny === "heretic") return `${pName}(이단 실종)`;
      if (p.destiny === "vanished") return `${pName}(성간 실종)`;
      if (p.destiny === "thrive") return `${pName}(${p.careerName} 출세)`;
      return `${pName}(${p.careerName} 복무 중)`;
    }
    if (p.destiny === "fallen" || p.destiny === "black_ship" || p.destiny === "heretic" || p.destiny === "vanished") {
      return `${pName}(기록 단절)`;
    }
    return p.destiny === "thrive" ? `${pName}(노장 생존)` : `${pName}(현역 복무 중)`;
  });

  if (milestoneAge === 15) {
    return `같은 날 태어난 은하 동기 3인 근황: ${lines.join(", ")}.`;
  }
  if (milestoneAge === 30) {
    return `서른 해가 지난 은하 동기 3인의 행방: ${lines.join(", ")}.`;
  }
  return `반세기를 넘긴 은하 동기 3인의 행방: ${lines.join(", ")}.`;
}

export function createPrevLifeCrossingEvent(state, deps) {
  const legacy = sanitizePrevLifeLegacy(state && state.prevLifeLegacy);
  if (!legacy) return null;
  // 시공간 역전 방지: 현재 시점이 직전 생애 사망 연도보다 과거이면 유물/서류 교차를 생성하지 않는다.
  if (Number.isFinite(state.year) && state.year < legacy.deathYear) return null;
  const { getWorld } = deps;
  const world = getWorld ? getWorld(legacy.homeWorldId) : { name: "이름 없는 성계" };
  const yearLabel = formatImperialYear(legacy.deathYear);
  const nameWithObj = `${legacy.name}${josa(legacy.name, "이/가")}`;
  const deathCauseQ = `'${legacy.deathCause}'${josa(legacy.deathCause, "이라/라")}는`;

  if (legacy.isHeretic) {
    return {
      id: `dyn_prev_life_crossing_${legacy.deathYear}`,
      isTimeline: false,
      isPrevLifeCrossing: true,
      forceMajor: true,
      category: "전생의 흔적",
      reqLabel: "직전 생애 교차 사건",
      title: `봉인된 이단 기록 — ${legacy.name}의 잔재`,
      text: `낡은 서고 깊은 곳에서 ${yearLabel}에 몰락한 ${world.name} 출신 ${legacy.careerTitle}, ${legacy.name}의 봉인 서류함이 손에 들어왔다. 죄목과 최후(${deathCauseQ} 기록)가 붉은 인장으로 덮여 있다.`,
      choices: [
        {
          label: "봉인 서류함을 즉각 소각해 연루 위험을 차단한다 (안전)",
          effect: {
            faith: 4,
            align: { dogmatic: 3 },
            text: `불길이 ${legacy.name}의 이름을 재로 삼켰다. 위험은 사라졌으나, 그 이름이 쥐고 있던 의문은 끝내 남았다.`
          }
        },
        {
          label: "[의지 판정] 봉인 기록을 은밀히 열람해 숨겨진 단서를 캐낸다",
          check: { stat: "WP", diff: -5 },
          success: {
            stats: { Int: 2, WP: 1 },
            corruption: 4,
            text: `피로 얼룩진 암호표에서 기묘한 통찰을 건져 냈다. 죽은 자의 죄악이 그대의 시야를 차갑게 넓혔다.`
          },
          fail: {
            corruption: 8,
            wounds: -8,
            text: `봉인을 뜯는 순간 차가운 워프의 잔향이 정신을 긁고 지나갔다. 두통 속에서 서류를 덮어 버렸다.`
          }
        }
      ],
      source: "Hall of Souls Legacy Crossing"
    };
  }

  return {
    id: `dyn_prev_life_crossing_${legacy.deathYear}`,
    isTimeline: false,
    isPrevLifeCrossing: true,
    forceMajor: true,
    category: "전생의 흔적",
    reqLabel: "직전 생애 교차 사건",
    title: `이름 없는 유품 — ${legacy.name}의 발자취`,
    text: `보급창 구석에서 ${yearLabel}에 스러진 ${world.name} 출신 ${legacy.careerTitle}, ${nameWithObj} 남긴 낡은 인식표와 수첩을 발견했다. 마지막 장에는 ${deathCauseQ} 짧은 부고가 적혀 있다.`,
    choices: [
      {
        label: "인식표를 닦아 기리며 짧은 추모 의식을 치른다 (안전)",
        effect: {
          faith: 5,
          align: { humane: 3 },
          text: `${legacy.name}의 낡은 인식표를 정리하며 짧은 추모 의식을 치렀다. 잊힐 뻔한 삶 하나가 그대의 기억에 새겨졌다.`
        }
      },
      {
        label: "[지성 판정] 수첩의 현장 경험과 메모를 복원해 실무에 응용한다",
        check: { stat: "Int", diff: 0 },
        success: {
          stats: { Int: 2, Fel: 1 },
          text: `바랜 잉크 속 생존 요령과 항로 메모가 지금의 상황에 그대로 들어맞았다. 앞선 영혼이 길을 비춰 주었다.`
        },
        fail: {
          faith: -3,
          wounds: -4,
          text: `오래되어 어긋난 기록을 믿었다가 작은 손실을 보았다. 세월은 잔혹했다.`
        }
      }
    ],
    source: "Hall of Souls Legacy Crossing"
  };
}

export function buildOfficialImperialRecord(state, grade, deps) {
  const { getCareer } = deps;
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const career = getCareer ? getCareer(state.careerId) : { tree: "civil", tier: 1 };
  const yearLabel = formatImperialYear(state.year || state.birthYear || 999);
  const rank = (grade && grade.rank) || "";
  const isKrieg = state.homeWorldId === "krieg";

  if (
    rank.includes("EXCOMMUNICATE") ||
    rank.includes("CHAOS SPAWN") ||
    rank.includes("DAMNATUS") ||
    career.tree === "chaos" ||
    tags.includes("heretic") ||
    (state.corruption || 0) >= 65
  ) {
    return isKrieg
      ? `[이단심문소 말소 명령] ${yearLabel}, 해당 개체의 존재·복무·배양 일련번호 기록 일체가 오르도 명령으로 제국 공보에서 영구 삭제되었다.`
      : `[이단심문소 말소 명령] ${yearLabel}, 해당 개체의 존재·복무·혈연 기록 일체가 오르도 명령으로 제국 공보에서 영구 삭제되었다.`;
  }
  if (tags.includes("custodes") || career.tree === "custodes") {
    return `[황궁 기밀 봉인] 아뎁투스 쿠스토데스의 행적과 최후는 황제 친위대 최고 기밀로 봉인되어 제국 일반 공보에는 일절 등재되지 않았다.`;
  }
  if (career.tree === "officio_assassinorum" || tags.includes("assassin")) {
    return `[테라 최고 기밀 말소] 오피시오 아사시노룸 요원의 존재와 임무는 테라 원로원 직속 금고에 격리되어 공식 기록상 '존재하지 않음'으로 처리되었다.`;
  }
  if (career.tree === "inquisition" || career.tree === "grey_knights" || tags.includes("grey_knight")) {
    return `[오르도 기밀 봉인] 복무 이력 및 최후 장소는 보안 등급 최상위 문서로 격리되어 일반 공보에는 '기록 없음'으로 처리되었다.`;
  }
  if (tags.includes("living_saint") || (tags.includes("saint_spark") && (state.faith || 0) >= 80)) {
    return `[아뎁투스 미니스토룸 공보] 행적의 인간적 고뇌는 모두 삭제되었으며, 순결한 선전 성인전의 모범 일화로 재각색되어 전 성역에 배포되었다.`;
  }
  if (career.tree === "astartes" || tags.includes("astartes") || tags.includes("dreadnought")) {
    return `[챕터 추모 석벽] 아포세카리가 진시드를 회수한 뒤, 전사의 이름과 전공이 외부 공보 대신 챕터 요새 수도원의 추모 석벽에 영구 각인되었다.`;
  }
  if (tags.includes("high_lord_terra") || tags.includes("warmaster") || ((career.tier || 1) >= 6 && career.tree !== "astartes" && career.tree !== "mechanicus")) {
    return `[세나토룸 임페리알리스 공보] 생전의 파벌 갈등과 정치적 타협은 미화되고, 제국 원로원의 위엄을 선양하는 대리석 명문만이 공식 사서에 남았다.`;
  }
  if (career.tree === "mechanicus" || tags.includes("mechanicus")) {
    return `[화성·포지 데이터 아카이브] 생체적 애환은 잡음으로 소거되었으며, 보존 가치가 인정된 연산 수치와 정비 이력만 이진법 원장에 병합되었다.`;
  }
  if (career.tree === "sororitas" || tags.includes("sororitas")) {
    return `[아뎁타 소로리타스 순교록] 콘벤트의 기록관 수녀가 전투와 기도의 최후를 엄숙히 채록해 교단 성소의 순교 명부에 등재했다.`;
  }
  if (tags.includes("sister_of_silence")) {
    return `[아나테마 사이카나 침묵 원장] 소리 없는 수호자의 이름 대신 출격 편대 번호와 대사이킥 정화 실적만 기밀 장부에 짧게 기록되었다.`;
  }
  if (career.tree === "ecclesiarchy") {
    return `[아뎁투스 미니스토룸 교구지] 설교와 교리 집행 중 남긴 의구심은 윤색되고, 교구의 신앙 모범 사례로 다듬어져 성당 공보에 실렸다.`;
  }
  if (career.tree === "arbites") {
    return `[아뎁투스 아르비테스 법집행 철] 생애는 한 사람의 전기가 아닌 판결문·구금 실적·사건 번호 묶음으로 축약되어 렉스 임페리알리스 서고에 편철되었다.`;
  }
  if (career.tree === "psyker" || tags.includes("sanctioned_psyker")) {
    return `[아스트라 텔레파티카 기밀 원장] 영혼 결속의 고통과 사적 기억은 제외된 채, 워프 통제 등급과 통신 공헌도만 흑요석 첨탑 장부에 남았다.`;
  }
  if (career.tree === "militarum" || career.tree === "commissariat") {
    if ((career.tier || 1) >= 4) {
      return `[제국 군무부 전사 편찬] 지휘 중 벌어진 소모전 논쟁은 축소되고, 승전 보고서와 전술 교본 각주에 이름이 건조하게 등재되었다.`;
    }
    if (isKrieg) {
      return `[아드미니스트라툼 집계] 이름 대신 배양 일련번호만 전사 목록에서 말소되었으며, 연대 보충 요청 행 하나가 기계적으로 생성되었다.`;
    }
    if ((state.age || 0) >= 35) {
      return `[아드미니스트라툼 오기] 행정 코드 중복으로 11년 전 전사 처리되어, 실제 최후에 대한 훈장 심사 및 유족 연금 청구는 자동 기각되었다.`;
    }
    return `[제국 선전부 기록] 병사 한 명의 사인이 '적 1개 중대를 단독 저지한 영웅적 산화'로 각색되어 모병 포스터 각주에 실렸다.`;
  }
  if ((state.age || 0) < 22) {
    return `[아드미니스트라툼 집계] 개별 이름 대신 '십일조 인력 손실률 0.0001%'의 통계 행 하나로 합산 마감되었다.`;
  }
  if (
    !tags.includes("disowned_noble") &&
    (tags.includes("noble") || tags.includes("rogue_trader_blood") || career.tree === "governor")
  ) {
    return `[귀족원 공보] 생전의 실책과 갈등은 말끔히 지워졌고, 후계 가문이 작성한 찬미문만이 청동 명판에 새겨져 대를 이어 보존되었다.`;
  }
  return `[아드미니스트라툼 미분류] 서고 B-44층에 보관된 생애 철은 잉크 번짐으로 판독 불가 판정을 받아 40년 뒤 재분류 대기열에 놓였다.`;
}

export function buildFiveLineScorecard(state, grade, deps) {
  const { getWorld, getCareerDisplayTitle } = deps;
  const world = getWorld ? getWorld(state.homeWorldId || state.worldId) : { name: "미상" };
  const careerTitle = getCareerDisplayTitle ? getCareerDisplayTitle(state) : state.careerId;
  const { survivalPct, topPct } = computeCohortStanding(state, deps);

  const tlCount = Array.isArray(state.seenTimeline) ? state.seenTimeline.length : 0;
  const metCount = Array.isArray(state.metCharacters) ? state.metCharacters.length : 0;
  const bondCount = state.tags ? state.tags.filter((t) => typeof t === "string" && t.startsWith("bond_")).length : 0;
  const campCount = Array.isArray(state.completedCampaigns) ? state.completedCampaigns.length : 0;
  const scarCount = state.tags ? state.tags.filter((t) => typeof t === "string" && t.startsWith("scar_")).length : 0;
  const legacyParts = [];
  if (tlCount > 0) legacyParts.push(`역사 대사건 ${tlCount}건`);
  if (metCount > 0) legacyParts.push(`네임드 ${metCount}인`);
  if (bondCount > 0) legacyParts.push(`인연 ${bondCount}건`);
  if (campCount > 0) legacyParts.push(`전역 ${campCount}건`);
  if (scarCount > 0) legacyParts.push(`영구 상흔 ${scarCount}건`);
  const legacyNote =
    legacyParts.length > 0
      ? legacyParts.join(" · ")
      : `방문 행성 ${Array.isArray(state.visitedWorlds) ? state.visitedWorlds.length : 1}곳 · 특별한 기록 없음`;

  return [
    `생애 등급: ${(grade && grade.title) || "제국 시민"}`,
    `제국 동기 성적: 생존 ${survivalPct}% 중 상위 ${topPct}% (${state.age}세)`,
    `최종 신분과 고향: ${careerTitle} (${world.name})`,
    `최후 사인: ${state.deathCause || "기록 없음"}`,
    `핵심 발자취: ${legacyNote}`
  ];
}
