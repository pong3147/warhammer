# 1 / QUADRILLION : IMPERIALIS VITA — v3.0 리부트 마스터 계획서

> **[v4.0 리부트로 전환됨]:** 본 계획서는 Phase 1 · Phase 1.5 · Phase 2까지 완료된 시점에서 전략 전환되었다. Phase 2.5 및 Phase 3의 목표와 v3.0 구조 감사 결과는 신규 활성 계획서인 [`docs/PLAN_V4_REBOOT.md`](./PLAN_V4_REBOOT.md)로 통합 이관되었다.
>
> 본 문서는 48년 실전 플레이 로그 분석(`유리엘 스털링`), 《80억 분의 1》 실사 조사(1배속 최속 30분+ 호흡), 7인 에이전트 9턴 집중 토론 최종 합의안을 정본으로 삼은 v3.0 리부트 다단계 실행 계획서다.
> 불변 기술·접근성·고증·QA 규칙은 [`AGENTS.md`](../AGENTS.md), 현행 아키텍처와 완료 로드맵 인덱스는 [`PROJECT_GUIDE.md`](../PROJECT_GUIDE.md)를 참조한다.

---

## 1. 7인 토론 최종 합의 핵심 원칙

1. **기존 자산 100% 보존 + 비파괴 어댑터:** 기존 71개 사건 파일(873건)·29대 역사 연표·1,107개 연대기·21세력 92직군·48종 개념 사전·5대 코덱스를 유지하고, 엔진 경계에 `src/engine/eventAdapter.js`를 추가해 `auto` / `major` / `quarantine` 3등급으로 분류·정규화한다.
2. **WCAG 2.2.1 접근성 불변선:** 센스리더 낭독 도중 타임아웃되는 시간제한 타이머 자동 결정은 영구 금지한다. `radiogroup`/`radio`/`tablist` 등 가상커서를 이탈시키는 복합 위젯 대신 일반 `<button aria-pressed>`를 사용한다.
3. **30분+ 호흡과 황금 리듬:** 행동 방침(`신중` · `균형` · `과감`)과 연간 삶의 초점이 안전한 일상 자동 연대기에 즉시 반영되며, 성인기 2~3년당 1회(생애 12~18회)의 핵심 승부처에서만 시간을 멈춘다.
4. **기각 확정 항목:** 타이머 자동 결정, 정사 영구 분기(나비효과), 워프 사운드스케이프(센스리더 음성 간섭), 별도 사후 2막 관전 모드, 가게 경영·상시 미세 조작 슬라이더, 동기 3인 고정 직업 템플릿.
5. **실측 우선 게이트:** Phase 1 완료 및 자동 QA 전량 통과 후, 사용자의 센스리더 1~2생애 직접 실측 통과 전에는 Phase 2에 진입하지 않는다.

---

## 2. 단계별 로드맵

