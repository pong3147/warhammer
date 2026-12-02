# 1 / QUADRILLION : IMPERIALIS VITA — 완료 로드맵 · 감사 아카이브 (Stage 28)

> 본 문서는 100% 완료·검증·3인 독립 읽기 전용 감사 전원 `PASS`(`P0=0, P1=0`)·`main` 병합까지 마감된 **Stage 28 (기술 · 타입 · CSS · QA · 장수기 안정화 마감)**의 합의 결정, 구현 내역(`28-A` ~ `28-D`), 최종 정량 검증 결과, 3인 독립 감사 해소 기록 및 Stage 29 이관 사전 주의 리스크를 무손실 보존하는 아카이브다.
> 원본 계획서 [`PLAN_STAGE28_HARDENING.md`](./PLAN_STAGE28_HARDENING.md)도 함께 `docs/archive/`로 무손실 이관되었으며, 현행 기준 문서는 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md)를 참조한다.

---

## 1. 배경 · 목표 및 착수 전 합의 설계 7대 결정 (`L3` 엔지니어링 경화)

Stage 27 마감 시 `PROJECT_GUIDE.md` 6.2절에 보존된 5건의 후순위 후보 중, 서사 확장 2건(`#1 [B-3b]` `state.bonds` 고유 인명 슬롯, `#2` 단명·크리그 청년 전용 치명상 임종 분기)을 별도 Stage 29로 분리하고, **기술·품질·QA 마감 3건(`#3 ~ #5`)**과 실측으로 포착된 **101세+ 장수기 동적 작전 적격 사각지대**를 일괄 완결하는 것이 목표였다.

### 착수 전 사용자 합의 7대 결정 (`/grill-me`)
1. **단계 분리:** 기술·QA 마감 3건(`#3~#5`)을 **Stage 28**로 단독 실행·아카이브하고, 서사 확장 2건(`#1~#2`)은 `PROJECT_GUIDE.md` 6.2절에 **Stage 29 후보**로 유실 없이 보존한다.
2. **계획 선기록·무손실 이관:** `docs/PLAN_STAGE28_HARDENING.md` 선기록 후 100% 완료 시 `docs/archive/`로 무손실 이관.
3. **#3 Gate 4 연대기 긍정 화이트리스트:** `CHRONICLES`에 최상위 9키(`id`, `req`, `priority`, `once`, `alignBias`, `badge`, `text`, `effect`, `source`) + `effect` 6키(`stats`, `wounds`, `faith`, `corruption`, `align`, `removeTags`) 긍정 화이트리스트 검증을 적용해 `ch.filter`, `ch.effect.addTags`, 미소비 오타 필드를 일괄 차단하고 `scripts/qa.mjs`의 사문화 `ch.effect.addTags` 분기를 제거한다.
4. **#4-A TypeScript 계약 완결:** `src/components/game/types.ts`에 `GameState`·`PendingEvent`·`EventChoice`·`EventOutcome`·`NamedCharacter`·`StorageEngineView`·`ImperiumEngine` 계약을 완결하고 **게임 아일랜드 전체(`src/components/game/*.tsx`) + `src/lib/storage.ts`(+ `src/lib/chronicleText.ts`)**의 `any`를 0건으로 제거한다.
5. **#4-B CSS 3도메인 분할 & 상시 감시:** `src/styles/global.css`(1,991줄)을 `global.css` · `game-panels.css` · `game-modals.css`로 분할해 `src/layouts/BaseLayout.astro`에서 원 캐스케이드 순서대로 ESM 로드(CSS `@import` 0건)하고, Gate 1 및 `audit-health.mjs` `[Size Watch]`에 `src/styles/*.css` 전체(`@import` 금지 + `70KB / 1,400줄` 상한, `58KB / 1,200줄` 근접 경고)를 편입한다.
6. **#5 `audit-health.mjs` 3종 하드 게이트 & 사각지대 보정:** `maxCentenarianQuietQ <= 18`(+ `centenarianOps.js` 101세+ 적격 사각지대 핀포인트 보정), `RecentChronicleList.tsx` 실 DOM 근사 SR `<li> <= 400자`(`maxLogChars <= 260` 유지), 60-soul 누적 영혼의 전당 용량(`<= 1,024KB`)·트림·백업/복원 무손실 왕복 하드 게이트 승격.
7. **일괄 마감:** `npm run verify` + 다중 시드 스트레스 `audit-health` + `npm run qa:deep && npm run coverage` + 독립 3인 읽기 전용 감사 전원 `PASS` -> 문서·아카이브 동기화 -> `git push origin main`.

---

