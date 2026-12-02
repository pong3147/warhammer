# 1 / QUADRILLION : IMPERIALIS VITA — 완료 로드맵 · 감사 아카이브 (Stage 29)

> 본 문서는 100% 완료·검증·3인 독립 읽기 전용 감사 Round 1~2 전량 해소 및 만장일치 `PASS`(`P0=0, P1=0`)·`main` 병합까지 마감된 **Stage 29 (고유 인명 인연 `state.bonds`, 청년 치명상 임종 분기 `age < 45`, 인연·청년 연대기 팩 & 경량 기술 보강 3건)**의 합의 결정, 구현 내역(`29-A` ~ `29-D`), 최종 정량 검증 결과, 3인 독립 감사 해소 기록 및 Stage 30+ 이관 리스크를 무손실 보존하는 아카이브다.
> 원본 계획서 [`PLAN_STAGE29_BONDS_YOUTH.md`](./PLAN_STAGE29_BONDS_YOUTH.md)도 함께 `docs/archive/`로 무손실 이관되었으며, 현행 기준 문서는 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md)를 참조한다.

---

## 1. 배경 · 목표 및 착수 전 합의 설계 6대 결정 (`L4` 복합 확장)

Stage 28 마감 시 `PROJECT_GUIDE.md` 6.2절에 보존된 서사 확장 2건(`#1 [B-3b]` `state.bonds` 고유 인명 슬롯, `#2` 단명·크리그 청년 전용 치명상 임종 분기 `age < 45`)과 Red-Team 경량 기술 보강 3건(`#B-1 ~ #B-3`)을 한 번의 완결된 Stage 29(`L4`)로 통합 구현하여, 플레이어가 생애 전반에 걸쳐 고유 이름을 가진 전우·스승·정적·배우자·자녀와 호흡하고, 가혹 행성·크리그·전선의 청년 필멸자도 황혼의 병상(45세+)에 닿기 전 존엄한 사선 분기를 겪도록 완성하는 것이 목표였다.

