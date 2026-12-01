# 1 / QUADRILLION : IMPERIALIS VITA — 완료 로드맵 · 감사 아카이브 (Stage 26)

> 본 문서는 100% 완료·검증·3인 독립 읽기 전용 감사 전원 `PASS`(`P0/P1=0`)·`main` 병합까지 마감된 **Stage 26 (트랙 B: 인생 연대기 연계성 · 정서적 여운 구조 대수술)**의 원본 설계 명세, 구현 내역(`B-1` ~ `B-5` + Stage 25 이관 P2 2건 + 보류 방어 가드 2건), 400생애 KPI 전/후 실측 비교, 3인 독립 감사 Round 1~3 해소 기록 및 Stage 27 이관 리스크를 무손실 보존하는 아카이브다.
> 현행 마스터 계획은 [`docs/PLAN_STAGE25_27_OVERHAUL.md`](../PLAN_STAGE25_27_OVERHAUL.md), 이전 완료 기록은 [`ROADMAP_STAGE25.md`](./ROADMAP_STAGE25.md), 현행 기준 문서는 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md)를 참조한다.

---

## 1. 배경 · 목표 및 합의 설계 결정 (트랙 B — `L4`)

Stage 24 마감 시점 5인 Swarm 검수 및 400생애 실측에서 드러난 7대 구조적 단절(분기 결과 로그 문맥 100% 누락, 일상 연대기 반복률 40.9% / 장수 60~70%, 전직 후 직군 연대기 적중률 22.4%, 영혼의 전당 `met_*` 오염 및 24태그 31% 절단, 구 5종 vs 신 8종 인연 단절·유령 부활, 단일 고정 사인 80% 및 노환 엇박자, 부고 상위 4종 62.5% 편중)을 구조적으로 해소해, **"에피소드 카드 RNG 셔플"에서 "탄생부터 죽음·부고·영혼의 전당까지 한 인간의 인과·인연·성취·상실이 관통하는 전기(Biography)"**로 격상시키는 것이 목표였다.

### 착수 전 합의 설계 5대 결정
1. **실행 범위:** `B-1` ~ `B-5` 코어(`B-3a`) + Stage 25 Lore Auditor 이관 P2 2건(`schola`/`planetary_noble`/`rogue_trader_scion` 앱휴먼 배제, 항법사 니힐루스·챕터 마스터 비코덱스 부고 문구) + Stage 25 보류 방어 가드 2건(`careerRules.js`/`travel.js` `!disowned_noble` 2중 가드, 사망 후 `#btn-step` 방어 피드백)을 일괄 편입하고, 선택 확장 `[B-3b]`(`state.bonds` 고유 인명 슬롯)는 후순위 보류로 분리했다.
2. **스크린 리더 문맥 밀도 (`B-1`):** `RecentChronicleList`, `FullChronicleView`, `.txt` 내보내기에는 `[eventTitle · choiceSummary]`를 표시해 회독 문맥을 100% 복원하되, 선택 직후 `#sr-live` 실시간 낭독은 방금 누른 제목·선택을 반복하지 않고 간결하게(`판정 + 결과 산문 + 수치 변화`) 유지했다.
3. **전체 인생 기록서 기본 필터 분기 (`B-1`/`B-5`):** 플레이 중 `전체 기록 몰아보기` 진입 시 `"all"`(`전체 기록`), 사망 후 `ObituaryModal`의 `전체 인생 기록서 읽기` 진입 시 `"highlights"`(`핵심 전기 (하이라이트)`)를 기본 필터로 적용했다.
4. **도덕 성향 완만 길항 (`B-3`):** `humane <-> ruthless`만 상호 완만 길항(`+4` 이상 상승 시 40 초과 대립축 `-3`), `dogmatic`은 양축과 공존 허용, `chaos` 트리 진입 시 `humane`·`dogmatic` 50% 감쇠(`Math.floor(v * 0.5)`), 동점 타이브레이커는 `state.lastAlignKey`로 판정(전 축 10 미만 또는 동시 동일 상승 시만 중립).
5. **임종·오염 위기 밸런스 (`B-4`):** 생애 1회성 위기 `dyn_corruption_brink`와 `dyn_twilight_bedside`를 표준·그림다크 양 모드에 발동시키되 그림다크는 더 가혹하게 차등화했다(`dyn_corruption_brink` 표준 `diff -20 / -12 -> 88` vs 그림다크 `diff -30 / -8 -> 92`; `dyn_twilight_bedside` 결사항전 회복 표준 `wounds +12` vs 그림다크 `wounds +8`).

