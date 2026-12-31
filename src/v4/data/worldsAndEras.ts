import type { HistoricalBeat, Stage1ArchetypeId } from "../types";

export interface V4EraProfile {
  id: string;
  name: string;
  minYear: number;
  maxYear: number;
  spawnWeight: number;
  summary: string;
}

export interface V4WorldProfile {
  id: string;
  name: string;
  segmentum: string;
  baseLifeExp: number;
  spawnWeight: number;
  destroyedYear?: number;
  isKrieg?: boolean;
  astartesRecruit?: boolean;
  entropyBase: number;
  conscriptionRate: number;
  startingArchetypeWeights: Record<Stage1ArchetypeId, number>;
  dailyFlavor: string[];
  postDestructionFlavor?: string[];
}

// 5대 시대 권역: 운명 모드에서 M41 초중반 3시대 합계 42% 보장 및 대표 역사 연도 정합 출생 창
export const V4_ERAS: V4EraProfile[] = [
  {
    id: "era_gothic",
    name: "고딕 전쟁기",
    minYear: 112,
    maxYear: 138,
    spawnWeight: 14,
    summary: "12차 암흑 성전과 고딕 섹터 함대 결전이 벌어지던 M41 초기"
  },
  {
    id: "era_eisenhorn",
    name: "아이젠혼 시대",
    minYear: 215,
    maxYear: 240,
    spawnWeight: 14,
    summary: "스카루스 섹터의 이단 추적과 제노스 음모가 얽히던 M41 초중반"
  },
  {
    id: "era_armageddon1",
    name: "제1차 아마겟돈과 수치의 달들",
    minYear: 415,
    maxYear: 443,
    spawnWeight: 14,
    summary: "앙그론의 강림과 이단심문소·스페이스 울프의 대립이 벌어진 격변기"
  },
  {
    id: "era_sabbat_vraks",
    name: "사바트·브락스·바답기",
    minYear: 745,
    maxYear: 900,
    spawnWeight: 23,
    summary: "사바트 월드 성전, 브락스 공성전, 바답 전쟁이 연이어 터지던 소모전기"
  },
  {
    id: "era_indomitus",
    name: "카디아 붕괴와 인도미투스 격동기",
    minYear: 935,
    maxYear: 1000,
    spawnWeight: 35,
    summary: "카디아 붕괴, 시카트릭스 말레딕툼 개방, 인도미투스 성전의 암흑 시대"
  }
];