### 착수 전 사용자 합의 6대 결정 (`/grill-me`)
1. **통합 범위 (`L4`):** `29-A`(`state.bonds`, `SAVE_VERSION 5 -> 6`) + `29-B`(`dyn_youth_fatal_stand`, `age < 45`) + `29-C`(기존 인연 사건·연대기·부고 리트로핏 + `bonds_youth_s29.js` 소규모 연대기 팩 14건) + `29-D`(경량 기술 마감 3건) 전 트랙 일괄 실행.
2. **인연 슬롯 및 명명 고증 (`29-A`):** 11개 인물 슬롯(`bond_childhood_friend`, `bond_comrade`, `bond_guard_comrade`, `bond_battle_brother`, `bond_ordo_partner`, `bond_void_companion`, `bond_heretic_pact`, `bond_mentor`, `bond_rival`, `bond_family`, `bond_heir`) + 4개 상태 전이 슬롯(`bond_fallen_comrade`, `bond_mentor_legacy`, `bond_rival_resolved`, `bond_oath_fulfilled`) 자동 인명 승계. 크리그 출생자(`homeWorldId === "krieg"`)는 `병사 DK-XXXX-XX`, 아스타르테스는 `형제 <남성명>`, 비크리그 후계자(`bond_heir`)는 주인공 성씨 계승, 동일 생애 내 중복 이름 회피.
3. **청년 치명상 임종 분기 (`29-B`):** 14~44세(`14 <= age < 45`) 필멸자(크리그/가혹/데스/전장/야만/언더하이브 행성 또는 전선/군사 직군) 대상 생애 1회 `dyn_youth_fatal_stand`. `advanceQuarter` 이중 발동(분기 중상 `1 <= wounds <= 25` OR 분기 환경·마모 치명상 `wounds <= 0` 1회 `wounds = 1` 구제)하되, 사건 선택지 직접 즉사(`outcomeChronicle.js`)는 치명성 보존. 3대 배경 변주(크리그 진흙 참호 / 제국 야전 의무소 / 가혹 현장·보이드·이단 중립), 2지선다(`[강인 판정]` 표준 `-10`/그림다크 `-20` · 대성공 시 `battle_hardened` + 무조건 비평화 즉사), `isCrisisBrink: true`(`isHonorableEnding` 미사용), 45세+ `dyn_twilight_bedside`와 **10년 쿨다운**(`age - youthFatalStandAge >= 10`) 적용.
4. **UI · 스크린 리더 접근성:** `DossierPanel` 기존 `#tag-cloud` 칩 내부에 `라벨: 이름` 인라인 표시(**추가 헤딩 0건**), `ObituaryModal` 인연 기록 줄(`라벨(이름)`), `HallOfSoulsApp` 상세·요약 복사(`HallEntry.bonds` 새니타이징 최대 15키), `chronicleText.ts` `.txt` 내보내기 연동.
5. **서사 리트로핏 & 소규모 연대기 팩 (`29-C`):** 기존 인연 사건 27건(`bonds_s21_6.js`, `bonds_everyday_s27.js`, `lifecycle_elder.js`) + 기존 인연 연대기 24건(`bonds_s21_6.js`, `bonds_everyday_s27.js`, `lifecycle.js`) + `endings.js` 15종 인연 에필로그에 `{bond_<slot>[:조사]}` 통합 + 신규 연대기 14건(`src/data/chronicles/bonds_youth_s29.js`: 고유 인명 6 + 청년/크리그/전선 4 + 그림다크 비치명 4).
6. **경량 기술 마감 3건 (`29-D`):** `regressionGate_s24_27.mjs` 4-변형 동적 작전 린터(`isOgryn`, 비혈전유희 `isTerraOrMars`) + `audit-health.mjs` 자율 전직/행동/이동 직후 `sampleNewLogs` 연결; Gate 1 `BaseLayout.astro` CSS 4모듈 ESM 로드 완전성·`global.css` 선행 순서 단언; 정적 아일랜드(`HallOfSoulsApp.tsx`, `CodexExplorer.tsx`, `codexMeta.ts`) 잔여 `any` 제거 -> **`src/` 전체 `any` 0건**.

---

## 2. 구현 내역 요약 (`29-A` ~ `29-D` + Round 1 감사 해소 · 달성도 100%)

### 2.1 `[29-A]` `state.bonds` 고유 인명 슬롯 & `SAVE_VERSION 5 -> 6`
* **`src/engine/formatters.js` (922줄 · `31.6KB`):** `SAVE_VERSION = 6`, `BOND_TAG_KEYS`(15종), `BOND_ALLOWED_JOSA_PAIRS`(10종, `과/와` 포함), 프로토타입 오염 방어(`Object.prototype.hasOwnProperty.call`) 적용 `formatBondTagLabel`, 비폭력·평화 사인 단일 정본(`PEACEFUL_DEATH_RE`, `NON_VIOLENT_DEATH_RE`, `isNonViolentDeathCause`) 신설.
* **`src/engine/narrativeMemory.js` (942줄 · `34.3KB`):** `BOND_TRANSITION_SOURCES`(11->4 전이 맵), `BOND_FALLBACK_NOUNS`, `generateBondName`(크리그 `homeWorldId === "krieg"` 단일 기준 `병사 DK-XXXX-XX`, 아스타르테스 `형제 <남성명>`, 후계자 성씨 계승), `ensureBondName`, `syncBondsBeforeOutcomeText`(제거 원천 `remSet` 우선 갱신 승계로 두 번째 전우 전사 시 최신 인명 반영), `cleanupRemovedBonds`, `sanitizeAndBackfillBonds`, `resolveBondText`, `resolveEventBonds`.
* **`src/engine/stateLifecycle.js` (525줄 · `23.0KB`) & `outcomeChronicle.js` (628줄 · `23.6KB`) & `createEngine.js` (1,510줄 · `57.5KB`):** `bonds: {}`·`usedYouthFatalStand`·`youthFatalStandAge` 초기화, `SAVE_VERSION 5 -> 6` 기존 `bond_*` 태그 자동 백필, `dispatchPending` 사건 치환 및 `applyOutcome` 태그 갱신 -> 결과 치환 -> 제거 정리 파이프라인 구축.
* **UI · 스토리지 · 기록서 (`DossierPanel.tsx`, `ObituaryModal.tsx`, `HallOfSoulsApp.tsx`, `src/lib/storage.ts`, `src/lib/chronicleText.ts`):** 추가 헤딩 없이 인라인 인명 표시, `HallEntry.bonds` 새니타이징(`!rawTagSet.has(k)` 엄격 필터로 `tags: []` 고아 키 차단), 백업/복원 무손실 보존 및 `.txt` 기록서 반영.

