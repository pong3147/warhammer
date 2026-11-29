# 1 / QUADRILLION : IMPERIALIS VITA — 완료 로드맵 · 감사 아카이브 (Stage 25)

> 본 문서는 100% 완료·검증·3인 독립 읽기 전용 감사 `PASS`·`main` 병합까지 마감된 **Stage 25 (트랙 A: 긴급 무결성 · 접근성 · 고증 · 문체 핫픽스)**의 해결 내역(P0 8건 · P1 17건 · 연계 P2 고증/문체 교정), 3인 독립 감사 Round-1~2 해소 기록, Stage 26 사전 주의 구조 리스크 및 최종 QA 실측 결과를 무손실 보존하는 아카이브다.
> 원본 마스터 계획은 [`docs/PLAN_STAGE25_27_OVERHAUL.md`](../PLAN_STAGE25_27_OVERHAUL.md), 이전 완료 기록은 [`ROADMAP_STAGE24.md`](./ROADMAP_STAGE24.md), 현행 기준 문서는 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md)를 참조한다.

---

## 1. 배경 및 목표 (트랙 A — `L3`)

Stage 24 마감 직후 수행한 5인 읽기 전용 Swarm 종합 검수와 400생애 심층 감리에서 도출된 `P0` 8건 및 `P1` 17건(및 연계 `P2` 고증·문체 결함)을 Stage 26(연대기 구조 대수술) 착수 전에 선제 봉합하고, 상시 QA·Vitest 회귀 가드로 고정해 안전한 기준선을 확립하는 것이 목표였다.

---

## 2. 해결 내역 요약 (`P0` 8/8 · `P1` 17/17 · 연계 `P2` · 달성도 100%)

### 2.1 치명적 결함 (`P0` 8건 전량 해소)

| ID | 대상 파일 | 수정 및 봉합 내역 |
| --- | --- | --- |
| `A-P0-1` | `src/components/game/ObituaryModal.tsx`, `tests/game-a11y.test.tsx` | 포커스 캡처·복원 시 `isValidFocusTarget`으로 `document.body`/`document.documentElement`/`[disabled]`를 차단해 사건 선택지 사망 후 부고 모달을 닫아도 항상 `#recent-chronicle-heading`으로 복귀하도록 수정 + Vitest 회귀 단언 추가. |
| `A-P0-2` | `src/components/game/FocusGrid.tsx`, `src/styles/global.css` | `.focus-title`과 `.focus-desc`에 `display: block`을 선언하고 두 요소 사이에 `<span className="sr-only">: </span>`을 삽입해 스크린 리더 제목-설명 단어 접합 낭독 해소. |
| `A-P0-3` | `src/engine/createEngine.js` | 아스타르테스 중상 시 드레드노트 긴급 발동(`ev_dreadnought_choice`)에 `checkReq(state, dreadEv.req)` 평가를 강제해 카오스 배신자(`renegade_marine`/`chaos_lord`/`daemon_prince`)와 `astartes_scout` 오발동 원천 차단. |
| `A-P0-4` | `src/engine/createEngine.js` | 노환 사망 폴백을 `resolveFactionEndingKey`로 분기(`daemon_prince` 워프 추방, `chaos_heretic` 워프의 어둠, `mechanicus` 옴니시아의 품, 충성파 황제의 품)해 카오스 배교자의 `"황제의 품으로 영면"` 출력 해소. |
| `A-P0-5` | `src/engine/endings.js` | `canRetireHonorably` 및 `createHonorableEndingEvent`(`chaos_heretic`)를 `state.globalFlags.greatRiftOpened` 기준으로 분기해 999.M41 이전 시대에는 `"공포의 눈 심연"`, 대균열 이후에는 `"대균열 심연"`을 출력하도록 수정. |
| `A-P0-6` | `src/engine/travel.js` | `createWarpAnomalyTransitEvent`(겔러 필드 요동)의 무조건 선택지를 초인/최고위(`isTranshumanOrApex`) 전용 대응으로 분기하고, 지성 성공 시 함장 치하를 지휘관·고위층 중립 문장으로 교정했으며, 오염 면역자(`isCorrImmune`) 실패 시 오염 문구·수치(`corruption: 0`)를 차단(초회 선택지 성공 정화 `corruption: -3` 유지). |
| `A-P0-7` | `src/data/core/careers/transhuman_chaos.js` | `custodes_captain_general.desc`를 아뎁투스 쿠스토데스 정사에 맞춰 프라이마크·하이 로드 지휘를 받지 않고 오직 황제의 뜻에만 복종하는 서술로 교정. |
| `A-P0-8` | `src/data/core/careers/transhuman_chaos.js` | `chapter_master.offerPitch`·`.desc`에서 블랙 템플러(비코덱스·라이브러리안 부재)와 충돌하는 `"수석 라이브러리안"` 및 `"1,000명의"` 고정 수치를 중립 표현으로 교정. |

### 2.2 중대 결함 (`P1` 17건 + 연계 `P2` 고증·문체 전량 해소)

