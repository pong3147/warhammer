// v3.0 Phase 2: 다년 전역 정박(2~4년 · 6~12분기 · 4막) · 무명 전우 의리 · bonds/actors/deceasedBonds 통합 모듈
import {
  CAMPAIGN_THEATER_LABELS,
  clamp,
  josa
} from "./formatters.js";
import { recordTagAcquisition } from "./narrativeMemory.js";
import { syncActorsWithBonds } from "./narrativeDirector.js";

const FORBIDDEN_PROTO_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const CAMPAIGN_COOLDOWN_YEARS = 12;
const MAX_CAMPAIGNS_PER_LIFE = 2;

export const CAMPAIGN_THEATERS = {
  vraks: {
    id: "vraks",
    title: "브락스 공성전",
    tag: "campaign_vraks",
    worldId: "voidborn",
    segmentum: "obscurus",
    minYear: 813,
    maxYear: 830,
    durationQ: 9,
    enemy: "배교자 추기경 자판의 이단 수비대",
    source: "Imperial Armour Volume 5-7: The Siege of Vraks"
  },
  sabbat: {
    id: "sabbat",
    title: "사바트 월드 성전",
    tag: "campaign_sabbat",
    worldId: "voidborn",
    segmentum: "pacificus",
    minYear: 755,
    maxYear: 775,
    durationQ: 9,
    enemy: "아콘 휘하 카오스 군벌단",
    source: "Gaunt's Ghosts / Sabbat Worlds Crusade"
  },
  armageddon: {
    id: "armageddon",
    title: "아마겟돈 전선",
    tag: "campaign_armageddon",
    worldId: "armageddon",
    segmentum: "solar",
    minYear: 941,
    maxYear: 1000,
    windows: [[941, 943], [998, 1000]],
    durationQ: 8,
    enemy: "가즈쿨의 오크 대군",
    source: "Codex: Imperial Guard / Third War for Armageddon"
  },
  cadia: {
    id: "cadia",
    title: "카디아 항전",
    tag: "campaign_cadia",
    worldId: "cadia",
    segmentum: "obscurus",
    minYear: 984,
    maxYear: 999,
    durationQ: 7,
    enemy: "약탈자 아바돈의 제13차 블랙 크루세이드",
    source: "Gathering Storm I: Fall of Cadia"
  },
  indomitus: {
    id: "indomitus",
    title: "인도미투스 성전",
    tag: "campaign_indomitus",
    worldId: "voidborn",
    segmentum: "ultima",
    minYear: 1001,
    maxYear: 1040,
    durationQ: 10,
    enemy: "대균열 너머의 이단과 제노스 연합",
    source: "Dawn of Fire / Indomitus Crusade"
  },
  frontier_trench: {
    id: "frontier_trench",
    title: "변경 참호 소모전",
    tag: "campaign_frontier",
    worldId: null,
    segmentum: null,
    minYear: 0,
    maxYear: 200000,
    durationQ: 7,
    enemy: "변방 반란군과 약탈 무리",
    source: "Imperial Guard / Munitorum Field Doctrine"
  },
  hive_siege: {
    id: "hive_siege",
    title: "하이브 포위전",
    tag: "campaign_hive_siege",
    worldId: null,
    segmentum: null,
    minYear: 0,
    maxYear: 200000,
    durationQ: 8,
    enemy: "포위망 밖의 침공군과 내부 사보타주 세력",
    source: "Imperialis Vita: Urban Siege Doctrine"
  }
};

const ROLE_LABELS = {
  combat: "전선 전투원",
  logistics: "군수·행정 보급관",
  faith: "종군 성직·기도관",
  tech: "기계교 정비·연산관",
  conscript: "임시 징집 지원병"
};

function isTranshumanOrSaint(state, career = null) {
  const tags = (state && Array.isArray(state.tags)) ? state.tags : [];
  return Boolean(
    (career && career.isTranshuman) ||
    tags.includes("astartes") ||
    tags.includes("grey_knight") ||
    tags.includes("custodes") ||
    tags.includes("dreadnought") ||
    tags.includes("living_saint") ||
    tags.includes("daemon_prince")
  );
}

