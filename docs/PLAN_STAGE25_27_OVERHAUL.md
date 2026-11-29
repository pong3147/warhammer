# 1 / QUADRILLION : IMPERIALIS VITA — Stage 25 ~ Stage 27 종합 정비 · 연대기 연계성·여운 대수술 마스터 계획서

> **문서 성격 (새 세션 단독 착수용 정본):** 본 문서는 Stage 24 마감 시점에 수행한 **5인 읽기 전용 Swarm 종합 검수**(`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_coverage_planner`, `iv_redteam_reviewer`, `iv_chronicle_narratologist`) + **400생애(표준 200 + 그림다크 200) 정량 실측** + **8대 아키타입 풀 생애 연대기 판독** 결과를 바탕으로 작성된 **자체 완결형(Self-Contained) 실행 명세서**다.
> **새 세션 에이전트 지침:** 이전 대화 맥락 없이 **본 문서와 [`AGENTS.md`](../AGENTS.md)만 읽고도** 트랙 A(`Stage 25`) -> 트랙 B(`Stage 26`) -> 트랙 C(`Stage 27`)의 모든 결함(파일·줄번호·원문·재현 조건)과 수정 방향, 스키마, 검증 게이트를 빠짐없이 파악해 즉시 착수할 수 있도록 작성되었다.
> **운영 규약:** 실행 시 `imperialis-vita-orchestrator` 스킬(`L3`/`L4` 라우팅, 공유 파일 메인 단독 소유, 감사관 읽기 전용 격리, `110KB/70KB` 파일 용량 상한, 단계 완료 후 `PROJECT_GUIDE.md` 갱신 및 `docs/archive/` 이관)을 반드시 준수한다.

---

## 0. 새 세션 착수 브리핑 · 기준선 스냅샷 · 실측 KPI 목표

### 0.1 최신 기준선 스냅샷 (Stage 25 완료 · `554dad1` 기준)
* **코퍼스 규모:** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=91 (+child)`, `CHAPTERS=9`, `CHARACTERS=28 (100% 커버)`, `TIMELINE=29`, `EVENTS=808 (역사 포함 837)`, `CHRONICLES=970`, `GLOSSARY=48`, `TAG_LABELS=228`, `WORLD_TAG_LABELS=49`, 장수기 동적 작전 `16종`, **Vitest `32/32 PASS`**.
* **모듈 용량 현황:** 엔진 10모듈(`maxEngine=66.6KB`, **`createEngine.js=1,684줄 / 66.6KB`** 경고 `1,950줄` 근접 주의), 코어 15파일(`maxCore=67.2KB`), 사건 64파일(`maxEv=87.0KB`, `chaos_ranks.js=89.1KB` 95KB 근접 주의), 연대기 24파일(`maxCh=45.0KB`), **`scripts/qa.mjs=152.7KB / 2,907줄`**, **`tests/game-a11y.test.tsx=106.9KB / 2,305줄`**.
* **자동 QA 기준선:** `npm run verify && npm run qa:deep && npm run coverage` 7대 게이트 + Gate 8 0오류·0경고, `audit-health.mjs` (`seed=1081425964`) 200생애 0크래시·0소프트락 (`maxSave=984.7KB / 2,048KB`, `maxAdultQuietQ=25(assassin_operative@99)`, `avgLogChars=77.0`, `nearLimit=0`), 독립 3인 읽기 전용 감사 전원 `PASS`.

### 0.2 400생애 · 8아키타입 정량 실측 지표 및 트랙별 개선 목표 (KPI)

상설 QA가 통과시키지만 실제 플레이에서 **"고품질 에피소드 카드의 셔플 모음"**처럼 느껴지게 만드는 7대 실측 지표와 개선 목표다.

| 실측 지표 | 현재 기준선 (표준 / 그림다크) | 담당 트랙 | 개선 목표 KPI |
| --- | --- | :---: | --- |
| 사건 결과 로그 내 원 사건 제목·선택 누락률 | **100.0%** (9,237/9,237 · 7,570/7,570) | **B (Stage 26)** | **0.0%** (전 분기 로그 `eventTitle` + `choiceSummary` 보존) |
| 일상 연대기 생애 내 반복률 (장수 165~193세) | **40.9%** / **36.4%** (장수 **59.7~70.4%**) | **B (Stage 26)** | **20% 이하** (장수 포함 반복 감쇠 `chronicleCounts` 적용) |
| 전직 직후 3분기 내 직군/과거직군 연대기 적중률 | **22.4%** / **22.9%** | **B (Stage 26)** | **55% 이상** (`recentContext` 단기 기억 부스트) |
| 영혼의 전당 `tags` 24개 상한 잘림 생애 비율 | **36.0%** / **26.0%** (합계 31.0%) | **B (Stage 26)** | **0.0%** (`met_*` 가상 태그 분리 + 64슬롯 + 중요도 정렬) |
| 인연(`bond_*`) 획득 생애당 후속 인연 사건 평균 | **0.38건** / **0.24건** | **B (Stage 26)** | **1.0건 이상** (인연 회수 가중치 부스트 + 13종 상태 전이) |
| 사망 트리거 `event_wounds_or_corr` 단일 고정 사인 | **78.5%** / **82.0%** (노환사 1.5~2.0%) | **B (Stage 26)** | 사건 맥락 동적 사인 100% + 노화 `0.78` 정렬 + 임종 전조 |
| 부고 등급 상위 4종 편중 (400생애 합산) | **62.5%** | **B (Stage 26)** | **40% 이하** (일반 제국 8직군 전용 부고 + 우선순위 재정렬) |
| P0 결함 (접근성·드레드노트·고증·진영 모순) | **0건 달성** (Stage 25 완료 · 기존 P0 8/P1 17 전량 해소) | **A (Stage 25 · 완료)** | **P0 0건 · P1 0건** + 상시 회귀 단언 고정 (`[완료]`) |
| 성인 최대 무사건 공백 (`maxAdultQuietQ`) | **25분기** (`assassin_operative@99` / `renegade_marine@57` / 조기 `daemon_prince`) | **C (Stage 27)** | **16분기 이하** (`audit-health.mjs` 하드 게이트 승격) |

### 0.3 전체 실행 로드맵 개요 (반드시 A -> B -> C 순차 진행)

| 단계 | 트랙명 | 난이도 | 상태 | 핵심 목적 | 권장 세션 단위 |
| --- | --- | :---: | :---: | --- | --- |
| **Stage 25** | **트랙 A: 긴급 무결성 · 접근성 · 고증 · 문체 핫픽스** | `L3` | `[완료]` | P0 8건 + P1 17건 + 연계 P2 고증/문체 전량 해소, 공용 조사 헬퍼(`josa`) 정착 ([완료 아카이브](./archive/ROADMAP_STAGE25.md)) | 완료 (`554dad1`) |
| **Stage 26** | **트랙 B: 인생 연대기 연계성 · 정서적 여운 구조 대수술** | `L4` | `[예정]` | 사건 문맥 보존, 서사 기억/반복 감쇠(`narrativeMemory.js` 분리), 모순 연대기 패치, 정체성·`met_*` 버킷 합류·인연 13종 통합, 죽음의 품격, 다층 부고·영혼의 전당 기억 보존 + Stage 25 이관 P2 2건 흡수 | 1~2세션 (`B-1~B-2` / `B-3~B-5`) |
| **Stage 27** | **트랙 C: QA·테스트 분할 · 상시 게이트 승격 & 콘텐츠 공백 보강** | `L3` | `[예정]` | `qa.mjs`/`game-a11y.test.tsx` 분할, 신규 5대 상시 게이트 승격, 공허·Tier 2~4 중견·`daemon_prince`/100세+ 암살자·비테라 쿠스토데스·23~45세·M41 초중반·비전투 일상 +60사건/+58연대기 보강 | 1~2세션 (`C-1` / `C-2~C-3`) |

---

## 1. 트랙 A (`Stage 25`) — 긴급 무결성 · 접근성 · 고증 · 문체 핫픽스 `[완료 · 554dad1]`

> **완료 기록:** 본 장의 `P0` 8건 및 `P1` 17건(및 연계 `P2` 고증·문체 결함)은 커밋 `554dad1`에서 100% 해소·검증·3인 감사 `PASS` 마감되었으며 상세 완료 내역은 [`docs/archive/ROADMAP_STAGE25.md`](./archive/ROADMAP_STAGE25.md)에 아카이브되었다. 아래 명세는 이력 대조용으로 보존한다.

### 1.1 치명적 결함 (`P0` 8건 — 전원 필수 해소)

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

---

### 1.2 주요 결함 (`P1` 17건 + 연계 `P2` — 전수 수정 명세)

#### 스크린 리더 · UI 접근성 (`A-P1-1` ~ `A-P1-5`)
* **`[A-P1-1]` 자율 전직·행동·이동 성공 시 `#sr-live` 범용 무맥락 낭독:**
  * **위치:** `src/engine/careerRules.js:825` (`attemptCareerChange`), `src/engine/careerActions.js:524, 562, 599, 653` (`performAction`), `src/components/game/GameApp.tsx:564, 598, 632`.
  * **원인:** 위 5개 성공 반환 지점이 `msg` 필드를 생략해 `GameApp.tsx`가 `"전직을 완료했다."`, `"행동을 완료했다."`, `"성간 이동을 마쳤다."`만 낭독한다.
  * **수정:** 5개 반환 객체에 직책명·시술 회차·치유된 특성·목적 행성·핵심 변화(`deltaText`)를 포함한 구체적 `msg`를 반환하거나, `GameApp.tsx`가 `cur.logs[0]`(`text` + `deltaText`)을 직접 `#sr-live`로 낭독하도록 통일한다.
