# 1 / QUADRILLION : IMPERIALIS VITA — v2.0 Phase 1A 완료 아카이브 (`ROADMAP_V2_PHASE1A.md`)

> **상태:** `[완료 · 100% 달성 · main 병합]` (v2.0 근본 아키텍처 개편 5세션 중 **Session 1 — Phase 1A**, `L4`)
> **마스터 계획서:** [`docs/PLAN_V2_OVERHAUL.md`](../PLAN_V2_OVERHAUL.md) (`Session 2 [Phase 1B]` ~ `Session 5 [Phase 4]` 진행 예정)
> **핵심 목표:** UX·스크린 리더 접근성 최우선 개편, 5구간 동적 시간 압축 및 조용한 분기 압축, `lifeRatio` 기반 생애 주기·장 구분, 완결형 `LogEntry` v2(`eventPremise`·비절단 `choiceSummary`·SR 친화 `.txt`/복사), Gate 1 경고선 해소 선제 분할(`endings.js` 2분할 · `game-mechanics.test.tsx` 도메인 분할).

---

## 1. 사용자 인터뷰 7대 확정 설계 결정

착수 전 `/grill-me` 인터뷰 및 후속 확인으로 아래 7대 설계를 잠그고 예외 없이 구현했다.

1. **5구간 동적 시간 압축 & 유년기 옵션 단순화:**
   * 기본 동적 보폭: `0세 첫 틱(0세 신생아 연대기 보존) + 1~5세 연 1틱` / `6~13세 반기 1틱` / `14~79세 분기(연 3틱)` / `80~149세 연 1틱` / `150세+ 3~5년 에포크 틱`.
   * **드라마 줌인(Zoom-In) 불변 규칙:** 역사 대사건(`TIMELINE`) 해당 연도, 14/18/19세 핵심 분기, 치명상/오염/황혼 위기 구간(`lifeExp - age <= 12` 상한 포함), 드레드노트/승급 가능 시점에서는 다년 보폭을 해제하고 분기 단위로 자동 줌인한다.
   * 중복된 `#chk-fast-childhood`(`유년기 빠른 진행`) 체크박스를 UI에서 제거했다(엔진은 하위 호환 및 Gate 5 호환을 위해 `{ fastChildhood: true }` 옵션을 유지).
2. **조용한 분기 압축 및 수동 진행 안내:**
   * `14세+` 성인기에는 미출력 새 일상 연대기가 있으면 정상 출력하되, 2분기 연속 일상만 이어졌거나 미출력 새 일상이 고갈되면 평온 분기 잡음 로그를 생략(`quietCompressed: true`)하고 연말·다음 사건 직전(`quietCompressedCount >= 2`) 또는 `150세+` 다년 에포크에 1줄 `"세월의 기록"` 몽타주 요약으로 압축한다.
   * 수동 `#btn-step` 클릭 시에는 `#chk-sr-announce` 체크 여부나 알림 모드와 무관하게 항상 결과를 안내한다(조용히 압축된 분기는 `"평온하게 지나갔다."` 안내).
3. **선택 후 자동 재개 & 포커스-낭독 경합 해소:**
   * `UserPrefs.autoResumeAfterEvent: true` 기본값(`#chk-auto-resume`). 자동 진행 중 사건으로 일시정지할 때 `resumeSpeedRef`에 직전 배속을 저장하고, 선택 해소 후 `!cur.pendingEvent && cur.alive`이면 자동 복원한다(수동 진행 중 발생한 사건은 정지 유지).
   * `>= 4배속` 자동 재개 시 2,500ms 낭독 유예(`YearProgressBar` `"결과 확인 유예 중"`)를 부여해 직전 선택 결과 낭독이 다음 사건에 의해 끊기지 않게 보호한다.
   * 선택 해소 직후 `#recent-chronicle-heading`으로 **동기 포커스를 먼저 이동**하고 **80ms 지연 후 `#sr-live`에 간결한 결과를 낭독**한다(언마운트·새 사건·사망·신규 `announce()` 호출 시 타이머 즉시 취소).