export function resolveCampaignRole(state, career) {
  const tree = (career && career.tree) || "civil";
  if (["militarum", "commissariat", "astartes", "grey_knights", "custodes", "sororitas", "imperial_knight", "officio_assassinorum"].includes(tree)) {
    return "combat";
  }
  if (["mechanicus", "navis_navigator"].includes(tree)) return "tech";
  if (["ecclesiarchy", "living_saint"].includes(tree)) return "faith";
  if (["administratum", "navy", "rogue_trader", "governor", "arbites", "inquisition"].includes(tree)) {
    return "logistics";
  }
  return "conscript";
}

function resolveBondSlotForCareer(career) {
  const tree = (career && career.tree) || "civil";
  if (["astartes", "grey_knights", "custodes"].includes(tree)) return "bond_battle_brother";
  if (["militarum", "commissariat"].includes(tree) || (career && career.id === "pdf_trooper")) {
    return "bond_guard_comrade";
  }
  return "bond_comrade";
}

function pickComradeName(state, theaterId, bondSlot, DATA, randInt) {
  const names = (DATA && DATA.NAMES) || {};
  const male = Array.isArray(names.male) && names.male.length ? names.male : ["카시안"];
  const female = Array.isArray(names.female) && names.female.length ? names.female : ["엘레나"];
  const sur = Array.isArray(names.surnames) && names.surnames.length ? names.surnames : ["베인"];
  if (bondSlot === "bond_battle_brother") {
    return `형제 ${male[randInt(0, male.length - 1)]}`;
  }
  const isKriegContext = theaterId === "vraks" || state.homeWorldId === "krieg" || state.worldId === "krieg";
  if (isKriegContext && Array.isArray(names.kriegNumbers) && names.kriegNumbers.length > 0) {
    const base = names.kriegNumbers[randInt(0, names.kriegNumbers.length - 1)];
    return `병사 ${base}-${randInt(10, 99)}`;
  }
  const pool = randInt(0, 1) === 0 ? male : female;
  return `${pool[randInt(0, pool.length - 1)]} ${sur[randInt(0, sur.length - 1)]}`;
}

export function sanitizeCampaignState(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const tid = typeof raw.theaterId === "string" ? raw.theaterId : "";
  if (!Object.prototype.hasOwnProperty.call(CAMPAIGN_THEATERS, tid)) return null;
  const def = CAMPAIGN_THEATERS[tid];
  const durationQ = Number.isFinite(raw.durationQ) ? clamp(Math.floor(raw.durationQ), 6, 12) : def.durationQ;
  const elapsedQ = Number.isFinite(raw.elapsedQ) ? clamp(Math.floor(raw.elapsedQ), 0, durationQ + 4) : 0;
  const act = Number.isFinite(raw.act) ? clamp(Math.floor(raw.act), 1, 4) : 1;
  const role = Object.prototype.hasOwnProperty.call(ROLE_LABELS, raw.role) ? raw.role : "conscript";
  const bondSlot = ["bond_battle_brother", "bond_guard_comrade", "bond_comrade"].includes(raw.bondSlot)
    ? raw.bondSlot
    : "bond_comrade";
  const comradeName = typeof raw.comradeName === "string" && raw.comradeName.trim()
    ? raw.comradeName.trim().slice(0, 48)
    : "무명 전우";
  const comradeRank = typeof raw.comradeRank === "string" && raw.comradeRank.trim()
    ? raw.comradeRank.trim().slice(0, 32)
    : "분대원";
  const comradeOrigin = typeof raw.comradeOrigin === "string" && raw.comradeOrigin.trim()
    ? raw.comradeOrigin.trim().slice(0, 40)
    : "원정대";
  const comradeTrust = Number.isFinite(raw.comradeTrust) ? clamp(Math.round(raw.comradeTrust), 0, 5) : 1;
  const beatsFired = Array.isArray(raw.beatsFired)
    ? Array.from(new Set(raw.beatsFired.filter((n) => Number.isFinite(n)).map((n) => Math.floor(n)))).slice(0, 6)
    : [];
  return {
    theaterId: tid,
    title: typeof raw.title === "string" && raw.title.trim() ? raw.title.trim().slice(0, 60) : def.title,
    tag: def.tag,
    worldId: typeof raw.worldId === "string" && !FORBIDDEN_PROTO_KEYS.has(raw.worldId) ? raw.worldId : (def.worldId || "generic_hive"),
    role,
    startYear: Number.isFinite(raw.startYear) ? Math.floor(raw.startYear) : 980,
    startQuarter: Number.isFinite(raw.startQuarter) ? clamp(Math.floor(raw.startQuarter), 1, 3) : 1,
    durationQ,
    elapsedQ,
    act,
    comradeName,
    comradeRank,
    comradeOrigin,
    bondSlot,
    comradeTrust,
    comradeAlive: raw.comradeAlive !== false,
    beatsFired
  };
}

