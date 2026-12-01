# 1 / QUADRILLION : IMPERIALIS VITA — 완료 로드맵 · 감사 아카이브 (Stage 27)

> 본 문서는 100% 완료·검증·3인 독립 읽기 전용 감사 전원 `PASS`(`P0/P1/P2=0`)·`main` 병합까지 마감된 **Stage 27 (트랙 C: QA·테스트·엔진 분할 · 상시 게이트 승격 & 콘텐츠 공백 보강)**의 합의 결정, 구현 내역(`C-1` ~ `C-3`), 최종 정량 검증 결과, 3인 독립 감사 Round 1~3 해소 기록 및 차기 검토용 보류 후보를 무손실 보존하는 아카이브다.
> 본 단계 완료로 **Stage 25(트랙 A) -> Stage 26(트랙 B) -> Stage 27(트랙 C)** 3대 마스터 트랙이 **100% 완료**되었으며, 원본 계획서 [`PLAN_STAGE25_27_OVERHAUL.md`](./PLAN_STAGE25_27_OVERHAUL.md)도 함께 아카이브로 이관되었다. 현행 기준 문서는 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md)를 참조한다.

---

## 1. 배경 · 목표 및 착수 전 합의 설계 7대 결정 (트랙 C — `L3`)

Stage 24~26 감리에서 도출된 **단일 파일 비대화(`scripts/qa.mjs` 163.9KB, `tests/game-a11y.test.tsx` 107.1KB, `createEngine.js` 1,925줄 경고선 직전, `chaos_ranks.js` 89.1KB)**와 **상시 QA 맹점**(미지원 `req` 키·데드 필드·실 SR 길이·Hall 왕복·성인 무사건 공백 `maxAdultQuietQ`), 그리고 `iv_coverage_planner`가 식별한 **5대 콘텐츠 공백**(Tier 2~4 빈번 중견 직군·공허 6초점/3성향·23~45세 비민간 중견기·M41 초중반 시대극·비전투 일상/인간관계 2막·무명 핵심 행성 및 오펠리아 VII 모성)을 일괄 해소하는 것이 목표였다.

### 착수 전 사용자 합의 7대 결정 (`/grill-me`)
1. **실행 범위:** 트랙 C 코어(`C-1` ~ `C-3`)에 집중하고, 기존 계획서 3.4절의 후순위 항목(`[B-3b]` `state.bonds` 고유 인명 슬롯, 45세 미만 단명/크리그 청년 치명상 임종 분기)은 범위 외로 유지해 `PROJECT_GUIDE.md` 6장에 유실 없이 보존한다.
2. **체크포인트 리듬:** `[C-1]` 완료 후 체크포인트 커밋(`81af38d`) -> `[C-2 ~ C-3]` 완결 -> `npm run verify` + 3-시드 최악 스트레스 + `npm run qa:deep && npm run coverage` -> 3인 독립 읽기 전용 감사 만장일치 `PASS` -> 문서 동기화·아카이브 이관 -> 최종 커밋·`git push origin main`.
3. **`maxAdultQuietQ <= 18` 하드 게이트:** `scripts/audit-health.mjs` 하드 실패 게이트를 콘텐츠 확충 + `centenarianOps.js` 21종 확장(조기 `daemon_prince`, 비테라 `custodes`, 100세+ 암살청, 암흑가/원로 가드 정밀화) + 성인기 완만 피티(`quietAdultQuarters`)로 충족한다.
4. **행성 공백 팩 정밀 선정:** 실측 최빈약 행성 기준으로 `generic_hive`(2), `generic_knight`(2), `generic_paradise`(2), `ophelia7` `anyHomeWorlds: ["ophelia7"]`(2)의 `+8사건 / +8연대기` 구성.
5. **중견 직군 팩 확장:** 기존 계획 14사건에 실측 최하위 2직군(`ecclesiarchy_cardinal` 1, `tempestus_prime_cmd` 1)을 추가해 `mid_ranks_s27.js`를 `+16사건 / +16연대기`로 확정(`C-2 ~ C-3` 합계 **`+62사건 / +60연대기`**, 이 중 `grimdark` 전용 연대기 14건).
6. **`TAG_LABELS` 230종 동결:** 신규 태그를 추가하지 않고 기존 인연 2막·12종 후천 특성(`removeTags` 치유/극복 + `critSuccess`/`critFail` 승화) 및 기존 이력 태그 회수를 극대화한다.
7. **완료 아카이브 정책:** `docs/archive/ROADMAP_STAGE27.md` 작성, `docs/PLAN_STAGE25_27_OVERHAUL.md`의 `docs/archive/` 이동, `PROJECT_GUIDE.md`·`README.md`·`STRUCTURE.md` 동기화(성급한 `PLAN_STAGE28` 미생성).