---

## 2. 구현 내역 요약 (`B-1` ~ `B-5` · 달성도 100%)

### 2.1 `[B-1]` 사건 문맥 100% 보존 & 전기(Biography) 완독 경험
* **스키마 & 저장 버전 (`src/components/game/types.ts`, `src/engine/formatters.js`):** `SAVE_VERSION = 5` 상향, `LogEntry`에 선택 필드 `eventId`, `eventTitle`, `choiceSummary`, `isHighlight` 확장(v4 세이브 100% 하위 호환).
* **엔진 전달 & 희소 직렬화 (`src/engine/createEngine.js`, `src/engine/careerRules.js`):** `resolvePendingChoice`가 `eventContext`(`eventId`, `eventTitle`, `summarizeChoiceLabel(choice.label)`, `isTimeline`, `isMajor`)를 `applyOutcome`에 전달하고, 수동 전직(`attemptCareerChange`)에 `{ isCareerJoin: true, isMajor: true }`를 부여해 `kind: "career"`, `badge: "직군 취임"`, `isHighlight: true`로 격상했다. `addLog`는 null/false 선택 필드를 생략하는 희소 객체로 직렬화(`maxSave` `1,261KB -> 474.6KB` 62% 경량화)하며 `MAX_LOGS = 2,400` 초과 시 0세 탄생과 최근 기록을 보존하고 중반기(25%~75%) 비하이라이트 일상 로그부터 우선 제거한다.
* **UI & 기록서 내보내기 (`RecentChronicleList.tsx`, `FullChronicleView.tsx`, `GameApp.tsx`, `chronicleText.ts`):**
  * `.log-context`로 `[사건명]` 및 `선택: "요약"`을 출력하고 `.txt` 내보내기에도 `[배지: 사건명] 선택: "..."`을 반영했다.
  * `FullChronicleView`에 4종 필터(`핵심 전기 (하이라이트)` / `전체 기록` / `중대 사건 · 전직` / `일상 · 부조리`), `<nav class="chron-toc" aria-label="생애 장 목차">` 점프 버튼(`prefers-reduced-motion` 존중 + `<h3>` 포커스 이동), 최하단 `<section id="chron-final-obituary">` 최종 부고·평결 섹션을 추가했다.
  * `GameApp.tsx`에서 사망 후 `#btn-step` 클릭 시 방어 토스트/알림 피드백을 추가했다.

