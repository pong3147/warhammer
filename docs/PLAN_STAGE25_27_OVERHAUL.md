# 1 / QUADRILLION : IMPERIALIS VITA — Stage 25 ~ Stage 27 종합 정비 · 연대기 연계성·여운 대수술 마스터 계획서

> **문서 성격 (새 세션 단독 착수용 정본):** 본 문서는 Stage 24 마감 시점에 수행한 **5인 읽기 전용 Swarm 종합 검수**(`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_coverage_planner`, `iv_redteam_reviewer`, `iv_chronicle_narratologist`) + **400생애(표준 200 + 그림다크 200) 정량 실측** + **8대 아키타입 풀 생애 연대기 판독** 결과를 바탕으로 작성된 **자체 완결형(Self-Contained) 실행 명세서**다.
> **새 세션 에이전트 지침:** 이전 대화 맥락 없이 **본 문서와 [`AGENTS.md`](../AGENTS.md)만 읽고도** 트랙 A(`Stage 25`) -> 트랙 B(`Stage 26`) -> 트랙 C(`Stage 27`)의 모든 결함(파일·줄번호·원문·재현 조건)과 수정 방향, 스키마, 검증 게이트를 빠짐없이 파악해 즉시 착수할 수 있도록 작성되었다.
> **운영 규약:** 실행 시 `imperialis-vita-orchestrator` 스킬(`L3`/`L4` 라우팅, 공유 파일 메인 단독 소유, 감사관 읽기 전용 격리, `110KB/70KB` 파일 용량 상한, 단계 완료 후 `PROJECT_GUIDE.md` 갱신 및 `docs/archive/` 이관)을 반드시 준수한다.

---

## 0. 새 세션 착수 브리핑 · 기준선 스냅샷 · 실측 KPI 목표