export function sanitizeCompletedCampaigns(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (let i = 0; i < raw.length && out.length < 12; i++) {
    const c = raw[i];
    if (!c || typeof c !== "object" || Array.isArray(c)) continue;
    const theaterId = typeof c.theaterId === "string" && Object.prototype.hasOwnProperty.call(CAMPAIGN_THEATERS, c.theaterId)
      ? c.theaterId
      : "frontier_trench";
    out.push({
      theaterId,
      title: typeof c.title === "string" ? c.title.slice(0, 60) : (CAMPAIGN_THEATER_LABELS[theaterId] || theaterId),
      startYear: Number.isFinite(c.startYear) ? Math.floor(c.startYear) : 980,
      endYear: Number.isFinite(c.endYear) ? Math.floor(c.endYear) : 982,
      role: Object.prototype.hasOwnProperty.call(ROLE_LABELS, c.role) ? c.role : "conscript",
      comradeName: typeof c.comradeName === "string" ? c.comradeName.slice(0, 48) : "무명 전우",
      comradeAlive: c.comradeAlive !== false,
      outcome: typeof c.outcome === "string" ? c.outcome.slice(0, 40) : "귀환"
    });
  }
  return out;
}

export function getCampaignSummary(state) {
  const camp = state && state.activeCampaign;
  if (!camp || typeof camp !== "object") return null;
  const roleLabel = ROLE_LABELS[camp.role] || "지원병";
  return {
    theaterId: camp.theaterId,
    title: camp.title,
    act: camp.act,
    elapsedQ: camp.elapsedQ,
    durationQ: camp.durationQ,
    roleLabel,
    comradeName: camp.comradeName,
    comradeTrust: camp.comradeTrust,
    comradeAlive: camp.comradeAlive !== false
  };
}

export function startCampaign(state, theaterId, deps = {}) {
  if (!state || !state.alive || state.activeCampaign) return null;
  const completed = Array.isArray(state.completedCampaigns) ? state.completedCampaigns : [];
  if (completed.length >= MAX_CAMPAIGNS_PER_LIFE) return null;
  const def = CAMPAIGN_THEATERS[theaterId] || CAMPAIGN_THEATERS.frontier_trench;
  if (completed.some((c) => c.theaterId === def.id)) return null;
  const { DATA, getCareer, randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1)) } = deps;
  const career = getCareer ? getCareer(state.careerId) : null;
  const role = resolveCampaignRole(state, career);
  const bondSlot = resolveBondSlotForCareer(career);

  if (!state.bonds || typeof state.bonds !== "object") state.bonds = {};
  if (!state.deceasedBonds || typeof state.deceasedBonds !== "object") state.deceasedBonds = {};
  if (!Array.isArray(state.tags)) state.tags = [];

  const existingBondName =
    typeof state.bonds[bondSlot] === "string" && state.bonds[bondSlot].trim()
      ? state.bonds[bondSlot].trim()
      : "";
  const comradeName = existingBondName || pickComradeName(state, def.id, bondSlot, DATA, randInt);
  state.bonds[bondSlot] = comradeName;
  if (!state.tags.includes(bondSlot)) {
    state.tags.push(bondSlot);
    recordTagAcquisition(state, bondSlot);
  }
  if (!state.tags.includes("campaign_active")) {
    state.tags.push("campaign_active");
    recordTagAcquisition(state, "campaign_active");
  }

  const comradeRank = bondSlot === "bond_battle_brother"
    ? "배틀 브라더"
    : role === "tech"
      ? "보조 엔진시어"
      : role === "faith"
        ? "종군 복사"
        : role === "logistics"
          ? "보급 서기"
          : "소총수";
  const comradeOrigin = def.id === "vraks" || state.homeWorldId === "krieg" ? "크리그 원정대" : "합동 파견대";

  state.activeCampaign = {
    theaterId: def.id,
    title: def.title,
    tag: def.tag,
    worldId: def.worldId || state.worldId || "generic_hive",
    role,
    startYear: state.year || 980,
    startQuarter: state.quarter || 1,
    durationQ: def.durationQ,
    elapsedQ: 0,
    act: 1,
    comradeName,
    comradeRank,
    comradeOrigin,
    bondSlot,
    comradeTrust: 1,
    comradeAlive: true,
    beatsFired: []
  };
  syncActorsWithBonds(state, randInt);
  return state.activeCampaign;
}

