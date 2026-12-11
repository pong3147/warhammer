# 1 / QUADRILLION : IMPERIALIS VITA — v2.0 근본 아키텍처 개편 마스터 계획서 (`PLAN_V2_OVERHAUL.md`)

> **상태:** `[활성 · Session 1 (Phase 1A) · Session 2 (Phase 1B) · Session 3 (Phase 2) 완료 · Session 4 (Phase 3) 예정]` (아카이브: [`ROADMAP_V2_PHASE1A.md`](./archive/ROADMAP_V2_PHASE1A.md) · [`ROADMAP_V2_PHASE1B.md`](./archive/ROADMAP_V2_PHASE1B.md) · [`ROADMAP_V2_PHASE2.md`](./archive/ROADMAP_V2_PHASE2.md))
> **목적:** 실전 50년 플레이로그(`네리사 울프슨`)와 전체 코드베이스(현 18개 엔진 모듈 · 92선택 직군 · 899개 사건 · 1,085개 연대기 · `SAVE_VERSION = 8`) 전수 감사에서 드러난 **5대 구조적 결함**을 땜질이 아닌 **엔진 법칙·상태 모델·서사 합성·QA 불변량 차원**에서 근본 재설계한다.
> **절대 전제 (Hard Invariants):** [`AGENTS.md`](../AGENTS.md) 2장의 정적 SSG/GitHub Pages 아키텍처, 시각장애인 스크린 리더 접근성(최우선), 소프트락 0건, IP 안전 원칙 및 **기존 수작업 서사 자산(899사건 + 1,085연대기) 폐기율 0%(도달성 100% 보존)**을 반드시 준수한다.

---

## 0. 기준선 및 실측 결함 감사 요약

### 0.1 현행 기준선 (Stage 29 마감 시점)
* **코퍼스:** 행성 `23`, 출신 `11`, 선천 자질 `12`, 직군 `91 (+child)`, 챕터 `9`, 네임드 `28`, 역사 대사건 `TIMELINE 29`, 분기 사건 `EVENTS 870` (합계 `899`, 선택지 `2,816`), 일상 연대기 `CHRONICLES 1,085`, 개념 사전 `48`, 태그 `230`, `SAVE_VERSION = 6`, 엔진 `12모듈`, Vitest `44/44 PASS`.

### 0.2 실측으로 확인된 5대 구조적 결함 (단일 로그가 아닌 전 플레이 공통 현상)
1. **부정형 블랙리스트(`exclude*`) 파탄 — 행성·신분·인격 모순:**
   * `catachan`·`baal`·`nocturne`이 `"feral"` 태그가 아닌 `"death"`만 가져, `"feral"`만 막은 도시·공장 콘텐츠(**21사건 + 15연대기**)가 데스 월드에 유출됨.
   * `ev_schola_scout`(`maxAge: 14`, `anyCareers: ["child"]` 누락)가 14세 1분기 `menial_worker` 자동 배정과 경합해 스콜라 입학 후에도 공장 노동자로 고착됨.
   * 행성 사건 **122/131건(93.1%)**, 테마 사건 **316/372건(84.9%)**에 계급 상한 가드 부재(Tier 5 이단심문관에게 **104/131건** 노출, 명백한 잡역/하급 실무 **~21건** 직접 유출). `SUPERSEDE_TAG_RULES`는 91직군 중 **7개만 등록**되고 `onJoin`보다 먼저 실행돼 하위 태그가 되살아나며, 다계급 연대기 **10건+**가 승급 후에도 하위 배지(`[어콜라이트]` 등)를 출력함.
   * `alignment.js` 기본 성향 연대기 **9~12건**에 성향 하한/상한 조건이 없고 `unseenFresh` 강제 소진 규칙과 결합해, **교조 97(광신의 화신)** 캐릭터가 반대 성향(횡령·부하 등치기·절도 묵인)을 **수학적으로 반드시** 수행하게 됨.
2. **무상태 텔레포트 · 시간 붕괴 · 유령 네임드 테마파크:**
   * 전 **22종 시련 직군**에 위치(`anyWorlds`) 제약 0건(오펠리아 VII에서 테라 방문 없이 즉석 테라 영혼 결속 통과).
   * `TIMELINE` **20/29건(69.0%)**이 `filter.or` 태그 우회로 성역을 초월해 현장 참전 텔레포트.
   * `named*.js` **41/41건(100%)**이 최상위 위치 잠금 0건(본문 지명 하드코딩 21건 전원 우회 가능), 2.5배/1.5배 가중치 부스트로 필멸자 1인당 평균 **4.18명** 조우.
   * `captureAndRegisterEventCharacters`가 사건 발동 시점에 `metCharacters`를 선등록해 `TIMELINE` **21/21건(67.7% 분기)**에서 유령 조우 크레딧 발생.
   * `worlds_dispatch.js` **15건** 부임 연대기에 도착창 조건·`once: true` 부재(도착 4.5년 뒤 "처음 주둔한 밤" 출력). 영아 마일스톤 **15건**이 `maxAge: 5`(3세에 "걸음마 전"). 승급 쿨다운이 `lastCareerChangeYear`를 무시해 어콜라이트 1년 만에 심문자 승급. 이단심문관 서임 후 오르도 체이닝 부재로 2년 뒤 로제트 수여식 중복.
   * `EVENTS` **459/870건(52.8%)**이 고립 단편, `minTagAge` 사용 **12건(1.4%)**, `recentContext`는 `EVENTS`에 **영향 0%**. `state.bonds`는 이름 문자열 1개만 저장해 공간·수명 연동 불가(스승 연대기 2건 소진 후 `unseenFresh`에 밀려 22년간 확률 **0.00%**).