---

## 2. 구현 내역 요약 (`C-1` ~ `C-3` · 달성도 100%)

### 2.1 `[C-1]` QA·테스트·엔진 분할 & 상시 게이트 승격 (체크포인트 `81af38d` + 감사 보강)
* **엔진 12모듈 무순환 분리:** `src/engine/createEngine.js`(`1,925줄 / 75.1KB` -> **`1,452줄 / 55.6KB`**)에서 `applyOutcome` / `applyChronicle` 경계를 **`src/engine/outcomeChronicle.js`**(`611줄 / 22.9KB`)로 추출하고 Gate 2(`scripts/qa.mjs`) 및 Gate 8(`scripts/qa/distGate.mjs`) 12모듈 격리 목록에 동시 등록.
* **QA 회귀 게이트 2분할 & 용량 감시 확대:** `scripts/qa.mjs`(`163.9KB / 3,074줄` -> **`70.2KB / 1,527줄`**)에서 Stage 17~27 회귀 테스트를 **`scripts/qa/regressionGate_s17_23.mjs`**(`61.6KB / 1,088줄`)과 **`scripts/qa/regressionGate_s24_27.mjs`**(`45.7KB / 772줄`)로 2분할. Gate 1(`scripts/qa.mjs`)과 `[Size Watch]`(`scripts/audit-health.mjs`)가 `scripts/**/*.mjs`와 `tests/**/*.{ts,tsx}`까지 상시 감시하도록 확장(`maxQaTest=70.2KB`, `nearLimit=0`).
* **Vitest 3도메인 분할 (`37 -> 39 tests`):** 단일 `tests/game-a11y.test.tsx`(`107.1KB`) + `stage26-chronicle-hall.test.tsx`를 `tests/_helpers.ts`(공용 헬퍼) + `tests/a11y-core.test.tsx`(13테스트, Stage 27 C-1 포커스/AccName/5섹션 외부 링크 게이트 포함) + `tests/game-mechanics.test.tsx`(18테스트, Stage 27 C-2 동적 작전·암살청 총수·암흑가 제외·성인 피티 포함) + `tests/chronicle-hall.test.tsx`(8테스트)로 재편.
* **TypeScript 계약 정밀화:** `src/components/game/types.ts`의 `RollMeta`(`statKey`), `AcquiredTraitSummary`(`key`), `ContextualCareerOption`, `ContextualActionOption`, `TravelWorldOption`, `TravelProfile`, `ContextualOptions`를 실제 엔진 계약과 100% 정합화해 `AutonomousPanel.tsx`·`GameApp.tsx`·`RecentChronicleList.tsx`·`FullChronicleView.tsx`·`ObituaryModal.tsx`에 연동(`tsc --noEmit` 0오류).
* **상시 회귀 게이트 6종 승격:**
  1. Gate 4 **미지원 `req` 키 정적 화이트리스트(`SUPPORTED_REQ_KEYS`)** 및 데드 필드 가드(`EVENTS` `.filter` 금지, `TIMELINE` `.req` 금지).
  2. Gate 3 동적/데이터 스캔에 `이(가)`, `은(는)`, `(으)로`, `승인 승인`, `시련] 시련`, 미치환 `{bond_...}` 잔존 0건 차단 패턴 추가.
  3. Gate 4 Stage 27 동적 작전 린터(`regressionGate_s24_27.mjs`): `centenarianOps.js` 전 21개 템플릿 × 3연령대(35/65/120세) × `std`/`alt` 조건부 분기 + 11종 대표 아키타입 라이브 실행(금지어·장식 기호·중복 어휘·`"장수기"` 누수·`grand_master_of_assassins` 현장 제외·`chaos_champion` 문구·`hive_crime_lord`/`underhive_boss` 제국 관료 작전 제외).
  4. Gate 6 연대기 반복률 이중 게이트(`perLifeChronDupRate <= 28%` AND `mortalChronDupRate (<100y) <= 22%`, `raw` 병기) 및 사건 결과 로그 `eventTitle` 보존율 `100%`.
  5. Gate 7E(`scripts/qa/careerGate.mjs`): `DATA.TIMELINE`의 `filter` 조건(`parentReq = ev.req || ev.filter`) 및 `onJoin.addTags` 자동 병합 경로 포함 전수 누수 검증(`ev_blank_recruit` 기계교 누수 동시 교정).
  6. `scripts/audit-health.mjs`: `maxAdultQuietQ <= 18` 하드 게이트, 실 SR `<li>` 합산 길이(`<= 360`), `maxLogChars <= 260`, 매 생애 마감 `saveToHall -> sanitizeHallEntry` 왕복 무손실 검증(`hallRoundTripOK=200/200`).

