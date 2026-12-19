// 분기 사건 — Stage 27 중견기(23~45세) 비민간 세력 특화 팩 (기계교 · 전투 수녀/국교회 · 임페리얼 나이트 · 항법사 · 크리그/야만·데스월드 · 카오스, 8종)
export default [
  {
    id: "ev_s27_life_01",
    title: "순수 사유 의식 — 중견 기계교도의 잔향 감정",
    category: "중견기",
    once: true,
    req: {
      minAge: 23,
      maxAge: 45,
      maxCareerTier: 4,
      anyCareers: ["tech_priest"],
      excludeRealms: ["heretic"]
    },
    reqLabel: "23~45세 · 메카니쿠스 테크프리스트",
    weight: 34,
    logPremise: "중견 기계교도로서 상위 연산망 접속 권한을 심사받게 되자, 주임 마고스가 우뇌 감정 회로를 제거하는 '순수 사유 의식'을 권고했다.",
    text: "중견 기계교도로서 상위 연산망 접속 권한을 심사받게 되자, 주임 마고스는 우뇌의 감정 회로를 코지테이터 보철로 치환하는 '순수 사유 의식'을 권고했다. 수십 년간 익힌 현장 직관과 때때로 가슴을 울리던 필멸의 동요를 잘라 내면 연산 효율과 냉철한 판단력이 비약적으로 높아진다. 그러나 수술대의 차가운 성유 냄새 앞에서, 인간의 온기를 완전히 지워 버려도 참된 지혜가 남는지 조용한 의문이 스친다. 강철의 순수성을 택할지, 불완전한 직관의 여백을 남길지 결단해야 한다.",
    choices: [
      {
        label: "[지성 판정] 감정 회로를 정밀 절제하고 순수 사유 보철을 통합한다",
        check: { stat: "Int", diff: -5 },
        critSuccess: {
          text: "불필요한 공포와 동요가 깨끗이 증류되고 백금 코지테이터가 완벽히 동기화되었다! 옴니시아의 차가운 논리가 신경망을 감싸며 흔들리지 않는 강철의 평정이 완성되었다.",
          stats: { Int: 8, WP: 7, Fel: -4 },
          addTags: ["bionic", "iron_nerves"],
          removeTags: ["shell_shocked"],
          align: { dogmatic: 7 }
        },
        success: {
          text: "수술이 순조롭게 끝나고 감정의 잡음이 크게 줄어들었다. 표정은 한층 무표정해졌으나 복잡한 연산과 전술 분석이 칼날처럼 명쾌해졌다.",
          stats: { Int: 6, WP: 5, Fel: -3 },
          addTags: ["bionic"],
          align: { dogmatic: 5 }
        },
        fail: {
          text: "신경 접합부가 성유 거부 반응을 일으켜 극심한 이명과 발열을 앓으며 순수 사유 보철 통합 시술은 중단되고 말았다.",
          wounds: -10,
          stats: { WP: -1, T: -2 }
        },
        critFail: {
          text: "코지테이터 냉각액이 역류해 신경 절연막을 태우며 유독한 잔류액이 혈류에 스며들었다! 의식은 급히 중단되었고 만성 독소의 후유증이 남았다.",
          wounds: -14,
          stats: { T: -3, Int: 2 },
          addTags: ["chronic_toxins"]
        }
      },
      {
        label: "[의지 판정] 전면 절제를 거부하고 감정과 직관을 명상으로 통제한다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "감정을 잘라 내는 대신 이진법 호흡과 집중으로 동요를 길들여 보였다. 마고스도 인간의 직관이 비정형 변수를 읽는 데 쓸모가 있음을 인정했다.",
          stats: { WP: 6, Int: 4, Fel: 3 },
          align: { humane: 7 }
        },
        fail: {
          text: "완전한 절제를 미룬 탓에 기계교 동료들에게 살점에 미련이 남은 자라는 냉대를 받았다. 그래도 잃어버리지 않은 감각만은 끝내 지켜 냈다.",
          stats: { WP: 3, Inf: -3 },
          align: { humane: 5 }
        }
      },
      {
        label: "절제 범위를 최소화해 심사 기준만 충족하는 타협안을 택한다",
        effect: {
          text: "기초 안정화 칩만 삽입해 순수 사유 의식의 형식 요건을 넘겼다. 극적인 연산 비약은 없었으나 육신과 강철 사이의 균형을 유지했다.",
          stats: { Int: 3, WP: 2 }
        }
      }
    ],
    source: "Codex: Adeptus Mechanicus / Dark Heresy: The Lathe Worlds / Lexicanum: Rite of Pure Thought"
  },
  {
    id: "ev_s27_life_02",
    title: "성소의 호기심 — 이단적 질문을 던진 수습 도제",
    category: "중견기",
    once: true,
    req: {
      minAge: 23,
      maxAge: 45,
      anyCareers: ["tech_priest", "skitarii_marshal", "archmagos", "fabricator_locum"],
      excludeRealms: ["heretic"]
    },
    reqLabel: "23~45세 · 기계교 사제 / 마셜 이상",
    weight: 34,
    text: "정비 성소의 후배들을 감독하던 심야, 유독 총명하던 수습 도제가 아무도 없는 틈을 타 은밀히 질문해 왔다. 그는 노후한 플라즈마 냉각기의 출력 저하를 두고 기계령의 노여움이 아니라 도관 배열 자체가 비효율적이라며 설계를 임의로 고쳐 보겠다고 속삭였다. 옴니시아의 교리에서 검증 없는 독자 개량은 곧 기술 이단으로 이어져 도제는 물론 감독자인 그대까지 숙청당할 수 있다. 젊은 도제의 위험한 호기심 앞에서 선배로서 어떤 가르침을 내릴지 정해야 한다.",
    choices: [
      {
        label: "[지성 판정] 고대 승인 도면의 변형 조항을 찾아 합법적 정비를 지도한다",
        check: { stat: "Int", diff: -5 },
        success: {
          text: "수천 년 전 화성 기록에서 냉각 도관의 승인된 변형 규격을 찾아내 도제에게 전수했다! 호기심을 정통 교리 안으로 이끌어 낸 지도력에 깊은 신뢰가 쌓였다.",
          stats: { Int: 6, Inf: 5, Fel: 3 },
          addTags: ["bond_mentor"],
          align: { humane: 6 }
        },
        fail: {
          text: "승인 조항을 찾는 데 시일을 넘겨 상급 사제의 경고를 받았으나, 도제가 섣불리 기계를 뜯어내는 대형 사고만은 막아 냈다.",
          stats: { Int: 3, WP: 2, Inf: -2 },
          align: { humane: 4 }
        }
      },
      {
        label: "[권위 판정] 즉각 교리 위반을 꾸짖고 감찰 의회에 보고해 기강을 세운다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "도제는 엄중한 징계와 기억 정화 의식을 받았고, 그대는 교리의 순수성을 지킨 모범적인 중견 기계교도로 성소 내 입지를 굳혔다.",
          stats: { Inf: 6, WP: 5 },
          faith: 4,
          align: { dogmatic: 8 }
        },
        fail: {
          text: "감찰 의회는 도제를 처벌하면서 평소 감독을 소홀히 했다는 이유로 그대에게도 벌점을 매겼다. 냉혹한 교리의 잣대는 누구도 피해 가지 않았다.",
          stats: { WP: 3, Inf: -3 },
          align: { dogmatic: 5 }
        }
      },
      {
        label: "도면 메모를 압수해 몰래 시험해 보고 성과만 조용히 취한다",
        effect: {
          text: "도제에게 입단속을 시킨 뒤 구석진 정비고에서 도관 압력을 조심스럽게 시험했다. 출력은 미세하게 안정되었으나 위험한 비밀의 무게가 뒤따랐다.",
          stats: { Int: 5, Inf: 3 },
          corruption: 4,
          align: { ruthless: 7 }
        }
      }
    ],
    source: "Codex: Adeptus Mechanicus / Forges of Mars / Imperium Maledictum Core"
  },
  {
    id: "ev_s27_life_03",
    title: "신앙의 권태 — 끝없는 전사자 명부와 잿빛 성유물",
    category: "중견기",
    once: true,
    req: {
      minAge: 23,
      maxAge: 45,
      maxCareerTier: 4,
      anyCareers: ["adepta_sororitas", "sororitas_celestian", "ecclesiarchy_priest", "ministorum_confessor"],
      excludeRealms: ["heretic"]
    },
    reqLabel: "23~45세 · 정규 전투 수녀 / 국교 사제·고해사",
    weight: 34,
    logPremise: "초년기를 지나 중견 성직자·전투 수녀가 되었건만, 눈앞에 쌓이는 것은 끝없는 전사자 명부와 진위가 의심스러운 성유물 감정 서류뿐이었다.",
    text: "열정 하나로 기도문을 외던 초년기를 지나 어느덧 중견이 되자, 눈앞에 쌓이는 것은 숭고한 기적이 아니라 끝없는 전사자 명부와 진위가 의심스러운 성유물 감정 서류뿐이었다. 어젯밤에도 신실한 순례자와 동료들이 허무하게 스러졌건만 황금 옥좌는 침묵하고, 상부 교구에서는 십일조 결산과 의전 절차만을 재촉한다. 예배당 촛불 아래 무릎을 꿇은 채 읊는 찬가가 공허한 메아리처럼 들리며, 마음 한구석에 지독한 신앙의 권태가 스며들었다. 식어 가는 헌신의 불씨를 어떻게 다시 붙들지 홀로 마주해야 한다.",
    choices: [
      {
        label: "[의지 판정] 고행과 침묵의 밤샘 기도로 흔들리는 신앙을 다잡는다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "동이 틀 때까지 차가운 석판 위에서 무릎을 꿇고 기도하자, 공허함 너머로 조용한 확신이 되살아났다. 화려한 기적보다 묵묵한 인내가 참된 신앙임을 깨달았다.",
          stats: { WP: 7, T: 4 },
          faith: 8,
          removeTags: ["shell_shocked"],
          align: { dogmatic: 7 }
        },
        fail: {
          text: "밤새 몸을 혹사한 탓에 탈진하고 말았으나, 쓰러진 자리에서 다시 일어서며 최소한의 규율과 기도의 끈만은 끝내 놓지 않았다.",
          wounds: -10,
          stats: { WP: 3 },
          faith: 3,
          align: { dogmatic: 4 }
        }
      },
      {
        label: "[교섭 판정] 서류를 내려놓고 부상자와 난민 구호 현장에서 뜻을 찾는다",
        check: { stat: "Fel", diff: 0 },
        success: {
          text: "피 묻은 붕대를 갈아 주고 떨고 있는 난민의 손을 잡아 주는 순간, 굳어 있던 가슴에 따뜻한 온기가 돌았다. 백성의 숨결 속에서 황제의 자비를 재발견했다.",
          stats: { Fel: 6, WP: 5 },
          faith: 6,
          align: { humane: 8 }
        },
        fail: {
          text: "구호 현장의 참혹한 비명이 오히려 무력감을 키웠으나, 곁을 지킨 이들의 감사한 눈빛이 지친 마음을 붙들어 주었다.",
          wounds: -6,
          stats: { Fel: 3, WP: 2 },
          faith: 2,
          align: { humane: 5 }
        }
      },
      {
        label: "감정을 닫고 교단의 의전과 행정 실무를 냉정한 의무로만 수행한다",
        effect: {
          text: "열정이 식은 자리에 냉정한 실무 감각이 들어섰다. 상부의 결산과 의전 보고는 한층 깔끔하게 처리되었으나, 기도 소리는 전보다 차갑게 메말랐다.",
          stats: { Int: 4, Inf: 4 },
          faith: -4,
          align: { ruthless: 5 }
        }
      }
    ],
    source: "Codex: Adepta Sororitas / Dark Heresy: Blood of Martyrs / Sister Augusta Series"
  },
  {
    id: "ev_s27_life_04",
    title: "첫 순찰 전야 — 떨고 있는 수련생들의 등불",
    category: "중견기",
    once: true,
    req: {
      minAge: 23,
      maxAge: 45,
      anyCareers: ["adepta_sororitas", "sororitas_celestian", "canoness", "ecclesiarchy_priest", "ministorum_confessor", "ecclesiarchy_cardinal"],
      excludeRealms: ["heretic"]
    },
    reqLabel: "23~45세 · 정규 전투 수녀 / 국교 사제 이상",
    weight: 34,
    logPremise: "야간 정화 순찰을 한 시간 앞두고, 배속된 어린 수련생과 신참 성직자들이 무기고 구석에서 공포에 떨고 있었다.",
    text: "이단 밀교 소탕을 위한 야간 정화 순찰을 한 시간 앞두고, 그대에게 배속된 어린 수련생과 신참 성직자들이 무기고 구석에서 창백한 얼굴로 총기와 향로를 끌어안고 떨고 있었다. 교리서로만 배운 이단과 피비린내 나는 현장의 공포는 차원이 다르다는 사실을 중견인 그대는 누구보다 잘 안다. 지금 저 두려움을 다스리지 못하면 좁은 통로에서 첫 총성이 울리는 순간 대열 전체가 무너져 내릴 것이다. 옛날의 자신과 닮은 젊은 후배들 앞에서 선배로서 어떤 얼굴을 보여 줄지 결정해야 한다.",
    choices: [
      {
        label: "[교섭 판정] 첫 출동의 두려움을 담담히 털어놓으며 침착한 호흡을 일러 준다",
        check: { stat: "Fel", diff: -5 },
        success: {
          text: "완벽한 성인이 아니라 같은 공포를 견뎌 낸 선배의 고백에 수련생들의 굳은 어깨가 풀렸다. 그날 밤 순찰대는 단 한 명의 낙오도 없이 임무를 완수했다!",
          stats: { Fel: 6, WP: 5, Inf: 4 },
          faith: 5,
          addTags: ["bond_comrade"],
          align: { humane: 7 }
        },
        fail: {
          text: "다정한 위로가 긴장을 완전히 걷어 내진 못해 순찰 도중 몇 차례 혼선이 빚어졌으나, 그대가 앞장서 수습해 사상자를 막았다.",
          wounds: -8,
          stats: { Fel: 3, WP: 3 },
          align: { humane: 5 }
        }
      },
      {
        label: "[권위 판정] 심판 찬가를 우렁차게 선창하며 두려움을 불태울 기백을 주입한다",
        check: { stat: "Inf", diff: 0 },
        success: {
          text: "쩌렁쩌렁 울리는 찬가와 엄정한 지휘 앞에 공포가 뜨거운 투지로 바뀌었다! 수련생들은 두려움을 잊고 맹렬히 돌격해 이단 소굴을 단숨에 제압했다.",
          stats: { Inf: 6, WP: 6, WS: 3 },
          faith: 7,
          align: { dogmatic: 8 }
        },
        fail: {
          text: "지나치게 달아오른 신참 하나가 성급히 돌진하다 부상을 입어 그대가 몸을 날려 끌어내야 했다. 그래도 소탕 작전 자체는 성공으로 끝났다.",
          wounds: -12,
          stats: { WS: 3, Inf: 2 },
          faith: 3,
          align: { dogmatic: 5 }
        }
      },
      {
        label: "신참들을 후방 봉쇄선에 세우고 위험한 선두 진입은 직접 맡는다",
        effect: {
          text: "어린 후배들에게 무리한 돌파를 맡기지 않고 그대가 방패가 되어 어두운 통로에 먼저 발을 들였다. 몸에 타박상은 늘었으나 모두가 무사히 복귀했다.",
          wounds: -8,
          stats: { T: 4, WP: 4 },
          faith: 4,
          align: { humane: 5 }
        }
      }
    ],
    source: "Codex: Adepta Sororitas / Faith & Fire / Dark Heresy: Blood of Martyrs"
  },
  {
    id: "ev_s27_life_05",
    title: "스론 메카니쿰의 잔향 — 선조들의 합창과 원로회의 시선",
    category: "중견기",
    once: true,
    req: {
      minAge: 23,
      maxAge: 45,
      anyCareers: ["knight_scion"],
      excludeRealms: ["heretic"]
    },
    reqLabel: "23~45세 · 정규 퀘스토리스 나이트 기사",
    weight: 36,
    logPremise: "중견 기사가 된 그대의 스론 메카니쿰 심층 동조 의식이 가문 원로들과 사크리스탄 사제단 앞에서 엄숙히 거행되었다.",
    text: "오랜 전장을 거친 기사로서 그대의 나이트 기체가 품은 고대 스론 메카니쿰(기계 옥좌)과의 심층 동조 의식이 가문 원로들과 사크리스탄 사제단 앞에서 거행되었다. 신경 접속 케이블이 척추에 맞물리는 순간, 수백 년간 이 갑주를 몰았던 선조 기사들의 격렬한 기억과 자존심이 파도처럼 머릿속으로 밀려든다. 원로들은 선조의 고집스러운 전통을 한 치도 어긋남 없이 계승하라고 압박하지만, 지나치게 휘둘리면 그대의 자아와 현대 전술 판단이 유령들의 합창에 삼켜질 위기다. 가문의 기대와 자아의 경계에서 기계 옥좌의 주인이 누구인지 증명해야 한다.",
    choices: [
      {
        label: "[의지 판정] 선조들의 잔향 합창을 정면으로 받아들이고 자아로 옥좌를 제압한다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "격렬한 기억의 폭풍 속에서 자신의 이름과 서약을 끝까지 외치자 선조들의 합창이 비로소 고개를 숙였다. 기계 옥좌와의 동기화가 깊어지며 원로들의 인정을 받았다!",
          stats: { WP: 7, WS: 4, Inf: 5 },
          align: { dogmatic: 6 }
        },
        fail: {
          text: "선조들의 격렬한 잔향이 신경망을 강타해 코피를 쏟으며 의식이 중단되었다. 원로들의 싸늘한 시선 속에서 한동안 심한 두통을 견뎌야 했다.",
          wounds: -12,
          stats: { WP: 3, Inf: -3 }
        }
      },
      {
        label: "[지성 판정] 사크리스탄 장로와 공조해 신경 필터를 조율하며 균형 동조를 시도한다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "기계령의 노여움을 사지 않는 선에서 신경 저항값을 정밀 조율해 선조의 전술 기억만 안전하게 끌어냈다. 사크리스탄 사제단이 그대의 냉철한 통찰을 높이 샀다.",
          stats: { Int: 6, BS: 4, WP: 4 },
          align: { humane: 5 }
        },
        fail: {
          text: "전통 의식을 기계적으로 손대려 했다는 이유로 가문 원로들의 거센 질책을 받았다. 그래도 무리한 정신 손상 없이 옥좌 접속을 마칠 수 있었다.",
          stats: { Int: 3, Inf: -4 }
        }
      },
      {
        label: "원로회의 요구대로 고대 가문 예법에 몸을 맡기고 보수적 서약만 올린다",
        effect: {
          text: "자아를 내세우기보다 선조의 맹세를 고스란히 복창하며 무난히 의식을 마쳤다. 가문 원로들은 흡족해했으나 옥좌 깊은 곳의 진정한 잠재력은 아직 잠들어 있다.",
          stats: { Inf: 5, WP: 3 },
          align: { dogmatic: 6 }
        }
      }
    ],
    source: "Codex: Imperial Knights / Assassinorum: Kingmaker / Lexicanum: Throne Mechanicum"
  },
  {
    id: "ev_s27_life_06",
    title: "혈통 감사와 정략 혼약 — 항법사 가문의 중견 시험",
    category: "중견기",
    once: true,
    req: {
      minAge: 23,
      maxAge: 45,
      maxCareerTier: 4,
      anyCareers: ["nav_apprentice", "nav_senior"],
      excludeRealms: ["heretic"]
    },
    reqLabel: "23~45세 · 나비스 노빌리테 수습·선임 항법사",
    weight: 36,
    logPremise: "수십 차례의 워프 항해를 버텨 내고 중견 항법사가 될 무렵, 나비스 노빌리테 가문 장로회가 그대를 비공개 밀실로 소환했다.",
    text: "수십 차례의 워프 항해를 버텨 내고 중견 항법사로 자리 잡을 무렵, 나비스 노빌리테 가문 장로회가 그대를 비공개 밀실로 소환했다. 장로들은 워프 노출로 서서히 드러나기 시작한 신체 변이 수치를 정밀 감사하는 한편, 항법사 유전자의 순도를 보존하기 위해 방계 명문가와의 정략 혼약을 즉각 체결하라고 통보했다. 변이 징후가 과도하면 은둔 탑에 격리되고, 혼약 협상에서 밀리면 평생 함대 최전선의 위험 항로로 내몰리게 된다. 제3의 눈을 지닌 귀족으로서 혈통의 굴레와 자신의 운명을 어떻게 다룰지 결단해야 한다.",
    choices: [
      {
        label: "[교섭 판정] 교역 지분과 항로 독점권을 엮어 유리한 혼약 협상을 주도한다",
        check: { stat: "Fel", diff: -5 },
        critSuccess: {
          text: "정략 혼약의 굴레를 권력의 발판으로 완벽히 뒤집었다! 상대 가문의 후원과 항로 지분을 한꺼번에 끌어오며 낡은 빚까지 청산하고 가문의 차기 실세로 떠올랐다.",
          stats: { Fel: 8, Inf: 8, Int: 4 },
          addTags: ["silver_tongue"],
          removeTags: ["imperial_debt"],
          align: { ruthless: 6 }
        },
        success: {
          text: "치밀한 조건 조율 끝에 상대 가문과의 동맹에서 유리한 항로 지분을 확보했다. 장로회 역시 그대의 정치적 수완을 새로 보게 되었다.",
          stats: { Fel: 6, Inf: 6, Int: 3 },
          align: { ruthless: 5 }
        },
        fail: {
          text: "상대 가문 장로들의 노련한 수싸움에 밀려 까다로운 지참금 조항을 떠안고 말았다. 그래도 격리 처분은 면하고 현역 항법사 지위를 지켰다.",
          stats: { Fel: 2, Inf: -3 }
        },
        critFail: {
          text: "혼약 조건을 두고 무리하게 맞서다 상대 가문의 보복 소송에 걸려 막대한 배상금과 공납 채무를 떠안았다! 가문 내 입지가 크게 흔들렸다.",
          stats: { Inf: -5, Fel: -2 },
          addTags: ["imperial_debt"]
        }
      },
      {
        label: "[의지 판정] 변이 감사를 정면으로 통과해 항해 실적으로 압박을 물리친다",
        check: { stat: "WP", diff: -5 },
        success: {
          text: "제3의 눈의 제어력과 완벽한 워프 항해 기록을 증명해 보이자 장로회도 함부로 강요하지 못했다. 정략의 도구 대신 실력으로 인정받는 위상을 지켰다.",
          stats: { WP: 7, Int: 5, Inf: 4 },
          align: { humane: 5 }
        },
        fail: {
          text: "검사 과정에서 억눌렀던 워프 잔여 기운이 일시적으로 번뜩여 감찰관의 경계를 샀다. 혼약은 유예되었으나 감시의 눈초리가 더욱 짙어졌다.",
          wounds: -8,
          corruption: 4,
          stats: { WP: 3, Inf: -3 }
        }
      },
      {
        label: "변이 기록 일부를 덮는 조건으로 장로회가 지정한 정략 혼약을 수락한다",
        effect: {
          text: "감찰 기록의 불리한 수치를 덮는 대신 가문이 정한 혼약서에 서명했다. 개인의 자유는 줄어들었으나 안정된 후원과 안전한 정박 구역을 얻었다.",
          stats: { Inf: 5, Fel: 3 },
          align: { dogmatic: 5 }
        }
      }
    ],
    source: "Rogue Trader: The Navis Primer / Lexicanum: Navis Nobilite"
  },
  {
    id: "ev_s27_life_07",
    title: "생존 연한의 너머 — 쓰러진 분대의 무게",
    category: "중견기",
    once: true,
    req: {
      minAge: 23,
      maxAge: 45,
      maxCareerTier: 4,
      or: [
        { anyHomeWorlds: ["krieg"], anyTrees: ["militarum"] },
        { anyWorldTags: ["feral"], anyHomeWorlds: ["fenris", "generic_feral"], anyRealms: ["military", "civilian"], maxSocialTier: "common" },
        { anyWorldTags: ["death"], anyHomeWorlds: ["catachan", "baal", "nocturne"], anyRealms: ["military"] }
      ],
      excludeRealms: ["heretic", "cloistered", "mechanicus"],
      excludeHabitats: ["void"],
      excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"],
      excludeTags: [
        "astartes", "custodes", "grey_knight", "daemon_prince",
        "inquisitor", "lord_inquisitor", "assassin", "high_lord_terra", "warmaster",
        "planetary_governor", "sector_lord", "living_saint", "saint_vessel",
        "knight_high_king", "nav_novator"
      ]
    },
    reqLabel: "23~45세 · 크리그(군)/야만·데스 월드 토박이 전선 생존자",
    weight: 34,
    leadVariants: [
      {
        req: { anyHomeWorlds: ["krieg"] },
        lead: "크리그 연대의 평균 전선 생존 기간을 훌쩍 넘긴 채, 또 한 차례의 교체 편성이 끝나고 빈 참호에 홀로 남았다."
      },
      {
        req: { anyWorldTags: ["feral"] },
        lead: "젊은 사냥꾼들이 해마다 맹수와 독기에 쓰러지는 야만의 땅에서, 어느덧 평균 수명을 넘겨 살아남은 고참 반열에 들었다."
      }
    ],
    text: "함께 첫 실전에 나섰던 동기들 대부분은 이미 흙과 잿더미로 돌아갔다. 새로 보충된 어린 신참들이 흉터투성이인 그대를 향해 경외와 두려움이 뒤섞인 눈빛을 보내는 가운데, 살아남은 자의 몫은 갈수록 무거워진다. 운이 아니라 다음 전투까지 한 사람이라도 더 버티게 만드는 경험이 이제 그대의 유일한 무기다. 쓰러진 전우들의 빈자리를 딛고 중견 생존자로서 어떤 자세로 설지 정해야 한다.",
    choices: [
      {
        label: "[강인 판정] 전우들이 남긴 무구를 정비하고 신참들과 함께 가장 험한 선두에 선다",
        check: { stat: "T", diff: -5 },
        critSuccess: {
          text: "독기와 화망이 쏟아지는 사선 한복판에서 묵묵히 대열을 지탱하며 신참들을 끝까지 살려 냈다! 죽음마저 비켜 가는 백전의 생존자라는 찬사가 울려 퍼졌다.",
          stats: { T: 8, WP: 6, WS: 4 },
          addTags: ["battle_hardened"],
          removeTags: ["shell_shocked"],
          align: { humane: 6 }
        },
        success: {
          text: "오랜 생존 본능으로 위험 지형을 미리 읽어 내며 대열을 안전히 이끌었다. 쓰러진 이들의 몫까지 버텨 내는 고참의 등이 신참들의 버팀목이 되었다.",
          stats: { T: 6, WP: 5, WS: 3 },
          align: { humane: 5 }
        },
        fail: {
          text: "선두를 지키다 척박한 전장의 독기와 파편에 깊은 상처를 입었으나, 끝까지 대열이 무너지지 않게 버텨 냈다.",
          wounds: -14,
          stats: { T: 3, WP: 3 }
        },
        critFail: {
          text: "사선 한복판에서 날아든 치명적인 파편과 충격에 팔다리 신경을 깊게 다쳐 회복 후에도 움직임이 온전히 돌아오지 않았다! 목숨은 건졌으나 불구의 흉터가 남았다.",
          wounds: -18,
          stats: { Ag: -4, T: 2, WP: 3 },
          addTags: ["crippled_limb"]
        }
      },
      {
        label: "[의지 판정] 감상을 끊어 내고 신참들에게 냉혹한 생존 수칙과 규율만을 주입한다",
        check: { stat: "WP", diff: 0 },
        success: {
          text: "자비 없는 훈련과 날카로운 질책 끝에 신참들의 생존율이 눈에 띄게 올랐다. 원망을 듣더라도 한 명이라도 더 살려 내는 것이 고참의 의무다.",
          stats: { WP: 6, Inf: 5, BS: 3 },
          align: { dogmatic: 7 }
        },
        fail: {
          text: "지나치게 거친 훈육 탓에 대원들의 원성이 폭발했고, 분대 결속이 흔들려 상급 지휘관의 엄중한 질책까지 들었다.",
          wounds: -6,
          stats: { Fel: -3, Inf: -2 },
          align: { dogmatic: 3 }
        }
      },
      {
        label: "말없이 죽은 이들의 유품과 무구를 챙긴 뒤 나만의 생존 본능에 집중한다",
        effect: {
          text: "누군가에게 정을 주면 다음 작전에서 또 잃을 뿐이다. 묵묵히 칼날과 장비를 갈며 홀로 살아남는 법에 더욱 철저해졌다.",
          stats: { T: 4, Ag: 4, Fel: -2 },
          align: { ruthless: 5 }
        }
      }
    ],
    source: "Imperial Armour: Siege of Vraks / Codex: Astra Militarum / Only War Core"
  },
  {
    id: "ev_s27_life_08",
    title: "피 묻은 등 뒤의 칼날 — 워밴드 부관의 쿠데타 음모",
    category: "중견기",
    once: true,
    req: {
      minAge: 23,
      maxAge: 45,
      anyTrees: ["chaos"],
      excludeTags: ["daemon_prince"]
    },
    reqLabel: "23~45세 · 카오스 워밴드 중견 간부",
    weight: 35,
    text: "워밴드의 중견 간부로 수년을 굴러먹으며 이제는 병력 일부를 직접 지휘하게 되었다. 마침 워밴드 군주가 약탈품 분배와 다른 세력과의 협상에 정신이 팔려 경계가 느슨해진 틈을 타, 평소 불만을 품고 있던 동료 부관이 어두운 복도에서 그대에게 다가왔다. 그는 오늘 밤 주둔지 보초를 매수해 군주의 목을 따고 새 지배자가 되자며 피의 맹약을 제안한다. 성공하면 단숨에 패권을 쥐겠지만, 이것이 군주가 충성심을 시험하려 파 놓은 함정일 가능성도 배제할 수 없다.",
    choices: [
      {
        label: "[백병 판정] 쿠데타에 가담해 기습의 선봉에 서고 혼란 속에 주도권을 가로챈다",
        check: { stat: "WS", diff: -5 },
        success: {
          text: "어둠 속에서 단번에 군주의 호위대를 베어 넘기고 반란의 공로를 독차지했다! 피로 물든 권좌 아래 워밴드의 투사들이 그대의 무력에 무릎을 꿇었다.",
          stats: { WS: 7, Inf: 7, WP: 4 },
          corruption: 6,
          addTags: ["bond_heretic_pact"],
          align: { ruthless: 8 }
        },
        fail: {
          text: "군주의 친위대가 예상보다 빠르게 반격해 난전 끝에 깊은 상처를 입었다. 간신히 어둠 속으로 몸을 숨겨 처형은 면했으나 세력이 크게 꺾였다.",
          wounds: -18,
          stats: { WS: 3, Inf: -4 },
          corruption: 4
        }
      },
      {
        label: "[지성 판정] 음모의 증거를 역으로 군주에게 밀고해 동료 부관을 제거한다",
        check: { stat: "Int", diff: 0 },
        success: {
          text: "암호 서신과 매수 명단을 군주 앞에 내놓자 부관은 그 자리에서 본보기로 처형되었다. 배신을 배신으로 되갚은 냉혹함 덕분에 그대는 부관의 몫까지 흡수했다!",
          stats: { Int: 6, Inf: 6, Fel: 4 },
          corruption: 4,
          align: { ruthless: 7 }
        },
        fail: {
          text: "군주는 부관을 처단하면서도 음모에 잠시라도 귀를 기울였던 그대를 끝내 의심했다. 가혹한 충성 시험을 치르느라 몸에 흉터만 늘었다.",
          wounds: -10,
          stats: { WP: 3, Inf: -2 }
        }
      },
      {
        label: "양쪽 모두에 확답을 미루고 난전이 벌어지면 살아남는 편에 붙는다",
        effect: {
          text: "칼날이 부딪치는 밤, 직속 병력을 챙겨 후방 보급고만 조용히 장악했다. 누구도 온전히 믿지 않는 냉정한 처세로 또 한 번 워밴드에서 살아남았다.",
          stats: { Int: 4, Ag: 4, Inf: 3 },
          corruption: 3,
          align: { ruthless: 5 }
        }
      }
    ],
    source: "Black Crusade Core / Codex: Chaos Space Marines / Night Lords Omnibus"
  }
];
