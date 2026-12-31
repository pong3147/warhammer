import type { ChapterScenario } from "../../types";

export const V4_CHAPTERS_CHILD_MENIAL: ChapterScenario[] = [
  // ===== 유년기 3선 =====
  {
    id: "ch_s1b_child_scrap_tunnel",
    title: "폐기물 수거장과 녹슨 환기 덕트",
    archetypes: ["menial_citizen", "astra_militarum", "inquisition"],
    minAge: 7,
    maxAge: 13,
    excludeKrieg: true,
    preferredBondRelations: ["family"],
    source: "Necromunda: Underhive & Imperium Maledictum: Hive Childhood",
    beats: [
      {
        beatIndex: 0,
        title: "무너진 송풍관의 황동 덩어리",
        text: "하층 구역 정화조 뒤편에서 낡은 송풍관이 무너지며 값나가는 황동 밸브 여러 개가 쏟아졌다. 곁에 선 {bond:은/는} 고물상에게 넘기면 한 달 치 등유를 살 수 있다며 눈을 반짝이지만, 곧 치안 보조대가 구역을 봉쇄할 기세다.",
        choices: [
          {
            id: "s1b_scrap_share_haul",
            label: "{bond:와/과} 손발을 맞춰 들 수 있는 만큼만 챙기고 조용히 빠진다",
            costSummary: "입지 +8, 결속 신뢰 크게 상승, 육신 -4",
            mode: "tradeoff",
            outcomeText: "무릎이 까지도록 배수구를 기어 나온 끝에 등유 한 통 값의 동전을 나누어 쥐었다. {bond:이/가} 건넨 따뜻한 물 한 모금이 쇠비린내를 씻어 냈다.",
            delta: { standing: 8, bondTrustDelta: 16, body: -4, nextBeatIndex: 1 }
          },
          {
            id: "s1b_scrap_gamble_deep",
            label: "무너지기 직전의 안쪽 덕트로 기어들어가 온전한 압력계까지 빼낸다",
            costSummary: "극한 판정 지략, 성공 시 입지 +16과 지략 단련, 실패 시 부상과 입지 하락",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 56,
            outcomeText: "흔들리는 철판 사이를 쥐처럼 빠져나와 온전한 압력계를 뽑아 냈다. 고물상은 혀를 내두르며 정식 배급표 두 장을 얹어 주었다.",
            delta: { standing: 16, aptitudePoints: { cunning: 12 }, nextBeatIndex: 1 },
            failText: "천장 철근이 주저앉으며 발목을 짓눌렀다. {bond:이/가} 억지로 끌어낸 덕분에 목숨은 건졌으나, 압력계는 진흙탕 속에 묻히고 말았다.",
            failDelta: { body: -12, standing: -4, bondTrustDelta: 6, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "구역 치안대의 야간 수색",
        text: "사흘 뒤 저녁, 아뎁투스 메카니쿠스 설비 도난 신고를 받은 치안 보조대가 골목 입구를 틀어막았다. 장부를 쥔 서기가 고물을 숨긴 아이들을 색출하라며 호루라기를 불어 댄다.",
        choices: [
          {
            id: "s1b_scrap_hide_duct",
            label: "익숙한 하층 환기구 지름길로 {bond:을/를} 데리고 수색망을 벗어난다",
            costSummary: "육신 -6, 결속 신뢰 상승, 지략 단련",
            mode: "tradeoff",
            discountedByAspectId: "asp_hive_grit",
            outcomeText: "매캐한 증기를 견디며 밤새 철제 사다리 뒤에 숨어 있던 끝에 수색대의 발소리가 멀어졌다.",
            delta: { body: -6, bondTrustDelta: 12, aptitudePoints: { cunning: 8 }, nextBeatIndex: "end" },
            discountedText: "하층 첨탑의 깡다구로 샛길 바람 방향까지 읽어 내어 긁힌 상처 하나 없이 포위망을 빠져나갔다.",
            discountedDelta: { body: -2, standing: 6, bondTrustDelta: 14, aptitudePoints: { cunning: 10 }, nextBeatIndex: "end" }
          },
          {
            id: "s1b_scrap_return_valve",
            label: "남은 황동 부품을 길바닥에 놓아두고 구역 서기에게 주운 물건이라 신고한다",
            costSummary: "입지 +10, 신앙 +4, 결속 신뢰 소폭 하락",
            mode: "tradeoff",
            outcomeText: "서기는 의심스러운 눈초리를 거두지 않았지만 정직한 신고라는 명목으로 이름을 장부에 올려 두었다. {bond:은/는} 아까운 등유 값을 떠올리며 입술을 깨물었다.",
            delta: { standing: 10, faith: 4, bondTrustDelta: -8, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_child_krieg_trench_drill",
    title: "비타-움 제7교련장 야간 포격 관측",
    archetypes: ["menial_citizen", "astra_militarum", "schola_commissariat"],
    minAge: 8,
    maxAge: 13,
    kriegOnly: true,
    preferredBondRelations: ["vat_kin"],
    source: "Imperial Armour Volume Five: The Siege of Vraks & Lexicanum: Krieg",
    beats: [
      {
        beatIndex: 0,
        title: "진흙 참호의 탄약 보급",
        text: "산성비가 퍼붓는 훈련 참호에 실탄 박격포 연습탄이 떨어지기 시작했다. 배양 동기 {bond:와/과} 함께 두 배 무게의 포탄 상자를 전방 관측소까지 운반해야 하며, 지체할 때마다 교관의 채찍이 등줄기를 가른다.",
        choices: [
          {
            id: "s1b_krieg_carry_steady",
            label: "호흡을 일정하게 맞추고 묵묵히 규범 속도대로 상자를 밀고 나간다",
            costSummary: "육신 -10, 입지 +10, 신앙 +4",
            mode: "tradeoff",
            discountedByAspectId: "asp_vita_womb",
            outcomeText: "어깨뼈가 짓무르도록 진흙 구덩이를 버텨 낸 끝에 정시 보급 기록을 남겼다. 배양 번호 외에 칭찬은 없었으나 감점도 없었다.",
            delta: { body: -10, standing: 10, faith: 4, nextBeatIndex: 1 },
            discountedText: "비타-움 배양 개체 특유의 강인한 호흡 조절로 산성 안개 속에서도 체력 소모를 최소화하며 임무를 완수했다.",
            discountedDelta: { body: -4, standing: 12, faith: 6, nextBeatIndex: 1 }
          },
          {
            id: "s1b_krieg_gamble_shortcut",
            label: "포탄 탄착 간격을 계산해 노출된 능선 지름길로 단숨에 뛰어넘는다",
            costSummary: "극한 판정 무력, 성공 시 입지 +16과 무력 단련, 실패 시 파편 부상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 58,
            outcomeText: "폭연이 걷히기 직전 능선을 주파해 최단 기록을 경신했다. 교관은 번호표를 기록하며 전방 척후 후보에 표시를 남겼다.",
            delta: { standing: 16, aptitudePoints: { might: 12 }, bondTrustDelta: 8, nextBeatIndex: 1 },
            failText: "예상보다 이른 연습탄 충격파에 구르며 무릎과 옆구리에 파편 찰과상을 입었다. {bond:이/가} 상자를 대신 끌고 들어가 가까스로 교련을 마쳤다.",
            failDelta: { body: -14, standing: -4, bondTrustDelta: 10, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "철조망 아래의 낙오 개체",
        text: "야간 철수 신호가 울렸을 때, {bond:이/가} 진창에 빠진 철조망 가시에 장화가 걸려 뒤처졌다. 후방 통제선 폐쇄까지 남은 시간은 채 일 분도 되지 않는다.",
        choices: [
          {
            id: "s1b_krieg_cut_wire",
            label: "야전 삽으로 철조망을 내리쳐 끊어 내고 {bond:을/를} 끌어올린다",
            costSummary: "육신 -8, 입지 -4, 결속 신뢰 크게 상승",
            mode: "tradeoff",
            outcomeText: "폐쇄선 마감 직전에 간신히 참호로 굴러 떨어졌다. 교관은 규정 이탈을 지적했지만, {bond:은/는} 방독면 너머로 짧은 경례를 보냈다.",
            delta: { body: -8, standing: -4, bondTrustDelta: 18, faith: 4, nextBeatIndex: "end" }
          },
          {
            id: "s1b_krieg_seal_line",
            label: "탄약 상자 회수를 최우선으로 삼고 지시대로 통제선을 먼저 통과한다",
            costSummary: "입지 +14, 권위 단련, 결속 신뢰 하락",
            mode: "tradeoff",
            outcomeText: "보급 손실 0이라는 냉혹한 숫자를 지켜 냈다. 뒤늦게 기어 들어온 {bond:은/는} 아무 말 없이 총열을 닦기 시작했다.",
            delta: { standing: 14, aptitudePoints: { authority: 10 }, bondTrustDelta: -14, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_child_schola_scriptorium",
    title: "스콜라 프로제니움 필사실의 금지 주석",
    archetypes: ["schola_commissariat", "inquisition"],
    minAge: 9,
    maxAge: 13,
    excludeKrieg: true,
    preferredBondRelations: ["cohort"],
    source: "Dark Heresy: Book of Judgement & Lexicanum: Schola Progenium",
    beats: [
      {
        beatIndex: 0,
        title: "양피지 여백의 낯선 필적",
        text: "스콜라 프로제니움 야간 필사 과제 도중, 낡은 제국 교리서 안쪽 여백에서 선배 생도가 남긴 의문투성이 주석을 발견했다. 옆 책상의 동기 {bond:은/는} 당장 찢어 태우자고 속삭인다.",
        choices: [
          {
            id: "s1b_schola_burn_page",
            label: "교리 순결을 지키기 위해 주석 부분을 촛불에 태우고 기도를 올린다",
            costSummary: "신앙 +10, 입지 +6, 결속 신뢰 소폭 하락",
            mode: "tradeoff",
            discountedByAspectId: "asp_devout_heart",
            outcomeText: "재가 된 양피지 위로 황제의 축복을 읊조렸다. 의심의 씨앗을 잘라 냈으나 마음 한구석에 서늘한 잔향이 남았다.",
            delta: { faith: 10, standing: 6, bondTrustDelta: -6, nextBeatIndex: 1 },
            discountedText: "흔들림 없는 신앙심으로 사소한 이단 흔적을 단칼에 정리하자, 순회하던 수사 교관이 묵묵히 고개를 끄덕였다.",
            discountedDelta: { faith: 14, standing: 10, aptitudePoints: { authority: 6 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_schola_gamble_memorize",
            label: "발각되기 전에 주석의 암호와 전술 비판을 머릿속에 통째로 외워 둔다",
            costSummary: "극한 판정 지략, 성공 시 지략 크게 단련과 입지 +10, 실패 시 신앙 하락과 징계",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 54,
            outcomeText: "단 한 줄의 흔적도 남기지 않고 낡은 책장을 덮었다. 그날 외운 날카로운 논리는 훗날 거짓 증언을 꿰뚫는 눈이 되었다.",
            delta: { standing: 10, aptitudePoints: { cunning: 14 }, nextBeatIndex: 1 },
            failText: "잉크 자국을 훔쳐보다 감독 수사의 눈에 띄어 손바닥을 회초리로 맞고 사흘간 단식실에 갇혔다.",
            failDelta: { body: -8, faith: -6, standing: -6, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "훈련 교관의 연대 심문",
        text: "다음 날 아침, 필사실 분실 기록을 확인한 교관이 생도 전원을 정렬시켰다. {bond:이/가} 긴장해 손가락을 미세하게 떠는 모습이 교관의 시선에 포착되었다.",
        choices: [
          {
            id: "s1b_schola_gamble_deflect",
            label: "교리 문답을 인용해 논점을 기록 보관 실수로 돌려 {bond:을/를} 감싼다",
            costSummary: "극한 판정 권위, 성공 시 권위 단련과 결속 신뢰 상승, 실패 시 입지 하락과 체벌",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 52,
            outcomeText: "차분하고 단호한 어조로 교리 조항을 읊자 교관이 의심을 거두었다. {bond:은/는} 점호가 끝난 뒤 깊이 고개를 숙였다.",
            delta: { standing: 12, bondTrustDelta: 16, aptitudePoints: { authority: 12 }, nextBeatIndex: "end" },
            failText: "말끝이 흔들린 틈을 교관이 놓치지 않았다. 연대 책임으로 둘 다 연병장을 열 바퀴나 기어야 했다.",
            failDelta: { body: -10, standing: -8, bondTrustDelta: 8, nextBeatIndex: "end" }
          },
          {
            id: "s1b_schola_stand_silent",
            label: "규율대로 침묵을 지키며 교관의 처분을 담담히 받아들인다",
            costSummary: "입지 +8, 신앙 +6, 결속 신뢰 소폭 하락",
            mode: "tradeoff",
            outcomeText: "개인의 감정을 드러내지 않는 태도는 스콜라가 원하는 모범 답안이었다. 다만 {bond:와의/과의} 대화는 한동안 짧아졌다.",
            delta: { standing: 8, faith: 6, bondTrustDelta: -6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },

  // ===== 하층민·시민 5선 =====
  {
    id: "ch_s1b_menial_guild_strike",
    title: "제9주물공장 연장 노역과 길드 승진",
    archetypes: ["menial_citizen"],
    minAge: 18,
    maxAge: 36,
    preferredBondRelations: ["comrade", "family"],
    source: "Warhammer Crime: Bloodlines & Imperium Maledictum: Manufactorum",
    beats: [
      {
        beatIndex: 0,
        title: "멈춰 선 용광로 벨트",
        text: "십일조 납기를 맞추겠다며 공장 길드가 무급 20시간 교대를 선포했다. {bond:을/를} 비롯한 주물반 동료들이 공구를 내려놓고 농성에 들어간 순간, 길드 서기장이 너를 따로 불러 조장 승진을 조건으로 작업 재개를 요구한다.",
        choices: [
          {
            id: "s1b_strike_take_offer",
            label: "길드의 제안을 받아들여 조장 완장을 차고 공정을 다시 돌린다",
            costSummary: "입지 +18, 권위 단련, 결속 신뢰 크게 하락",
            mode: "tradeoff",
            outcomeText: "깨끗한 배급실 출입증과 조장 완장을 얻었으나, 작업대 너머로 쏟아지는 {bond:와/과} 동료들의 눈빛은 쇳물보다 뜨거웠다.",
            delta: { standing: 18, aptitudePoints: { authority: 10 }, bondTrustDelta: -18, nextBeatIndex: 1 }
          },
          {
            id: "s1b_strike_stand_line",
            label: "완장을 거절하고 {bond:와/과} 함께 용광로 앞에 버텨 선다",
            costSummary: "육신 -8, 입지 -10, 결속 신뢰 크게 상승",
            mode: "tradeoff",
            discountedByAspectId: "asp_iron_nerves",
            outcomeText: "사설 경비대의 곤봉 세례 속에서 팔뚝이 시퍼렇게 멍들었지만, 누구도 너를 배신자라 부르지 않았다.",
            delta: { body: -8, standing: -10, bondTrustDelta: 20, nextBeatIndex: 1 },
            discountedText: "강철 같은 담력으로 경비대의 위협 앞에서도 눈 하나 깜짝하지 않자, 동료들의 사기가 단단히 결집했다.",
            discountedDelta: { body: -4, standing: -4, bondTrustDelta: 22, aptitudePoints: { authority: 8 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_strike_gamble_mediate",
            label: "불량률 급증 수치를 들이밀며 길드와 작업반 사이의 타협안을 밀어붙인다",
            costSummary: "극한 판정 권위, 성공 시 입지 +14와 결속 신뢰 상승, 실패 시 양쪽 모두에게 배척",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 54,
            outcomeText: "과로로 인한 주조 불량이 십일조 미달로 이어진다는 계산에 서기장이 한발 물러섰다. 교대 시간 단축과 함께 너의 평판이 크게 올랐다.",
            delta: { standing: 14, bondTrustDelta: 12, aptitudePoints: { authority: 12 }, nextBeatIndex: 1 },
            failText: "서기장은 주제넘은 참견이라며 임금을 삭감했고, 동료들도 네가 길드 편을 들었다며 등을 돌렸다.",
            failDelta: { standing: -10, bondTrustDelta: -10, body: -4, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "심야의 사설 경비대 색출",
        text: "파업 사흘째 밤, 길드가 고용한 무장 경비대가 주동자 명단을 들고 기숙사 구역에 들이닥쳤다. {bond}의 이름이 명단 맨 위에 올라 있다는 소문이 돌았다.",
        choices: [
          {
            id: "s1b_strike_gamble_forge_shift",
            label: "출근 기록부 도장을 몰래 바꿔 {bond:을/를} 야간 정비반 명단으로 빼돌린다",
            costSummary: "극한 판정 지략, 성공 시 결속 신뢰 크게 상승과 지략 단련, 실패 시 입지 큰 하락과 구금",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 56,
            outcomeText: "서기실 잉크가 마르기 전에 장부를 감쪽같이 고쳐 놓았다. 경비대는 빈손으로 돌아갔고, {bond:은/는} 너의 손을 굳게 잡았다.",
            delta: { standing: 8, bondTrustDelta: 18, aptitudePoints: { cunning: 12 }, nextBeatIndex: "end" },
            failText: "위조 흔적이 들통나 사흘 동안 차가운 구금실에 갇혀 매질을 당한 뒤에야 풀려났다.",
            failDelta: { body: -12, standing: -14, bondTrustDelta: 8, nextBeatIndex: "end" }
          },
          {
            id: "s1b_strike_pay_bribe",
            label: "모아 둔 비상 배급표를 경비대 반장에게 찔러 주고 사건을 덮는다",
            costSummary: "입지 -8, 결속 신뢰 +12, 육신 유지",
            mode: "tradeoff",
            outcomeText: "몇 달 치 여유분이 한순간에 날아갔지만, 명단에서 {bond}의 이름은 말끔히 지워졌다.",
            delta: { standing: -8, bondTrustDelta: 12, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_menial_seditious_ledger",
    title: "하층 구역 반란 문서와 지하 인쇄소",
    archetypes: ["menial_citizen"],
    minAge: 22,
    maxAge: 44,
    preferredBondRelations: ["comrade"],
    source: "Dark Heresy 2e: Underhive Sedition & Codex: Adeptus Arbites",
    beats: [
      {
        beatIndex: 0,
        title: "암호화된 배급 장부",
        text: "폐쇄된 정수 펌프장 지하에서 반란 선동 전단과 함께 귀족 가문의 십일조 횡령 장부가 발견되었다. 함께 현장을 본 {bond:은/는} 이 장부만 쥐면 구역 전체의 판을 뒤집을 수 있다며 숨을 죽인다.",
        choices: [
          {
            id: "s1b_sedition_copy_ledger",
            label: "선동 전단은 버리고 횡령 회계 장부 핵심 쪽만 정밀하게 베껴 둔다",
            costSummary: "입지 +10, 지략 단련, 신앙 -4",
            mode: "tradeoff",
            discountedByAspectId: "asp_sharp_eye",
            outcomeText: "위험한 구호는 손대지 않고 돈의 흐름만 챙겼다. 이제 이 종이 한 장이 칼날이 될지 방패가 될지는 다음 수에 달렸다.",
            delta: { standing: 10, faith: -4, aptitudePoints: { cunning: 10 }, nextBeatIndex: 1 },
            discountedText: "예리한 눈썰미로 귀족 대리인의 가짜 인장까지 판독해 내어 완벽한 증거 사본을 확보했다.",
            discountedDelta: { standing: 14, aptitudePoints: { cunning: 14 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_sedition_gamble_seize_press",
            label: "인쇄소 납활자와 원본 장부를 통째로 빼내 안전한 은신처로 옮긴다",
            costSummary: "극한 판정 지략, 성공 시 입지 +18과 지략 단련, 실패 시 부상과 오염 의심",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 55,
            outcomeText: "순찰 교대 틈을 노려 무거운 문서 상자를 완벽히 숨겨 두었다. 하층 구역의 숨은 실세들이 너의 이름을 조용히 기억하기 시작했다.",
            delta: { standing: 18, aptitudePoints: { cunning: 12 }, bondTrustDelta: 10, nextBeatIndex: 1 },
            failText: "운반 도중 낡은 철제 계단이 무너지며 허리를 크게 다쳤고, 흩어진 전단 몇 장이 골목에 남고 말았다.",
            failDelta: { body: -14, standing: -8, faith: -6, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "아르비테스 봉쇄 직전의 선택",
        text: "새벽 안개 속으로 아뎁투스 아르비테스 장갑차가 골목 양쪽을 틀어막았다. 문서를 넘기면 귀족의 보복이 두렵고, 태워 버리면 모든 증거가 사라진다.",
        choices: [
          {
            id: "s1b_sedition_burn_evidence",
            label: "화덕에 모든 문서를 태워 없애고 {bond:와/과} 함께 평범한 시민으로 돌아간다",
            costSummary: "입지 -6, 신앙 +6, 결속 신뢰 +10",
            mode: "tradeoff",
            outcomeText: "잿더미가 환기구로 흩어지며 목숨줄을 건졌다. 세상은 바뀌지 않았지만 적어도 오늘 밤 피를 흘리지는 않았다.",
            delta: { standing: -6, faith: 6, bondTrustDelta: 10, nextBeatIndex: "end" }
          },
          {
            id: "s1b_sedition_gamble_arbites",
            label: "아르비테스 중위에게 직접 접근해 반란 문서와 귀족 횡령 증거를 맞교환한다",
            costSummary: "극한 판정 권위, 성공 시 입지 +22와 권위 단련, 실패 시 취조 부상과 입지 하락",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 52,
            outcomeText: "제국법의 엄정함을 앞세운 당당한 진술에 중위가 장부를 압수했다. 너는 합법 제보자 신분으로 구역 내 입지를 단숨에 끌어올렸다.",
            delta: { standing: 22, faith: 4, aptitudePoints: { authority: 14 }, nextBeatIndex: "end" },
            failText: "중위는 하층민의 변명을 믿지 않았다. 혹독한 예비 심문을 견딘 끝에 간신히 풀려났지만 몸과 평판이 크게 상했다.",
            failDelta: { body: -14, standing: -12, bondTrustDelta: -8, nextBeatIndex: "end" }
          },
          {
            id: "s1b_sedition_trial_ascension",
            label: "반란 문서의 이중 암호를 해독해 이단심문소 비밀 연락선에 넘긴다",
            costSummary: "입지 +26, 신앙 +6, 지략과 권위 단련, 결속 신뢰 +10",
            mode: "tradeoff",
            requiredTrialId: "trial_hive_ascension",
            outcomeText: "하층 첨탑의 생리를 꿰뚫는 통찰로 문서 배후의 진짜 반역망을 짚어 냈다. 어둠 속에서 나타난 심문소 대리인은 너의 몫으로 막대한 보상과 함께 비밀 연락표를 남겼다.",
            delta: {
              standing: 26,
              faith: 6,
              aptitudePoints: { cunning: 12, authority: 10 },
              bondTrustDelta: 10,
              nextBeatIndex: "end"
            }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_menial_warp_contraband",
    title: "성물함 속의 속삭이는 은화",
    archetypes: ["menial_citizen"],
    minAge: 26,
    maxAge: 52,
    preferredBondRelations: ["comrade", "family"],
    source: "Dark Heresy: The Radical's Handbook & Warhammer Crime: Flesh and Steel",
    beats: [
      {
        beatIndex: 0,
        title: "미등록 화물의 서늘한 맥박",
        text: "야간 하역장에서 깨진 성물함 사이로 기묘한 팔각 문양이 새겨진 은화 주머니가 굴러떨어졌다. 손끝이 닿자 머릿속에서 달콤한 속삭임이 울리고, 곁의 {bond:은/는} 겁에 질려 뒷걸음질 친다.",
        choices: [
          {
            id: "s1b_warp_report_clergy",
            label: "은화에 손대지 말고 즉시 아뎁투스 미니스토룸 사제에게 정화를 요청한다",
            costSummary: "신앙 +14, 입지 +6, 오염 차단",
            mode: "tradeoff",
            discountedByAspectId: "asp_devout_heart",
            outcomeText: "향로 연기와 기도문이 창고를 채우며 끔찍한 속삭임이 멎었다. 손에 쥔 돈은 없지만 영혼은 온전하다.",
            delta: { faith: 14, standing: 6, nextBeatIndex: 1 },
            discountedText: "견고한 신앙으로 유혹을 단번에 떨쳐 내자, 순회 사제가 구역 모범 신도 증서를 내려 주었다.",
            discountedDelta: { faith: 18, standing: 12, bondTrustDelta: 6, nextBeatIndex: 1 }
          },
          {
            id: "s1b_warp_pocket_coins",
            label: "속삭임을 애써 외면하고 은화 몇 닢을 챙겨 암시장 전당포에 넘긴다",
            costSummary: "입지 +20, 워프 오염 +14, 신앙 -10",
            mode: "tradeoff",
            outcomeText: "평생 만져 보지 못할 배급권과 약품을 손에 넣었으나, 그날 밤부터 귓가에서 멎지 않는 쇳소리가 따라붙기 시작했다.",
            delta: { standing: 20, corruption: 14, faith: -10, aptitudePoints: { cunning: 8 }, nextBeatIndex: 1 }
          },
          {
            id: "s1b_warp_gamble_dump_furnace",
            label: "누구도 모르게 은화 주머니를 통째로 고열 용광로에 던져 태워 버린다",
            costSummary: "극한 판정 지략, 성공 시 신앙 +10과 지략 단련, 실패 시 워프 오염 +12와 화상",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 50,
            outcomeText: "쇠집게로 주머니를 들어 올려 용광로 한가운데에 밀어 넣었다. 푸른 불꽃이 한 번 치솟은 뒤 기분 나쁜 한기가 완전히 사라졌다.",
            delta: { faith: 10, standing: 8, aptitudePoints: { cunning: 10 }, bondTrustDelta: 10, nextBeatIndex: 1 },
            failText: "용광로 앞에서 불꽃이 역류하며 손등을 데었고, 타오르는 은화가 내뿜은 기이한 연기가 폐 깊숙이 스며들었다.",
            failDelta: { body: -10, corruption: 12, faith: -6, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "화물 주인의 방문",
        text: "보름 뒤, 잿빛 외투를 걸친 정체불명의 밀수꾼 둘이 하역장 뒷골목에서 너와 {bond:을/를} 가로막았다. 사라진 성물함의 행방을 내놓으라며 단검을 꺼내 든다.",
        choices: [
          {
            id: "s1b_warp_gamble_fight_off",
            label: "쇠파이프를 휘둘러 선수를 치고 {bond:이/가} 도망칠 틈을 연다",
            costSummary: "극한 판정 무력, 성공 시 무력 단련과 결속 신뢰 크게 상승, 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 54,
            outcomeText: "좁은 골목의 지형을 이용해 밀수꾼 하나를 쓰러뜨리고 순찰대 호루라기를 울려 나머지를 쫓아냈다.",
            delta: { standing: 12, bondTrustDelta: 18, aptitudePoints: { might: 12 }, nextBeatIndex: "end" },
            failText: "칼날에 옆구리를 베여 피를 쏟으며 쓰러졌으나, {bond:이/가} 부른 경비대 발소리에 밀수꾼들이 물러났다.",
            failDelta: { body: -18, standing: -4, bondTrustDelta: 10, nextBeatIndex: "end" }
          },
          {
            id: "s1b_warp_tip_arbites",
            label: "밀수꾼의 시선을 끄는 척하며 미리 심어 둔 구역 경비대 신호등을 터뜨린다",
            costSummary: "입지 +10, 신앙 +4, 육신 -6",
            mode: "tradeoff",
            outcomeText: "도망치는 과정에서 어깨를 부딪혀 멍이 들었지만, 섬광탄이 터지자 밀수꾼들은 어둠 속으로 흩어졌다.",
            delta: { standing: 10, faith: 4, body: -6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_menial_ward_tax_agent",
    title: "아드미니스트라툼 임시 구역 대리인",
    archetypes: ["menial_citizen"],
    minAge: 36,
    maxAge: 58,
    preferredBondRelations: ["family", "comrade"],
    source: "Imperium Maledictum: Adeptus Administratum & Dark Heresy: Hive Tithes",
    beats: [
      {
        beatIndex: 0,
        title: "흉년 구역의 십일조 독촉장",
        text: "오랜 근속과 성실한 장부 관리 덕분에 아드미니스트라툼 하급 서기가 너를 구역 임시 세금 대리인으로 임명했다. 그러나 정화수 요금 폭등으로 굶주린 이웃들과 {bond}의 작업반까지 체납 명단에 올라 있다.",
        choices: [
          {
            id: "s1b_tax_collect_strict",
            label: "제국 십일조는 예외가 없다며 규정대로 전액 징수를 집행한다",
            costSummary: "입지 +20, 권위 단련, 결속 신뢰 크게 하락",
            mode: "tradeoff",
            discountedByAptitude: { key: "authority", minRank: 1 },
            outcomeText: "눈물과 원성 속에서 할당량을 채워 상부에 보고했다. 구역 대리인 자리는 굳건해졌으나 문앞을 지나는 이웃들의 인사가 끊겼다.",
            delta: { standing: 20, aptitudePoints: { authority: 10 }, bondTrustDelta: -18, nextBeatIndex: 1 },
            discountedText: "이미 쌓아 둔 권위로 잡음 없이 징수 절차를 마무리하며 구역 내 가장 유능한 실무자로 인정받았다.",
            discountedDelta: { standing: 24, aptitudePoints: { authority: 12 }, bondTrustDelta: -10, nextBeatIndex: 1 }
          },
          {
            id: "s1b_tax_gamble_audit_trick",
            label: "장부 항목을 재분류해 빈민 구역 체납분을 폐기 설비 손실로 상계 처리한다",
            costSummary: "극한 판정 권위, 성공 시 결속 신뢰 상승과 입지 +12, 실패 시 감사 적발과 입지 큰 하락",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 58,
            outcomeText: "복잡한 관료 양식의 빈틈을 파고든 보고서가 상부 결재를 통과했다. {bond:와/과} 이웃들은 한겨울을 넘길 숨통을 틔웠다.",
            delta: { standing: 12, bondTrustDelta: 18, aptitudePoints: { cunning: 10, authority: 8 }, nextBeatIndex: 1 },
            failText: "감사 서기가 숫자 불일치를 잡아내며 대리인 직위를 박탈하고 벌금을 매겼다.",
            failDelta: { standing: -16, body: -6, bondTrustDelta: 10, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "구역 상인회의 뒷거래 제안",
        text: "징수 마감을 하루 앞두고 구역 곡물 상인회가 찾아와, 자기네 창고 세금을 깎아 주면 너와 {bond}의 노후를 보장할 배급 연금을 떼어 주겠다고 은밀히 속삭인다.",
        choices: [
          {
            id: "s1b_tax_reject_bribe",
            label: "뇌물 봉투를 밀어내고 상인회 창고부터 정밀 실사에 들어간다",
            costSummary: "신앙 +10, 입지 +14, 육신 -6",
            mode: "tradeoff",
            discountedByAspectId: "asp_legacy_heir",
            outcomeText: "밤새 창고 재고를 뒤져 숨겨 둔 곡물을 찾아냈다. 상인회의 원한을 샀지만 구역민들 사이에 너의 청렴함이 퍼졌다.",
            delta: { faith: 10, standing: 14, body: -6, bondTrustDelta: 10, nextBeatIndex: "end" },
            discountedText: "선대의 명예와 원칙을 지켜 낸 단호한 실사에 상부 서기까지 신뢰를 보내며 정식 구역 관리인으로 추대했다.",
            discountedDelta: { faith: 12, standing: 20, bondTrustDelta: 12, aptitudePoints: { authority: 10 }, nextBeatIndex: "end" }
          },
          {
            id: "s1b_tax_accept_pension",
            label: "노후를 생각해 눈감아 주고 상인회가 건넨 비상 배급 연금을 챙긴다",
            costSummary: "입지 +18, 육신 +6, 신앙 -10",
            mode: "tradeoff",
            outcomeText: "따뜻한 약재와 흰 빵이 식탁에 올랐으나, 빈민 구역의 배급 줄을 지나칠 때마다 고개를 들기 어려웠다.",
            delta: { standing: 18, body: 6, faith: -10, bondTrustDelta: -8, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_menial_elder_ration_line",
    title: "노후한 식수 펌프와 마지막 후계",
    archetypes: ["menial_citizen"],
    minAge: 52,
    maxAge: 78,
    preferredBondRelations: ["family", "comrade"],
    source: "Warhammer Crime: Grim Repast & Imperium Maledictum: Hive Elders",
    beats: [
      {
        beatIndex: 0,
        title: "구역 배급선의 마지막 수문장",
        text: "수십 년을 지켜 온 하층 구역의 공용 식수 펌프가 멈추려 한다. 상층 길드가 펌프 관할권을 통째로 사들이려 압박하는 가운데, 늙은 너의 뒤를 이을 후계자와 배급 장부의 운명을 결정해야 한다.",
        choices: [
          {
            id: "s1b_elder_hand_to_bond",
            label: "구역 장부와 펌프 열쇠를 {bond}에게 물려주고 마지막 정비법을 전수한다",
            costSummary: "육신 -8, 결속 신뢰 크게 상승, 신앙 +8",
            mode: "tradeoff",
            discountedByAspectId: "asp_hive_grit",
            outcomeText: "떨리는 손으로 밸브 압력 맞추는 법을 일러 주며 평생의 짐을 내려놓았다. {bond:은/는} 너의 이름을 구역의 기둥으로 기억할 것이다.",
            delta: { body: -8, bondTrustDelta: 22, faith: 8, standing: 6, nextBeatIndex: "end" },
            discountedText: "평생을 버틴 하층 첨탑의 깡다구와 요령을 빠짐없이 전수해, 큰 무리 없이 다음 세대에 배급선을 넘겨주었다.",
            discountedDelta: { body: -4, bondTrustDelta: 24, faith: 10, standing: 12, nextBeatIndex: "end" }
          },
          {
            id: "s1b_elder_sell_to_guild",
            label: "상층 길드에 관할권을 넘기는 대신 구역민 3년 치 식수 보장과 요양처를 받아 낸다",
            costSummary: "육신 +8, 입지 +14, 결속 신뢰 하락",
            mode: "tradeoff",
            outcomeText: "자존심은 꺾였으나 당장 목마른 아이들과 너의 쇠약한 몸을 지킬 현실적인 방패를 챙겼다.",
            delta: { body: 8, standing: 14, bondTrustDelta: -10, nextBeatIndex: "end" }
          },
          {
            id: "s1b_elder_gamble_rally_ward",
            label: "평생 쌓은 구역 인망을 모아 주민 자치 조합을 결성하고 길드의 인수를 막아 세운다",
            costSummary: "극한 판정 권위, 성공 시 입지 +20과 결속 신뢰 크게 상승, 실패 시 과로로 육신 큰 하락",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 60,
            outcomeText: "백발의 목소리에 구역 장인과 주민 수백 명이 한마음으로 펌프장 앞을 지켰다. 상층 길드는 결국 협상안을 접고 물러났다.",
            delta: { standing: 20, bondTrustDelta: 20, faith: 8, aptitudePoints: { authority: 12 }, nextBeatIndex: "end" },
            failText: "밤새 길드 대표와 맞서다 숨이 턱 끝까지 차올라 쓰러졌고, 깨어났을 때는 이미 펌프장 열쇠가 길드 손에 넘어가 있었다.",
            failDelta: { body: -16, standing: -8, bondTrustDelta: 6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  }
];