### 2.2 `[B-2]` 0세 전용 연대기 · 단기 서사 기억(Momentum) · 반복 감쇠 · 네임드/인연 리밸런싱 · 모순 연대기 패치
* **신규 무순환 엔진 모듈 (`src/engine/narrativeMemory.js` · 628줄 · 22.4KB):** 서사 기억·반복 감쇠(`computeChronicleWeight`), 네임드 체감(`computeNamedEncounterMultiplier`: `0회 x2.5 -> 1~3회 x1.5 -> 4~6회 x0.8 -> 7회+ x0.35`), 인연 회수 식별(`isBondFollowUpEvent`, `x6.5` 부스트), `SUPERSEDE_TAG_RULES`, `CHAOS_REVOKED_IMPERIAL_TAGS`(55종), `applyAlignDeltaWithOpposition`, `applyChaosAlignmentShift`, `pickEnvHazardText`, `buildDynamicWoundsDeathCause`, `buildQuarterlyWoundsDeathCause`, `sortTagsByImportance`를 무순환 DAG로 분리하고 `scripts/qa.mjs`(Gate 2) 및 `scripts/qa/distGate.mjs`(Gate 8, 11모듈 격리)에 등록했다.
* **0세 전용 & 1~5세 보강 (`src/data/chronicles/childhood_infants.js` 신규 32건 · `childhood.js` 1회성 19건 `once: true`):** 0세 신생아 전용 12종(크리그·보이드본·귀족·스콜라·야만·일반 각 2종), 1~5세 주요 축 보강 16종, 그림다크 유아·아동기 4종을 신설하고, `generateDailyFlavor`에 크리그 전용 폴백을 보강했다. 0세↔1~5세 크리그(`발목` 각인 통일)·스콜라 중복을 차별화했다.
* **모순 연대기 4대 군 전수 패치 (+9건 보강, 총 연대기 `970 -> 1,011건`):**
  * `chronicles/careers_specialists.js`: 직급 태그 연대기에 현역 `anyCareers` 및 `excludeRealms: ["heretic"]` 명시, `ch_s12_reg_tanith`에 `minYear: 765` 추가, `ch_s12_ganger_2` 조사 교정.
  * `chronicles/chapters.js`: 초기 33종에 `excludeBodyClasses: ["dreadnought", "daemonic"]`·`excludeRealms: ["heretic"]` 보강 + 드레드노트 전용 3종(`ch_s26_dread_1~3`) 신설.
  * `chronicles/careers.js`: 국교·아스타르테스·중대장 연대기 모순 제거 + 비코덱스 중립 챕터 마스터 2종·카오스 2종·그림다크 카오스/전략 지휘관 2종 신설(`+6건`).
  * `chronicles/eras.js`: `ch_era_4tyranic_1`(`maxYear: 1055`), `ch_s6_era_arks_of_omen`(`maxYear: 1045`), `ch_s18_era_m42_vahl_miracles`(`maxYear: 1050`), `ch_era_pre_rift`(`minYear: 900`) 연대 상·하한 보강.
  * `chronicles/arcs_named.js` · `worlds.js` · `lifecycle.js`: 충성파 네임드 20종·고향 기억(`ch_arc_lost_home`, 바알 제외·`tanith_ghost`/`anyHomeWorlds` 적용)·카디아 3종(`maxYear: 999`)·단테(`천여 년`)·크리그(`excludeHomeWorlds`)·고령/하층/오그린 정합성 전수 패치.

### 2.3 `[B-3]` 정체성 연속성 · 가상 태그 합류(`directMetCharacters`) · 구/신 인연 13종 통합
* **`supersedeTags` & 카오스 전향 정리:** 상위 직책 취임 시 하위 현역 태그 정리 + 카오스 전향 시 55종 현역 제국 직무 태그 정리 및 `humane`/`dogmatic` 50% 감쇠.
* **가상 `met_*` 태그 합류 (`src/engine/reqEvaluator.js`, `stateLifecycle.js`, `createEngine.js`, `endings.js`):**
  * 스포트라이트 목격 목록(`state.metCharacters`)과 직접 교류 목록(`state.directMetCharacters`)을 분리 보관하고, `buildHydratedTagSet` + `getEventBuckets` + `getChronicleBuckets`가 `state.directMetCharacters`를 가상 `met_<cid>` 태그 및 버킷으로 자동 합류한다. `SAVE_VERSION 4 -> 5` 마이그레이션에서 기존 `state.tags`의 `met_*` 항목을 무손실 이관·제거해 `state.tags`와 영혼의 전당 raw `met_*` 오염 0건을 달성했다.
* **인연 상태 전이 & `minTagAge` 가드 (`src/data/core/tags.js`, `reqEvaluator.js`, `lifecycle_elder.js`, `bonds_s21_6.js`, `lifecycle_mature.js`):**
  * `bond_mentor_legacy`("스승의 유훈"), `bond_rival_resolved`("숙명의 결말") 2종 등록(`TAG_LABELS = 230`).
  * `state.tagAcquiredAge` 및 `req.minTagAge` 구현(`describeReq` 포함)으로 1년 만에 자녀 장성 출정·동료 결성 직후 희생/배신 같은 시간 역전을 차단했다(`ev_s5_bond_heir_legacy` 16년, `ev_s3_bond_comrade_fate`/`mentor_legacy`/`rival_reckoning` 5년, `ev_bond_comrade_sacrifice`/`heretic_betrayal` 3년).
  * 유령 인연 차단(`removeTags` 상태 전이), `bonds_s21_6.js` 아포세카리 분기·결성 실패 경미 대가·단테 `minYear: 700`, `lifecycle_mature.js::ev_s20_mat_08` 혈청 공급난/상속 분화(기계교·소로리타스 제외), `named_crossover.js:195` `minStats -> stats` 오타 교정을 반영했다.