export function endCampaign(state, outcomeLabel = "복귀", deps = {}) {
  const camp = state && state.activeCampaign;
  if (!camp) return null;
  if (!Array.isArray(state.tags)) state.tags = [];
  if (!state.bonds || typeof state.bonds !== "object") state.bonds = {};
  if (!state.deceasedBonds || typeof state.deceasedBonds !== "object") state.deceasedBonds = {};
  if (!Array.isArray(state.completedCampaigns)) state.completedCampaigns = [];

  const actIdx = state.tags.indexOf("campaign_active");
  if (actIdx !== -1) state.tags.splice(actIdx, 1);

  if (camp.tag && !state.tags.includes(camp.tag)) {
    state.tags.push(camp.tag);
    recordTagAcquisition(state, camp.tag);
  }
  if (!state.tags.includes("campaign_veteran")) {
    state.tags.push("campaign_veteran");
    recordTagAcquisition(state, "campaign_veteran");
  }

  if (camp.comradeAlive !== false && (camp.comradeTrust || 0) >= 2) {
    if (!state.tags.includes("comrade_blood_oath")) {
      state.tags.push("comrade_blood_oath");
      recordTagAcquisition(state, "comrade_blood_oath");
    }
    if (!state.tags.includes("bond_oath_fulfilled")) {
      state.tags.push("bond_oath_fulfilled");
      recordTagAcquisition(state, "bond_oath_fulfilled");
    }
    state.bonds.bond_oath_fulfilled = camp.comradeName;
  } else if (camp.comradeAlive === false) {
    state.deceasedBonds[camp.bondSlot] = camp.comradeName;
    delete state.bonds[camp.bondSlot];
    const bIdx = state.tags.indexOf(camp.bondSlot);
    if (bIdx !== -1) state.tags.splice(bIdx, 1);
    if (!state.tags.includes("bond_fallen_comrade")) {
      state.tags.push("bond_fallen_comrade");
      recordTagAcquisition(state, "bond_fallen_comrade");
    }
    state.bonds.bond_fallen_comrade = camp.comradeName;
  }

  const record = {
    theaterId: camp.theaterId,
    title: camp.title,
    startYear: camp.startYear,
    endYear: state.year || camp.startYear,
    role: camp.role,
    comradeName: camp.comradeName,
    comradeAlive: camp.comradeAlive !== false,
    outcome: outcomeLabel
  };
  state.completedCampaigns.push(record);
  if (state.completedCampaigns.length > 12) {
    state.completedCampaigns = state.completedCampaigns.slice(-12);
  }
  state.lastCampaignEndYear = state.year || 980;
  state.activeCampaign = null;
  const randInt = deps.randInt || ((a, b) => a + Math.floor(Math.random() * (b - a + 1)));
  syncActorsWithBonds(state, randInt);
  return record;
}

export function applyComradeTrustDelta(state, delta) {
  const camp = state && state.activeCampaign;
  if (!camp || !Number.isFinite(delta) || delta === 0) return 0;
  const prev = camp.comradeTrust || 0;
  camp.comradeTrust = clamp(Math.round(prev + delta), 0, 5);
  return camp.comradeTrust - prev;
}

export function markComradeDied(state, deps = {}) {
  const camp = state && state.activeCampaign;
  if (!camp || camp.comradeAlive === false) return false;
  camp.comradeAlive = false;
  if (!state.deceasedBonds || typeof state.deceasedBonds !== "object") state.deceasedBonds = {};
  if (!state.bonds || typeof state.bonds !== "object") state.bonds = {};
  if (!Array.isArray(state.tags)) state.tags = [];
  state.deceasedBonds[camp.bondSlot] = camp.comradeName;
  delete state.bonds[camp.bondSlot];
  const bIdx = state.tags.indexOf(camp.bondSlot);
  if (bIdx !== -1) state.tags.splice(bIdx, 1);
  if (!state.tags.includes("bond_fallen_comrade")) {
    state.tags.push("bond_fallen_comrade");
    recordTagAcquisition(state, "bond_fallen_comrade");
  }
  state.bonds.bond_fallen_comrade = camp.comradeName;
  const randInt = deps.randInt || ((a, b) => a + Math.floor(Math.random() * (b - a + 1)));
  syncActorsWithBonds(state, randInt);
  return true;
}

