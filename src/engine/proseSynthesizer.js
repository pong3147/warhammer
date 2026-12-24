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

// 32+1개 고품질 한국어 2문장 골격 뱅크 (각 골격은 3종의 완결 단문 변주를 제공해 장수기 반복 루프를 차단)
const pickVar = (arr, vIdx = 0) => arr[Math.abs(vIdx) % arr.length];

export const PROSE_SKELETONS = [
  {
    id: "skel_chaos_daemon",
    match: (ctx) => ctx.tags.includes("daemon_prince") || ctx.bodyClass === "daemonic",
    build: (ctx, v = 0) => pickVar([
      `${ctx.place} 이마테리움의 군세를 거느리며 [${ctx.title}]의 권능을 물질 우주에 각인했다.`,
      `찢어진 워프의 틈새에서 [${ctx.title}]의 어두운 칙령을 내리며 필멸자의 공포를 거두어들였다.`,
      `${ctx.chaosPlace} 상공을 드리운 불길한 오라 속에서 [${ctx.title}]의 다음 성전을 준비했다.`
    ], v)
  },
  {
    id: "skel_chaos_renegade",
    match: (ctx) =>
      ctx.isChaos &&
      (ctx.tags.includes("astartes") ||
        ctx.tags.includes("renegade_marine") ||
        ctx.tags.includes("chaos_lord") ||
        ctx.career.id === "chaos_champion"),
    build: (ctx, v = 0) => pickVar([
      `${ctx.chaosPlace}의 잿빛 잔해 사이에서 [${ctx.title}]의 전열을 추스르며 약탈과 '${ctx.chaosFocus}'에 몰두했다.`,
      `배반의 맹세를 되새기며 [${ctx.title}]의 워밴드 무구를 정비하고 다음 습격 항로를 노렸다.`,
      `제국 순찰망의 사각 지대에 숨어들어 [${ctx.title}]의 규율과 ${ctx.chaosFocusObj} 다져 나갔다.`
    ], v)
  },
  {
    id: "skel_chaos_cult",
    match: (ctx) =>
      ctx.isChaos &&
      !ctx.tags.includes("daemon_prince") &&
      !ctx.tags.includes("chaos_lord") &&
      !ctx.tags.includes("renegade_marine") &&
      ctx.career.id !== "chaos_champion",
    build: (ctx, v = 0) => pickVar([
      `${ctx.chaosPlace}의 지하 밀실과 그림자 속에서 [${ctx.chaosRole}]의 비밀 결사망을 넓혀 갔다.`,
      `감시자의 눈을 피해 암호 징표를 주고받으며 [${ctx.chaosRole}]의 불경한 의례와 '${ctx.chaosFocus}'에 몰두했다.`,
      `불안과 원한이 곪아 가는 구역을 맴돌며 [${ctx.chaosRole}]의 이름으로 새로운 추종자들을 포섭했다.`
    ], v)
  },
  {
    id: "skel_schola_cadet",
    match: (ctx) => ctx.career.id === "schola_cadet" || (ctx.career.id === "child" && ctx.tags.includes("schola")),
    build: (ctx, v = 0) => pickVar([
      `스콜라 프로제니움 수도원 기숙사의 엄격한 규율 속에서 교관들의 지도를 따라 ${ctx.focusObj} 연마했다.`,
      `새벽 종소리와 드릴-애벗의 호령 아래 제국 교리 문답과 ${ctx.focusObj} 묵묵히 익혀 나갔다.`,
      `순직한 선배 생도들의 명판을 마주하며 규율 훈련과 '${ctx.focus.name}'에 하루를 바쳤다.`
    ], v)
  },
  {
    id: "skel_noble_apprentice",
    match: (ctx) => ctx.career.id === "child" && (ctx.tags.includes("noble") || ctx.tags.includes("rogue_trader_blood")),
    build: (ctx, v = 0) => pickVar([
      `${ctx.nobleHome} 원로들의 가르침을 받으며 가문의 정무 예법과 ${ctx.focusObj} 익혔다.`,
      `가문 서고의 고위 고딕어 기록을 필사하며 후계자의 소양과 '${ctx.focus.name}'에 힘썼다.`,
      `연회와 사절 접견의 이면을 관찰하며 귀족 가문의 처세와 ${ctx.focusObj} 다져 나갔다.`
    ], v)
  },
  {
    id: "skel_child_common",
    match: (ctx) => ctx.career.id === "child" && !ctx.isChaos,
    build: (ctx, v = 0) =>
      ctx.world.id === "voidborn"
        ? pickVar([
            `성간 함내의 성년 편입 교육을 받으며 하루하루 ${ctx.focusObj} 익혀 나갔다.`,
            `낮은 엔진 진동이 울리는 구획에서 선임 승무원의 지시 아래 '${ctx.focus.name}'에 힘썼다.`,
            `격벽 너머 별빛을 바라보며 다가올 직무 배치를 위해 ${ctx.focusObj} 준비했다.`
          ], v)
        : pickVar([
            `${ctx.place} 성년 배속을 기다리며 하루하루 ${ctx.focusObj} 익혀 나갔다.`,
            `어른들의 일과를 곁에서 도우며 거친 환경 속 '${ctx.focus.name}'에 조금씩 익숙해졌다.`,
            `곧 다가올 성인 편입을 앞두고 몸과 마음을 단련하며 ${ctx.focusObj} 이어 갔다.`
          ], v)
  },
  {
    id: "skel_dreadnought",
    match: (ctx) => ctx.tags.includes("dreadnought"),
    build: (ctx, v = 0) => pickVar([
      `챕터 성소의 동면과 출정을 오가며 [${ctx.title}]의 석관 장갑과 고대 무장을 정비했다.`,
      `차가운 정지장 어둠 속에서 수백 년 전의 전훈을 되새기며 [${ctx.title}]의 경계를 이어 갔다.`,
      `테크마린의 축성 의례를 받으며 챕터의 살아 있는 유산인 [${ctx.title}]의 다음 깨어남을 준비했다.`
    ], v)
  },
  {
    id: "skel_custodes_terra",
    match: (ctx) => ctx.tags.includes("custodes") && ctx.world.id === "terra",
    build: (ctx, v = 0) => pickVar([
      `황궁의 금빛 회랑을 순찰하며 [${ctx.title}]의 무예와 '${ctx.custFocus}'에 침묵으로 헌신했다.`,
      `만 년의 침묵이 깃든 외곽 초소에서 [${ctx.title}]의 경계 태세와 ${ctx.custFocusObj} 점검했다.`,
      `피의 게임 훈련과 황궁 방비 시뮬레이션을 거듭하며 [${ctx.title}]의 완성도를 갈고닦았다.`
    ], v)
  },
  {
    id: "skel_custodes_expedition",
    match: (ctx) => ctx.tags.includes("custodes") && ctx.world.id !== "terra",
    build: (ctx, v = 0) => pickVar([
      `${ctx.expPlace}의 실드 호스트 원정길에서 [${ctx.title}]의 경계와 ${ctx.custFocusObj} 늦추지 않았다.`,
      `테라를 떠난 황금 창끝으로서 ${ctx.expPlace} 성역의 위협 징후를 감시하며 '${ctx.custFocus}'에 힘썼다.`,
      `황제의 특명을 품은 채 ${ctx.expPlace} 전구에서 [${ctx.title}]의 기량과 전술 기록을 다듬었다.`
    ], v)
  },
  {
    id: "skel_grey_knight",
    match: (ctx) => ctx.tags.includes("grey_knight"),
    build: (ctx, v = 0) => pickVar([
      `은빛 성소의 정화 의식 속에서 [${ctx.title}]의 룬 갑주를 점검하고 데몬 징후를 추적했다.`,
      `순결의 육망성 인장을 새로 각인하며 [${ctx.title}]의 사이킥 단련과 '${ctx.focus.name}'에 몰두했다.`,
      `이름 없는 수호자의 맹세를 지키며 워프 균열 경보를 주시하고 ${ctx.focusObj} 이어 갔다.`
    ], v)
  },
  {
    id: "skel_astartes_void",
    match: (ctx) => ctx.tags.includes("astartes") && !ctx.tags.includes("dreadnought") && !ctx.isChaos && ctx.career.id !== "child" && ctx.habitat === "void",
    build: (ctx, v = 0) => pickVar([
      `챕터 전투 바지선의 무기고와 갑판에서 [${ctx.title}]의 강하 전술과 ${ctx.focusObj} 단련했다.`,
      `워프 항해 중에도 모의 백병 훈련을 멈추지 않으며 [${ctx.title}]의 기강과 '${ctx.focus.name}'에 힘썼다.`,
      `드롭 포드 사출 구획과 성소를 오가며 [${ctx.title}]의 전투 의례와 ${ctx.focusObj} 다졌다.`
    ], v)
  },
  {
    id: "skel_astartes_surface",
    match: (ctx) => ctx.tags.includes("astartes") && !ctx.tags.includes("dreadnought") && !ctx.isChaos && ctx.career.id !== "child",
    build: (ctx, v = 0) => pickVar([
      `${ctx.world.name} 성역의 전초를 순찰하며 [${ctx.title}]의 실전 교리와 ${ctx.focusObj} 다듬었다.`,
      `챕터 전투 의례에 맞춰 파워 아머와 볼터를 축성하며 [${ctx.title}]의 임무와 '${ctx.focus.name}'에 매진했다.`,
      `${ctx.world.name} 전구의 경계 구역을 점검하고 후배 형제들의 훈련을 감독하며 ${ctx.focusObj} 이어 갔다.`
    ], v)
  },
  {
    id: "skel_living_saint",
    match: (ctx) => ctx.tags.includes("living_saint") || ctx.career.id === "saint_vessel",
    build: (ctx, v = 0) => pickVar([
      `전쟁으로 황폐해진 성역들을 순례하며 [${ctx.title}]의 신앙과 황제의 성광을 전했다.`,
      `꺼져 가는 전선의 병사들 곁에서 [${ctx.title}]의 기도와 성광으로 불안을 달래 주었다.`,
      `성인에 대한 경외와 의혹이 교차하는 순례길에서 흔들림 없이 [${ctx.title}]의 소명을 지켰다.`
    ], v)
  },
  {
    id: "skel_assassin",
    match: (ctx) => ctx.career.tree === "officio_assassinorum",
    build: (ctx, v = 0) => pickVar([
      `비밀 사원의 그림자 속에서 [${ctx.title}]의 다음 표적 지령을 대기하며 기량을 벼렸다.`,
      `어떤 제국 연대기에도 기록되지 않는 침묵 속에 [${ctx.title}]의 독극물·은신 훈련을 반복했다.`,
      `지령 코드가 떨어질 때까지 정지장 대기와 감시 훈련을 오가며 '${ctx.focus.name}'에 집중했다.`
    ], v)
  },
  {
    id: "skel_mechanicus_forge",
    match: (ctx) => ctx.career.tree === "mechanicus" && (ctx.world.id === "mars" || ctx.worldTags.includes("forge")),
    build: (ctx, v = 0) => pickVar([
      `${ctx.world.name}의 포지 성소에서 옴니시아의 이진법 찬가를 읊조리며 [${ctx.title}]의 연산을 이어 갔다.`,
      `누스피어 데이터 회선과 주조 제단을 점검하며 [${ctx.title}]의 의례와 ${ctx.focusObj} 병행했다.`,
      `낡은 STC 단편의 오차를 보정하고 기계령의 안정을 기원하며 '${ctx.focus.name}'에 몰두했다.`
    ], v)
  },
  {
    id: "skel_mechanicus_field",
    match: (ctx) => ctx.career.tree === "mechanicus",
    build: (ctx, v = 0) => pickVar([
      `${ctx.mechPlace}에서 손상된 기계령을 진정시키며 [${ctx.title}]의 기술 의례와 '${ctx.focus.name}'에 몰두했다.`,
      `현장 발전기와 병참 회로를 정비하며 [${ctx.title}]의 소임과 ${ctx.focusObj} 묵묵히 이어 갔다.`,
      `성유 향로와 진단 코지테이터를 챙겨 들고 ${ctx.mechPlace}의 일과에 집중했다.`
    ], v)
  },
  {
    id: "skel_krieg_front",
    match: (ctx) =>
      (ctx.state.homeWorldId === "krieg" || ctx.world.id === "krieg") &&
      !ctx.isChaos &&
      !ctx.isTranshuman &&
      ["militarum", "commissariat", "arbites"].includes(ctx.career.tree),
    build: (ctx, v = 0) =>
      ctx.world.id === "voidborn"
        ? pickVar([
            `${ctx.kriegPlace} 방독면을 점검하며 [${ctx.title}]의 강하 출격 대기를 이어 갔다.`,
            `함내 사격 훈련과 탄약 결속을 반복하며 [${ctx.title}]의 속죄 규율을 다졌다.`,
            `짧은 번호 점호 끝에 다음 전선 투하 명령을 기다리며 '${ctx.focus.name}'에 힘썼다.`
          ], v)
        : pickVar([
            `${ctx.kriegPlace} 방독면 너머로 적진을 응시하며 [${ctx.title}]의 속죄 복무를 이어 갔다.`,
            `습기와 재로 젖은 라스건 노리쇠를 닦으며 [${ctx.title}]의 포격 대비 훈련을 반복했다.`,
            `침묵 속에 배식과 경계를 교대하며 [${ctx.title}]의 소모전 교리와 '${ctx.focus.name}'에 매진했다.`
          ], v)
  },
  {
    id: "skel_inquisition",
    match: (ctx) => ctx.career.tree === "inquisition",
    build: (ctx, v = 0) => pickVar([
      `${ctx.place} 암호 통신문과 심문 조서를 대조하며 [${ctx.title}]의 첩보망을 조용히 넓혔다.`,
      `봉인된 금서 사본과 성계 밀고 기록을 재검토하며 [${ctx.title}]의 조사와 '${ctx.focus.name}'에 매진했다.`,
      `로제트의 권위 속에 잠행 요원들의 보고를 취합하며 ${ctx.place} 이단 징후를 추적했다.`
    ], v)
  },
  {
    id: "skel_rogue_trader",
    match: (ctx) => ctx.career.tree === "rogue_trader",
    build: (ctx, v = 0) => pickVar([
      `기함 함교의 성도 앞에서 [${ctx.title}]의 변경 교역 장부와 위험한 항로를 저울질했다.`,
      `미개척 성계의 광물 표본과 함선 수리비를 계산하며 [${ctx.title}]의 사업과 '${ctx.focus.name}'에 힘썼다.`,
      `무역 영장의 권위 아래 선장단과 상단 중개인들의 이해관계를 조율하며 ${ctx.focusObj} 이어 갔다.`
    ], v)
  },
  {
    id: "skel_navigator",
    match: (ctx) => ctx.career.tree === "navis_navigator",
    build: (ctx, v = 0) => pickVar([
      `함선 최상층 항법탑의 암흑 속에서 제3의 눈으로 아스트로노미칸의 등불을 가늠했다.`,
      `불안정한 워프 조류의 궤적을 항해 일지에 새기며 [${ctx.title}]의 감각과 '${ctx.focus.name}'에 집중했다.`,
      `가문 원로의 금기를 되새기며 어두운 성도의 여울을 읽고 ${ctx.focusObj} 이어 갔다.`
    ], v)
  },
  {
    id: "skel_navy",
    match: (ctx) => ctx.career.tree === "navy",
    build: (ctx, v = 0) => pickVar([
      `제국 전함의 장갑 함교에서 [${ctx.title}]의 포술 당직과 성간 순찰 임무를 수행했다.`,
      `보이드 방어막 출력과 어뢰 장전 절차를 점검하며 [${ctx.title}]의 규율과 '${ctx.focus.name}'에 힘썼다.`,
      `긴 항해 교대 근무 속에 함대 편대 신호와 성도 좌표를 확인하며 ${ctx.focusObj} 다듬었다.`
    ], v)
  },
  {
    id: "skel_psyker",
    match: (ctx) => ctx.career.tree === "psyker",
    build: (ctx, v = 0) => pickVar([
      `영혼 결속의 제동을 팽팽히 유지한 채 [${ctx.title}]의 워프 감응 훈련을 묵묵히 견뎠다.`,
      `두통을 부르는 성간 전보와 정밀 명상을 반복하며 [${ctx.title}]의 자제력과 '${ctx.focus.name}'에 집중했다.`,
      `감시관의 날 선 시선 속에서도 이성을 지켜 내며 ${ctx.focusObj} 조용히 수련했다.`
    ], v)
  },
  {
    id: "skel_sororitas",
    match: (ctx) => ctx.career.tree === "sororitas",
    build: (ctx, v = 0) => pickVar([
      `성소 예배당의 볼터 정비와 철야 기도 사이를 오가며 [${ctx.title}]의 서약을 되새겼다.`,
      `성가 합창과 전술 모의전을 거듭하며 [${ctx.title}]의 순결과 '${ctx.focus.name}'에 하루를 바쳤다.`,
      `수녀단 막사의 엄숙한 일과 속에서 신앙의 화염을 다지며 ${ctx.focusObj} 이어 갔다.`
    ], v)
  },
  {
    id: "skel_ecclesiarchy",
    match: (ctx) => ctx.career.tree === "ecclesiarchy",
    build: (ctx, v = 0) => pickVar([
      `${ctx.place} 성당의 설교단과 고해소를 지키며 [${ctx.title}]의 이름으로 순례자들을 인도했다.`,
      `황제 축일 예식과 헌금 장부를 정리하며 [${ctx.title}]의 소임과 '${ctx.focus.name}'에 힘썼다.`,
      `흔들리는 신도들의 의심을 교리로 어루만지며 ${ctx.focusObj} 묵묵히 이어 갔다.`
    ], v)
  },
  {
    id: "skel_commissariat",
    match: (ctx) => ctx.career.tree === "commissariat",
    build: (ctx, v = 0) => pickVar([
      `연대 막사와 참호선을 불시에 순찰하며 [${ctx.title}]의 서릿발 같은 군기를 다잡았다.`,
      `군법 위반 조서와 사기 보고서를 대조하며 [${ctx.title}]의 엄격한 임무와 '${ctx.focus.name}'에 매진했다.`,
      `장병들의 두려운 침묵 너머를 살피며 볼트 피스톨과 규율 교본을 손질하고 ${ctx.focusObj} 이어 갔다.`
    ], v)
  },
  {
    id: "skel_knight",
    match: (ctx) => ctx.career.tree === "imperial_knight",
    build: (ctx, v = 0) => pickVar([
      `성채 격납고에서 아다만티움 나이트 기체의 기계령과 교감하며 [${ctx.title}]의 명예를 지켰다.`,
      `선조 기사들의 문장과 전훈을 기리며 [${ctx.title}]의 서약과 '${ctx.focus.name}'에 몰두했다.`,
      `성체 정비를 맡은 사제단과 호흡을 맞추며 다음 출격과 ${ctx.focusObj} 대비했다.`
    ], v)
  },
  {
    id: "skel_militarum_warzone",
    match: (ctx) => ctx.career.tree === "militarum" && ctx.caps.isWarzone,
    build: (ctx, v = 0) => pickVar([
      `${ctx.world.name}의 포연 자욱한 방어선에서 [${ctx.title}]의 보초와 장비 점검을 이어 갔다.`,
      `끊이지 않는 원거리 포성 속에서 참호 보강과 [${ctx.title}]의 사격 훈련에 집중했다.`,
      `보급 지연과 피로를 버텨 내며 분대원들과 호흡을 맞추고 '${ctx.focus.name}'에 힘썼다.`
    ], v)
  },
  {
    id: "skel_militarum_garrison",
    match: (ctx) => ctx.career.tree === "militarum",
    build: (ctx, v = 0) => pickVar([
      `${ctx.place} 주둔지 연병장과 탄약고를 오가며 [${ctx.title}]의 실전 사격과 교대 근무를 치렀다.`,
      `보급 장비 점검과 야간 경계를 반복하며 [${ctx.title}]의 임무와 '${ctx.focus.name}'에 매진했다.`,
      `제식 구보와 전술 브리핑 속에 군기를 가다듬으며 ${ctx.focusObj} 꾸준히 이어 갔다.`
    ], v)
  },
  {
    id: "skel_arbites",
    match: (ctx) => ctx.career.tree === "arbites",
    build: (ctx, v = 0) => pickVar([
      `${ctx.place} 요새 법정과 상부 구역의 치안을 점검하며 [${ctx.title}]의 제국법 집행 기록을 검토했다.`,
      `반역 밀고 조서와 구역 통제령을 점검하며 [${ctx.title}]의 엄정한 임무와 '${ctx.focus.name}'에 힘썼다.`,
      `렉스 임페리알리스 판례를 대조하며 치안 순찰과 ${ctx.focusObj} 흔들림 없이 이어 갔다.`
    ], v)
  },
  {
    id: "skel_administratum",
    match: (ctx) => ctx.career.tree === "administratum",
    build: (ctx, v = 0) => pickVar([
      `끝없이 쌓인 양피지와 데이터슬레이트 더미 속에서 [${ctx.title}]의 십일조 정산을 처리했다.`,
      `먼지 낀 문서고와 서기실 사이를 오가며 [${ctx.title}]의 결재 업무와 '${ctx.focus.name}'에 매진했다.`,
      `수십 년 된 공문서의 인장을 대조하며 성실히 ${ctx.focusObj} 이어 갔다.`
    ], v)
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
    build: (ctx, v = 0) => pickVar([
      `${ctx.place} 성계 보고서와 군수 배분을 결재하며 [${ctx.title}]의 무거운 책무를 다했다.`,
      `원로 보좌진과 파벌 특사들의 보고를 저울질하며 [${ctx.title}]의 권위와 '${ctx.focus.name}'에 집중했다.`,
      `성역 전체의 십일조와 방위 균형을 조율하며 고독한 결단 속에 ${ctx.focusObj} 이어 갔다.`
    ], v)
  },
  {
    id: "skel_void_common",
    isFallback: true,
    match: (ctx) => ctx.world.id === "voidborn" || ctx.habitat === "void",
    build: (ctx, v = 0) => pickVar([
      `성간 함내의 낮은 엔진 진동 속에서 [${ctx.title}]의 교대 당직과 ${ctx.focusObj} 이어 갔다.`,
      `순환 공기 배관과 강철 격벽을 점검하며 [${ctx.title}]의 일과와 '${ctx.focus.name}'에 힘썼다.`,
      `창밖의 어두운 성간 공간을 마주하며 [${ctx.title}]의 자리를 묵묵히 지켰다.`
    ], v)
  },
  {
    id: "skel_civil_fallback",
    isFallback: true,
    match: (ctx) => ctx.career.id !== "child" && !ctx.isChaos && !ctx.isTranshuman,
    build: (ctx, v = 0) => pickVar([
      `${ctx.place} [${ctx.title}]로서 맡은 바 일과를 묵묵히 치르며 '${ctx.focus.name}'에 힘썼다.`,
      `${ctx.world.name}의 분주한 교대 시간 속에서 [${ctx.title}]의 역할과 ${ctx.focusObj} 이어 갔다.`,
      `특별한 이변 없이 일상의 규율을 지키며 [${ctx.title}]의 경험과 '${ctx.focus.name}'에 매진했다.`
    ], v)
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
  const recentLogs = Array.isArray(state && state.logs) ? state.logs : [];
  const lastTwo = recentLogs.slice(0, 2).map((l) => (l && typeof l.text === "string" ? l.text : ""));
  const lastThree = recentLogs.slice(0, 3).map((l) => (l && typeof l.text === "string" ? l.text : ""));
  const seed = Math.abs((state.year || 0) + (state.age || 0) + recentLogs.length);
  const pickCooled = (variants) => {
    if (!Array.isArray(variants) || variants.length === 0) return null;
    if (variants.some((v) => lastTwo.some((t) => t.includes(v)))) return null;
    for (let i = 0; i < variants.length; i++) {
      const cand = variants[(seed + i) % variants.length];
      if (!lastThree.some((t) => t.includes(cand))) return cand;
    }
    return null;
  };

  // 1순위: 활성 멀티-스텝 아크 여운
  const activeArcs = Array.isArray(state.activeArcs) ? state.activeArcs : [];
  if (activeArcs.length > 0 && activeArcs[0] && activeArcs[0].title) {
    const arc = activeArcs[0];
    const picked = pickCooled([
      `그 사이에도 [${arc.title}] 국면의 다음 첩보와 징후를 놓치지 않고 주시했다.`,
      `물밑에서 움직이는 [${arc.title}] 사안의 파장을 가늠하며 다음 수를 준비했다.`,
      `일과 틈틈이 [${arc.title}] 관련 보고서를 다시 꺼내어 빈틈이 없는지 점검했다.`
    ]);
    if (picked) return picked;
  }

  // 2순위: 030.M42+ 포스트-캐논 활성 은하 위기 긴장 (직전 스냅샷 override 지원)
  const effectiveEpoch =
    deps && Object.prototype.hasOwnProperty.call(deps, "activeEpochOverride")
      ? deps.activeEpochOverride
      : state.activeEpoch;
  if (effectiveEpoch && effectiveEpoch.name) {
    const ep = effectiveEpoch.name;
    const picked = ctx.isChaos
      ? pickCooled([
          `은하를 뒤흔드는 '${ep}'의 혼란 틈에서 워밴드의 다음 도약을 엿보았다.`,
          `'${ep}'${josa(ep, "이/가")} 불러온 방비 공백을 타고 성역 너머의 약탈 기회를 저울질했다.`,
          `불길한 '${ep}'의 징조가 짙어질수록 워프의 계시에 한층 더 귀를 기울였다.`
        ])
      : pickCooled([
          `성역을 뒤흔드는 '${ep}' 위기 여파로 행성 방비와 동원령이 한층 팽팽해졌다.`,
          `멀리서 들려오는 '${ep}' 소식에 맞춰 보급과 비상 경계 태세를 점검했다.`,
          `'${ep}'의 그늘이 짙어지며 주변 지휘관들과 병사들의 눈빛도 날로 무거워졌다.`
        ]);
    if (picked) return picked;
  }

  // 3순위: 원거리 인연 NPC 안부 서신 (활성 태그 · 필멸자 수명 만료 전만 허용)
  const actors = state.actors && typeof state.actors === "object" ? state.actors : null;
  if (actors) {
    const curAge = Number.isFinite(state.age) ? state.age : 0;
    const distantKey = Object.keys(actors).find((k) => {
      const a = actors[k];
      if (!a || a.status !== "distant" || typeof a.name !== "string" || !a.name.trim()) return false;
      if (a.worldId === state.worldId) return false;
      if (!ctx.tagSet.has(k)) return false;
      const metAge = Number.isFinite(a.metAge) ? a.metAge : curAge;
      const elapsed = curAge - metAge;
      if (k === "bond_family" && elapsed >= 65) return false;
      if (k === "bond_heir" && elapsed >= 85) return false;
      if (
        !ctx.isTranshuman &&
        ["bond_childhood_friend", "bond_comrade", "bond_guard_comrade", "bond_mentor", "bond_rival"].includes(k) &&
        elapsed >= 75
      ) {
        return false;
      }
      return true;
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
      const isModestCivilian = ctx.socialTier === "underclass" || ctx.socialTier === "common";
      let picked = null;
      if (distantKey === "bond_rival") {
        picked = pickCooled([
          `${wName} 방면에서 여전히 암약 중인 ${actLabel}의 흉흉한 소문이 성간 통신망을 타고 들려왔다.`,
          `${wName}에 자리 잡은 ${actLabel}의 거취가 첩보 보고 한구석에 다시 오르내렸다.`,
          `먼 성계의 바람을 타고 ${actLabel}${josa(actLabel, "이/가")} 다음 수를 준비 중이라는 풍문이 닿았다.`
        ]);
      } else if (ctx.isChaos) {
        picked = pickCooled([
          `${wName} 방면에서 암약 중인 ${actLabel}의 불길한 암호 전언이 워프 너머로 스며들었다.`,
          `${wName}에 머무는 ${actLabel}${josa(actLabel, "이/가")} 피의 맹세를 잊지 않았다는 징표를 보내왔다.`,
          `성간 균열을 넘어 ${actLabel}의 다음 거사에 관한 짧은 전갈이 당도했다.`
        ]);
      } else if (isSecretTranshuman) {
        picked = pickCooled([
          `${wName}에 배치된 ${actLabel}의 기밀 암호 전문 한 줄이 보안 회선을 통해 닿았다.`,
          `검열을 거친 ${wName} 발신 통신에서 ${actLabel}의 무사 보고가 간결히 확인되었다.`,
          `${actLabel}${josa(actLabel, "이/가")} 남긴 침묵의 인장이 정기 보고 문서 끝에 조용히 찍혀 있었다.`
        ]);
      } else if (state.homeWorldId === "krieg") {
        picked = pickCooled([
          `${wName} 방면에서 복무 중인 ${actLabel}의 짧은 전황 보고가 통신망에 닿았다.`,
          `${wName} 전선의 ${actLabel}${josa(actLabel, "이/가")} 아직 대열을 지키고 있다는 명부 기록을 보았다.`,
          `보급 수송선을 통해 ${actLabel}의 군번과 무사 표식이 간략히 전해졌다.`
        ]);
      } else if (isModestCivilian) {
        picked = pickCooled([
          `${wName}에 남은 ${actLabel}에게서 상선 우편낭에 실려 온 안부 서신이 닿았다.`,
          `먼 ${wName}에서 화물 수송선을 타고 온 ${actLabel}의 낡은 편지가 수중에 도착했다.`,
          `정기 성간 우편물 속에서 ${actLabel}의 익숙한 필체를 확인하며 잠시 숨을 골랐다.`
        ]);
      } else {
        picked = pickCooled([
          `${wName}에 남은 ${actLabel}에게서 아스트로패스 인편으로 안부 서신이 닿았다.`,
          `먼 ${wName}에서 ${actLabel}${josa(actLabel, "이/가")} 보낸 짧은 편지와 성유물 부적이 수중에 도착했다.`,
          `정기 성간 우편물 속에서 ${actLabel}의 익숙한 필체를 확인하며 잠시 숨을 골랐다.`
        ]);
      }
      if (picked) return picked;
    }
  }

  // 4순위: 현재 행성의 과거 업적 원장
  const ledger = state.worldLedger && typeof state.worldLedger === "object" ? state.worldLedger[state.worldId] : null;
  if (Array.isArray(ledger) && ledger.length > 0 && ledger[0] && ledger[0].summary) {
    const deed = ledger[0].summary.replace(/[.!?]+$/, "");
    const picked = ledger[0].kind === "epoch"
      ? pickCooled([
          `이 행성에서 견뎌 낸 격동의 기억(${deed})이 여전히 세월의 흔적으로 남았다.`,
          `과거 ${deed} 시절의 상흔이 도시와 성채 곳곳에 아직 옅게 배어 있었다.`,
          `지나간 ${deed} 기록이 여전히 지역 연대기와 구전 속에 회자되었다.`
        ])
      : pickCooled([
          `이 행성에 남긴 과거 행적(${deed})이 여전히 사람들의 입에 오르내렸다.`,
          `옛날 이곳에서 치른 일(${deed}) 덕분에 낯선 시선 속에서도 묵직한 무게감이 따랐다.`,
          `지나간 ${deed}의 여운이 현장의 태도와 보고 문구 사이로 잔잔히 묻어났다.`
        ]);
    if (picked) return picked;
  }

  // 5순위: 중상 회복 여운
  if ((state.wounds ?? 100) <= 35) {
    const picked = pickCooled([
      "아직 아물지 않은 깊은 전상을 달래며 다음 시련을 버틸 기력을 모았다.",
      "숨을 고를 때마다 쑤시는 상처를 견디며 붕대와 진통 연고에 의지했다.",
      "쇠약해진 몸을 무리시키지 않으려 호흡을 가다듬으며 하루하루를 버텼다."
    ]);
    if (picked) return picked;
  }

  // 6순위: 확립된 도덕 성향
  const alignInfo = getAlignmentInfo(state);
  if (alignInfo.tier >= 2 && alignInfo.dominant !== "neutral") {
    let picked = null;
    if (alignInfo.dominant === "humane" && !ctx.isChaos) {
      picked = pickCooled([
        "냉혹한 제국 속에서도 작은 자비를 거두지 않는 태도가 주변에 잔잔한 신뢰를 남겼다.",
        "약자의 사정을 살피는 묵묵한 처신이 거친 현장 사람들 사이에 드문 온기를 전했다.",
        "효율만 좇지 않는 인내와 배려가 훗날 뜻밖의 조력을 부르는 바탕이 되었다."
      ]);
    } else if (alignInfo.dominant === "dogmatic" && !ctx.isChaos) {
      picked = pickCooled([
        "한 치의 타협 없는 교조적 원칙이 부하와 동료들 사이에 서늘한 기강을 세웠다.",
        "황제의 율법 앞에 예외를 두지 않는 단호함이 주변의 흐트러진 시선을 붙잡았다.",
        "흔들리지 않는 신념과 엄격한 의례 준수가 현장의 기준선으로 자리 잡았다."
      ]);
    } else if (alignInfo.dominant === "ruthless") {
      picked = pickCooled([
        "냉철하게 이해득실을 재는 눈빛 앞에서 어설픈 청탁들은 미리 물러섰다.",
        "감정보다 손익과 통제를 앞세우는 수완에 주변의 경계심이 한층 짙어졌다.",
        "피도 눈물도 없는 결단력으로 난제를 정리한다는 평판이 조용히 퍼져 나갔다."
      ]);
    }
    if (picked) return picked;
  }

  if (state.activeCampaign && state.activeCampaign.title) {
    const campPicked = pickCooled([
      `${state.activeCampaign.title} 전역의 포성과 진흙 냄새가 여전히 군화와 서류철에 깊게 배어 있었다.`,
      `정박 중인 ${state.activeCampaign.title} 제${state.activeCampaign.act || 1}막의 긴장이 숨 쉴 틈 없는 일과를 압박했다.`
    ]);
    if (campPicked) return campPicked;
  }

  if (state.reckoning && typeof state.reckoning === "object") {
    const highAxis =
      (state.reckoning.scrutiny || 0) >= 40 ? "이단심문소의 서늘한 감시" :
      (state.reckoning.debt || 0) >= 40 ? "불어난 길드 채무의 압박" :
      (state.reckoning.rivals || 0) >= 40 ? "등 뒤를 노리는 정적들의 시선" :
      (state.reckoning.temptation || 0) >= 40 ? "귓가를 스치는 금기의 유혹" : "";
    if (highAxis) {
      const rkPicked = pickCooled([
        `겉으로는 평온한 날들이었으나 ${highAxis}${josa(highAxis, "이/가")} 조용히 목덜미를 조여 오고 있었다.`,
        `누구에게도 털어놓지 못한 ${highAxis}의 무게가 하루를 무겁게 짓눌렀다.`
      ]);
      if (rkPicked) return rkPicked;
    }
  }

  if (Array.isArray(state.tags) && state.tags.some((t) => typeof t === "string" && t.startsWith("scar_"))) {
    const scarPicked = pickCooled([
      "의술로도 지워지지 않는 옛 상흔이 날씨가 흐릴 때마다 묵직하게 존재를 알렸다.",
      "세월이 흘러도 아물지 않는 영구 상흔이 지나온 대가를 조용히 증언했다."
    ]);
    if (scarPicked) return scarPicked;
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

function countChronicleTexts(state) {
  const counts = new Map();
  const recentLogs = Array.isArray(state && state.logs) ? state.logs : [];
  for (let i = 0; i < recentLogs.length; i++) {
    const l = recentLogs[i];
    if (
      l &&
      (l.kind === "chronicle" || l.kind === "chronicle-grim" || (l.kind === "normal" && l.badge === "세월의 기록")) &&
      typeof l.text === "string"
    ) {
      counts.set(l.text, (counts.get(l.text) || 0) + 1);
    }
  }
  return counts;
}

export function synthesizeContextualChronicle(state, deps = {}) {
  const ctx = buildSynthContext(state, deps);
  const matching = PROSE_SKELETONS.filter((sk) => sk.match(ctx));
  const specific = matching.filter((sk) => !sk.isFallback);
  const pool = specific.length > 0 ? specific : matching;
  const effectivePool = pool.length > 0 ? pool : [PROSE_SKELETONS[PROSE_SKELETONS.length - 1]];
  const seenCounts = countChronicleTexts(state);
  const s2 = buildResonanceSentence(state, ctx, deps);
  const seed = Math.abs((state.year || 0) * 7 + (state.age || 0) * 3 + (Array.isArray(state.logs) ? state.logs.length : 0));

  const candidates = [];
  for (let pi = 0; pi < effectivePool.length; pi++) {
    const sk = effectivePool[(seed + pi) % effectivePool.length];
    for (let vi = 0; vi < 3; vi++) {
      const v = (seed + vi) % 3;
      const s1 = sk.build(ctx, v);
      if (s2) {
        const withRes = combineTwoSentences(s1, s2, 215);
        candidates.push({ skeletonId: sk.id, text: withRes, count: seenCounts.get(withRes) || 0 });
      }
      candidates.push({ skeletonId: sk.id, text: s1, count: seenCounts.get(s1) || 0 });
    }
  }

  const fresh = candidates.find((c) => c.count === 0);
  const once = fresh ? null : candidates.find((c) => c.count === 1);
  const chosen = fresh || once || candidates[0];
  return {
    text: chosen.text,
    skeletonId: chosen.skeletonId,
    exhausted: !fresh && !once,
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
  const seenCounts = countChronicleTexts(state);
  const pickLeastUsed = (variants) => {
    let best = variants[vIdx % variants.length];
    let bestCnt = seenCounts.get(best) || 0;
    for (let i = 0; i < variants.length; i++) {
      const cand = variants[(vIdx + i) % variants.length];
      const cnt = seenCounts.get(cand) || 0;
      if (cnt < bestCnt) {
        best = cand;
        bestCnt = cnt;
      }
    }
    return best;
  };

  let scene = "";
  if (isChaos) {
    const variants = [
      `${spanPrefix}${ctx.chaosPlace}의 암흑 속에서 [${ctx.chaosRole}]의 세력을 다지며 '${ctx.chaosFocus}'에 몰두했다.`,
      `${spanPrefix}워프의 속삭임을 가다듬으며 [${ctx.chaosRole}]의 영향력을 키우고 ${ctx.chaosFocusObj} 추구했다.`,
      `${spanPrefix}그림자 속 음모와 약탈을 이어 가며 [${ctx.chaosRole}]의 입지를 넓히고 '${ctx.chaosFocus}'에 집중했다.`
    ];
    scene = pickLeastUsed(variants);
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
      return pickLeastUsed(variants);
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
      return pickLeastUsed(variants);
    }
    const variants = [
      `${spanPrefix}${world.id === "voidborn" ? "성간 함내 구획" : world.name}에서 성년 편입을 앞두고 '${fName}'에 힘썼다.`,
      `${spanPrefix}성인의 문턱을 넘기 위한 준비와 ${focusObj} 묵묵히 이어 갔다.`,
      `${spanPrefix}다가올 직무 배치를 기다리며 몸과 마음을 단련하고 '${fName}'에 매진했다.`
    ];
    return pickLeastUsed(variants);
  }

  if (ctx.tags.includes("dreadnought")) {
    const variants = [
      `${spanPrefix}챕터 성소의 동면과 출정을 반복하며 [${title}]의 임무를 이어 갔다.`,
      `${spanPrefix}석관의 냉기 속에서 고대의 기억을 되새기며 [${title}]의 경계를 지켰다.`,
      `${spanPrefix}챕터 테크마린의 축성을 받으며 [${title}]의 다음 출정을 대비했다.`
    ];
    scene = pickLeastUsed(variants);
  } else if (ctx.tags.includes("astartes") || ctx.tags.includes("grey_knight")) {
    const marinePlace = world.id === "voidborn" ? "성간 항로와 변방 성역" : `${world.name} 성역`;
    const variants = [
      `${spanPrefix}${marinePlace}을 오가며 [${title}]의 전투 교리와 '${fName}'에 매진했다.`,
      `${spanPrefix}무구 정비와 전술 훈련을 거듭하며 [${title}]의 임무와 ${focusObj} 이어 갔다.`,
      `${spanPrefix}끝없는 순찰과 경계 임무 속에서 [${title}]의 규율과 '${fName}'에 집중했다.`
    ];
    scene = pickLeastUsed(variants);
  } else if (ctx.tags.includes("custodes")) {
    if (world.id === "terra") {
      const variants = [
        `${spanPrefix}황금 옥좌의 경계와 [${title}]의 소임을 묵묵히 이어 가며 '${ctx.custFocus}'에 힘썼다.`,
        `${spanPrefix}황궁의 회랑을 순찰하며 [${title}]의 무예와 ${ctx.custFocusObj} 이어 갔다.`,
        `${spanPrefix}불침번의 침묵 속에서 [${title}]의 사명을 다지며 '${ctx.custFocus}'에 매진했다.`
      ];
      scene = pickLeastUsed(variants);
    } else {
      const variants = [
        `${spanPrefix}${ctx.expPlace}의 실드 호스트 원정에서 [${title}]의 경계와 '${ctx.custFocus}'에 힘썼다.`,
        `${spanPrefix}${ctx.expPlace} 성역을 감시하며 [${title}]의 임무와 ${ctx.custFocusObj} 이어 갔다.`,
        `${spanPrefix}황제의 특명을 품은 채 ${ctx.expPlace}에서 [${title}]의 소임과 '${ctx.custFocus}'에 매진했다.`
      ];
      scene = pickLeastUsed(variants);
    }
  } else if (ctx.tags.includes("living_saint")) {
    const saintFocus = focus.id === "forbidden" ? "신앙의 성광 수호" : fName;
    const variants = [
      `${spanPrefix}제국의 어두운 전선들을 순례하며 [${title}]의 기적과 기도를 이어 갔다.`,
      `${spanPrefix}황제의 성광을 품은 채 [${title}]의 발걸음으로 절망한 성역을 보듬었다.`,
      `${spanPrefix}끝없는 전선 순례 속에서 [${title}]의 소명과 '${saintFocus}'에 헌신했다.`
    ];
    scene = pickLeastUsed(variants);
  } else if (career.tree === "officio_assassinorum") {
    const variants = [
      `${spanPrefix}비밀 사원의 정지장 동면과 작전 대기를 오가며 [${title}]의 훈령을 따랐다.`,
      `${spanPrefix}기록에 남지 않는 암살청 훈련 속에서 [${title}]의 기량과 ${focusObj} 갈고닦았다.`,
      `${spanPrefix}다음 표적 지령이 내려올 때까지 그림자 속에서 [${title}]의 임무와 '${fName}'에 집중했다.`
    ];
    scene = pickLeastUsed(variants);
  } else if (career.tree === "mechanicus") {
    const variants = [
      `${spanPrefix}${ctx.mechPlace}에서 기계령 의례와 [${title}]의 연산, '${fName}'에 매진했다.`,
      `${spanPrefix}데이터 사원과 작업장을 오가며 [${title}]의 소임과 ${focusObj} 묵묵히 이어 갔다.`,
      `${spanPrefix}옴니시아의 규율 아래 [${title}]의 연구를 지속하며 '${fName}'에 집중했다.`
    ];
    scene = pickLeastUsed(variants);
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
    scene = pickLeastUsed(variants);
  } else if (world.id === "voidborn") {
    const variants = [
      `${spanPrefix}성간 항로 위의 강철 격벽 아래서 [${title}]의 직무와 ${focusObj} 이어 갔다.`,
      `${spanPrefix}함내 순환 공기와 엔진 진동 속에서 [${title}]의 당직과 '${fName}'에 힘썼다.`,
      `${spanPrefix}공허의 어둠을 항해하며 [${title}]의 임무를 수행하고 ${focusObj} 이어 갔다.`
    ];
    scene = pickLeastUsed(variants);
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
    scene = pickLeastUsed(variants);
  }

  const s2 = buildResonanceSentence(state, ctx, deps);
  return combineTwoSentences(scene, s2, 215);
}