* **`[A-P1-2]` 코덱스·개념 사전 200+개 외부 링크 접근성 이름 중복 & `(새 창)` 표기 불일치:**
  * **위치:** `src/components/codex/CodexExplorer.tsx:257, 319, 381, 420, 462`, `src/components/glossary/GlossaryExplorer.tsx:255`.
  * **원인:** 모든 링크가 항목명 없이 `"Lexicanum 대조 (새 창)"`으로 동일(WCAG 2.4.4 위반, 게임 화면은 `(새 탭)` 사용).
  * **수정:** 모든 외부 링크에 `aria-label={`${itemName} — Lexicanum 대조 (새 탭)`}`을 부여하고 표시 텍스트를 `Lexicanum 대조 (새 탭)`으로 통일한다.
* **`[A-P1-3]` 개념 사전 URL 해시 직접 진입(`/glossary/#warp`) 시 초기 헤딩 포커스 이동 누락:**
  * **위치:** `src/components/glossary/GlossaryExplorer.tsx:94-122`.
  * **수정:** `CodexExplorer.tsx:69-97`과 동일하게 마운트 시 `window.location.hash`를 읽어 해당 용어 카드의 `<h3 tabIndex={-1}>`로 포커스를 이동시키는 `useEffect`를 추가한다.
* **`[A-P1-4]` 영혼의 전당 상세 스탯 DOM 공백 누락:**
  * **위치:** `src/components/hall/HallOfSoulsApp.tsx:511-516`.
  * **수정:** `<span>{m.name}</span>{" "}<strong>{val}</strong>`으로 명시적 공백을 삽입한다.
* **`[A-P1-5]` 사건 발생 시 `#active-event-heading` 포커스 이동 + `#sr-live` 동일 제목 2중 낭독 정돈:**
  * **위치:** `src/components/game/GameApp.tsx:270-276, 360, 562, 596, 630` + `src/components/game/ActiveEventPanel.tsx:16-18`.
  * **수정:** `ActiveEventPanel`이 사건 발생 즉시 `#active-event-heading`(`진행 중인 사건: {ev.title}`)에 포커스를 이동시키므로, `stepOneQuarter`·자율 행동 유발 사건에서는 `#sr-live`의 동일 제목 중복 송출을 제거하거나 `handleFastForward`처럼 경과 분기 정보(`"${advanced}분기 진행 후 사건 발생"`)만 짧게 보조 안내하도록 정돈한다(Vitest `#sr-live` 단언 정합 유지).

#### 한국어 동적 조사 · 문구 조립 (`A-P1-6`)
* **`[A-P1-6]` 공용 받침 조사 헬퍼 `josa()` 신설 및 4대 동적 문구 잡음 일괄 제거:**
  * **신설 위치:** `src/engine/formatters.js`에 `hasBatchim(word)` + `josa(word, "이/가" | "은/는" | "을/를" | "으로/로" | "와/과")` 헬퍼를 추가한다(괄호·대괄호·따옴표 끝 문자와 숫자·영문 끝 발음까지 안전 처리).
  * **적용 대상 4곳:**
    1. `src/engine/stateLifecycle.js:253-255`: 탄생 로그의 `${name}(남)이(가)` 제거, `world.worldClass.split(" (")[0]`으로 이중 괄호(`신성한 테라(왕좌 행성 (Throneworld))`) 제거, `origin.id`별 자연스러운 출생 문구 분기(`schola_progenium` -> `"스콜라 프로제니움에 위탁되어 자라기 시작했다"`, `underhive_scum` + `voidborn` -> `"하층 갑판 선원 씨족에서"`, `terra_high_blood` -> `"테라 최상류 귀족 가문에서"` 등).
    2. `src/engine/endings.js:128, 141`: `[${titleStr}]은(는)` -> `josa(titleStr, "은/는")` 적용.
    3. `src/engine/careerActions.js:645, 648` + `src/engine/travel.js:212, 227, 242, 257`: `"승인 승인"` 이중 중복 및 이중 괄호·`(으)로` 제거 -> 예: `${authText}${josa(authText, "을/를")} 받아 워프 항해를 거쳐 ${segName}의 ${target.name}에 파견·이동했다.`
    4. `src/engine/careerRules.js:634, 639, 731, 738` & `src/engine/createEngine.js:639`: `tc.title`이 이미 `"시련"`을 포함할 때 `"[진시드 이식 및 챕터 선발 시련] 시련을..."` 중복 출력 방지(`tc.title.includes("시련") ? ...`).

#### 워해머 40k 고증 및 표기 정정 (`A-P1-7` ~ `A-P1-13`)
* **`[A-P1-7]` 대균열 이후 펜리스(상크투스) vs 발할라(니힐루스) 소속 정정:**
  * **위치:** `src/data/core/worlds.js:207-229, 279-295`, `src/engine/createEngine.js:169`, `src/engine/travel.js:361`, `src/data/glossary.js:738`.
  * **원인:** 8~10판 은하 지도·*The Wolftime* 기준 펜리스는 옵스쿠루스 남쪽 **임페리움 상크투스**, 발할라는 울티마 최북단 **임페리움 니힐루스**다.
  * **수정:** `worlds.js`의 `fenris`에 `sanctusOverride: true`, `valhalla`에 `nihilusOverride: true`를 부여하고 `createEngine.js:169` 및 `travel.js:361`에서 `w.sanctusOverride ? false : Boolean(w.nihilusOverride || seg.nihilusAfterRift)`로 평가한다. `glossary.js:738` 예시도 `"바알·보스트로야·발할라 등"`으로 정정한다.
* **`[A-P1-8]` 로부테 길리먼 활동 연대 정정:**
  * **위치:** `src/data/core/characters.js:8` (`guilliman.era`).
  * **수정:** `"001.M42 ~ 현재"` -> `"999.M41 ~ 현재"`(인게임 `999.M41` 바알 구원·`000.M42` 사자의 문 일치). 함께 P2 3인도 정밀화: `creed:32` `"998~999.M41"`, `lion:200` `"020.M42 ~ 현재"`, `trazyn:332` `"고대 ~ M42 (제국 공식 기록 897.M41~)"`.
* **`[A-P1-9]` 성전 워마스터 vs 로드 솔라 직함 분리:**
  * **위치:** `src/data/core/careers/civil_militarum.js:374-375` (`warmaster`).
  * **수정:** `name: "성전 워마스터 (대성전 총사령관)"`, `en: "Warmaster of the Imperial Crusade"`.
* **`[A-P1-10]` 테라의 하이 로드 `"열한/열두 번째 의석"` 메타 표현 제거 및 사전 정교화:**
  * **위치:** `src/data/core/careers/specialist_factions.js:114` (`paternoval_envoy`), `217` (`grand_master_of_assassins`), `src/data/glossary.js:94-96`.
  * **수정:** 두 직군 모두 정사상 상임 9석이므로 `"열한 번째"/"열두 번째"` -> `"테라의 하이 로드 상임 의석"`으로 교정하고, `glossary.js:96`을 `"테라의 하이 로드 12종 대표 직위(상임 의석 및 주요 비상임 의석)"`으로 정교화한다.
* **`[A-P1-11]` 크리그 비타-움 출생자에 앱휴먼(오그린·래틀링) 무작위 배정 차단:**
  * **위치:** `src/engine/stateLifecycle.js:145-151` (`createCharacter`).
  * **수정:** `world.id === "krieg"`(및 `origin.id === "terra_high_blood"`, `origin.id === "knight_house"`)일 때 무작위 자질 추첨 풀에서 `abhuman_ogryn`, `abhuman_ratling`을 제외한다.
* **`[A-P1-12]` `tl_tanith_fall`(타니스의 멸망) 선택지 1의 폐쇄 서약 기관(Tier 2) 강제 전배 차단:**
  * **위치:** `src/data/core/timeline/m41_early.js:499-510`.
  * **원인:** `forceCareer: "astra_militarum"`이 Tier 2 폐쇄 서약 직군(`nav_apprentice`, `skitarii`, `sororitas_novitiate`, `knight_squire`)과 고위·초인에게도 열려 있다.
  * **수정:** `choices[0].req`에 `maxCareerTier: 2`, `excludeTrees: ["navis_navigator", "mechanicus", "sororitas", "imperial_knight", "psyker", "astartes", "grey_knights", "custodes", "officio_assassinorum", "living_saint", "chaos"]`, `excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"]`를 추가한다.
