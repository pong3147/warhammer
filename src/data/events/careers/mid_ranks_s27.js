// 분기 사건 — Stage 27 C-2 Pack 1: 중견 직군 10종 심화 및 배신자 장수기 보강 (16건)
export default [
  {
    id: "ev_s27_mid_01",
    title: "개척 선단 차터 정산 분쟁 — 기함 금고의 이중 채권",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["rt_seneschal"]
    },
    reqLabel: "직군: 로그 트레이더 세네샬",
    weight: 34,
    text: "변경 궤도 교역 정거장에 기함이 계류하자마자, 호송 차티스트 상단 대리인이 붉은 밀랍이 찍힌 정산 청구서를 들이밀었다. 지난 3년간 선단이 운반한 광물 화물의 관세와 보급 대금이 복리로 불어났다며 기함 화물창의 지분 3할을 압류하겠다고 으름장을 놓는다. 선장은 변경 식민지 개척 협상으로 함교를 비운 상태이고, 금고 출납 원장에는 전임 서기가 남긴 수상한 위임 도장이 겹쳐 찍혀 있다. 세네샬의 결단 하나로 왕조의 신용이 무너지거나 오히려 거대한 배상금을 챙길 수 있는 기로다.",
    choices: [
      {
        label: "[지성 판정] 기함 재무실의 복식 장부와 화물 계량표를 밤새 대조해 대리인의 위장 채권을 낱낱이 파헤친다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "이중 계상된 연료비와 조작된 관세율을 정밀하게 적발해 냈다. 대리인은 고개를 숙이며 위약금을 배상했고, 선단 금고의 신뢰가 크게 높아졌다.",
          stats: { Int: 7, Inf: 7, Fel: 4 },
          align: { dogmatic: 4, humane: 2 }
        },
        fail: {
          text: "암호화된 옛 송장 몇 건을 해독하지 못해 불리한 조정안에 서명해야 했다. 기함 금고의 여력이 줄어들며 자존심에 생채기가 났다.",
          stats: { Int: 3, Inf: -4 },
          align: { dogmatic: 2 }
        }
      },
      {
        label: "[교섭 판정] 양측 상단 대표를 기함 귀빈실에 불러 변경 희귀 광물 우선 거래권을 미끼로 채무를 반감시킨다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "유연한 화술과 미래 항로 지분 제안에 상단 대표들이 미소를 띠며 청구액을 절반 이하로 낮추었다. 세네샬의 외교 수완이 선단을 위기에서 건졌다.",
          stats: { Fel: 7, Inf: 6, Int: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "노련한 차티스트 대리인이 조건을 역으로 비틀어 추가 수수료를 물렸고, 정거장 상인들 사이에 왕조의 자금난 소문이 퍼졌다.",
          stats: { Fel: 2, Inf: -4 },
          align: { humane: 2 }
        }
      },
      {
        label: "[공허 동반자 전용 · 권위 판정] 신뢰하는 선단 동반자의 증언과 부두 인맥으로 대리인의 밀수 약점을 역추궁한다",
        req: { allTags: ["bond_void_companion"] },
        check: { stat: "Inf", diff: 5 },
        success: {
          text: "동반자가 확보해 둔 비공개 하역 기록이 탁자 위에 놓이자 대리인의 얼굴이 하얗게 질렸다. 채권 청구는 즉시 철회되었고 왕조의 위엄이 우뚝 섰다.",
          stats: { Inf: 8, Fel: 5, Int: 4 },
          align: { ruthless: 5, humane: 3 }
        },
        fail: {
          text: "대리인이 연루된 서류를 먼저 소각해 완전한 압박은 실패했으나, 동반자의 증언 덕분에 불공정 압류만큼은 막아 냈다.",
          stats: { Inf: -3, Fel: 1 }
        }
      },
      {
        label: "기함 비상 준비금으로 논란이 된 차액을 우선 정산하고 무역 영장의 대외 신용을 지킨다",
        effect: {
          text: "당장의 출혈을 감수하고 깔끔히 대금을 치러 분쟁을 종결했다. 화려한 역전극은 없었으나 정거장 항만 조합의 신뢰와 출항 일정은 온전히 보전했다.",
          stats: { Int: 3, Inf: 2, WP: 2 },
          align: { dogmatic: 2 }
        }
      }
    ],
    source: "Rogue Trader Core Rulebook / Lexicanum: Seneschal"
  },
  {
    id: "ev_s27_mid_02",
    title: "외계 교역 인가 감사 — 검역 계류장의 날카로운 시선",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["rt_seneschal"]
    },
    reqLabel: "직군: 로그 트레이더 세네샬",
    weight: 34,
    text: "제국 경계 궤도 검역 계류장에 기함이 정박하자, 오르도 제노스 감찰관과 항만 감사 서기관들이 무장 경비대를 대동하고 화물창 봉인 해제를 요구했다. 변경 성계에서 들여온 아엘다리 수정 세공품과 미확인 외계 항성도 궤짝이 무역 영장의 합법적 교역 범위를 벗어났다는 익명 밀고가 접수된 것이다. 무역 영장 원본은 기함 성유물 금고에 안치되어 있으며, 감찰관의 서늘한 시선은 세네샬인 그대의 입술과 장부 끝을 번갈아 겨눈다.",
    choices: [
      {
        label: "[지성 판정] 고대 하이 고딕 무역 영장의 변경 교역 특례 조항을 조목조목 인용해 감찰단의 월권을 논파한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "수천 년 된 영장의 예외 조항과 판례를 정확히 짚어 내자 감사 서기관들이 말문을 잃었다. 감찰관 역시 절차적 정당성을 인정하며 봉인을 해제했다.",
          stats: { Int: 7, Inf: 7, WP: 4 },
          align: { dogmatic: 5 }
        },
        fail: {
          text: "특례 해석을 두고 공방이 길어지며 화물 일부가 검역 압수되었고, 선단의 출항 허가가 며칠간 묶여 손해를 보았다.",
          stats: { Int: 3, Inf: -4 },
          align: { dogmatic: 2 }
        }
      },
      {
        label: "[교섭 판정] 감찰관 일행을 기함 귀빈실로 모셔 외계 항성도 사본을 헌납하는 조건으로 신속한 통관을 타협한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "귀중한 변경 항성도 사본을 은밀히 건네자 감찰관의 굳은 표정이 누그러졌다. 화물은 무사히 통관되었고 이단심문소와의 귀중한 연줄까지 얻었다.",
          stats: { Fel: 7, Inf: 6 },
          addTags: ["inquisition_favor"],
          align: { ruthless: 4, humane: 2 }
        },
        fail: {
          text: "타협 제안이 뇌물 시도로 오해받아 감찰관의 냉혹한 경고를 들었고, 정밀 수색 끝에 벌금을 물어야 했다.",
          stats: { Fel: 2, Inf: -5 },
          corruption: 2,
          align: { ruthless: 3 }
        }
      },
      {
        label: "[외계인 접촉 이력 · 권위 판정] 변경에서 익힌 외계 항로 첩보를 공식 공여하며 당당히 무역 영장의 권위를 행사한다",
        req: { allTags: ["xenos_contact"] },
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "오르도 제노스가 오랫동안 추적하던 변경 해적 소굴의 좌표를 제시하자 분위기가 단숨에 반전되었다. 감찰관은 정중한 경례와 함께 통관 인장을 찍었다.",
          stats: { Inf: 8, Int: 5, WP: 4 },
          addTags: ["inquisition_favor"],
          align: { dogmatic: 4, ruthless: 3 }
        },
        fail: {
          text: "첩보의 출처를 두고 심문이 길어지며 곤욕을 치렀으나, 결국 왕조의 법적 면책 특권을 지켜 내는 데는 성공했다.",
          stats: { Inf: -3, WP: 2 }
        }
      },
      {
        label: "의혹 소지가 있는 외계 유물 상자만 자진 인계하고 왕조의 합법 화물과 항로를 안전히 보전한다",
        effect: {
          text: "미련 없이 문제의 궤짝을 검역 당국에 넘기자 감사단은 더 이상 선체를 건드리지 않았다. 이윤은 줄었지만 심문소의 의심을 깔끔히 끊어 냈다.",
          stats: { WP: 3, Int: 2, Inf: 2 },
          faith: 2,
          align: { dogmatic: 4 }
        }
      }
    ],
    source: "Rogue Trader: Hostile Acquisitions / Lexicanum: Warrant of Trade"
  },
  {
    id: "ev_s27_mid_03",
    title: "하층 갑판의 봉쇄 경보 — 장기 항해 선원 반란 중재",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["rt_seneschal"]
    },
    reqLabel: "직군: 로그 트레이더 세네샬",
    weight: 34,
    text: "반년에 걸친 변경 워프 항해 끝에 기함 하층 포갑판과 기관 보조 구역에서 선원 조합원 수백 명이 공구와 낡은 스터브 권총을 들고 바리케이드를 세웠다. 잇따른 항해 수당 체불과 식수 정화조 고장이 겹치며 쌓인 분노가 폭발한 것이다. 무장 경비대장은 즉시 방폭 격벽을 닫고 수면 가스와 산탄으로 진압하겠다고 보고하지만, 숙련 선원들을 대거 잃으면 당장 다음 워프 도약조차 불가능해진다. 선단의 살림을 맡은 세네샬이 직접 갑판의 운명을 결정해야 한다.",
    choices: [
      {
        label: "[교섭 판정] 홀로 바리케이드 앞으로 나가 선원 조합장들과 배당 협약을 맺는다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "비무장으로 다가선 세네샬의 배짱과 명확한 수당 정산 약속에 선원들이 무기를 내렸다. 단 한 명의 사상자도 없이 기관실과 포갑판이 다시 가동되었다.",
          stats: { Fel: 8, WP: 5, Inf: 6 },
          align: { humane: 8 }
        },
        fail: {
          text: "격앙된 선원 일부가 공구를 휘두르며 소란이 벌어져 경비대가 간신히 그대를 끌어냈다. 타박상을 입었으나 협상 자체는 겨우 이어 갔다.",
          wounds: -12,
          stats: { Fel: 3, WP: 3 },
          align: { humane: 4 }
        }
      },
      {
        label: "[권위 판정] 기함 경비대와 방폭 격벽 차단 경고로 주동자 구역만 정밀 고립시켜 반란의 목줄을 끊는다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "서릿발 같은 함내 계엄 선포와 주동자 몇 명의 신속한 격리에 일반 선원들이 즉각 작업 위치로 복귀했다. 함교의 권위가 한층 단단해졌다.",
          stats: { Inf: 8, WP: 5, Fel: -2 },
          align: { ruthless: 6, dogmatic: 4 }
        },
        fail: {
          text: "격벽 봉쇄 과정에 저항이 격화되며 일부 정화 배관이 파손되었다. 반란은 진압했으나 수리비와 부상자가 적지 않았다.",
          wounds: -14,
          stats: { Inf: 3, Fel: -3 },
          align: { ruthless: 4 }
        }
      },
      {
        label: "[사격 판정] 상층 통로에서 정밀 경고 사격으로 무기고 문짝을 노리던 선봉조를 저지하고 제압한다",
        check: { stat: "BS", diff: 0 },
        success: {
          text: "정확한 일격이 무기고 제어판을 노리던 주동자의 공구를 날려 버렸다. 기세가 꺾인 무리가 곧장 투항하며 화약고 유폭 위기를 막아 냈다.",
          stats: { BS: 7, WP: 4, Inf: 5 },
          align: { dogmatic: 5 }
        },
        fail: {
          text: "어두운 갑판 통로에서 오간 총격전 속에 도탄 파편이 팔을 스쳤다. 무기고는 지켜 냈으나 갑판의 반감이 오래 남았다.",
          wounds: -16,
          stats: { BS: 3, T: 2 },
          align: { dogmatic: 3 }
        }
      },
      {
        label: "선단 예비 금고의 항해 수당과 상층 식수 비축분을 즉시 방출해 유혈 사태 없이 갑판을 진정시킨다",
        effect: {
          text: "밀린 수당과 맑은 식수가 하층 갑판으로 내려가자 바리케이드가 조용히 걷혔다. 장부상 지출은 늘었지만 숙련 선원단과 기함 설비를 온전히 지켰다.",
          stats: { Fel: 3, Int: 2, Inf: 2 },
          align: { humane: 4 }
        }
      }
    ],
    source: "Rogue Trader: Into the Storm / Lexicanum: Voidborn & Ship Crew"
  },
  {
    id: "ev_s27_mid_04",
    title: "고등급 STC 규격 도면 수주 — 미크론 오차의 주조 시험",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["guild_artisan"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasManufactorum: true }
    },
    reqLabel: "직군: 길드 장인 · 성간 함선·야만·크리그 제외",
    weight: 35,
    text: "기계교 파견 기술 사제와 행성 병참 장교가 길드 작업장을 찾아와 고등급 STC 규격 도면(패턴 청사진) 한 장을 펼쳤다. 중장갑 수송차량의 신형 터빈 축을 정밀 주조해 납품하면 공방의 등급을 단숨에 올려 주겠다는 파격적 수주다. 그러나 도면에 적힌 합금 냉각 곡선은 일반 공장로로 맞추기엔 극도로 까다로우며, 규격을 단 1밀리미터라도 임의 수정하면 기계교가 기술 이단으로 몰아세울 위험이 도사린다.",
    choices: [
      {
        label: "[지성 판정] 고대 도면의 허용 공차와 열팽창 계수를 밤새 계산해 표준 설비만으로 정밀 주조 공정을 완성한다",
        check: { stat: "Int", diff: -8 },
        success: {
          text: "단 한 치의 오차도 없이 주조된 터빈 축이 시험 가동을 통과했다! 기술 사제가 이진법 찬가로 경의를 표했고 상공 길드 전역에 장인의 명성이 퍼졌다.",
          stats: { Int: 8, Inf: 7, Fel: 4 },
          align: { dogmatic: 4 }
        },
        fail: {
          text: "냉각 속도가 미세하게 어긋나 시제품 두 기에 금이 갔다. 다행히 이단 시비는 면했으나 원자재 손실과 밤샘 피로가 크게 쌓였다.",
          wounds: -10,
          stats: { Int: 3, Inf: -3 }
        }
      },
      {
        label: "[강인 판정] 방열 장갑을 끼고 고열 용광로 앞을 사흘 밤낮 직접 지키며 수동 밸브로 냉각 온도를 맞춘다",
        check: { stat: "T", diff: 0 },
        success: {
          text: "숨 막히는 열기 속에서 눈을 떼지 않고 밸브를 조절한 끝에 완벽한 강도의 합금을 뽑아냈다. 도제들과 병참 장교 모두 장인의 집념에 감탄했다.",
          stats: { T: 7, WP: 5, Inf: 5 },
          align: { humane: 4, dogmatic: 2 }
        },
        fail: {
          text: "유독 금속 증기와 극심한 열기에 쓰러져 의무실로 실려 갔다. 시제품은 겨우 건졌으나 폐부에 짙은 피로가 남았다.",
          wounds: -16,
          stats: { T: 3, WP: 2 }
        }
      },
      {
        label: "[기계 의체 전용 · 지성 판정] 장착된 의체 광학 렌즈와 정밀 서보 손가락으로 미크론 단위 마감까지 직접 교정한다",
        req: { allTags: ["bionic"] },
        check: { stat: "Int", diff: 5 },
        success: {
          text: "기계 의체의 냉정한 정밀도가 고대 STC 도면과 완벽히 맞물렸다. 파견 기술 사제가 옴니시아의 축복이라 칭송하며 후속 군수 계약을 독점 배정했다.",
          stats: { Int: 8, Inf: 8, T: 3 },
          align: { dogmatic: 5 }
        },
        fail: {
          text: "고온 작업 중 의체 관절 구동부에 과부하가 걸려 수리를 받아야 했으나, 납품 기한만큼은 간신히 맞추었다.",
          wounds: -8,
          stats: { Int: 3, Inf: 2 }
        }
      },
      {
        label: "위험한 비표준 요구 조항을 정중히 사양하고 공인 제국 규격 부품의 안정적 양산 계약으로 전환한다",
        effect: {
          text: "무리한 도박 대신 검증된 표준 설계로 납품 물량을 채웠다. 화려한 승급 기회는 다음으로 미뤘으나 공방의 안전과 기술 정통성을 지켜 냈다.",
          stats: { Int: 3, WP: 2, Inf: 2 },
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Imperium Maledictum / Warhammer Crime: Flesh and Steel"
  },
  {
    id: "ev_s27_mid_05",
    title: "귀족 후원자의 대금 미지급 — 공방 연쇄 부도 위기",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["guild_artisan"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true, hasManufactorum: true }
    },
    reqLabel: "직군: 길드 장인 · 성간 함선·야만·크리그 제외",
    weight: 35,
    text: "공방 예산의 절반을 쏟아부어 제작한 의전용 장갑 마차와 정밀 기계 장치를 납품했으나, 주문자인 유력 귀족 가문의 집사장이 돌연 대금 지급을 무기한 보류했다. 가문 재정이 성계 투기 손실로 흔들리자 하청 길드부터 희생양으로 삼으려는 속셈이다. 당장 사흘 안에 원자재 외상값과 도제들의 임금을 치르지 못하면 공방 설비 전체가 채무 압류에 넘어가고 말 판이다.",
    choices: [
      {
        label: "[교섭 판정] 귀족 집사장과 상업 길드 중재인을 함께 앉혀 납품 보류와 채권 담보 전환을 정면으로 관철한다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "날카로운 논리와 품격 있는 설득이 집사장의 체면과 이해를 동시에 찔렀다! 밀린 대금 전액과 가문 창고의 희귀 합금까지 받아내며 오래된 빚마저 청산하고 은빛 혀의 명성을 얻었다.",
          stats: { Fel: 9, Inf: 8, Int: 4 },
          removeTags: ["imperial_debt"],
          addTags: ["silver_tongue"],
          align: { humane: 6, ruthless: 2 }
        },
        success: {
          text: "길드 중재인의 입회 아래 귀족 가문의 화물 창고 담보 증서를 받아내는 데 성공했다. 공방은 부도 위기를 넘기고 도제들의 생계도 지켜 냈다.",
          stats: { Fel: 7, Inf: 6, Int: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "집사장이 귀족 면책 특권을 내세워 협상을 질질 끌었고, 결국 원금의 일부만 회수한 채 쓰라린 적자를 떠안았다.",
          stats: { Fel: 2, Inf: -4 }
        },
        critFail: {
          text: "격앙된 언쟁 끝에 귀족 가문이 계약 위반 역소송과 벌금 압류를 걸어왔다! 공방은 간신히 유지했으나 감당하기 힘든 거액의 채무를 떠안고 말았다.",
          stats: { Fel: -3, Inf: -6 },
          addTags: ["imperial_debt"],
          align: { humane: 2 }
        }
      },
      {
        label: "[지성 판정] 미납 완제품의 의장 문양만 신속히 개조해 아스트라 밀리타룸 군수 조달창에 긴급 전환 매각한다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "군용 규격에 맞춘 신속한 재가공 덕분에 병참 장교가 현금 결제로 전량 인수했다. 손실을 메우고도 군수 납품 이력까지 챙긴 영리한 수였다.",
          stats: { Int: 7, Inf: 6 },
          align: { ruthless: 4 }
        },
        fail: {
          text: "조달창 검수가 예상보다 까다로워 헐값에 처분해야 했다. 부도는 면했으나 공방 자금이 바닥을 드러냈다.",
          stats: { Int: 3, Inf: -2 }
        }
      },
      {
        label: "[권위 판정] 상공 길드 원로회에 귀족 가문의 계약 불이행을 공식 제소해 공동 납품 거부 결의를 이끌어 낸다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "원로회가 길드 전체의 납품 중단을 경고하자 당황한 귀족 가문이 사흘 만에 황금 스론을 보내 왔다. 공방의 위상이 한층 높아졌다.",
          stats: { Inf: 8, WP: 5 },
          align: { dogmatic: 5 }
        },
        fail: {
          text: "원로회 다수가 귀족 가문의 눈치를 보며 제소를 보류해 시간만 잃었고, 사채 이자를 물어 가며 겨우 버텨야 했다.",
          stats: { Inf: -3, WP: 3 }
        }
      },
      {
        label: "개인 저축과 예비 기계를 매각해 도제 임금과 외상값부터 우선 청산하며 공방의 신용을 지킨다",
        effect: {
          text: "쓰린 손실을 스스로 떠안았지만 약속한 날짜에 단 한 푼도 늦지 않고 임금을 치렀다. 거래처와 도제들이 장인의 신의를 깊이 신뢰하게 되었다.",
          stats: { WP: 3, Fel: 3, Inf: 1 },
          align: { humane: 5 }
        }
      }
    ],
    source: "Warhammer Crime: Bloodlines / Imperium Maledictum"
  },
  {
    id: "ev_s27_mid_06",
    title: "십일조 할당량 카르텔 압박 — 독점 상단 연합의 운임 담합",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["guild_magnate"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true }
    },
    reqLabel: "직군: 상업 길드 거두 · 성간 함선·야만·크리그 제외",
    weight: 35,
    text: "성계 십일조 징발 함대의 입항을 두 달 앞두고, 행성 내 4대 거대 상단이 비밀 카르텔을 결성해 궤도 셔틀 운임과 곡물 저장고 사용료를 세 배로 끌어올렸다. 그대의 상단 역시 카르텔에 가입해 십일조 납품 단가를 함께 부풀리자고 초대장이 날아왔지만, 거절하면 주요 하역 부두 접근권을 모조리 봉쇄하겠다는 협박이 따라붙었다. 십일조가 지연되면 아르비테스의 심판이 떨어지고, 담합에 가담하면 이단적 사익 추구라는 올가미를 스스로 쓰게 된다.",
    choices: [
      {
        label: "[권위 판정] 보유한 차티스트 선주 지분과 외곽 화물 터미널을 동원해 카르텔 이탈 상단부터 역봉쇄한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "가장 약한 고리였던 중견 상단 두 곳이 역봉쇄를 견디지 못하고 이탈하며 카르텔이 일주일 만에 무너졌다! 십일조 물류의 새 실력자로 떠올랐다.",
          stats: { Inf: 9, Int: 5, Fel: 4 },
          align: { dogmatic: 5, ruthless: 3 }
        },
        fail: {
          text: "카르텔의 자금력이 예상보다 단단해 출혈 경쟁이 길어졌고, 운임 손실을 떠안은 채 겨우 십일조 기한만 맞추었다.",
          stats: { Inf: 2, Fel: -2 }
        }
      },
      {
        label: "[교섭 판정] 아드미니스트라툼 감사관에게 담합 내막을 흘리는 척하며 카르텔 의장으로부터 독점 배당을 뜯어낸다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "감사관의 서늘한 시선을 등에 업은 협박이 완벽히 먹혀들었다. 카르텔 의장이 비밀리에 운임을 낮추고 그대 상단에 최우선 선적 지분을 헌납했다.",
          stats: { Fel: 8, Inf: 7 },
          corruption: 2,
          align: { ruthless: 8 }
        },
        fail: {
          text: "카르텔 측이 먼저 감사관에게 역로비를 넣어 신뢰가 흔들렸고, 양쪽 모두의 경계 속에 이윤 절반을 날렸다.",
          stats: { Fel: 2, Inf: -4 },
          align: { ruthless: 4 }
        }
      },
      {
        label: "[길드 장인 이력 · 지성 판정] 과거 공장 감독관 시절의 하청망을 되살려 카르텔을 우회하는 직송 화물선을 편성한다",
        req: { allTags: ["guild_artisan"] },
        check: { stat: "Int", diff: 5 },
        success: {
          text: "하층 공방과 중소 운송 길드를 직접 엮은 우회 물류망이 카르텔의 독점을 단숨에 무력화했다! 제국 행정부와 하층 장인들 모두가 찬사를 보냈다.",
          stats: { Int: 8, Fel: 6, Inf: 8 },
          align: { humane: 7, dogmatic: 3 }
        },
        fail: {
          text: "우회 경로의 하역 속도가 떨어져 일부 물자가 지연되었으나, 십일조 총량 미달 사태만큼은 가까스로 막아 냈다.",
          stats: { Inf: -3, Int: 2 }
        }
      },
      {
        label: "카르텔의 인상안을 최소 범위로 수용하되 십일조 지연 책임 조항을 계약서에서 분리해 안전망을 확보한다",
        effect: {
          text: "분쟁 대신 치밀한 계약 문구로 법적 책임부터 차단했다. 당해 수익은 줄었으나 감사 폭풍을 피해 상단의 자산을 온전히 지켜 냈다.",
          stats: { Int: 4, WP: 2, Inf: 2 },
          align: { dogmatic: 2 }
        }
      }
    ],
    source: "Lexicanum: Chartist Captains / Imperium Maledictum"
  },
  {
    id: "ev_s27_mid_07",
    title: "경쟁 상업 가문의 야간 공작 — 위조 통관과 화물창 사보타주",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["guild_magnate"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true }
    },
    reqLabel: "직군: 상업 길드 거두 · 성간 함선·야만·크리그 제외",
    weight: 35,
    text: "성계 간 의약품과 정밀 합금을 실은 주력 화물선의 출항 전날 밤, 충직한 창고 감독이 급히 달려왔다. 적재 완료된 화물 궤짝의 통관 밀랍 인장이 정교하게 위조되어 있었으며, 냉각 장치 아래에는 출항 뒤 화물을 변질시킬 화학 신관까지 숨겨져 있었다는 것이다. 배후는 최근 남부 항로를 놓고 각을 세워 온 경쟁 상업 가문이 분명하지만, 공개 고발하면 항만 검역이 지연되어 납기 위약금을 물게 된다.",
    choices: [
      {
        label: "[지성 판정] 위조 인장의 조각 흔적과 출입 장부를 추적해 경쟁 가문에 매수된 내부 서기부터 역이용한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "내통 서기를 포섭해 거짓 선적 좌표를 흘리자 경쟁 가문의 공작원들이 스스로 함정에 걸려들었다. 물증을 쥔 채 막대한 합의금을 받아냈다.",
          stats: { Int: 8, Inf: 7, Fel: 4 },
          align: { ruthless: 5, dogmatic: 2 }
        },
        fail: {
          text: "눈치 빠른 내부 서기가 기록을 태우고 도주해 배후 입증은 놓쳤으나, 신관은 제때 제거해 출항 일정을 지켰다.",
          stats: { Inf: -3, Int: 2 }
        }
      },
      {
        label: "[민첩 판정] 사설 경호대와 밤사이 화물 격납고에 잠복해 마무리 점검을 나온 공작원들을 현장에서 덮친다",
        check: { stat: "Ag", diff: 0 },
        success: {
          text: "어둠 속에서 공작원 셋을 순식간에 제압하고 경쟁 가문의 비밀 지령서까지 확보했다! 상업 평의회가 경쟁 가문에 거액의 배상을 명했다.",
          stats: { Ag: 6, WS: 4, Inf: 7 },
          align: { dogmatic: 5 }
        },
        fail: {
          text: "난투극 도중 공작원이 터뜨린 연막과 화학 산에 팔을 다쳐 후퇴했다. 화물은 건졌으나 범인들은 어둠 속으로 사라졌다.",
          wounds: -14,
          stats: { Ag: 3, T: 2 }
        }
      },
      {
        label: "[숙명의 정적 전용 · 권위 판정] 오랜 정적의 수법을 역으로 활용해 경쟁 가문의 화물창에 불법 밀수품 누명을 되돌려 준다",
        req: { allTags: ["bond_rival"] },
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "정적의 기함 화물창에서 금지 물품이 적발되며 항만 치안대가 즉각 압수 수색에 들어갔다. 그대의 화물선은 유유히 정시 출항했다.",
          stats: { Inf: 9, Fel: 5 },
          corruption: 3,
          align: { ruthless: 9 }
        },
        fail: {
          text: "정적이 이미 보안을 강화해 역공작이 들통날 뻔했으나, 발 빠르게 흔적을 지우고 화물창만 지켜 냈다.",
          stats: { Inf: -3, Ag: 2 },
          align: { ruthless: 4 }
        }
      },
      {
        label: "항만 경비대와 보험 조합에 정식 사고 신고를 접수해 손실을 분산하고 다음 선적을 재정비한다",
        effect: {
          text: "위험한 보복전 대신 절차대로 보험 검정을 받아 피해를 최소화했다. 경쟁 가문도 공식 감찰의 시선을 의식해 한동안 공작을 접었다.",
          stats: { Int: 3, WP: 3, Inf: 2 },
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Warhammer Crime: Grim Repast / Lexicanum: Merchant Fleets"
  },
  {
    id: "ev_s27_mid_08",
    title: "섬프 경계의 휴전 회담 — 독안개 아래의 피의 협상",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["underhive_boss"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "hive" }
    },
    reqLabel: "직군: 언더하이브 두목 · 성간 함선·야만·크리그 제외",
    weight: 35,
    text: "하층 폐수 늪지대 섬프 경계의 버려진 정화 펌프장에서, 구역을 양분하던 두 경쟁 갱단 두목과 휴전 회담이 열렸다. 석 달간 이어진 총격전 탓에 세 조직 모두 탄약과 밀수 상인을 잃어 가고 있었지만, 철제 탁자 너머 상대 부두목의 소매 끝에서는 감춰 둔 단검의 쇠빛이 번뜩인다. 회담이 깨지면 오늘 밤 이 펌프장은 피바다가 되고, 기선을 제압하면 섬프 북부 통행권 전체가 그대의 손에 떨어진다.",
    choices: [
      {
        label: "[백병 판정] 기습을 노리는 상대 부두목의 팔목을 단숨에 꺾어 탁자에 박아 넣고 피의 서열을 각인시킨다",
        check: { stat: "WS", diff: -5 },
        critSuccess: {
          text: "칼날이 뽑히기도 전에 전광석화 같은 연격으로 암습자 둘을 순식간에 무력화했다! 펌프장 전체가 숨을 죽였고, 극한의 근접 감각이 깨어나며 검성의 경지에 올랐다.",
          stats: { WS: 9, Inf: 9, Ag: 4 },
          addTags: ["blade_master"],
          align: { ruthless: 6, dogmatic: 2 }
        },
        success: {
          text: "암습자의 손목을 비틀어 단검을 빼앗자 상대 두목들이 일제히 손을 들어 항복을 표했다. 유리한 통행세 조건으로 휴전 협정을 체결했다.",
          stats: { WS: 7, Inf: 7, T: 3 },
          align: { ruthless: 5 }
        },
        fail: {
          text: "난전 끝에 암습을 막아 냈으나 칼날이 옆구리를 스치며 피를 흘렸고, 회담은 어수선한 무승부로 끝났다.",
          wounds: -14,
          stats: { WS: 3, T: 2 }
        },
        critFail: {
          text: "어둠 속에서 날아든 또 다른 독단검을 미처 보지 못해 다리 힘줄이 깊게 베였다! 부하들의 엄호로 겨우 빠져나왔으나 영구적인 불구의 상흔이 남았다.",
          wounds: -22,
          stats: { WS: -2, Ag: -3 },
          addTags: ["crippled_limb"]
        }
      },
      {
        label: "[교섭 판정] 탄약과 정화수 공동 밀수 관세 협정을 꺼내 들어 세 갱단의 실리를 묶는 휴전안을 주도한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "피를 흘릴수록 상층 중개인만 배불린다는 날카로운 계산에 두 두목이 고개를 끄덕였다. 3자 밀수 연합의 의장격 지위를 차지했다.",
          stats: { Fel: 8, Inf: 7, Int: 4 },
          align: { humane: 5, ruthless: 3 }
        },
        fail: {
          text: "상대측이 과도한 구역 할양을 요구하며 회담이 결렬 직전까지 갔고, 소소한 국지전만 겨우 막은 채 물러났다.",
          stats: { Fel: 3, Inf: -2 }
        }
      },
      {
        label: "[강인 판정] 섬프 독안개가 스며드는 펌프장에서 방독면을 벗고 독주를 들이켜며 흔들리지 않는 배짱을 과시한다",
        check: { stat: "T", diff: 0 },
        success: {
          text: "독한 밀주와 악취 앞에서도 눈 하나 깜짝 않는 기세에 상대 갱단원들이 먼저 주눅 들었다. 그대의 구역 경계가 그대로 인정되었다.",
          stats: { T: 7, WP: 5, Inf: 6 },
          align: { ruthless: 4 }
        },
        fail: {
          text: "독안개와 저질 독주가 속을 뒤집어 심한 구토를 참아야 했다. 체면이 구겨지며 협상 조건을 일부 양보했다.",
          wounds: -10,
          stats: { T: 2, Inf: -3 }
        }
      },
      {
        label: "완충 구역만 서로 인정하고 보급로를 건드리지 않는 실리적 불가침 약정을 간결히 맺고 철수한다",
        effect: {
          text: "무리한 패권 다툼 대신 당장 필요한 휴전선만 그어 놓았다. 조직의 탄약과 부하들을 온전히 보존하며 다음 기회를 노릴 여력을 챙겼다.",
          stats: { Int: 3, WP: 2, Inf: 2 },
          align: { humane: 2 }
        }
      }
    ],
    source: "Necromunda: Underhive / Lexicanum: Hive Gangs"
  },
  {
    id: "ev_s27_mid_09",
    title: "아르비테스의 새벽 급습 — 쇼크 마울과 포위망",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["underhive_boss"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "krieg"],
      sceneNeeds: { minUrban: "hive" }
    },
    reqLabel: "직군: 언더하이브 두목 · 성간 함선·야만·크리그 제외",
    weight: 35,
    text: "아르비테스 치안 요새에서 중무장 진압 장갑차 세 대와 쇼크 마울 진압대가 하층 밀수 창고를 향해 내려오고 있다는 정찰 경보가 울렸다. 지난주 중층 무기고에서 흘러나온 군용 화기 몇 상자가 문제였다. 10분 안에 진압대가 구역 출구를 완전히 봉쇄할 기세다. 뇌물로 방향을 틀지, 매복으로 돌파할지, 은신처를 버릴지 두목의 명령을 기다리는 부하들의 숨결이 거칠다.",
    choices: [
      {
        label: "[교섭 판정] 중층 부패 브로커에게 긴급 통신을 넣어 아르비테스 급습 표적을 적대 갱단 창고로 돌려세운다",
        check: { stat: "Fel", diff: -8 },
        success: {
          text: "거액의 황금 스론과 조작된 밀고 좌표가 정확히 먹혀들었다! 진압 장갑차가 방향을 꺾어 적대 갱단을 쓸어버리는 사이 그대의 창고는 무사히 살아남았다.",
          stats: { Fel: 8, Int: 5, Inf: 8 },
          corruption: 3,
          align: { ruthless: 8 }
        },
        fail: {
          text: "브로커가 돈만 챙기고 연락을 끊어 버려 급히 뒷문으로 도주해야 했다. 창고 물품 절반을 잃고 말았다.",
          stats: { Fel: 2, Inf: -5 },
          align: { ruthless: 4 }
        }
      },
      {
        label: "[민첩 판정] 연막탄과 좁은 환기 수직갱 우회로를 이용해 포위망이 닫히기 직전 핵심 무기고를 빼돌린다",
        check: { stat: "Ag", diff: -5 },
        success: {
          text: "진압대가 정문을 부수고 들어섰을 때 창고는 이미 텅 비어 있었다. 번개 같은 철수 지휘에 부하들의 충성심이 크게 높아졌다.",
          stats: { Ag: 7, Int: 4, Inf: 6 },
          align: { humane: 4 }
        },
        fail: {
          text: "후미를 맡아 빠져나오다 진압대의 산탄 파편에 어깨를 스쳤다. 핵심 화기는 건졌으나 상처가 제법 깊다.",
          wounds: -16,
          stats: { Ag: 3, T: 2 }
        }
      },
      {
        label: "[사격 판정] 폐철교 상단에서 스터브 중기관총 교차 화망을 퍼부어 진압 장갑차의 진입로를 막고 퇴로를 연다",
        check: { stat: "BS", diff: -5 },
        success: {
          text: "정확한 사격이 선두 장갑차의 차륜과 탐조등을 박살 내며 진격을 멈추었다. 부하 전원이 무사히 섬프 심부로 빠져나갔다.",
          stats: { BS: 8, WP: 4, Inf: 7 },
          align: { ruthless: 5 }
        },
        fail: {
          text: "아르비테스의 집중 반격 사격에 엄폐물이 찢기며 큰 부상을 입고 겨우 몸을 굴려 도망쳤다.",
          wounds: -20,
          stats: { BS: 3, T: 3 }
        }
      },
      {
        label: "외곽 빈 창고만 미끼로 내어 주고 부하 전원을 미리 파 둔 하부 대피 통로로 조용히 분산 철수시킨다",
        effect: {
          text: "물건 일부를 버린 덕분에 인명 피해 없이 아르비테스와의 정면 충돌을 피했다. 하층 구역에서 끝까지 살아남는 두목은 버릴 줄 아는 자다.",
          stats: { Int: 3, Ag: 3, WP: 2 },
          align: { humane: 3 }
        }
      }
    ],
    source: "Lexicanum: Adeptus Arbites / Necromunda: Book of Judgement"
  },
  {
    id: "ev_s27_mid_10",
    title: "스승의 봉인된 숙청 문서 — 이단심문관의 숨겨진 과거",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["inquisition_interrogator"]
    },
    reqLabel: "직군: 이단심문소 심문자",
    weight: 35,
    text: "스승 이단심문관이 원격 전역으로 자리를 비운 사이, 오르도 기밀 코지테이터 서고를 정리하던 그대는 20년 전 봉인된 숙청 보고서 한 권을 발견했다. 당시 반역 누명을 쓰고 처형된 변경 총독 가문의 수사 기록인데, 삭제된 각주 사이로 진짜 배후가 지금도 성역 상층부에 앉아 있는 고위 관료였음을 암시하는 암호 메모가 남아 있다. 스승이 왜 이 문서를 영구 봉인했는지 알 수 없는 밤, 심문자의 손끝이 진홍빛 봉인 인장 위에서 멈춘다.",
    choices: [
      {
        label: "[지성 판정] 삭제된 암호 각주와 과거 자금 장부를 밤새 역추적해 성역 고위 관료의 배후 물증을 복원한다",
        check: { stat: "Int", diff: -8 },
        success: {
          text: "20년간 묻혀 있던 비밀 계좌와 이단 결사의 연결 고리를 완벽히 복원했다! 귀환한 스승은 침묵 끝에 그대의 통찰을 인정하며 후속 수사 전권을 맡겼다.",
          stats: { Int: 8, Inf: 7, WP: 4 },
          addTags: ["inquisition_favor"],
          align: { dogmatic: 5, humane: 3 }
        },
        fail: {
          text: "암호 해독 도중 보안 경보가 울리며 기록 일부가 자동 소각되었다. 스승의 냉엄한 문책을 들으며 수사 경험만 쌓았다.",
          stats: { Int: 3, Inf: -4 }
        }
      },
      {
        label: "[의지 판정] 스승의 묵인 가능성까지 직시한 채 오르도의 대의를 위해 남은 이단 잔당을 단독 추격한다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "어둠 속에 숨어 있던 20년 전 결사의 잔당을 단신으로 급습해 심문 자백을 받아냈다. 로제트를 계승할 자격이 충분함을 행동으로 증명했다.",
          stats: { WP: 8, WS: 4, Inf: 6 },
          faith: 4,
          align: { dogmatic: 7 }
        },
        fail: {
          text: "배후 세력의 청부 암살자들에게 역습당해 깊은 상처를 입고 물러났다. 진실에 가까워질수록 적의 칼날도 날카로워진다.",
          wounds: -16,
          stats: { WP: 4, T: 2 },
          align: { dogmatic: 4 }
        }
      },
      {
        label: "[심문·성직 동료 전용 · 교섭 판정] 신뢰하는 오르도 동료와 문서를 교차 검증해 스승의 명예와 진실을 함께 지킬 해법을 짠다",
        req: { allTags: ["bond_ordo_partner"] },
        check: { stat: "Fel", diff: 5 },
        success: {
          text: "동료와의 치밀한 공조로 스승이 당시 더 큰 카오스 음모를 낚기 위해 미끼를 남겨 두었음을 밝혀냈다. 셋의 비밀 연대가 단단히 결속되었다.",
          stats: { Fel: 7, Int: 6, Inf: 6 },
          align: { humane: 6, dogmatic: 3 }
        },
        fail: {
          text: "동료와 의견이 엇갈리며 추적이 지연되었으나, 비밀이 외부로 새어 나가는 최악의 상황만은 막아 냈다.",
          stats: { Inf: -3, Fel: -1 }
        }
      },
      {
        label: "봉인 인장을 그대로 복원해 서고에 되돌려 놓고, 정식 로제트를 받을 날까지 개인 수첩에만 정황을 적어 둔다",
        effect: {
          text: "성급한 행동으로 스승과 조직의 신뢰를 깨뜨리는 대신 냉정히 때를 기다리기로 했다. 심문소에서 인내심은 칼날 못지않은 무기다.",
          stats: { WP: 3, Int: 3, Inf: 1 },
          align: { dogmatic: 2 }
        }
      }
    ],
    source: "Dark Heresy Core / Eisenhorn Trilogy / Lexicanum: Interrogator"
  },
  {
    id: "ev_s27_mid_11",
    title: "무등록 사이커 심문 딜레마 — 악마 예지의 대가",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["inquisition_interrogator"]
    },
    reqLabel: "직군: 이단심문소 심문자",
    weight: 35,
    text: "정지장 감금실의 차가운 철의자에 묶인 무등록 사이커가 피눈물을 흘리며 헛소리를 내뱉고 있다. 그의 파편화된 예지 속에는 일주일 뒤 성계 보급 기지에서 열릴 카오스 악마 소환 의식의 좌표와 접선 암호가 섞여 있다. 그러나 사이킥 억제 고리를 조금만 풀어도 감금실 전체에 워프 오염과 정신 침투가 번질 위험이 크다. 즉시 정화할 것인가, 위험을 무릅쓰고 진실을 끄집어낼 것인가.",
    choices: [
      {
        label: "[의지 판정] 억제 고리를 최소한만 푼 채 정신 침투를 정면으로 버텨 내며 의식 좌표만 뽑아내고 즉각 처결한다",
        check: { stat: "WP", diff: -8 },
        critSuccess: {
          text: "워프의 광풍 같은 비명이 정신을 할퀴었으나 티끌만큼도 흔들리지 않았다! 정확한 의식 좌표를 확보한 뒤 깔끔히 정화했고, 오래된 워프 흉터마저 떨쳐 내며 강철의 신경을 각성했다.",
          stats: { WP: 9, Int: 5, Inf: 7 },
          faith: 6,
          removeTags: ["warp_scarred"],
          addTags: ["iron_nerves"],
          align: { dogmatic: 8 }
        },
        success: {
          text: "고통스러운 환청을 뚫고 정확한 소환 시각과 좌표를 추출한 뒤 즉시 볼트 탄환으로 오염의 싹을 끊었다. 오르도 본부가 신속한 결단을 치하했다.",
          stats: { WP: 7, Int: 5, Inf: 6 },
          faith: 4,
          align: { dogmatic: 6 }
        },
        fail: {
          text: "심문 도중 사이커가 폭주해 터뜨린 사이킥 충격파에 쓰러졌다. 경비대가 대상을 사살했으나 머릿속에 지독한 두통과 오염이 스며들었다.",
          wounds: -14,
          stats: { WP: 3 },
          corruption: 4
        },
        critFail: {
          text: "사이커의 마지막 저주가 정신 방벽을 뚫고 영혼 깊숙이 파고들었다! 의식이 끊어진 채 의무실로 옮겨졌고, 밤마다 워프의 속삭임이 되살아나는 워프 흉터가 새겨지고 말았다.",
          wounds: -20,
          stats: { WP: -4 },
          corruption: 8,
          addTags: ["warp_scarred"]
        }
      },
      {
        label: "[지성 판정] 억제 고리를 풀지 않은 채 기존 첩보와 모순된 진술을 역심문해 거짓 속삭임과 실제 날짜를 분리한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "워프 능력이 아닌 치밀한 언어 대조와 논리 추궁만으로 컬트 접선 거점을 정확히 특정해 냈다. 오염 없는 완벽한 심문이었다.",
          stats: { Int: 8, WP: 4, Inf: 6 },
          align: { humane: 4, dogmatic: 3 }
        },
        fail: {
          text: "사이커의 혼란스러운 진술에서 핵심 암호 하나를 놓쳐 기습 시기를 늦추었으나, 감금실의 안전만큼은 지켜 냈다.",
          stats: { Inf: -3, Int: -1 }
        }
      },
      {
        label: "[교섭 판정] 검은 함선 이송을 유예해 주는 대가로 그를 비밀 정보원으로 회유해 컬트 내부를 역추적한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "살고 싶다는 절박함을 교묘히 자극해 컬트 간부들의 은신처 전부를 자백받았다. 급진적 수단이었으나 성계의 참사를 미연에 막았다.",
          stats: { Fel: 7, Int: 5, Inf: 6 },
          corruption: 4,
          align: { ruthless: 8, dogmatic: -3 }
        },
        fail: {
          text: "감시망을 틈타 탈출을 시도하던 사이커를 사살하느라 소동이 벌어졌고, 청교도파 동료들의 차가운 의심을 사게 되었다.",
          wounds: -10,
          stats: { Inf: -4 },
          corruption: 3,
          align: { ruthless: 4 }
        }
      },
      {
        label: "오르도 표준 교범대로 즉각 사이킥 억제 수갑을 이중 봉인하고 검은 함선 이송대에 인계한다",
        effect: {
          text: "불확실한 예지에 영혼을 거는 위험을 거부하고 절차대로 대상을 이송했다. 화려한 성과는 없었으나 오르도의 안전 수칙을 완벽히 지켰다.",
          stats: { WP: 3, Int: 2, Inf: 2 },
          faith: 2,
          align: { dogmatic: 4 }
        }
      }
    ],
    source: "Dark Heresy: The Radical's Handbook / Lexicanum: Rogue Psyker"
  },
  {
    id: "ev_s27_mid_12",
    title: "워프 도관의 과부하 — 감시 커미사르의 겨눈 총구",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["primaris_psyker"]
    },
    reqLabel: "직군: 프리마리스 사이커",
    weight: 36,
    text: "적 포격이 전술 지휘 벙커 외벽을 뒤흔드는 가운데, 아군 방어선 전체를 덮고 있던 그대의 사이킥 방호막에 워프 역풍이 몰아쳤다. 포스 스태프의 사이킥 도관이 백열로 달아오르며 신경 억제 두건 너머로 코피와 보랏빛 불꽃이 튀어 오른다. 바로 등 뒤에서 그대를 감시하던 연대 커미사르가 볼트 피스톨의 공이를 젖히며 외친다. '오염 징후가 임계치를 넘었다, 사이커! 한 번만 더 불꽃이 튀면 황제의 이름으로 즉결 처분하겠다!'",
    choices: [
      {
        label: "[의지 판정] 들끓는 워프 전류를 포스 스태프의 신경 도관으로 완벽히 억눌러 적 포화를 되받아친다",
        check: { stat: "WP", diff: -8 },
        success: {
          text: "백금빛 사이킥 장벽이 포탄 세례를 허공에서 산산이 부수었다! 거칠던 호흡이 고요히 가라앉자 감시 커미사르도 경외 속에 총구를 거두었다.",
          stats: { WP: 9, Int: 5, Inf: 7 },
          faith: 4,
          corruption: 2,
          align: { dogmatic: 5 }
        },
        fail: {
          text: "과부하를 억누르다 정신 역류로 무릎을 꿇고 피를 토했다. 커미사르가 방아쇠를 당기기 직전 간신히 불꽃을 꺼뜨려 목숨만 건졌다.",
          wounds: -18,
          stats: { WP: 4 },
          corruption: 5
        }
      },
      {
        label: "[지성 판정] 영창 출력을 3단계로 분할 우회시켜 오염 계측기가 경보를 울리지 않도록 정밀 제어한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "칼날 같은 연산으로 워프 흐름을 세 갈래로 흩뜨리자 보랏빛 불꽃이 즉시 멎고 방호막만 유지되었다. 텔레파티카의 정수를 증명한 순간이었다.",
          stats: { Int: 8, WP: 6, Inf: 5 },
          align: { dogmatic: 3, humane: 3 }
        },
        fail: {
          text: "회로 분할이 반 박자 늦어 포스 스태프 손잡이에 화상을 입었으나, 방호막 붕괴와 처형 위기는 가까스로 넘겼다.",
          wounds: -12,
          stats: { Int: 3, WP: 3 },
          corruption: 3
        }
      },
      {
        label: "[교섭 판정] 흔들림 없는 목소리로 공인 사이커의 서약과 황제 찬가를 읊어 커미사르의 의심을 잠재운다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "장엄한 황제 찬가와 스콜라스티카 사이카나의 서약이 벙커에 울려 퍼지자 커미사르의 경계가 누그러졌다. 방어선 장병들 역시 공인 사이커의 헌신을 신뢰하게 되었다.",
          stats: { Fel: 7, WP: 5, Inf: 6 },
          faith: 5,
          align: { humane: 5, dogmatic: 3 }
        },
        fail: {
          text: "코피 섞인 목소리가 오히려 불길하게 들렸는지 커미사르가 개머리판으로 어깨를 눌러 영창을 강제 중단시켰다.",
          wounds: -10,
          stats: { Fel: 2, Inf: -3 }
        }
      },
      {
        label: "즉시 워프 접속을 차단하고 무릎을 꿇어 정신 결속을 회복하며 커미사르의 감찰에 응한다",
        effect: {
          text: "방호막을 거두는 대신 폭주와 즉결 처형 위험을 단칼에 차단했다. 아군 엄폐물 일부가 부서졌으나 프리마리스 사이커의 이성은 온전히 지켜 냈다.",
          stats: { WP: 4, Int: 2 },
          corruption: -2,
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Codex: Astra Militarum / Lexicanum: Primaris Psyker"
  },
  {
    id: "ev_s27_mid_13",
    title: "누스피어 오버라이드 — 마고스 교조와 현장 최적 연산",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["skitarii_marshal"]
    },
    reqLabel: "직군: 스키타리 마셜",
    weight: 36,
    text: "철갑 방벽 앞 전선에서 적 중기갑 부대가 측면으로 급선회하며 스키타리 선봉대의 사각을 찔러 들어왔다. 그대의 지휘 업링크는 즉각 화력 축을 42도 전환해 측면부터 섬멸해야 생존율이 78퍼센트 상승한다는 최적 연산을 도출했다. 그러나 후방 성소의 마고스 도미누스는 300년 전 기록된 교조 진형 교범을 고수하라며 정면 돌격 명령을 누스피어에 고정 송출하고 있다. 마셜의 재량으로 현장 링크를 오버라이드하면 전선은 살리지만 교리 불복종 문책이 기다린다.",
    choices: [
      {
        label: "[지성 판정] 누스피어 우선 연산 코드를 발동해 화망을 재편하고 사후 효율 보고서로 마고스를 논리 설득한다",
        check: { stat: "Int", diff: -8 },
        success: {
          text: "재편된 라듐·아크 화망이 적 중기갑의 측면을 2분 만에 녹여 버렸다! 탄약 절감과 손실 최소화 수치를 본 마고스도 이진법으로 승인을 내려 보냈다.",
          stats: { Int: 8, BS: 5, Inf: 8 },
          align: { humane: 4, dogmatic: 2 }
        },
        fail: {
          text: "오버라이드 도중 마고스의 원격 잠금 코드와 충돌해 의체 신경망에 심한 과부하가 걸렸다. 적 기갑은 막았으나 엄중한 감찰 경고를 받았다.",
          wounds: -14,
          stats: { Int: 4, Inf: -4 }
        }
      },
      {
        label: "[사격 판정] 친위 분대와 측면 돌파구로 뛰어들어 라듐 카빈으로 적 선두를 저격한다",
        check: { stat: "BS", diff: -5 },
        success: {
          text: "마셜이 직접 뿜어낸 치명적 광선이 적 지휘 전차의 관측창과 탄약고를 관통했다! 교조도 지키고 측면 붕괴도 막아 낸 완벽한 전과였다.",
          stats: { BS: 8, T: 5, Inf: 7 },
          align: { dogmatic: 6 }
        },
        fail: {
          text: "적 중기관총 화망에 의체 어깨 장갑이 크게 찢겼으나, 끝내 측면 돌파만은 몸으로 지연시켜 본대를 구했다.",
          wounds: -18,
          stats: { BS: 4, T: 3 },
          align: { dogmatic: 4 }
        }
      },
      {
        label: "[권위 판정] 마셜 지휘 채널로 실시간 사상률과 병기 손실 예측표를 직송해 마고스의 명령 수정을 즉시 관철한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "성스러운 듄크롤러 기갑대 손실 확률 84퍼센트라는 냉정한 데이터 앞에 마고스가 3초 만에 전술 수정을 인가했다. 합동 반격이 적을 궤멸시켰다.",
          stats: { Inf: 8, Int: 5, WP: 4 },
          align: { dogmatic: 4, humane: 3 }
        },
        fail: {
          text: "데이터 검증에 시간이 지체되며 선봉 분대 하나가 적 포화에 큰 피해를 입은 뒤에야 수정 명령이 떨어졌다.",
          wounds: -10,
          stats: { Inf: 2, WP: 3 }
        }
      },
      {
        label: "옴니시아 위계대로 마고스의 정면 교조 명령을 이행하되 수리 서비터와 예비 탄약을 후속 배치해 소모를 줄인다",
        effect: {
          text: "교리의 순결을 지키며 정면에서 적을 밀어붙였다. 의체 손상은 적지 않았으나 명령 불복종 시비 없이 성소의 두터운 신임을 유지했다.",
          wounds: -8,
          stats: { T: 3, WP: 3, Inf: 3 },
          align: { dogmatic: 5 }
        }
      }
    ],
    source: "Codex: Adeptus Mechanicus / Lexicanum: Skitarii Marshal"
  },
  {
    id: "ev_s27_mid_14",
    title: "장구한 전쟁의 보급 약탈 — 닳아 버린 세라마이트와 제국 수송선",
    category: "카오스 군단",
    once: true,
    req: {
      anyCareers: ["renegade_marine"],
      minAge: 50,
      maxAge: 99
    },
    reqLabel: "직군: 배신자 아스타르테스 · 50~99세",
    weight: 34,
    text: "수십 년의 전장과 배교의 세월을 거치며 그대의 파워 아머 서보 관절은 낡은 용접 자국으로 뒤덮였고, 워밴드의 볼터 탄약고 역시 바닥을 드러내고 있다. 바로 그때 변방 항로 감시 초소에서 기계교 수리 부품과 군수 탄약을 가득 실은 제국 보급 수송선 한 척이 호위 구축함 두 척과 함께 포착되었다. 장구한 전쟁에서 약탈하지 못하는 워밴드는 굶주린 동족에게 잡아먹힐 뿐이다.",
    choices: [
      {
        label: "[백병 판정] 강습정을 보급선 선체에 직접 들이박고 체인소드로 무기고 격벽을 찢어 탄약과 세라마이트 장갑판을 탈취한다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "제국 해군 경비대의 방어선을 피의 폭풍으로 분쇄하고 무기고 전체를 쓸어 담았다! 새로 교체한 서보 관절과 가득 찬 탄약 상자에 워밴드가 포효했다.",
          stats: { WS: 7, T: 4, Inf: 6 },
          corruption: 4,
          align: { ruthless: 7 }
        },
        fail: {
          text: "보급선 내부의 자동 포탑과 제국 방어대의 완강한 저항에 갑주가 크게 손상되었다. 탄약 일부만 챙겨 급히 철수해야 했다.",
          wounds: -18,
          stats: { WS: 3, T: 3 },
          corruption: 3
        }
      },
      {
        label: "[지성 판정] 거짓 조난 신호로 호위 구축함을 성계 외곽으로 유인한 뒤 무방비한 보급선 화물창을 통째로 접수한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "교묘한 복스 교란에 호위함이 헛걸음하는 사이 단 한 발의 포탄도 낭비하지 않고 기계교 수리 부품을 모조리 빼돌렸다. 노련한 베테랑의 전술이었다.",
          stats: { Int: 7, BS: 4, Inf: 6 },
          corruption: 3,
          align: { ruthless: 6 }
        },
        fail: {
          text: "호위함 함장이 기만을 간파하고 기수를 돌려 측면 포격을 퍼부었다. 선체 파편을 맞으며 간신히 워프로 도주했다.",
          wounds: -14,
          stats: { Int: 3, WP: 2 },
          corruption: 3
        }
      },
      {
        label: "[배교 혈맹 동료 전용 · 권위 판정] 혈맹을 맺은 타락 형제와 양면 포위 강습을 펼쳐 약탈품 분배권을 독식한다",
        req: { allTags: ["bond_heretic_pact"] },
        check: { stat: "Inf", diff: 5 },
        success: {
          text: "혈맹 동료가 호위함의 시선을 붙드는 사이 그대가 보급선 함교를 완벽히 장악했다. 워밴드 내부의 야심가들이 감히 고개를 들지 못했다.",
          stats: { Inf: 8, WS: 5, WP: 4 },
          corruption: 4,
          align: { ruthless: 7 }
        },
        fail: {
          text: "약탈 직후 전리품 지분을 두고 혈맹 동료와 신경전이 벌어졌으나, 필요한 탄약과 연료만큼은 손에 쥐고 물러났다.",
          stats: { Inf: 3, WP: 2 },
          corruption: 3
        }
      },
      {
        label: "무리한 함대 교전을 피하고 외곽 보급정의 연료와 탄약 상자만 신속히 털어 낸 뒤 어둠 속으로 사라진다",
        effect: {
          text: "호위함의 주포가 사거리에 들기 전 필요한 군수품만 정확히 챙겨 철수했다. 백 년을 버티는 배신자는 언제나 생존과 실리를 먼저 계산한다.",
          stats: { WP: 3, Ag: 2, Int: 2 },
          corruption: 2,
          align: { ruthless: 4 }
        }
      }
    ],
    source: "Codex: Chaos Space Marines / Night Lords Omnibus"
  },
  {
    id: "ev_s27_mid_15",
    title: "홀리 시노드의 진홍 탄핵 — 대교구 십일조와 이단 고발",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["ecclesiarchy_cardinal"]
    },
    reqLabel: "직군: 성역 추기경",
    weight: 36,
    logPremise: "테라 홀리 시노드 의사당에서 정적 추기경이 그대의 대교구를 향해 이단적 십일조 유용 의혹을 제기했다.",
    text: "테라로 소집된 홀리 시노드의 대리석 의사당에 진홍빛 법의의 추기경들이 도열한 가운데, 차기 총대주교 후보를 노리는 정적 추기경이 돌연 그대의 대교구를 향해 이단적 십일조 유용 의혹을 제기했다. 그대가 변경 성전 방어와 순례자 구호소에 전용한 성당 기금을 '교리 허가 없는 사적 군비 조성'이라 몰아세우며, 방청석 상단에 배석한 오르도 헤레티쿠스 감찰관의 시선을 끌어들이는 치밀한 정쟁이다. 성역 최고위 성직자로서 흔들림 없는 위엄과 서늘한 정치력으로 이 공세를 꺾어야 한다.",
    choices: [
      {
        label: "[추기경 전용 · 권위 판정] 상석에서 진홍 인장을 내리치며 정적 대교구의 미납 십일조 원장을 공개해 즉석 역탄핵을 선포한다",
        req: { allTags: ["cardinal"] },
        check: { stat: "Inf", diff: -8 },
        success: {
          text: "수년간 모아 둔 정적 파벌의 사치 회계 원장이 의사당 전체에 낭독되자 탄핵안은 단숨에 뒤집혔다! 시노드 원로들이 그대의 위엄 앞에 일제히 고개를 숙였다.",
          stats: { Inf: 10, Int: 6, WP: 5 },
          faith: 6,
          align: { dogmatic: 6, ruthless: 4 }
        },
        fail: {
          text: "정적 파벌이 미리 서류를 감춰 완전한 실각까지는 몰아붙이지 못했으나, 근거 없는 이단 혐의만큼은 단호히 기각시켰다.",
          stats: { Inf: -3, Fel: -2 },
          faith: 2
        }
      },
      {
        label: "[교섭 판정] 변경 성전 주교들과 순례단 대표들을 품격 있는 설교로 규합해 고발안을 만장일치로 철회시킨다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "대리석 회랑을 울리는 장엄한 연설에 중도파 주교들이 전원 기립해 박수를 보냈다. 정적 추기경은 창백한 얼굴로 고발서를 거두어들였다.",
          stats: { Fel: 9, Inf: 8, WP: 4 },
          faith: 8,
          align: { humane: 7, dogmatic: 3 }
        },
        fail: {
          text: "보수파 원로 몇 명이 절차 위반을 트집 잡아 표결이 지연되었으나, 성역 신도들의 지지를 발판으로 위기를 넘겼다.",
          stats: { Fel: 4, Inf: -2 },
          faith: 4
        }
      },
      {
        label: "[의지 판정] 오르도 헤레티쿠스 감찰관 입회 아래 공개 교리 변론과 대교구 전면 감사를 자청해 순결을 입증한다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "한 치의 숨김도 없는 정통 교리 변론과 투명한 성전 회계 공개에 감찰관이 깊은 경의를 표했다. 성역에서 가장 청렴한 추기경으로 추앙받게 되었다.",
          stats: { WP: 8, Inf: 7, Int: 5 },
          faith: 10,
          addTags: ["inquisition_favor"],
          align: { dogmatic: 8 }
        },
        fail: {
          text: "감사가 길어지며 대교구 행정이 한동안 묶이는 고초를 겪었으나, 끝내 이단 혐의가 조작이었음을 입증해 냈다.",
          stats: { WP: 4, Inf: -2 },
          faith: 5
        }
      },
      {
        label: "대교구 십일조의 일부를 시노드 공동 성전 기금으로 출연하는 정치적 타협으로 정쟁을 조용히 봉합한다",
        effect: {
          text: "불필요한 교단 분열을 막고 대교구의 핵심 통치권을 지켜 냈다. 황금과 진홍의 의사당에서는 때로 꺾이지 않는 유연함이 가장 무거운 권위다.",
          stats: { Inf: 4, Fel: 4, Int: 3 },
          faith: 3,
          align: { humane: 3, dogmatic: 2 }
        }
      }
    ],
    source: "Lexicanum: Cardinal & Holy Synod / Dark Heresy: Blood of Martyrs"
  },
  {
    id: "ev_s27_mid_16",
    title: "상충하는 궤도 강하 지령 — 템페스투스 프라임의 이중 명령",
    category: "계급 심화",
    once: true,
    req: {
      anyCareers: ["tempestus_prime_cmd"]
    },
    reqLabel: "직군: 템페스투스 프라임",
    weight: 36,
    logPremise: "강습 순양함 출격을 5분 앞두고 지휘 단말기에 두 개의 최고 등급 암호 지령이 동시에 떨어졌다.",
    text: "제국 해군 강습 순양함의 출격 격납고에서 발키리 강습정과 그라브-슈트 강하 출격이 5분 앞으로 다가온 찰나, 지휘 단말기에 두 개의 최고 등급 암호 지령이 동시에 떨어졌다. 성역 군사령부는 적 대공 포대 중앙 통제실에 전 병력을 일제 강하하라고 명했고, 오르도 헤레티쿠스 파견 대표자는 같은 시각 12킬로미터 떨어진 적 배교 사령관의 탈출 셔틀부터 참수하라는 우선 징발 코드를 송출했다. 대공 화망이 하늘을 메우는 가운데, 프라임의 지휘봉이 어느 좌표를 가리키느냐에 작전 전체의 운명이 갈린다.",
    choices: [
      {
        label: "[지성 판정] 대공 레이더 회전 주기를 역산해 2개 사이온 분대를 시차 강하시켜 두 핵심 목표를 동시 타격한다",
        check: { stat: "Int", diff: -8 },
        critSuccess: {
          text: "초 단위로 설계한 시차 강하가 적 방공망을 완벽히 농락했다! 통제실 점령과 배교 사령관 참수를 6분 만에 완수하며 과거의 포탄 충격마저 극복하고 백전노장의 전술안을 각성했다.",
          stats: { Int: 9, BS: 6, Inf: 9 },
          faith: 5,
          removeTags: ["shell_shocked"],
          addTags: ["tactician_eye"],
          align: { dogmatic: 6, humane: 4 }
        },
        success: {
          text: "두 분대의 완벽한 교차 강습이 양쪽 목표를 모두 제압했다! 사령부와 이단심문소 대표자 모두 프라임의 치밀한 지휘에 찬사를 보냈다.",
          stats: { Int: 8, BS: 5, Inf: 7 },
          align: { dogmatic: 5 }
        },
        fail: {
          text: "분산된 화력이 대공 화망에 가로막혀 강하 도중 큰 충격을 입었다. 주요 목표 하나는 겨우 타격했으나 소대 손실이 뼈아팠다.",
          wounds: -16,
          stats: { Int: 3, Inf: -3 }
        },
        critFail: {
          text: "강습정 바로 옆에서 대공 포탄이 연속 작렬하며 통신망이 끊기고 기체가 추락 직전까지 흔들렸다! 겨우 탈출했으나 극심한 충격 속에 포탄 충격이 깊게 각인되었다.",
          wounds: -24,
          stats: { WP: -4, Inf: -5 },
          addTags: ["shell_shocked"]
        }
      },
      {
        label: "[의지 판정] 성역 군사령부의 원 작전 명령을 고수하며 대공 화망 중심부로 정면 강습을 감행한다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "적 대공 포대의 폭풍을 정면으로 뚫고 통제실을 장악해 아군 본대 강하로를 활짝 열었다. 사령부는 최고의 군공 훈장을 수여했다.",
          stats: { WP: 8, BS: 5, Inf: 7 },
          faith: 4,
          align: { dogmatic: 7 }
        },
        fail: {
          text: "치열한 대공 포화에 갑주가 찢기며 부상을 입었으나, 끝내 통제실 동력선만은 폭파해 임무를 완수했다.",
          wounds: -18,
          stats: { WP: 4, T: 3 }
        }
      },
      {
        label: "[사이온 이력 · 권위 판정] 이단심문소 우선 징발 코드를 집행해 배교 사령관을 참수하고 사령부의 문책을 정면 돌파한다",
        req: { allTags: ["scion"] },
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "탈출 직전의 배교 사령관을 완벽히 사살하고 암호 작전도를 노획했다! 이단심문소의 강력한 엄호 아래 사령부도 불만을 접었다.",
          stats: { Inf: 8, BS: 6, Ag: 4 },
          addTags: ["inquisition_favor"],
          align: { ruthless: 5, dogmatic: 4 }
        },
        fail: {
          text: "배교 사령관은 처단했으나 대공 포대 제압이 늦어져 사령부 장성들의 서릿발 같은 견책 보고서를 받아야 했다.",
          stats: { Inf: -3, BS: 4 }
        }
      },
      {
        label: "궤도 함대 지휘부에 상충 명령의 공식 우선순위 재확인을 요청하며 소대의 무의미한 출혈을 막는다",
        effect: {
          text: "10분의 확인 대기 끝에 사령부와 심문소의 통합 좌표가 하달되었다. 절제된 절차 준수 덕분에 정예 사이온 소대를 온전히 보전한 채 강하에 나섰다.",
          stats: { WP: 3, Int: 3, Inf: 2 },
          align: { dogmatic: 3, humane: 2 }
        }
      }
    ],
    source: "Codex: Militarum Tempestus / Lexicanum: Tempestor Prime"
  }
];
