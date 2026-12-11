// 명예 생애 마감 · 생애 1회성 위기 3종(오염 임계/황혼 병상/청년 치명상) · 상태 요약 모듈 (endings.js 2분할)
import {
  FOCUSES,
  computeHabitat,
  computeLifeRealm,
  formatImperialDate,
  getAlignmentInfo,
  josa,
  resolveFactionEndingKey
} from "./formatters.js";

export function createCrisisEndingsModule(deps) {
  const {
    getWorld,
    getCareer,
    describeReq,
    getCareerDisplayTitle,
    computeLifeExpectancy,
    getContextualOptions
  } = deps;

  function canRetireHonorably(state) {
    if (!state || !state.alive || state.careerId === "child") {
      return { ok: false, reason: "성년 직무 편입 후 100세 이상, 최고위 계급 55세 이상, 또는 기대수명 85% 도달 시 생애를 명예롭게 마감할 수 있다." };
    }
    const career = getCareer(state.careerId);
    const lifeExp = computeLifeExpectancy(state);
    const isCentenarian = state.age >= 100;
    const isApexVeteran = career.tier >= 6 && state.age >= 55;
    const isElderTwilight = state.age >= 65 && state.age >= Math.floor(lifeExp * 0.85);
    if (!isCentenarian && !isApexVeteran && !isElderTwilight) {
      return { ok: false, reason: "아직 생애를 마감할 고령이나 최고위 정점에 이르지 않았다." };
    }

    const isRift = Boolean(state.globalFlags && state.globalFlags.greatRiftOpened);
    const warpAbyss = isRift ? "대균열 심연" : "공포의 눈 심연";
    const factionKey = resolveFactionEndingKey(state, career);
    switch (factionKey) {
      case "daemon_prince":
        return {
          ok: true,
          name: "위대한 게임 영구 승천 (생애 마감)",
          desc: "필멸의 은하를 뒤로하고 워프 심연의 영원한 전장으로 물러나 영혼의 전당에 기록을 남긴다.",
          btnLabel: "최후의 결단 열기"
        };
      case "chaos_heretic":
        return {
          ok: true,
          name: isRift ? "대균열 최후 약탈 원정 (생애 마감)" : "공포의 눈 최후 약탈 원정 (생애 마감)",
          desc: `남은 워밴드를 이끌고 ${warpAbyss}으로 마지막 항해에 나서 배교의 연대기를 완결한다.`,
          btnLabel: "최후의 결단 열기"
        };
      case "living_saint":
        return {
          ok: true,
          name: "황금 성광으로의 승화 (생애 마감)",
          desc: "필멸의 은하에 기적의 빛을 남기고 황금 옥좌의 부름에 응해 성광 속으로 영원히 승화한다.",
          btnLabel: "최후의 결단 열기"
        };
      case "custodes":
        return {
          ok: true,
          name: "황제의 눈 은퇴 의식 (생애 마감)",
          desc: "황금 갑주를 무기고에 반납하고 제국 변방의 은밀한 감시자로 물러나 생애를 명예롭게 갈무리한다.",
          btnLabel: "최후의 결단 열기"
        };
      case "dreadnought":
        return {
          ok: true,
          name: "강철 석관의 영원한 안식 (생애 마감)",
          desc: "수세기의 봉사를 마치고 챕터 영웅의 전당에서 영구 동면에 들어 생애를 명예롭게 마감한다.",
          btnLabel: "최후의 결단 열기"
        };
      case "grey_knight":
      case "astartes":
        return {
          ok: true,
          name: "최후의 영광스러운 성전 출정 (생애 마감)",
          desc: "노쇠한 육신으로 제국 최전선에 마지막 돌격을 감행해 영혼의 전당에 불멸의 이름을 새긴다.",
          btnLabel: "최후의 결단 열기"
        };
      case "imperial_knight":
        return {
          ok: true,
          name: "스론 메카니쿰 영원한 안치 (생애 마감)",
          desc: "후계자에게 기사 갑주와 가문의 맹세를 물려주고 선조들의 기억 속으로 명예롭게 합일한다.",
          btnLabel: "최후의 결단 열기"
        };
      case "officio_assassinorum":
        return {
          ok: true,
          name: "테라 비밀 신전 영구 동면 (생애 마감)",
          desc: "모든 표적 장부를 봉인하고 이름 없는 정지장 관 속으로 들어가 영원한 침묵의 휴식에 든다.",
          btnLabel: "최후의 결단 열기"
        };
      case "navis_navigator":
        return {
          ok: true,
          name: "항법사 성소 최후의 성도 봉헌 (생애 마감)",
          desc: "일생 동안 측량한 워프 항로와 성도를 가문 대서고에 남기고 가문 성소의 깊은 침묵 속으로 물러난다.",
          btnLabel: "최후의 결단 열기"
        };
      case "mechanicus":
        return {
          ok: true,
          name: "대서고 데이터 합일 승화 (생애 마감)",
          desc: "축적한 지식과 기억을 기계교 성소 코지테이터에 영구 이관하고 옴니시아의 품으로 든다.",
          btnLabel: "최후의 결단 열기"
        };
      default:
        return {
          ok: true,
          name: "명예로운 퇴임과 생애 갈무리 (생애 마감)",
          desc: "후계자에게 직책과 유산을 물려주고 황제의 품으로 평온히 물러나 영혼의 전당에 기록을 남긴다.",
          btnLabel: "최후의 결단 열기"
        };
    }
  }

  function createHonorableEndingEvent(state) {
    const career = getCareer(state.careerId);
    const titleStr = getCareerDisplayTitle(state, career);
    const world = getWorld(state.worldId);
    const isRift = Boolean(state.globalFlags && state.globalFlags.greatRiftOpened);
    const warpAbyss = isRift ? "대균열 심연" : "공포의 눈 심연";
    const warpStorm = isRift ? "대균열의 가장 깊은 폭풍 속" : "공포의 눈 가장 깊은 폭풍 속";
    const factionKey = resolveFactionEndingKey(state, career);
    let title = "생애의 갈무리 — 명예로운 퇴임의 시간";
    let text = `어느덧 ${state.age}세에 이른 [${titleStr}]${josa(titleStr, "으로/로")}서 수십 년에 걸친 제국의 풍파를 버텨 냈다. 지금 직책을 내려놓고 후대에 기록을 남길 것인지, 아니면 끝까지 현역으로 싸울 것인지 스스로 결정할 때다.`;
    let retireLabel = "후계자에게 직책을 물려주고 명예롭게 생애를 마감한다 (영혼의 전당 등재)";
    let retireText = `긴 세월의 소임을 마친 [${titleStr}]${josa(titleStr, "은/는")} 모든 인장과 기록을 정돈한 뒤 조용히 눈을 감았다. 그대의 생애는 제국 영혼의 전당에 영구히 등재되었다.`;
    let retireCause = `향년 ${state.age}세, ${world.name}에서 긴 소임을 완수하고 명예로운 퇴임 끝에 황제의 품으로 영면`;

    switch (factionKey) {
      case "daemon_prince":
        title = "생애의 갈무리 — 위대한 게임으로의 영구 승천";
        text = `${state.age}세의 세월 동안 필멸의 은하를 짓밟아 온 불멸의 데몬 프린스 앞에 워프 심연의 거대한 균열이 열렸다. 물질 우주에서의 연대기를 여기서 갈무리하고 암흑 신들의 위대한 게임으로 영구히 승천할 수 있다.`;
        retireLabel = "물질 우주를 뒤로하고 워프 심연의 위대한 게임으로 영구 승천한다 (영혼의 전당 등재)";
        retireText = "현실의 막 너머로 걸어 들어간 그대의 이름은 오르도 말레우스 금서고에 영원한 재앙으로 각인되었다.";
        retireCause = `향년 ${state.age}세, 물질 우주의 연대기를 마치고 워프 심연의 위대한 게임으로 영구 승천`;
        break;
      case "chaos_heretic":
        title = isRift ? "생애의 갈무리 — 대균열 최후 원정" : "생애의 갈무리 — 공포의 눈 최후 원정";
        text = `${state.age}세에 이른 배교자 [${titleStr}]${josa(titleStr, "은/는")} 이미 은하에 지워지지 않을 피의 흔적을 남겼다. 워밴드의 기함을 몰아 ${warpStorm}으로 최후의 약탈 원정을 떠나 연대기를 마감할 수 있다.`;
        retireLabel = `${warpAbyss}으로 최후의 약탈 원정을 떠난다 (영혼의 전당 등재)`;
        retireText = "붉은 워프의 폭풍 속으로 사라진 그대의 기함은 훗날 제국 함대의 공포스러운 전설로만 전해졌다.";
        retireCause = `향년 ${state.age}세, ${warpAbyss}으로 최후의 배신자 원정을 떠나 행방불명`;
        break;
      case "living_saint": {
        const saintLight = (state.tags || []).includes("imperial_nihilus")
          ? "암흑을 가르는 황제의 황금빛 성광이"
          : "아스트로노미칸의 따스한 빛기둥이";
        title = "생애의 갈무리 — 황금 성광으로의 승화";
        text = `${state.age}세의 세월 동안 어둠 속 전장을 밝혀 온 [${titleStr}] 위로 ${saintLight} 내려앉았다. 지금 이 순간 필멸의 형상을 내려놓고 황제의 곁으로 돌아가, 언젠가 인류가 가장 절망할 때 다시 강림할 약속으로 남을 수 있다.`;
        retireLabel = "찬란한 황금 성광 속으로 승화해 황제의 곁으로 돌아간다 (영혼의 전당 등재)";
        retireText = "황금빛 깃털과 향기만 남긴 채 그대의 형상이 빛 속으로 녹아들었다. 모든 성당의 종이 저절로 울려 퍼졌다.";
        retireCause = `향년 ${state.age}세, ${world.name} 전선 위에 황금 성광을 남기고 황제의 곁으로 영구 승화`;
        break;
      }
      case "custodes":
        title = "생애의 갈무리 — 황제의 눈으로 물러나다";
        text = `${state.age}세에 이른 쿠스토데스로서 반사 속도가 단 0.01초 무뎌졌음을 스스로 깨달았다. 만 명의 수호자 전통에 따라 황금 갑주와 가디언 스피어를 무기고에 반납하고, 제국 변방의 위협을 감시하는 '황제의 눈'으로 은퇴할 수 있다.`;
        retireLabel = "황금 갑주를 반납하고 '황제의 눈'으로 명예 은퇴한다 (영혼의 전당 등재)";
        retireText = "황궁 영원의 회랑에 그대의 수백 개 진명이 새겨졌고, 그대는 검은 망토를 걸친 채 황금 옥좌의 그림자 너머로 조용히 떠났다.";
        retireCause = `향년 ${state.age}세, 쿠스토데스 전통에 따라 황금 갑주를 반납하고 황제의 눈으로 명예 은퇴`;
        break;
      case "dreadnought":
        title = "생애의 갈무리 — 강철 석관의 영원한 안식";
        text = "수세기를 싸워 온 고대 드레드노트의 동력로가 고요히 숨을 고른다. 테크마린과 채플린이 지켜보는 가운데 챕터 영웅의 전당으로 돌아가 영원한 안식에 들 수 있다.";
        retireLabel = "챕터 성소의 제단에서 영원한 안식에 든다 (영혼의 전당 등재)";
        retireText = "성유와 향불 속에서 고대인의 사르코파구스가 영원히 잠들었다. 챕터의 모든 형제들이 무릎을 꿇고 경례를 올렸다.";
        retireCause = `향년 ${state.age}세, 챕터 영웅의 전당에서 강철 석관의 영원한 안식에 듦`;
        break;
      case "grey_knight":
      case "astartes":
        title = "생애의 갈무리 — 최후의 영광스러운 성전";
        text = `${state.age}세의 장구한 세월 동안 수백 개의 전장을 누빈 [${titleStr}] 앞에 마지막 결전의 부름이 울린다. 후배 형제들에게 챕터의 미래를 맡기고 가장 치열한 전선으로 최후의 출정에 나설 수 있다.`;
        retireLabel = "형제들에게 유산을 맡기고 최후의 영광스러운 성전에 출정한다 (영혼의 전당 등재)";
        retireText = "황제의 이름을 외치며 적진 한가운데로 돌격한 그대의 마지막 전투는 수천 년 동안 챕터의 서사시로 노래되었다.";
        retireCause = `향년 ${state.age}세, 최전선 최후의 성전에서 수많은 적을 쓰러뜨리고 영광스럽게 순직`;
        break;
      case "imperial_knight": {
        const isSquire = state.careerId === "knight_squire";
        title = isSquire ? "생애의 갈무리 — 기사 가문 충성의 종자 서약" : "생애의 갈무리 — 스론 메카니쿰의 선조가 되다";
        text = isSquire
          ? `${state.age}세에 이른 [${titleStr}]가 가문의 아미저 헬름 메카니쿰을 반납하고 후배 기사들을 위해 명예롭게 물러날 시간이다.`
          : `${state.age}세에 이른 [${titleStr}]의 기사 갑주가 사크리스탄 성소로 돌아왔다. 젊은 후계자에게 고삐를 넘겨주고 스론 메카니쿰 속 선조들의 메아리로 영원히 자리 잡을 시간이다.`;
        retireLabel = isSquire
          ? "아미저 조종석을 물려주고 가문 성소에서 안식한다 (영혼의 전당 등재)"
          : "후계자에게 기사 갑주를 물려주고 선조들의 기억 속으로 안식한다 (영혼의 전당 등재)";
        retireText = isSquire
          ? "사크리스탄의 종소리 속에 가문의 충실한 종자로 기록되어 평화로운 안식에 들었다."
          : "사크리스탄의 축성 종소리 속에 그대의 인장이 기사 갑주의 제단에 봉안되었고, 다음 세대 조종사의 정신 속에 그대의 지혜가 깃들었다.";
        retireCause = isSquire
          ? `향년 ${state.age}세, 아미저 조종석을 반납하고 기사 가문 성소에서 황제의 품으로 영면`
          : `향년 ${state.age}세, 기사 가문 성소에 갑주를 봉납하고 스론 메카니쿰의 선조로 영면`;
        break;
      }
      case "officio_assassinorum":
        title = "생애의 갈무리 — 이름 없는 정지장 관의 침묵";
        text = `${state.age}세의 세월 동안 제국의 적들을 그림자 속에서 지워 온 [${titleStr}]의 임무 장부가 마지막 줄에 다다랐다. 테라 비밀 신전의 영구 정지장 관에 몸을 눕혀 영원한 침묵으로 생애를 닫을 수 있다.`;
        retireLabel = "표적 장부를 봉인하고 테라 비밀 신전의 영구 정지장 관에 든다 (영혼의 전당 등재)";
        retireText = "차가운 정지장 뚜껑이 닫히며 어떤 공식 기록에도 남지 않은 위대한 암살자의 연대기가 완결되었다.";
        retireCause = `향년 ${state.age}세, 오피시오 아사시노룸 비밀 신전의 영구 정지장 관에 안치되어 생애 마감`;
        break;
      case "navis_navigator": {
        const inNihilus = (state.tags || []).includes("imperial_nihilus");
        title = "생애의 갈무리 — 최후의 워프 성도 봉헌";
        text = inNihilus
          ? `${state.age}세의 세월 동안 아스트로노미칸의 빛조차 닿지 않는 임페리움 니힐루스의 칠흑 같은 워프를 제3의 눈으로 헤쳐 온 [${titleStr}] 앞에 깊은 고요가 찾아왔다. 가문 대서고에 암흑 항로 성도를 봉헌하고 가문 성소의 깊은 침묵 속으로 물러날 수 있다.`
          : `${state.age}세의 세월 동안 아스트로노미칸의 빛을 따라 은하를 가로질러 온 [${titleStr}]의 제3의 눈이 깊은 평온을 맞았다. 가문 대서고에 모든 항로 성도를 봉헌하고 항법사 궁정에서 조용히 눈을 감을 수 있다.`;
        retireLabel = "가문 대서고에 워프 성도를 봉헌하고 명예롭게 은퇴한다 (영혼의 전당 등재)";
        retireText = "그대가 남긴 황금 항로도는 수백 년 동안 제국 함대와 상선들을 워프의 폭풍에서 지켜 냈다.";
        retireCause = `향년 ${state.age}세, 나비스 노빌리테 대서고에 최후의 성도를 봉헌하고 가문 성소에서 황제의 품으로 영면`;
        break;
      }
      case "mechanicus":
        title = "생애의 갈무리 — 대서고 데이터 합일 의식";
        text = `${state.age}세 동안 축적한 연산 기록과 지식의 총합이 임계점에 도달했다. 육신의 껍질을 내려놓고 화성 대서고의 신성한 코지테이터와 영구히 합일해 옴니시아의 기록으로 남을 수 있다.`;
        retireLabel = "기억과 지식을 대서고에 봉헌하고 옴니시아와 합일한다 (영혼의 전당 등재)";
        retireText = "이진법 찬가가 성소를 울리는 가운데 그대의 모든 지혜가 신성한 데이터 저장소에 영구 각인되었다.";
        retireCause = `향년 ${state.age}세, 기계교 대서고에 전 생애의 연산 기록을 봉헌하고 옴니시아와 합일`;
        break;
      default:
        break;
    }

    return {
      id: `dyn_honorable_end_${state.year}`,
      isTimeline: false,
      isHonorableEnding: true,
      category: "생애의 갈무리",
      reqLabel: `${state.age}세 · 명예 생애 마감`,
      title,
      text,
      choices: [
        {
          label: retireLabel,
          effect: {
            text: retireText,
            instantDeath: retireCause
          }
        },
        {
          label: "아직 바칠 사명이 남아 있다. 생애를 계속 이어 간다",
          effect: {
            text: "아직 물러날 때가 아니라고 다짐하고 다시 앞을 향해 걸음을 내디뎠다.",
            stats: { WP: 1 }
          }
        }
      ],
      source: "Codex: Adeptus Custodes / Dark Heresy 2e: Core Rulebook"
    };
  }

  function createCorruptionBrinkEvent(state) {
    const isGrimdark = state && state.difficulty === "grimdark";
    const diff = isGrimdark ? -30 : -20;
    const recoverDrop = isGrimdark ? -8 : -12;
    const targetCorrLabel = isGrimdark ? 92 : 88;
    const faithGain = isGrimdark ? 3 : 4;
    const world = getWorld(state.worldId);
    return {
      id: "dyn_corruption_brink",
      isTimeline: false,
      isCrisisBrink: true,
      category: "임계 저항",
      reqLabel: "워프 오염 임계 · 생애 1회 최후 저항",
      title: "심연의 문턱 — 육신 붕괴 직전의 최후 저항",
      text: `혈관마다 워프의 탁류가 끓어오르며 뼈와 정신의 경계가 뒤틀리기 시작했다. 지금 이 찰나에 이성의 마지막 빗장을 걸지 못하면 ${world.name} 한복판에서 이름 없는 카오스 스폰으로 붕괴하고 만다.`,
      choices: [
        {
          label: `[의지 판정] 영혼의 마지막 방벽을 세워 워프의 침식을 억지로 밀어낸다 (성공 시 오염 ${targetCorrLabel} 복귀)`,
          check: { stat: "WP", diff },
          success: {
            text: "피를 토하며 마지막 이성의 쐐기를 박아 넣었다. 살갗을 뚫고 나오려던 변이의 기운이 간신히 가라앉으며 한 번의 유예를 얻어 냈다.",
            corruption: recoverDrop,
            faith: faithGain,
            stats: { WP: 2 }
          },
          fail: {
            text: "필사적으로 버텼으나 억제되지 않은 워프의 탁류가 끝내 혈관을 찢고 육신을 뒤틀었다.",
            instantDeath: `${world.name}에서 워프 오염 임계를 견디지 못하고 카오스 스폰으로 변이 후 정화됨`
          }
        },
        {
          label: "더 이상의 저항을 멈추고 심연의 속삭임에 육신을 내맡긴다",
          effect: {
            text: "모든 경계와 맹세가 한순간에 무너져 내렸다. 어둠의 합창 속에 인간의 형상이 산산이 해체되었다.",
            instantDeath: `${world.name}에서 스스로 심연에 굴복해 워프의 변이체로 무너져 정화됨`
          }
        }
      ],
      source: "Dark Heresy / Black Crusade — Corruption Threshold Lore"
    };
  }

  function createTwilightBedsideEvent(state) {
    const isGrimdark = state && state.difficulty === "grimdark";
    const rallyHeal = isGrimdark ? 8 : 12;
    const career = getCareer(state.careerId);
    const titleStr = getCareerDisplayTitle(state, career);
    const world = getWorld(state.worldId);
    const factionKey = resolveFactionEndingKey(state, career);

    let restCause;
    let restText;
    let restLabel = "지금 평온히 눈을 감고 마지막 유언을 남긴다 (명예 영면)";
    if (factionKey === "mechanicus") {
      restCause = `향년 ${state.age}세, ${world.name}에서 긴 연산과 봉사를 마치고 옴니시아의 품으로 평온히 영면`;
      restText = `낡은 의체의 동력음이 잦아드는 가운데 [${titleStr}]${josa(titleStr, "은/는")} 마지막 데이터 인장을 봉인하고 옴니시아의 침묵 속으로 고요히 눈을 감았다.`;
    } else if (factionKey === "chaos_heretic") {
      restCause = `향년 ${state.age}세, ${world.name}에서 누적된 세월과 상처 끝에 어둠 속으로 스러짐`;
      restText = `수십 년의 피와 배교를 버텨 온 [${titleStr}]${josa(titleStr, "은/는")} 끝내 무거운 무구를 내려놓고 차가운 어둠 속으로 마지막 숨결을 토했다.`;
      restLabel = "더 이상의 저항을 멈추고 어둠 속에서 최후의 숨을 거둔다 (어둠 속 종말)";
    } else {
      restCause = `향년 ${state.age}세, ${world.name}에서 오랜 세월의 소임을 마치고 황제의 품으로 평온히 영면`;
      restText = `촛불이 일렁이는 침상 위에서 [${titleStr}]${josa(titleStr, "은/는")} 지나온 세월과 남길 유언을 조용히 정리한 뒤 평온히 눈을 감았다.`;
    }

    return {
      id: "dyn_twilight_bedside",
      isTimeline: false,
      isHonorableEnding: true,
      category: "황혼의 병상",
      reqLabel: `${state.age}세 · 임종 전조`,
      title: "황혼의 병상 — 마지막 숨결의 정리",
      text: `기대수명의 황혼기에 들어선 노구로 ${world.name}의 풍파를 버텨 왔으나, 오늘따라 숨결이 유난히 얕고 낡은 상처마다 깊은 냉기가 번진다. 지금 이 자리에서 마지막 숨결을 갈무리할 것인지, 아니면 남은 기력을 짜내 현역의 자리를 지킬 것인지 결단할 순간이다.`,
      choices: [
        {
          label: restLabel,
          effect: {
            text: restText,
            instantDeath: restCause
          }
        },
        {
          label: `마지막 기력을 짜내 현역의 자리를 끝까지 지킨다 (생명력 +${rallyHeal} · 의지 +3)`,
          effect: {
            text: "떨리는 손으로 침상 난간을 짚고 다시 일어섰다. 아직은 쓰러질 수 없다는 집념이 식어 가던 혈맥에 마지막 불씨를 지폈다.",
            wounds: rallyHeal,
            stats: { WP: 3 }
          }
        }
      ],
      source: "Imperialis Vita Chronicle — Mortal Twilight & Final Testament"
    };
  }

  function createYouthFatalStandEvent(state) {
    const isGrimdark = Boolean(state && state.difficulty === "grimdark");
    const diff = isGrimdark ? -20 : -10;
    const healSuccess = isGrimdark ? 8 : 12;
    const healCrit = isGrimdark ? 12 : 16;
    const career = getCareer(state.careerId);
    const titleStr = getCareerDisplayTitle(state, career);
    const world = getWorld(state.worldId);
    const tagSet = new Set((state && state.tags) || []);
    const habitat = computeHabitat(state, career, world, tagSet);
    const realm = computeLifeRealm(state, career, world, tagSet);
    const bonds = state && state.bonds && typeof state.bonds === "object" ? state.bonds : {};
    const getBond = (k) => (tagSet.has(k) && typeof bonds[k] === "string" && bonds[k].trim() ? bonds[k].trim() : "");

    const isHeretic = realm === "heretic" || tagSet.has("heretic") || tagSet.has("chaos_aligned");
    const isKrieg =
      state.homeWorldId === "krieg" &&
      !isHeretic &&
      habitat !== "void" &&
      (world.id === "krieg" || habitat === "frontline" || realm === "military");
    const isFrontline =
      !isKrieg &&
      !isHeretic &&
      habitat !== "void" &&
      (habitat === "frontline" || realm === "military");

    let category;
    let reqLabel;
    let title;
    let text;
    let checkLabel;
    let critText;
    let successText;
    let failText;
    let failCause;
    let fallLabel;
    let fallText;
    let fallCause;

    if (isKrieg) {
      const comName = getBond("bond_guard_comrade") || getBond("bond_comrade");
      const comLine = comName
        ? ` 인접 참호의 ${comName}${josa(comName, "이/가")} 던져 준 응급 압박 붕대가 진흙 위에 떨어져 있다.`
        : "";
      category = "전선 치명상";
      reqLabel = `${state.age}세 · 크리그 참호 치명상 (생애 1회)`;
      title = "진흙 참호의 마지막 호흡 — 속죄의 결단";
      text = `${world.name}의 포격으로 무너진 진흙 참호 바닥에서 방독면 필터가 깨지며 피가 고이기 시작했다. [${titleStr}] ${state.name}에게 남은 생명력은 한계선 아래로 추락했다.${comLine} 비타-움의 규율대로 지금 이 자리에서 마지막 속죄의 탄창을 비우고 산화할지, 치명상을 악물고 버텨 전선으로 기어 돌아갈지 결단할 순간이다.`;
      checkLabel = `[강인 판정] 깨진 방독면의 숨을 가다듬고 파편을 눌러 막으며 의무 초소까지 기어간다 (성공 시 생명력 +${healSuccess})`;
      critText = "피와 진흙에 범벅이 된 채 스스로 지혈대를 조여 메고 참호 방어선까지 기어 돌아왔다. 죽음의 문턱을 넘긴 육신에 지워지지 않을 전사의 맷집이 새겨졌다.";
      successText = "떨리는 손으로 압박 붕대를 감아 치명적인 출혈을 막아 냈다. 가쁜 호흡 끝에 다시 라스건을 쥘 기력을 되찾았다.";
      failText = "진흙과 가스 안개 속에서 끝내 맥박이 잦아들었다. 부러진 인식표만이 진흙에 꽂힌 라스건 총신 위에 매달렸다.";
      failCause = `향년 ${state.age}세, ${world.name} 참호에서 치명상을 이기지 못하고 끝내 속죄의 전사`;
      fallLabel = "남은 탄창과 수류탄 핀을 쥐고 참호 돌파구를 엄호하며 최후의 속죄를 다한다";
      fallText = "황제의 이름으로 마지막 탄창을 비운 뒤 침묵 속에 쓰러졌다. 중대 장부에는 이름 대신 인식표 번호 한 줄과 '속죄 완료' 도장만이 찍혔다.";
      fallCause = `향년 ${state.age}세, ${world.name} 진흙 참호에서 최후의 속죄를 다하고 장렬히 전사`;
    } else if (isFrontline) {
      const comName = getBond("bond_guard_comrade") || getBond("bond_comrade");
      const comLine = comName
        ? ` 전우 ${comName}${josa(comName, "이/가")} 붕대를 틀어쥔 채 이름을 부르는 목소리가 포성 너머로 아득히 울린다.`
        : "";
      category = "전선 치명상";
      reqLabel = `${state.age}세 · 야전 의무소 치명상 (생애 1회)`;
      title = "야전 의무소의 마지막 호흡 — 생사의 갈림길";
      text = `${world.name} 전선 후방의 임시 천막 의무소 들것 위로 피투성이가 된 [${titleStr}]${josa(titleStr, "이/가")} 실려 들어왔다. 약품도 마취제도 바닥난 천막 안에는 포성과 신음뿐이며, 얕아진 숨결이 당장이라도 끊어질 듯 위태롭다.${comLine} 마취 없는 야전 수술을 악물고 버텨 낼지, 남은 유언을 맡기고 전사의 최후를 맞을지 선택해야 한다.`;
      checkLabel = `[강인 판정] 마취 없는 야전 지혈과 파편 적출을 악물고 버텨 낸다 (성공 시 생명력 +${healSuccess})`;
      critText = "이를 악물고 마취 없는 파편 적출을 버텨 내며 사선의 문턱에서 되돌아왔다. 그날 이후 사소한 부상 따위는 두렵지 않은 강인한 생존 본능이 뼈에 새겨졌다.";
      successText = "식은땀과 고통 끝에 출혈이 간신히 멎었다. 의무병이 건넨 미지근한 식수를 삼키며 가까스로 숨을 붙들었다.";
      failText = "의무병의 필사적인 지혈에도 출혈이 멎지 않았고, 천막 천장의 등불이 서서히 어둠 속으로 멀어졌다.";
      failCause = `향년 ${state.age}세, ${world.name} 전선 야전 의무소에서 치명상을 이기지 못하고 순직`;
      fallLabel = "남은 탄약과 인식표를 전우에게 맡기고 전선의 품에서 장렬히 눈을 감는다";
      fallText = "마지막 숨결로 연대의 승리와 살아남을 이들의 무운을 빌며 인식표를 쥔 손을 내려놓았다.";
      fallCause = `향년 ${state.age}세, ${world.name} 전선 야전 의무소에서 최후의 유언을 남기고 장렬히 순직`;
    } else {
      const closeBond =
        state.homeWorldId === "krieg"
          ? ""
          : getBond("bond_family") || getBond("bond_childhood_friend") || getBond("bond_comrade") || getBond("bond_heretic_pact");
      const bondLine = closeBond
        ? ` 어둠이 밀려드는 시야 너머로 ${closeBond}의 얼굴이 짧게 스쳐 지나갔다.`
        : "";
      const backdrop = habitat === "void" ? "차가운 선실 격벽 아래" : "잔혹한 현장의 어둠 아래";
      category = "치명상 위기";
      reqLabel = `${state.age}세 · 가혹 현장 치명상 (생애 1회)`;
      title = "가혹한 현장의 마지막 호흡 — 벼랑 끝의 투지";
      text = `${world.name}의 가혹한 환경과 누적된 부상이 끝내 아직 꺾이기엔 이른 [${titleStr}]의 육신을 무너뜨렸다. 거친 호흡마다 핏물이 배어 나오고 손끝부터 차가운 감각이 번져 오는 벼랑 끝이다.${bondLine} 기어코 이를 악물고 치명상을 버텨 낼 것인지, 아니면 짧은 생의 마지막 숨결을 정리할 것인지 결단해야 한다.`;
      checkLabel = `[강인 판정] 치명적인 통증을 견디며 응급 처치와 회복에 모든 의지를 쏟아붓는다 (성공 시 생명력 +${healSuccess})`;
      critText = "쓰러질 듯한 어둠을 뚫고 스스로 상처를 동여매며 다시 일어섰다. 죽음의 문턱을 한 번 밟고 돌아온 육신에 꺾이지 않는 생존의 기개가 깃들었다.";
      successText = "긴 사투 끝에 고열과 출혈이 간신히 가라앉았다. 아직 이 잔혹한 은하에 삶을 반납할 수는 없다는 집념이 숨줄을 붙들었다.";
      failText = "끝까지 버텨 보려 했으나 육신에 쌓인 상처와 독기가 끝내 한계를 넘고 말았다.";
      failCause = `향년 ${state.age}세, ${world.name}의 가혹한 현장에서 치명상을 견디지 못하고 스러짐`;
      fallLabel = "더 버티지 않고 마지막 숨결을 정리하며 눈을 감는다";
      fallText = `가쁜 숨결이 서서히 멎어 가는 가운데, ${backdrop} 짧은 생애의 마침표가 찍혔다.`;
      fallCause = `향년 ${state.age}세, ${world.name}의 벼랑 끝에서 치명상을 끝내 넘기지 못하고 스러짐`;
    }

    return {
      id: "dyn_youth_fatal_stand",
      isTimeline: false,
      isCrisisBrink: true,
      category,
      reqLabel,
      title,
      text,
      choices: [
        {
          label: checkLabel,
          check: { stat: "T", diff },
          critSuccess: {
            text: critText,
            wounds: healCrit,
            stats: { WP: 3, T: 2 },
            addTags: ["battle_hardened"]
          },
          success: {
            text: successText,
            wounds: healSuccess,
            stats: { WP: 2 }
          },
          fail: {
            text: failText,
            instantDeath: failCause
          }
        },
        {
          label: fallLabel,
          effect: {
            text: fallText,
            instantDeath: fallCause
          }
        }
      ],
      source: "Imperial Armour: Siege of Vraks / Only War / Codex: Astra Militarum"
    };
  }

  function buildStatusSummary(state) {
    if (!state) return "진행 중인 생애가 없다.";
    const world = getWorld(state.worldId);
    const focus = FOCUSES[state.focus] || FOCUSES.survival;
    const careerTitle = getCareerDisplayTitle(state);
    const lifeExp = computeLifeExpectancy(state);
    const alignInfo = getAlignmentInfo(state);
    const parts = [
      `${state.name}, ${state.age}세, ${formatImperialDate(state.year, state.quarter)}.`,
      `직책 ${careerTitle}, 현재 행성 ${world.name}.`,
      `생명력 ${state.wounds}/${state.maxWounds}, 기대수명 약 ${lifeExp}세, 황제 신앙 ${state.faith}, 워프 오염 ${state.corruption}.`,
      `도덕 성향 ${alignInfo.fullLabel}, ${alignInfo.detail}.`,
      `삶의 초점: ${focus.name}.`
    ];
    if (state.preparedCheck && Number.isFinite(state.preparedCheck.bonus) && state.preparedCheck.bonus > 0) {
      parts.push(`준비 태세: ${state.preparedCheck.label || "사전 정비"} (+${state.preparedCheck.bonus}%).`);
    }
    if (Array.isArray(state.activeArcs) && state.activeArcs.length > 0) {
      const a0 = state.activeArcs[0];
      parts.push(`진행 중인 서사: ${a0.title} (${a0.step || 1}/3막).`);
    }
    if (state.activeEpoch && state.activeEpoch.shortName) {
      parts.push(`은하 위기: ${state.activeEpoch.shortName}.`);
    }
    if (!state.alive) {
      parts.push(`사망 상태: ${state.deathCause || "생애 종료"}.`);
      return parts.join(" ");
    }
    if (state.pendingEvent) {
      parts.push(`현재 진행 중인 사건: ${state.pendingEvent.title}.`);
      return parts.join(" ");
    }
    const ctx = getContextualOptions(state);
    if (ctx.unlockedCareers.length > 0) {
      const names = ctx.unlockedCareers.slice(0, 2).map((c) => getCareerDisplayTitle(state, c)).join(", ");
      parts.push(`즉시 지원 가능한 진로 ${ctx.unlockedCareers.length}종: ${names}.`);
    } else if (ctx.readyEventCareers.length > 0) {
      const names = ctx.readyEventCareers.slice(0, 2).map((c) => getCareerDisplayTitle(state, c)).join(", ");
      parts.push(`발탁 이벤트 대기 중인 상위 진로 ${ctx.readyEventCareers.length}종: ${names}.`);
    } else if (ctx.nearCareers.length > 0) {
      const next = ctx.nearCareers[0];
      parts.push(`다음 목표 진로 ${next.name}, 필요 조건: ${describeReq(next.req) || "조건 없음"}.`);
    }
    return parts.join(" ");
  }

  return {
    canRetireHonorably,
    createHonorableEndingEvent,
    createCorruptionBrinkEvent,
    createTwilightBedsideEvent,
    createYouthFatalStandEvent,
    buildStatusSummary
  };
}
