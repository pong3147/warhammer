// 파라미터화 동적 사건(Storylet) 18종 · 030.M42+ 은하 위기 사건 6종 · 초장수 작전(centenarianOps.js) 통합 모듈 (Phase 2)
import {
  computeBodyClass,
  computeHabitat,
  computeRoleBand,
  josa
} from "./formatters.js";
import { createDynamicCentenarianEvent } from "./centenarianOps.js";

function isChaosSide(state, career) {
  const tags = (state && state.tags) || [];
  return (
    (career && career.tree === "chaos") ||
    tags.includes("heretic") ||
    tags.includes("chaos_aligned") ||
    tags.includes("daemon_prince") ||
    tags.includes("renegade_marine")
  );
}

function isTranshumanSide(state, career) {
  const tags = (state && state.tags) || [];
  return (
    Boolean(career && career.isTranshuman) ||
    tags.includes("astartes") ||
    tags.includes("custodes") ||
    tags.includes("grey_knight") ||
    tags.includes("dreadnought") ||
    tags.includes("living_saint")
  );
}

function buildContext(state, reqCtx, deps) {
  const world = deps.getWorld(state.worldId);
  const career = deps.getCareer(state.careerId);
  const caps = (world && world.capabilities) || {};
  const tags = Array.isArray(state.tags) ? state.tags : [];
  const tagSet = (reqCtx && reqCtx.tagSet) || new Set(tags);
  const roleBand = (reqCtx && reqCtx.roleBand) || computeRoleBand(state, career, tagSet);
  const habitat = (reqCtx && reqCtx.habitat) || computeHabitat(state, career, world, tagSet);
  const bodyClass = (reqCtx && reqCtx.bodyClass) || computeBodyClass(state, career, tagSet);
  const isChaos = isChaosSide(state, career);
  const isTranshuman = isTranshumanSide(state, career);
  const incorruptible = typeof deps.isIncorruptibleState === "function" ? deps.isIncorruptibleState(state) : false;
  const title = typeof deps.getCareerDisplayTitle === "function" ? deps.getCareerDisplayTitle(state, career) : career.name;

  return {
    state,
    world,
    getWorld: deps.getWorld,
    worldName: world.name,
    worldTags: Array.isArray(world.tags) ? world.tags : [],
    caps,
    career,
    tree: career.tree || "civil",
    tier: career.tier || 1,
    title,
    tags,
    tagSet,
    roleBand,
    habitat,
    isVoid: world.id === "voidborn" || habitat === "void",
    bodyClass,
    isChaos,
    isTranshuman,
    incorruptible,
    isKrieg: state.homeWorldId === "krieg" || state.worldId === "krieg"
  };
}