| ID | 대상 파일 | 수정 및 봉합 내역 |
| --- | --- | --- |
| `A-P1-1` | `src/engine/careerRules.js`, `src/engine/careerActions.js`, `src/components/game/GameApp.tsx` | 자율 전직·직군 행동·리주버냇·기계교 의체·정화 고행·성간 이동 실행 시 구체적 결과(`msg`·수치 변화)를 반환하고 `formatActionFeedback`으로 `#sr-live`에 즉시 낭독. |
| `A-P1-2` | `src/components/codex/CodexExplorer.tsx`, `src/components/glossary/GlossaryExplorer.tsx` | 코덱스 5개 섹션 및 개념 사전 외부 링크에 `aria-label="${항목명} — Lexicanum 대조 (새 탭)"` 고유 라벨과 통일된 가시 문구 `"Lexicanum 대조 (새 탭)"` 적용. |
| `A-P1-3` | `src/components/glossary/GlossaryExplorer.tsx` | 초기 URL 해시 및 `hashchange` 시 해당 개념 카드 `<h3 tabIndex={-1}>`로 안전하게 포커스를 이동(`allowFocus` 가드 포함). |
| `A-P1-4` | `src/components/hall/HallOfSoulsApp.tsx` | `.hall-mini-stat` 내 라벨과 수치 사이에 명시적 공백(`{" "}`)을 삽입해 스크린 리더 접합 낭독 방지. |
| `A-P1-5` | `src/components/game/GameApp.tsx` | `stepOneQuarter`, `handleApplyCareer`, `handlePerformAction`, `handleAttemptTravel`에서 사건 발생 시 `#active-event-heading`과 중복되던 `#sr-live` 사건명 재낭독 제거, `handleFastForward` 안내 문구 간결화(`"${advanced}분기 진행 후 사건 발생"`). |
| `A-P1-6` | `src/engine/formatters.js`, `stateLifecycle.js`, `endings.js`, `careerActions.js`, `travel.js`, `careerRules.js`, `createEngine.js` | 공용 한국어 조사 헬퍼 `hasBatchim(word)`·`josa(word, pair)`(한글 받침·ㄹ받침 `으로/로`·아라비아/로마 숫자 `오펠리아 VII`·괄호/따옴표 `》〉】}`·영문 어미 지원) 신규 구축 및 동적 로그·부고·전직·이동·출생 로그 전 경로 적용(`(으)로`, 이중 괄호, `승인 승인`, `[...시련] 시련`, `&` -> `및`, 고유명 중복 제거). |
| `A-P1-7` | `src/data/core/worlds.js`, `createEngine.js`, `travel.js`, `glossary.js`, `scripts/qa.mjs` | 정사 은하 지도에 맞춰 `fenris.sanctusOverride: true`(임페리움 상크투스), `valhalla.nihilusOverride: true`(임페리움 니힐루스)를 반영하고 엔진·개념 사전·QA `nihilusMismatch` 검사 동기화. |
| `A-P1-8` | `src/data/core/characters.js` | `guilliman`, `creed`, `lion`, `trazyn` 4인의 `era` 필드를 Lexicanum 정사 활동 연대와 일치하도록 보정. |
| `A-P1-9` | `src/data/core/careers/civil_militarum.js` | `warmaster` 직군을 로드 솔라(하이 로드 임명직)와 구분해 `성전 워마스터 (대성전 총사령관)`(`Warmaster of the Imperial Crusade`)으로 명칭·설명 분리. |
| `A-P1-10` | `src/data/core/careers/specialist_factions.js`, `src/data/glossary.js` | 하이 로드 관련 메타 서수(`11번째/12번째 좌석`) 표현을 제거하고 영구 의석 정사 서술로 교정. |
| `A-P1-11` | `src/engine/stateLifecycle.js` | `krieg`·`terra_high_blood`·`knight_house` 출생 시 무작위 자질 풀에서 `abhuman_ogryn`·`abhuman_ratling` 원천 배제. |
| `A-P1-12` | `src/data/core/timeline/m41_early.js` | `tl_tanith_fall` 타니스 제1연대 강제 전배 선택지에 `maxCareerTier: 2`, `excludeTrees`, `excludeBodyClasses` 가드를 추가해 고위·초인·폐쇄 서약 강등 방지. |
| `A-P1-13` | `eras.js`, `named_crossover.js`, `krieg.js`, `armageddon.js`, `origin_crossover_s24.js`, `guardsman.js`, `worlds.js`, `childhood.js`, `chronicles/worlds.js` + `scripts/qa.mjs` | 5대 오표기를 전수 통일(`오피시오 아사시노룸`, `나흐문드`, `무니토룸`, `어스셰이커`, `날우드`)하고 Gate 3 금지 표기 목록에 상시 등록. 연계 `P2` 고증 5건(`endings.js` 침묵의 자매들 동료·리빙 세인트 니힐루스 광휘·`Imperialis Vita`, `careerActions.js` 챕터 마스터·항법사 니힐루스 분기, `faith_shadow.js` 아베스 갑주, `m42_indomitus.js` 역병 전쟁 출처 주석) 동시 교정. |
| `A-P1-14` | `src/engine/careerRules.js` | Tier 4+ 고위 직군에서 `chaos_cultist`(Tier 1)로 수동 강등 전환하는 경로 차단. |
| `A-P1-15` | `src/engine/travel.js`, `src/engine/careerActions.js` | `disowned_noble` 보유 시 `canAccessWorld`, `canUseRejuvenat`, `canUseAugmetics`에서 귀족 가문 특권 우회 경로 일괄 차단. |
| `A-P1-16` | `src/components/game/GameApp.tsx`, `src/lib/storage.ts` | `handleDeath`에서 활성 생애 저장 삭제를 `saveToHall`보다 선행 실행하고 저장 실패 시 시각+`#sr-live` 경고 출력, `loadActiveState`에서 공백/빈 `name` 손상본 거부. |
| `A-P1-17` | `src/engine/centenarianOps.js`, `voidborn_deep.js`, `voidborn_s24.js`, `origin_crossover_s24.js`, `arcs_named.js`, `careerActions.js`, `createEngine.js` | 장수기 동적 작전 4종 가드 및 `ctx.isTerra` 정합화, `voidborn_deep.js` `excludeRealms: ["heretic"]`, `voidborn_s24.js` `ch_s24_void_11~13` `transhuman` 제외, `ev_s24_orig_09` `mechanicus` 제외, `ch_s4_met_marbo` 표현 보정, `chaos_csm` 설명(`신앙 -5`) 및 의체/리주버냇 설명 수치 일치화. |