* **`[A-P1-13]` 표기 통일 및 잔여 P2 고증 6곳 일괄 정비:**
  * `src/data/events/themes/eras.js:247`: `"오피시오 어쌔시노룸"` -> `"오피시오 아사시노룸"`.
  * 파일 간 미세 표기 4쌍 통일: `나흐문트` -> `나흐문드` (`named_crossover.js:1084,1091`), `뮤니토룸` -> `무니토룸` (`krieg.js:125`), `어스쉐이커` -> `어스셰이커` (`origin_crossover_s24.js:483`), `날나무` -> `날우드` (`worlds.js:324`, `childhood.js:224`).
  * P2 고증 5곳: `endings.js:324-327` 침묵의 자매들 `"동료 형제들"` -> `"동료들"`, `endings.js:148` 니힐루스 성인 분기(`"암흑을 가르는 황제의 황금빛 성광"`), `endings.js:231` `"Imperium Vita"` -> `"Imperialis Vita"`, `careerActions.js:108` `"10개 중대장"` -> `"전 지휘관들"` 및 `326,329` 니힐루스 항법사 문구 분기, `faith_shadow.js:155` 아베스 상크토룸 장비 `"축성된 성유물 파워 아머나 파라곤 워슈트"`, `m42_indomitus.js:274-360` 역병 전쟁 `source` 연대 주석 정리.

#### 엔진 안전 · 특권 차단 · 가드 누수 (`A-P1-14` ~ `A-P1-17`)
* **`[A-P1-14]` 수동 전직에서 Tier 4+ 고위직의 `chaos_cultist`(Tier 1) 강등 차단:**
  * **위치:** `src/engine/careerRules.js:142` (`isManualCareerAllowedPure`).
  * **원인:** `evaluateDynamicOfferEligibilityPure:152`는 `targetCareer.id === "chaos_cultist" && curCareer.tier >= 4`를 막지만 수동 전직(`142행`)은 무조건 허용해 행성 총독·로드 심문관이 하수도 컬티스트로 강등된다.
  * **수정:** `if (targetCareer.tree === "chaos") return !(targetCareer.id === "chaos_cultist" && curCareer.tier >= 4);`로 정렬한다(Tier 4+ 타락 시 `chaos_champion` 이상으로 직행).
* **`[A-P1-15]` 의절 귀족(`disowned_noble`)의 행성 출입·리주버냇·의체 귀족 특권 누수 차단:**
  * **위치:** `src/engine/travel.js:48` (`canAccessWorld`), `src/engine/careerActions.js:35, 69` (`canUseRejuvenat`, `canUseAugmetics`).
  * **수정:** 3곳 모두 `tags.includes("noble")` 조건에 `&& !tags.includes("disowned_noble")`를 추가한다.
* **`[A-P1-16]` 사망 시 `saveToHall` 실패 무음 처리 & `loadActiveState` 검증 비대칭 수정:**
  * **위치:** `src/components/game/GameApp.tsx:232-241` (`handleDeath`), `src/lib/storage.ts:64` (`loadActiveState`).
  * **원인:** `handleDeath`가 943KB 활성 저장본을 `clearActiveState()`로 지우기 전에 `saveToHall`을 호출하고 반환값(`false`)을 검사하지 않아 `localStorage` 5MB 쿼터 근접 시 완결된 영혼이 경고 없이 소실될 수 있다.
  * **수정:** `handleDeath`에서 `clearActiveState()`를 먼저 실행해 공간을 비운 뒤 `const saved = saveToHall(charState, eng);`을 호출하고, 실패 시 `showToast("브라우저 저장 공간이 부족해 영혼의 전당 등록에 실패했다. 기록을 복사·백업하라.", true)`로 경고한다. `storage.ts:64`에는 `typeof migrated.name === "string" && migrated.name.trim().length > 0`을 추가한다.
* **`[A-P1-17]` 잔여 데이터·동적 작전 가드 누수 및 비문·`desc` 보강:**
  * `src/engine/centenarianOps.js`: `dyn_cent_warp_patrol:8`에 `!ctx.isLivingSaint && !ctx.isCustodes`, `dyn_cent_ordo_joint:165`에 `!ctx.isLivingSaint && !ctx.isDreadnought`, `dyn_cent_blood_games:199`에 `state.worldId === "terra"`(또는 황궁 복귀 문구), `dyn_cent_forbidden_codex:343`에 `!ctx.isAssassin && ctx.careerTier >= 2` 추가.
  * `src/data/events/worlds/voidborn_deep.js:424` (`ev_s24_void_06`): `excludeRealms: ["heretic"]` 추가.
  * `src/data/chronicles/voidborn_s24.js:152-188` (`ch_s24_void_11~13`): `excludeBodyClasses`에 `"transhuman"` 추가.
  * `src/data/events/themes/origin_crossover_s24.js:542` (`ev_s24_orig_09`): `excludeTrees`에 `"mechanicus"` 추가.
  * `src/data/chronicles/arcs_named.js:251` (`ch_s4_met_marbo`): 비문 `"누구에게도 슬라이 마보를 직접 보았다고 말해도 믿어 주지 않지만"` -> `"슬라이 마보를 직접 보았다고 아무리 말해도 누구도 믿어 주지 않지만"`.
  * `src/engine/careerActions.js:407` (`chaos_csm` `desc`에 `신앙 -5` 병기) 및 `src/engine/createEngine.js:1548, 1558` (`augmetics` `desc`에 `최대 생명력 +10 · 생명력 +15`, `rejuvenat` `desc`에 `강인 +4` 병기).

### 1.3 트랙 A 완료 기준 (Definition of Done)
* `npm run verify && npm run qa:deep` 0오류·0경고.
* 신규 회귀 테스트: `ObituaryModal` 사건 사망 닫기 포커스(`#recent-chronicle-heading`), `FocusGrid` 버튼 AccName 분리, `wounds=20` 배신자 마린·네오파이트 드레드노트 미발동, `900.M41` 카오스 명예 마감 `"공포의 눈"` 확인, `fenris=상크투스`/`valhalla=니힐루스` 확인, `josa()` 단위 테스트.
* `iv_lore_auditor` + `iv_prose_a11y_critic` + `iv_redteam_reviewer` 3인 독립 감사 `PASS` -> `PROJECT_GUIDE.md` Stage 25 `[완료]` 갱신 및 `docs/archive/ROADMAP_STAGE25.md` 이관.

---

## 2. 트랙 B (`Stage 26`) — 인생 연대기 연계성 · 정서적 여운 구조 대수술

> **목표:** 본 프로젝트를 "에피소드 카드 RNG 셔플"에서 **"탄생부터 죽음, 부고, 영혼의 전당까지 한 인간의 인과·인연·성취·상실이 하나로 관통하는 전기(Biography)"**로 격상시킨다.
> **실행 순서:** `B-1`(문맥·UI) -> `B-2`(기억·반복·모순 패치) -> `B-3`(정체성·가상 태그·인연 13종) -> `B-4`(죽음의 품격) -> `B-5`(다층 부고·영혼의 전당 보존) 순으로 코어 직렬 확정 후 데이터 패치를 병렬 진행한다.
> **엔진 모듈 용량 분산 규약 (Stage 25 Red-Team 인계 · 필수 준수):** `src/engine/createEngine.js`가 이미 `1,684줄 / 66.6KB`(경고선 `1,950줄`, 하드 상한 `2,200줄`)이므로, (1) `B-4`의 동적 긴급 분기 `dyn_corruption_brink` · `dyn_twilight_bedside`는 `src/engine/endings.js`에 배치하고, (2) `B-2`/`B-3`의 서사 기억·반복 감쇠·`supersedeTags`·성향 길항·인연 헬퍼는 신규 무순환 모듈 `src/engine/narrativeMemory.js`로 분리해 `scripts/qa.mjs`(Gate 2) 및 `scripts/qa/distGate.mjs`(Gate 8, 11모듈 격리)에 동시 등록한다.

### 2.1 `[B-1]` 사건 문맥 100% 보존 & 전기(Biography) 완독 경험 완성

#### 현재 찐빠와 증빙
1. `resolvePendingChoice`(`createEngine.js:746-783`)가 `applyOutcome`(`createEngine.js:726-729`)에 사건 제목(`ev.title`)과 선택지(`choice.label`)를 넘기지 않아 **400생애 16,807건(100.0%) 분기 로그가 발단·선택 없이 결과 1줄만 출력**된다.
2. 수동 전직(`attemptCareerChange`, `careerRules.js:797-809`)이 `joinOutcome`에 `acceptCareerOffer`를 넣지 않아 `kind: "event"`, `badge: "분기 기록"`으로 격하된다.
3. `FullChronicleView.tsx:72-172`에 **최종 부고·평결 섹션이 없고**, 500~600줄 장수 생애를 전기 소설처럼 요약해 들을 필터와 장(Chapter) 이동 목차가 없어 스크린 리더 완독 피로가 극심하다.

#### 수정 명세
* **공용 스키마 확장 (`src/components/game/types.ts`, `src/engine/formatters.js` `SAVE_VERSION = 5`):**
  ```ts
  export interface LogEntry {
    year: string;
    age: number;
    text: string;
    kind: string; // "birth" | "career" | "event" | "success" | "danger" | "chronicle" | "chronicle-grim" | "death" | "normal"
    meta?: Record<string, unknown> | null;
    badge?: string | null;
    deltaText?: string | null;
    chronicleId?: string | null;
    // Stage 26 확장 (선택 필드 — v4 세이브 100% 하위 호환)
    eventId?: string | null;
    eventTitle?: string | null;
    choiceSummary?: string | null;
    isHighlight?: boolean;
  }
  ```
