import type { ChapterScenario } from "../../types";

export const V4_CHAPTERS_INQ_ASTARTES: ChapterScenario[] = [
  // ===== 이단심문소 6선 =====
  {
    id: "ch_s1b_inq_xenos_smugglers",
    title: "오르도 제노스의 암시장 잠입",
    archetypes: ["inquisition"],
    minAge: 18,
    maxAge: 42,
    preferredBondRelations: ["comrade", "cohort"],
    source: "Dark Heresy: Ordo Xenos, Lexicanum: Cold Trade",
    beats: [
      {
        beatIndex: 0,
        title: "금지된 유물 경매장",
        text: "궤도 자유항구의 하층 창고에서 외계 유물을 거래하는 암시장 경매가 열렸다. 아엘다리 영혼석과 정체불명의 외계 화기가 천막 아래 놓여 있고, 위장 상인으로 잠입한 {bond:이/가} 눈짓으로 경비대의 사각을 알린다.",
        choices: [
          {
            id: "s1b_inq_xenos_gamble_ledger",
            label: "상선 중개인으로 위장 접근해 밀수단의 전체 선적 장부를 빼돌린다",
            costSummary: "극한 판정 지략, 성공 시 권한과 지략 크게 상승, 실패 시 신분 노출로 부상",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 58,
            outcomeText: "경매장의 소란을 틈타 장부 원본을 복제해 냈다. 배후에 행성 세관 고위직이 얽혀 있음이 드러났다.",
            delta: { standing: 18, aptitudePoints: { cunning: 12 }, bondTrustDelta: 8, nextBeatIndex: 1 },
            failText: "밀수단 경호원에게 발각되어 총격전 끝에 빠져나왔으나, 찢어진 장부 조각에서 배후의 실마리는 건졌다.",
            failDelta: { body: -12, standing: -4, aptitudePoints: { cunning: 4 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_xenos_arbites_raid",
            label: "아뎁투스 아르비테스 기동대에 좌표를 보내 경매장을 즉각 급습한다",
            costSummary: "육신 -8, 입지 +14, 신앙 +6",
            mode: "tradeoff",
            discountedByAspectId: "asp_sharp_eye",
            outcomeText: "충격탄이 터지며 경매장이 아수라장이 되었고, 현장에서 외계 유물 상자 세 개를 압수했다.",
            delta: { body: -8, standing: 14, faith: 6, nextBeatIndex: 1 },
            discountedText: "예리한 관찰로 탈출로를 미리 봉쇄해 부상 없이 밀수단 간부들을 생포하고 증거를 확보했다.",
            discountedDelta: { body: -2, standing: 18, faith: 8, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_xenos_protect_bond",
            label: "{bond:을/를} 먼저 안전가옥으로 빼돌리고 외곽 감시선만 유지한다",
            costSummary: "결속 신뢰 크게 상승, 육신 -4, 지략 단련",
            mode: "tradeoff",
            outcomeText: "현장 급습은 미뤘지만 {bond:은/는} 무사히 복귀했고, 추적 발신기를 붙인 상선 한 척이 배후로 향하기 시작했다.",
            delta: { body: -4, bondTrustDelta: 16, aptitudePoints: { cunning: 8 }, standing: 6, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "세관 청사의 결산",
        text: "추적 끝에 외계 밀수망의 최종 비호자가 행성 궤도 세관장임이 확인되었다. 세관 경비대가 항구 도크를 봉쇄하기 전에 결단을 내려야 한다.",
        choices: [
          {
            id: "s1b_inq_xenos_gamble_rosette",
            label: "오르도 제노스 로제트를 내밀어 세관 청사를 통째로 접수하고 주동자를 압송한다",
            costSummary: "극한 판정 권위, 성공 시 입지 +24 및 승급, 실패 시 정치적 반발로 입지 하락",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 56,
            outcomeText: "이단심문소의 문장 앞에서 세관 경비대가 일제히 무기를 내려놓았다. 밀수망은 뿌리째 뽑혔다.",
            delta: { standing: 24, promoteRank: true, aptitudePoints: { authority: 12 }, nextBeatIndex: "end" },
            failText: "세관장이 귀족 후견인들을 동원해 심문 절차를 지연시켰고, 긴 법정 다툼 끝에 감시선이 깎였다.",
            failDelta: { standing: -12, body: -6, nextBeatIndex: "end" }
          },
          {
            id: "s1b_inq_xenos_burn_cargo",
            label: "{bond:와/과} 함께 압수한 외계 유물을 즉각 소각하고 잔당을 조용히 처단한다",
            costSummary: "신앙 +12, 결속 신뢰 +10, 육신 -6, 입지 +10",
            mode: "tradeoff",
            outcomeText: "정화의 불꽃이 항구 밤하늘을 비추는 동안, 밀수단의 핵심 자금책들이 흔적도 없이 사라졌다.",
            delta: { faith: 12, bondTrustDelta: 10, body: -6, standing: 10, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_inq_malleus_host",
    title: "오르도 말레우스와 사슬에 묶인 숙주",
    archetypes: ["inquisition"],
    minAge: 24,
    maxAge: 62,
    preferredBondRelations: ["comrade", "cohort"],
    source: "Codex: Daemonhunters, Dan Abnett: Malleus",
    beats: [
      {
        beatIndex: 0,
        title: "은빛 결계 안의 속삭임",
        text: "지하 심문실의 은빛 육망성 결계 안에 악마가 깃든 숙주가 사슬에 묶여 있다. 성계가 불타기 전에 소환 의식의 진원지를 캐내야 하지만, 숙주는 {bond}의 숨겨진 약점을 읊조리며 정신을 파고든다.",
        choices: [
          {
            id: "s1b_inq_malleus_forbidden_probe",
            label: "결계를 한 겹 늦추고 금기의 심문술로 악마의 진명과 좌표를 억지로 뽑아낸다",
            costSummary: "워프 오염 +18 점화, 입지 +16, 지략 크게 상승",
            mode: "tradeoff",
            discountedByAspectId: "asp_radical_dossier",
            outcomeText: "귀를 찢는 비명 끝에 소환 제단의 위치가 드러났으나, 차가운 워프의 잔향이 손끝에 스며들었다.",
            delta: { corruption: 18, standing: 16, aptitudePoints: { cunning: 14 }, nextBeatIndex: 1 },
            discountedText: "급진파 비밀 수첩의 구속 문양을 덧그려 오염을 줄이면서도 소환사의 정체까지 완벽히 알아냈다.",
            discountedDelta: { corruption: 11, standing: 20, aptitudePoints: { cunning: 16 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_malleus_pure_exorcism",
            label: "황제의 구마 성가를 읊으며 은말뚝으로 결계를 조이고 정석 심문을 강행한다",
            costSummary: "육신 -10, 신앙 +14, 입지 +10, 오염 차단",
            mode: "tradeoff",
            discountedByAspectId: "asp_devout_heart",
            outcomeText: "열두 시간의 고된 구마 끝에 숙주가 무너지며 지하 납골당의 위치를 토해 냈다.",
            delta: { body: -10, faith: 14, standing: 10, nextBeatIndex: 1 },
            discountedText: "흔들리지 않는 신앙의 기도로 악마의 속삭임을 단숨에 잠재우고 온전한 상태로 단서를 얻었다.",
            discountedDelta: { body: -4, faith: 18, standing: 14, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_malleus_gamble_will",
            label: "{bond:와/과} 의지를 맞대고 악마의 정신 침투를 역으로 억눌러 기억을 읽는다",
            costSummary: "극한 판정 권위, 성공 시 입지 +20 및 신앙과 결속 상승, 실패 시 부상과 오염 점화",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 54,
            outcomeText: "두 사람의 강철 같은 의지가 결계를 압도하자 악마가 비명을 지르며 소환 진원지를 드러냈다.",
            delta: { standing: 20, faith: 10, bondTrustDelta: 14, aptitudePoints: { authority: 10 }, nextBeatIndex: 1 },
            failText: "역풍에 코피가 터지며 쓰러졌고, 불길한 환영이 머릿속에 새겨졌으나 납골당의 표식만은 기억해 냈다.",
            failDelta: { body: -14, corruption: 12, bondTrustDelta: 4, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "납골당의 제단",
        text: "하층 구역의 버려진 납골당에서 이단 소환사들이 피의 제단을 완성하기 직전이다. 지금 끊어 내지 못하면 행성 전체가 악마 침공에 휘말린다.",
        choices: [
          {
            id: "s1b_inq_malleus_gamble_assault",
            label: "축성된 화염방사기와 볼트 피스톨을 들고 제단 중앙으로 직접 돌입한다",
            costSummary: "극한 판정 무력, 성공 시 입지 +24 및 승급, 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 58,
            outcomeText: "성화된 불길이 제단을 덮치며 소환 의식이 산산조각 났다. 오르도 말레우스가 너의 공적을 높이 샀다.",
            delta: { standing: 24, promoteRank: true, aptitudePoints: { might: 12 }, faith: 8, nextBeatIndex: "end" },
            failText: "소환수의 발톱에 깊은 상처를 입었으나, 끝내 폭약을 터뜨려 균열이 열리기 전에 제단을 무너뜨렸다.",
            failDelta: { body: -20, standing: 8, faith: 4, nextBeatIndex: "end" }
          },
          {
            id: "s1b_inq_malleus_seal_burn",
            label: "납골당 출입구를 봉쇄한 뒤 성유와 소이탄을 쏟아부어 구획째 정화한다",
            costSummary: "신앙 +12, 입지 +12, 결속 신뢰 +8, 육신 -6",
            mode: "tradeoff",
            outcomeText: "불길이 사흘 밤낮을 타올랐다. 내부의 증인은 남지 않았지만 악마의 문은 영원히 닫혔다.",
            delta: { faith: 12, standing: 12, bondTrustDelta: 8, body: -6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_inq_hereticus_audit",
    title: "오르도 헤레티쿠스의 총독궁 감사",
    archetypes: ["inquisition"],
    minAge: 26,
    maxAge: 65,
    preferredBondRelations: ["comrade", "family"],
    source: "Dark Heresy: Ordo Hereticus, Imperium Maledictum",
    beats: [
      {
        beatIndex: 0,
        title: "십일조 장부와 미등록 사이커",
        text: "십일조 축소 보고와 미등록 사이커 은닉 혐의를 받는 행성 총독궁에 감사단으로 입성했다. 총독은 화려한 연회 뒤에 사병을 숨겨 두었고, {bond}의 연고가 있는 하층 구역 주민들이 강제 노역 인질처럼 얽혀 있다.",
        choices: [
          {
            id: "s1b_inq_hereticus_gamble_infiltrate",
            label: "연회 틈을 타 총독의 비밀 서고에 잠입해 이중 장부와 사이커 명부를 훔쳐 낸다",
            costSummary: "극한 판정 지략, 성공 시 입지 +22 및 지략 상승, 실패 시 매복 부상과 입지 하락",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 60,
            outcomeText: "암호 금고에서 빼낸 명부에는 검은 함선에 넘기지 않은 사이커 서른 명의 이름이 적혀 있었다.",
            delta: { standing: 22, aptitudePoints: { cunning: 12 }, nextBeatIndex: 1 },
            failText: "경비 서비터의 기습에 어깨를 다쳐 물러났으나, 압수한 전표 몇 장만으로 총독의 횡령을 입증했다.",
            failDelta: { body: -14, standing: -6, aptitudePoints: { cunning: 4 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_hereticus_freeze_power",
            label: "아뎁투스 아드미니스트라툼 감사관들을 소집해 총독의 행정권을 공개 정지시킨다",
            costSummary: "입지 +14, 신앙 +6, 결속 신뢰 하락",
            mode: "tradeoff",
            discountedByAptitude: { key: "authority", minRank: 2 },
            outcomeText: "공식 심문 칙령이 선포되자 총독궁이 얼어붙었으나, 혼란 속에서 하층 구역이 보복 단속을 당했다.",
            delta: { standing: 14, faith: 6, bondTrustDelta: -10, aptitudePoints: { authority: 8 }, nextBeatIndex: 1 },
            discountedText: "압도적인 심문 권위로 행성 방위군 장교단까지 즉각 장악해 하층 구역의 피해를 최소화했다.",
            discountedDelta: { standing: 20, faith: 8, bondTrustDelta: -2, aptitudePoints: { authority: 12 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_hereticus_evacuate_first",
            label: "{bond}의 구역 주민들을 먼저 안전 구획으로 빼돌린 뒤 포위망을 좁힌다",
            costSummary: "결속 신뢰 +16, 육신 -6, 입지 -4",
            mode: "tradeoff",
            outcomeText: "증거 일부가 소각될 시간을 내주었지만, {bond:은/는} 무고한 이웃들을 살려 준 결단에 깊이 고마워했다.",
            delta: { bondTrustDelta: 16, body: -6, standing: -4, faith: 6, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "반역의 첨탑",
        text: "죄상이 드러난 총독이 사병대를 이끌고 첨탑 통신국을 점거하며 제국에 맞선 반란을 선포했다.",
        choices: [
          {
            id: "s1b_inq_hereticus_sororitas_purge",
            label: "아뎁타 소로리타스 파견대와 함께 총독궁을 정면 제압하고 총독을 공개 처형한다",
            costSummary: "입지 +20, 신앙 +14, 육신 -12",
            mode: "tradeoff",
            outcomeText: "볼터와 화염의 행진 끝에 반역자 총독의 목이 광장에 걸렸고, 은닉되었던 사이커들은 검은 함선으로 이송되었다.",
            delta: { standing: 20, faith: 14, body: -12, nextBeatIndex: "end" }
          },
          {
            id: "s1b_inq_hereticus_gamble_coup",
            label: "총독 근위대장에게 사면장을 제시해 내부 반란을 유도하고 무혈 진압한다",
            costSummary: "극한 판정 권위, 성공 시 입지 +24 및 권위와 결속 상승, 실패 시 시가전 중상",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 56,
            outcomeText: "사면장과 이단심문소의 위압 앞에서 근위대장이 스스로 총독을 포박해 문을 열었다.",
            delta: { standing: 24, aptitudePoints: { authority: 14 }, bondTrustDelta: 10, nextBeatIndex: "end" },
            failText: "교섭이 결렬되어 사흘간의 치열한 첨탑 시가전을 치른 뒤에야 통신국을 되찾았다.",
            failDelta: { body: -18, standing: 6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_inq_conclave_clash",
    title: "콘클라베의 정통파와 급진파",
    archetypes: ["inquisition"],
    minAge: 30,
    maxAge: 72,
    preferredBondRelations: ["comrade", "cohort"],
    source: "Dan Abnett: Hereticus, Dark Heresy: The Radical's Handbook",
    beats: [
      {
        beatIndex: 0,
        title: "검은 원탁의 표결",
        text: "서브섹터 이단심문관 콘클라베가 열렸다. 성계를 위협하는 카오스 함대를 막기 위해 압수한 외계 장치를 역이용하자는 급진파와 전원 화형을 외치는 정통파가 정면으로 맞섰고, {bond:은/는} 너의 표결에 따라 숙청 대상이 될 수도 있다.",
        choices: [
          {
            id: "s1b_inq_conclave_puritan",
            label: "정통파 원로들의 손을 들어 급진파 심문관 탄핵안에 서명한다",
            costSummary: "신앙 +16, 입지 +12, 결속 신뢰 -12",
            mode: "tradeoff",
            outcomeText: "교리의 순결은 지켜졌고 정통파의 신임을 얻었지만, 현장의 실용 노선을 따르던 {bond:와/과} 깊은 골이 파였다.",
            delta: { faith: 16, standing: 12, bondTrustDelta: -12, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_conclave_radical",
            label: "급진파의 실용 노선을 옹호하며 현장 전과 보고서로 정통파를 반박한다",
            costSummary: "워프 오염 +10, 입지 +16, 지략 +12",
            mode: "tradeoff",
            discountedByAspectId: "asp_radical_dossier",
            outcomeText: "원탁에 침묵이 흐른 끝에 제한적 활용안이 통과되었으나, 정통파 감찰관들의 차가운 시선이 꽂혔다.",
            delta: { corruption: 10, standing: 16, aptitudePoints: { cunning: 12 }, bondTrustDelta: 8, nextBeatIndex: 1 },
            discountedText: "급진파 비밀 수첩에 정리된 과거 정통파의 이중 잣대까지 짚어내어 오염 부담을 줄이며 표결을 이끌었다.",
            discountedDelta: { corruption: 4, standing: 20, aptitudePoints: { cunning: 14 }, bondTrustDelta: 10, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_conclave_gamble_broker",
            label: "양측의 비밀 약점을 쥔 중재파로 나서 표결 의제를 내 쪽으로 뒤집는다",
            costSummary: "극한 판정 지략, 성공 시 입지 +24 및 권위와 결속 상승, 실패 시 양측 반발로 입지 추락",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 55,
            outcomeText: "정통파와 급진파 모두가 너의 중재안을 받아들일 수밖에 없었고, 콘클라베 내 위상이 크게 올랐다.",
            delta: { standing: 24, aptitudePoints: { authority: 10, cunning: 8 }, bondTrustDelta: 10, nextBeatIndex: 1 },
            failText: "기밀을 쥔 정황이 들통나 양측 모두에게 경계 대상으로 찍히며 권한선이 크게 깎였다.",
            failDelta: { standing: -14, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "숙소 복도의 자객단",
        text: "표결이 끝난 밤, 패배한 파벌이 보낸 데스 컬트 자객들과 전투 서비터가 숙소 복도로 은밀히 들이닥쳤다.",
        choices: [
          {
            id: "s1b_inq_conclave_gamble_ambush",
            label: "{bond:와/과} 등을 맞대고 자객단을 역포위해 생포한 뒤 배후를 콘클라베에 폭로한다",
            costSummary: "극한 판정 무력, 성공 시 입지 +24 및 승급, 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 58,
            outcomeText: "암살 시도자의 문장을 콘클라베 원탁 위에 던지자 반대파의 정치적 생명이 그 자리에서 끝났다.",
            delta: { standing: 24, promoteRank: true, bondTrustDelta: 14, aptitudePoints: { might: 10 }, nextBeatIndex: "end" },
            failText: "독검에 깊은 상처를 입은 채 자객을 물리쳤고, 배후는 꼬리를 잘라내어 끝내 잡지 못했다.",
            failDelta: { body: -18, standing: 4, nextBeatIndex: "end" }
          },
          {
            id: "s1b_inq_conclave_evade",
            label: "비상 차단문을 가동해 자객단을 따돌리고 기밀 서류만 챙겨 성계 밖으로 피신한다",
            costSummary: "육신 -8, 지략 +10, 입지 +8",
            mode: "tradeoff",
            discountedByAspectId: "asp_iron_nerves",
            outcomeText: "연막 속을 냉정하게 빠져나가 정박 중이던 고속정에 올랐다. 살아남은 자가 다음 심문을 지휘한다.",
            delta: { body: -8, aptitudePoints: { cunning: 10 }, standing: 8, nextBeatIndex: "end" },
            discountedText: "강철 같은 침착함으로 추격자의 동선을 역추적해 상처 하나 없이 기밀과 배후 명단을 함께 챙겼다.",
            discountedDelta: { body: -2, aptitudePoints: { cunning: 14 }, standing: 14, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_inq_sealed_archive",
    title: "오르도 봉인 서고의 금지된 열쇠",
    archetypes: ["inquisition"],
    minAge: 28,
    maxAge: 74,
    preferredBondRelations: ["comrade", "cohort"],
    source: "Dark Heresy: Book of Judgement, Lexicanum: Inquisition",
    beats: [
      {
        beatIndex: 0,
        title: "칠중 납봉인 금고",
        text: "오르도 본산 지하의 칠중 납봉인 서고에 들어섰다. 수백 년 전 실종된 심문관이 남긴 이단 결사 연쇄 명부가 눈앞에 있지만, 금고 자물쇠는 기이한 워프 방어 술식으로 잠겨 있다. 밖에서는 {bond:이/가} 순찰 서비터의 시선을 끌며 시간을 벌어 주고 있다.",
        choices: [
          {
            id: "s1b_inq_archive_trial_secret",
            label: "그림자 심문관 시련에서 익힌 봉인 해제 술식으로 오염 없이 기밀 명부를 통째로 해독한다",
            costSummary: "입지 +28, 지략 +16, 신앙 +8, 결속 신뢰 +12, 오염 없음",
            mode: "tradeoff",
            requiredTrialId: "trial_radical_edge",
            outcomeText: "금지된 경계를 걸어 본 자만이 아는 역술식으로 납봉인을 소리 없이 열었다. 서고의 방어 기제는 잠잠했고, 수 세기 묵은 이단 결사의 계보가 온전히 손에 들어왔다.",
            delta: { standing: 28, aptitudePoints: { cunning: 16 }, faith: 8, bondTrustDelta: 12, nextBeatIndex: "end" }
          },
          {
            id: "s1b_inq_archive_gamble_bypass",
            label: "해독 장치를 수동으로 우회해 핵심 암호문만 빠르게 베껴 낸다",
            costSummary: "극한 판정 지략, 성공 시 입지 +22 및 지략 상승, 실패 시 방어 술식 역류로 부상과 오염",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 54,
            outcomeText: "경보가 울리기 직전 핵심 명부를 필사하고 서고를 빠져나왔다. {bond:와/과} 합류한 뒤 추적망을 가동했다.",
            delta: { standing: 22, aptitudePoints: { cunning: 12 }, bondTrustDelta: 8, nextBeatIndex: "end" },
            failText: "방어 술식이 역류해 손등에 검은 화상이 남고 불길한 속삭임이 스며들었으나, 단서 몇 줄은 건졌다.",
            failDelta: { body: -14, corruption: 14, standing: 6, nextBeatIndex: "end" }
          },
          {
            id: "s1b_inq_archive_safe_crossref",
            label: "봉인을 억지로 깨지 않고 {bond:와/과} 함께 서고 외곽의 합법적 교차 기록만 대조한다",
            costSummary: "육신 -6, 신앙 +10, 입지 +10, 결속 신뢰 +10",
            mode: "tradeoff",
            outcomeText: "전체를 한 번에 얻지는 못했지만, 낡은 십일조 장부와 판결문을 엮어 이단 결사의 거점 두 곳을 안전하게 찾아냈다.",
            delta: { body: -6, faith: 10, standing: 10, bondTrustDelta: 10, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_inq_elder_apprentice",
    title: "노년기 심문관의 제자 발탁과 기록 봉인",
    archetypes: ["inquisition"],
    minAge: 52,
    maxAge: 80,
    preferredBondRelations: ["comrade", "cohort"],
    source: "Dan Abnett: Eisenhorn Omnibus, Dark Heresy: Ascension",
    beats: [
      {
        beatIndex: 0,
        title: "로제트의 후계자",
        text: "수십 년의 화염과 심문 끝에 육신이 점차 무거워진다. 이제 너의 로제트와 조사단을 이어받을 후계자를 골라야 할 때다. 오랜 세월을 함께 버틴 {bond:은/는} 서고 탁자 옆에서 묵묵히 후보자들의 기록을 정리한다.",
        choices: [
          {
            id: "s1b_inq_elder_pick_puritan",
            label: "냉혹하지만 황제의 법도를 굽히지 않는 정통파 수행원에게 계승을 맡긴다",
            costSummary: "신앙 +16, 입지 +14, 권위 +10",
            mode: "tradeoff",
            outcomeText: "새 후계자는 망설임 없이 정화의 서약을 읊었다. 너의 이름은 엄격한 정통의 계보로 남을 것이다.",
            delta: { faith: 16, standing: 14, aptitudePoints: { authority: 10 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_elder_pick_pragmatic",
            label: "어둠 속 진실을 직시할 줄 아는 영민한 수행원을 발탁해 비밀 인맥을 물려준다",
            costSummary: "지략 +14, 입지 +12, 결속 신뢰 +12",
            mode: "tradeoff",
            outcomeText: "새 제자는 네가 남긴 암어 수첩의 무게를 이해했다. {bond}도 이 선택에 고개를 끄덕였다.",
            delta: { aptitudePoints: { cunning: 14 }, standing: 12, bondTrustDelta: 12, nextBeatIndex: 1 }
          },
          {
            id: "s1b_inq_elder_gamble_network",
            label: "{bond:을/를} 공식 후견인으로 세워 조사단 전체를 차세대 독립 조직으로 재편한다",
            costSummary: "극한 판정 권위, 성공 시 입지 +22 및 결속 크게 상승, 실패 시 내부 반발로 입지 하락",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 60,
            outcomeText: "서로 견제하던 수행원들이 {bond}의 중재 아래 하나로 뭉쳤다. 네 유산은 한 사람이 아니라 조직 전체로 이어졌다.",
            delta: { standing: 22, bondTrustDelta: 18, aptitudePoints: { authority: 12 }, nextBeatIndex: 1 },
            failText: "권력 이양을 둘러싼 갈등으로 조사단 일부가 이탈했고, 수습 과정에서 기력이 크게 소모되었다.",
            failDelta: { standing: -10, body: -8, bondTrustDelta: 4, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "마지막 밤의 소각로",
        text: "은퇴와 죽음이 가까워진 마지막 밤, 탁자 위에는 공개되면 성계 몇 개를 뒤흔들 비밀 기록과 금기의 흔적이 쌓여 있다.",
        choices: [
          {
            id: "s1b_inq_elder_burn_sins",
            label: "모든 비밀 기록을 소각로에 던져 후계자가 내 죄와 오염을 떠안지 않게 한다",
            costSummary: "신앙 +16, 워프 오염 -12, 결속 신뢰 +12",
            mode: "tradeoff",
            discountedByAspectId: "asp_legacy_heir",
            outcomeText: "재가 되어 흩어지는 양피지를 바라보며 오래 짊어졌던 어둠을 스스로 끝맺었다.",
            delta: { faith: 16, corruption: -12, bondTrustDelta: 12, nextBeatIndex: "end" },
            discountedText: "유산의 무게를 아는 자의 결단으로 죄악의 기록만 깨끗이 태우고 교훈만 남겨 영혼이 한결 가벼워졌다.",
            discountedDelta: { faith: 20, corruption: -18, bondTrustDelta: 14, standing: 8, nextBeatIndex: "end" }
          },
          {
            id: "s1b_inq_elder_seal_vault",
            label: "핵심 단서만 암호화해 오르도 비밀 금고에 봉인하고 제국의 미래를 위한 경고장으로 남긴다",
            costSummary: "입지 +18, 지략 +12, 육신 -6",
            mode: "tradeoff",
            outcomeText: "납봉인에 마지막 인장을 찍고 자리에서 일어났다. 언젠가 더 어두운 날이 오면 후대 심문관이 이 열쇠를 찾을 것이다.",
            delta: { standing: 18, aptitudePoints: { cunning: 12 }, body: -6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },

  // ===== 아스타르테스 5선 =====
  {
    id: "ch_s1b_astartes_first_drop",
    title: "첫 궤도 강하와 화염의 세례",
    archetypes: ["astartes"],
    minAge: 20,
    maxAge: 60,
    preferredBondRelations: ["cohort"],
    source: "Codex: Space Marines, Graham McNeill: Nightbringer",
    beats: [
      {
        beatIndex: 0,
        title: "드롭 포드의 붉은 경고등",
        text: "검은 갑각을 받아들이고 정식 파워 아머를 입은 뒤 처음으로 치르는 궤도 강하다. 대기권을 찢는 충격음 속에서 맞은편 좌석의 형제 전사 {bond:이/가} 볼터의 탄창을 두드리며 전술 교신을 맞춘다.",
        choices: [
          {
            id: "s1b_astartes_drop_gamble_breach",
            label: "강하 해치가 열리자마자 오크 대공포대 중앙으로 돌파해 교두보를 연다",
            costSummary: "극한 판정 무력, 성공 시 챕터 명예 +22 및 무력 상승, 실패 시 오크 놉의 역습으로 부상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 60,
            outcomeText: "볼터 화망과 체인소드의 굉음 속에 오크 포대가 삼 분 만에 침묵했고, 후속 중대의 강하로가 열렸다.",
            delta: { standing: 22, aptitudePoints: { might: 12 }, nextBeatIndex: 1 },
            failText: "착지 직후 오크 놉 무리의 협공에 견갑이 찢어졌으나, 한 치도 물러서지 않고 화력을 분산시켜 포위망을 끊었다.",
            failDelta: { body: -18, standing: 6, aptitudePoints: { might: 6 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_astartes_drop_codex_advance",
            label: "코덱스 아스타르테스 교범대로 {bond:와/과} 교차 사격망을 구축하며 전진한다",
            costSummary: "육신 -8, 챕터 명예 +14, 결속 신뢰 +12",
            mode: "tradeoff",
            discountedByAspectId: "asp_ultramar_oath",
            outcomeText: "빈틈없는 교차 화력이 오크 보이들을 갈아엎었다. 두 형제의 호흡은 기계처럼 정확했다.",
            delta: { body: -8, standing: 14, bondTrustDelta: 12, nextBeatIndex: 1 },
            discountedText: "울트라마의 전술 서약대로 사각을 완벽히 틀어막아 거의 상처 없이 목표 구역을 제압했다.",
            discountedDelta: { body: -2, standing: 18, bondTrustDelta: 14, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "강철 거수의 역습",
        text: "외곽 참호를 장악한 직후, 육중한 장갑을 두른 오크 메가놉과 돌격 무리가 아군 강습 지점을 향해 밀고 들어온다.",
        choices: [
          {
            id: "s1b_astartes_drop_gamble_duel",
            label: "체인소드를 치켜들고 오크 메가놉과 일대일 결투를 벌여 적의 기세를 꺾는다",
            costSummary: "극한 판정 무력, 성공 시 챕터 명예 +26 및 승급, 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 58,
            outcomeText: "파워 클로의 일격을 흘려 보내며 목덜미를 갈라 버리자 오크 무리의 전열이 단숨에 무너졌다.",
            delta: { standing: 26, promoteRank: true, aptitudePoints: { might: 14 }, nextBeatIndex: "end" },
            failText: "갈비뼈와 아머 복부가 크게 손상되었으나, 마지막 볼터 사격으로 메가놉의 동력로를 폭파해 승리를 지켰다.",
            failDelta: { body: -20, standing: 8, nextBeatIndex: "end" }
          },
          {
            id: "s1b_astartes_drop_melta_cover",
            label: "{bond:을/를} 엄호하며 멜타 폭탄으로 적의 장갑 수송차를 폭파해 진격을 끊는다",
            costSummary: "육신 -10, 챕터 명예 +14, 결속 신뢰 +14, 지략 +8",
            mode: "tradeoff",
            outcomeText: "폭발한 수송차가 좁은 진입로를 틀어막으며 오크 돌격대가 고립되었고, 분대는 완승을 거두었다.",
            delta: { body: -10, standing: 14, bondTrustDelta: 14, aptitudePoints: { cunning: 8 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_astartes_sergeant_trial",
    title: "베테랑 서전트와 신병의 규율",
    archetypes: ["astartes"],
    minAge: 60,
    maxAge: 150,
    preferredBondRelations: ["cohort"],
    source: "Codex: Space Marines, Lexicanum: Scout Marine",
    beats: [
      {
        beatIndex: 0,
        title: "혈기 넘치는 스카우트 분대",
        text: "반세기가 넘는 전역을 치른 끝에 스카우트 신병 분대의 지휘와 훈련을 맡게 되었다. 험준한 데스 월드에서 갓 선발된 신병들이 개인 공훈에 매달려 대열을 앞서려 하자, 부관 격인 형제 {bond:은/는} 엄격한 징벌 훈련을 건의한다.",
        choices: [
          {
            id: "s1b_astartes_sgt_iron_drill",
            label: "훈련장을 실전 정찰 구역으로 전환해 규율의 무게를 몸으로 각인시킨다",
            costSummary: "챕터 명예 +16, 권위 +12, 육신 -6",
            mode: "tradeoff",
            discountedByAptitude: { key: "authority", minRank: 2 },
            outcomeText: "혹독한 행군과 침묵 훈련 끝에 신병들의 허영이 꺾이고 전술 수신호에 맞춰 움직이기 시작했다.",
            delta: { standing: 16, aptitudePoints: { authority: 12 }, body: -6, nextBeatIndex: 1 },
            discountedText: "백전노장의 묵직한 지휘 언행만으로 신병들의 기강을 단번에 바로잡아 분대 전력이 크게 올라갔다.",
            discountedDelta: { standing: 22, aptitudePoints: { authority: 16 }, body: -2, nextBeatIndex: 1 }
          },
          {
            id: "s1b_astartes_sgt_joint_patrol",
            label: "{bond:와/과} 함께 야간 매복 훈련에 직접 동행하며 신병들의 시야와 호흡을 교정한다",
            costSummary: "결속 신뢰 +14, 지략 +10, 챕터 명예 +12, 육신 -8",
            mode: "tradeoff",
            outcomeText: "직접 모범을 보이며 험지를 넘자 신병들이 말없는 경외를 품고 분대 전술에 녹아들었다.",
            delta: { bondTrustDelta: 14, aptitudePoints: { cunning: 10 }, standing: 12, body: -8, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "협곡의 기갑 매복",
        text: "정찰 임무 도중 예상치 못한 이단 반란군 기갑 부대의 매복에 걸려 신병 분대가 협곡 아래에 고립되었다.",
        choices: [
          {
            id: "s1b_astartes_sgt_gamble_vanguard",
            label: "침착한 복스 지휘로 신병들을 측면 고지로 유도하고 내가 정면 화력을 끌어안는다",
            costSummary: "극한 판정 권위, 성공 시 챕터 명예 +26 및 승급, 실패 시 중상",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 60,
            outcomeText: "단 한 명의 신병도 잃지 않은 채 측면 고지에서 반란군 전차의 약점을 정확히 꿰뚫었다. 중대장이 베테랑의 자격을 치하했다.",
            delta: { standing: 26, promoteRank: true, aptitudePoints: { authority: 12 }, bondTrustDelta: 14, nextBeatIndex: "end" },
            failText: "포탄 파편에 중상을 입어 한동안 치유실에 머물렀으나, 네가 버텨 준 덕분에 신병 분대는 전원 생환했다.",
            failDelta: { body: -18, standing: 10, bondTrustDelta: 8, nextBeatIndex: "end" }
          },
          {
            id: "s1b_astartes_sgt_tactical_break",
            label: "연막탄과 볼터 일제 사격으로 포위망의 약점을 뚫고 분대를 질서 있게 철수시킨다",
            costSummary: "챕터 명예 +14, 지략 +10, 육신 -8",
            mode: "tradeoff",
            outcomeText: "감정에 휘둘리지 않은 교과서적인 돌파 기동으로 적의 매복을 무력화하고 정찰 정보를 본대에 전달했다.",
            delta: { standing: 14, aptitudePoints: { cunning: 10 }, body: -8, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_astartes_crusade_relic",
    title: "장기 성전과 고대 무기고의 유물",
    archetypes: ["astartes"],
    minAge: 150,
    maxAge: 280,
    preferredBondRelations: ["cohort"],
    source: "Codex: Space Marines, Lexicanum: Chapter Armoury",
    beats: [
      {
        beatIndex: 0,
        title: "봉인된 유물고 앞의 결전",
        text: "십 년 넘게 이어진 성계 해방 성전이 막바지에 이르렀다. 반역자 카오스 스페이스 마린 전쟁단이 요새 수도원의 고대 무기고를 노리고 대공세를 퍼붓고, 문 앞을 지키던 {bond:이/가} 과열된 볼터를 내려놓으며 체인소드를 뽑아 든다.",
        choices: [
          {
            id: "s1b_astartes_relic_trial_blade",
            label: "두 세기의 맹세 시련을 견딘 백전노장의 권한으로 무기고 봉인을 열고 고대 유물검을 꺼내 전장을 가른다",
            costSummary: "챕터 명예 +30, 무력 +16, 신앙 +12, 결속 신뢰 +16",
            mode: "tradeoff",
            requiredTrialId: "trial_astartes_centurion",
            outcomeText: "수천 년 잠들어 있던 마스터 크래프트 파워 소드가 푸른 빛을 토하며 깨어났다. 단숨에 반역자 선봉을 양단하자 챕터 전체의 함성이 요새를 뒤흔들었다.",
            delta: { standing: 30, aptitudePoints: { might: 16 }, faith: 12, bondTrustDelta: 16, nextBeatIndex: 1 }
          },
          {
            id: "s1b_astartes_relic_gamble_charge",
            label: "반역자 챔피언의 틈을 노려 정면 돌격해 적 지휘 체계를 단숨에 무너뜨린다",
            costSummary: "극한 판정 무력, 성공 시 챕터 명예 +24 및 무력 상승, 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 56,
            outcomeText: "반역자 챔피언의 뿔 달린 투구를 깨부수자 혼돈에 빠진 전쟁단이 무기고 문 앞에서 밀려나기 시작했다.",
            delta: { standing: 24, aptitudePoints: { might: 14 }, nextBeatIndex: 1 },
            failText: "반역자의 파워 액스에 흉갑이 깊게 패였으나, 끈질긴 반격으로 적 지휘관을 후퇴시켜 무기고를 지켰다.",
            failDelta: { body: -20, standing: 8, nextBeatIndex: 1 }
          },
          {
            id: "s1b_astartes_relic_shield_wall",
            label: "무기고 회랑을 병목으로 삼아 {bond:와/과} 방패벽을 세우고 지원 중대가 올 때까지 버틴다",
            costSummary: "육신 -14, 챕터 명예 +16, 결속 신뢰 +14",
            mode: "tradeoff",
            discountedByAspectId: "asp_ultramar_oath",
            outcomeText: "좁은 돌계단 위에서 네 시간 동안 한 걸음도 물러서지 않았고, 마침내 증원 중대의 드롭 포드가 하늘을 갈랐다.",
            delta: { body: -14, standing: 16, bondTrustDelta: 14, nextBeatIndex: 1 },
            discountedText: "울트라마의 전술 서약에 따른 완벽한 교대 방어로 피해를 크게 줄이면서도 반역자의 공세를 꺾었다.",
            discountedDelta: { body: -6, standing: 20, bondTrustDelta: 16, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "빼앗길 뻔한 성기",
        text: "전세가 기울자 반역자 지휘관이 불안정한 워프 균열을 열어 후퇴를 시도하며 중대의 고대 성기를 훔쳐 달아나려 한다.",
        choices: [
          {
            id: "s1b_astartes_relic_gamble_banner",
            label: "균열 붕괴 시간을 계산해 정밀 차단 사격으로 퇴로를 끊고 성기를 탈환한다",
            costSummary: "극한 판정 지략, 성공 시 챕터 명예 +26 및 신앙과 지략 상승, 실패 시 워프 역풍 부상",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 56,
            outcomeText: "반역자의 무릎을 꿰뚫은 일격 끝에 성기가 다시 제국 전사의 손에 돌아왔고, 균열은 굉음과 함께 닫혔다.",
            delta: { standing: 26, faith: 12, aptitudePoints: { cunning: 12 }, nextBeatIndex: "end" },
            failText: "성기는 되찾았으나 닫히는 균열의 충격파에 휩쓸려 깊은 내상을 입었다.",
            failDelta: { body: -16, standing: 10, faith: 4, nextBeatIndex: "end" }
          },
          {
            id: "s1b_astartes_relic_orbital_gun",
            label: "무리한 추격 대신 요새 궤도 방어포를 재가동해 반역자 함선을 격침하고 성계 해방을 확정한다",
            costSummary: "챕터 명예 +18, 권위 +10, 육신 -8",
            mode: "tradeoff",
            outcomeText: "거대한 대함 포화가 궤도의 반역자 순양함을 두 동강 냈다. 십 년의 성전이 마침내 제국의 승리로 끝났다.",
            delta: { standing: 18, aptitudePoints: { authority: 10 }, body: -8, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_astartes_dreadnought_vigil",
    title: "치명상과 드레드노트 석관의 기로",
    archetypes: ["astartes"],
    minAge: 200,
    maxAge: 380,
    preferredBondRelations: ["cohort"],
    source: "Codex: Space Marines, Lexicanum: Space Marine Dreadnought",
    beats: [
      {
        beatIndex: 0,
        title: "죽음 너머의 봉사",
        text: "타이라니드 생체 거수와의 사투 끝에 파워 아머가 찢기고 두 개의 심장 중 하나가 멎어 간다. 아포세카리와 테크마린이 피투성이 수술대 위에서 고대 드레드노트 석관 안치를 준비하고, 곁의 형제 {bond:이/가} 마지막 의사를 묻는다.",
        choices: [
          {
            id: "s1b_astartes_dread_accept",
            label: "죽음 뒤에도 봉사하겠다는 맹세대로 드레드노트 석관 안치를 받아들인다",
            costSummary: "육신 +18, 챕터 명예 +26, 신앙 +12, 영구 업적 고대 드레드노트 석관 획득",
            mode: "tradeoff",
            outcomeText: "차가운 양수액과 신경 접속관이 척추에 맞물렸다. 필멸의 감각은 멀어졌으나, 강철 거인의 포화가 다시 챕터를 지킬 것이다.",
            delta: {
              body: 18,
              standing: 26,
              faith: 12,
              addAspect: {
                id: "deed_dreadnought_sarcophagus",
                label: "고대 드레드노트 석관",
                kind: "deed",
                effectSummary: "죽음 너머까지 강철 석관 속에서 챕터의 전장을 지키는 고대 전사",
                permanent: true
              },
              nextBeatIndex: 1
            }
          },
          {
            id: "s1b_astartes_dread_gamble_bionic",
            label: "석관 대신 대규모 기계 의체 이식과 생체 재생술을 버텨 현역 보병으로 복귀를 시도한다",
            costSummary: "극한 판정 무력, 성공 시 육신 회복 및 명예 +22, 실패 시 영구 상흔과 후유증",
            mode: "gamble",
            aptitude: "might",
            baseChance: 54,
            outcomeText: "아포세카리조차 경탄한 강인한 생명력으로 대수술을 견뎌 냈다. 강철 의체를 두른 채 다시 두 발로 전장에 섰다.",
            delta: { body: 10, standing: 22, aptitudePoints: { might: 14 }, nextBeatIndex: 1 },
            failText: "신경 접합부에 깊은 거부 반응이 남아 만성 통증을 안게 되었으나, 끝내 석관에 눕지 않고 현역을 지켰다.",
            failDelta: {
              body: -14,
              standing: 12,
              addAspect: {
                id: "scar_bionic_graft",
                label: "영구 상흔: 중장 의체 거부 반응",
                kind: "scar",
                effectSummary: "기계 의체 접합부의 만성 통증, 굽히지 않는 백전노장의 증명",
                permanent: true
              },
              nextBeatIndex: 1
            }
          },
          {
            id: "s1b_astartes_dread_pass_torch",
            label: "{bond}에게 유전종자 회수와 분대 지휘봉을 맡기고 명예로운 치유 동면에 든다",
            costSummary: "신앙 +18, 결속 신뢰 +20, 챕터 명예 +14, 육신 -12",
            mode: "tradeoff",
            outcomeText: "집착을 내려놓고 챕터의 미래를 형제의 손에 맡겼다. 아포세카리온의 깊은 동면 속에서 생명의 불씨가 간신히 이어졌다.",
            delta: { faith: 18, bondTrustDelta: 20, standing: 14, body: -12, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "다시 깨어난 전장",
        text: "긴 수술과 동면 끝에 눈을 떴다. 밖에서는 여전히 전장의 경보가 울리고, 형제들이 네 이름을 부른다.",
        choices: [
          {
            id: "s1b_astartes_dread_return_front",
            label: "쇠와 피가 뒤섞인 새 육신의 고통을 침묵으로 삼키고 최전선 방어에 즉각 복귀한다",
            costSummary: "챕터 명예 +20, 신앙 +10, 육신 -10",
            mode: "tradeoff",
            discountedByAspectId: "asp_iron_nerves",
            outcomeText: "무거운 발걸음이 요새 바닥을 울리자 전선의 형제들이 경례를 올렸다. 전쟁은 아직 끝나지 않았다.",
            delta: { standing: 20, faith: 10, body: -10, nextBeatIndex: "end" },
            discountedText: "강철 같은 정신력으로 새 육신의 감각을 단번에 길들여 최소한의 부담으로 전선에 복귀했다.",
            discountedDelta: { standing: 24, faith: 12, body: -4, nextBeatIndex: "end" }
          },
          {
            id: "s1b_astartes_dread_chaplain_vigil",
            label: "챕터 채플린과 {bond:와/과} 함께 성소에서 재서약 의식을 치르며 정신의 균형을 다잡는다",
            costSummary: "신앙 +16, 결속 신뢰 +14, 육신 +6",
            mode: "tradeoff",
            outcomeText: "향로 연기 속에서 황제를 향한 서약을 다시 읊으며 오랜 세월과 상처의 무게를 고요히 가라앉혔다.",
            delta: { faith: 16, bondTrustDelta: 14, body: 6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_astartes_mortal_gulf",
    title: "필멸자 세대 단절과 챕터 유산",
    archetypes: ["astartes"],
    minAge: 250,
    maxAge: 450,
    preferredBondRelations: ["cohort"],
    source: "Guy Haley: Dante, Codex: Space Marines",
    beats: [
      {
        beatIndex: 0,
        title: "흙으로 돌아간 세대들",
        text: "두 세기 반을 넘긴 세월 동안 한때 함께 싸웠던 제국 방위군 장교들과 필멸자 영웅들은 모두 흙으로 돌아갔고, 그 후손들조차 너를 살아 있는 석상처럼 두려워한다. 요새 수도원 회랑에서 오랜 전우 {bond:와/과} 함께 새 세대 후보생들의 행진을 내려다본다.",
        choices: [
          {
            id: "s1b_astartes_gulf_pure_duty",
            label: "필멸자와의 감정을 완전히 끊고 오직 챕터의 불변하는 교리와 전쟁 기록만을 후배들에게 새긴다",
            costSummary: "챕터 명예 +20, 신앙 +14, 권위 +12",
            mode: "tradeoff",
            outcomeText: "유한한 인간의 이름은 잊혀 가지만, 챕터의 강철 서약과 전술 교리는 다음 세기에도 흔들리지 않을 것이다.",
            delta: { standing: 20, faith: 14, aptitudePoints: { authority: 12 }, nextBeatIndex: "end" }
          },
          {
            id: "s1b_astartes_gulf_honor_mortals",
            label: "한때 어깨를 나란히 했던 필멸자 연대의 이름을 챕터 명예 서판에 새겨 기억을 남긴다",
            costSummary: "신앙 +12, 결속 신뢰 +16, 챕터 명예 +14",
            mode: "tradeoff",
            discountedByAspectId: "asp_legacy_heir",
            outcomeText: "후보생들에게 우리가 지키는 것이 단순한 영토가 아니라 필멸의 인간들임을 조용히 일깨웠다.",
            delta: { faith: 12, bondTrustDelta: 16, standing: 14, nextBeatIndex: "end" },
            discountedText: "오랜 유산의 의미를 꿰뚫은 연설이 챕터 서판에 남아, 신병들과 {bond:이/가} 깊은 존경을 표했다.",
            discountedDelta: { faith: 16, bondTrustDelta: 20, standing: 18, nextBeatIndex: "end" }
          },
          {
            id: "s1b_astartes_gulf_gamble_council",
            label: "{bond:와/과} 함께 챕터 평의회에 출석해 차세대 중대 지휘관 임명과 전략 교리 개편을 관철한다",
            costSummary: "극한 판정 권위, 성공 시 챕터 명예 +26 및 승급, 실패 시 보수 원로 반발로 명예 하락",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 62,
            outcomeText: "두 세기 반의 전훈을 담은 제안이 평의회를 설득했다. 챕터의 새 시대가 네 손에서 열렸다.",
            delta: { standing: 26, promoteRank: true, aptitudePoints: { authority: 14 }, bondTrustDelta: 10, nextBeatIndex: "end" },
            failText: "전통을 고수하는 원로들의 반대에 부딪혀 개편안이 보류되었고, 평의회 내 입지가 잠시 좁아졌다.",
            failDelta: { standing: -10, bondTrustDelta: 6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  }
];