### Phase 1 — Playtest Build 1 `[완료]`
* **센스리더 네이티브 평탄화:** `YearProgressBar.tsx` 50ms `setInterval` 제거, `ActiveEventPanel.tsx` + `formatters.js` `describeUnmetReq` 기반 62개 `불가` 스팸 제거, `<p class="event-text">` 본문 선행(스포트라이트 하단 이동), `GameApp.tsx` 메인 플레이 패널 DOM 선행(CSS Grid 시각 배치 유지), `FocusGrid.tsx` 인라인 평탄화 및 행동 방침 3버튼(`신중`/`균형`/`과감`) 추가, `DossierPanel.tsx` 보유 이력 `<details>` 기본 접힘, `ObituaryModal.tsx` 배경 `inert` + `aria-hidden="true"`·단일 `aria-labelledby`·`#btn-obit-random` 최선두 배치.
* **비파괴 `src/engine/eventAdapter.js`:** 3등급 분류(`362 major / 511 auto / 0 quarantine`, `ev.alignBias` 도덕 딜레마 및 28종 `difficulty: "grimdark"` 사건 전원 `major` 보존), 제국 현실성 가드 5대 규칙(스콜라 생도 외부 전선 격리, 고위 신분 하층 폭행 차단, 교단·제국 직할 행성 총독 사건 차단, 블랭크 사이킥·설교 격리 및 기서약자 `ev_blank_recruit` 차단, 성역·행성 지명 정합성 가드), 성인기 2~3년당 1회(6~8분기) 승부처 쿨다운, 방침·초점 기반 안전 자동 연대기(`<= 215자`), 인플레이션 정규화(실패·대실패 시 긍정 스탯 상승 0, 무대가 확정 버프 상한, 이벤트 출처 수확 체감 강화 + Tier 5+ 전공 최소 +1 보존).
* **고증·서약 불변선:** `statCaps.js` 블랭크 `Fel <= 45` / 오메가 파리아 `Fel <= 35` 하드 캡 및 `silver_tongue` 면역, `narrativeMemory.js` 극단 `dogmatic <-> humane` 상호 길항, `careerRules.js` `CLOSED_VOW_TREES`에 `ecclesiarchy`·`commissariat` 추가 및 T3+ 동급·하위 측면 스카우트 차단(T2 사병의 적격 타 기관 스카우트 초빙 허용), `timeStepper.js` `deployOffer` 1분기 순간이동 복귀(`deployReturn`) 폐지.
* **동일 조직 수직 자동 승급:** `careerRules.js` `tryAutoVerticalPromotion`으로 정규 조직 내 치명 시련·특수 분기(`tempestus_scion`, `commissar`)·최고위 추대 제외 직계 상위 승급을 자동 발령(`[자동 승급]`).
* **1단계 서사·여운 패키지 (`src/engine/cohortLegacy.js`):** `SAVE_VERSION 9 -> 10`, 23행성·92직군 랜덤 동기 3인(`15·30·50세` 궤적), 10년 주기(10~70세 필멸자 벤치마크) 제국 동기 100만 명 생존율·백분위 1줄 기록, 영혼의 전당 직전 생애 1회 교차 사건, 이중 부고(진실의 생애 대 제국 공식 왜곡 기록), 5줄 핵심 성적표.
* **QA 게이트 & 회귀 테스트:** `distGate.mjs` 신규 모듈 격리 감시, `coherenceGate.mjs` 실파병 불변식 갱신, `tests/a11y-core.test.tsx` 부고 첫 버튼 동기화, `tests/v3-phase1.test.tsx` 신설(7테스트).
* **Phase 1 완료 검증 결과 (전 항목 0오류 통과):**
  * `npm run verify`: `qa.mjs` **0오류** (`Gate 1~6` + `Gate 9A~9I`: `9A p95=0.0%<=15%, 3peat=0`, `9E alignViol=0 checked=1280`, `9G ghost=0 mortalNamed p95=3/max=3`, `9H posTrait=55.8% negTrait=53.3% cap50=0.0%[0/80] dutyZeroRoi=0 ellipsis=0`, `300 lives maxRepeat=2 reachedCareers=49/92 eventTitlePreserved=100.0% chronDup=0.0% 1000q=2539.0ms`), `audit-health.mjs` (`seed=3566245533`, 200생애, `0 crashes/softlocks/emptyOutcomes/silentChoices/migrateFailures/bondLeaks/incorruptibleLeaks`, `retireExec=6/6`, `maxLog=217<=260`, `maxSr=408<=580`, `maxAdultQ=12<=18`, `maxCentQ=12<=18`, `hallOK=200/200`, `backupOK=60/60`, `maxSave=1083.1KB<=2048KB`, `nearLimit=0`), `typecheck` 0오류, `Vitest` **11파일 90/90 PASS**, Astro 9페이지 빌드(3.23s), `Gate 8 dist` 격리 **0오류**(`codexOverviewJS=0KB, narrativeLeaks=0, engineLeaks=0`).
  * `npm run blind-log`: **6/6 5대 불변식 통과** (`0/0/0/0/0`, 목표 달성 4/6: `krieg@50`, `ministorum_confessor@47`, `sector_lord@235`, `chapter_master@421`).
  * `qa:deep` 정적·도달성 + 단독 심층 프로브: `Gate 7A/7B`(93노드, 78 `anyPastCareers`, 2,519 specs, `directCareerMatch 92/92 · 92/92`) · `Gate 7D`(119 엣지, 0 데드락) · `Gate 7E`(902항목, 0 누수) 통과. (`qa:deep` 전체 실행은 기존 알려진 10분 러너 타임아웃으로 후반부에서 중단되어 잔여 2개 프로브를 단독 실행) 단독 `Alignment Comparative`(3축×45생애) 전원 통과(`humane 34/45 [164/47/34]`, `dogmatic 43/45 [32/126/15]`, `ruthless 43/45 [40/33/134]`), 단독 `Grimdark`(300생애, `medAge=54, violent=55%, grimdarkEvents=752, reachedCareers=36/92, maxRep=2`) 통과.
  * 100생애 텔레메트리(`seed=42424242` + 블랭크 정치 초점 20생애): 필멸자 평균 수명 `42.9세`, 성인 핵심 승부처 평균 **`13.7회`**(40~60세 구간 **`15.5회`**, `n=31` — 기존 48세 로그 51회에서 목표 범위 12~18회 안착), 일상 자동 연대기 평균 `28.4회`, 판정 실패 긍정 스탯 `0건`, 48세 평균 능력치 `47.4`(단일 상한 100은 초인·전공 특화 표본), 블랭크 최대 교섭 `45`, 1분기 순간이동 잔재 `0건`, 자동 승급 `53회`, 이중 부고 `100/100`, 5줄 성적표 `100/100`.