### 2.3 상시 회귀 QA & 행동형 테스트 확충
* **`scripts/qa.mjs` (`2,907줄 / 152.7KB`):** Gate 3에 5대 통일 금지 표기 추가, Gate 4에 Stage 25 회귀 단언 8건(드레드노트 `req` 차단, 카오스 자연사 분기, 대균열 전/후 공포의 눈 분기, 겔러 필드 초인·면역자 분기, `josa`/`hasBatchim` 경계, 펜리스 상크투스/발할라 니힐루스, 크리그/귀족 앱휴먼 차단, `disowned_noble` 리주버냇/의체·Tier 4+ 컬티스트 강등 차단) 추가, Gate 6 `nihilusMismatch`에 `sanctusOverride` 반영.
* **`tests/game-a11y.test.tsx` (`2,305줄 / 106.9KB`):** 부고 모달 닫기 포커스 회귀 단언 보강 + Stage 25 신규 행동형 테스트 2종(`#31` 개념 사전 초기 해시/`hashchange` 포커스 및 고유 외부 링크 `aria-label`, `#32` `FocusGrid` SR 구분자·자율 행동 `#sr-live` 구체 피드백·중복 낭독 억제) 추가 -> **32/32 PASS**.

---

## 3. 3인 독립 읽기 전용 감사 및 해소 기록

| 감사관 (읽기 전용 `enable_write_tools: false`) | Round 1 판정 | 적발 및 해소 내역 | 최종 판정 |
| --- | :---: | --- | :---: |
| **`iv_lore_auditor`** | `PASS` (`P0: 0, P1: 0, P2: 5`) | P2 5건 중 3건 즉시 반영(`specialist_factions.js` 의석 문체, `careerActions.js` 배신자 이동 표현, `travel.js` 겔러 1번 선택지 성공 `corruption: -3` 복원), 잔여 2건(`schola_progenium`/`planetary_noble`/`rogue_trader_scion` 앱휴먼 풀 및 `endings.js:201,515` 니힐루스/비코덱스 표현)은 Stage 26 `B-5` 이관 기록. | **`PASS`** (`P0/P1=0`) |
| **`iv_prose_a11y_critic`** | `FIX_REQUIRED` (`P0: 1, P1: 2`) | Round 1 적발 3건(`endings.js:132` `[${titleStr}]로서` 받침 오류, `stateLifecycle.js:275-289` `테라`/`임페리얼 나이트 기사`/`포지` 고유명 중복, `careerActions.js:668-674` 배신자 `"워프 도약으로 워프 항해를 거쳐 ... 파견·이동했다"` 동어반복) 전량 수정 후 재감사. | **`PASS`** (`P0/P1/P2=0`) |
| **`iv_redteam_reviewer`** | `PASS` (`P0: 0, P1: 0`) | Stage 25 변경분 결함 0건 확인. Stage 26 착수 전 반드시 숙지할 2대 구조 리스크와 개선 제안 3건 도출(아래 4장 참조). | **`PASS`** (`P0/P1=0`) |

---

## 4. Red-Team 도출 Stage 26/27 사전 주의 리스크 및 보류 제안 (활성 계획서 승격 완료)

Stage 25 범위 밖의 무분별한 확장을 방지하기 위해 아래 항목은 Stage 25 코드에 미반영하되, **아카이브에만 고립되지 않도록 전 항목을 현행 [`docs/PLAN_STAGE25_27_OVERHAUL.md`](../PLAN_STAGE25_27_OVERHAUL.md)(2~3장) 및 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md)(6장)에 승격 반영 완료**했다(본 절은 Stage 25 감사 이력 보존용이다).