4. **자동 진행 스크린 리더 알림 2단계화:**
   * `#chk-sr-announce`(ON/OFF, 기본 ON)를 유지하면서 `#sel-sr-announce-mode`(`"major"` 중대 기록 중심 [기본] / `"all"` 모든 일상 포함)를 추가했다.
   * `"major"` 자동 진행에서는 `death`, `career`, `danger`, `event`, `isHighlight`, 다년 에포크 몽타주(`isEpochMontage`), `유아기 역사 목격`, `은하 속보`, `성역 속보`만 자동 낭독한다.
5. **`lifeRatio` 기반 장 구분 및 `minLifeRatio` 선행 개방:**
   * `age >= 14` 로그 생성 시 `lifeRatio = age / effectiveLifeExpectancy`, `bodyClass`, `rejuvenatCount`를 기준으로 `lifeChapter`를 산출해 기록하며, 단조 히스테리시스(`MORTAL_CHAPTER_RANK`)와 `state.lastRejuvenatAge <= 2` 예외를 적용해 행성 이동·스탯 변동으로 인한 장 왕복(ping-pong)을 원천 차단하면서 리주버냇 회춘 시에만 `노년과 관록 -> 연장된 전성기 (리주버냇)` 전이를 허용한다.
   * 필멸자: `유아기 (0~5세)` / `아동기 (6~13세)` / `청년과 입문기` / `전성기와 전선` / `연장된 전성기 (리주버냇)` / `노년과 관록` (`40+ & >=0.72`) / `한계와 소모기` (`30~44 & >=0.88`) / `황혼기` (`45+ & >=0.88`).
   * 초인·불멸체 및 초장수 의체·항법사·기계교(`age >= 100 && lifeExpectancy >= 220`): 세기 단위 장(`제1세기 · 초월의 시대`, `제2세기 (100~199세)`, ...).
   * `reqEvaluator.js`에 `minLifeRatio`/`maxLifeRatio`를 선행 개방하고 노년기 필멸 연대기(`lifecycle.js`, `wear_tradeoff.js`)에 즉시 연동했다.
6. **`eventPremise` 전 4화면 출력 및 선택지 0% 절단:**
   * 실시간 인생 기록(`RecentChronicleList`), 전체 인생 기록서(`FullChronicleView`), `.txt`/복사(`chronicleText.ts`), 영혼의 전당 핵심 전기(`HallOfSoulsApp`) **전 4화면**에 `[상황(eventPremise) -> 선택(choiceSummary) -> 결과]` 3단 완결 구성을 적용했다. `ActiveEventPanel` 전문 및 선택 직후 `#sr-live` 간결 낭독은 그대로 유지한다.
   * `summarizeChoiceLabel`(96자 완결 보존)로 전체 **2,816개 선택지**의 한국어 어절 중간 `...` 강제 절단을 **0건(0%)**으로 해소했다.
7. **SR 친화 `.txt`/복사 포맷 및 활성 필터 동적 연동:**
   * `chronicleText.ts`에서 `====`/`----` 장식선을 전면 제거하고 빈 줄·`[생애 요약]`·`[최종 부고 및 평결]`·`[제N장 · ...]`·`상황:`/`선택:`/`결과:`/`변화:` 줄바꿈 포맷을 적용했다.
   * `FullChronicleView`의 복사/`.txt` 저장 버튼 라벨과 내보내기 범위가 현재 선택된 필터 탭(`highlights`/`all`/`major`/`chronicle`)에 동적으로 연동되며, `ObituaryModal`의 `#btn-obit-copy`(`부고·핵심 전기 복사`)는 핵심 전기(`highlights`)를 복사한다.

---

## 2. 구현 및 변경 파일 요약

### 2.1 선제 분할 (Gate 1 경고선 해소)
* **`src/engine/endings.js`(삭제, 구 84.3KB) -> 2분할 (엔진 12모듈 -> 13모듈):**
  * `src/engine/crisisEndings.js` (520줄 · `32.4KB`): 명예 마감, 오염 임계(`dyn_corruption_brink`), 청년 치명상(`dyn_youth_fatal_stand`), 황혼의 병상(`dyn_twilight_bedside`).
  * `src/engine/obituary.js` (904줄 · `52.3KB`): 4층 다층 전기 에필로그 및 생애 등급 판정(`evaluateLifeGrade`).
  * `scripts/qa.mjs`(Gate 2) 및 `scripts/qa/distGate.mjs`(Gate 8)에 13모듈 정적 번들 격리 목록 동기화.