3. **매 분기 강제 출력(Always-Emit) × 절대 나이 고정 × 맥락 절단:**
   * 0~13세 41분기에 비해 카타찬 0~13세 연대기 합집합 **28건**(크리그 **22건**), `shortLimit=8` 추락 + Soft Decay 정규화 상쇄로 **아동기(6~13세) 중복률 45.5%(최악 생애 57.9%)**.
   * `general.js` 무연고 외계/카오스 소문 **12건**이 `priority: 3`을 달아 잔여 `unseenFresh` 가중치 **58.7%** 독점.
   * `[환경 위험]` 쿨다운 0 + 같은 분기 연대기 중복 출력 + 2줄 복붙.
   * 절대 나이 고정(50세 = 노년) + 수백 년 초장수기에도 연 3분기 고정(400년 = 1,200틱) + `030.M42` 이후 공식 연표 공백.
   * 사건 전제 본문(`ev.text`, 평균 171자) **100% 폐기**, 40자 강제 절단으로 선택지 **64.6%(1,818/2,816)** 한국어 서술어 절단. `GameApp.tsx`의 `announce()` 직후 `setTimeout(focus, 0)` 충돌 및 사건 종료 후 자동 진행 영구 정지(`setSpeedState(0)`).
4. **RPG 경제 붕괴(50세 만렙 · 가짜 실패 · 특성 고갈 · 자해 고유행동):**
   * 5개 양의 합 파이프라인으로 50세 이전 정신 4스탯 100% 하드캡 + 신앙 100 포화 -> `[직군 고유 행동]`이 **스탯 +0 / 오염 +2 순수 자해 버튼**으로 전락.
   * 1,827개 d100 판정 중 실패 시 스탯 보상 **71.3%(1,303건)**, 순양수 **53.5%(978건)**, 성공과 동일 명예 태그 **8.2%(149건 · 77개 사건)**, 무피해 순보상 **3.3%(61건 · 52개 사건)**.
   * 6종 긍정 후천 특성은 일반 성공 경로가 **특성당 단 1곳(95%가 5% `critSuccess` 전용, `TIMELINE` 0/29건)** -> **71% 생애가 긍정 후천 특성 0개로 사망**.
5. **QA 사각지대:** 존재 증명(`Gate 7B`) + 생애 전체 평균 희석 + `krieg`/`voidborn`/`generic_feral` 3종만 검사 + Tier 4~5 필멸 엘리트 페르소나 0개 + 유령 `metCharacters` 회귀 테스트 고착 + 400자 DOM 제한의 40자 절단 역인센티브.

---

## 1. 핵심 현실성 검증 — 3가지 질문에 대한 정직한 공학적 해답

계획 착수 전, 대규모 개편에서 가장 위험한 3가지 우려를 명시적 제약 조건으로 잠근다.

### 1.1 "조합형 합성 · 메아리 · 시간 압축을 넣으면 한국어 문맥이 어색해지지 않나?"
**해답: 무작위 절(Clause) 이어붙이기를 금지하고, 3대 문장 품질 불변 규칙을 강제한다.**
1. **2문장 완전 분리 원칙 (프랑켄슈타인 장문 금지):**
   * 하나의 문장에 4개 변수를 우겨 넣지 않는다. 조합형 문맥 연대기는 **최대 2개의 독립 완결 문장**으로만 구성한다.
   * **문장 1 (장면):** `[독립 장소 부사구(예: "유황 매연이 깔린 아마겟돈 궤도 사령부에서,")]` + `[완결된 직군·계급 실무 서술어(예: "오르도 헤레티쿠스 관할 이단 첩보를 검열하며 성역의 기강을 점검했다.")]`
   * **문장 2 (선택적 여운 — 오직 최우선 맥락 1개만):** 최근 중대 사건 여운 / 중상 회복 / 인연 NPC 원거리 소식 / 확립된 성향 중 **단 1개**만 별도의 완결 문장으로 붙인다.
   * 모든 동적 명사 치환은 공용 `josa()` + `Gate 3B` 자동 조사·어색문구 전수 스캔으로 검증한다.
2. **수작업 2,000편 주연 · 절차적 합성 조연 원칙:**
   * 수작업으로 작성된 정적 사건(899편)과 연대기(1,085편)가 조건에 맞고 미출력이면 **항상 수작업 산문이 1순위**다.
   * 조합형 문맥 연대기와 파라미터 동적 사건(Storylet)은 **(a) 정적 풀이 소진되는 장수·초장수기, (b) 조용한 기간의 시네마틱 몽타주 요약, (c) 반복 호출되는 `career_action`의 계급별 변주**에만 등판한다.
3. **메아리(Echo)는 사건 본문 중간에 침투하지 않는다:**
   * 기존 `ev.text` 중간을 뜯어고치지 않는다. 과거 기억(`memoryHooks`)은 **① 카테고리 호환성이 확인된 독립 앞문장 리드(1문장)** 또는 **② d100 판정 보정 라벨(`+5 카시안 그레이의 현장 수첩`, `+6 40억 시민 구출의 명성`)**으로만 개입한다. 특히 판정 보정 라벨은 문맥 파손 위험이 **0%**이면서 체감 연동성이 극대화된다.

