# 1 / QUADRILLION : IMPERIALIS VITA — v2.0 Phase 1B 완료 아카이브 (`ROADMAP_V2_PHASE1B.md`)

> **상태:** `[완료 · 100% 달성 · main 병합]` (v2.0 근본 아키텍처 개편 5세션 중 **Session 2 — Phase 1B**, `L4`)
> **마스터 계획서:** [`docs/PLAN_V2_OVERHAUL.md`](../PLAN_V2_OVERHAUL.md) (`Session 1 [Phase 1A]` · `Session 2 [Phase 1B]` 완료 · `Session 3 [Phase 2]` ~ `Session 5 [Phase 4]` 진행 예정)
> **핵심 목표:** `SAVE_VERSION 6 -> 7` 엔진 물리 법칙 교체 — `createEngine.js` -> `timeStepper.js` 선제 분할(14모듈 동적 격리), `world.capabilities`·`roleBand`·`worldVisits` 선언적 계약, `trialTransit` 공간 여정화·`schola_cadet` 92번째 직군 신설·오르도 즉시 체이닝, `metCharacters`=`directMetCharacters` 단일화 & 네임드 예산, 4년 스탯 자판기 `career_action` 폐지 -> 21세력 `CAREER_DOCTRINES` + 특화 초점 시너지, 6축 생애 마일스톤 후천 특성 각성, 영혼의 전당 24건 컴팩트 용량 최적화, 성향 Tier 2+ 하드 락 및 연대기 기본 `maxRepeats: 1`(`chronDup = 0.0%`).

---

## 1. 사용자 `/grill-me` 7대 확정 설계 결정 (및 직업 체험 재설계)

착수 전 `/grill-me` 인터뷰와 후속 직업 체험 재설계 합의로 아래 7대 분기를 확정하고 예외 없이 구현했다.

1. **`trialTransit` 2단 공간 여정 모델:**
   * `sanctioned_psyker` 수동 즉석 클릭 전직을 폐지(`entryMode: "event"`)하고, 미인가 사이커 전용 검은 함선 연행 사건 및 우측 `블랙 쉽 자진 출두`(`black_ship_surrender`, 테라 현지/타 행성 분기 및 폐쇄 서약 예외 적용) -> 테라 이동(`worldVisits` 기록) -> 영혼 결속 의식 서사 시퀀스로 전환했다.
   * `astartes_scout`(챕터 모성 또는 비모성 챕터 `voidborn` + `chooseChapter` 시 모성 정착), `grey_knight`(타이탄 · `destLabel: "토성 위성 타이탄(솔 성계)"`), `adeptus_custodes`·`assassin_initiate`·`grand_master_of_assassins`·`paternoval_envoy`·하이 로드 12석(테라), `fabricator_general`(화성) 등 장소 고정 시련은 시련 수락 시 목적지 이동을 기록하고, **시련 실패 생존 시 출발지(`prevWorldId`) 복귀**를 보장해 출입 제한 행성 고립을 원천 차단했다.
2. **`schola_cadet` 정식 신설(92번째 직군) · 데스 월드 토착 편입 · 승급 연한 · 오르도 즉시 체이닝:**
   * `schola_cadet`(`selectable: true`, `entryMode: "event"`, Tier 1, `cloister`, `lifeRealm: "cloistered"`)을 정식 직군으로 신설(선택 직군 `91 -> 92`)하고, `ev_schola_scout`를 `minAge: 8, maxAge: 13, anyCareers: ["child"]` 및 `excludeWorlds: ["baal", "catachan"]`으로 잠가 14세 공장 노동자 고착 충돌을 해소했다.
   * 14세 자동 편입 시 데스/야만 월드(`hasManufactorum === false` 또는 `urbanLevel === "none"`)의 비특수 출신을 `pdf_trooper` 토착 방위대로 편입하고, `schola_cadet`과 행성 고정 야만 `pdf_trooper`의 성간 강제 파견을 `travel.js`·`timeStepper.js` 양쪽에서 차단했다.
   * 19세 스콜라 졸업 분기(배교자 `배교 이탈` 배지 분기 포함)와 Tier별 최소 재직연한(`getMinCareerYears`: 2~5년, 초인/스카우트/카오스/스콜라·아동 예외) + `Math.max(lastCareerOfferYear, lastCareerChangeYear)` 쿨다운을 적용하고, `inquisitor` 취임 직후 기존 `ev_inquisitor_ordo`를 즉시 체이닝했다(폐기 0%, 로제트 수여 중복 0건).
