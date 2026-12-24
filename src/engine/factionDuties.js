// 21세력(+세부 4계열 = 25종) 능동 호출형 직군 권한 · 임무 미니 드라마 모듈 (Phase 2 — 4년 쿨다운 · 만렙 대체 효용 · 0자해)
import {
  computeRoleBand,
  josa
} from "./formatters.js";
import { getCareerDoctrine, getStatCap } from "./statCaps.js";

const MATCHED_ARC_BY_PROFILE = {
  inquisition: "arc_inquisition_cell",
  arbites: "arc_inquisition_cell",
  commissariat: "arc_inquisition_cell",
  sororitas: "arc_inquisition_cell",
  ecclesiarchy: "arc_inquisition_cell",
  militarum: "arc_frontline_campaign",
  astartes: "arc_frontline_campaign",
  grey_knights: "arc_frontline_campaign",
  custodes: "arc_frontline_campaign",
  imperial_knight: "arc_frontline_campaign",
  rogue_trader: "arc_frontier_expedition",
  rt_seneschal: "arc_frontier_expedition",
  navy: "arc_frontier_expedition",
  navis_navigator: "arc_frontier_expedition",
  governor: "arc_frontier_expedition",
  mechanicus: "arc_archeotech_dig",
  administratum: "arc_archeotech_dig",
  psyker: "arc_archeotech_dig",
  civil: "arc_archeotech_dig",
  schola_cadet: "arc_archeotech_dig",
  saint_vessel: "arc_inquisition_cell",
  living_saint: "arc_frontline_campaign",
  officio_assassinorum: "arc_inquisition_cell",
  underworld: "arc_chaos_uprising",
  chaos: "arc_chaos_uprising"
};

