// 분기 사건 — 직군 1:1 단독 파일: 행성 총독 · 섹터 로드 · 로그 트레이더 왕조 · 상업 길드 · 암흑가 (14단계)
export default [
  // =========================================================================
  // 1. 행성 총독 · 섹터 로드 (6건)
  // =========================================================================
  {
    id: "ev_s14_gov_tithe_audit",
    title: "행성 총독 — 아드미니스트라툼 십일조 체납 감사관의 최후통첩",
    category: "통치",
    once: true,
    req: { anyCareers: ["planetary_governor"], allTags: ["planetary_governor"], excludeHabitats: ["void"], sceneNeeds: { minUrban: "settlement", hasManufactorum: true } },
    reqLabel: "직군: 행성 총독",
    weight: 36,
    text: "궤도 셔틀에서 내린 아드미니스트라툼 수석 감사관이 중무장한 아르비테스 호위대를 대동한 채 총독궁 알현실로 들어섰다. 지난 십일조 결산에서 산업 구역 역병과 수송 지연이 겹쳐 프로메튬과 병력 할당량이 14퍼센트 미달되었다는 통보서였다. 제국법 렉스 임페리알리스 아래 행성 총독은 행성 안에서 절대 군주이지만, 십일조를 채우지 못하면 단 하룻밤 만에 반역자로 규정되어 파면·처형당한다. 감사관은 서늘한 시선으로 사흘의 유예를 선고했다.",
    choices: [
      {
        label: "[아드미니스트라툼 국장 경력 · 지성 판정] 십일조 산정 법전의 예외 조항과 전시 소모율 공제를 정교하게 인용해 추징 영장을 합법적으로 무효화한다",
        req: { anyPastCareers: ["admin_departmento_head"] },
        check: { stat: "Int", diff: 5 },
        success: {
          text: "세부 부칙 418조의 불가항력 감면 조항과 전선 우선 보급 영수증을 들이밀자 감사관이 말문을 잃었다. 행정 관료의 정점을 거친 총독 앞에서는 섣부른 감사 칼날도 통하지 않았으며, 오히려 성역 행정부가 그대의 정밀한 통치 실무를 높이 평가했다.",
          stats: { Int: 8, Inf: 10, Fel: 5 }
        },
        fail: {
          text: "법리 해석을 둘러싼 밤샘 논쟁 끝에 전면 면제는 거부되었으나, 체납 처벌을 유예하고 분할 납부로 조정하는 데에는 성공했다.",
          stats: { Inf: -3, Int: 2 }
        }
      },
      {
        label: "[권위 판정] 상층 귀족 가문들의 비상 비축고와 사설 창고를 강제 징발해 사흘 안에 부족분 전량을 궤도 수송선에 싣는다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "총독 직속 근위대가 귀족 영지 창고의 봉인을 뜯어내자 토착 가문들이 이를 갈았지만, 제국 십일조 선적은 기한 전에 105퍼센트로 완납되었다. 감사관은 만족스러운 도장을 찍고 떠났고 행성 안에서는 그대의 철권이 각인되었다.",
          stats: { Inf: 9, WP: 5, Fel: -2 },
          align: { dogmatic: 8 }
        },
        fail: {
          text: "강제 징발에 격분한 대귀족 가문이 사병대를 동원해 수송로를 방해하고 암살자까지 보냈다. 간신히 납부는 마쳤으나 부상과 정치적 균열이 남았다.",
          wounds: -14,
          stats: { Inf: -4, WP: 3 },
          align: { dogmatic: 6 }
        }
      },
      {
        label: "[교섭 판정] 감사관에게 희귀 성간 보석과 수정 장부를 은밀히 건네어 결손분을 항로 손실로 덮도록 매수한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "밀실의 촛불 아래 고급 아마섹 잔이 부딪힌 뒤, 결손 장부는 '워프 폭풍으로 인한 공해상 수송선 유실'로 매끄럽게 처리되었다. 행성의 곳간은 지켰으나 양심과 장부에는 검은 얼룩이 남았다.",
          stats: { Fel: 7, Inf: 6 },
          corruption: 5,
          faith: -4,
          align: { ruthless: 9 }
        },
        fail: {
          text: "강직한 감사관이 뇌물 시도를 즉각 기록 슬레이트에 녹취하며 아르비테스 고발을 경고했다. 거액의 추가 공탁금을 바치고서야 간신히 무마했다.",
          stats: { Inf: -8, Fel: -2 },
          corruption: 4,
          align: { ruthless: 7 }
        }
      },
      {
        label: "하층 매뉴팩토룸과 아그리 구역에 특별 전시 배급령을 내려 가혹한 증산으로 정식 기한을 맞춘다",
        effect: {
          text: "하층 시민들의 원성과 과로사가 속출했지만 제국 십일조 수송선은 정시에 궤도를 떠났다. 행성 총독의 옥좌는 애초에 자비로 유지되는 자리가 아니다.",
          stats: { Int: 3, Inf: 5, Fel: -3 },
          faith: -3,
          align: { ruthless: 7 }
        }
      }
    ],
    source: "Lexicanum: Imperial Tithe / Planetary Governor"
  },
  {
    id: "ev_s14_gov_hive_uprising",
    title: "행성 총독 — 하층 하이브 기근 폭동과 화염의 야간 통금",
    category: "통치",
    once: true,
    req: { anyCareers: ["planetary_governor"], excludeHabitats: ["void"], sceneNeeds: { minUrban: "hive" } },
    reqLabel: "직군: 행성 총독",
    weight: 35,
    text: "워프 폭풍으로 성간 곡물 수송선이 세 차례 연속 지연되자 하층 하이브의 시체 전분 배급소가 완전히 바닥났다. 굶주린 노동자 수십만 명이 중층 격벽을 부수고 세무 초소에 불을 지르며 상층 첨탑 승강기 광장으로 밀려들고 있다. 행성 방위군 사령관은 기갑 연대의 실탄 진압 승인을 재촉하고, 아뎁투스 아르비테스 치안 요새에서는 비상 계엄권을 넘기면 공동 진압에 나서겠다고 통보해 왔다.",
    choices: [
      {
        label: "[교섭 판정] 상층 첨탑 귀족 연회용 비축 곡물창을 강제 개방하고, 직접 확성망 연설로 배급 재개를 선포해 군중을 해산시킨다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "총독의 목소리가 하이브 전역의 확성기로 울려 퍼지자 화물 승강기에서 쏟아져 내린 비상 식량 앞에 폭동이 기적처럼 잦아들었다. 귀족들은 투덜거렸으나 수십억 시민의 충성과 질서를 유혈 없이 지켜 냈다.",
          stats: { Fel: 8, Inf: 7, WP: 4 },
          faith: 4,
          align: { humane: 10 }
        },
        fail: {
          text: "비축 곡물 방출을 막으려던 귀족들의 훼방으로 배급이 늦어졌고, 격앙된 폭동군 일부가 시찰 차량을 습격해 부상을 입었다.",
          wounds: -14,
          stats: { Inf: -4, Fel: 2 },
          align: { humane: 7 }
        }
      },
      {
        label: "[지성 판정] 행성 방위군 기갑대와 공병대를 투입해 하층 교차로만 정밀 봉쇄하고 배후 선동 조직을 외과적으로 격멸한다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "무차별 포격 대신 핵심 전력망과 보급 통로를 차단한 전술이 적중했다. 이틀 만에 이단 선동 세포를 생포하고 최소 피해로 생산 설비를 정상 가동시켰다.",
          stats: { Int: 7, Inf: 8, BS: 4 }
        },
        fail: {
          text: "좁은 하층 통로에서 매복과 사제 폭탄 공격이 이어지며 시가전이 길어졌고, 전선 시찰 중 파편에 상처를 입었다.",
          wounds: -18,
          stats: { Int: 3, Inf: -3 }
        }
      },
      {
        label: "아뎁투스 아르비테스에 공동 계엄 진압을 공식 요청해 제국법의 철퇴로 폭동을 단숨에 짓밟는다",
        effect: {
          text: "검은 갑주의 아르비테스 장갑차와 샷건 화망이 반나절 만에 하층 광장을 침묵시켰다. 질서는 완벽히 복구되었으나, 그 대가로 당분간 치안대의 매서운 감시 시선이 총독궁을 맴돌게 되었다.",
          stats: { Inf: 4, WP: 5, Fel: -4 },
          align: { dogmatic: 9 }
        }
      }
    ],
    source: "Dark Heresy: Book of Judgement / Lexicanum: Hive World"
  },
  {
    id: "ev_s14_gov_from_ranks",
    title: "공훈 총독의 시험대 — 토착 귀족 원로회의 오만한 텃세",
    category: "계급 대비",
    once: true,
    req: {
      anyCareers: ["planetary_governor"],
      anyPastCareers: ["militarum_general", "lord_commissar", "commissar_general", "navy_admiral", "admin_departmento_head", "rt_lord_captain", "arbites_marshal"]
    },
    reqLabel: "직군: 행성 총독 · 경력: 공훈 횡단 최고위",
    weight: 38,
    text: "전공과 행정 실적으로 봉토 칙서를 하사받아 처음 들어선 행성 원로회의장. 이천 년 넘게 첨탑을 세습해 온 일곱 토착 대귀족 가주들은 그대를 '토착 기반 없는 외지 파견 총독'이라며 노골적으로 비웃고 있다. 그들은 정유 시설 허가와 방위군 예산을 고의로 지연시키며, 칙령 하나로 수백만을 호령하던 옛 지휘관 시절과는 전혀 다른 비단과 독배의 전장으로 그대를 끌어들이려 한다.",
    choices: [
      {
        label: "[무관·사법 사령관 경력 · 권위 판정] 전선과 법정에서 단련된 위압감으로 회의장 탁자를 내리치며, 반항하는 가문의 군사 면제 특권을 즉각 박탈한다",
        req: { anyPastCareers: ["militarum_general", "lord_commissar", "commissar_general", "navy_admiral", "arbites_marshal"] },
        check: { stat: "Inf", diff: 5 },
        success: {
          text: "수많은 성계 전장과 반란 진압을 뚫고 온 눈빛 앞에 세습 귀족들의 오만한 미소가 얼어붙었다. 가장 시끄럽던 가주 둘의 사설 무장 해제를 명하자 원로회의 전체가 단숨에 고개를 숙였다.",
          stats: { Inf: 10, WP: 6, Fel: 4 }
        },
        fail: {
          text: "궁지에 몰린 귀족 가문이 사병대를 동원해 정원 회랑에서 충돌을 일으켰다. 직접 호위대와 함께 진압하며 부상을 입었으나 주도권은 놓치지 않았다.",
          wounds: -16,
          stats: { Inf: 4, WS: 3 }
        }
      },
      {
        label: "[행정·무역 왕조 경력 · 지성 판정] 원로 가문들의 수십 년 치 성간 운송 장부와 세금 누락 기록을 회의장에 펼쳐 보이며 조용히 목줄을 쥔다",
        req: { anyPastCareers: ["admin_departmento_head", "rt_lord_captain"] },
        check: { stat: "Int", diff: 5 },
        success: {
          text: "단 한 마디 고함도 없이 낭독된 밀수 계좌와 탈세 수치에 일곱 가주의 얼굴이 창백해졌다. 다음 날 아침 모든 지연 안건에 만장일치 서명이 올라왔다.",
          stats: { Int: 8, Inf: 10, Fel: 5 }
        },
        fail: {
          text: "일부 가문이 장부 조작을 주장하며 아드미니스트라툼 항소로 시간을 끌었으나, 토착 귀족들의 결속을 흔드는 데에는 성공했다.",
          stats: { Inf: -3, Fel: -2 }
        }
      },
      {
        label: "[교섭 판정] 일곱 가문 가운데 세력이 약한 둘에게 궤도 항만 독점권을 약속해 원로회의 단일 전선을 안쪽에서 갈라놓는다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "귀족들은 혈통보다 이권에 먼저 움직인다. 새로 손잡은 두 가문이 친총독 파벌을 형성하자 나머지 다섯 가문도 서둘러 화해를 청해 왔다.",
          stats: { Fel: 8, Inf: 8, Int: 4 }
        },
        fail: {
          text: "분열 공작이 사전에 새어 나가 양측 가문의 불신을 샀고, 한동안 의회 예산 승인이 미뤄지며 체면을 구겼다.",
          stats: { Inf: -4, Fel: 2 }
        }
      },
      {
        label: "화려한 귀족 연회와 말싸움을 무시하고 십일조 정박항과 행성 방위군 요새부터 직접 시찰하며 실권 장악에 집중한다",
        effect: {
          text: "실제 군사력과 물류 관문을 쥔 자가 누구인지 조용히 증명했다. 반년이 지나자 토착 귀족들도 더 이상 그대를 가벼이 보지 못했다.",
          stats: { Int: 4, WP: 5, Inf: 5 }
        }
      }
    ],
    source: "Lexicanum: Right of Conquest / Planetary Governor"
  },
  {
    id: "ev_s14_gov_lowborn_spire",
    title: "첨탑 연회장의 낡은 인식표 — 하층민 시절 옛 동료의 청원",
    category: "계급 대비",
    once: true,
    req: {
      anyCareers: ["planetary_governor", "sector_lord", "guild_magnate", "rt_lord_captain"],
      anyPastCareers: ["menial_worker", "underhive_ganger"],
      excludeHabitats: ["void"],
      sceneNeeds: { minUrban: "hive" },
      excludeWorlds: ["krieg", "voidborn"]
    },
    reqLabel: "최고위 통치·상업 계급 · 경력: 하층 노동자/갱단원 (크리그 제외)",
    weight: 36,
    text: "수정 샹들리에가 찬란히 빛나는 상층 첨탑 대연회장. 백 년 묵은 아마섹 잔을 든 귀족들이 그대의 위대한 성취를 찬양하던 찰나, 개인 경호대장이 뒷문에서 건네받은 기름때 묻은 황동 인식표 하나를 조용히 내밀었다. 수십 년 전 하층 배급줄과 녹슨 배관 통로에서 등을 맞대고 살아남았던 옛 동료의 증표였다. 구겨진 쪽지에는 내일 새벽 궤도 송유관 증설을 위해 옛 하층 거주 블록 전체가 강제 철거된다는 절박한 청원이 적혀 있었다.",
    choices: [
      {
        label: "[행성 노동자 경력 · 지성 판정] 바닥 작업반 시절 몸으로 익힌 하층 배관 구조를 떠올려, 거주 블록 대신 폐광선 우회로로 송유관을 돌리는 설계 변경을 지시한다",
        req: { anyPastCareers: ["menial_worker"] },
        check: { stat: "Int", diff: 5 },
        success: {
          text: "기계교 기술 사제들조차 감탄한 우회 배관 도면 덕분에 송유관 공사는 단 하루도 지연되지 않았고, 옛 하층 거주 블록 수만 명도 삶의 터전을 지켰다. 하층 작업장 전역에 그대의 이름이 전설처럼 퍼져 나갔다.",
          stats: { Int: 7, Fel: 6, Inf: 7 },
          faith: 4,
          align: { humane: 9 }
        },
        fail: {
          text: "우회 설계에 기계교의 추가 감리 비용이 붙어 자금을 꽤 들였으나, 끝내 옛 거주 구역의 철거만은 막아 냈다.",
          stats: { Inf: -3, Fel: 4, Int: 3 },
          align: { humane: 6 }
        }
      },
      {
        label: "[언더하이브 갱단원 경력 · 교섭 판정] 지하 세계의 옛 연줄과 밀수 창고를 동원해 거주 구역 주민들을 통째로 새 정비 돔으로 이주시키고 보복까지 차단한다",
        req: { anyPastCareers: ["underhive_ganger"] },
        check: { stat: "Fel", diff: 5 },
        success: {
          text: "상층 귀족들은 공사가 순조롭게 끝났다고 여겼지만, 하층 구역의 옛 동료들은 한 사람도 다치지 않고 더 안전한 돔으로 옮겨 갔다. 지하 세계가 그대의 의리에 깊은 경의를 표했다.",
          stats: { Fel: 7, Ag: 4, Inf: 7 },
          align: { humane: 9 }
        },
        fail: {
          text: "이주 과정에서 구역을 노리던 경쟁 갱단과 충돌이 벌어져 사설 경호대와 함께 직접 수습하느라 상처를 입었다.",
          wounds: -12,
          stats: { Fel: 4, WS: 3 },
          align: { humane: 6 }
        }
      },
      {
        label: "[권위 판정] 귀족 투자자들의 눈앞에서 철거 허가서에 직접 기각 도장을 찍고 하층 구역 정비 기금을 공식 배정한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "연회장의 웅성거림이 순식간에 가라앉았다. 과거를 부끄러워하지 않고 당당히 권력을 행사하는 지배자의 위엄 앞에 투자자들도 고개를 숙이고 수정안을 받아들였다.",
          stats: { Inf: 8, WP: 6, Fel: 5 },
          align: { humane: 9 }
        },
        fail: {
          text: "막대한 손실을 입게 된 귀족 의회의 반발이 거세어 정치적 타협안을 내놓느라 상당한 권위를 소모했다.",
          stats: { Inf: -4, WP: 4 },
          align: { humane: 6 }
        }
      },
      {
        label: "인식표를 화로에 던져 넣고 예정대로 송유관 공사를 승인한다",
        effect: {
          text: "옛 이름에 흔들리는 순간 이 첨탑의 권좌는 무너진다. 황동 조각이 붉은 숯불 속에서 천천히 검게 변해 갔고, 다음 날 새벽 하층에서 울려 퍼진 철거 경적은 이 높은 첨탑까지 들리지 않았다.",
          stats: { Inf: 6, WP: 4, Fel: -4 },
          faith: -3,
          align: { ruthless: 10 }
        }
      }
    ],
    source: "Warhammer Crime: Bloodlines / Imperium Maledictum"
  },
  {
    id: "ev_s14_gov_sector_xenos",
    title: "섹터 로드 — 변경 성계 동시 침공과 버려야 할 별의 선택",
    category: "성역 통치",
    once: true,
    req: { anyCareers: ["sector_lord"], allTags: ["sector_lord"] },
    reqLabel: "직군: 섹터 로드",
    weight: 37,
    text: "성역 사령부의 거대한 홀로리스 성도 위에서 정반대 변경 두 곳에 붉은 긴급 경보가 동시에 점등되었다. 동쪽에서는 오크 프리부타즈 해적 대함대가 세 개 성전 전선에 탄약을 대는 공업 행성을 덮쳤고, 서쪽에서는 드루카리 약탈 선단이 사백억 시민의 식량을 책임지는 아그리 월드를 향해 강하정을 쏟아 내고 있다. 성역 전투함대의 주력은 워프 조류가 닫히기 전 단 한 성계로만 도약할 수 있다. 어느 별을 구하고 어느 별을 어둠에 넘길지 섹터 로드의 서명 하나에 수백억의 생사가 갈린다.",
    choices: [
      {
        label: "[지성 판정] 해군 참모진과 밤새 워프 항로 방정식을 재계산해, 주력함대는 공업 행성으로 급파하고 쾌속 호위전대와 궤도 기뢰망으로 아그리 월드의 시간을 번다",
        check: { stat: "Int", diff: -8 },
        success: {
          text: "아슬아슬한 도약 계산이 기적을 만들었다! 주력함대가 오크 기함을 박살 낸 직후 보조 항로로 우회해 드루카리 약탈선까지 격퇴하자, 성역 전역이 그대의 전략안을 찬양했다.",
          stats: { Int: 8, Inf: 10, BS: 5 },
          addTags: ["hero_of_imperium"],
          align: { humane: 9 }
        },
        fail: {
          text: "전력 분산이 독이 되어 두 성계 모두 궤도 방어선이 뚫리는 참사를 겪었다. 가까스로 본성을 지켜 냈으나 성역 국방력이 크게 흔들렸다.",
          wounds: -14,
          stats: { Inf: -5, Int: 3 },
          align: { humane: 6 }
        }
      },
      {
        label: "[권위 판정] 인접 행성 총독들의 궤도 방어 플랫폼과 방위군 수송선을 강제 차출하고 아스타르테스 구원 서약을 발동해 양 전선을 틀어막는다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "섹터 로드의 비상 서약 요청에 인접 행성 총독들의 방위선과 우방 챕터 타격 순양함이 즉각 호응했다! 아그리 월드 궤도에서 드루카리 약탈선을 몰아내고 공업 행성까지 온전히 사수했다.",
          stats: { Inf: 10, Fel: 7, WP: 5 },
          align: { humane: 8 }
        },
        fail: {
          text: "차출에 늑장을 부린 인접 총독들 탓에 아그리 월드 남반구가 크게 약탈당했고, 성역 의회의 책임 추궁이 길어졌다.",
          stats: { Inf: -4, Fel: 3 },
          align: { humane: 5 }
        }
      },
      {
        label: "제국의 냉혹한 전략 계산에 따라 군수 공업 행성을 최우선 방어하고, 아그리 월드에는 자체 결사항전과 추후 재식민 계획만 하달한다",
        effect: {
          text: "공업 행성의 용광로는 멈추지 않았으나, 아그리 월드에서 송신된 마지막 아스트로패스 비명이 사흘 밤낮 성역 통신실을 울렸다. 성역 통치자의 어깨에는 언제나 계산된 희생의 잿더미가 쌓인다.",
          stats: { Inf: 6, WP: 6, Int: 4 },
          faith: -4,
          align: { ruthless: 8 }
        }
      }
    ],
    source: "Dark Heresy: Calixis Sector / Battlefleet Gothic"
  },
  {
    id: "ev_s14_gov_sector_inquisition",
    title: "섹터 로드 — 성역 수도 첨탑을 찾아온 로드 이단심문관",
    category: "성역 통치",
    once: true,
    req: { anyCareers: ["sector_lord"] },
    reqLabel: "직군: 섹터 로드",
    weight: 35,
    text: "사전 통보도 의전도 없이 검은 카라페이스 갑주의 특전대를 대동한 로드 이단심문관이 성역 수도궁 집무실에 들어섰다. 그 인물은 흑요석 로제트를 탁자 위에 내려놓으며, 휘하 행성 총독 셋이 외계 유물 밀수 결사에 연루되었다고 단언했다. 그러고는 섹터 로드의 재가 없이 성역 의회와 행성 총독들을 직접 체포·심문·숙청할 무제한 권한을 요구했다. 굴복하면 수십 개 행성에 대한 통치 권위가 무너지고, 맞서면 제국에서 가장 위험한 그림자 권력과 정면으로 충돌하게 된다.",
    choices: [
      {
        label: "[심문소 신임 전용 · 교섭 판정] 과거 심문소와 쌓은 신뢰를 바탕으로 공동 비밀 감찰 위원회를 꾸려, 성역 통치권을 지키면서도 배신자 총독들만 조용히 숙청한다",
        req: { anyTags: ["inquisition_favor"] },
        check: { stat: "Fel", diff: 5 },
        success: {
          text: "로드 이단심문관이 고개를 끄덕이며 로제트를 거두었다. 성역 의회의 체면과 통치 체계를 온전히 보존한 채 부패한 총독 셋만 비밀리에 교체되었으며, 심문소와의 유대는 더욱 단단해졌다.",
          stats: { Fel: 8, Inf: 10, Int: 5 },
          faith: 5
        },
        fail: {
          text: "심문관 측이 체포 집행의 주도권을 상당 부분 가져갔으나, 최소한 성역 수도궁의 면책 특권과 정면 충돌만큼은 피했다.",
          stats: { Inf: -4, WP: 2 }
        }
      },
      {
        label: "[권위 판정] 테라 원로원이 하사한 섹터 로드 통치 칙서를 맞세워, 일방적 체포를 거부하고 증거 열람과 합동 집행을 관철한다",
        check: { stat: "Inf", diff: -8 },
        success: {
          text: "성역 전체의 함대와 아르비테스, 그리고 테라 원로원의 인장이 버티는 앞에서 로드 이단심문관도 한 발 물러섰다. 공식 합동 심문을 통해 반역자를 가려내며 섹터 로드의 절대 위신을 세웠다.",
          stats: { Inf: 10, WP: 7, Fel: 4 }
        },
        fail: {
          text: "로드 이단심문관은 차갑게 웃으며 물러났지만, 그날 밤부터 성역 수도궁 곳곳에서 심문소 첩보원들의 그림자가 그대의 일거수일투족을 감시하기 시작했다.",
          stats: { Inf: -6, WP: 4 },
          addTags: ["wanted_by_inquisition"]
        }
      },
      {
        label: "[지성 판정] 성역 정보국의 독자 감찰 자료를 선제 제출해 가장 부패한 총독 한 명을 즉각 넘기고, 나머지 의회의 면책 특권을 거래한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "꼬리를 내어 주고 몸통을 지키는 치밀한 정치적 교환이었다. 로드 이단심문관은 확보한 증거에 만족하며 물러났고 그대의 정보 통제력에 깊은 인상을 받았다.",
          stats: { Int: 8, Inf: 7, Fel: 5 },
          addTags: ["inquisition_favor"]
        },
        fail: {
          text: "제출한 자료 속 사소한 회계 모순을 포착한 심문관이 오히려 성역 재무국 전체에 대한 추가 감사를 개시해 곤욕을 치렀다.",
          stats: { Inf: -4, Int: 3 }
        }
      },
      {
        label: "로드 이단심문관에게 성역 문서고와 총독 소환권을 전면 개방한다",
        effect: {
          text: "황제의 심판 앞에 세속의 권위는 고개를 숙였다. 이단심문소의 서슬 퍼런 숙청으로 성역 의회가 한동안 얼어붙고 통치 권위는 깎였으나, 적어도 그대의 충성심만큼은 심문소 기록에 의심 없이 새겨졌다.",
          stats: { WP: 4, Inf: -4 },
          faith: 6,
          addTags: ["inquisition_favor"]
        }
      }
    ],
    source: "Dark Heresy: Ascension / Lexicanum: Sector Governor"
  },

  // =========================================================================
  // 2. 로그 트레이더 왕조 (4건)
  // =========================================================================
  {
    id: "ev_s14_gov_seneschal_ledger",
    title: "로그 트레이더 세네샬 — 기함 금고의 이중 장부와 변경 밀약",
    category: "직군 고유",
    once: true,
    req: { anyCareers: ["rt_seneschal"], allTags: ["rt_seneschal"] },
    reqLabel: "직군: 로그 트레이더 세네샬",
    weight: 36,
    text: "선장이 기항지 행성 총독의 화려한 사절 연회에 참석한 사이, 로그 트레이더 왕조의 진짜 심장인 기함 회계실에는 암호화된 양피지 장부가 산더미처럼 쌓여 있다. 변경 정거장의 차티스트 곡물 대리인과 어둠의 무기 중개상이 서로 독점 보급 계약을 요구하며 그대에게 대리 협상을 청해 왔고, 바로 그날 밤 전임 병참관이 선단 수익의 3할을 빼돌린 이중 장부까지 발견되었다. 펜 끝 하나로 왕조의 금고를 배로 불릴 수도, 어두운 선내 복도에서 칼날을 맞을 수도 있는 밤이다.",
    choices: [
      {
        label: "[지성 판정] 암호화된 이중 장부를 밤새 역추적해 횡령 자금을 전액 회수하고 두 교역소 모두에 유리한 차등 관세를 관철한다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "단 한 푼의 오차도 용납하지 않은 정밀 감사가 횡령 조직의 비밀 계좌를 통째로 압수했다. 선장은 귀환 직후 그대에게 기함 재무 전권과 파격적인 배당 지분을 수여했다.",
          stats: { Int: 7, Inf: 8, Fel: 5 }
        },
        fail: {
          text: "추적을 눈치챈 횡령범의 청부 암살자가 어두운 선실 복도에서 기습했다. 호위 서비터와 함께 격퇴했으나 어깨에 깊은 상처를 입었다.",
          wounds: -16,
          stats: { Int: 3, WS: 2 }
        }
      },
      {
        label: "[교섭 판정] 선장 대리 전권으로 두 교역 대표를 비밀 만찬에 함께 불러 경쟁 입찰을 붙이고 기함 보급료를 절반으로 깎는다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "교묘한 정보 흘리기와 여유로운 미소 앞에 두 상인이 스스로 가격을 낮추며 고개를 숙였다. 세네샬의 혀는 매크로 캐논보다 강력한 무기임을 증명했다.",
          stats: { Fel: 8, Inf: 8, Int: 4 }
        },
        fail: {
          text: "자존심이 상한 무기 중개상이 협상을 깨고 변경 정거장에 악성 소문을 퍼뜨려 한동안 항만 신용도가 떨어졌다.",
          stats: { Inf: -4, Fel: 2 }
        }
      },
      {
        label: "위험한 횡령 추궁은 선장 귀환 뒤로 미루고, 정규 차티스트 상단과 안정적인 보급 계약부터 확실히 체결한다",
        effect: {
          text: "화려한 한탕은 없었으나 선단의 식량과 프로메튬 보급선을 완벽히 확보했다. 살아남는 세네샬은 언제나 안전한 퇴로부터 챙긴다.",
          stats: { Int: 4, Inf: 5, WP: 3 }
        }
      }
    ],
    source: "Rogue Trader Core Rulebook / Lexicanum: Seneschal"
  },
  {
    id: "ev_s14_gov_rt_cold_trade",
    title: "콜드 트레이드 밀수망 — 외계 유물 선적과 심문소 밀정의 거래",
    category: "무역 영장",
    once: true,
    req: { anyCareers: ["rogue_trader", "rt_lord_captain"] },
    reqLabel: "직군: 로그 트레이더 · 왕조 총수",
    weight: 34,
    text: "변경 중계 정거장의 어두운 화물창에서 밀수 조직이 아엘다리 영혼석 조각과 정체불명의 외계 광학 장치가 담긴 정지장 보관함 세 개를 기함에 실었다. 순양함 한 척을 새로 무장하고도 남을 콜드 트레이드 물건이지만, 출항 직전 잿빛 외투를 걸친 오르도 제노스 밀정이 개인 선실에 스며들어 화물 목록이 이미 이단심문관의 슬레이트에 올라 있다고 속삭였다. 황제의 무역 영장은 변경 바깥에서 막강한 특권을 주지만, 제국 영내로 외계 금제품을 들여오다 적발되면 대왕조라도 잿더미가 된다.",
    choices: [
      {
        label: "[교섭 판정] 무역 영장의 변경 탐사 조항을 앞세워 심문소 밀정을 역으로 포섭하고, 유물의 절반을 정보료로 넘긴 채 항로를 통과한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "대담한 배짱과 두둑한 쓰론 겔트 앞에 밀정이 침묵을 택했다. 남은 유물을 상류층 비밀 수집가에게 넘겨 막대한 이윤과 암시장 인맥을 동시에 거머쥐었다.",
          stats: { Fel: 8, Inf: 9, Int: 4 },
          corruption: 4,
          addTags: ["xenos_contact"],
          align: { ruthless: 9 }
        },
        fail: {
          text: "밀정은 함정을 판 이중 첩자였다! 정거장을 빠져나가던 순간 오르도 제노스 쾌속 순찰선이 경고사격을 퍼부어 선체와 명성에 치명타를 입었다.",
          wounds: -18,
          stats: { Inf: -6, Ag: 3 },
          addTags: ["wanted_by_inquisition"],
          align: { ruthless: 7 }
        }
      },
      {
        label: "[지성 판정] 화물 전체를 공식 오르도 제노스 위탁 봉인 표본으로 신고 전환하고, 배후 콜드 트레이드 밀수망 좌표까지 넘겨 심문소의 신임을 산다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "위기를 단숨에 충성의 증표로 뒤집었다! 이단심문소가 배후 밀수 조직을 일망타진한 뒤 그대의 왕조에 공식 면세 통행장과 감사의 인장을 보내왔다.",
          stats: { Int: 7, Inf: 8, WP: 5 },
          faith: 4,
          addTags: ["inquisition_favor"],
          align: { dogmatic: 8 }
        },
        fail: {
          text: "배신을 알아챈 암흑 상단이 기함 화물 갑판에 시한폭탄을 터뜨려 큰 피해를 입었으나, 심문소와의 관계는 무사히 지켜 냈다.",
          wounds: -16,
          stats: { Int: 3, WP: 3 },
          align: { dogmatic: 6 }
        }
      },
      {
        label: "외계 유물 보관함 세 개를 항성 중력권으로 즉시 투기해 흔적을 소각하고 출항한다",
        effect: {
          text: "이단심문소와 얽히면 왕조의 자유가 끝난다. 수억 쓰론 겔트의 가치가 항성의 불길 속으로 증발했지만, 기함의 장부와 무역 영장에는 단 하나의 흠집도 남지 않았다.",
          stats: { WP: 5, Ag: 4, Inf: 3 },
          faith: 3,
          align: { dogmatic: 6 }
        }
      }
    ],
    source: "Rogue Trader: Faith and Coin / Lexicanum: Cold Trade"
  },
  {
    id: "ev_s14_gov_dynasty_charter",
    title: "왕조 총수의 패권 — 신규 개척 행성 세 곳과 라이벌 함대의 포위",
    category: "왕조 패권",
    once: true,
    req: { anyCareers: ["rt_lord_captain"], allTags: ["rt_lord_captain"] },
    reqLabel: "직군: 로그 트레이더 왕조 총수",
    weight: 36,
    text: "그대의 탐사 선단이 미개척 변경 성계에서 아다만티움 광맥 행성, 온대 농업 행성, 그리고 고대 암흑기 궤도 조선소가 온전히 남은 세 행성 성단을 발견했다. 개척 강하선이 대기권으로 내려가는 바로 그 순간, 삼백 년 역사를 자랑하는 라이벌 로그 트레이더 대왕조의 순양함 일곱 척이 워프 출구에서 나타나 성단 전체의 선점권을 주장하며 포문을 열었다. 변경 성계 전역의 선장들이 신흥 왕조 총수인 그대가 무릎을 꿇을지, 포화로 별의 왕국을 쟁취할지 숨죽여 지켜보고 있다.",
    choices: [
      {
        label: "[개척 성계 영장 전용 · 권위 판정] 이미 인준된 개척 영장의 선점권을 궤도 전역에 방송하고, 변경 식민지 연합 함대를 규합해 라이벌 왕조를 외교·군사로 압도한다",
        req: { anyTags: ["rogue_warrant_charter"] },
        check: { stat: "Inf", diff: 5 },
        success: {
          text: "황제의 인장이 새겨진 기존 개척 영장과 속속 합류한 우방 식민지 호위함대 앞에 라이벌 대왕조가 끝내 포문을 닫고 물러났다! 세 행성 전체가 그대의 왕조 문장 아래 편입되었다.",
          stats: { Inf: 12, Fel: 7, Int: 5 }
        },
        fail: {
          text: "외교 공방 끝에 국지적 함대 교전이 벌어져 피해를 입었으나, 핵심 두 행성의 개척권만큼은 끝내 지켜 냈다.",
          wounds: -12,
          stats: { Inf: 5, WP: 4 }
        }
      },
      {
        label: "[사격 판정] 기함 대순양함을 선두로 적 함대의 중앙을 돌파해, 고대 조선소 궤도 방어 포대를 장악하고 일제 사격으로 라이벌을 몰아낸다",
        check: { stat: "BS", diff: -5 },
        success: {
          text: "고대 궤도 포대와 기함 랜스 포화가 적 선봉 순양함의 보이드 실드를 찢어 놓자 라이벌 함대가 서둘러 워프로 퇴각했다! 변경 우주의 새로운 패자가 탄생한 날이었다.",
          stats: { BS: 8, Inf: 10, WP: 6 },
          addTags: ["rogue_warrant_charter"]
        },
        fail: {
          text: "격렬한 함대 포격전 도중 적 현측 탄막이 함교 장갑을 강타해 중상을 입었으나, 조선소 방어선은 간신히 사수했다.",
          wounds: -22,
          stats: { BS: 3, Inf: 3 }
        }
      },
      {
        label: "[교섭 판정] 세 행성 가운데 광산 행성의 채굴 지분 3할을 양보하는 대신, 라이벌 왕조와 영구 불가침·공동 호위 조약을 체결한다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "피를 흘리는 전쟁 대신 두 대왕조의 이익을 묶어 세우는 걸출한 외교가 통했다. 고대 조선소와 농업 행성의 독점권은 물론 든든한 성간 동맹까지 확보했다.",
          stats: { Fel: 8, Inf: 8, Int: 6 },
          addTags: ["rogue_warrant_charter"]
        },
        fail: {
          text: "교활한 라이벌 가문이 까다로운 관세 조항을 끼워 넣어 기대보다 이윤이 줄었으나, 무력 충돌 없이 식민지 건설에는 착수했다.",
          stats: { Inf: -3, Fel: -2 }
        }
      },
      {
        label: "고대 궤도 조선소가 있는 핵심 행성 하나에만 전 함대를 집중 방어해 확실한 왕조 본거지를 굳힌다",
        effect: {
          text: "욕심을 줄이고 가장 값진 보석 하나를 철벽처럼 틀어쥔 결단이었다. 라이벌 함대도 난공불락의 조선소 방어선 앞에서는 발길을 돌릴 수밖에 없었다.",
          stats: { Int: 5, WP: 5, Inf: 6 },
          addTags: ["rogue_warrant_charter"]
        }
      }
    ],
    source: "Rogue Trader: Stars of Inequity / Lexicanum: Rogue Trader Dynasty"
  },
  {
    id: "ev_s14_gov_seneschal_to_lord",
    title: "무역 영장의 새 주인 — 옛 선단의 빚과 은혜를 청산하는 날",
    category: "계급 대비",
    once: true,
    req: {
      anyCareers: ["rogue_trader", "rt_lord_captain"],
      anyPastCareers: ["rt_seneschal", "imperial_navy", "guild_magnate"]
    },
    reqLabel: "로그 트레이더 · 왕조 총수 · 경력: 세네샬/제국 해군/상업 길드 거두",
    weight: 38,
    text: "한때 남의 선단 장부를 정리하고, 상부의 명령에 따라 순양함의 조타키를 잡거나 차티스트 항로 지분을 두고 아등바등하던 시절은 지나갔다. 이제 황제의 무역 영장은 그대 자신의 금고 안에 놓여 있다. 새 기함이 성역 본항에 입항하자 과거 시절의 사절들이 한꺼번에 찾아왔다. 파산 위기에 몰려 구원을 청하는 옛 은인과, 옛 직책 시절의 미수금과 이권을 내놓으라며 새 왕조의 문장에 시비를 거는 냉혹한 채권단이었다.",
    choices: [
      {
        label: "[세네샬 경력 · 교섭 판정] 옛 가문의 비밀 장부와 약점을 손바닥 보듯 꿰뚫은 감각으로, 채권단을 역압박해 채무를 탕감시키고 옛 선단의 핵심 항로권까지 흡수한다",
        req: { anyPastCareers: ["rt_seneschal"] },
        check: { stat: "Fel", diff: 5 },
        success: {
          text: "채권단이 숨겨 둔 불법 관세 누락 서류를 조용히 꺼내 보이자 소송장은 그 자리에서 찢어졌다. 옛 세네샬의 기억력이 새 왕조의 가장 날카로운 칼이 되어 돌아왔다.",
          stats: { Fel: 8, Inf: 10, Int: 6 }
        },
        fail: {
          text: "상대 변호인단의 반격으로 항만 법정 분쟁이 길어져 정박료 손실을 보았으나, 끝내 채권단의 부당 청구는 물리쳤다.",
          stats: { Inf: -3, Int: 2 }
        }
      },
      {
        label: "[제국 해군·길드 거두 경력 · 지성 판정] 옛 함대와 상단 인맥을 총동원해 파산 직전의 옛 은인을 자회사 호위 선단으로 편입시키고 성계 물류망을 단숨에 장악한다",
        req: { anyPastCareers: ["imperial_navy", "guild_magnate"] },
        check: { stat: "Int", diff: 5 },
        success: {
          text: "은혜를 갚는 동시에 숙련된 항해사와 보급 창고를 통째로 손에 넣은 묘수였다! 옛 전우와 거래처들이 신흥 왕조의 든든한 방패막이가 되어 주었다.",
          stats: { Int: 8, Inf: 10, Fel: 5 }
        },
        fail: {
          text: "경쟁 상단의 견제로 물류망 절반만 인수하는 데 그쳤으나, 옛 은인의 선단을 살려 내며 성간 신용을 굳건히 지켰다.",
          stats: { Inf: -3, Fel: 2 }
        }
      },
      {
        label: "[권위 판정] 무역 영장 소유자의 특권으로 옛 채무를 일괄 청산하는 대신, 옛 동료와 숙련 선원들을 전부 내 기함으로 영입한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "금화를 아끼지 않고 사람을 산 대가는 즉각 돌아왔다. 그대를 진심으로 따르는 베테랑 갑판장과 기관사들이 합류하며 기함의 전투력과 항해 속도가 눈에 띄게 올랐다.",
          stats: { Inf: 8, Fel: 7, Ag: 4 }
        },
        fail: {
          text: "예상보다 불어난 채무 정산 비용 탓에 왕조 금고가 잠시 휘청였으나, 충직한 옛 동료들만큼은 확실히 얻었다.",
          stats: { Inf: -3, Fel: 5 }
        }
      },
      {
        label: "냉정하게 법적 단절을 선포하고 오직 내 왕조의 새 출항에만 집중한다",
        effect: {
          text: "옛 인연과 빚은 모두 과거의 일이다. 옛 은인의 실망 어린 시선을 뒤로한 채 출항 명령을 내렸다. 차가운 우주에서 감상에 젖는 선장은 결코 오래 살아남지 못한다.",
          stats: { WP: 6, Inf: 5, Fel: -3 }
        }
      }
    ],
    source: "Rogue Trader Core Rulebook / Into the Storm"
  },

  // =========================================================================
  // 3. 시민 · 길드 · 언더하이브 계급 (4건)
  // =========================================================================
  {
    id: "ev_s14_gov_artisan_quota",
    title: "길드 장인의 결단 — 무리한 전시 군수 할당량과 과열된 용광로",
    category: "계급 대비",
    once: true,
    req: { anyCareers: ["guild_artisan"], allTags: ["guild_artisan"], excludeHabitats: ["void"], sceneNeeds: { hasManufactorum: true } },
    reqLabel: "직군: 길드 장인 · 매뉴팩토룸 감독관",
    weight: 36,
    text: "데파르트멘토 무니토룸의 진홍빛 봉인이 찍힌 긴급 증산 명령서가 감독관 책상에 떨어졌다. 출항을 앞둔 성전군 수송선을 채우기 위해 열흘 안에 라스건 동력 팩 생산량을 두 배로 끌어올리라는 명령이다. 주 프레스와 용광로의 압력 계기판은 이미 붉은 위험선을 넘나들고 있으며, 하급 반장들은 냉각 주기를 건너뛰면 프로메튬 배관이 터져 아래층 노동자 백여 명이 산 채로 불탈 것이라 경고한다. 할당량에 미달하면 서비터 전환 재판이 기다리고, 강행하면 부하들의 피로 기계를 돌리게 된다.",
    choices: [
      {
        label: "[행성 노동자 경력 · 지성 판정] 바닥 작업반 시절 몸으로 익힌 프레스 진동 감각으로, 불필요한 공회전을 줄이고 교대 간격을 재배치해 인명 피해 없이 할당량을 돌파한다",
        req: { anyPastCareers: ["menial_worker"] },
        check: { stat: "Int", diff: 5 },
        success: {
          text: "서류만 보던 감독관들은 절대 모를 기계의 숨소리를 꿰뚫은 덕분이었다! 배관 압력을 절묘하게 분산시켜 단 한 명의 사상자도 없이 열흘 만에 할당량을 초과 달성하자 길드 평의회와 노동자 모두가 경탄했다.",
          stats: { Int: 8, Fel: 7, Inf: 8, T: 3 },
          align: { humane: 8 }
        },
        fail: {
          text: "밤샘 공정 조정 도중 새어 나온 고온 증기에 팔을 데었으나, 끝내 용광로 폭발은 막아 내고 할당량도 간신히 채웠다.",
          wounds: -12,
          stats: { Int: 4, Inf: 4 },
          align: { humane: 6 }
        }
      },
      {
        label: "[교섭 판정] 기계교 현장 기술 사제와 숙련 조장들을 설득해 예비 냉각 코일을 임시 연결하고 합동 특별 증산조를 가동한다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "정성스러운 기계령 찬가와 합리적 정비 계획에 기계교 사제가 협조를 허락했다. 작업장은 안전하게 최대 출력을 유지했고 상공 길드 내 그대의 명성이 치솟았다.",
          stats: { Fel: 7, Int: 6, Inf: 7 },
          align: { humane: 7 }
        },
        fail: {
          text: "예비 코일 개조가 기계령 교리 위반 시비에 휘말려 길드 감사 벌금을 물었으나, 인명 사고만큼은 막았다.",
          stats: { Inf: -4, Fel: 3 },
          align: { humane: 5 }
        }
      },
      {
        label: "[강인 판정] 직접 방열복을 입고 과열된 용광로 밸브 앞에 서서 수동으로 압력을 조절하며 작업반과 함께 열흘 밤낮을 버틴다",
        check: { stat: "T", diff: 0 },
        success: {
          text: "감독관이 직접 불길 앞에서 밸브를 잡는 모습에 지친 노동자들이 다시 힘을 냈다! 땀과 그을음으로 범벅이 된 끝에 무사히 출하 목표를 완수했다.",
          stats: { T: 7, WP: 6, Inf: 6, Fel: 4 },
          align: { humane: 8 }
        },
        fail: {
          text: "극심한 열사병과 화상으로 작업장 바닥에 쓰러져 의무실로 실려 갔으나, 분발한 조장들이 남은 할당량을 마무리했다.",
          wounds: -18,
          stats: { T: 3, WP: 2 },
          align: { humane: 6 }
        }
      },
      {
        label: "안전 경고를 봉인하고 24시간 강행 가동을 명령해 할당량을 기한 내 완납한다",
        effect: {
          text: "제국의 전쟁 기계는 멈출 수 없다. 열흘 동안 과열 사고로 노동자 십여 명이 쓰러졌지만 데파르트멘토 무니토룸의 수송선은 단 하나의 결품도 없이 출항했다. 상급 길드는 그대의 냉혹한 실적에 승진 가산점을 적었다.",
          stats: { Inf: 7, Int: 3, Fel: -5 },
          faith: -3,
          align: { ruthless: 9 }
        }
      }
    ],
    source: "Imperium Maledictum / Warhammer Crime: Flesh and Steel"
  },
  {
    id: "ev_s14_gov_magnate_chartist",
    title: "상업 길드 거두 — 차티스트 항로 독점 입찰과 경쟁 길드의 사보타주",
    category: "직군 고유",
    once: true,
    req: { anyCareers: ["guild_magnate"], allTags: ["guild_magnate"], excludeHabitats: ["void"], sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true } },
    reqLabel: "직군: 상업 길드 거두 · 차티스트 선주",
    weight: 36,
    text: "하이브 월드 세 곳과 아그리 월드를 잇는 50년 기한의 차티스트 상선 항로 독점권 입찰이 이틀 앞으로 다가왔다. 평생의 부를 보장할 계약을 눈앞에 둔 새벽, 궤도 하역 부두의 그대 소속 화물창에서 의문의 폭발이 일어나 시연용 화물 절반이 불타고 위조된 품질 검수 도장까지 화물 서류에 끼워 넣어진 채 발견되었다. 평의회 건너편에서 경쟁 상업 길드의 수장이 능글맞게 웃고 있다. 이대로 기한을 넘기면 입찰 자격이 박탈되고 막대한 위약금을 물게 된다.",
    choices: [
      {
        label: "[길드 장인 이력 · 지성 판정] 위조 검수 도장의 미세한 각인 오차와 폭발물 신관 부품을 직접 감식해 경쟁 길드의 사보타주 물증을 법정에 제출한다",
        req: { anyTags: ["guild_artisan"] },
        check: { stat: "Int", diff: 5 },
        success: {
          text: "현장 장인 출신만이 알아볼 수 있는 주물 흔적과 신관 제조 번호가 경쟁 길드 공방과 정확히 일치했다! 평의회가 경쟁 길드의 입찰권을 즉각 몰수하고 50년 독점 항로를 그대에게 넘겼다.",
          stats: { Int: 8, Inf: 10, Fel: 6 }
        },
        fail: {
          text: "화재로 물증 일부가 녹아내려 완전한 유죄 입증은 미뤄졌으나, 최소한 입찰 실격을 막고 공동 운항 지분은 지켜 냈다.",
          stats: { Inf: -3, Int: 2 }
        }
      },
      {
        label: "[교섭 판정] 하층 자유 상선주들과 밤새 긴급 용선 계약을 맺고, 대체 화물을 채워 정시에 입찰장에 나타나 경쟁 길드의 허를 찌른다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "입찰 개시 십 분 전, 정품 인장이 찍힌 대체 화물선이 궤도 부두에 도킹하자 경쟁 길드장의 얼굴이 하얗게 질렸다! 압도적인 신뢰와 수완으로 독점 항로를 낙찰받았다.",
          stats: { Fel: 8, Inf: 10, Int: 5 }
        },
        fail: {
          text: "급하게 빌린 용선료가 천정부지로 치솟아 첫해 이윤을 거의 날렸으나, 그래도 항로 계약권 방어에는 성공했다.",
          stats: { Inf: -4, Fel: 2 }
        }
      },
      {
        label: "[권위 판정] 부두 치안대와 고용 용병을 투입해 경쟁 길드의 비밀 창고를 역기습하고 빼돌린 정품 화물과 사보타주 지령서를 압수한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "새벽 기습으로 경쟁 길드의 밀수 창고를 통째로 털어 내고 사보타주 지령서까지 확보했다! 상업계 전체가 그대의 과감한 반격에 경외를 표했다.",
          stats: { Inf: 9, WS: 4, WP: 5 }
        },
        fail: {
          text: "경쟁 길드의 무장 경비대와 부두에서 총격전이 벌어져 부상을 입었으나, 다행히 사보타주 정황 일부는 챙겨 돌아왔다.",
          wounds: -16,
          stats: { Inf: 2, T: 3 }
        }
      },
      {
        label: "정면 독점 입찰의 함정에서 한 발 물러나, 아드미니스트라툼 군수 보급 하청 노선으로 선회해 길드 자산을 온전히 보전한다",
        effect: {
          text: "눈앞의 독점권은 놓쳤지만 무리한 출혈 경쟁을 피하고 안정적인 제국 관급 화물 노선을 확보했다. 상업계에서 끝까지 살아남는 자는 손절할 때를 아는 자다.",
          stats: { Int: 5, Inf: 5, WP: 3 }
        }
      }
    ],
    source: "Lexicanum: Merchant Fleets / Chartist Captains"
  },
  {
    id: "ev_s14_gov_underhive_boss_turf",
    title: "언더하이브 두목 — 정화조 수원과 밀수 수직갱을 둘러싼 구역 전쟁",
    category: "계급 대비",
    once: true,
    req: { anyCareers: ["underhive_boss"], allTags: ["gang_leader"], excludeHabitats: ["void"], sceneNeeds: { minUrban: "hive" } },
    reqLabel: "직군: 언더하이브 갱단 두목",
    weight: 36,
    text: "녹슨 거대 돔 천장 아래, 적대 갱단 둘이 손을 잡고 그대의 조직이 장악한 핵심 거점을 향해 몰려들고 있다. 그곳은 깨끗한 식수가 쏟아지는 정화조 수원이자 중층 하이브로 직결되는 비밀 밀수 수직갱의 입구다. 스터브 기관총과 화염 방사기로 무장한 적 갱단원 예순 명이 이미 철교 건너편을 에워쌌고, 그대의 부두목들은 두목이 여전히 말단 시절의 독기와 배짱을 품고 있는지 긴장된 눈빛으로 바라보고 있다. 여기서 밀리면 조직은 일주일 안에 굶어 죽고, 버텨 내면 하층 돔 전체가 그대에게 통행세를 바친다.",
    choices: [
      {
        label: "[언더하이브 갱단원 경력 · 민첩 판정] 말단 시절 기어 다니던 폐증기 배관과 녹슨 환기구 우회로를 타고 적 연합의 탄약고 배후를 직접 기습해 불바다로 만든다",
        req: { anyPastCareers: ["underhive_ganger"] },
        check: { stat: "Ag", diff: 5 },
        success: {
          text: "밑바닥 골목을 손바닥처럼 꿰고 있는 두목 앞에서는 수적 우세도 소용없었다! 배후에서 터져 오른 연쇄 폭발에 적 연합이 산산이 무너졌고, 하층 돔 전체가 그대의 이름을 두려워하게 되었다.",
          stats: { Ag: 8, WS: 5, Inf: 9 },
          addTags: ["ganger_baron"]
        },
        fail: {
          text: "우회 배관에 설치된 화학 증기 함정에 스쳐 부상을 입었으나, 끝내 적 탄약 상자에 불을 붙여 전세를 뒤집는 데 성공했다.",
          wounds: -16,
          stats: { Ag: 4, Inf: 4 }
        }
      },
      {
        label: "[백병 판정] 정예 부하들을 이끌고 정화조 철교 한복판으로 돌격해 적대 두목 둘을 일격에 베어 구역의 공포를 각인시킨다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "피와 불꽃이 튀는 철교 위 혈투 끝에 적대 두목 둘이 차례로 쓰러졌다! 살아남은 적 갱단원들이 총을 버리고 무릎을 꿇으며 그대의 휘하로 편입되었다.",
          stats: { WS: 8, T: 5, Inf: 8 },
          addTags: ["ganger_baron"]
        },
        fail: {
          text: "난전 속에서 산탄 파편이 어깨를 뚫고 지나가 중상을 입었으나, 악바리 같은 투지로 정화조 입구만은 끝내 지켜 냈다.",
          wounds: -22,
          stats: { WS: 4, T: 3 }
        }
      },
      {
        label: "[교섭 판정] 두 적대 갱단 가운데 화력이 약한 쪽에 밀수 통행세 2할을 몰래 약속해 전장 한가운데서 배신을 유도한다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "돌격 신호가 떨어지는 순간 한쪽 갱단이 동맹의 등 뒤에 총구를 돌렸다! 거의 피를 흘리지 않고 수원과 밀수 수직갱의 영구 지배권을 굳혔다.",
          stats: { Fel: 8, Int: 5, Inf: 8 }
        },
        fail: {
          text: "밀사가 적에게 붙잡혀 이간질이 들통나는 바람에 양측의 집중 포화를 맞고 치열한 방어전을 치렀다.",
          wounds: -16,
          stats: { Fel: 2, WP: 3 }
        }
      },
      {
        label: "정화조 외곽 통로에 독가스 연막과 폐철근 바리케이드를 치고 소모전으로 버텨 적이 스스로 철수하게 만든다",
        effect: {
          text: "사흘 밤낮 이어진 진흙탕 대치 끝에 탄약과 식수가 먼저 바닥난 적 연합이 자멸하며 물러났다. 수원은 지켜 냈고 부하들의 신뢰도 탄탄해졌다.",
          stats: { T: 4, Int: 4, Inf: 5 }
        }
      }
    ],
    source: "Necromunda: Underhive / House of Chains"
  },
  {
    id: "ev_s14_gov_crime_lord_spire",
    title: "하이브 암흑가 거두 — 상층 첨탑 부패 귀족의 밀거래와 아르비테스 기습",
    category: "지하 세계",
    once: true,
    req: { anyCareers: ["hive_crime_lord"], allTags: ["crime_lord"], excludeHabitats: ["void"], sceneNeeds: { minUrban: "hive" } },
    reqLabel: "직군: 하이브 암흑가 거두",
    weight: 36,
    alignBias: "ruthless",
    text: "스모그 구름 위 상층 첨탑의 야심 찬 귀족 후계자가 비밀 거래를 제의해 왔다. 가문 전용 우주항을 통해 불법 리주버냇 혈청과 콜드 트레이드 밀수품을 세탁해 주는 대가로, 자신의 정적을 조용히 제거해 달라는 조건이었다. 그러나 자정 무렵 지하 금고에서 화물을 확인하던 순간, 망보기의 통신기에서 다급한 경고가 터져 나왔다. 아뎁투스 아르비테스 장갑차 세 대가 상부 승강기 통로를 완전히 봉쇄했다는 것이다. 내부 배신자의 밀고인지, 빚을 지우려는 귀족의 함정인지 따질 시간조차 몇 분 남지 않았다.",
    choices: [
      {
        label: "[언더하이브 두목 이력 · 민첩 판정] 하층 시절부터 장악해 둔 지하 폐수 터널과 가짜 미끼 수송대를 동시에 가동해 아르비테스 포위망을 비웃듯 빠져나가고 배신자까지 색출한다",
        req: { anyTags: ["gang_leader", "ganger_baron"] },
        check: { stat: "Ag", diff: 5 },
        success: {
          text: "치안대가 빈 미끼 차량을 에워싸는 사이, 그대는 금고의 현금과 밀수품을 모두 챙겨 지하 수로로 유유히 빠져나왔다. 귀환 즉시 밀고자까지 처단하자 하이브 암흑가 전체가 그대의 신출귀몰함에 전율했다.",
          stats: { Ag: 8, Inf: 10, Int: 5 },
          align: { ruthless: 7 }
        },
        fail: {
          text: "폐수 터널 출구에서 매복한 치안대 척후와 부딪혀 쇼크 마울 파편에 부상을 입었으나, 핵심 밀수 화물만큼은 끝내 지켜 냈다.",
          wounds: -16,
          stats: { Ag: 4, Inf: 4 },
          align: { ruthless: 5 }
        }
      },
      {
        label: "[교섭 판정] 귀족 가문의 횡령과 이단 거래 녹취록을 즉석에서 들이대며, 귀족 본인이 사병대를 동원해 아르비테스의 시선을 돌리게 만든다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "자신의 목줄이 쥐여 있음을 깨달은 귀족이 얼굴을 일그러뜨리며 사병대 출동과 외교 면책 통로 개방을 지시했다. 치안대의 검문을 유유히 돌파하고 귀족 가문을 영구적 꼭두각시로 만들었다.",
          stats: { Fel: 8, Inf: 10, Int: 6 },
          corruption: 3,
          align: { ruthless: 9 }
        },
        fail: {
          text: "공황에 빠진 귀족이 호신용 피스톨을 난사하며 금고 안이 아수라장이 되었고, 혼전 속에 부상을 입고 간신히 탈출했다.",
          wounds: -18,
          stats: { Inf: -4, Fel: 2 },
          corruption: 3,
          align: { ruthless: 7 }
        }
      },
      {
        label: "[사격 판정] 중화기 경호대와 함께 환기구 격벽을 폭파하고 연막탄과 집중 사격으로 포위망의 약한 한 점을 뚫어 탈출한다",
        check: { stat: "BS", diff: -5 },
        success: {
          text: "플라즈마 탄과 연막이 지하 회랑을 뒤덮는 사이 완벽한 엄호 사격으로 치안대 봉쇄선을 찢고 빠져나왔다! 암흑가 거두를 건드리면 어떤 대가를 치르는지 똑똑히 보여 주었다.",
          stats: { BS: 7, WS: 5, Inf: 7 },
          align: { ruthless: 6 }
        },
        fail: {
          text: "아르비테스 진압대의 익스큐셔너 탄환을 장전한 컴뱃 샷건 화망에 중상을 입고 경호대의 부축을 받으며 겨우 지하 은신처로 퇴각했다.",
          wounds: -24,
          stats: { T: 4, BS: 3 },
          align: { ruthless: 4 }
        }
      },
      {
        label: "귀족과의 밀수 화물을 미끼로 금고에 남겨 두고, 비상 탈출용 화물 승강기로 핵심 현금과 장부만 챙겨 조용히 철수한다",
        effect: {
          text: "물건은 잃었지만 신디케이트의 조직망과 장부는 온전히 살렸다. 다음 날 첨탑 복스 방송망에는 이름 없는 귀족 후계자의 체포 소식만 조용히 흘러나왔다.",
          stats: { Int: 5, Ag: 4, Inf: 4 },
          align: { ruthless: 8 }
        }
      }
    ],
    source: "Warhammer Crime: Grim Repast / Imperium Maledictum"
  }
];