### Phase 1.5 — Phase 1 감사 · 이월 P2 정비 · `qa:deep` 최적화 `[완료]` (`SAVE_VERSION = 10` 유지)
* **독립 3인 읽기 전용 감사 (`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`):** Phase 1(`ed77e71`) 전반을 재감사해 `P0`/`P1` 결함 전수 해소 및 최종 재감사 **만장일치 `PASS`**(`P0=0, P1=0`) 완료.
  * 핵심 수정: `cohortLegacy.js` 동기 배정 정본 키/태그 교정(`arbites`, `knight_world`, `ecclesiarchy_priest`, `underhive_boss` 제외, `항쟁 사망`, `BLACK_SHIP_EXEMPT_IDS`) · `chapter_master` 공보 순서 교정 · `survivalPct` 단조 감소(`age <= 120`) · 전생 `deathYear` 시공간 역전 차단; `eventAdapter.js` `NO_GOVERNOR_WORLDS` 현행화 · 중대 수치/태그 `major` 승격 · `auto` 특수 효과 일괄 제거 및 `skipBuffs: true` · 역회복 `wounds` 클램프(`careerRules.js`·`careerActions.js` 포함) · 제국 연도 안전 절단(`+45`, `...` 0건); `careerRules.js` `NON_AUTO_BRANCH_CAREERS`·`entryMode === "event"` 자동 승급 차단 · `declinedCareers` 8년 쿨다운 · `isTraitImmune` · `deltaText` · 세력별 승급 어조(`수호자단의 서약`) · `pendingEvent` `finalizePendingEvent` 경유; `stateLifecycle.js` `__proto__` 방어·`careerHistory` 필터링·인플레이스 마이그레이션 계약 복원; `storage.ts` `activeState` 우선 복원·`deceasedBonds` 대칭 저장; `GameApp.tsx` 사망 `#sr-live` 80ms 지연·`auto` 저장·`persistState(): boolean`·크리그 `배양·등록`.