### 0.1 최신 기준선 스냅샷 (Stage 26 완료 기준)
* **코퍼스 규모:** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=91 (+child)`, `CHAPTERS=9`, `CHARACTERS=28 (100% 커버)`, `TIMELINE=29`, `EVENTS=808 (역사 포함 837)`, `CHRONICLES=1,011`, `GLOSSARY=48`, `TAG_LABELS=230`, `WORLD_TAG_LABELS=49`, `SAVE_VERSION = 5`, 장수기 동적 작전 `16종`, **Vitest `37/37 PASS`** (`tests/game-a11y.test.tsx` 32 + `tests/stage26-chronicle-hall.test.tsx` 5).
* **모듈 용량 현황:** 엔진 **11모듈**(`maxEngine=75.1KB`, **`createEngine.js=1,925줄 / 75.1KB`** 경고 `1,950줄` 직전 여유 25줄 — Stage 27 `[C-1]` 최우선 분할 대상), 코어 15파일(`maxCore=67.2KB`), 사건 64파일(`maxEv=87.0KB`, `chaos_ranks.js=89.1KB` 95KB 근접 주의), 연대기 **25파일**(`maxCh=50.5KB`), **`scripts/qa.mjs=163.9KB / 3,074줄`**, **`tests/game-a11y.test.tsx=107.1KB / 2,308줄`**.
* **자동 QA 기준선:** `npm run verify && npm run qa:deep && npm run coverage` 7대 게이트 + Gate 8 0오류·0경고, `audit-health.mjs` (`seed=517716441`) 200생애 0크래시·0소프트락 (`maxSave=474.6KB / 2,048KB`, `avg=46.2KB`, `maxAdultQuietQ=17(underhive_ganger@30)` [단, 특수 시드 `2796163052`에서는 조기 `daemon_prince@81` 54Q 관측], `avgLogChars=75.3`, `nearLimit=0`), 독립 3인 읽기 전용 감사 전원 `PASS`.

### 0.2 400생애 · 8아키타입 정량 실측 지표 및 트랙별 개선 현황 (KPI)

| 실측 지표 | Stage 25 기준선 (표준 / 그림다크) | 담당 트랙 | 개선 목표 -> 최신 실측 (Stage 26 완료) |
| --- | --- | :---: | --- |
| 사건 결과 로그 내 원 사건 제목·선택 누락률 | 100.0% (9,237 · 7,570) | **B (Stage 26 · 완료)** | 목표 0.0% -> **0.00% / 0.00%** (`[달성]`) |
| 일상 연대기 생애 내 반복률 (장수 100세+) | 40.9% / 36.4% (장수 60~70%) | **B (Stage 26 · 완료)** | 목표 20%대 -> **29.25% / 20.35%** (Gate 5 **20.9%**, 장수 53.6~57.4% `[대폭 개선]`) |
| 전직 직후 3분기 내 직군/과거직군 연대기 적중률 | 22.4% / 22.9% | **B (Stage 26 · 완료)** | 목표 55%+ -> **64.90% / 66.71%** (`[초과 달성]`) |
| 영혼의 전당 `tags` 잘림 / raw `met_*` 유출 | 36.0% / 26.0% (합계 31.0%) | **B (Stage 26 · 완료)** | 목표 0.0% / 0건 -> **0.00% / 0건** (`[달성]`) |
| 인연(`bond_*`) 획득 생애당 후속 인연 사건 평균 | 0.38건 / 0.24건 | **B (Stage 26 · 완료)** | 목표 1.0건 -> **1.19건 / 0.88건** (합산 1.04건 `[달성]`) |
| 사망 트리거 단일 고정 사인 / 0세 폴백 | 78.5% / 82.0% · 매 0세 2회 | **B (Stage 26 · 완료)** | 동적 사인 100% / 0세 폴백 0건 -> **0건 / 0건** (`[달성]`) |
| 부고 등급 상위 4종 편중 (400생애 합산) | 62.5% | **B (Stage 26 · 완료)** | 목표 40% 이하 -> **33.25%** (133/400 `[초과 달성]`) |
| P0 결함 (접근성·드레드노트·고증·진영 모순) | P0 0건 · P1 0건 | **A (Stage 25 · 완료)** | **P0 0건 · P1 0건** 유지 (`[완료]`) |
| 성인 최대 무사건 공백 (`maxAdultQuietQ`) | 25분기 (특수 시드 조기 `daemon_prince` 54Q) | **C (Stage 27 · 차기)** | **18분기 이하** (`[C-2]` 보강 동반 후 `audit-health.mjs` 하드 게이트 승격) |

### 0.3 전체 실행 로드맵 개요 (반드시 A -> B -> C 순차 진행)

| 단계 | 트랙명 | 난이도 | 상태 | 핵심 목적 | 권장 세션 단위 |
| --- | --- | :---: | :---: | --- | --- |
| **Stage 25** | **트랙 A: 긴급 무결성 · 접근성 · 고증 · 문체 핫픽스** | `L3` | `[완료]` | P0 8건 + P1 17건 + 연계 P2 고증/문체 전량 해소, 공용 조사 헬퍼(`josa`) 정착 ([완료 아카이브](./archive/ROADMAP_STAGE25.md)) | 완료 (`554dad1`) |
| **Stage 26** | **트랙 B: 인생 연대기 연계성 · 정서적 여운 구조 대수술** | `L4` | `[완료]` | 사건 문맥 보존, 서사 기억/반복 감쇠(`narrativeMemory.js` 11모듈 분리), 0세+모순 연대기 패치(+41건), 가상 `met_*` 합류·인연 13종 상태 전이, 죽음의 품격, 다층 부고·영혼의 전당 64태그/`highlights` 보존 + Stage 25 이관 4건 완료 ([완료 아카이브](./archive/ROADMAP_STAGE26.md)) | 완료 |
| **Stage 27** | **트랙 C: QA·테스트·엔진 분할 · 상시 게이트 승격 & 콘텐츠 공백 보강** | `L3` | `[예정]` | `qa.mjs`/`game-a11y.test.tsx`/`createEngine.js` 분할, 신규 상시 게이트(미지원 `req` 키 화이트리스트·실 SR 길이·Hall 왕복 포함) 승격, 공허·Tier 2~4 중견·조기 `daemon_prince`/100세+ 암살자·비테라 쿠스토데스·23~45세·M41 초중반·비전투 일상 +60사건/+58연대기 보강 | 1~2세션 (`C-1` / `C-2~C-3`) |

---

## 1. 트랙 A (`Stage 25`) — 긴급 무결성 · 접근성 · 고증 · 문체 핫픽스 `[완료 · 554dad1 · 아카이브 이관]`

> **무손실 이관 완료:** 본 장의 `P0` 8건 및 `P1` 17건(및 연계 `P2` 고증·문체 결함)은 커밋 `554dad1`에서 100% 해소·검증(`npm run verify && npm run qa:deep && npm run coverage` 0오류, Vitest `32/32 PASS`)·독립 3인 읽기 전용 감사 `PASS`로 마감되었다.
> 원본 결함 명세, 해결 내역, 3인 감사 해소 기록 및 최종 QA 실측치는 **[`docs/archive/ROADMAP_STAGE25.md`](./archive/ROADMAP_STAGE25.md)**로 무손실 이관되었다.

---

## 2. 트랙 B (`Stage 26`) — 인생 연대기 연계성 · 정서적 여운 구조 대수술 `[완료 · 아카이브 이관]`

> **무손실 이관 완료:** 본 장의 `B-1` ~ `B-5` 코어(`SAVE_VERSION = 5`, `src/engine/narrativeMemory.js` 11모듈 분리, `childhood_infants.js` 등 +41연대기, 가상 `met_*` 버킷 합류, 인연 13종 상태 전이 및 `minTagAge`, `dyn_corruption_brink`/`dyn_twilight_bedside`, 4층 다층 부고 및 영혼의 전당 64태그/`highlights`/`lastAlignKey` 보존, 희소 `addLog`로 `maxSave` 62% 절감)와 Stage 25 이관 P2/보류 항목 4건은 100% 완료·검증(`npm run verify && npm run qa:deep && npm run coverage` 0오류, Vitest `37/37 PASS`, 400생애 KPI 검증 완료)·독립 3인 읽기 전용 감사 전원 `PASS`(`P0/P1/P2=0`)로 마감되었다.
> 원본 설계 명세, 구현 상세, 400생애 KPI 실측표 및 3인 감사 해소 기록은 **[`docs/archive/ROADMAP_STAGE26.md`](./archive/ROADMAP_STAGE26.md)**로 무손실 이관되었다. 새 세션에서는 아래 **3장(트랙 C · Stage 27)**부터 바로 착수한다.

---

## 3. 트랙 C (`Stage 27`) — QA·테스트·엔진 분할 · 상시 게이트 승격 & 콘텐츠 공백 보강

> **목표:** Stage 24~26 레드팀 및 `iv_coverage_planner` 감리에서 도출된 **QA/테스트/엔진 비대화·상시 QA 맹점**을 근본 해소하고, **가장 체감이 큰 5대 콘텐츠 공백**을 `grimdark` 전용 연대기 트랙과 함께 확충한다.
> **Stage 26 Red-Team 필수 인계 (착수 전 숙지):**
> 1. **`createEngine.js` 경고선 직전(`1,925줄 / 75.1KB` vs 경고 `1,950줄`):** `[C-1]` 최우선 작업으로 `scripts/qa.mjs` 분할과 함께 `createEngine.js`의 `applyOutcome`/`applyChronicle` 경계를 소규모 무순환 모듈로 분리해 1,500줄 이하 여유를 확보하고 Gate 2/8 격리 목록(12모듈)에 동시 등록한다.
> 2. **`maxAdultQuietQ <= 18` 하드 게이트 적용 순서:** 시드에 따라 조기 승천 `daemon_prince`(32~99세)가 54Q 공백을 밟을 수 있으므로(`seed=2796163052` 실측), `[C-1]`의 `maxAdultQuietQ <= 18` 하드 게이트는 반드시 `[C-2]`의 조기 `daemon_prince`/`assassin_operative` 보강과 동반·직후 활성화한다.

### 3.1 `[C-1]` QA·테스트·엔진 단일 파일 분할 & 신규 상시 게이트 승격

* **파일 분할 정비:**
  * `scripts/qa.mjs` (`163.9KB / 3,074줄`)에서 Stage 17~26 회귀 테스트 블록을 `scripts/qa/regressionGate.mjs`로 분리해 `scripts/qa.mjs`를 `110KB / 2,200줄` 이하로 복원한다.
  * `src/engine/createEngine.js` (`75.1KB / 1,925줄`, 경고선 `1,950줄` 직전)에서 `applyOutcome`/`applyChronicle` 경계를 무순환 보조 모듈(예: `src/engine/outcomeApplier.js` 또는 `chronicleRunner.js`)로 분리해 `1,500줄` 이하 여유를 확보하고 `scripts/qa.mjs`(Gate 2) 및 `scripts/qa/distGate.mjs`(Gate 8, 12모듈 격리)에 동시 등록한다.
  * `tests/game-a11y.test.tsx` (`107.1KB / 2,308줄`)을 도메인별 3개 스위트로 분할한다(`tests/stage26-chronicle-hall.test.tsx`와 통합 정비): `tests/a11y-core.test.tsx` (포커스·모달·SR·코덱스/사전), `tests/game-mechanics.test.tsx` (엔진·계층·성년 결단·트랙 A/B 회귀), `tests/chronicle-hall.test.tsx` (기록서 완독·영혼의 전당·백업/복원).
  * `src/components/game/types.ts`에 `RollMeta` · 상태 요약 · `ContextualOptions` 공용 인터페이스를 정밀화해 `RecentChronicleList.tsx` · `FullChronicleView.tsx` · `ObituaryModal.tsx`까지 컴파일 타임 계약을 확장한다.
* **신규 상시 회귀 게이트 승격 (Stage 25~26 감리 재발 원천 봉쇄):**
  1. `tests/a11y-core.test.tsx`: 부고 모달 닫기 포커스(`#recent-chronicle-heading`), `FocusGrid` AccName 분리, 코덱스/사전 고유 외부 링크명 단언.
  2. `scripts/audit-health.mjs`: `maxAdultQuietQ <= 18`(`C-2` 동반 적용), `maxLogChars <= 260` 및 **실 SR `<li>` 합산 길이(`eventTitle + choiceSummary + text`)** 감시를 승격하고, 매 생애 마감 시 `saveToHall` -> `sanitizeHallEntry` 왕복 무손실(태그 절단 0건, `met_*` raw ID 0건, `lastAlignKey`/`highlights` 보존)을 단언한다.
  3. `scripts/qa.mjs` Gate 4/5: **미지원 `req` 키 정적 화이트리스트 검사**(`minStats`류 묵음 오타 0건 차단), **전생애 일상 연대기 반복률 상한(`<= 28%`)** 및 **사건 결과 로그 `eventTitle` 보존율 `100%`**를 검사한다.
  4. `scripts/qa/careerGate.mjs` Gate 7E: `DATA.TIMELINE`의 `forceCareer` 및 `onJoin.addTags` 자동 병합 경로까지 포함해 폐쇄 서약·강등 누수를 정적 차단한다.
  5. `scripts/qa.mjs` Gate 3: 동적 생성기 및 데이터 전수 스캔에 `이(가)`, `은(는)`, `(으)로`, `승인 승인`, `시련] 시련`, 미치환 `{bond_...}` 잔존 0건 패턴을 추가한다.