## 2. 구현 내역 요약 (`28-A` ~ `28-D` + 감사 P2 6건 선제 반영 · 달성도 100%)

### 2.1 `[28-A]` `centenarianOps.js` 101세+ 사각지대 보정 & 회귀 테스트
* **`src/engine/centenarianOps.js`:**
  * `ctx.isOnKrieg = worldTags.has("krieg")` 도입으로 크리그 현지 배치 사병과 크리그 출신 외부 고위직을 정밀 구분.
  * `dyn_cent_augmetic_tune`: `(hasRejuvenat || hasBionic || isMechanicus)` 보유 시 `ctx.isKrieg` 허용 + **크리그 비타-움 정합 선택지**(작전 교범·전사자 인식표 점검, `+WP/+Int`, `+dogmatic`) 및 **오그린 비문서 분기**(훈장·배급통 휴식, `+WP/+T`) 추가.
  * `dyn_cent_frontier_tithe` · `dyn_cent_forbidden_codex`: 크리그 현지(`isOnKrieg`) 격리 유지 + 크리그 출신 외부 고위직(`careerTier >= 4 || isGrandMasterAssassins || isMechanicus`) 허용.
  * `dyn_cent_void_charter`: 성간 항행 원로(`isVoidCapable`)가 야만 행성 궤도(`!isFeral || careerTier >= 3 || isVoidHabitat`) 또는 크리그 출신 외부 고위직 상태에서 고립되지 않도록 정밀화 + 테라/화성(`isTerraOrMars`) 솔 성계·아스트로노미칸 등불 문구 고증 보정.
  * `dyn_cent_dynasty_heir`: 혈연/손주 서사이므로 `!ctx.isKrieg` 격리 유지.
* **`scripts/qa/regressionGate_s24_27.mjs` & `tests/game-mechanics.test.tsx`:** 크리그 출신 테라 `grand_master_of_assassins` · 화성 `archmagos` (`originId: "imperial_citizen"` 합법 출생 픽스처), 크리그 현지 사병 격리, 야만 행성 궤도 `nav_novator` 회귀 단언 및 Vitest 1건 추가.

### 2.2 `[28-B]` Gate 1/4 스키마·CSS 강화 & `audit-health.mjs` 3종 하드 게이트
* **`scripts/qa.mjs`:**
  * Gate 1: `src/styles/*.css` 전 4파일을 수집해 차단형 `@import` 금지 + `70KB / 1,400줄` 상한(`58KB / 1,200줄` 근접 경고) 감시 편입(`maxCss=19.6KB`).
  * Gate 4: `VALID_CHRONICLE_KEYS`(최상위 9키) 및 `VALID_CHRONICLE_EFFECT_KEYS`(`effect` 6키) 긍정 화이트리스트 도입으로 `ch.filter`, `ch.effect.addTags`, 미소비 오타 필드 일괄 차단 및 사문화 `ch.effect.addTags` 분기 제거.
* **`scripts/audit-health.mjs` & `tests/chronicle-hall.test.tsx`:**
  * `maxCentenarianQuietQ <= 18` 하드 게이트 승격 (`age >= 101` 분리 계측 및 `age101+` 생애 수 병기).
  * `sampleNewLogs`: `RecentChronicleList.tsx` 실제 `<li>` 출력(`year, age세 badge d100 roll/target 결과라벨 [eventTitle] 선택: "choiceSummary" text deltaText`) 기준 DOM 근사 SR 합산 길이 계측(`<= 400자`, `maxLogChars <= 260` 유지).
  * 60-soul 누적 영혼의 전당 검증: 퍼징 전 구간 60인 누적 저장 + 상한 트림(`entries.slice(0, 60)`) + 누적 용량 `<= 1,024KB` + 60인 상태 `buildBackupPayload -> clearHall -> applyImportedBackup` 무손실 왕복 하드 게이트 승격 + Vitest 1건 추가.
  * `[Size Watch]`에 `src/styles/*.css` (`58KB / 1,200L` 경고) 편입.

