// 일상 연대기 — Stage 27 C-2 Pack 1: 중견 직군 10종 일상 · 그림다크 마모 · 배신자 50~99세 연대기 (16건)
export default [
  {
    id: "ch_s27_mid_01",
    badge: "기함 장부의 마모",
    priority: 2,
    req: {
      difficulty: "grimdark",
      anyCareers: ["rt_seneschal"]
    },
    text: "장기 워프 항해 끝에 하층 갑판에서 숨진 선원 마흔 명의 이름 옆에 붉은 먹으로 말소선을 그었다. 밀린 수당은 기함 적자 보전에 돌리라는 선장의 지시를 처리하는 동안 촛농만 차갑게 굳어 갔다.",
    effect: { wounds: -1, stats: { Int: 1, Fel: -1 } }
  },
  {
    id: "ch_s27_mid_02",
    badge: "십일조와 독 검사",
    priority: 2,
    req: {
      difficulty: "grimdark",
      anyCareers: ["guild_magnate"],
      excludeHabitats: ["void"],
      excludeWorlds: ["krieg", "baal", "fenris", "catachan", "nocturne", "generic_feral"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true }
    },
    text: "십일조 납기를 코앞에 두고 부두 하역 지연 보고와 경쟁 상단의 밀고 소문이 연달아 날아들었다. 자정까지 차티스트 운송 전표를 수정하며 찻잔의 독극물 반응지부터 먼저 확인했다.",
    effect: { wounds: -2, stats: { Int: 1, WP: -1 } }
  },
  {
    id: "ch_s27_mid_03",
    badge: "심문실의 밤샘",
    priority: 2,
    req: {
      difficulty: "grimdark",
      anyCareers: ["inquisition_interrogator"]
    },
    text: "이단 결사 연루 의혹으로 연행한 서기관의 진술서를 밤새 대조했으나 끝내 혐의와 무고의 경계는 흐릿했다. 새벽녘 차가운 철문을 닫고 나오며 다음 명단의 첫 줄에 붉은 점을 찍었다.",
    effect: { wounds: -2, stats: { Int: 1, Fel: -1 } }
  },
  {
    id: "ch_s27_mid_04",
    badge: "소모된 인식표",
    priority: 2,
    req: {
      difficulty: "grimdark",
      anyCareers: ["tempestus_prime_cmd"]
    },
    text: "궤도 강습에서 귀환하지 못한 사이온 분대원 여섯의 인식표를 봉인 상자에 담았다. 슬퍼할 틈도 없이 상급 사령부의 다음 편도 강습 지령서가 단말기 화면을 붉게 채웠다.",
    effect: { wounds: -2, stats: { WP: 1, Fel: -1 } }
  },
  {
    id: "ch_s27_mid_05",
    badge: "덧댄 세라마이트",
    priority: 3,
    req: {
      anyCareers: ["renegade_marine"],
      minAge: 50,
      maxAge: 99
    },
    text: "반세기 넘게 전장을 구른 파워 아머의 갈라진 흉갑 위에 충성파 전사에게서 뜯어낸 세라마이트 조각을 거칠게 용접해 붙였다. 낡은 서보 관절이 삐걱댈 때마다 장구한 전쟁의 증오만 더 날카롭게 벼려졌다.",
    effect: { stats: { T: 1, WS: 1 }, corruption: 1 }
  },
  {
    id: "ch_s27_mid_06",
    badge: "빛바랜 옛 문장",
    priority: 3,
    req: {
      anyCareers: ["renegade_marine"],
      minAge: 50,
      maxAge: 99
    },
    text: "약탈한 보급함의 어두운 격납고 구석에서 옛 제국 시절 챕터 문장이 흐릿하게 남은 어깨 장갑을 사포로 다시 긁어 지웠다. 수십 년의 세월이 흘러도 워밴드 안에서 살아남는 길은 오직 힘과 냉혹뿐이다.",
    effect: { stats: { WP: 1, Inf: 1 }, corruption: 1 }
  },
  {
    id: "ch_s27_mid_07",
    badge: "변방의 탄약 거래",
    priority: 3,
    req: {
      anyCareers: ["renegade_marine"],
      minAge: 50,
      maxAge: 99
    },
    text: "공포의 눈 변방의 낡은 궤도 정거장에서 타락 기계교 대장장이에게 약탈한 제국 에너지 코어를 넘기고 정제된 볼터 탄창과 갑주 윤활유를 챙겼다. 장구한 전쟁에서는 탄환 한 발이 맹세보다 무겁다.",
    effect: { stats: { BS: 1, Int: 1 }, corruption: 1 }
  },
  {
    id: "ch_s27_mid_08",
    badge: "진홍 법의의 주재",
    priority: 3,
    req: {
      anyCareers: ["ecclesiarchy_cardinal"],
      excludeRealms: ["heretic"]
    },
    text: "성역 시노드의 대리석 회의장에 진홍빛 추기경 법의를 드리우고 수십 개 교구의 십일조 봉헌표와 성전 축성 칙서를 주재했다. 차분히 내리친 밀랍 인장 하나에 성역 전체의 대부제들이 공손히 고개를 숙였다.",
    effect: { stats: { Fel: 1, Inf: 1 }, faith: 2 }
  },
  {
    id: "ch_s27_mid_09",
    badge: "초 단위의 강하 계획",
    priority: 3,
    req: {
      anyCareers: ["tempestus_prime_cmd"],
      excludeRealms: ["heretic"]
    },
    text: "궤도 순양함 작전실의 홀로리트 위에 적 방공망 회전 주기를 띄우고, 최정예 사이온 지휘 소대와 30초 단위의 침투 경로를 동기화했다. 불필요한 구호 없이 고개 끄덕임만으로 강하 준비가 끝났다.",
    effect: { stats: { Int: 1, BS: 1, Inf: 1 } }
  },
  {
    id: "ch_s27_mid_10",
    badge: "기함 재무실의 정산",
    priority: 3,
    req: {
      anyCareers: ["rt_seneschal"],
      excludeRealms: ["heretic"]
    },
    text: "성간 항해 중 기함 재무실의 암호 코지테이터 앞에서 변경 교역 정거장별 관세율과 선단 화물 수지표를 꼼꼼히 대조했다. 사소한 환율 차익 하나를 잡아내어 다음 분기 보급선 운용비를 통째로 아꼈다.",
    effect: { stats: { Int: 1, Fel: 1, Inf: 1 } }
  },
  {
    id: "ch_s27_mid_11",
    badge: "정밀 합금 검수",
    priority: 3,
    req: {
      anyCareers: ["guild_artisan"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasManufactorum: true }
    },
    text: "주조로 열기가 식어 가는 작업대 위에서 군수 납품용 장갑 볼트와 터빈 기어의 치수를 캘리퍼스로 일일이 재었다. 미세한 기포가 잡힌 불량품을 가려내자 감독 서기가 길드 공방의 신뢰도에 최고 평점을 적었다.",
    effect: { stats: { Int: 1, T: 1 } }
  },
  {
    id: "ch_s27_mid_12",
    badge: "차티스트 배당 회의",
    priority: 3,
    req: {
      anyCareers: ["guild_magnate"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true }
    },
    text: "상업 길드 평의회 회의실에서 화물선 스무 척의 성계 간 운항 일정과 십일조 곡물 선적 지분을 조율했다. 노련한 운임 배분으로 중소 선주들의 지지를 묶어 내며 평의회 내 입지를 굳혔다.",
    effect: { stats: { Fel: 1, Inf: 1 } }
  },
  {
    id: "ch_s27_mid_13",
    badge: "섬프 경계의 순시",
    priority: 3,
    req: {
      anyCareers: ["underhive_boss"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "hive", hasCivicMarkets: true }
    },
    text: "중무장 부하 넷을 거느리고 녹슨 정화 파이프 교차로를 돌며 암시장 무기상들의 보호세를 거두고 경계 초소의 탄약 상자를 점검했다. 어둠 너머를 엿보던 외지 정찰꾼들이 그대의 문장을 보고 서둘러 자취를 감추었다.",
    effect: { stats: { WS: 1, Inf: 1 } }
  },
  {
    id: "ch_s27_mid_14",
    badge: "오르도 암호 해독",
    priority: 3,
    req: {
      anyCareers: ["inquisition_interrogator"],
      excludeRealms: ["heretic"]
    },
    text: "스승 이단심문관이 맡긴 성계 첩보망의 암호 전신을 일일이 해독하며 유령 상단 계좌를 타고 흐르는 의심 자금의 출처를 추적했다. 점과 선이 이어질수록 정식 로제트의 무게가 손끝에 선명해졌다.",
    effect: { stats: { Int: 1, WP: 1, Inf: 1 } }
  },
  {
    id: "ch_s27_mid_15",
    badge: "포스 스태프 조율",
    priority: 3,
    req: {
      anyCareers: ["primaris_psyker"],
      excludeRealms: ["heretic"]
    },
    text: "신경 억제 두건의 접점을 점검한 뒤 포스 스태프를 무릎에 얹고 깊은 명상에 들어, 출격 직전 들썩이는 워프의 파동을 차분히 가라앉혔다. 성가대원들의 산란한 영혼 파형이 그대의 호흡을 따라 일제히 정돈되었다.",
    effect: { stats: { WP: 1, Int: 1 } }
  },
  {
    id: "ch_s27_mid_16",
    badge: "누스피어 화망 보정",
    priority: 3,
    req: {
      anyCareers: ["skitarii_marshal"],
      excludeRealms: ["heretic"]
    },
    text: "전술 데이터 스트림을 열어 예하 스키타리 분대들의 라듐 화기 탄도 오차와 의체 관절 윤활 주기를 일괄 갱신했다. 수백 기의 사이보그 전사가 0.2초 오차 없이 사격 자세를 맞추는 광경이 완벽한 이진법으로 기록되었다.",
    effect: { stats: { BS: 1, Int: 1, Inf: 1 } }
  }
];