export const V4_WORLDS: V4WorldProfile[] = [
  {
    id: "terra",
    name: "신성한 테라",
    segmentum: "solar",
    baseLifeExp: 44,
    spawnWeight: 8,
    entropyBase: 5,
    conscriptionRate: 0.14,
    startingArchetypeWeights: { menial_citizen: 48, astra_militarum: 14, schola_commissariat: 20, inquisition: 14, astartes: 4 },
    dailyFlavor: [
      "황금 옥좌를 향한 끝없는 순례 행렬 틈에서 배급표와 기도문이 동시에 오갔다.",
      "행정 탑의 양피지 먼지가 햇빛 대신 천장을 메운 가운데 또 한 해가 저물었다."
    ]
  },
  {
    id: "mars",
    name: "화성",
    segmentum: "solar",
    baseLifeExp: 46,
    spawnWeight: 5,
    entropyBase: 5,
    conscriptionRate: 0.12,
    startingArchetypeWeights: { menial_citizen: 58, astra_militarum: 16, schola_commissariat: 10, inquisition: 12, astartes: 4 },
    dailyFlavor: [
      "붉은 용광로의 기계 찬송가 아래 금속 분진을 들이마시며 할당량을 채웠다.",
      "사제단의 영창과 압연기 굉음이 밤낮을 지워 버린 한 해였다."
    ]
  },
  {
    id: "cadia",
    name: "카디아",
    segmentum: "obscurus",
    baseLifeExp: 48,
    spawnWeight: 7,
    destroyedYear: 999,
    entropyBase: 5,
    conscriptionRate: 0.36,
    startingArchetypeWeights: { menial_citizen: 16, astra_militarum: 56, schola_commissariat: 18, inquisition: 8, astartes: 2 },
    dailyFlavor: [
      "공포의 눈이 지평선을 보랏빛으로 물들이는 아래 사격 훈련과 성벽 보수가 이어졌다.",
      "카스르 요새의 경보 사이렌과 라스건 정비 냄새가 일상의 배경음처럼 깔렸다."
    ],
    postDestructionFlavor: [
      "무너진 카디아의 잔해 너머 카디안 유민 함대와 전선 주둔지에서 또 한 해를 버텼다.",
      "카디아는 부서졌으되 병사는 서 있다는 구호 아래 성전 보급선에서 라스건을 닦았다."
    ]
  },
  {
    id: "krieg",
    name: "크리그",
    segmentum: "tempestus",
    baseLifeExp: 36,
    spawnWeight: 6,
    isKrieg: true,
    entropyBase: 6,
    conscriptionRate: 0.55,
    startingArchetypeWeights: { menial_citizen: 8, astra_militarum: 76, schola_commissariat: 12, inquisition: 4, astartes: 0 },
    dailyFlavor: [
      "지하 방공호의 습한 공기 속에서 방독면 필터를 갈아 끼우며 행군 교범을 외웠다.",
      "재로 뒤덮인 지표 훈련장에서 일련번호만 불린 채 포격 대비 참호를 팠다."
    ]
  },
  {
    id: "armageddon",
    name: "아마겟돈",
    segmentum: "solar",
    baseLifeExp: 38,
    spawnWeight: 7,
    entropyBase: 5,
    conscriptionRate: 0.28,
    startingArchetypeWeights: { menial_citizen: 44, astra_militarum: 38, schola_commissariat: 8, inquisition: 6, astartes: 4 },
    dailyFlavor: [
      "잿빛 황무지에서 불어온 산성 먼지가 창틀을 긁는 가운데 군수 공장이 멈추지 않았다.",
      "스틸 리전 장갑차의 궤도 소리가 하이브 외곽 방벽을 따라 울려 퍼졌다."
    ]
  },
  {
    id: "necromunda",
    name: "네크로문다",
    segmentum: "solar",
    baseLifeExp: 36,
    spawnWeight: 7,
    astartesRecruit: true,
    entropyBase: 6,
    conscriptionRate: 0.18,
    startingArchetypeWeights: { menial_citizen: 58, astra_militarum: 18, schola_commissariat: 6, inquisition: 8, astartes: 10 },
    dailyFlavor: [
      "언더하이브의 녹슨 배관 사이로 갱단의 총성과 암시장 흥정이 끊이지 않았다.",
      "상층 첨탑에서 떨어진 폐수와 고철을 가려내며 간신히 한 해를 버텼다."
    ]
  },
  {
    id: "macragge",
    name: "마크라그",
    segmentum: "ultima",
    baseLifeExp: 72,
    spawnWeight: 5,
    astartesRecruit: true,
    entropyBase: 4,
    conscriptionRate: 0.18,
    startingArchetypeWeights: { menial_citizen: 34, astra_militarum: 24, schola_commissariat: 16, inquisition: 10, astartes: 16 },
    dailyFlavor: [
      "울트라마의 정돈된 석조 회랑 아래 시민 의무와 군사 교련이 질서 있게 굴러갔다.",
      "대리석 광장의 전몰자 명단 앞에서 올해의 십일조 출정식이 엄숙히 거행되었다."
    ]
  },
  {
    id: "baal",
    name: "바알",
    segmentum: "ultima",
    baseLifeExp: 35,
    spawnWeight: 3,
    astartesRecruit: true,
    entropyBase: 5,
    conscriptionRate: 0.12,
    startingArchetypeWeights: { menial_citizen: 46, astra_militarum: 18, schola_commissariat: 4, inquisition: 4, astartes: 28 },
    dailyFlavor: [
      "방사능 모래폭풍을 피해 붉은 협곡에 몸을 숨긴 채 하늘의 천사들을 올려다보았다.",
      "말라붙은 수원을 두고 부족 간 긴장이 감도는 가운데 거친 한 해가 지나갔다."
    ]
  },
  {
    id: "fenris",
    name: "펜리스",
    segmentum: "obscurus",
    baseLifeExp: 37,
    spawnWeight: 3,
    astartesRecruit: true,
    entropyBase: 5,
    conscriptionRate: 0.12,
    startingArchetypeWeights: { menial_citizen: 44, astra_militarum: 18, schola_commissariat: 4, inquisition: 4, astartes: 30 },
    dailyFlavor: [
      "얼음 바다가 갈라지고 화산재가 내리는 계절 속에서 사냥과 생존을 거듭했다.",
      "부족의 화덕가에서 하늘 전사들의 전설을 들으며 도끼날을 갈았다."
    ]
  },
  {
    id: "catachan",
    name: "카타찬",
    segmentum: "ultima",
    baseLifeExp: 34,
    spawnWeight: 4,
    entropyBase: 6,
    conscriptionRate: 0.34,
    startingArchetypeWeights: { menial_citizen: 30, astra_militarum: 58, schola_commissariat: 6, inquisition: 6, astartes: 0 },
    dailyFlavor: [
      "맹독성 식충 식물과 카타찬 데블의 흔적을 피해 경계 보초를 서며 한 해를 넘겼다.",
      "정글의 습기 속에서 부식된 칼날을 닦으며 살아남은 자들의 이름만 점호했다."
    ]
  },
  {
    id: "vostroya",
    name: "보스트로야",
    segmentum: "obscurus",
    baseLifeExp: 45,
    spawnWeight: 4,
    entropyBase: 5,
    conscriptionRate: 0.28,
    startingArchetypeWeights: { menial_citizen: 40, astra_militarum: 42, schola_commissariat: 10, inquisition: 8, astartes: 0 },
    dailyFlavor: [
      "만년설과 공업 매연이 섞인 거리에서 가문의 장자들이 보스트로얀 퍼스트본으로 떠났다.",
      "난로 옆에서 가보 화기를 손질하며 겨울 십일조 목록을 기다렸다."
    ]
  },
  {
    id: "valhalla",
    name: "발할라",
    segmentum: "ultima",
    baseLifeExp: 44,
    spawnWeight: 4,
    entropyBase: 5,
    conscriptionRate: 0.26,
    startingArchetypeWeights: { menial_citizen: 42, astra_militarum: 42, schola_commissariat: 10, inquisition: 6, astartes: 0 },
    dailyFlavor: [
      "영구 동토 지하 도시의 열배관 옆에 모여 앉아 발할라 아이스 워리어의 전선을 들었다.",
      "혹한 속 배급 열차가 늦어질 때마다 지하 구역의 공기가 날카롭게 얼어붙었다."
    ]
  },
  {
    id: "tanith",
    name: "타니스",
    segmentum: "pacificus",
    baseLifeExp: 60,
    spawnWeight: 3,
    destroyedYear: 765,
    entropyBase: 4,
    conscriptionRate: 0.22,
    startingArchetypeWeights: { menial_citizen: 48, astra_militarum: 38, schola_commissariat: 8, inquisition: 6, astartes: 0 },
    dailyFlavor: [
      "안개 낀 숲 사이로 이동하는 거목들의 소리를 들으며 사냥길을 익혔다.",
      "타니스 퍼스트 앤드 온리의 징집 소문이 돌기 시작한 고요한 한 해였다."
    ],
    postDestructionFlavor: [
      "불타 사라진 타니스의 숲을 기억하며 사바트 성전 수송선 갑판에서 또 한 해를 넘겼다.",
      "돌아갈 고향 없는 타니스 유민 대열 속에서 전선 배치를 기다렸다."
    ]
  },
  {
    id: "nocturne",
    name: "녹턴",
    segmentum: "ultima",
    baseLifeExp: 48,
    spawnWeight: 3,
    astartesRecruit: true,
    entropyBase: 4,
    conscriptionRate: 0.14,
    startingArchetypeWeights: { menial_citizen: 48, astra_militarum: 16, schola_commissariat: 6, inquisition: 4, astartes: 26 },
    dailyFlavor: [
      "화산재가 흩날리는 공방에서 공동체의 연장과 방어구를 함께 두드려 냈다.",
      "지진이 지나간 성소 벽면을 이웃들과 밤새 보수하며 연대의 온기를 확인했다."
    ]
  },
  {
    id: "ophelia7",
    name: "오펠리아 VII",
    segmentum: "tempestus",
    baseLifeExp: 64,
    spawnWeight: 4,
    entropyBase: 4,
    conscriptionRate: 0.14,
    startingArchetypeWeights: { menial_citizen: 46, astra_militarum: 14, schola_commissariat: 26, inquisition: 14, astartes: 0 },
    dailyFlavor: [
      "콘벤트 상크토룸의 종소리와 순례자들의 찬송가가 온 도시를 울렸다.",
      "성당 계단의 촛농을 긁어내며 제국 국교의 엄격한 규율 아래 한 해를 보냈다."
    ]
  },
  {
    id: "generic_hive",
    name: "제국 하이브 월드",
    segmentum: "solar",
    baseLifeExp: 38,
    spawnWeight: 18,
    entropyBase: 5,
    conscriptionRate: 0.22,
    startingArchetypeWeights: { menial_citizen: 62, astra_militarum: 22, schola_commissariat: 8, inquisition: 6, astartes: 2 },
    dailyFlavor: [
      "수백 층 첨탑 도시의 재활용 공기를 마시며 교대 근무 사이렌에 몸을 맞췄다.",
      "하층 구역의 시체 전분 배급 줄이 길어질수록 폭동 진압대의 발소리가 가까워졌다."
    ]
  },
  {
    id: "generic_agri",
    name: "제국 아그리 월드",
    segmentum: "ultima",
    baseLifeExp: 66,
    spawnWeight: 9,
    entropyBase: 4,
    conscriptionRate: 0.16,
    startingArchetypeWeights: { menial_citizen: 64, astra_militarum: 24, schola_commissariat: 6, inquisition: 6, astartes: 0 },
    dailyFlavor: [
      "지평선 끝까지 펼쳐진 곡물 평야에서 화학 비료 냄새를 맡으며 십일조 수확을 마쳤다.",
      "궤도 수송선이 곡물을 실어 나르는 날이면 마을 광장에 잠시 숨통이 트였다."
    ]
  },
  {
    id: "generic_civilised",
    name: "제국 문명 행성",
    segmentum: "pacificus",
    baseLifeExp: 62,
    spawnWeight: 10,
    entropyBase: 4,
    conscriptionRate: 0.18,
    startingArchetypeWeights: { menial_citizen: 54, astra_militarum: 24, schola_commissariat: 12, inquisition: 10, astartes: 0 },
    dailyFlavor: [
      "행정관의 징세 공고와 상업 지구의 소란 사이에서 평범하고 빠듯한 한 해가 흘렀다.",
      "행성 방위군의 열병식을 구경하며 먼 성계의 전쟁 소식을 풍문으로 들었다."
    ]
  },
  {
    id: "generic_forge",
    name: "메카니쿠스 포지 월드",
    segmentum: "tempestus",
    baseLifeExp: 42,
    spawnWeight: 6,
    entropyBase: 5,
    conscriptionRate: 0.14,
    startingArchetypeWeights: { menial_citizen: 64, astra_militarum: 20, schola_commissariat: 6, inquisition: 10, astartes: 0 },
    dailyFlavor: [
      "서비터의 무표정한 작업음 옆에서 쇳가루를 털어내며 16시간 교대를 마쳤다.",
      "기계교 감독관의 연산 감사에서 간신히 감봉을 면하며 한 해를 버텼다."
    ]
  },
  {
    id: "generic_feral",
    name: "변방 봉건·야만 행성",
    segmentum: "obscurus",
    baseLifeExp: 40,
    spawnWeight: 4,
    astartesRecruit: true,
    entropyBase: 4,
    conscriptionRate: 0.16,
    startingArchetypeWeights: { menial_citizen: 50, astra_militarum: 22, schola_commissariat: 4, inquisition: 4, astartes: 20 },
    dailyFlavor: [
      "돌성채 너머의 괴수와 겨울 흉년을 견디며 하늘의 황제를 신화로 기렸다.",
      "영주의 부역과 사냥 사이에서 낡은 철검을 손질하며 한 해를 넘겼다."
    ]
  },
  {
    id: "generic_paradise",
    name: "제국 낙원 행성",
    segmentum: "ultima",
    baseLifeExp: 84,
    spawnWeight: 2,
    entropyBase: 4,
    conscriptionRate: 0.08,
    startingArchetypeWeights: { menial_citizen: 46, astra_militarum: 12, schola_commissariat: 24, inquisition: 18, astartes: 0 },
    dailyFlavor: [
      "총독 별장의 정원과 푸른 해안선 뒤편에서 시종과 행정 인력의 조용한 암투가 이어졌다.",
      "은하의 전란이 먼 이야기처럼 들리는 가운데 사교계의 연회가 한 해를 채웠다."
    ]
  },
  {
    id: "voidborn",
    name: "제국 성간 함대 · 보이드본",
    segmentum: "obscurus",
    baseLifeExp: 52,
    spawnWeight: 5,
    entropyBase: 5,
    conscriptionRate: 0.22,
    startingArchetypeWeights: { menial_citizen: 54, astra_militarum: 20, schola_commissariat: 12, inquisition: 14, astartes: 0 },
    dailyFlavor: [
      "거대 수송선의 겔러 필드 진동 소리를 들으며 인공 중력 갑판에서 한 해를 보냈다.",
      "워프 도약 직전마다 선창 격벽에 성유를 바르며 선원들과 무사를 빌었다."
    ]
  },
  {
    id: "generic_knight",
    name: "임페리얼 나이트 기사 행성",
    segmentum: "pacificus",
    baseLifeExp: 58,
    spawnWeight: 3,
    entropyBase: 4,
    conscriptionRate: 0.18,
    startingArchetypeWeights: { menial_citizen: 48, astra_militarum: 28, schola_commissariat: 14, inquisition: 10, astartes: 0 },
    dailyFlavor: [
      "거대 보행 병기가 성채 마당을 울리며 지나갈 때 기사 가문의 서약을 되새겼다.",
      "봉건 영지의 추수와 명예 결투 소식이 번갈아 전해진 한 해였다."
    ]
  }
];

