import type { ChapterScenario } from "../../types";

export const V4_CHAPTERS_MILITARUM_SCHOLA: ChapterScenario[] = [
  // ===== 아스트라 밀리타룸 · 방위군 5선 =====
  {
    id: "ch_s1b_guard_ork_ambush",
    title: "폐허 수로의 야간 정찰과 오크 놉 매복",
    archetypes: ["astra_militarum"],
    minAge: 16,
    maxAge: 42,
    preferredBondRelations: ["comrade", "vat_kin"],
    source: "Codex: Astra Militarum, Ork Ambush Patrols",
    beats: [
      {
        beatIndex: 0,
        title: "녹슨 배수로의 숨소리",
        text: "비가 쏟아지는 밤, 폐허가 된 공업 구역 배수로를 정찰하던 중 앞쪽 콘크리트 아치 너머에서 거친 쇳소리와 헐떡이는 숨결이 들려왔다. 조준경에 잡힌 것은 철판을 덧댄 오크 놉과 야만적인 습격대였다. 바로 옆의 {bond:이/가} 라스건 안전장치를 풀며 손짓으로 신호를 기다린다.",
        choices: [
          {
            id: "guard_ork_spot_ambush",
            label: "발포를 멈추고 놈들의 이동 경로와 화력 배치를 끝까지 관측한다",
            costSummary: "육신 -6, 지략 상승, 입지 +10",
            mode: "tradeoff",
            discountedByAspectId: "asp_sharp_eye",
            outcomeText: "빗물 속에 몸을 숨긴 채 오크 놉의 이동 축선과 중화기 위치를 모두 지도에 표시해 본대 보고를 준비했다.",
            delta: { body: -6, standing: 10, aptitudePoints: { cunning: 10 }, nextBeatIndex: 1 },
            discountedText: "예리한 시선으로 어둠 속 오크 놉의 지휘 표식과 탄약 수레까지 한눈에 파악해 완벽한 정찰 보고를 작성했다.",
            discountedDelta: { body: -2, standing: 16, aptitudePoints: { cunning: 14 }, nextBeatIndex: 1 }
          },
          {
            id: "guard_ork_gamble_snipe",
            label: "기습 수류탄과 집중 사격으로 오크 놉의 머리를 먼저 날린다",
            costSummary: "극한 판정 무력, 성공 시 입지 +20 및 무력 상승, 실패 시 중상과 퇴각",
            mode: "gamble",
            aptitude: "might",
            baseChance: 55,
            outcomeText: "수류탄이 턱밑에서 터지자 거대한 오크 놉이 비틀거렸고, {bond:와/과} 쏘아 댄 집중 사격이 지휘 개체를 쓰러뜨렸다.",
            delta: { standing: 20, aptitudePoints: { might: 12 }, bondTrustDelta: 10, nextBeatIndex: 1 },
            failText: "오크 놉이 강철 턱받이로 파편을 받아 내며 굉음과 함께 돌진했고, 빗발치는 총탄을 맞으며 간신히 수로 뒤로 물러섰다.",
            failDelta: { body: -18, standing: -4, aptitudePoints: { might: 4 }, nextBeatIndex: 1 }
          },
          {
            id: "guard_ork_signal_retreat",
            label: "{bond:와/과} 함께 즉시 연기탄을 터뜨리고 본대 전초선으로 철수한다",
            costSummary: "육신 -4, 결속 신뢰 상승, 입지 -4",
            mode: "tradeoff",
            outcomeText: "연막 너머로 오크들의 포효가 울려 퍼졌지만, 분대원 전원이 큰 상처 없이 경계선 안쪽으로 복귀했다.",
            delta: { body: -4, standing: -4, bondTrustDelta: 12, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "새벽 전초선의 역습",
        text: "정찰 직후 피 냄새를 맡은 오크 무리가 아군 전초선의 철조망을 뚫고 밀려들었다. 부서진 모래주머니 너머로 초록빛 그림자들이 쇄도한다.",
        choices: [
          {
            id: "guard_ork_gamble_counter",
            label: "착검을 명하고 {bond:와/과} 측면 참호로 뛰어들어 오크 선봉을 끊는다",
            costSummary: "극한 판정 무력, 성공 시 공훈선 +22 및 승급 기회, 실패 시 영구 상흔 위험",
            mode: "gamble",
            aptitude: "might",
            baseChance: 54,
            outcomeText: "총검과 야전삽이 번득이는 근접전 끝에 오크 선봉을 무너뜨리며 전초선 사수의 일등 공신이 되었다.",
            delta: { standing: 22, promoteRank: true, aptitudePoints: { might: 12 }, bondTrustDelta: 10, nextBeatIndex: "end" },
            failText: "오크 톱날 도끼가 어깨 방탄판을 갈라 냈으나, 끝내 물러서지 않고 버틴 사이 아군 중기관총이 측면을 정리했다.",
            failDelta: {
              body: -20,
              standing: 6,
              addAspect: {
                id: "scar_s1b_ork_choppa",
                label: "영구 상흔: 톱날 도끼 흉터",
                kind: "scar",
                effectSummary: "어깨에 남은 깊은 칼자국, 근접 교전 경험 각인",
                permanent: true
              },
              nextBeatIndex: "end"
            }
          },
          {
            id: "guard_ork_hold_barricade",
            label: "철조망 안쪽 화망을 유지하며 탄약 보급과 사격 통제에 집중한다",
            costSummary: "육신 -8, 입지 +12, 신앙 +4",
            mode: "tradeoff",
            discountedByAspectId: "asp_iron_nerves",
            outcomeText: "요란한 함성 속에서도 사격 간격을 일정하게 유지해 동이 틀 무렵 오크 무리를 쫓아냈다.",
            delta: { body: -8, standing: 12, faith: 4, nextBeatIndex: "end" },
            discountedText: "흔들리지 않는 강철 담력으로 신병들의 조준을 잡아 주며 최소 피해로 전초선을 지켜 냈다.",
            discountedDelta: { body: -3, standing: 16, faith: 6, aptitudePoints: { authority: 6 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_guard_munitorum_clash",
    title: "데파르트멘토 무니토룸의 봉인된 포탄 창고",
    archetypes: ["astra_militarum"],
    minAge: 19,
    maxAge: 50,
    preferredBondRelations: ["comrade", "vat_kin"],
    source: "Only War: Hammer of the Emperor, Munitorum Logistics",
    beats: [
      {
        beatIndex: 0,
        title: "서류 번호와 전선의 거리",
        text: "전방 진지의 라스건 전지와 박격포탄이 바닥을 드러냈는데도, 후방 보급 기지의 무니토룸 행정관은 연대 식별 코드 오기를 이유로 불출을 거부했다. 탄약 상자를 나르러 함께 온 {bond:은/는} 분노로 주먹을 쥔다.",
        choices: [
          {
            id: "guard_muni_gamble_audit",
            label: "행정 장부의 운송 영수증 모순을 짚어 내며 즉각 불출을 압박한다",
            costSummary: "극한 판정 지략, 성공 시 입지 +18 및 탄약 확보, 실패 시 행정 징계",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 58,
            outcomeText: "행정관이 감추려던 오배송 기록을 정확히 짚어 내자, 그는 식은땀을 흘리며 포탄 창고 봉인을 스스로 풀었다.",
            delta: { standing: 18, body: 4, aptitudePoints: { cunning: 12 }, bondTrustDelta: 12, nextBeatIndex: 1 },
            failText: "교묘한 관료적 규정에 말려들어 상급 보급단에 불복종 경고가 접수되었고, 예비 구형 탄약만 겨우 타 냈다.",
            failDelta: { standing: -10, body: -4, aptitudePoints: { cunning: 4 }, nextBeatIndex: 1 }
          },
          {
            id: "guard_muni_requisition_force",
            label: "연대 지휘관의 긴급 전선 징발령을 내밀며 책임을 내가 떠안는다",
            costSummary: "입지 -8, 권위 상승, 결속 신뢰 크게 상승",
            mode: "tradeoff",
            discountedByAptitude: { key: "authority", minRank: 2 },
            outcomeText: "감사 문책이 뒤따를 서약서에 서명하고서야 트럭 두 대 분량의 포탄을 전선으로 실어 보냈다.",
            delta: { standing: -8, aptitudePoints: { authority: 10 }, bondTrustDelta: 16, nextBeatIndex: 1 },
            discountedText: "단호한 지휘 권위로 행정관을 압도해 별도 징계 없이 정식 긴급 불출 승인을 받아 냈다.",
            discountedDelta: { standing: 8, aptitudePoints: { authority: 12 }, bondTrustDelta: 16, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "포병 지원 좌표의 공백",
        text: "그날 밤 적의 기갑 선봉이 언덕을 넘어왔다. 후방 포병대와의 무전이 혼선되어 지원 사격이 멈춘 가운데, 남은 화력으로 전선을 버텨야 한다.",
        choices: [
          {
            id: "guard_muni_gamble_flare",
            label: "포화 속 능선으로 기어 올라가 수동 신호탄과 무전 중계기를 다시 세운다",
            costSummary: "극한 판정 지략, 성공 시 공훈선 +22 및 포병 화력 복구, 실패 시 파편 중상",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 56,
            outcomeText: "붉은 신호탄이 밤하늘을 가르자 바실리스크 자주포대의 일제 포격이 적 기갑 선봉을 정확히 덮쳤다.",
            delta: { standing: 22, aptitudePoints: { cunning: 10 }, bondTrustDelta: 10, nextBeatIndex: "end" },
            failText: "중계기를 세우는 순간 근접 포탄이 터져 고막과 다리를 다쳤지만, 마지막 무전 좌표가 닿아 전선은 지켜졌다.",
            failDelta: { body: -18, standing: 8, nextBeatIndex: "end" }
          },
          {
            id: "guard_muni_ration_fire",
            label: "남은 대전차 미사일을 아껴 선두 전차 한 대의 궤도만 정밀 타격한다",
            costSummary: "육신 -8, 입지 +12, 무력 단련",
            mode: "tradeoff",
            outcomeText: "좁은 협곡 입구에서 선두 전차를 주저앉혀 적 후속 차량의 진격을 새벽까지 묶어 두었다.",
            delta: { body: -8, standing: 12, aptitudePoints: { might: 8 }, nextBeatIndex: "end" }
          },
          {
            id: "guard_muni_protect_convoy",
            label: "{bond:와/과} 함께 보급 트럭의 탄약 상자를 참호 깊숙이 옮기며 예비선을 지킨다",
            costSummary: "육신 -6, 결속 신뢰 상승, 신앙 +6",
            mode: "tradeoff",
            outcomeText: "화려한 전공은 없었으나 전선 탄약고 유폭을 막아 내며 중대의 다음 날을 지켜 냈다.",
            delta: { body: -6, bondTrustDelta: 14, faith: 6, standing: 4, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_guard_tanith_scouts",
    title: "독안개 숲의 관측소와 그림자 사수",
    archetypes: ["astra_militarum"],
    minAge: 18,
    maxAge: 48,
    preferredBondRelations: ["comrade", "vat_kin"],
    source: "Dan Abnett: Gaunt's Ghosts, Tanith First and Only",
    beats: [
      {
        beatIndex: 0,
        title: "시계 제로의 수풀",
        text: "독안개가 낮게 깔린 침엽수림 너머에서 적의 포병 관측소가 아군 이동로를 족족 때리고 있다. 발소리 하나에도 목숨이 갈리는 숲길에서 {bond:이/가} 나침반을 들여다보며 앞장설 방향을 묻는다.",
        choices: [
          {
            id: "guard_tanith_trial_relic",
            label: "전승된 타니스 정찰대의 은신 수첩과 카멜레온 기법으로 적 관측소 배후를 완전히 찌른다",
            costSummary: "부상 최소화, 입지 +24, 지략 크게 상승",
            mode: "tradeoff",
            requiredTrialId: "trial_tanith_ghost",
            outcomeText: "유령 연대의 바람결 읽기 기법대로 안개 틈새를 미끄러져 들어가 소리 없이 적 관측소 무전병을 제압했다.",
            delta: { body: -2, standing: 24, aptitudePoints: { cunning: 14 }, bondTrustDelta: 14, nextBeatIndex: 1 }
          },
          {
            id: "guard_tanith_flank_stealth",
            label: "계곡 습지를 따라 우회하며 {bond:와/과} 관측소 외곽 경계병부터 조용히 제거한다",
            costSummary: "육신 -8, 입지 +14, 지략 상승",
            mode: "tradeoff",
            discountedByAspectId: "asp_tanith_cloak",
            outcomeText: "진흙이 장화 속까지 스며들었지만 경보를 울리기 전에 외곽 초소를 정리하고 관측소 지척까지 접근했다.",
            delta: { body: -8, standing: 14, aptitudePoints: { cunning: 10 }, nextBeatIndex: 1 },
            discountedText: "타니스 카멜레온 망토가 숲빛에 녹아들면서 상처 하나 없이 관측소 외곽을 무력화했다.",
            discountedDelta: { body: -2, standing: 18, aptitudePoints: { cunning: 12 }, nextBeatIndex: 1 }
          },
          {
            id: "guard_tanith_direct_raid",
            label: "지체할 시간이 없다며 수류탄을 투척하고 정면으로 관측소를 덮친다",
            costSummary: "육신 -12, 입지 +12, 무력 상승",
            mode: "tradeoff",
            outcomeText: "짧고 격렬한 총격전 끝에 관측 장비를 부수었지만, 총성이 숲 전체의 적 저격수들을 깨웠다.",
            delta: { body: -12, standing: 12, aptitudePoints: { might: 10 }, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "안개 너머의 저격수",
        text: "귀환 길목의 쓰러진 고목 지대에서 붉은 광선이 스쳐 지나갔다. 적 정예 저격수가 퇴로를 틀어막고 {bond:을/를} 겨누고 있다.",
        choices: [
          {
            id: "guard_tanith_gamble_counter_snipe",
            label: "총구 섬광이 번쩍이는 찰나를 노려 역저격으로 적 사수를 끊는다",
            costSummary: "극한 판정 지략, 성공 시 공훈선 +22 및 결속 신뢰 상승, 실패 시 관통상",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 58,
            outcomeText: "안개 너머 미세한 반사광을 포착해 단 한 발로 적 저격수의 조준경을 꿰뚫었다.",
            delta: { standing: 22, aptitudePoints: { cunning: 12 }, bondTrustDelta: 14, nextBeatIndex: "end" },
            failText: "탄환이 어깨를 스치며 깊은 상처를 남겼으나, 그 틈에 {bond:이/가} 연막을 터뜨려 함께 퇴로를 뚫었다.",
            failDelta: { body: -16, standing: 4, bondTrustDelta: 10, nextBeatIndex: "end" }
          },
          {
            id: "guard_tanith_decoy_retreat",
            label: "철모를 나뭇가지에 걸어 시선을 끈 뒤 낮은 포복으로 숲을 빠져나간다",
            costSummary: "육신 -6, 입지 +8, 결속 신뢰 +8",
            mode: "tradeoff",
            outcomeText: "오래된 정찰병의 요령으로 적의 탄환을 허공에 낭비시키고 무사히 아군 전선으로 돌아왔다.",
            delta: { body: -6, standing: 8, bondTrustDelta: 8, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_guard_krieg_relic_line",
    title: "제88공성 참호의 함몰과 지하 갱도",
    archetypes: ["astra_militarum"],
    minAge: 20,
    maxAge: 52,
    preferredBondRelations: ["comrade", "vat_kin"],
    source: "Imperial Armour: The Siege of Vraks, Death Korps of Krieg",
    beats: [
      {
        beatIndex: 0,
        title: "무너진 2번 방어선",
        text: "열흘 밤낮으로 이어진 중포격 끝에 제2방어선 목책이 진흙 구덩이로 주저앉았다. 독가스가 짙게 깔린 구덩이 너머로 적 보병이 밀려오고, {bond:이/가} 예비 삽과 방독면 필터를 쥔 채 네 명령을 기다린다.",
        choices: [
          {
            id: "guard_krieg_trial_relic",
            label: "크리그 88연대 참호 유품의 공성 축성도를 펼쳐 단시간에 교차 화망을 재건한다",
            costSummary: "입지 +24, 신앙 +8, 피해 대폭 경감",
            mode: "tradeoff",
            requiredTrialId: "trial_krieg_survivor",
            outcomeText: "선배 공성 연대가 피로 남긴 배수선과 사각 보강 도면 그대로 참호를 되살려 적의 파상 공세를 갈아 버렸다.",
            delta: { body: -4, standing: 24, faith: 8, aptitudePoints: { authority: 10 }, nextBeatIndex: 1 }
          },
          {
            id: "guard_krieg_dig_in",
            label: "포연 속에서도 삽을 멈추지 않고 {bond:와/과} 맨손으로 사격호부터 파낸다",
            costSummary: "육신 -12, 입지 +14, 신앙 +6",
            mode: "tradeoff",
            discountedByAspectId: "asp_vita_womb",
            outcomeText: "손톱이 들리고 폐가 찢어질 듯 아팠지만, 무너진 흙더미를 다시 쌓아 올려 방어선의 구멍을 막았다.",
            delta: { body: -12, standing: 14, faith: 6, aptitudePoints: { might: 8 }, nextBeatIndex: 1 },
            discountedText: "비타-움의 냉혹한 소모전 훈련이 몸에 배어 있어 독기 속에서도 흐트러짐 없이 참호를 복구했다.",
            discountedDelta: { body: -5, standing: 18, faith: 8, aptitudePoints: { might: 10 }, nextBeatIndex: 1 }
          },
          {
            id: "guard_krieg_gamble_plug",
            label: "중화기 삼각대를 직접 메고 돌파구 정면으로 뛰어나가 적 선두를 틀어막는다",
            costSummary: "극한 판정 무력, 성공 시 입지 +20 및 무력 상승, 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 52,
            outcomeText: "진흙탕 한가운데에 중화기를 박아 넣고 쏘아 댄 화망이 적 돌격대의 허리를 두 동강 냈다.",
            delta: { standing: 20, aptitudePoints: { might: 12 }, faith: 6, nextBeatIndex: 1 },
            failText: "포탄 폭풍에 휩쓸려 참호 바닥으로 굴러떨어졌지만, 끝내 총열을 놓지 않아 아군 지원이 닿을 시간을 벌었다.",
            failDelta: { body: -20, standing: 6, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "발밑의 곡괭이 소리",
        text: "지상의 공세가 잦아들자 발밑 흙벽 너머에서 둔탁한 곡괭이 소리가 울렸다. 적 공병대가 참호 아래로 폭파 갱도를 파고 들어오고 있다.",
        choices: [
          {
            id: "guard_krieg_gamble_tunnel",
            label: "랜턴을 끄고 역갱도로 기어들어가 적 공병대의 폭약 상자를 탈취한다",
            costSummary: "극한 판정 무력, 성공 시 공훈선 +24 및 결속 신뢰 상승, 실패 시 매몰 부상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 55,
            outcomeText: "칠흑 같은 어둠 속에서 야전삽과 단검으로 적 공병대를 제압하고 역폭파로 갱도 입구를 완전히 봉쇄했다.",
            delta: { standing: 24, aptitudePoints: { might: 12 }, bondTrustDelta: 12, nextBeatIndex: "end" },
            failText: "폭약이 미리 터지며 갱도 천장이 일부 무너져 내렸으나, {bond:이/가} 흙더미를 파헤쳐 너를 끌어 올렸다.",
            failDelta: { body: -18, standing: 4, bondTrustDelta: 14, nextBeatIndex: "end" }
          },
          {
            id: "guard_krieg_flood_tunnel",
            label: "지상 배수로를 터뜨려 오염된 빗물을 적 갱도로 흘려보내 매몰시킨다",
            costSummary: "입지 +12, 지략 상승, 육신 -6",
            mode: "tradeoff",
            outcomeText: "참호 발목까지 물이 차올랐지만, 적 공병대의 곡괭이 소리는 흙탕물 소리와 함께 영영 멎었다.",
            delta: { standing: 12, aptitudePoints: { cunning: 10 }, body: -6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_guard_veteran_staff",
    title: "백전노장의 낡은 계급장과 신병 분대",
    archetypes: ["astra_militarum"],
    minAge: 38,
    maxAge: 60,
    preferredBondRelations: ["comrade", "vat_kin"],
    source: "Codex: Astra Militarum, Veteran Squads and Regimental Staff",
    beats: [
      {
        beatIndex: 0,
        title: "무거워진 군화와 참모부 호출",
        text: "수십 년의 전선을 버텨 온 관절이 비가 올 때마다 쑤신다. 연대 사령부는 네 경험을 높이 사 후방 작전 참모 보직을 제안했지만, 전선에는 아직 앳된 신병들과 오래된 전우 {bond:이/가} 남아 있다.",
        choices: [
          {
            id: "guard_vet_take_staff",
            label: "연대 작전 참모로 부임해 병력 소모를 줄이는 작전도를 직접 짠다",
            costSummary: "육신 +6, 입지 +16, 권위 상승, 결속 신뢰 소폭 하락",
            mode: "tradeoff",
            outcomeText: "진흙 참호를 벗어나 지도 책상 앞에 섰고, 전선의 현실을 모르는 탁상공론을 뜯어고치기 시작했다.",
            delta: { body: 6, standing: 16, aptitudePoints: { authority: 12 }, bondTrustDelta: -6, nextBeatIndex: 1 }
          },
          {
            id: "guard_vet_stay_front",
            label: "참모 보직을 고사하고 베테랑 분대장으로 남아 신병들과 {bond:을/를} 지킨다",
            costSummary: "육신 -10, 결속 신뢰 크게 상승, 신앙 +6",
            mode: "tradeoff",
            discountedByAspectId: "asp_iron_nerves",
            outcomeText: "낡은 라스건을 고쳐 쥐며 전선에 남았다. 신병들은 네 굳은살 박인 손만 보고도 떨림을 멈췄다.",
            delta: { body: -10, bondTrustDelta: 18, faith: 6, standing: 8, nextBeatIndex: 1 },
            discountedText: "강철 같은 노병의 침착함으로 신병 훈련과 진지 수비를 매끄럽게 이끌며 연대의 귀감이 되었다.",
            discountedDelta: { body: -4, bondTrustDelta: 20, faith: 8, standing: 14, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "포위된 신병 중대의 운명",
        text: "적의 우회 기동으로 신병 중대 하나가 계곡에 고립되었다. 사령부는 구출 작전의 손실이 크다며 포기를 검토한다.",
        choices: [
          {
            id: "guard_vet_gamble_rescue",
            label: "지형지물을 꿰뚫는 노병의 감각으로 야간 우회로를 뚫어 신병들을 빼낸다",
            costSummary: "극한 판정 권위, 성공 시 공훈선 +22 및 승급 기회, 실패 시 노쇠 악화",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 56,
            outcomeText: "짧은 구령과 빈틈없는 연막 엄호로 고립된 중대의 태반을 살려 내며 연대 전체의 존경을 받았다.",
            delta: { standing: 22, promoteRank: true, aptitudePoints: { authority: 12 }, bondTrustDelta: 14, nextBeatIndex: "end" },
            failText: "포위망을 뚫는 과정에서 오래된 부상이 도져 쓰러졌으나, 네가 열어 둔 틈으로 신병 절반이 생환했다.",
            failDelta: { body: -20, standing: 6, bondTrustDelta: 10, nextBeatIndex: "end" }
          },
          {
            id: "guard_vet_artillery_cover",
            label: "무리한 구출 대신 포병 연막과 엄호 사격으로 자력 탈출로만 열어 준다",
            costSummary: "입지 +12, 지략 상승, 신앙 -4",
            mode: "tradeoff",
            outcomeText: "전원을 구하지는 못했지만 연대 주력을 보존했다. 살아 돌아온 신병들의 침묵이 오래 가슴에 남았다.",
            delta: { standing: 12, aptitudePoints: { cunning: 10 }, faith: -4, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },

  // ===== 스콜라 · 커미사르 · 템페스투스 6선 =====
  {
    id: "ch_s1b_schola_broken_regiment",
    title: "무너진 연대의 군법과 자비의 저울",
    archetypes: ["schola_commissariat"],
    minAge: 19,
    maxAge: 50,
    preferredBondRelations: ["cohort", "comrade"],
    source: "Codex: Astra Militarum, Officio Prefectus",
    beats: [
      {
        beatIndex: 0,
        title: "숙영지의 탄원서와 탈영 명부",
        text: "세 차례 연속 패전으로 병력의 절반을 잃은 연대에 파견되었다. 장교단은 본보기 처형을 요구하는 탈영자 명부를 올렸고, 곁의 {bond:은/는} 배급조차 끊긴 병사들의 참상을 조용히 보고한다.",
        choices: [
          {
            id: "schola_broken_strict_code",
            label: "오피시오 프레펙투스 군법대로 주동자를 즉결 처분해 기강을 바로 세운다",
            costSummary: "입지 +18, 권위 크게 상승, 결속 신뢰 하락",
            mode: "tradeoff",
            outcomeText: "연병장에 울린 총성 뒤로 불평이 사라졌지만, 병사들의 눈빛에서 온기도 함께 식어 갔다.",
            delta: { standing: 18, aptitudePoints: { authority: 14 }, bondTrustDelta: -12, nextBeatIndex: 1 }
          },
          {
            id: "schola_broken_mercy_ration",
            label: "처형을 보류하고 장교단 예비 식량을 풀어 병사들에게 먼저 먹인다",
            costSummary: "입지 -8, 신앙 +10, 결속 신뢰 크게 상승",
            mode: "tradeoff",
            discountedByAspectId: "asp_devout_heart",
            outcomeText: "상부의 눈총을 샀지만, 뜨거운 수프를 받아 든 병사들이 다시 황제의 이름을 부르며 총을 닦기 시작했다.",
            delta: { standing: -8, faith: 10, bondTrustDelta: 18, aptitudePoints: { authority: 6 }, nextBeatIndex: 1 },
            discountedText: "흔들림 없는 신앙과 자비의 설교가 연병장을 울리며 장교단마저 반박하지 못하게 만들었다.",
            discountedDelta: { standing: 6, faith: 14, bondTrustDelta: 18, aptitudePoints: { authority: 10 }, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "새벽 반격전의 선두",
        text: "드디어 반격 명령이 떨어졌다. 안개 너머 적 기관총 진지를 향해 돌격해야 하지만, 참호 속 병사들의 무릎이 떨리고 있다.",
        choices: [
          {
            id: "schola_broken_gamble_speech",
            label: "참호 난간 위로 올라가 황제의 이름으로 연설하며 연대의 사기를 단번에 뒤집는다",
            costSummary: "극한 판정 권위, 성공 시 공훈선 +24 및 승급 기회, 실패 시 저격 부상",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 58,
            outcomeText: "네 목소리가 포성을 뚫고 울려 퍼지자 주저앉아 있던 병사들이 일제히 함성을 지르며 돌격했다.",
            delta: { standing: 24, promoteRank: true, faith: 8, aptitudePoints: { authority: 12 }, nextBeatIndex: "end" },
            failText: "연설 도중 적 탄환이 왼팔을 꿰뚫었으나, 피를 흘리며 검을 높이 든 모습에 병사들이 끝내 뒤따랐다.",
            failDelta: { body: -18, standing: 10, faith: 6, nextBeatIndex: "end" }
          },
          {
            id: "schola_broken_gamble_lead",
            label: "말 대신 체인소드를 뽑아 들고 가장 먼저 철조망을 넘어 선두에 선다",
            costSummary: "극한 판정 무력, 성공 시 입지 +20 및 결속 신뢰 상승, 실패 시 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 54,
            outcomeText: "선두에서 적 참호에 뛰어든 기세에 눌려 적군이 무너졌고, 연대는 명예를 되찾았다.",
            delta: { standing: 20, aptitudePoints: { might: 12 }, bondTrustDelta: 14, nextBeatIndex: "end" },
            failText: "적 총검에 옆구리를 베였지만 {bond:와/과} 선두 분대가 즉각 뒤를 덮어 진지를 점령했다.",
            failDelta: { body: -20, standing: 8, bondTrustDelta: 10, nextBeatIndex: "end" }
          },
          {
            id: "schola_broken_rearguard",
            label: "후열에서 냉정히 진형을 통제하며 이탈자 없이 단계적 전진을 지휘한다",
            costSummary: "입지 +12, 권위 상승, 육신 -4",
            mode: "tradeoff",
            outcomeText: "화려한 돌격은 아니었으나 단 한 분대의 붕괴도 없이 목표 능선을 확보했다.",
            delta: { standing: 12, aptitudePoints: { authority: 8 }, body: -4, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_schola_noble_colonel",
    title: "귀족 연대장의 연회와 빈 탄약고",
    archetypes: ["schola_commissariat"],
    minAge: 22,
    maxAge: 54,
    preferredBondRelations: ["cohort", "comrade"],
    source: "Sandy Mitchell: Ciaphas Cain, Imperial Regimental Politics",
    beats: [
      {
        beatIndex: 0,
        title: "은잔 뒤에 감춰진 장부",
        text: "전방 중대가 동상에 시달리는 동안, 행성 총독 가문 출신 연대장은 지휘 벙커에서 고가 포도주 연회를 벌이고 있었다. {bond:이/가} 몰래 확보한 보급 명세서에는 연대장의 횡령 흔적이 선명하다.",
        choices: [
          {
            id: "schola_noble_gamble_expose",
            label: "연회장 한복판에서 횡령 명세서를 낭독해 귀족 장교단을 공개 압박한다",
            costSummary: "극한 판정 권위, 성공 시 입지 +20 및 신앙 +8, 실패 시 정치적 보복",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 55,
            outcomeText: "가문 배후를 믿고 뻐기던 연대장이 증거 앞에서 말문을 잃었고, 휘하 장교들이 즉각 네 지휘권에 복종했다.",
            delta: { standing: 20, faith: 8, aptitudePoints: { authority: 12 }, bondTrustDelta: 12, nextBeatIndex: 1 },
            failText: "귀족 장교단이 증거 조작이라며 역공을 펼쳤고, 총독부 인맥이 동원되어 감찰 권한이 크게 위축되었다.",
            failDelta: { standing: -14, aptitudePoints: { cunning: 6 }, nextBeatIndex: 1 }
          },
          {
            id: "schola_noble_quiet_leverage",
            label: "공개 망신 대신 독대 자리에서 장부를 내밀어 보급 환원과 전선 복귀를 강제한다",
            costSummary: "입지 +14, 지략 상승, 신앙 -6",
            mode: "tradeoff",
            discountedByAptitude: { key: "cunning", minRank: 2 },
            outcomeText: "연대장은 체면을 건진 대가로 횡령한 보급품을 전방에 즉각 되돌려 놓았다. 씁쓸하지만 피 없는 해결이었다.",
            delta: { standing: 14, faith: -6, aptitudePoints: { cunning: 10 }, nextBeatIndex: 1 },
            discountedText: "치밀한 협상 끝에 보급 환원은 물론 연대 작전 통제권까지 조용히 넘겨받았다.",
            discountedDelta: { standing: 20, faith: -2, aptitudePoints: { cunning: 14 }, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "총독 가문의 밀사",
        text: "감찰 보고가 상부로 올라가기 전날 밤, 총독 가문의 밀사가 찾아와 보고서를 덮어 주면 사단 참모 추천장을 써 주겠다고 속삭인다.",
        choices: [
          {
            id: "schola_noble_refuse_bribe",
            label: "밀사를 즉각 체포하고 오피시오 프레펙투스 본부에 정식 기소장을 발송한다",
            costSummary: "신앙 +12, 권위 상승, 입지 -4",
            mode: "tradeoff",
            outcomeText: "귀족 가문과 원수가 되었지만, 네 청렴함은 사단 전역에 알려져 누구도 쉽게 매수를 시도하지 못하게 되었다.",
            delta: { faith: 12, standing: -4, aptitudePoints: { authority: 12 }, bondTrustDelta: 10, nextBeatIndex: "end" }
          },
          {
            id: "schola_noble_accept_compromise",
            label: "연대장의 명예 퇴역을 조건으로 기소를 무마하고 사단 내 영향력을 확보한다",
            costSummary: "입지 +18, 지략 상승, 신앙 -8",
            mode: "tradeoff",
            outcomeText: "부패한 지휘관은 전선에서 치웠고 네 입지도 단단해졌지만, 스콜라의 맹세에 작은 금이 갔다.",
            delta: { standing: 18, aptitudePoints: { cunning: 10 }, faith: -8, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_schola_orbital_drop",
    title: "궤도 엘리베이터 강습과 템페스투스 기동대",
    archetypes: ["schola_commissariat"],
    minAge: 20,
    maxAge: 48,
    preferredBondRelations: ["cohort", "comrade"],
    source: "Codex: Militarum Tempestus, Orbital Insertion Operations",
    beats: [
      {
        beatIndex: 0,
        title: "대기권 돌입의 화염",
        text: "반란군이 장악한 궤도 엘리베이터 중앙 플랫폼을 탈환하기 위해 템페스투스 사이온 강습대와 함께 발키리에 올랐다. 창밖으로 대공 레이저가 번쩍이고, {bond:이/가} 중력 낙하산 안전고리를 점검하며 눈을 맞춘다.",
        choices: [
          {
            id: "schola_drop_gamble_breach",
            label: "강하 고도를 극한까지 낮춰 방어막 사각지대로 정면 강행 돌입한다",
            costSummary: "극한 판정 무력, 성공 시 입지 +22 및 무력 상승, 실패 시 착륙 충돌 부상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 56,
            outcomeText: "대공포가 선회하기도 전에 플랫폼 유리 천장을 깨고 내려앉아 반란군 초병들을 단숨에 제압했다.",
            delta: { standing: 22, aptitudePoints: { might: 12 }, bondTrustDelta: 10, nextBeatIndex: 1 },
            failText: "돌풍과 파편에 기체가 흔들리며 난간에 강하게 부딪혔지만, 피를 닦고 일어나 교두보를 확보했다.",
            failDelta: { body: -18, standing: 6, nextBeatIndex: 1 }
          },
          {
            id: "schola_drop_outer_cable",
            label: "외벽 정비 승강로에 은밀 착륙해 감시망을 끊으며 내부로 침투한다",
            costSummary: "육신 -6, 입지 +12, 지략 상승",
            mode: "tradeoff",
            outcomeText: "차디찬 강풍을 견디며 정비 덕트를 타고 들어가 경보 없이 중앙 플랫폼 하층을 장악했다.",
            delta: { body: -6, standing: 12, aptitudePoints: { cunning: 10 }, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "자폭 시퀀스와 제어실",
        text: "중앙 제어실에 진입하자 반란군 지휘관이 엘리베이터 케이블 자폭 스위치를 붙잡고 버틴다. 단 몇십 초 안에 제어 콘솔을 끊지 못하면 수십만 톤의 강철 탑이 하부 하이브로 추락한다.",
        choices: [
          {
            id: "schola_drop_gamble_override",
            label: "연막 속으로 미끄러져 들어가 지휘관의 손을 쏘아 떨어뜨리고 자폭 코드를 차단한다",
            costSummary: "극한 판정 지략, 성공 시 공훈선 +24 및 승급 기회, 실패 시 폭발 충격 부상",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 58,
            outcomeText: "단 한 발의 정밀 사격과 신속한 코드 입력으로 궤도 엘리베이터를 온전히 지켜 냈다.",
            delta: { standing: 24, promoteRank: true, aptitudePoints: { cunning: 12 }, nextBeatIndex: "end" },
            failText: "보조 폭약 하나가 터지며 제어실이 불길에 휩싸였으나, 주 케이블이 끊어지기 직전 수동 차단 레버를 내렸다.",
            failDelta: { body: -16, standing: 10, nextBeatIndex: "end" }
          },
          {
            id: "schola_drop_shield_bond",
            label: "{bond:이/가} 콘솔을 해체하는 동안 방패 진형으로 제어실 입구를 몸으로 막아 선다",
            costSummary: "육신 -12, 입지 +14, 결속 신뢰 크게 상승",
            mode: "tradeoff",
            outcomeText: "탄환이 갑옷에 빗발쳤지만 한 발짝도 물러서지 않았고, 결국 자폭 카운트가 3초를 남기고 멈췄다.",
            delta: { body: -12, standing: 14, bondTrustDelta: 18, faith: 6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_schola_cadian_directive",
    title: "세 갈래로 찢긴 요새 방어선",
    archetypes: ["schola_commissariat"],
    minAge: 24,
    maxAge: 56,
    preferredBondRelations: ["cohort", "comrade"],
    source: "Codex: Astra Militarum, Cadian Kasr Defence Doctrine",
    beats: [
      {
        beatIndex: 0,
        title: "상충하는 사령부 명령",
        text: "성곽 외벽이 세 곳이나 무너졌다. 행성 사령부는 후방 철수를 지시했지만, 성전 지휘부는 내성 사수를 엄명한다. 무전기가 지지직거리는 가운데 {bond:이/가} 어느 명령을 따를지 네 결단을 기다린다.",
        choices: [
          {
            id: "schola_cadia_trial_directive",
            label: "카디아 카스르 지휘부 기밀 명령 규약을 발동해 철수 부대와 사수 부대를 교차 기동시킨다",
            costSummary: "입지 +26, 권위 크게 상승, 피해 최소화",
            mode: "tradeoff",
            requiredTrialId: "trial_commissar_line",
            outcomeText: "카스르 요새 방어 교리의 정수를 그대로 구현해 적의 돌파구를 함정 구역으로 바꿔 놓았다.",
            delta: { body: -3, standing: 26, aptitudePoints: { authority: 14 }, bondTrustDelta: 14, nextBeatIndex: 1 }
          },
          {
            id: "schola_cadia_hold_inner",
            label: "성전 지휘부의 사수 명령을 택해 내성 성문 앞에서 최후의 방어선을 친다",
            costSummary: "육신 -12, 입지 +16, 신앙 +8",
            mode: "tradeoff",
            discountedByAspectId: "asp_cadia_discipline",
            outcomeText: "퇴로를 스스로 끊은 배수진 앞에서 병사들이 필사적으로 버텨 내며 첫날 밤을 넘겼다.",
            delta: { body: -12, standing: 16, faith: 8, aptitudePoints: { authority: 10 }, nextBeatIndex: 1 },
            discountedText: "카스르 강철 기강이 몸에 배어 있어 흔들림 없는 화망 배치로 내성 성문을 굳건히 지켜 냈다.",
            discountedDelta: { body: -5, standing: 20, faith: 10, aptitudePoints: { authority: 12 }, nextBeatIndex: 1 }
          },
          {
            id: "schola_cadia_ordered_pullback",
            label: "병력 보존을 우선해 {bond:와/과} 후위 엄호를 맡으며 단계적 철수를 지휘한다",
            costSummary: "입지 -6, 결속 신뢰 +16, 지략 상승",
            mode: "tradeoff",
            outcomeText: "성전 지휘부의 질책이 뒤따랐으나, 살아남은 병력이 훗날 반격의 밑천이 되었다.",
            delta: { standing: -6, bondTrustDelta: 16, aptitudePoints: { cunning: 10 }, body: -6, nextBeatIndex: 1 }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "내성 광장의 역습",
        text: "적의 공성 탑이 내성 성벽에 닿았다. 지금 공성 탑의 하부 지지대를 끊지 못하면 요새 전체가 함락된다.",
        choices: [
          {
            id: "schola_cadia_gamble_sally",
            label: "예비 돌격대를 직접 이끌고 성문을 열어 공성 탑 하부에 멜타 폭약을 설치한다",
            costSummary: "극한 판정 무력, 성공 시 공훈선 +24 및 신앙 +8, 실패 시 화상 중상",
            mode: "gamble",
            aptitude: "might",
            baseChance: 55,
            outcomeText: "눈부신 섬광과 함께 거대한 공성 탑이 기울어 무너지며 적의 총공세가 꺾였다.",
            delta: { standing: 24, faith: 8, aptitudePoints: { might: 12 }, nextBeatIndex: "end" },
            failText: "멜타 열풍에 얼굴과 팔을 데였으나, 폭약이 공성 탑 바퀴를 녹여 내며 함락은 막아 냈다.",
            failDelta: { body: -20, standing: 8, faith: 4, nextBeatIndex: "end" }
          },
          {
            id: "schola_cadia_concentrate_fire",
            label: "성벽 위 중화기 탄약을 모두 모아 탑 상부 도개교만 집중 타격한다",
            costSummary: "육신 -6, 입지 +14, 권위 상승",
            mode: "tradeoff",
            outcomeText: "성벽 일부가 무너졌지만 도개교가 끊어지면서 적 보병의 진입로를 새벽까지 막아 냈다.",
            delta: { body: -6, standing: 14, aptitudePoints: { authority: 8 }, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_schola_inquisition_purge",
    title: "오염된 생존 중대와 이단심문소의 봉인",
    archetypes: ["schola_commissariat"],
    minAge: 24,
    maxAge: 55,
    preferredBondRelations: ["cohort", "comrade"],
    source: "Dan Abnett: Eisenhorn, Ordo Malleus Containment Protocols",
    beats: [
      {
        beatIndex: 0,
        title: "검역선 너머의 총구",
        text: "카오스 의식 현장을 돌파하고 살아 돌아온 아군 3중대 병사들이 검역소에 격리되었다. 이단심문소 수행단은 워프 잔류물 전파를 이유로 전원 숙청을 통보했고, 격리선 안쪽에는 {bond:와/과} 함께 싸운 전우들이 서 있다.",
        choices: [
          {
            id: "schola_inq_gamble_quarantine",
            label: "군종 사제와 정밀 검역을 먼저 요구하며 심문관 대리인과 정면 논쟁을 벌인다",
            costSummary: "극한 판정 권위, 성공 시 결속 신뢰 크게 상승 및 생존자 구명, 실패 시 심문소 감시 대상",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 52,
            outcomeText: "오피시오 프레펙투스의 규율 권한과 군종단의 성별 의식을 근거로 설득해 오염 징후가 없는 대다수를 살려 냈다.",
            delta: { standing: 16, faith: 10, bondTrustDelta: 20, aptitudePoints: { authority: 12 }, nextBeatIndex: 1 },
            failText: "심문관 대리인이 너의 월권을 기록에 남겼고, 결국 절반 이상의 병사가 정화 화염 속으로 사라졌다.",
            failDelta: { standing: -14, faith: 4, bondTrustDelta: -8, nextBeatIndex: 1 }
          },
          {
            id: "schola_inq_comply_purge",
            label: "행성 전체의 오염을 막기 위해 침묵 속에 심문소의 봉인 명령에 협조한다",
            costSummary: "입지 +16, 신앙 +6, 결속 신뢰 크게 하락",
            mode: "tradeoff",
            outcomeText: "비극적인 의무였다. 검역소 문이 닫히고 소독 화염이 타오르는 동안 너는 끝내 고개를 돌리지 않았다.",
            delta: { standing: 16, faith: 6, bondTrustDelta: -18, aptitudePoints: { authority: 8 }, nextBeatIndex: 1 }
          },
          {
            id: "schola_inq_join_retinue",
            label: "심문관의 냉혹한 진실을 직시하고 이단심문소 수행원으로의 전출을 수락한다",
            costSummary: "원형 전환: 이단심문소, 입지 +14, 지략 상승, 결속 신뢰 하락",
            mode: "tradeoff",
            outcomeText: "커미사르의 붉은 띠를 내려놓고 장미 인장 아래 그림자 전쟁의 길로 발을 들였다.",
            delta: { shiftArchetype: "inquisition", standing: 14, aptitudePoints: { cunning: 12 }, bondTrustDelta: -12, nextBeatIndex: "end" }
          }
        ]
      },
      {
        beatIndex: 1,
        title: "심문관의 사후 청문",
        text: "작전이 끝난 뒤 이단심문소 감찰관이 너를 단독 호출했다. 네가 검역선에서 본 기이한 문양과 기록을 어떻게 처리할지 떠보고 있다.",
        choices: [
          {
            id: "schola_inq_gamble_seal",
            label: "기억 말소 서약 대신 전술적 대응 가치로 심문관을 설득해 현역 지위를 지킨다",
            costSummary: "극한 판정 지략, 성공 시 입지 +20 및 지략 상승, 실패 시 워프 악몽",
            mode: "gamble",
            aptitude: "cunning",
            baseChance: 58,
            outcomeText: "심문관은 네 냉철한 분석력을 높이 사 불문에 부치고 오히려 비밀 연락망을 열어 주었다.",
            delta: { standing: 20, aptitudePoints: { cunning: 12 }, nextBeatIndex: "end" },
            failText: "간신히 현역은 유지했으나, 강압적인 정신 감찰 후유증으로 밤마다 워프의 잔상이 떠오른다.",
            failDelta: { body: -10, corruption: 8, standing: -4, nextBeatIndex: "end" }
          },
          {
            id: "schola_inq_oath_silence",
            label: "모든 기록을 봉인하고 침묵 서약서에 서명한 뒤 원대 복귀한다",
            costSummary: "신앙 +8, 입지 +8",
            mode: "tradeoff",
            outcomeText: "입을 닫는 대가로 평온을 얻었고, 검역소의 재는 공식 연대기에서 영구히 지워졌다.",
            delta: { faith: 8, standing: 8, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  },
  {
    id: "ch_s1b_schola_lord_mentor",
    title: "노장 커미사르의 마지막 훈육",
    archetypes: ["schola_commissariat"],
    minAge: 42,
    maxAge: 60,
    preferredBondRelations: ["cohort", "comrade"],
    source: "Codex: Astra Militarum, Lord Commissar and Schola Progenium",
    beats: [
      {
        beatIndex: 0,
        title: "붉은 띠를 물려줄 시간",
        text: "반평생을 전선에서 보낸 너에게 갓 스콜라 프로제니움을 졸업한 견습 커미사르 생도가 배속되었다. 생도는 교범만 외우며 병사들에게 지나치게 가혹하게 굴고 있고, 오래된 동료 {bond:은/는} 이제 후방 교관으로 물러날 때가 아니냐고 묻는다.",
        choices: [
          {
            id: "schola_mentor_gamble_field",
            label: "생도를 최전선 참호로 데려가 포화 속에서 진짜 지휘의 무게를 몸소 가르친다",
            costSummary: "극한 판정 권위, 성공 시 입지 +24 및 신앙 +10, 실패 시 노쇠 부상",
            mode: "gamble",
            aptitude: "authority",
            baseChance: 60,
            outcomeText: "생도는 공포를 이겨 내고 처형 대신 솔선수범으로 병사를 이끄는 법을 깨달았다. 네 이름이 후대 생도들의 귀감이 되었다.",
            delta: { standing: 24, faith: 10, aptitudePoints: { authority: 12 }, bondTrustDelta: 12, nextBeatIndex: "end" },
            failText: "포탄 파편을 막아 주다 오래된 상처가 터졌으나, 생도는 피 묻은 네 코트를 붙잡고 평생의 교훈을 새겼다.",
            failDelta: { body: -18, standing: 10, faith: 8, nextBeatIndex: "end" }
          },
          {
            id: "schola_mentor_pass_torch",
            label: "전선 일선을 내려놓고 스콜라 교관으로 전출해 다음 세대를 길러 낸다",
            costSummary: "육신 +8, 입지 +14, 신앙 +8",
            mode: "tradeoff",
            discountedByAspectId: "asp_legacy_heir",
            outcomeText: "피비린내 나는 참호를 떠나 돌바닥 강당으로 돌아왔다. 네가 남긴 교본 주석은 수백 명 생도의 목숨을 살릴 것이다.",
            delta: { body: 8, standing: 14, faith: 8, aptitudePoints: { authority: 8 }, nextBeatIndex: "end" },
            discountedText: "선대의 유산을 이어받은 품격으로 스콜라 최고 훈육관의 신망을 얻으며 존경 속에 말년을 열었다.",
            discountedDelta: { body: 10, standing: 20, faith: 12, aptitudePoints: { authority: 12 }, nextBeatIndex: "end" }
          },
          {
            id: "schola_mentor_stay_line",
            label: "생도의 훈육을 마친 뒤에도 {bond:와/과} 함께 마지막까지 현역 전선에 남는다",
            costSummary: "육신 -10, 결속 신뢰 크게 상승, 입지 +12",
            mode: "tradeoff",
            outcomeText: "교관의 안락한 의자를 거절하고 낡은 볼트 피스톨을 다시 찼다. 커미사르의 자리는 끝까지 병사들 곁이다.",
            delta: { body: -10, bondTrustDelta: 18, standing: 12, faith: 6, nextBeatIndex: "end" }
          }
        ]
      }
    ]
  }
];
