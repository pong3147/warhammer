// 분기 사건 — Stage 27 C-3 Pack 1: M41 초중반 시대극 (139~754.M41, 8종)
// 대균열(999.M41) 이전 시대 전용 — 프라이머리스 · 인도미투스 · 임페리움 니힐루스 · 길리먼 부활 언급 금지
export default [
  {
    id: "ev_s27_era_01",
    title: "고딕 섹터 봉쇄선 — 포트 모 조선소의 긴급 함대 징발",
    category: "시기·장소 고유",
    once: true,
    req: {
      minAge: 14,
      minYear: 139,
      maxYear: 151,
      greatRift: false,
      maxSocialTier: "elite",
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin", "ogryn",
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "fabricator_general", "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "139~151.M41 · 고딕 전쟁기 · 비야만·비크리그 필멸자",
    weight: 28,
    text: "고딕 섹터 항로에 거친 워프 폭풍과 카오스 약탈 함대의 준동이 거세지며, 배틀플리트 고딕의 모항 포트 모 궤도 조선소가 전시 비상 태세에 들어갔다. 건조 독마다 순양함 장갑판과 어뢰 탄두를 실어 나르는 수송선 행렬이 끊이지 않지만, 봉쇄 경보 탓에 물자 인도가 연달아 지연되고 있다. 항만 보급망이 마비되기 직전, 이 혼잡한 전시 징발의 한복판에서 어떤 몫을 맡을지 결정해야 한다.",
    choices: [
      {
        label: "[권위 판정] 항만 하역 일정을 직접 통제해 순양함 수리 자재와 탄두를 최우선 배치한다",
        req: { excludeRealms: ["heretic"] },
        check: { stat: "Inf", diff: -5 },
        critSuccess: {
          text: "얽힌 도크 순서를 단숨에 정리해 순양함 세 척의 수리 기한을 열흘이나 앞당겼다. 배틀플리트 고딕 보급 사령부가 그대의 이름을 전시 공적록에 올려 두었다.",
          stats: { Inf: 7, Int: 5, WP: 3 },
          addTags: ["gothic_war_vet"],
          align: { dogmatic: 6 }
        },
        success: {
          text: "단호한 명령으로 지연되던 하역 일정을 정상화해 전선으로 향할 탄두와 장갑판을 제때 실어 보냈다. 포트 모 항만 사령부가 그대의 실무 역량을 높이 기록했다.",
          stats: { Inf: 5, Int: 3 },
          addTags: ["gothic_war_vet"],
          align: { dogmatic: 4 }
        },
        fail: {
          text: "성급한 일정 변경이 상선 선주들의 반발과 하역 사고로 이어져 어깨를 다쳤다. 보급선은 가까스로 출항했으나 행정 평판에 흠집이 남았다.",
          wounds: -12,
          stats: { Inf: -2, WP: 2 }
        },
        critFail: {
          text: "오발령된 우선 선적 명령으로 귀중한 어뢰 운반선이 파손되었고, 항만 감사국이 막대한 배상 책임을 물려 거액의 채무를 떠안게 되었다.",
          wounds: -16,
          stats: { Inf: -3 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "[교섭 판정] 봉쇄선 너머에서 돌아온 상선 선장들을 설득해 예비 연료와 부품을 끌어모은다",
        req: { excludeRealms: ["heretic"] },
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "이해관계가 얽힌 자유 상선장들을 막힘없는 언변으로 설득해 예비 플라즈마 연료 전량을 공출받았다. 항구 상인단과 함대 양쪽 모두가 그대의 신의를 높이 샀다.",
          stats: { Fel: 7, Inf: 5, Int: 3 },
          addTags: ["gothic_war_vet"],
          align: { humane: 6 }
        },
        success: {
          text: "합리적인 보상 약정으로 상선장들의 협조를 얻어 내어 건조 독의 부품 품귀를 해소했다. 불필요한 마찰 없이 함대 정비에 숨통을 틔웠다.",
          stats: { Fel: 5, Int: 3 },
          addTags: ["gothic_war_vet"],
          align: { humane: 4 }
        },
        fail: {
          text: "불안에 질린 선장들과의 언쟁이 몸싸움으로 번져 타박상을 입었으나, 소량의 예비 부품만은 겨우 확보해 넘겼다.",
          wounds: -10,
          stats: { T: 2, Fel: -1 }
        }
      },
      {
        label: "[민첩 판정] 혼잡한 보급 도크에 숨어들어 제국 전함용 어뢰 유도 회로를 빼돌린다",
        req: { anyTags: ["heretic", "chaos_aligned"] },
        check: { stat: "Ag", diff: -5 },
        success: {
          text: "경비대의 시선이 쏠린 틈을 타 신형 어뢰 유도 회로 상자를 감쪽같이 가로챘다. 어둠의 공작망이 포트 모의 허점을 찌른 성과를 높이 샀다.",
          stats: { Ag: 6, Int: 4, Inf: 4 },
          corruption: 4,
          align: { ruthless: 8 }
        },
        fail: {
          text: "도크 순찰대와 마주쳐 총격 끝에 부상을 입고 빈손으로 달아났다. 현장에 남은 흔적 때문에 심문소 감시 명단에 올랐다.",
          wounds: -18,
          stats: { Ag: 2 },
          addTags: ["wanted_by_inquisition"]
        }
      },
      {
        label: "규정된 보급 대기선을 지키며 포트 모 하역 구역의 정비와 경계 임무를 묵묵히 보조한다",
        effect: {
          text: "요란한 공명 대신 맡은 구역의 정비와 경계를 성실히 지켜 냈다. 꺼지지 않는 용접 불꽃 속에서 고딕 섹터 전시 체제의 무게를 몸소 익혔다.",
          stats: { T: 3, Int: 3, WP: 2 },
          addTags: ["gothic_war_vet"]
        }
      }
    ],
    source: "Lexicanum: Port Maw / Battlefleet Gothic Rulebook (139~151.M41)"
  },
  {
    id: "ev_s27_era_02",
    title: "고딕 전쟁의 잔해 — 표류 순양함 인양과 블랙스톤 감사",
    category: "시기·장소 고유",
    once: true,
    req: {
      minAge: 14,
      minYear: 152,
      maxYear: 237,
      greatRift: false,
      maxSocialTier: "elite",
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin", "ogryn",
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "fabricator_general", "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "152~237.M41 · 고딕 전쟁 전후기 · 비야만·비크리그 필멸자",
    weight: 27,
    text: "고딕 전쟁이 막을 내린 뒤에도 세그멘툼 옵스쿠루스 변방 항로에는 당시 격침된 순양함의 거대한 선체 잔해가 떠돌고 있다. 이번에 궤도 도크로 예인된 파손 함체 내부에서 정체불명의 칠흑 금속 조각과 블랙스톤 요새의 흔적을 암시하는 훼손된 센서 기록이 발견되었다. 소문이 번지기도 전에 제국 해군과 이단심문소 감사관이 봉인 명령서를 들고 인양 갑판으로 진입하고 있다.",
    choices: [
      {
        label: "[지성 판정] 훼손된 항해 코지테이터를 정밀 판독해 블랙스톤 이상 파형을 감사단에 보고한다",
        req: { excludeRealms: ["heretic"] },
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "불안정한 기록에서 블랙스톤 요새의 잔류 에너지 파형과 워프 좌표를 깔끔히 분리해 보고했다. 심문소 감사단이 감탄하며 기밀 인가와 신임 표식을 남겼다.",
          stats: { Int: 7, Inf: 6, WP: 3 },
          addTags: ["inquisition_favor"],
          align: { dogmatic: 6 }
        },
        success: {
          text: "금지된 파편의 위험성을 정확히 추려 감사단에 제출해 즉각적인 봉쇄 조치를 이끌어 냈다. 성실한 협조 덕분에 심문소의 신임을 얻었다.",
          stats: { Int: 5, Inf: 4 },
          addTags: ["inquisition_favor"],
          align: { dogmatic: 4 }
        },
        fail: {
          text: "잔해 회로에서 튄 방전 충격에 손등을 데이며 판독에 실패했다. 감사관의 차가운 시선 속에 인양 구역에서 물러났다.",
          wounds: -10,
          stats: { WP: 2, Inf: -2 }
        },
        critFail: {
          text: "잘못 건드린 파편에서 불경한 공명이 터져 나와 내상을 입었고, 감사관은 그대가 금지된 유물을 은닉하려 했다고 의심해 수배 기록을 남겼다.",
          wounds: -16,
          corruption: 4,
          addTags: ["wanted_by_inquisition"]
        }
      },
      {
        label: "[교섭 판정] 감사관에게 합법적 인양 보고서를 제출하고 잔해 합금 처분권과 포상금을 따낸다",
        req: { excludeRealms: ["heretic"] },
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "기밀 구역은 감사단에 즉시 넘기되 일반 장갑판의 적법한 인양 권리를 설득력 있게 지켜 냈다. 실속과 명예를 함께 챙긴 거래였다.",
          stats: { Fel: 5, Inf: 5, Int: 2 },
          align: { humane: 3 }
        },
        fail: {
          text: "감사관이 모든 잔해를 무상 몰수 처리하며 항의를 일축했다. 헛수고 끝에 경비 병력의 제지로 가벼운 찰과상만 입었다.",
          wounds: -6,
          stats: { Inf: -3 }
        }
      },
      {
        label: "[의지 판정] 감사단이 격벽을 봉쇄하기 전에 칠흑 파편에 남은 워프 공명 데이터를 몰래 추출한다",
        req: { anyTags: ["heretic", "chaos_aligned"] },
        check: { stat: "WP", diff: -5 },
        success: {
          text: "머릿속을 긁는 기이한 속삭임을 의지로 눌러 가며 칠흑 파편의 암호 파형을 슬레이트에 복사했다. 고대 요새의 비밀 한 조각이 손안에 들어왔다.",
          stats: { WP: 6, Int: 5 },
          corruption: 6,
          align: { ruthless: 8 }
        },
        fail: {
          text: "파편의 역풍에 정신적 타격을 입고 후퇴하다 감사단 정찰병에게 덜미를 잡힐 뻔했다. 심문소 추적망이 그대의 행적을 쫓기 시작했다.",
          wounds: -18,
          corruption: 4,
          addTags: ["wanted_by_inquisition"]
        }
      },
      {
        label: "금지된 잔해에 손을 대지 않고 인양 구획 격벽을 즉시 폐쇄해 감사단에 넘긴다",
        effect: {
          text: "호기심을 억누르고 규정대로 격벽을 잠근 뒤 한 걸음 물러났다. 블랙스톤 요새의 이름은 제국에서 함부로 입에 올릴 물건이 아니라는 교훈을 되새겼다.",
          stats: { WP: 4, T: 2 }
        }
      }
    ],
    source: "Lexicanum: Gothic War / Blackstone Fortresses (152~237.M41)"
  },
  {
    id: "ev_s27_era_03",
    title: "콜룸누스 위어드와아아! 여파 — 꼬여 버린 성계 병참선",
    category: "시기·장소 고유",
    once: true,
    req: {
      minAge: 14,
      minYear: 260,
      maxYear: 275,
      greatRift: false,
      maxSocialTier: "elite",
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin", "ogryn",
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "fabricator_general", "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "260~275.M41 · 콜룸누스 병참 분쟁기 · 비야만·비크리그 · 충성 필멸자",
    weight: 28,
    text: "포지 월드 콜룸누스를 뒤흔든 오크 '위어드와아아!' 공방전과 그 여파로 인근 성계 병참선이 극심한 마찰에 빠졌다. 전선으로 탄약과 장갑 부품을 보내야 할 군수 장교와 파손된 용광로 설비부터 복구하려는 기계교 감독관이 보급 부두에서 출항 우선권을 두고 정면 충돌하고 있다. 오크 놉 약탈선들이 외곽 항로를 노리는 가운데, 묶여 버린 수송선단의 매듭을 풀어야 한다.",
    choices: [
      {
        label: "[지성 판정] 얽힌 군수국 전표와 기계교 물류 목록을 밤새 재분류해 동시 출항 일정을 짜낸다",
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "복잡하게 겹친 화물 적재표에서 빈 수송 갑판을 정확히 찾아내 두 기관의 물자를 한 번에 실어 보냈다. 전시 병참의 맥을 꿰뚫으며 백전노장의 전술안이 깨어났다.",
          stats: { Int: 6, Inf: 5, WP: 2 },
          addTags: ["tactician_eye"],
          align: { dogmatic: 5 }
        },
        success: {
          text: "중복된 보급 전표를 깔끔히 정리해 탄약과 용광로 부품을 순차 출항시켰다. 양측 지휘관 모두가 그대의 실무 능력을 인정했다.",
          stats: { Int: 5, Inf: 4 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "과로 속에서 전표 번호를 잘못 기입해 하역이 하루 더 지연되었고, 적재함 전도 사고에 휘말려 가벼운 부상을 입었다.",
          wounds: -10,
          stats: { Int: 2, Inf: -2 }
        }
      },
      {
        label: "[교섭 판정] 군수 장교와 기계교 감독관을 중재해 전선 탄약과 포지 부품을 균등 배분한다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "팽팽히 맞서던 두 기관 대표를 재치와 성의로 설득해 합동 호송 서약까지 이끌어 냈다. 군수국과 기계교 양측에 두터운 신뢰를 심어 두었다.",
          stats: { Fel: 7, Inf: 5, Int: 2 },
          align: { humane: 7 }
        },
        success: {
          text: "전선 장병의 생존과 포지 월드의 복구가 결국 같은 목표임을 설득해 원만한 분할 선적 합의를 끌어냈다.",
          stats: { Fel: 5, Inf: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "양쪽 모두의 불만만 산 채 중재가 결렬되었고, 거칠어진 항만 인부들의 소란을 말리다 타박상을 입었다.",
          wounds: -8,
          stats: { Fel: -1, WP: 2 }
        }
      },
      {
        label: "[권위 판정] 민간 화물 선적을 전면 보류하고 군수 탄약 수송선부터 강제 출항시킨다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "전시 우선령을 앞세워 민간과 포지 화물을 뒤로 밀어내고 탄약 수송선을 즉각 띄웠다. 냉혹한 결단 덕분에 최전선의 화력 공백을 막아 냈다.",
          stats: { Inf: 6, WP: 4 },
          align: { ruthless: 6, dogmatic: 4, humane: -4 }
        },
        fail: {
          text: "거세게 반발한 하역 감독단과 물리적 충돌이 빚어져 상처를 입었고, 출항 명령마저 지연되었다.",
          wounds: -12,
          stats: { Inf: -3 },
          align: { ruthless: 4 }
        },
        critFail: {
          text: "항의하던 수송 승무원들을 무자비하게 구금하고 출항을 밀어붙이다 큰 혼란과 부상을 불렀다. 성계 전역에 악명 높은 냉혈한이라는 오명이 퍼졌다.",
          wounds: -16,
          stats: { Inf: -4 },
          addTags: ["notorious_ruthless"],
          align: { ruthless: 7, humane: -5 }
        }
      },
      {
        label: "지휘부의 우선 순위 조율이 끝날 때까지 하역 구역 외곽을 경계하며 보급 상자를 지킨다",
        effect: {
          text: "권한 다툼에 끼어들지 않고 약탈과 파손으로부터 보급 화물을 끝까지 지켜 냈다. 혼란 속에서도 기본 임무를 지킨 든든한 실무자로 남았다.",
          stats: { T: 3, BS: 2, WP: 2 }
        }
      }
    ],
    source: "Lexicanum: Battle for Columnus / Clan Raukaan (260~264.M41)"
  },
  {
    id: "ev_s27_era_04",
    title: "말레우스의 그림자 — 봉인 전령단의 항만 마녀사냥",
    category: "시기·장소 고유",
    once: true,
    req: {
      minAge: 14,
      minYear: 305,
      maxYear: 385,
      greatRift: false,
      maxSocialTier: "elite",
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin", "ogryn",
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "fabricator_general", "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "305~385.M41 · 오르도 말레우스 색출기 · 비야만·비크리그 필멸자",
    weight: 28,
    text: "성계 곳곳에서 무등록 사이커와 악마 숭배 결사를 색출하는 오르도 말레우스의 비밀 마녀사냥이 날로 거칠어지고 있다. 검은 밀랍 인장을 단 이단심문소 전령단이 성간 환승 구역을 봉쇄한 채, 통과하는 모든 이의 신원 슬레이트와 봉인 우편물을 무작위로 검문하기 시작했다. 사소한 오해만으로도 심문실에 끌려갈 수 있는 서늘한 침묵 속에서 검문 차례가 다가온다.",
    choices: [
      {
        label: "[의지 판정] 심문소 전령관의 서늘한 시선을 정면으로 받아 내며 떳떳하게 신원 기록을 제시한다",
        req: { excludeRealms: ["heretic"] },
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "영혼을 꿰뚫는 듯한 심문관 수행원의 추궁 앞에서도 숨소리 하나 흐트러지지 않았다. 전령관이 그대의 담력을 높이 사 심문소 신임 표식을 남겼다.",
          stats: { WP: 7, Inf: 5 },
          faith: 6,
          addTags: ["inquisition_favor"],
          align: { dogmatic: 5 }
        },
        success: {
          text: "막힘없는 답변과 깔끔한 신원 대조로 검문을 무사히 통과했다. 전령관이 그대의 침착한 태도에 짧게 고개를 끄덕였다.",
          stats: { WP: 5, Inf: 3 },
          faith: 4,
          align: { dogmatic: 3 }
        },
        fail: {
          text: "예비 심문실로 불려 가 반나절 동안 가혹한 취조와 구타를 겪은 뒤에야 혐의 없음으로 풀려났다.",
          wounds: -12,
          stats: { WP: 2 }
        }
      },
      {
        label: "[지성 판정] 대기열 속에서 위조된 통행 인장을 포착해 이단심문소 전령단에 은밀히 제보한다",
        req: { excludeRealms: ["heretic"] },
        check: { stat: "Int", diff: -5 },
        success: {
          text: "미세하게 어긋난 밀랍 문양을 간파해 숨어 있던 배교 밀사를 적발하게 도왔다. 전령단이 그대의 예리한 눈썰미에 심문소 신임 인장을 남겼다.",
          stats: { Int: 5, Inf: 5 },
          addTags: ["inquisition_favor"],
          align: { dogmatic: 6, ruthless: 3 }
        },
        fail: {
          text: "지목한 인물이 고위 상단 소속 정식 특사로 밝혀지며 거친 항의와 징계성 체벌을 감수해야 했다.",
          wounds: -10,
          stats: { Inf: -2 }
        },
        critFail: {
          text: "허위 제보로 수사를 교란한 배후 공범이라는 의심을 사며 취조 중 중상을 입었고, 심문소 요시찰 수배 목록에 이름이 올라갔다.",
          wounds: -16,
          stats: { Inf: -3 },
          addTags: ["wanted_by_inquisition"]
        }
      },
      {
        label: "[민첩 판정] 감시 서보스컬의 시야가 빗겨난 틈을 타 정비 통로로 검문소를 빠져나간다",
        req: { anyTags: ["heretic", "chaos_aligned"] },
        check: { stat: "Ag", diff: -5 },
        success: {
          text: "오르도 말레우스의 감시망이 겹치는 사각지대를 소리 없이 빠져나가 금지된 암호 서신을 온전히 지켜 냈다.",
          stats: { Ag: 6, Int: 4 },
          corruption: 4,
          align: { ruthless: 7 }
        },
        fail: {
          text: "정비 통로 출구에서 무장 호위대의 산탄 사격에 부상을 입고 간신히 몸을 숨겼다. 이제 심문소의 추적이 뒤꿈치까지 따라붙었다.",
          wounds: -18,
          stats: { Ag: 2 },
          addTags: ["wanted_by_inquisition"]
        }
      },
      {
        label: "말수를 줄이고 규정대로 줄을 서서 검은 인장의 검문이 지나가기를 침묵 속에 기다린다",
        effect: {
          text: "눈에 띄지 않게 자세를 낮춘 채 긴 검문 행렬을 무사히 넘겼다. 41번째 천년기 중반의 제국에서는 침묵이 곧 생존의 지혜임을 실감했다.",
          stats: { WP: 4, Int: 2 }
        }
      }
    ],
    source: "Lexicanum: Ordo Malleus / Eisenhorn Era (240~500.M41)"
  },
  {
    id: "ev_s27_era_05",
    title: "마카리우스 성전의 그늘 — 과부하에 걸린 전시 십일조 행정국",
    category: "시기·장소 고유",
    once: true,
    req: {
      minAge: 14,
      minYear: 395,
      maxYear: 420,
      greatRift: false,
      maxSocialTier: "elite",
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin", "ogryn",
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "fabricator_general", "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "395~420.M41 · 마카리우스 성전·전후기 · 비야만·비크리그 · 충성 필멸자",
    weight: 28,
    text: "세그멘툼 파시피쿠스 끝자락에서 울려 퍼진 마카리우스 성전의 대승전보 뒤편으로, 서부 정복전과 점령지 유지를 위한 추가 전시 십일조 고지서가 성계 전역에 쏟아졌다. 산더미 같은 징수 전표를 감당하지 못한 아드미니스트라툼 서기들이 연달아 쓰러지는 가운데, 누락된 군수 화물 대장 때문에 성계 보급 전체가 감사 위기에 몰렸다. 지체되면 책임자 처벌과 가혹한 연체 벌금이 떨어질 판국이다.",
    choices: [
      {
        label: "[지성 판정] 어지럽게 쌓인 십일조 장부를 밤새 대조해 누락된 수송 전표를 정확히 복원한다",
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "수만 줄의 양피지 기록에서 이중 기재된 군수 수송선 세 척의 오차를 정확히 바로잡았다. 성계 행정국 본부가 그대의 치밀한 감사 솜씨를 특기 사항으로 등재했다.",
          stats: { Int: 7, Inf: 6, WP: 2 },
          align: { dogmatic: 5 }
        },
        success: {
          text: "밤샘 대조 끝에 누락된 보급 전표를 모두 찾아내 감사관의 인장을 받아 냈다. 성계 행정국이 그대의 빈틈없는 처리에 깊은 신뢰를 보냈다.",
          stats: { Int: 5, Inf: 4 },
          align: { dogmatic: 4 }
        },
        fail: {
          text: "지독한 수면 부족 속에 숫자를 오기하여 재감사 명령이 떨어졌고, 과로로 체력이 크게 깎였다.",
          wounds: -8,
          stats: { Int: 2, Inf: -2 }
        }
      },
      {
        label: "[교섭 판정] 성전 감사관과 협상해 영세 구역의 십일조를 분할 납부로 조정하고 파탄을 막는다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "성전의 대의와 현지 생산력 보존의 균형을 절묘하게 설파해 감사관의 양보를 이끌어 냈다. 영세 공업 지대의 파탄을 막아 내며 상인과 시민들의 깊은 신망을 얻었다.",
          stats: { Fel: 7, Inf: 5, Int: 2 },
          align: { humane: 8 }
        },
        success: {
          text: "차분한 설득으로 세 분기 분할 납부안을 승인받아 지역 공업 지대의 파탄을 막아 냈다. 주민과 상인들의 감사가 이어졌다.",
          stats: { Fel: 5, Inf: 3 },
          align: { humane: 6 }
        },
        fail: {
          text: "냉담한 감사관이 제안을 기각하며 추가 연체 수수료만 부과했다. 무리한 교섭 끝에 지친 몸으로 물러났다.",
          wounds: -6,
          stats: { Fel: 1, Inf: -2 }
        },
        critFail: {
          text: "분할 납부를 보증하며 내건 개인 담보가 부도 처리되면서, 성전 징수국에 갚아야 할 거액의 채무를 떠안고 말았다.",
          stats: { Inf: -4 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "[권위 판정] 마카리우스 대성전 참전 기장을 제시하며 불필요한 서류 검열을 단칼에 정리한다",
        req: { anyTags: ["macharian_veteran"] },
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "서부 변경 정복전에서 피로 얻은 성전 참전 기장을 내보이자, 까다롭던 감사관마저 경례를 올리며 즉석에서 통과 인장을 찍었다.",
          stats: { Inf: 7, WP: 4 },
          faith: 5,
          align: { dogmatic: 6 }
        },
        fail: {
          text: "규정은 전설적 참전용사에게도 예외가 없다며 감사관이 절차를 밀어붙였고, 무례한 항변으로 징계성 문책과 벌금만 떠안았다.",
          wounds: -4,
          stats: { Inf: -3 }
        }
      },
      {
        label: "자기 관할 분량의 인수 확인서만 규정에 맞춰 서명하고 행정국 상부의 재결을 기다린다",
        effect: {
          text: "감당할 수 없는 행정 과부하에 휘말리지 않고 정해진 서명 절차만 깔끔히 마쳤다. 거대한 제국 관료제의 파도를 조용히 비껴갔다.",
          stats: { Int: 3, WP: 3 }
        }
      }
    ],
    source: "Lexicanum: Macharian Crusade / Adeptus Administratum (395~420.M41)"
  },
  {
    id: "ev_s27_era_06",
    title: "수치의 달들 이후 — 밀봉 보관소에서 나온 미검열 항해 일지",
    category: "시기·장소 고유",
    once: true,
    req: {
      minAge: 14,
      minYear: 447,
      maxYear: 540,
      greatRift: false,
      maxSocialTier: "elite",
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin", "ogryn",
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "fabricator_general", "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "447~540.M41 · 수치의 달들 검열기 · 비야만·비크리그 · 충성 필멸자",
    weight: 28,
    text: "제1차 아마겟돈 전역과 이른바 '수치의 달들'이 지나간 뒤에도, 이단심문소가 내린 기록 말소령은 성계 깊숙한 곳까지 서늘한 그림자를 드리우고 있다. 항만 기록 보관소 정리 도중 스페이스 울프 전함과 심문소 순양함의 궤도 대치, 그리고 사라진 생존자 수송선 명단이 적힌 미검열 항해 일지가 발견되었다. 소각령을 따를 것인지, 혹은 잊힌 이름들을 지켜 낼 것인지 선택의 시간이 찾아왔다.",
    choices: [
      {
        label: "[의지 판정] 악마의 진실이 새어 나가는 편이 더 위험하다고 판단해 미검열 일지를 즉각 소각한다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "떨리는 보관소 직원의 손을 멈춰 세우고 문제의 항해 일지를 화로에 던져 재로 만들었다. 비밀 엄수를 보고받은 이단심문소가 신임 기록을 남겼다.",
          stats: { WP: 5, Inf: 5 },
          faith: 4,
          addTags: ["inquisition_favor"],
          align: { dogmatic: 7, humane: -4 }
        },
        fail: {
          text: "소각을 막으려던 베테랑 서기와 실랑이하다 화로 불티에 화상을 입었으나, 결국 문건은 모두 불태웠다.",
          wounds: -10,
          stats: { WP: 2 },
          align: { dogmatic: 4 }
        },
        critFail: {
          text: "일지를 본 말단 서기들까지 입막음 차원에서 강제 구금시키다 큰 반발과 부상을 불렀다. 그 냉혹한 처리 탓에 악명 높은 냉혈한으로 낙인찍혔다.",
          wounds: -14,
          stats: { Inf: -2 },
          addTags: ["notorious_ruthless"],
          align: { ruthless: 6, humane: -5 }
        }
      },
      {
        label: "[교섭 판정] 생존자 수송선 명단을 일반 화물 장부 틈에 은밀히 숨겨 후속 숙청 추적을 끊어 놓는다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "심문소 감사관이 지켜보는 앞에서도 태연하게 장부 표지를 바꿔치기해 생존자들의 정착지 기록을 완벽히 감췄다. 극한의 긴장을 이겨 내며 강철의 신경이 각인되었다.",
          stats: { Fel: 6, WP: 5 },
          addTags: ["iron_nerves"],
          align: { humane: 9, dogmatic: -4 }
        },
        success: {
          text: "보관소 책임자와 눈빛을 맞춰 생존자 명부를 무해한 곡물 수송 목록으로 위장했다. 잊힌 참전 용사들의 후손에게 조용한 방패가 되어 주었다.",
          stats: { Fel: 5, WP: 4 },
          align: { humane: 7, dogmatic: -3 }
        },
        fail: {
          text: "위장 작업 도중 감사관 호위병에게 발각될 뻔해 급히 달아나다 다쳤다. 명부 일부만 간신히 빼돌린 채 손을 털었다.",
          wounds: -12,
          stats: { WP: 2, Inf: -2 },
          align: { humane: 4 }
        },
        critFail: {
          text: "명부 은닉 정황이 심문소 요원에게 포착되어 거친 추격 끝에 중상을 입었고, 결국 심문소 수배 명단에 오르고 말았다.",
          wounds: -16,
          addTags: ["wanted_by_inquisition"],
          align: { humane: 5, dogmatic: -4 }
        }
      },
      {
        label: "[권위 판정] 수치의 달들을 직접 겪은 당사자의 무게로 동요하는 보관소 직원들을 차분히 진정시킨다",
        req: { anyTags: ["shame_protector", "shame_purger"] },
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "그 시대의 잿빛 기억을 직접 건너온 산증인의 차분한 지시에 겁먹었던 서기들이 일제히 안정을 되찾고 소란 없이 봉인 절차를 마쳤다.",
          stats: { Inf: 6, WP: 6 },
          faith: 4
        },
        fail: {
          text: "오래된 기억이 되살아나 목소리가 흔들리면서 보관소 직원들의 동요가 커졌고, 현장을 수습하던 중 밀려 넘어지며 상처를 입고 지휘 권위도 깎였다.",
          wounds: -6,
          stats: { Inf: -3 }
        }
      },
      {
        label: "금지된 일지를 펼쳐 보지 않은 채 보관함 자물쇠를 다시 잠그고 상부 봉인을 요청한다",
        effect: {
          text: "알지 말아야 할 진실에 눈을 감고 즉시 상부 봉인반을 호출했다. 살아남기 위해 침묵을 택한 씁쓸한 하루였다.",
          stats: { WP: 4, Int: 2 }
        }
      }
    ],
    source: "Lexicanum: Months of Shame / The Emperor's Gift (447~540.M41)"
  },
  {
    id: "ev_s27_era_07",
    title: "다모클레스 만 밀수망 — 타우 물 카스트의 선전 전단",
    category: "시기·장소 고유",
    once: true,
    req: {
      minAge: 14,
      minYear: 735,
      maxYear: 746,
      greatRift: false,
      maxSocialTier: "elite",
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin", "ogryn",
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "fabricator_general", "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "735~746.M41 · 다모클레스 만 변경기 · 비야만·비크리그 · 충성 필멸자",
    weight: 28,
    text: "울티마 세그멘툼 동부 변경 다모클레스 만 항로에서 들어온 자유 무역선의 이중 바닥에서 정교한 외계 금속판과 선전 전단이 대량으로 적발되었다. '대의' 아래 평화와 기술 교류를 속삭이는 타우 제국 물 카스트의 이단 문건이 부두 인부들 사이로 퍼져 나가기 직전이다. 총칼 대신 달콤한 선전으로 변경을 잠식하려는 외계인의 손길을 지금 끊어 내야 한다.",
    choices: [
      {
        label: "[지성 판정] 선전 전단과 암호 거래 장부를 온전히 압수해 오르도 제노스 수사관에게 인계한다",
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "외계 금속판에 숨겨진 접선 항로와 밀수 브로커 명단까지 완벽히 해독해 오르도 제노스에 바쳤다. 심문소 수사관이 이례적인 표창과 신임 표식을 내렸다.",
          stats: { Int: 7, Inf: 6 },
          faith: 6,
          addTags: ["inquisition_favor"],
          align: { dogmatic: 7 }
        },
        success: {
          text: "이단 선전물이 퍼지기 전에 증거 전량을 확보해 오르도 제노스에 보고했다. 신속하고 정밀한 대응으로 심문소의 신임을 얻었다.",
          stats: { Int: 5, Inf: 4 },
          faith: 4,
          addTags: ["inquisition_favor"],
          align: { dogmatic: 5 }
        },
        fail: {
          text: "밀수품 상자에 걸린 외계 경보 장치가 터지며 화상을 입었고, 일부 선전 전단이 어둠 속으로 흩어졌다.",
          wounds: -10,
          stats: { Int: 2, Inf: -2 }
        }
      },
      {
        label: "[백병 판정] 밀수꾼의 화물 격납고를 즉각 급습해 외계 선전물을 불태우고 브로커 일당을 제압한다",
        check: { stat: "WS", diff: -5 },
        critSuccess: {
          text: "외계 펄스 권총으로 저항하는 밀수 호위대를 번개 같은 근접전으로 제압하고 선전물을 전량 소각했다. 항만 수비대 전체가 그대의 결단력에 찬사를 보냈다.",
          stats: { WS: 7, T: 4, WP: 4 },
          faith: 6,
          align: { dogmatic: 7, ruthless: 3 }
        },
        success: {
          text: "격납고 문을 박차고 들어가 브로커 일당을 묶어 내고 타우 선전 문건을 재로 만들었다. 동부 변경의 기강을 단단히 세웠다.",
          stats: { WS: 5, T: 3 },
          faith: 5,
          align: { dogmatic: 5 }
        },
        fail: {
          text: "밀수꾼이 쏜 푸른 플라즈마 광선에 옆구리를 스쳐 큰 화상을 입었으나, 증원 경비대가 도착할 때까지 출구를 막아 냈다.",
          wounds: -18,
          stats: { WS: 2, T: 2 }
        }
      },
      {
        label: "[교섭 판정] 체포한 밀수 선장을 따로 심문해 타우 제국의 변경 무장과 교역 경로를 캐낸다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "선장의 입을 열어 다모클레스 만 너머 타우 제국의 무장 체계와 외교 수법에 관한 귀중한 첩보를 뽑아냈다. 다만 외계 세력과 얽힌 이력이 남았다.",
          stats: { Int: 5, Fel: 5 },
          addTags: ["xenos_contact"],
          align: { ruthless: 4 }
        },
        fail: {
          text: "선장이 횡설수설하다 반항하는 통에 찰과상을 입었고, 밀수범과 따로 접촉하려다 실패해 상부의 눈총을 샀다.",
          wounds: -8,
          stats: { Inf: -3 }
        },
        critFail: {
          text: "외계 밀수 선장을 몰래 심문하려던 정황이 밀고되어 심문소 요원에게 연행될 뻔했다. 부상을 입고 빠져나왔으나 심문소 수배자가 되고 말았다.",
          wounds: -14,
          stats: { Inf: -3 },
          addTags: ["wanted_by_inquisition"]
        }
      },
      {
        label: "외계 밀수품 발견 좌표를 아르비테스 항만 수비대에 즉시 신고하고 구역을 봉쇄한다",
        effect: {
          text: "달콤한 외계 선전 문건에 눈길조차 주지 않고 아르비테스 수비대에 처리를 맡겼다. 정석적인 봉쇄로 항구의 오염을 미연에 막았다.",
          stats: { WP: 3, Int: 3 },
          faith: 4,
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Lexicanum: Damocles Gulf Crusade / Water Caste (735~746.M41)"
  },
  {
    id: "ev_s27_era_08",
    title: "베헤모스의 잔향 — 마크라그 승전 종소리와 동부 변경 피난선",
    category: "시기·장소 고유",
    once: true,
    req: {
      minAge: 14,
      minYear: 745,
      maxYear: 754,
      greatRift: false,
      maxSocialTier: "elite",
      excludeWorldTags: ["feral", "krieg"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeRealms: ["heretic"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "living_saint", "saint_vessel", "assassin", "ogryn",
        "high_lord_terra", "warmaster", "sector_lord", "planetary_governor",
        "inquisitor", "lord_inquisitor", "fabricator_general", "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "745~754.M41 · 제1차 타이라니드 전쟁 직후 · 비야만·비크리그 · 충성 필멸자",
    weight: 29,
    logPremise: "마크라그 승전 직후 동부 변경의 참혹한 폐허를 탈출한 피난 수송선들이 보균 의심 속에 궤도 검역 구역으로 몰려들었다.",
    text: "울트라마 수도 마크라그에서 외계 생체 함대 베헤모스를 격퇴했다는 승전 종소리가 울려 퍼졌으나, 동부 변경의 참혹한 폐허를 탈출한 피난 수송선들이 궤도 검역 구역에 끝없이 몰려들고 있다. '워프의 그림자'와 괴수 무리를 목격하고 극심한 공황에 빠진 난민들 틈에 외계 기생체가 숨어 있을지 모른다는 공포가 항구 전체를 얼어붙게 만들었다. 밀려드는 피난선 앞에서 자비와 방역의 경계가 시험대에 올랐다.",
    choices: [
      {
        label: "[의지 판정] 검역 구역 내부로 직접 들어가 의무관과 함께 난민들을 침착히 분류하고 감염 여부를 가려낸다",
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "비명과 공황이 들끓는 검역실 한가운데서 흔들림 없이 수천 명의 난민을 안전히 분류하고 의심 보균자를 골라냈다. 절망을 딛고 생명을 살려 내며 묵은 전장의 공포까지 떨쳐 냈다.",
          stats: { WP: 7, Fel: 6 },
          faith: 7,
          removeTags: ["shell_shocked"],
          align: { humane: 9 }
        },
        success: {
          text: "울부짖는 피난민들을 다독이며 검역 절차를 마쳐 무고한 생존자들을 무사히 상륙시켰다. 동부 변경 난민들이 그대의 자비를 오래도록 기렸다.",
          stats: { WP: 5, Fel: 4 },
          faith: 4,
          align: { humane: 7 }
        },
        fail: {
          text: "공황에 빠진 인파가 검역 울타리를 밀어붙이는 혼란 속에 짓밟혀 상처를 입었으나, 끝까지 현장을 지켜 냈다.",
          wounds: -14,
          stats: { WP: 2 },
          align: { humane: 4 }
        },
        critFail: {
          text: "검역실 구석에서 외계 기생체가 튀어나와 아수라장이 벌어졌다. 목숨은 건졌으나 그날의 비명이 귓가를 떠나지 않는 포탄 충격이 남았다.",
          wounds: -20,
          stats: { WP: -2 },
          addTags: ["shell_shocked"]
        }
      },
      {
        label: "[사격 판정] 격벽을 뚫고 튀어나온 외계 생체 변이체와 폭동 주동자들을 정밀 사격으로 진압한다",
        check: { stat: "BS", diff: -5 },
        critSuccess: {
          text: "좁은 에어록 통로에서 기습해 온 외계 변이체 무리를 단 한 발의 오발도 없이 섬멸했다. 끔찍한 생체 괴수를 상대하며 백전의 생존자로 거듭났다.",
          stats: { BS: 6, WP: 4, Inf: 4 },
          faith: 5,
          addTags: ["battle_hardened"],
          align: { dogmatic: 7 }
        },
        success: {
          text: "방역선을 돌파하려던 감염체와 폭도들을 정확히 제압해 검역 구역 붕괴를 막아 냈다. 항만 수비대가 그대의 사격 솜씨에 경의를 표했다.",
          stats: { BS: 5, T: 3 },
          faith: 4,
          align: { dogmatic: 5 }
        },
        fail: {
          text: "변이체의 날카로운 발톱에 팔을 깊게 베이며 중상을 입었으나, 증원 화염대가 격벽을 봉쇄할 때까지 버텨 냈다.",
          wounds: -20,
          stats: { BS: 2, T: 2 }
        }
      },
      {
        label: "[권위 판정] 감염 의심이 제기된 피난 수송선 구획 전체를 무기한 궤도 봉쇄해 본항의 안전만 우선한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "애원하는 통신을 모두 차단하고 의심 수송선의 접안을 영구 불허했다. 본항의 안전은 지켰으나 차가운 궤도 너머에 남겨진 생명들의 무게가 남았다.",
          stats: { Inf: 6, Int: 4 },
          align: { ruthless: 8, dogmatic: 3, humane: -6 }
        },
        fail: {
          text: "봉쇄 명령에 격분한 피난선 승무원들의 저항으로 소란이 커지며 부상을 입고 지휘 체면도 깎였다.",
          wounds: -10,
          stats: { Inf: -3 },
          align: { ruthless: 5, humane: -4 }
        },
        critFail: {
          text: "보급이 끊긴 피난 수송선 구획을 끝내 열어 주지 않아 참극이 벌어졌고, 항구 전역에 악명 높은 냉혈한이라는 차가운 낙인이 찍혔다.",
          wounds: -14,
          stats: { Inf: -4 },
          addTags: ["notorious_ruthless"],
          align: { ruthless: 8, humane: -6 }
        }
      },
      {
        label: "검역 격벽 바깥 경계 초소를 지키며 마크라그 전사자들을 기리는 승전 종소리에 묵념을 올린다",
        effect: {
          text: "외계 포식자의 시대가 열렸다는 서늘한 예감 속에서도, 마크라그를 지켜 낸 영웅들의 희생을 되새기며 굳건히 초소를 지켰다.",
          stats: { WP: 4, T: 2 },
          faith: 5
        }
      }
    ],
    source: "Lexicanum: First Tyrannic War / Battle for Macragge (745~754.M41)"
  }
];
