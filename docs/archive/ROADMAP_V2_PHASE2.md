# 1 / QUADRILLION : IMPERIALIS VITA — v2.0 Phase 2 완료 아카이브 (`ROADMAP_V2_PHASE2.md`)

> **상태:** `[완료 · 100% 달성 · main 병합]` (v2.0 근본 아키텍처 개편 5세션 중 **Session 3 — Phase 2**, `L4`)
> **마스터 계획서:** [`docs/PLAN_V2_OVERHAUL.md`](../PLAN_V2_OVERHAUL.md) (`Session 1 [Phase 1A]` · `Session 2 [Phase 1B]` · `Session 3 [Phase 2]` 완료 · `Session 4 [Phase 3]` ~ `Session 5 [Phase 4]` 진행 예정)
> **핵심 목표:** `SAVE_VERSION 7 -> 8` 절차적 서사 합성 엔진 · 상태 기반 서사 디렉터 · 25종 능동 직군 임무 드라마 가동 — 2문장 완전 분리 연대기 합성(`proseSynthesizer.js`), 5대 3막 아크·`scheduledEvents`·`actors`(공간 이동 원거리 전환 + 결말 드라마)·`memoryHooks`(d100 보정 + 앞리드)·`worldLedger`·`030.M42+` 6대 은하 위기 순환(`narrativeDirector.js`), 파라미터화 동적 Storylet 6+18종(`storyletEngine.js`), 21세력(+4세부) `faction_duty` 3지선다 미니 드라마(`factionDuties.js`), Phase 1B 이관 3건(`quietStartYear` 단일 원장·`SUPERSEDE_TAG_RULES`/Gate 3B 확장·`focusTimerRef` 및 `handleFastForward` 경합 제거).

---

## 1. 사용자 `/grill-me` 6대 확정 설계 결정 및 Phase 1B 이관 해소

1. **Phase 1B 이관 3건 + `SAVE_VERSION 7 -> 8` 무손실 승격:**
   * `quietCompressedCount` 카운터를 **`quietStartYear` 단일 원장**으로 통합하고(`79 -> 80세` 경계 리셋, `80~149세` 줌인↔줌아웃 경계 단일 연도·구간 연도 정확화, `150세+` 진입 직전 잔여 1년분 플러시 포함) `formatYearSpanLabel`과 연동했다.
   * `scripts/qa.mjs`에서 `SUPERSEDE_TAG_RULES` 값 배열(하위 태그)까지 `TAG_LABELS` 등록을 검증하고, Gate 3B의 `{bond_*}`·조사·표기 스캔을 `leadVariants.lead`/`textVariants`/`choices[].*.instantDeath`/`DATA.TIMELINE` 전 경로로 확장했다.
   * `GameApp.tsx`의 미추적 `setTimeout(..., 0)` 5곳을 단일 `focusTimerRef`로 통합(언마운트 정리 포함)하고 `handleFastForward`의 사건 발생 시 직전 로그 자동 낭독과 `#active-event-heading` 포커스 경합을 제거했다.
   * `SAVE_VERSION = 8` (`formatters.js` / `stateLifecycle.js`)로 승격하고, v1~v7 저장본에서 `actors`를 `state.bonds`로부터 자동 백필하며 `__proto__` 등 프로토타입 오염 키를 차단하는 `sanitizePhase2State`를 구축했다.
2. **2문장 완전 분리 조합형 문맥 연대기 (`src/engine/proseSynthesizer.js`):**
   * 수작업 정적 1,984편(899사건 + 1,085연대기) 절대 1순위 원칙을 유지한 채, 정적 풀 소진·장수기·조용한 분기 압축(`buildQuietMontageText`)에만 등판하는 **33개(+1 공통 유년기 `skel_child_common`, `isFallback: true` 우선순위 분리) 2문장 독립 골격 뱅크**를 구현했다.
   * 문장 1(행성·서식지·직군 완결 장면)과 문장 2(선택적 최우선 여운 1건 — 활성 아크, 은하 위기, 원거리 인연 서신/전황/암호 보고, 행성 업적 원장, 중상 회복, 도덕 성향)를 완전 독립 단문으로 결합(`<= 215자`)하며, 크리그 비타-움(`전우` 통일), 카오스/비밀 초인 냉정한 전문 톤, `forbidden`/`politics` 초점 완곡 치환을 적용했다.