### 3.2 `[C-2]` 콘텐츠 공백 보강 1차 팩 (실플레이 최우선 공백 — `+34사건 / +32연대기` + 장수기·피티 공백 보완)

`iv_coverage_planner` Top 1~3 공백 직격 패키지 + Stage 25~26 Red-Team 도출 무사건 공백(`maxAdultQuietQ <= 18` 하드 게이트 직결) 보강 (신규 파일은 모두 `110KB / 70KB` 상한 여유 확보, `TAG_LABELS` 230종 동결 · 기존 인연/12종 후천 특성 회수 극대화, `imperialis-vita-orchestrator` 규약에 따라 `grimdark` 전용 연대기 트랙 동반 배치):

1. **Tier 2~4 빈번 경유 중견 7직군 + `renegade_marine` + 실측 최하위 2직군(`ecclesiarchy_cardinal`/`tempestus_prime_cmd`) · 조기 승천 `daemon_prince` · 100세+ `assassin_operative`/비테라 `custodes` 공백 해소 (`+16사건 / +16연대기` + 장수기 작전·완만 피티 보강):**
   * 신규 파일: `src/data/events/careers/mid_ranks_s27.js` (+16건), `src/data/chronicles/mid_ranks_s27.js` (+16건, `grimdark` 전용 4건 포함).
   * 대상 직군: `rt_seneschal`(3사건 — Stage 24 주력 출발점 보강), `guild_artisan`(2), `guild_magnate`(2), `underhive_boss`(2), `inquisition_interrogator`(2), `primaris_psyker`(1), `skitarii_marshal`(1), **`renegade_marine` 50~99세 전용**(1사건 + 3연대기 — 실측 `maxAdultQuietQ=25` 해소), **`ecclesiarchy_cardinal`(1사건 + 1연대기)**, **`tempestus_prime_cmd`(1사건 + 1연대기)**.
   * **Stage 25~26 Red-Team 편입 — `maxAdultQuietQ <= 18` 특수 구간 봉합 및 CI 무플레이크 완만 피티 (`centenarianOps.js` · `createEngine.js` · `mid_ranks_s27.js`):**
     * 조기 승천 `daemon_prince`(최소 32세 승천 후 100세 이전 최대 54Q 무사건 공백)용 카오스 불멸자 조기 동적 작전 허용(100세 미만 정적 풀 고갈 시 워프 패권 작전 개방) 및 100세+ `assassin_operative` · 비테라(외지 파견) `custodes` 전용 동적 작전 보강.
     * `advanceQuarter`에 성인기 완만 피티(`quietAdultQuarters`: 10Q 이후 확률 점증, 적격 풀 존재 시 16Q 이내 발동 — 빈 풀 은폐 금지)를 도입해 순수 확률 변동으로 인한 CI 랜덤 시드 플레이크를 원천 제거한다.
   * 기존 버그 동시 정리: `src/data/chronicles/careers.js:164-202` (`ch_job_admin_1`, `ch_job_mechanicus_1~2`)의 `maxCareerTier: 4`와 `tier: 5` 직군(`admin_departmento_head`, `planetary_governor`, `archmagos`) 데드 매칭 3건 해소.