1. **[Stage 26 `B-3` 필수 주의 -> `PLAN` 2.3장 반영 완료] `met_*` 버킷 누락 함정:** `src/engine/reqEvaluator.js`의 `getEventBuckets`/`getChronicleBuckets`가 `state.tags`만 순회하므로, `met_*`를 가상 태그(`state.metCharacters`)로 분리할 때 버킷 조회와 `endings.js`의 `directMet` 산출을 반드시 동시 갱신한다.
2. **[Stage 26 모듈 용량 주의 -> `PLAN` 2장 반영 완료] `createEngine.js` 경고선 접근:** Stage 25 마감 기준 `src/engine/createEngine.js`는 `1,684줄 / 66.6KB`(경고 `1,950줄`)이므로 Stage 26 `dyn_corruption_brink`·`dyn_twilight_bedside`는 `endings.js`에 배치하고 서사 기억 헬퍼는 `narrativeMemory.js`로 분리해 `qa.mjs`/`distGate.mjs`에 동시 등록한다.
3. **차기 이관 항목 (`PLAN` 2.5장 / 3.2장 전량 승격 완료):**
   * `daemon_prince`(최소 32세 조기 승천) 및 100세+ `assassin_operative`/비테라 `custodes`의 장수기 공백(`maxAdultQuietQ` 완화) -> **Stage 27 `C-2` 편입 완료**.
   * `schola_progenium`/`planetary_noble`/`rogue_trader_scion` 앱휴먼 풀 정밀화 및 `endings.js:201,515` 문구 다듬기 -> **Stage 26 `B-5` 편입 완료**.
   * `careerRules.js:462`·`travel.js:91,673,1090` 보조 `!disowned_noble` 2중 가드 및 사망 직후 `GameApp.tsx:254-257` `#btn-step` 방어 피드백 -> **`PLAN` 2.5장 `[후순위 보류]` 명시 완료**.

---

## 5. 최종 통합 검증 실측 수치 (Stage 25 마감 기준)

* **누적 코퍼스 (무변동 · 정합성 강화):** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=91 (+child)`, `CHAPTERS=9`, `CHARACTERS=28 (100% 커버)`, `TIMELINE=29`, `EVENTS=808 (역사 포함 837)`, `CHRONICLES=970`, `GLOSSARY=48`, `TAG_LABELS=228`, `WORLD_TAG_LABELS=49`, 엔진 **10모듈**(`maxEngine=66.6KB`, `createEngine.js=1,684줄`), 코어 **15파일**(`maxCore=67.2KB`), 사건 **64파일**(`maxEv=87.0KB`), 연대기 **24파일**(`maxCh=45.0KB`), 장수기 동적 작전 **16종**, Vitest **32/32 PASS**.
* **`npm run verify` (0오류 · 0경고):**
  * `qa.mjs` (Gates 1~6): 0오류 · 0경고 (`Gate 4P` 22페르소나 × 2난이도 + 500조합 퍼저 `collisions=0, fuzzLeaks=0, minChroniclePool=9 >= 8`, `Gate 6` 300생애 `maxRepeat=2, nihilusMismatch=0, childStuck=0`).
  * `audit-health.mjs`: `seed=1081425964`, 200생애(`standard=100, grimdark=100`), 0크래시·0소프트락·0빈결과·0무음선택지·0마이그레이션실패·0초인오염누수, `retireExecOK=1/1`, `mortalOver300=0`, `avgLogChars=77.0`, `maxLogChars=211`, `maxAdultQuietQ=25(assassin_operative@99)`, `maxSave=984.7KB <= 2048KB`, `nearLimit=0`.
  * `typecheck`: 0오류 / `vitest run`: **32/32 PASS** / `astro build`: 9페이지 2.75s 0경고 / `qa:dist` (Gate 8): 0오류 (`codexOverviewJS=0KB`, `codexStaticJS=495.3KB`, `hallStaticJS=507.3KB`, `narrativeLeaks=0`, `engineLeaks=0`, `glossaryProseInGame=0`, SSR 카드 `48/23/91/9/29/28`).
* **`npm run qa:deep && npm run coverage` (0오류):**
  * ALL 7 QA GATES PASSED (`Gate 7A/7B` 92노드 · `2,256 req specs` · `directCareerMatch 91/91`, `Gate 7D` `120 edges` 0데드락, `Gate 7E` `17 forceCareer / 4 closedVow / 54 variants` 0오류, `Gate 6/7C` 1,500 표준 생애 `maxRepeat=2, nihilusMismatch=0, childStuck=0, reachedCareers=69/91, 1000q=1348.0ms`, `[Alignment Comparative]` `humane=43/45 | dogmatic=36/45 | ruthless=40/45`, `[Grimdark Probe]` 300생애 `medAge=40, violent=83%, grimdarkEvents=802, reachedCareers=57/91, standardLeaks=0`).
  * `coverage-report.mjs`: `0-5세` `anchoredEv=0, anchoredCh=85`, 네임드 28인 100% 커버.

---

## 6. 부록: Stage 25 (트랙 A) 원본 결함 명세 · 재현 근거 무손실 이관본

> 아래 내용은 [`docs/PLAN_STAGE25_27_OVERHAUL.md`](../PLAN_STAGE25_27_OVERHAUL.md) 1장(트랙 A)에서 Stage 25 완료(`554dad1`) 후 무손실 이관된 원본 결함 명세다.

### 6.1 치명적 결함 (`P0` 8건 — 전량 해소)

#### `[A-P0-1]` 부고 모달 닫기 시 스크린 리더 포커스가 `document.body`로 유실
* **위치:** `src/components/game/ObituaryModal.tsx:47-48, 88-97` (`ObituaryModal`), `tests/game-a11y.test.tsx:275-286`
* **현상 및 재현 경로:**
  * 전체 사망의 **91.8%(367/400)**가 `ActiveEventPanel`의 `.choice-btn` 클릭으로 발생한다.
  * `GameApp.tsx:500-515` -> `finalizeDeath`가 `state.pendingEvent = null`을 설정하면, React가 `ActiveEventPanel.tsx:58`의 `.choice-btn`을 DOM에서 먼저 언마운트해 `document.activeElement`가 `document.body`로 초기화된다.
  * 직후 실행되는 `ObituaryModal.tsx:47-48` `useEffect`가 `lastFocusedRef.current = document.body`를 저장하고, 모달 닫기 정리(`ObituaryModal.tsx:88-90`)에서 `document.contains(document.body)`가 참이 되어 `#recent-chronicle-heading` 폴백(`92-97`)을 건너뛴 채 `document.body.focus()`를 호출한다.
  * `tests/game-a11y.test.tsx:275-286`은 해당 경로를 실행하고도 모달 닫기 후 `document.activeElement`를 단언하지 않아 미탐했다.