* **엔진 전달 규약 (`createEngine.js`, `careerRules.js`):**
  * `resolvePendingChoice`가 `applyOutcome(state, outcome, rollResult, "event", eventContext)`를 호출한다.
  * `eventContext = { eventId: ev.id, eventTitle: ev.title, choiceSummary: summarizeChoiceLabel(choice.label), isTimeline: Boolean(ev.isTimeline), isMajor: Boolean(ev.isTimeline || ev.isHonorableEnding || ev.category?.includes("인연") || outcome.chooseChapter || outcome.acceptCareerOffer || outcome.forceCareer || outcome.instantDeath) }`.
  * `summarizeChoiceLabel(label)`: 선두 `[의지 판정]` 등 판정 태그를 정리하고 최대 42자로 간결 압축(스크린 리더 청취 피로 차단).
  * `attemptCareerChange`(`careerRules.js:797-815`)에서 `applyOutcome`에 `isCareerJoin: true` 전달 -> `logKind = "career"`, `badge = "직군 취임"`, `isHighlight = true`.
  * `addLog`에서 `kind === "birth" || kind === "career" || kind === "death"` 또는 `badge === "유아기 역사 목격"` 또는 `eventContext.isMajor`이면 자동으로 `isHighlight = true` 마킹.
  * **보존 상한(`MAX_LOGS = 2400`) 정리 방향 교정 (`createEngine.js:383-393`):** 기존 `i = length - 1`부터 삭제하면 0세 유년기가 먼저 사라지고 `chronicleText.ts:79` 설명("일부 중반기 일상 기록 생략")과 불일치한다. 중반기(배열 중앙 25%~75% 구간)의 비하이라이트 `chronicle` 로그부터 우선 삭제하도록 교정한다.
* **UI & 텍스트 기록서 (`RecentChronicleList.tsx`, `FullChronicleView.tsx`, `chronicleText.ts`):**
  * `eventTitle`이 있는 로그는 시각·SR 모두 문맥이 살아나도록 렌더링한다: 예) `999.M41 상반기, 18세 · [역사 사건: 카디아의 최후] 선택: "카스르 방벽 사수" (의지 성공) — {item.text}` (구저장본은 기존 포맷 폴백).
  * `FullChronicleView.tsx` 필터를 4종으로 확장: **`핵심 전기 (하이라이트)` / `전체 기록` / `중대 사건 · 전직` / `일상 · 부조리`**. (`핵심 전기`는 `item.isHighlight || ["birth", "career", "death"].includes(item.kind) || item.badge?.includes("역사")`만 모아 장수 생애도 30~50줄 전기문으로 압축 완독 가능).
  * `FullChronicleView.tsx` 상단에 `<nav className="chron-toc" aria-label="생애 장 목차">` 점프 링크(각 `<h3>` 장에 `id` 및 `tabIndex={-1}`) 추가.
  * `FullChronicleView.tsx` 최하단(사망 상태일 때)에 `<section aria-labelledby="chron-final-obit-heading"><h3 id="chron-final-obit-heading">최종 부고 및 평결</h3>...</section>`을 배치해 0세 탄생 -> 사망 -> 부고 평결의 수미상관을 완성한다.

---

### 2.2 `[B-2]` 0세 전용 연대기 · 단기 서사 기억(Momentum) · 반복 감쇠 · 네임드/인연 리밸런싱 · 모순 연대기 4대 군 패치

#### 현재 찐빠와 증빙
1. `chronicles/childhood.js` 전 항목이 `minAge: 1`이라 **0세 중·하반기 2분기 연속 `pool.length === 0` -> `generateDailyFlavor` 폴백**, 크리그 0세 비타-움 아기도 `"크리그의 하늘 아래서..."` 2연타 출력(`createEngine.js:914` `voidborn`만 분기).
2. 1~5세(15분기)에 크리그·귀족·스콜라·보이드본 풀이 4~6개뿐이라 귀족 세례 3회, 크리그 "첫 호흡" 2회, 스콜라 보육동 인계 3회 회전목마 반복.
3. `applyChronicle`이 최근 28개 FIFO만 보고 누적 빈도 감쇠나 최근 사건/전직/이동 가산이 없어 **일상 반복률 40.9%(장수 65~70%)**, **전직 직후 3분기 직군 적중률 22.4%**.
4. `createEngine.js:1328-1330` `isNamedEncounter` 고정 `×3.0` 부스트로 50세 필멸자가 네임드 12명, 146~165세 캐릭터가 **20~21명(전체의 75%)**을 만나 "1 / 1,000조" 경외감 붕괴. 반대로 인연 회수 사건은 가중치 보너스 0으로 후속 사건 평균 0.24~0.38건.
5. 모순 연대기 4대 군 실측:
   * `chronicles/careers_specialists.js:121-160`: `allTags: ["interrogator_rank"]` 등 과거 계급 태그만 보고 카오스 챔피언(124세)에게 `"로제트를 계승할 날이 가까워지고 있다"` 출력.
   * `chronicles/chapters.js:4-266`: 초기 33종에 `excludeBodyClasses: ["dreadnought", "daemonic"]` 및 `excludeRealms: ["heretic"]` 누락 -> 드레드노트 석관 속 고대인이 손끝으로 뼈 스크림쇼 조각·36시간 방패 진형 훈련.
   * `chronicles/careers.js:212-218, 260-266, 324-338, 436-442, 484-490`: 국교 설교에 크리그/데스/야만 미제외(크리그 지하 벙커에서 추기경 마차 설교), 아스타르테스 갑주 일상에 드레드노트 미제외, 중대장 연대기(`324-338`)에 `chapter_master`가 섞여 본인이 `"챕터 마스터 및 타 중대장들과 논의"` 출력.
   * `chronicles/eras.js:103, 183, 290`: `ch_era_4tyranic_1`, `ch_s6_era_arks_of_omen`, `ch_s18_era_m42_vahl_miracles`에 `maxYear`가 없어 `170.M42`에도 150년 전 `020.M42` 라이온 귀환 속보 무한 반복.
   * `chronicles/arcs_named.js:79-387` & `chronicles/worlds.js:172-202`: 충성파 네임드 회상 20종에 `excludeRealms: ["heretic"]`·`excludeBodyClasses: ["dreadnought", "daemonic"]` 누락(카오스 배교자가 발로리스 경외, 드레드노트가 차 마시고 펜 잡음), `ch_arc_lost_home`이 바알 체류 중/보이드본에서 `"돌아갈 수 없는 고향 밤하늘"` 출력, `ch_s4_tag_chapter_serf`가 고위직 승격 후에도 서프 묘사 출력, `ch_arc_wanted`/`ch_arc_living_miracle` 초인·기밀 조직 미제외.
   * `chronicles/lifecycle.js:15, 82, 98, 128, 326-491`: `excludeWorlds: ["krieg"]`만 있고 `excludeHomeWorlds: ["krieg"]` 누락, `ch_s3_bond_rival`이 186세 추기경에게 `"승진 명단"` 출력, `ch_s20_mat_01/04/05/08/10`이 하층민·오그린에게 양피지 결재 서류 출력.

#### 수정 명세
* **0세 전용 연대기 & 1~5세 확장 (`chronicles/childhood.js` 또는 `chronicles/childhood_infants.js`, `createEngine.js:908-918`):**
  * `minAge: 0, maxAge: 0` 신생아 전용 연대기 12종 신설(크리그 비타-움 배양 0세 2종, 보이드본 함선 0세 2종, 귀족 0세 2종, 스콜라 0세 2종, 야만 행성 0세 2종, 일반 제국 0세 2종).
  * `createEngine.js:913-918` `generateDailyFlavor` 폴백에 `world.id === "krieg"` 전용 분기 추가(`"크리그 지하 비타-움 보육 구획에서 속죄 교리 방송을 들으며 자랐다."`).
  * 1~5세 특화 풀이 얇은 4개 축(크리그·귀족·스콜라·보이드본) 각 +4종 보강(총 +16종), 세례·첫 호흡·보육동 인계 같은 1회성 의식에 `once: true` 지원(`applyChronicle`에서 `ch.once && (state.chronicleCounts[ch.id] || 0) >= 1` 스킵).
* **단기 서사 기억(Momentum) & 생애 반복 감쇠 (`createEngine.js`, `stateLifecycle.js`):**
  * `state.chronicleCounts = {}` 및 `state.recentContext = { careerChangedAtYear: -999, movedWorldAtYear: -999, lastMajorTag: null, lastMajorYear: -999 }` 추가(`migrateState` 무손실 백필).
  * `applyChronicle` 가중치 개편:
    * 기출 감쇠(Soft Decay): `const seenN = counts[ch.id] || 0; if (seenN === 1) w *= 0.25; else if (seenN >= 2) w *= 0.05;`
    * 전직 후 3년 내(`state.year - recentContext.careerChangedAtYear <= 3`): `anyCareers`/`anyPastCareers` 매칭 시 `w *= 3.5`.
    * 행성 이동 후 2년 내(`state.year - recentContext.movedWorldAtYear <= 2`): `anyWorlds` 매칭 시 `w *= 2.5`.
    * 최근 핵심 태그 획득 후 3년 내: `lastMajorTag` 매칭 시 `w *= 3.0`.
    * 중상(`wounds <= 35`) 상태: 상처·고통·회복 관련 연대기 우대.
* **네임드 체감 곡선 & 인연 부스트 (`createEngine.js:1321-1333`):**
  * `isNamedEncounter` 보너스를 누적 조우 수에 따라 체감:
    * `metCount === 0 -> ×2.5`, `metCount <= 3 -> ×1.5`, `metCount <= 6 -> ×0.8`, `metCount >= 7 -> ×0.35`. (역사 대사건 `TIMELINE` 조우는 영향 없음)
  * `isBondFollowUp` (`req.allTags`/`req.anyTags`에 `bond_*` 포함) 이벤트에 `w *= 2.4` 보너스 신설.
