// 절차적 문맥 연대기 · 시네마틱 몽타주 합성 엔진 (Phase 2 — 2문장 완전 분리 원칙 · 무순환 리프 모듈)
import {
  FOCUSES,
  computeBodyClass,
  computeHabitat,
  computeRoleBand,
  formatImperialYear,
  getAlignmentInfo,
  josa
} from "./formatters.js";

export function formatYearSpanLabel(startYear, endYear) {
  if (!Number.isFinite(startYear) || !Number.isFinite(endYear) || startYear >= endYear) {
    return formatImperialYear(endYear);
  }
  return `${formatImperialYear(startYear)} ~ ${formatImperialYear(endYear)}`;
}

function getWorldSceneAdverb(world, caps) {
  if (!world) return "제국 성역의 변방에서";
  if (world.id === "voidborn") return "성간 항해 함대의 강철 격벽 아래서";
  if (world.id === "terra") return "테라의 끝없는 첨탑과 성소 회랑 아래서";
  if (world.id === "mars") return "화성의 붉은 쇳물과 기어 사원 구획에서";
  if (world.id === "krieg") return "크리그의 방사능 재와 지하 참호 구역에서";
  const climate = (caps && caps.climate) || "temperate";
  const urban = (caps && caps.urbanLevel) || "settlement";
  if (caps && caps.isWarzone) return `${world.name} 전선의 포연과 참호 사이에서`;
  if (climate === "jungle") return `${world.name}의 거친 밀림과 습한 전초 기지에서`;
  if (climate === "ice") return `${world.name}의 매서운 빙하와 삭풍 속에서`;
  if (climate === "volcanic") return `${world.name}의 화산재와 용광로 열기 속에서`;
  if (climate === "irradiated") return `${world.name}의 방사능 황무지와 철제 성채에서`;
  if (urban === "ecumenopolis" || urban === "hive") return `${world.name}의 다층 하이브와 분주한 구역에서`;
  if (urban === "none" || urban === "outpost") return `${world.name}의 외딴 거친 변방에서`;
  return `${world.name}의 성역 구역에서`;
}

function isChaosCharacter(state, career) {
  const tags = (state && state.tags) || [];
  return (
    tags.includes("daemon_prince") ||
    (career && career.tree === "chaos") ||
    tags.includes("renegade_marine") ||
    tags.includes("chaos_lord") ||
    tags.includes("heretic") ||
    tags.includes("chaos_aligned")
  );
}