### 1.2 "기존에 많이 만들어 둔 2,000편에서 버려지는(죽는) 텍스트가 많이 생기지 않나?"
**해답: 폐기율 0% (`Gate 7B` 100% 도달성 불변) — "버리는 것"이 아니라 "제자리를 찾아 주는 것"이다.**
* 카타찬에서 매뉴팩토룸 사건을 막아도 네크로문다·하이브·포지·문명 행성에서 100% 정상 발동한다.
* Tier 5 이단심문관에게 아마겟돈 화염방사기 잡역을 막아도 가드맨·PDF·노동자·어콜라이트(Tier 1~3)에서 100% 정상 발동하며, 핵심 행성 사건 일부는 `tierVariants`로 고위직 시점(명령 하달·배후 감찰)을 추가해 오히려 활용도를 높인다.
* 유년기를 41분기 -> 22틱(유아 6 + 아동 16)으로 압축하면 1회차 중복이 0%로 떨어지고, 남는 유년기 연대기는 **2~3회차 다회차 플레이의 새로운 서사 다양성**으로 살아난다.
* **CI 강제 장치:** 기존 `Gate 7B`(전 899사건 + 1,085연대기 도달성 100%)를 v2.0에서도 그대로 유지한다. 단 1건이라도 도달 불가(dead content)가 되면 빌드가 실패한다.

### 1.3 "그 많은 텍스트(899사건 · 1,085연대기 · 2,816선택지)에 전부 적용하는 게 현실적으로 가능한가?"
**해답: 1,984건을 일일이 손으로 다 고치는 것이 아니다. 실측 기반 "3계층 분업"으로 실제 수동 편집은 전체의 ~12%(약 220~250건)에 집중하고, 나머지 ~88%는 엔진 규칙이 자동 적용한다.**

실제 코퍼스 전수 측정 결과(`node` 실측):

| 적용 계층 | 대상 범위 (실측) | 처리 방식 | 수동 편집량 |
| --- | --- | --- | --- |
| **계층 1: 엔진 자동 적용 (0건 텍스트 편집)** | **전 코퍼스 100% (~1,730+건 무수정 보존)** | `lifeRatio` 노화/장 구분, 동적 시간 압축, 선택 후 자동 재개, SR 포커스 충돌 수정, 성향 하드 락, `unseenFresh` 폭주 완화, `directMetCharacters` 분리·네임드 예산, `SUPERSEDE` 계급 사다리 자동 치환, 스탯 곡선·캡 인식 `careerActions`, `[환경 위험]` 쿨다운, `LogEntry` 첫 문장 전제 자동 추출(**850/899건 = 94.5% 즉시 완결**), 선택지 85자 완결 저장(**2,800/2,816건 = 99.4% 즉시 무절단**) | **데이터 파일 편집 0건** (엔진·UI 모듈만 수정) |
| **계층 2: 규칙 추론 + 소수 명시 오버라이드** | `world.capabilities` (23행성), `roleBand` 기본값 (기존 `anyCareers`/`anyTrees`/`maxSocialTier`에서 자동 추론), 장문 전제/선택지 예외 | 23행성 능력표(`worlds.js` 1파일) 선언 + 엔진이 기존 `req`에서 `roleBand` 자동 추론 + 예외 오버라이드(`ev.text` 95자 초과 첫 문장 **49건**, 80자 초과 선택지 **16건**) | **1파일(23행성) + 예외 65필드** |
| **계층 3: 정밀 수동/병렬 리라이트 (핵심 결함 집중)** | 실제 모순·텔레포트·가짜 실패·중복이 확인된 항목만 타격 | 도시/공장 유출(**21사건+15연대기**), Tier 4~5 잡역 유출(**~25~35 행성/테마 사건**), `TIMELINE` 3단계 공간화(**20건**), `named*.js` 위치 계약(**41건**), 무피해 보상 `fail`(**52개 사건**) & 성공 동일 태그 `fail`(**77개 사건**), `worlds_dispatch.js` 도착창(**15연대기**), 영아 마일스톤(**15연대기**), `alignment.js`(**12연대기**), `general.js` 소문(**12연대기**), 하위 배지 혼용(**10연대기**), 후천 특성 일반/역사 배치(**~20건**) | **약 220~260건 정밀 수정** (병렬 `iv_data_writer` 2~3라운드 분량, 완전 실행 가능) |

---

## 2. `Imperialis Vita v2.0` 8대 아키텍처 설계 명세

### 2.1 UX & 스크린 리더 최우선 개편 (`GameApp.tsx` · `chronicleText.ts` · `FullChronicleView.tsx`)
1. **선택 후 자동 재개 (`autoResumeAfterEvent`):**
   * `UserPrefs`에 `autoResumeAfterEvent: boolean` (기본 `true`) 추가.
   * 자동 재생(`speed > 0`) 중 사건 발생으로 멈출 때 `resumeSpeedRef.current = speed` 저장.
   * `handleChooseEvent`에서 선택 해소 후 `!cur.pendingEvent && cur.alive && prefs.autoResumeAfterEvent && resumeSpeedRef.current > 0`이면 이전 배속 자동 복원.
   * 고속(`>= 4배속`) 자동 재개 시 첫 틱에 **2,500ms 낭독 유예(Breather)**를 두어 방금 선택한 결과의 스크린 리더 낭독이 다음 사건에 의해 절단되지 않게 보장.
   * 수동 정지 상태(`speed === 0`)에서 수동 1틱/`다음 사건까지`로 띄운 사건은 선택 후 정지 유지.