// 030.M42+ 포스트-캐논 동적 은하 위기 전용 Storylet 6종
export const EPOCH_STORYLETS = [
  {
    id: "stl_epoch_frontier_waaagh",
    epochId: "epoch_frontier_waaagh",
    category: "은하 위기",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      ctx.world.id !== "terra" &&
      ctx.world.id !== "mars",
    build: (ctx) => {
      const enemyThreat = `${ctx.worldName} 성계 외곽`;
      return {
        title: `변경 대와아아! — ${enemyThreat} 그린스킨 강습`,
        reqLabel: "은하 위기 · 변경 대와아아!",
        text: ctx.isVoid
          ? `녹색의 야수 떼가 탄 록(Rok) 소행성 요새들이 ${ctx.worldName} 선단 방어망과 외벽을 들이받았다. [${ctx.title}]${josa(ctx.title, "으로/로")}서 선내로 쏟아지는 오크 놉 선봉과 약탈 함대에 맞설 방책을 세워야 한다.`
          : `녹색의 야수 떼가 탄 록(Rok) 소행성 요새들이 ${ctx.worldName} 방어 궤도를 돌파했다. [${ctx.title}]${josa(ctx.title, "으로/로")}서 쇄도하는 오크 놉 선봉과 약탈 함대에 맞설 방책을 세워야 한다.`,
        choices: [
          {
            label: "[백병 · 사격 판정] 오크 워보스 지휘대를 정면 타격해 와아아! 결속을 꺾는다",
            check: { stat: ctx.isChaos || ctx.career.tree === "navy" ? "BS" : "WS", diff: -8 },
            success: {
              text: "우두머리 오크 놉 무리가 무너지자 통제를 잃은 그린스킨 대열이 서로 싸우며 궤멸했다!",
              stats: { WS: 1, Inf: 2 },
              recordWorldDeed: `${ctx.worldName} 그린스킨 대침공 격퇴`,
              recordMemory: {
                id: `mem_ep_waaagh_${ctx.state.year}`,
                label: "그린스킨 공세 격파",
                category: "전투",
                statHint: "WS",
                bonus: 5,
                leadText: "녹색 괴수들의 인해전술을 정면 돌파했던 야전 경험이 눈앞의 난국을 꿰뚫는다."
              }
            },
            fail: {
              text: "거친 쵸파와 슈타 포화에 전열이 밀려 부상을 입고 후방 요새로 물러섰다.",
              wounds: -14
            }
          },
          {
            label: ctx.isVoid
              ? "병력과 보급고를 핵심 방호 격실로 집결시켜 장기 방어선을 구축한다"
              : (ctx.caps.hasSpaceportTraffic
                  ? "병력과 보급고를 지상 요새와 방어 벙커로 집결시켜 소모전 장기 방어선을 구축한다"
                  : "병력과 보급고를 천연 요새와 지하 은신처로 집결시켜 소모전 장기 방어선을 구축한다"),
            effect: {
              text: "탄약과 식량을 아끼며 요새 외벽 방어에 집중해 큰 피해 없이 공세를 넘겼다.",
              stats: { T: 1 },
              grantPreparedCheck: { label: "요새 수성 태세", bonus: 5 }
            }
          }
        ],
        source: "Codex: Orks / War Zone Octarius"
      };
    }
  },
  {
    id: "stl_epoch_warp_tempest",
    epochId: "epoch_warp_tempest",
    category: "은하 위기",
    isEligible: (ctx) => ctx.state.age >= 14 && ctx.career.id !== "child",
    build: (ctx) => ({
      title: `워프 대폭풍 — ${ctx.worldName} 아스트로노미칸 암전`,
      reqLabel: "은하 위기 · 워프 대폭풍",
      text: `보랏빛 워프 균열이 ${ctx.worldName} 하늘과 성간 항로를 뒤덮으며 통신이 두절되었다. 광기와 변이의 속삭임이 구획 전체를 짓누르고 있다.`,
      choices: [
        {
          label: "[의지 판정] 흔들리지 않는 신념으로 공포와 워프 환청을 억누른다",
          check: { stat: "WP", diff: -6 },
          success: {
            text: "동요하던 동료와 시민들을 다잡아 워프 폭풍 한가운데서도 질서를 지켜 냈다.",
            stats: { WP: 2, Inf: 1 },
            faith: ctx.isChaos ? 0 : 2,
            recordWorldDeed: `${ctx.worldName} 워프 대폭풍 속 질서 사수`
          },
          fail: {
            text: "악몽 같은 워프의 메아리가 영혼을 긁고 지나가며 깊은 피로와 오염을 남겼다.",
            wounds: -10,
            corruption: ctx.incorruptible ? 0 : 4
          }
        },
        {
          label: ctx.isChaos ? "폭풍의 마력을 제단에 끌어모아 암흑 의식의 제물로 삼는다" : "임시 등화 관제와 방진막을 치고 폭풍이 가라앉기를 기다린다",
          effect: ctx.isChaos
            ? {
                text: "범람하는 워프 기류를 빨아들여 세력의 힘을 한층 키웠다.",
                stats: { WP: 1, Int: 1 },
                corruption: 3
              }
            : {
                text: "무리한 접촉을 피하고 폐쇄 구역을 유지해 대폭풍의 첫 파고를 무사히 버텼다.",
                stats: { T: 1 },
                grantPreparedCheck: { label: "워프 격리 수칙", bonus: 5 }
              }
        }
      ],
      source: "Psychic Awakening / Imperium Nihilus"
    })
  },
  {
    id: "stl_epoch_necron_awakening",
    epochId: "epoch_necron_awakening",
    category: "은하 위기",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isVoid &&
      ctx.habitat !== "void" &&
      ctx.world.id !== "terra" &&
      ctx.world.id !== "mars",
    build: (ctx) => ({
      title: `네크론 각성 — 녹빛 고대 거석의 침묵`,
      reqLabel: "은하 위기 · 네크론 각성",
      text: `${ctx.worldName} 지하 깊숙한 곳에서 잠들어 있던 검은 돌과 녹빛 구리선이 깨어나며 불멸의 기계 군단이 지상으로 걸어 나오기 시작했다.`,
      choices: [
        {
          label: "[지성 · 사격 판정] 고대 거석의 위상 도관을 분석해 재생 회로를 교란한다",
          check: { stat: "Int", diff: -8 },
          success: {
            text: "네크론 전사의 위상 전이 좌표를 역산해 집중 사격으로 거석의 출구를 무너뜨렸다!",
            stats: { Int: 2, BS: 1 },
            recordWorldDeed: `${ctx.worldName} 네크론 툼 거석 저지`
          },
          fail: {
            text: "분자를 찢는 가우스 플레이어 포화에 스치며 치명적인 상처를 입고 후퇴했다.",
            wounds: -16
          }
        },
        {
          label: "민간 구획과 보급선을 외곽으로 철수시키며 교전을 피한다",
          effect: {
            text: ctx.caps.hasSpaceportTraffic
              ? "불사의 기계 군단과 소모전을 피하고 생존자들을 안전한 궤도 정거장과 외곽 구획으로 대피시켰다."
              : "불사의 기계 군단과 소모전을 피하고 생존자들을 원거리 외곽 요새와 지하 피난처로 대피시켰다.",
            stats: { Ag: 1, Fel: 1 },
            align: ctx.isChaos ? {} : { humane: 2 }
          }
        }
      ],
      source: "Codex: Necrons / Pariah Nexus"
    })
  },
  {
    id: "stl_epoch_tyranid_tendril",
    epochId: "epoch_tyranid_tendril",
    category: "은하 위기",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      ctx.world.id !== "terra" &&
      ctx.world.id !== "mars",
    build: (ctx) => ({
      title: `하이브 함대 촉수 — 생체 포자의 비`,
      reqLabel: "은하 위기 · 타이라니드 촉수",
      text: ctx.isVoid
        ? `공허의 선단 항로로 쏟아져 내린 생체 포자와 키틴질 촉수 떼가 ${ctx.worldName} 외벽 도킹 구획을 덮쳤다.`
        : `하늘을 뒤덮은 포자 구름 아래로 키틴질 발톱과 생체 산성 무기를 휘두르는 타이라니드 대군이 ${ctx.worldName} 방어선을 덮쳤다.`,
      choices: [
        {
          label: "[사격 · 집중 포화] 시냅스 지휘 생물을 우선 저격해 무리의 통제를 끊는다",
          check: { stat: "BS", diff: -8 },
          success: {
            text: "조안스로프와 워리어 지휘 개체가 쓰러지자 포식자 무리가 본능으로 흩어지며 격퇴되었다!",
            stats: { BS: 2, Inf: 1 },
            recordWorldDeed: `${ctx.worldName} 타이라니드 시냅스 개체 사살`
          },
          fail: {
            text: "생체 산성과 호마건트 무리에 휩싸여 큰 부상을 입고 화염 방벽 뒤로 물러섰다.",
            wounds: -15
          }
        },
        {
          label: ctx.isVoid
            ? "외곽 도킹 격벽과 방화 차폐문을 닫고 핵심 구획만 지킨다"
            : "외곽 방벽과 화염 저지선을 봉쇄하고 핵심 거점만 사수한다",
          effect: {
            text: "작전 구획을 좁혀 끝없이 밀려오는 생체 물량을 효율적으로 저지했다.",
            stats: { T: 1, Int: 1 }
          }
        }
      ],
      source: "Codex: Tyranids / Leviathan"
    })
  },
  {
    id: "stl_epoch_chaos_black_crusade",
    epochId: "epoch_chaos_black_crusade",
    category: "은하 위기",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      ctx.world.id !== "terra" &&
      ctx.world.id !== "mars",
    build: (ctx) => ({
      title: `약탈 함대 습격 — 대균열 너머의 붉은 깃발`,
      reqLabel: "은하 위기 · 카오스 연쇄 침탈",
      text: ctx.isChaos
        ? `워밴드 연합 함대가 ${ctx.worldName} 성계에 약탈전을 선포했다. 혼란 속에서 더 큰 공적과 약탈품을 차지할 기회가 열렸다.`
        : ctx.isVoid
        ? `배신자 군단의 강습 어뢰와 침입정들이 ${ctx.worldName} 외벽 선체로 들이닥쳤다. 좁은 선내 격실을 지키는 치열한 백병전이 시작되었다.`
        : `배신자 군단의 강습정이 ${ctx.worldName} 상공에서 화염을 뿜으며 내려오고 있다. 성역의 존망이 걸린 백병전이 시작되었다.`,
      choices: [
        {
          label: ctx.isChaos
            ? "[백병 판정] 제국 방위 보급고 정문을 부수고 가장 값진 성물과 병기를 탈취한다"
            : "[의지 · 백병] 배신자 선봉대의 교두보 제단을 부수고 반격의 신호탄을 올린다",
          check: { stat: "WS", diff: -8 },
          success: {
            text: ctx.isChaos
              ? "방위군의 저항을 꺾고 전리품 산더미 위에서 워밴드의 이름을 드높였다."
              : "타락한 공성 병기를 파괴하고 성역 수비대의 사기를 극적으로 끌어올렸다!",
            stats: { WS: 2, Inf: 1 },
            recordWorldDeed: ctx.isChaos ? `${ctx.worldName} 약탈전 대승` : `${ctx.worldName} 카오스 침탈 저지`
          },
          fail: {
            text: "치열한 난전 끝에 깊은 검상을 입고 간신히 전열을 수습했다.",
            wounds: -14
          }
        },
        {
          label: "정면 대결 대신 통신 교란과 예비 진지 보강으로 손실을 최소화한다",
          effect: {
            text: "냉정히 판세를 지켜보며 핵심 거점과 병력을 온전히 보존했다.",
            stats: { Int: 1 },
            grantPreparedCheck: { label: "전선 교란 대비", bonus: 5 }
          }
        }
      ],
      source: "Codex: Chaos Space Marines"
    })
  },
  {
    id: "stl_epoch_high_lords_schism",
    epochId: "epoch_high_lords_schism",
    category: "은하 위기",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isChaos &&
      !ctx.isTranshuman &&
      !ctx.tagSet.has("ogryn") &&
      ctx.tree !== "officio_assassinorum" &&
      !ctx.worldTags.includes("feral") &&
      !ctx.worldTags.includes("astartes_recruit") &&
      !ctx.isKrieg,
    build: (ctx) => {
      const isMenial = ctx.roleBand === "menial";
      if (isMenial) {
        return {
          title: `징발령 혼선 — 서로 엇갈린 상층부 칙령`,
          reqLabel: "은하 위기 · 테라 궁정 위기",
          text: `테라 상층부가 갈라진 여파로 ${ctx.worldName} 작업장과 배급소에 서로 다른 십일조 징발령과 차출 명단이 동시에 나붙었다. 두 파벌 징발관이 모두 현장을 다그치고 있어 괜히 앞장섰다가 화를 입기 딱 좋은 판국이다.`,
          choices: [
            {
              label: "[교섭 · 눈치] 작업반장에게 먼저 줄을 대고 엇갈린 명단에서 이름을 빼낸다",
              check: { stat: "Fel", diff: -6 },
              success: {
                text: "혼란스러운 징발 대열 틈새에서 교묘히 빠지며 며칠 치 배급과 안전을 지켜 냈다.",
                stats: { Fel: 2, Ag: 1 },
                recordWorldDeed: `${ctx.worldName} 징발령 혼선 생존`
              },
              fail: {
                text: "눈총만 산 채 양쪽 노역장에 번갈아 불려 다니며 크게 다치고 체력을 깎였다.",
                stats: { Fel: -1 },
                wounds: -6
              }
            },
            {
              label: "고개를 숙이고 교대 근무에만 집중해 징발관들의 시선을 피해 간다",
              effect: {
                text: "두 파벌이 서로 공문을 다투는 동안 묵묵히 제자리를 지키며 숙청을 피해 갔다.",
                stats: { WP: 1 },
                grantPreparedCheck: { label: "현장 처세술", bonus: 5 }
              }
            }
          ],
          source: "Watchers of the Throne: The Regent's Shadow"
        };
      }
      return {
        title: `칙령 충돌 — 테라 궁정 파벌의 이중 명령`,
        reqLabel: "은하 위기 · 테라 궁정 위기",
        text: `테라 상층부의 대립 여파로 ${ctx.worldName}에 서로 모순되는 제국 십일조 징발령과 병력 이동 칙령이 동시에 도착했다. 어느 쪽도 쉽게 거역할 수 없다.`,
        choices: [
          {
            label: "[권위 · 교섭] 상층부 인사들의 역학 관계를 파고들어 유리한 타협안을 관철한다",
            check: { stat: "Inf", diff: -6 },
            success: {
              text: "양측 특사의 체면을 세워 주면서도 현지의 군수와 인력을 온전히 지켜 냈다.",
              stats: { Inf: 2, Fel: 1 },
              recordWorldDeed: `${ctx.worldName} 궁정 칙령 혼선 중재`
            },
            fail: {
              text: "행정 처분과 벌금 부과를 뒤집어쓰며 입지가 크게 좁아졌다.",
              stats: { Inf: -2 },
              wounds: -4
            }
          },
          {
            label: "관료적 절차와 감사 서류를 길게 늘려 위기가 지나갈 때까지 결정을 유보한다",
            effect: {
              text: "양피지 수십 장짜리 보완 요청서로 시간을 벌어 직접적인 숙청을 피해 갔다.",
              stats: { Int: 1 },
              grantPreparedCheck: { label: "관료 절차 방패", bonus: 5 }
            }
          }
        ],
        source: "Watchers of the Throne: The Regent's Shadow"
      };
    }
  }
];