// 21세력 + 세부 4계열(schola_cadet, underworld, rt_seneschal, saint_vessel) = 25종 직군 임무 프로필
export const FACTION_DUTY_PROFILES = {
  civil: {
    key: "civil",
    actionTitle: "[직군 임무] 길드·노역 조합 긴급 청원 처리",
    actionDesc: "행성 공방과 상업 조합의 납기·분쟁을 직접 돌파해 입지와 준비 태세를 다진다",
    category: "직군 임무 · 시민 길드",
    eventTitle: "길드·작업장 긴급 납품 분쟁",
    deedLabel: "길드·작업장 분쟁 타결",
    sceneHook: "촉박한 제국 십일조 선적을 앞두고 길드 공방과 하역 노무자 사이에 분규가 터졌다.",
    primaryStat: "Int",
    primaryLabel: "공정 재조정과 장부 감사로 납기를 맞춘다",
    altStat: "Fel",
    altLabel: "조합 대표 설득으로 자율 교대 협정을 끌어낸다",
    safeLabel: "비상 예비 자재를 풀어 공정만 유지한다",
    prepLabel: "조합 생산 공정 숙련",
    safePrepLabel: "안정적 공방 보급",
    source: "Dark Heresy 2e: Core Rulebook"
  },
  schola_cadet: {
    key: "schola_cadet",
    actionTitle: "[생도 임무] 스콜라 프로제니움 종합 모의 평가",
    actionDesc: "교관의 감독 아래 전술·신학·규율 과제를 수행해 엘리트 기관 추천을 노린다",
    category: "생도 임무 · 스콜라",
    eventTitle: "스콜라 수도원 야간 종합 평가",
    deedLabel: "스콜라 종합 평가 통과",
    sceneHook: "스콜라 교관단이 상위 기관 추천 명단을 앞두고 예기치 못한 야간 비상 평가를 소집했다.",
    primaryStat: "WP",
    primaryLabel: "고된 규율 시험과 암송 심사를 버텨 낸다",
    altStat: "Int",
    altLabel: "전술 교범 해석과 지휘 모의전에 나선다",
    safeLabel: "동기들과 보조를 맞춰 규정 과제를 마친다",
    prepLabel: "스콜라 교관 호평",
    safePrepLabel: "수도원 기초 규율",
    source: "Lexicanum: Schola Progenium"
  },
  underworld: {
    key: "underworld",
    actionTitle: "[암흑가 임무] 하층 암흑가 밀수망·영역 장악",
    actionDesc: "하층 구역 밀수 경로와 경쟁 패거리를 정리해 암흑가 영향력과 전리품을 챙긴다",
    category: "직군 임무 · 암흑가",
    eventTitle: "암흑가 비밀 선창의 야간 밀수",
    deedLabel: "비밀 선창 밀수선 장악",
    sceneHook: "경비대의 순찰이 뜸해진 하층 폐쇄 선창으로 정체불명의 무기 상자 밀수선이 접안했다.",
    primaryStat: "WS",
    primaryLabel: "경쟁 감시조를 제압하고 화물을 가로챈다",
    altStat: "Fel",
    altLabel: "밀수업자와 통행세 협상으로 상납선을 튼다",
    safeLabel: "충돌을 피하고 하층 첩보망만 정비한다",
    prepLabel: "암흑가 정보망 우위",
    safePrepLabel: "하층 구역 경계",
    isShadow: true,
    source: "Necromunda: Underhive Rulebook"
  },
  militarum: {
    key: "militarum",
    actionTitle: "[군사 임무] 아스트라 밀리타룸 전선 정찰 및 병력 운용",
    actionDesc: "전선 정찰, 화력 좌표 확인, 부대 정비를 수행해 공훈과 전술 우위를 확보한다",
    category: "직군 임무 · 밀리타룸",
    eventTitle: "전선 회색 지대 긴급 정찰 작전",
    deedLabel: "전선 회색 지대 정찰 완수",
    sceneHook: "적의 야간 기습 징후가 포착된 회색 지대 전방으로 즉각 정찰과 화력 조율이 요구된다.",
    primaryStat: "BS",
    primaryLabel: "정찰조를 엄호하며 적 관측 초소를 제압한다",
    altStat: "T",
    altLabel: "포화 속 참호 방벽과 탄약을 보강한다",
    safeLabel: "야간 경계를 서고 화기 정비를 마친다",
    prepLabel: "전선 사격 영점 정렬",
    safePrepLabel: "참호 방비 태세",
    source: "Codex: Astra Militarum / Only War"
  },
  commissariat: {
    key: "commissariat",
    actionTitle: "[정무 임무] 오피시오 프리펙투스 연대 군기 감찰",
    actionDesc: "탈영과 패배주의를 색출하고 연대의 사기와 전투 규율을 철혈로 바로잡는다",
    category: "직군 임무 · 커미사르",
    eventTitle: "연대 병영 불시 군기 감찰",
    deedLabel: "연대 병영 군기 확립",
    sceneHook: "장기 교착전 속에 연대 막사 일각에서 불온한 유언비어와 군무 이탈 조짐이 감지되었다.",
    primaryStat: "WP",
    primaryLabel: "서릿발 같은 훈시와 처분으로 군기를 세운다",
    altStat: "Fel",
    altLabel: "고참 부사관들과 면담해 불만을 잠재운다",
    safeLabel: "군수 장부와 배분표를 감사해 불만을 자른다",
    prepLabel: "철혈 군기 확립",
    safePrepLabel: "병영 보급 점검",
    source: "Codex: Astra Militarum / Commissar Lore"
  },
  sororitas: {
    key: "sororitas",
    actionTitle: "[성전 임무] 아뎁타 소로리타스 성소 순찰 및 정화",
    actionDesc: "불타는 신앙과 볼터 사격으로 이단 징후를 척결하고 순교자의 성화를 드높인다",
    category: "직군 임무 · 소로리타스",
    eventTitle: "수녀회 성소 외곽 이단 침투 색출",
    deedLabel: "성소 외곽 이단 정화",
    sceneHook: "성당 외곽 순례자 구획에 금지된 문양과 변이 징후가 드러나 수녀회가 즉각 출동했다.",
    primaryStat: "WP",
    primaryLabel: "순교자의 기도와 함께 이단 은거지를 정화한다",
    altStat: "BS",
    altLabel: "축성 볼터 사격으로 도주하는 배교자를 끊는다",
    safeLabel: "철야 기도와 무구 축성 의식으로 결의를 다진다",
    prepLabel: "순교자의 성화 축성",
    safePrepLabel: "성소 경비 기도",
    source: "Codex: Adepta Sororitas"
  },
  ecclesiarchy: {
    key: "ecclesiarchy",
    actionTitle: "[교구 임무] 에클레시아키 대중 설교 및 구호 사목",
    actionDesc: "대성당 광장 설교와 성물 봉헌으로 군중의 황제 신앙과 교단 권위를 세운다",
    category: "직군 임무 · 국교회",
    eventTitle: "교구 대성당의 신앙 집회와 구호",
    deedLabel: "교구 대성당 신앙 집회 집전",
    sceneHook: "흉흉한 소문 속에 수많은 제국 시민과 순례자들이 교구 성당 계단에 몰려들었다.",
    primaryStat: "Fel",
    primaryLabel: "대설교로 군중의 공포를 헌신으로 바꾼다",
    altStat: "WP",
    altLabel: "구호소에서 병자와 상이군을 축복하며 정화한다",
    safeLabel: "찬송과 함께 교구 헌금·구호 장부를 정비한다",
    prepLabel: "신도들의 열렬한 신앙",
    safePrepLabel: "교구 사목 안정",
    source: "Codex: Adeptus Ministorum"
  },
  astartes: {
    key: "astartes",
    actionTitle: "[챕터 임무] 아스타르테스 강습 타격 및 전투 의례",
    actionDesc: "죽음의 천사 전술 교리에 따라 적 거점을 분쇄하고 형제단의 무훈을 쌓는다",
    category: "직군 임무 · 아스타르테스",
    eventTitle: "아스타르테스 외과수술식 신속 타격",
    deedLabel: "적 지휘 벙커 신속 강습",
    sceneHook: "전투 바지선 오스펙스 망에 적 지휘 벙커의 약점이 짧게 노출되었다. 즉각적인 강하 결단이 필요하다.",
    primaryStat: "WS",
    primaryLabel: "체인소드와 볼터로 적 지휘핵심을 도륙한다",
    altStat: "BS",
    altLabel: "정밀 화력으로 증원로를 끊고 교두보를 굳힌다",
    safeLabel: "챕터 의례와 함께 전투 무구를 정비하고 복기한다",
    prepLabel: "죽음의 천사 강습 준비",
    safePrepLabel: "무기고 전술 정비",
    source: "Codex: Space Marines"
  },
  grey_knights: {
    key: "grey_knights",
    actionTitle: "[정화 임무] 타이탄 제666챕터 워프 균열 봉인",
    actionDesc: "진명 서고의 비문과 네메시스 포스 무구로 악마 현현 징후를 비밀리에 소멸시킨다",
    category: "직군 임무 · 그레이 나이트",
    eventTitle: "타이탄 비문에 포착된 악마 현현 징후",
    deedLabel: "타이탄 비문 워프 균열 봉인",
    sceneHook: "프로그노스티카르의 예언이 미약한 워프 균열을 지목했다. 소환이 완성되기 전에 흔적 없이 끊어야 한다.",
    primaryStat: "WP",
    primaryLabel: "이지스 장벽을 세우고 금기의 진명으로 추방한다",
    altStat: "WS",
    altLabel: "네메시스 무기로 이단 소환사 무리를 베어 넘긴다",
    safeLabel: "룬 갑주 각인을 점검하고 정화 명상에 잠긴다",
    prepLabel: "이지스 666 결계",
    safePrepLabel: "은빛 성소 정화",
    source: "Codex: Grey Knights"
  },
  custodes: {
    key: "custodes",
    actionTitle: "[황금 임무] 만 명의 황금 수호 혈전 훈련 · 위협 차단",
    actionDesc: "황금 옥좌의 방어선 시뮬레이션 또는 은밀한 은하 위협 선제 제거를 수행한다",
    category: "직군 임무 · 쿠스토데스",
    eventTitle: "황궁 1만 인의 혈전 점검과 첩보 심의",
    deedLabel: "황금 옥좌 위협 선제 차단",
    sceneHook: "황궁 첩보망이 황금 옥좌의 안위에 잠재적 위협이 될 수 있는 외곽 변수를 보고해 왔다.",
    primaryStat: "WS",
    primaryLabel: "가디언 스피어로 극한의 선제 제압에 나선다",
    altStat: "Int",
    altLabel: "전략 연산과 혈전 훈련으로 방어 공백을 메운다",
    safeLabel: "아우라마이티를 손질하며 사유와 경계를 잇는다",
    prepLabel: "황금 근위대 선제 통찰",
    safePrepLabel: "황궁 불침번 태세",
    source: "Codex: Adeptus Custodes"
  },
  inquisition: {
    key: "inquisition",
    actionTitle: "[심문소 임무] 로제트의 이름으로 비밀 심문 · 첩보 발동",
    actionDesc: "로제트 절대 권한으로 이단·외계·악마 첩보를 색출하고 행성 권력층을 압박한다",
    category: "직군 임무 · 이단심문소",
    eventTitle: "로제트 기밀 수사와 비밀 심문",
    deedLabel: "로제트 기밀 수사 완결",
    sceneHook: "심문소 암호망에 성역 상층부의 이단 연루 정황을 가리키는 기밀 조서가 올라왔다.",
    primaryStat: "Int",
    primaryLabel: "비밀 자금줄과 암호 문서를 역추적한다",
    altStat: "Inf",
    altLabel: "심문관 로제트를 내밀어 협조를 강제 징발한다",
    safeLabel: "위장 신분을 지키며 보고서만 조용히 대조한다",
    prepLabel: "심문소 첩보 압박",
    safePrepLabel: "암호 정보망 유지",
    source: "Dark Heresy 2e: Core Rulebook"
  },
  mechanicus: {
    key: "mechanicus",
    actionTitle: "[기계교 임무] 누스피어 해독 및 고대 유물 탐사",
    actionDesc: "옴니시아의 연산 망을 동원해 고대 기계령을 각성시키고 기술 정통을 수호한다",
    category: "직군 임무 · 기계교",
    eventTitle: "성소 누스피어 이상 신호 분석",
    deedLabel: "성소 누스피어 잔류 신호 해독",
    sceneHook: "성역 누스피어 데이터 흐름 속에서 잊힌 암흑기 공장 구획의 잔류 신호가 포착되었다.",
    primaryStat: "Int",
    primaryLabel: "연산 프로토콜로 발원지와 설계 단편을 해독한다",
    altStat: "T",
    altLabel: "고압 전류를 견디며 낡은 플라즈마 코어를 수리한다",
    safeLabel: "기계령 축성 기름을 바르고 기어 정렬을 점검한다",
    prepLabel: "누스피어 연산 최적화",
    safePrepLabel: "기계령 축성 정비",
    source: "Codex: Adeptus Mechanicus"
  },
  navy: {
    key: "navy",
    actionTitle: "[함대 임무] 임페리얼 네이비 성간 순찰 및 해적 소탕",
    actionDesc: "성간 항로의 안전을 확보하고 해적 함대와 변방 침입자를 포격으로 분쇄한다",
    category: "직군 임무 · 제국 해군",
    eventTitle: "성간 항로 도약점 초계 교전",
    deedLabel: "항로 도약점 해적 격멸",
    sceneHook: "성계 맨더빌 포인트 근처의 수송 선단을 노리는 정체불명의 약탈 선박이 포착되었다.",
    primaryStat: "BS",
    primaryLabel: "마크로 캐논 일제 사격으로 적 함교를 타격한다",
    altStat: "Ag",
    altLabel: "급속 선회 기동으로 적 어뢰 사선을 벗어난다",
    safeLabel: "선단 호위 대형을 지키며 정찰 보고서를 송신한다",
    prepLabel: "함대 포격 사격 제원",
    safePrepLabel: "함교 항해 경계",
    source: "Battlefleet Gothic / Rogue Trader"
  },
  arbites: {
    key: "arbites",
    actionTitle: "[치안 임무] 렉스 임페리알리스 강제 집행 및 진압",
    actionDesc: "제국법의 가혹한 집행관으로서 십일조 거부 세력과 무장 폭동을 분쇄한다",
    category: "직군 임무 · 아르비테스",
    eventTitle: "요새 법정 긴급 체포 영장 집행",
    deedLabel: "요새 법정 영장 강제 집행",
    sceneHook: "제국법 위반 혐의를 받는 무장 파벌이 요새 구획 바리케이드 너머로 무력 대치를 시작했다.",
    primaryStat: "WP",
    primaryLabel: "제국법 칙령을 선포하고 방패 대열을 돌파시킨다",
    altStat: "WS",
    altLabel: "쇼크 마울로 저항하는 주동자를 직접 제압한다",
    safeLabel: "포위망을 지키며 수도와 전력만 끊어 항복시킨다",
    prepLabel: "제국법 위압 집행",
    safePrepLabel: "요새 법정 봉쇄",
    source: "Dark Heresy: Book of Judgement"
  },
  administratum: {
    key: "administratum",
    actionTitle: "[행정 임무] 아드미니스트라툼 십일조 감사 · 물자 배정",
    actionDesc: "성계 전체의 장부와 조세 기록을 감사해 은닉 물자를 환수하고 행정 권위를 키운다",
    category: "직군 임무 · 행정부",
    eventTitle: "성계 십일조 장부 특별 감사",
    deedLabel: "성계 십일조 횡령 감사 완료",
    sceneHook: "최근 3년간 제출된 물자 수송 목록과 실제 창고 재고 사이에 수상한 오차가 발견되었다.",
    primaryStat: "Int",
    primaryLabel: "수만 장의 장부를 교차 대조해 횡령을 색출한다",
    altStat: "Inf",
    altLabel: "감사관 인장으로 책임자들을 즉시 소환·문책한다",
    safeLabel: "서식 오류를 바로잡고 차기 배분표를 확정한다",
    prepLabel: "행정 감사 정확도",
    safePrepLabel: "서고 원장 정비",
    source: "Imperium Maledictum / Administratum"
  },
  governor: {
    key: "governor",
    actionTitle: "[통치 임무] 첨탑 궁정 어전 회의 · 행성 칙령 선포",
    actionDesc: "귀족 가문과 행성 방위대, 십일조 징수 체계를 통솔해 성계의 패권을 공고히 한다",
    category: "직군 임무 · 제국 통치부",
    eventTitle: "행성 의회 비상 예산 및 치안 칙령",
    deedLabel: "행성 의회 비상 칙령 관철",
    sceneHook: "성계 내 귀족 파벌과 상업 길드가 방위군 증강 분담금을 놓고 첨탑 궁정을 사이에 두고 맞섰다.",
    primaryStat: "Inf",
    primaryLabel: "제국 총독의 권위로 분담 칙령을 관철한다",
    altStat: "Fel",
    altLabel: "유력 가문들과 이면 합의로 충성을 확보한다",
    safeLabel: "세율을 유지한 채 예비비로 방위선만 보강한다",
    prepLabel: "궁정 통치 장악력",
    safePrepLabel: "성계 정무 안정",
    source: "Rogue Trader / Imperium Governance"
  },
  rogue_trader: {
    key: "rogue_trader",
    actionTitle: "[영장 임무] 무역 영장 행사 · 변경 개척 항해",
    actionDesc: "고대 무역 영장의 특권으로 미지 성계 교역, 유물 거래, 해적 토벌을 주도한다",
    category: "직군 임무 · 로그 트레이더",
    eventTitle: "변경 성계 독점 교역 협상",
    deedLabel: "변경 성계 독점 교역 체결",
    sceneHook: "변경 독립 정거장의 집정관이 진귀한 성물과 희귀 광물 독점 계약권을 내걸었다.",
    primaryStat: "Fel",
    primaryLabel: "무역 영장의 위엄으로 파격적인 독점 계약을 따낸다",
    altStat: "Inf",
    altLabel: "기함 호위 함대의 무력을 과시해 상권을 장악한다",
    safeLabel: "정기 보급품만 공정가로 매입해 자산을 불린다",
    prepLabel: "무역 영장 외교 우위",
    safePrepLabel: "선단 보급 확충",
    source: "Rogue Trader Core Rulebook"
  },
  rt_seneschal: {
    key: "rt_seneschal",
    actionTitle: "[참모 임무] 선단 회계 감사 · 비밀 교역 알선",
    actionDesc: "로그 트레이더 기함의 실무 총책으로서 비밀 인맥망과 상단 회계를 운용한다",
    category: "직군 임무 · 세네샬",
    eventTitle: "선단 이면 장부 및 기밀 교역 조율",
    deedLabel: "선단 이면 장부 · 기밀 교역 조율",
    sceneHook: "가문 선단의 차기 원정을 앞두고 첩보 중개인과 채권단 대표가 기밀 회합을 청했다.",
    primaryStat: "Fel",
    primaryLabel: "치밀한 협상으로 원정 자금과 항해 첩보를 확보한다",
    altStat: "Int",
    altLabel: "세관·길드 장부의 허점으로 영장 수익률을 높인다",
    safeLabel: "승무원 급여와 창고 재고를 맞추어 분란을 막는다",
    prepLabel: "세네샬 비밀 교섭망",
    safePrepLabel: "기함 재무 안정",
    source: "Rogue Trader: Seneschal Lore"
  },
  psyker: {
    key: "psyker",
    actionTitle: "[사이킥 임무] 아스트라 텔레파티카 예지 · 워프 교신 해독",
    actionDesc: "영혼 결속의 제동을 유지한 채 아스트로패스 합창과 위험한 워프 감응을 수행한다",
    category: "직군 임무 · 공인 사이커",
    eventTitle: "워프 해류 교란 속 긴급 텔레파시 수신",
    deedLabel: "긴급 텔레파시 군사 암호 수신",
    sceneHook: "성역 아스트로패스 성가대가 잡음에 휩싸이며 긴급 제국 군사 암호 수신이 지연되고 있다.",
    primaryStat: "WP",
    primaryLabel: "정신 방벽을 세워 왜곡된 텔레파시 전문을 건진다",
    altStat: "Int",
    altLabel: "상징과 타로 비유를 해독해 전략 경고를 복원한다",
    safeLabel: "심층 감응을 멈추고 안정화 의식으로 정신을 지킨다",
    prepLabel: "영혼 결속 집중력",
    safePrepLabel: "사이킥 제동 안정",
    source: "Dark Heresy: Astra Telepathica"
  },
  navis_navigator: {
    key: "navis_navigator",
    actionTitle: "[항법 임무] 제3의 눈 워프 측량 · 가문 항로 개척",
    actionDesc: "아스트로노미칸의 등불을 관측해 안전하고 빠른 워프 도약 좌표를 산출한다",
    category: "직군 임무 · 항법사",
    eventTitle: "불안정한 워프 해류 돌파 측량",
    deedLabel: "난류 너머 성간 항로 측량",
    sceneHook: "함대가 건너야 할 맨더빌 포인트 너머의 워프 해류가 사납게 소용돌이치고 있다.",
    primaryStat: "WP",
    primaryLabel: "제3의 눈을 열어 아스트로노미칸의 빛으로 길을 연다",
    altStat: "Int",
    altLabel: "비전 성도와 조류표를 대조해 우회 항로를 찾는다",
    safeLabel: "단축 항해를 미루고 안전한 연안 도약을 지시한다",
    prepLabel: "제3의 눈 항로 통찰",
    safePrepLabel: "나비스 가문 안전 수칙",
    source: "Rogue Trader: The Navis Primer"
  },
  officio_assassinorum: {
    key: "officio_assassinorum",
    actionTitle: "[암살 임무] 오피시오 아사시노룸 비밀 표적 숙청",
    actionDesc: "이름 없는 그림자로서 반역자·외계 수괴를 흔적 없이 지워 제국의 균형을 맞춘다",
    category: "직군 임무 · 암살청",
    eventTitle: "극비 표적 제거 지령 하달",
    deedLabel: "암살청 극비 표적 숙청",
    sceneHook: "테라의 그림자 대리인으로부터 지역 반란을 사주하는 요인의 즉시 제거 명령이 암호로 내려왔다.",
    primaryStat: "Ag",
    primaryLabel: "사각을 파고들어 단 한 번의 일격으로 표적을 지운다",
    altStat: "BS",
    altLabel: "장거리 저격과 맹독으로 경호원 모르게 끝낸다",
    safeLabel: "잠복 거점에서 표적의 일과와 교대 시간만 수집한다",
    prepLabel: "침묵의 일격 살기",
    safePrepLabel: "은밀 잠복 관찰",
    source: "Codex: Imperial Agents / Assassinorum"
  },
  imperial_knight: {
    key: "imperial_knight",
    actionTitle: "[기사 임무] 나이트 기체 출격 · 스론 메카니쿰 동조",
    actionDesc: "조상들의 기억이 깃든 스론 메카니쿰과 교감하며 거대 전쟁 기계로 전장을 호령한다",
    category: "직군 임무 · 임페리얼 나이트",
    eventTitle: "기사 가문 영지 외곽 적 기갑 격멸",
    deedLabel: "기사 가문 영지 방위 승리",
    sceneHook: "기사 가문 영지 경계선에 적의 중장갑 약탈 부대가 침입해 성채 경보가 울렸다.",
    primaryStat: "WS",
    primaryLabel: "리퍼 체인소드로 돌진해 적 기갑을 양단한다",
    altStat: "WP",
    altLabel: "조상 영혼의 울림을 다스려 기체 출력을 끌어올린다",
    safeLabel: "사크리스탄과 함께 이온 실드와 관절을 점검한다",
    prepLabel: "스론 메카니쿰 동조",
    safePrepLabel: "사크리스탄 기체 정비",
    source: "Codex: Imperial Knights"
  },
  saint_vessel: {
    key: "saint_vessel",
    actionTitle: "[성광 임무] 기적의 그릇 전선 치유 · 신앙 기적",
    actionDesc: "절망한 제국군과 난민들 사이에 황제의 빛을 불어넣어 흔들리는 전선을 붙든다",
    category: "직군 임무 · 성광의 그릇",
    eventTitle: "붕괴 직전 전선의 신앙 각성",
    deedLabel: "붕괴 전선 성광 각성",
    sceneHook: "적의 압도적인 포화 앞에 사기가 꺾인 방위군 대열 한가운데로 성스러운 빛이 스며든다.",
    primaryStat: "WP",
    primaryLabel: "황제의 이름을 부르며 공포를 가르는 성광을 일으킨다",
    altStat: "Fel",
    altLabel: "병사들의 손을 맞잡고 끝까지 싸울 용기를 돋운다",
    safeLabel: "의무천막을 돌며 조용히 기도와 봉사를 이어 간다",
    prepLabel: "기적의 그릇 성광",
    safePrepLabel: "헌신적 전선 치유",
    source: "Celestine: The Living Saint"
  },
  living_saint: {
    key: "living_saint",
    actionTitle: "[성인 임무] 황제의 성광 현현 · 성전 기적 강림",
    actionDesc: "성광의 날개를 펼치고 악마와 배신자들의 군세를 황금빛 심판으로 태워 버린다",
    category: "직군 임무 · 리빙 세인트",
    eventTitle: "암흑 성역의 황금 성광 강림",
    deedLabel: "암흑 성역 황금 성광 강림",
    sceneHook: "워프의 어둠이 하늘을 뒤덮은 전장 위에서, 수많은 충성파 전사들이 그대의 강림을 우러러본다.",
    primaryStat: "WP",
    primaryLabel: "성검을 뽑고 황금빛 심판으로 어둠을 가른다",
    altStat: "Fel",
    altLabel: "자비의 성광으로 쓰러진 순교자들을 일으켜 세운다",
    safeLabel: "전장 예배당 등불을 밝히며 신앙의 불씨를 지킨다",
    prepLabel: "살아 있는 기적 현현",
    safePrepLabel: "불멸의 성광 수호",
    source: "Celestine: The Living Saint"
  },
  chaos: {
    key: "chaos",
    actionTitle: "[암흑 임무] 카오스 워밴드 음모 · 워프 공물 봉헌",
    actionDesc: "암흑 신들의 시선 아래 제국 방어망을 교란하거나 약탈과 의식으로 권능을 키운다",
    category: "직군 임무 · 카오스",
    eventTitle: "어둠의 신단에 올릴 피와 첩보의 제물",
    deedLabel: "암흑 전초 급습 및 공물 봉헌",
    sceneHook: "워프의 속삭임이 짙어진 밤, 제국 보급 기지와 배후 세력을 칠 은밀한 틈이 열렸다.",
    primaryStat: "WS",
    primaryLabel: "워밴드를 몰아 제국 전초를 급습해 영혼을 바친다",
    altStat: "WP",
    altLabel: "금단의 의식으로 암흑 신들의 은총과 징조를 구한다",
    safeLabel: "감시망을 피해 숨은 밀교단 연락선만 조용히 다진다",
    prepLabel: "암흑 신의 흉조",
    safePrepLabel: "그림자 세포 결속",
    isShadow: true,
    source: "Black Crusade Core Rulebook"
  }
};