2. **라이브 영역·포커스 경합 근절:**
   * `handleChooseEvent`에서 `announce()` 직후 `setTimeout(focus, 0)` 호출로 NVDA/JAWS/VoiceOver 결과 낭독이 끊기는 문제를 해소(포커스 이동 완료 뒤 단일 낭독 또는 결과 요약 영역 우선 낭독).
   * 자동 진행 `srAnnounce` 모드를 2단계(`"major"` 중대 사건·전직·위험 중심 / `"all"` 모든 일상 포함)로 세분화.
3. **완결형 로그 모델 (`LogEntry` v2):**
   * `LogEntry`에 `eventPremise?: string`(첫 문장 자동 추출 94.5% + 장문 49건 `ev.logPremise` 오버라이드)과 비절단 `choiceSummary`(최대 85자 완결 문장, 80자 초과 16건만 `ch.logSummary` 오버라이드 — 한국어 어절 중간 `...` 절단 **0건**) 저장.
   * `isHighlight` 기준에 실제 네임드 조우(`directMet`), 멀티-스텝 아크 기승전결, 오르도/챕터 서약, 스콜라/사이커 각성, 후천 특성 각성, 중대 분기 포함.
   * `.txt` 내보내기·복사에서 **"핵심 전기서 (하이라이트)"** vs **"전체 상세 기록서"** 선택 지원 및 스크린 리더 친화 단락 포맷 적용.

### 2.2 `lifeRatio` 생애 비율 · 동적 시간 압축(Zoom-Out/Zoom-In) · `030.M42+` 동적 시대
1. **`lifeRatio = age / effectiveLifeExpectancy` 기반 생애 주기:**
   * 절대 나이 `50세 = 노년` 폐지. 필멸/의체/리주버냇은 `lifeRatio`(`0~0.72` 전성기, `0.72~0.88` 노년·관록, `0.88+` 황혼)로 장 구분·노안/쇠약 연대기를 제어. 리주버냇 시술 시 `lifeRatio`가 하락해 자연스럽게 전성기 톤으로 복귀.
   * 초인·불멸체(`transhuman`/`dreadnought`/`daemonic`/`living_saint`)는 노화 장 대신 **세기 단위 장(`제1세기`, `제2세기`, `제3세기+`)**으로 자동 분기.
   * `reqEvaluator.js`에 `minLifeRatio`, `maxLifeRatio` 조건 키 추가.
2. **동적 시간 보폭 엔진 (`advanceStep` / `advanceQuarter` 호환 유지):**
   * 유아기(`0~5세`): **연 1틱(6틱)** — `0~1세(영아)` / `2~5세(유아)` 풀 하드 분리.
   * 아동기(`6~13세`): **반기 1틱(연 2틱 · 16틱)** + 성장 분기 사건 최소 2~4건 보장.
   * 필멸 전성기(`14~75세` 또는 `lifeRatio < 0.72` & `age < 80`): **분기 1틱(연 3틱)**.
   * 장수기(`80~149세`): 평시 **연 1틱(1년/틱)** 줌아웃.
   * 초장수·영원기(`150세+`): 평시 **3~5년 에포크 틱** 줌아웃 + 시네마틱 몽타주 1줄 요약.
   * **드라마 줌인(Zoom-In) 불변 규칙:** 다년 틱 중에도 **역사 대사건(`TIMELINE`) 연도, 활성 아크(`activeArcs`) 예약 시점, 인연 NPC 마감 연도, 14/18/19세 분기, 승급 조건 달성 연도**가 걸려 있으면 절대 건너뛰지 않고 **정확히 그 해에 멈춰 분기 단위로 줌인**한다.
   * **조용한 분기 압축:** 성인기 평온한 분기는 무의미한 잡학 소문을 억지로 찍지 않고, 조건 충족 연대기가 없거나 최근 2분기 연속 일상만 출력된 경우 연말 1줄 요약/몽타주로 압축 가능.
3. **포스트-캐논(`030.M42+`) 동적 은하 위기 사이클 (`proceduralEpochs`):**
   * `1030.M42` 이후 25~40년마다 성역 단위 거시 위기 6종(변방 와아아!, 워프 폭풍 격화, 네크론 왕조 각성, 타이라니드 촉수 잔당, 카오스 블랙 크루세이드 여진, 하이 로드 궁정 위기)을 절차적으로 순환 활성화해 `state.activeEpoch`에 기록하고 속보·사건·동적 Storylet과 연동.

### 2.3 선언적 능력·품격·성향·체류 계약 (블랙리스트 구조 대체)
1. **행성 능력 매트릭스 (`world.capabilities` — `src/data/core/worlds.js`):**
   * 전 23개 행성에 선언: `urbanLevel` (`"none"|"outpost"|"settlement"|"hive"|"ecumenopolis"`), `hasManufactorum`, `hasCivicMarkets`, `hasSpaceportTraffic`, `isWarzone`, `climate` (`"jungle"|"ash"|"ice"|"desert"|"void"|"temperate"|"irradiated"`).
   * `reqEvaluator.js`에 `sceneNeeds` (`{ minUrban, hasManufactorum, hasCivicMarkets, frontline, anyClimates, excludeClimates }`) 지원 추가.
   * 카타찬 등 데스 월드에 14세 토착 편입 경로(`pdf_trooper` 정글 수비대 등) 추가.