function buildBeatEventForAct(state, camp, deps = {}) {
  const def = CAMPAIGN_THEATERS[camp.theaterId] || CAMPAIGN_THEATERS.frontier_trench;
  const roleLabel = ROLE_LABELS[camp.role] || "지원병";
  const cName = camp.comradeName;
  const cWithSubj = `${cName}${josa(cName, "이/가")}`;
  const cWithObj = `${cName}${josa(cName, "을/를")}`;
  const cWithAnd = `${cName}${josa(cName, "와/과")}`;
  const career = deps.getCareer ? deps.getCareer(state.careerId) : null;
  const superhuman = isTranshumanOrSaint(state, career);
  const isKrieg = state.homeWorldId === "krieg" || (camp.theaterId === "vraks" && !superhuman);

  if (camp.act === 1) {
    return {
      id: `dyn_camp_${camp.theaterId}_act1_${state.year}`,
      isTimeline: false,
      isCampaignEvent: true,
      category: "전역 정박",
      reqLabel: `${camp.title} 제1막`,
      title: `${camp.title} — 제1막: 상륙과 짝 배정`,
      text: `${camp.title}의 포성이 멎지 않는 전구에 도착했다. ${roleLabel} 보직을 배정받은 그대 옆에 ${camp.comradeRank} ${cWithSubj} 배치되었다. ${def.enemy}${josa(def.enemy, "와/과")}의 긴 소모전이 지금 막 시작되었다.`,
      source: def.source,
      choices: [
        {
          label: `${cWithAnd} 교대 신호와 구호 절차를 맞추며 신뢰를 쌓는다`,
          effect: {
            text: `${cWithAnd} 말없이 수칙과 물자를 점검했다. 험한 전선에서 등을 맡길 첫 약속이 생겼다.`,
            comradeTrustDelta: 1,
            stats: { WP: 2 }
          }
        },
        {
          label: `개인 보직 장비 점검에 집중하며 냉정하게 거리감을 둔다`,
          effect: {
            text: `사적 친교 대신 규율과 장비 정비에 몰두했다.`,
            stats: { Int: 2 }
          }
        }
      ]
    };
  }

  if (camp.act === 2) {
    return {
      id: `dyn_camp_${camp.theaterId}_act2_${state.year}`,
      isTimeline: false,
      isCampaignEvent: true,
      category: "전역 정박",
      reqLabel: `${camp.title} 제2막`,
      title: `${camp.title} — 제2막: 보급난과 소모전`,
      text: `연이은 포격으로 보급선이 끊기고 탄약과 정화제가 바닥났다. ${isKrieg ? "가스 마스크 필터 교체 주기가 지났다." : superhuman ? "탄약과 수리 부품 배급이 임계점에 닿았다." : "병사들의 피로가 임계점에 닿았다."} ${cWithSubj} 남은 예비 물자를 쥐고 결정을 기다린다.`,
      source: def.source,
      choices: [
        {
          label: `[${camp.role === "tech" ? "지성" : "강인"} 판정] 물자를 아껴 ${cWithAnd} 분대를 버텨 내게 한다`,
          check: { stat: camp.role === "tech" ? "Int" : "T", diff: -6 },
          success: {
            text: `극한의 배급 통제 끝에 보급 재개까지 전열을 지켜 냈고, ${cWithAnd} 한층 단단히 묶였다.`,
            comradeTrustDelta: 1,
            stats: { T: 2, WP: 2 }
          },
          fail: superhuman
            ? {
                text: `포연과 과부하 속에 무너진 구간을 간신히 메웠으나, 깊은 전력 손실을 입었다.`,
                wounds: -16
              }
            : {
                text: `독성 매연과 탈진 속에 무너진 구간을 간신히 메웠으나, 깊은 후유증이 남았다.`,
                wounds: -14,
                addTags: ["scar_trench_lung"]
              }
        },
        {
          label: `비상 규율대로 자기 몫만 챙기고 방어선을 축소한다 (생명력 -6)`,
          effect: {
            text: `지휘소의 냉정한 지침대로 소모 구간을 포기하고 뒤로 물러섰다.`,
            wounds: -6,
            comradeTrustDelta: -1,
            align: { ruthless: 2 }
          }
        }
      ]
    };
  }

  if (camp.act === 3) {
    return {
      id: `dyn_camp_${camp.theaterId}_act3_${state.year}`,
      isTimeline: false,
      isCampaignEvent: true,
      category: "전역 정박",
      reqLabel: `${camp.title} 제3막`,
      title: `${camp.title} — 제3막: 포화 속의 전우`,
      text: `야간 기습으로 통신이 두절된 사각지대에 ${cWithSubj} 고립되었다! 엄호 없이 뛰어들면 치명상을 입을 수 있고, 제자리를 지키면 ${cName}의 생사를 장담할 수 없다.`,
      source: def.source,
      choices: [
        {
          label: `[${camp.role === "faith" ? "의지" : "백병"} 판정] 포화를 뚫고 ${cWithObj} 끌어낸다`,
          check: { stat: camp.role === "faith" ? "WP" : "WS", diff: -10 },
          success: {
            text: `연막과 파편 사이로 뛰어들어 ${cWithObj} 무사히 구출해 냈다! 서로의 피가 묻은 손을 마주 잡았다.`,
            comradeTrustDelta: 2,
            wounds: -10,
            stats: { WS: 2, WP: 3 },
            align: { humane: 3 }
          },
          fail: {
            text: `필사적으로 손을 뻗었으나 포탄이 둘 사이를 갈라 놓았다. ${cWithSubj} 인식표만 남기고 쓰러졌고, 파편이 그대 몸에도 지워지지 않는 상흔을 남겼다.`,
            wounds: -18,
            comradeDied: true,
            addTags: ["scar_phantom_pain"]
          }
        },
        {
          label: `포격 좌표를 유지하고 엄호 사격만 올린다 (전우 생사 불명)`,
          effect: {
            text: `전술 원칙대로 자리를 지켰으나, 끝내 ${cName}의 응답 신호는 돌아오지 않았다.`,
            comradeDied: true,
            stats: { Int: 2 },
            align: { dogmatic: 2 }
          }
        }
      ]
    };
  }

  // act === 4
  const aliveNote = camp.comradeAlive !== false
    ? `${cWithAnd} 마지막 총공세 직전의 신호탄을 올려다보았다.`
    : `품속에 남은 ${cName}의 유품과 함께 마지막 공세를 맞았다.`;
  return {
    id: `dyn_camp_${camp.theaterId}_act4_${state.year}`,
    isTimeline: false,
    isCampaignEvent: true,
    category: "전역 정박",
    reqLabel: `${camp.title} 제4막`,
    title: `${camp.title} — 제4막: 최후 공세와 전역 마감`,
    text: `길고 참혹했던 ${camp.title}의 결착이 눈앞에 다가왔다. ${aliveNote} 이제 마지막 교전을 치르고 귀환할지, 명령에 따라 명예롭게 전역에서 물러날지 결정할 때다.`,
    source: def.source,
    choices: [
      {
        label: `[${camp.role === "logistics" ? "지성" : "의지"} 판정] 최후 공세에 가담해 전역을 완수한다`,
        check: { stat: camp.role === "logistics" ? "Int" : "WP", diff: -6 },
        success: {
          text: `포연이 걷힌 방어선 위에 깃발이 섰다. 살아남은 이들은 길고 무거운 전역의 기록을 가슴에 품고 귀환했다.`,
          stats: { Inf: 4, WP: 3 },
          faith: 4,
          endCampaign: "완수 귀환"
        },
        fail: {
          text: `격렬한 최후 저항 속에 큰 부상과 화상 낙인을 입었지만, 간신히 철수 수송선에 올라 전역을 마감했다.`,
          wounds: -18,
          addTags: ["scar_burn_brand"],
          endCampaign: "부상 철수"
        }
      },
      {
        label: `후송·철수 대열에 합류해 살아서 전역을 마감한다`,
        effect: {
          text: `무너진 참호를 뒤로하고 철수 명령을 따랐다. 살아 돌아온 것만으로도 제국에선 드문 행운이었다.`,
          stats: { T: 1, WP: 1 },
          endCampaign: "철수 귀환"
        }
      }
    ]
  };
}