3. **네임드 진실성 단일화 · 희소성 예산 · `seenCharacterSpotlights` 분리:**
   * `state.metCharacters`를 실제 `met_<id>` 획득 시에만 등록되는 `state.directMetCharacters` 단일 정본으로 통합해 유령 크레딧을 영구 제거했다(`SAVE_VERSION 6 -> 7` 마이그레이션 시 `prevSaveVer < 5 && !hadDirectMetArray` 가드로 v5/v6 유령 승격 차단).
   * UI `<details class="named-spotlight">` 초회 자동 전개/재조우 접힘은 별도 `state.seenCharacterSpotlights[]`로 분리했다.
   * 랜덤 네임드 사건(`EVENTS`)에 생애 조우 예산(필멸자 3명 · 초인/Tier 5+ 4명) 및 `NAMED_COOLDOWN_YEARS = 10`을 적용하고(`TIMELINE` 및 이벤트 등장 네임드 전원 기조우 `chars.every(...)` 후속 사건만 예외), 2인 크로스오버 예산 우회까지 차단했다.
4. **선언적 행성 능력 · 5단계 `roleBand` · 트리별 계급 사다리 · 성향 하드 락 · 연대기 `maxRepeats: 1`:**
   * 전 23개 행성에 `world.capabilities` (`urbanLevel`, `hasManufactorum`, `hasCivicMarkets`, `hasSpaceportTraffic`, `isWarzone`[카디아·아마겟돈 한정], `climate`)를 선언하고, `reqEvaluator.js`에 `sceneNeeds`, `minRoleBand`/`maxRoleBand`(5단계 `menial`/`rank_and_file`/`specialist_officer`/`command_elite`/`apex_sovereign` 보수 추론 + 명시 키), `maxYearsOnWorld`/`firstVisitOnly`와 `state.worldVisits` 체류 원장을 도입했다.
   * `SUPERSEDE_TAG_RULES`를 전 21세력 트리로 확장(Gate 4에서 전 키의 `CAREERS` 정합 자동 검증)하고 반드시 `onJoin` 직후(post-join) 실행해 하위 직무 태그 부활을 차단했다.
   * 성향 `alignInfo.tier >= 2`(35점+) 확립 시 반대 `alignBias` 패시브 연대기를 엔진 레벨에서 0% 하드 차단(`isChronicleAlignBlocked`)하고, `unseenFresh` 저적합 컷오프(`isChronicleLowRelevance`) 및 연대기 기본 `maxRepeats: 1`(고갈 시 억지 반복 대신 조용한 분기 압축 몽타주 위임)을 적용해 **연대기 중복률 `0.0%`**를 달성했다.
5. **직업 체험 재설계 (스탯 자판기 `career_action` 폐지 -> 21세력 `CAREER_DOCTRINES` + 특화 초점 시너지) & RPG 경제 · 환경 위험:**
   * 의미 없는 4년 쿨다운 스탯 자판기 `career_action` 버튼을 우측 패널에서 완전 폐지(`getCareerAction() === null`, 우측 특수 행동은 `리주버냇`·`의체`·`정화 고행`·`블랙 쉽 출두`·`명예 마감` 중대 결단만 유지)했다. 능동 호출형 직군 임무 드라마는 Session 3 (Phase 2) `storyletEngine.js`로 예약했다.
   * 대신 **21개 세력별 `CAREER_DOCTRINES`**(판정 보정·내성·권능을 `DossierPanel` `#trait-perks-list` 및 `computeCheckPreview`의 `교리(...)` 항목에 투명 표기; `saint_vessel`·`rt_seneschal`·`schola_cadet`·`underworld`·리빙 세인트 자비/심판 위상까지 세분화; 소로리타스 신앙 60+ 오염 0.75배 완화 포함)과 **직군 특화 초점 시너지**(중앙 `FocusGrid` `(직군 특화)` 배지 + 전공 3.5배 직군 사건 우대·성장 시너지)를 도입했다.
   * 비전공 패시브 스탯 수확 체감 강화, 신앙·성향 고구간 체감 및 자비↔암흑 상반 갈등 강화, `[환경 위험]` 4년 쿨다운 + `T`/`Ag` 회피 경감 + 당해 분기 일반 연대기 중복 억제를 적용했다.