2. **계급 품격 대역 (`roleBand`) & 직군 사다리 Post-Join 자동 치환:**
   * 5단계 품격 대역: `"menial"` (Tier 0~1 하층·노역) | `"rank_and_file"` (Tier 1~2 사병·실무) | `"specialist_officer"` (Tier 3 장교·전문직) | `"command_elite"` (Tier 4 심문자·장군·함장·마고스) | `"apex_sovereign"` (Tier 5~6 심문관·총독·챕터 마스터·하이 로드·초인).
   * 사건/연대기에 `maxRoleBand` / `minRoleBand` 지원(미지정 시 기존 `maxCareerTier`/`maxSocialTier`/`anyCareers`에서 엔진이 자동 기본값 추론, 잡역/하급 행성·테마 사건에는 명시적 `maxRoleBand` 또는 고위직 `tierVariants` 부여).
   * `SUPERSEDE_TAG_RULES` 7개 수동 목록을 **트리별 계급 사다리 자동 치환**으로 교체하고, 반드시 **`onJoin` 적용 이후(post-join)** 실행해 하위 직무 태그 부활 차단.
3. **도덕 성향 하드 락 (Character Integrity Gate):**
   * `alignInfo.tier >= 2`(35점+) 확립 시 반대 `alignBias`를 가진 패시브 연대기는 `0.45배` 감쇠가 아니라 **엔진 레벨에서 하드 차단(0%)**.
   * `applyChronicle`의 `unseenFresh` 독점 로직을 완화해, 적합도 기준(Relevance Floor) 미만인 저우선·무연고 항목은 미출력이더라도 강제 배출하지 않음. 연대기 기본 `maxRepeats: 1`(일상 반복 명시 항목만 `2`).
4. **행성 체류 원장 (`state.worldVisits`) & 도착 전용 슬롯:**
   * `state.worldVisits[worldId] = { firstArrivedYear, arrivedYear, arrivedQuarter, visits }` 기록.
   * `reqEvaluator.js`에 `maxYearsOnWorld` / `firstVisitOnly` 지원 추가. `worlds_dispatch.js` 15종 부임 연대기는 모두 `once: true` + `maxYearsOnWorld: 1`로 도착 직후에만 1회 발동.

### 2.4 물리적 텔레포트 영구 금지 — 공간 연속성 · 서사형 전직 · 네임드 진실성
1. **장소 고정 시련의 여정화 (`trialTransit`):**
   * `sanctioned_psyker` 수동 즉석 클릭 전직 폐지 -> 사이커 각성 후 **"블랙 쉽(검은 함선) 연행 → 테라 도착(`moveWorld: "terra"`, `visitedWorlds` 기록) → 영혼 결속 의식 → 아스트라 텔레파티카 배치"** 서사 시퀀스로 전환.
   * `grey_knight`(타이탄), `custodes`/`assassin_initiate`/`high_lord`(테라), `astartes_scout`(챕터 모성) 등 장소 고정 시련은 실제 `trialWorldId` 이동 및 여정 로그를 동반.
   * **`schola_cadet` 직군(Tier 1, `cloister`, `lifeRealm: "cloistered"`)** 신설 및 `ev_schola_scout`의 `anyCareers: ["child"]` / 14세 입학 전환 정합화.
   * `createDynamicCareerOfferEvent`에 `Math.max(lastCareerOfferYear, lastCareerChangeYear)` 적용 + 직군 최소 재직연한(`minCareerYears: 3~5년`) 도입.
   * `inquisitor` 취임 직후 `createChapterSelectionEvent`와 동일하게 **즉시 오르도 선택(`createOrdoSelectionEvent`) 체이닝** 및 로제트 수여 문구 일원화.
2. **역사 대사건(`TIMELINE`) 3단계 공간 분기:**
   * `filter.or` 태그 우회 텔레포트(20건) 전면 개편:
     * **1단계 (현장 체류):** 해당 행성/성역 체류 시 즉시 현장 참전 분기.
     * **2단계 (원거리 파견 제안):** 관련 직군·인접 성역이면 먼저 **"전구 파견 명령 / 참전 자원" 제안**이 뜨고, 수락 시 **실제 `moveWorld`로 이동 후 참전**(거절 시 후방 지원/속보 처리).
     * **3단계 (원격 속보):** 무관 직군·원거리는 `dispatchText` 아스트로패스 속보만 수신.
3. **네임드 조우 공간 계약 · 예산 · `directMetCharacters` 단일 정본:**
   * 본문에 고유 지명이 박힌 네임드 사건(더 락·펜리스·테라·바알 등)은 최상위 AND 위치/전역 조건 적용(또는 원정 함대 만남 버전으로 문맥 정비).
   * `computeNamedEncounterMultiplier` 2.5배/1.5배 인플레이션 폐지 -> **필멸자 생애 네임드 조우 예산(최대 3명, 10년 쿨다운; 초인/최고위 4명)** 도입.
   * **유령 크레딧 영구 제거:** UI `<details>` 접힘 기억용 `state.seenCharacterSpotlights[]`와 실제 조우 기록 `state.metCharacters[]`(반드시 결과 `addTags`에 `met_<id>`가 포함될 때만 등록, `directMetCharacters`와 단일화)를 완전 분리.

### 2.5 "비어 보이지 않는 기술" — 상태 기반 서사 디렉터 & 절차적 합성 엔진
1. **조합형 문맥 합성 연대기 (`src/engine/proseSynthesizer.js`):**
   * 1.1절의 **2문장 완전 분리 원칙**을 따르는 30개 고품질 한국어 골격 + 행성/기후/직군/여운 슬롯 뱅크. 정적 풀 소진 구간·몽타주·`career_action` 변주에서 가동.
2. **파라미터화 동적 사건 템플릿 (`src/engine/storyletEngine.js`):**
   * 기존 초장수 전용 `centenarianOps.js`(21종)를 계승·확장해 **전 연령·전 직군·전 행성용 15~20종 동적 드라마 템플릿** 구축 (`[현장 구역] × [시대·성역 적대세력] × [실제 actors/고유명 적수] × [계급 스케일]`). 정적 풀이 얇은 구간 및 100~500세 초장수기를 빈틈없이 채움.