* **모순 연대기 4대 군 전수 패치:**
  * `careers_specialists.js:121-160`: 각 직급 태그 연대기에 해당 `anyCareers` 및 `excludeRealms: ["heretic"]` 명시.
  * `chapters.js:4-266`: 육체 활동 묘사에 `excludeBodyClasses: ["dreadnought", "daemonic"]`, 전 항목에 `excludeRealms: ["heretic"]` 추가.
  * `careers.js:212, 484`: `excludeWorlds: ["krieg"]`, `excludeWorldTags: ["death", "feral"]` 추가; `260, 436`: `excludeBodyClasses: ["dreadnought"]` 추가; `324-338`: `chapter_master` 제외 후 챕터 마스터 전용 평의회 연대기 2종 신설.
  * `eras.js:103, 183, 290`: `ch_era_4tyranic_1`(`maxYear: 1055`), `ch_s6_era_arks_of_omen`(`maxYear: 1045`), `ch_s18_era_m42_vahl_miracles`(`maxYear: 1050`) 상한 추가.
  * `arcs_named.js:79-387` & `worlds.js:172-202`: 충성파 네임드 회상 20종 및 크리그 속죄에 `excludeRealms: ["heretic"]` 추가; `met_guilliman`/`met_cain`에 `excludeBodyClasses: ["dreadnought", "daemonic"]`·`excludeHomeWorlds: ["krieg"]`·`excludeTags: ["ogryn"]`; `ch_arc_lost_home`에 `excludeWorlds: ["baal", "voidborn"]`·`excludeHabitats: ["void"]`; `ch_s4_tag_chapter_serf`에 `maxSocialTier: "common"`; `ch_arc_wanted`/`ch_arc_living_miracle`에 초인·기밀 조직 제외.
  * `chronicles/lifecycle.js:15, 82, 98, 128, 326-491`: `excludeHomeWorlds: ["krieg"]` 보강, `ch_s3_bond_comrade`/`rival`에 `excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"]` + `maxAge: 75` + `maxCareerTier: 4` + `assassin`/`krieg` 제외, `ch_s20_mat_01/04/05/08/10`에 `minSocialTier: "common"` + `excludeTags: [..., "ogryn"]`.
  * *주의:* 패치 후 반드시 Gate 4P(`personaGate.mjs`) 최소 풀 하한(`>= 8`)을 확인해 드레드노트·카오스·챕터 마스터 풀이 8 미만으로 떨어지면 해당 전용 연대기를 2~3종 동시 보완한다.

---

### 2.3 `[B-3]` 정체성 연속성 · 가상 태그 합류(`met_*`) · 구/신 인연 13종 통합

#### 현재 찐빠와 증빙
1. 승급·카오스 타락·드레드노트 안치 시 이전 계급/현역 직무 태그를 제거하지 않아(`createEngine.js:591-613`) 카오스 챔피언이 심문자 복무를 보고하는 등 과거 신분이 유령처럼 남는다.
2. `applyAlignDelta`(`createEngine.js:65-74`)가 자비·교조·암흑을 길항 없이 독립 누적해 코른 카오스 챔피언이 **`자비의 성자 3단계(자비 100 · 암흑 83)`**, 186세 추기경이 **`자비 100 · 교조 100 · 암흑 94 (갈등하는 신념)`**로 인격이 붕괴한다.
3. `createEngine.js:598-600`이 `met_*`를 `state.tags`와 `state.metCharacters`에 중복 저장하는데 `tags.js`에는 `met_*` 라벨이 없어, 영혼의 전당 24슬롯을 `met_trazyn` 같은 영문 raw ID가 점유하면서 후반부 핵심 태그가 잘린다(표준 36%, 그림다크 26%).
4. **구 5종 vs 신 8종 인연 시스템 단절 및 유령 부활 버그:**
   * `endings.js:275-322`는 구 5종(`bond_heir/family/comrade/mentor/rival`)만 읽고 Stage 21.6 신 8종(`bond_guard_comrade`, `bond_battle_brother`, `bond_fallen_comrade`, `bond_oath_fulfilled` 등)을 전혀 인식하지 못한다.
   * `ev_s3_bond_comrade_fate`(`lifecycle_elder.js:526-555`) 전우 사망/실종 시 `bond_comrade` 미제거 -> 죽은 전우가 엽서 보내고 장례식에서 술잔 채움.
   * `ev_s3_bond_mentor_legacy`(`lifecycle_elder.js:631-663`) 3분기 전원 스승 사망인데 `bond_mentor` 미제거 -> 죽은 스승이 내 부고 수첩에 추모문 작성.
   * `ev_s3_bond_rival_reckoning`(`lifecycle_elder.js:738-771`) 결판 후 `bond_rival` 미제거.
   * `ev_bond_comrade_sacrifice`(`bonds_s21_6.js:359-381`) 희생 시 `bond_fallen_comrade`만 추가하고 생존 동료 태그 4종 미제거 -> 살아 있는 동료와 죽은 유품 로그 동시 출현.
   * `ev_s5_bond_heir_birth`(`maxAge: 60`) 직후 44세에 `ev_s5_bond_heir_legacy`("키를 훌쩍 넘어선 자녀 출정")가 1년 만에 발동 가능(획득 후 경과 연수 미검증).

#### 수정 명세 — `[B-3a]` (필수 범위)
* **`supersedeTags` 자동 정리 규약 (`careerRules.js` · `createEngine.js`):**
  * 상위 계급 취임 시 하위 현역 직급 태그 자동 정리 매핑 도입(예: `inquisitor`/`lord_inquisitor` 취임 시 `inquisition_agent`, `interrogator_rank` 제거; `chapter_master` 취임 시 `astartes_captain` 제거; `dreadnought` 안치 시 `power_armor` 유지 여부는 기존 아스타르테스 조건 호환성을 점검해 `dreadnought` 전용 가드로 처리).
  * 카오스 트리(`tree === "chaos"`) 또는 `heretic` 전향 시 현역 제국 기관 직무 태그(`inquisition_agent`, `interrogator_rank`, `inquisitor`, `rosette`, `ecclesiarchy`, `pious`, `commissar`, `arbites`, `sororitas`, `canoness`, `administratum` 등)를 정리하고 과거 경력은 `state.careerHistory`로 영구 보존한다.
* **3축 성향 길항(Soft Opposition) & 동점 타이브레이커 (`createEngine.js:65-74`, `formatters.js:429-479`):**
  * 한 축이 `+d` (`d >= 4`) 상승할 때 대립 성향이 40 이상이면 완만 감쇠 적용(예: `ruthless +8` 시 `humane > 40`이면 `humane -3`, `humane +8` 시 `ruthless > 40`이면 `ruthless -3`).
  * 카오스 전향(`tree === "chaos"` 진입) 시 `humane`과 `dogmatic`을 현재값의 50% 감쇠(`Math.floor(v * 0.5)`)해 "코른 카오스 챔피언 = 자비의 성자" 모순을 원천 차단한다.
  * `state.lastAlignKey`를 기록해 동점(예: 자비 100 / 교조 100)일 때 가장 최근에 강화된 축을 우세 성향으로 판정(단 3축 모두 10 미만일 때만 `neutral`).
* **가상 태그 합류(`Virtual Tag Hydration`)로 `met_*` 분리 (`reqEvaluator.js`, `createEngine.js`, `stateLifecycle.js`, `endings.js`):**
  * `reqEvaluator.js:110` `makeReqContext` 및 `checkReq`에서 `state.metCharacters`의 각 `cid`를 `tagSet.add("met_" + cid)`로 자동 합류한다.
  * **[Stage 25 Red-Team 필수 주의 — 버킷 누락 차단]:** `reqEvaluator.js`의 `getEventBuckets` · `getChronicleBuckets`도 현재 `state.tags`만 순회해 `byTag` 버킷을 조회하므로, 반드시 `state.metCharacters`의 각 `cid`에 대해 `byTag.get("met_" + cid)` 버킷을 함께 합산한다. 또한 `endings.js`의 직접 조우(`directMet`) 산출이 `state.tags`의 `met_*`에 의존하지 않고 `state.metCharacters`를 기준으로 조회하도록 동시 전환한다(미반영 시 네임드 후속 사건·연대기 및 직접 조우 에필로그가 실플레이에서 0%로 증발).
  * `createEngine.js:594-601` `applyOutcome`에서 `t.startsWith("met_")`이면 `state.metCharacters`에만 등록하고 `state.tags`에는 추가하지 않는다.
  * `stateLifecycle.js` `migrateState`에서 구세이브의 `state.tags` 내 `met_*` 항목을 `state.metCharacters`로 무손실 이관 후 `state.tags`에서 제거한다.
  * 결과: 기존 808사건/970연대기의 `allTags: ["met_*"]` 조건과 버킷 조회를 1줄도 깨뜨리지 않으면서 `state.tags`와 영혼의 전당에서 `met_*` 영문 raw ID와 슬롯 낭비를 100% 제거한다.