* **[`PROJECT_GUIDE.md`](../PROJECT_GUIDE.md) 6.2 이월 `P2` 전량 정비:** `master_of_astronomicum` 통합 의석(`glossary.js`/`high_lords.js`), `ev_s18_xover_shame_grimnar` 연도 주석/`macragge` 핫월드 연도(`travel.js`), `origins.js` 크리그 비타-움 호환 설명, `FullChronicleView.tsx` 건수 안내, `chronicleText.ts` 구분자/`deceasedBonds`/`officialRecord`, `obituary.js`·`proseSynthesizer.js`·`centenarianOps.js`·`factionDuties.js` 문체 정비, `DossierPanel.tsx` `.dossier-tags-details`/`isImmortalBodyClass`, `ObituaryModal.tsx`·`HallOfSoulsApp.tsx` 대칭 표시, `timeStepper.js` `countTimelineNewNamed`·`insertMontageBeforeNewLogs`·`voidborn` 허용 트리, `coherenceGate.mjs` Gate 9B `leadVariants`/`textVariants` 스캔 확장, `distGate.mjs` `gameFullGraph` 용어집 누출 검사, `tests/v3-phase1.test.tsx` 실제 `GameApp` 전생 핸드오프 검증 + 회귀 테스트 추가.
* **`qa:deep` 실행 시간 최적화:** `reqEvaluator.js` 11버킷 상호 배타 파티션 + `WeakMap` 단형 프레디킷 컴파일러(`compileReq`, `eval` 무사용) + `timeStepper.js` 조기 롤/티어 게이팅(`wantMajor`/`wantAuto`/`needExhaustCheck`). `1000q`가 `2,539.0ms`에서 **`240.3ms~303.6ms`**로 약 8~10배 단축되어 단일 `npm run qa:deep`이 **`1m54.851s`**에 완주됨.
* **Phase 1.5 완료 검증 결과:** `npm run verify` **0오류** (`Gate 1~6 + 9A~9I`: `9B leaks=0`, `9E alignViol=0`, `9H ellipsis=0`, `1000q=303.6ms`, `audit-health.mjs seed=867382807`, `maxAdultQ=13<=18`, `maxCentQ=9<=18`, `nearLimit=0`, `typecheck` 0오류, `Vitest` **11파일 91/91 PASS**, `Astro` 9페이지 `2.78s`, `Gate 8 dist` 0오류), `time npm run qa:deep` **`1m54.851s` · 0오류** (`Gate 7A/7B/7D/7E`, 1,500생애 `1000q=240.3ms`, Alignment 3/3, Grimdark 300생애 `standardLeaks=0`), `npm run blind-log` **6/6 5대 불변식 통과** (`0/0/0/0/0`).

### Phase 2 — 연속성 2대 축 `[완료]` (`SAVE_VERSION 10 -> 11`)
* **축 A — 대가의 제국식 복리 · 4대 도약 사다리 · 소프트캡 & 영구 상흔 (`src/engine/reckoningLadder.js`):**
  * 일반 필멸자 능력치 소프트캡(비전공 `60` · 전공 `70`, Tier 5+ `+6` · 특이점 `+8` · 의체/기본 `bionic` `+2..4` 헤드룸 보존, `event` 출처 Tier 5+ 전공 최소 `+1` 보존)으로 Gate 7D 데드락(`119` 엣지 · `0` 데드락) 없이 만렙 포화를 억제한다.
  * 기존 치유 가능 후천 특성 12종과 분리된 **불가역 영구 상흔 5종**(`PERMANENT_SCAR_EFFECTS`: `scar_phantom_pain`, `scar_trench_lung`, `scar_burn_brand`, `scar_warp_tinnitus`, `scar_blood_feud`)을 신설해 `removeTags`/의체/고행/리주버냇 제거 불가 · `blank`/`omega_pariah`/`sister_of_silence`/불가침 직군의 워프 이명·유혹 면역(`scar_burn_brand` 폴백) · `"영구 상흔"` 로그 배지 · 부고 영구 각인을 제공한다.
  * 내부 4축 복리 압박 `state.reckoning`(`scrutiny` 감시 · `debt` 채무 · `rivals` 정적 · `temptation` 유혹, `0~100`, 연간 복리 가산)을 추적하되 UI는 비활성(`< 25`) 축을 숨기고 활성 축만 `DossierPanel` `#trait-perks-list`에 1줄 요약으로 노출한다(신규 `<h3>`/게이지 0건).
  * 4대 도약 사다리(`ladder_guild`, `ladder_cold_trade`, `ladder_rogue_patron`, `ladder_rosette`)는 성인기 자연 승부처 및 조건 충족 시 자율 선택 결단(수락 시점 10년 쿨다운) 양방향 진입을 제공하고, `migrateState` `ladder_* <-> reckoning.ladders` 양방향 동기화 및 `40(경고) -> 70(위기) -> 95(파국)` 3단계 청산(95+ 파국에도 `nonLethal: true` 무조건 생존 탈출로 · `diff: -20` 극한 반전 · 비면역자 조건부 금기 거래 보장, `survivedCataclysm`/`ruinedCount` 정확 집계)으로 회수한다.