2. **공허(`habitat: "void"`) 초점·성향·생애주기 환류 팩 (`+10사건 / +8연대기`):**
   * 배경: Stage 24 `excludeHabitats: ["void"]` 격리의 역작용으로 공허 체류 캐릭터는 1·2막 초점 4종(`survival`/`faith`/`politics`/`forbidden`)이 0건이고 자비 성향 사건 7건이 전원 봉쇄되었다.
   * 신규 파일: `src/data/events/themes/void_focus_align_s27.js` (+10건: `anyHabitats: ["void"]` 6대 초점 함상 환류 6건 + 3대 성향 함상 딜레마 3건 + 공허 노년·선원 씨족 인연 1건), `src/data/chronicles/void_lifecycle_s27.js` (+8건, `grimdark` 전용 2건 포함).
3. **23~45세 중견기(최다 체류 연령대) 비민간 포괄 팩 (`+8사건 / +8연대기`):**
   * 배경: 현재 23~45세 앵커는 일반 필멸자 중심이며 기계교·소로리타스·기사·항법사·크리그·카오스 세력이 얇다.
   * 신규 파일: `src/data/events/themes/lifecycle_mid_s27.js` (+8건), `src/data/chronicles/lifecycle_mid_s27.js` (+8건, `grimdark` 전용 2건 포함) — 일반 필멸자 외에 기계교(감정 절제·도제 육성), 수도회/성직(신앙 권태·후배 지도), 기사/항법사(가문 승계 압박), 크리그/야만(노병의 생존자 무게), 카오스(워밴드 중견 배신) 트랙 분산 배치.