* **수정 방향:**
  * `ObituaryModal.tsx:47-48` 캡처 조건과 `89` 복원 조건에 `prev !== document.body && prev !== document.documentElement && !prev.hasAttribute("disabled")`를 추가해 비유효 포커스(`body`/비활성/언마운트 요소)일 때 항상 `#recent-chronicle-heading` -> `#heading-control` -> `#start-heading` 폴백으로 복귀시킨다.
  * `tests/game-a11y.test.tsx:283-286`에 `expect(document.activeElement?.id).toBe("recent-chronicle-heading")` 회귀 단언을 추가한다.

#### `[A-P0-2]` `연간 삶의 초점` 버튼 제목·설명 DOM 공백·블록 분리 누락 (SR AccName 접합)
* **위치:** `src/components/game/FocusGrid.tsx:44-45`, `src/styles/global.css:764-802`
* **원문 발췌:**
  ```tsx
  <span className="focus-title">{f.name}</span>
  <span className="focus-desc">{renderDescWithHiddenAbbrs(f.desc)}</span>
  ```
* **원인:** 두 인라인 `<span>` 사이에 공백·구분자가 없고, `global.css:791-802`의 `.focus-title`/`.focus-desc`에 `display: block`도 없어 스크린 리더가 `"생존과 보양체력 회복, 강인 상승, 연간 사고 위험 감소"`처럼 제목과 설명을 띄어쓰기 없이 한 단어로 접합 낭독한다.
* **수정 방향:**
  * `global.css`의 `.focus-title`, `.focus-desc`에 `display: block;`을 선언(또는 `.focus-card`에 `display: flex; flex-direction: column;`)한다.
  * `FocusGrid.tsx:44-45` 두 `<span>` 사이에 `<span className="sr-only">: </span>`을 삽입해 모든 스크린 리더/브라우저에서 자연스러운 호흡으로 분리 낭독되게 한다.
  * `tests/game-a11y.test.tsx`에 초점 버튼의 `accessibleName`이 제목과 설명 사이에 구분자를 포함하는지 단언을 추가한다.

#### `[A-P0-3]` 아스타르테스 드레드노트 긴급 발동의 `ev_dreadnought_choice.req` 전면 우회
* **위치:** `src/engine/createEngine.js:1158-1171` (`advanceQuarter`), 참조 `src/data/events/careers/astartes.js:154-158`
* **원문 발췌:**
  ```js
  if (state.wounds <= 38 && state.wounds > 0 && state.tags.includes("astartes") && !state.tags.includes("dreadnought") && !state.seenEvents.includes("ev_dreadnought_choice")) {
    const dreadEv = EVENT_BY_ID.get("ev_dreadnought_choice");
    if (dreadEv) { ... } // dreadEv.req 미평가!
  }
  ```