export const V4_HISTORY: HistoricalBeat[] = [
  {
    id: "hist_gothic_war",
    year: 139,
    title: "고딕 전쟁 — 12차 암흑 성전의 포화",
    scope: "galaxy",
    infantSummary: "먼 고딕 섹터에서 약탈자 아바돈의 12차 암흑 성전이 터졌다는 아스트로패스 속보가 어른들의 얼굴을 굳게 만들었다.",
    adultText: "139.M41, 약탈자 아바돈이 블랙스톤 포트리스의 화력을 앞세워 고딕 섹터를 불태우기 시작했다. 전시 징발령이 온 제국에 떨어지며 너의 구역에도 즉각적인 희생이 요구된다.",
    source: "Lexicanum: Gothic War (12th Black Crusade)",
    choices: [
      {
        id: "gothic_requisition",
        label: "전시 특별 징발에 자원해 공훈을 쌓는다",
        costSummary: "육신 -12, 입지 +16, 무력 단련",
        mode: "tradeoff",
        outcomeText: "포화와 과로 속에서 전시 수송 임무를 버텨 내며 제국 행정망에 이름을 올렸다.",
        delta: { body: -12, standing: 16, aptitudePoints: { might: 8 } }
      },
      {
        id: "gothic_shelter_bonds",
        label: "징발 물자 일부를 빼돌려 결속 인연의 피난을 돕는다",
        costSummary: "입지 -14, 결속 신뢰 상승",
        mode: "tradeoff",
        outcomeText: "감시관의 눈초리를 감수하고 가까운 이들의 비상 식량과 안전을 챙겼다.",
        delta: { standing: -14, bondTrustDelta: 15, faith: -3 }
      }
    ]
  },
  {
    id: "hist_eisenhorn_xenos",
    year: 240,
    title: "스카루스 섹터 이단 추적 — 아이젠혼의 시대",
    scope: "galaxy",
    infantSummary: "스카루스 섹터에서 젊은 이단심문관 그레고르 아이젠혼이 금서를 쫓고 있다는 은밀한 풍문이 흘러들었다.",
    adultText: "240.M41, 오르도 제노스의 젊은 이단심문관 그레고르 아이젠혼이 외계 금서 네크로텍을 둘러싼 음모를 파헤치며 주변 성계에 대대적인 검열이 떨어졌다.",
    source: "Dan Abnett: Xenos (Eisenhorn)",
    choices: [
      {
        id: "eisen_report",
        label: "수상한 거래 장부를 심문소 밀사에게 넘긴다",
        costSummary: "결속 신뢰 하락, 입지 +14, 지략 단련",
        mode: "tradeoff",
        outcomeText: "이웃 몇 명이 새벽녘 끌려갔지만 심문소의 공식 신임장을 손에 쥐었다.",
        delta: { standing: 14, bondTrustDelta: -12, aptitudePoints: { cunning: 10 } }
      },
      {
        id: "eisen_peek_forbidden",
        label: "장부에 적힌 외계 암호를 몰래 베껴 연구한다",
        costSummary: "워프 오염 점화 +14, 지략 크게 상승",
        mode: "tradeoff",
        outcomeText: "인간의 눈으로 읽어서는 안 될 기하학 문양이 머릿속에 지워지지 않는 흉터를 남겼다.",
        delta: { corruption: 14, aptitudePoints: { cunning: 15 }, standing: 6 }
      }
    ]
  },
  {
    id: "hist_eisenhorn_malleus",
    year: 345,
    title: "트라시안 프리마리스 참사와 말레우스 이단 심판",
    scope: "galaxy",
    infantSummary: "헬리칸 서브섹터 개선식 도중 사이커들이 폭주해 수많은 시민이 쓰러졌다는 흉흉한 소식이 성당 종소리와 함께 퍼졌다.",
    adultText: "345.M41, 트라시안 프리마리스 개선식에서 알파급 사이커들이 풀려나며 대참사가 벌어졌고, 이단심문관 그레고르 아이젠혼을 둘러싼 급진파·정통파 대립이 성계 전역의 검열을 불러왔다.",
    source: "Dan Abnett: Malleus (Eisenhorn)",
    choices: [
      {
        id: "malleus_orthodox_audit",
        label: "정통파 검열단에 협조해 의심스러운 사이킥 유물을 전량 제출한다",
        costSummary: "신앙 +10, 입지 +12, 결속 신뢰 -8",
        mode: "tradeoff",
        outcomeText: "이웃 구역이 쑥대밭이 되는 동안 너의 이름은 정통파 신임 명부에 올라 목숨을 부지했다.",
        delta: { faith: 10, standing: 12, bondTrustDelta: -8, aptitudePoints: { authority: 8 } }
      },
      {
        id: "malleus_gamble_broker",
        label: "혼란을 틈타 압수 창고의 기밀 문서를 빼돌려 정치적 방패로 삼는다",
        costSummary: "극한 판정 지략, 성공 시 입지 +20 및 지략 크게 상승, 실패 시 오염 점화 +12 및 부상",
        mode: "gamble",
        aptitude: "cunning",
        baseChance: 54,
        outcomeText: "아무도 눈치채지 못하게 기밀 사본을 확보해 심문소 감시망을 교묘히 비켜 갔다.",
        delta: { standing: 20, aptitudePoints: { cunning: 14 } },
        failText: "봉인된 문서에서 새어 나온 워프 잔향에 정신이 베인 채 간신히 창고를 빠져나왔다.",
        failDelta: { body: -12, corruption: 12, standing: -6 }
      }
    ]
  },
  {
    id: "hist_first_armageddon",
    year: 444,
    title: "제1차 아마겟돈 전쟁과 수치의 달들",
    scope: "galaxy",
    infantSummary: "아마겟돈에 붉은 악마가 강림했고 생존자들이 비밀리에 격리되었다는 소문이 성당 촛불 아래 속삭여졌다.",
    adultText: "444.M41, 데몬 프라이마크 앙그론의 침공이 격퇴된 직후 이단심문소가 진실을 봉인하려 생존자 숙청에 나섰고, 스페이스 울프가 이에 맞서 수치의 달들이 시작되었다.",
    source: "Aaron Dembski-Bowden: The Emperor's Gift",
    choices: [
      {
        id: "shame_silence",
        label: "이단심문소의 봉쇄 명령에 침묵으로 복종한다",
        costSummary: "신앙 -6, 입지 +14, 권위 단련",
        mode: "tradeoff",
        outcomeText: "살아남은 병사들이 궤도 수송선에 실려 사라지는 광경을 눈 감고 넘겼다.",
        delta: { faith: -6, standing: 14, aptitudePoints: { authority: 10 } }
      },
      {
        id: "shame_defy",
        label: "격리 명단에서 무고한 생존자 한 무리를 빼돌린다",
        costSummary: "입지 -18, 신앙 +10, 결속 상승",
        mode: "tradeoff",
        outcomeText: "심문소의 감시망을 뚫고 피난선을 띄워 보낸 대가로 높은 자리를 잃었다.",
        delta: { standing: -18, faith: 10, bondTrustDelta: 14 }
      }
    ]
  },
  {
    id: "hist_sabbat_crusade",
    year: 755,
    title: "사바트 월드 성전 개시 — 워마스터 슬라이드의 출정",
    scope: "galaxy",
    infantSummary: "세그멘툼 파시피쿠스의 사바트 성계를 탈환하기 위해 수백만 병력이 소집된다는 칙령이 광장마다 나붙었다.",
    adultText: "755.M41, 워마스터 슬라이드가 이끄는 사바트 월드 성전이 막을 올렸다. 카오스 군벌들의 점령지를 되찾기 위한 거대한 십일조와 원정 병력 차출이 전 제국을 흔든다.",
    source: "Dan Abnett: Gaunt's Ghosts / Sabbat Worlds Crusade",
    choices: [
      {
        id: "sabbat_join_supply",
        label: "성전 원정 보급대에 자원해 최전선 후방을 떠받친다",
        costSummary: "육신 -10, 입지 +16, 무력 단련",
        mode: "tradeoff",
        outcomeText: "끊임없는 탄약 수송과 야전 보급 속에서 성전군의 신뢰와 공훈을 쌓았다.",
        delta: { body: -10, standing: 16, aptitudePoints: { might: 8 } }
      },
      {
        id: "sabbat_gamble_vanguard",
        label: "성전 선봉 정찰 지원대에 이름을 올려 단번에 공적을 노린다",
        costSummary: "극한 판정 무력, 성공 시 입지 +24 및 무력 크게 상승, 실패 시 중상",
        mode: "gamble",
        aptitude: "might",
        baseChance: 55,
        outcomeText: "초기 교두보 확보전에서 살아남아 성전 공보에 당당히 이름이 실렸다.",
        delta: { standing: 24, aptitudePoints: { might: 12 }, faith: 6 },
        failText: "카오스 매복 포화에 휩쓸려 큰 부상을 입고 후송선에 실려 돌아왔다.",
        failDelta: { body: -20, standing: 4 }
      }
    ]
  },
  {
    id: "hist_vraks_siege",
    year: 813,
    title: "브락스 공성전 — 17년 참호의 시작",
    scope: "galaxy",
    infantSummary: "배교자 추기경 자판의 반란을 진압하러 데스 코어 오브 크리그 수백만 명이 브락스로 향한다는 포고가 붙었다.",
    adultText: "813.M41, 무기고 행성 브락스가 배교자 자판의 손에 넘어가며 17년 참호전이 막을 올렸다. 행성마다 막대한 군수 십일조와 징병 할당이 쏟아진다.",
    source: "Imperial Armour: Siege of Vraks",
    choices: [
      {
        id: "vraks_tithe",
        label: "브락스 원정 보급선에 몸을 싣거나 초과 군수 할당을 떠맡는다",
        costSummary: "육신 -10, 입지 +15, 신앙 +6",
        mode: "tradeoff",
        outcomeText: "끝없는 포탄 상자와 사상자 명단 속에서 제국 전쟁 기계의 무게를 뼈저리게 익혔다.",
        delta: { body: -10, standing: 15, faith: 6 }
      },
      {
        id: "vraks_conserve",
        label: "최소 의무만 채우고 결속 인연의 징집 면제를 위해 뇌물을 쓴다",
        costSummary: "입지 -12, 결속 보호 및 신뢰 상승",
        mode: "tradeoff",
        outcomeText: "모아 둔 배급표와 연줄을 전부 쏟아부어 가까운 이의 이름을 징집 명단에서 지웠다.",
        delta: { standing: -12, bondTrustDelta: 15 }
      }
    ]
  },
  {
    id: "hist_badab_war",
    year: 901,
    title: "바답 전쟁 — 아스트랄 클로의 십일조 거부",
    scope: "galaxy",
    infantSummary: "메일스트롬 변방에서 스페이스 마린 챕터끼리 서로 총구를 겨누고 있다는 믿기 힘든 풍문이 떠돌았다.",
    adultText: "901.M41, 아스트랄 클로의 챕터 마스터 루프트 휴론이 제국 십일조를 거부하고 바답 섹터 분리를 선언했다. 충성파 챕터들과 제국 함대가 진압에 나서며 인근 행정망에 비상 감사령이 떨어졌다.",
    source: "Imperial Armour Vol. 9-10: The Badab War",
    choices: [
      {
        id: "badab_enforce_tithe",
        label: "십일조 비상 감찰에 앞장서 충성 서약을 증명한다",
        costSummary: "입지 +16, 권위 단련, 결속 신뢰 -8",
        mode: "tradeoff",
        outcomeText: "가혹한 징세 감찰을 밀어붙인 덕분에 상부의 의심을 피하고 자리를 지켰다.",
        delta: { standing: 16, aptitudePoints: { authority: 10 }, bondTrustDelta: -8 }
      },
      {
        id: "badab_shield_traders",
        label: "변방 상인과 동료들의 연좌제 처벌을 막기 위해 장부를 조정한다",
        costSummary: "입지 -10, 결속 신뢰 +14, 지략 단련",
        mode: "tradeoff",
        outcomeText: "위험을 감수하고 장부 끝자락을 지워 무고한 이들이 반역 혐의로 끌려가는 것을 막았다.",
        delta: { standing: -10, bondTrustDelta: 14, aptitudePoints: { cunning: 8 } }
      }
    ]
  },
  {
    id: "hist_second_armageddon",
    year: 941,
    title: "제2차 아마겟돈 전쟁 — 가즈쿨의 와아아아!",
    scope: "galaxy",
    infantSummary: "녹색 야수 오크 대군이 아마겟돈을 덮쳤고 야릭 커미사르와 블러드 엔젤이 맞서 싸운다는 속보가 울렸다.",
    adultText: "941.M41, 오크 워보스 가즈쿨 마그 우룩 스라카가 거대한 함대를 이끌고 아마겟돈을 침공했다. 야릭 커미사르와 단테의 분전 소식과 함께 전 성계에 군수 총동원령이 떨어진다.",
    source: "Codex: Armageddon / Second War for Armageddon",
    choices: [
      {
        id: "arm2_war_effort",
        label: "주야간 군수 동원과 방어선 증원에 몸을 던진다",
        costSummary: "육신 -12, 입지 +16, 신앙 +6",
        mode: "tradeoff",
        outcomeText: "하데스 하이브 항전 소식을 버팀목 삼아 끝없는 전시 교대를 견뎌 냈다.",
        delta: { body: -12, standing: 16, faith: 6, aptitudePoints: { might: 6 } }
      },
      {
        id: "arm2_gamble_salvage",
        label: "전선 보급선 혼잡을 틈타 귀한 전시 물자 유통권을 장악한다",
        costSummary: "극한 판정 권위, 성공 시 입지 +22 및 권위 상승, 실패 시 입지 -14",
        mode: "gamble",
        aptitude: "authority",
        baseChance: 54,
        outcomeText: "혼란한 전시 행정망을 단숨에 휘어잡아 구역 내 실세로 올라섰다.",
        delta: { standing: 22, aptitudePoints: { authority: 12 } },
        failText: "군수 감찰관의 불시 감사에 걸려 막대한 벌금과 강등 처분을 받았다.",
        failDelta: { standing: -14, body: -6 }
      }
    ]
  },
  {
    id: "hist_fall_of_cadia",
    year: 999,
    title: "카디아 붕괴와 시카트릭스 말레딕툼",
    scope: "galaxy",
    infantSummary: "밤하늘이 핏빛 균열로 두 동강 나던 날, 어른들은 황제 폐하의 이름을 외치며 바닥에 엎드렸다.",
    adultText: "999.M41, 카디아가 무너지고 은하를 가르는 대균열 시카트릭스 말레딕툼이 열렸다. 아스트로노미칸의 빛이 흔들리며 모든 행성에 광기와 공황이 덮친다.",
    source: "Gathering Storm: Fall of Cadia",
    choices: [
      {
        id: "cadia_hold_line",
        label: "무너지는 질서 속에서 끝까지 자리를 지키며 군중을 통제한다",
        costSummary: "육신 -14, 입지 +18, 신앙 +10",
        mode: "tradeoff",
        outcomeText: "카디아는 행성이 부서지기 전에 병사들이 먼저 무너지지 않았다는 외침 속에 끝내 버텨 냈다.",
        delta: { body: -14, standing: 18, faith: 10, aptitudePoints: { authority: 10 } }
      },
      {
        id: "cadia_stare_rift",
        label: "핏빛 대균열의 속삭임을 정면으로 받아 적으며 생존로를 찾는다",
        costSummary: "워프 오염 점화 +18, 지략 크게 상승, 입지 +8",
        mode: "tradeoff",
        outcomeText: "균열 너머의 비명 속에서 이상한 통찰을 얻었지만, 영혼에 지워지지 않는 얼룩이 스몄다.",
        delta: { corruption: 18, standing: 8, aptitudePoints: { cunning: 14 } }
      }
    ]
  },
  {
    id: "hist_indomitus_crusade",
    year: 1001,
    title: "인도미투스 성전 선포와 프라이머리스 배치",
    scope: "galaxy",
    infantSummary: "부활한 프라이마크 로부테 길리먼이 대성전을 선포하고 은빛 함대를 띄웠다는 복음이 암흑을 뚫고 전해졌다.",
    adultText: "001.M42, 제국의 섭정 로부테 길리먼이 인도미투스 성전을 선포하고 새로운 프라이머리스 스페이스 마린과 성전 함대를 은하 전역으로 출정시켰다. 제국의 반격에 몸을 실을지, 무너진 고향을 추스를지 기로에 섰다.",
    source: "Guy Haley: Avenging Son / Codex: Space Marines",
    choices: [
      {
        id: "indo_join_fleet",
        label: "인도미투스 성전 함대 증원대에 합류해 은하 수복전에 나선다",
        costSummary: "육신 -12, 입지 +20, 신앙 +8, 무력 단련",
        mode: "tradeoff",
        outcomeText: "아퀼라 깃발 아래 끝없는 수복전에 몸을 던지며 새로운 시대의 증인이 되었다.",
        delta: { body: -12, standing: 20, faith: 8, aptitudePoints: { might: 10 } }
      },
      {
        id: "indo_rebuild_home",
        label: "성전 출정 대신 대균열 직후 무너진 행성 질서와 결속을 복구한다",
        costSummary: "입지 +8, 결속 신뢰 +16, 권위 단련",
        mode: "tradeoff",
        outcomeText: "거대한 성전 함대가 떠난 뒤 남은 폐허에서 곁의 사람들과 다시 삶을 일으켜 세웠다.",
        delta: { standing: 8, bondTrustDelta: 16, aptitudePoints: { authority: 8 } }
      }
    ]
  }
];

export function getV4World(worldId: string): V4WorldProfile {
  return V4_WORLDS.find((w) => w.id === worldId) || V4_WORLDS[0];
}

export function getV4Era(eraId: string): V4EraProfile {
  return V4_ERAS.find((e) => e.id === eraId) || V4_ERAS[0];
}