### 2.4 `[B-4]` 죽음의 품격 & 임종 전조
* **승리 직후 즉사 전이 & 동적 사인 (`createEngine.js`, `narrativeMemory.js`):** 분기 선택으로 `wounds <= 0` 확정 시 전이 문장 추가 + 세력·연령·민간 정합 동적 사인 생성(`buildDynamicWoundsDeathCause`), 동시에 `corruption >= 100`에 도달하더라도 상처 사망 시 `corruption = 99` 상한 캡으로 사인↔카오스 스폰 부고 모순을 원천 차단했다.
* **생애 1회성 위기 2종 (`endings.js`):** `dyn_corruption_brink`(오염 임계 저항, 표준/그림다크 차등) 및 `dyn_twilight_bedside`(황혼의 병상 — `age >= 45`, 비초인·비크리그·비암살청 한정, 카오스 전용 선택지 라벨 분기) 구현.
* **노화 임계 `0.78` 통일 & 환경 위험 정밀 테이블:** `lastVitalCause` 추적 + `buildQuarterlyWoundsDeathCause`(45세 미만 가혹 환경 조기 사망 시 `"노환"` 미출력) + `pickEnvHazardText`(악마·드레드노트·초인·배교 최우선 분기, 야만/낙원/귀족 아동 분기, 정치 암살 문구는 실제 필멸/의체 통치 직책 11종 한정).

### 2.5 `[B-5]` 다층 전기 부고 · 영혼의 전당 기억 영구 보존 (+ Stage 25 이관 4건)
* **부고 등급 다양화 (`endings.js`):** `living_miracle`을 최고위 직책 아래로 내리고 평온 영면 시 `"헌신과 행적"` 분기, 일반 제국 핵심 8개 트리 + 템페스투스(`tempestus_prime_cmd`/`tempestus_scion`) + 기계교 3종 + 길드 + 언더하이브/암흑가(`hive_crime_lord`) 전용 부고 신설, `IMPERIAL SAINT-CLASS ARCHIVE` 문턱 `score >= 250` 상향.
* **4층 전기 에필로그 (`buildObituaryEpilogue`):** 출신->최종 궤적 대비(타락 낙차 포함) + 구/신 15종 인연 통합(110세+ 장례 정합 + 전사 겸용) + 3축 성향 & 후천 긍정 특성(`josa(..., "이라/라")` 적용) + `directMetCharacters` 직군 친화도 기반 네임드 1인(비밀 수호자 익명 전승 분기 + 셀레스틴/모르벤 발 분리).
* **Stage 25 이관 4건 전량 편입:** `stateLifecycle.js`(`schola_progenium`/`planetary_noble`/`rogue_trader_scion` 앱휴먼 배제), `endings.js`(항법사 니힐루스 분기·파테르노바 신격화 표현 제거·챕터 마스터 `"성채와 함대"` 비코덱스 중립화), `careerRules.js`/`travel.js` 보조 `!disowned_noble` 2중 가드, `GameApp.tsx` 사망 후 `#btn-step` 방어 피드백.
* **영혼의 전당 보존 & UI (`storage.ts`, `HallOfSoulsApp.tsx`, `ObituaryModal.tsx`):** `HallEntry`에 `highlights`(최대 35건), 중요도 정렬 `tags`(최대 64슬롯 · `met_*` 0건), `lastAlignKey` 보존, `verdict` 상한 `1,400자`, 공용 3단계 `QuotaExceededError` 폴백(`writeHallWithFallback`, 저장·백업 복원 공용). `HallOfSoulsApp`에 추모 비문 상시 노출·하이라이트 목록·고유 SR 라벨(`<summary>` 및 복사 버튼에 `이름, 나이`) 적용. `ObituaryModal`에 3줄 핵심 전환점 요약·후천 특성·인연 목록 추가 및 챕터명 2중 낭독 차단.

---

## 3. 400생애 (표준 200 + 그림다크 200) KPI 전/후 실측 비교