* **원인:** `transhuman_chaos.js:525, 553`에서 배신자 마린(`renegade_marine`)·카오스 로드(`chaos_lord`)·전직 데몬 프린스(`daemon_prince`)는 여전히 `"astartes"` 태그를 보유하고, `astartes_scout`은 `"power_armor"` 없이 `"astartes"`만 보유한다. `createEngine.js:1158`이 `dreadEv.req` (`allTags: ["astartes", "power_armor"]`, `excludeTags: ["dreadnought", "heretic", "chaos_aligned", "renegade_marine", "chaos_lord", "daemon_prince"]`)를 전혀 평가하지 않아 카오스 배신자와 네오파이트에게 충성파 아포세카리/테크마린의 드레드노트 안치 사건이 강제 주입된다. 수락 시 `"dreadnought"` 태그가 주입되어 `computeBodyClass`와 `centenarianOps.js`까지 연쇄 오염된다.
* **수정 방향:**
  * `createEngine.js:1158-1160`에서 `dreadEv` 조회 후 반드시 `checkReq(state, dreadEv.req)` 통과 시에만 발동하도록 수정한다.
  * `scripts/qa.mjs`에 `wounds = 20` 상태의 `renegade_marine`, `chaos_lord`, `daemon_prince`, `astartes_scout` 대상 `advanceQuarter` 회귀 단언(드레드노트 미발동)을 추가한다.

#### `[A-P0-4]` 카오스 이단자·배신자·데몬 프린스 노환 사망 시 `"황제의 품으로 영면"` 출력
* **위치:** `src/engine/createEngine.js:1175-1180` (`advanceQuarter`)
* **원문 발췌:**
  ```js
  const cause = state.age >= lifeExpNow * 0.85
    ? `향년 ${state.age}세, ${world.name}에서 노환과 오랜 상처 끝에 황제의 품으로 영면`
    : `${world.name}의 가혹한 환경과 과로·부상을 이기지 못하고 생을 마감`;
  ```
* **원인:** `endings.js` 명예 마감은 `resolveFactionEndingKey`로 세력 분기를 하지만, `createEngine.js` 자연사 폴백은 세력을 보지 않아 카오스 배교자·데몬 프린스 부고 사인에 `"황제의 품으로 영면"`이 출력된다.
* **수정 방향:**
  * `resolveFactionEndingKey(state, getCareer(state.careerId))`를 호출해 분기한다:
    * `daemon_prince`: `향년 ${state.age}세, ${world.name}에서 물질 우주의 현현이 무너지며 워프 심연으로 추방됨`
    * `chaos_heretic`: `향년 ${state.age}세, ${world.name}에서 노환과 누적된 전상 끝에 워프의 어둠 속으로 스러짐`
    * `mechanicus`: `향년 ${state.age}세, ${world.name}에서 오랜 봉사를 마치고 옴니시아의 품으로 영면`
    * 그 외 충성파: 기존 `"황제의 품으로 영면"` 유지.

#### `[A-P0-5]` 999.M41 대균열 이전 시대 카오스 배교자 명예 마감 시 존재하지 않는 `"대균열 심연"` 오발동
* **위치:** `src/engine/endings.js:46-52, 139-145` (`canRetireHonorably`, `createHonorableEndingEvent` — `case "chaos_heretic"`)
* **원문 발췌:**
  * `49행`: `desc: "남은 워밴드를 이끌고 대균열 심연으로 마지막 항해에 나서 배교의 연대기를 완결한다.",`
  * `141~144행`: `...대균열의 가장 깊은 폭풍 속으로...` / `retireLabel = "대균열 심연으로 최후의 약탈 원정을 떠난다..."` / `retireCause = "...대균열 심연으로 최후의 배신자 원정을 떠나 행방불명"`
* **원인:** 대균열(시카트릭스 말레딕툼)은 `999.M41` 카디아 붕괴와 함께 개방된다(`AGENTS.md` 5.2장). 제목은 `"공포의 눈 최후 원정"`이면서 본문·선택지·사인은 모두 `"대균열"`로 고정되어 있어, 고딕 전쟁기(`120.M41`)~바답 전쟁기(`882.M41`) 등 `greatRiftOpened === false` 시대에서 시공간 경계 위반이 발생한다.
* **수정 방향:**
  * `const isRift = Boolean(state.globalFlags && state.globalFlags.greatRiftOpened);`
  * `const warpAbyss = isRift ? "대균열 심연" : "공포의 눈 심연";`
  * `const warpStorm = isRift ? "대균열의 가장 깊은 폭풍 속" : "공포의 눈 가장 깊은 폭풍 속";`
  * `canRetireHonorably`와 `createHonorableEndingEvent` 모두 위 변수로 분기한다.

#### `[A-P0-6]` `createWarpAnomalyTransitEvent`(겔러 필드 요동) 초인·최고위·오염 면역자 정합성 위반
* **위치:** `src/engine/travel.js:491-543` (`createWarpAnomalyTransitEvent`)
* **원문 발췌:**
  * `510행`: `찰나의 워프 환청이 정신을 긁고 지나가 악몽과 오염의 흔적을 남긴 채 [${destWorld.name}]에 도착했다.`
  * `521행`: `함장이 그대를 함선의 은인으로 치하하며 [${destWorld.name}]에 상륙시켰다.`
  * `533행`(무조건 선택지): `즉시 기밀 방화 격벽 안으로 대피해 실우주 복귀 신호가 울릴 때까지 눈을 감고 기도한다`