3. **상태 기반 서사 디렉터 (`src/engine/narrativeDirector.js`):**
   * **5대 대표 3막 아크 (`FLAGSHIP_ARCS`):** `arc_inquisition_cell`, `arc_frontline_campaign`, `arc_frontier_expedition`, `arc_archeotech_dig`, `arc_chaos_uprising`(세속 암흑가 `corruption: 0` vs 카오스 이단 분리) — 행성(`terra`/`mars`/`voidborn`/거친 변방)·직군(`rogue_trader` vs 함대/항법사/총독)·서식지(`보급 셔틀`/우주 폐허 격실)에 동적으로 적응하며, `state.scheduledEvents[]`와 `shouldZoomInQuarter` 드라마 줌인을 통해 제2막·제3막 결전을 확정 호출한다.
   * **`state.actors{}` 공간·수명 연동:** `state.bonds`와 동기화(`syncActorsWithBonds`), 성간 이동 시 비동행 인연의 `"distant"` 전환(`onWorldMovedActors`) 및 UI/태그 라벨 `원거리(행성명)` 표기(`formatBondTagLabel`), 10~18년 지연 후 `buildActorBeatEvent`로 결말 드라마(정적 숙명·스승 유훈·가족/후계자 서신·전우 서약)를 보장한다.
   * **`state.memoryHooks[]` & `state.worldLedger{}`:** 최대 8개 기억(`전투`/`수사`/`항해`/`기계`/`인연`/`신앙`/`정무`/`암흑`)이 d100 판정(`기억(...) +5`)과 호환 사건 1문장 앞리드(`attachMemoryLead` — `hasLeadVariant` 중복 차단 및 `dispatchPending` 직전 `resolveEventBonds` 선해소 보장)로 연결되며, 최대 12행성×3건 `worldLedger`가 연대기·부고(`obituary.js`)·사이드바에 반영된다.
   * **`030.M42+` 포스트-캐논 6대 은하 위기 (`EPOCH_CRISES`):** `1030.M42` 이후 26년 주기로 6대 위기(변경 대와아아!, 워프 대폭풍, 네크론 각성, 타이라니드 촉수, 카오스 약탈 함대, 테라 궁정 칙령 충돌)가 순환하며 상단 헤더(`#hdr-realm`)·속보·아크/연대기·전용 Storylet과 연동된다.
4. **파라미터화 동적 Storylet 6+18종 (`src/engine/storyletEngine.js`):**
   * 은하 위기 전용 `EPOCH_STORYLETS` 6종과 전 연령·직군·행성 `GENERAL_STORYLETS` 18종을 구축하고, 기존 `centenarianOps.js`(21종)를 단일 `pickDynamicStorylet` 파이프라인으로 통합했다. 전 항목 `child`/`dreadnought`/`ogryn`/서식지/행성(테라·화성·보이드본·크리그·야만행성) 가드를 적용해 페르소나 모순을 차단했다.
5. **21세력(+세부 4계열 = 25종) 능동 직군 임무 (`src/engine/factionDuties.js`):**
   * 폐지된 4년 스탯 자판기 `"career_action"`(영구 거부 계약 유지) 대신 우측 패널 최상단 `faction_duty` 버튼(4년 쿨다운 대기 중 숨김)으로 25종 고증 3지선다 미니 드라마(정면 집행[대표 아크 개시/기억 각인] / 교리 대안 / 안정 정비)를 호출한다.
   * 대표/대안 스탯 만렙 도달 시에도 `preparedCheck (+8%)` 및 `Inf +1` 대체 효용으로 자동 전환되며 `governor` `Inf: 3` 합산과 7대 기억 카테고리 매핑을 정합화했다.
6. **UI 저잡음 원칙 준수 (`DossierPanel.tsx`, `ActiveEventPanel.tsx`, `GameApp.tsx`, `game-panels.css`):**
   * `DossierPanel.tsx`에 추가 `<h3>` 헤딩 0개를 유지하면서 `#trait-perks-list` 조건부 1줄 요약(활성 서사 아크 · 활성 은하 위기 · 직전 기억)과 기본 접힘 `<details id="dossier-memory-details">` 1개를 추가했다. `.choice-odds`는 `white-space: normal; word-break: keep-all;`로 긴 판정/특성 배지 줄바꿈을 정상화했다.

---

## 2. 구현 및 변경 파일 요약