### 2.2 `[29-B]` 청년 치명상 임종 분기 (`dyn_youth_fatal_stand`, `age < 45`)
* **`src/engine/endings.js` (1,410줄 · `84.3KB`):** `createYouthFatalStandEvent(state)` 신설 — 정본 `computeHabitat(state, career, world, tagSet)`·`computeLifeRealm(state, career, world, tagSet)` 기반 `isHeretic`/`isKrieg`/`isFrontline` 정밀 격리, 크리그 진흙 참호(비타-움 정합 · `"진흙에 꽂힌 라스건 총신"` · 공식 출처 `Imperial Armour: Siege of Vraks / Only War / Codex: Astra Militarum`) / 제국 야전 의무소 / 가혹·보이드·이단 중립 3변주 구현, SR 중복 낭독 제거, `buildBondEpilogueLine` 15종 인연 에필로그(이중 접두어 `"전우 형제"`/`"전우 병사"` 차단) 및 `PEACEFUL_DEATH_RE` 단일 기준 연동.
* **`src/engine/createEngine.js` & `narrativeMemory.js`:** `advanceQuarter` 이중 발동(분기 치명상 1회 구제 `wounds = 1` 및 중상 `1 <= wounds <= 25`), `dyn_twilight_bedside` 10년 쿨다운 적용, `buildQuarterlyWoundsDeathCause` 45세 미만 `"영면"` 제거(`끝내 기동이 정지됨` / `끝내 스러짐`).

### 2.3 `[29-C]` 기존 인연 서사 리트로핏 & `bonds_youth_s29.js` 연대기 팩 (+14건)
* **기존 사건 27건 리트로핏:** `src/data/events/themes/bonds_s21_6.js`(12건), `bonds_everyday_s27.js`(12건), `lifecycle_elder.js`(3건) — `{bond_<slot>[:조사]}` 적용 및 다중 인연 전이 오지칭 차단(`ev_s3_bond_comrade_fate`, `ev_bond_comrade_sacrifice`).
* **기존 연대기 24건 리트로핏:** `src/data/chronicles/bonds_s21_6.js`(8건), `bonds_everyday_s27.js`(10건), `lifecycle.js`(6건).
* **신규 연대기 14건 (`src/data/chronicles/bonds_youth_s29.js` · `CHRONICLES 1,071 -> 1,085`):** 고유 인명 체감 6건(`ch_s29_bond_01~06`, `priority: 3` · 모티프 차별화 · `"리카프"` 표기 통일 · 연령/계급/직군 가드 완비) + 청년 전선·크리그·가혹 행성 생존 4건(`ch_s29_youth_01~04`, `priority: 3`) + 그림다크 전용 비치명 마모 4건(`ch_s29_grim_01~04`, `priority: 2`, `wounds: -2 ~ -1`).