* **원인:** `AGENTS.md` 4.1장("워프 현상이나 공포 사건은 계급·신앙·초인 여부에 따라 다르게 대처해야 한다") 위반. 아스타르테스·드레드노트·쿠스토데스·그레이 나이트·살아 있는 성인·하이 로드·아크마고스도 대피해 눈을 감고 기도하며, 일개 함장이 하이 로드/캡틴-제너럴을 치하하고, 오염 면역자(쿠스토데스·그레이 나이트·성인·블랭크·오메가-마이너스)에게 실패 시 `"오염의 흔적"`이 출력된다.
* **수정 방향:**
  * 함수 내부에서 `isTranshumanOrApex` (`bodyClass`가 `transhuman`/`dreadnought` 또는 `career.tier >= 5`)와 `isCorrImmune` (`custodes`/`grey_knight`/`living_saint`/`blank`/`omega_pariah`)를 판별한다.
  * 초인·최고위 전용 무조건 선택지: `"전투 태세를 갖추고 선체 격벽 경계를 지휘하며 워프 침투를 억제한다"` (드레드노트/쿠스토데스/아스타르테스 위엄 유지).
  * `521행` 치하 문구를 `"함교 승무원들이 경외 속에 경례를 올리는 가운데 [${destWorld.name}] 궤도에 안착했다."`로 계급 역전 없이 중립화한다.
  * `isCorrImmune`일 때 `510행` 실패 문구에서 `"오염의 흔적을"` -> `"극심한 정신적 피로를"`로 분기하고 `corruption: 0` 처리한다.

#### `[A-P0-7]` 아뎁투스 쿠스토데스 캡틴-제너럴의 프라이마크 지휘 복종 오서술
* **위치:** `src/data/core/careers/transhuman_chaos.js:441` (`custodes_captain_general.desc`)
* **원문 발췌:** `desc: "황제 폐하의 옥좌를 직접 대변하는 아뎁투스 쿠스토데스의 총사령관이자 테라의 하이 로드. 오직 황제와 프라이마크 외에는 그 누구의 명령도 받지 않는다.",`
* **고증 근거:** *Codex: Adeptus Custodes*, *Watchers of the Throne* 기준 쿠스토데스와 캡틴-제너럴은 **오직 황제 한 분에게만 직속 복종**하며 프라이마크의 지휘권도 미치지 않는다.
* **수정 방향:** `"황제 폐하의 옥좌를 직접 대변하는 아뎁투스 쿠스토데스의 총사령관이자 테라의 하이 로드. 오직 황제 외에는 프라이마크와 하이 로드를 포함한 그 누구의 명령도 받지 않는다."`로 정정한다.

#### `[A-P0-8]` 챕터 마스터 발탁문의 블랙 템플러 금지 직책 `"수석 라이브러리안"` 일괄 출력
* **위치:** `src/data/core/careers/transhuman_chaos.js:191-192` (`chapter_master.offerPitch`, `chapter_master.desc`)
* **원문 발췌:**
  * `191행`: `offerPitch: "수백 년의 혈전과 영웅적 지휘 끝에, 전 중대장들과 수석 채플린, 수석 라이브러리안이 그대 앞에 무릎을 꿇고 챕터 마스터의 왕관과 성유물 무구를 바쳤다.",`
  * `192행`: `desc: "1,000명의 초인 전사, 배틀 바지 함대, 그리고 요새 수도원 모성 전체를 통치하는 아스타르테스의 정점..."`
* **고증 근거:** 블랙 템플러는 라이브러리안을 절대 금지하며(`chapters.js:88-90`) 함대 기반·비코덱스 편제다(스페이스 울프도 12대중대).
* **수정 방향:**
  * `191행`: `"수백 년의 혈전과 영웅적 지휘 끝에, 챕터의 전 지휘관들과 수석 채플린, 원로단이 그대 앞에 무릎을 꿇고 챕터 마스터의 왕관과 성유물 무구를 바쳤다."`
  * `192행`: `"수천 년 전통의 초인 전사단과 배틀 바지 함대, 챕터의 요새를 통솔하는 아스타르테스의 정점. 제국의 하이 로드조차 함부로 명령할 수 없는 살아 있는 전설이다."`

### 6.2 주요 결함 (`P1` 17건 + 연계 `P2` — 전량 해소)