* **`tests/game-mechanics.test.tsx`(구 1,808줄 / 80.4KB) 도메인 분할:**
  * `tests/game-mechanics.test.tsx` (1,116줄 · `51.7KB` · 15테스트)
  * `tests/bonds-and-crises.test.tsx` (711줄 · `29.4KB` · 6테스트)
  * `tests/phase1a-overhaul.test.tsx` (718줄 · `30.1KB` · 7테스트 — Phase 1A 전체 규격 검증)

### 2.2 엔진 · 라이브러리 · 데이터
* `src/engine/formatters.js`: `summarizeChoiceLabel`(96자 완결 보존), `getLifeChapterRank` 등 포매터 확장.
* `src/engine/narrativeMemory.js`: `extractEventPremise`(라틴 이니셜 `(?<![A-Z])` 보호 포함 첫 문장 추출), `buildQuietMontageText`(11개 진영·직군 아키타입 × 3회전 변주 — 카오스 선순위 판별, `child`/암살청/기계교 분기, 타 행성 크리그·비테라 쿠스토데스·`챕터 테크마린`·보이드본·카오스 신앙 초점 정합화).
* `src/engine/reqEvaluator.js`: `minLifeRatio`/`maxLifeRatio` 조건 평가(`SUPPORTED_REQ_KEYS` + Gate 7B 도달성 연동).
* `src/engine/stateLifecycle.js`: `computeLifeChapterLabel`(필멸 `lifeRatio` + `한계와 소모기` + 리주버냇 전용 장 + 초인/초장수 세기 장), `lastRejuvenatAge`·`quietCompressedCount`·`age0InfTriggers` 상태 초기화.
* `src/engine/outcomeChronicle.js`: `LogEntry` v2 필드(`eventPremise`, 비절단 `choiceSummary`, `lifeChapter`, `isEpochMontage`, `isHighlight` 확장), `flushQuietMontage`(`ageOverride`, `isEpochMontage`), `hasUnseenFreshChronicle(state, reqCtx, minReqAge)` 지원.
* `src/engine/careerActions.js`: 리주버냇 시술 시 `state.lastRejuvenatAge = state.age` 기록.
* `src/engine/careerRules.js`: `createDynamicCareerOfferEvent`의 `yearlyStep` 발탁 확률 보정(`1 - Math.pow(1 - rawMaxProb, 3)`)으로 `80+` Tier 6 승급 확률 보존.
* `src/engine/createEngine.js`: 5구간 동적 시간 보폭(`0세 첫 틱` 포함), 드라마 줌인(`lifeExp - age <= 12` 황혼 상한), 조용한 분기 압축(`quietCompressedCount >= 2` 기준 일관화), `150세+` 에포크 루프 `minReqAge: 100` 마일스톤 우선 출력 및 `!(hazardUsed && yearsElapsed === 1)` 가드, `MORTAL_CHAPTER_RANK` 단조 히스테리시스.
* `src/data/chronicles/lifecycle.js` & `src/data/chronicles/wear_tradeoff.js`: 노년기 필멸 연대기 `minLifeRatio` 연동 및 `minAge: 45`, `rejuvenat`/`mechanicus`/`feral`/`krieg` 정밀 제외 가드 보강.
* `src/lib/storage.ts` & `src/lib/chronicleText.ts`: `autoResumeAfterEvent`·`srAnnounceMode` 영속화, `HallHighlightEntry.eventPremise` 보존, SR 친화 단락 `.txt`/복사 포매터(장식선 0건, 필터 범위 동적 연동).