| 실측 지표 | Stage 25 기준선 (표준 / 그림다크) | Stage 26 목표 | Stage 26 최종 실측 (표준 / 그림다크) | 판정 |
| --- | --- | --- | --- | :---: |
| 사건 결과 로그 문맥 누락률 | 100.0% / 100.0% | 0.0% | **0.00%** (0/10,362) / **0.00%** (0/9,220) | 달성 |
| 일상 연대기 생애 내 반복률 | 40.9% / 36.4% (장수 60~70%) | 20%대 억제 | **29.25%** / **20.35%** (QA Gate 5 300생애 **20.9%**, 장수 53.6~57.4%) | 대폭 개선 |
| 전직 직후 3분기 내 직군 연대기 적중률 | 22.4% / 22.9% | 55% 이상 | **64.90%** / **66.71%** | 초과 달성 |
| 영혼의 전당 태그 잘림 / raw `met_*` 유출 | 36.0% / 26.0% (다수 유출) | 0.0% / 0건 | **0.00%** / **0건** (양 모드 공통) | 달성 |
| 인연(`bond_*`) 생애당 후속 사건 평균 | 0.38건 / 0.24건 | 1.0건 수준 | **1.19건** / **0.88건** (합산 평균 **1.04건**) | 달성 |
| 0세 폴백 발생 / 단일 고정 사인 | 매 0세 2회 / 78.5~82.0% | 0건 / 동적 100% | **0세 폴백 0건** / **고정 사인 0건** (황혼 병상 36/38회, 오염 임계 8/13회) | 달성 |
| 부고 등급 상위 4종 편중 (400생애 합산) | 62.5% | 40% 이하 | **33.25%** (133/400) | 초과 달성 |
| `audit-health.mjs` 최대 저장 크기 (`maxSave`) | 984.7KB (초기 Stage 26: 1,261.4KB) | <= 2,048KB | **474.6KB** (`avg=46.2KB`, 희소 `addLog`로 62% 절감) | 대폭 개선 |

---

## 4. 3인 독립 읽기 전용 감사 및 해소 기록 (Round 1 -> Round 3)

| 감사관 (읽기 전용 `enable_write_tools: false`) | Round 1 판정 | 적발 및 해소 내역 | 최종 판정 |
| --- | :---: | --- | :---: |
| **`iv_lore_auditor`** | `FIX_REQUIRED` (`P0: 3, P1: 8, P2: 6`) | 비코덱스 챕터 마스터 연대기 중립화(`P0-1`), `pickEnvHazardText` 초인/드레드노트/데몬/카오스 선분기(`P0-2`), `ch_s12_reg_tanith` `minYear: 765`(`P0-3`), 크리그 의무관·유아기 행성 태그·부고 4계급 매핑·45세+ 황혼 병상 가드·파테르노바 문구·전략 지휘관 태그·`ch_arc_lost_home` 바알 제외·정본 전역 태그 4종 교체(`P1-1~8`) 및 P2 6건 전량 수정 후 Round-2 재검증 통과. | **`PASS`** (`P0/P1/P2=0`) |
| **`iv_prose_a11y_critic`** | `FIX_REQUIRED` (`P0: 1, P1: 6, P2: 6`) | Round-1 13건 전량 해소(환경 위험 술어 호응·부고 데드코드·청년 노환·동적 사인 세력 분기·0세↔1~5세 중복·`ObituaryModal` `<ul>` ARIA/챕터명 2중 낭독·`FullChronicleView` reduced-motion·`HallOfSoulsApp` `<summary>` 고유 이름·인연 `minTagAge: 3` 등). Round-2에서 신규 유입된 `endings.js` L619 `이라/라` 조사 1건(`P1-R2-1`) 및 크리그 각인 부위 `발목` 통일(`P2-R2-1`)을 즉시 수정해 Round-3 재검증 통과. | **`PASS`** (`P0/P1/P2=0`) |
| **`iv_redteam_reviewer`** | `CONDITIONAL PASS` (`P0: 0, P1: 4`) | `P1-1`(45세 미만 황혼/노환 가드), `P1-2`(동시 `wounds<=0 && corr>=100` 사인↔부고 모순 차단), `P1-3`(`HallEntry.lastAlignKey` 보존 + `writeHallWithFallback` 공용화), `P1-4`(`CHAOS_REVOKED_IMPERIAL_TAGS` 55종 보강 + `stage26-chronicle-hall.test.tsx` 실검증 강화) + 보너스 2건(희소 `addLog`, `named_crossover.js:195` `stats` 오타) 전량 반영 후 Round-2 재검증 통과. | **`PASS`** (`P0/P1=0`) |

