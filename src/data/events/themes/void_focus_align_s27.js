// 분기 사건 — 공허(성간 함선) 삶의 초점 6종 · 도덕 성향 3종 · 공허 원로 인연 1종 (Stage 27 · 10건)
export default [
  // ===== 1. 공허 삶의 초점 피드백 6종 (ev_s27_void_01 ~ 06) =====
  {
    id: "ev_s27_void_01",
    title: "하층 포열 갑판 — 격벽 감압 누출과 공기 정화 배급",
    category: "삶의 초점",
    once: true,
    req: {
      minAge: 14,
      anyHabitats: ["void"],
      anyFocus: ["survival"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "daemon_prince"]
    },
    reqLabel: "거주 공간: 성간 함선 · 삶의 초점: 생존과 보양 · 필멸자 14세+",
    weight: 26,
    leadVariants: [
      {
        req: { minSocialTier: "elite" },
        lead: "하층 포열 갑판의 생명 유지 계통을 순시하던 도중, 외벽 격벽 이음매에서 날카로운 진공 파열음과 함께 비상 감압 경보등이 붉게 점멸했다."
      },
      {
        req: { maxSocialTier: "common" },
        lead: "하층 포열 갑판의 공기 정화기 필터를 점검하던 순간, 외벽 리벳 틈새로 날카로운 진공 파열음이 터지며 비상 감압 경보등이 붉게 점멸했다."
      }
    ],
    text: "미세 운석의 충격으로 외곽 격벽이 뒤틀리면서 귀중한 선내 산소가 무서운 속도로 빠져나가고 있었다. 자동 방폭문이 완전히 내려오기까지 남은 시간은 채 몇 분이 되지 않았고, 인접 구획의 공기 정화기 출력마저 떨어지며 호흡용 산소 비축량이 바닥을 드러냈다. 당장 균열을 임시 봉합하고 정화 배급 관로를 돌려놓지 않으면 구획 인원 전원이 질식하거나 감압에 휘말릴 판국이었다.",
    choices: [
      {
        label: "[강인 판정] 희박해진 산소와 진공의 흡인력을 버티며 비상 밀봉판과 용접기로 격벽 균열을 직접 틀어막는다",
        check: { stat: "T", diff: -5 },
        critSuccess: {
          text: "차가운 진공 흡인력 속에서도 끝내 밀봉판을 완벽히 용접해 냈다. 극한 감압을 이겨 낸 육체는 묵은 독소 후유증마저 떨쳐 내며 백전의 생존자로 단련되었다.",
          stats: { T: 6, WP: 4 },
          wounds: 12,
          lifeBonusExtra: 6,
          align: { humane: 5 },
          removeTags: ["chronic_toxins"],
          addTags: ["battle_hardened"]
        },
        success: {
          text: "거친 숨을 몰아쉬면서도 비상 밀봉판을 제자리에 고정했다. 감압이 멎으며 구획 인원 전원이 목숨을 건졌고 강인한 체력이 한층 다져졌다.",
          stats: { T: 5, WP: 3 },
          wounds: 10,
          lifeBonusExtra: 4,
          align: { humane: 4 }
        },
        fail: {
          text: "임시 봉합에는 겨우 성공했으나 산소 결핍과 격벽 냉기에 시달려 한동안 심한 어지럼증을 앓았다.",
          wounds: -12,
          stats: { T: 2 }
        },
        critFail: {
          text: "밀봉판을 대는 순간 파열된 냉각 관로에서 유독 증기가 얼굴로 뿜어져 나왔다. 구획은 봉쇄되었으나 폐부에 지독한 만성 독소가 남았다.",
          wounds: -18,
          stats: { T: -1 },
          addTags: ["chronic_toxins"]
        }
      },
      {
        label: "[지성 판정] 보조 공기 정화기의 배관 압력을 역산해 인접 구획과 산소 순환로를 우회 연결한다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "정확한 압력 계산으로 비상 산소 순환로를 열어 구획 질식을 막아 냈다. 하층 포열 승무원들이 감사의 인사를 전하며 예비 정화 필터를 건넸다.",
          stats: { Int: 5, Fel: 3 },
          wounds: 8,
          align: { humane: 6 }
        },
        fail: {
          text: "배관 밸브 하나가 역류해 가벼운 타박상을 입었으나, 가까스로 최소한의 호흡 압력은 유지해 냈다.",
          wounds: -8,
          stats: { Int: 2 },
          align: { humane: 2 }
        }
      },
      {
        label: "비상 호흡기 하나를 챙겨 최단 경로로 방폭문 너머 안전 구획으로 물러나 체력을 보전한다",
        effect: {
          text: "닫히는 방폭문 너머의 아우성을 뒤로하고 안전 갑판으로 빠져나왔다. 냉정한 판단 덕에 몸은 온전히 지켰다.",
          stats: { WP: 3, Ag: 2 },
          wounds: 10,
          align: { ruthless: 5 }
        }
      }
    ],
    source: "Rogue Trader: Into the Storm / Battlefleet Gothic Rulebook"
  },
  {
    id: "ev_s27_void_02",
    title: "승선 방어 훈련 — 격벽 병목 구간의 백병 교전",
    category: "삶의 초점",
    once: true,
    req: {
      minAge: 14,
      maxSocialTier: "elite",
      anyHabitats: ["void"],
      anyFocus: ["combat"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "saint_vessel", "daemon_prince",
        "high_lord_terra", "warmaster", "navy_admiral", "rt_lord_captain", "nav_novator",
        "paternoval_envoy", "lord_inquisitor", "sector_lord", "planetary_governor",
        "fabricator_general", "knight_high_king"
      ]
    },
    reqLabel: "거주 공간: 성간 함선 · 삶의 초점: 무예와 전투 훈련 · 필멸자 14세+ (최고위 제외)",
    weight: 26,
    text: "장기 성간 항해 중 적 강습 어뢰의 선체 돌입을 가정한 실전 승선 방어 훈련이 중앙 척추 회랑에 발령되었다. 루멘 조명이 붉은 비상등으로 전환되고 인공 중력이 미세하게 낮아진 격벽 병목 구간에서, 함내 무장 경비대 베테랑들이 둔화 날 체인블레이드와 연습용 샷건 탄환으로 가차 없는 모의 돌격을 가해 왔다. 비좁은 철제 통로에서는 반 걸음의 거리 조절과 사선 통제가 곧 생사를 갈랐다.",
    choices: [
      {
        label: "[백병 판정] 좁은 방폭문 문틀을 방패 삼아 선두 침입조의 검격을 받아넘기며 근접 돌파를 저지한다",
        check: { stat: "WS", diff: -5 },
        critSuccess: {
          text: "저중력 반동을 타고 선두 경비대원의 둔화 날을 완벽히 쳐 냈다. 좁은 격벽 통로에서 한 치의 흔들림도 없는 검기를 선보이며 해묵은 전장 공포까지 떨쳐 냈다.",
          stats: { WS: 6, Ag: 4, Inf: 3 },
          removeTags: ["shell_shocked"],
          addTags: ["blade_master"]
        },
        success: {
          text: "방폭문 모서리를 활용한 노련한 맞받아치기로 모의 침입조의 선봉을 무력화했다. 경비대 교관이 만족스럽게 고개를 끄덕였다.",
          stats: { WS: 5, T: 3, Inf: 2 }
        },
        fail: {
          text: "낮아진 인공 중력에서 발이 미끄러지며 연습봉에 어깨를 강타당했다. 뼈아픈 멍과 함께 통로 백병전의 간격을 익혔다.",
          wounds: -12,
          stats: { WS: 2 }
        },
        critFail: {
          text: "모의 돌격대의 강철 방패에 밀려 방폭문 문틀에 팔 관절이 심하게 꺾였다. 긴급 봉합을 받았으나 쉽게 낫지 않을 불구의 후유증이 남았다.",
          wounds: -18,
          stats: { WS: -1 },
          addTags: ["crippled_limb"]
        }
      },
      {
        label: "[사격 판정] 연막이 자욱한 격벽 틈새로 돌진하는 모의 표적들의 급소만을 정확히 제압 사격한다",
        check: { stat: "BS", diff: -5 },
        critSuccess: {
          text: "어두운 비상등 아래에서 단 한 발의 도탄도 없이 모의 침입조 전원의 헬멧 표식을 꿰뚫었다. 함내 사격 교관들이 혀를 내두르며 최고 평점을 매겼다.",
          stats: { BS: 7, Int: 4, Inf: 4 }
        },
        success: {
          text: "격벽 엄폐물 너머로 침착하게 사선을 통제해 모의 침입조의 전진을 완전히 묶어 두었다. 실전 승선 방어 감각이 날카로워졌다.",
          stats: { BS: 5, Ag: 3, Inf: 2 }
        },
        fail: {
          text: "좁은 철제 통로에서 튕겨 나온 연습탄 파편에 팔뚝을 스쳐 경상을 입었으나, 끝까지 사격 진지를 지켜 냈다.",
          wounds: -10,
          stats: { BS: 2 }
        }
      },
      {
        label: "격벽 엄폐 각도와 장전 교대 수칙을 차분히 숙달하며 방어선 후열 지원에 집중한다",
        effect: {
          text: "무리한 선봉 대결 대신 기본 방어 자세와 사선 확보 요령을 몸에 새겼다. 단단한 기본기가 생겼다.",
          stats: { WS: 3, BS: 3, WP: 2 },
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Battlefleet Gothic: Armada / Kill Team: Into the Dark"
  },
  {
    id: "ev_s27_void_03",
    title: "고대 코지테이터 서고 — 잊힌 성도와 항해 일지 해독",
    category: "삶의 초점",
    once: true,
    req: {
      minAge: 14,
      anyHabitats: ["void"],
      anyFocus: ["lore"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "dreadnought", "daemon_prince"]
    },
    reqLabel: "거주 공간: 성간 함선 · 삶의 초점: 학문과 기술 연구 · 필멸자 14세+",
    weight: 26,
    text: "선체 상부 기록 보관실 깊숙한 곳에서 수 세기 동안 봉인되어 있던 황동 코지테이터와 양피지 항해 일지 뭉치를 발견했다. 먼지 낀 수정 스크린 위로 오래전 단절된 변경 성계의 우회 워프 항로와 폐기된 궤도 기지 좌표가 깨진 이진 부호에 섞여 명멸하고 있었다. 까다로운 기계령의 경계 프로토콜을 자극하지 않으면서 암호를 풀 수 있다면, 성간 항행의 판도를 바꿀 지식을 손에 넣을 터였다.",
    choices: [
      {
        label: "[항해사·로그 트레이더 전용] 가문에 전해 내려온 고대 항법 부호와 대조해 왜곡된 성도의 안전 항로를 단숨에 판독한다",
        req: { anyTags: ["navigator", "rogue_trader", "rt_seneschal"] },
        effect: {
          text: "가문 비전의 성간 좌표 표기법으로 암호를 단숨에 풀어냈다. 잊힌 우회 항로와 고대 정박지 좌표를 온전히 손에 넣었다.",
          stats: { Int: 6, Inf: 5, WP: 3 },
          align: { dogmatic: 3 }
        }
      },
      {
        label: "[지성 판정] 기계령 진정 기도문을 읊으며 손상된 논리 회로를 우회해 고대 성도와 전술 항해록을 복원한다",
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "기계령을 완벽히 달래 수백 년 전 함대 기동 교본과 비밀 성도를 통째로 복원했다. 전장을 꿰뚫는 날카로운 전술안이 활짝 열렸다.",
          stats: { Int: 7, Inf: 5, WP: 3 },
          addTags: ["tactician_eye"]
        },
        success: {
          text: "손상된 데이터 판독 구역을 피해 핵심 항해 일지를 복구해 냈다. 함교 항로실이 크게 반길 귀중한 사료였다.",
          stats: { Int: 5, Inf: 3 }
        },
        fail: {
          text: "불안정한 코지테이터 단자에서 정전기 불꽃이 튀어 손끝을 데었다. 일부 단편 기록만 건진 채 서고를 정리했다.",
          wounds: -8,
          stats: { Int: 2 }
        },
        critFail: {
          text: "봉인된 기억 장치 안쪽에 잠복해 있던 오염된 워프 항해 부호가 시각 신경을 찔렀다. 극심한 편두통과 불길한 잔영을 피하지 못했다.",
          wounds: -12,
          corruption: 4,
          stats: { Int: 1 }
        }
      },
      {
        label: "무리한 직접 접속을 멈추고 사본 양피지만 필사해 함선 기술 사제단과 항해실에 공식 보고한다",
        effect: {
          text: "위험을 감수하지 않고 절차를 지킨 덕분에 기술 사제단의 신뢰와 소소한 학술 성과를 함께 얻었다.",
          stats: { Int: 3, WP: 2, Inf: 2 },
          align: { dogmatic: 4 }
        }
      }
    ],
    source: "Rogue Trader: Lure of the Expanse / Lexicanum: Cogitator"
  },
  {
    id: "ev_s27_void_04",
    title: "황금 옥좌 함선 성소 — 워프 도약 전야의 철야 기도",
    category: "삶의 초점",
    once: true,
    req: {
      minAge: 14,
      anyHabitats: ["void"],
      anyFocus: ["faith"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "heretic", "chaos_aligned", "dreadnought", "daemon_prince"]
    },
    reqLabel: "거주 공간: 성간 함선 · 삶의 초점: 신앙과 기도 · 비이단 필멸자 14세+",
    weight: 26,
    text: "맨드빌 포인트를 통과해 거친 워프 해류로 뛰어들기 직전, 함선 중앙 갑판의 황금 옥좌 성소에 수백 개의 밀랍 촛불이 켜졌다. 장갑판 너머에서 겔러 필드 발전기가 낮고 무거운 굉음을 끌어올리는 사이, 승무원과 사관들이 철제 제단 앞에 무릎을 꿇었다. 함선 사제가 유향 향로를 흔들며 이번 성간 도약의 무사 안녕을 빌 철야 기도 봉헌자를 찾고 있었다.",
    choices: [
      {
        label: "[의지 판정] 겔러 필드의 미세한 떨림과 선체의 기괴한 공명 속에서도 흔들리지 않고 철야 기도를 완수한다",
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "워프 진입의 섬뜩한 진동조차 그대의 기도 소리를 꺾지 못했다. 묵은 공포의 잔재가 신앙의 불꽃에 씻겨 나가며 강철 같은 신경이 자리 잡았다.",
          stats: { WP: 6, Fel: 4 },
          faith: 10,
          corruption: -6,
          align: { dogmatic: 6 },
          removeTags: ["shell_shocked"],
          addTags: ["iron_nerves"]
        },
        success: {
          text: "밤새 꺼지지 않은 촛불 앞에서 제국 교리를 낭송하며 흔들림 없는 신심을 증명했다. 워프 도약의 불안을 딛고 영혼이 한층 맑아졌다.",
          stats: { WP: 5, Fel: 2 },
          faith: 8,
          corruption: -4,
          align: { dogmatic: 5 }
        },
        fail: {
          text: "겔러 필드 가동 순간의 압박감에 호흡이 흐트러져 기도를 잠시 멈추었으나, 끝까지 제단 앞을 지켜 냈다.",
          wounds: -6,
          stats: { WP: 2 },
          faith: 3,
          align: { dogmatic: 2 }
        }
      },
      {
        label: "[교섭 판정] 불안에 떠는 하층 갑판 신참 선원들 곁에 앉아 아스트로노미칸의 은총을 차분히 들려준다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "따뜻하면서도 단단한 위로에 겁먹은 신참 선원들이 숨을 고르고 합창 기도에 동참했다. 함선 성소에 온화한 연대감이 감돌았다.",
          stats: { Fel: 5, WP: 3 },
          faith: 6,
          align: { humane: 7, dogmatic: 2 }
        },
        fail: {
          text: "경황없는 선원들의 웅성거림을 완전히 가라앉히지는 못했으나, 곁을 지켜 준 진심만은 조용히 전해졌다.",
          stats: { Fel: 2, WP: 1 },
          faith: 3,
          align: { humane: 4 }
        }
      },
      {
        label: "제단 구석에서 조용히 아퀼라 성호를 긋고 초소로 돌아가 워프 도약에 대비한다",
        effect: {
          text: "짧지만 정갈한 묵념으로 황제의 가호를 빌고 제자리를 지켰다. 차분한 신심이 마음을 붙들어 주었다.",
          stats: { WP: 3 },
          faith: 4,
          corruption: -2,
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Lexicanum: Geller Field / Dark Heresy: Blood of Martyrs"
  },
  {
    id: "ev_s27_void_05",
    title: "사관 식당의 암투 — 함내 화물 통행세와 파벌 대립",
    category: "삶의 초점",
    once: true,
    req: {
      minAge: 14,
      minSocialTier: "common",
      maxSocialTier: "elite",
      anyHabitats: ["void"],
      anyFocus: ["politics"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "saint_vessel", "daemon_prince",
        "high_lord_terra", "warmaster", "navy_admiral", "rt_lord_captain", "nav_novator",
        "paternoval_envoy", "lord_inquisitor", "sector_lord", "planetary_governor",
        "fabricator_general", "knight_high_king"
      ]
    },
    reqLabel: "거주 공간: 성간 함선 · 삶의 초점: 정치와 권력 · 일반~상류 필멸자 14세+",
    weight: 26,
    text: "상층 사관 식당의 황동 샹들리에 아래, 함내 보급 장교단과 무장 경비대 길드 대표들이 화물 갑판 통행세 배분권을 두고 날 선 신경전을 벌이고 있었다. 주요 궤도 기항지 정박을 앞두고 선창 하역 수수료와 보관료의 몫이 걸린 사안이라 양측 모두 물러설 기색이 없었다. 은밀한 속삭임이 오가는 연회석 한가운데서, 어느 쪽의 손을 들어 주거나 중재안을 낼지에 따라 함선 내부의 권력 지도가 바뀔 참이었다.",
    choices: [
      {
        label: "[교섭 판정] 양측의 체면을 세우면서 화물 통행세 잉여분을 공동 기금과 자신의 관할 몫으로 교묘히 조정한다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "양 파벌이 모두 승리했다고 믿게 만드는 절묘한 타협안을 성사시켰다. 막대한 중재 수수료로 묵은 채무마저 털어 내고 은빛 혀의 명성을 얻었다.",
          stats: { Fel: 6, Inf: 6, Int: 3 },
          align: { humane: 3 },
          removeTags: ["imperial_debt"],
          addTags: ["silver_tongue"]
        },
        success: {
          text: "양측의 이해관계를 영리하게 엮어 화물 통행세 합의서에 서명을 받아 냈다. 함선 내부 인맥과 발언권이 크게 넓어졌다.",
          stats: { Fel: 5, Inf: 4 },
          align: { humane: 2 }
        },
        fail: {
          text: "양쪽 모두에게 어중간한 제안을 내밀었다가 눈총만 사고 중재석에서 밀려났다.",
          stats: { Inf: -3, Fel: 2 }
        },
        critFail: {
          text: "보급 장교단의 회계 함정에 걸려 누락된 화물 통행세 보증 책임을 혼자 떠안고 말았다. 사관단 내 체면이 깎이고 거액의 채무가 남았다.",
          stats: { Inf: -6 },
          align: { ruthless: 2 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "[권위 판정] 보급 장부의 누락된 수수료 내역을 들이밀며 두 파벌을 압박해 통행세 감독권을 직접 장악한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "약점을 정확히 찔린 두 파벌이 고개를 숙이며 감독권을 넘겼다. 함선 화물 갑판의 자금 흐름을 손아귀에 넣었다.",
          stats: { Inf: 6, Int: 4 },
          align: { ruthless: 6 }
        },
        fail: {
          text: "두 파벌이 일시적으로 손을 잡고 역공하는 바람에 증빙 서류가 묻히고 입지가 좁아졌다.",
          stats: { Inf: -2, WP: 2 },
          align: { ruthless: 3 }
        }
      },
      {
        label: "어느 파벌에도 서명하지 않고 제국 표준 항만 규정대로만 회계 감사를 진행하라고 선을 긋는다",
        effect: {
          text: "사적 결탁을 단호히 거부하고 규정집의 조항만을 따랐다. 원한을 사지 않고 공정한 원칙주의자로 각인되었다.",
          stats: { Int: 3, WP: 3, Inf: 2 },
          align: { dogmatic: 5 }
        }
      }
    ],
    source: "Rogue Trader: Hostile Acquisitions / Imperium Maledictum Core"
  },
  {
    id: "ev_s27_void_06",
    title: "겔러 필드 경계 회랑 — 격벽 너머의 속삭임",
    category: "삶의 초점",
    once: true,
    req: {
      minAge: 14,
      anyHabitats: ["void"],
      anyFocus: ["forbidden"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "grey_knight", "living_saint", "dreadnought", "daemon_prince"]
    },
    reqLabel: "거주 공간: 성간 함선 · 삶의 초점: 금단의 지식 탐구 · 14세+",
    weight: 26,
    text: "워프 항해가 깊어지던 야간 주기, 겔러 필드 투사기 외곽을 감싸는 폐쇄 정비 회랑에서 기이한 속삭임이 흘러나왔다. 차가운 아다만티움 격벽에 서리가 기하학적 성좌 모양으로 얼어붙으며, 인간의 성대로는 낼 수 없는 메아리가 잊힌 항로와 미래의 비밀을 거래하자고 유혹하고 있었다. 불과 강철 한 겹 너머에서 이마테리움의 심연이 숨결을 불어넣는 금단의 경계선이었다.",
    choices: [
      {
        label: "[지성 판정] 워프 공명의 위험을 감수하고 격벽에 얼어붙은 서리 문양과 속삭임의 암호를 끝까지 해독한다",
        check: { stat: "Int", diff: -10 },
        critSuccess: {
          text: "이성을 붙든 채 심연의 메아리에서 잊힌 성간 좌표와 금지된 통찰만을 정밀히 건져 올렸다. 위험한 대가와 함께 비범한 지식을 얻었다.",
          stats: { Int: 8, WP: 4, Inf: 4 },
          corruption: 6,
          align: { ruthless: 5 }
        },
        success: {
          text: "귀에서 피가 흐르는 고통을 참으며 금단의 성도 단편을 머릿속에 새겼다. 영혼에 짙은 그림자가 드리웠으나 시야는 날카로워졌다.",
          stats: { Int: 6, WP: 2 },
          corruption: 8,
          align: { ruthless: 4 }
        },
        fail: {
          text: "속삭임이 머릿속을 난도질하며 코피를 쏟고 쓰러졌다. 겨우 회랑 밖으로 기어 나왔으나 짙은 워프 오염이 스며들었다.",
          wounds: -12,
          corruption: 12,
          faith: -5,
          stats: { Int: 2 }
        },
        critFail: {
          text: "격벽 너머의 무언가가 그대의 이름을 부르며 시선을 마주했다. 이성이 찢어지는 격통 끝에 지워지지 않을 워프 흉터가 영혼에 새겨졌다.",
          wounds: -18,
          corruption: 16,
          faith: -8,
          addTags: ["warp_scarred"]
        }
      },
      {
        label: "[의지 판정] 유혹의 메아리를 정면으로 거부하고 비상 봉인 밸브를 닫아 겔러 필드 경계선을 정화한다",
        req: { excludeRealms: ["heretic"] },
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "심연의 속삭임을 단호히 끊어 내고 보조 투사기 출력을 정상화했다. 묵은 워프 흉터마저 떨쳐 내며 강철 같은 신경을 세웠다.",
          stats: { WP: 6, Int: 3 },
          faith: 6,
          corruption: -4,
          align: { dogmatic: 6 },
          removeTags: ["warp_scarred"],
          addTags: ["iron_nerves"]
        },
        success: {
          text: "정신을 흔드는 메아리를 물리치고 방폭 밸브를 단단히 잠갔다. 겔러 필드 경계선이 안정되며 의지가 한층 견고해졌다.",
          stats: { WP: 5 },
          faith: 4,
          corruption: -2,
          align: { dogmatic: 5 }
        },
        fail: {
          text: "밸브를 닫는 동안 귓가를 울리는 환청에 시달려 기력을 크게 소모하고 오염의 기운을 조금 들이마셨다.",
          wounds: -10,
          corruption: 5,
          stats: { WP: 2 }
        }
      },
      {
        label: "서리 문양을 건드리지 않은 채 조용히 정비 해치를 닫고 상부 갑판으로 발길을 돌린다",
        effect: {
          text: "알지 말아야 할 것에 등을 돌리고 서둘러 경계 회랑을 벗어났다. 등줄기에 남은 한기만이 조용히 가라앉았다.",
          stats: { WP: 3, Int: 2 },
          corruption: 1
        }
      }
    ],
    source: "Lexicanum: Geller Field / Dark Heresy: Disciples of the Dark Gods"
  },

  // ===== 2. 공허 도덕 성향 딜레마 3종 (ev_s27_void_07 ~ 09) =====
  {
    id: "ev_s27_void_07",
    title: "매크로 캐논 포열 — 예속 장전반을 위한 밀반입 식수와 산소",
    category: "성향",
    alignBias: "humane",
    once: true,
    req: {
      minAge: 16,
      maxSocialTier: "elite",
      anyHabitats: ["void"],
      minAlign: { humane: 15 },
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "saint_vessel",
        "heretic", "chaos_aligned", "daemon_prince",
        "high_lord_terra", "warmaster", "navy_admiral", "rt_lord_captain", "nav_novator",
        "paternoval_envoy", "lord_inquisitor", "sector_lord", "planetary_governor",
        "fabricator_general", "knight_high_king"
      ]
    },
    reqLabel: "거주 공간: 성간 함선 · 자비 성향 15+ · 비이단 필멸자 16세+ (최고위 제외)",
    weight: 24,
    text: "연속 실사격 훈련이 이어진 현측 매크로 캐논 포열 갑판의 열기는 숨을 턱 막히게 할 만큼 지독했다. 쇠사슬 도르래를 끌어당기는 예속 장전반 인부들 상당수가 탈수와 산소 부족으로 쓰러져 가고 있었으나, 함선 보급처는 탄약 적재 일정을 이유로 추가 정화수와 산소통 배정을 거부했다. 정비 승강기 틈새로 여분의 정화수통과 산소 카트리지를 몰래 내려보낼 수 있는 짧은 야간 교대 틈이 열렸다.",
    choices: [
      {
        label: "[민첩 판정] 감시 서보스컬의 순찰 사각지대를 뚫고 정화수와 비상 산소통을 포열 장전반에 은밀히 전달한다",
        check: { stat: "Ag", diff: -5 },
        critSuccess: {
          text: "단 한 번의 발각도 없이 포열 갑판 세 구획에 정화수와 산소통을 모두 내려보냈다. 지친 장전반 인부들이 눈물 어린 침묵으로 축복을 보냈다.",
          stats: { Ag: 6, Fel: 6, WP: 4 },
          faith: 3,
          align: { humane: 10 }
        },
        success: {
          text: "정비 승강기의 사각을 뚫고 식수와 산소 카트리지를 건네는 데 성공했다. 쇠사슬 곁에 쓰러졌던 인부들이 겨우 숨을 돌렸다.",
          stats: { Ag: 4, Fel: 5, WP: 3 },
          align: { humane: 9, dogmatic: -3 }
        },
        fail: {
          text: "순찰 경비대와 마주쳐 실랑이 끝에 타박상을 입고 경고를 받았으나, 물통 일부만은 포열 아래로 내려보냈다.",
          wounds: -10,
          stats: { Inf: -3, Fel: 2 },
          align: { humane: 7, dogmatic: -2 }
        }
      },
      {
        label: "[교섭 판정] 보급 장교에게 장전반 탈진으로 포열 가동률이 떨어지면 감사 문책이 돌아온다고 설득해 추가 배급을 끌어낸다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "실리적 명분을 정확히 짚은 설득 덕분에 합법적인 추가 정화수 방출 명령이 떨어졌다. 규정과 자비를 모두 지켜 냈다.",
          stats: { Fel: 5, Int: 4, Inf: 3 },
          align: { humane: 8, dogmatic: 2 }
        },
        fail: {
          text: "보급 장교가 냉담하게 고개를 저어 정식 배급은 거절당했으나, 개인 몫의 정화수만이라도 몰래 나누어 주었다.",
          stats: { Inf: -2, Fel: 2 },
          align: { humane: 5 }
        }
      },
      {
        label: "보급처 규정을 거스르면 함선 기강이 무너진다며 추가 반입을 포기하고 교대 일지만 기록한다",
        effect: {
          text: "포열 갑판의 신음 소리를 외면하고 차가운 보급 장부에 서명했다. 규율은 지켜졌으나 무거운 씁쓸함이 남았다.",
          stats: { WP: 3, Inf: 2 },
          align: { dogmatic: 6, humane: -4 }
        }
      }
    ],
    source: "Battlefleet Gothic Rulebook / Rogue Trader: Into the Storm"
  },
  {
    id: "ev_s27_void_08",
    title: "함상 군율 집행 — 하층 갑판 작업 거부와 철혈의 규율",
    category: "성향",
    alignBias: "dogmatic",
    once: true,
    req: {
      minAge: 16,
      minSocialTier: "common",
      anyHabitats: ["void"],
      minAlign: { dogmatic: 15 },
      excludeRealms: ["heretic"],
      excludeTrees: ["rogue_trader"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "saint_vessel", "heretic", "chaos_aligned", "daemon_prince", "rt_seneschal", "rogue_trader", "rt_lord_captain"]
    },
    reqLabel: "거주 공간: 성간 함선 · 교조 성향 15+ · 일반 이상 비이단 필멸자 16세+ (로그 트레이더 제외)",
    weight: 24,
    text: "워프 도약 직후 냉각 관로 보수가 길어지자, 9번 탄약 승강기 구획의 하층 선원 수십 명이 연장 노역 중단을 요구하며 공구를 내려놓았다. 아직 무력 폭동으로 번지지는 않았으나, 함상 군율과 제국 항해법 아래 집단 작업 거부는 곧 함상 반란의 전조로 간주된다. 무장 경비대장이 군율 조항을 낭독할지, 아니면 즉각 주동자를 색출해 본보기를 세울지 결단을 구하고 있었다.",
    choices: [
      {
        label: "[권위 판정] 함상 군율의 반란 조항을 서릿발처럼 선포하고 주동자들을 구금해 즉각 승강기 가동을 재개시킨다",
        check: { stat: "Inf", diff: 0 },
        critSuccess: {
          text: "흔들림 없는 법전 낭독과 단호한 집행 앞에 구획 전체가 즉시 무릎을 꿇었다. 피 흘림 없이 함상 군율을 바로 세워 큰 신망을 얻었다.",
          stats: { Inf: 7, WP: 5 },
          faith: 6,
          align: { dogmatic: 10, humane: -3 }
        },
        success: {
          text: "주동자들을 영창으로 압송하고 남은 인원을 즉시 승강기 초소에 복귀시켰다. 공허의 함선에서 규율은 타협의 대상이 아니다.",
          stats: { Inf: 5, WP: 4 },
          faith: 4,
          align: { dogmatic: 9, humane: -4 }
        },
        fail: {
          text: "격앙된 선원 일부가 렌치를 휘두르며 저항해 몸싸움 끝에 상처를 입었으나, 결국 경비대와 함께 구획을 진압했다.",
          wounds: -10,
          stats: { Inf: -2, WP: 2 },
          align: { dogmatic: 6, humane: -2 }
        }
      },
      {
        label: "[의지 판정] 징벌 조항은 엄격히 적용하되, 황제께 바치는 봉사의 신성함을 설파해 자진 복귀를 끌어낸다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "단호한 신앙의 훈계에 고개를 숙인 선원들이 스스로 공구를 다시 들었다. 엄정한 규율 속에서도 불필요한 유혈을 막아 냈다.",
          stats: { WP: 5, Fel: 4 },
          faith: 5,
          align: { dogmatic: 7, humane: 3 }
        },
        fail: {
          text: "거친 야유 속에서 겨우 구획을 진정시키며 찰과상을 입었으나, 반란 사태로 번지는 것만은 막아 냈다.",
          wounds: -6,
          stats: { WP: 2 },
          faith: 2,
          align: { dogmatic: 4 }
        }
      },
      {
        label: "주동자 명단을 공식 기록에서 누락하는 대신 구획 보급 몫에서 은밀히 벌과금을 거두어 조용히 덮는다",
        effect: {
          text: "군법회의 회부를 피하려는 구획 대표들에게서 두둑한 묵인 대가를 받아 냈다. 승강기는 돌아갔고 개인 금고는 채워졌다.",
          stats: { Inf: 4, Int: 3 },
          align: { ruthless: 8, dogmatic: -4 }
        }
      }
    ],
    source: "Lexicanum: Imperial Navy / Rogue Trader: Battlefleet Koronus"
  },
  {
    id: "ev_s27_void_09",
    title: "격리 화물창 감압 — 열두 시간의 항해 일정과 차가운 계산",
    category: "성향",
    alignBias: "ruthless",
    once: true,
    req: {
      minAge: 16,
      minSocialTier: "common",
      maxSocialTier: "elite",
      anyHabitats: ["void"],
      minAlign: { ruthless: 15 },
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "saint_vessel", "daemon_prince",
        "high_lord_terra", "warmaster", "navy_admiral", "rt_lord_captain", "nav_novator",
        "paternoval_envoy", "lord_inquisitor", "sector_lord", "planetary_governor",
        "fabricator_general", "knight_high_king"
      ]
    },
    reqLabel: "거주 공간: 성간 함선 · 암흑 성향 15+ · 일반~상류 필멸자 16세+",
    weight: 24,
    text: "정박 시한이 촉박한 항해 도중 6번 화물창에서 정체불명의 포자성 호흡기 질환이 발생해 방폭문이 긴급 봉쇄되었다. 의무반이 방호복을 갖추고 격리 인원 서른여 명을 검역·소독하려면 최소 열두 시간 이상 항해와 하역 일정이 지연되고 막대한 지체 위약금이 부과될 상황이었다. 반면 외부 에어록 비상 감압 레버를 당겨 화물창 전체를 진공으로 배출하면, 불과 몇 분 만에 오염원을 제거하고 정시 입항 보너스까지 챙길 수 있었다.",
    choices: [
      {
        label: "[지성 판정] 사고 보고서를 '방폭 밸브 오작동에 따른 불가항력적 진공 유출'로 꾸민 뒤 화물창 감압을 집행한다",
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "열두 시간을 아끼고 막대한 정시 입항 보너스를 챙겼으며 장부 조작도 완벽했다. 그러나 선체 전역에 냉혈한이라는 악명이 은밀히 퍼졌다.",
          stats: { Int: 6, Inf: 7, WP: 3 },
          align: { ruthless: 11, humane: -6 },
          addTags: ["notorious_ruthless"]
        },
        success: {
          text: "짧은 감압 경보음 뒤 6번 화물창은 완전히 살균되었다. 일정은 단 일 분도 늦지 않았고 상부의 포상이 떨어졌다.",
          stats: { Int: 5, Inf: 6 },
          align: { ruthless: 10, humane: -6 }
        },
        fail: {
          text: "화물창은 진공 배출했으나 조작된 밸브 로그가 일부 사관의 의심을 사며 권위에 흠집이 생겼다.",
          stats: { Inf: -2, Int: 2 },
          align: { ruthless: 7, humane: -5 }
        },
        critFail: {
          text: "감압 직전 녹음된 비명이 복스 회선에 흘러나가며 조작 사실이 들통났다. 지위와 신망이 꺾이고 악명 높은 냉혈한으로 낙인찍혔다.",
          stats: { Inf: -6, Fel: -3 },
          align: { ruthless: 8, humane: -6 },
          addTags: ["notorious_ruthless"]
        }
      },
      {
        label: "[권위 판정] 화물만 진공 살균하기 전, 인부들의 작업 도구와 소지품을 회수하고 핵심 숙련공 몇 명만 선별 격리한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "쓸모 있는 숙련공과 값비싼 장비만 빼낸 뒤 화물창을 감압했다. 냉혹한 선별 끝에 손실을 최소화하고 일정을 맞췄다.",
          stats: { Inf: 5, WP: 3 },
          align: { ruthless: 6, dogmatic: 3 }
        },
        fail: {
          text: "선별 과정에서 절망한 격리 인부들과 충돌이 벌어져 부상을 입고 예정보다 시간이 지체되었다.",
          wounds: -8,
          stats: { Inf: -2 },
          align: { ruthless: 4 }
        }
      },
      {
        label: "열두 시간의 지연과 위약금을 감수하고 의무반에 정식 검역과 격리 인원 구호를 명령한다",
        effect: {
          text: "정시 입항 수당은 날아갔고 상부의 질책을 피하지 못했으나, 방폭문 너머 서른여 명은 살아서 검역을 마쳤다.",
          stats: { Fel: 5, WP: 4, Inf: -3 },
          align: { humane: 9, ruthless: -5 }
        }
      }
    ],
    source: "Rogue Trader: Core Rulebook / Imperium Maledictum Core"
  },

  // ===== 3. 공허 원로 · 선원 씨족 인연 1종 (ev_s27_void_10) =====
  {
    id: "ev_s27_void_10",
    title: "공허의 원로 — 황동 성반과 선원 씨족 장부의 승계",
    category: "노년기",
    once: true,
    req: {
      minAge: 50,
      anyHabitats: ["void"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["astartes", "custodes", "grey_knight", "dreadnought", "living_saint", "daemon_prince", "heretic", "chaos_aligned"]
    },
    reqLabel: "거주 공간: 성간 함선 · 50세+ · 비이단 필멸자",
    weight: 28,
    text: "어느덧 쉰 해를 넘겨 성간 항로의 강철 격벽 사이를 누비는 공허의 원로가 되어, 원자로의 미세한 진동과 공기 정화기의 숨결만으로도 선체의 상태를 읽어 낼 경지에 이르렀다. 오래된 우회 항로와 비상 격벽 암호가 빼곡히 적힌 황동 성반과 선원 씨족 장부를 품에 안고 있자, 이제 막 첫 워프 도약을 앞둔 젊은 성간 승무원들이 경외와 불안을 품은 눈빛으로 모여들었다. 그동안 모은 항해의 지혜를 누구에게 어떻게 남길지 결정할 시간이었다.",
    choices: [
      {
        label: "[공허의 동반자 전용] 수십 년을 함께한 함선 동반자와 나란히 서서 황동 성반과 씨족 장부를 다음 세대에게 공동 전수한다",
        req: { allTags: ["bond_void_companion"] },
        effect: {
          text: "오랜 동반자와 함께 젊은 성간 승무원들에게 황동 성반을 건넸다. 강철 선체 위에서 지켜 낸 전우애가 다음 세대의 항로로 이어졌다.",
          stats: { Fel: 6, Int: 5, WP: 5, Inf: 4 },
          faith: 4,
          align: { humane: 8 },
          addTags: ["bond_oath_fulfilled"]
        }
      },
      {
        label: "[교섭 판정] 가장 믿음직한 젊은 항해 수습생에게 황동 성반과 씨족 장부를 물려주고 평생의 공허 동반자 서약을 맺는다",
        check: { stat: "Fel", diff: 0 },
        critSuccess: {
          text: "총명한 후계자와 황동 성반의 항법 비결을 나누며 깊은 유대를 맺었다. 젊은 승무원이 씨족 장부 앞에 맹세를 올리며 공허 항해의 전통이 온전히 이어졌다.",
          stats: { Fel: 7, Int: 6, Inf: 5 },
          align: { humane: 8 },
          addTags: ["bond_void_companion"]
        },
        success: {
          text: "젊은 승무원이 두 손으로 황동 성반을 받아 들며 선원 씨족의 서약을 올렸다. 노년의 항해에 든든한 동반자가 곁에 섰다.",
          stats: { Fel: 5, Int: 4, Inf: 3 },
          align: { humane: 6 },
          addTags: ["bond_void_companion"]
        },
        fail: {
          text: "세대 차이로 오래된 격벽 은어를 이해시키는 데 애를 먹었으나, 진심 어린 격려 끝에 믿음직한 후배 동반자를 얻었다.",
          stats: { Fel: 3, WP: 2 },
          align: { humane: 4 },
          addTags: ["bond_void_companion"]
        }
      },
      {
        label: "[지성 판정] 황동 성반의 항로 기록을 함선 중앙 코지테이터에 공식 봉인해 함대 전체의 영구 자산으로 남긴다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "반평생 기록한 성도와 비상 운항 수칙이 함대 공식 기록보관소에 등재되었다. 개인의 명예를 넘어 제국 함대에 남을 유산이었다.",
          stats: { Int: 6, WP: 4, Inf: 5 },
          faith: 3,
          align: { dogmatic: 7 }
        },
        fail: {
          text: "낡은 장부 일부가 기록 서기관의 검열에서 누락되었으나, 핵심 성도 자료만큼은 공식 보관소에 안착시켰다.",
          stats: { Int: 3, Inf: 2 },
          align: { dogmatic: 4 }
        }
      },
      {
        label: "씨족 장부의 비밀 항로와 비상 화물 암호만 따로 떼어 유력 사관들에게 비싼 값에 넘기고 조용히 물러난다",
        effect: {
          text: "반평생 모은 비밀 항로 정보를 거액의 권위와 특권으로 맞바꾸었다. 젊은 세대의 감상보다 확실한 노후의 안전을 택했다.",
          stats: { Inf: 6, Int: 3 },
          align: { ruthless: 7 }
        }
      }
    ],
    source: "Rogue Trader: Into the Storm / Dark Heresy 2e: Core Rulebook (Voidborn)"
  }
];