// 32개 고품질 한국어 2문장 골격 뱅크 (각 골격은 완결된 단문 1개만 생성 — 프랑켄슈타인 절 접합 금지)
export const PROSE_SKELETONS = [
  {
    id: "skel_chaos_daemon",
    match: (ctx) => ctx.tags.includes("daemon_prince") || ctx.bodyClass === "daemonic",
    build: (ctx) => `${ctx.place} 이마테리움의 군세를 거느리며 [${ctx.title}]의 권능을 물질 우주에 각인했다.`
  },
  {
    id: "skel_chaos_renegade",
    match: (ctx) =>
      ctx.isChaos &&
      (ctx.tags.includes("astartes") ||
        ctx.tags.includes("renegade_marine") ||
        ctx.tags.includes("chaos_lord") ||
        ctx.career.id === "chaos_champion"),
    build: (ctx) => `${ctx.chaosPlace}의 잿빛 잔해 사이에서 [${ctx.title}]의 전열을 추스르며 약탈과 '${ctx.chaosFocus}'에 몰두했다.`
  },
  {
    id: "skel_chaos_cult",
    match: (ctx) =>
      ctx.isChaos &&
      !ctx.tags.includes("daemon_prince") &&
      !ctx.tags.includes("chaos_lord") &&
      !ctx.tags.includes("renegade_marine") &&
      ctx.career.id !== "chaos_champion",
    build: (ctx) => `${ctx.chaosPlace}의 지하 밀실과 그림자 속에서 [${ctx.chaosRole}]의 비밀 결사망을 넓혀 갔다.`
  },
  {
    id: "skel_schola_cadet",
    match: (ctx) => ctx.career.id === "schola_cadet" || (ctx.career.id === "child" && ctx.tags.includes("schola")),
    build: (ctx) => `스콜라 프로제니움 수도원 기숙사의 엄격한 규율 속에서 교관들의 지도를 따라 ${ctx.focusObj} 연마했다.`
  },
  {
    id: "skel_noble_apprentice",
    match: (ctx) => ctx.career.id === "child" && (ctx.tags.includes("noble") || ctx.tags.includes("rogue_trader_blood")),
    build: (ctx) => `${ctx.nobleHome} 원로들의 가르침을 받으며 가문의 정무 예법과 ${ctx.focusObj} 익혔다.`
  },
  {
    id: "skel_child_common",
    match: (ctx) => ctx.career.id === "child" && !ctx.isChaos,
    build: (ctx) =>
      ctx.world.id === "voidborn"
        ? `성간 함내의 성년 편입 교육을 받으며 하루하루 ${ctx.focusObj} 익혀 나갔다.`
        : `${ctx.place} 성년 배속을 기다리며 하루하루 ${ctx.focusObj} 익히며 성장했다.`
  },
  {
    id: "skel_dreadnought",
    match: (ctx) => ctx.tags.includes("dreadnought"),
    build: (ctx) => `챕터 성소의 동면과 출정을 오가며 [${ctx.title}]의 석관 장갑과 고대 무장을 정비했다.`
  },
  {
    id: "skel_custodes_terra",
    match: (ctx) => ctx.tags.includes("custodes") && ctx.world.id === "terra",
    build: (ctx) => `황궁의 금빛 회랑을 순찰하며 [${ctx.title}]의 무예와 '${ctx.custFocus}'에 침묵으로 헌신했다.`
  },
  {
    id: "skel_custodes_expedition",
    match: (ctx) => ctx.tags.includes("custodes") && ctx.world.id !== "terra",
    build: (ctx) => `${ctx.expPlace}의 실드 호스트 원정길에서 [${ctx.title}]의 경계와 ${ctx.custFocusObj} 늦추지 않았다.`
  },
  {
    id: "skel_grey_knight",
    match: (ctx) => ctx.tags.includes("grey_knight"),
    build: (ctx) => `은빛 성소의 정화 의식 속에서 [${ctx.title}]의 룬 갑주를 점검하고 데몬 징후를 추적했다.`
  },
  {
    id: "skel_astartes_void",
    match: (ctx) => ctx.tags.includes("astartes") && !ctx.tags.includes("dreadnought") && !ctx.isChaos && ctx.career.id !== "child" && ctx.habitat === "void",
    build: (ctx) => `챕터 전투 바지선의 무기고와 갑판에서 [${ctx.title}]의 강하 전술과 ${ctx.focusObj} 단련했다.`
  },
  {
    id: "skel_astartes_surface",
    match: (ctx) => ctx.tags.includes("astartes") && !ctx.tags.includes("dreadnought") && !ctx.isChaos && ctx.career.id !== "child",
    build: (ctx) => `${ctx.world.name} 성역의 전초를 순찰하며 [${ctx.title}]의 실전 교리와 ${ctx.focusObj} 다듬었다.`
  },
  {
    id: "skel_living_saint",
    match: (ctx) => ctx.tags.includes("living_saint") || ctx.career.id === "saint_vessel",
    build: (ctx) => `전쟁으로 황폐해진 성역들을 순례하며 [${ctx.title}]의 신앙과 황제의 성광을 전했다.`
  },
  {
    id: "skel_assassin",
    match: (ctx) => ctx.career.tree === "officio_assassinorum",
    build: (ctx) => `비밀 사원의 그림자 속에서 [${ctx.title}]의 다음 표적 지령을 대기하며 기량을 벼렸다.`
  },
  {
    id: "skel_mechanicus_forge",
    match: (ctx) => ctx.career.tree === "mechanicus" && (ctx.world.id === "mars" || ctx.worldTags.includes("forge")),
    build: (ctx) => `${ctx.world.name}의 포지 성소에서 옴니시아의 이진법 찬가를 읊조리며 [${ctx.title}]의 연산을 이어 갔다.`
  },
  {
    id: "skel_mechanicus_field",
    match: (ctx) => ctx.career.tree === "mechanicus",
    build: (ctx) => `${ctx.mechPlace}에서 손상된 기계령을 진정시키며 [${ctx.title}]의 기술 의례와 '${ctx.focus.name}'에 몰두했다.`
  },
  {
    id: "skel_krieg_front",
    match: (ctx) =>
      (ctx.state.homeWorldId === "krieg" || ctx.world.id === "krieg") &&
      !ctx.isChaos &&
      !ctx.isTranshuman &&
      ["militarum", "commissariat", "arbites"].includes(ctx.career.tree),
    build: (ctx) =>
      ctx.world.id === "voidborn"
        ? `${ctx.kriegPlace} 방독면을 점검하며 [${ctx.title}]의 강하 출격 대기를 이어 갔다.`
        : `${ctx.kriegPlace} 방독면 너머로 적진을 응시하며 [${ctx.title}]의 속죄 복무를 이어 갔다.`
  },
  {
    id: "skel_inquisition",
    match: (ctx) => ctx.career.tree === "inquisition",
    build: (ctx) => `${ctx.place} 암호 통신문과 심문 조서를 대조하며 [${ctx.title}]의 첩보망을 조용히 넓혔다.`
  },
  {
    id: "skel_rogue_trader",
    match: (ctx) => ctx.career.tree === "rogue_trader",
    build: (ctx) => `기함 함교의 성도 앞에서 [${ctx.title}]의 변경 교역 장부와 위험한 항로를 저울질했다.`
  },
  {
    id: "skel_navigator",
    match: (ctx) => ctx.career.tree === "navis_navigator",
    build: (ctx) => `함선 최상층 항법탑의 암흑 속에서 제3의 눈으로 아스트로노미칸의 등불을 가늠했다.`
  },
  {
    id: "skel_navy",
    match: (ctx) => ctx.career.tree === "navy",
    build: (ctx) => `제국 전함의 장갑 함교에서 [${ctx.title}]의 포술 당직과 성간 순찰 임무를 수행했다.`
  },
  {
    id: "skel_psyker",
    match: (ctx) => ctx.career.tree === "psyker",
    build: (ctx) => `영혼 결속의 제동을 팽팽히 유지한 채 [${ctx.title}]의 워프 감응 훈련을 묵묵히 견뎠다.`
  },
  {
    id: "skel_sororitas",
    match: (ctx) => ctx.career.tree === "sororitas",
    build: (ctx) => `성소 예배당의 볼터 정비와 철야 기도 사이를 오가며 [${ctx.title}]의 서약을 되새겼다.`
  },
  {
    id: "skel_ecclesiarchy",
    match: (ctx) => ctx.career.tree === "ecclesiarchy",
    build: (ctx) => `${ctx.place} 성당의 설교단과 고해소를 지키며 [${ctx.title}]의 이름으로 순례자들을 인도했다.`
  },
  {
    id: "skel_commissariat",
    match: (ctx) => ctx.career.tree === "commissariat",
    build: (ctx) => `연대 막사와 참호선을 불시에 순찰하며 [${ctx.title}]의 서릿발 같은 군기를 다잡았다.`
  },
  {
    id: "skel_knight",
    match: (ctx) => ctx.career.tree === "imperial_knight",
    build: (ctx) => `성채 격납고에서 아다만티움 나이트 기체의 기계령과 교감하며 [${ctx.title}]의 명예를 지켰다.`
  },
  {
    id: "skel_militarum_warzone",
    match: (ctx) => ctx.career.tree === "militarum" && ctx.caps.isWarzone,
    build: (ctx) => `${ctx.world.name}의 포연 자욱한 방어선에서 [${ctx.title}]의 보초와 장비 점검을 이어 갔다.`
  },
  {
    id: "skel_militarum_garrison",
    match: (ctx) => ctx.career.tree === "militarum",
    build: (ctx) => `${ctx.place} 주둔지 연병장과 탄약고를 오가며 [${ctx.title}]의 실전 사격과 교대 근무를 치렀다.`
  },
  {
    id: "skel_arbites",
    match: (ctx) => ctx.career.tree === "arbites",
    build: (ctx) => `${ctx.place} 요새 법정과 상부 구역 경계에서 [${ctx.title}]의 제국법 집행 기록을 검토했다.`
  },
  {
    id: "skel_administratum",
    match: (ctx) => ctx.career.tree === "administratum",
    build: (ctx) => `끝없이 쌓인 양피지와 데이터슬레이트 더미 속에서 [${ctx.title}]의 십일조 정산을 처리했다.`
  },
  {
    id: "skel_governor_apex",
    match: (ctx) =>
      ctx.career.tree === "governor" ||
      ctx.tagSet.has("high_lord_terra") ||
      (ctx.career.tier >= 5 &&
        !ctx.isChaos &&
        !ctx.isTranshuman &&
        !["inquisition", "mechanicus", "ecclesiarchy", "sororitas", "living_saint", "officio_assassinorum", "navis_navigator"].includes(ctx.career.tree)),
    build: (ctx) => `${ctx.place} 지휘 회랑에서 성계 보고서와 군수 배분을 결재하며 [${ctx.title}]의 책무를 다했다.`
  },
  {
    id: "skel_void_common",
    isFallback: true,
    match: (ctx) => ctx.world.id === "voidborn" || ctx.habitat === "void",
    build: (ctx) => `성간 함내의 낮은 엔진 진동 속에서 [${ctx.title}]의 교대 당직과 ${ctx.focusObj} 이어 갔다.`
  },
  {
    id: "skel_civil_fallback",
    isFallback: true,
    match: (ctx) => ctx.career.id !== "child" && !ctx.isChaos && !ctx.isTranshuman,
    build: (ctx) => `${ctx.place} [${ctx.title}]로서 맡은 바 일과를 묵묵히 치르며 '${ctx.focus.name}'에 힘썼다.`
  }
];

