// 카오스 초인 계급(배신자 마린 · 카오스 로드 · 데몬 프린스) 분기 사건 (chaos_ranks.js 2분할 — Stage 27 C-3)
export default [
  {
    id: "ev_s14_ch_csm_long_war",
    title: "배신자 아스타르테스 — 긁어 낸 순결의 인장과 옛 형제들과의 강습전",
    category: "배신자 군단",
    alignBias: "ruthless",
    once: true,
    req: {
      anyCareers: ["renegade_marine"],
      anyPastCareers: [
        "astartes_brother",
        "astartes_sergeant",
        "astartes_veteran",
        "astartes_captain"
      ],
      allTags: ["renegade_marine"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 배신자 아스타르테스 · 전직 제국 스페이스 마린",
    weight: 40,
    text: "어깨갑주에 새겨졌던 옛 챕터의 문장과 순결의 인장은 이미 사슬칼로 거칠게 긁어 낸 지 오래다. 강습정 발톱이 제국 타격 순양함의 외벽을 찢고 승선하자, 자욱한 연기 너머로 익숙한 도색의 파워 아머를 두른 옛 전투 형제들이 볼터를 겨눈 채 통로를 가로막는다. 한때 등을 맞대고 외계인과 싸웠던 형제가 복스 확성기를 통해 분노 어린 목소리로 그대의 옛 이름을 외친다. 장구한 전쟁의 피비린내 속에서 과거의 형제애는 이제 베어 넘겨야 할 족쇄에 불과하다.",
    choices: [
      {
        label: "[백병 판정] 옛 챕터의 검술 습관과 빈틈을 꿰뚫어 보고 체인액스로 옛 형제의 파워 소드를 부러뜨리며 함교로 돌파한다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "수십 년간 함께 수련했던 검법의 사각을 정확히 베어 넘겼다! 옛 형제의 투구가 갑판에 구르는 순간, 워밴드의 전사들이 포효하며 순양함 함교를 점령했다.",
          stats: { WS: 9, T: 5, Inf: 8 },
          corruption: 8,
          addTags: ["wanted_by_inquisition"]
        },
        fail: {
          text: "옛 형제의 맹렬한 반격에 흉갑이 깊이 찢어지는 중상을 입었으나, 분노와 워프의 힘으로 끝내 포위망을 뚫고 퇴로를 열었다.",
          wounds: -24,
          stats: { WS: 5, T: 4 },
          corruption: 6
        }
      },
      {
        label: "[사격 판정] 순양함 내부 격벽 구조와 무기고 배치를 기억해 둔 채 치명적인 볼터 교차 사격으로 충성파 방어선을 붕괴시킨다",
        check: { stat: "BS", diff: -5 },
        success: {
          text: "어느 격벽이 얇고 어느 감압 밸브가 약한지 그대만큼 잘 아는 자는 없었다! 정밀한 사격으로 충성파 분대를 고립시키고 군수품과 볼터를 대거 노획했다.",
          stats: { BS: 8, Int: 6, Inf: 7 },
          corruption: 7
        },
        fail: {
          text: "충성파 형제들이 비상 화망을 펼쳐 어깨 장갑이 꿰뚫렸으나, 무기고 일부를 폭파하며 전세를 뒤집는 데 성공했다.",
          wounds: -20,
          stats: { BS: 4, Int: 3 },
          corruption: 6
        }
      },
      {
        label: "[교섭 판정] 챕터 전용 암호 주파수로 옛 형제들에게 하이 로드의 배신과 거짓 황제의 사슬을 폭로하며 동참을 유혹한다",
        check: { stat: "Fel", diff: -10 },
        success: {
          text: "오랜 원정과 테라의 냉대에 지쳐 있던 젊은 배틀 브라더 셋이 총구를 내리고 순결의 인장을 찢어 던졌다! 값진 배신자 동지를 얻었다.",
          stats: { Fel: 8, WP: 6, Inf: 9 },
          corruption: 8
        },
        fail: {
          text: "'배신자의 혀를 뽑아라!' 옛 형제들의 분노가 오히려 배가되어 맹렬한 볼터 세례를 받으며 후퇴해야 했다.",
          wounds: -22,
          stats: { WP: 4 },
          corruption: 7
        }
      },
      {
        label: "옛 형제들과의 정면 혈전을 피해 약탈조와 함께 진시드 보관고와 무기고만 탈취한 뒤 강습정으로 신속히 이탈한다",
        effect: {
          text: "감정에 휘둘려 목숨을 걸 이유는 없다. 순양함에서 빼앗은 순수 진시드와 유물 갑주만으로도 배신자 워밴드의 전력은 크게 불어났다.",
          stats: { Int: 6, Ag: 5, Inf: 7 },
          wounds: -10,
          corruption: 5
        }
      }
    ],
    source: "Lexicanum: Renegade Space Marines / Codex: Chaos Space Marines"
  },
  {
    id: "ev_s14_ch_csm_daemon_engine",
    title: "다크 메카니쿰 헤레텍 마고스 — 사슬에 묶인 데몬 엔진의 거래",
    category: "배신자 군단",
    alignBias: "ruthless",
    once: true,
    req: {
      anyCareers: ["renegade_marine", "chaos_lord"],
      allTags: ["renegade_marine"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 배신자 아스타르테스 · 카오스 로드",
    weight: 36,
    text: "유황 연기가 자욱한 지옥 대장간 한가운데, 놋쇠 갑각과 생체 근육이 뒤엉킨 거대한 헬드레이크와 마울러핀드가 쇠사슬을 물어뜯으며 포효한다. 강철 촉수를 늘어뜨린 다크 메카니쿰 헤레텍 마고스가 쇳소리 섞인 이진법 음성으로 거래를 제안한다. 다음 제국 포지 월드 약탈전에서 노획할 고대 진시드와 정지장 코어 절반을 넘긴다면, 악마를 용광로에 봉인한 이 데몬 엔진을 그대의 워밴드 선봉에 배속하겠다는 것이다. 통제에 실패하면 아군 갑판마저 찢어발길 괴물이지만, 길들이기만 한다면 요새 성벽을 단숨에 부술 절대 병기가 된다.",
    choices: [
      {
        label: "[의지 판정] 용광로 앞으로 걸어 들어가 데몬 엔진 내부에 깃든 워프 악마의 의지를 초인의 기백으로 직접 굴복시킨다",
        check: { stat: "WP", diff: -10 },
        success: {
          text: "헬드레이크의 불타는 눈동자가 그대의 시선 앞에 고개를 숙였다! 악마 병기가 완벽히 길들여지자 헤레텍 마고스마저 경외 속에 거래 조건을 낮추었다.",
          stats: { WP: 8, WS: 6, Inf: 9 },
          corruption: 9
        },
        fail: {
          text: "마울러핀드가 내뿜은 워프 화염에 파워 아머가 검게 그을리고 중상을 입었으나, 결국 강철 고삐를 틀어쥐었다.",
          wounds: -24,
          stats: { WP: 4, T: 4 },
          corruption: 8
        }
      },
      {
        label: "[지성 판정] 헤레텍 마고스의 영혼 봉인 회로에 숨겨 둔 원격 제어 장치를 간파하고 역으로 유리한 무기 공급 계약을 끌어낸다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "다크 메카니쿰의 얄팍한 배신 회로를 단숨에 지적하자 헤레텍 마고스의 메카덴드라이트가 움찔 굳었다! 데몬 엔진과 포병 탄약을 헐값에 확보했다.",
          stats: { Int: 8, BS: 5, Inf: 8 },
          corruption: 7
        },
        fail: {
          text: "봉인 회로를 강제로 해체하려다 워프 방전이 터져 화상을 입었으나, 최소한의 전투 통제권은 확보했다.",
          wounds: -18,
          stats: { Int: 4 },
          corruption: 7
        }
      },
      {
        label: "[코른의 낙인 전용] 피의 신의 이름으로 마울러핀드의 사슬을 끊어 제국 요새 정면으로 곧장 투하한다",
        req: { allTags: ["mark_khorne"] },
        effect: {
          text: "해방된 강철 야수가 핏빛 포효를 지르며 제국 요새 성문을 통째로 뜯어냈다! 피와 쇳덩이의 축제가 워밴드의 사기를 정점으로 끌어올렸다.",
          stats: { WS: 8, T: 6, Inf: 7 },
          corruption: 8
        }
      },
      {
        label: "위험한 악마 병기에 함선을 맡기는 대신 헤레텍 마고스에게서 타락 볼터 탄약과 파워 아머 보수 부품만 실속 있게 거래한다",
        effect: {
          text: "통제 불능의 괴물보다 믿을 수 있는 강철과 탄약이 장구한 전쟁에서 오래 살아남는 법이다. 워밴드의 무장이 완벽히 정비되었다.",
          stats: { T: 5, BS: 5, Inf: 5 },
          wounds: 10,
          corruption: 4
        }
      }
    ],
    source: "Lexicanum: Daemon Engine / Dark Mechanicum / Codex: Chaos Space Marines"
  },
  {
    id: "ev_s14_ch_lord_black_crusade",
    title: "카오스 로드 — 공포의 눈 출정 함대와 블랙 리전의 약탈 협상",
    category: "배신자 군단",
    alignBias: "ruthless",
    once: true,
    req: {
      anyCareers: ["chaos_lord"],
      allTags: ["chaos_lord"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 카오스 로드",
    weight: 38,
    text: "공포의 눈 가장자리, 보랏빛 워프 폭풍을 등진 채 수백 척의 배신자 전함이 검은 성전을 앞두고 집결했다. 황금 테두리의 검은 갑주를 두른 블랙 리전의 사절이 워마스터 약탈자 아바돈의 인장을 내밀며 그대의 기함 함교로 걸어 들어온다. 사절은 그대의 워밴드가 제국 성계 방어망의 최선봉을 뚫어 주면 정복한 하이브 월드의 노예와 무기고 절반을 할양하겠다고 제안하지만, 그 오만한 눈빛 뒤에는 소모품 취급의 계산이 번득인다. 배신자 군단 사이에서 약자의 몫은 오직 강자의 발밑에 짓밟힐 뿐이다.",
    choices: [
      {
        label: "[권위 판정] 워밴드의 전투 기록과 함대 화력을 과시하며 최선봉 투입 조건으로 제국 궤도 조선소 독점 약탈권을 당당히 관철한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "블랙 리전 사절이 마침내 고개를 숙이며 궤도 조선소 독점 약탈 조항에 서명했다! 출정 함대 전역에 그대의 워밴드 위명이 울려 퍼졌다.",
          stats: { Inf: 10, Fel: 6, BS: 5 },
          corruption: 7,
          addTags: ["wanted_by_inquisition"]
        },
        fail: {
          text: "사절이 워마스터의 이름을 앞세워 강경하게 맞서며 교섭이 험악해졌고, 소규모 함선 충돌까지 빚어진 뒤에야 원안에 합의했다.",
          stats: { Inf: -4, WP: 4 },
          wounds: -16,
          corruption: 6
        }
      },
      {
        label: "[백병 판정] 오만한 블랙 리전 사절의 호위 터미네이터를 함교 한복판에서 일격에 무릎 꿇려 대등한 동맹의 위엄을 각인한다",
        check: { stat: "WS", diff: -10 },
        success: {
          text: "파워 액스 일격에 호위 터미네이터의 방패가 두 동강 나자 함교가 침묵에 잠겼다! 사절은 태도를 완전히 바꾸어 최고 대우의 전리품 배분을 약속했다.",
          stats: { WS: 9, Inf: 10, T: 5 },
          corruption: 8
        },
        fail: {
          text: "블랙 리전 베테랑 터미네이터의 맹렬한 반격에 깊은 상처를 입었으나, 끝내 물러서지 않은 기백으로 무리한 요구를 꺾었다.",
          wounds: -24,
          stats: { WS: 5, T: 4 },
          corruption: 7
        }
      },
      {
        label: "[지성 판정] 블랙 리전의 진격 축선 뒤에 숨겨진 진정한 목표 성계를 간파하고, 사절보다 먼저 알짜배기 성지 행성을 선점한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "함대 배치도만 보고도 진짜 보물이 숨겨진 성지 행성을 꿰뚫어 보았다! 블랙 리전이 방어 함대를 묶어 둔 사이 성물고와 보급선을 통째로 휩쓸었다.",
          stats: { Int: 9, Inf: 9, Ag: 4 },
          corruption: 7
        },
        fail: {
          text: "제국 순찰 함대의 매복에 걸려 함체 손상과 부상을 입었으나, 상당한 전리품을 챙겨 귀환하는 데는 성공했다.",
          wounds: -18,
          stats: { Int: 4 },
          corruption: 6
        }
      },
      {
        label: "워마스터의 대군에 정면으로 맞서는 대신 표면상 협약에 서명하고, 전황이 혼란해진 틈을 타 전리품만 챙겨 독자 기동한다",
        effect: {
          text: "장구한 전쟁에서 살아남는 군주는 거인의 싸움에 휘말리지 않는다. 적당히 출정 함대의 위세를 빌린 뒤 실속 있는 약탈물만 챙겼다.",
          stats: { Int: 5, Fel: 5, Inf: 7 },
          corruption: 5
        }
      }
    ],
    source: "Lexicanum: Black Crusade / Black Legion / Codex: Chaos Space Marines"
  },
  {
    id: "ev_s14_ch_lord_duel",
    title: "카오스 로드 — 피의 투기장, 야심 찬 아스파이어링 챔피언의 결투",
    category: "카오스 대비",
    alignBias: "ruthless",
    once: true,
    req: {
      anyCareers: ["chaos_lord"],
      anyPastCareers: ["renegade_marine"],
      allTags: ["chaos_lord"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 카오스 로드 · 경력: 배신자 아스타르테스",
    weight: 38,
    text: "한낱 배신자 아스타르테스 전사로 출발해 수많은 선임의 투구를 쪼개고 마침내 워밴드의 절대 군주가 되었건만, 암흑의 권좌에는 잠시도 안식이 없다. 붉은 증기가 피어오르는 기함 투기장 한복판에서, 그대가 직접 길러 낸 젊은 아스파이어링 챔피언이 사슬도끼를 바닥에 내리찍으며 피의 결투를 청했다. 수백 명의 배신자 마린들이 갑주를 두드리며 환호하는 가운데, 도전자의 눈빛에는 과거 그대 자신이 옛 수장을 쓰러뜨리던 날의 똑같은 야망이 타오른다.",
    choices: [
      {
        label: "[백병 판정] 어떠한 속임수도 없이 데몬 웨폰을 뽑아 들고 정면 일기토로 도전자의 야망을 산산조각 낸다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "불꽃 튀는 검격 끝에 도전자의 사슬도끼가 두 동강 나고 투구가 갈라졌다! 압도적인 무위 앞에 워밴드 전원이 다시 한번 절대 복종을 맹세했다.",
          stats: { WS: 9, T: 6, Inf: 10 },
          corruption: 8
        },
        fail: {
          text: "젊은 챔피언의 필사적인 돌격에 어깨와 옆구리에 중상을 입었으나, 노련한 마무기로 기어이 승리를 거머쥐었다.",
          wounds: -26,
          stats: { WS: 5, T: 5 },
          corruption: 7
        }
      },
      {
        label: "[의지 판정] 도전자의 목숨을 끊는 대신 무기를 꺾어 무릎 꿇린 뒤, 공포와 위엄으로 자신의 최강 직속 부관으로 길들인다",
        check: { stat: "WP", diff: -10 },
        success: {
          text: "칼끝을 목전에 대고도 죽이지 않는 여유와 압도적 기백 앞에 도전자가 완전히 굴복했다! 반란의 싹을 가장 충직한 사냥개로 바꾸어 놓았다.",
          stats: { WP: 8, Fel: 7, Inf: 10 },
          corruption: 6
        },
        fail: {
          text: "자비를 보인 찰나 도전자가 최후 발악을 감행해 상처를 입었으나, 곧장 처결하며 권위를 회복했다.",
          wounds: -22,
          stats: { WP: 5, Inf: 4 },
          corruption: 6
        }
      },
      {
        label: "[사격 판정] 도전자가 허세 어린 도전사를 읊는 찰나, 플라즈마 피스톨을 뽑아 투구 정중앙을 꿰뚫으며 장구한 전쟁의 냉혹함을 가르친다",
        check: { stat: "BS", diff: 0 },
        success: {
          text: "푸른 플라즈마 섬광과 함께 도전자가 말도 끝맺지 못하고 쓰러졌다! '명예는 죽은 자들이나 찾는 것이다.' 투기장에 서늘한 침묵과 복종이 깔렸다.",
          stats: { BS: 8, Int: 5, Inf: 8 },
          corruption: 7
        },
        fail: {
          text: "플라즈마 피스톨이 과열되어 장갑에 화상을 입고 도전자의 반격까지 허용했으나, 결국 결투를 승리로 마무리했다.",
          wounds: -18,
          stats: { BS: 4, Inf: 4 },
          corruption: 6
        }
      },
      {
        label: "친위 터미네이터 분대에 결투장 외곽을 봉쇄시킨 뒤 도전자의 파벌까지 함께 숙청하여 워밴드의 철권 지배를 굳힌다",
        effect: {
          text: "군주의 자리는 공정한 결투가 아니라 힘과 통제로 지키는 것이다. 반역 파벌의 피로 함교를 씻어 내며 지배력을 공고히 했다.",
          stats: { Inf: 8, WP: 5, Int: 4 },
          wounds: -8,
          corruption: 6
        }
      }
    ],
    source: "Lexicanum: Aspiring Champion / Chaos Lord / Codex: Chaos Space Marines"
  },
  {
    id: "ev_s14_ch_dp_warp_realm",
    title: "데몬 프린스 — 워프 심연에 빚어 올린 불멸의 악마 영토",
    category: "악마 승천",
    once: true,
    req: {
      anyCareers: ["daemon_prince"],
      allTags: ["daemon_prince"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 데몬 프린스",
    weight: 38,
    text: "필멸자의 수명과 물리 법칙은 이미 발아래 짓밟은 지 오래다. 공포의 눈과 마엘스트롬 너머 소용돌이치는 에테르의 바다 위에서, 그대의 사념 하나가 산맥을 뒤틀고 흑요석 첨탑과 피의 강을 빚어 자신만의 악마 행성, 곧 데몬 월드를 세우고 있다. 수호 신의 시선이 워프의 하늘에서 내려다보는 가운데, 물질 우주 경계 너머 제국 성계들의 약한 장막이 종잇장처럼 얇아진 틈새가 눈에 들어온다. 불멸의 군주로서 영원을 새길 영토의 법칙을 선포할 시각이다.",
    choices: [
      {
        label: "[의지 판정] 워프 해류 전체를 의지로 굴복시켜 데몬 월드의 흑요석 성채를 완성하고 인접 제국 성계에 영구적 워프 폭풍을 연다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "하늘이 보랏빛으로 갈라지며 불멸의 흑요석 성채가 워프 심연에 우뚝 솟았다! 물질 우주의 세 개 제국 행성이 그대의 폭풍 아래 영원히 고립되었다.",
          stats: { WP: 9, Inf: 12, T: 6 },
          wounds: 25,
          corruption: 12
        },
        fail: {
          text: "변덕스러운 워프 해류가 성채 첨탑 일부를 집어삼키며 영적 반동을 남겼으나, 이내 군주의 권능으로 영토의 경계를 바로 세웠다.",
          wounds: -18,
          stats: { WP: 5, Inf: 6 },
          corruption: 10
        }
      },
      {
        label: "[백병 판정] 그대의 새 영토를 넘보며 경계로 기어들어 온 경쟁 악마 군주의 군단을 직접 도륙해 해골과 영혼으로 성벽을 쌓는다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "경쟁자의 악마 군단이 그대의 거대한 발톱과 검 아래 에테르 불꽃으로 흩어졌다! 패배한 군주의 진명을 영토의 주춧돌에 새겨 불멸의 권위를 증명했다.",
          stats: { WS: 9, T: 8, Inf: 10 },
          corruption: 12
        },
        fail: {
          text: "악마 군단 간의 처절한 혈전 끝에 현신 육신에 깊은 균열이 갔으나, 끝내 침입자들을 심연 바깥으로 추방했다.",
          wounds: -20,
          stats: { WS: 5, T: 5 },
          corruption: 10
        }
      },
      {
        label: "[지성 판정] 데몬 월드의 시간을 뒤틀어 물질 우주의 수십 년이 이곳에서는 하룻밤처럼 흐르게 조율하고 불경한 성전 함대를 주조한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "시간마저 그대의 법령에 굴복했다! 필멸자 워밴드들과 다크 메카니쿰 장인들이 시간의 틈새에서 거대한 침공 함대를 완성해 바쳤다.",
          stats: { Int: 9, Inf: 10, WP: 6 },
          corruption: 12
        },
        fail: {
          text: "시간 왜곡이 잠시 어긋나 영토 외곽이 뒤틀렸으나, 냉철한 조율 끝에 침공 발판을 온전히 굳혔다.",
          wounds: -14,
          stats: { Int: 5, Inf: 5 },
          corruption: 10
        }
      },
      {
        label: "수호 암흑 신의 찬가를 워프 전역에 울려 퍼뜨리며 필멸자 워밴드들이 순례할 불멸의 암흑 옥좌를 선포한다",
        effect: {
          text: "수많은 배신자 군단과 이단 교단이 그대의 진명을 부르며 흑요석 영토로 모여들었다. 불멸의 영역이 워프 지도에 영원히 각인되었다.",
          stats: { Inf: 10, WP: 6, T: 5 },
          wounds: 20,
          corruption: 10
        }
      }
    ],
    source: "Lexicanum: Daemon World / Daemon Prince / Codex: Chaos Daemons"
  },
  {
    id: "ev_s14_ch_dp_summon",
    title: "데몬 프린스 — 천 명의 제물과 진명의 소환, 은빛 사냥꾼의 강습",
    category: "악마 승천",
    once: true,
    req: {
      anyCareers: ["daemon_prince"],
      allTags: ["daemon_prince"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 데몬 프린스",
    weight: 38,
    text: "수천 광년 떨어진 제국 하이브 월드의 지하 대성당에서 천 명의 산 제물이 바쳐지며, 그대의 진명을 부르는 피의 합창이 워프의 장막을 찢었다. 거대한 날개와 뿔을 드리운 불멸의 현신이 물질 우주로 강림하자 대성당의 석주가 산산이 무너지고 제국 수비대는 비명조차 지르지 못한 채 무릎을 꿇는다. 바로 그 순간, 천장 너머에서 눈부신 은빛 텔레포트 섬광이 터지며 네메시스 포스 할버드를 비껴 든 제666챕터 그레이 나이트 정예 타격대가 추방 의식을 외치며 쇄도해 들어온다. 필멸자 제국이 보낸 가장 날카로운 은빛 칼날 앞에서 불멸 군주의 위엄을 보여 줄 때다.",
    choices: [
      {
        label: "[백병 판정] 워프 불꽃이 감긴 악마 검을 휘둘러 그레이 나이트 정예대의 텔레포트 진형을 정면으로 분쇄하고 은빛 갑주를 짓밟는다",
        check: { stat: "WS", diff: -10 },
        success: {
          text: "은빛 터미네이터 갑주가 지옥의 일격 아래 찢어지며 성당 바닥에 나뒹굴었다! 제666챕터의 정예마저 꺾어 버린 공포가 성계 전체의 아스트로패스들을 발광하게 만들었다.",
          stats: { WS: 10, T: 7, Inf: 12 },
          corruption: 12
        },
        fail: {
          text: "축성된 네메시스 칼날이 불멸의 육신에 타는 듯한 상처를 새겼으나, 압도적인 괴력으로 은빛 사냥꾼들을 밀어내고 대성당을 장악했다.",
          wounds: -28,
          stats: { WS: 5, T: 5 },
          corruption: 10
        }
      },
      {
        label: "[의지 판정] 그레이 나이트들이 외치는 666 추방 성가를 압도적인 워프 포효로 덮어 누르고 대성당의 신도 수만 명을 악마 군세의 통로로 바꾼다",
        check: { stat: "WP", diff: -10 },
        success: {
          text: "추방 의식의 성가가 불멸 군주의 진명 포효에 산산조각 났다! 열린 차원문으로 하위 악마 군세가 쏟아져 나오며 하이브 전체가 지옥의 영토로 전복되었다.",
          stats: { WP: 10, Inf: 12, Int: 6 },
          corruption: 12
        },
        fail: {
          text: "사이킥 추방 파동이 현신의 결속을 크게 흔들었으나, 막대한 영혼 제물을 삼키며 끝내 물질 우주에 발을 붙였다.",
          wounds: -24,
          stats: { WP: 6, Inf: 6 },
          corruption: 10
        }
      },
      {
        label: "[지성 판정] 그레이 나이트와의 소모전 대신 대성당 지하의 플라즈마 반응로를 워프 번개로 연쇄 폭파해 하이브 전체를 악마의 제물로 삼킨다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "지하 반응로가 붉은 태양처럼 터져 오르며 그레이 나이트 타격대와 하이브 첨탑이 한꺼번에 붕괴했다! 수백만 영혼의 절규가 워프의 공물로 바쳐졌다.",
          stats: { Int: 9, BS: 6, Inf: 11 },
          corruption: 12
        },
        fail: {
          text: "폭발 여파가 현신의 외피까지 휩쓸어 상처를 남겼으나, 은빛 사냥꾼들의 추방 의식만큼은 완벽히 좌절시켰다.",
          wounds: -20,
          stats: { Int: 5, Inf: 5 },
          corruption: 10
        }
      },
      {
        label: "은빛 사냥꾼들에게 파괴된 대성당과 광기의 잔해를 남겨 둔 채, 탈취한 영혼의 제물만 거두어 당당히 워프 영토로 귀환한다",
        effect: {
          text: "불멸의 군주에게 물질 우주의 성패는 영원한 게임의 한 수일 뿐이다. 수확한 영혼의 힘을 품고 여유롭게 워프의 옥좌로 돌아갔다.",
          stats: { Inf: 9, WP: 6, T: 5 },
          wounds: 15,
          corruption: 10
        }
      }
    ],
    source: "Lexicanum: Daemon Prince / Codex: Grey Knights / Codex: Chaos Daemons"
  },
  {
    id: "ev_s14_ch_dp_mortal_echo",
    title: "데몬 프린스 — 옛 필멸의 검과 마지막 인간성의 소각",
    category: "악마 승천",
    once: true,
    req: {
      anyCareers: ["daemon_prince"],
      anyPastCareers: ["chaos_champion", "chaos_lord"],
      allTags: ["daemon_prince"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 데몬 프린스 · 경력: 카오스 챔피언/카오스 로드",
    weight: 40,
    logPremise: "정복 행성의 무너진 암흑 신전 한가운데서, 아득한 과거 필멸 시절에 휘두르던 낡은 검과 군기를 마주했다.",
    text: "워프의 뒤틀린 시간을 건너 물질 우주의 정복 행성 폐허에 내려서자, 무너진 암흑 신전 한가운데서 아득한 과거 필멸의 챔피언 혹은 배신자 군주 시절에 직접 휘두르던 낡은 검과 찢어진 군기를 마주했다. 그 시절에는 뼈가 부러지고 피가 식을까 경계하며 권좌를 지키려 싸웠건만, 이제 그 무기들은 불멸의 발톱 아래 놓인 보잘것없는 장난감처럼 작아 보인다. 신전 주위에 모인 후대의 카오스 전사들이 그대의 옛 이름을 신화처럼 읊조리며 엎드린 가운데, 기억의 저편에서 희미하게 남아 있던 인간 시절의 마지막 잔향이 스쳐 지나간다.",
    choices: [
      {
        label: "[카오스 로드 경력 전용 · 백병 판정] 배신자 군단 시절의 차가운 전술 지성만은 영원히 벼려 내고, 옛 파워 소드를 녹여 데몬 웨폰의 새로운 룬으로 봉인한다",
        req: { anyPastCareers: ["chaos_lord"] },
        check: { stat: "WS", diff: -5 },
        success: {
          text: "장구한 전쟁을 함께했던 옛 검신이 워프 불꽃 속에 녹아들어 불멸의 악마 검과 하나가 되었다! 초인 군주의 무위와 악마의 권능이 완벽히 융합했다.",
          stats: { WS: 9, Int: 8, Inf: 12 },
          corruption: 12
        },
        fail: {
          text: "옛 검에 깃든 피의 원념이 거칠게 저항하며 상처를 남겼으나, 불멸의 힘으로 끝내 칼날을 굴복시켜 새로운 룬을 새겼다.",
          wounds: -14,
          stats: { WS: 5, Int: 5 },
          corruption: 10
        }
      },
      {
        label: "[카오스 챔피언 경력 전용 · 교섭 판정] 한낱 필멸자에서 불멸로 오른 증표인 옛 단검과 군기를 엎드린 워밴드 수장에게 하사해 새 암흑 성전을 명한다",
        req: { anyPastCareers: ["chaos_champion"] },
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "필멸의 껍데기를 깨고 신격에 오른 전설의 유물을 받아 든 워밴드 수장이 광희 속에 피의 맹세를 올렸다! 수십 개 교단이 그대의 진명 아래 새로운 성전을 선포했다.",
          stats: { Fel: 9, Inf: 12, WP: 6 },
          corruption: 12
        },
        fail: {
          text: "유물의 권능을 감당하지 못한 수장이 카오스 스폰으로 폭주해 달려들었으나, 일격에 소각한 뒤 공포에 질린 워밴드 전원의 복종을 받아 냈다.",
          wounds: -12,
          stats: { Fel: 5, Inf: 6 },
          corruption: 10
        }
      },
      {
        label: "[의지 판정] 워프의 불길로 옛 신전과 낡은 검을 흔적도 없이 태워 버리고 필멸의 기억 마지막 한 점까지 완전한 불멸의 권능으로 승화시킨다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "보랏빛 화염이 과거의 모든 흔적을 삼키며 필멸의 미련이 영원히 소멸했다! 한층 순수하고 장엄한 불멸의 존재로 거듭났다.",
          stats: { WP: 10, T: 7, Inf: 12 },
          wounds: 20,
          corruption: 14
        },
        fail: {
          text: "불타는 신전의 잔향 속에서 옛 기억의 파편이 잠시 정신을 찔렀으나, 이내 냉혹한 웃음과 함께 재로 밟아 끄며 권능을 다잡았다.",
          wounds: -16,
          stats: { WP: 6, Inf: 6 },
          corruption: 10
        }
      },
      {
        label: "말없이 옛 군기를 발밑에 짓밟고 날개를 펼쳐 궤도의 워프 균열로 비상하며 영원한 전쟁의 다음 별을 향해 나아간다",
        effect: {
          text: "과거의 이름은 필멸자들의 제단에나 남겨 두라. 불멸의 군주는 오직 영원한 파괴와 정복의 미래만을 내려다볼 뿐이다.",
          stats: { WP: 7, WS: 6, Inf: 9 },
          wounds: 15,
          corruption: 10
        }
      }
    ],
    source: "Lexicanum: Daemon Prince / Black Crusade: Tome of Fate"
  },
  {
    id: "ev_s16_ch_csm_iron_warriors",
    title: "안으로는 강철, 밖으로도 강철 — 아이언 워리어 워스미스와의 요새 공성전",
    category: "카오스 엔드게임",
    alignBias: "ruthless",
    once: true,
    req: {
      anyCareers: ["renegade_marine", "chaos_lord"]
    },
    reqLabel: "직군: 배신자 아스타르테스 · 카오스 로드",
    weight: 34,
    text: "잿빛 포연과 진흙이 뒤덮인 제국 요새 행성의 참호선에서, 검고 노란 경계 무늬를 두른 아이언 워리어 대중대의 워스미스가 차가운 이진법 기계음으로 합동 공성 계획을 펼쳤다. '안으로는 강철, 밖으로도 강철.' 감정 따위는 배제한 채 희생 비율만 계산하는 워스미스는 그대의 워밴드를 제국 중화기 십자 포화가 쏟아지는 정면 돌파구의 소모품으로 배치하고, 정작 요새 지하의 진시드 보관고와 타이탄급 용광로 코어는 아이언 워리어가 독식하려 든다.",
    choices: [
      {
        label: "[지성 판정] 워스미스의 공성 탄도 계산서에서 의도적 사각을 찾아내고, 제국 요새의 지하 방어 발전소를 끊는 더 완벽한 포격 방정식을 들이밀어 동등한 몫을 쟁취한다",
        logSummary: "워스미스의 탄도 계산에서 사각을 찾아 더 완벽한 포격 방정식을 들이밀어 동등한 몫을 쟁취한다",
        check: { stat: "Int", diff: -10 },
        success: {
          text: "워스미스의 메카덴드라이트가 멈칫 굳더니 낮게 쇳소리로 웃었다. '네놈의 계산에는 헛된 감상이 없군.' 요새의 포지 코어와 중화기 절반을 당당히 배분받았다.",
          stats: { Int: 9, BS: 6, Inf: 10 },
          corruption: 6
        },
        fail: {
          text: "워스미스가 그대의 수정안을 비웃으며 포격 시점을 앞당겨 버렸고, 미처 산개하지 못한 돌격대가 아군 포탄 파편에 휘말려 큰 피해를 입었다.",
          wounds: -22,
          stats: { Inf: -4, Int: 3 },
          corruption: 5
        }
      },
      {
        label: "[사격 판정] 아이언 워리어의 중포대가 성벽을 흔드는 틈을 타, 직접 중화기 분대와 공성 전차 화력을 집중 조준해 제국 보이드 실드 포탑을 먼저 분쇄하고 돌파 공훈을 독차지한다",
        logSummary: "중포대 사격 틈을 타 중화기 화력을 집중해 제국 보이드 실드 포탑을 먼저 부수고 공훈을 독차지한다",
        check: { stat: "BS", diff: -5 },
        success: {
          text: "요새의 방어막 발전기가 그대의 정밀 사격에 산산조각 났다! 성벽 돌파구의 첫 깃발을 꽂으며 무기고 최우선 약탈권을 거머쥐었다.",
          stats: { BS: 9, T: 5, Inf: 9 },
          corruption: 6
        },
        fail: {
          text: "제국 요새의 대포병 사격이 그대의 지휘 장갑차를 직격해 중상을 입고 돌파구의 주도권을 아이언 워리어에게 넘겨주었다.",
          wounds: -24,
          stats: { Inf: -3, BS: 4 },
          corruption: 5
        }
      },
      {
        label: "[강인 판정] 워스미스가 떠넘긴 지옥의 살상 지대를 오히려 정면으로 돌파해 내며, 불굴의 강철 같은 체력으로 제국 수비대 사령관을 끌어내려 워스미스의 오만을 꺾는다",
        logSummary: "떠넘겨진 살상 지대를 불굴의 체력으로 정면 돌파해 제국 수비대 사령관을 끌어내려 오만을 꺾는다",
        check: { stat: "T", diff: -10 },
        success: {
          text: "포화와 철조망, 시체 더미를 뚫고 살아 돌아온 그대의 피투성이 파워 아머를 보고 워스미스조차 침묵 속에 경의를 표했다! 성채 노획물의 절반이 그대의 함선에 실렸다.",
          stats: { T: 10, WS: 6, Inf: 10 },
          wounds: -10,
          corruption: 7
        },
        fail: {
          text: "살상 지대의 중볼터와 멜타 화망에 파워 아머가 벌집이 되는 중상을 입고 간신히 참호로 기어 돌아왔다.",
          wounds: -28,
          stats: { T: 4, Inf: -4 },
          corruption: 6
        }
      },
      {
        label: "아이언 워리어의 소모전 계산에 정면으로 맞서지 않고, 제국 요새의 후방 보급 기지와 탄약 수송선단만 약탈해 실속을 챙긴 뒤 냉정하게 공성전에서 발을 뺀다",
        logSummary: "소모전 경쟁을 피하고 제국 요새의 후방 보급 기지와 탄약 수송선단만 약탈한 뒤 공성전에서 빠진다",
        effect: {
          text: "배신자 군단 사이에 영원한 동맹은 없다. 워스미스가 피를 흘리며 정문을 부수는 사이 탄약과 프로메튬 연료, 노예를 가득 싣고 유유히 궤도를 이탈했다.",
          stats: { Int: 5, Ag: 4, Inf: 6 },
          corruption: 4
        }
      }
    ],
    source: "Storm of Iron / Codex: Chaos Space Marines / Lexicanum: Iron Warriors"
  },
  {
    id: "ev_s16_ch_csm_word_bearers",
    title: "암흑 성전의 설교자 — 워드 베어러 다크 어포슬과 악마 빙의 의식",
    category: "카오스 엔드게임",
    once: true,
    req: {
      anyCareers: ["renegade_marine", "chaos_lord", "chaos_champion"]
    },
    reqLabel: "직군: 배신자 아스타르테스 · 카오스 로드 · 카오스 챔피언",
    weight: 34,
    text: "양피지 경전과 쇠사슬을 휘감은 진홍빛 갑주의 워드 베어러 다크 어포슬이 저주받은 크로지우스를 울리며 그대의 대집회장에 발을 들였다. 원초적 진리의 이름으로 제국 성역 전체를 불태울 대규모 암흑 성전에 합류하라는 권유와 함께, 다크 어포슬은 검은 팔각별 제단 위에서 끔찍한 악마 빙의 의식을 집전해 그대의 정예 전사들에게 악마의 권능을 깃들게 해 주겠다고 제안한다. 성공하면 공포의 빙의 전사대를 얻지만, 의식이 어긋나면 워밴드 전체가 워드 베어러의 광신에 삼켜질 것이다.",
    choices: [
      {
        label: "[의지 판정] 검은 팔각별 제단 앞에 직접 서서 소환된 워프 악마의 영혼을 굴복시켜, 정예 전사들의 육신과 갑주에 통제된 빙의의 힘을 결속시킨다",
        check: { stat: "WP", diff: -10 },
        success: {
          text: "포효하던 워프 악마들이 그대의 강철 같은 의지에 굴복해 정예 전사들과 하나로 융합했다! 다크 어포슬이 원초적 진리의 진정한 그릇이라 찬미하며 암흑 성전 선봉의 영예를 바쳤다.",
          stats: { WP: 10, WS: 6, Inf: 10 },
          corruption: 10
        },
        fail: {
          text: "소환된 악마가 결계를 찢고 그대의 정신을 할퀴며 폭주해, 정예 전사 여럿을 잃고 깊은 영혼의 상처를 입은 뒤에야 제단을 진압했다.",
          wounds: -24,
          stats: { WP: -3, Inf: -3 },
          corruption: 9
        }
      },
      {
        label: "[교섭 판정] 워드 베어러의 광신적 교리를 능숙하게 맞받아치며, 그대의 워밴드를 종속 교단이 아닌 암흑 성전 공동 지도부로 격상시키는 서약을 끌어낸다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "로르가의 저서를 인용한 그대의 웅변 앞에 다크 어포슬이 저주받은 크로지우스를 내려놓고 경의를 표했다! 수만 명의 광신 컬티스트 지원군과 보급 함대를 얻어 냈다.",
          stats: { Fel: 9, Inf: 10, WP: 5 },
          corruption: 7
        },
        fail: {
          text: "다크 어포슬이 그대의 교리 해석을 불경한 오만이라 규탄하며 워드 베어러 호위대와 유혈 충돌이 벌어져 중상을 입었다.",
          wounds: -20,
          stats: { Fel: -4, Inf: -4 },
          corruption: 6
        }
      },
      {
        label: "[지성 판정] 빙의 의식의 위험을 핵심 정예 대신 포로와 경쟁 파벌 전사들에게 먼저 시험하고, 오직 성공한 악마 빙의 전사만 골라 직속 돌격대로 편입한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "수많은 포로가 카오스 스폰으로 붕괴하는 참극 끝에 완벽하게 융합된 정예 빙의 전사 분대를 손에 넣었다! 워밴드의 핵심 전력은 단 한 명도 잃지 않았다.",
          stats: { Int: 8, Inf: 8, WS: 5 },
          corruption: 8
        },
        fail: {
          text: "통제를 벗어난 카오스 스폰 무리가 지휘단까지 덮치는 바람에 난투 끝에 큰 부상을 입고 의식을 중단해야 했다.",
          wounds: -22,
          stats: { Inf: -3, Int: 3 },
          corruption: 7
        }
      },
      {
        label: "악마 빙의 의식에 워밴드의 영혼을 저당 잡히는 제안을 정중히 거절하고, 제국 성지 행성 약탈전에서의 제한적 화력 협조만 약조한다",
        effect: {
          text: "워드 베어러의 광신에 영혼을 묶이지 않은 채 실리만 챙겼다. 다크 어포슬은 차갑게 혀를 찼지만, 공동 침공의 전리품 몫만큼은 지켜 냈다.",
          stats: { WP: 5, Int: 5, Inf: 5 },
          corruption: 4
        }
      }
    ],
    source: "Dark Apostle / Codex: Chaos Space Marines / Lexicanum: Word Bearers"
  },
  {
    id: "ev_s16_ch_csm_night_alpha",
    title: "자정의 발톱과 히드라의 밀약 — 보급 항로 습격과 이중 배신",
    category: "카오스 엔드게임",
    alignBias: "ruthless",
    once: true,
    req: {
      anyCareers: ["renegade_marine", "chaos_lord"]
    },
    reqLabel: "직군: 배신자 아스타르테스 · 카오스 로드",
    weight: 34,
    text: "버려진 우주 정거장의 어두운 격납고에서 두 배신자 군단의 사절이 동시에 그대 앞에 모습을 드러냈다. 번개 문양의 자정빛 갑주를 두른 나이트 로드 공포 함대장은 제국 보급 선단을 기습해 장교들의 비명을 성역 전역에 방송하자고 부추기고, 청록빛 비늘 갑주의 알파 리전 밀사는 위조된 제국 암호 코드를 내밀며 나이트 로드가 그대의 함선을 미끼로 던질 속셈이라 속삭인다. 히드라의 속삭임과 자정의 발톱 사이에서 누가 누구를 배신할지는 오직 한 수 앞을 읽는 자만이 결정한다.",
    choices: [
      {
        label: "[지성 판정] 알파 리전의 위조 암호와 나이트 로드의 기습 좌표를 역추적해, 두 배신자 함대가 서로를 제국 호위함대로 오인해 교전하는 틈에 보급 선단을 통째로 약탈한다",
        logSummary: "양측의 위조 암호와 좌표를 역추적해 두 배신자 함대가 서로 교전하는 틈에 보급 선단을 약탈한다",
        check: { stat: "Int", diff: -10 },
        success: {
          text: "칠흑의 공허 속에서 나이트 로드 강습정과 알파 리전 순양함이 서로 포화를 주고받는 사이, 그대의 함대가 제국 군수 수송선 열두 척을 유유히 나포했다! 배신의 게임에서 최후의 승자가 되었다.",
          stats: { Int: 10, Inf: 10, Ag: 5 },
          corruption: 7
        },
        fail: {
          text: "알파 리전 밀사가 이미 가짜 좌표를 하나 더 심어 두었다! 제국 순양함대의 매복 화망에 정면으로 걸려 선체와 육신에 큰 손상을 입고 퇴각했다.",
          wounds: -24,
          stats: { Inf: -4, Int: 3 },
          corruption: 6
        }
      },
      {
        label: "[민첩 판정] 나이트 로드 공포 함대와 손을 잡고 통신을 끊은 번개 강습으로 제국 보급 함교를 점령한 뒤, 나이트 로드가 칼을 돌리기 직전에 핵심 진시드와 탄약만 챙겨 워프로 도약한다",
        logSummary: "나이트 로드와 제국 보급 함교를 기습 점령한 뒤 배신 직전 진시드와 탄약만 챙겨 워프로 도약한다",
        check: { stat: "Ag", diff: -5 },
        success: {
          text: "공포에 질린 제국 선원들의 비명이 복스를 채우는 동안 누구보다 빠르게 무기고를 털고 빠져나왔다! 뒤늦게 쫓아온 나이트 로드 함장은 빈 선창만 보고 이를 갈았다.",
          stats: { Ag: 9, WS: 6, Inf: 8 },
          corruption: 7
        },
        fail: {
          text: "탈출 찰나 나이트 로드 랩터 강습대가 강습정 도킹 통로를 찢고 덮쳐 라이트닝 클로에 깊은 상처를 입었다.",
          wounds: -22,
          stats: { Ag: -3, WS: 3 },
          corruption: 6
        }
      },
      {
        label: "[교섭 판정] 알파 리전 밀사의 정체 모를 거래를 받아들이는 척하며 진짜 기밀 항로와 제국 방첩 암호를 빼낸 뒤, 그 대가로 나이트 로드의 습격 정보를 팔아 양쪽 모두를 이용한다",
        logSummary: "알파 리전 밀사의 거래로 방첩 암호를 빼낸 뒤 나이트 로드의 습격 정보를 팔아 양쪽을 모두 이용한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "밀사가 투구를 벗지 않은 채 나지막이 감탄했다. '히드라 도미나투스, 훌륭하군.' 제국 성계의 방어망 열쇠와 막대한 보급품을 피 한 방울 흘리지 않고 손에 넣었다.",
          stats: { Fel: 9, Int: 7, Inf: 9 },
          corruption: 6
        },
        fail: {
          text: "밀사의 통신기가 자폭 암호를 발동하며 비밀 회담장에 독가스와 매복 병력이 쏟아졌고, 혈전을 치르며 겨우 함선으로 돌아왔다.",
          wounds: -20,
          stats: { Fel: -4, Inf: -3 },
          corruption: 5
        }
      },
      {
        label: "나이트 로드의 잔혹극도 알파 리전의 모략도 믿지 않고, 두 군단이 소동을 일으켜 제국 순찰 함대의 시선을 끄는 동안 변방의 외딴 연료 보급 기지만 안전하게 털어 낸다",
        logSummary: "두 군단이 소동으로 제국 순찰 함대의 시선을 끄는 동안 변방의 외딴 연료 보급 기지만 안전히 턴다",
        effect: {
          text: "뱀과 박쥐의 거래에 발을 들이는 자는 결국 독이나 발톱을 맞기 마련이다. 욕심을 줄인 덕분에 함선 손실 없이 프로메튬 연료와 탄약을 가득 채웠다.",
          stats: { Int: 5, BS: 4, Inf: 5 },
          corruption: 4
        }
      }
    ],
    source: "Soul Hunter / Harrowmaster / Codex: Chaos Space Marines"
  },
  {
    id: "ev_s16_ch_lord_daemon_forge",
    title: "공포의 눈 지옥 대장간 — 다크 메카니쿰 병기 독점과 함대 결전",
    category: "카오스 엔드게임",
    once: true,
    req: {
      anyCareers: ["chaos_lord"]
    },
    reqLabel: "직군: 카오스 로드",
    weight: 36,
    text: "공포의 눈 심장부, 끓어오르는 용암 바다 위로 수십 킬로미터에 달하는 쇠사슬 굴뚝을 뻗어 올린 악마 행성 지옥 대장간의 궤도에 전운이 감돈다. 다크 메카니쿰 아크헤레텍들이 주조하는 데몬 엔진과 타락 순양함 병기의 독점 공급권을 놓고, 악명 높은 경쟁 카오스 로드의 대함대가 그대의 기함 앞에 포문을 열었다. 이 패권 전쟁에서 승리하면 은하를 불태울 병기창의 절대 군주가 되지만, 패배하면 함대와 워밴드는 지옥 대장간의 연료로 갈려 들어갈 뿐이다.",
    choices: [
      {
        label: "[사격 판정] 기함의 랜스 포대와 매크로 캐논 일제 사격을 집중 지휘해 경쟁 카오스 로드의 기함 보이드 실드를 찢어 버리고, 궤도 제해권을 정면 함대 결전으로 제압한다",
        logSummary: "기함 랜스 포대와 매크로 캐논을 집중 지휘해 경쟁 카오스 로드의 기함을 정면 함대 결전으로 제압한다",
        check: { stat: "BS", diff: -10 },
        success: {
          text: "보랏빛 성운 속에서 경쟁 군주의 순양함이 두 동강 나며 폭발했다! 지옥 대장간의 다크 메카니쿰 아크헤레텍이 그대의 기함에 무릎을 꿇고 향후 백 년간의 병기 독점 공급을 맹세했다.",
          stats: { BS: 10, Int: 6, Inf: 12 },
          corruption: 8
        },
        fail: {
          text: "경쟁 군주의 어뢰 일제 사격이 그대의 기함 함교 외벽을 찢어 놓으며 중상을 입혔고, 궤도 패권 경쟁에서 큰 손실을 감수한 채 후퇴해야 했다.",
          wounds: -26,
          stats: { Inf: -5, BS: 4 },
          corruption: 7
        }
      },
      {
        label: "[백병 판정] 소모적인 함대 포격전을 끌지 않고 텔레포트 강습으로 경쟁 카오스 로드의 기함 함교에 직접 뛰어들어, 군주 대 군주의 일기토로 적 함대 전체를 흡수한다",
        logSummary: "소모적 포격전 대신 경쟁 카오스 로드의 함교로 텔레포트 강습해 군주 일기토로 적 함대를 흡수한다",
        check: { stat: "WS", diff: -10 },
        success: {
          text: "데몬 웨폰의 일격 아래 경쟁 카오스 로드의 투구가 산산조각 났다! 적 함대의 살아남은 배신자 마린들이 즉각 깃발을 내리고 그대의 휘하로 편입되었다.",
          stats: { WS: 10, T: 7, Inf: 12 },
          corruption: 9
        },
        fail: {
          text: "적 친위 터미네이터 분대의 협공에 파워 아머가 찢기고 심각한 부상을 입어, 긴급 텔레포트로 기함에 복귀할 수밖에 없었다.",
          wounds: -28,
          stats: { T: -3, Inf: -4 },
          corruption: 7
        }
      },
      {
        label: "[권위 판정] 지옥 대장간을 장악한 다크 메카니쿰 헤레텍 의회에 막대한 제국 포지 월드 약탈 지분과 영혼 공물을 약속해, 대장간 궤도 방어 포대가 경쟁 군주의 함대를 쏘게 만든다",
        logSummary: "다크 메카니쿰 헤레텍 의회에 약탈 지분과 영혼 공물을 약속해 궤도 방어 포대로 적 함대를 치게 한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "궤도 대장간의 거대 악마 포대가 불을 뿜어 경쟁 군주의 함대를 산산이 깨뜨렸다! 피 흘리는 소모전 없이 지옥 대장간의 절대 후원자로 올라섰다.",
          stats: { Inf: 12, Fel: 7, Int: 6 },
          corruption: 8
        },
        fail: {
          text: "변덕스러운 헤레텍 의회가 양쪽 함대 모두에게 포문을 열어 버리는 바람에 기함이 큰 파손을 입고 부상을 당했다.",
          wounds: -22,
          stats: { Inf: -5, Fel: -3 },
          corruption: 6
        }
      },
      {
        label: "지옥 대장간 전체의 패권을 놓고 함대를 갈아 넣는 대신, 외곽 궤도 도크에서 건조 중이던 강습 순양함과 탄약 수송선만 기습 탈취해 전력을 불린다",
        effect: {
          text: "패권 전쟁에 뛰어든 경쟁 군주들이 서로의 함대를 갉아먹는 사이, 그대는 온전한 전력과 신형 병기를 챙겨 다음 암흑 성전을 준비했다.",
          stats: { Int: 6, BS: 5, Inf: 7 },
          corruption: 5
        }
      }
    ],
    source: "Codex: Chaos Space Marines / Black Crusade Core Rulebook / Lexicanum: Eye of Terror"
  },
  {
    id: "ev_s16_ch_dp_great_game",
    title: "워프 심연의 위대한 게임 — 대악마의 영역 침공과 영혼 전쟁",
    category: "카오스 엔드게임",
    once: true,
    req: {
      anyCareers: ["daemon_prince"]
    },
    reqLabel: "직군: 데몬 프린스",
    weight: 36,
    text: "물질 우주의 전쟁은 워프 심연에서 영원히 벌어지는 암흑 신들의 위대한 게임에 비하면 한낱 여흥에 불과하다. 그대가 흑요석과 영혼으로 쌓아 올린 데몬 월드의 지평선 너머로, 경쟁 암흑 신의 총애를 받는 태고의 대악마가 끝없는 악마 군세를 이끌고 국경을 침범해 왔다. 영토와 불멸의 권능, 나아가 그대의 진명 자체를 집어삼키려는 영혼 전쟁이 시작된 것이다. 여기서 물러나면 암흑 신들의 비웃음 속에 영원의 왕좌를 빼앗기게 된다.",
    choices: [
      {
        label: "[백병 판정] 불타는 악마 검을 치켜들고 에테르 폭풍 한가운데로 비상해, 침공해 온 경쟁 대악마의 목을 정면으로 꺾고 그 진명을 찢어발긴다",
        check: { stat: "WS", diff: -10 },
        success: {
          text: "하늘을 가리던 태고 대악마의 현신이 그대의 일격 아래 에테르 불꽃으로 붕괴하며 천 년간의 추방형에 처해졌다! 승리의 공물로 영토가 두 배로 넓어지고 암흑 신의 총애가 쏟아졌다.",
          stats: { WS: 10, T: 7, Inf: 12 },
          corruption: 10
        },
        fail: {
          text: "태고 대악마가 내리친 워프 일격에 현신의 날개와 흉갑이 찢어지며 막대한 에테르 본질을 잃고 성채 안쪽으로 밀려났다.",
          wounds: -28,
          stats: { T: -4, Inf: -5 },
          corruption: 8
        }
      },
      {
        label: "[의지 판정] 데몬 월드의 물리 법칙과 중력, 시간을 완전히 뒤집어 침공한 대악마 군세 전체를 끝없는 정신 미궁 속에 가두고 영혼의 정수를 빨아들인다",
        check: { stat: "WP", diff: -10 },
        success: {
          text: "침공군의 현실 결속이 그대의 절대 의지 앞에 물거품처럼 증발했다! 빼앗은 에테르 권능이 그대의 옥좌로 흘러들며 워프 심연에 불멸의 이름을 각인했다.",
          stats: { WP: 11, Int: 7, Inf: 12 },
          wounds: 20,
          corruption: 10
        },
        fail: {
          text: "대악마의 워프 반격이 그대의 영토 결계를 산산이 부수며 역류를 일으켜 깊은 영적 타격과 영토 상실을 입었다.",
          wounds: -26,
          stats: { WP: -4, Inf: -4 },
          corruption: 8
        }
      },
      {
        label: "[지성 판정] 위대한 게임의 끝없는 적대 구도를 역이용해, 또 다른 암흑 신의 악마 군주들에게 침공 대악마의 배후 영토를 밀고하고 양동 포위로 적을 붕괴시킨다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "뒤통수를 찔린 대악마가 경악하며 철군하는 순간, 그대의 악마 군단이 후미를 덮쳐 막대한 영혼 전리품을 거두었다! 워프의 판도를 읽는 교활한 전략가로 이름을 떨쳤다.",
          stats: { Int: 10, Fel: 6, Inf: 11 },
          corruption: 9
        },
        fail: {
          text: "배후에 끌어들이려던 경쟁 악마 군주마저 그대의 영토 끝자락을 노리고 덤벼들어 양면 협공 속에 큰 타격을 입었다.",
          wounds: -24,
          stats: { Inf: -5, Int: -2 },
          corruption: 7
        }
      },
      {
        label: "외곽 영토의 일부를 미끼로 내어 주어 침공군의 기세를 빼놓은 뒤, 흑요석 내성의 방어 결계만 단단히 굳혀 다음 위대한 게임의 국면을 기약한다",
        effect: {
          text: "불멸의 전쟁에서 하루의 후퇴는 영원의 패배가 아니다. 핵심 영혼 제단과 권능의 원천을 온전히 보전한 채 다음 반격을 준비했다.",
          stats: { WP: 6, T: 5, Inf: 6 },
          wounds: -10,
          corruption: 6
        }
      }
    ],
    source: "Codex: Chaos Daemons / Lexicanum: The Great Game"
  },
  {
    id: "ev_s16_ch_dp_realspace_incursion",
    title: "물질 우주 강림의 대가 — 닫히는 워프 균열과 제국 성계 초토화 강습",
    category: "카오스 엔드게임",
    once: true,
    req: {
      anyCareers: ["daemon_prince"]
    },
    reqLabel: "직군: 데몬 프린스",
    weight: 38,
    text: "제국 요새 성계의 하늘을 찢고 열린 얇은 워프 틈새를 통해 불멸의 현신으로 강림했다. 그러나 차갑고 완고한 물질 우주의 물리 법칙은 워프의 존재를 거부하는 족쇄와 같다. 등 뒤의 워프 균열이 서서히 오므라들며 에테르 본질을 갉아먹기 시작한 지금, 제국 성계 사령부의 궤도 방어선을 단숨에 초토화하고 막대한 필멸자 영혼의 공물을 바쳐야만 균열을 붙들어 성계 전체를 지옥으로 바꿀 수 있다.",
    choices: [
      {
        label: "[백병 판정] 현실의 족쇄가 날개를 짓누르기 전에 제국 성계 사령부 요새로 곧장 강하해, 궤도 방어선의 지휘부와 타이탄 호위대를 피의 폭풍으로 분쇄한다",
        check: { stat: "WS", diff: -10 },
        success: {
          text: "요새 첨탑이 무너지고 수십만 병사의 절규가 워프 균열을 다시 활짝 찢어 놓았다! 쏟아지는 영혼의 공물 속에 성계 전체가 그대의 불멸 현신 아래 무릎을 꿇었다.",
          stats: { WS: 11, T: 7, Inf: 13 },
          corruption: 12
        },
        fail: {
          text: "제국 요새의 집중 대공 포화와 현실 붕괴의 반동이 동시에 덮쳐, 현신의 육신이 심하게 부서진 채 워프 너머로 밀려났다.",
          wounds: -30,
          stats: { T: -4, Inf: -5 },
          corruption: 8
        }
      },
      {
        label: "[의지 판정] 닫혀 가는 워프 틈새를 거대한 양손으로 억지로 찢어 열어 둔 채, 제국 성계의 아스트로패스 첨탑을 불경한 등대로 전복시켜 영구적 악마 교두보를 세운다",
        logSummary: "닫히는 워프 틈새를 억지로 열어 둔 채 아스트로패스 첨탑을 불경한 등대로 바꿔 교두보를 세운다",
        check: { stat: "WP", diff: -10 },
        success: {
          text: "아스트로패스 합창단의 비명이 워프 항로의 등불을 핏빛으로 물들였다! 균열이 영구적으로 고정되며 성계 방어망이 통째로 암흑의 바다에 잠겼다.",
          stats: { WP: 11, Int: 6, Inf: 13 },
          wounds: -10,
          corruption: 12
        },
        fail: {
          text: "물질 우주의 차가운 법칙이 영혼 결속을 갈가리 찢어 놓으며 엄청난 고통과 함께 현신이 불안정해져 강습이 중단되었다.",
          wounds: -28,
          stats: { WP: -4, Inf: -5 },
          corruption: 8
        }
      },
      {
        label: "[권위 판정] 궤도 밖에서 대기하던 배신자 함대와 지하 이단 교단에 동시 총공세를 명해, 성계 행성 세 곳에서 동시에 피의 제단을 점화시켜 강림 시간을 연장한다",
        logSummary: "배신자 함대와 지하 이단 교단에 동시 총공세를 명해 세 행성에서 피의 제단을 점화시켜 강림을 연장한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "세 행성의 첨탑에서 동시에 솟아오른 검은 불기둥이 워프 장막을 녹여 버렸다! 배신자 군단과 악마 군세가 합류하며 성계 전체를 초토화하고 막대한 공물을 수확했다.",
          stats: { Inf: 13, Fel: 7, WP: 6 },
          corruption: 11
        },
        fail: {
          text: "제국 해군 증원 함대가 이단 교단의 제단 행성을 먼저 궤도 폭격해 버리는 바람에 균열이 급속히 닫히며 큰 영적 손실을 입고 철수했다.",
          wounds: -24,
          stats: { Inf: -6, Fel: -3 },
          corruption: 7
        }
      },
      {
        label: "닫히는 균열에 억지로 매달려 본질을 소모하는 대신, 이미 무너뜨린 외곽 방어 함대의 영혼과 성물만 신속히 거두어 당당히 워프 영토로 복귀한다",
        effect: {
          text: "물질 우주는 언제든 다시 찢고 내려올 사냥터일 뿐이다. 제국 성계에 지워지지 않는 공포의 상흔을 남기고 온전한 권능을 보존한 채 심연으로 귀환했다.",
          stats: { WP: 7, Inf: 8, T: 5 },
          wounds: 15,
          corruption: 8
        }
      }
    ],
    source: "Codex: Chaos Daemons / Lexicanum: Daemonic Incursion / Black Crusade Core"
  }
];