export function tickCampaignQuarter(state, deps = {}) {
  const camp = state && state.activeCampaign;
  if (!camp || !state.alive || state.pendingEvent) return null;
  camp.elapsedQ = (camp.elapsedQ || 0) + 1;

  let nextAct = 1;
  if (camp.elapsedQ >= camp.durationQ - 1) nextAct = 4;
  else if (camp.elapsedQ >= Math.floor(camp.durationQ * 0.65)) nextAct = 3;
  else if (camp.elapsedQ >= 2) nextAct = 2;
  camp.act = nextAct;

  if (!Array.isArray(camp.beatsFired)) camp.beatsFired = [];
  if (camp.beatsFired.includes(nextAct)) {
    if (camp.elapsedQ >= camp.durationQ + 2) {
      endCampaign(state, "만기 전역", deps);
    }
    return null;
  }
  camp.beatsFired.push(nextAct);
  return buildBeatEventForAct(state, camp, deps);
}

export function pickEligibleTheater(state) {
  const year = state.year || 980;
  const completed = Array.isArray(state.completedCampaigns) ? state.completedCampaigns : [];
  const doneIds = new Set(completed.map((c) => c.theaterId));
  const candidates = [];
  for (const def of Object.values(CAMPAIGN_THEATERS)) {
    if (doneIds.has(def.id)) continue;
    if (Array.isArray(def.windows)) {
      if (!def.windows.some(([lo, hi]) => year >= lo && year <= hi)) continue;
    } else if (year < def.minYear || year > def.maxYear) {
      continue;
    }
    if (def.worldId === "cadia" && year >= 999) continue;
    candidates.push(def);
  }
  if (candidates.length === 0) return CAMPAIGN_THEATERS.frontier_trench;
  const canonical = candidates.filter((d) => d.id !== "frontier_trench" && d.id !== "hive_siege");
  if (canonical.length > 0) {
    const cadiaDef = canonical.find((d) => d.id === "cadia");
    if (cadiaDef && year >= 984 && year <= 998 && Math.random() < 0.65) return cadiaDef;
    return canonical[Math.floor(Math.random() * canonical.length)];
  }
  if (state.worldId && state.worldId.includes("hive")) return CAMPAIGN_THEATERS.hive_siege;
  return candidates[0];
}