### 2.2 `[C-2]` 콘텐츠 공백 보강 1차 팩 (`+34사건 / +32연대기` + 장수기 21종 + 성인 완만 피티)
* **중견 10직군 + 배신자 50~99세 (`src/data/events/careers/mid_ranks_s27.js` +16 / `src/data/chronicles/mid_ranks_s27.js` +16, `grimdark` 4건):** `rt_seneschal`(3), `guild_artisan`(2), `guild_magnate`(2), `underhive_boss`(2), `inquisition_interrogator`(2), `primaris_psyker`(1), `skitarii_marshal`(1), `renegade_marine` 50~99세(1사건+3연대기), `ecclesiarchy_cardinal`(1+1), `tempestus_prime_cmd`(1+1).
* **동적 작전 풀 확장 & 성인 완만 피티 (`src/engine/centenarianOps.js` `16 -> 21종`, `createEngine.js`, `stateLifecycle.js`):**
  * 비테라 파견 쿠스토데스 실드-호스트, 100세+ 암살청 요원 2종, 카오스 비밀 결사 2종(야만 행성/오그린 호환 분기) 추가 및 전 21개 템플릿에 명시적 `earlyTitle`/`earlyCategory` 부여. `isGrandMasterAssassins`·`isUnderworld`(`actionGroup === "ganger"` / 암흑가 3직군) 가드 정밀화.
  * `state.quietAdultQuarters` 기반 성인기 완만 피티 도입(적격 정적 풀 존재 시 10Q 이후 확률 점증, 16Q 이내 자연 발동 — 빈 풀 은폐 금지).
  * `src/data/chronicles/careers.js`의 Tier 5 데드 매칭 3건(`ch_job_admin_1`, `ch_job_mechanicus_1~2`) 해소 및 `ch_job_admin_1`의 pre-745.M41 타이라니드 시대착오 교정.
* **공허(`habitat: "void"`) 초점·성향·원로 팩 (`src/data/events/themes/void_focus_align_s27.js` +10 / `src/data/chronicles/void_lifecycle_s27.js` +8, `grimdark` 2건):** 공허 6대 초점 환류(6), 3대 성향 함상 딜레마(3), 공허 원로·선원 씨족 승계(1).
* **23~45세 비민간 중견기 팩 (`src/data/events/themes/lifecycle_mid_s27.js` +8 / `src/data/chronicles/lifecycle_mid_s27.js` +8, `grimdark` 2건):** 기계교 테크프리스트(순수 사유 의식·도제 지도), 소로리타스/국교회(신앙 권태·수련생 순찰), 퀘스토리스 나이트(스론 메카니쿰), 나비스 노빌리테 항법사(혈통 감사), 크리그/야만·데스월드 토박이 생존자, 카오스 워밴드 중견 간부.

### 2.3 `[C-3]` 콘텐츠 공백 보강 2차 팩 (`+28사건 / +28연대기` + `leadVariants` 16건 + `chaos_ranks.js` 선제 2분할)
* **M41 초중반(`139~754.M41`) 시대극 팩 (`src/data/events/themes/eras_m41_early_s27.js` +8 / `src/data/chronicles/eras_m41_s27.js` +10, `grimdark` 2건):** 고딕 전쟁 포트 모 조선소(`139~151.M41`), 고딕 전후 블랙스톤 잔해(`152~237.M41`), 콜룸누스 위어드와아아! 병참선(`260~275.M41`), 오르도 말레우스 검문(`305~385.M41`), 마카리우스 성전·전후기 십일조(`395~420.M41`), 수치의 달들 검열 일지(`447~540.M41`), 다모클레스 만 타우 물 카스트 전단(`735~746.M41`), 베헤모스 직후 동부 변경 피난선(`745~754.M41`).
* **비전투 인간관계 2막 · 일상 경제 팩 (`src/data/events/themes/bonds_everyday_s27.js` +12 / `src/data/chronicles/bonds_everyday_s27.js` +10, `grimdark` 2건):** 기존 인연 2막 6종(`bond_family`, `bond_heir` 14세 진로 `34세+/10년+`, `bond_ordo_partner`, `bond_void_companion`, `bond_mentor`, `bond_rival`) + 일상 경제·축일·건강·문화 6종(임대료/식수 할증, 생귀날라, 차용증 감사, 이발외과의 해독, 중고 데이터 슬레이트, 심야 리카프 찻집).
* **무명 핵심 행성 & 오펠리아 VII 모성 팩 (`src/data/events/worlds/worlds_gap_s27.js` +8 / `src/data/chronicles/worlds_gap_s27.js` +8, `grimdark` 2건):** `generic_hive`(2), `generic_knight`(2), `generic_paradise`(2), `ophelia7` `anyHomeWorlds: ["ophelia7"]`(2 — 콘벤트 상크토룸·시노드 미니스트라).
* **`leadVariants` 16건 확장 & `chaos_ranks.js` 선제 2분할:** `focus.js`(12건) + `alignment_axes.js`(4건)에 출신/신분/거주 공간 조건부 도입부 `leadVariants` 추가; 95KB 근접했던 `chaos_ranks.js`(89.1KB)를 `chaos_mortal.js`(7건)와 `chaos_transhuman.js`(13건)로 선제 분할.