### 2.4 `[29-D]` 경량 기술 마감 3건 & QA/테스트 강화
* **B-1:** `scripts/qa/regressionGate_s24_27.mjs` 동적 작전 린터 4-변형(`std`, `alt`, `ogryn`, `sol_non_bg`) 확장 + Stage 29 전수 회귀 가드(`skitarii@mars`, 이단/비군사/외지 방문자 크리그 격리, 두 번째 전우 전사 승계, 45세 미만 비평화 사인, 10년 쿨다운) 추가; `scripts/audit-health.mjs` 자율 전직/행동/이동 직후 `sampleNewLogs` 연결 + 60영혼 백업 `bonds` 심층 비교 추가.
* **B-2:** `scripts/qa.mjs` Gate 1에 `BaseLayout.astro`의 `src/styles/*.css` 4모듈 로드 누락 및 `global.css` 선행 순서 단언 추가; Gate 3B에 `{bond_*}` 문법 검증 + 전 연대기/사건 의미 태그 보장 검증(`194 valid bond tokens, semantic tag-check OK`) 추가; Gate 6 비폭력 사인 집계에 `Engine.isNonViolentDeathCause` 적용.
* **B-3:** `src/components/hall/HallOfSoulsApp.tsx`, `src/components/codex/CodexExplorer.tsx`, `src/lib/codexMeta.ts`의 잔여 `any` 전량 제거 -> **`src/` 전체 `any` 0건** 달성 (`rg ": any\b|\bas any\b" src/` 0건).
* **Vitest (+3테스트 -> 44/44 PASS):** `tests/game-mechanics.test.tsx`(21개, `state.bonds` 명명·v5->v6 백필·전이·`dyn_youth_fatal_stand` 3변주·10년 쿨다운·Round 1 회귀) + `tests/chronicle-hall.test.tsx`(10개, 인라인 UI·기록서·부고·전당 백업/고아 `bonds` 제거).

---

## 3. 최종 검증 지표 (0오류 · 0경고)

* **정적 타입 & `src/` 전체 `any` 0건:** `rg ": any\b|\bas any\b" src/` -> **0건**; `npm run typecheck` (`astro sync && tsc --noEmit`) -> **0오류**.
* **`npm run verify`:**
  * **QA 6대 게이트:** 0오류 (`15 core, 71 events, 32 chronicles, 12 engine, 4 styles, 9 scripts, 5 tests, glossary=48; maxCore=67.2KB, maxEngine=84.3KB, maxEv=79.4KB, maxCh=50.5KB, maxCss=19.6KB, maxQaTest=80.4KB`; Gate 3B `194 valid bond tokens, semantic tag-check OK`; Gate 6 300생애 `maxRepeat=2, youthStands=72, bondLeaks=0, chronDup(perLife=12.4%, mortal=9.6%)`).
  * **`audit-health.mjs` (200생애 · seed `4072574561`):** PASS (`standard=100, grimdark=100, crashes=0, softlocks=0, bondLeaks=0, actions=530, travels=170, maxLog=215<=260, maxSr=338<=400, maxAdultQ=13<=18, maxCentQ=14<=18, hallOK=200/200, hall60=321.0KB<=1024KB, backupOK=60/60, apexProbes=8/8, maxSave=548.5KB<=2048KB, nearLimit=0`).
  * **Vitest 5 (`npm test`):** **3파일 44/44 PASS** (`a11y-core` 13 + `game-mechanics` 21 + `chronicle-hall` 10, stderr 경고 0건).
  * **Astro 7 빌드 & Gate 8 (`qa:dist`):** 9페이지 정적 빌드 성공(`2.86s`), `codexOverviewJS=0KB`, `narrativeLeaks=0`, `engineLeaks=0`, `glossaryProseInGame=0`.
* **`npm run qa:deep && npm run coverage`:** ALL 7 QA GATES **0오류** (`2,466 req specs` 도달성, `91/91` 직군 매칭, 120 승급 간선 0데드락, 1,500 표준 생애 `youthStands=332, bondLeaks=0, maxRepeat=2, chronDup(perLife=13.0%, mortal=10.1%)`, 성향 비교 `H=43/45, D=43/45, R=42/45`, 300 그림다크 생애 `medAge=37, violent=90%, standardLeaks=0`).

---

## 4. 3인 독립 읽기 전용 감사 기록 (Round 1 적발 -> Round 2 만장일치 `PASS`)