### 2.3 `[28-C]` TypeScript 계약 완결 (게임 아일랜드 · 스토리지 · 기록서 `any` 0건)
* **`src/components/game/types.ts`:** `AlignmentScores`, `AlignmentMetaItem`, `AwakenedAnomalySummary`, `PerkMeta`, `WorldSummary`, `OriginSummary`, `TraitSummary`, `CareerSummary`, `ChapterSummary`, `EraPreset`, `NamedCharacter`, `TimelineDataSummary`, `EventOutcome`, `EventCheck`, `EventChoice`, `PendingEvent`, `CheckPreview`, `AdmissionPreview`, `TravelEvaluation`, `FocusMeta`, `ActionResult`, `GameState`, `GameDataBundle`, `StorageEngineView`, `ImperiumEngine`, `GameRuntime` 완결.
* **`src/engine/statCaps.js`:** `getAllStatCaps` JSDoc `@returns {Record<string, number>}` 추가로 JS 엔진 반환 타입과 `ImperiumEngine` 계약 정합화.
* **`DossierPanel.tsx`, `ActiveEventPanel.tsx`, `AutonomousPanel.tsx`, `FocusGrid.tsx`, `StartScreen.tsx`, `GameApp.tsx`, `src/lib/storage.ts`, `src/lib/chronicleText.ts`:** 전 파일 `any` **0건** 달성(`rg ": any\b|\bas any\b"` 0건, `tsc --noEmit` 0오류), `storage.ts` `import type` 전용으로 Node 22 네이티브 TS 스트리핑 호환 유지 + 감사 P2 `strictNullChecks` 안전 가드(`chronicleText.ts` `getTrait`, `AutonomousPanel.tsx` `travelEval.chance`) 반영.

### 2.4 `[28-D]` `src/styles/global.css` 3도메인 분할 & 접근성 마감
* **`src/styles/global.css`(1,991줄 -> 472줄 / 8.7KB):** `:root` 토큰, 리셋, `.sr-only`, 포커스 링(`.form-group` `:focus:not(:focus-visible)` 복원으로 2px 금색 키보드 포커스 링 유지), 헤더, 뷰 전환, 시작 화면, 공용 버튼. (`StartScreen.tsx` 미정의 `var(--border)` -> `var(--border-dim)` 교정 동반)
* **`src/styles/game-panels.css`(신규 · 1,013줄 / 19.6KB):** 3단 그리드, 인물 상태, 중앙 컨트롤/초점/사건 카드/네임드 스포트라이트/연대기, 우측 자율 선택, 전체 기록서.
* **`src/styles/game-modals.css`(신규 · 520줄 / 10.0KB):** 코덱스/출처, 사망 부고 모달, 영혼의 전당 스타일, 계급 트리 그룹, Stage 26 장 목차/전환점, 스크롤바, 반응형 `@media`.
* **`src/layouts/BaseLayout.astro`:** `global.css` -> `game-panels.css` -> `game-modals.css` -> `astro-pages.css` 순서 ESM 로드(CSS `@import` 0건).

---

## 3. 최종 검증 지표 (0오류 · 0경고)

* **정적 타입 & `any` 0건:** `rg ": any\b|\bas any\b" src/components/game/ src/lib/storage.ts src/lib/chronicleText.ts` -> **0건**; `npm run typecheck` (`astro sync && tsc --noEmit`) -> **0오류**.
* **`npm run verify` (최종 P2 반영 후):**
  * **QA 6대 게이트:** 0오류 (`15 core, 71 events, 31 chronicles, 12 engine, 4 styles, 9 scripts, 5 tests, glossary=48; maxCore=67.2KB, maxEngine=70.4KB, maxEv=79.4KB, maxCh=50.5KB, maxCss=19.6KB, maxQaTest=72.6KB`).
  * **Vitest 5 (`npm test`):** **3파일 41/41 PASS** (`a11y-core` 13 + `game-mechanics` 19 + `chronicle-hall` 9, stderr 경고 0건).
  * **Astro 7 빌드 & Gate 8 (`qa:dist`):** 9페이지 정적 빌드 성공(`3.15s`), `codexOverviewJS=0KB`, `narrativeLeaks=0`, `engineLeaks=0`, `glossaryProseInGame=0`.
* **6개 시드 총 1,200생애 `audit-health.mjs` 스트레스 검증** (시드 `1510798938`, `4020334570`, `2796163052`, `2089875799`, `3657172882`, `1123854404` 각 200생애):
  * 전 6시드 `crashes=0, softlocks=0, emptyOutcomes=0, silentChoices=0, migrateFailures=0, unknownIdWarnings=0, incorruptibleLeaks=0, mortalOver300=0, nearLimit=0, apexProbesOK=8/8`.
  * **`maxAdultQuietQ = 13~14 (<= 18)`**, **`maxCentenarianQuietQ = 11~14 (<= 18, 101세+ 누적 66생애)`**.
  * **`maxLogChars <= 217 (<= 260)`**, **DOM 근사 `maxSrItemChars = 295~338 (<= 400)`**.
  * **60-soul 누적 Hall:** 전 6시드 `hallRoundTripOK = 200/200`, `hall60Max = 315.3KB ~ 363.6KB (<= 1,024KB)`, `hallBackup = 304.6KB ~ 360.2KB (60/60 fail=0)`.
