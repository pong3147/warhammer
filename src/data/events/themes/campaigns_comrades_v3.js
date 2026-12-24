// 분기 사건 — v3.0 Phase 2: 전역 정박 중 전술·보급·신앙·전우 분기(8종) · 전역 귀환 후일담(6종) · 혈맹 및 전우의 유품(4종)
export default [
  // === Part 1: 전역 정박 중(campaign_active) 전술 · 보급 · 신앙 · 정비 · 신병 · 전우 사건 (8종) ===
  {
    id: "ev_v3_camp_01",
    title: "젖은 참호의 반합 — 비축 식량과 여과지 배분",
    category: "전역 전선",
    once: true,
    req: {
      allTags: ["campaign_active"],
      maxSocialTier: "common",
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "astartes", "grey_knight", "dreadnought", "heretic"]
    },
    reqLabel: "이력: 전역 파병 복무 중 · 일반 시민 이하 · 비초인·비이단",
    weight: 38,
    text: "사흘째 빗물이 고인 전방 참호에서 전투 식량 보급이 끊겼다. 함께 배치된 무명 전우는 젖은 방독면 여과지와 마지막 건빵 봉지를 내려다보며 기침을 삼켰다. 탄약 상자 뒤에서는 굶주린 소총수들이 말없이 지휘 신호를 기다리고 있다. 남은 비상 물자를 어떻게 나눌지 정해야 한다.",
    choices: [
      {
        label: "[강인 판정] 내 비상 식량과 마른 여과포를 전우에게 덜어 주고 밤새 보초를 선다",
        check: { stat: "T", diff: 0 },
        critSuccess: {
          text: "추위와 허기를 버텨 낸 덕분에 분대원들이 다시 일어서며 전우와의 신뢰가 깊게 굳어졌다.",
          comradeTrustDelta: 2,
          stats: { T: 3, WP: 3 },
          align: { humane: 5 }
        },
        success: {
          text: "반쯤 나눈 건빵과 여과포가 긴 밤을 버티게 해 주었고, 전우가 말없이 탄창 하나를 건넸다.",
          comradeTrustDelta: 1,
          stats: { T: 2, WP: 2 },
          align: { humane: 4 }
        },
        fail: {
          text: "젖은 공기와 허기에 시달린 채 교대를 서다 쓰러졌고, 폐부에 거친 쇳소리가 영구히 남았다.",
          wounds: -12,
          addTags: ["scar_trench_lung"]
        },
        critFail: {
          text: "빗물 속 유독 매연을 그대로 마신 채 탈진해 후송되었고, 지워지지 않는 호흡 손상이 자리 잡았다.",
          wounds: -18,
          addTags: ["scar_trench_lung", "chronic_toxins"]
        }
      },
      {
        label: "[지성 판정] 탄약 궤짝 밑의 비상 대장을 점검해 소대 단위로 배급량을 다시 짠다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "흘러내린 보급표를 재정리해 사흘 치 몫을 고르게 확보하자, 전우가 안도하며 고개를 끄덕였다.",
          comradeTrustDelta: 1,
          stats: { Int: 3, Inf: 2 },
          align: { humane: 2 }
        },
        fail: {
          text: "삭감된 배급량에 불만을 품은 분대원들과 언성이 높아지며 주변의 원한을 샀다.",
          wounds: -4,
          reckoning: { rivals: 6 },
          stats: { Inf: -2 }
        }
      },
      {
        label: "전투 규율대로 개인 비상 식량만 지키고 다음 수송 차량이 오기를 기다린다",
        effect: {
          text: "개인 몫을 단단히 봉해 두고 묵묵히 대기했으나, 곁을 지키던 전우의 눈빛이 차갑게 식었다.",
          comradeTrustDelta: -1,
          stats: { T: 1, WP: 1 },
          align: { ruthless: 2 }
        }
      }
    ],
    source: "Codex: Astra Militarum / Imperial Munitorum Field Manual"
  },
  {
    id: "ev_v3_camp_02",
    title: "끊긴 야간 보급선 — 포병 신관과 장부의 공백",
    category: "전역 전선",
    once: true,
    req: {
      allTags: ["campaign_active"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "heretic", "astartes", "grey_knight", "dreadnought", "living_saint", "high_lord_terra"]
    },
    reqLabel: "이력: 전역 파병 복무 중 · 필멸자 · 크리그·초인·고위 테라 영주·이단 제외",
    weight: 36,
    text: "아드미니스트라툼 수송 전표의 착오로 전방 포대의 신관과 예비 부품이 엉뚱한 구역으로 빠졌다. 다음 포격 파상까지 반나절밖에 남지 않은 상황에서, 동행한 전우는 정식 재청구로는 늦는다고 보고한다. 군수 규율과 눈앞의 방어선 사이에서 결정을 내려야 한다.",
    choices: [
      {
        label: "[지성 판정] 후방 보급창의 인수 번호를 재편해 긴급 탄약 차량을 전선으로 돌린다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "위조와 다름없는 급행 전표였으나 신관이 제때 도착해 포대를 살렸고, 전우와의 결속이 단단해졌다.",
          comradeTrustDelta: 1,
          stats: { Int: 3, Inf: 2 }
        },
        fail: {
          text: "아드미니스트라툼 감찰 서기관이 누락된 인수증을 적발해 상부 감시와 변제 책임이 한꺼번에 덮쳤다.",
          reckoning: { scrutiny: 9, debt: 5 },
          stats: { Inf: -2 }
        },
        critFail: {
          text: "군수 횡령 의혹이 공식 문건에 등재되며 무거운 벌금 채무와 엄중한 감시가 뒤따르게 되었다.",
          reckoning: { scrutiny: 14, debt: 8 },
          addTags: ["imperial_debt"],
          stats: { Inf: -4 }
        }
      },
      {
        label: "[교섭 판정] 인접 연대 병참관과 접촉해 예비 추진제를 맞교환하는 협정을 맺는다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "솔직한 현황 공유와 약속으로 추진제 네 상자를 확보하며 전방 화력을 유지해 냈다.",
          comradeTrustDelta: 1,
          stats: { Fel: 3, Inf: 2 },
          align: { humane: 2 }
        },
        fail: {
          text: "상대 연대가 불균형한 거래를 빌미로 책임을 전가하며 깊은 반감을 남겼다.",
          reckoning: { rivals: 8 },
          comradeTrustDelta: -1,
          stats: { Fel: -2 }
        }
      },
      {
        label: "규정된 보급 순서를 따르며 제한 사격 명령을 하달해 탄약을 아낀다",
        effect: {
          text: "절차는 지켰지만 포격 공백이 길어지면서 현장의 원망이 곁에 있던 전우에게도 번졌다.",
          comradeTrustDelta: -1,
          stats: { WP: 2 },
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Departmento Munitorum / The Imperial Infantryman's Uplifting Primer"
  },
  {
    id: "ev_v3_camp_03",
    title: "터진 프로메튬 배관 — 전선 발전기와 성유의 기도",
    category: "전역 전선",
    once: true,
    req: {
      allTags: ["campaign_active"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "heretic", "astartes", "grey_knight", "dreadnought", "living_saint"]
    },
    reqLabel: "이력: 전역 파병 복무 중 · 필멸자 · 초인·성인·이단 제외",
    weight: 34,
    text: "근접 낙탄의 충격으로 전방 조명과 통신기를 먹여 살리는 발전기실의 프로메튬 배관이 찢어졌다. 뜨거운 증기와 기름 연기가 자욱한 가운데, 전우는 차단 레버를 붙잡고 이쪽의 정비 신호만 기다린다. 불길이 탄약 적치대로 번지기 전에 조치해야 한다.",
    choices: [
      {
        label: "[지성 판정] 성유를 바른 밀봉 쐐기를 우회 밸브에 박아 넣어 압력을 낮춘다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "정확한 타이밍에 차단 밸브를 잠그며 통신망을 살려 냈고, 전우가 뜨거운 숨을 토하며 경례했다.",
          comradeTrustDelta: 1,
          stats: { Int: 4, T: 1 }
        },
        fail: {
          text: "분출한 프로메튬 화염이 어깨와 얼굴을 휩쓸어 지워지지 않는 화상 낙인이 남았다.",
          wounds: -14,
          addTags: ["scar_burn_brand"]
        },
        critFail: {
          text: "역화 폭발이 정비실 전체를 삼키며 깊은 화상 낙인과 매연으로 망가진 폐를 안게 되었다.",
          wounds: -20,
          addTags: ["scar_burn_brand", "scar_trench_lung"]
        }
      },
      {
        label: "[강인 판정] 뒤틀린 방화 격문을 힘으로 뜯어 열고 그을린 탄약 궤짝을 끌어낸다",
        check: { stat: "T", diff: 0 },
        success: {
          text: "불길 속에서도 물자를 지켜 냈고, 화상을 무릅쓴 모습에 전우가 든든히 뒤를 따랐다.",
          comradeTrustDelta: 1,
          stats: { T: 3, WS: 2 }
        },
        fail: {
          text: "뜨거운 철판에 팔뚝이 데이고 폭발 열기에 밀려나 영구적인 화상 흉터를 입었다.",
          wounds: -12,
          addTags: ["scar_burn_brand"]
        }
      },
      {
        label: "연쇄 폭발을 막기 위해 발전기실을 봉쇄하고 야간 통신을 예비 전지로 돌린다",
        effect: {
          text: "화재는 차단했지만 설비 손실에 대한 복구 부담과 전우와의 어색한 침묵이 남았다.",
          comradeTrustDelta: -1,
          reckoning: { debt: 4 },
          stats: { Int: 1 }
        }
      }
    ],
    source: "Codex: Adeptus Mechanicus / Only War"
  },
  {
    id: "ev_v3_camp_04",
    title: "탄흔 묻은 성가 — 포성 속의 간이 기도회",
    category: "전역 전선",
    once: true,
    req: {
      allTags: ["campaign_active"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "heretic", "astartes", "grey_knight", "dreadnought", "living_saint", "high_lord_terra"]
    },
    reqLabel: "이력: 전역 파병 복무 중 · 필멸자 · 초인·고위 테라 영주·이단 제외",
    weight: 33,
    text: "먼지 가루가 쏟아지는 엄폐호 안으로 끊임없는 포격 소리가 스며든다. 연이은 야간 경계에 지친 병사들이 굳은 표정으로 아퀼라 표식만 만지작거리고, 전우도 초점 없는 눈으로 벽을 기대어 앉아 있다. 흔들리는 전열의 사기를 어떻게 다잡을지 정해야 한다.",
    choices: [
      {
        label: "[의지 판정] 포성을 덮을 만큼 단호한 목소리로 황제께 올리는 찬가를 선창한다",
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "엄폐호를 울린 장엄한 찬가가 병사들의 떨림을 씻어 내며, 오랜 포탄 충격을 떨치고 강철 같은 배짱이 뿌리내렸다.",
          comradeTrustDelta: 2,
          faith: 10,
          removeTags: ["shell_shocked"],
          addTags: ["iron_nerves"],
          stats: { WP: 5 }
        },
        success: {
          text: "짧은 성가가 병사들의 떨림을 가라앉혔고, 전우도 눈빛을 추스르며 총열을 고쳐 쥐었다.",
          comradeTrustDelta: 1,
          faith: 7,
          stats: { WP: 3 }
        },
        fail: {
          text: "직격탄의 진동이 천장을 흔들며 찬가가 끊겼고, 귓가의 충격과 패배감이 신앙을 깎아 내렸다.",
          wounds: -10,
          faith: -6,
          stats: { WP: -2 }
        }
      },
      {
        label: "[교섭 판정] 아껴 둔 기도용 밀랍 초를 나누며 겁먹은 대원들의 안부를 낮게 살핀다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "작은 불빛 아래 짧은 침묵을 나눈 것만으로 대열이 안정되고 전우의 신임이 깊어졌다.",
          comradeTrustDelta: 1,
          faith: 5,
          stats: { Fel: 3 },
          align: { humane: 4 }
        },
        fail: {
          text: "감찰 장교가 무단 등화 사용과 기강 해이를 문제 삼으며 보고서에 경고 문구를 적었다.",
          faith: -4,
          reckoning: { scrutiny: 6 },
          stats: { Fel: -2 }
        }
      },
      {
        label: "빛과 소리가 적 관측병을 부르지 않도록 즉시 침묵과 소등 명령을 유지한다",
        effect: {
          text: "피격 위험은 줄였으나 엄폐호 안의 냉랭한 정적이 신앙의 온기를 조금 식혔다.",
          faith: -2,
          stats: { Int: 2, WP: 1 },
          align: { ruthless: 2 }
        }
      }
    ],
    source: "Codex: Adepta Sororitas / Gaunt's Ghosts"
  },
  {
    id: "ev_v3_camp_05",
    title: "누런 안개의 포격 — 찢어진 방독면 관",
    category: "전역 전선",
    once: true,
    req: {
      allTags: ["campaign_active"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "astartes", "grey_knight", "dreadnought", "heretic"]
    },
    reqLabel: "이력: 전역 파병 복무 중 · 필멸자 · 비초인·비이단",
    weight: 35,
    text: "아침 안개와 섞인 화학 포탄이 전방 구역에 터지며 코를 찌르는 매연이 참호 도랑을 메웠다. 경보 호각이 울린 순간, 파편에 맞은 전우의 방독면 연결관이 찢어지며 숨을 헐떡인다. 예비 관은 하나뿐이고 대피선까지는 아직 스무 걸음이 넘는다.",
    choices: [
      {
        label: "[강인 판정] 내 예비 밀봉포를 전우의 면갑에 덮고 숨을 참은 채 엄폐호까지 끌고 간다",
        check: { stat: "T", diff: -5 },
        success: {
          text: "타는 듯한 목구멍을 참으며 전우를 안전 구역에 눕혔고, 두 사람 사이에 끊기지 않을 의리가 맺어졌다.",
          comradeTrustDelta: 1,
          stats: { T: 3, WP: 3 },
          align: { humane: 4 }
        },
        fail: {
          text: "전우는 간신히 끌어냈으나 유독 가스를 깊게 들이마셔 치유할 수 없는 참호 폐 손상이 남았다.",
          wounds: -16,
          addTags: ["scar_trench_lung"]
        },
        critFail: {
          text: "가스 연무 속에서 의식을 잃고 후송된 끝에, 평생 멎지 않는 기침과 독소 후유증을 떠안았다.",
          wounds: -22,
          addTags: ["scar_trench_lung", "chronic_toxins"]
        }
      },
      {
        label: "[지성 판정] 신호탄 열기를 이용해 침수 도랑 쪽으로 대류를 일으켜 독가스를 밀어낸다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "상승 기류를 만든 덕에 숨 쉴 틈이 열리며 분대가 가벼운 기침만으로 위기를 넘겼다.",
          comradeTrustDelta: 1,
          stats: { Int: 3, T: 1 }
        },
        fail: {
          text: "바람 방향이 뒤바뀌어 독성 구름을 그대로 뒤집어쓰며 폐부가 깊게 상했다.",
          wounds: -12,
          addTags: ["scar_trench_lung"]
        }
      },
      {
        label: "화학전 교범대로 개인 면갑을 조이고 즉시 후방 차단벽으로 물러난다",
        effect: {
          text: "지침대로 후방에 도착해 목숨은 건졌으나, 늦게 합류한 전우와의 거리가 돌이킬 수 없이 벌어졌다.",
          wounds: -5,
          comradeTrustDelta: -1,
          align: { ruthless: 3 }
        }
      }
    ],
    source: "Imperial Armour Volume 5: The Siege of Vraks"
  },
  {
    id: "ev_v3_camp_06",
    title: "무너진 포위망 — 포화 속의 고립 신호",
    category: "전역 전선",
    once: true,
    req: {
      allTags: ["campaign_active"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "dreadnought", "heretic"]
    },
    reqLabel: "이력: 전역 파병 복무 중 · 비드레드노트·비악마·비이단 · 쿠스토데스 제외",
    weight: 37,
    text: "집중 포격이 엄폐벽을 날려 버리며 무명 전우가 무너진 철판 아래 깔렸다. 적 관측병이 이미 구역을 포착해 보정탄을 떨어뜨리는 중이다. 뛰어들면 구출의 틈은 보이지만, 한 발만 어긋나도 두 사람 모두 파편의 밥이 되고 만다.",
    choices: [
      {
        label: "[백병 판정] 파편비를 뚫고 철판 밑으로 기어들어 전우를 직접 끌어낸다",
        check: { stat: "WS", diff: -10 },
        success: {
          text: "부서진 철재를 젖히고 전우를 어깨에 메어 돌아오자, 피투성이의 손이 굳게 맞잡혔다.",
          comradeTrustDelta: 2,
          wounds: -8,
          stats: { WS: 3, WP: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "손끝이 닿기 직전 직격탄이 앞을 갈랐다. 전우는 산화했고, 잘려 나간 신경 자리에 지워지지 않는 환상통이 남았다.",
          wounds: -18,
          comradeDied: true,
          addTags: ["scar_phantom_pain"]
        },
        critFail: {
          text: "연속 포격 속에서 끝내 전우를 잃었고, 큰 부상과 환상통, 거동에 지장을 주는 불구까지 입었다.",
          wounds: -24,
          comradeDied: true,
          addTags: ["scar_phantom_pain", "crippled_limb"]
        }
      },
      {
        label: "[사격 판정] 적 저격 지점에 제압 사격을 퍼부으며 견인 줄로 전우를 당겨 온다",
        check: { stat: "BS", diff: -5 },
        success: {
          text: "연속 사격이 적의 고개를 눌러 준 사이 견인 줄이 무사히 전우를 참호 안쪽으로 끌어당겼다.",
          comradeTrustDelta: 1,
          stats: { BS: 3, Ag: 2 }
        },
        fail: {
          text: "줄이 끊어지며 포탄이 전우의 곁에 꽂혔다. 살아남은 팔에 남은 파편 자국이 환상통을 끊임없이 부른다.",
          wounds: -14,
          comradeDied: true,
          addTags: ["scar_phantom_pain"]
        }
      },
      {
        label: "사격 구역을 유지한 채 전우에게 교정 포격 전까지 자리를 지키라 명령한다",
        effect: {
          text: "방어선은 무너지지 않았으나 끝내 무전기가 침묵했다. 냉혹한 교범의 대가가 무겁게 가슴을 눌렀다.",
          comradeDied: true,
          stats: { Int: 2, WP: -2 },
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Codex: Space Marines / Imperial Guard: Fifteen Hours"
  },
  {
    id: "ev_v3_camp_07",
    title: "신병의 첫 야간 경계 — 빗나간 조명탄",
    category: "전역 전선",
    once: true,
    req: {
      allTags: ["campaign_active"],
      maxSocialTier: "common",
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "astartes", "grey_knight", "dreadnought", "heretic"]
    },
    reqLabel: "이력: 전역 파병 복무 중 · 일반 시민 이하 · 비초인·비이단",
    weight: 31,
    text: "징집된 지 한 달도 안 된 어린 전우가 어둠 속 그림자에 놀라 허공으로 조명탄을 오발했다. 붉은 불빛이 아군 참호 선까지 드러내자, 뒤쪽 경계선에서 헌병 장교의 호각이 날카롭게 울렸다. 이 실수를 어떻게 수습할지 즉각 판단해야 한다.",
    choices: [
      {
        label: "[교섭 판정] 신병을 진정시키며 정찰 표식 확인용 발사였다고 당직 일지에 둘러댄다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "차분한 보고가 헌병 장교의 의심을 잠재웠고, 눈물이 그렁그렁하던 신병이 깊이 고개를 숙였다.",
          comradeTrustDelta: 1,
          stats: { Fel: 3, WP: 2 },
          align: { humane: 4 }
        },
        fail: {
          text: "장교가 일지의 모순을 눈치채며 허위 보고 혐의로 감시 명단에 올렸다.",
          reckoning: { scrutiny: 8 },
          wounds: -4,
          stats: { Fel: -2 }
        }
      },
      {
        label: "[민첩 판정] 걸린 신호탄 탄피를 빼내고 타오르는 불씨를 흙으로 즉각 덮어 버린다",
        check: { stat: "Ag", diff: -5 },
        success: {
          text: "적 저격수가 조준을 맞추기 전에 불빛을 꺼 버리며 전우의 실수를 매끄럽게 수습했다.",
          comradeTrustDelta: 1,
          stats: { Ag: 3, BS: 2 }
        },
        fail: {
          text: "폭주한 백린 불꽃이 손등과 손목에 튀어 깊고 지워지지 않는 화상 낙인을 남겼다.",
          wounds: -10,
          addTags: ["scar_burn_brand"]
        }
      },
      {
        label: "규율대로 오발 사실을 그대로 적어 감찰 장교에게 신병을 인계한다",
        effect: {
          text: "엄정한 처리는 지휘부의 인정을 얻었으나, 주변 병사들의 차가운 눈길과 전우의 실망이 남았다.",
          comradeTrustDelta: -1,
          reckoning: { rivals: 4 },
          stats: { Inf: 2 },
          align: { dogmatic: 3 }
        }
      }
    ],
    source: "Gaunt's Ghosts: First and Only / Imperial Guard Lore"
  },
  {
    id: "ev_v3_camp_08",
    title: "야습의 끝자락 — 적 지휘소의 암호 서류철",
    category: "전역 전선",
    once: true,
    req: {
      allTags: ["campaign_active"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "dreadnought", "heretic"]
    },
    reqLabel: "이력: 전역 파병 복무 중 · 비드레드노트·비악마·비이단 · 쿠스토데스 제외",
    weight: 34,
    text: "기습 끝에 탈환한 적의 야전 지휘소에 통신 암호철과 온전한 보급품이 그대로 남아 있다. 퇴로 쪽에서 적 증원군의 엔진음이 다가오는 가운데, 동행한 전우는 서류철을 챙기느냐 시설째 폭파하느냐의 명령을 재촉한다.",
    choices: [
      {
        label: "[백병 판정] 전우와 안쪽 막사로 돌입해 저항하는 통신병을 제압하고 암호철을 회수한다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "단숨에 내부를 정리해 귀중한 암호철을 손에 넣었고, 전우와의 합도 완벽하게 맞아떨어졌다.",
          comradeTrustDelta: 1,
          stats: { WS: 4, Inf: 3 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "함정 수류탄이 문턱에서 터지며 전열이 흐트러졌고, 파편이 뼈에 남아 환상통을 남겼다.",
          wounds: -15,
          addTags: ["scar_phantom_pain"],
          reckoning: { rivals: 5 }
        }
      },
      {
        label: "[권위 판정] 노획물 목록을 봉인해 사적인 착복 없이 사령부에 전량 보고한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "투명한 보고가 본부 장교들의 신뢰를 얻었고, 전우도 떳떳한 공훈을 함께 나눴다.",
          comradeTrustDelta: 1,
          stats: { Inf: 4, WP: 2 },
          faith: 3
        },
        fail: {
          text: "훼손된 봉인 인장 탓에 불필요한 의혹만 키우며 감시와 경쟁자의 견제를 동시에 불러왔다.",
          reckoning: { scrutiny: 6, rivals: 5 },
          stats: { Inf: -2 }
        }
      },
      {
        label: "소이탄으로 탄약고와 서류를 한꺼번에 태우고 전우와 신속히 철수한다",
        effect: {
          text: "적이 활용할 물자를 깔끔히 지워 버렸으며, 두 사람 모두 온전한 몸으로 복귀했다.",
          stats: { T: 1, Int: 1 },
          faith: 2
        }
      }
    ],
    source: "Codex: Astra Militarum / Sabbat Worlds Crusade"
  },

  // === Part 2: 전역 귀환 · 종전 후유증 · 전역별 정박 회고 사건 (6종) ===
  {
    id: "ev_v3_camp_09",
    title: "브락스 참호의 잔향 — 빗소리와 방독면 버클",
    category: "전역 후일담",
    once: true,
    req: {
      allTags: ["campaign_vraks"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "astartes", "grey_knight", "dreadnought", "living_saint"]
    },
    reqLabel: "이력: 브락스 공성전 정박 이력 · 필멸자 · 초인·성인 제외",
    weight: 34,
    text: "거센 비가 철제 지붕을 때릴 때마다 끝없이 이어지던 브락스 참호의 유황 냄새가 되살아난다. 오래전 전역에서 벗어났지만 손가락은 여전히 습관처럼 방독면 여과기의 버클부터 더듬는다. 쏟아지는 빗속에서 지나간 공성전의 그림자를 어떻게 다스릴지 정해야 한다.",
    choices: [
      {
        label: "[의지 판정] 낡은 참호 장비를 말없이 분해하고 손질하며 흔들리는 호흡을 다잡는다",
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "차가운 철제 부품에 쏠린 집중력이 빗소리의 환청을 지워 내며, 참호의 트라우마가 걷히고 무딘 강철의 심지가 단단히 굳었다.",
          stats: { WP: 6, T: 3 },
          removeTags: ["shell_shocked"],
          addTags: ["iron_nerves"]
        },
        success: {
          text: "묵묵한 정비 끝에 맥박이 고요해지며 공성전의 악몽이 조금은 옅어졌다.",
          stats: { WP: 4, T: 2 },
          removeTags: ["shell_shocked"]
        },
        fail: {
          text: "천둥소리에 지난 폭격의 환청이 겹쳐 들리며 밤을 꼴딱 지새우고 심신이 깎였다.",
          wounds: -6,
          faith: -3,
          stats: { WP: -2 }
        }
      },
      {
        label: "[강인 판정] 인근 신병들에게 배수로 점검법과 방독면 밀폐 요령을 몸소 가르친다",
        check: { stat: "T", diff: 0 },
        success: {
          text: "데스 코어 오브 크리그가 지켜 냈던 참호 규율을 전수하며 참전 경험이 값진 교훈으로 남았다.",
          stats: { T: 3, Inf: 4 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "연습 연막을 무리하게 들이마시며 참호에서 버텼던 폐부에 영구적인 손상이 덧씌워졌다.",
          wounds: -8,
          addTags: ["scar_trench_lung"]
        }
      },
      {
        label: "추모 명부에 참호 구역 번호만 간결히 남기고 조용히 복무로 돌아간다",
        effect: {
          text: "말없는 기록 하나를 덧붙인 것만으로 지난날의 무거운 빚을 조금 덜어 냈다.",
          faith: 3,
          stats: { WP: 2 }
        }
      }
    ],
    source: "Imperial Armour Volume 5-7: The Siege of Vraks"
  },
  {
    id: "ev_v3_camp_10",
    title: "사바트 성전의 낡은 지휘도 — 타니스와 잿더미의 서명",
    category: "전역 후일담",
    once: true,
    req: {
      allTags: ["campaign_sabbat"],
      excludeTags: ["custodes", "daemon_prince"]
    },
    reqLabel: "이력: 사바트 성전 정박 이력 · 쿠스토데스·데몬 프린스 제외",
    weight: 34,
    text: "순례자 전령을 통해 오래전 사바트 성전에서 쓰이던 기밀 작전도가 뒤늦게 도착했다. 찢어진 여백에는 그을린 보급 서명과 함께, 타니스 퍼스트 앤드 온리 같은 정찰 부대가 지나간 비밀 우회로가 남아 있다. 빛바랜 기록을 누구의 손에 넘길지 정해야 한다.",
    choices: [
      {
        label: "[지성 판정] 지도의 암호 주석을 해독해 미회수 보급 거점 좌표를 정찰대에 전송한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "정확한 해독으로 묻혀 있던 보급 좌표가 되살아나 성역 후방 방어망 보강에 공을 세웠다.",
          stats: { Int: 4, Inf: 3 },
          align: { humane: 3 }
        },
        fail: {
          text: "옛 보안 인장이 아직 살아 있어 기밀 열람 경위를 추궁받으며 감시 압박이 늘어났다.",
          reckoning: { scrutiny: 7 },
          stats: { Int: -2 }
        }
      },
      {
        label: "[교섭 판정] 생존자 증언을 덧붙여 지나가는 성소 기록관에게 추모 문서로 맡긴다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "이름 모를 정찰병과 보급관들의 발자취가 성소 서고에 정식으로 새겨졌다.",
          faith: 6,
          stats: { Fel: 3 },
          align: { humane: 4 }
        },
        fail: {
          text: "옛 지휘 파벌이 기록 편찬 내용을 문제 삼으며 날 선 시선과 정치적 견제를 보냈다.",
          faith: -4,
          reckoning: { rivals: 5 }
        }
      },
      {
        label: "핵심 경로만 머릿속에 외워 두고 낡은 지휘도를 화로에 태워 기밀을 지킨다",
        effect: {
          text: "재가 되어 흩어지는 종이 너머로 사바트의 붉은 하늘이 스쳐 지나갔다.",
          stats: { WP: 3 },
          faith: 2
        }
      }
    ],
    source: "Gaunt's Ghosts / The Sabbat Worlds Crusade"
  },
  {
    id: "ev_v3_camp_11",
    title: "아마겟돈의 잿빛 기침 — 녹슬지 않는 쇳가루",
    category: "전역 후일담",
    once: true,
    req: {
      allTags: ["campaign_armageddon"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "astartes", "grey_knight", "dreadnought"]
    },
    reqLabel: "이력: 아마겟돈 전선 정박 이력 · 필멸자 · 비초인",
    weight: 34,
    text: "아마겟돈을 떠난 지 오래지만 장비함 뚜껑을 열 때마다 잿빛 광재 먼지와 오크 포자 냄새가 풍겨 온다. 목 안쪽을 긁는 마른 기침과 군용 투구에 밴 매연이 전선의 기억을 놓아 주지 않는다. 묵은 후유증을 어떻게 마주할지 정해야 한다.",
    choices: [
      {
        label: "[강인 판정] 투구 필터를 새로 손질하고 베테랑 구보 훈련으로 호흡을 다시 단련한다",
        check: { stat: "T", diff: -5 },
        success: {
          text: "거친 숨을 밀어내며 몸을 다시 길들인 끝에 오래 쌓였던 만성 독소마저 떨쳐 냈다.",
          stats: { T: 4, WP: 2 },
          removeTags: ["chronic_toxins"]
        },
        fail: {
          text: "무리한 훈련 중 가라앉았던 광재 분진이 기도를 자극해 지워지지 않는 참호 폐 손상으로 악화되었다.",
          wounds: -12,
          addTags: ["scar_trench_lung"]
        }
      },
      {
        label: "[권위 판정] 참전 기록을 내세워 의무관에게 정화 약제와 정밀 검진을 요청한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "전선 공훈이 인정되어 상급 정화제를 처방받았고 기력이 눈에 띄게 회복되었다.",
          wounds: 8,
          stats: { Inf: 3 }
        },
        fail: {
          text: "과중한 진료비와 행정 비용만 청구서로 돌아오며 채무와 체력 소모만 남았다.",
          reckoning: { debt: 7 },
          wounds: -6,
          stats: { Inf: -2 }
        }
      },
      {
        label: "그을린 투구를 군장 맨 밑에 봉해 두고 마른 기침을 묵묵히 감당한다",
        effect: {
          text: "소리 없는 인내 속에서 아마겟돈의 불바다가 기억 한구석에 단단히 가라앉았다.",
          stats: { WP: 2 },
          align: { dogmatic: 2 }
        }
      }
    ],
    source: "Codex: Armageddon / Helsreach"
  },
  {
    id: "ev_v3_camp_12",
    title: "카디아는 서 있다 — 보랏빛 자갈과 추모의 등불",
    category: "전역 후일담",
    once: true,
    req: {
      allTags: ["campaign_cadia"],
      minYear: 999,
      excludeTags: ["custodes", "daemon_prince"]
    },
    reqLabel: "이력: 카디아 항전 정박 이력 · 999.M41+ · 쿠스토데스·데몬 프린스 제외",
    weight: 36,
    text: "주머니에서 굴러 나온 보랏빛 자갈 조각이 불빛 아래 차갑게 반짝인다. 무너진 방벽 너머로 타오르던 하늘을 기억하는 생존자들이 오늘 밤 조용한 추모의 등불을 켜고 모인다. 카디아의 이름을 기억하는 자리에서 어떤 역할을 맡을지 정해야 한다.",
    choices: [
      {
        label: "[의지 판정] 자갈 곁에 추모등을 밝히고 살아남은 이들의 불굴의 서약을 선창한다",
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "굳건한 선창이 추모의 밤을 울리며 무너진 하늘의 악몽을 밀어내고, 어떤 붕괴에도 꺾이지 않는 담력이 깨어났다.",
          faith: 10,
          stats: { WP: 6, Inf: 4 },
          removeTags: ["shell_shocked"],
          addTags: ["iron_nerves"],
          align: { dogmatic: 4 }
        },
        success: {
          text: "짧은 구호 하나가 지친 참전용사들의 등을 곧게 펴며 신앙과 권위를 북돋웠다.",
          faith: 7,
          stats: { WP: 4, Inf: 2 },
          align: { dogmatic: 3 }
        },
        fail: {
          text: "무너진 하늘의 기억이 되살아나 목이 메었고, 침묵 속에서 마음과 신앙이 조금 무너졌다.",
          faith: -5,
          wounds: -6,
          stats: { WP: -2 }
        }
      },
      {
        label: "[교섭 판정] 젊은 대원들에게 그날 방벽에서 본 실제 교훈과 기록을 들려준다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "과장 없는 증언이 후배 병사들의 가슴에 깊게 박히며 무너진 문을 잊지 않게 해 주었다.",
          stats: { Fel: 4, Inf: 3 },
          align: { humane: 4 }
        },
        fail: {
          text: "패전의 참상을 지나치게 솔직히 말했다는 밀고가 돌며 감시 명단에 이름이 올랐다.",
          reckoning: { scrutiny: 6 },
          stats: { Fel: -2 }
        }
      },
      {
        label: "보랏빛 조각을 손바닥에 꼭 쥐어 본 뒤 새벽 경계 시간 전에 조용히 복귀한다",
        effect: {
          text: "요란한 맹세 없이도 카디아는 여전히 버틴다는 감각이 묵직하게 자리 잡았다.",
          stats: { WP: 2, T: 1 }
        }
      }
    ],
    source: "Gathering Storm I: Fall of Cadia / Cadia Stands"
  },
  {
    id: "ev_v3_camp_13",
    title: "인도미투스 성전의 인계서 — 대균열 너머의 깃발",
    category: "전역 후일담",
    once: true,
    req: {
      allTags: ["campaign_indomitus"],
      excludeTags: ["custodes", "daemon_prince"]
    },
    reqLabel: "이력: 인도미투스 성전 정박 이력 · 쿠스토데스·데몬 프린스 제외",
    weight: 34,
    text: "성전 기록관이 시카트릭스 말레딕툼 너머에서 회수한 낡은 전투 깃발의 인증 인장을 요청한다. 프라이머리스 지원군과 함께 싸웠던 기록이지만, 첨부된 전사자 명단 일부가 아드미니스트라툼 서류의 오기로 누락되어 있다. 서명 전에 어떤 결정을 내릴지 정해야 한다.",
    choices: [
      {
        label: "[권위 판정] 부대의 정식 인계서에 서명해 인도미투스 참전 공훈을 온전히 등재한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "엄정한 보증이 받아들여지며 파견대의 전적과 명예가 성전 연대기에 선명히 기록되었다.",
          stats: { Inf: 5, WP: 2 },
          faith: 4
        },
        fail: {
          text: "공훈 배분을 둘러싸고 타 부대와 마찰이 벌어지며 정적과 감시 압박이 동시에 치솟았다.",
          reckoning: { rivals: 8, scrutiny: 5 },
          stats: { Inf: -2 }
        }
      },
      {
        label: "[지성 판정] 성간 통신 암호표를 대조해 누락된 무명 전사자들의 이름을 바로잡는다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "끝까지 확인한 덕에 지워질 뻔했던 전우들의 이름이 공식 추모록에 되살아났다.",
          stats: { Int: 4, Fel: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "기밀 통신 대조 절차를 건너뛴 것이 문제가 되어 상부 감찰이 내려왔다.",
          reckoning: { scrutiny: 7 },
          stats: { Int: -2 }
        }
      },
      {
        label: "간결한 확인 인장만 남기고 공훈 다툼은 성전 기록관들에게 맡겨 둔다",
        effect: {
          text: "과한 욕심 없이 소임을 끝마친 담담한 평온이 신앙을 차분히 채워 주었다.",
          stats: { WP: 2 },
          faith: 3
        }
      }
    ],
    source: "Dawn of Fire: Avenging Son / Codex: Space Marines"
  },
  {
    id: "ev_v3_camp_14",
    title: "귀환 정거장의 묵은 군장 — 낯선 평온의 밤",
    category: "전역 후일담",
    once: true,
    req: {
      minAge: 24,
      allTags: ["campaign_veteran"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeHabitats: ["void"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "astartes", "grey_knight", "dreadnought", "schola", "living_saint"]
    },
    reqLabel: "이력: 장기 전역 베테랑 · 24세+ · 지표 필멸자 · 크리그·스콜라·초인·성인 제외",
    weight: 33,
    text: "긴 전역을 마치고 지표면 정거장으로 내려왔지만 포성이 사라진 밤이 오히려 낯설다. 군장 주머니에는 어머니가 예전에 보내왔던 접힌 편지와 전역 수당 전표가 나란히 들어 있다. 끝난 전쟁과 다시 이어 가야 할 삶 사이에서 첫걸음을 정해야 한다.",
    choices: [
      {
        label: "[교섭 판정] 귀환병 창구를 찾아가 제대 동기들의 숙소와 연금 처리를 함께 요구한다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "끈질긴 설득 끝에 동기들의 수당이 제때 지급되었고 참전용사들 사이에 신망이 높아졌다.",
          stats: { Fel: 4, Inf: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "행정의 냉대와 수수료 떠넘기기에 부딪혀 빚과 적의만 떠안고 물러났다.",
          reckoning: { debt: 6, rivals: 4 },
          stats: { Fel: -2 }
        }
      },
      {
        label: "[의지 판정] 녹슨 참호 단검을 추모비 아래 놓고 군화를 벗은 채 평온한 잠을 청한다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "몇 년 만에 군장 없이 눈을 감는 데 성공하며 오래된 포탄 충격이 한결 가벼워졌다.",
          stats: { WP: 4, T: 2 },
          removeTags: ["shell_shocked"]
        },
        fail: {
          text: "정적 속에서 되살아난 환영에 가위눌린 끝에 지친 신경에 포탄 충격이 깊게 새겨졌다.",
          wounds: -6,
          stats: { WP: -2 },
          addTags: ["shell_shocked"]
        }
      },
      {
        label: "수당 전표만 주머니에 챙긴 채 비상용 군장을 문가에 조용히 세워 둔다",
        effect: {
          text: "언제든 다시 불려 갈 수 있다는 침착한 각오가 몸과 마음을 단단히 붙들어 주었다.",
          stats: { WP: 2, T: 1 }
        }
      }
    ],
    source: "Abnett: Gaunt's Ghosts / Imperium Maledictum"
  },

  // === Part 3: 혈맹 생존자 및 전우의 유품 회고 사건 (4종) ===
  {
    id: "ev_v3_camp_15",
    title: "혈맹의 부름 — {bond_oath_fulfilled}의 서신과 낡은 암호",
    category: "전우와 혈맹",
    once: true,
    req: {
      allTags: ["comrade_blood_oath", "bond_oath_fulfilled"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "astartes", "grey_knight", "dreadnought", "living_saint"]
    },
    reqLabel: "이력: 전우와의 혈맹 · 지켜 낸 전우애 · 필멸자 · 크리그·초인·성인 제외",
    weight: 40,
    text: "전역 당시 쓰던 암호가 찍힌 낡은 통신 두루마리가 도착했다. 생사를 함께 넘은 {bond_oath_fulfilled:이/가} 현지 파벌의 모함과 빚 올가미에 몰려 혈맹을 불러낸 것이다. 오래전 맺은 약속의 무게를 오늘 어떻게 증명할지 정해야 한다.",
    choices: [
      {
        label: "[권위 판정] 내 직위와 인장을 정면으로 내걸어 {bond_oath_fulfilled}의 결백을 보증한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "흔들리지 않는 보증이 상대를 물러서게 만들며 {bond_oath_fulfilled:와/과}의 혈맹이 더욱 빛났다.",
          stats: { Inf: 4, Fel: 3 },
          faith: 4,
          align: { humane: 5 }
        },
        fail: {
          text: "무리한 개입이 현지 권력가의 분노를 부르며 정적의 표적이 되고 감시까지 더해졌다.",
          reckoning: { rivals: 9, scrutiny: 5 },
          stats: { Inf: -3 }
        }
      },
      {
        label: "[지성 판정] 서류 흔적을 남기지 않는 우회 상환 경로를 짜 {bond_oath_fulfilled:을/를} 빼낸다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "조용하고 치밀한 정산이 매듭지어지며 {bond_oath_fulfilled:이/가} 무사히 구속에서 벗어났다.",
          stats: { Int: 4, WP: 2 },
          align: { humane: 3 }
        },
        fail: {
          text: "중개인에게 부당한 이자를 물며 적지 않은 채무 압박을 대신 짊어지게 되었다.",
          reckoning: { debt: 8 },
          stats: { Int: -2 }
        }
      },
      {
        label: "사비를 보태고 임시 은신처를 내어 주며 묵묵히 혈맹의 빚을 나눠 진다",
        effect: {
          text: "적지 않은 출혈이 따랐으나 {bond_oath_fulfilled:와/과}의 약속은 끝까지 깨지지 않았다.",
          reckoning: { debt: 4 },
          stats: { WP: 2, Fel: 2 },
          align: { humane: 4 }
        }
      }
    ],
    source: "Codex: Astra Militarum / Space Wolves Omnibus"
  },
  {
    id: "ev_v3_camp_16",
    title: "등을 맞댄 두 사람 — {bond_oath_fulfilled:와/과}의 조용한 재회",
    category: "전우와 혈맹",
    once: true,
    req: {
      allTags: ["comrade_blood_oath", "bond_oath_fulfilled"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "dreadnought"]
    },
    reqLabel: "이력: 전우와의 혈맹 · 지켜 낸 전우애 · 쿠스토데스·드레드노트·데몬 프린스 제외",
    weight: 38,
    text: "오랜만에 {bond_oath_fulfilled:와/과} 조용한 수송 정거장 대기실에서 다시 마주 앉았다. 서로의 제복과 갑주 위에 늘어난 흉터와 인장이 지나온 전선을 말없이 증명한다. 짧은 휴식 시간이 끝나기 전에 어떤 약속을 남길지 정해야 한다.",
    choices: [
      {
        label: "[의지 판정] 살아남은 자의 책무를 다하자고 다짐하며 서로의 전술 경험을 나눈다",
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "서로의 생존을 확인한 깊은 각오가 백전의 생존자다운 강인함으로 굳어지고 포탄 충격마저 사라졌다.",
          stats: { WP: 6, WS: 3, BS: 3 },
          addTags: ["battle_hardened"],
          removeTags: ["shell_shocked"]
        },
        success: {
          text: "담담한 문답 속에 흐트러졌던 집중력이 바로 서며 실전 감각이 함께 예리해졌다.",
          stats: { WP: 4, WS: 2, BS: 2 },
          faith: 3
        },
        fail: {
          text: "떠오른 옛 참상의 기억에 호흡이 꼬이며 그밤 내내 지친 신경만 깎아 먹었다.",
          wounds: -6,
          stats: { WP: -2 }
        }
      },
      {
        label: "[교섭 판정] 오래 감춰 왔던 악몽을 털어놓으며 {bond_oath_fulfilled}의 흔들리는 마음을 붙든다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "솔직한 위로가 오래 쌓인 긴장을 녹이며 두 사람의 포탄 충격을 조금씩 씻어 냈다.",
          stats: { Fel: 4, WP: 3 },
          removeTags: ["shell_shocked"],
          align: { humane: 5 }
        },
        fail: {
          text: "서로의 상처를 건드린 말끝이 어색하게 끊기며 신앙과 마음만 무겁게 가라앉았다.",
          faith: -4,
          stats: { Fel: -2 }
        }
      },
      {
        label: "낡은 전역 표식을 {bond_oath_fulfilled}의 인장에 가볍게 맞댄 뒤 각자의 자리로 흩어진다",
        effect: {
          text: "길지 않은 재회였으나 다시 만날 때까지 흔들리지 말자는 온기가 오래 남았다.",
          stats: { WP: 3 },
          faith: 2,
          align: { humane: 3 }
        }
      }
    ],
    source: "Gaunt's Ghosts / Imperialis Vita: Brotherhood of Arms"
  },
  {
    id: "ev_v3_camp_17",
    title: "침묵의 인식표 — {bond_fallen_comrade}의 유품",
    category: "전우와 혈맹",
    once: true,
    req: {
      allTags: ["bond_fallen_comrade"],
      excludeBodyClasses: ["dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "dreadnought"]
    },
    reqLabel: "이력: 전우의 유품 · 쿠스토데스·드레드노트·데몬 프린스 제외",
    weight: 40,
    text: "장비함을 정리하던 손끝에 {bond_fallen_comrade}의 닳은 인식표가 걸렸다. 쇠사슬과 손때가 묻은 작은 표식 하나가, 그날 대신 앞장서 주었던 목소리를 고스란히 되살린다. 남겨진 유품 앞에서 어떤 다짐을 올릴지 정해야 한다.",
    choices: [
      {
        label: "[의지 판정] 황제께 추모 기도를 올리며 그 희생을 헛되이 하지 않겠다고 맹세한다",
        check: { stat: "WP", diff: -5 },
        critSuccess: {
          text: "먼저 간 전우를 기리는 서약이 애도를 서릿발 같은 각오로 바꾸며, 흔들리던 마음이 단단히 고정되었다.",
          faith: 10,
          stats: { WP: 6 },
          removeTags: ["shell_shocked"],
          addTags: ["iron_nerves"]
        },
        success: {
          text: "낮은 기도문이 끝났을 때 가슴을 누르던 떨림이 가라앉고 의지가 한층 단단해졌다.",
          faith: 7,
          stats: { WP: 4 },
          removeTags: ["shell_shocked"]
        },
        fail: {
          text: "억눌러 온 죄책감이 한꺼번에 밀려오며 기도조차 끝맺지 못하고 기력이 깎였다.",
          faith: -5,
          wounds: -4,
          stats: { WP: -2 }
        }
      },
      {
        label: "[교섭 판정] 부대 기록관에게 정식 추서 문건을 올려 {bond_fallen_comrade}의 공훈을 남긴다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "간절하고 단정한 탄원이 통하며 사라질 뻔한 이름이 공식 전사자 명부에 온전히 올랐다.",
          stats: { Fel: 3, Inf: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "서류 양식 시비 끝에 공연한 감시만 불러오며 기록 청구가 보류되었다.",
          reckoning: { scrutiny: 5 },
          stats: { Inf: -2 }
        }
      },
      {
        label: "인식표를 기름 먹인 천에 싸서 다시 가슴 가까운 안주머니에 간직한다",
        effect: {
          text: "소리 내어 부를 수는 없어도 {bond_fallen_comrade}의 이름은 여전히 내 걸음 곁에 남았다.",
          stats: { WP: 2 },
          faith: 3,
          align: { humane: 2 }
        }
      }
    ],
    source: "Codex: Astra Militarum / Fifteen Hours"
  },
  {
    id: "ev_v3_camp_18",
    title: "빈 자리의 부탁 — {bond_fallen_comrade:이/가} 남긴 마지막 꾸러미",
    category: "전우와 혈맹",
    once: true,
    req: {
      allTags: ["bond_fallen_comrade"],
      excludeWorlds: ["krieg"],
      excludeHomeWorlds: ["krieg"],
      excludeWorldTags: ["krieg"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: ["custodes", "daemon_prince", "astartes", "grey_knight", "dreadnought", "living_saint"]
    },
    reqLabel: "이력: 전우의 유품 · 필멸자 · 크리그·초인·성인 제외",
    weight: 36,
    text: "부대 서기가 {bond_fallen_comrade:이/가} 최후의 돌격 전 맡겨 두었던 꾸러미를 건넸다. 안에는 부대 성소에 바칠 황동 훈장과 갚지 못한 작은 차용증이 들어 있었다. 먼저 떠난 이의 마지막 부탁을 어떤 방식으로 마칠지 정해야 한다.",
    choices: [
      {
        label: "[지성 판정] 흐려진 등록 번호를 추적해 훈장이 속해야 할 부대 추모관으로 보낸다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "낡은 기록을 정확히 되짚어 훈장이 마침내 제자리를 찾았고 신앙과 평판이 함께 높아졌다.",
          stats: { Int: 3, Inf: 3 },
          faith: 5,
          align: { humane: 4 }
        },
        fail: {
          text: "잘못된 호송 경로 탓에 운송비와 벌과금만 떠안으며 씁쓸한 빚이 남았다.",
          reckoning: { debt: 5 },
          stats: { Int: -2 }
        }
      },
      {
        label: "[권위 판정] 남은 차용증을 내 몫으로 정리해 {bond_fallen_comrade}의 이름을 흠집에서 지킨다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "깔끔한 변제와 위엄 있는 태도에 채권자도 경의를 표하며 장부의 마지막 줄을 지웠다.",
          stats: { Inf: 4, WP: 2 },
          align: { humane: 5 }
        },
        fail: {
          text: "이자가 불어난 옛 장부를 떠안아 예상보다 큰 채무 압박을 감당하게 되었다.",
          reckoning: { debt: 9 },
          stats: { Inf: -2 }
        }
      },
      {
        label: "훈장과 증서를 인근 예배당 성물함에 봉헌하고 조용한 안식을 빈다",
        effect: {
          text: "무거웠던 꾸러미를 내려놓자 먼저 떠난 전우의 짐을 조금은 덜어 준 기분이 들었다.",
          faith: 4,
          stats: { WP: 2 }
        }
      }
    ],
    source: "Warhammer 40,000: Imperial Guard / Necropolis"
  }
];