* **축 B — 다년 전역 정박 · 무명 전우 의리 · 장기 인연 (`src/engine/campaignTheater.js`):**
  * `state.activeCampaign` 2~4년(`6~12`분기) 정박 · 4막(상륙/짝 배정 -> 보급난/소모전 -> 포화 속 전우 의리/위기 -> 최후 공세/귀환) 구조(생애 최대 2회·동일 전구 중복 금지·변모/이탈 전직 시 자동 종료). 체류 중 민간 자유 이동·사적 전직·타임라인 파견 제안을 봉쇄하고 자동 수직 승급 및 신분별(드레드노트/초인/기계교/필멸자) 전역 자동 연대기를 동기화한다.
  * 정사 대표 전역 5선(브락스 공성전 `813~830` · 사바트 월드 성전 `755~775` · 제2/3차 아마겟돈 `941~943/998~1000` · 카디아 항전 `984~999` · 인도미투스 성전 `1001~1040`) + 전 시대 범용 성계 전역 2종(변경 참호 소모전 · 하이브 포위전), 5역할(`combat`/`logistics`/`faith`/`tech`/`conscript`) 참여를 지원한다.
  * 전역 진입 시 `state.bonds`/`actors`와 통합된 무명 전우(배틀 브라더 우선 · 크리그 번호 · 성씨 인명)를 연결해 생존 귀환 시 `comrade_blood_oath`/`bond_oath_fulfilled`, 3막 등 전사 시 즉시 `deceasedBonds[bondSlot]`·`bond_fallen_comrade` 영면 이관(재로드 보존)으로 이어진다.
* **추가 콘텐츠 및 회귀 잠금 (`L4`):**
  * 사건 +40건(`reckoning_ladders_v3.js` 22건 `ev_v3_leap_01..22` + `campaigns_comrades_v3.js` 18건 `ev_v3_camp_01..18` -> `EVENTS=913`), 연대기 +35건(`v3_phase2_continuity.js` 22건 `ch_v3_p2_*` + `v3_phase2_grimdark.js` 13건 `ch_v3_gd_*` -> `CHRONICLES=1,142`), `TAG_LABELS` +21종(`251`종).
  * `scripts/qa/regressionGate_v3_p2.mjs`, `tests/v3-phase2.test.tsx`(7테스트 -> 총 12파일 98/98 PASS).
