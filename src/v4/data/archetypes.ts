import type { AptitudeKey, AptitudeRank, ArchetypeId, Stage1ArchetypeId } from "../types";

export interface ArchetypeRankSpec {
  title: string;
  minAge: number;
  minStanding: number;
  minAptitude?: { key: AptitudeKey; rank: AptitudeRank };
  lifeBonus?: number;
}

export interface ProactiveActionSpec {
  id: string;
  label: string;
  summary: string;
  minAge: number;
  minStanding?: number;
  targetArchetype?: Stage1ArchetypeId;
  costStanding?: number;
  costBody?: number;
  gainStanding?: number;
  gainAptitude?: { key: AptitudeKey; points: number };
  igniteCorruption?: number;
}

export interface ArchetypeMeta {
  id: ArchetypeId;
  name: string;
  standingLabel: string;
  stage1Enabled: boolean;
  baseEntropy: number;
  lifeBonus: number;
  transhuman: boolean;
  ranks: ArchetypeRankSpec[];
  proactiveActions: ProactiveActionSpec[];
}

export const ARCHETYPES_META: Record<ArchetypeId, ArchetypeMeta> = {
  menial_citizen: {
    id: "menial_citizen",
    name: "하층민·시민",
    standingLabel: "배급선",
    stage1Enabled: true,
    baseEntropy: 4,
    lifeBonus: 0,
    transhuman: false,
    ranks: [
      { title: "하층 노역자", minAge: 14, minStanding: 0 },
      { title: "공장 숙련공", minAge: 18, minStanding: 62, minAptitude: { key: "cunning", rank: 1 } },
      { title: "구역 반장", minAge: 26, minStanding: 78, minAptitude: { key: "authority", rank: 2 } },
      { title: "길드 감독관", minAge: 36, minStanding: 86, minAptitude: { key: "authority", rank: 3 }, lifeBonus: 6 }
    ],
    proactiveActions: [
      {
        id: "act_enlist_guard",
        label: "아스트라 밀리타룸 자원 입대",
        summary: "배급 불안을 벗어나 전선 공훈의 길로 들어섬",
        minAge: 16,
        targetArchetype: "astra_militarum",
        costBody: 4
      },
      {
        id: "act_overtime_ration",
        label: "위험 구역 초과 노역",
        summary: "육신을 깎아 당장의 배급선 16 회복",
        minAge: 14,
        costBody: 8,
        gainStanding: 16
      }
    ]
  },
  astra_militarum: {
    id: "astra_militarum",
    name: "아스트라 밀리타룸·방위군",
    standingLabel: "공훈선",
    stage1Enabled: true,
    baseEntropy: 5,
    lifeBonus: 2,
    transhuman: false,
    ranks: [
      { title: "제국 방위군 병사", minAge: 14, minStanding: 0 },
      { title: "베테랑 분대장", minAge: 20, minStanding: 64, minAptitude: { key: "might", rank: 1 } },
      { title: "연대 중위", minAge: 27, minStanding: 78, minAptitude: { key: "authority", rank: 2 } },
      { title: "연대 대령", minAge: 36, minStanding: 88, minAptitude: { key: "authority", rank: 3 }, lifeBonus: 10 }
    ],
    proactiveActions: [
      {
        id: "act_vanguard_sortie",
        label: "선봉 정찰 자원",
        summary: "부상 위험을 감수하고 공훈선 18 및 무력 확보",
        minAge: 16,
        costBody: 10,
        gainStanding: 18,
        gainAptitude: { key: "might", points: 7 }
      },
      {
        id: "act_petition_inquisition",
        label: "이단심문소 수행원 지원",
        summary: "전선 공훈을 바탕으로 심문소 조사단에 투신",
        minAge: 22,
        minStanding: 70,
        targetArchetype: "inquisition",
        costStanding: 10
      }
    ]
  },
  schola_commissariat: {
    id: "schola_commissariat",
    name: "스콜라·커미사르·템페스투스",
    standingLabel: "규율·공훈선",
    stage1Enabled: true,
    baseEntropy: 5,
    lifeBonus: 5,
    transhuman: false,
    ranks: [
      { title: "스콜라 프로제니움 생도", minAge: 14, minStanding: 0 },
      { title: "생도 커미사르", minAge: 19, minStanding: 60, minAptitude: { key: "authority", rank: 1 } },
      { title: "정식 커미사르", minAge: 25, minStanding: 76, minAptitude: { key: "authority", rank: 2 } },
      { title: "로드 커미사르", minAge: 35, minStanding: 88, minAptitude: { key: "authority", rank: 3 }, lifeBonus: 12 }
    ],
    proactiveActions: [
      {
        id: "act_field_inspection",
        label: "전선 기강 순찰",
        summary: "규율·공훈선 16 회복 및 권위 단련",
        minAge: 18,
        costBody: 6,
        gainStanding: 16,
        gainAptitude: { key: "authority", points: 7 }
      },
      {
        id: "act_transfer_inquisition",
        label: "이단심문소 파견 신청",
        summary: "규율 장교 경력으로 심문소 조사단에 합류",
        minAge: 24,
        minStanding: 72,
        targetArchetype: "inquisition",
        costStanding: 8
      }
    ]
  },
  inquisition: {
    id: "inquisition",
    name: "이단심문소",
    standingLabel: "권한·감시선",
    stage1Enabled: true,
    baseEntropy: 6,
    lifeBonus: 12,
    transhuman: false,
    ranks: [
      { title: "심문소 수행원", minAge: 18, minStanding: 0 },
      { title: "심문관 보좌", minAge: 25, minStanding: 66, minAptitude: { key: "cunning", rank: 2 } },
      { title: "정식 이단심문관", minAge: 33, minStanding: 80, minAptitude: { key: "authority", rank: 3 }, lifeBonus: 15 },
      { title: "로드 이단심문관", minAge: 45, minStanding: 90, minAptitude: { key: "cunning", rank: 4 }, lifeBonus: 25 }
    ],
    proactiveActions: [
      {
        id: "act_purge_cell",
        label: "지하 이단 점조직 기습",
        summary: "부상 위험을 걸고 권한·감시선 18 및 지략 확보",
        minAge: 18,
        costBody: 9,
        gainStanding: 18,
        gainAptitude: { key: "cunning", points: 8 }
      },
      {
        id: "act_consult_forbidden",
        label: "봉인 서고 금서 열람",
        summary: "워프 오염 위험을 안고 지략과 권한 크게 확보",
        minAge: 20,
        gainStanding: 14,
        gainAptitude: { key: "cunning", points: 12 },
        igniteCorruption: 14
      }
    ]
  },
  astartes: {
    id: "astartes",
    name: "아뎁투스 아스타르테스·드레드노트",
    standingLabel: "챕터 명예선",
    stage1Enabled: true,
    baseEntropy: 4,
    lifeBonus: 240,
    transhuman: true,
    ranks: [
      { title: "스카우트 신병", minAge: 14, minStanding: 0 },
      { title: "배틀 브라더", minAge: 19, minStanding: 60, minAptitude: { key: "might", rank: 2 } },
      { title: "베테랑 서전트", minAge: 55, minStanding: 78, minAptitude: { key: "might", rank: 3 } },
      { title: "중대장", minAge: 110, minStanding: 88, minAptitude: { key: "authority", rank: 4 }, lifeBonus: 80 }
    ],
    proactiveActions: [
      {
        id: "act_chapter_patrol",
        label: "변경 워프 경계 출격",
        summary: "챕터 명예선 18 확보 및 무력 단련",
        minAge: 16,
        costBody: 8,
        gainStanding: 18,
        gainAptitude: { key: "might", points: 8 }
      }
    ]
  },
  adepta_sororitas: {
    id: "adepta_sororitas",
    name: "아뎁타 소로리타스",
    standingLabel: "신앙·규율선",
    stage1Enabled: false,
    baseEntropy: 5,
    lifeBonus: 6,
    transhuman: false,
    ranks: [{ title: "전투 수녀", minAge: 16, minStanding: 0 }],
    proactiveActions: []
  },
  ecclesiarchy: {
    id: "ecclesiarchy",
    name: "아뎁투스 미니스토룸 성직자",
    standingLabel: "교단 신망선",
    stage1Enabled: false,
    baseEntropy: 4,
    lifeBonus: 6,
    transhuman: false,
    ranks: [{ title: "교구 사제", minAge: 16, minStanding: 0 }],
    proactiveActions: []
  },
  adeptus_mechanicus: {
    id: "adeptus_mechanicus",
    name: "아뎁투스 메카니쿠스",
    standingLabel: "연산 신임선",
    stage1Enabled: false,
    baseEntropy: 4,
    lifeBonus: 45,
    transhuman: false,
    ranks: [{ title: "테크-프리스트 수습", minAge: 16, minStanding: 0 }],
    proactiveActions: []
  },
  arbites_administratum: {
    id: "arbites_administratum",
    name: "아뎁투스 아르비테스·행정부",
    standingLabel: "법령·공훈선",
    stage1Enabled: false,
    baseEntropy: 4,
    lifeBonus: 4,
    transhuman: false,
    ranks: [{ title: "치안 서기", minAge: 16, minStanding: 0 }],
    proactiveActions: []
  },
  imperial_nobility: {
    id: "imperial_nobility",
    name: "제국 귀족·행성 총독·하이 로드",
    standingLabel: "가문 위신선",
    stage1Enabled: false,
    baseEntropy: 6,
    lifeBonus: 20,
    transhuman: false,
    ranks: [{ title: "귀족 방계", minAge: 16, minStanding: 0 }],
    proactiveActions: []
  },
  imperial_navy_rt: {
    id: "imperial_navy_rt",
    name: "임페리얼 네이비·로그 트레이더",
    standingLabel: "함대·무역선",
    stage1Enabled: false,
    baseEntropy: 5,
    lifeBonus: 8,
    transhuman: false,
    ranks: [{ title: "공허 선원", minAge: 16, minStanding: 0 }],
    proactiveActions: []
  },
  sanctioned_psyker: {
    id: "sanctioned_psyker",
    name: "공인 사이커·내비게이터",
    standingLabel: "통제·정신선",
    stage1Enabled: false,
    baseEntropy: 6,
    lifeBonus: 4,
    transhuman: false,
    ranks: [{ title: "공인 사이커", minAge: 16, minStanding: 0 }],
    proactiveActions: []
  },
  imperial_apex_elite: {
    id: "imperial_apex_elite",
    name: "초월 정예",
    standingLabel: "황궁·기밀 사명선",
    stage1Enabled: false,
    baseEntropy: 5,
    lifeBonus: 320,
    transhuman: true,
    ranks: [{ title: "황궁 수호자", minAge: 18, minStanding: 0 }],
    proactiveActions: []
  },
  chaos_heretic: {
    id: "chaos_heretic",
    name: "이단·카오스 추종자",
    standingLabel: "암흑 신의 총애선",
    stage1Enabled: false,
    baseEntropy: 7,
    lifeBonus: 10,
    transhuman: false,
    ranks: [{ title: "배교자", minAge: 16, minStanding: 0 }],
    proactiveActions: []
  }
};

export const STAGE1_ARCHETYPES: Stage1ArchetypeId[] = [
  "menial_citizen",
  "astra_militarum",
  "schola_commissariat",
  "inquisition",
  "astartes"
];

export function getRankTitle(archetypeId: ArchetypeId, rankIndex: number, age: number, isKrieg: boolean): string {
  if (age < 14) {
    if (isKrieg) return "비타-움 생도 개체";
    if (archetypeId === "schola_commissariat") return "스콜라 프로제니움 유년 생도";
    return "제국 유년 시민";
  }
  if (archetypeId === "inquisition" && rankIndex === 0 && age < 18) {
    return "심문소 견습 정보원";
  }
  const meta = ARCHETYPES_META[archetypeId];
  const clamped = Math.max(0, Math.min(meta.ranks.length - 1, rankIndex));
  return meta.ranks[clamped].title;
}