---

## 5. Stage 27 이관 리스크 및 보류 제안 (활성 계획서 3장 승격 완료)

아래 항목은 아카이브에 고립되지 않도록 **전량 [`docs/PLAN_STAGE25_27_OVERHAUL.md`](../PLAN_STAGE25_27_OVERHAUL.md) 3장 및 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) 6장에 승격 반영 완료**했다(본 절은 Stage 26 감사 이력 보존용).

1. **`createEngine.js` 경고선 직전(`1,925줄 / 75.1KB` vs 경고 `1,950줄`) -> Stage 27 `[C-1]` 승격 완료:** `scripts/qa.mjs`(`3,074줄 / 163.9KB`) 분할과 함께 `createEngine.js`의 `applyOutcome`/`applyChronicle` 경계를 소규모 무순환 모듈로 분리해 1,500줄 이하 여유를 확보하고 Gate 2/8 격리 목록(12모듈)에 동시 등록한다.
2. **조기 승천 `daemon_prince`(32~99세) 무사건 공백 -> Stage 27 `[C-1]`/`[C-2]` 연계 승격 완료:** 시드에 따라 `maxAdultQuietQ=54(daemon_prince@81)`이 발생할 수 있으므로 `[C-1]` `maxAdultQuietQ <= 18` 하드 게이트 승격은 반드시 `[C-2]` 조기 `daemon_prince`/`assassin_operative` 보강과 동반 적용한다.
3. **미지원 `req` 키 화이트리스트 & 실 SR `<li>` 합산 길이·Hall 왕복 검수 -> Stage 27 `[C-1]` 승격 완료:** `minStats`류 묵음 오타 정적 차단 및 `eventTitle+choiceSummary+text` 합산 청취 길이·`saveToHall -> sanitizeHallEntry`(`lastAlignKey`/`highlights`) 왕복 검사를 상시 게이트화한다.
4. **후순위 보류 후보 (`[B-3b]` `state.bonds` 고유 인명 슬롯 & 단명/크리그 청년 전용 최후 위기 분기):** 필수 트랙 범위 외이므로 Stage 27 마감 이후 여유 시 별도 검토한다.

---

## 6. 최종 통합 검증 실측 수치 (Stage 26 마감 기준)
* **누적 코퍼스:** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=92 (선택 91)`, `CHAPTERS=9`, `CHARACTERS=28`, `TIMELINE=29`, `EVENTS=808 (역사 포함 837)`, `CHRONICLES=1,011`, `GLOSSARY=48`, `TAG_LABELS=230`, `WORLD_TAG_LABELS=49`, 엔진 **11모듈**(`maxEngine=75.1KB`, `createEngine.js=1,925줄`), 코어 **15파일**(`maxCore=67.2KB`), 사건 **64파일**(`maxEv=87.0KB`), 연대기 **25파일**(`maxCh=50.5KB`), `SAVE_VERSION = 5`.
* **`npm run verify`:** Gate 1~6 0오류, `Gate 4P` 22페르소나 × 2난이도 + 500조합 퍼저 `collisions=0, fuzzLeaks=0, minChroniclePool=12 >= 8`, `audit-health.mjs` 200생애 0크래시·0소프트락·`maxSave=474.6KB <= 2048KB`, `tsc --noEmit` 0오류, **Vitest `37/37 PASS`** (`tests/game-a11y.test.tsx` 32 + `tests/stage26-chronicle-hall.test.tsx` 5), Astro 9페이지 빌드 0경고, **Gate 8 `dist/` 격리 0오류** (`codexOverviewJS=0KB`, `narrativeLeaks=0`, `engineLeaks=0`).
* **`npm run qa:deep && npm run coverage`:** 7대 게이트 0오류 (`2,299 req specs`, 120 승급 간선 0데드락, 1,500 표준 + 300 그림다크, `maxRepeat=2`, `nihilusMismatch=0`, `childStuck=0`, `standardLeaks=0`, 네임드 28/28 100% 커버).