6. **6축 생애 마일스톤 후천 특성 각성 (`MILESTONE_TRAIT_RULES`):**
   * `state.milestoneCounters` 6축(`wsWins`, `bsWins`, `intWins`, `wpWins`, `socWins`, `injurySurvivals`) 임계치 도달 시 `[특성 각성]` 하이라이트 로그와 함께 연관 긍정 특성을 각성한다(보유 긍정 2개 미만 · 생애 최대 2회 상한 · 연관 부정 특성 극복 시 `overcomeProse`로 전화위복 승화).
   * `GameApp.tsx`에서 직전 주사위 판정·선택 결과 로그와 같은 틱에 발생한 `[특성 각성]` 로그를 발생 순서대로 단일 `#sr-live` 안내로 병합해 스크린 리더 유실을 원천 차단했다.
7. **`createEngine.js` -> `timeStepper.js` 선제 분할(14모듈) · `SAVE_VERSION 6 -> 7` · 영혼의 전당 24건 컴팩트 · `maxCentQuietYrs <= 38` 하드 게이트:**
   * `src/engine/createEngine.js`에서 시간 보폭·연간 정산·비트 트리거·분기 루프를 **`src/engine/timeStepper.js`**로 선제 분할해 엔진을 **14모듈**로 정돈(`createEngine.js` `68.2KB -> 33.8KB`, 전 엔진 모듈 최대 `53.7KB`)하고, `scripts/qa.mjs`(Gate 2) 및 `scripts/qa/distGate.mjs`(Gate 8)의 번들 격리 목록을 `src/engine/*.js`(`formatters.js` 제외)에서 자동 산출하도록 개편했다.
   * `src/lib/storage.ts`의 영혼의 전당 하이라이트를 우선순위 가중 **24건 + 필드별 컴팩트 상한**(`text <= 280`, `eventPremise <= 120`, `eventTitle <= 120`, `choiceSummary <= 96`, `badge <= 60`)으로 최적화해 60명 누적 Hall 용량을 **`562.1KB -> 480.2KB`**(-14.6%)로 절감했다.
   * `150세+` 다년 몽타주 단일 연도 라벨 보정(`formatYearSpanLabel`), `79 -> 80세` 경계 `quietCompressedCount` 초기화, `scripts/audit-health.mjs` `maxCentenarianQuietYears <= 38` 하드 게이트 승격을 완료했다.

---

## 2. 구현 및 변경 파일 요약

### 2.1 신규 파일 (3개)
* `src/engine/timeStepper.js` (1,029줄 · `44.8KB`): `hasTimelineWindowAtYear`, `shouldZoomInQuarter`, `flushQuietMontage`, `runAnnualSettlement`, `evaluateBeatTriggers`, `advanceQuarter` (14번째 엔진 모듈).
* `scripts/qa/regressionGate_v2_p1b.mjs` (694줄 · `30.2KB`): Phase 1B 7대 분기 및 감사 적발 전 항목 결정론적 회귀 게이트.
* `tests/phase1b-physics.test.tsx` (275줄 · `10.7KB` · 5테스트): 직군 교리 UI·특화 초점·스콜라 `AutonomousPanel` 분기·`#sr-live` 마일스톤 동시 병합·`150세+` 실데이터 몽타주 검증.