function buildSynthContext(state, deps = {}) {
  const world = deps.getWorld ? deps.getWorld(state.worldId) : { id: state.worldId, name: state.worldId, tags: [], capabilities: {} };
  const career = deps.getCareer ? deps.getCareer(state.careerId) : { id: state.careerId, name: state.careerId, tree: "civil", tier: 1 };
  const title = deps.getCareerDisplayTitle ? deps.getCareerDisplayTitle(state, career) : (career.name || "제국 시민");
  const focus = FOCUSES[state.focus] || FOCUSES.survival;
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const worldTags = Array.isArray(world.tags) ? world.tags : [];
  const caps = (world && world.capabilities) || {};
  const tagSet = new Set(tags);
  const habitat = computeHabitat(state, career, world, tagSet);
  const bodyClass = computeBodyClass(state, career, tagSet);
  const roleBand = computeRoleBand(state, career, tagSet);
  const isChaos = isChaosCharacter(state, career);
  const rawFName = focus.name;
  let fName = rawFName;
  if (!isChaos) {
    if (focus.id === "forbidden") {
      if (["grey_knights", "custodes", "inquisition"].includes(career.tree) || tagSet.has("grey_knight") || tagSet.has("custodes")) {
        fName = "금지된 위협 추적";
      } else if (["astartes", "sororitas", "living_saint"].includes(career.tree) || tagSet.has("astartes") || tagSet.has("living_saint") || career.id === "saint_vessel") {
        fName = "신앙과 교리의 수호";
      } else if (career.id === "child" || career.id === "schola_cadet" || career.id === "noble_apprentice") {
        fName = "은밀한 비전 서고 탐색";
      }
    } else if (focus.id === "politics") {
      if (["astartes", "grey_knights", "custodes", "living_saint", "sororitas"].includes(career.tree) || tagSet.has("astartes") || tagSet.has("grey_knight") || tagSet.has("custodes") || tagSet.has("living_saint") || career.id === "saint_vessel") {
        fName = "지휘 계통과 의례 수호";
      } else if (career.id === "child" || career.id === "schola_cadet" || career.id === "noble_apprentice") {
        fName = "예법과 대인 견문 수습";
      }
    }
  }
  const effectiveFocus = { ...focus, name: fName };
  const focusObj = `'${fName}'${josa(fName, "을/를")}`;
  const chaosFocus = focus.id === "faith" ? "암흑 신의 교리" : fName;
  const chaosFocusObj = `'${chaosFocus}'${josa(chaosFocus, "을/를")}`;
  const custFocus = focus.id === "forbidden" ? "금지된 위협 감시" : fName;
  const custFocusObj = `'${custFocus}'${josa(custFocus, "을/를")}`;
  const chaosRole =
    career.id === "child"
      ? "숨은 이단자"
      : career.id === "schola_cadet"
        ? "숨은 이단 생도"
        : title;
  const chaosPlace = world.id === "voidborn" ? "공허와 워프 변경" : `${world.name} 일대`;
  const expPlace = world.id === "voidborn" ? "성간 항로" : world.name;
  const nobleHome = world.id === "voidborn" ? "가문 기함의 상층 구획에서" : "가문의 저택과 첨탑에서";
  const isForgeHost = worldTags.includes("forge") || worldTags.includes("mechanicus") || world.id === "mars";
  const mechPlace =
    world.id === "voidborn"
      ? "함대 기관 성소"
      : isForgeHost
        ? `${world.name} 포지 성소`
        : `${world.name} 기계교 파견 성소`;
  const kriegPlace =
    world.id === "krieg"
      ? "크리그의 참호와 지하 구획에서"
      : world.id === "voidborn"
        ? "수송선 병영과 격벽 구획에서"
        : `${world.name} 전선의 참호와 막사에서`;

  return {
    state,
    world,
    worldTags,
    caps,
    career,
    title,
    focus: effectiveFocus,
    focusObj,
    chaosFocus,
    chaosFocusObj,
    custFocus,
    custFocusObj,
    chaosRole,
    chaosPlace,
    expPlace,
    nobleHome,
    mechPlace,
    kriegPlace,
    tags,
    tagSet,
    habitat,
    bodyClass,
    roleBand,
    tree: career.tree || "civil",
    isTranshuman:
      Boolean(career.isTranshuman) ||
      tagSet.has("astartes") ||
      tagSet.has("custodes") ||
      tagSet.has("grey_knight") ||
      tagSet.has("dreadnought") ||
      tagSet.has("living_saint") ||
      tagSet.has("daemon_prince"),
    isChaos,
    place: getWorldSceneAdverb(world, caps)
  };
}