* **Phase 2 완료 검증 및 독립 3인 감사 결과:**
  * `npm run verify`: **0오류 · 용량 경고 0건** (`Gate 1~6 + 9A~9I + v3 Phase 2 Gate` PASS, `SAVE_VERSION=11`, `EVENTS=913`, `CHRONICLES=1,142`, `1000q=255.3ms`, `maxCore=67.4KB, maxEngine=70.2KB, maxEv=81.1KB, maxCh=53.6KB`, `audit-health seed=2542364541` 0오류 `nearLimit=0` `maxAdultQ=11<=18` `maxCentQ=12<=18` `maxSave=977.0KB`, `typecheck` 0오류, `Vitest` **12파일 98/98 PASS**, `Astro` 9페이지 `3.05s`, `Gate 8 dist` 0오류 `glossaryProseInGame=0`).
  * `time npm run qa:deep`: **`2m1.742s` · 0오류** (`Gate 7A/7B/7D/7E`, `1000q=258.1ms`, `reachedCareers=55/92`, Alignment 3/3, Grimdark 300생애 `standardLeaks=0`).
  * `npm run coverage && npm run blind-log`: **6/6 5대 불변식 통과** (`0/0/0/0/0`).
  * 100생애 Phase 2 텔레메트리(Choice 0 자동 수락 봇): `leaps=8, campLives=61, camps=82, oath=23, fallen=46, scars=118, rkWarn=91, rkCris=13, leapEvHits=43, campEvHits=48, p2ChronHits=196, gdChronHits=43`.
  * **독립 3인 읽기 전용 Round 2 재감사 만장일치 `PASS`:** `iv_redteam_reviewer` **`PASS`**(`P0=0, P1=0, P2=3`), `iv_lore_auditor` **`PASS`**(`P0=0, P1=0, P2=2`), `iv_prose_a11y_critic` **`PASS`**(`P0=0, P1=0, P2=3`). (비차단 P2 8건은 `PROJECT_GUIDE.md` 6.2절에 이관 기록)

### Phase 2.5 — 실전 플레이로그 기반 '인생 시뮬레이션' 체감 전환 · 자동 선택 투명화 · 버그 수리 `[예정]` (`SAVE_VERSION 11 -> 12`)
> **착수 배경 (`베로니카 콜드웰` 39세 그림다크 실전 로그 분석):** 성인 25년간 수동 선택 팝업이 27회(유년기 포함 31회, 특히 `998~001.M42` 10분기 중 8회 · `008~011.M42` 9분기 중 6회) 발생해 쿨다운 우회 사건(역사·파견·전역 4막·아크 비트)이 전체 팝업의 70%를 차지했고, 자동 처리 일상 사건 12건은 `choiceSummary` 누락(`상황 -> 결과` 단절)과 한 생애 2회 반복(`서비터 전환 재판`, `120년 뒤 연금`)으로 "선택지 고르기 시뮬" 체감을 남겼다. 아래 A·B·C 3축을 통합해 "팝업 대기 -> 클릭" 중심에서 "방향타를 잡고 살아가는 전기 감상" 중심으로 전환한다.

* **축 A — 자동 선택 투명화 · 팝업 다이어트 · 진행 자율도 3단계 (즉시 체감 개선):**
  * **자동 선택 행동 명시 (`eventAdapter.js`, `RecentChronicleList.tsx`, `FullChronicleView.tsx`, `chronicleText.ts`):** `resolveAutoChronicleEvent`가 방침에 따라 고른 선택지 요약(`choiceSummary`)과 간결한 판정 결과(성공/실패)를 로그에 반드시 기록한다(예: `대응(과감): "탄원서를 제출해 서비터 전환을 막으려 한다" (실패)`). 수동 `선택:`과 구분하되 실시간 기록·전체 기록서·`.txt` 내보내기에서 인과가 끊기지 않게 완결한다.
  * **자동 사건 한 생애 1회 상한 & 전역 중 민간 차단 (`timeStepper.js`, `eventAdapter.js`):** `tier === "auto"` 사건은 한 생애 최대 1회(`maxRepeats = 1`)로 제한해 동일 에피소드 반복을 원천 차단하고, `state.activeCampaign` 체류 중에는 민간 추첨·연금·도시 잡무 자동 사건을 제외한다.
  * **전역 4막 팝업 경량화 & 파견 3연타 해소 (`campaignTheater.js`, `timeStepper.js`):** 전역 1막(상륙·짝 배정)과 2막(보급난·소모전)은 기본 모드에서 시간을 멈추지 않고 **현재 방침·스탯·목표에 따른 자동 연대기(행동 포함)**로 전개하며, 진짜 인생 갈림길인 **3막(전우 생사)**과 **4막(최후 결착·귀환)** 1~2회만 수동 정지한다. 전구 파견 수락 직후 역사 사건 + 전역 1막이 연속 정지하지 않도록 간격을 정렬한다.
  * **통합 브리더 & `진행 자율도` 3단계 설정 (`eventAdapter.js`, `timeStepper.js`, `TimeControlPanel.tsx`, `storage.ts`):** 역사 사건·전역 막·아크 비트 해소 직후에도 비긴급 팝업 연타를 막는 글로벌 브리더(2~3분기)를 적용한다. 일반 `<button aria-pressed>` 방식(WCAG 준수 · `radiogroup` 금지)으로 **`진행 자율도` 3단계**(`감상 중심`: 성인 생애 8~12회 핵심 갈림길만 정지 / `표준`: 12~16회 / `직접 선택 중심`: 기존 빈도)를 제공한다.