export function createCampaignEntryOfferEvent(state, deps = {}) {
  if (!state || !state.alive || state.activeCampaign || state.pendingEvent) return null;
  if ((state.age || 0) < 18) return null;
  const completed = Array.isArray(state.completedCampaigns) ? state.completedCampaigns : [];
  if (completed.length >= MAX_CAMPAIGNS_PER_LIFE) return null;
  if (Number.isFinite(state.lastCampaignEndYear) && (state.year - state.lastCampaignEndYear) < CAMPAIGN_COOLDOWN_YEARS) {
    return null;
  }
  const career = deps.getCareer ? deps.getCareer(state.careerId) : null;
  const tree = (career && career.tree) || "civil";
  if (tree === "chaos" || tree === "custodes" || state.careerId === "schola_cadet") return null;
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const blockedTags = [
    "heretic",
    "chaos_aligned",
    "renegade_marine",
    "chaos_lord",
    "daemon_prince",
    "sister_of_silence",
    "dreadnought",
    "living_saint",
    "high_lord_terra"
  ];
  if (blockedTags.some((t) => tags.includes(t))) return null;

  const def = pickEligibleTheater(state);
  const role = resolveCampaignRole(state, career);
  const roleLabel = ROLE_LABELS[role] || "지원병";
  return {
    id: `dyn_camp_offer_${def.id}_${state.year}`,
    isTimeline: false,
    isCampaignEvent: true,
    category: "전역 파병 제안",
    reqLabel: `${def.title} (${Math.round(def.durationQ / 3)}년 정박)`,
    title: `전역 동원령 — ${def.title} 파병 제안`,
    text: `${def.title} 전구에서 대규모 병력과 지원 인력 동원령이 내려졌다. 약 ${Math.max(2, Math.round(def.durationQ / 3))}년간 ${roleLabel} 보직으로 현지에 정박하며 민간 이동과 사적 전직이 잠시 묶인다. 무명 전우와 함께 전역을 버텨 낼 것인가.`,
    source: def.source,
    choices: [
      {
        label: `동원령을 수락해 ${def.title} 전역에 정박한다 (2~4년 체류)`,
        effect: {
          text: `${def.title} 원정 명부에 이름을 올리고 파병 수송선에 탑승했다.`,
          startCampaign: def.id,
          stats: { WP: 1 }
        }
      },
      {
        label: "현 주둔지 임무를 유지하며 후방 지원에 남는다",
        effect: {
          text: "이번 동원 대신 현 임지에 남아 일상 업무와 방비를 이어 갔다.",
          stats: { Int: 1 }
        }
      }
    ]
  };
}