### 2.3 UI · 스타일 · QA · 테스트
* `src/components/game/{types.ts,GameApp.tsx,TimeControlPanel.tsx,YearProgressBar.tsx,RecentChronicleList.tsx,FullChronicleView.tsx,ObituaryModal.tsx}` & `src/components/hall/HallOfSoulsApp.tsx`
* `src/styles/{global.css,game-modals.css,astro-pages.css}`
* `scripts/{qa.mjs,audit-health.mjs}`, `scripts/qa/{careerGate.mjs,distGate.mjs}`
* `tests/{chronicle-hall.test.tsx,game-mechanics.test.tsx,bonds-and-crises.test.tsx,phase1a-overhaul.test.tsx}`

---

## 3. 실전 플레이로그 및 통합 검증 결과

### 3.1 실전 플레이로그 대조 검증
* **카디아 필멸자 (59세 · 157틱 · 50사건 · 18하이라이트):** `[상황 -> 선택 -> 결과 -> 변화]` 3단 완결 구성으로 전기 서사 가독성 확보, 한국어 어절 중간 `...` 절단 0건, 장식선 0건.
* **리주버냇 귀족 (150세):** `유아기 -> 전성기와 전선 -> 노년과 관록 -> 황혼기 -> 연장된 전성기 (리주버냇) -> 노년과 관록`으로 장 왕복(ping-pong) 0건 확인.
* **아스타르테스 (120세):** `제1세기 · 초월의 시대 -> 제2세기 (100~199세)` 세기 장 전환 및 `80+` 연 1틱 압축 정상 동작 확인.

### 3.2 최종 자동 검증 결과 (전 항목 0오류 · 0경고)
* **`npm run qa` (Gate 1~6):** **0 ERRORS** (`maxCore=67.2KB`, `maxEngine=68.2KB`, `maxEv=79.4KB`, `maxCh=50.5KB`, `maxCss=19.6KB`, `maxQaTest=77.7KB`, Gate 2 13모듈 격리, Gate 3B 194 유효 인연 토큰, Gate 4P 22페르소나×2난이도+500퍼저 0누수, Gate 5 소프트락 0건).
* **`npm run audit` (`scripts/audit-health.mjs`, 200생애, seed=1211393282):** **PASSED** (`crashes=0`, `softlocks=0`, `bondLeaks=0`, `maxLog=217<=260`, `maxSr=428<=580`, `maxAdultQ=13<=18`, `maxCentQ=14<=18`, `maxCentYrs=19`, `hallOK=200/200`, `hall60=562.1KB<=1,024KB`, `backupOK=60/60`, `maxSave=640.5KB<=2,048KB`, `nearLimit=0`).
* **`npm run typecheck`:** **0 ERRORS** (`src/` 전체 `any` 0건 유지).
* **`npm test`:** **51/51 PASSED** (`a11y-core` 13, `game-mechanics` 15, `bonds-and-crises` 6, `chronicle-hall` 10, `phase1a-overhaul` 7; 전체 2,816개 선택지 비절단 실측 검증 포함).
* **`npm run build` + `npm run qa:dist` (Gate 8):** **9페이지 빌드 완료, 0 ERRORS** (`codexOverviewJS=0KB`, `engineLeaks=0`, `narrativeLeaks=0`, 13모듈 번들 격리).
* **`npm run qa:deep` (All 7 Gates · 1,500 표준 + 300 그림다크):** **0 ERRORS**
  * Gate 7A/7B: `92` 직군 노드, `2,466 req` 100% 합성 도달성, `directCareerMatch(events=91/91, chronicles=91/91)`.
  * Gate 7D/7E: `120` 승급 간선 0데드락, `899` 사건 0누수.
  * Gate 6/7C (1,500생애): `maxRepeat=2`, `nihilusMismatch=0`, `childStuck=0`, `careerOffers=3476`, `youthStands=308`, **`age0Inf=1500`** (전 생애 100% 발동), `bondLeaks=0`, `reachedCareers=67/91`, `eventTitlePreserved=100.0%`, **`chronDup(perLife=1.3%, mortal=1.1%, raw=1.0%)`**, `T4+=511`, `T5+=372`, `T6=12`, `1000q=1080.3ms`.
  * Grimdark Probe (300생애): `medAge=40`, `violent=82%`, `grimdarkEvents=728`, `reachedCareers=54/91`, `standardLeaks=0`.