export function getFactionDutyProfile(state, career) {
  if (!state || !career || career.id === "child") return null;
  if (career.id === "schola_cadet") return FACTION_DUTY_PROFILES.schola_cadet;
  if (career.id === "rt_seneschal") return FACTION_DUTY_PROFILES.rt_seneschal;
  if (career.id === "saint_vessel") return FACTION_DUTY_PROFILES.saint_vessel;
  if (
    career.id === "underhive_ganger" ||
    career.id === "underhive_boss" ||
    career.id === "hive_crime_lord"
  ) {
    return FACTION_DUTY_PROFILES.underworld;
  }
  if (career.tree === "living_saint") return FACTION_DUTY_PROFILES.living_saint;
  return FACTION_DUTY_PROFILES[career.tree] || FACTION_DUTY_PROFILES.civil;
}

export function createFactionDutiesModule(deps) {
  const { getWorld, getCareer, getTrait, getCareerDisplayTitle, getLivingSaintAspect, isIncorruptibleState } = deps;

  function canUseFactionDuty(state) {
    if (!state || !state.alive) return { ok: false, reason: "이미 생애가 종료되었다." };
    if (state.pendingEvent) return { ok: false, reason: "진행 중인 사건을 먼저 해결해야 한다." };
    if ((state.age || 0) < 14 || state.careerId === "child") {
      return { ok: false, reason: "만 14세 이상 정규 직군·수습 배속 이후부터 발동할 수 있다." };
    }
    const lastYear = Number.isFinite(state.lastFactionDutyYear) ? state.lastFactionDutyYear : -999;
    const elapsed = (state.year || 0) - lastYear;
    if (elapsed < 4) {
      return { ok: false, reason: `직군 임무 정비 중이다 (${4 - elapsed}년 후 가능).` };
    }
    const career = getCareer(state.careerId);
    const profile = getFactionDutyProfile(state, career);
    if (!profile) return { ok: false, reason: "현재 신분에서는 발동할 직군 임무가 없다." };
    return { ok: true, profile, career };
  }

  function getFactionDutyActionOption(state) {
    const chk = canUseFactionDuty(state);
    if (!chk.ok || !chk.profile) return null;
    const p = chk.profile;
    return {
      id: "faction_duty",
      name: p.actionTitle,
      desc: `${p.actionDesc} (3지선다 미니 드라마 · 4년 쿨다운)`,
      btnLabel: "직군 임무 발동"
    };
  }

  function createFactionDutyEvent(state) {
    const chk = canUseFactionDuty(state);
    if (!chk.ok) return null;
    const { profile: p, career } = chk;
    const world = getWorld(state.worldId);
    const title = getCareerDisplayTitle ? getCareerDisplayTitle(state, career) : career.name;
    const doctrine = getCareerDoctrine(state, career, getLivingSaintAspect);
    const incorruptible = typeof isIncorruptibleState === "function" ? isIncorruptibleState(state) : false;
    const isChaos =
      p.key === "chaos" ||
      (state.tags || []).includes("heretic") ||
      (state.tags || []).includes("chaos_aligned");
    const roleBand = computeRoleBand(state, career, new Set(state.tags || []));

    const pStatCap = getStatCap(state, p.primaryStat, { getWorld, getCareer, getTrait });
    const pStatCur = (state.stats && state.stats[p.primaryStat]) || 25;
    const isPrimaryCapped = pStatCur >= pStatCap - 1;

    const aStatCap = getStatCap(state, p.altStat, { getWorld, getCareer, getTrait });
    const aStatCur = (state.stats && state.stats[p.altStat]) || 25;
    const isAltCapped = aStatCur >= aStatCap - 1;

    // 5대 대표 아크 연결 (미진행·미완료 아크 있으면 Choice 1 성공 시 개시, 이미 진행 중이면 단서/보정)
    const targetArcId = MATCHED_ARC_BY_PROFILE[p.key] || "arc_archeotech_dig";
    const activeArcs = Array.isArray(state.activeArcs) ? state.activeArcs : [];
    const completedArcs = Array.isArray(state.completedArcs) ? state.completedArcs : [];
    const canStartArc =
      activeArcs.length < 2 &&
      !activeArcs.some((a) => a.id === targetArcId) &&
      !completedArcs.includes(targetArcId);

    const epochNote =
      state.activeEpoch && state.activeEpoch.shortName
        ? ` '${state.activeEpoch.shortName}'의 긴장까지 겹쳐 사안이 한층 중대하다.`
        : "";
    const scaleNote =
      roleBand === "apex_sovereign" || roleBand === "command_elite"
        ? `[${title}]의 권한이 걸린 만큼 성계 전체가 결과를 주시한다.`
        : `[${title}]의 실무와 평가가 이번 임무에 달려 있다.`;
    const fullText = `${world.name}에서 ${p.sceneHook} ${scaleNote}${epochNote}`;

    const c1Success = {
      text: isPrimaryCapped
        ? `능력의 정점에 오른 [${title}]답게 과업을 완벽히 돌파해 다음 난제에 대비한 실전 감각을 벼렸다!`
        : `[${title}]의 권한과 역량으로 난관을 돌파해 뚜렷한 실적을 올렸다!`,
      stats: isPrimaryCapped
        ? (career.tier >= 5 ? {} : { Inf: 1 })
        : (p.primaryStat === "Inf" ? { Inf: 3 } : { [p.primaryStat]: 2, Inf: 1 }),
      faith: isChaos ? 0 : (["sororitas", "ecclesiarchy", "living_saint", "saint_vessel"].includes(p.key) ? 2 : 0),
      corruption: p.key === "chaos" ? 2 : 0,
      grantPreparedCheck: { label: p.prepLabel, bonus: isPrimaryCapped ? 8 : 6 },
      recordWorldDeed: `${world.name} ${p.deedLabel || p.eventTitle}`
    };
    if (canStartArc) {
      c1Success.startArc = { id: targetArcId };
      c1Success.text = `${c1Success.text} 그 과정에서 더 거대한 이면 서사의 실마리가 포착되었다!`;
    } else {
      const memCatMap = {
        militarum: "전투", astartes: "전투", grey_knights: "전투", custodes: "전투", imperial_knight: "전투", chaos: "전투",
        sororitas: "신앙", ecclesiarchy: "신앙", living_saint: "신앙", saint_vessel: "신앙", psyker: "신앙",
        inquisition: "수사", arbites: "수사", commissariat: "수사", officio_assassinorum: "수사",
        navy: "항해", rogue_trader: "항해", rt_seneschal: "항해", navis_navigator: "항해",
        mechanicus: "기계",
        administratum: "정무", governor: "정무", schola_cadet: "정무", civil: "정무",
        underworld: "암흑"
      };
      c1Success.recordMemory = {
        id: `mem_duty_${p.key}_${state.year}`,
        label: p.prepLabel,
        category: memCatMap[p.key] || "전투",
        statHint: p.primaryStat,
        bonus: 5,
        leadText: `최근 [${title}] 임무에서 익힌 '${p.prepLabel}'의 요령이 또렷이 살아난다.`
      };
    }

    const c1Fail = {
      text: "무리하게 권한을 밀어붙이다 예상치 못한 저항과 역풍을 맞아 상처를 입고 체면을 구겼다.",
      wounds: -10,
      stats: { Inf: -1 }
    };

    const doctrineName = doctrine ? doctrine.name : "직군 교리";
    const c2Success = {
      text: isAltCapped
        ? `${doctrineName}${josa(doctrineName, "을/를")} 극한까지 응용해 다음 고비를 뚫어 낼 예리한 대비책을 마련했다!`
        : `${doctrineName}${josa(doctrineName, "을/를")} 발판 삼아 부작용을 최소화하며 현장의 신뢰를 다졌다.`,
      stats: isAltCapped ? (career.tier >= 5 ? {} : { Inf: 1 }) : { [p.altStat]: 1 },
      align: isChaos ? { ruthless: 2 } : (p.key === "underworld" ? { ruthless: 1 } : (["inquisition", "arbites", "commissariat", "sororitas", "custodes"].includes(p.key) ? { dogmatic: 2 } : { humane: 2 })),
      corruption: !isChaos && !incorruptible && (state.corruption || 0) > 10 ? -2 : 0,
      grantPreparedCheck: { label: `${doctrineName} 응용`, bonus: isAltCapped ? 8 : 6 }
    };
    const altFailText =
      p.altFailText ||
      (isChaos
        ? "은밀한 뒷거래가 배신과 균열로 번지며 피로와 상처만 남겼다."
        : ["inquisition", "arbites", "commissariat", "officio_assassinorum"].includes(p.key)
          ? "우회 감찰과 기밀 교섭이 엇나가며 수사선에 잡음이 끼고 피로가 쌓였다."
          : ["militarum", "astartes", "grey_knights", "custodes", "imperial_knight", "sororitas"].includes(p.key)
            ? "기동 우회와 전술 교섭이 예상보다 지연되며 진형 소모와 경상이 따랐다."
            : ["mechanicus", "navis_navigator", "psyker"].includes(p.key)
              ? "보조 연산과 의례 우회가 어긋나 역류 피로와 작업 손실이 남았다."
              : ["ecclesiarchy", "saint_vessel", "living_saint"].includes(p.key)
                ? "중재 설교와 위무 시도가 군중의 의심을 완전히 걷지 못해 심신이 지쳤다."
                : "대안 협상과 우회 처리는 예상보다 어긋나 피로와 소모만 남겼다.");
    const c2Fail = {
      text: altFailText,
      wounds: -6
    };

    const c3Effect = {
      text: "무모한 도박을 접고 원칙에 따른 내실 정비로 다음 사건을 대비한 준비 태세를 갖추었다.",
      wounds: 5,
      grantPreparedCheck: { label: p.safePrepLabel, bonus: 6 },
      align: isChaos ? { ruthless: 1 } : { dogmatic: 1 }
    };

    return {
      id: `dyn_faction_duty_${p.key}_${state.year}`,
      isTimeline: false,
      isFactionDuty: true,
      category: p.category,
      reqLabel: `${title} · 직군 권한`,
      title: `[직군 임무] ${p.eventTitle}`,
      text: fullText,
      choices: [
        {
          label: `[정면 집행] ${p.primaryLabel}`,
          check: { stat: p.primaryStat, diff: career.tier >= 5 ? -6 : -4 },
          success: c1Success,
          fail: c1Fail
        },
        {
          label: `[교리 대안] ${p.altLabel}`,
          check: { stat: p.altStat, diff: -2 },
          success: c2Success,
          fail: c2Fail
        },
        {
          label: `[안정 정비] ${p.safeLabel}`,
          effect: c3Effect
        }
      ],
      source: p.source
    };
  }

  return {
    FACTION_DUTY_PROFILES,
    getFactionDutyProfile,
    canUseFactionDuty,
    getFactionDutyActionOption,
    createFactionDutyEvent
  };
}