---

## 3. 최종 검증 지표 (0오류 · 0경고)

* **`npm run verify`:**
  * **QA 6대 게이트:** 0오류 (`15 core, 71 events, 31 chronicles, 12 engine, 9 scripts, 5 tests, glossary=48`; `maxCore=67.2KB`, `maxEngine=70.4KB`, `maxEv=79.4KB`, `maxCh=50.5KB`, `maxQaTest=70.2KB`, `Gate 4P` 22페르소나 × 2난이도 + 500조합 퍼저 `collisions=0, fuzzLeaks=0, minChroniclePool=12 >= 8`).
  * **`audit-health.mjs` (랜덤 시드 `1123854404` + 최악 3시드 `2796163052`, `2089875799`, `3657172882` × 200생애 = 800생애):** 전 4시드 `crashes=0, softlocks=0, emptyOutcomes=0, silentChoices=0, migrateFailures=0, unknownIdWarnings=0, incorruptibleLeaks=0, nearLimit=0, apexProbesOK=8/8, hallRoundTripOK=200/200`; **`maxAdultQuietQ = 14, 14, 14, 13 (<= 18 하드 게이트 전량 통과)`**; `maxLogChars <= 217 (<= 260)`, `maxSrItemChars <= 223 (<= 360)`.
  * **`tsc --noEmit`:** 0오류.
  * **`npm test` (Vitest 5):** **3파일 39/39 PASS** (stderr 경고 0건).
  * **`npm run build && npm run qa:dist` (Gate 8):** Astro 9개 라우트 정적 빌드 성공, `codexOverviewJS=0KB`, `narrativeLeaks=0`, `engineLeaks=0`, `glossaryProseInGame=0`.
* **`npm run qa:deep && npm run coverage`:**
  * **QA 7대 게이트 (심층):** 0오류 (`Gate 7A/7B`: 92노드 · 78 `anyPastCareers` · `2,452 req specs` 도달성 증명 · `91/91` 직군 매칭; `Gate 7D`: 120 승급 간선 0데드락; `Gate 7E`: 899건 `forceCareer=18 / closedVow=4 / variants=96` 누수 0건).
  * **1,500생애 심층 시뮬레이션:** `maxRepeat=2`, `nihilusMismatch=0`, `childStuck=0`, `reachedCareers=69/91`, `eventTitlePreserved=100.0%`, `chronDup(perLife=12.1%, mortal=9.7%, raw=22.8%)`, `Align(H=500, D=494, R=462, N=44)`.
  * **그림다크 300생애 프로브:** `medAge=42, violent=83%, grimdarkEvents=750, reachedCareers=54/91, standardLeaks=0`.
  * **코퍼스 총계:** `WORLDS=23, ORIGINS=11, TRAITS=12, CAREERS=91 (+child), CHAPTERS=9, CHARACTERS=28 (100%), TIMELINE=29, EVENTS=870 (w/TL=899), CHRONICLES=1,071, GLOSSARY=48, TAG_LABELS=230`.

---

## 4. 3인 독립 읽기 전용 감사 및 해소 기록 (Round 1 -> Round 3 만장일치 `PASS`)