* **축 B — '선택지 기다리기'에서 '삶의 방향타 · 자율 서사'로 구조 전환 (근본 보강):**
  * **개인 생애 목표 / 서원(`state.ambition`, Life Ambition):** 성년기(14/18세) 및 주요 전직 시 장기 목표 1개(예: `survive_discharge` 무사 생존·귀환, `rise_command` 지휘관·고위 승진, `clear_debt_wealth` 채무 청산·신분 도약, `imperial_saint` 신앙과 성덕, `forbidden_truth` 금기 탐구·심문소 접근, `battle_glory` 전선 무공)를 설정·전환할 수 있게 한다. `pickAutoChoice` 자동 선택 AI가 방침·초점·성향에 더해 현재 생애 목표를 핵심 가중치로 반영하고, 목표 진척·달성·좌절이 팝업 없이도 묵직한 전환점 연대기와 최종 부고 평결에 반영된다(신규 `<h3>` 없이 기존 패널 평탄 배치).
  * **팝업 밖 '살아 움직이는 관계·세월' 자율 연대기 보강 (`cohortLegacy.js`, `narrativeDirector.js`, `proseSynthesizer.js`):** 팝업이 없는 평온·중간 분기에도 동기 3인·소꿉친구·전우·소속 부대·채무/상흔·행성 전황의 연속 근황이 주기적으로 자동 서술되어, 선택지를 누르지 않는 시간 자체가 한 사람의 전기를 읽는 재미로 채워지게 한다.
  * **플레이어 주도 비팝업 전략 개입 강화 (`AutonomousPanel.tsx`, `careerActions.js`):** 팝업에 수동 반응하는 비중을 줄이는 대신, 우측 자율 패널에서 플레이어가 원하는 시점에 생애 목표 전환·도약 사다리·파병/이주·회복/인맥 정비를 조타하고 그 결과를 연대기로 확인하는 루프를 강화한다.