3. **상태 기반 서사 디렉터 (`state.activeArcs[]` · `state.scheduledEvents[]` · `state.actors{}` · `state.memoryHooks[]` · `state.worldLedger{}`):**
   * **`scheduledEvents` & `activeArcs`:** 선택지가 `scheduleEvent: { eventId, delayQuarters: [2, 5] }` 또는 `startArc`/`advanceArc`로 2~4막 연속 사건(예: 심문소 이단 수사 3막, 가드맨 전역 3막, 40억 구출·총독 실각 후폭풍)을 확정 스케줄링.
   * **`state.actors{}` (`state.bonds` 진화):** 이름 문자열에서 `{ id, role, name, worldId, careerTag, metAge, status("active"|"distant"|"deceased"), affinity, nextBeatDueAge }` 개체로 승격. 타 행성 이동 시 원격 서신 톤 전환, `overdue` 스케줄러로 10~20년 내 결말 보장(22년 실종 원천 차단), 고위직 승급 시 신분 대비 변주로 영구 잠금(5/18건) 해소.
   * **`state.memoryHooks[]` (최대 8개 핵심 기억):** 이후 사건의 호환 도입 리드(1문장) + **d100 판정 보너스 라벨(`+5 카시안 그레이의 현장 수첩` 등)**에 실시간 콜백.
   * **`state.worldLedger{}`:** 행성별 주요 업적·참사를 기록해 재방문·체류 연대기와 부고에 반영.

### 2.6 RPG 경제 · 진짜 실패 · 후천 특성 · 비자해 고유행동
1. **성장 곡선 리밸런싱:** 연간 패시브 성장을 전공 스탯 중심으로 정리하고 60% 이상 구간 수확 체감을 강화해 50세 만렙 포화 차단. `faith`·3대 `alignment`에도 고구간 체감 및 상반 선택 시 실질 하락 적용.
2. **진짜 실패 계약 (Meaningful Stakes):**
   * 무피해 순보상 `fail` **52개 사건** + 성공 동일 명예 태그 `fail` **77개 사건** 전량 수정.
   * 엔진(`outcomeChronicle.js`)에서도 일반 `fail`의 과도한 위안 스탯 인플레이션을 억제(부정 효과 없는 양수 스탯 자동 차단)하고, 핵심 분기 실패는 후속 위기(`scheduleEvent`)로 분기.
3. **후천 특성 정상화 (`AGENTS.md` §3.6 "긍정 1~2 · 부정 0~2"):**
   * 일반 성공/실패·`TIMELINE` 핵심 전역·직군 시련(영혼 결속 등)에 분산 배치 + **엔진 생애 마일스톤 각성**(중상 3회 생환, 워프 시련 누적 극복 등) 추가로 긍정 특성 보유율을 현행 `29% -> 55~75%`로 정상화.
4. **캡 인식 · 계급 분화 · 사건부 연동 `careerActions`:**
   * 모든 스탯이 캡이면 **대체 효용(활성 아크 단서 +1 / 다음 사건 판정 +10% 준비 태세 / 오염·체력 정비 / 파벌 영향력)**으로 자동 전환하고 UI에 실제 유효 획득량 명시(순수 자해 결과 **0건**). 계급별 문구·변주 3~4종 순환.
5. **`[환경 위험]` 개편:** 최소 4년 쿨다운 + `T`/`Ag` 회피 경감 + 같은 분기 연대기 중복 방지 + 계급·행성별 변주 확충.

### 2.7 `Gate 9 (9A ~ 9I)` 서사 정합성 불변량 QA 스위트
| 게이트 | 검증 불변량 | 하드 합격 기준 |
| --- | --- | --- |
| **9A** | 구간별·행성별 연대기 중복 감사 | `(행성 × 출신 × 0~5세/6~13세)` 아동기 중복률 p95 <= 15%, 아동기 3회 반복 0건 |
| **9B** | 전 23행성 Capability-Lexical 계약 | 23행성 × 4서식지 어휘·능력 계약 위반 0건 |
| **9C** | 공간 연속성 & 텔레포트 린터 | 고유 지명 본문 대비 `anyWorlds`/이동 없는 우회 `or` 0건 |
| **9D** | 계급 품격·직책 승계·서임 중복 | Tier 4~5 필멸 엘리트 페르소나 추가, `roleBand`/하위 배지/`schola+menial` 모순 0건 |
| **9E** | 도덕 성향 일관성 | 성향 Tier 2+ 시뮬레이션 중 반대 성향 패시브 로그 0건 |
| **9F** | 진짜 실패(Fail Valence) | 무피해 순보상 `fail` 0건, `fail === success` 명예 태그 복제 0건 |
| **9G** | 네임드 진실성 & 희소성 예산 | `metCharacters ⊆ directMetCharacters` 100%, 필멸자 조우 p95 <= 3 |
| **9H** | 성장 곡선·특성 분포·행동 ROI | 긍정 후천 특성 보유율 45~85%, 순이득 0 이하 `career_action` 0건 |
| **9I** | 로그 완결성 & 도달성 불변 | 한국어 어절 중간 `...` 절단 0건, 사건 `eventPremise` 100%, **`Gate 7B` 폐기율 0%** |

---

## 3. 5세션 단계별 실행 로드맵 (`Phase 1A · 1B · 2 · 3 · 4` · `SAVE_VERSION 6 -> 8`)