| 감사관 (읽기 전용 `enable_write_tools: false`) | Round 1 | Round 2 | 핵심 적발 및 해소 내역 | 최종 판정 (Round 3) |
| --- | :---: | :---: | --- | :---: |
| **`iv_redteam_reviewer`** | `FIX_REQUIRED` (P1 3, 리스크 2) | `FIX_REQUIRED` (P1 2) | **R1:** `centenarianOps` 명시적 `earlyTitle`/`earlyCategory` 및 암살청 총수 가드, Gate 7E `TIMELINE` `filter` 강제 + Gate 4 데드 필드 차단, `types.ts` 계약 정합화, `regressionGate` 2분할 + 스크립트/테스트 용량 감시, Gate 6 중복률 이중화.<br>**R2:** `centenarianOps` `isUnderworld` 실존 암흑가 3직군 판별 수정 + 관료/궁정 작전 3종 배제, `regressionGate_s24_27.mjs` 실제 op ID·2-변형 전 분기·`owner` 인자·`"필멸의 굴레"` 단언·암흑가 라이브 프로브 보강. | **`PASS`** (`P0=0, P1=0`) |
| **`iv_lore_auditor`** | `FIX_REQUIRED` (P0 3, P1 7, P2 12) | `FIX_REQUIRED` (P1 7, P2 6) | **R1:** 테라 홀리 시노드 vs 오펠리아 VII 콘벤트 상크토룸/시노드 미니스트라 분리, 템페스투스 발키리/그라브-슈트 강하, M41 초중반 연대·출처 및 `ch_job_admin_1` 타이라니드 시대착오 교정, 크리그/STC/스콜라스티카 사이카나/스론 메카니쿰/기억 소거 초인 배제, `focus`/`alignment_axes` `leadVariants` 정합화.<br>**R2:** `eras_m41_early_s27` 7건 크리그/오그린/상류 이하 가드, `ev_s27_era_05` 마카리우스 400.M41 연대 문구, `bonds_everyday_s27` 기계교·신분 가드, `void_lifecycle_s27` 니힐루스·초인 가드, `lifecycle_mid_s27` 스키타리·데스월드·상위직 가드, `worlds_gap_s27` 최고위/기계화 가드, `ch_s27_era_05` `maxYear: 264` 등 P1 7건·P2 6건 전량 해소. | **`PASS`** (`P0=0, P1=0, P2=0`) |
| **`iv_prose_a11y_critic`** | `FIX_REQUIRED` (P0 5, P1 9, P2 3그룹) | `FIX_REQUIRED` (P1 4, P2 6) | **R1:** `focus`/`alignment_axes` `leadVariants` 접속 자연화, `ev_s27_bond_09` Choice 2 무료 채무 삭제 역전 해소, `eras_m41_early_s27` 긍정 특성 13->3건 절제, `silver_tongue` 8중 복제 해소 및 `imperial_debt` `critFail` 전용화, `mid_ranks_s27` 긴 선택지 간결화, `ev_s27_world_07` 접속 보정, Vitest `document.body.focus()`·5섹션 순회·`emperor_blessed` 경고 0건.<br>**R2:** `ev_s27_bond_02` 14세 시간축(`34세+/10년+`), `void_focus_align_s27` 5건 상·하위 신분/함상 군율 중립화, `lifecycle_mid_s27` 중견기 상한 및 크리그/야만/데스월드 토박이 한정, `worlds_gap_s27` 3건 최고위·기계화 배제, `ch_s27_void_04/06`·`ev_s27_void_06/10`·`mid_ranks_s27` 조사/용어 통일 등 P1 4건·P2 6건 전량 해소. | **`PASS`** (`P0=0, P1=0, P2=0`) |

---

## 5. 차기 검토 보류 후보 (`PROJECT_GUIDE.md` 6장 승격 완료)

본 아카이브에만 고립되지 않도록 아래 항목을 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) 6장에 전량 승격 기록하였다.
1. **`[B-3b]` 인연 고유 이름 슬롯 (`state.bonds`):** `DATA.NAMES` 기반 동료·스승·배우자·자녀·정적 고유 인명 생성 및 `{bond_*}` 치환.
2. **단명·크리그 청년 전용 치명상 임종 분기:** 45세 미만 가혹 행성·크리그 단명 생애용 1회성 최후 결단("야전 의무소/참호의 마지막 호흡").
3. **연대기 미지원 필드(`ch.filter` / `ch.effect.addTags`) Gate 4 차단 통일** (Red-Team Round-2/3 구조 리스크 #2).
4. **`DossierPanel.tsx` / `ActiveEventPanel.tsx` `types.ts` 계약 완결 & `src/styles/global.css`(1,992줄) 도메인 분할** (Red-Team Round-2/3 구조 리스크 #1).
5. **`scripts/audit-health.mjs` 확장 계측:** 101세+ 전용 `maxCentenarianQuietQ` 지표 · 60-soul 누적 Hall round-trip · 실 DOM 근사 SR `<li>` 길이 계측 승격.