#### 스크린 리더 · UI 접근성 (`A-P1-1` ~ `A-P1-5`)
* **`[A-P1-1]` 자율 전직·행동·이동 성공 시 `#sr-live` 범용 무맥락 낭독:** `src/engine/careerRules.js:825`, `src/engine/careerActions.js:524, 562, 599, 653`, `src/components/game/GameApp.tsx:564, 598, 632` -> 직책명·시술 회차·치유 특성·목적 행성·핵심 변화(`deltaText`)를 포함한 구체적 `msg` 반환 및 `#sr-live` 낭독.
* **`[A-P1-2]` 코덱스·개념 사전 200+개 외부 링크 접근성 이름 중복 & `(새 창)` 표기 불일치:** `CodexExplorer.tsx`, `GlossaryExplorer.tsx` -> `aria-label="${itemName} — Lexicanum 대조 (새 탭)"` + 가시 텍스트 `Lexicanum 대조 (새 탭)` 통일.
* **`[A-P1-3]` 개념 사전 URL 해시 직접 진입 시 초기 헤딩 포커스 이동 누락:** `GlossaryExplorer.tsx` -> 초기 해시 및 `hashchange` `<h3 tabIndex={-1}>` 포커스 이동 `useEffect` 추가.
* **`[A-P1-4]` 영혼의 전당 상세 스탯 DOM 공백 누락:** `HallOfSoulsApp.tsx:511-516` -> `<span>{m.name}</span>{" "}<strong>{val}</strong>`.
* **`[A-P1-5]` 사건 발생 시 `#active-event-heading` 포커스 이동 + `#sr-live` 동일 제목 2중 낭독 정돈:** `GameApp.tsx` -> 중복 사건명 재낭독 제거, `handleFastForward` `"${advanced}분기 진행 후 사건 발생"` 간결화.

#### 한국어 동적 조사 · 문구 조립 (`A-P1-6`)
* **`[A-P1-6]` 공용 받침 조사 헬퍼 `josa()` 신설 및 4대 동적 문구 잡음 일괄 제거:** `formatters.js`에 `hasBatchim` + `josa` 신설 후 `stateLifecycle.js`, `endings.js`, `careerActions.js`, `travel.js`, `careerRules.js`, `createEngine.js` 전 경로 적용.

#### 워해머 40k 고증 및 표기 정정 (`A-P1-7` ~ `A-P1-13`)
* **`[A-P1-7]` 대균열 이후 펜리스(상크투스) vs 발할라(니힐루스) 소속 정정:** `worlds.js` `fenris.sanctusOverride: true`, `valhalla.nihilusOverride: true` + `createEngine.js`/`travel.js`/`glossary.js`/`qa.mjs` 동기화.
* **`[A-P1-8]` 로부테 길리먼 활동 연대 정정 (+ P2 3인):** `characters.js` `guilliman` `"999.M41 ~ 현재"`, `creed` `"998~999.M41"`, `lion` `"020.M42 ~ 현재"`, `trazyn` `"고대 ~ M42 (제국 공식 기록 897.M41~)"`.
* **`[A-P1-9]` 성전 워마스터 vs 로드 솔라 직함 분리:** `civil_militarum.js` `warmaster` -> `"성전 워마스터 (대성전 총사령관)"` / `"Warmaster of the Imperial Crusade"`.
* **`[A-P1-10]` 테라의 하이 로드 `"열한/열두 번째 의석"` 메타 표현 제거:** `specialist_factions.js` · `glossary.js` 영구 의석 정사 서술로 교정.
* **`[A-P1-11]` 크리그 비타-움 출생자에 앱휴먼 무작위 배정 차단:** `stateLifecycle.js` `krieg`/`terra_high_blood`/`knight_house` 무작위 자질 풀에서 `abhuman_ogryn`/`abhuman_ratling` 배제.
* **`[A-P1-12]` `tl_tanith_fall` 선택지 1의 폐쇄 서약 기관 강제 전배 차단:** `m41_early.js` `maxCareerTier: 2`, `excludeTrees`, `excludeBodyClasses` 가드 추가.
* **`[A-P1-13]` 표기 통일 및 잔여 P2 고증 6곳 일괄 정비:** `오피시오 아사시노룸`, `나흐문드`, `무니토룸`, `어스셰이커`, `날우드` 전수 통일 + P2 고증 5곳(`endings.js`, `careerActions.js`, `faith_shadow.js`, `m42_indomitus.js`) 교정.

#### 엔진 안전 · 특권 차단 · 가드 누수 (`A-P1-14` ~ `A-P1-17`)
* **`[A-P1-14]` 수동 전직에서 Tier 4+ 고위직의 `chaos_cultist`(Tier 1) 강등 차단:** `careerRules.js` `isManualCareerAllowedPure` 정렬.
* **`[A-P1-15]` 의절 귀족(`disowned_noble`)의 행성 출입·리주버냇·의체 귀족 특권 누수 차단:** `travel.js`, `careerActions.js` 3개소 가드 추가.
* **`[A-P1-16]` 사망 시 `saveToHall` 실패 무음 처리 & `loadActiveState` 검증 비대칭 수정:** `GameApp.tsx` `clearActiveState()` 선행 및 실패 경고, `storage.ts` 빈 이름 거부.
* **`[A-P1-17]` 잔여 데이터·동적 작전 가드 누수 및 비문·`desc` 보강:** `centenarianOps.js`, `voidborn_deep.js`, `voidborn_s24.js`, `origin_crossover_s24.js`, `arcs_named.js`, `careerActions.js`, `createEngine.js` 정합화.
