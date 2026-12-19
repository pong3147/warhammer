// 일상 연대기 — 스페이스 마린 9대 유명 챕터 전용 및 챕터 숙원 · 공조 일상
export default [
  {
    id: "ch_chap_um_1",
    badge: "울트라마린",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["ultramarines"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "마크라그의 대리석 회랑에서 《코덱스 아스타르테스》 제4권 교차 화망 조항을 암송한 뒤 2,000발의 실탄 사격 훈련을 오차 없이 마쳤다.",
    effect: { stats: { BS: 1, Int: 1 } }
  },
  {
    id: "ch_chap_um_2",
    badge: "울트라마린",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["ultramarines"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "울트라마 500 행성의 보급 통계표와 울트라마 보조군 사열 보고서를 검토했다. 훌륭한 병참이야말로 승리의 절반이다.",
    effect: { stats: { Int: 1, Inf: 1 } }
  },
  {
    id: "ch_chap_um_3",
    badge: "울트라마린",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["ultramarines"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "푸른 세라마이트 견갑에 흰색 오메가 문장을 새로 도색하며 로부테 길리먼의 이성과 질서를 되새겼다.",
    effect: { stats: { WP: 1, Fel: 1 } }
  },
  {
    id: "ch_chap_ba_1",
    badge: "블러드 엔젤",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["blood_angels"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "전투 사이 휴식 시간에 대리석 부조를 다듬으며 혈관 속 '붉은 갈증'을 차분히 가라앉혔다. 예술은 야수를 잠재우는 사슬이다.",
    effect: { stats: { WP: 1, Fel: 1 } }
  },
  {
    id: "ch_chap_ba_2",
    badge: "블러드 엔젤",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["blood_angels"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "점프팩 추진 노즐에 축성 기름을 바르고 고고도 급강하 근접 강습을 40차례 반복했다. 하늘에서 내려오는 천사의 날개는 망설이지 않는다.",
    effect: { stats: { Ag: 1, WS: 1 } }
  },
  {
    id: "ch_chap_ba_3",
    badge: "블러드 엔젤",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["blood_angels"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "생귀너리 사제가 건넨 성배 앞에서 눈을 감고, 1만 년 전 생귀니우스의 고귀한 희생을 기리며 검은 분노의 그림자를 밀어냈다.",
    effect: { stats: { WP: 1 }, faith: 3 }
  },
  {
    id: "ch_chap_sw_1",
    badge: "스페이스 울프",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["space_wolves"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "더 팽 연회장에서 펜리스 독주 묠드를 들이켜며 형제들과 지난 원정의 무용담 사가를 목청껏 합창했다.",
    effect: { stats: { T: 1, Fel: 1 } }
  },
  {
    id: "ch_chap_sw_2",
    badge: "스페이스 울프",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["space_wolves"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "눈보라 치는 펜리스 설원에서 프로스트 블레이드를 휘두르며 펜리시안 울프 무리와 함께 사냥 호흡을 맞췄다.",
    effect: { stats: { WS: 1, Ag: 1 } }
  },
  {
    id: "ch_chap_sw_3",
    badge: "스페이스 울프",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["space_wolves"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "룬 프리스트가 던진 뼈 룬을 읽으며 폭풍의 징조를 살폈다. 펜리스의 늑대들은 워프의 마법이 아니라 대지의 정령과 싸운다.",
    effect: { stats: { WP: 1, T: 1 } }
  },
  {
    id: "ch_chap_da_1",
    badge: "다크 엔젤",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["dark_angels"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "이동 요새 '더 락'의 침묵 어린 복도에서 고대 플라즈마 캐논의 냉각 코일을 정밀 정비했다. 제1군단의 화력은 한 치의 오차도 없다.",
    effect: { stats: { BS: 1, Int: 1 } }
  },
  {
    id: "ch_chap_da_2",
    badge: "다크 엔젤",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["dark_angels"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "회랑 그림자 너머로 후드를 깊이 눌러쓴 작은 '어둠 속의 감시자'가 말없이 지나갔다. 누구도 그 정체를 묻지 않는 것이 챕터의 불문율이다.",
    effect: { stats: { WP: 2 } }
  },
  {
    id: "ch_chap_da_3",
    badge: "다크 엔젤",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["dark_angels"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "짙은 녹색 갑주 위로 수도사 로브를 걸치고 새벽 침묵 기도를 올렸다. 용서받지 못한 자들의 명예는 오직 완수된 임무로만 증명된다.",
    effect: { stats: { WP: 1, BS: 1 } }
  },
  {
    id: "ch_chap_if_1",
    badge: "임페리얼 피스트",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["imperial_fists"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "이동 요새 팔랑크스 외곽 포대를 순찰하며 방어 사격선 각도를 밀리미터 단위로 재검산했다. 로갈 돈의 성벽에는 빈틈이 없다.",
    effect: { stats: { BS: 1, Int: 1 } }
  },
  {
    id: "ch_chap_if_2",
    badge: "임페리얼 피스트",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["imperial_fists"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "명상실에서 전사한 선배 형제의 뼈에 세밀한 전투 문양을 새기는 '스크림쇼' 수행으로 손끝의 흔들림을 완전히 없앴다.",
    effect: { stats: { WP: 1, BS: 1 } }
  },
  {
    id: "ch_chap_if_3",
    badge: "임페리얼 피스트",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["imperial_fists"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "36시간 연속 중장갑 방패 진형 유지 훈련을 버텨 냈다. 요새가 무너질 수는 있어도 임페리얼 피스트의 대열은 물러서지 않는다.",
    effect: { stats: { T: 2 } }
  },
  {
    id: "ch_chap_sa_1",
    badge: "샐러맨더",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["salamanders"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "성소 대장간의 모루 위에서 자신의 볼터 총열과 멜타 노즐을 직접 단조·수리했다. 샐러맨더 전사는 모두가 대장장이이자 장인이다.",
    effect: { stats: { Int: 1, T: 1 } }
  },
  {
    id: "ch_chap_sa_2",
    badge: "샐러맨더",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["salamanders"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "krieg"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"], sceneNeeds: { minUrban: "settlement" } },
    text: "전투가 끝난 폐허에서 울고 있는 제국 아이에게 물통을 건네고 무너진 대피소 입구를 치워 주었다. 불칸의 아들들은 인류를 지키기 위해 싸운다.",
    effect: { stats: { Fel: 2 }, faith: 2 }
  },
  {
    id: "ch_chap_sa_3",
    badge: "샐러맨더",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["salamanders"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "프로메튬 화염 세례 의식 속에서 뜨거운 불길을 맨팔로 견뎌 냈다. 전투의 불길 속으로, 모루 위로!",
    effect: { stats: { T: 1, WP: 1 } }
  },
  {
    id: "ch_chap_bt_1",
    badge: "블랙 템플러",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["black_templars"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "성전 출격 전 쇠사슬로 체인소드와 볼터를 오른팔 갑주에 단단히 감아 묶었다. 적이 쓰러지거나 내가 죽을 때까지 무기는 손에서 떨어지지 않는다.",
    effect: { stats: { WS: 1, WP: 1 }, faith: 3 }
  },
  {
    id: "ch_chap_bt_2",
    badge: "블랙 템플러",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["black_templars"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "성전 함선 예배당에서 채플린의 선창에 맞춰 지기스문트의 서약을 6시간 동안 낭송했다. 사이커와 이단자에 대한 증오가 날카롭게 벼려졌다.",
    effect: { stats: { WP: 1 }, faith: 4, corruption: -2 }
  },
  {
    id: "ch_chap_bt_3",
    badge: "블랙 템플러",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["black_templars"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "훈련 갑판에서 신참 네오파이트와 실전 파워 소드 대련을 치렀다. 블랙 템플러의 검은 피와 기도로 전수된다.",
    effect: { stats: { WS: 2 } }
  },
  {
    id: "ch_chap_rg_1",
    badge: "레이븐 가드",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["raven_guard"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "완전한 암흑으로 차단된 훈련실에서 발소리 하나 내지 않고 보안 센서 14개를 통과하는 그림자 걸음 수행을 마쳤다.",
    effect: { stats: { Ag: 2 } }
  },
  {
    id: "ch_chap_rg_2",
    badge: "레이븐 가드",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["raven_guard"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "점프팩 소음 저감기와 라이트닝 클로의 미세 진동을 조율하며 적 폭군의 경호 동선을 머릿속에 그려 넣었다.",
    effect: { stats: { Ag: 1, Int: 1 } }
  },
  {
    id: "ch_chap_rg_3",
    badge: "레이븐 가드",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["raven_guard"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "딜리버런스의 과거 노예 해방 투쟁사를 되새기며, 힘없는 자를 짓밟는 폭정과 반역을 소리 없이 끝낼 결의를 다졌다.",
    effect: { stats: { WP: 1, BS: 1 } }
  },
  {
    id: "ch_chap_ws_1",
    badge: "화이트 스카",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["white_scars"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "출격 전야, 벼루에 먹을 갈아 초원의 바람과 폭풍을 노래하는 짧은 시 한 수를 붓으로 써 내려갔다.",
    effect: { stats: { Fel: 1, WP: 1 } }
  },
  {
    id: "ch_chap_ws_2",
    badge: "화이트 스카",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["white_scars"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "아웃라이더 바이크의 터빈 출력을 한계까지 조율한 뒤 기동 사격 코스를 최고 기록으로 주파했다. 속도가 곧 방패다.",
    effect: { stats: { Ag: 1, BS: 1 } }
  },
  {
    id: "ch_chap_ws_3",
    badge: "화이트 스카",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["white_scars"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "스톰시어의 번개 축복 아래 초고리스식 곡도(탈와르) 베기 훈련을 마쳤다. 화이트 스카는 웃으며 폭풍 속으로 달린다.",
    effect: { stats: { WS: 1, Ag: 1 } }
  },
  {
    id: "ch_arc_death_company",
    badge: "데스 컴퍼니",
    priority: 3,
    req: { allTags: ["astartes", "death_company"], anyChapters: ["blood_angels"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "검은 분노의 문턱을 넘나들었던 날의 잔향이 핏줄에 남아 있다. 채플린의 묵묵한 시선 아래 분노를 칼끝의 규율로 벼려 냈다.",
    effect: { stats: { WS: 1, WP: 1 } }
  },
  {
    id: "ch_arc_inner_circle",
    badge: "이너 서클",
    priority: 3,
    req: { allTags: ["astartes", "inner_circle"], anyChapters: ["dark_angels"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "'더 락'의 침묵 어린 비밀 회합에서 1만 년 전 칼리반의 이름을 되새겼다. 누구에게도 말할 수 없는 진실이 어깨를 짓누른다.",
    effect: { stats: { WP: 1, Int: 1 } }
  },
  {
    id: "ch_s6_chap_da_sw",
    badge: "사자와 늑대",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["dark_angels", "space_wolves"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought", "daemonic"] },
    text: "형제들과 무기를 손질하다 라이온과 러스의 옛 명예 결투 이야기가 나오자, 모두가 은근한 자부심 속에 검자루를 꽉 쥐었다.",
    effect: { stats: { WS: 2 } }
  },
  {
    id: "ch_s6_chap_um_bt",
    badge: "교리와 성전",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["ultramarines", "black_templars"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "합동 전선의 보고서를 훑어보며 《코덱스》의 규율과 끝없는 성전의 열정 가운데 무엇이 더 많은 적을 베는지 조용히 자문했다.",
    effect: { stats: { Int: 1, WP: 1 } }
  },
  {
    id: "ch_s6_chap_sal_ba_if",
    badge: "인류의 방패",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["salamanders", "imperial_fists", "blood_angels"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "krieg"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"], sceneNeeds: { minUrban: "settlement" } },
    text: "전투가 끝난 폐허에서 떨고 있던 필멸자 아이가 조심스레 내민 꽃 한 송이를 바라보며, 죽음의 천사가 지켜야 할 진짜 의미를 되새겼다.",
    effect: { stats: { WP: 1 }, faith: 2 }
  },
  {
    id: "ch_s6_chap_rg_ws",
    badge: "그림자와 폭풍",
    priority: 3,
    req: { allTags: ["astartes"], anyChapters: ["raven_guard", "white_scars"], excludeRealms: ["heretic"], excludeBodyClasses: ["daemonic"] },
    text: "정면 대결 대신 적의 보급선과 지휘부만 정확히 끊어 낸 기동전 기록을 되짚으며 다음 타격 항로를 점검했다.",
    effect: { stats: { Ag: 2 } }
  },
  // === 16단계 심화 챕터 일상 연대기 (9대 챕터 각 2종 · 18종) ===
  {
    id: "ch_s16_chap_um_1",
    badge: "울트라마린",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["ultramarines"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "헤라의 요새 전술 회의실에서 지난 원정의 교전 기록을 분석하며 《코덱스 아스타르테스》 여백에 직접 전술 주석을 남겼다. 울트라마린에게 교리는 굳어 버린 교조가 아니라, 적의 변칙을 꺾기 위해 끊임없이 벼려야 하는 살아 있는 병법서다. 토론을 마친 형제들은 실탄 훈련장으로 내려가 새 진형의 전개 속도를 분초 단위로 검증했다.",
    effect: { stats: { Int: 1, BS: 1 } }
  },
  {
    id: "ch_s16_chap_um_2",
    badge: "울트라마린",
    priority: 3,
    req: {
      minYear: 1001,
      greatRift: true,
      allTags: ["astartes"],
      anyChapters: ["ultramarines"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["daemonic"],
      excludeTags: ["heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "기함 마크라그의 영광호에서 내려온 섭정 로부테 길리먼의 새 전략 훈령을 숙독했다. 구세대 베테랑과 프라이머리스 신형 전사들이 한 중대에 섞여 호흡을 맞추는 동안, 만 년 동안 굳어 있던 편제마저 실전에 맞게 유연하게 재편되고 있었다. 푸른 갑주 위에 아로새긴 울트라마의 명예가 대균열 너머의 어둠 속에서도 흔들림 없이 빛났다.",
    effect: { stats: { WP: 1, Inf: 1 }, faith: 1 }
  },
  {
    id: "ch_s16_chap_ba_1",
    badge: "블러드 엔젤",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["blood_angels"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "출격을 앞둔 함내 회랑의 화실에서 얇은 붓으로 붉은 안료를 찍어 천사의 날개 세밀화를 정성스레 채색하고, 고대 바알의 서사시를 나지막이 낭송했다. 혈관 깊숙이 웅크린 붉은 갈증이 손끝을 흔들려 할 때마다, 고른 호흡과 화폭의 균형으로 야성을 고귀한 품격 속에 길들였다. 블러드 엔젤에게 예술을 수련하는 시간은 곧 짐승으로 무너지지 않겠다는 스스로와의 치열한 서약이다.",
    effect: { stats: { WP: 1, Fel: 1 }, faith: 1 }
  },
  {
    id: "ch_s16_chap_ba_2",
    badge: "블러드 엔젤",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["blood_angels"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "강하 정거장의 어둑한 집결실에서 검은 갑주의 채플린이 형제들의 얼굴을 하나씩 들여다보며 출정 전 영적 검열을 집전했다. 기도의 합창 사이로 누군가의 숨결이 미세하게 거칠어질 때마다, 모두는 1만 년 전 원초적 슬픔이 아직 피 속에 살아 숨 쉬고 있음을 깨달았다. 끝내 이성을 붙든 채 무기를 고쳐 잡자, 가슴속에서 맑고 서늘한 결의가 솟구쳤다.",
    effect: { stats: { WS: 1, WP: 1 }, faith: 2 }
  },
  {
    id: "ch_s16_chap_sw_1",
    badge: "스페이스 울프",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["space_wolves"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "함내 대장간에서 아이언 프리스트가 벼려 준 늑대 송곳니 부적을 견갑에 단단히 매달았다. 공적에 목마른 젊은 블러드 클로 형제들이 앞다퉈 선봉을 자청하자, 무리에서 떨어져 홀로 짖는 늑대는 겨울을 넘기지 못한다며 호탕하게 어깨를 두드려 주었다. 스페이스 울프의 힘은 딱딱한 교본이 아니라 등을 맞댄 무리의 신뢰에서 나온다.",
    effect: { stats: { WS: 1, Fel: 1 } }
  },
  {
    id: "ch_s16_chap_sw_2",
    badge: "스페이스 울프",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["space_wolves"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "화덕 불빛이 타오르는 밤, 지난 전투에서 쓰러진 형제의 부러진 도끼를 올려 두고 그의 사가를 읊어 이름을 기렸다. 스페이스 울프의 후각은 화약 냄새 너머 적의 공포까지 맡아 내지만, 정작 가장 오래 남는 것은 함께 피를 흘린 벗의 숨결이다. 추모의 술잔을 바닥에 붓고 일어서자, 차가운 밤바람마저 다음 사냥의 방향을 속삭이는 듯했다.",
    effect: { stats: { T: 1, WP: 1 } }
  },
  {
    id: "ch_s16_chap_da_1",
    badge: "다크 엔젤",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["dark_angels"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["daemonic"],
      excludeTags: ["heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "더 락의 전술 성소에서 암호화된 단일 주파수로만 전개하는 고속 포위와 텔레포트 협공 기동을 점검했다. 아군 제국군 지휘부조차 다크 엔젤의 진짜 작전 목표를 알 필요는 없으며, 질문 없는 복종과 완벽한 보안만이 제1군단의 칼날을 지켜 낸다. 회의를 마친 형제들은 어떤 기록 장치에도 남기지 않은 채 조용히 각자의 중대로 흩어졌다.",
    effect: { stats: { Int: 1, BS: 1 } }
  },
  {
    id: "ch_s16_chap_da_2",
    badge: "다크 엔젤",
    priority: 3,
    req: {
      minYear: 1020,
      greatRift: true,
      allTags: ["astartes"],
      anyChapters: ["dark_angels"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "만 년의 잠에서 깨어나 암흑 제국을 수호하는 프라이마크 라이온 엘 존슨의 칙령이 더 락의 깊은 회랑까지 울려 퍼졌다. 오직 복수와 침묵으로만 버텨 온 용서받지 못한 자들의 가슴속에, 비로소 사자의 깃발 아래 구원을 증명할 새 시대가 열렸다는 전율이 번졌다. 짙은 녹색 갑주의 문장을 닦아 내며 제1군단의 본래 사명인 인류 수호를 다시 새겼다.",
    effect: { stats: { WP: 1, WS: 1 }, faith: 2 }
  },
  {
    id: "ch_s16_chap_if_1",
    badge: "임페리얼 피스트",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["imperial_fists"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "성소의 텅 빈 방에서 고통의 장갑 장치에 몸을 맡기고, 온몸의 신경을 찢는 백열의 통증 속에서 단 한 번의 신음도 흘리지 않았다. 로갈 돈의 아들들에게 고통은 벌이 아니라 나약함과 자만을 불태워 순수한 의지만을 남기는 용광로다. 시련을 마치고 일어섰을 때, 손끝의 떨림도 마음속 망설임도 흔적 없이 사라져 있었다.",
    effect: { stats: { T: 1, WP: 1 }, wounds: -1 }
  },
  {
    id: "ch_s16_chap_if_2",
    badge: "임페리얼 피스트",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["imperial_fists"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "팔랑크스 전략 서고에서 1만 년 전 테라 공성전 당시의 요새 축성 도면과 화력 중첩 계산서를 밤새 검토했다. 화려한 기습보다 한 치의 사각도 남기지 않는 교차 사격선과 무너지지 않는 콘크리트 방벽이야말로 전선을 지배한다는 믿음이 굳어졌다. 이어진 실탄 훈련에서 볼터 탄환은 거친 바람 속에서도 표적의 정중앙을 어김없이 꿰뚫었다.",
    effect: { stats: { BS: 1, Int: 1 } }
  },
  {
    id: "ch_s16_chap_sa_1",
    badge: "샐러맨더",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["salamanders"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "임시 야전 대장간에 화덕을 피우고, 샐러맨더의 무구뿐 아니라 곁에서 함께 싸우는 제국 보병들의 찌그러진 방탄판까지 정성스레 두드려 펴 주었다. 불칸의 가르침인 프로메테우스 교단은 자립과 인내, 그리고 약한 자를 버리지 않는 책임을 한 몸처럼 묶어 둔다. 붉은 눈동자에 필멸자 병사들의 감사 인사가 비치는 순간, 거친 전장에도 지켜야 할 온기가 선명히 되살아났다.",
    effect: { stats: { T: 1, Fel: 1 }, faith: 1 }
  },
  {
    id: "ch_s16_chap_sa_2",
    badge: "샐러맨더",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["salamanders"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "성소 화로 앞에서 붉게 달군 쇠인두를 스스로 팔뚝에 눌러 프로메테우스 교단의 새 인내 문양을 새겼다. 살이 타는 매캐한 연기 속에서도 얼굴빛 하나 변하지 않는 샐러맨더의 의지는, 언젠가 불칸의 성유물을 모두 모아 프라이마크를 다시 맞이하겠다는 오랜 서원 위에 서 있다. 식어 가는 흉터를 붕대로 감고 일어서자, 어떠한 화염과 포화도 버텨 낼 강인함이 몸을 채웠다.",
    effect: { stats: { WP: 1, T: 1 }, wounds: -1, faith: 1 }
  },
  {
    id: "ch_s16_chap_bt_1",
    badge: "블랙 템플러",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["black_templars"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "성전 함대의 거대한 석조 예배당에 수백 자루의 밀랍초가 타오르는 가운데, 마셜의 선창에 맞춰 출정 서약을 소리 높여 복창했다. 블랙 템플러에게는 고정된 모성도, 안식을 누릴 성채도 없으며 오직 끝없는 행군과 불타는 전선만이 허락된 안식처다. 검은 갑주 위 상아빛 서코트 자락을 여미며 어떤 강적의 도전도 피하지 않겠다는 결의로 심장을 뜨겁게 달구었다.",
    effect: { stats: { WS: 1, WP: 1 }, faith: 2 }
  },
  {
    id: "ch_s16_chap_bt_2",
    badge: "블랙 템플러",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["black_templars"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "성유물실에 안치된 선대 순교자들의 부러진 검은 검들 앞에서 숫돌을 꺼내 자신의 파워 소드 칼날을 정성스레 벼렸다. 초대 하이 마셜 지기스문트가 첫 성전을 선포한 이래 만 년 동안 단 하루도 멈추지 않은 십자군의 발걸음이 핏속에 이어지고 있었다. 성수를 적신 붉은 리본을 검자루에 감아 묶자, 신앙의 불꽃이 곧 흔들리지 않는 무예가 되었다.",
    effect: { stats: { WS: 1 }, faith: 3, corruption: -1 }
  },
  {
    id: "ch_s16_chap_rg_1",
    badge: "레이븐 가드",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["raven_guard"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "함내 전술실에서 프라이마크 코르부스 코락스가 정립한 매복과 교란, 참수의 삼중 교리를 실제 행성 지형도에 대입해 검토했다. 요란한 정면 돌격으로 형제들을 소모하는 대신, 적의 통신소와 보급창을 소리 없이 도려내 스스로 무너지게 만드는 것이 레이븐 가드의 승리다. 창백한 피부 아래로 스며드는 서늘한 침묵 속에서 다음 작전의 이탈 경로까지 완벽히 외워 두었다.",
    effect: { stats: { Int: 1, BS: 1 } }
  },
  {
    id: "ch_s16_chap_rg_2",
    badge: "레이븐 가드",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["raven_guard"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "전투가 끝난 어두운 개인 방에서 까마귀 두개골 장식을 손에 쥔 채, 혈통 깊숙이 스며든 서늘한 허무와 죽음의 충동을 차분히 가라앉혔다. 칠흑 같은 눈동자 너머로 쓰러진 형제들의 얼굴이 스쳐 갔지만, 성급한 희생은 폭군을 이롭게 할 뿐이라는 딜리버런스의 교훈이 마음을 붙잡았다. 어둠을 두려워하지 않는 자만이 가장 깊은 밤에 승리를 거머쥘 수 있다.",
    effect: { stats: { WP: 1, Ag: 1 } }
  },
  {
    id: "ch_s16_chap_ws_1",
    badge: "화이트 스카",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["white_scars"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "전투 갑판의 높은 전망대에서 초고리스식 매사냥 전통을 이어받은 정찰용 기계 매를 팔목에 올려 두고 비행 신호를 조율했다. 매의 시야가 전장의 협곡과 적의 우회로를 샅샅이 훑는 동안, 자가타이 칸이 가르쳐 준 '바람처럼 움직이고 번개처럼 치라'는 신조를 되새겼다. 좁은 요새에 갇혀 기다리는 대신 먼저 사냥감을 몰아붙이는 것이 화이트 스카의 본능이다.",
    effect: { stats: { Ag: 1, Int: 1 } }
  },
  {
    id: "ch_s16_chap_ws_2",
    badge: "화이트 스카",
    priority: 3,
    req: {
      allTags: ["astartes"],
      anyChapters: ["white_scars"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["dreadnought", "heretic", "chaos_aligned", "chaos_champion", "renegade_marine", "chaos_lord", "daemon_prince"]
    },
    text: "지난 기동전에서 적 지휘 차량을 격파한 공훈을 기려, 형제들이 지켜보는 앞에서 붉은 말총 술을 창대에 새로 매달고 명예의 흉터를 의식처럼 새겼다. 묵직한 침묵 대신 초고리스의 오래된 사냥 노래와 호쾌한 웃음소리가 격납고를 가득 채웠다. 죽음마저 유쾌한 경주로 여기는 기수들의 창끝을 막아 낼 성벽은 은하 어디에도 없다.",
    effect: { stats: { WS: 1, Fel: 1 }, wounds: -1 }
  },
  // === 26단계 드레드노트 고대 석관 전용 일상 연대기 (3종) ===
  {
    id: "ch_s26_dread_1",
    badge: "고대 석관의 각성",
    priority: 3,
    req: { anyBodyClasses: ["dreadnought"], excludeRealms: ["heretic"] },
    text: "양수 순환 펌프의 묵직한 진동과 테크마린의 이진법 성가가 긴 정지 수면을 거두어 냈다. 육중한 아다만티움 각부가 성소 바닥을 울리며 몸을 일으키자, 수 세기 전 함락시킨 요새의 포연 냄새가 신경 연결망 너머로 아득히 스쳐 갔다.",
    effect: { stats: { WP: 1, T: 1 } },
    source: "Lexicanum: Space Marine Dreadnought / Codex: Space Marines"
  },
  {
    id: "ch_s26_dread_2",
    badge: "살아 있는 챕터의 기억",
    priority: 3,
    req: { anyBodyClasses: ["dreadnought"], excludeRealms: ["heretic"] },
    text: "영웅의 전당 촛불 아래 채플린이 장갑판에 새겨진 옛 전역의 훈장을 성유로 닦아 내는 동안, 석관의 기록 장치가 수백 년 전 성전의 전술 교훈을 신병들의 데이터슬레이트로 송출했다. 살아 있는 챕터의 역사가 다음 세대 전열로 고스란히 이어졌다.",
    effect: { stats: { Int: 1, Inf: 1 } },
    source: "Lexicanum: Venerable Dreadnought / Codex: Space Marines"
  },
  {
    id: "ch_s26_dread_3",
    badge: "죽음 너머의 의무",
    priority: 3,
    req: { anyBodyClasses: ["dreadnought"], excludeRealms: ["heretic"] },
    text: "사격장 강철 표적을 향해 트윈 라스캐논과 어설트 캐논의 영점을 조율했다. 살점의 온기도 호흡의 감각도 오래전에 잃었지만, 의무가 끝나는 날까지 석관의 원자로는 멈추지 않는다.",
    effect: { stats: { BS: 1, WS: 1 }, faith: 1 },
    source: "Lexicanum: Space Marine Dreadnought / Codex: Space Marines"
  }
];
