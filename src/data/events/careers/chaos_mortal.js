// 카오스 필멸자 계급(컬티스트 · 챔피언) 및 4대신 각인 분기 사건 (chaos_ranks.js 2분할 — Stage 27 C-3)
export default [
  {
    id: "ev_s14_ch_cult_uprising",
    title: "카오스 컬티스트 — 하이브 발전소 봉기 전야와 암흑의 징표",
    category: "카오스 교단",
    once: true,
    req: {
      anyCareers: ["chaos_cultist"],
      excludeHabitats: ["void"],
      sceneNeeds: { minUrban: "hive", hasManufactorum: true },
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 카오스 컬티스트",
    weight: 36,
    text: "하층 하이브의 녹슨 배수관 아래, 수백 개의 밀랍 초가 팔각별의 제단을 붉게 비추고 있다. 구역 전역에 숨어 있던 일곱 개 지하 교단 세포가 마침내 하이브 주 발전소를 점거할 봉기 전야에 집결했다. 아르비테스 진압대의 철화망이 사방에서 조여 오는 가운데, 광신도들은 검은 제단 앞에서 어느 암흑 권능의 징표를 높이 들 것인지 그대의 선언을 기다린다. 이 밤의 피와 속삭임이 곧 행성 전체를 집어삼킬 반란의 신호탄이 될 것이다.",
    choices: [
      {
        label: "[백병 판정] 피의 제단에 쇠망치를 내리찍어 코른의 징표를 선포하고 무장 돌격대를 이끌어 발전소 정문을 돌파한다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "끓어오르는 분노 속에 발전소 철문이 뜯겨 나갔다! 놋쇠빛 코른의 낙인이 피부 아래 새겨지며 무장 교단원들이 광기 어린 함성으로 그대를 따랐다.",
          stats: { WS: 7, T: 5, Inf: 6 },
          faith: -10,
          corruption: 9,
          addTags: ["mark_khorne", "wanted_by_inquisition"]
        },
        fail: {
          text: "아르비테스 진압대의 산탄 세례에 제단이 부서지며 깊은 상처를 입었고, 피의 신의 낙인은 내려지지 않은 채 발전소 외곽으로 쫓겨났다.",
          wounds: -18,
          stats: { Inf: -3 },
          corruption: 8
        }
      },
      {
        label: "[지성 판정] 발전소 전력망과 복스 통신에 젠취의 아홉 갈래 암호를 심어 방위군이 서로를 쏘도록 공작한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "조명이 일제히 꺼지고 거짓 경보가 울리자 수비대가 자중지란에 빠졌다! 푸른 불꽃과 함께 젠취의 낙인이 눈동자에 새겨지며 발전소가 손에 들어왔다.",
          stats: { Int: 7, WP: 5, Inf: 6 },
          faith: -10,
          corruption: 9,
          addTags: ["mark_tzeentch", "wanted_by_inquisition"]
        },
        fail: {
          text: "암호 역류로 단말기가 폭발해 화상을 입으며 거점 점거에 실패했고, 변화의 군주도 냉소적으로 시선을 거두었다.",
          wounds: -14,
          stats: { Inf: -3 },
          corruption: 8
        }
      },
      {
        label: "[강인 판정] 냉각수 배관에 너글의 부패 포자를 풀어 수비대의 호흡기를 마비시키고 역병의 깃발을 올린다",
        check: { stat: "T", diff: -5 },
        success: {
          text: "녹빛 안개가 터빈실로 번지자 방위군 병사들이 기침 속에 쓰러졌다! 고통을 지우는 너글의 낙인이 육신에 스며들며 발전소가 교단의 요새가 되었다.",
          stats: { T: 8, WP: 4, Inf: 5 },
          wounds: 12,
          faith: -10,
          corruption: 9,
          addTags: ["mark_nurgle", "wanted_by_inquisition"]
        },
        fail: {
          text: "방독면이 찢겨 역병 독기에 폐부가 상했으나 포자가 냉각수 관에 닿기 전 진압당해 너글의 낙인을 얻지 못했다.",
          wounds: -12,
          stats: { Inf: -3 },
          corruption: 8
        }
      },
      {
        label: "[교섭 판정] 슬라네쉬의 황홀한 선동과 금지된 향료로 구역 감독관과 경비병의 이성을 녹여 문을 열게 한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "달콤한 속삭임과 현악 선율에 취한 경비대장이 스스로 보안 격벽을 열었다! 슬라네쉬의 낙인이 감각을 벼려 주며 피 한 방울 없이 제어실을 장악했다.",
          stats: { Fel: 7, Ag: 5, Inf: 6 },
          faith: -10,
          corruption: 9,
          addTags: ["mark_slaanesh", "wanted_by_inquisition"]
        },
        fail: {
          text: "경비병들이 정신을 차려 난투 끝에 밀려났고, 도취의 제전이 중단되며 슬라네쉬의 낙인도 흩어지고 말았다.",
          wounds: -16,
          stats: { Inf: -3 },
          corruption: 8
        }
      },
      {
        label: "어느 한 신에게도 종속되지 않고 팔각별의 이름으로 교단 세포들을 분산 침투시켜 안전하게 발전소를 마비시킨다",
        effect: {
          text: "단일 권능의 변덕에 영혼을 저당 잡히지 않은 채 칠흑의 정전을 일으켰다. 하층 하이브 전역에 그대의 이단 세포망이 뿌리를 내렸다.",
          stats: { Int: 5, Fel: 4, Inf: 6 },
          corruption: 6,
          addTags: ["wanted_by_inquisition"]
        }
      }
    ],
    source: "Dark Heresy: Disciples of the Dark Gods / Black Crusade Core"
  },
  {
    id: "ev_s14_ch_champion_warband",
    title: "카오스 챔피언 — 하수구의 촛불에서 수천 워밴드의 군주로",
    category: "카오스 대비",
    once: true,
    req: {
      anyCareers: ["chaos_champion"],
      anyPastCareers: ["chaos_cultist"],
      allTags: ["chaos_champion"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 카오스 챔피언 · 경력: 카오스 컬티스트",
    weight: 38,
    text: "한때는 아르비테스의 군화 소리에 숨을 죽이며 하수구 구석에서 밀랍 초를 켜던 말단 컬티스트였다. 그러나 이제 그대의 발아래에는 변절한 방위군 연대와 광신도 수천 명으로 이루어진 거대한 필멸자 워밴드가 무릎을 꿇고 있다. 바로 그때, 낡은 사제복을 찢어 두른 경쟁 설교자가 '저 자는 여전히 쥐새끼처럼 숨어 살던 하층 신도에 불과하다'며 군중 앞에서 그대의 지휘권에 도전장을 던졌다. 피와 공포로 세운 암흑의 왕좌를 증명할 차례다.",
    choices: [
      {
        label: "[백병 판정] 수천 신도가 지켜보는 제단 위로 경쟁 설교자를 끌어올려 단칼에 목을 베고 워밴드의 공포를 각인한다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "검은 제단 위로 피가 흩뿌려지자 수천 명의 변절 병사와 광신도가 일제히 무기를 치켜들며 그대의 칭호를 연호했다! 더 이상 하수구의 그림자는 남아 있지 않다.",
          stats: { WS: 7, Inf: 9, WP: 4 },
          corruption: 8
        },
        fail: {
          text: "경쟁 설교자가 숨겨 둔 독 단검에 옆구리를 베였으나, 끝내 상대의 목을 꺾어 쓰러뜨리며 피로 물든 권좌를 지켜 냈다.",
          wounds: -20,
          stats: { WS: 4, Inf: 4 },
          corruption: 6
        }
      },
      {
        label: "[교섭 판정] 한낱 지하 세포에서 시작해 제국 수비대를 무너뜨린 자신의 전설을 포효하며 경쟁자의 추종자들까지 단숨에 흡수한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "천둥 같은 웅변이 광장을 집어삼키자 경쟁자의 호위병들마저 창끝을 돌려 옛 주인을 결박했다! 워밴드 전체가 완벽한 광신으로 결속되었다.",
          stats: { Fel: 8, Inf: 10, WP: 5 },
          corruption: 6
        },
        fail: {
          text: "양측 추종자들 사이에 유혈 충돌이 벌어져 적지 않은 피해를 입었으나, 결국 그대의 이름이 광장을 제압했다.",
          wounds: -14,
          stats: { Fel: 4, Inf: 4 },
          corruption: 6
        }
      },
      {
        label: "[사이커 전용 · 의지 판정] 워프의 불길로 경쟁자의 성대를 태워 침묵시키고 암흑 신의 대행자임을 현현한다",
        req: { allTags: ["psyker"] },
        check: { stat: "WP", diff: 0 },
        success: {
          text: "손끝에서 뻗어 나온 보랏빛 번개가 설교자의 입을 봉하자, 군중 전체가 공포와 경외 속에 이마를 땅에 찧었다!",
          stats: { WP: 8, Inf: 10, Int: 4 },
          corruption: 9
        },
        fail: {
          text: "워프 반동으로 코피를 흘리며 잠시 휘청였으나, 불타오른 설교자의 비명 덕분에 군중의 복종만은 확실히 거머쥐었다.",
          wounds: -16,
          stats: { WP: 4 },
          corruption: 8
        }
      },
      {
        label: "경쟁자의 목숨을 당장 거두는 대신 가장 치명적인 제국 요새 돌격의 선봉장으로 몰아넣어 피로 충성을 증명하게 한다",
        effect: {
          text: "이겨도 그대의 공이고 죽어도 정적이 사라지는 냉혹한 계책이었다. 사흘 뒤 요새 외벽이 무너진 자리에는 그대의 깃발만이 남았다.",
          stats: { Int: 6, Inf: 7, Fel: 4 },
          corruption: 5
        }
      }
    ],
    source: "Lexicanum: Champion of Chaos / Black Crusade Core"
  },
  {
    id: "ev_s14_ch_fallen_lord",
    title: "타락한 제국의 기둥 — 한때 황제의 이름으로 다스리던 성채의 화염",
    category: "카오스 대비",
    once: true,
    req: {
      anyCareers: ["chaos_champion"],
      anyPastCareers: [
        "planetary_governor",
        "militarum_general",
        "inquisitor",
        "ecclesiarchy_cardinal",
        "admin_departmento_head",
        "rogue_trader"
      ],
      allTags: ["chaos_champion"],
      excludeTags: ["custodes", "grey_knight"]
    },
    reqLabel: "직군: 카오스 챔피언 · 전직 제국 고위 통치자/장성/심문관/추기경",
    weight: 40,
    text: "붉은 연기가 치솟는 성채 너머로 한때 그대가 서명하고 축복했던 제국의 쌍두 독수리 깃발이 불길에 휩싸여 무너져 내린다. 불과 몇 해 전만 해도 황제의 이름으로 행성과 군대, 교구와 함대를 호령하던 제국 고위층이었으나, 이제 그대는 암흑의 군기 아래 옛 부하들의 성채를 포위하고 있다. 항복을 거부한 수비대 지휘관이 복스 통신 너머로 떨리는 목소리를 보낸다. '각하, 어찌하여 스스로 세우신 맹세와 제국을 불태우십니까!'",
    choices: [
      {
        label: "[지성 판정] 과거 직접 설계했던 방어선과 보급로의 사각을 정확히 찔러 단 하루 만에 성채를 무너뜨린다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "성채의 비밀 수로와 예비 발전소 위치를 꿰뚫고 있던 그대의 지휘 앞에 방어선은 종잇장처럼 무너졌다! 옛 권좌의 무기고가 통째로 암흑 워밴드의 것이 되었다.",
          stats: { Int: 8, Inf: 10, WP: 5 },
          corruption: 7,
          addTags: ["wanted_by_inquisition"]
        },
        fail: {
          text: "옛 부하들이 그대의 전술을 예측하고 지하 통로에 매복 폭탄을 심어 두어 큰 타격을 입었으나, 결국 성채를 점령했다.",
          wounds: -18,
          stats: { Int: 4, Inf: 5 },
          corruption: 6
        }
      },
      {
        label: "[교섭 판정] 옛 부하들의 이름과 테라가 저지른 냉혹한 착취를 조목조목 읊으며 성문을 열고 암흑의 깃발 아래 합류하라 회유한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "한때 존경하던 상관의 위엄 어린 목소리에 흔들린 수비대 중대 절반이 스스로 성문을 열었다! 제국의 정예 병력이 그대로 그대의 변절 군단으로 편입되었다.",
          stats: { Fel: 9, Inf: 10, WP: 4 },
          corruption: 8,
          addTags: ["wanted_by_inquisition"]
        },
        fail: {
          text: "충성파 커미사르가 즉시 통신망을 끊고 수비대를 독려해 치열한 시가전을 치러야 했다.",
          wounds: -16,
          stats: { Fel: 4, Inf: 4 },
          corruption: 6
        }
      },
      {
        label: "[권위 판정] 복스 채널을 끊고 중포병대에 전면 소이 포격을 명해 과거의 명예와 감상을 성채와 함께 재로 묻어 버린다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "한 치의 망설임도 없는 명령에 성채 첨탑이 화염 기둥 속으로 붕괴했다! 워밴드 전사들은 과거마저 불태우는 군주의 냉혹함에 전율했다.",
          stats: { Inf: 9, WP: 7, WS: 4 },
          corruption: 9,
          addTags: ["wanted_by_inquisition"]
        },
        fail: {
          text: "수비대의 최후 대포병 사격이 지휘소 인근에 떨어져 파편상을 입었으나, 끝내 성채의 깃발을 끌어내렸다.",
          wounds: -18,
          stats: { WP: 5, Inf: 4 },
          corruption: 7
        }
      },
      {
        label: "옛 부하들에게 마지막 침묵의 경의를 남기고, 탈취한 제국 암호 장부와 군수 창고만 챙겨 다음 성계로 진군한다",
        effect: {
          text: "불타는 성채를 등지고 함선에 올랐다. 한때 제국을 떠받치던 기둥은 이제 그 내부 구조를 가장 잘 아는 치명적인 칼날이 되었다.",
          stats: { WP: 6, Int: 5, Inf: 7 },
          corruption: 5
        }
      }
    ],
    source: "Lexicanum: Siege of Vraks / Badab War / Black Crusade"
  },
  {
    id: "ev_s16_ch_khorne_skull",
    title: "황동 성채의 부름 — 월드 이터 버저커의 해골 투기장",
    category: "카오스 엔드게임",
    once: true,
    req: {
      allTags: ["mark_khorne"],
      anyTags: ["chaos_champion", "renegade_marine", "chaos_lord"],
      excludeTags: ["daemon_prince", "custodes", "grey_knight"]
    },
    reqLabel: "이력: 코른의 낙인 · 카오스 챔피언 · 배신자 아스타르테스 · 카오스 로드",
    weight: 34,
    text: "피와 녹이 엉겨 붙은 궤도 요새의 황동 투기장에 도살자의 못에 취한 광기 어린 함성이 메아리친다. 붉고 놋쇠빛으로 물든 갑주를 두른 월드 이터 버저커 워밴드가 제국 요새 공동 침공의 총지휘권을 놓고 피의 맹약을 요구했다. 거대한 체인액스를 어깨에 걸친 버저커 군주가 침을 뱉으며 으르렁거린다. '비겁한 사이커 요술과 원거리 탄막 뒤에 숨는 버러지에게는 황동 성채가 침을 뱉을 뿐이다! 지휘권을 원한다면 오직 순수한 칼날과 육신으로 해골 투기장에서 증명하라!'",
    choices: [
      {
        label: "[백병 판정] 원거리 화기와 술수를 전부 내던지고 근접 무기 한 자루로 월드 이터 버저커 군주와 정면 일기토를 치른다",
        check: { stat: "WS", diff: -10 },
        success: {
          text: "불꽃 튀는 난타전 끝에 도살자의 못에 미쳐 날뛰는 버저커 군주의 체인액스를 부러뜨리고 투구를 갈랐다! 피가 황동 바닥을 적시자 월드 이터 전사들이 광적인 포효와 함께 그대의 깃발 아래 무릎을 꿇었다.",
          stats: { WS: 9, T: 6, Inf: 10 },
          corruption: 8
        },
        fail: {
          text: "광전사의 무자비한 연격에 갑주와 뼈가 깊게 갈라지며 투기장 바닥에 쓰러졌다. 목숨만은 건졌으나 피의 맹약 주도권을 월드 이터에게 내주어야 했다.",
          wounds: -26,
          stats: { Inf: -4, WS: 3 },
          corruption: 6
        }
      },
      {
        label: "[강인 판정] 버저커 정예 투사 여덟 명과 연달아 맞붙는 피의 연전에 뛰어들어 끝까지 서 있는 불굴의 육신으로 맹주의 자격을 증명한다",
        check: { stat: "T", diff: -5 },
        success: {
          text: "여덟 번째 도전자가 모래 바닥에 고꾸라질 때까지 단 한 걸음도 물러서지 않았다! 황동 성채의 붉은 시선이 내려앉으며 버저커 워밴드 전체가 피의 서약을 바쳤다.",
          stats: { T: 9, WS: 6, Inf: 9 },
          wounds: -8,
          corruption: 8
        },
        fail: {
          text: "여섯 번째 도전자와의 혈전 끝에 과다 출혈과 탈진으로 무릎을 꿇고 말았다. 조롱 속에 약탈 지분 절반을 빼앗긴 채 투기장에서 물러났다.",
          wounds: -24,
          stats: { Inf: -3, T: 3 },
          corruption: 6
        }
      },
      {
        label: "[권위 판정] 사로잡아 둔 제국 사이커와 배신자 요술사들을 황동 제단에서 직접 도륙해 바치며, 비겁한 마법을 척결할 피의 성전 총지휘권을 선포한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "마법사들의 피가 놋쇠 제단을 적시는 순간 버저커들이 광희에 차 무기를 두드렸다! 요술을 혐오하는 코른의 계율 앞에 월드 이터 군주마저 그대의 지휘권을 인정했다.",
          stats: { Inf: 10, WP: 6, WS: 5 },
          corruption: 8
        },
        fail: {
          text: "'제물 따위로 피의 결투를 대신하려 드느냐!' 격노한 버저커 군주가 도끼 자루로 그대를 후려쳐 큰 부상을 입히고 회담을 난투로 몰아넣었다.",
          wounds: -20,
          stats: { Inf: -5 },
          corruption: 6
        }
      },
      {
        label: "투기장 내전으로 정예 병력을 소모하는 대신, 다음 제국 요새 강습에서 더 많은 지휘관의 해골을 베는 쪽이 전리품을 독식하는 경쟁 협약을 맺는다",
        effect: {
          text: "피의 신은 누구의 손이든 더 많은 피가 흐르는 것을 기뻐한다. 불필요한 유혈 충돌을 피하고 제국 수비대를 향한 핏빛 경주에 돌입했다.",
          stats: { WS: 5, T: 4, Inf: 6 },
          corruption: 5
        }
      }
    ],
    source: "Codex: World Eaters / Codex: Chaos Daemons / Black Crusade: Tome of Blood"
  },
  {
    id: "ev_s16_ch_tzeentch_fate",
    title: "수정 미궁의 속삭임 — 사우전드 선 의회와 아홉 갈래 배신의 예언서",
    category: "카오스 엔드게임",
    once: true,
    req: {
      allTags: ["mark_tzeentch"],
      anyTags: ["chaos_champion", "renegade_marine", "chaos_lord"],
      excludeTags: ["daemon_prince", "custodes", "grey_knight"]
    },
    reqLabel: "이력: 젠취의 낙인 · 카오스 챔피언 · 배신자 아스타르테스 · 카오스 로드",
    weight: 34,
    text: "푸른 워프 화염이 벽면을 따라 거꾸로 흐르는 은하 외곽의 수정 첨탑에서, 침묵의 루브릭 마린들을 거느린 사우전드 선 소서러 의회가 그대를 맞이했다. 황금 가면 너머로 속삭이는 수석 소서러가 살아 움직이는 워프 잉크로 쓰인 두루마리를 내민다. 제국 성역 방어망을 통째로 붕괴시킬 아홉 갈래 배신의 예언서지만, 행간마다 읽는 자의 영혼을 소서러 의회의 장기말로 묶어 버릴 교묘한 술수와 모순이 똬리를 틀고 있다.",
    choices: [
      {
        label: "[지성 판정] 예언서의 아홉 문단 사이에 숨겨진 거짓 주석을 역해독해, 의회 소서러들이 서로를 배신하게 만드는 열 번째 변수를 몰래 심어 넣는다",
        check: { stat: "Int", diff: -10 },
        success: {
          text: "수석 소서러가 마지막 룬을 낭송하는 찰나, 그대가 비틀어 둔 술식이 역류해 경쟁 소서러 둘을 수정 먼지로 흩어 버렸다! 의회 전체가 전율 속에 그대를 대등한 지혜의 군주로 받들었다.",
          stats: { Int: 10, WP: 6, Inf: 9 },
          corruption: 8
        },
        fail: {
          text: "소서러 의회는 그대의 역공작마저 첫 장에 예견해 두었다! 두루마리에서 푸른 화염이 폭발해 화상을 입고 워밴드의 비밀 항로 하나를 빼앗겼다.",
          wounds: -22,
          stats: { Inf: -4, Int: 3 },
          corruption: 7
        }
      },
      {
        label: "[의지 판정] 수정 미궁의 메아리가 정신을 찢으려 드는 찰나, 예언서 중심의 금지된 진명을 정면으로 직시해 아홉 갈래 운명의 실타래를 거머쥔다",
        req: { excludeTags: ["blank"] },
        check: { stat: "WP", diff: -10 },
        success: {
          text: "아홉 가지 미래의 분기가 뇌리 속에서 수정처럼 맞물렸다! 시공을 꿰뚫는 워프 감각과 사이킥 통찰이 각성하자 사우전드 선 의회가 경외 속에 고개를 숙였다.",
          stats: { WP: 10, Int: 7, Inf: 8 },
          addTags: ["psyker"],
          corruption: 9
        },
        fail: {
          text: "금지된 진명의 무게에 정신 방벽이 갈라지며 푸른 번개가 육신을 태웠다. 변이의 붕괴만은 가까스로 막았으나 뼈아픈 영적 상흔이 남았다.",
          wounds: -24,
          stats: { T: -4, WP: 3 },
          corruption: 8
        }
      },
      {
        label: "[교섭 판정] 소서러 의회 내부의 파벌 암투를 간파하고, 야심 찬 이인자에게 밀약을 제안해 수석 소서러를 축출한 뒤 예언서의 권한을 양분한다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "배신을 찬미하는 변화의 군주답게 의회 이인자가 환희에 차 그대의 손을 잡았다! 수석 소서러가 실각한 자리에서 금지된 고서와 루브릭 호위대의 지원을 확보했다.",
          stats: { Fel: 9, Int: 6, Inf: 9 },
          corruption: 7
        },
        fail: {
          text: "이인자 역시 수석 소서러와 입을 맞춘 이중 덫이었다! 조롱 섞인 웃음 속에 기습을 당해 상처를 입고 첨탑에서 물러나야 했다.",
          wounds: -18,
          stats: { Fel: -4, Inf: -3 },
          corruption: 6
        }
      },
      {
        label: "예언서 전체를 삼키는 함정을 피하고 첫 번째 장의 비밀 워프 항로만 베껴 챙긴 뒤, 의회에는 모호한 약조만 남기고 수정 첨탑을 떠난다",
        effect: {
          text: "젠취의 선물에는 언제나 대가가 따르지만, 전부를 욕심내지 않는 자만이 사슬을 벗어난다. 확보한 비밀 항로만으로도 제국 성계의 방어선을 우회할 길을 열었다.",
          stats: { Int: 6, WP: 4, Inf: 5 },
          corruption: 5
        }
      }
    ],
    source: "Codex: Thousand Sons / Codex: Chaos Daemons / Black Crusade: Tome of Fate"
  },
  {
    id: "ev_s16_ch_nurgle_garden",
    title: "역병 함대의 축복 — 데스 가드 전함과 부패의 솥단지 의식",
    category: "카오스 엔드게임",
    once: true,
    req: {
      allTags: ["mark_nurgle"],
      anyTags: ["chaos_champion", "renegade_marine", "chaos_lord"],
      excludeTags: ["daemon_prince", "custodes", "grey_knight"]
    },
    reqLabel: "이력: 너글의 낙인 · 카오스 챔피언 · 배신자 아스타르테스 · 카오스 로드",
    weight: 34,
    text: "녹슨 쇠종이 일곱 번 울려 퍼지며 썩은 안개 속에서 데스 가드의 거대한 역병 전함이 궤도에 닻을 내렸다. 부풀어 오른 녹빛 갑주 사이로 독충을 흘리는 플레이그 마린 지휘관이 합동 작전을 제안한다. 아뎁타 소로리타스의 화염 방어선이 지키는 제국 성지 행성의 지하 대수맥에 거대한 부패의 솥단지를 풀어 행성 전체를 너글의 정원으로 개화시키자는 것이다. 성공하면 불멸의 축복과 역병 함대의 후원을 얻지만, 정화의 불꽃이 이미 지하 통로로 밀려들고 있다.",
    choices: [
      {
        label: "[강인 판정] 솥단지에서 피어오르는 칠흑빛 역병 증기를 맨몸으로 들이마신 채, 소로리타스의 화염 포화를 뚫고 지하 식수원 정중앙에 부패액을 쏟아붓는다",
        check: { stat: "T", diff: -10 },
        success: {
          text: "성스러운 화염마저 녹빛 고름과 역병 안개에 맥없이 꺼져 버렸다! 대성당 지하 수맥 전체가 너글의 정원으로 만개하며 데스 가드 지휘관이 일곱 번 종을 울려 그대를 찬양했다.",
          stats: { T: 10, WP: 6, Inf: 10 },
          wounds: 20,
          corruption: 9
        },
        fail: {
          text: "소로리타스의 멜타 화력이 부패한 외피마저 깊숙이 꿰뚫고 태워 버렸다! 가까스로 솥단지를 기울였으나 육신에 심각한 화상과 균열을 입었다.",
          wounds: -24,
          stats: { Ag: -4, T: 4 },
          corruption: 7
        }
      },
      {
        label: "[지성 판정] 성지 행성의 지하 수압망과 성수 정화 배관의 역류 지점을 정밀 계산해, 단 일곱 방울의 배양액만으로 대륙 전체의 식수원을 동시에 감염시킨다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "국교 사제들이 축복의 성수를 순례자들에게 나누어 주는 순간 행성 전역에서 역병의 꽃이 일제히 피어올랐다! 데스 가드 역병 연금술사들이 경탄하며 금지된 역병 병기를 바쳤다.",
          stats: { Int: 9, T: 6, Inf: 9 },
          corruption: 8
        },
        fail: {
          text: "성당 지하의 비상 소각 격벽이 먼저 닫히며 독기가 아군 통로로 역류해 진영이 크게 흔들렸고, 퇴각 도중 큰 피해를 입었다.",
          wounds: -18,
          stats: { Inf: -4, Int: 3 },
          corruption: 6
        }
      },
      {
        label: "[권위 판정] 느릿하게 행진하는 데스 가드 플레이그 마린 전대와 역병 군세를 일사불란하게 통솔해, 성지 수비대의 포위망을 정면으로 짓밟고 의식을 완수한다",
        check: { stat: "Inf", diff: -5 },
        success: {
          text: "일곱 번의 종소리가 울릴 때마다 성지 방어선이 부식되어 무너졌다! 역병 함대의 장교들이 그대를 너글의 정원이 길러 낸 진정한 전쟁 군주로 인정했다.",
          stats: { Inf: 10, T: 7, WS: 5 },
          corruption: 8
        },
        fail: {
          text: "오만한 데스 가드 분대장들이 그대의 명령을 무시하고 제멋대로 행군하는 바람에 측면을 찔려 중상을 입었다.",
          wounds: -22,
          stats: { Inf: -5 },
          corruption: 6
        }
      },
      {
        label: "소로리타스의 정화 화망과 정면 충돌하는 대신, 외곽 순례자 저수지에 역병 포자를 천천히 풀어 두고 역병 함대와 함께 궤도 봉쇄로 성지를 말려 죽인다",
        logSummary: "정면 충돌을 피한 채 순례자 저수지에 포자를 풀어 두고 궤도 봉쇄로 성지를 말려 죽인다",
        effect: {
          text: "서두를 이유는 없다. 부패와 시간은 언제나 역병의 아버지 편이다. 석 달 뒤 성지 행성의 종소리는 모두 침묵했고, 전리품은 온전히 함대의 차지가 되었다.",
          stats: { T: 6, WP: 5, Inf: 6 },
          wounds: 10,
          corruption: 6
        }
      }
    ],
    source: "Codex: Death Guard / Codex: Chaos Daemons / Black Crusade: Tome of Decay"
  },
  {
    id: "ev_s16_ch_slaanesh_excess",
    title: "쾌락 궁전의 메아리 — 엠퍼러스 칠드런 노이즈 마린과 완벽의 결투",
    category: "카오스 엔드게임",
    once: true,
    req: {
      allTags: ["mark_slaanesh"],
      anyTags: ["chaos_champion", "renegade_marine", "chaos_lord"],
      excludeTags: ["daemon_prince", "custodes", "grey_knight"]
    },
    reqLabel: "이력: 슬라네쉬의 낙인 · 카오스 챔피언 · 배신자 아스타르테스 · 카오스 로드",
    weight: 34,
    text: "불타 무너진 제국 대극장의 붉은 대리석 무대 위로, 자줏빛과 황금 갑주를 걸친 엠퍼러스 칠드런 노이즈 마린 합창단이 소닉 블래스터의 불협화음을 울리며 내려섰다. 무대 중앙에 선 완벽주의 결투사가 날카로운 세검을 겨누며 황홀한 목소리로 외친다. 쾌락의 궁전에 바칠 가장 순수한 감각의 예술을 증명하기 위해, 음파 폭풍 속에서 단 한 치의 흠결도 없는 검무 결투를 치르자는 것이다. 이기면 극한의 영광과 노이즈 마린 전대의 충성을 얻지만, 서투른 동작은 곧 추악한 죽음의 악보가 된다.",
    choices: [
      {
        label: "[민첩 판정] 대리석 기둥마저 산산이 부수는 소닉 블래스터의 음파 사이를 춤추듯 스쳐 지나며, 엠퍼러스 칠드런 검사의 급소를 완벽한 검무로 베어 낸다",
        check: { stat: "Ag", diff: -10 },
        success: {
          text: "음파가 찢어 놓은 파편 사이를 번개처럼 가르며 상대의 장검을 튕겨 내고 투구 정중앙에 완벽한 선을 그었다! 노이즈 마린들이 황홀한 화음을 울리며 그대를 예술의 주인으로 떠받들었다.",
          stats: { Ag: 10, WS: 8, Inf: 9 },
          corruption: 8
        },
        fail: {
          text: "더 완벽한 발걸음에 집착한 찰나 블래스트마스터의 충격 음파를 정통으로 맞아 육신과 감각이 뒤틀린 채 무대 바닥에 나뒹굴었다.",
          wounds: -24,
          stats: { Ag: -3, WS: 3 },
          corruption: 7
        }
      },
      {
        label: "[백병 판정] 살을 가르는 고통마저 감각의 향연으로 받아들이며 결투사와 숨 막히는 검격전을 벌여, 쾌락의 궁전에 바칠 장엄한 승리를 새긴다",
        check: { stat: "WS", diff: -10 },
        success: {
          text: "수십 합 동안 칼날이 부딪치는 쇳소리가 광적인 교향곡처럼 대극장을 가득 채웠다! 끝내 상대의 손목을 베어 넘기며 완벽한 무위의 정점에 섰다.",
          stats: { WS: 10, Ag: 6, Inf: 9 },
          corruption: 8
        },
        fail: {
          text: "상대의 독 바른 세검에 어깨와 옆구리를 연달아 베이며 붉은 피를 쏟았다. 쓰라린 쾌감이 척추를 찔렀으나 명예와 전리품은 상대에게 넘어갔다.",
          wounds: -26,
          stats: { Inf: -4, WS: 3 },
          corruption: 7
        }
      },
      {
        label: "[교섭 판정] 노이즈 마린 합창단의 광적인 소음을 뛰어넘는 매혹적 지휘와 선동으로, 그들의 음파 교향곡을 제국 방어군의 정신을 무너뜨릴 대공연으로 이끌어 낸다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "오만하던 엠퍼러스 칠드런 지휘관이 감격에 겨워 칼을 거두었다! 음파 병기 전대가 그대의 군세에 합류하며 다음 정복전을 피의 가극으로 수놓을 것을 맹세했다.",
          stats: { Fel: 10, Inf: 10, Ag: 5 },
          corruption: 8
        },
        fail: {
          text: "'평범하고 지루한 혀놀림은 고막을 더럽힐 뿐이다!' 노이즈 마린들이 일제히 소닉 블래스터를 쏘아 대어 피를 쏟으며 무대에서 물러나야 했다.",
          wounds: -20,
          stats: { Fel: -4, Inf: -3 },
          corruption: 6
        }
      },
      {
        label: "치명적인 결투에 목숨을 거는 대신, 탈취한 성당의 금지된 향료와 귀족 성물을 예물로 바쳐 엠퍼러스 칠드런 약탈대와 느슨한 공동 약탈 협정을 맺는다",
        logSummary: "목숨 건 결투 대신 탈취한 금지 향료와 성물을 바쳐 엠퍼러스 칠드런과 공동 약탈 협정을 맺는다",
        effect: {
          text: "탐닉의 전사들은 더 자극적인 전리품이 약속된 곳이라면 기꺼이 총구를 돌린다. 치명적인 내분을 피하고 실속 있는 연합을 꾸렸다.",
          stats: { Fel: 5, Ag: 5, Inf: 6 },
          corruption: 5
        }
      }
    ],
    source: "Codex: Chaos Space Marines / Codex: Chaos Daemons / Black Crusade: Tome of Excess"
  }
];