* **축 C — 베로니카 39세 실전 로그 발견 버그 5건 + 이월 `P2` 병행 수리:**
  1. **전사 전우 다중 보존 (`campaignTheater.js`, `narrativeMemory.js`, `obituary.js`, `chronicleText.ts`, `ObituaryModal.tsx`):** 1차 전역 전사자(`클라라 보스`)가 2차 전역 전사자(`율리아 울프슨`)에게 `deceasedBonds[bondSlot]`·`bond_fallen_comrade`를 덮어씌워져 부고·요약에서 증발하는 결함을 수정(전사 전우 목록/고유 키로 전원 영구 보존).
  2. **시련 탈락 생존 문구 + 즉시 사망 모순 제거 (`careerRules.js`, `outcomeChronicle.js`):** 영혼 결속 등 `trialFailFor` 탈락 후 `wounds <= 0` 사망 예정인 경우 *"간신히 목숨을 건져 복귀했다"* 대신 치명상 순직 서사로 분기해 문장 모순 차단.
  3. **비질루스 파견 -> 인도미투스 매핑 정합 (`timeStepper.js`):** `TIMELINE_DEPLOY_TO_THEATER`에서 `tl_vigilus_war`가 `indomitus` 전역 1막으로 직결되는 매핑을 전구 정체성에 맞게 정비.
  4. **전역 3막 전우 구출 밸런스 (`campaignTheater.js`):** `diff: -10` 고정으로 일반 가드맨 성공률이 `29~32%`에 묶이던 구출 판정을 완화하고, 1~2막에서 쌓은 전우 신뢰도(`comradeTrust`)가 구출 보너스로 직접 환류되게 연결.
  5. **소꿉친구(`bond_childhood`) 연작 순서 & 연대명 표기 정합 (`narrativeDirector.js`, `events/themes/bonds*.js`, `formatters.js`):** 원거리 전우애 완성 이후 구형 안부 연대기·도망자 신분 세탁 사건이 역순 충돌하지 않게 완료 상태 가드를 보강하고, 타 행성 입대 가드맨의 모성 고정 연대명(`테라 근위 연대`) 정합을 점검.
  6. **이월 `P2` 병행 정리 ([`PROJECT_GUIDE.md`](../PROJECT_GUIDE.md) §6.2):** `DossierPanel.tsx` TTS 슬래시 순화(`{durationQ}분기 중 {elapsedQ}분기`), `v3_phase2_continuity.js` `"한켠"`->`"한쪽"` / `"오크 대군 함성이"`, `outcomeChronicle.js` 태그 전용 `heretic`/`chaos_aligned` 부여 시 진행 중 전역 자동 이탈, `reckoningLadder.js` `saint_vessel` 가드 등을 함께 수리.
* **완료 검증 기준 (예정):** `SAVE_VERSION 11 -> 12` 무손실 마이그레이션, 자동 처리 로그 `choiceSummary` 100% 표시, 자동 사건 동일 생애 중복 `0건`, 40년 표준 생애 수동 팝업 `10~15회`(`감상 중심` `8~12회`), 전사 전우 다중 보존/시련 사망 문구 회귀 테스트, `npm run verify` + `qa:deep`(`< 3m`) + `blind-log` + 독립 3인 감사 만장일치 `PASS`.

### Phase 3 — 서사 정점 `[예정]` (Phase 2.5 완료 및 실전 검증 후 착수)
* **경량 운명점(황제의 은총):** 치명적 대실패·순직 위기에서 영구 상흔·의체 대가로 기적 생존.
* **대표 네임드 5인 3막 아크:** 카이아파스 케인, 그레고르 아이젠혼, 이브람 건트, 세바스찬 야릭, 로부테 길리먼의 결함과 변화를 행동·대사로 보여 주는 다막 연작 및 전용 연대기.

---

## 3. 사용자 수동 실측 체크리스트 (Phase 2.5 반영 후 재검증 항목)

1. 자동 처리된 일상 연대기에서 방침에 따른 `대응(방침): "..."` 행동과 결과가 자연스럽게 이어지고, 같은 자동 사건이 한 생애에 두 번 반복되지 않는가?
2. `표준` 및 `감상 중심` 진행 자율도에서 수동 팝업이 진짜 인생 갈림길에만 멈추며, 전역 파병 중 분기마다 팝업이 연타되는 피로가 사라졌는가?
3. 개인 생애 목표(서원)와 팝업 밖 관계·동기·전황 연대기가 선택지를 누르지 않는 시간에도 캐릭터의 삶을 생생하게 엮어 주는가?
4. 두 차례 전역에서 전사한 전우 전원이 부고·요약에 유실 없이 남고, 시련 실패 사망 문구·소꿉친구 인연 순서·전역 3막 구출 체감이 자연스러운가?
5. 센스리더 가상커서 이동, `불가` 낭독 제거, TTS 슬래시 순화(`8분기 중 3분기`), 부고 모달 포커스 복원이 전 구간에서 쾌적한가?