// 전 연령·전 직군·전 행성 파라미터 동적 사건 템플릿 18종
export const GENERAL_STORYLETS = [
  {
    id: "stl_hive_ration_riot",
    category: "행성 일상 · 소요",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isTranshuman &&
      !ctx.isChaos &&
      !ctx.tagSet.has("ogryn") &&
      !ctx.tagSet.has("dreadnought") &&
      Boolean(ctx.caps.hasCivicMarkets) &&
      !ctx.worldTags.includes("forge") &&
      ctx.world.id !== "mars" &&
      ctx.tree !== "officio_assassinorum" &&
      !ctx.isKrieg &&
      ctx.world.id !== "generic_paradise" &&
      ctx.world.id !== "generic_knight" &&
      (ctx.caps.urbanLevel === "hive" || ctx.caps.urbanLevel === "ecumenopolis" || ctx.caps.urbanLevel === "settlement"),
    build: (ctx) => {
      const isOfficer =
        ["specialist_officer", "command_elite", "apex_sovereign"].includes(ctx.roleBand) ||
        (ctx.tagSet.has("noble") && !ctx.tagSet.has("disowned_noble"));
      return {
        title: `${ctx.worldName} 배급 구획의 굶주림과 소요`,
        reqLabel: `${ctx.worldName} · 도시 구역`,
        text: isOfficer
          ? `십일조 납기 지연 여파로 ${ctx.worldName} 하층 배급 구역에서 폭동 조짐이 일고 있다. [${ctx.title}]의 이름으로 처리 방안을 결재해야 한다.`
          : `${ctx.worldName}의 배급 창고가 사흘째 닫히면서 굶주린 인파가 구획 통제선 앞에 몰려들었다.`,
        choices: [
          {
            label: isOfficer
              ? "[교섭 판정] 비상 곡물 창고를 일부 개방해 인파를 진정시킨다"
              : "[민첩 판정] 혼란을 피해 샛길로 빠져나와 질서 있는 배급 줄을 지킨다",
            check: { stat: isOfficer ? "Fel" : "Ag", diff: -4 },
            success: {
              text: isOfficer
                ? "질서를 지킨 군중의 환호 속에 유혈 사태 없이 배급망을 복구했다."
                : "아르비테스의 진압봉 세례를 피하고 몫에 해당하는 식량 배급표를 무사히 챙겼다.",
              stats: isOfficer ? { Fel: 1, Inf: 1 } : { Ag: 1 },
              align: isOfficer ? { humane: 2 } : {}
            },
            fail: {
              text: isOfficer
                ? "소요가 집무 구역 진입로까지 번져 경호 교전과 극심한 과로 끝에 부상을 입었다."
                : "밀려든 군중과 진압 충격파에 휘말려 멍과 타박상을 입었다.",
              wounds: -8
            }
          },
          {
            label: "소요와 거리를 두고 직무 구역의 경비와 일과를 지킨다",
            effect: {
              text: "섣불리 나서지 않고 맡은 자리에서 질서가 회복되기를 기다렸다.",
              stats: { WP: 1 }
            }
          }
        ],
        source: "Dark Heresy 2e: Hive Worlds"
      };
    }
  },
  {
    id: "stl_manufactorum_surge",
    category: "행성 산업",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isTranshuman &&
      !ctx.isChaos &&
      !ctx.tagSet.has("dreadnought") &&
      ctx.tier < 5 &&
      !["officio_assassinorum", "governor", "rogue_trader"].includes(ctx.tree) &&
      !ctx.tagSet.has("high_lord_terra") &&
      Boolean(ctx.caps.hasManufactorum),
    build: (ctx) => ({
      title: `${ctx.worldName} 대용광로 과열 경보`,
      reqLabel: "공업 구획",
      text: `무리한 군수 할당량 때문에 ${ctx.worldName} 공업 구역의 대형 플라즈마 용광로 압력이 한계치를 넘보고 있다.`,
      choices: [
        {
          label: "[지성 판정] 옴니시아의 안전 수칙에 따라 냉각 밸브를 순서대로 개방한다",
          check: { stat: "Int", diff: -4 },
          success: {
            text: "폭발 직전의 압력을 안정시켜 생산 라인과 작업자들의 목숨을 모두 지켰다.",
            stats: { Int: 1, T: 1 }
          },
          fail: {
            text: "뜨거운 증기와 화염 역류에 팔을 데었으나 연쇄 폭발만은 막아 냈다.",
            wounds: -10
          }
        },
        {
          label: "경보 구획을 즉시 대피시키고 책임 기사에게 비상 차단 보고를 올린다",
          effect: {
            text: "정석 절차를 밟아 인명 피해를 최소화했다.",
            stats: { WP: 1 }
          }
        }
      ],
      source: "Only War / Adeptus Mechanicus Lore"
    })
  },
  {
    id: "stl_market_smuggling_ring",
    category: "치안 · 상권",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isTranshuman &&
      !ctx.isChaos &&
      !ctx.tagSet.has("ogryn") &&
      !ctx.tagSet.has("dreadnought") &&
      Boolean(ctx.caps.hasCivicMarkets) &&
      !ctx.worldTags.includes("forge") &&
      ctx.world.id !== "mars" &&
      ctx.tree !== "officio_assassinorum" &&
      !ctx.isKrieg,
    build: (ctx) => {
      const isLaw = ["arbites", "inquisition", "commissariat", "administratum"].includes(ctx.tree);
      return {
        title: `${ctx.worldName} 우주항 면세 화물 이면 거래`,
        reqLabel: "항만 · 상권",
        text: isLaw
          ? `${ctx.worldName} 우주항 세관 기록에서 출처 불명의 밀수 상자 다발이 포착되었다. 배후를 파헤치면 상권 유력자가 걸려들 것이다.`
          : `${ctx.worldName} 시장 골목에서 정식 통관 인장이 빠진 진귀한 군용 부속품과 약품이 은밀히 나돌고 있다.`,
        choices: [
          {
            label: isLaw ? "[지성 판정] 밀수 장부를 역추적해 암시장 연줄을 적발한다" : "[교섭 판정] 세관 감시망을 피하지 않는 선에서 필요한 약품과 물자를 구한다",
            check: { stat: isLaw ? "Int" : "Fel", diff: -4 },
            success: {
              text: isLaw
                ? "밀수단 창고를 급습해 횡령된 제국 군수품을 온전히 환수했다."
                : "눈치 빠른 상인과 깔끔히 거래를 마치고 넉넉한 예비 물자를 확보했다.",
              stats: isLaw ? { Int: 1, Inf: 1 } : { Fel: 1 },
              wounds: isLaw ? 0 : 4
            },
            fail: {
              text: "예상치 못한 경비대 순찰과 함정에 걸려 입지가 흔들리고 상처를 입었다.",
              wounds: -7,
              stats: { Inf: -1 }
            }
          },
          {
            label: "수상한 물품과의 연루를 끊고 정식 보급 경로만 이용한다",
            effect: {
              text: "뒷탈 없는 깔끔한 원칙을 지켜 쓸데없는 빌미를 남기지 않았다.",
              stats: { WP: 1 },
              align: ctx.isChaos ? {} : { dogmatic: 1 }
            }
          }
        ],
        source: "Rogue Trader: Into the Storm"
      };
    }
  },
  {
    id: "stl_warzone_artillery_barrage",
    category: "전선 · 전투",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.tagSet.has("dreadnought") &&
      !ctx.tagSet.has("daemon_prince") &&
      ctx.tree !== "living_saint" &&
      ctx.tree !== "imperial_knight" &&
      (Boolean(ctx.caps.isWarzone) || ctx.habitat === "frontline"),
    build: (ctx) => ({
      title: `${ctx.worldName} 야간 포격과 통신 두절`,
      reqLabel: "최전선",
      text: ctx.isVoid
        ? `적 함대의 야간 집중 포격이 ${ctx.worldName} 외벽 포대와 복스 중계실을 강타했다. 충격파 속에서 전열을 재정비해야 한다.`
        : `적의 야간 집중 포격이 ${ctx.worldName} 전방 참호와 통신 중계소를 강타했다. 흙먼지 속에서 전열을 재정비해야 한다.`,
      choices: [
        {
          label: "[의지 판정] 포화 속에서도 침착하게 복스 중계기를 수리하고 좌표를 불러 준다",
          check: { stat: "WP", diff: -5 },
          success: {
            text: "정확한 대포병 사격 요청이 아군 포대에 닿아 적 화력이 침묵했다!",
            stats: { WP: 1, BS: 1 }
          },
          fail: {
            text: "지근탄 파편에 맞아 피를 흘리면서도 겨우 응급 수리를 마쳤다.",
            wounds: -12
          }
        },
        {
          label: ctx.isVoid
            ? "격실 방화벽 아래 몸을 낮추고 부상한 승조원의 응급 지혈을 돕는다"
            : "참호 방벽 아래 몸을 낮추고 부상한 전우의 응급 지혈을 돕는다",
          effect: {
            text: "포격이 멎을 때까지 동료들의 목숨을 붙들어 전열을 지켜 냈다.",
            stats: { T: 1 },
            align: ctx.isChaos ? {} : { humane: 2 }
          }
        }
      ],
      source: "Only War Core Rulebook"
    })
  },
  {
    id: "stl_void_geller_flicker",
    category: "보이드 항해",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isChaos &&
      !ctx.tagSet.has("daemon_prince") &&
      (ctx.habitat === "void" || ["navy", "rogue_trader", "navis_navigator"].includes(ctx.tree)),
    build: (ctx) => ({
      title: "워프 항해 중 겔러 필드 미세 요동",
      reqLabel: "성간 항해",
      text: `함선이 워프 해류를 가르는 도중, 하층 기관실 계기판에서 겔러 필드 출력 저하 경보가 15초간 울렸다. 격벽 너머 서리가 서늘하게 내려앉았다.`,
      choices: [
        {
          label: "[의지 · 지성] 예비 축전기 회로를 연결하고 승무원들의 공황을 막는다",
          check: { stat: ctx.tree === "navis_navigator" || ctx.tree === "psyker" ? "WP" : "Int", diff: -5 },
          success: {
            text: "결계가 즉시 안정되며 이마테리움의 그림자가 격벽을 뚫지 못하고 물러났다.",
            stats: { WP: 1, Int: 1 }
          },
          fail: {
            text: "잠깐 스민 냉기와 환각 속에 뼈가 시리는 충격과 워프의 흔적을 입었다.",
            wounds: -8,
            corruption: ctx.incorruptible ? 0 : 3
          }
        },
        {
          label: "방화 격벽을 신속히 내려 비필수 구획을 격리하고 안정을 기다린다",
          effect: {
            text: "함선 표준 교범에 따라 피해를 외곽 격벽 선에서 깔끔히 차단했다.",
            stats: { Ag: 1 }
          }
        }
      ],
      source: "Rogue Trader: Stars of Inequity"
    })
  },
  {
    id: "stl_shrine_pilgrim_influx",
    category: "신앙 · 성소",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isChaos &&
      !ctx.tagSet.has("dreadnought") &&
      Boolean(ctx.caps.hasCivicMarkets) &&
      !["voidborn", "krieg", "mars", "baal", "fenris", "catachan", "generic_feral"].includes(ctx.world.id) &&
      (["ecclesiarchy", "sororitas", "living_saint"].includes(ctx.tree) || ctx.tagSet.has("pious")),
    build: (ctx) => ({
      title: `${ctx.worldName} 성소의 순례 행렬과 이단 징후`,
      reqLabel: "국교 · 신앙",
      text: `먼 성계에서 몰려온 수많은 순례자 인파 속에 수상한 변이 흔적과 미신적 부적을 숨긴 무리가 섞여 있다는 첩보가 들어왔다.`,
      choices: [
        {
          label: "[의지 판정] 성당 정문에서 순례자들을 일일이 축복하며 위장 이단자를 가려낸다",
          check: { stat: "WP", diff: -4 },
          success: {
            text: "이단 첩자들을 조용히 분리해 처단하고 선량한 순례자들에게는 흔들림 없는 신앙을 심어 주었다.",
            stats: { WP: 1, Fel: 1 },
            faith: 3
          },
          fail: {
            text: "검문 도중 광신도의 기습 단검에 찔려 부상을 입었으나 끝내 성소를 지켜 냈다.",
            wounds: -9
          }
        },
        {
          label: "성소 경비대를 증원 배치하고 순례자의 구호 물자 배급만 공정히 감독한다",
          effect: {
            text: "분란 없이 질서를 유지하며 순례자들에게 따뜻한 국과 기도를 나누어 주었다.",
            stats: { Fel: 1 },
            faith: 2,
            align: { humane: 2 }
          }
        }
      ],
      source: "Dark Heresy: Blood of Martyrs"
    })
  },
  {
    id: "stl_inquisition_whisper",
    category: "수사 · 치안",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.tagSet.has("ogryn") &&
      !ctx.tagSet.has("dreadnought") &&
      ["inquisition", "arbites", "commissariat", "officio_assassinorum"].includes(ctx.tree),
    build: (ctx) => ({
      title: `${ctx.worldName} 암호 밀고문 검증`,
      reqLabel: "수사 · 감찰",
      text: `[${ctx.title}] 앞으로 ${ctx.worldName} 유력 인사의 비밀 회합을 고발하는 익명의 암호 데이터슬레이트가 배달되었다. 진위 여부를 가려야 한다.`,
      choices: [
        {
          label: "[지성 판정] 필적과 보급 코드를 교차 대조해 함정인지 진실인지 파헤친다",
          check: { stat: "Int", diff: -6 },
          success: {
            text: "정교한 역정보 함정을 간파하고 오히려 진짜 역모자를 역추적하는 데 성공했다!",
            stats: { Int: 2, Inf: 1 },
            grantPreparedCheck: { label: "역첩보 우위", bonus: 6 }
          },
          fail: {
            text: "미끼 첩보를 쫓다 매복조의 기습을 받아 깊은 상처를 입고 철수했다.",
            wounds: -11
          }
        },
        {
          label: "즉각 출동하는 대신 감시 요원을 붙여 보름간 동태만 기록한다",
          effect: {
            text: "성급한 움직임을 피하고 확실한 물증이 모일 때까지 인내심을 지켰다.",
            stats: { WP: 1 }
          }
        }
      ],
      source: "Dark Heresy 2e: Enemies Within"
    })
  },
  {
    id: "stl_mechanicus_data_ghost",
    category: "기계교 · 기술",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.tagSet.has("ogryn") &&
      !ctx.tagSet.has("dreadnought") &&
      !["custodes", "grey_knights", "officio_assassinorum"].includes(ctx.tree) &&
      (ctx.tree === "mechanicus" || (ctx.caps.hasManufactorum && !ctx.isChaos)),
    build: (ctx) => ({
      title: "데이터 저장소의 유령 스크랩코드",
      reqLabel: "기계교 · 누스피어",
      text: `연결된 코지테이터 터미널에서 오래된 작업 기록을 덮어쓰는 정체불명의 변이 스크랩코드 조각이 발견되었다.`,
      choices: [
        {
          label: "[지성 판정] 성스러운 정화 리타니를 송출하며 오염 코드를 역컴파일해 소거한다",
          check: { stat: "Int", diff: -6 },
          success: {
            text: "유해 코드를 완벽히 격리하고 손상 직전의 고대 정비 매뉴얼을 복원해 냈다.",
            stats: { Int: 2 }
          },
          fail: {
            text: "신경 단자 역류로 심한 두통과 감전 상처를 입었다.",
            wounds: -9,
            corruption: ctx.incorruptible ? 0 : 1
          }
        },
        {
          label: "물리 회선을 즉시 절단하고 백업 양피지 기록으로 수동 전환한다",
          effect: {
            text: "무모한 접속을 피하고 종이와 잉크의 아날로그 장부로 안전을 지켜 냈다.",
            stats: { WP: 1 }
          }
        }
      ],
      source: "Codex: Adeptus Mechanicus"
    })
  },
  {
    id: "stl_noble_spire_intrigue",
    category: "정치 · 귀족",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isTranshuman &&
      !ctx.isChaos &&
      !ctx.tagSet.has("ogryn") &&
      !ctx.tagSet.has("dreadnought") &&
      !ctx.tagSet.has("disowned_noble") &&
      !["sororitas", "ecclesiarchy"].includes(ctx.tree) &&
      ctx.tree !== "officio_assassinorum" &&
      (ctx.worldTags.includes("hive") || ctx.worldTags.includes("ecumenopolis")) &&
      !["voidborn", "krieg", "mars", "baal", "fenris", "catachan", "generic_feral", "generic_forge", "generic_agri"].includes(ctx.world.id) &&
      (["command_elite", "apex_sovereign"].includes(ctx.roleBand) || ctx.tree === "governor" || ctx.tagSet.has("noble")),
    build: (ctx) => ({
      title: `${ctx.worldName} 첨탑 연회장의 조세 파벌 다툼`,
      reqLabel: "고위 정치",
      text: `${ctx.worldName} 상층 첨탑의 성대한 만찬에서 두 가문이 성간 항만 관세율과 방위세 면제권을 두고 날 선 신경전을 벌이고 있다.`,
      choices: [
        {
          label: "[권위 · 교섭] 양측 가주의 약점을 짚어 제국 국익에 맞는 합의안을 중재한다",
          check: { stat: "Inf", diff: -5 },
          success: {
            text: "양측 모두 그대의 정치적 수완에 고개를 숙이며 상당한 호의와 공물을 약속했다.",
            stats: { Inf: 2, Fel: 1 }
          },
          fail: {
            text: "어느 쪽 편도 완벽히 들지 못해 양측 가문의 불만을 사며 체면이 깎였다.",
            stats: { Inf: -2 }
          }
        },
        {
          label: "어느 파벌에도 서명하지 않고 관망하며 중립적 거리를 지킨다",
          effect: {
            text: "가문 간 진흙탕 싸움에 말려들지 않고 직책의 독립성을 유지했다.",
            stats: { Int: 1 }
          }
        }
      ],
      source: "Imperium Maledictum"
    })
  },
  {
    id: "stl_feral_beast_stalk",
    category: "변방 환경",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isTranshuman &&
      !ctx.tagSet.has("ogryn") &&
      !ctx.tagSet.has("dreadnought") &&
      !ctx.isVoid &&
      ctx.habitat !== "void" &&
      ctx.caps.climate !== "void" &&
      ctx.world.id !== "mars" &&
      !ctx.worldTags.includes("forge") &&
      !ctx.isKrieg &&
      ctx.caps.urbanLevel !== "hive" &&
      ctx.caps.urbanLevel !== "ecumenopolis" &&
      (["jungle", "ice", "volcanic", "irradiated"].includes(ctx.caps.climate) || ["none", "outpost"].includes(ctx.caps.urbanLevel)),
    build: (ctx) => ({
      title: `${ctx.worldName} 외곽 지대의 돌발 맹수와 악천후`,
      reqLabel: "변방 야생",
      text: `${ctx.worldName}의 거친 야외 순찰 중, 악천후 틈을 타 흉포한 토착 포식자 무리가 야영지 외곽으로 접근했다.`,
      choices: [
        {
          label: "[강인 · 사격] 조명탄을 터뜨리고 침착한 사격과 창검으로 무리를 몰아낸다",
          check: { stat: "BS", diff: -4 },
          success: {
            text: "우두머리 짐승을 정확히 쓰러뜨리자 나머지 무리가 어둠 속으로 도망쳤다.",
            stats: { BS: 1, T: 1 }
          },
          fail: {
            text: "거친 발톱과 독성 환경에 상처를 입고 나서야 겨우 무리를 쫓아냈다.",
            wounds: -12
          }
        },
        {
          label: "모닥불과 비상 방어막을 높이고 동이 틀 때까지 교전을 피한다",
          effect: {
            text: "불필요한 모험을 삼가고 체력과 탄약을 아끼며 밤을 넘겼다.",
            stats: { T: 1 }
          }
        }
      ],
      source: "Only War: Hammer of the Emperor"
    })
  },
  {
    id: "stl_chaos_warband_tribute",
    category: "카오스 · 암흑",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ["chaos_champion", "chaos_lord", "renegade_marine", "daemon_prince"].includes(ctx.career.id),
    build: (ctx) => ({
      title: "워밴드 내 전리품 분배와 야심가의 도전",
      reqLabel: "워밴드 내분",
      text: `함대 약탈품 분배 자리에서 야심 찬 부하 하나가 [${ctx.title}]의 권위에 노골적으로 도전하며 몫을 요구했다.`,
      choices: [
        {
          label: "[백병 · 공포] 본보기로 도전자를 제압해 워밴드의 서열을 다시 각인한다",
          check: { stat: "WS", diff: -5 },
          success: {
            text: "단숨에 도전자의 무기를 부러뜨리고 전리품과 충성을 모두 거머쥐었다.",
            stats: { WS: 1, Inf: 2 },
            align: { ruthless: 2 }
          },
          fail: {
            text: "처절한 결투 끝에 간신히 이겼으나 깊은 상처를 입어 위신이 흔들렸다.",
            wounds: -12,
            stats: { Inf: -1 }
          }
        },
        {
          label: "실속 없는 자존심 싸움 대신 적에게 보복할 약탈 목표를 던져 시선을 돌린다",
          effect: {
            text: "내부 분열을 외부 약탈 욕망으로 돌려 워밴드의 결속을 유지했다.",
            stats: { Int: 1, Inf: 1 }
          }
        }
      ],
      source: "Black Crusade Core Rulebook"
    })
  },
  {
    id: "stl_psyker_warp_echo",
    category: "사이킥 · 워프",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.tagSet.has("dreadnought") &&
      (ctx.tagSet.has("psyker") || ctx.tagSet.has("navigator") || ctx.tree === "psyker" || ctx.tree === "navis_navigator"),
    build: (ctx) => ({
      title: "이마테리움의 속삭임과 영적 공명",
      reqLabel: "사이킥 · 제3의 눈",
      text: `잠시 눈을 감은 사이 워프 너머에서 날카로운 공명파가 뇌리를 스쳤다. 먼 성계의 조난 신호일 수도, 악마의 유혹일 수도 있다.`,
      choices: [
        {
          label: "[의지 판정] 정신 장벽을 세운 채 주파수만 안전하게 해독한다",
          check: { stat: "WP", diff: -6 },
          success: {
            text: "유혹을 끊어 내고 인접 성계의 위급한 항해 경고만 정확히 건져 올렸다.",
            stats: { WP: 2, Int: 1 }
          },
          fail: {
            text: "정신 역류에 코피를 쏟으며 워프의 어두운 기운에 스쳤다.",
            wounds: -8,
            corruption: ctx.incorruptible ? 0 : 4
          }
        },
        {
          label: "즉시 정신 차폐 기도문을 외며 감응 통로를 완전히 닫아건다",
          effect: {
            text:
              (ctx.tree === "psyker" || ctx.tagSet.has("psyker")) &&
              !ctx.tagSet.has("grey_knight") &&
              ctx.tree !== "grey_knights"
                ? "위험한 호기심을 접고 영혼 결속의 제동을 단단히 지켰다."
                : "위험한 호기심을 접고 정신 방벽의 서약을 단단히 지켰다.",
            stats: { WP: 1 },
            corruption: -1
          }
        }
      ],
      source: "Dark Heresy: The Radical's Handbook"
    })
  },
  {
    id: "stl_transhuman_strike_briefing",
    category: "초인 전술",
    isEligible: (ctx) =>
      ctx.state.age >= 18 &&
      ctx.career.id !== "child" &&
      ctx.isTranshuman &&
      !ctx.isChaos &&
      !["custodes", "grey_knights", "living_saint"].includes(ctx.tree) &&
      !ctx.tagSet.has("living_saint") &&
      !ctx.tagSet.has("dreadnought") &&
      !ctx.tagSet.has("daemon_prince") &&
      ctx.world.id !== "terra",
    build: (ctx) => ({
      title: "전투 함대 전술 브리핑 — 강하 지점 논쟁",
      reqLabel: "초인 · 전술",
      text: `${ctx.worldName} 성역의 적 요새 공략을 앞두고, 무모한 정면 드롭 포드 강하와 측면 우회 침투 사이에서 작전 회의가 길어지고 있다.`,
      choices: [
        {
          label: "[지성 · 전술] 지형과 대공포 배치를 근거로 최적의 합동 타격안을 입안한다",
          check: { stat: "Int", diff: -5 },
          success: {
            text: "완벽한 양동 작전으로 적 대공망을 마비시키고 전우들과 함께 요새를 돌파했다.",
            stats: { Int: 1, WS: 1, Inf: 1 }
          },
          fail: {
            text: "예상보다 두터운 적 대공포화 속에 강행 착륙해 묵직한 전상을 입었다.",
            wounds: -12
          }
        },
        {
          label: "전열 선봉에 서서 침묵의 서약과 함께 무구를 최상 상태로 점검한다",
          effect: {
            text: "전투 교본에 충실히 따라 어떤 작전이 내려와도 돌파할 준비를 마쳤다.",
            stats: { WS: 1 },
            grantPreparedCheck: { label: "전투 형제단 준비", bonus: 5 }
          }
        }
      ],
      source: "Codex: Space Marines / Adeptus Custodes"
    })
  },
  {
    id: "stl_veteran_memory_lesson",
    category: "노련과 전수",
    isEligible: (ctx) =>
      ctx.state.age >= 45 &&
      ctx.career.id !== "child" &&
      !ctx.isChaos &&
      !ctx.isTranshuman &&
      !ctx.tagSet.has("ogryn") &&
      ctx.tree !== "officio_assassinorum",
    build: (ctx) => ({
      title: "후배 대원들의 실수와 노련한 조언",
      reqLabel: "중노년 · 경륜",
      text:
        ctx.isKrieg && ["militarum", "commissariat"].includes(ctx.tree)
          ? (ctx.isVoid
              ? `보충 병력으로 합류한 어린 크리그 신병들이 함상 전투 대기에서 연달아 실수를 저지르고 있다.`
              : `보충 병력으로 도착한 어린 크리그 신병들이 가혹한 참호 보수 작업에서 연달아 실수를 저지르고 있다.`)
          : `새로 배치된 젊은 대원들이 현장의 냉혹한 규율을 익히지 못해 위험한 실수를 반복하고 있다.`,
      choices: [
        {
          label: "[교섭 · 통솔] 오랜 경험에서 우러나온 실전 요령을 차분히 전수한다",
          check: { stat: ctx.isKrieg && ["militarum", "commissariat"].includes(ctx.tree) ? "WP" : "Fel", diff: -2 },
          success: {
            text: "어린 대원들이 곧바로 안정을 되찾고 빈틈없는 움직임으로 보답했다.",
            stats: ctx.isKrieg && ["militarum", "commissariat"].includes(ctx.tree) ? { WP: 1, Inf: 1 } : { Fel: 1, Inf: 1 },
            align: ctx.isKrieg && ["militarum", "commissariat"].includes(ctx.tree) ? {} : { humane: 2 }
          },
          fail: {
            text: "고된 현장 시범 도중 옛 상처가 쑤셔 잠시 숨을 골라야 했다.",
            wounds: -6
          }
        },
        {
          label: "규율 위반 사례만 기록해 교관에게 넘기고 본인의 임무에 집중한다",
          effect: {
            text: "엄정한 원칙대로 분담을 처리하고 맡은 임무를 차질 없이 완수했다.",
            stats: { Int: 1 },
            align: { dogmatic: 1 }
          }
        }
      ],
      source: "Only War / Imperial Guard Lore"
    })
  },
  {
    id: "stl_scholar_archive_cipher",
    category: "기록보관소 · 학문",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isChaos &&
      !ctx.tagSet.has("ogryn") &&
      !ctx.tagSet.has("dreadnought") &&
      !["none", "outpost"].includes(ctx.caps.urbanLevel) &&
      !["baal", "fenris", "catachan", "generic_feral"].includes(ctx.world.id) &&
      (["lore", "politics"].includes(ctx.state.focus) || ["administratum", "inquisition", "mechanicus", "ecclesiarchy"].includes(ctx.tree)),
    build: (ctx) => ({
      title: `${ctx.worldName} 서고 깊숙한 곳의 소실 문서`,
      reqLabel: "서고 · 학문",
      text: `먼지 쌓인 ${ctx.worldName} 기록보관소 서가 구석에서 수백 년 전 성전 당시의 낡은 보급·인명 부록이 발견되었다.`,
      choices: [
        {
          label: "[지성 판정] 낡은 고대 고딕어 암호를 복원해 유용한 정보를 건진다",
          check: { stat: "Int", diff: -4 },
          success: {
            text: "잊힌 성역의 안전 항로와 숨겨진 가문 채권 기록을 찾아내 큰 평가를 받았다.",
            stats: { Int: 2, Inf: 1 }
          },
          fail: {
            text: "밤샘 해독 끝에 눈만 혹사시켰을 뿐 종이가 바스라져 내용을 놓쳤다.",
            wounds: -5
          }
        },
        {
          label: "기록을 정식 목록에 등재한 뒤 봉인해 본래 절차대로 넘긴다",
          effect: {
            text: "법과 절차를 지킨 꼼꼼한 서기관의 태도로 윗선의 신뢰를 얻었다.",
            stats: { Int: 1 }
          }
        }
      ],
      source: "Dark Heresy 2e: Lore & Investigation"
    })
  },
  {
    id: "stl_distant_echo_rumor",
    category: "성역 소식",
    isEligible: (ctx) =>
      ctx.state.age >= 16 &&
      ctx.career.id !== "child" &&
      !ctx.isChaos &&
      !ctx.isTranshuman &&
      !ctx.isKrieg &&
      ctx.tree !== "officio_assassinorum" &&
      Boolean(ctx.caps.hasSpaceportTraffic) &&
      (Object.keys(ctx.state.worldLedger || {}).some((wid) => wid !== ctx.world.id) ||
        (ctx.state.visitedWorlds || []).some((wid) => wid !== ctx.world.id)),
    build: (ctx) => {
      const ledgerKeys = Object.keys(ctx.state.worldLedger || {});
      const pastWid = ledgerKeys.find((k) => k !== ctx.world.id) || (ctx.state.visitedWorlds || []).find((k) => k !== ctx.world.id) || ctx.world.id;
      const pastWorldName = ctx.getWorld(pastWid).name;
      const fromVoid = pastWid === "voidborn";
      const toVoid = ctx.world.id === "voidborn";
      const recvPlace = toVoid ? "이 함대" : ctx.worldName;
      return {
        title: fromVoid
          ? "성간 함대 시절의 옛 전우와 상인의 소식"
          : `${pastWorldName}에서 건너온 옛 전우와 상인의 소식`,
        reqLabel: "성간 인연 · 여운",
        text: fromVoid
          ? `성간 화물선 편으로 그대가 한때 몸담았던 함대 항로의 근황과 옛 승무원 지인들의 안부 소문이 ${recvPlace}까지 건너왔다.`
          : `${pastWorldName} 방면 화물선 편으로 그대가 한때 머물던 성역의 근황과 낡은 지인들의 안부 소문이 ${recvPlace}까지 건너왔다.`,
        choices: [
          {
            label: "[교섭 판정] 순회 상인·사관과 이야기를 나누며 타 성역의 최신 정세를 파악한다",
            check: { stat: "Fel", diff: -2 },
            success: {
              text: fromVoid
                ? "성간 항로의 변동을 미리 파악하고 유용한 성간 인맥을 한 줄 더 얻었다."
                : `${pastWorldName}의 변동을 미리 파악하고 유용한 성간 인맥을 한 줄 더 얻었다.`,
              stats: { Fel: 1, Int: 1 },
              grantPreparedCheck: { label: "성간 정세 안목", bonus: 5 }
            },
            fail: {
              text: "과장된 선원들의 소문만 잔뜩 듣고 소득 없이 주점을 나왔다.",
              stats: { Inf: -1 }
            }
          },
          {
            label: fromVoid
              ? "성간 함대 시절을 짧게 회상하고 현재의 임무에 마음을 모은다"
              : `${pastWorldName} 시절을 짧게 회상하고 현재의 임무에 마음을 모은다`,
            effect: {
              text: "지나온 별들의 기억을 가슴에 묻고 오늘 맡은 자리에서 기운을 얻었다.",
              stats: { WP: 1 }
            }
          }
        ],
        source: "Imperium Maledictum: Macharian Sector"
      };
    }
  },
  {
    id: "stl_imperial_nihilus_blackout",
    category: "니힐루스 · 생존",
    isEligible: (ctx) =>
      ctx.state.age >= 14 &&
      ctx.career.id !== "child" &&
      !ctx.isChaos &&
      !ctx.tagSet.has("daemon_prince") &&
      ctx.tagSet.has("imperial_nihilus"),
    build: (ctx) => ({
      title: "암흑 제국의 등화 관제와 물자 부족",
      reqLabel: "임페리움 니힐루스",
      text: `아스트로노미칸의 빛이 닿지 않는 암흑 제국 성역에서 보급선 도착이 또 연기되었다. ${ctx.worldName} 전역에 긴장감이 감돈다.`,
      choices: [
        {
          label: "[의지 판정] 암흑 속에서도 흔들리지 않고 구호품과 연료 배급을 지켜 낸다",
          check: { stat: "WP", diff: -5 },
          success: {
            text: "절망이 번지기 전에 질서를 바로 세워 고립된 성역을 버텨 낼 힘을 지켰다.",
            stats: { WP: 2, Inf: 1 },
            faith: ctx.isChaos ? 0 : 2
          },
          fail: {
            text: "부족한 보급과 고립 스트레스 속에 체력이 급격히 깎여 나갔다.",
            wounds: -10
          }
        },
        {
          label: "예비 전지와 구명 식량을 아껴 최악의 장기 고립에 대비한다",
          effect: {
            text: "묵묵히 비축 물자를 점검하며 다음 구원 함대가 닿을 날을 대비했다.",
            stats: { T: 1 }
          }
        }
      ],
      source: "Spear of the Emperor / Imperium Nihilus"
    })
  },
  {
    id: "stl_knight_oath_duel",
    category: "무예 · 명예",
    isEligible: (ctx) =>
      ctx.state.age >= 16 &&
      ctx.career.id !== "child" &&
      !ctx.isChaos &&
      !ctx.isTranshuman &&
      ctx.tree !== "officio_assassinorum" &&
      ctx.tree !== "custodes" &&
      !ctx.tagSet.has("dreadnought") &&
      ["imperial_knight", "militarum", "commissariat", "sororitas"].includes(ctx.tree),
    build: (ctx) => ({
      title: `${ctx.worldName} 주둔지 명예 결투 신청`,
      reqLabel: "무관 · 기사도",
      text: `합동 훈련 도중 타 연대 또는 타 가문의 자존심 강한 전사가 [${ctx.title}]에게 비살상 모의 결투를 청해 왔다.`,
      choices: [
        {
          label: "[백병 판정] 정정당당히 무구를 겨루어 실력과 품격을 증명한다",
          check: { stat: "WS", diff: -4 },
          success: {
            text: "깔끔한 합 끝에 상대를 제압하고 서로의 실력을 인정하는 악수를 나누었다.",
            stats: { WS: 1, Inf: 1 }
          },
          fail: {
            text: "목검과 모의 충격봉에 갈비뼈를 얻어맞아 며칠간 의무실을 찾아야 했다.",
            wounds: -8
          }
        },
        {
          label: "헛된 승부욕을 사양하고 실전 장비 정비와 전술 토의로 대신한다",
          effect: {
            text: "체면을 구기지 않으면서도 쓸데없는 부상 위험을 피했다.",
            stats: { WP: 1 }
          }
        }
      ],
      source: "Codex: Imperial Knights / Astra Militarum"
    })
  }
];