const BOND_ROLE_SHORT = {
  bond_childhood_friend: "소꿉친구",
  bond_comrade: "전우",
  bond_guard_comrade: "분대 전우",
  bond_battle_brother: "배틀 브라더",
  bond_ordo_partner: "동료",
  bond_void_companion: "동반자",
  bond_heretic_pact: "혈맹 동료",
  bond_mentor: "스승",
  bond_rival: "정적",
  bond_family: "배우자",
  bond_heir: "자녀"
};

function buildResonanceSentence(state, ctx, deps = {}) {
  const getWorld = deps.getWorld;
  // 1순위: 활성 멀티-스텝 아크 여운
  const activeArcs = Array.isArray(state.activeArcs) ? state.activeArcs : [];
  if (activeArcs.length > 0 && activeArcs[0] && activeArcs[0].title) {
    const arc = activeArcs[0];
    return `그 사이에도 [${arc.title}] 국면의 다음 첩보와 징후를 놓치지 않고 주시했다.`;
  }

  // 2순위: 030.M42+ 포스트-캐논 활성 은하 위기 긴장
  if (state.activeEpoch && state.activeEpoch.name) {
    if (ctx.isChaos) {
      return `은하를 뒤흔드는 '${state.activeEpoch.name}'의 혼란 틈에서 워밴드의 다음 도약을 엿보았다.`;
    }
    return `성역을 뒤흔드는 '${state.activeEpoch.name}' 위기 여파로 행성 방비와 동원령이 한층 팽팽해졌다.`;
  }

  // 3순위: 원거리 인연 NPC 안부 서신
  const actors = state.actors && typeof state.actors === "object" ? state.actors : null;
  if (actors) {
    const distantKey = Object.keys(actors).find((k) => {
      const a = actors[k];
      return a && a.status === "distant" && typeof a.name === "string" && a.name.trim() && a.worldId !== state.worldId;
    });
    if (distantKey) {
      const act = actors[distantKey];
      const wName = getWorld && act.worldId ? getWorld(act.worldId).name : "먼 성역";
      let roleWord = BOND_ROLE_SHORT[distantKey] || "옛 인연";
      if (state.homeWorldId === "krieg" && ["bond_childhood_friend", "bond_family", "bond_heir"].includes(distantKey)) {
        roleWord = "전우";
      }
      const actLabel =
        act.name.startsWith("형제 ") || act.name.startsWith("병사 ") ? act.name : `${roleWord} ${act.name}`;
      const isSecretTranshuman =
        ["custodes", "grey_knights", "officio_assassinorum"].includes(ctx.tree) ||
        ctx.tags.includes("sister_of_silence");
      if (distantKey === "bond_rival") {
        return `${wName} 방면에서 여전히 암약 중인 적수 ${actLabel}의 흉흉한 소문이 성간 통신망을 타고 들려왔다.`;
      }
      if (ctx.isChaos) {
        return `${wName} 방면에서 혈맹을 이어 가는 ${actLabel}의 불길한 암호 전언이 워프 너머로 스며들었다.`;
      }
      if (isSecretTranshuman) {
        return `${wName}에 배치된 ${actLabel}의 기밀 암호 전문 한 줄이 보안 회선을 통해 닿았다.`;
      }
      if (state.homeWorldId === "krieg") {
        return `${wName} 방면에서 복무 중인 ${actLabel}의 짧은 전황 보고가 통신망에 닿았다.`;
      }
      return `${wName}에 남은 ${actLabel}에게서 아스트로패스 인편으로 안부 서신이 닿았다.`;
    }
  }

  // 4순위: 현재 행성의 과거 업적 원장
  const ledger = state.worldLedger && typeof state.worldLedger === "object" ? state.worldLedger[state.worldId] : null;
  if (Array.isArray(ledger) && ledger.length > 0 && ledger[0] && ledger[0].summary) {
    const deed = ledger[0].summary.replace(/[.!?]+$/, "");
    if (ledger[0].kind === "epoch") {
      return `이 행성에서 견뎌 낸 격동의 기억(${deed})이 여전히 세월의 흔적으로 남았다.`;
    }
    return `이 행성에 남긴 과거 행적(${deed})이 여전히 사람들의 입에 오르내렸다.`;
  }

  // 5순위: 중상 회복 여운
  if ((state.wounds ?? 100) <= 35) {
    return "아직 아물지 않은 깊은 전상을 달래며 다음 시련을 버틸 기력을 모았다.";
  }

  // 6순위: 확립된 도덕 성향
  const alignInfo = getAlignmentInfo(state);
  if (alignInfo.tier >= 2 && alignInfo.dominant !== "neutral") {
    if (alignInfo.dominant === "humane" && !ctx.isChaos) {
      return "냉혹한 제국 속에서도 작은 자비를 거두지 않는 태도가 주변에 잔잔한 신뢰를 남겼다.";
    }
    if (alignInfo.dominant === "dogmatic" && !ctx.isChaos) {
      return "한 치의 타협 없는 교조적 원칙이 부하와 동료들 사이에 서늘한 기강을 세웠다.";
    }
    if (alignInfo.dominant === "ruthless") {
      return "냉철하게 이해득실을 재는 눈빛 앞에서 어설픈 청탁들은 미리 물러섰다.";
    }
  }

  return "";
}