### 2.1 신규 파일 (6개)
* `src/engine/proseSynthesizer.js` (623줄 · `31.2KB`): 2문장 조합형 문맥 합성 연대기 및 시네마틱 몽타주.
* `src/engine/narrativeDirector.js` (1,435줄 · `66.3KB`): 5대 3막 아크, `scheduledEvents`, `actors`, `memoryHooks`, `worldLedger`, `030.M42+` 은하 위기 디렉터.
* `src/engine/storyletEngine.js` (1,194줄 · `52.3KB`): 6대 은하 위기 Storylet + 18종 일반 Storylet + `centenarianOps.js` 위임 통합기.
* `src/engine/factionDuties.js` (656줄 · `34.7KB`): 25종 능동 호출형 직군 권한·임무 3지선다 드라마.
* `scripts/qa/regressionGate_v2_p2.mjs` (810줄 · `35.8KB`): `SAVE_VERSION 8`, `quietStartYear`, 합성기/디렉터/스토리렛/25직군/시련 보너스 소모/페르소나·서식지 회귀(`Branch 8A ~ 8G`).
* `tests/phase2-director.test.tsx` (5테스트): `handleFastForward` 경합 제거, `focusTimerRef` 정리, `#hdr-realm` 에포크, `faction_duty` 쿨다운, 아크/기억/원거리 UI 검증.

### 2.2 수정된 핵심 파일 (20개)
* **엔진 (9파일):** `src/engine/{formatters,stateLifecycle,careerRules,careerActions,outcomeChronicle,timeStepper,createEngine,crisisEndings,obituary}.js` (모두 `<= 66.3KB / <= 1,435줄`, 110KB/2,200줄 상한 준수; 전체 엔진 **18모듈**).
* **UI · 스타일 (5파일):** `src/components/game/{types.ts,ActiveEventPanel.tsx,DossierPanel.tsx,GameApp.tsx}`, `src/styles/game-panels.css` (`21.0KB / 1,066줄`).
* **QA · 테스트 (4파일):** `scripts/qa.mjs`, `scripts/qa/{distGate,regressionGate_v2_p1b}.mjs`, `tests/phase1b-physics.test.tsx`.

---

## 3. 최종 통합 검증 결과 (전 항목 0오류 · 0경고)

* **`npm run verify` (`qa` + `audit` + `typecheck` + `test` + `build` + `qa:dist`):** **0 ERRORS, 0 WARNINGS**
  * Gate 1~6: `15 core, 71 events, 32 chronicles, 18 engine, 4 styles, 11 scripts, 9 tests, glossary=48`, `maxEngine=66.3KB` (`narrativeDirector.js`), `maxCss=21.0KB`, `Gate 4P` `collisions=0, fuzzLeaks=0, minChroniclePool=12 >= 8`, `Gate 6` 300생애 `maxRepeat=2, childStuck=0, bondLeaks=0, chronDup=0.0%`.
  * `typecheck`: **0 ERRORS** (`src/` 전체 `any` 0건).
  * `npm test`: **7파일 · 61/61 PASSED**.
  * `npm run build` + `qa:dist` (Gate 8): **9페이지 빌드 완료, 0 ERRORS** (`18`엔진 모듈 자동 격리, `narrativeLeaks=0, engineLeaks=0`).
* **`npm run qa:deep` (All 7 Gates · 1,500 표준 + 300 그림다크):** **ALL 7 QA GATES PASSED WITH 0 ERRORS**
  * 1,500 표준 생애: `maxRepeat=2, nihilusMismatch=0, childStuck=0, careerOffers=3413, youthStands=319, bondLeaks=0, reachedCareers=73/92, eventTitlePreserved=100.0%, chronDup=0.0%, s8Crises=1875 (avg 1.3/life), naturalEvents=709/870, Align(H=504, D=498, R=431, N=67), Comparative H=43/45 D=40/45 R=43/45`.
  * 300 그림다크 생애: `medAge=34, violent=88%, grimdarkEvents=779, reachedCareers=52/92, standardLeaks=0`.
* **`scripts/audit-health.mjs` (기본 + 3시드 `42`, `2026`, `40000` 총 800생애 전량 PASSED):**
  * `crashes=0, softlocks=0, emptyOutcomes=0, silentChoices=0, migrateFailures=0, unknownIdWarnings=0, incorruptibleLeaks=0, maxAdultQuietQ<=12(<=18), maxCentenarianQuietQ<=11(<=18), maxCentenarianQuietYears<=13(<=38), maxLogChars=217(<=260), maxSrItemChars<=418(<=580), retireExecOK=100%, hallOK=200/200, nearLimit=0`.

---

## 4. 독립 3인 읽기 전용 감사 기록 (Round 1 -> Round 2 만장일치 `PASS`)

