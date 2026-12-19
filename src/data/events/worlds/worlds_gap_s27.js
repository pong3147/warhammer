// 분기 사건 — 무명 핵심 행성(하이브·기사·낙원) 및 오펠리아 VII 모성 고유 보강 (Stage 27 C-3 Pack 3 · 8건)
export default [
  // ===== 제국 하이브 월드 (generic_hive) 2건 =====
  {
    id: "ev_s27_world_01",
    title: "하이브 월드 — 중층 수직 승강기 고장과 인구조사 압사 소동",
    category: "행성 심화",
    once: true,
    req: {
      minAge: 14,
      maxSocialTier: "elite",
      anyWorlds: ["generic_hive"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "living_saint", "saint_vessel",
        "assassin", "fabricator_general"
      ]
    },
    reqLabel: "행성: 제국 하이브 월드 · 14세+ 비이단 필멸자 · 최고위·이단심문관·암살청 제외",
    weight: 28,
    leadVariants: [
      {
        req: { anyTags: ["noble", "wealthy"] },
        lead: "고층 회랑 난간 아래로 내려다본 중층 수직 승강기 환승 갑판이 순식간에 아수라장으로 변해 있었다."
      },
      {
        lead: "수십만 시민이 오가는 중층 하이브의 거대 수직 승강기 탑승장에 붉은 비상등이 일제히 점멸했다."
      }
    ],
    text: "아드미니스트라툼 십년 주기 인구조사 마감 종이 울리기 직전, 중앙 승강기 3호기의 감속 톱니가 굉음과 함께 멈춰 섰다. 정시 등록을 놓치면 배급권이 말소된다는 소문에 놀란 수천 명의 군중이 좁은 계단 통로로 한꺼번에 몰려들며 압사 사고가 벌어질 위기다. 무장 치안대 몇 명은 난간 위에서 경고 사격만 쏘아 올릴 뿐 인파를 가를 엄두를 내지 못하고 있다.",
    choices: [
      {
        label: "[언더하이브·시민 전용] 비상 정비 통로 빗장을 열어 군중을 분산 대피시킨다",
        req: { anyTags: ["streetwise", "lowborn", "citizen"] },
        effect: {
          text: "하이브 중하층의 숨겨진 정비 통로를 개방해 막혀 있던 인파를 안전하게 흘려보냈다. 압사 참사를 막아 낸 기지에 구역 주민들이 고마움을 표했다.",
          stats: { Ag: 4, Fel: 4, Inf: 3 },
          align: { humane: 7 }
        }
      },
      {
        label: "[권위 판정] 마감 연장을 확언하고 치안대를 지휘해 질서 있는 대기열을 세운다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "단호한 호령에 동요하던 군중이 멈춰 서고 치안대가 즉시 통로를 열었다. 인구조사 서기관도 기한 연장을 승인하며 그대의 현장 통제를 치하했다.",
          stats: { Inf: 6, Fel: 4, WP: 3 },
          align: { dogmatic: 4, humane: 4 }
        },
        fail: {
          text: "성난 인파의 아우성에 목소리가 묻히며 난간 쪽으로 떠밀려 타박상을 입었다. 그래도 치안대가 증원될 때까지 큰 소요만은 막아 냈다.",
          wounds: -10,
          stats: { Inf: -2, WP: 3 },
          align: { dogmatic: 3 }
        }
      },
      {
        label: "[지성 판정] 감속기 비상 릴레이를 수동 절환해 보조 화물 승강기를 가동한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "불꽃이 튀는 제어반을 침착하게 조작해 보조 화물 승강기 두 기를 깨워 냈다. 수천 명의 시민이 무사히 층간 이동을 마치며 환호를 보냈다.",
          stats: { Int: 6, Ag: 3, Inf: 4 },
          align: { humane: 6 }
        },
        fail: {
          text: "과열된 릴레이 레버를 당기다 전기 스파크에 손등을 데었다. 보조 승강기는 절반만 움직였으나 인파의 압박은 다소 누그러졌다.",
          wounds: -12,
          stats: { Int: 2, T: 2 },
          align: { humane: 3 }
        }
      },
      {
        label: "난간 뒤 안전 구역으로 물러나 치안대가 인파를 해산할 때까지 기다린다",
        effect: {
          text: "혼잡한 인파에 휩쓸리지 않고 거리를 유지한 덕분에 다치지 않고 소동이 가라앉기를 지켜보았다. 거대 하이브에서 신중함은 생존의 첫째 덕목이다.",
          stats: { WP: 3, Ag: 2 },
          align: { ruthless: 2 }
        }
      }
    ],
    source: "Imperium Maledictum Core / Lexicanum: Hive World"
  },
  {
    id: "ev_s27_world_02",
    title: "하이브 월드 — 상층 정화세 징수와 하층 암시장 방독면 조직",
    category: "행성 심화",
    once: true,
    req: {
      minAge: 14,
      maxSocialTier: "elite",
      anyWorlds: ["generic_hive"],
      excludeHabitats: ["void"],
      excludeRealms: ["mechanicus", "heretic"],
      excludeBodyClasses: ["augmetic", "transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "living_saint", "saint_vessel",
        "assassin", "fabricator_general"
      ]
    },
    reqLabel: "행성: 제국 하이브 월드 · 14세+ 비기계화·비이단 필멸자 · 최고위·이단심문관·암살청 제외",
    weight: 29,
    text: "상층 귀족원이 황산 매연을 걸러 내는 대기 정화탑 수리비를 구실로 중하층 거주구에 막대한 정화세를 일괄 부과했다. 세금을 내지 못한 구역의 환기 밸브가 반쯤 닫히자, 하층 밀수 조직이 정품 여과기를 빼돌려 만든 조악한 방독면을 폭리로 팔아넘기기 시작했다. 유독 연무가 복도를 채워 가는 밤, 정화세 징수원 일행과 하층 밀수단이 양쪽에서 그대의 선택을 주시하고 있다.",
    choices: [
      {
        label: "[은빛 혀·귀족 전용] 정화세 분납과 정품 여과기 배급을 맞바꾸는 협약을 성사시킨다",
        req: { anyTags: ["silver_tongue", "noble", "wealthy"] },
        effect: {
          text: "상층 재무관과 구역 대표를 한자리에 묶어 정화세 분납과 정품 여과기 공급을 동시에 이끌어 냈다. 연체 빚 부담까지 말끔히 털어 내며 신망을 얻었다.",
          stats: { Fel: 5, Inf: 6, Int: 3 },
          align: { humane: 6, dogmatic: 2 },
          removeTags: ["imperial_debt"]
        }
      },
      {
        label: "[교섭 판정] 밀수 조직과 정화 관리 사이를 파고들어 정품 여과기를 합법 배급으로 돌린다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "징수원의 횡령 장부를 쥐고 밀수 여과기 전량을 구역 무상 배급으로 돌려놓았다. 막힌 빚까지 깨끗이 청산하며 중하층 전체의 두터운 신망을 얻었다.",
          stats: { Fel: 7, Inf: 7, Int: 4 },
          align: { humane: 8 },
          removeTags: ["imperial_debt"]
        },
        success: {
          text: "양측의 이해관계를 절묘하게 조율해 폭리 가격을 크게 낮추고 핵심 구역의 환기 밸브를 다시 열었다. 매캐한 연무가 서서히 잦아들었다.",
          stats: { Fel: 5, Inf: 4 },
          align: { humane: 6 }
        },
        fail: {
          text: "협상이 결렬되며 중재 수수료와 구역 분담금만 떠안았다. 자욱한 매연 속에서 거친 기침을 삼키며 발길을 돌려야 했다.",
          wounds: -10,
          stats: { Fel: 2, Inf: -2 }
        },
        critFail: {
          text: "양측이 책임을 그대에게 떠넘기며 막대한 정화세 대납 증서를 들이밀었다. 매캐한 연무 속에서 감당하기 힘든 거액의 채무를 떠안고 말았다.",
          wounds: -14,
          stats: { Inf: -4 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "[강인 판정] 정화탑 우회 덕트로 들어가 밀수단이 숨긴 여과기 상자를 되찾아 온다",
        check: { stat: "T", diff: 0 },
        success: {
          text: "매캐한 황산 연무 속을 버텨 내며 은닉 창고에서 정품 여과기 두 상자를 끌어냈다. 묵은 독기를 이겨 낸 끈기에 중하층 주민들이 깊은 감사를 전했다.",
          stats: { T: 6, WP: 3, Inf: 3 },
          align: { humane: 6, dogmatic: 2 },
          removeTags: ["chronic_toxins"]
        },
        fail: {
          text: "찢어진 방독면 틈으로 독한 화학 연기가 스며들어 폐부 깊숙이 잦은 기침과 만성 독소가 남고 말았다.",
          wounds: -14,
          stats: { T: 2 },
          addTags: ["chronic_toxins"]
        }
      },
      {
        label: "정화세 징수 규정에 서명하고 하층 암시장 거래는 못 본 체하며 발을 뺀다",
        effect: {
          text: "제국의 세금 징수 절차를 거스르지 않고 조용히 구역을 벗어났다. 매연에 시달리는 이들의 원망은 뒤로 남았으나 신변은 온전히 보전했다.",
          stats: { WP: 2, Int: 3 },
          align: { ruthless: 4, dogmatic: 2 }
        }
      }
    ],
    source: "Imperium Maledictum Core / Dark Heresy 1e: Core Rulebook"
  },

  // ===== 임페리얼 나이트 기사 행성 (generic_knight) 2건 =====
  {
    id: "ev_s27_world_03",
    title: "기사 행성 — 수확제 마상창 시합과 사크리스탄 용광로 축성",
    category: "행성 심화",
    once: true,
    req: {
      minAge: 14,
      anyWorlds: ["generic_knight"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin"]
    },
    reqLabel: "행성: 임페리얼 나이트 기사 행성 · 14세+ 비이단 필멸자",
    weight: 28,
    leadVariants: [
      {
        req: { anyTags: ["imperial_knight", "knight_blood", "sacristan_oath"] },
        lead: "가문의 거대한 문장 깃발이 휘날리는 수확제 마상 경기장 단상 아래, 사크리스탄 성소의 용광로 종이 장엄하게 울렸다."
      },
      {
        lead: "거대한 임페리얼 나이트 기체 두 기가 도열한 고성 아래 수확제 광장에 기수들과 봉건 영지민, 외지 객들이 구름처럼 모여들었다."
      }
    ],
    text: "수확 절기의 백미인 시종 기사 마상창 시합과 사크리스탄 무구 축성식이 한창이던 순간, 방계 귀족 청년 하나가 타 가문의 문장 기수를 조롱하며 실전 검날을 빼어 들었다. 성유 향로가 놓인 용광로 제단 앞에서 명예 결투로 번질 경우, 두 가문의 봉건 화친과 사크리스탄 정비 순서마저 엉망이 될 판이다. 군중의 시선이 붉은 성유 연기가 피어오르는 단상 앞으로 쏠렸다.",
    choices: [
      {
        label: "[기사 가문·사크리스탄 전용] 봉건 규약과 기계교 맹약으로 결투를 멈추고 축성을 집전한다",
        req: { anyTags: ["imperial_knight", "knight_blood", "sacristan_oath"] },
        effect: {
          text: "가문과 사크리스탄의 권위로 실전 검을 즉각 거두게 하고 무구 축성식을 장엄하게 마무리했다. 양 가문 장로들이 그대의 위엄에 경의를 표했다.",
          stats: { Inf: 6, WP: 4, Fel: 4 },
          faith: 5,
          align: { dogmatic: 5, humane: 3 }
        }
      },
      {
        label: "[백병 판정] 연습용 무딘 창을 들어 난입한 청년의 검날을 단숨에 쳐 내고 규칙을 세운다",
        check: { stat: "WS", diff: 0 },
        success: {
          text: "정교한 받아치기로 실전 검을 땅에 떨어뜨리자 경기장 전체에 우레 같은 환호가 터졌다. 양 가문 모두 그대의 무예와 절도에 찬사를 보냈다.",
          stats: { WS: 6, Inf: 5, Fel: 3 },
          align: { dogmatic: 4, humane: 3 }
        },
        fail: {
          text: "격한 칼날을 막아 내다 팔뚝에 얕은 베인 상처를 입었다. 그래도 사크리스탄 경비대가 끼어들 시간을 벌어 큰 유혈은 막았다.",
          wounds: -12,
          stats: { WS: 3, T: 2 },
          align: { dogmatic: 2 }
        }
      },
      {
        label: "[교섭 판정] 양 가문의 옛 합동 원정 공훈을 칭송해 합동 성유 헌납으로 체면을 세워 준다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "선대 기사들의 합동 무훈을 기리는 격조 높은 중재에 두 청년이 검을 집어넣고 함께 성유 잔을 올렸다. 수확제 축성식이 무사히 이어졌다.",
          stats: { Fel: 6, Inf: 5, WP: 3 },
          faith: 3,
          align: { humane: 6 }
        },
        fail: {
          text: "체면을 구긴 청년들의 야유에 분위기가 싸늘하게 식었으나, 성채 집사가 개입해 시합은 가까스로 재개되었다.",
          stats: { Fel: 2, Inf: -2 }
        }
      },
      {
        label: "귀족들의 명예 다툼에 끼어들지 않고 용광로 곁에서 조용히 축성 기도를 올린다",
        effect: {
          text: "성유 연기가 피어오르는 단상 옆에서 묵묵히 의례를 지켜보았다. 소동이 잦아든 뒤 사크리스탄 사제가 차분한 신앙심에 축복을 건넸다.",
          stats: { WP: 3, Int: 2 },
          faith: 4,
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Codex: Imperial Knights / Kingsblade / Lexicanum: Knight World"
  },
  {
    id: "ev_s27_world_04",
    title: "기사 행성 — 변경 거대 야수 몰이와 시종의 뿔피리",
    category: "행성 심화",
    once: true,
    req: {
      minAge: 14,
      anyWorlds: ["generic_knight"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin"]
    },
    reqLabel: "행성: 임페리얼 나이트 기사 행성 · 14세+ 비이단 필멸자",
    weight: 27,
    text: "성채 변방의 안개 낀 고원 변경에서 두꺼운 갑피를 두른 거대 포식 야수 무리가 목축민들의 방책선을 뚫고 내려왔다. 정찰에 나섰던 젊은 가문 시종의 구조 뿔피리가 계곡 너머에서 다급히 울려 퍼졌으나, 본대의 임페리얼 나이트 아미저 편대가 도착하기까지는 아직 시간이 필요하다. 바위 협곡 아래 고립된 시종과 사냥개들이 거친 포효 속에 포위당해 가고 있다.",
    choices: [
      {
        label: "[사격 판정] 절벽 능선에서 우두머리 야수의 눈과 관절 틈을 노려 추격을 끊어 놓는다",
        check: { stat: "BS", diff: -5 },
        critSuccess: {
          text: "바람을 가른 정밀 사격이 돌진하던 거대 야수의 급소를 정확히 꿰뚫었다. 구출된 시종과 영주 가문이 명예의 빚을 맹세했고, 백발백중의 사격술이 변경에 회자되었다.",
          stats: { BS: 7, Inf: 6, WP: 4 },
          align: { humane: 6, dogmatic: 3 },
          addTags: ["deadeye_marksman"]
        },
        success: {
          text: "연이은 정확한 사격으로 우두머리 야수를 절벽 아래로 몰아냈다. 무사히 빠져나온 시종이 가문의 인장을 보이며 깊은 감사를 전했다.",
          stats: { BS: 5, Inf: 4, Ag: 2 },
          align: { humane: 5 }
        },
        fail: {
          text: "빗나간 탄환이 바위를 때리며 야수 무리의 주의를 이쪽으로 끌어 버렸다. 급히 후퇴하다 바위 비탈에 구르며 타박상을 입었다.",
          wounds: -14,
          stats: { BS: 2, T: 2 }
        },
        critFail: {
          text: "과열된 화기가 손에서 튕겨 나가는 사이 덤벼든 야수의 꼬리에 다리를 강하게 얻어맞았다. 아미저 편대가 구해 냈으나 깊은 불구의 후유증이 남았다.",
          wounds: -20,
          stats: { BS: -2 },
          addTags: ["crippled_limb"]
        }
      },
      {
        label: "[백병 판정] 횃불과 창검을 들고 협곡 아래로 뛰어들어 시종과 함께 방어진을 지킨다",
        check: { stat: "WS", diff: 0 },
        success: {
          text: "거센 발톱을 받아 넘기며 시종의 퇴로를 끝까지 지켜 냈다. 뒤이어 도착한 나이트 편대가 야수를 정리한 뒤, 영주가 그대의 용기를 높이 치하했다.",
          stats: { WS: 6, T: 4, Inf: 5 },
          align: { humane: 6, dogmatic: 2 }
        },
        fail: {
          text: "거대 야수의 뿔에 옆구리를 스치며 깊은 상처를 입었으나, 시종과 함께 끝내 버텨 내며 구조대를 맞았다.",
          wounds: -16,
          stats: { WS: 3, WP: 3 },
          align: { humane: 4 }
        }
      },
      {
        label: "[전술안·백전 전용] 연기 신호와 낙석으로 야수 무리의 시야를 돌리고 안전 우회로를 연다",
        req: { anyTags: ["tactician_eye", "battle_hardened"] },
        effect: {
          text: "지형과 풍향을 즉석에서 읽어 낙석으로 협곡을 가르고 시종을 안전히 빼냈다. 피 한 방울 흘리지 않은 노련한 구출에 가문 기사들이 감탄했다.",
          stats: { Int: 5, Ag: 4, Inf: 5 },
          align: { humane: 5, dogmatic: 2 }
        }
      },
      {
        label: "고지대 봉화대에 불을 붙여 아미저 편대의 진로를 유도하며 안전한 엄호만 보탠다",
        effect: {
          text: "짙은 연기 신호 덕분에 아미저 편대가 예상보다 일찍 협곡에 진입해 야수 무리를 흩어 놓았다. 무리하지 않은 침착한 지원으로 평가받았다.",
          stats: { Int: 3, WP: 3 },
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Codex: Imperial Knights / Lexicanum: Knight World"
  },

  // ===== 제국 낙원 행성 (generic_paradise) 2건 =====
  {
    id: "ev_s27_world_05",
    title: "낙원 행성 — 황금 해안 요트 축전과 방파제 지하 정비굴",
    category: "부조리",
    once: true,
    req: {
      minAge: 14,
      maxSocialTier: "elite",
      anyWorlds: ["generic_paradise"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "living_saint", "saint_vessel",
        "assassin", "fabricator_general"
      ]
    },
    reqLabel: "행성: 제국 낙원 행성 · 14세+ 비이단 필멸자 · 최고위·이단심문관·암살청 제외",
    weight: 27,
    text: "비취빛 해안에서 백 척의 백금 도금 쾌속정이 돛을 올리는 연례 요트 축전이 열렸다. 관중석의 귀족들이 향긋한 과실주를 기울이며 환호하는 발밑, 방파제 내부의 비좁은 침수 격실에서는 해류 조절 터빈을 손으로 긁어내는 서비터와 미등록 수중 정비 인부들이 과부하된 기계 옆에서 쓰러져 가고 있었다. 축전 감독관은 터빈이 멈추면 물결 무늬가 흐트러져 귀빈들이 불쾌해한다며 점검을 미룬 채 출력만 최대로 올리라 다그치고 있다.",
    choices: [
      {
        label: "[지성 판정] 해류 터빈의 과열 부하를 분산시켜 물결을 유지하면서도 격실 침수를 막는다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "우회 수문의 수압을 정교하게 조절해 터빈 폭주를 잠재웠다. 귀족들은 아무 일도 눈치채지 못했으나, 지하 정비 인부들은 목숨을 건졌다며 깊이 고개를 숙였다.",
          stats: { Int: 6, Fel: 3, WP: 3 },
          align: { humane: 7 }
        },
        fail: {
          text: "부식된 압력관이 터지며 뜨거운 해수에 팔을 데었다. 그래도 터빈 출력이 강제로 낮아지며 인부들이 빠져나올 틈은 열렸다.",
          wounds: -12,
          stats: { Int: 3, T: 2 },
          align: { humane: 4 }
        }
      },
      {
        label: "[권위 판정] 축전 감독관을 제지하고 안전 정비령을 내려 지하 인부들을 지상으로 올린다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "단호한 권위 앞에 감독관이 꼬리를 내리고 해류 기계를 세웠다. 요트 경주는 한 시각 늦어졌으나, 축전 이면의 참사를 막아 냈다는 평판이 조용히 퍼졌다.",
          stats: { Inf: 6, WP: 4 },
          align: { humane: 6, dogmatic: 2 }
        },
        fail: {
          text: "귀빈 일정을 망쳤다는 항의가 빗발치며 출입 권한이 깎였다. 그래도 몇몇 부상 인부만은 빼내어 치료를 받게 했다.",
          stats: { Inf: -4, WP: 3 },
          align: { humane: 4 }
        }
      },
      {
        label: "감독관의 규정 위반 기록을 덮어 주는 대가로 축전 후원단의 이권을 챙긴다",
        effect: {
          text: "축전의 찬란한 수면 아래로 침묵을 밀어 넣었다. 후원단이 은밀한 사례와 사교계 초대장을 건넸으나 방파제 아래 신음 소리가 오래 귓가에 남았다.",
          stats: { Inf: 5, Fel: 3 },
          align: { ruthless: 7, humane: -5 }
        }
      },
      {
        label: "화려한 백사장 위로 올라와 눈앞의 축전과 침묵 속의 이면을 말없이 기억해 둔다",
        effect: {
          text: "낙원의 빛과 그늘 어느 쪽에도 섣불리 손을 대지 않은 채 조용히 해안을 걸었다. 제국의 안락이 무엇 위에 서 있는지 뼈저리게 깨달았다.",
          stats: { WP: 3, Fel: 2 },
          align: { dogmatic: 2 }
        }
      }
    ],
    source: "Lexicanum: Paradise World / Dark Heresy 2e: Core Rulebook"
  },
  {
    id: "ev_s27_world_06",
    title: "낙원 행성 — 고위 귀족 휴양 살롱과 십일조 감면 로비",
    category: "정치",
    once: true,
    req: {
      minAge: 14,
      maxSocialTier: "elite",
      anyWorlds: ["generic_paradise"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["high_lord_terra", "warmaster", "sector_lord", "inquisitor", "lord_inquisitor"]
    },
    reqLabel: "행성: 제국 낙원 행성 · 14세+ 비이단 필멸자 · 최고위·이단심문관 제외",
    weight: 29,
    text: "백합 향이 감도는 해안 절벽의 대리석 별장에서 인근 성계의 대귀족과 상단 총수들이 비공개 후원 살롱을 열었다. 은잔이 부딪히는 우아한 담소 이면에서는 아드미니스트라툼 감사관의 시선을 피해 자가 영지의 군수 십일조 등급을 한 단계 낮추려는 은밀한 청탁서가 오가고 있었다. 살롱의 안주인은 미소를 머금은 채 그대의 서명과 중재만 보태지면 넉넉한 후원금을 약정하겠다며 깃펜을 내밀었다.",
    choices: [
      {
        label: "[교섭 판정] 불법 감면 대신 합법적 보급 분할 약정으로 판을 뒤집어 양측의 신망을 얻는다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "제국법의 조항과 귀족들의 체면을 동시에 꿰뚫은 제안에 살롱 전체가 감탄했다. 불법 청탁 없이도 후원을 얻고 채무까지 정리하며 은빛 혀의 달변가로 이름을 높였다.",
          stats: { Fel: 7, Inf: 7, Int: 4 },
          align: { humane: 4, dogmatic: 4 },
          removeTags: ["imperial_debt"],
          addTags: ["silver_tongue"]
        },
        success: {
          text: "노련한 화술로 불법 감면 청탁을 적법한 수송 기한 연장안으로 바꿔 놓았다. 후원 살롱에서 믿을 만한 중재자로 깊은 눈도장을 찍었다.",
          stats: { Fel: 5, Inf: 5 },
          align: { dogmatic: 3, humane: 3 }
        },
        fail: {
          text: "어느 쪽 비위도 맞추지 못한 채 어정쩡한 답변만 남겼고, 사교계 인사들의 냉담한 눈총을 받으며 살롱을 나와야 했다.",
          stats: { Fel: 2, Inf: -3 }
        },
        critFail: {
          text: "정적이 흘린 기록 서보스컬에 부주의한 농담이 잡혀 사교계 보복성 위약금을 물게 되었다. 화려한 별장을 나서기도 전에 무거운 채무 증서가 손에 쥐어졌다.",
          stats: { Fel: -2, Inf: -5 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "[권위 판정] 십일조 회피는 반역에 준한다며 청탁서를 압수하고 감사 원칙을 천명한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "서슬 퍼런 경고 앞에 살롱의 귀족들이 황급히 청탁서를 태우고 정식 납부를 약속했다. 굽히지 않는 강직한 원칙주의자로 명성이 높아졌다.",
          stats: { Inf: 6, WP: 5 },
          faith: 4,
          align: { dogmatic: 8 }
        },
        fail: {
          text: "영향력 있는 대귀족들의 비웃음 속에 초대권이 박탈되고 경비원에게 정문 밖으로 밀려났다. 입지는 좁아졌으나 소신만은 지켰다.",
          stats: { Inf: -4, WP: 3 },
          align: { dogmatic: 5 }
        }
      },
      {
        label: "[거액의 채무 보유 시] 청탁 중개를 수락해 받은 후원금으로 밀린 빚을 일거에 청산한다",
        req: { allTags: ["imperial_debt"] },
        effect: {
          text: "청탁서에 서명한 대가로 두둑한 어음을 받아 오랜 채무 굴레를 단번에 끊어 냈다. 마음 한쪽은 찜찜했으나 당장의 숨통은 완벽히 트였다.",
          stats: { Inf: 4, Fel: 3 },
          align: { ruthless: 6, dogmatic: -4 },
          removeTags: ["imperial_debt"]
        }
      },
      {
        label: "깃펜을 정중히 내려놓고 어떤 서명도 남기지 않은 채 차 한 잔만 마시고 살롱을 떠난다",
        effect: {
          text: "달콤한 후원 제안에 얽히지 않고 깔끔하게 자리를 마무리했다. 큰 이득은 없었으나 뒷날 감사에 걸릴 빌미도 남기지 않았다.",
          stats: { WP: 3, Fel: 2 },
          align: { dogmatic: 2 }
        }
      }
    ],
    source: "Dark Heresy 2e: Core Rulebook / Lexicanum: Imperial Tithe"
  },

  // ===== 오펠리아 VII 모성 고유 (anyHomeWorlds: ["ophelia7"]) 2건 =====
  {
    id: "ev_s27_world_07",
    title: "오펠리아 VII 출신 — 콘벤트 상크토룸의 종소리와 순례 서약",
    category: "모성 고유",
    once: true,
    req: {
      minAge: 14,
      anyHomeWorlds: ["ophelia7"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["grey_knight", "custodes", "astartes", "assassin"]
    },
    reqLabel: "출생: 오펠리아 VII · 14세+ 비이단 · 기억 소거 초인·암살청 제외",
    weight: 28,
    leadVariants: [
      {
        req: { anyWorlds: ["ophelia7"] },
        lead: "고향 오펠리아 VII의 콘벤트 상크토룸 대성당 위로 황혼이 깔리며, 하늘을 찌르는 스테인드글라스 첨탑마다 일제히 청동 종이 울리기 시작했다."
      },
      {
        req: { excludeWorlds: ["ophelia7"] },
        lead: "머나먼 외지 행성의 소성당에서 울려 퍼진 낮고 장중한 청동 종소리가, 어린 시절 올려다보던 고향 오펠리아 VII 콘벤트 상크토룸의 스테인드글라스 대성당을 선명히 되살려 놓았다."
      }
    ],
    logPremise: "성지 오펠리아 VII의 색유리 창과 순례 서약의 기억이 되살아나는 가운데, 촛불이 흔들리는 제단 앞에서 고향의 종소리에 화답할 순간을 맞았다.",
    text: "기억 속 수백 미터 높이의 색유리 창을 통과하던 붉은빛과 금빛의 빛줄기가 눈앞에 어른거렸고, 성지 출신이라면 누구나 한 번쯤 무릎을 꿇고 외우던 순례 서약의 운율이 저절로 입술에 맴돌았다. 세그멘툼 템페스투스의 대성지 본산에서 배운 경건함은 거친 은하의 어느 전장과 도시에 서 있어도 영혼의 닻이 되어 주었다. 촛불이 흔들리는 제단 앞에서 그대는 고향의 종소리에 어떻게 화답할지 마음속으로 가늠했다.",
    choices: [
      {
        label: "[소로리타스·국교·신앙 전용] 콘벤트 상크토룸 전례로 순례 서약을 바쳐 신심을 일깨운다",
        req: { anyTags: ["sororitas", "ecclesiarchy", "pious", "living_saint"] },
        effect: {
          text: "고향 대성당의 정통 전례로 순례 서약을 새로이 바치자 제단 주변의 모든 이가 일제히 성호를 그었다. 맑고 단단한 신앙이 영혼 깊숙이 차올랐다.",
          stats: { WP: 5, Fel: 4, Inf: 4 },
          faith: 10,
          corruption: -6,
          align: { dogmatic: 6 }
        }
      },
      {
        label: "[의지 판정] 종소리가 멎을 때까지 무릎을 꿇고 서약 기도문을 끝까지 암송해 마음을 단련한다",
        check: { stat: "WP", diff: 0 },
        success: {
          text: "장엄한 종소리의 여운과 함께 잡념과 불안이 씻겨 내려갔다. 고향 성지의 빛이 어떤 어둠 속에서도 꺾이지 않을 강인한 의지로 굳어졌다.",
          stats: { WP: 6, Inf: 3 },
          faith: 8,
          corruption: -5,
          align: { dogmatic: 5 },
          removeTags: ["shell_shocked"]
        },
        fail: {
          text: "오랜 무릎 기도에 다리가 저려 끝마무리가 흐트러졌고, 끝없는 시련 앞에 고향 성지의 기억마저 희미해지는 무력감을 겪었다.",
          wounds: -6,
          stats: { WP: -2 },
          faith: -2
        }
      },
      {
        label: "[교섭 판정] 곁에 모인 외지인들에게 콘벤트 상크토룸의 일화를 들려주며 사기를 북돋운다",
        check: { stat: "Fel", diff: 5 },
        success: {
          text: "생생한 고향 성지의 이야기에 지친 얼굴들이 환하게 밝아졌다. 아퀼라 성호를 그으며 고마움을 전하는 이들 사이로 든든한 유대가 피어났다.",
          stats: { Fel: 5, Inf: 4 },
          faith: 5,
          align: { humane: 6 }
        },
        fail: {
          text: "성지의 엄격한 격식을 앞세우다 외지인들의 반감을 샀고, 소란 끝에 시비에 휘말려 체면만 구기고 말았다.",
          wounds: -4,
          stats: { Fel: -2, Inf: -2 }
        }
      },
      {
        label: "두 손을 모아 조용히 아퀼라 성호를 긋고 고향의 빛을 가슴에 묻은 채 발걸음을 옮긴다",
        effect: {
          text: "짧지만 진심 어린 묵념이 거친 일상의 피로를 씻어 주었다. 오펠리아 VII의 종소리는 여전히 발걸음마다 잔잔히 맴돌았다.",
          stats: { WP: 3 },
          faith: 5,
          corruption: -2,
          align: { dogmatic: 2 }
        }
      }
    ],
    source: "Lexicanum: Ophelia VII / Convent Sanctorum / Codex: Adepta Sororitas"
  },
  {
    id: "ev_s27_world_08",
    title: "오펠리아 VII 출신 — 시노드 미니스트라 성가대와 성유물 공방의 기억",
    category: "모성 고유",
    once: true,
    req: {
      minAge: 14,
      anyHomeWorlds: ["ophelia7"],
      excludeHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["grey_knight", "custodes", "astartes", "assassin"]
    },
    reqLabel: "출생: 오펠리아 VII · 14세+ 비이단 · 기억 소거 초인·암살청 제외",
    weight: 26,
    leadVariants: [
      {
        req: { anyWorlds: ["ophelia7"] },
        lead: "시노드 미니스트라 의사당 뒤편의 낡은 성유물 세공 공방 앞을 지나던 순간, 유향과 밀랍, 황동 가루가 뒤섞인 고향 특유의 냄새가 코끝을 스쳤다."
      },
      {
        req: { excludeWorlds: ["ophelia7"] },
        lead: "파견지 성당 창고에서 금박이 벗겨진 낡은 성유물함과 악보 두루마리를 마주한 순간, 고향 오펠리아 VII의 시노드 미니스트라 성가대와 성유물 공방에서 익힌 손재주가 생생히 떠올랐다."
      }
    ],
    logPremise: "시노드 미니스트라의 성유물 공방과 성가대 기억이 깃든 가운데, 사제들이 뒤틀린 성유물함의 복원과 대축일 합창 지휘를 도울 적임자를 찾고 있다.",
    text: "국교 의회 시노드 미니스트라가 주관하는 대축일을 앞두고 성유물함의 봉랍 인장을 다듬거나, 수만 명의 합창을 맞추는 성가대 악보를 필사하던 기억은 오펠리아 VII 토박이만의 자랑스러운 교양이었다. 마침 눈앞의 낡은 황동 성유물함 경첩이 뒤틀리고 봉랍 인장이 부서져 사제들이 복원할 적임자를 애타게 찾고 있다. 손끝에 배어 있는 성지의 장인 솜씨와 전례 지식을 발휘할 절호의 순간이다.",
    choices: [
      {
        label: "[지성 판정] 고향 공방에서 익힌 세공법으로 뒤틀린 황동 경첩과 봉랍 문양을 복원한다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "정교한 끌질과 밀랍 봉인으로 성유물함이 본래의 광채를 되찾았다. 시노드 미니스트라 양식의 완벽한 복원에 사제들이 깊은 경의와 축복을 바쳤다.",
          stats: { Int: 6, Inf: 5, WP: 3 },
          faith: 6,
          align: { dogmatic: 4, humane: 4 }
        },
        fail: {
          text: "손이 미끄러지며 낡은 금박과 봉랍 인장을 훼손해 사제단의 엄중한 질책을 받고 보수 임무에서 물러났다.",
          wounds: -6,
          stats: { Inf: -3 },
          faith: -2
        }
      },
      {
        label: "[교섭 판정] 시노드 미니스트라 성가대의 화음과 박자를 짚어 주어 대축일 합창을 지휘한다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "고향 성지의 정통 선율이 울려 퍼지자 어수선하던 성가대가 단숨에 하나의 목소리로 어우러졌다. 장엄한 합창이 성당 천장을 가득 메웠다.",
          stats: { Fel: 6, WP: 4, Inf: 4 },
          faith: 7,
          align: { humane: 5, dogmatic: 3 }
        },
        fail: {
          text: "낯선 지방 악보와 박자가 크게 어긋나 합창이 멈춰 섰고, 대축일 전례를 망쳤다는 사제단의 냉담한 눈총을 받아야 했다.",
          stats: { Fel: -2, Inf: -3 },
          faith: -2
        }
      },
      {
        label: "[성직·신앙 전용] 성유물 봉헌 기도문을 낭독하며 복원 작업 전체에 축복 의례를 집전한다",
        req: { anyTags: ["ecclesiarchy", "sororitas", "pious", "living_saint"] },
        effect: {
          text: "시노드 미니스트라 전례에 따른 장엄한 봉헌 기도가 성유물함 위로 내려앉았다. 작업에 참여한 장인들과 사제들 모두가 경건히 고개를 숙였다.",
          stats: { WP: 5, Inf: 5 },
          faith: 9,
          corruption: -4,
          align: { dogmatic: 6 }
        }
      },
      {
        label: "사제들에게 오펠리아 VII 공방의 기본 정비 요령만 일러 주고 조용히 자리를 비켜 준다",
        effect: {
          text: "밀랍 배합과 경첩 손질 요령을 정갈히 적어 건네자 사제들이 연신 감사 인사를 올렸다. 고향에서 배운 작은 기예가 뜻밖의 쓰임을 찾았다.",
          stats: { Int: 3, WP: 2 },
          faith: 4,
          align: { humane: 3 }
        }
      }
    ],
    source: "Lexicanum: Ophelia VII / Synod Ministra / Ecclesiarchy"
  }
];