export function buildCampaignAutoChronicle(state, deps = {}) {
  const camp = state && state.activeCampaign;
  if (!camp) return null;
  const roleLabel = ROLE_LABELS[camp.role] || "지원병";
  const cName = camp.comradeName;
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const career = deps.getCareer ? deps.getCareer(state.careerId) : null;
  if (tags.includes("dreadnought")) {
    const dreadLines = [
      `${camp.title} 전선의 포화 속에서 석관 장갑을 점검하며 ${cName}${josa(cName, "와/과")} 방어선 신호를 맞추었다.`,
      `전장의 짙은 연기와 진동 속에서 고대 무구를 정비하며 제${camp.act}막의 공세를 대비했다.`
    ];
    return dreadLines[(camp.elapsedQ || 0) % dreadLines.length];
  }
  if (isTranshumanOrSaint(state, career)) {
    const marineLines = [
      `${camp.title}의 전선에서 볼터와 무구를 점검하며 ${cName}${josa(cName, "와/과")} 교대 경계를 섰다.`,
      `원거리 포성이 멈추지 않는 밤, ${camp.title} 제${camp.act}막의 전술 교리를 되새기며 출격을 기다렸다.`,
      `${camp.title}의 포연 속에서 ${camp.comradeAlive !== false ? `${cName}${josa(cName, "이/가")} 묵묵히 옆열의 신호를 맞추었다.` : `먼저 스러진 ${cName}의 유훈을 되새기며 방어선을 지켰다.`}`
    ];
    return marineLines[(camp.elapsedQ || 0) % marineLines.length];
  }
  if (career && career.tree === "mechanicus") {
    const mechLines = [
      `${camp.title}의 임시 정비 구획에서 ${cName}${josa(cName, "와/과")} 기계령 축성과 손상 부품 교체를 이어 갔다.`,
      `포성이 울리는 제${camp.act}막의 전선에서 연산 기록과 보급 기어 상태를 점검하며 한 분기를 버텨 냈다.`
    ];
    return mechLines[(camp.elapsedQ || 0) % mechLines.length];
  }
  const lines = [
    `${camp.title}의 전선과 임시 숙영지에서 ${roleLabel} 임무를 소화했다. ${cName}${josa(cName, "와/과")} 교대하며 배급품과 탄약을 나누었다.`,
    `원거리 포성이 멈추지 않는 밤, ${camp.title} 제${camp.act}막의 긴장 속에 장비와 기록을 점검하며 한 분기를 버텨 냈다.`,
    `${camp.title}의 짙은 연기와 진흙 속에서 ${camp.comradeAlive !== false ? `${cName}${josa(cName, "이/가")} 묵묵히 신호등을 비춰 주었다.` : `품에 남은 ${cName}의 인식표를 한 번 더 쥐어 보았다.`}`
  ];
  return lines[(camp.elapsedQ || 0) % lines.length];
}

export function createCampaignTheaterModule(deps = {}) {
  return {
    CAMPAIGN_THEATERS,
    resolveCampaignRole,
    sanitizeCampaignState,
    sanitizeCompletedCampaigns,
    getCampaignSummary,
    startCampaign: (state, theaterId) => startCampaign(state, theaterId, deps),
    endCampaign: (state, outcomeLabel) => endCampaign(state, outcomeLabel, deps),
    applyComradeTrustDelta,
    markComradeDied: (state) => markComradeDied(state, deps),
    tickCampaignQuarter: (state) => tickCampaignQuarter(state, deps),
    createCampaignEntryOfferEvent: (state) => createCampaignEntryOfferEvent(state, deps),
    buildCampaignAutoChronicle: (state) => buildCampaignAutoChronicle(state, deps)
  };
}