### 3.3 `[C-3]` 콘텐츠 공백 보강 2차 팩 (시대극 · 비전투 인간관계 · 무명/성지 행성 — `+28사건 / +28연대기`)

`iv_coverage_planner` Top 4~5 공백 해소 + 용량 선제 분할 (`TAG_LABELS` 230종 동결 유지, `grimdark` 연대기 트랙 동반):

1. **M41 초중반(`130~754.M41`) 시대극 팩 (`+8사건 / +10연대기`):**
   * 배경: `130~237`, `249~399`, `471~754.M41` 구간 분기 사건 0건 해소.
   * 신규 파일: `src/data/events/themes/eras_m41_early_s27.js` (+8건: 고딕 봉쇄·포트 모 조선소, 콜룸누스 병참 마찰, 말레우스기 이단 추적, 수치의 달들 검열 여파, 다모클레스 타우 선전전, 베헤모스 난민), `src/data/chronicles/eras_m41_s27.js` (+10건, `grimdark` 전용 2건 포함).
2. **비전투 일상 · 인간관계 2막 · 생활 경제 딜레마 팩 (`+12사건 / +10연대기`):**
   * 배경: 전투·위기 피로도(Crisis Fatigue) 완화 및 《80억 분의 1》 특유의 소박한 일상·생활 경제·조용한 인간관계 2막(`bond_family`/`bond_heir`/`bond_ordo_partner`/`bond_void_companion`) 확충(`Fel`/`Int`/`Inf`/`WP` 비전투 판정 중심, 12종 후천 특성 획득/극복 `removeTags` 및 `critSuccess`/`critFail` 승화 적재적소 활용).
   * 신규 파일: `src/data/events/themes/bonds_everyday_s27.js` (+12건), `src/data/chronicles/bonds_everyday_s27.js` (+10건, `grimdark` 전용 2건 포함).
