// 일상 연대기 — 전 계급 대비(anyPastCareers) 18종 · 최상위/계급별 전용 및 특수 혈통 회수 43종 (총 61종)
export default [
  // =========================================================================
  // 파트 A. 전 계급 대비 (anyPastCareers) 연대기 (18종)
  // =========================================================================
  {
    id: "ch_s14_past_01",
    badge: "굳은살과 감독 장부",
    priority: 3,
    req: {
      anyPastCareers: ["menial_worker"],
      anyCareers: ["guild_artisan", "guild_magnate"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true }
    },
    text: "금박을 입힌 길드 출납 장부에 서명하다 문득 왼손 손바닥의 두꺼운 용광로 굳은살을 내려다보았다. 하루 열네 시간씩 쇳가루를 마시며 일하던 시절이 몸에 남아 있어, 하층 인부들이 숨기려는 불량률과 잔꾀가 한눈에 읽혔다. 연민을 보일 것인지 할당량을 조일 것인지 저울질하며 붉은 잉크를 찍었다.",
    effect: { stats: { Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_past_02",
    badge: "하수구 흉터와 첨탑",
    priority: 3,
    req: {
      anyPastCareers: ["underhive_ganger"],
      anyCareers: ["underhive_boss", "hive_crime_lord"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "hive", hasCivicMarkets: true }
    },
    text: "상층 첨탑 중개인과 고급 아마섹 잔을 부딪치는 동안, 비단 소매 아래로 독가스 하수구에서 얻은 칼자국이 묵직하게 욱신거렸다. 귀족 대리인들은 점잖은 미소 뒤에 숨긴 손이 한때 녹슨 철관으로 구역 패권을 갈랐다는 사실을 애써 외면했다. 지하에서 기어 올라온 자만이 첨탑의 위선을 가장 정확히 거래할 줄 안다.",
    effect: { stats: { Fel: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_past_03",
    badge: "사병에서 분대장으로",
    priority: 3,
    req: {
      anyPastCareers: ["pdf_trooper", "astra_militarum"],
      anyCareers: ["militarum_sergeant"]
    },
    text: "진흙 참호 속에서 분대 지휘용 황동 호루라기를 목에 걸며 문득 일개 사병으로 엎드려 있던 첫 출격의 새벽을 떠올렸다. 그때는 그저 고함 소리에 맞춰 방아쇠만 당기면 그만이었으나, 이제는 열 명의 앳된 눈동자가 그대의 손짓 하나에 목숨을 맡긴다. 떨리는 신병의 어깨를 툭 두드리며 라스건 안전장치를 점검해 주었다.",
    effect: { stats: { WP: 1, Fel: 1 } }
  },
  {
    id: "ch_s14_past_04",
    badge: "라스건과 붉은 잉크",
    priority: 3,
    req: {
      anyPastCareers: ["astra_militarum", "militarum_sergeant"],
      anyCareers: ["militarum_general", "warmaster"]
    },
    text: "대륙 작전 홀로리스 위에 붉은 잉크로 예상 사상률 64퍼센트를 기입하는 순간, 오래전 라스건 방아쇠를 당기던 검지의 굳은살이 미세하게 떨렸다. 두 개 보병 연대를 사지에 묶어 두어야만 기갑 사단이 적 후방을 돌파할 수 있다는 냉혹한 계산 앞에서 한숨조차 사치였다. 병사의 피 냄새를 아는 장군일수록 명령서에 찍는 인장이 더욱 무겁다.",
    effect: { stats: { Int: 1, WP: 1 } }
  },
  {
    id: "ch_s14_past_05",
    badge: "강하병의 침묵",
    priority: 3,
    req: {
      anyPastCareers: ["tempestus_scion"],
      anyCareers: ["tempestus_prime_cmd", "inquisition_interrogator"]
    },
    text: "브리핑실이나 심문실의 냉랭한 조명 아래서 장황하게 변명을 늘어놓는 자들을 말없이 응시했다. 발키리 수송기에서 포화 속으로 무음 강하하던 시절 익힌 것은 화려한 호령이 아니라, 호흡을 가다듬고 가장 치명적인 급소를 찌르는 침묵의 절제였다. 그대가 서류철을 덮는 가벼운 소리만으로 방 안의 공기가 얼어붙었다.",
    effect: { stats: { WP: 1, Int: 1 } }
  },
  {
    id: "ch_s14_past_06",
    badge: "생도의 총구와 총훈시",
    priority: 3,
    req: {
      anyPastCareers: ["commissar_cadet"],
      anyCareers: ["commissar_general"]
    },
    text: "성역 사령부 강당에서 수백 명의 후배 커미사르와 연대장들에게 철의 군기를 훈시하다, 생도 시절 처음 볼트 피스톨을 쥐고 손끝이 미세하게 흔들리던 밤을 떠올렸다. 그때의 냉혹한 시련이 두려움을 강철의 확신으로 바꾸어 놓았고, 이제는 그대의 단 한 줄 서명이 전구 전체의 충성을 가른다. 훈시를 마친 뒤에도 아무도 먼저 자리에서 일어서지 못했다.",
    effect: { stats: { Inf: 1, WP: 1 }, faith: 1 }
  },
  {
    id: "ch_s14_past_07",
    badge: "카라페이스에서 황금 갑주로",
    priority: 3,
    req: {
      anyPastCareers: ["sororitas_novitiate"],
      anyCareers: ["sororitas_celestian", "abbess_sanctorum"]
    },
    text: "성스러운 파워 아머의 서보 모터가 나지막이 울리는 가운데 제단 앞에 무릎을 꿇었다. 동력도 없는 투박한 수련 수녀용 카라페이스 갑옷을 입고 차가운 석조 회랑에서 밤새 기도하던 시절이 아득히 스쳐 지나갔다. 갑주의 빛깔은 검고 붉은 강철에서 찬란한 황금으로 변했으나, 황제를 향한 맹세의 무게만큼은 한 치도 달라지지 않았다.",
    effect: { stats: { WP: 1, Inf: 1 }, faith: 2 }
  },
  {
    id: "ch_s14_past_08",
    badge: "작은 촛불과 진홍 법의",
    priority: 3,
    req: {
      anyPastCareers: ["ecclesiarchy_priest"],
      anyCareers: ["ecclesiarchy_cardinal", "ecclesiarch"],
      excludeHabitats: ["void"],
      excludeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true }
    },
    text: "황금 향로에서 피어오르는 고귀한 향 연기 사이로 무거운 진홍빛 법의를 끌며 대성당 회랑을 걸었다. 문득 빗물이 새던 변경 소예배당에서 낡은 수지 촛불 하나에 의지해 지친 신도들을 축복하던 초년 사제 시절이 떠올랐다. 지금 그대의 말 한마디가 성전군을 일으키지만, 그때의 소박한 기도야말로 제국 신앙의 가장 순수한 불씨였다.",
    effect: { stats: { Fel: 1, WP: 1 }, faith: 2 }
  },
  {
    id: "ch_s14_past_09",
    badge: "스카웃 망토와 철의 왕관",
    priority: 3,
    req: {
      anyPastCareers: ["astartes_scout", "astartes_brother"],
      anyCareers: ["astartes_veteran", "chapter_master"],
      excludeBodyClasses: ["dreadnought"]
    },
    text: "야간 정찰 훈련을 마치고 돌아오는 신병 훈련단의 수련병들을 내려다보며 고대 성유물 갑주의 어깨 인장을 쓸어 보았다. 위장 망토를 두르고 숨죽여 적 초소를 정찰하던 소년병과 지금 챕터의 명예를 짊어진 불멸의 전사 사이에는 기나긴 혈전이 가로놓여 있다. 초인의 육신은 강철처럼 굳어졌으나, 첫 서약을 올리던 날의 결의는 여전히 두 개의 심장 속에서 고동친다.",
    effect: { stats: { WP: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_past_10",
    badge: "긁어낸 문장과 증오",
    priority: 3,
    req: {
      anyPastCareers: ["astartes_brother", "astartes_sergeant", "astartes_captain"],
      anyCareers: ["renegade_marine", "chaos_lord"]
    },
    text: "세라마이트 어깨갑주 위, 한때 찬란한 충성의 챕터 문장이 새겨져 있었으나 칼날로 깊게 긁어낸 자국을 천천히 매만졌다. 황제의 이름으로 피를 흘리던 기나긴 세월의 충성은 이제 잿더미가 되었고, 그 빈자리에는 거짓 옥좌를 향한 서늘하고도 영원한 증오만이 남았다. 과거의 전투 형제들이 적으로 마주칠 날을 떠올리며 톱니날의 기름을 닦아 냈다.",
    effect: { stats: { WS: 1, WP: 1 }, corruption: 2 }
  },
  {
    id: "ch_s14_past_11",
    badge: "타이탄 첫 시련의 무게",
    priority: 3,
    req: {
      anyPastCareers: ["grey_knight"],
      anyCareers: ["gk_grand_master", "gk_supreme_grand_master"]
    },
    text: "타이탄 요새의 검은 화강암 회랑을 지나다 666 시련을 치르는 신참 후보생들의 침묵 행렬을 잠시 멈춰 서서 바라보았다. 이름조차 지워진 일개 전투 형제로 처음 은빛 갑주를 걸쳤던 날부터 지금까지, 수많은 형제가 악마의 화염 속에서 이름을 남기지 못한 채 스러졌다. 제666챕터 여덟 형제단 전체의 짐을 짊어진 어깨 위로 이지스 갑주의 룬이 더욱 차갑게 빛났다.",
    effect: { stats: { WP: 2 }, corruption: -2 }
  },
  {
    id: "ch_s14_past_12",
    badge: "황금 갑주 안쪽의 진명",
    priority: 3,
    req: {
      anyPastCareers: ["adeptus_custodes"],
      anyCareers: ["custodes_shield_captain", "custodes_captain_general"]
    },
    text: "아우라마이트 흉갑 안쪽 면에 미세한 각인으로 빼곡히 이어진 자신의 진명 목록을 조용히 검수했다. 만 명의 수호자 중 한 사람으로 처음 황궁의 문을 지키던 초년기에는 불과 몇 줄에 지나지 않던 칭호가, 이제는 갑주 내부를 가득 메울 만큼 장대한 제국의 비밀사가 되었다. 길어진 이름만큼 옥좌를 지켜야 할 고독한 책임도 깊어져 간다.",
    effect: { stats: { Int: 1, WP: 1 } }
  },
  {
    id: "ch_s14_past_13",
    badge: "낡은 수첩과 원로 로제트",
    priority: 3,
    req: {
      anyPastCareers: ["inquisition_acolyte", "arbites", "commissar"],
      anyCareers: ["lord_inquisitor", "inquisitor_representative"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "settlement" }
    },
    text: "성역 오르도 원로회의를 마친 뒤, 정지장 금고 한구석에 보관해 둔 낡은 가죽 수첩과 번쩍이는 황금 로제트를 나란히 내려다보았다. 말단 시절 뒷골목 밀고자의 헛소리나 병영의 사소한 군기 위반을 쫓으며 익힌 집요한 의심이 없었다면 결코 이 자리에 오르지 못했을 것이다. 성계를 뒤흔드는 거대한 반역조차 언제나 가장 낮고 더러운 거짓말에서 싹튼다.",
    effect: { stats: { Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_past_14",
    badge: "첫 의체와 성체 기계 신",
    priority: 3,
    req: {
      anyPastCareers: ["skitarii", "tech_priest"],
      anyCareers: ["fabricator_locum", "fabricator_general"]
    },
    text: "장기 보관 메모리 뱅크의 최하층 구획에서 아득한 시절 처음 약한 생체 팔을 잘라 내고 강철 의체를 접합하던 기록 파일을 불러냈다. 이제 포지 월드 전체의 동력망과 연결된 건물 크기의 성체 기계 신체에 깃든 채, 그대는 나약한 살점의 고통이 남긴 미미한 잔향을 차갑게 삭제했다. 비효율의 완전한 소거야말로 옴니시아께 바치는 가장 숭고한 찬가다.",
    effect: { stats: { Int: 2 } }
  },
  {
    id: "ch_s14_past_15",
    badge: "요격기 땀내와 기함 함교",
    priority: 3,
    req: {
      anyPastCareers: ["imperial_navy"],
      anyCareers: ["navy_admiral", "lord_high_admiral"]
    },
    text: "거대한 배틀플릿 기함의 고딕식 함교 전망창 너머로 퓨리 요격기 편대가 공허 속으로 사출되는 광경을 내려다보았다. 황금 견장이 얹힌 지금도 좁은 조종석의 오존 냄새와 고중력 선회 때 폐를 짓누르던 압박감이 뼈에 선명히 남아 있다. 일선 조종사의 숨결을 기억하는 제독의 함대 기동 명령은 단순한 도상 연산보다 언제나 반 박자 빠르고 정확하다.",
    effect: { stats: { Ag: 1, Int: 1 } }
  },
  {
    id: "ch_s14_past_16",
    badge: "거리의 샷건과 대법원",
    priority: 3,
    req: {
      anyPastCareers: ["arbites"],
      anyCareers: ["arbites_marshal", "grand_provost_marshal"],
      excludeHabitats: ["void"],
      excludeWorlds: ["krieg"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "settlement" }
    },
    text: "흑요석 기둥이 늘어선 대법원 집무실에서 렉스 임페리알리스 최고 판례집에 서명한 뒤, 벽면 무기고에 걸린 낡은 컴뱃 샷건에 시선을 주었다. 하이브 폭동 현장에서 화약 연기를 뒤집어쓰며 방패를 맞대던 시절의 무구를 여전히 매일 기름칠해 두는 이유는 단 하나다. 법전의 문장은 샷건의 총구로 집행될 때 비로소 제국의 질서가 되기 때문이다.",
    effect: { stats: { WP: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_past_17",
    badge: "양피지 더미와 백만 행성",
    priority: 3,
    req: {
      anyPastCareers: ["administratum"],
      anyCareers: ["admin_departmento_head", "master_of_administratum"],
      excludeHabitats: ["void"],
      excludeWorldTags: ["feral", "death", "krieg"],
      sceneNeeds: { minUrban: "settlement" }
    },
    text: "성역과 은하 전역의 십일조 징수 비율을 조정하는 방대한 집계표를 검토하다, 손가락 마디에 엷게 배어 있던 옛 잉크 얼룩을 떠올렸다. 눅눅한 지하 서고에서 촛불 하나로 아그리 월드 곡물 영수증을 옮겨 적던 서기관이 이제는 백만 행성의 생사를 좌우하는 인장을 쥔다. 제국은 거대한 성전과 더불어 이름 없는 서기관들의 닳아 빠진 깃펜 끝에서 유지된다.",
    effect: { stats: { Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_past_18",
    badge: "정복자에서 통치자로",
    priority: 3,
    req: {
      anyPastCareers: ["militarum_general", "navy_admiral", "rt_lord_captain", "admin_departmento_head"],
      anyCareers: ["planetary_governor", "sector_lord"]
    },
    text: "영지 전체를 비추는 홀로그램 성도 앞에서 군사 방어선과 산업 할당량, 귀족 파벌의 청원서를 동시에 저울질했다. 야전 사령관이나 행정 장관, 항해자로서 승패를 가르던 시절에는 적의 심장만 겨누면 되었으나, 통치자의 자리는 전쟁이 끝난 뒤에도 멈추지 않는 끝없는 조율의 연속이다. 검을 쥐던 손으로 이제 수십억 시민의 내일을 붙잡고 있다.",
    effect: { stats: { Int: 1, Fel: 1 } }
  },

  // =========================================================================
  // 파트 B-1. 테라의 하이 로드 10석 개별 일상 (10종)
  // =========================================================================
  {
    id: "ch_s14_rank_01",
    badge: "로드 커맨더 밀리탄트",
    priority: 3,
    req: { anyCareers: ["lord_commander_militant"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "테라 육군 총사령부의 거대한 대리석 전략판 위에서 다섯 세그멘툼에 걸친 수천만 아스트라 밀리타룸 병력의 증원 표식을 재배치했다. 세 개 성전군에 보충 사단을 보내기 위해 외곽 서브섹터 하나의 구원 요청을 차갑게 보류 판정으로 돌렸다. 은하를 지탱하는 육군 총사령관의 결단에는 자비의 여백이 허락되지 않는다.",
    effect: { stats: { Int: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_02",
    badge: "아베스 상크토룸",
    priority: 3,
    req: { anyCareers: ["abbess_sanctorum"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive" } },
    text: "테라의 콘벤트 프리오리스와 오펠리아 VII의 콘벤트 상크토룸에서 동시에 올라온 아스트로패스 성전 보고서를 검수하며 황금 전투 갑주의 경첩을 점검했다. 원로회의 회의장에 들어서는 순간, 권모술수에 능한 다른 하이 로드들조차 흔들림 없는 신앙과 강철의 위압감 앞에 잠시 말을 멈추었다. 기도와 볼터로 벼려진 수녀회 총원장의 자리는 결코 정치적 타협으로 흔들리지 않는다.",
    effect: { stats: { WP: 1, Inf: 2 }, faith: 3 }
  },
  {
    id: "ch_s14_rank_03",
    badge: "에클레시아크",
    priority: 3,
    req: { anyCareers: ["ecclesiarch"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive" } },
    text: "테라 대성당 첨탑 아래 끝없이 모인 순례 군중에게 축복을 내린 뒤, 홀리 시노드 밀실에서 새로운 성인 시복 칙서에 진홍빛 옥새를 눌렀다. 그 짧은 서명 하나만으로 변경 성역 열두 개 행성에 신앙 전쟁의 불길이 타오르고 막대한 교구 십일조가 성전 자금으로 결집한다. 총대주교의 음성은 곧 수조 필멸자의 영혼을 움직이는 황제의 메아리다.",
    effect: { stats: { Fel: 1, Inf: 2 }, faith: 3 }
  },
  {
    id: "ch_s14_rank_04",
    badge: "캡틴-제너럴",
    priority: 3,
    req: { anyCareers: ["custodes_captain_general"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive" } },
    text: "세나토룸 임페리알리스의 소란스러운 표결을 황금 갑주 속에 감춘 고요한 시선으로 지켜본 뒤, 만 명의 수호자를 대표하는 단 한 마디 판정으로 논쟁을 종결지었다. 하이 로드 의석은 그저 황궁 바깥의 잡음을 정리하기 위한 도구일 뿐, 그대의 진정한 직무는 황금 옥좌의 침묵을 지키는 데 있다. 의회장을 떠나는 무거운 발걸음마다 대리석 바닥이 미세하게 울렸다.",
    effect: { stats: { WP: 1, Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_05",
    badge: "이단심문소 하이 로드",
    priority: 3,
    req: { anyCareers: ["inquisitor_representative"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive" } },
    text: "원로회의 그림자 의석에 앉아 오르도 말레우스, 헤레티쿠스, 제노스의 수석 원로들이 올린 암호 첩보를 서보스컬의 속삭임으로 전해 들었다. 굳이 목소리를 높여 반대 의견을 낼 필요조차 없이, 그대가 쥔 밀봉 서류철에 눈길이 닿는 것만으로 정적 하이 로드들이 제안을 스스로 거두어들였다. 공포와 비밀이야말로 이단심문소가 제국 최정상에서 행사하는 가장 정교한 방패다.",
    effect: { stats: { Int: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_06",
    badge: "화성 파브리케이터-제너럴",
    priority: 3,
    req: { anyCareers: ["fabricator_general"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive", hasManufactorum: true } },
    text: "화성 올림푸스 몬스 성소의 광대한 누스피어 중추에서 은하 전역 포지 월드의 전함 건조와 타이탄 군단 정비 주기를 단숨에 동기화했다. 테라 원로원이 전선 증산을 다급히 요구해 왔으나, 그대의 거대한 성체 기계 신체는 화성 조약의 대등한 권리를 상기시키는 차가운 이진법 연산표로 응수했다. 기계교의 용광로가 멈추는 날, 인류제국의 모든 성전도 함께 멈춘다.",
    effect: { stats: { Int: 2, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_07",
    badge: "로드 하이 애드미럴",
    priority: 3,
    req: { anyCareers: ["lord_high_admiral"], excludeWorldTags: ["feral", "death", "krieg"], or: [{ anyHabitats: ["void"] }, { sceneNeeds: { minUrban: "settlement" } }] },
    text: "테라 해군본부의 거대한 천구 성도 아래서 배틀플릿 솔라를 비롯한 다섯 세그멘툼 전투함대의 초계 항로와 조선소 배당을 총괄했다. 육군 장성들은 지상군의 용맹을 외치지만, 워프 항로와 궤도 제공권을 잃은 행성은 단 한 달도 버티지 못한다는 냉엄한 진리를 제독은 누구보다 잘 안다. 예비 순양함 전대의 배치 명령서에 서명하며 별들의 바다를 내려다보았다.",
    effect: { stats: { Int: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_08",
    badge: "그랜드 프로보스트 마셜",
    priority: 3,
    req: { anyCareers: ["grand_provost_marshal"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive" } },
    text: "테라 흑현무암 법원 대요새의 최고 심의실에서 십일조를 횡령한 세 행성 총독의 파면 영장과 새로운 렉스 임페리알리스 주석서에 연이어 서명했다. 자비는 성당 사제들의 몫이지만, 은하 백만 행성이 무정부 상태로 붕괴하지 않게 붙드는 것은 오직 무자비하고 일관된 제국법의 철퇴다. 요새 아래로 집행 함대의 출항 경적이 장엄하게 울려 퍼졌다.",
    effect: { stats: { WP: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_09",
    badge: "제국 행정장관",
    priority: 3,
    req: { anyCareers: ["master_of_administratum"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive" } },
    text: "대륙을 뒤덮은 테라 행정부 서고 첨탑에서 수십억 서기관이 집계한 은하 십일조와 인구 동태 보고서를 최종 결재했다. 소수점 한 자리의 세율 조정만으로 어느 성계는 번영하고 어느 성계는 굶주림 속에 반란을 일으킨다는 사실을 알면서도, 감정이 아닌 거시적 생존 확률로 옥새를 내렸다. 필멸자 제국의 가장 거대한 권력은 칼이 아니라 장부 위에서 작동한다.",
    effect: { stats: { Int: 2, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_10",
    badge: "아스트라 텔레파티카 총관",
    priority: 3,
    req: { anyCareers: ["master_of_astronomicum"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive" } },
    text: "테라 흑요석 첨탑 정상에서 검은 함선 함대의 순항 궤도와 은하 전역 아스트로패스 성가대의 소모율 보고서를 침묵 속에 검토했다. 매일 황금 옥좌의 불빛을 잇기 위해 바쳐지는 수많은 사이커 영혼의 비명이 정신 너머로 아련히 스며드나, 단 하루의 지체도 은하 전체의 암흑을 부른다는 사실을 잊지 않는다. 제국의 신경망을 지키는 대가는 영원한 고독과 냉철한 결단뿐이다.",
    effect: { stats: { WP: 2, Inf: 1 }, corruption: -1 }
  },

  // =========================================================================
  // 파트 B-2. 행성 총독 2종 · 섹터 로드 2종 (4종)
  // =========================================================================
  {
    id: "ch_s14_rank_11",
    badge: "행성 총독의 어전",
    priority: 3,
    req: { anyCareers: ["planetary_governor"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true } },
    text: "첨탑 총독궁 어전에서 하이브 귀족 가주들과 행성 방위군 사령관, 기계교 용광로 사절단의 상반된 청원을 차례로 청취했다. 행성 안에서는 수십억 시민의 생사를 좌우하는 절대 군주처럼 군림하지만, 궤도에 도착할 십일조 수송선의 할당량을 단 1퍼센트라도 놓치면 아르비테스의 강습정이 궁정 문을 부순다. 위엄 있는 미소 뒤에 냉철한 손익 계산을 감추며 결재 인장을 찍었다.",
    effect: { stats: { Fel: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_12",
    badge: "행성 귀족원 의전",
    priority: 3,
    req: { anyCareers: ["planetary_governor"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement", hasCivicMarkets: true } },
    text: "황궁 의전 규범에 따라 행성 상류 귀족 가문들의 계보도와 충성 서약, 십일조 분담 약정서를 친히 검수했다. 구름 위 대리석 첨탑 궁전이 누리는 호화로운 권세와 가문의 긍지조차 황금 옥좌의 뜻 앞에서는 언제든 바쳐야 할 봉토에 불과하다. 묵직한 밀랍 인장을 찍으며 가장 높은 자리일수록 가장 엄혹한 의무를 짊어진다는 진리를 되새겼다.",
    effect: { stats: { Inf: 1, WP: 1 } }
  },
  {
    id: "ch_s14_rank_13",
    badge: "섹터 로드의 성계 회의",
    priority: 3,
    req: { anyCareers: ["sector_lord"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "성역 수도 행성의 대성도실에서 서른일곱 명의 행성 총독과 아스트로패스 화상 회의를 주재하며 성계 간 교역 관세와 공동 방위 분담금을 조율했다. 저마다 오만한 지역 총독들의 야심을 서로 견제하게 만들면서도, 외적의 침공 앞에서는 하나의 깃발 아래 묶어 세우는 노련한 외교술이 빛을 발했다. 섹터 로드의 균형 감각 하나가 수십 개 행성의 평화를 지탱한다.",
    effect: { stats: { Int: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_14",
    badge: "성역 십일조 총결산",
    priority: 3,
    req: { anyCareers: ["sector_lord"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "십 년 주기의 성역 총결산 장부 앞에서 수백 개 연대의 징집 인원과 수억 톤의 광물, 식량 선단의 출항 일정을 최종 점검했다. 오크 해적의 습격을 겪은 변경 행성이 십일조 감면을 애원해 왔으나, 세그멘툼 사령부의 독촉 공문 앞에서 감면 대신 방위군 지원 조건부 유예를 승인했다. 거대한 성역을 통치하는 자에게 선의는 반드시 냉정한 실익과 함께 계산되어야 한다.",
    effect: { stats: { Fel: 1, Int: 1, Inf: 1 } }
  },

  // =========================================================================
  // 파트 B-3. 로그 트레이더 왕조 (3종)
  // =========================================================================
  {
    id: "ch_s14_rank_15",
    badge: "항로 칙허와 워프 성도",
    priority: 3,
    req: {
      excludeRealms: ["heretic"],
      excludeTags: ["heretic", "imperial_nihilus"],
      or: [
        { anyCareers: ["rt_seneschal"] },
        {
          anyTags: ["mutant_sanctioned"],
          anyCareers: [
            "imperial_navy",
            "navy_captain",
            "navy_admiral",
            "rt_seneschal",
            "rogue_trader",
            "rt_lord_captain",
            "guild_magnate",
            "planetary_governor",
            "sector_lord"
          ],
          minAge: 16
        }
      ]
    },
    text: "아스트로노미칸의 희미한 등불을 기준으로 고대 워프 항로 도면과 제국 공인 특권 칙허장을 대조하며 미개척 성계로 향할 항해 위험을 계산했다. 변방의 까다로운 세관원과 의심 많은 이단심문소 요원조차 황금 옥좌의 인장이 찍힌 공인 칙허 문서 앞에서는 감히 길을 막지 못한다. 위험한 항로의 비밀을 쥔 자만이 별들 사이의 막대한 부와 생존을 거머쥔다.",
    effect: { stats: { Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_16",
    badge: "무역 영장의 선장",
    priority: 3,
    req: { anyCareers: ["rogue_trader"] },
    text: "황동 장식이 빛나는 기함 함교에서 변경 식민지 개척단과 외계 유물 중개인, 사설 용병 대장들의 거래 제안을 차례로 재가했다. 제국 성도 바깥의 무법 우주에서는 황제의 친필이 담긴 무역 영장이 곧 법전이자 군대이며 외교 특권이다. 호탕한 웃음과 함께 미지의 성운을 가리키며 다음 개척 항로의 닻을 올렸다.",
    effect: { stats: { Fel: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_17",
    badge: "개척 왕조 로드 캡틴",
    priority: 3,
    req: { anyCareers: ["rt_lord_captain"] },
    text: "가문의 문장이 나부끼는 변경 식민 행성들과 사설 순양함 전대, 심우주 채굴 기지에서 날아온 수익 보고서를 한눈에 훑어보았다. 헤일로 스타 변경에서 그대의 왕조는 사실상 독립 제국에 버금가는 권세를 누리며, 행성 총독들마저 협력을 구하기 위해 앞다투어 사절을 보낸다. 거대한 부와 자유를 지켜 내기 위해 선단의 화포와 첩보망을 동시에 확충했다.",
    effect: { stats: { Inf: 2, Int: 1 } }
  },

  // =========================================================================
  // 파트 B-4. 시민 · 길드 · 언더하이브 (4종)
  // =========================================================================
  {
    id: "ch_s14_rank_18",
    badge: "길드 장인의 작업장",
    priority: 3,
    req: { anyCareers: ["guild_artisan"], excludeHabitats: ["void"], excludeWorlds: ["nocturne", "baal", "catachan", "fenris", "krieg"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement", hasManufactorum: true } },
    text: "기계교 감찰관이 도착하기 전 정밀 플라즈마 코일의 공차를 직접 측정하고 원자재 합금 출납부를 빈틈없이 맞췄다. 굉음이 끊이지 않는 매뉴팩토룸 지대에서 숙련된 길드 장인의 기술 비전은 깨끗한 정화수와 안전한 주거 구역, 그리고 현장 감독관들의 묵직한 존중을 보장해 준다. 도제들에게 망치질의 각도를 교정해 주며 오늘의 할당량을 여유롭게 완수했다.",
    effect: { stats: { Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_19",
    badge: "차티스트 상단 거두",
    priority: 3,
    req: { anyCareers: ["guild_magnate"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive", hasCivicMarkets: true } },
    text: "구름 위 수정 창이 달린 상단 본부에서 궤도 화물선 스무 척의 적하 목록과 성계 간 차티스트 독점 운송 계약서를 검수했다. 수 킬로미터 아래 공장 노동자들이 땀을 흘리는 동안, 그대의 서명 한 줄이 인접 세 행성의 곡물 시세와 귀족 연회의 초대장을 동시에 움직인다. 치솟는 이윤만큼 세무 감사관의 시선도 매서워져 치밀하게 장부를 분산했다.",
    effect: { stats: { Fel: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_20",
    badge: "언더하이브 보스의 심판",
    priority: 3,
    req: { anyCareers: ["underhive_boss"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive", hasCivicMarkets: true } },
    text: "녹슨 정수 시설 꼭대기의 간이 옥좌에 앉아 무장 부하들을 거느린 채 구역 내 소규모 패거리들이 바치는 탄약과 정화수 상납금을 검수했다. 밀수 통로를 훔쳐 쓰려다 붙잡힌 건달에게 본보기 처벌을 내리자, 소란스럽던 하층 돔 시장의 질서가 순식간에 제자리를 찾았다. 언더하이브에서 두목의 권위는 총구가 식지 않는 날까지만 유지된다.",
    effect: { stats: { WS: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_21",
    badge: "콜드 트레이드 밀수왕",
    priority: 3,
    req: { anyCareers: ["hive_crime_lord"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive", hasCivicMarkets: true } },
    text: "중층 하이브 지하의 비밀 금고에서 금지된 외계 유물인 콜드 트레이드 정지장 상자와 첨탑 귀족들의 약점이 담긴 암호 데이터슬레이트를 함께 점검했다. 행성 치안대 간부 절반이 이미 그대의 뒷돈을 받고 움직이지만, 이단심문소의 그림자가 스치는 순간 제국 지하 왕국 전체가 재가 된다는 사실을 한시도 잊지 않는다. 가장 값비싼 물건일수록 가장 조용한 경로로 유통했다.",
    effect: { stats: { Fel: 1, Inf: 2 }, corruption: 1 }
  },

  // =========================================================================
  // 파트 B-5. 군사 · 커미사르 · 해군 · 아르비테스 · 행정 · 사이커 중상위 (13종)
  // =========================================================================
  {
    id: "ch_s14_rank_22",
    badge: "분대장의 야간 순찰",
    priority: 3,
    req: { anyCareers: ["militarum_sergeant"] },
    text: "비 내리는 야간 참호를 따라 걸으며 분대원들의 라스건 배터리 잔량을 확인하고, 졸음을 이기지 못한 보초의 철모를 체인소드 칼등으로 툭 두드려 깨웠다. 새벽 포격이 시작되기 전 겁먹은 신병에게 예비 탄창 하나와 건빵을 슬쩍 건네며 엄폐 각도를 다시 잡아 주었다. 베테랑 분대장의 진짜 훈장은 가슴의 약장이 아니라 살아남아 돌아오는 분대원들의 숫자다.",
    effect: { stats: { WS: 1, Fel: 1 } }
  },
  {
    id: "ch_s14_rank_23",
    badge: "템페스투스 프라임 브리핑",
    priority: 3,
    req: { anyCareers: ["tempestus_prime_cmd"] },
    text: "궤도 강습함의 붉은 비상등 아래서 세 개 사이온 소대에 적 지휘 벙커의 강하 좌표와 0.5초 단위의 교차 사격 일정을 하달했다. 장황한 사기 진작 연설 따위는 필요 없었으며, 오직 완벽한 전술 변수와 크로노미터 동기화만이 침묵 속에 오갔다. 출격 해치가 열리기 직전, 프라임의 지휘봉이 가리킨 방향으로 정예 공수부대가 한 몸처럼 정렬했다.",
    effect: { stats: { BS: 1, Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_24",
    badge: "사단 사령관의 전선도",
    priority: 3,
    req: { anyCareers: ["militarum_general"] },
    text: "거대한 야전 사령부 홀로리스 위에서 기갑 여단과 자주포대, 보병 사단의 황동 표식을 옮기며 행성 전역의 포위망을 완성했다. 로드 제너럴의 계급에 오른 뒤로는 개별 병사의 총성보다 병참 수송선의 톤수와 사단별 소모율 그래프가 전장의 승패를 더 또렷하게 말해 준다. 참모장에게 예비 포병 화력의 집중 투사를 명하며 다음 공세 시각을 못 박았다.",
    effect: { stats: { Int: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_25",
    badge: "대성전 워마스터",
    priority: 3,
    req: { anyCareers: ["warmaster"] },
    text: "대성전 기함의 원형 전략실에 해군 제독과 타이탄 군단 프린셉스, 지원 파견된 아스타르테스 사절까지 한자리에 모아 다음 성역 해방 전역의 총공세를 선포했다. 그대의 성전 깃발 아래 수억 명의 장병과 수천 척의 전함이 움직이며, 한 번의 진격 명령이 수십 개 행성의 역사를 새로 쓴다. 인류제국 군사 권력의 정점에 선 무게를 어깨에 품은 채 성도를 내려다보았다.",
    effect: { stats: { Fel: 1, Int: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_26",
    badge: "엘리트 생도 규율",
    priority: 3,
    req: {
      excludeRealms: ["heretic"],
      excludeTags: ["heretic", "chaos_aligned", "astartes", "custodes", "grey_knight", "living_saint", "renegade_marine", "chaos_lord", "daemon_prince"],
      or: [
        { anyCareers: ["commissar_cadet"] },
        {
          allTags: ["schola"],
          anyTags: ["elite_track"],
          anyCareers: [
            "child",
            "schola_cadet",
            "commissar_cadet",
            "sororitas_novitiate",
            "tempestus_scion"
          ],
          minAge: 12,
          maxAge: 20
        }
      ]
    },
    text: "새벽 종소리가 울리기도 전에 기상해 교관의 매서운 시선 아래 실탄 사격과 제국 교리 암송, 전술 필기 시험을 빈틈없이 소화했다. 스콜라 엘리트 과정과 프리펙투스 생도단에서 벼려진 철의 기강은 동년배들의 망설임을 잘라 내고 차가운 결단력만 남긴다. 단정한 훈련복을 정돈하며 제국의 정예로 설 날을 묵묵히 준비했다.",
    effect: { stats: { WP: 1, BS: 1 }, faith: 1 }
  },
  {
    id: "ch_s14_rank_27",
    badge: "총커미사르의 군법 감찰",
    priority: 3,
    req: { anyCareers: ["commissar_general"] },
    text: "전구 내 마흔 개 연대에서 올라온 사기 보고서와 커미사르 징계 기록을 검수하며, 용맹한 분대의 훈장 상신서와 무능한 귀족 연대장의 군법회의 소환장에 차례로 서명했다. 총커미사르의 검은 대제복이 전선 시찰에 나서는 것만으로 후방의 태만과 전방의 동요가 동시에 잦아든다. 공포와 신뢰의 칼날 위에서 성역 전체의 군기를 완벽하게 조율했다.",
    effect: { stats: { WP: 1, Inf: 2 }, faith: 1 }
  },
  {
    id: "ch_s14_rank_28",
    badge: "순양함 함장의 지휘석",
    priority: 3,
    req: { anyCareers: ["navy_captain"] },
    text: "승무원 구만 명이 살아 숨 쉬는 루나급 순양함의 높은 지휘석에 앉아 기관실 플라즈마 출력과 현측 매크로 포대의 조준 각도를 실시간으로 통솔했다. 칠흑 같은 공허 속 보이드 교전에서는 0.5도의 침로 오차가 곧 함선 전체의 파괴로 이어지기에 함교 전체가 숨소리조차 죽였다. 완벽한 일제 사격 훈련을 마친 뒤 조타수에게 냉정한 칭찬 한마디를 건넸다.",
    effect: { stats: { Int: 1, BS: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_29",
    badge: "배틀플릿 제독의 진형",
    priority: 3,
    req: { anyCareers: ["navy_admiral"] },
    text: "전함과 순양함, 호위 구축함 수십 척으로 이루어진 성역 전투함대의 3차원 공허 진형을 성계 중력 우물 너머로 정밀하게 전개했다. 행성 총독들이 저마다 호송 함선을 보내 달라며 애원하지만, 어느 워프 항로를 지키고 어느 변방을 봉쇄할지는 오직 제독의 전략안이 결정한다. 기함 선두의 황금 독수리 선수상이 차가운 별빛을 가르며 전진했다.",
    effect: { stats: { Int: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_30",
    badge: "아르비테스 판관의 선고",
    priority: 3,
    req: { anyCareers: ["arbites_judge_rank"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "요새 법정의 검은 철제 독수리 문양 아래서 수백 년 된 렉스 임페리알리스 판례집을 대조한 뒤, 십일조를 빼돌린 지방 관료에게 가차 없는 재산 몰수와 유배형을 선고했다. 귀족 가문의 청탁 서신은 개봉조차 하지 않은 채 증거물로 압수해 공범 수사 기록에 편철했다. 판관의 의사봉이 내려앉는 소리는 곧 볼트 탄환만큼이나 단호한 제국법의 집행이다.",
    effect: { stats: { Int: 1, WP: 1 } }
  },
  {
    id: "ch_s14_rank_31",
    badge: "아르비테스 마셜의 출동령",
    priority: 3,
    req: { anyCareers: ["arbites_marshal"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "hive" } },
    text: "성계 중앙 법원 요새의 지휘 단상에서 다섯 개 하이브 첨탑의 장갑 리프레서 진압대 배치망을 점검하고, 동요 징후가 포착된 총독의 비상 체포 영장을 금고에 대기시켰다. 아르비테스 마셜은 행성 총독의 부하가 아니라 오직 테라와 제국법의 대리인으로서 반역의 싹을 뿌리째 도려낸다. 중장갑 방패를 두드리는 진압대의 행진 소리가 요새 광장을 가득 채웠다.",
    effect: { stats: { WP: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_32",
    badge: "프리펙트의 십일조 감사",
    priority: 3,
    req: { anyCareers: ["admin_prefect_rank"] },
    text: "사전 예고 없이 행성 곡물 저장고와 무니토룸 군수 창고를 불시 실사해, 삼 대에 걸쳐 부풀려 온 유령 재고와 횡령 장부를 반나절 만에 적발했다. 아드미니스트라툼 프리펙트의 붉은 감사 인장이 장부 위에 찍히는 순간, 거들먹거리던 지방 귀족들이 일제히 창백한 얼굴로 고개를 조아렸다. 제국의 곳간을 지키는 냉철한 숫자의 눈이 오늘도 부패를 도려냈다.",
    effect: { stats: { Int: 1, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_33",
    badge: "데파르트멘토 국장의 결재",
    priority: 3,
    req: { anyCareers: ["admin_departmento_head"], excludeHabitats: ["void"], excludeWorldTags: ["feral", "death", "krieg"], sceneNeeds: { minUrban: "settlement" } },
    text: "서기관 천만 명이 소속된 거대 행정 부처의 집무실에서 성역 성전군에 공급할 프로메튬 연료와 포탄, 전투식량의 수송 행렬을 분기 단위로 재편했다. 전선의 장군들이 화려한 승전보를 독차지하지만, 포탄 한 상자의 도착 시각을 앞당기는 국장의 결재야말로 전쟁의 실제 승패를 가른다. 산처럼 쌓인 결재철을 차분히 처리하며 성계의 혈맥을 유지했다.",
    effect: { stats: { Int: 2, Inf: 1 } }
  },
  {
    id: "ch_s14_rank_34",
    badge: "프리마리스 사이커의 조율",
    priority: 3,
    req: { anyCareers: ["primaris_psyker"] },
    text: "사단 작전실과 아스트로패스 첨탑을 오가며 포스 스태프에 푸른 에테르 불꽃을 모아 아군 지휘망을 짓누르던 워프 공포의 파동을 단숨에 흩어 버렸다. 한때 사이커를 죄수처럼 취급하던 장교들조차 이제는 프리마리스 사이커의 예언과 방호막 앞에 경외와 두려움이 뒤섞인 침묵으로 길을 내어 준다. 이성과 광기의 아슬아슬한 경계 위에서 오늘도 워프의 폭풍을 길들였다.",
    effect: { stats: { WP: 2, Int: 1 }, corruption: -1 }
  },

  // =========================================================================
  // 파트 B-6. 초인 · 신앙 · 카오스 · 특수 혈통 (9종)
  // =========================================================================
  {
    id: "ch_s14_rank_35",
    badge: "수련 수녀의 철야",
    priority: 3,
    req: { anyCareers: ["sororitas_novitiate"], excludeRealms: ["heretic"] },
    text: "열두 시간의 실탄 오토건 사격과 순교 성녀전 암송을 마친 뒤, 멍든 어깨로 카라페이스 흉갑의 흠집을 정성껏 닦아 냈다. 아직 검은 파워 아머를 입을 자격은 얻지 못했으나, 차가운 수련원 회랑에서 올리는 철야 기도마다 신앙의 불꽃이 더욱 뜨겁게 타오른다. 언젠가 정식 전투 수녀로 서원해 이단의 성채를 불태울 날을 꿈꾸며 두 손을 모았다.",
    effect: { stats: { WP: 1, BS: 1 }, faith: 2 }
  },
  {
    id: "ch_s14_rank_36",
    badge: "제1중대 크룩스 테르미나투스",
    priority: 3,
    req: { anyCareers: ["astartes_veteran"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought"] },
    text: "챕터 서프들의 경건한 찬송 속에 육중한 전술 드레드노트 아머를 걸치고, 왼팔 어깨갑주에 각인된 석조 크룩스 테르미나투스 문장에 축성 성유를 발랐다. 기나긴 세월의 스페이스 헐크 정화전과 최악의 돌파 작전을 견뎌 낸 성유물 갑주가 두 심장의 박동에 맞춰 우렁차게 깨어났다. 텔레포트 비컨이 켜지는 순간 가장 어두운 지옥의 한복판으로 발을 디딜 준비가 끝났다.",
    effect: { stats: { T: 1, WS: 1, WP: 1 } }
  },
  {
    id: "ch_s14_rank_37",
    badge: "챕터 마스터의 성채",
    priority: 3,
    req: { anyCareers: ["chapter_master"], excludeRealms: ["heretic"] },
    text: "기함과 수도원의 전략 회랑에 홀로 서서 전 챕터 배틀 브라더의 배치 현황과 진시드 금고의 순도, 그리고 열 개 성계에서 날아든 절박한 구원 요청을 동시에 숙고했다. 어느 행성 총독도, 어느 성전 장군도 그대에게 명령할 수 없으며 오직 황제와 프라이마크의 명예만이 출정의 유일한 기준이다. 백 년 뒤의 챕터 생존까지 내다보며 배틀 바지 출항령을 내렸다.",
    effect: { stats: { Int: 1, WP: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_38",
    badge: "팔라딘의 영원한 경계",
    priority: 3,
    req: { anyCareers: ["gk_paladin"], excludeRealms: ["heretic"], excludeBodyClasses: ["dreadnought"] },
    text: "타이탄 영웅의 전당 은빛 깃발 아래서 네메시스 포스 할버드를 무릎에 가로질러 얹은 채 상급 악마의 추방 진명을 침묵 속에 되뇌었다. 여덟 가지 극한의 시련을 완수하고 팔라딘의 은빛 터미네이터 갑주를 입은 전사에게 공포나 유혹은 티끌조차 닿지 못한다. 그랜드 마스터의 곁에서 은하 최악의 워프 균열을 베어 가를 최후의 은빛 방패가 오늘도 흔들림 없이 빛난다.",
    effect: { stats: { WS: 1, WP: 2 }, corruption: -2 }
  },
  {
    id: "ch_s14_rank_39",
    badge: "카오스 챔피언의 제단",
    priority: 3,
    req: { anyCareers: ["chaos_champion"] },
    text: "여덟 갈래 별의 깃발이 펄럭이는 지하 성소에서 변절 방위군 지휘관과 이단 선동가들이 바치는 피 묻은 제국 장교 계급장을 내려다보았다. 암흑의 신들이 속삭이는 불멸의 약속이 혈관을 뜨겁게 달구지만, 한순간이라도 약한 기색을 보이면 등 뒤의 추종자들이 그대의 목을 베어 새 챔피언이 되려 할 터다. 공포와 광신으로 워밴드를 휘어잡으며 다음 봉기의 밤을 조율했다.",
    effect: { stats: { WS: 1, Fel: 1 }, corruption: 2 }
  },
  {
    id: "ch_s14_rank_40",
    badge: "배신자 아스타르테스의 정비",
    priority: 3,
    req: { anyCareers: ["renegade_marine"] },
    text: "습격한 제국 보급선에서 탈취한 세라마이트 장갑판과 볼터 탄약을 챙긴 뒤, 다크 메카니쿰 노예들에게 고대 파워 아머의 깨진 관절을 날카로운 황동 가시로 덧대게 했다. 장구한 전쟁에는 정식 보급선도 안식도 없으며, 오직 약탈과 워프의 비틀린 축복, 그리고 식지 않는 복수심만이 갑주를 지탱한다. 원한이 서린 체인액스의 날을 갈며 다음 제국 변경 성계의 좌표를 응시했다.",
    effect: { stats: { WS: 1, T: 1 }, corruption: 2 }
  },
  {
    id: "ch_s14_rank_41",
    badge: "카오스 로드의 약탈 함교",
    priority: 3,
    req: { anyCareers: ["chaos_lord"] },
    text: "해골과 철사슬로 치장된 약탈 타격 순양함의 함교에서 불타는 제국 변경 행성을 내려다보며, 무릎 꿇은 배신자 분대장들과 소서러들에게 전리품 분배를 선포했다. 교만하고 잔혹한 타락 아스타르테스 워밴드를 복종시키는 법은 단 하나, 도전자의 투구를 가장 먼저 쪼개고 더 큰 피의 승리를 안겨 주는 것뿐이다. 워프의 폭풍을 등진 채 은하를 집어삼킬 다음 암흑 원정의 항로를 지시했다.",
    effect: { stats: { WS: 1, Inf: 2 }, corruption: 2 }
  },
  {
    id: "ch_s14_rank_42",
    badge: "데몬 프린스의 영원",
    priority: 3,
    req: { anyCareers: ["daemon_prince"] },
    text: "그대의 의지 하나에 지형과 중력이 뒤틀리는 데몬 월드의 핏빛 하늘 아래서, 노예가 된 하급 악마들과 필멸자 군세가 불경한 진명을 합창하는 소리를 들었다. 필멸자의 수명과 제국의 흥망은 이제 모래알처럼 사소한 순간에 불과하며, 사대신이 벌이는 위대한 게임의 거대한 장기판이 영원의 지평선 너머로 펼쳐진다. 물질 우주의 장막을 찢고 다시 강림할 날을 기다리며 불멸의 날개를 접었다.",
    effect: { stats: { WP: 1, WS: 1, Inf: 2 } }
  },
  {
    id: "ch_s14_rank_43",
    badge: "황궁 혈통 순도 심사",
    priority: 3,
    req: {
      allTags: ["custodes_candidate"],
      minAge: 10,
      maxAge: 22,
      excludeRealms: ["heretic"],
      excludeTags: ["heretic", "custodes", "astartes"]
    },
    text: "테라 상류 귀족 가문의 어린 후계자로서 황궁 외곽 의전실에서 유전 순도와 심신 적성 심사를 받았다. 수천 명의 명문가 자제 가운데 극소수만이 황금 갑주의 문턱을 넘을 뿐이지만, 황금 옥좌의 시선이 잠시나마 자신에게 머물렀다는 사실만으로 가문 전체가 숨을 죽이고 경의를 표했다. 차가운 대리석 회랑을 나서며 거대한 운명의 무게를 어린 어깨로 어렴풋이 느꼈다.",
    effect: { stats: { WP: 1, T: 1 } }
  },
  {
    id: "ch_s30_schola_cadet_1",
    badge: "스콜라 상급 생도",
    priority: 3,
    req: { anyCareers: ["schola_cadet"], excludeRealms: ["heretic"] },
    text: "동트기 전 드릴-애벗의 구령에 맞추어 라스건 분해와 전술 행군을 마친 뒤, 강당에서 제국 각 부서의 진로 적성 평가를 받았다. 스콜라 프로제니움의 엄혹한 기숙사 생활 속에서 커미사르, 사이온, 전투 수녀, 심문소 수행원 가운데 어느 길로 부름받을지 매일 치열하게 자신을 벼려 냈다.",
    effect: { stats: { BS: 1, WP: 1 }, faith: 1 },
    source: "Lexicanum: Schola Progenium / Dark Heresy Core"
  },
  {
    id: "ch_s30_schola_cadet_2",
    badge: "스콜라 교리 토론",
    priority: 3,
    alignBias: "dogmatic",
    req: { anyCareers: ["schola_cadet"], excludeRealms: ["heretic"] },
    text: "촛불이 타오르는 수도원 서고에서 하이 고딕 교리서와 반역 사례집을 외우며 사소한 일탈조차 용납하지 않는 제국 관료·사관의 냉철한 판단력을 길렀다. 고아원에서 시작된 생도 시절이 머지않아 제국의 철벽을 이루는 주춧돌이 될 것이다.",
    effect: { stats: { Int: 1, WP: 1 }, faith: 2, align: { dogmatic: 1 } },
    source: "Lexicanum: Schola Progenium / Imperium Maledictum"
  },
  {
    id: "ch_s30_custodes_1",
    badge: "블러드 게임 모의전",
    priority: 3,
    req: { anyCareers: ["adeptus_custodes", "custodes_warden", "custodes_shield_captain", "custodes_captain_general"], excludeRealms: ["heretic"] },
    text: "황궁 외곽의 방어 사각을 검증하기 위해 벌어진 비공식 '블러드 게임' 모의 침투 연습에서, 사흘간 숨죽인 끝에 암살자 역할을 맡은 동료의 움직임을 0.2초 차이로 포착해 제압했다. 만 명의 수호자들은 스스로가 황궁 방벽의 가장 날카로운 적이자 방패가 되어 완벽을 시험한다.",
    effect: { stats: { WS: 1, Int: 1, Ag: 1 } },
    source: "Lexicanum: Blood Games / Codex: Adeptus Custodes"
  },
  {
    id: "ch_s30_custodes_2",
    badge: "황제의 눈 첩보망",
    priority: 3,
    req: { anyCareers: ["adeptus_custodes", "custodes_warden", "custodes_shield_captain", "custodes_captain_general"], excludeRealms: ["heretic"] },
    text: "헤게몬의 탑 암호실에서 은퇴 후 은하 각지로 흩어진 '황제의 눈' 요원들이 보내온 극비 첩보를 해독했다. 황궁을 떠난 옛 형제들이 어둠 속에서 건져 올린 위협 징후들을 분석하며 제국 방어의 다음 수를 미리 짚어 냈다.",
    effect: { stats: { Int: 1, Inf: 1, WP: 1 } },
    source: "Lexicanum: Eyes of the Emperor / Codex: Adeptus Custodes"
  },
  {
    id: "ch_s30_custodes_3",
    badge: "황금 옥좌의 중압",
    priority: 2,
    req: { difficulty: "grimdark", anyCareers: ["adeptus_custodes", "custodes_warden", "custodes_shield_captain", "custodes_captain_general"], excludeRealms: ["heretic"] },
    text: "옥좌의 방 문턱 너머에서 1만 년째 뿜어져 나오는 타오르는 영적 열기가 아우라마이트 갑주를 검게 그을리는 동안, 만 년의 세월 동안 인류가 얼마나 천천히 무너져 왔는지 차가운 통찰로 되새겼다. 영원에 가까운 육신으로도 막아 내야 할 우주의 위협은 갈수록 깊어만 간다.",
    effect: { wounds: -2, stats: { WP: 1, Int: 1 } },
    source: "Watchers of the Throne / Codex: Adeptus Custodes"
  },
  {
    id: "ch_s30_gk_1",
    badge: "순결의 전당 각인",
    priority: 3,
    req: { anyCareers: ["grey_knight", "gk_paladin", "gk_grand_master", "gk_supreme_grand_master"], excludeRealms: ["heretic"] },
    text: "타이탄 요새 수도원의 순결의 전당에서 정제된 은사(銀絲)와 축성된 각인봉으로 이지스 갑주의 방호 육망성 문양을 새로 새겼다. 워프의 악마와 마주했을 때 정신과 갑주를 동시에 지켜 주는 666챕터의 은빛 성물들은 한 치의 흠결도 허용하지 않는다.",
    effect: { stats: { WP: 2, T: 1 }, faith: 1 },
    source: "Codex: Grey Knights / Lexicanum: Aegis Armour"
  },
  {
    id: "ch_s30_gk_2",
    badge: "예지실의 묵시",
    priority: 3,
    req: { anyCareers: ["grey_knight", "gk_paladin", "gk_grand_master", "gk_supreme_grand_master"], excludeRealms: ["heretic"] },
    text: "타이탄 예지실(프로그노스티카)의 수정구와 성간 워프 흐름을 공유하며, 수십 광년 너머의 미개척 성계에서 곧 벌어질 악마 소환 징후를 조기에 포착했다. 타격 순양함의 텔레포타리움 좌표를 미리 맞추며 침묵 속에 칼날을 벼렸다.",
    effect: { stats: { Int: 1, WP: 1, WS: 1 } },
    source: "Lexicanum: Prognosticars / Codex: Grey Knights"
  },
  {
    id: "ch_s30_gk_3",
    badge: "지워진 영웅들의 대가",
    priority: 2,
    req: { difficulty: "grimdark", anyCareers: ["grey_knight", "gk_paladin", "gk_grand_master", "gk_supreme_grand_master"], excludeRealms: ["heretic"] },
    text: "피비린내 나는 워프 침공을 저지한 직후, 타이탄의 비밀을 지켜야 한다는 차가운 규율에 따라 생사를 함께한 필멸자 방위군 연대 전체의 기억 소거와 격리 절차를 지켜보았다. 어떤 영예도 이름도 남기지 못한 채 어둠 속으로 걸어 들어가는 666챕터의 고독한 대가가 갑주를 짓눌렀다.",
    effect: { wounds: -2, stats: { WP: 2 } },
    source: "The Emperor's Gift / Codex: Grey Knights"
  }
];
