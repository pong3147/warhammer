// 일상 연대기 — Stage 27 C-3 Pack 2: 그림다크 생활고(2종) · 인연 회고 및 평온한 제국 일상(8종)
export default [
  // === 그림다크 전용 일상 마모 (2종, priority: 2, 비치명) ===
  {
    id: "ch_s27_bond_01",
    badge: "그림다크 물가",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      maxSocialTier: "common",
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "astartes", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "assassin",
        "high_lord_terra", "warmaster", "heretic", "chaos_aligned"
      ]
    },
    text: "주간 식료품 전표 가격이 보름 만에 두 배 가까이 뛰었다. 굳은 귀리죽과 미지근한 정화수로 저녁을 때우며 다음 분기 생활비를 다시 계산했다.",
    effect: { wounds: -2, stats: { WP: 1 } }
  },
  {
    id: "ch_s27_bond_02",
    badge: "그림다크 혹한",
    priority: 2,
    req: {
      difficulty: "grimdark",
      minAge: 18,
      maxSocialTier: "common",
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "astartes", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "assassin",
        "high_lord_terra", "warmaster", "heretic", "chaos_aligned"
      ]
    },
    text: "상층 구역으로 열기를 돌리느라 하층 거주구 난방 배관이 자정부터 식어 버렸다. 낡은 외투 두 벌을 껴입고 입김을 내뿜으며 길고 매서운 밤을 견뎠다.",
    effect: { wounds: -2, stats: { T: 1 } }
  },

  // === 인연 회고 연대기 (6종, priority: 3) ===
  {
    id: "ch_s27_bond_03",
    badge: "가정의 온기",
    priority: 3,
    alignBias: "humane",
    req: {
      minAge: 22,
      maxSocialTier: "common",
      allTags: ["bond_family"],
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "heretic", "chaos_aligned",
        "sororitas", "mechanicus", "assassin", "navigator"
      ]
    },
    text: "비번 날 저녁, {bond_family:와/과} 나란히 앉아 낡은 외투의 떨어진 단추를 꿰매며 소소한 집안 살림을 정리했다. 거창한 승리보다 이 평온한 저녁이 더 귀하게 느껴졌다.",
    effect: { wounds: 2, stats: { WP: 1, Fel: 1 }, align: { humane: 1 } }
  },
  {
    id: "ch_s27_bond_04",
    badge: "자녀의 성장",
    priority: 3,
    alignBias: "humane",
    req: {
      minAge: 26,
      allTags: ["bond_heir"],
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "heretic", "chaos_aligned",
        "sororitas", "mechanicus", "assassin", "navigator"
      ]
    },
    text: "{bond_heir:이/가} 서툴지만 정성스럽게 적어 보낸 근황 편지와 작은 향신 과자 꾸러미가 도착했다. 삐뚤빼뚤하던 글씨가 어느새 단정해진 것을 보며 오래 미소 지었다.",
    effect: { stats: { WP: 1, Fel: 1 }, faith: 1, align: { humane: 1 } }
  },
  {
    id: "ch_s27_bond_05",
    badge: "성소의 신뢰",
    priority: 3,
    req: {
      minAge: 20,
      allTags: ["bond_ordo_partner"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "heretic", "chaos_aligned"
      ]
    },
    text: "늦은 밤 서고를 정리하던 {bond_ordo_partner:이/가} 아무 말 없이 따뜻한 리카프 한 잔을 책상 모서리에 내려놓고 갔다. 의심이 일상인 기관에서 그 작은 배려가 큰 힘이 되었다.",
    effect: { stats: { WP: 1, Int: 1 }, faith: 1 }
  },
  {
    id: "ch_s27_bond_06",
    badge: "공허의 교대",
    priority: 3,
    req: {
      minAge: 20,
      allTags: ["bond_void_companion"],
      anyHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "heretic", "chaos_aligned"
      ]
    },
    text: "긴 항해 교대가 바뀔 무렵, {bond_void_companion:와/과} 좁은 통로에서 마주쳐 짧은 농담과 정비 메모를 주고받았다. 끝없는 성간 암흑 속에서도 서로의 안부가 가장 든든한 등대다.",
    effect: { stats: { Fel: 1, Int: 1 } }
  },
  {
    id: "ch_s27_bond_07",
    badge: "스승의 유훈",
    priority: 3,
    alignBias: "humane",
    req: {
      minAge: 22,
      allTags: ["bond_mentor_legacy"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "heretic", "chaos_aligned", "ogryn"
      ]
    },
    text: "서툰 후배가 실수 앞에서 주눅 들어 있을 때, {bond_mentor_legacy:이/가} 물려준 낡은 수첩의 요령을 조용히 건네주었다. 한 세대의 온기가 다시 다음 사람에게 이어졌다.",
    effect: { stats: { Int: 1, Fel: 1 }, align: { humane: 1 } }
  },
  {
    id: "ch_s27_bond_08",
    badge: "숙명의 여운",
    priority: 3,
    req: {
      minAge: 22,
      allTags: ["bond_rival_resolved"],
      excludeRealms: ["heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "heretic", "chaos_aligned", "ogryn"
      ]
    },
    text: "한때 치열하게 부딪쳤던 {bond_rival_resolved:이/가} 보낸 짧은 안부 서신과 구역 소식이 도착했다. 앙금이 풀린 뒤에야 서로가 서로를 가장 단단하게 벼려 준 적수였음을 깨달았다.",
    effect: { stats: { Fel: 1, Inf: 1 } }
  },

  // === 평온한 제국 일상 단상 (2종, priority: 2) ===
  {
    id: "ch_s27_bond_09",
    badge: "소소한 살림",
    priority: 2,
    req: {
      minAge: 18,
      maxSocialTier: "common",
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "astartes", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "assassin",
        "high_lord_terra", "warmaster", "heretic", "chaos_aligned"
      ]
    },
    text: "월급날 저녁, 아껴 모은 스론 동전 몇 닢으로 따뜻한 구운 빵과 향신 차 한 봉지를 사 들고 집으로 돌아왔다. 팍팍한 제국에서도 작은 여유는 삶을 버티게 한다.",
    effect: { wounds: 2, stats: { WP: 1 } }
  },
  {
    id: "ch_s27_bond_10",
    badge: "생귀날라의 밤",
    priority: 2,
    alignBias: "humane",
    req: {
      minAge: 18,
      maxRoleBand: "command_elite",
      excludeHabitats: ["void"],
      excludeRealms: ["cloistered", "mechanicus", "heretic"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "custodes", "grey_knight", "astartes", "dreadnought",
        "living_saint", "saint_vessel", "daemon_prince", "assassin",
        "mechanicus", "high_lord_terra", "warmaster", "planetary_governor",
        "sector_lord", "knight_high_king", "rt_lord_captain", "heretic", "chaos_aligned"
      ]
    },
    text: "생귀날라 축일 밤, 창가에 작은 붉은 촛불 하나를 켜 두고 올 한 해 무사히 살아남은 이웃과 동료들의 이름을 조용히 되뇌었다.",
    effect: { stats: { WP: 1 }, faith: 2, align: { humane: 1 } }
  }
];