* **구 5종 + 신 8종 인연 13종 상태 전이 & 경과 연수 가드 (`lifecycle_elder.js`, `bonds_s21_6.js`, `tags.js`, `createEngine.js`):**
  * 신규 태그 2종을 `src/data/core/tags.js`에 등록: `bond_mentor_legacy`("스승의 유훈"), `bond_rival_resolved`("숙명의 결말").
  * `ev_s3_bond_comrade_fate`: 사망/실종 3개 분기에 `removeTags: ["bond_comrade"]`, `addTags: ["bond_fallen_comrade"]` 추가.
  * `ev_s3_bond_mentor_legacy`: 전 3개 분기에 `removeTags: ["bond_mentor"]`, `addTags: ["bond_mentor_legacy"]` 추가.
  * `ev_s3_bond_rival_reckoning`: 전 3개 분기에 `removeTags: ["bond_rival"]`, `addTags: ["bond_rival_resolved"]` 추가.
  * `ev_bond_comrade_sacrifice`: 희생 3개 분기에 `removeTags: ["bond_guard_comrade", "bond_battle_brother", "bond_ordo_partner", "bond_void_companion"]` 추가.
  * 시간 역전 차단: `state.tagAcquiredAge = {}` 맵을 추가(신규 태그 획득 시 `state.age` 기록)하고 `checkReq`에 선택적 `minTagAge: { bond_heir: 16, bond_comrade: 5, bond_mentor: 5, bond_rival: 5 }` 조건 키를 지원해 "43세에 낳은 아기가 44세에 장성해 출정"하는 시간 역전을 차단한다(`describeReq` 포함).
  * `bonds_s21_6.js` P2 품질 보강: 결성 6종 `fail` 분기에 경미한 대가(`wounds: -4` 또는 `Inf: -1`) 부여, `ev_bond_named_dante_brother`에 `minYear: 700` 추가(고딕 전쟁기 "천 년 가까이" 연대 착오 방지), `ev_bond_comrade_sacrifice` 아스타르테스/그레이 나이트 분기 표현(`의무대와 수송선` -> `아포세카리와 수송선` 또는 중립화), `lifecycle_mature.js` `ev_s20_mat_08`(리주버냇 중복 소재)을 혈청 공급난·상속 갈등으로 분화.

#### 수정 명세 — `[B-3b]` (선택 확장 — B-3a 완료 및 QA 통과 후 여유 시 진행)
* `state.bonds = {}` 경량 슬롯(`{ comrade: { name, metAge, metWorldId, status }, mentor: ..., spouse: ..., heir: ..., rival: ... }`)을 도입해 인연 결성 시 `DATA.NAMES`에서 고유 이름을 생성하고, `resolveEventText` / `applyChronicle` / `buildObituaryEpilogue`에서 `{bond_comrade}` 플레이스홀더를 치환(미보유 시 기본 일반 명사 폴백 + QA Gate 3에 미치환 `{...}` 잔존 0건 검사 추가).

---

### 2.4 `[B-4]` 죽음의 품격 & 임종 전조

#### 현재 찐빠와 증빙
1. `applyOutcome`(`createEngine.js:726-736`)이 `outcome.text`("겨우 버텨 냈다", "사우전드 선 의회가 경외 속에 고개를 숙였다")를 출력한 직후 같은 분기에 `wounds <= 0` / `corruption >= 100`으로 `finalizeDeath`를 호출해 앞뒤 문장이 정면 충돌한다.
2. 사건 부상 사망(전체의 80.3%) 전원이 단일 고정 사인 `"치명적인 부상과 가혹한 시련을 견디지 못하고 순직"`으로 덮인다.
3. 노화 피해 개시(`age > lifeExp * 0.78`, 무음 차감)와 노환 사인 판정(`age >= lifeExp * 0.85`) 불일치로 72~80세 로드 이단심문관이 직전 병상 징조 없이 `"테라/네크로문다의 가혹한 환경과 과로·부상"`으로 급사한다.
4. `createEngine.js:1136` 환경 위험 로그가 1~4세 유아에게도 `"직무 위험 속에"`를 출력하며 생애당 평균 2.4회(장수 7~8회) 토씨 하나 안 틀리고 반복된다.

#### 수정 명세
* **승리·생존 산문 직후 즉사 엇박자 해소 (`createEngine.js:726-743`, `endings.js`):**
  * `applyOutcome`에서 `outcome` 적용 결과 `wounds <= 0`으로 사망이 확정될 때:
    * `outcome.text` 뒤에 전이 문장 `"그러나 누적된 치명상과 탈진은 끝내 육신의 한계를 넘고 말았다."`를 붙여 로그를 기록하고,
    * `eventContext.eventTitle`과 `world.name`을 활용한 동적 사인(`${world.name}에서 '${eventContext.eventTitle}'의 사투 끝에 치명상을 입고 순직`)을 생성한다.
  * `corruption >= 100` 도달 시(비면역자):
    * 생애 1회성 긴급 분기 `dyn_corruption_brink`(생성기는 `src/engine/endings.js`에 배치; **오염 95~100 임계 저항 사건**: 극난이도 `[의지 판정 diff: -20]`으로 육신 붕괴를 1회 저지하고 오염 88로 복귀 vs 심연에 굴복해 스폰화/추방)를 `ev_dreadnought_choice` 패턴으로 우선 발동하고, 이미 소진 후 재돌파 시에는 `"그러나 그 찰나, 억제되지 않은 워프의 탁류가 혈관을 찢고 육신을 뒤틀었다."` 전이 문장을 남긴 뒤 `finalizeDeath`를 호출한다.
* **노화 임계 통일 · 치명 원인 추적 · 환경 위험 변주 (`createEngine.js:1104-1181`):**
  * 새해 정산 중 피해를 준 원인(`lastVitalCause = "aging" | "forbidden" | "env_hazard"`)을 추적한다.
  * 노환 사인 판정 기준을 노화 피해 개시선과 동일한 `age >= lifeExpNow * 0.78`로 정렬하고, `lastVitalCause === "aging"`이면 직전 환경 위험 없이도 정확히 노환 사인을 출력한다(`lastVitalCause === "forbidden"`이면 `"금단의 지식을 탐닉하다 쇠약해져 생을 마감"`).
  * `createEngine.js:1136` 환경 위험 문구를 연령(`age < 6` 유아기 열병/기후, `age < 14` 아동기 사고/매연), 거주 공간(`habitat === "void"` 선내 감압/방사선 누출), `socialTier === "apex"`(과로·암살 기도·독기 후유증)별로 최소 6종 변주 테이블로 분기한다.
* **임종 전조 1회성 사건 (`dyn_twilight_bedside`, 생성기는 `src/engine/endings.js`에 배치):**
  * 필멸자(비초인·비카오스 스폰)가 `age >= lifeExpNow * 0.78` 노화 구간에서 체력이 `wounds <= 25`로 내려갔을 때 생애 1회 자동 발동하는 **"황혼의 병상 — 마지막 숨결의 정리"** 분기를 추가한다(선택지: `지금 평온히 눈을 감고 유언을 남긴다[명예 영면]` / `마지막 기력을 짜내 현역의 자리를 끝까지 지킨다[생명력 +12, 의지 +3]`). 이로써 노년 사망의 품격과 여운을 대폭 끌어올린다.

---

### 2.5 `[B-5]` 다층 전기 부고 · 에필로그 & 영혼의 전당 기억 영구 보존 (+ Stage 25 이관 P2 고증 편입)

#### 현재 찐빠와 증빙
1. 부고 등급 상위 4종이 62.5%를 독점한다: `living_miracle`(`endings.js:509`)이 총독·추기경 등 최고위 직책보다 먼저 평가되어 고유 부고를 덮어쓰고(게다가 명예 퇴임에도 `"그대의 순교"` 출력), 일반 제국 핵심 8직군(밀리타룸·커미사르·소로리타스·에클레시아키·해군·아르비테스·행정·사이커)에 전용 부고가 없다.
2. `buildObituaryEpilogue`(`endings.js:271-382`)가 인연·네임드 모두 `else if` 단선 분기라 구 5종 외 신 인연 8종을 무시하고, 프라이마크 조우 시 전원이 같은 1줄로 종결되며, 카오스 스폰은 단 2문장으로 127년 타락 드라마를 소거한다.
3. `storage.ts:222, 268`의 `tags.slice(0, 24)`로 31.0% 생애의 후반부 태그가 잘리고, 사망 시 활성 로그가 삭제되어 영혼의 전당에 생애 연대기가 영구 휘발된다.

#### 수정 명세
* **부고 등급 다양화 및 우선순위 재정렬 (`src/engine/endings.js:384-733`):**
  * `living_miracle` 분기(`509행`)를 최고위 직책(`governor`, `inquisition`, `astartes`, `rogue_trader`, `mechanicus`, `navis_navigator`, `imperial_knight`, `officio_assassinorum`) 아래로 내리고, `deathCause`에 `"퇴임"`/`"영면"` 포함 시 `"순교"` 대신 `"헌신과 행적"`으로 분기한다.
  * 일반 제국 주요 8개 트리 전용 부고 신설(Tier 3+ 기준): **아스트라 밀리타룸(연대 지휘관/장군)**, **커미사리아트(커미사르/총커미사르)**, **아뎁타 소로리타스(전투 수녀/캐노네스)**, **에클레시아키(고해사/성역 추기경)**, **임페리얼 네이비(함장/제독)**, **아뎁투스 아르비테스(판관/마셜)**, **아드미니스트라툼(감사관/국장)**, **생션드/프리마리스 사이커**.
  * `IMPERIAL SAINT-CLASS ARCHIVE`(`707행`) 문턱을 `score >= 210`으로 상향해 직군별 고유 부고가 우선 노출되도록 한다.