* **`npm run qa:deep && npm run coverage`:** ALL 7 QA GATES **0오류** (Gate 7A/7B `2,452 req specs` · `91/91`, Gate 7D `120 edges / 0 deadlocks`, Gate 7E `899 items / 96 variants`, 1,500생애 `maxRepeat=2, eventTitlePreserved=100.0%, chronDup(perLife=13.1%, mortal=10.5%, raw=28.9%)`, 300생애 그림다크 `medAge=40, violent=89%, standardLeaks=0`).

---

## 4. 3인 독립 읽기 전용 감사 기록 (만장일치 `PASS`)

| 감사관 (읽기 전용 `enable_write_tools: false`) | 판정 | 적발 및 처리 내역 |
| --- | :---: | --- |
| **`iv_lore_auditor`** | **`PASS`** (`P0=0, P1=0`) | 크리그 외부 고위직/현지 격리·야만 궤도 항법사·표기/출처 0결함 확인. P2 2건(크리그 픽스처 합법 `originId: "imperial_citizen"` 통일, `dyn_cent_void_charter` 테라/화성 솔 성계·아스트로노미칸 표현 보정) 전량 선제 반영 후 재검증 완료. |
| **`iv_prose_a11y_critic`** | **`PASS`** (`P0=0, P1=0`) | 크리그 문구 조사/TTS 리듬·CSS 3분할 캐스케이드·단일 `#sr-live`·`FocusGrid`·`audit-health` DOM `<li>` 일치성 0결함 확인. P2 4건(`dyn_cent_augmetic_tune` 오그린 분기·미사용 `isKriegBorn` 정리, `chronicleText.ts` `getTrait` 가드, `AutonomousPanel.tsx` `chance` 가드, `global.css` `:focus:not(:focus-visible)` 복원 & `StartScreen.tsx` `var(--border-dim)`) 전량 선제 반영 후 재검증 완료. |
| **`iv_redteam_reviewer`** | **`PASS`** (`P0=0, P1=0`) | TS 계약·Node 22 `import type` 호환·CSS 3분할·6시드 1,200생애·60-soul Hall 백업/복원·Gate 1/4/8 전 구간 `P0/P1=0` 승인. 차기 Stage 29 사전 주의 리스크 2건과 경량 후순위 개선 제안 3건 제시(아래 5장 및 `PROJECT_GUIDE.md` 6.2절 유실 차단 승격 완료). |

---

## 5. 차기 이관 사항 (`PROJECT_GUIDE.md` 6.2절 유실 차단 승격 완료)

1. **Stage 29 서사 확장 후보 2건 + Red-Team 사전 주의 리스크 2건 승격:**
   * **`[B-3b]` 인연 고유 이름 슬롯 (`state.bonds`):** 착수 전 `scripts/qa.mjs:L257` Gate 3의 `/\{bond_[a-z0-9_]*\}/gi` 원문 차단과 충돌하지 않도록 원문 문법 검증 + 런타임 미치환 0건 검증 분리, `DATA.NAMES` 받침 혼재 대응 `josa()` 연동 치환 파이프라인(`ev.text`/선택지/결과/연대기/부고), `SAVE_VERSION 5 -> 6` 기존 `bond_*` 태그 백필·크리그 번호 명명 규칙·`storage.ts` `bonds` 새니타이징 선설계 필수.
   * **단명·크리그 청년 치명상 임종 분기 (`age < 45`):** `wounds <= 0` 즉사 경로(`outcomeChronicle.js`, `createEngine.js`) 1회성 인터셉트 여부 명확화, `ev_dreadnought_choice`·`tests/game-mechanics.test.tsx`(`youthProbe`) 비충돌 독립 ID/플래그 격리, `isHonorableEnding`/`"영면"` 재사용 금지(비폭력사 오분류 및 그림다크 치사율 왜곡 차단) 필수.
2. **Red-Team 경량 후순위 개선 제안 3건 (`[후순위 보류 후보]`):**
   * `regressionGate_s24_27.mjs` 2-변형 린터에 `isOgryn`·비혈전유희 `isTerraOrMars` 변형 추가 + `audit-health.mjs` 자율 전직/행동/이동 직후 `sampleNewLogs` 연결.
   * Gate 1에 `BaseLayout.astro`의 `src/styles/*.css` 로드 누락·순서 역전 단언 추가.
   * 비게임 정적 아일랜드(`HallOfSoulsApp.tsx`, `CodexExplorer.tsx`, `codexMeta.ts`) 잔여 `any`를 `types.ts` 코어 타입으로 통합 정리.