> **파일 소유권·안전장치 (`imperialis-vita-orchestrator` 규약 준수):**
> 공유 코어(`src/engine/**`, `src/data/core/**`, `src/components/**`, `src/lib/**`, `scripts/**`, `tests/**`)는 메인 오케스트레이터 단독 소유·직렬 구현하고, Phase 3의 데이터 정화는 배타 파일 단위 병렬 `iv_data_writer` + 3인 독립 읽기 전용 감사(`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`)로 검증한다. 매 세션 마감 시 `npm run verify && npm run qa:deep` 0오류를 유지하며, 착수 확정 시 `PROJECT_GUIDE.md` 및 `STRUCTURE.md`에 활성 계획서를 동기화한다.

### Session 1 — Phase 1A: UX · 시간 압축 · 로그 완결성 · 선제 분할 (`L4` · `[완료]`)
* **완료 요약:** `endings.js` 2분할(`crisisEndings.js`+`obituary.js`, 13모듈 격리) 및 `game-mechanics.test.tsx` 도메인 분할(`bonds-and-crises.test.tsx`, `phase1a-overhaul.test.tsx`), 선택 후 자동 재개(`#chk-auto-resume`, 4배속+ 2.5초 낭독 유예), 포커스 선이동 + 80ms 지연 `#sr-live` 낭독 및 2단계 알림 모드(`"major"`/`"all"`), `lifeRatio` 장 구분·히스테리시스·`minLifeRatio`/`maxLifeRatio` 개방, 5구간 동적 시간 압축(`0세` 첫 틱 보존 + 드라마 줌인 + 조용한 분기 몽타주), 완결형 `LogEntry` v2(`eventPremise` 전 4화면 출력 · 2,816 선택지 0% 절단 · SR 친화 `.txt`/복사 & 필터 연동) 완료. `npm run verify && npm run qa:deep && npm run coverage` **0오류**, Vitest **51/51 PASS**, 독립 3인 감사 Round 2 만장일치 **`PASS`**.
* **상세 명세 · 확정 인터뷰 · 감사 기록:** [`docs/archive/ROADMAP_V2_PHASE1A.md`](./archive/ROADMAP_V2_PHASE1A.md)

### Session 2 — Phase 1B: 엔진 물리 법칙 교체 (`SAVE_VERSION 6 -> 7`, `L4` · `[완료]`)
* **완료 요약:** `createEngine.js` -> `src/engine/timeStepper.js` 선제 분할(**14모듈** Gate 2/8 동적 격리), `SAVE_VERSION 6 -> 7` 마이그레이션, `world.capabilities`(23행성)·`roleBand` 5단계·`worldVisits` 선언적 계약, `trialTransit` 2단 여정화(미인가 사이커 `블랙 쉽 자진 출두`·테라 영혼 결속·실패 생존 출발지 복귀), `schola_cadet` 정식 신설(**92선택 직군**)·데스 월드 14세 토착 편입·승급 연한·`ev_inquisitor_ordo` 즉시 체이닝, `metCharacters`=`directMetCharacters` 단일화·`seenCharacterSpotlights` 분리·네임드 예산/10년 쿨다운, 21세력 `SUPERSEDE_TAG_RULES` Post-Join 치환, 성향 Tier 2+ 반대 연대기 0% 하드 락 & 연대기 기본 `maxRepeats: 1`(`chronDup=0.0%`), 4년 스탯 자판기 `career_action` 폐지 -> **21세력 `CAREER_DOCTRINES` + 특화 초점 시너지**, 6축 생애 마일스톤 후천 특성 각성(`posTraitLifePct=51%`, `#sr-live` 동시 병합), 영혼의 전당 24건 컴팩트(`hall60=480.2KB`), `[환경 위험]` 4년 쿨다운/`T`·`Ag` 경감 및 `maxCentQuietYrs <= 38` 하드 게이트 승격 완료. `npm run verify && npm run qa:deep` **0오류**, Vitest **56/56 PASS**, 독립 3인 감사 Round 2 만장일치 **`PASS`**.
* **상세 명세 · 확정 7대 분기 · 감사 기록:** [`docs/archive/ROADMAP_V2_PHASE1B.md`](./archive/ROADMAP_V2_PHASE1B.md)

### Session 3 — Phase 2: 절차적 서사 합성 엔진 · 상태 기반 서사 디렉터 · 25종 직군 임무 (`SAVE_VERSION 7 -> 8`, `L4` · `[완료]`)
* **완료 요약:** Phase 1B 이관 3건(`quietStartYear` 단일 원장·`SUPERSEDE_TAG_RULES`/Gate 3B 확장·`focusTimerRef` 및 `handleFastForward` 경합 제거)과 `SAVE_VERSION 7 -> 8` 승격(프로토타입 오염 차단·기존 `bonds` -> `actors` 백필) 완료. 신규 엔진 4모듈(`proseSynthesizer.js` 2문장 완전 분리 33+1 골격 + `isFallback` 우선순위, `narrativeDirector.js` 5대 3막 아크 · `scheduledEvents` · `actors` 원거리/지연 결말 · `memoryHooks` 8카테고리 + `hasLeadVariant` 가드 · `worldLedger` · `030.M42+` 6대 은하 위기, `storyletEngine.js` 6+18 동적 Storylet + `centenarianOps.js` 위임, `factionDuties.js` 25종 `faction_duty` 4년 쿨다운 · 만렙 `+8%` 준비 태세 · `"career_action"` 영구 폐지) 및 `DossierPanel` 무헤딩 1줄 요약·`<details id="dossier-memory-details">`·`careerRules` 시련 보너스 소모 반영. `scripts/qa/regressionGate_v2_p2.mjs` (`Branch 8A ~ 8G`) 및 `tests/phase2-director.test.tsx` 신설, `npm run verify`(Vitest **61/61 PASS**, **18모듈** Gate 2/8 격리)·`npm run qa:deep`(1,500+300생애)·3시드 `audit-health.mjs`(`42`, `2026`, `40000`) **0오류**, 독립 3인 감사 Round 2 만장일치 **`PASS`**.
* **상세 명세 · 확정 6대 분기 · 감사 · 이관 기록:** [`docs/archive/ROADMAP_V2_PHASE2.md`](./archive/ROADMAP_V2_PHASE2.md)