function combineTwoSentences(s1, s2, maxLen = 215) {
  const first = String(s1 || "").trim();
  const second = String(s2 || "").trim();
  if (!second) return first;
  const combined = `${first} ${second}`;
  return combined.length <= maxLen ? combined : first;
}

export function synthesizeContextualChronicle(state, deps = {}) {
  const ctx = buildSynthContext(state, deps);
  const matching = PROSE_SKELETONS.filter((sk) => sk.match(ctx));
  const specific = matching.filter((sk) => !sk.isFallback);
  const pool = specific.length > 0 ? specific : matching;
  const seed = Math.abs((state.year || 0) * 7 + (state.age || 0) * 3 + (Array.isArray(state.logs) ? state.logs.length : 0));
  const chosen = pool.length > 0 ? pool[seed % pool.length] : PROSE_SKELETONS[PROSE_SKELETONS.length - 1];
  const s1 = chosen.build(ctx);
  const s2 = buildResonanceSentence(state, ctx, deps);
  return {
    text: combineTwoSentences(s1, s2, 215),
    badge: ctx.isChaos ? "암흑의 세월" : "복무 일지",
    kind: "chronicle"
  };
}

export function buildQuietMontageText(state, yearsElapsed = 1, deps = {}) {
  const ctx = buildSynthContext(state, deps);
  const { world, worldTags, career, title, focus, focusObj, isChaos, place } = ctx;
  const spanPrefix = yearsElapsed > 1 ? `${yearsElapsed}년의 세월 동안 ` : "큰 사건 없이 지나간 기간 동안 ";
  const fName = focus.name;
  const vIdx = ((state.year || 0) + (Array.isArray(state.logs) ? state.logs.length : 0)) % 3;

  let scene = "";
  if (isChaos) {
    const variants = [
      `${spanPrefix}${ctx.chaosPlace}의 암흑 속에서 [${ctx.chaosRole}]의 세력을 다지며 '${ctx.chaosFocus}'에 몰두했다.`,
      `${spanPrefix}워프의 속삭임을 가다듬으며 [${ctx.chaosRole}]의 영향력을 키우고 ${ctx.chaosFocusObj} 추구했다.`,
      `${spanPrefix}그림자 속 음모와 약탈을 이어 가며 [${ctx.chaosRole}]의 입지를 넓히고 '${ctx.chaosFocus}'에 집중했다.`
    ];
    scene = variants[vIdx];
    // child + heretic 정체성 테스트 및 카오스 단정 보호를 위해 2문장 여운은 성인 카오스이면서 14세 이상일 때만 간결 부여
    if (career.id === "child" || career.id === "schola_cadet") return scene;
    const s2 = buildResonanceSentence(state, ctx, deps);
    return combineTwoSentences(scene, s2, 215);
  }

  if (career.id === "schola_cadet" || career.id === "child") {
    if (career.id === "schola_cadet" || ctx.tags.includes("schola")) {
      const variants =
        focus.id === "forbidden"
          ? [
              `${spanPrefix}스콜라 프로제니움 수도원 기숙사에서 교관들의 눈을 피해 몰래 '${fName}'에 빠져들었다.`,
              `${spanPrefix}낮에는 학업과 군사 훈련을 치르면서도 밤마다 서고 구석에서 몰래 ${focusObj} 탐독했다.`,
              `${spanPrefix}엄격한 수도원 규율의 그늘 아래 비밀리에 '${fName}'에 심취해 나갔다.`
            ]
          : [
              `${spanPrefix}스콜라 프로제니움 수도원 기숙사에서 엄격한 교리와 '${fName}'에 매진했다.`,
              `${spanPrefix}교관들의 감독 아래 학업과 군사 기초, ${focusObj} 묵묵히 익혀 나갔다.`,
              `${spanPrefix}스콜라 프로제니움의 종소리에 맞춰 수련을 거듭하며 '${fName}'에 힘썼다.`
            ];
      return variants[vIdx];
    }
    if (ctx.tags.includes("noble") || ctx.tags.includes("rogue_trader_blood")) {
      const variants =
        focus.id === "forbidden"
          ? [
              `${spanPrefix}${ctx.nobleHome} 원로들의 눈을 피해 비밀 서재를 뒤지며 '${fName}'에 빠져들었다.`,
              `${spanPrefix}가문의 정무 수습 틈틈이 금지된 사본을 구해 은밀히 ${focusObj} 이어 갔다.`,
              `${spanPrefix}귀족 가문 수습의 가면 뒤에서 은밀히 '${fName}'에 집중했다.`
            ]
          : [
              `${spanPrefix}${ctx.nobleHome} 후계자 예법과 '${fName}'에 매진했다.`,
              `${spanPrefix}가문 원로들의 지도 아래 정무 수습과 ${focusObj} 차근히 익혔다.`,
              `${spanPrefix}귀족 가문의 수습 기간을 보내며 식견을 넓히고 '${fName}'에 집중했다.`
            ];
      return variants[vIdx];
    }
    const variants = [
      `${spanPrefix}${world.id === "voidborn" ? "성간 함내 구획" : world.name}에서 성년 편입을 앞두고 '${fName}'에 힘썼다.`,
      `${spanPrefix}성인의 문턱을 넘기 위한 준비와 ${focusObj} 묵묵히 이어 갔다.`,
      `${spanPrefix}다가올 직무 배치를 기다리며 몸과 마음을 단련하고 '${fName}'에 매진했다.`
    ];
    return variants[vIdx];
  }

  if (ctx.tags.includes("dreadnought")) {
    const variants = [
      `${spanPrefix}챕터 성소의 동면과 출정을 반복하며 [${title}]의 임무를 이어 갔다.`,
      `${spanPrefix}석관의 냉기 속에서 고대의 기억을 되새기며 [${title}]의 경계를 지켰다.`,
      `${spanPrefix}챕터 테크마린의 축성을 받으며 [${title}]의 다음 출정을 대비했다.`
    ];
    scene = variants[vIdx];
  } else if (ctx.tags.includes("astartes") || ctx.tags.includes("grey_knight")) {
    const marinePlace = world.id === "voidborn" ? "성간 항로와 변방 성역" : `${world.name} 성역`;
    const variants = [
      `${spanPrefix}${marinePlace}을 오가며 [${title}]의 전투 교리와 '${fName}'에 매진했다.`,
      `${spanPrefix}무구 정비와 전술 훈련을 거듭하며 [${title}]의 임무와 ${focusObj} 이어 갔다.`,
      `${spanPrefix}끝없는 순찰과 경계 임무 속에서 [${title}]의 규율과 '${fName}'에 집중했다.`
    ];
    scene = variants[vIdx];
  } else if (ctx.tags.includes("custodes")) {
    if (world.id === "terra") {
      const variants = [
        `${spanPrefix}황금 옥좌의 경계와 [${title}]의 소임을 묵묵히 이어 가며 '${ctx.custFocus}'에 힘썼다.`,
        `${spanPrefix}황궁의 회랑을 순찰하며 [${title}]의 무예와 ${ctx.custFocusObj} 이어 갔다.`,
        `${spanPrefix}불침번의 침묵 속에서 [${title}]의 사명을 다지며 '${ctx.custFocus}'에 매진했다.`
      ];
      scene = variants[vIdx];
    } else {
      const variants = [
        `${spanPrefix}${ctx.expPlace}의 실드 호스트 원정에서 [${title}]의 경계와 '${ctx.custFocus}'에 힘썼다.`,
        `${spanPrefix}${ctx.expPlace} 성역을 감시하며 [${title}]의 임무와 ${ctx.custFocusObj} 이어 갔다.`,
        `${spanPrefix}황제의 특명을 품은 채 ${ctx.expPlace}에서 [${title}]의 소임과 '${ctx.custFocus}'에 매진했다.`
      ];
      scene = variants[vIdx];
    }
  } else if (ctx.tags.includes("living_saint")) {
    const saintFocus = focus.id === "forbidden" ? "신앙의 성광 수호" : fName;
    const variants = [
      `${spanPrefix}제국의 어두운 전선들을 순례하며 [${title}]의 기적과 기도를 이어 갔다.`,
      `${spanPrefix}황제의 성광을 품은 채 [${title}]의 발걸음으로 절망한 성역을 보듬었다.`,
      `${spanPrefix}끝없는 전선 순례 속에서 [${title}]의 소명과 '${saintFocus}'에 헌신했다.`
    ];
    scene = variants[vIdx];
  } else if (career.tree === "officio_assassinorum") {
    const variants = [
      `${spanPrefix}비밀 사원의 정지장 동면과 작전 대기를 오가며 [${title}]의 훈령을 따랐다.`,
      `${spanPrefix}기록에 남지 않는 암살청 훈련 속에서 [${title}]의 기량과 ${focusObj} 갈고닦았다.`,
      `${spanPrefix}다음 표적 지령이 내려올 때까지 그림자 속에서 [${title}]의 임무와 '${fName}'에 집중했다.`
    ];
    scene = variants[vIdx];
  } else if (career.tree === "mechanicus") {
    const variants = [
      `${spanPrefix}${ctx.mechPlace}에서 기계령 의례와 [${title}]의 연산, '${fName}'에 매진했다.`,
      `${spanPrefix}데이터 사원과 작업장을 오가며 [${title}]의 소임과 ${focusObj} 묵묵히 이어 갔다.`,
      `${spanPrefix}옴니시아의 규율 아래 [${title}]의 연구를 지속하며 '${fName}'에 집중했다.`
    ];
    scene = variants[vIdx];
  } else if (
    (world.id === "krieg" || state.homeWorldId === "krieg") &&
    !isChaos &&
    !ctx.isTranshuman &&
    ["militarum", "commissariat", "arbites"].includes(career.tree)
  ) {
    const variants =
      world.id === "voidborn"
        ? [
            `${spanPrefix}성간 수송함의 강철 격벽 아래서 방독면을 점검하며 강하 출격을 대비했다.`,
            `${spanPrefix}재와 방독면의 일과 속에서 [${title}]의 소모전 교리와 '${fName}'에 매진했다.`,
            `${spanPrefix}속죄의 대열을 지키며 [${title}]의 복무와 ${focusObj} 흔들림 없이 이어 갔다.`
          ]
        : [
            `${spanPrefix}${ctx.kriegPlace} [${title}]의 규율과 ${focusObj} 묵묵히 수행했다.`,
            `${spanPrefix}재와 방독면의 일과 속에서 [${title}]의 소모전 교리와 '${fName}'에 매진했다.`,
            `${spanPrefix}속죄의 대열을 지키며 [${title}]의 복무와 ${focusObj} 흔들림 없이 이어 갔다.`
          ];
    scene = variants[vIdx];
  } else if (world.id === "voidborn") {
    const variants = [
      `${spanPrefix}성간 항로 위의 강철 격벽 아래서 [${title}]의 직무와 ${focusObj} 이어 갔다.`,
      `${spanPrefix}함내 순환 공기와 엔진 진동 속에서 [${title}]의 당직과 '${fName}'에 힘썼다.`,
      `${spanPrefix}공허의 어둠을 항해하며 [${title}]의 임무를 수행하고 ${focusObj} 이어 갔다.`
    ];
    scene = variants[vIdx];
  } else {
    const isHarshWorld = worldTags.includes("death") || worldTags.includes("feral");
    const dailyTone = isHarshWorld ? "거친 환경 속에서" : "분주한 일상 속에서";
    const thirdLine =
      (career.tier || 1) >= 5
        ? `${spanPrefix}${place} [${title}]의 무거운 책무를 다하며 '${fName}'에 매진했다.`
        : `${spanPrefix}${world.name}에 머물며 [${title}]의 임무를 이어 가고 '${fName}'에 매진했다.`;
    const variants = [
      `${spanPrefix}${world.name}에서 [${title}]의 직무를 수행하며 '${fName}'에 힘썼다.`,
      `${spanPrefix}${world.name}의 ${dailyTone} [${title}]의 소임과 ${focusObj} 묵묵히 이어 갔다.`,
      thirdLine
    ];
    scene = variants[vIdx];
  }

  const s2 = buildResonanceSentence(state, ctx, deps);
  return combineTwoSentences(scene, s2, 215);
}