| 감사관 | Round 1 판정 및 주요 적발 | Round 2 최종 판정 |
| --- | --- | :---: |
| **`iv_lore_auditor`** | `FIX_REQUIRED` — `crisisEndings.js` `knight_squire` vs `knight` 헬름/스론 및 출처 보정, `obituary.js` 비밀 수호자·국교 어휘·`baal_survivor` 분리, `factionDuties.js` `스론 메카니쿰`·`전투 무구`·세속 `underworld`·기억 카테고리, `narrativeDirector.js` 5대 아크 행성/세력/우주 폐허 분화, `storyletEngine.js` 테라·화성·보이드본·초인·오그린·크리그 가드, `proseSynthesizer.js` 골격 가드·`isFallback`·크리그 호칭 | **`PASS`** (`P0=0, P1=0, P2=3`) |
| **`iv_prose_a11y_critic`** | `FIX_REQUIRED` — `DossierPanel.tsx` `activeEpoch` 중복/안전 조회 및 `.choice-odds` 줄바꿈, `timeStepper.js` `hasLeadVariant` 전파(이중 도입 리드 차단)·150세 직전 1년 플러시, `narrativeDirector.js` `형제`/`병사` 직함 중복 제거, `factionDuties.js` `-에서` 중첩/`불안한 흉흉한`/선택지 축약/`isAltCapped` 보상 역전 해소, `proseSynthesizer.js` `skel_child_common`·`forbidden`/`politics` 완곡 치환·`epoch` 원장 문구 | **`PASS`** (`P0=0, P1=0, P2=3`) |
| **`iv_redteam_reviewer`** | `FIX_REQUIRED` — `careerRules.js` `attemptCareerChange` 시련 판정 시 `preparedCheck`·`memoryHook` 즉시 소모(`createEngine.js` 연동), `stateLifecycle.js` `globalFlags` 배열 방어, `factionDuties.js` `governor` `Inf: 3` 키 덮어쓰기·카테고리 누락·세속 `underworld` `isChaos` 분리, `scripts/qa.mjs` Gate 3B `lv?.lead || lv?.text` 교정, `regressionGate_v2_p2.mjs` `Branch 8G` 보강 | **`PASS`** (`P0=0, P1=0, P2=2`) |

### 차기 단계(`Session 4 — Phase 3`) 이관 완료 확인 (유실 차단)
Round 2 감사에서 제기된 경미한 `P2` 개선 후보 및 구조적 사전 리스크가 본 아카이브에만 고립되지 않도록 활성 계획서 [`docs/PLAN_V2_OVERHAUL.md`](../PLAN_V2_OVERHAUL.md) `Session 4 (Phase 3)` 및 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) 6.2절에 모두 승격 반영했다.
1. **`scripts/qa.mjs` (`81.6KB / 1,750줄`) 선제 분리:** Phase 3의 4트랙(`logPremise`, `choice.logSummary`, `deployOffer`, `sceneNeeds`) 및 동적 생성기×`personaGate` 전수 스윕 확장 전에 신규 검증을 반드시 `scripts/qa/*.mjs` 하위 모듈로 분리해 95KB/1,950줄 경고를 선제 예방한다.
2. **Round 2 비차단 미세 정합 `P2` 일괄 정비:**
   * `narrativeDirector.js:686` (`arc_inquisition_cell` 3막 선택지 2의 `"대규모 궤도 폭격... 수백만 시민"`을 `${collateralPhrase}`·`voidborn` 격실 대피로 분기)
   * `storyletEngine.js:707` (`stl_noble_spire_intrigue`의 미사용 태그 `!ctx.tagSet.has("cloistered")`를 `!["sororitas", "ecclesiarchy"].includes(ctx.tree)`로 교정) · `L304` (`stl_epoch_high_lords_schism` `!ogryn && !astartes_recruit`) · `L852` (`stl_psyker_warp_echo` 선택지 2 그레이 나이트 `"영혼 결속"` 제외)
   * `proseSynthesizer.js:115-123` (`skel_astartes_*`에 `!ctx.tags.includes("dreadnought")` 추가)
   * `timeStepper.js:927` (`state.quietStartYear <= state.year` 149->150세 경계 동년 이월 1년분 플러시 보정)
   * `factionDuties.js:603` (세속 `underworld` Choice 2 성향을 `{ humane: 2 }` 대신 `{ ruthless: 1 }` 또는 `{}`로 정합화)
   * `stateLifecycle.js:526-580` (`tags`/카운터 맵 프로토타입 키 위생 강화)