* **Stage 25 Lore Auditor 이관 P2 고증 2건 동시 편입 (`src/engine/stateLifecycle.js`, `src/engine/endings.js`):**
  * `src/engine/stateLifecycle.js`: `schola_progenium` · `planetary_noble` · `rogue_trader_scion` 출신의 무작위 자질 풀에서도 `abhuman_ogryn` · `abhuman_ratling`을 배제해(`krieg`/`terra_high_blood`/`knight_house`와 일관화) 고증 정합성을 완성한다.
  * `src/engine/endings.js`: (1) 항법사 명예 마감(`~201행`)에서 임페리움 니힐루스(`isImperialNihilus`) 체류 시 아스트로노미칸의 빛이 차단된 정사에 맞춰 분기 문구 적용, (2) 챕터 마스터 부고(`~515행`)의 `"천 명의 죽음의 천사"`를 비코덱스 챕터(블랙 템플러 등)와 충돌하지 않는 중립 표현(예: `"수많은 죽음의 천사들"` / `"챕터의 전투 형제들"`)으로 교정한다.
* **다층 전기 에필로그 (`buildObituaryEpilogue` 4문장 상한 · 220~280자):**
  1. **출신 -> 최종 궤적 대비 (1문장):** 예) 하층민 -> 챕터 마스터/로드 심문관 입지전, 귀족 의절 -> 자수성가, 또는 **카오스 스폰·배교자도 과거 제국 직책(예: 로드 이단심문관/행성 총독)에서의 타락 낙차를 비극적 1문장으로 회고**!
  2. **핵심 인연 추모 (1문장):** 구 5종(`bond_heir/family/comrade/mentor/rival`) + 신 8종(`bond_battle_brother`, `bond_guard_comrade`, `bond_fallen_comrade`, `bond_oath_fulfilled`, `bond_ordo_partner`, `bond_void_companion`, `bond_childhood_friend`, `bond_heretic_pact`) + `bond_mentor_legacy` **전원 통합** (상실 인연은 애도 문구로, 생존 인연은 추모 문구로 모순 없이 분기; 고령 120세+ 필멸자 장례식에서 20대 필멸자 전우가 살아 있는 모순 방지 -> `"오래전 떠난 벗들의 유품과 함께"`).
  3. **도덕 성향 & 신앙/후천 특성 결 (1문장):** 성향 3축 + 대표 후천 특성(`iron_nerves`, `tactician_eye`, `battle_hardened`, `silver_tongue` 등) 반영.
  4. **인상적 네임드 1인 (1문장):** `guilliman || lion` 무조건 고정 대신, 직군·세력 친화도 및 희귀도 우선순위로 가장 극적인 인연 1인을 선택한다.
* **영혼의 전당 기억 보존 & `ObituaryModal` 마감 의식 (`storage.ts`, `HallOfSoulsApp.tsx`, `ObituaryModal.tsx`):**
  * `storage.ts:222, 268`: `met_*` 제외 후 태그 보존 상한을 `24 -> 64`로 확장하고, 중요도 순(최고위·특이점·후천 특성·인연 -> 대전역·명예 -> 출신) 정렬 저장한다.
  * `HallEntry`에 `highlights?: LogEntry[]` (최대 35건: 탄생·전직·역사·인연·명예 마감·사망 로그 압축 보존) 추가. `saveToHall`에서 `QuotaExceededError` 발생 시 최근 15명만 `highlights`를 유지하고 구 영혼의 `highlights`만 자동 경량화하는 안전 폴백을 구현한다.
  * `HallOfSoulsApp.tsx`: 각 영혼 카드에 `grade.verdict` 첫 문장을 추모 비문으로 상시 노출하고, `<details>` 내부에 `핵심 생애 연대기 보기`(장 구분 없이 간결 리스트)와 `생애 요약 복사` 버튼을 추가한다.
  * `ObituaryModal.tsx`: `평결` 아래 `핵심 전환점 요약`(탄생·정점 직책·대표 인연/역사 최대 3줄)과 보유 후천 특성·인연 목록을 간결히 표시하고, `전체 인생 기록서 읽기` 버튼 클릭 시 `핵심 전기` 필터로 바로 열릴 수 있게 연결한다.
* **`[후순위 보류 — Stage 26/27 여유 시 반영]`:** `careerRules.js`/`travel.js`의 보조 `!disowned_noble` 2중 방어 및 사망 직후 `#btn-step` 방어 피드백은 정상 플로우에 영향이 없으므로 트랙 B/C 여유 시점에 선택적으로 정리한다.

### 2.6 트랙 B 완료 기준 (Definition of Done)
* `npm run verify && npm run qa:deep` 0오류·0경고 + `SAVE_VERSION = 4 -> 5` 구세이브 마이그레이션 왕복 테스트 PASS + `createEngine.js < 1,950줄` 및 신규 `narrativeMemory.js` Gate 2/8 격리 PASS + `met_*` 가상 태그 버킷 조회 회귀 테스트 PASS.
* 400생애 KPI 재측정 스크립트로 목표치 전량 검증: 문맥 누락 `0%`, 반복률 `<= 20%`, 전직 직후 직군 적중률 `>= 55%`, 영혼의 전당 태그 절단 `0%` & `met_*` raw ID `0건`, 유령 인연 `0건`, 부고 상위 4종 편중 `<= 40%`.
* `iv_lore_auditor` + `iv_prose_a11y_critic` + `iv_redteam_reviewer` 3인 독립 감사 `PASS` -> `PROJECT_GUIDE.md` Stage 26 `[완료]` 갱신 및 `docs/archive/ROADMAP_STAGE26.md` 이관.

---

## 3. 트랙 C (`Stage 27`) — QA·테스트 분할 · 상시 게이트 승격 & 콘텐츠 공백 보강

> **목표:** Stage 24 레드팀 및 이번 `iv_redteam_reviewer`·`iv_coverage_planner` 감리에서 도출된 **QA/테스트 비대화·5대 QA 맹점**을 근본 해소하고, **가장 체감이 큰 5대 콘텐츠 공백**을 `grimdark` 전용 연대기 트랙과 함께 확충한다.

### 3.1 `[C-1]` QA·테스트 단일 파일 분할 & 신규 5대 상시 게이트 승격

* **파일 분할 정비:**
  * `scripts/qa.mjs` (`152.7KB / 2,907줄`)에서 Stage 17~26 회귀 테스트 블록을 `scripts/qa/regressionGate.mjs`로 분리해 `scripts/qa.mjs`를 `110KB / 2,200줄` 이하로 복원한다.
  * `tests/game-a11y.test.tsx` (`106.9KB / 2,305줄`)을 도메인별 3개 스위트로 분할한다: `tests/a11y-core.test.tsx` (포커스·모달·SR·코덱스/사전), `tests/game-mechanics.test.tsx` (엔진·계층·성년 결단·트랙 A/B 회귀), `tests/chronicle-hall.test.tsx` (기록서 완독·영혼의 전당·백업/복원).
  * `src/components/game/types.ts`에 `RollMeta` · 상태 요약 · `ContextualOptions` 공용 인터페이스를 정밀화해 `RecentChronicleList.tsx` · `FullChronicleView.tsx` · `ObituaryModal.tsx`까지 컴파일 타임 계약을 확장한다.
* **신규 5대 상시 회귀 게이트 승격 (이번 감리 재발 원천 봉쇄):**
  1. `tests/a11y-core.test.tsx`: 부고 모달 닫기 포커스(`#recent-chronicle-heading`), `FocusGrid` AccName 분리, 코덱스/사전 고유 외부 링크명 단언.
  2. `scripts/audit-health.mjs`: `maxAdultQuietQ <= 18`, `maxLogChars <= 260`을 `hardFailures`로 승격하고, 매 생애 마감 시 `saveToHall` -> `sanitizeHallEntry` 왕복 무손실(태그 절단 0건, `met_*` raw ID 0건)을 단언한다.
  3. `scripts/qa.mjs` Gate 5: 유년기뿐 아니라 **전생애 일상 연대기 반복률 상한(`<= 25%`)** 및 **사건 결과 로그 `eventTitle` 보존율 `100%`**를 검사한다.
  4. `scripts/qa/careerGate.mjs` Gate 7E: `DATA.TIMELINE`의 `forceCareer` 및 `createEngine.js:699-703`의 `onJoin.addTags` 자동 병합 경로까지 포함해 폐쇄 서약·강등 누수를 정적 차단한다.
  5. `scripts/qa.mjs` Gate 3: 동적 생성기 및 데이터 전수 스캔에 `이(가)`, `은(는)`, `(으)로`, `승인 승인`, `시련] 시련`, 미치환 `{bond_...}` 잔존 0건 패턴을 추가한다.

### 3.2 `[C-2]` 콘텐츠 공백 보강 1차 팩 (실플레이 최우선 공백 — `+32사건 / +30연대기` + 장수기 공백 보완)