* **`npm run coverage`:** 0오류, 28인 네임드 단독 조우·`met_*` 후속 연대기 100% 커버 유지.

---

## 4. 독립 3인 읽기 전용 감사 기록 (Round 1 -> Round 2 만장일치 `PASS`)

| 감사관 | Round 1 판정 및 주요 적발 | Round 2 최종 판정 |
| --- | --- | :---: |
| **`iv_lore_auditor`** | `FIX_REQUIRED` — `buildQuietMontageText` 카오스 우선순위·타 행성 크리그/쿠스토데스/테크마린·`child`/암살청/기계교·보이드본/카오스 신앙 오매핑, 초장수 기계교/항법사 필멸 장 고착 및 108년 황혼 줌인, `lifecycle.js`/`wear_tradeoff.js` `minAge: 45` 및 `rejuvenat`/`mechanicus`/`feral`/`krieg` 가드 누락 | **`PASS`** (`P0=0, P1=0, P2=0`) |
| **`iv_prose_a11y_critic`** | `FIX_REQUIRED` — `TimeControlPanel.tsx` `#sel-sr-announce-mode` 중복 `<span className="sr-only">`, `GameApp.tsx` `announce()` 시 선택 지연 타이머 미취소, `extractEventPremise` 라틴 이니셜 절단 위험, `30~44세` 단명 필멸자 `황혼기` 라벨 부자연스러움(`한계와 소모기` 신설) | **`PASS`** (`P0=0, P1=0, P2=0`) |
| **`iv_redteam_reviewer`** | `FIX_REQUIRED` — P1-1 `0세` 신생아 연대기 12종 미도달(`age0InfTriggers` 게이트 추가), P1-2 `150세+` 에포크 8종 기아 및 `[환경 위험]` 당해 몽타주 중첩, P1-3 수동 `#btn-step` 침묵 및 `"major"` 1년 몽타주 노이즈, 개선 아이디어 2건(`maxCentenarianQuietYears` 계측·2,816 선택지 비항진 테스트·`80+` `yearlyStep` 승급 확률 보정) | **`PASS`** (`P0=0, P1=0`) |

### 차기 단계(`Phase 1B`) 이관 완료 확인 (유실 차단)
아래 항목은 본 아카이브에만 고립되지 않도록 활성 계획서 [`docs/PLAN_V2_OVERHAUL.md`](../PLAN_V2_OVERHAUL.md) Session 2 (`Phase 1B`) 및 [`PROJECT_GUIDE.md`](../../PROJECT_GUIDE.md) 6.2절에 모두 승격 반영했다.
1. **`src/engine/createEngine.js` (1,806줄 / `68.2KB`) 선제 분할:** Phase 1B 착수 직전 시간 보폭 루프(`shouldZoomInQuarter`, `runAnnualSettlement`, `evaluateBeatTriggers`, `advanceQuarter`)를 `src/engine/timeStepper.js`로 분리(Gate 2/8 13→14모듈 동시 갱신)하고, `scripts/qa.mjs`(1,696줄 / `77.7KB`) 신규 회귀 검증은 별도 `scripts/qa/*.mjs` 모듈로 분리.
2. **Hall 60명 용량 예산 (`321.0KB -> 562.1KB / 1,024KB`) & `SAVE_VERSION 6 -> 7` 전환:** Hall 하이라이트/JSON 용량 정책 수립 및 `tests/a11y-core.test.tsx` · `scripts/qa/regressionGate_s17_23.mjs` 구 `metCharacters` 선등록 단언 전환.
3. **Round 2 P2 4건:** `150세+` `yearsElapsed === 2` 단일 연도 라벨 보정(`501.M41 ~ 501.M41` -> `501.M41`), `audit-health.mjs` `maxCentenarianQuietYears` 하드 상한(`<= 38년`) 승격, `age 14~18` `career.id === "child"` + 조기 `heretic` 몽타주 제목 가드(`schola_cadet` 도입과 병행), `GameApp.tsx` 미추적 `setTimeout(..., 0)` 포커스 타이머 통합(후순위 UX 정비).
