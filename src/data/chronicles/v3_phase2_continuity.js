// 일상 연대기 — v3.0 Phase 2: 도약 사다리 긴장(6종) · 불가역 영구 상흔(6종) · 전역 정박/베테랑(6종) · 혈맹·청산·유품(4종)
export default [
  // === 4대 도약 사다리 일상 긴장 (6종, priority: 3) ===
  {
    id: "ch_v3_p2_ladder_01",
    badge: "암호화된 원장",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["ladder_guild"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "astartes", "dreadnought", "heretic", "chaos_aligned"]
    },
    text: "심야에 암호화된 길드 원장을 펼쳐 두고 붉은 잉크로 불어난 복리 항목을 하나씩 대조했다. 이자를 갚는 동안 쌓이는 것은 숫자가 아니라 빚을 쥔 자들에게 넘겨 준 침묵의 무게였다.",
    effect: { stats: { Int: 1 }, faith: -1 },
    source: "Dark Heresy: The Inquisitor's Handbook / Administratum & Guild Patronage"
  },
  {
    id: "ch_v3_p2_ladder_02",
    badge: "채권자의 인장",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["ladder_guild"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "astartes", "dreadnought", "heretic", "chaos_aligned"]
    },
    text: "일과를 마치고 조용한 선술집 구석에 앉아 있자 낯선 심부름꾼이 진홍빛 밀랍 인장이 찍힌 쪽지를 탁자에 밀어 놓고 사라졌다. 후원 길드는 채무자의 평온한 저녁조차 쉽게 잊지 않았다.",
    effect: { stats: { Fel: 1 }, wounds: -1 },
    source: "Imperium Maledictum Core Rulebook / Guild Debt & Patronage"
  },
  {
    id: "ch_v3_p2_ladder_03",
    badge: "무표기 화물 목록",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["ladder_cold_trade"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "astartes", "living_saint", "sister_of_silence", "dreadnought"]
    },
    text: "보관소 안쪽에서 놋쇠 봉인이 빠진 무표기 화물 목록을 다시 훑어보며 허위 중량 칸의 잉크가 마르기를 기다렸다. 아드미니스트라툼 세관원이 실제 선적량을 묻는 날이 오지 않기만을 바랐다.",
    effect: { stats: { Int: 1, Ag: 1 } },
    source: "Dark Heresy: The Lathe Worlds / Cold Trade & Xenos Smuggling"
  },
  {
    id: "ch_v3_p2_ladder_04",
    badge: "세관의 시선",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["ladder_cold_trade"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "astartes", "living_saint", "sister_of_silence", "dreadnought"]
    },
    text: "하역 구역의 그림자 속에서 사복 차림의 아르비테스 서기관과 눈이 마주친 뒤로 귀갓길마다 두 번씩 걸음을 멈추어 뒤를 돌아보았다. 금지된 외계 유물의 냄새는 생각보다 오래 옷깃에 남았다.",
    effect: { stats: { WP: 1 }, corruption: 1 },
    source: "Lexicanum: Cold Trade / Ordo Xenos Smuggling Enforcement"
  },
  {
    id: "ch_v3_p2_ladder_05",
    badge: "정적의 귓속말",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["ladder_rogue_patron"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "astartes", "living_saint", "sister_of_silence", "dreadnought"]
    },
    text: "연회장과 복도 너머에서 정적의 시종들이 주고받는 낮은 귓속말이 자꾸 귓바퀴에 걸렸다. 변방 군주와 맺은 밀약이 출세의 발판을 마련해 주었지만 그만큼 보이지 않는 칼날도 늘어났다.",
    effect: { stats: { Fel: 1, WP: 1 } },
    source: "Rogue Trader Core Rulebook / Warranted Patronage & Court Rivalry"
  },
  {
    id: "ch_v3_p2_ladder_06",
    badge: "봉인된 로제트",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["ladder_rosette"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "astartes", "living_saint", "sister_of_silence", "heretic", "chaos_aligned", "dreadnought"]
    },
    text: "해 질 녘에 도착한 검은 벨럼 서류철에는 아무런 이름도 없이 무명의 로제트 인장만 찍혀 있었다. 이단심문소가 비공식 차출로 넘긴 금지된 기록 한 장을 넘길 때마다 등줄기가 서늘해졌다.",
    effect: { stats: { Int: 1 }, corruption: 1 },
    source: "Dark Heresy Core Rulebook / Inquisitorial Agents & Forbidden Dossiers"
  },

  // === 불가역 영구 상흔 일상 (6종, priority: 3, removeTags/addTags 미사용) ===
  {
    id: "ch_v3_p2_scar_01",
    badge: "멎지 않는 환상통",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["scar_phantom_pain"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "날씨가 서늘해지고 교대 시간이 바뀔 때마다 예전에 끊어진 신경 자리가 아직 붙어 있는 것처럼 욱신거렸다. 붕대 아래의 환상통을 숨긴 채 이를 악물고 단추를 다시 채웠다.",
    effect: { wounds: -1, stats: { WP: 1 } },
    source: "Imperial Armour Volume 5: The Siege of Vraks / Field Medicine Attrition"
  },
  {
    id: "ch_v3_p2_scar_02",
    badge: "참호의 기침",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["scar_trench_lung"],
      excludeBodyClasses: ["dreadnought", "daemonic"]
    },
    text: "포연과 가스에서 멀리 떨어진 곳에서도 차고 메마른 공기만 마시면 흉터 진 폐 깊숙이 쇳소리가 났다. 의무관의 시선이 닿기 전에 젖은 손수건으로 마른기침을 조용히 틀어막았다.",
    effect: { wounds: -1, stats: { WP: 1 } },
    source: "Imperial Armour Volume 5: The Siege of Vraks / Chemical Warfare Attrition"
  },
  {
    id: "ch_v3_p2_scar_03",
    badge: "화상 낙인의 시선",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["scar_burn_brand"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "얼굴과 손등에 굳어 버린 화상 낙인을 본 낯선 이들이 순간 시선을 피하며 걸음을 늦추었다. 다정한 인사는 줄었지만 그 불길한 흉터가 오히려 말 없는 경외를 불러일으켰다.",
    effect: { stats: { Inf: 1 } },
    source: "Lexicanum: Imperial Penitence & Branding / Inquisition Scrutiny"
  },
  {
    id: "ch_v3_p2_scar_04",
    badge: "사라지지 않는 이명",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["scar_warp_tinnitus"],
      excludeBodyClasses: ["daemonic"],
      excludeTags: ["blank", "omega_pariah", "custodes", "grey_knight", "living_saint", "sister_of_silence"]
    },
    text: "주위가 완전히 고요해진 밤이면 두개골 안쪽에서 쇠붙이를 긁는 듯한 높은 워프 이명이 되살아났다. 기도 시간의 성가 종소리마저 일그러져 들릴 때면 관자놀이를 누른 채 밤이 지나기를 기다렸다.",
    effect: { faith: -1, stats: { WP: 1 } },
    source: "Dark Heresy: Disciples of the Dark Gods / Warp Exposure & Tinnitus"
  },
  {
    id: "ch_v3_p2_scar_05",
    badge: "성가의 불협화음",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["scar_warp_tinnitus"],
      excludeBodyClasses: ["daemonic"],
      excludeTags: ["blank", "omega_pariah", "custodes", "grey_knight", "living_saint", "sister_of_silence"]
    },
    text: "아스트로패스 통신이 성계를 스치고 지나갈 때마다 귓바퀴 깊숙이 차가운 잡음과 이명이 번졌다. 의무 기록에는 한 줄도 적지 않은 채 두 눈을 감고 가쁜 숨만 고르게 골랐다.",
    source: "Codex: Astra Telepathica / Empyrean Resonance"
  },
  {
    id: "ch_v3_p2_scar_06",
    badge: "지워지지 않는 원한",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["scar_blood_feud"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "복도 건너편에서 낯익은 문장의 외투를 본 상대가 걸음을 멈추고 내 얼굴의 원한 표식을 응시했다. 등을 단단한 벽에 붙이고 비상구부터 세는 버릇은 이제 의식하지 않아도 몸이 먼저 기억했다.",
    effect: { stats: { WP: 1 } },
    source: "Necromunda: Underhive / Vendetta & House Blood Feuds"
  },

  // === 전역 파병 및 베테랑 정박 일상 (6종, priority: 3) ===
  {
    id: "ch_v3_p2_camp_01",
    badge: "전선 파병의 일상",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["campaign_active"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "무니토룸 보급 상자 위에서 젖은 점호부를 펼쳐 들고 이번 분기 파병 편제를 다시 확인했다. 포성이 들려오는 전선에서는 사소한 물자 누락 하나가 그대로 내일의 생사를 갈랐다.",
    effect: { stats: { Int: 1, WP: 1 } },
    source: "Imperial Guard / Munitorum Field Doctrine"
  },
  {
    id: "ch_v3_p2_camp_02",
    badge: "전역 이후의 침묵",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["campaign_veteran"],
      excludeBodyClasses: ["dreadnought", "daemonic"]
    },
    text: "오랜 전역에서 돌아온 뒤로도 평온한 주둔지의 소음이 낯설고 얇게 느껴졌다. 일과가 끝나면 낡은 전역 리본을 곱게 접어 서랍에 넣고 아무 말 없이 장비의 기름을 닦았다.",
    effect: { stats: { WP: 1 } },
    source: "Codex: Astra Militarum / Veteran Garrison Transition"
  },
  {
    id: "ch_v3_p2_camp_03",
    badge: "브락스의 진흙",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["campaign_vraks"],
      excludeBodyClasses: ["dreadnought", "daemonic"]
    },
    text: "군화 굽에 낀 회색 흙먼지를 털어 낼 때마다 배교자 추기경 자판이 농성하던 브락스의 끝없는 진흙 참호가 떠올랐다. 데스 코어 오브 크리그와 함께 버텨 낸 길고 잔혹한 포위는 지금도 숨결처럼 무겁다.",
    effect: { stats: { T: 1, WP: 1 } },
    source: "Imperial Armour Volume 5-7: The Siege of Vraks"
  },
  {
    id: "ch_v3_p2_camp_04",
    badge: "사바트 성전의 약장",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["campaign_sabbat"],
      excludeBodyClasses: ["dreadnought", "daemonic"]
    },
    text: "군장 안쪽에 간직해 둔 닳은 사바트 월드 성전 약장이 손끝에 스쳤다. 아콘 휘하 카오스 군벌단과 맞섰던 무너진 성지 거리의 빗소리가 오랜 세월을 건너 다시 귓가에 번졌다.",
    effect: { faith: 1, stats: { WP: 1 } },
    source: "Gaunt's Ghosts / The Sabbat Worlds Crusade"
  },
  {
    id: "ch_v3_p2_camp_05",
    badge: "아마겟돈의 화산재",
    priority: 3,
    req: {
      minAge: 16,
      allTags: ["campaign_armageddon"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "배기구에서 흩날리는 회색 재를 바라보며 아마겟돈의 화산재 황무지와 가즈쿨의 오크 대군이 울리던 밤을 회상했다. 철갑을 찢던 녹색 함성은 시간이 지나도 뼈 속까지 식지 않았다.",
    effect: { stats: { WS: 1, WP: 1 } },
    source: "Codex: Imperial Guard / Wars for Armageddon"
  },
  {
    id: "ch_v3_p2_camp_06",
    badge: "대균열의 통과증",
    priority: 3,
    req: {
      minAge: 16,
      minYear: 999,
      anyTags: ["campaign_cadia", "campaign_indomitus"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "장비함 한켠에 보관된 대균열 시절의 파견 인장이 빛바랜 채 놓여 있었다. 카디아의 무너진 하늘 아래였든 인도미투스 성전의 먼 항로였든, 그날 성계를 가르던 보랏빛 균열과 경보음은 아직도 선명하다.",
    effect: { stats: { WP: 1 }, faith: 1 },
    source: "Gathering Storm I: Fall of Cadia / Dawn of Fire: Indomitus Crusade"
  },

  // === 전우 혈맹 · 청산 후일담 · 전우의 유품 (4종, priority: 3) ===
  {
    id: "ch_v3_p2_bond_01",
    badge: "혈맹의 인식표",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["comrade_blood_oath"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "밤 근무를 마친 뒤 전장의 가장 깊은 사선에서 나누었던 혈맹의 인식표를 조용히 만졌다. 수조 명의 이름이 잉크 한 줄로 지워지는 제국에서도 그 맹세만큼은 등뼈를 곧게 세워 주었다.",
    effect: { stats: { WP: 1, Fel: 1 }, faith: 1 },
    source: "Gaunt's Ghosts: First and Only / Imperial Guard Regiment Oaths"
  },
  {
    id: "ch_v3_p2_bond_02",
    badge: "청산 이후의 고요",
    priority: 3,
    req: {
      minAge: 20,
      allTags: ["reckoning_survivor"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "길고 잔혹했던 청산의 계절을 끝내 버텨 낸 뒤로 아침마다 서류 봉인과 창문 걸쇠를 두 번씩 확인하는 습관이 남았다. 꺾이지 않고 살아남았다는 사실이 뜻밖의 고요한 힘을 주었다.",
    effect: { stats: { WP: 1, Int: 1 } },
    source: "Imperium Maledictum Core Rulebook / Reckoning & Patron Fallout"
  },
  {
    id: "ch_v3_p2_bond_03",
    badge: "숙청의 그림자",
    priority: 3,
    req: {
      minAge: 20,
      allTags: ["reckoning_ruined"],
      excludeBodyClasses: ["daemonic"]
    },
    text: "숙청의 바람이 지나간 복도에서는 옛 동료들조차 시선을 돌린 채 빠른 걸음으로 스쳐 지나갔다. 오직 어두운 당직 구역과 식어 버린 의자만이 몰락한 자의 침묵을 말없이 받아 주었다.",
    effect: { stats: { WP: 1 }, faith: -1 },
    source: "Dark Heresy: Blood of Martyrs / Disgrace & Imperial Censure"
  },
  {
    id: "ch_v3_p2_bond_04",
    badge: "유품에 남은 이름",
    priority: 3,
    req: {
      minAge: 18,
      allTags: ["bond_fallen_comrade"],
      excludeBodyClasses: ["dreadnought", "daemonic"]
    },
    text: "임무가 끝난 저녁, 낡은 주머니에서 {bond_fallen_comrade:이/가} 남긴 닳은 휘장과 쪽지를 꺼내 조용히 먼지를 털어 냈다. 끝내 돌아오지 못한 이름이 살아남은 발걸음을 다시 붙들어 주었다.",
    effect: { stats: { WP: 1 }, faith: 1 },
    source: "Codex: Astra Militarum / Fallen Comrade Keepsakes"
  }
];