`iv_coverage_planner` Top 1~3 공백 직격 패키지 + Stage 25 Red-Team 도출 무사건 공백(`maxAdultQuietQ <= 16` 하드 게이트 직결) 보강 (신규 파일은 모두 `110KB / 70KB` 상한 여유 확보, `imperialis-vita-orchestrator` 규약에 따라 `grimdark` 전용 연대기 트랙 동반 배치):

1. **Tier 2~4 빈번 경유 중견 7직군 + `renegade_marine` · 조기 승천 `daemon_prince` · 100세+ `assassin_operative`/비테라 `custodes` 공백 해소 (`+14사건 / +14연대기` + 장수기 작전 보강):**
   * 신규 파일: `src/data/events/careers/mid_ranks_s27.js` (+14건), `src/data/chronicles/mid_ranks_s27.js` (+14건, `grimdark` 전용 4건 포함).
   * 대상 직군: `rt_seneschal`(3사건 — Stage 24 주력 출발점 보강), `guild_artisan`(2), `guild_magnate`(2), `underhive_boss`(2), `inquisition_interrogator`(2), `primaris_psyker`(1), `skitarii_marshal`(1), **`renegade_marine` 50~99세 전용**(1사건 + 3연대기 — 실측 `maxAdultQuietQ=25` 해소).
   * **Stage 25 Red-Team 편입 — `maxAdultQuietQ <= 16` 특수 구간 봉합 (`centenarianOps.js` · `mid_ranks_s27.js`):**
     * 조기 승천 `daemon_prince`(최소 32세 승천 후 100세 이전 장기간 무사건 공백)용 전용 워프 패권/신격 음모 작전·사건 보강(또는 `centenarianOps.js` 카오스 불멸자 연령 조건 정밀화).
     * 100세+ `assassin_operative`(실측 `maxAdultQuietQ=25@99`) 및 비테라(외지 파견) `custodes`를 커버하는 장수기 동적 작전(`centenarianOps.js` 조건 확장 또는 2종 추가)을 함께 정비해 `maxAdultQuietQ <= 18` 하드 게이트를 전 아키타입에서 안정 통과시킨다.
   * 기존 버그 동시 정리: `src/data/chronicles/careers.js:164-202` (`ch_job_admin_1`, `ch_job_mechanicus_1~2`)의 `maxCareerTier: 4`와 `tier: 5` 직군(`admin_departmento_head`, `planetary_governor`, `archmagos`) 데드 매칭 3건 해소.
2. **공허(`habitat: "void"`) 초점·성향·생애주기 환류 팩 (`+10사건 / +8연대기`):**
   * 배경: Stage 24 `excludeHabitats: ["void"]` 격리의 역작용으로 공허 체류 캐릭터는 1·2막 초점 4종(`survival`/`faith`/`politics`/`forbidden`)이 0건이고 자비 성향 사건 7건이 전원 봉쇄되었다.
   * 신규 파일: `src/data/events/themes/void_focus_align_s27.js` (+10건: `anyHabitats: ["void"]` 6대 초점 함상 환류 6건 + 3대 성향 함상 딜레마 3건 + 공허 노년·선원 씨족 인연 1건), `src/data/chronicles/void_lifecycle_s27.js` (+8건).
3. **23~45세 중견기(최다 체류 연령대) 비민간 포괄 팩 (`+8사건 / +8연대기`):**
   * 배경: 현재 23~45세 앵커는 2사건/3연대기뿐이며 기계교·소로리타스·기사·항법사·크리그·카오스 세력은 0건이다.
   * 신규 파일: `src/data/events/themes/lifecycle_mid_s27.js` (+8건), `src/data/chronicles/lifecycle_mid_s27.js` (+8건) — 일반 필멸자 외에 기계교(감정 절제·도제 육성), 수도회/성직(신앙 권태·후배 지도), 기사/항법사(가문 승계 압박), 크리그/야만(노병의 생존자 무게), 카오스(워밴드 중견 배신) 트랙 분산 배치.

### 3.3 `[C-3]` 콘텐츠 공백 보강 2차 팩 (시대극 · 비전투 인간관계 · 무명/성지 행성 — `+28사건 / +28연대기`)

`iv_coverage_planner` Top 4~5 공백 해소 + 용량 선제 분할:

1. **M41 초중반(`130~754.M41`) 시대극 팩 (`+8사건 / +10연대기`):**
   * 배경: `130~237`, `249~399`, `471~754.M41` 구간 분기 사건 0건 해소.
   * 신규 파일: `src/data/events/themes/eras_m41_early_s27.js` (+8건: 고딕 봉쇄·포트 모 조선소, 콜룸누스 병참 마찰, 말레우스기 이단 추적, 수치의 달들 검열 여파, 다모클레스 타우 선전전, 베헤모스 난민), `src/data/chronicles/eras_m41_s27.js` (+10건).
2. **비전투 일상 · 인간관계 2막 · 생활 경제 딜레마 팩 (`+12사건 / +10연대기`):**
   * 배경: 전투·위기 피로도(Crisis Fatigue) 완화 및 《80억 분의 1》 특유의 소박한 일상·생활 경제·조용한 인간관계 2막(`bond_family`/`bond_heir`/`bond_ordo_partner`/`bond_void_companion`) 확충(`Fel`/`Int`/`Inf`/`WP` 비전투 판정 중심).
   * 신규 파일: `src/data/events/themes/bonds_everyday_s27.js` (+12건), `src/data/chronicles/bonds_everyday_s27.js` (+10건).
3. **무명 3행성 & `ophelia7` 모성 심화 + `leadVariants` 16건 확장 + `chaos_ranks.js` 선제 분할 (`+8사건 / +8연대기`):**
   * 신규 파일: `src/data/events/worlds/worlds_gap_s27.js` (+8건: `generic_hive` 2, `generic_shrine` 2, `generic_death` 2, `ophelia7` `anyHomeWorlds: ["ophelia7"]` 2), `src/data/chronicles/worlds_gap_s27.js` (+8건).
   * 기존 고빈도 공용 사건 16건에 `leadVariants` 적용(`1.4% -> 3.4%+` 확대)으로 출신·거주 공간 대비 체감 강화.
   * 용량 선제 분할: `src/data/events/careers/chaos_ranks.js`(`89.1KB / 1,466줄`, 95KB 근접)를 `chaos_mortal.js`와 `chaos_transhuman.js`로 선제 2분할.

### 3.4 트랙 C 완료 기준 (Definition of Done)
* `npm run verify && npm run qa:deep && npm run coverage` 0오류·0경고.
* 전 파일 용량 상한 준수(`scripts/qa.mjs < 110KB`, `tests/*.test.tsx` 분할 완료, `maxEv < 95KB`, `maxCh < 58KB`), `maxAdultQuietQ <= 18`.
* `iv_lore_auditor` + `iv_prose_a11y_critic` + `iv_redteam_reviewer` 3인 독립 감사 `PASS` -> `PROJECT_GUIDE.md` Stage 27 `[완료]` 및 `README.md` 코퍼스 수치 동기화, `docs/archive/ROADMAP_STAGE27.md` 이관.

---

## 4. 새 세션 실행 프로토콜 · 체크리스트

새 세션에서 작업할 에이전트는 아래 순서를 그대로 따른다.

1. **세션 시작 시 필수 확인:**
   * [`AGENTS.md`](../AGENTS.md) + 본 문서(`docs/PLAN_STAGE25_27_OVERHAUL.md`) + [`PROJECT_GUIDE.md`](../PROJECT_GUIDE.md) 확인.
   * 환경에 `node_modules`가 없으면 `npm ci` 실행 후 `npm run verify`로 베이스라인 점검.
2. **트랙별 분할 진행 권장:**
   * **세션 1 `[완료 · 554dad1]`:** 트랙 A (`Stage 25`) 완료 -> 3인 감사 `PASS` -> 커밋/푸시 및 [`docs/archive/ROADMAP_STAGE25.md`](./archive/ROADMAP_STAGE25.md) 이관 완료.
   * **세션 2~3 `[차기 착수]`:** 트랙 B (`Stage 26`, 필요 시 `B-1~B-2` / `B-3~B-5` 2단계) 완료 -> 400생애 KPI 재측정 + 3인 감사 `PASS` -> 커밋/푸시.
   * **세션 4~5 `[예정]`:** 트랙 C (`Stage 27`, 필요 시 `C-1` / `C-2~C-3` 2단계) 완료 -> 3인 감사 `PASS` -> 커밋/푸시.
3. **공유 파일 단독 소유권 (`imperialis-vita-orchestrator` 안전장치 1):**
   * `src/engine/*.js`, `src/data/core/**/*.js`, `src/data/glossary.js`, `src/components/**`, `src/lib/**`, `src/styles/global.css`, `scripts/**`, `tests/**`, `PROJECT_GUIDE.md`는 메인 오케스트레이터 1명만 단독 수정한다.
   * 병렬 작성 서브에이전트(`iv_data_writer`)에게는 트랙 B의 모순 연대기 패치 파일 및 트랙 C의 신규 `events/**`·`chronicles/**` 파일만 겹치지 않게 배타 할당한다.
4. **매 트랙 마감 필수 명령:**
   ```bash
   npm run verify && npm run qa:deep && npm run coverage
   ```
   * 전 항목 0오류·0경고 + 독립 읽기 전용 감사관(`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`) 전원 `PASS` 확인 후 `PROJECT_GUIDE.md` 수치·완료 내역 갱신 및 아카이브 이관, `git push origin main`으로 마감한다.