export function createStoryletEngineModule(deps) {
  const { getWorld, getCareer, getCareerDisplayTitle, isIncorruptibleState, pickWeighted } = deps;

  function pickDynamicStorylet(state, reqCtx = null, opts = {}) {
    if (!state || !state.alive || state.pendingEvent || (state.age || 0) < 14 || state.careerId === "child") return null;
    const ctx = buildContext(state, reqCtx, {
      getWorld,
      getCareer,
      getCareerDisplayTitle,
      isIncorruptibleState
    });
    const recent = Array.isArray(state.recentStorylets) ? state.recentStorylets : [];
    const recentSet = new Set(recent);

    // 1. 030.M42+ 활성 은하 위기 Storylet (활성 위기 중 성인기 1회 이상 자연 발동 보장)
    if (state.activeEpoch && !opts.skipEpoch) {
      const epTpl = EPOCH_STORYLETS.find(
        (s) => s.epochId === state.activeEpoch.id && !recentSet.has(s.id) && s.isEligible(ctx)
      );
      if (epTpl && ((state.activeEpoch.beatsSeen || 0) === 0 || (opts.quietAdultQ || 0) >= 8 || Math.random() < 0.35)) {
        state.activeEpoch.beatsSeen = (state.activeEpoch.beatsSeen || 0) + 1;
        state.recentStorylets = [epTpl.id, ...recent].slice(0, 8);
        const built = epTpl.build(ctx);
        return Object.assign(
          {
            id: `${epTpl.id}_${state.year}`,
            isTimeline: false,
            isEpochStorylet: true,
            category: epTpl.category
          },
          built
        );
      }
    }

    // 2. 기존 centenarianOps.js (100세+ 초장수 · 데몬 프린스 · 초인/원로/이단 베테랑 폴백) 위임
    if (opts.centEligible) {
      const centEv = createDynamicCentenarianEvent(
        state,
        reqCtx,
        { getWorld, getCareer, isIncorruptibleState },
        {
          allowEarlyChaosFallback: Boolean(opts.allowEarlyChaosFallback),
          allowVeteranFallback: Boolean(opts.allowVeteranFallback),
          cooldownYears: Number.isFinite(opts.cooldownYears) ? opts.cooldownYears : 4
        }
      );
      if (centEv) return centEv;
    }

    // 3. 전 연령·전 직군·전 행성 일반 Storylet 18종 (정적 풀 고갈 또는 조용한 기간 피티 구간 보조)
    if (opts.allowGeneral === false) return null;
    const allEligible = GENERAL_STORYLETS.filter((s) => s.isEligible(ctx));
    if (allEligible.length === 0) return null;
    const fresh = allEligible.filter((s) => !recentSet.has(s.id));
    let pool = [];
    if (fresh.length > 0) {
      pool = fresh;
    } else if (allEligible.length >= 2 && (opts.quietAdultQ || 0) >= 8) {
      const shortBan = new Set(recent.slice(0, Math.min(3, allEligible.length - 1)));
      pool = allEligible.filter((s) => !shortBan.has(s.id));
    } else if (allEligible.length === 1 && (opts.quietAdultQ || 0) >= 12) {
      pool = allEligible;
    } else {
      return null;
    }
    if (pool.length === 0) return null;
    const weighted = pool.map((item) => ({ item, w: 1 }));
    const picked = typeof pickWeighted === "function"
      ? pickWeighted(weighted, "w").item
      : pool[Math.floor(Math.random() * pool.length)];
    state.recentStorylets = [picked.id, ...recent].slice(0, 8);
    const built = picked.build(ctx);
    return Object.assign(
      {
        id: `${picked.id}_${state.year}`,
        isTimeline: false,
        isStorylet: true,
        category: picked.category
      },
      built
    );
  }

  return {
    GENERAL_STORYLETS,
    EPOCH_STORYLETS,
    pickDynamicStorylet
  };
}