### 2.2 수정된 핵심 파일 (35개)
* **코어/사건/사전 데이터 (7파일):** `src/data/core/worlds.js`, `src/data/core/careers/{civil_militarum,faith_shadow,transhuman_chaos,specialist_factions}.js`, `src/data/events/themes/lifecycle_early.js`, `src/data/glossary.js`.
* **엔진 (11파일):** `src/engine/{formatters,statCaps,reqEvaluator,narrativeMemory,stateLifecycle,centenarianOps,careerRules,careerActions,travel,outcomeChronicle,createEngine}.js` (`centenarianOps.js`/`timeStepper.js`: 10년 네임드 쿨다운 도입에 따라 `Custodes`/`Grey Knight` 등 25~49세 정적 풀 고갈 초인의 베테랑 작전 폴백을 `age >= 25` 및 연령 정합 산문으로 확장).
* **UI · 스토리지 · 스타일 (8파일):** `src/components/game/{types.ts,ActiveEventPanel.tsx,AutonomousPanel.tsx,DossierPanel.tsx,FocusGrid.tsx,GameApp.tsx}`, `src/lib/storage.ts`, `src/styles/game-panels.css`.
* **QA · 테스트 (8파일):** `scripts/{qa.mjs,audit-health.mjs}`, `scripts/qa/{distGate,regressionGate_s17_23,regressionGate_s24_27}.mjs`, `tests/{a11y-core,bonds-and-crises,game-mechanics}.test.tsx`.

---

## 3. 최종 통합 검증 결과 (전 항목 0오류 · 0경고)

* **`npm run qa` (Gate 1~6 + Phase 1B 회귀):** **0 ERRORS, 0 WARNINGS** (`15 core, 71 events, 32 chronicles, 14 engine, 4 styles, 10 scripts, 8 tests, glossary=48`, `maxEngine=53.7KB`, Gate 2 14모듈 자동 격리, Gate 4 `SUPERSEDE_TAG_RULES` 전 키 검증, Gate 4P `collisions=0, fuzzLeaks=0, minChroniclePool=12 >= 8`, Gate 6 300생애 `maxRepeat=2, childStuck=0, bondLeaks=0, chronDup=0.0%`).
* **`npm run audit` (`scripts/audit-health.mjs`, 5시드 1,000생애 스트레스 포함 전량 PASSED):** `seed=1939220372 / 42 / 2026 / 40000 / 999999` 5개 시드(1,000생애) 전원 `crashes=0, softlocks=0, emptyOutcomes=0, silentChoices=0, migrateFailures=0, unknownIdWarnings=0, incorruptibleLeaks=0, maxAdultQ<=15(<=18), maxCentQ<=14(<=18), maxCentYrs<=24(<=38), hall60<=478.3KB(<=1,024KB), backupOK=60/60, hallOK=200/200, apexProbes=8/8, maxSave<=813.1KB(<=2,048KB), nearLimit=0`.
* **`npm run typecheck`:** **0 ERRORS** (`src/` 전체 `any` 0건 유지).
* **`npm test`:** **6파일 · 56/56 PASSED** (`a11y-core` 13, `game-mechanics` 15, `bonds-and-crises` 6, `chronicle-hall` 10, `phase1a-overhaul` 7, `phase1b-physics` 5).
* **`npm run build` + `npm run qa:dist` (Gate 8):** **9페이지 빌드 완료, 0 ERRORS** (`codexOverviewJS=0KB`, `narrativeLeaks=0`, `engineLeaks=0`, 14모듈 격리, SSR 카드 `48/23/92/9/29/28`).
* **`npm run qa:deep` (All 7 Gates · 1,500 표준 + 300 그림다크):** **0 ERRORS, 0 WARNINGS**
  * Gate 7A/7B: `93` 직군 노드(`92` 선택 + `child`), `78 anyPastCareers`, `2,467 req` **100% 합성 도달성(폐기율 0%)**, Gate 7D `120` 승급 간선 0데드락, Gate 7E `899` 사건 0누수.
  * 1,500 표준 생애: `maxRepeat=2`, `childStuck=0`, `reachedCareers=68/92`, **`chronDup=0.0%`**, `T4+=513`, `T5+=366`, `T6=26 (HighLord=9, DaemonPrince=14)`, 성향 균형 `Align(H=484, D=505, R=445, N=66)`, 비교 검증 `H=43/45 D=41/45 R=44/45`.
  * 300 그림다크 생애: `medAge=37`, `violent=85%`, `grimdarkEvents=752`, `reachedCareers=58/92`, `standardLeaks=0`.
* **200생애 Phase 1B 텔레메트리:** `posTraitLifePct=51%`, `negTraitLifePct=39%`, `avgPosTraits=0.81`, `avgMilestoneAwakenings=0.56`, `avgDirectMet=1.25`, `avgSpotlights=1.99` (목표 대역 정확 진입).

---

## 4. 독립 3인 읽기 전용 감사 기록 (Round 1 -> Round 2 만장일치 `PASS`)