| 감사관 (읽기 전용 `enable_write_tools: false`) | Round 1 | Round 2 | 적발 및 해소 내역 |
| --- | :---: | :---: | --- |
| **`iv_lore_auditor`** | `FIX_REQUIRED` (P0: 2, P1: 2, P2: 4) | **`PASS`** (`P0=0, P1=0`) | `endings.js` `computeHabitat`/`computeLifeRealm` 인자 역전 및 크리그/전선/이단/보이드 라우팅 격리, `narrativeMemory.js` 외지 방문자 `DK-` 오부여 차단, `"참호의 십자가"` -> `"진흙에 꽂힌 라스건 총신"`·공식 `source` 교체, `bond_fallen_comrade` 이중 접두어 제거, `bonds_youth_s29.js` 조건·고증 보강 전량 해소. Round 2 P2 1건(`레카프 -> 리카프`) 즉시 반영 완료. |
| **`iv_prose_a11y_critic`** | `FIX_REQUIRED` (P0: 2, P1: 4, P2: 6) | **`PASS`** (`P0=0, P1=0`) | `ev_s3_bond_comrade_fate`/`ev_bond_comrade_sacrifice` 다중 전이 오지칭 차단, `createYouthFatalStandEvent` 선택지 0 SR 중복 낭독 제거, `ch_s29_bond_01`/`02`/`05`/`06` 모티프 차별화·보편화·연령/계급 가드 및 `ch_s29_bond_03`/`04` 연령 상한 전량 해소. Round 2 P2 1건(`레카프 -> 리카프`) 즉시 반영 완료. |
| **`iv_redteam_reviewer`** | `FAIL` (P0: 0, P1: 3) | **`PASS`** (`P0=0, P1=0`) | `computeHabitat`/`computeLifeRealm` 인자 복원 + `skitarii@mars` 회귀 단언, `storage.ts` `tags: []` 고아 `bonds` 제거 + 60영혼 백업 `bonds` 비교, `PEACEFUL_DEATH_RE`/`isNonViolentDeathCause` SSOT 신설 및 45세 미만 `"영면"` 제거, Gate 3B 의미 태그 검증 전량 해소. Stage 30+ 구조적 리스크 2건 도출(아래 5장 및 `PROJECT_GUIDE.md` 6.2절 승격 완료). |

---

## 5. Stage 30+ 이관 사항 (`PROJECT_GUIDE.md` 6.2절 유실 차단 승격 완료)

1. **구조적 리스크 #1 (우선 검토 권장) — Gate 1 경고선(`95KB / 1,950줄`) 근접 핵심 파일 선제 분할:**
   * `tests/game-mechanics.test.tsx` (`1,808줄 / 80.4KB`, 경고선 `1,950줄`까지 142줄 잔여) -> 도메인 분리 권장.
   * `src/engine/endings.js` (`84.3KB / 1,410줄`, 경고선 `95KB`까지 10.7KB 잔여) -> `crisisEndings.js` / `obituary.js` 2분할 시 `scripts/qa.mjs`(Gate 2) 및 `scripts/qa/distGate.mjs`(Gate 8)의 12모듈 -> 13모듈 화이트리스트 동시 갱신 필수.
   * `scripts/qa.mjs` (`76.5KB / 1,680줄`) 및 `scripts/qa/regressionGate_s24_27.mjs` (`61.8KB / 1,030줄`, 파일명 `s24_27` vs 실범위 `Stage 24~29` 불일치 정리).
2. **경량 보강 후보 #2 — Gate 3B `{bond_*}` 의미 검증 비정형 텍스트 경로 확장:**
   * 현재 `DATA.EVENTS`(`title`/`text`/`choices[].label`/`choices[].*.text`)와 `DATA.CHRONICLES` 검증에 더해, 향후 도입에 대비해 `choices[].*.instantDeath`, `textVariants`/`leadVariants`, `DATA.TIMELINE`까지 순회 확장 권장(~15줄).