### Session 4 — Phase 3: 기존 2,000여 개 데이터 코퍼스 정밀 정화 (계층 2~3 · 약 230건 타격) (`L3` · `[예정]`)
* **착수 전 선행 가드 (Phase 2 이관 리스크 & Round 2 경미 P2 일괄 정비):**
  * **QA 모듈 선제 분리:** `scripts/qa.mjs`(`81.6KB / 1,750줄`)는 경고선(95KB/1,950줄)에 근접했으므로, Phase 3 신규 4트랙 스키마/린터(`logPremise`, `choice.logSummary`, `deployOffer`, `sceneNeeds`)와 동적 생성기(`GENERAL_STORYLETS`·`EPOCH_STORYLETS`·`FLAGSHIP_ARCS`·`FACTION_DUTY_PROFILES`) × `personaGate` 전수 스윕은 반드시 `scripts/qa/` 하위 독립 모듈로 분리 배치한다.
  * **Round 2 비차단 `P2` 일괄 반영:** `narrativeDirector.js:686` (`arc_inquisition_cell` 3막 선택지 2의 `"궤도 폭격/수백만 시민"`을 `${collateralPhrase}`·`voidborn` 분기로 정렬), `storyletEngine.js` (`L707` `!["sororitas", "ecclesiarchy"].includes(ctx.tree)`, `L304` `high_lords_schism` `!ogryn && !astartes_recruit`, `L852` 그레이 나이트 `"영혼 결속"` 제외), `proseSynthesizer.js:115-123` (`skel_astartes_*` `!dreadnought`), `timeStepper.js:927` (`quietStartYear <= state.year`), `factionDuties.js:603` (세속 `underworld` Choice 2 성향 `{ ruthless: 1 }` / `{}`), `stateLifecycle.js:526-580` (`tags`/카운터 맵 프로토타입 키 위생).
* **병렬 `iv_data_writer` 4트랙 (파일 비충돌 배타 소유):**
  * **트랙 A (행성·유년기·연대기 정화):** 도시/공장 유출 21사건+15연대기 `sceneNeeds` 전환, 영아 마일스톤 15연대기 `0~1세` 분리, `worlds_dispatch.js` 15건 `once: true`+`maxYearsOnWorld: 1`, `alignment.js` 12건·`general.js` 소문 12건·하위 배지 10건 정화.
  * **트랙 B (공간 연속성 — 역사 & 네임드):** `TIMELINE` 20건 3단계 공간 분기(`deployOffer` 포함) 전환, `named*.js` 41건 위치 계약 및 장소 하드코딩 연대기 4건 정비.
  * **트랙 C (계급 품격 & 로그 오버라이드):** Tier 4~5 잡역 유출 ~30사건 `maxRoleBand` 또는 고위직 `tierVariants` 부여, 장문 첫 문장 `logPremise` 49건 + 80자 초과 `choice.logSummary` 16건 오버라이드.
  * **트랙 D (진짜 실패 & 후천 특성):** 무피해 순보상 `fail` 52개 사건 + 성공 동일 명예 태그 `fail` 77개 사건 개편, 핵심 `TIMELINE`/분기 ~20건 후천 특성 경로 확충, 기존 5개 잠김 인연 이벤트 신분 대비 변주 추가.
* **DoD:** `Gate 7B` 도달성 **100%(폐기율 0%)**, 독립 3인 감사(`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`) 전원 `PASS`.

### Session 5 — Phase 4: `Gate 9` 전면 가동 · 실전 블라인드 로그 검수 · 마감 (`L3` · `[예정]`)
* `scripts/qa/coherenceGate.mjs`(`Gate 9A ~ 9I`) 신설 및 `npm run verify` / GitHub Actions CI 상시 승격(신규 로직은 반드시 별도 모듈로 분리해 `scripts/qa.mjs` 95KB/1,950줄 상한 여유 유지).
* **UX 보류 정비(선택):** `GameApp.tsx`의 미추적 `window.setTimeout(..., 0)` 포커스 타이머 5곳을 단일 ref로 통합하고 `handleFastForward` SR·포커스 순서를 `handleChooseEvent` 규약과 일원화.
* **실전 블라인드 로그 6종 추출·검수:** ① 카타찬 사이커→심문관(50세 재현 대조), ② 크리그 가드맨(단명 전선), ③ 오펠리아 VII 수녀/성직자, ④ 네크로문다 하층민→갱단/카오스, ⑤ 마크라그 귀족→리주버냇 고위직(220세), ⑥ 아스타르테스(400세 초장수·`M42+` 포스트 캐논) — 6개 전체 로그에서 **0모순 · 0텔레포트 · 0중복 루프 · 0자해 행동 · 0절단**을 직접 확인 후 `PROJECT_GUIDE.md`/`README.md` 동기화 및 아카이브 마감.