| 감사관 | Round 1 판정 및 주요 적발 | Round 2 최종 판정 |
| --- | --- | :---: |
| **`iv_lore_auditor`** | `FIX_REQUIRED` — `trialTransit` 시련 실패 생존 시 제한 행성 고립(`prevWorldId` 복귀 추가), 비모성 아스타르테스 스카우트 `voidborn` + `chooseChapter` 모성 정착, 그레이 나이트 타이탄 `destLabel`, `worlds.js` `isWarzone`(카디아·아마겟돈 한정)·`cadia.urbanLevel="settlement"`, `ev_s4_youth_first_watch` 야만/데스 월드 차단, `SUPERSEDE_TAG_RULES` 하위 계급 보강 | **`PASS`** (`P0=0, P1=0, P2=0`) |
| **`iv_prose_a11y_critic`** | `FIX_REQUIRED` — `sanctioned_psyker` 시제·어조 및 테라 현지 `black_ship_surrender` 분기, `schola_cadet`/야만 `pdf_trooper` 강제 파견 차단, `statCaps.js` `saint_vessel`·`rt_seneschal` 분리·`무역 영장` 통일·중복 `"교리"` 제거, `FocusGrid` 간결 SR 문구, `AutonomousPanel` 스콜라 이단/아인간 배너 분기, `GameApp` `#sr-live` 마일스톤 동시 병합, `overcomeProse`·`buildQuietMontageText` 5건·`josa()` 폴백·`배교 이탈` 배지 보강 | **`PASS`** (`P0=0, P1=0, P2=0`) |
| **`iv_redteam_reviewer`** | `FIX_REQUIRED` — `SUPERSEDE_TAG_RULES` 죽은 키 5건(+ Gate 4 자동 검증 추가), `v6 -> v7` 유령 `metCharacters` 승격 가드, 2인 크로스오버 네임드 예산 우회(`chars.every`), `qa.mjs`/`distGate.mjs` 14모듈 동적 격리, `phase1b-physics.test.tsx`/`regressionGate_v2_p1b.mjs` 항진 테스트 2건 실증화, `79 -> 80세` `quietCompressedCount` 리셋 | **`PASS`** (`P0=0, P1=0`) |

### 차기 단계(`Session 3 — Phase 2`) 이관 완료 확인 (유실 차단)
아래 항목은 본 아카이브에만 고립되지 않도록 활성 계획서 [`docs/PLAN_V2_OVERHAUL.md`](../PLAN_V2_OVERHAUL.md) Session 3 (`Phase 2`) 및 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) 6.2절에 모두 승격 반영했다.
1. **`scripts/qa.mjs` (`78.2KB / 1,717줄`, 경고 `95KB / 1,950줄`) 모듈화 & `distGate.mjs` `ENGINE_CHUNK_SIGNATURES` 동기화:** Phase 2 신규 엔진 모듈(`proseSynthesizer.js`, `storyletEngine.js`, `narrativeDirector.js`) 추가 시 `qa.mjs`와 `distGate.mjs`의 파일명 기반 격리는 자동 반영되나, Vite/Rolldown이 모듈을 공용 청크로 인라인할 경우를 대비해 `distGate.mjs`의 `ENGINE_CHUNK_SIGNATURES`에도 대표 심볼을 반드시 병기한다. Phase 2/4 신규 QA 게이트는 모두 별도 `scripts/qa/*.mjs` 파일로 분리한다.
2. **80~149세 줌인↔줌아웃 경계 `quietCompressedCount` -> `quietStartYear` 단일 원장 통합 (`P2`):** Phase 1B에서 `79 -> 80세` 전환 리셋을 적용했고, Phase 2 `proseSynthesizer.js` 도입 시 `quietCompressedCount` 카운터 대신 `quietStartYear` 단일 원장으로 전환해 모든 줌인/줌아웃 경계 연도 표기를 100% 정확화한다.
3. **경량 QA 보강 (`[후순위 보류 후보]`):** `scripts/qa.mjs`의 `SUPERSEDE_TAG_RULES` 검증(~3줄)을 값 배열(상위 계급에 의해 치환되는 하위 태그 ID)의 `TAG_LABELS` 존재 여부 검증까지 확장.