3. **무명 3행성 & `ophelia7` 모성 심화 + `leadVariants` 16건 확장 + `chaos_ranks.js` 선제 분할 (`+8사건 / +8연대기`):**
   * 신규 파일: `src/data/events/worlds/worlds_gap_s27.js` (+8건: 실측 최빈약 무명 행성 정정 — `generic_hive` 2, `generic_knight` 2, `generic_paradise` 2, `ophelia7` `anyHomeWorlds: ["ophelia7"]` 2), `src/data/chronicles/worlds_gap_s27.js` (+8건, `grimdark` 전용 2건 포함).
   * 기존 고빈도 공용 사건 16건에 `leadVariants` 적용(`2.6% -> 4.3%+` 확대)으로 출신·거주 공간 대비 체감 강화.
   * 용량 선제 분할: `src/data/events/careers/chaos_ranks.js`(`89.1KB / 1,465줄`, 95KB 근접)를 `chaos_mortal.js`(필멸자 컬티스트·챔피언·4대신 각인 7건)와 `chaos_transhuman.js`(배신자 마린·카오스 로드·데몬 프린스 13건)로 선제 2분할.

### 3.4 `[후순위 보류 후보]` (Stage 27 필수 범위 외 · 마감 시 `PROJECT_GUIDE.md` 6장에 승격 보존)
* **`[B-3b]` 인연 고유 이름 슬롯 (`state.bonds`):** `DATA.NAMES` 기반 동료·스승·배우자·자녀·정적 고유 인명 생성 및 `{bond_*}` 치환 + 미치환 잔존 0건 Gate 3 검사.
* **단명·크리그 청년 전용 치명상 임종 분기:** 45세 미만 가혹 행성·크리그 단명 생애에서 "노환" 대신 고증에 맞는 1회성 최후 결단("야전 의무소/참호의 마지막 호흡") 제공.

### 3.5 트랙 C 완료 기준 (Definition of Done)
* `npm run verify && npm run qa:deep && npm run coverage` 0오류·0경고 (`C-1` 완료 후 1차 검증·체크포인트 커밋 -> 곧바로 `C-2~C-3` 완결).
* 전 파일 용량 상한 준수(`scripts/qa.mjs < 110KB`, `createEngine.js < 1,500줄`, `tests/*.test.tsx` 3분할 완료, `maxEv < 95KB`, `maxCh < 58KB`), `maxAdultQuietQ <= 18` 하드 게이트 0실패.
* `iv_lore_auditor` + `iv_prose_a11y_critic` + `iv_redteam_reviewer` 3인 독립 감사 `PASS` -> `PROJECT_GUIDE.md` Stage 27 `[완료]` 및 6장 차기 보류 후보 보존, `README.md` 코퍼스 수치 · `STRUCTURE.md` 동기화, `docs/archive/ROADMAP_STAGE27.md` 작성 후 **전 트랙 완료에 따라 본 계획서(`PLAN_STAGE25_27_OVERHAUL.md`) 파일 자체도 `docs/archive/`로 이동**한다.

---

## 4. 새 세션 실행 프로토콜 · 체크리스트

새 세션에서 작업할 에이전트는 아래 순서를 그대로 따른다.

1. **세션 시작 시 필수 확인:**
   * [`STRUCTURE.md`](../STRUCTURE.md) -> [`AGENTS.md`](../AGENTS.md) -> [`PROJECT_GUIDE.md`](../PROJECT_GUIDE.md) -> 본 문서(`docs/PLAN_STAGE25_27_OVERHAUL.md`)의 **3장(트랙 C · Stage 27)**만 확인한다(`docs/archive/**` 기본 미열람).
   * 환경에 `node_modules`가 없으면 `npm ci` 실행 후 `npm run verify`로 베이스라인 점검.
2. **트랙별 분할 진행 현황:**
   * **세션 1 `[완료 · 554dad1]`:** 트랙 A (`Stage 25`) 완료 -> 3인 감사 `PASS` -> 커밋/푸시 및 [`docs/archive/ROADMAP_STAGE25.md`](./archive/ROADMAP_STAGE25.md) 이관 완료.
   * **세션 2 `[완료]`:** 트랙 B (`Stage 26`) 완료 -> 400생애 KPI 검증 + 3인 감사 전원 `PASS` -> 커밋/푸시 및 [`docs/archive/ROADMAP_STAGE26.md`](./archive/ROADMAP_STAGE26.md) 이관 완료.
   * **세션 3~4 `[차기 착수]`:** 트랙 C (`Stage 27`, 필요 시 `C-1` / `C-2~C-3` 2단계) 완료 -> 3인 감사 `PASS` -> 커밋/푸시 및 본 계획서 `docs/archive/` 이관.
3. **공유 파일 단독 소유권 (`imperialis-vita-orchestrator` 안전장치 1):**
   * `src/engine/*.js`, `src/data/core/**/*.js`, `src/data/glossary.js`, `src/components/**`, `src/lib/**`, `src/styles/global.css`, `scripts/**`, `tests/**`, `AGENTS.md`, `PROJECT_GUIDE.md`, `STRUCTURE.md`, `docs/**`는 메인 오케스트레이터 1명만 단독 수정한다.
   * 병렬 작성 서브에이전트(`iv_data_writer`)에게는 트랙 C의 신규 `events/**`·`chronicles/**` 파일만 겹치지 않게 배타 할당한다.
4. **매 트랙 마감 필수 명령:**
   ```bash
   npm run verify
   npm run qa:deep && npm run coverage
   ```
   * 전 항목 0오류·0경고 + 독립 읽기 전용 감사관(`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`) 전원 `PASS` 확인 후 `PROJECT_GUIDE.md` 수치·완료 내역 갱신, 완료 장 본문 `docs/archive/ROADMAP_STAGE<N>.md` 무손실 이관(계획서 전체 완료 시 파일 자체 `docs/archive/` 이동), `git push origin main`으로 마감한다.
