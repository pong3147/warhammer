# 1 / QUADRILLION : IMPERIALIS VITA — 프로젝트 아키텍처 · 수록 현황 · 진행 보고서

> 본 문서는 프로젝트의 기획 의도, 디렉토리 구조, 파일별 콘텐츠 수록 현황, 게임 시스템·엔진 스키마 레퍼런스, **완료 로드맵 아카이브 인덱스 및 차기 검토 보류 후보**를 기록하는 현행 기준 문서다.
> 새 세션의 문서·코드 읽기 순서와 탐색 범위는 [`STRUCTURE.md`](./STRUCTURE.md), AI 에이전트가 준수해야 할 불변 규칙·스크린 리더 접근성·고증/표기 표준·QA/아카이브 규약은 [`AGENTS.md`](./AGENTS.md)를 정본으로 삼는다.
> 100% 완료된 과거 단계(Stage 1 ~ Stage 29, v2.0 Phase 1A)의 상세 계획·보고서 및 감사 체크리스트는 [`docs/archive/`](./docs/archive/)에 무손실 보관한다.

---

## 1. 프로젝트 개요 및 기획 의도

* **작품명:** `1 / QUADRILLION : IMPERIALIS VITA` (인류제국 생존 시뮬레이터)
* **장르:** 무작위 출생·생애 연대기 텍스트 시뮬레이션 웹 게임 · 워해머 40k 개념 사전 · 정적 제국 코덱스 (Unofficial Fan Project)
* **기술 스택 및 배포:** **Astro 7 (SSG · Rust 컴파일러 · Vite 8/Rolldown) + React 19 (Islands Architecture) + 표준 ESM + Vitest 5** · GitHub Actions 자동 검증 후 Public GitHub Pages(`https://pong3147.github.io/warhammer/`, `base: "/warhammer"`) 정적 배포
* **핵심 영감 및 설계 철학:**
  1. **《80억 분의 1》의 감상 경험 + 워해머 40k TRPG 메커니즘:** 무작위로 인류제국 100만 행성 중 한 곳에 태어나 흘러가는 생애 기록을 감상하되, 일자 진행에 그치지 않고 *Dark Heresy* / *Imperium Maledictum* 기반 **8대 특성치(d100 판정)**와 연간 **삶의 초점(Focus)** 관리로 숨겨진 분기·직군·역사 사건을 해금한다. 기본 1배속 `1년 = 60초`(분기당 20.0초)부터 **16배속(`1년 = 3.75초`)**까지 5단계 배속과 **5구간 동적 시간 압축(유아·아동·성인·장수·초장수 에포크 + 중대 해 자동 줌인)**을 지원한다.
  2. **선택지 원툴 탈피 — 연대기 중심 몰입:** 선택지 분기 사건(899종 = 일반 분기 870종 + 역사 대사건 29종 · 마키 및 특이점/후천 특성/그림다크 다수 `critSuccess`/`critFail` 극단 판정 분기 + 조건부 지문 변주 `leadVariants`/`textVariants` 96건 + 초장수·고위/조기 승천 동적 작전 21종 + 생애 1회성 오염·청년 치명상·황혼 임종 위기 3종 + **고유 인명 인연 `state.bonds` 11+4 슬롯** 지원)뿐 아니라, 인류제국 특유의 인간 경시·관료제 부조리·행성 풍토·0세 신생아 전용·4대 직교 계층(`originClass`/`habitat`/`socialTier`/`bodyClass`)·3대 도덕 성향(`자비·교조·암흑`)·28인 네임드·M41~M42 거시 전쟁 일상·단기 서사 기억/반복 감쇠·고유 인명 인연·청년 전선/그림다크 전용 기록을 담은 **패시브 연대기 로그(1,085종)**가 본인 출신·거주 공간·지위·신체 분류에 정확히 맞춰 흘러가며 읽는 재미를 제공한다.
  3. **워해머 입문자 배려 + 정적 지식 베이스 + 설정 고증 조화:** 8대 카테고리 **48종 워해머 40k 개념 사전(`/glossary/`)**과 **5대 정적 제국 코덱스(`/codex/**`)**를 빌드 타임 SSG로 분리 제공(2.6MB급 서사 번들 0KB 격리)하며, 21개 세력 **91종 풀 계급도(테라의 하이 로드 12석 완비)** 중 우측 `자율 선택` 패널에는 **지금 즉시 진입 가능한 일반·승급 직군(`entryMode: "open"`, 입단 심사·정규 서약 기관 소속 고정·귀족 하위 직군 필터 적용)**만 노출하고, 상위 계급·타 기관 특별 초빙(스카우트)·공훈 횡단(행성 총독/로그 트레이더/심문관)·최고위 추대(하이 로드 12석/성전 워마스터/챕터 마스터/살아 있는 성인/데몬 프린스)는 조건 달성 시 **동적 발탁·임명 이벤트**로 자연스럽게 제안한다.
  4. **IP 안전 원칙 (비공식 팬 창작물):** Games Workshop의 공식 아트워크·로고·룰북 원문 복사 없이 자체 작성한 한국어 산문과 순수 CSS/SVG 기하학 그래픽으로만 구성하며, 모든 데이터·개념 사전에 Lexicanum·공식 코덱스·소설 출처 표기를 병기한다.

---

## 2. 전체 디렉토리 구조 및 모듈 · 번들 구성

```text
warhammer/
├── astro.config.mjs                  # Astro 7 SSG 설정 (site/base: "/warhammer", compressHTML: true, React 아일랜드, Vite chunkLimit 3200kB)
├── package.json                      # 의존성(Astro 7, React 19, Vitest 5, RTL, Node >=22.23.4) 및 verify/qa/audit/typecheck/test/build 스크립트
├── tsconfig.json · vitest.config.ts  # TypeScript(vitest/globals + astro/client) · jsdom Vitest 테스트 설정
├── README.md                         # 사용자용 실행·GitHub Pages 배포·개요 안내서
├── STRUCTURE.md                      # 새 세션 에이전트 온보딩 지도 · 필독/제외 범위 · 레이어별 진입 경로
├── AGENTS.md                         # AI 에이전트 작업 방향 · 불변 규칙 · 고증/표기 표준 · QA/아카이브 게이트
├── PROJECT_GUIDE.md                  # (본 문서) 현행 아키텍처 · 파일별 수록 현황 · 스키마 · 아카이브 인덱스 · 보류 후보
├── docs/
│   ├── PLAN_V2_OVERHAUL.md           # [활성] v2.0 근본 아키텍처 개편 마스터 계획서 (Phase 1A [완료] · Phase 1B ~ 4 [예정])
│   └── archive/                      # 완료 단계 무손실 아카이브 (ROADMAP_STAGE01_18_6 ~ STAGE29 + ROADMAP_V2_PHASE1A + AUDIT_STAGE21_23 + 구 PLAN 3종)
├── .github/workflows/
│   ├── qa.yml                        # PR·수동 자동 검증 (qa.mjs + audit-health.mjs --lives=100 + typecheck + npm test + astro build + qa:dist)
│   └── deploy.yml                    # main 브랜치 자동 검증 + GitHub Pages 정적 배포
├── scripts/
│   ├── _loadNodeData.mjs             # Node.js용 ESM 데이터·엔진 공통 로더 (fileURLToPath 크로스플랫폼 ROOT + 0건 로드 즉시 실패 가드)
│   ├── qa.mjs                        # 상설 자동 QA 검증 스위트 (7대 게이트 + Gate 1 전 파일·스크립트·테스트 110KB & 연대기/CSS 70KB 통일·`@import` 차단·`BaseLayout.astro` CSS 4모듈 로드/순서 단언 + Gate 2 13모듈 격리 + Gate 3/3B 표기·기호·조사·`{bond_*}` 문법 및 의미 태그 보장 스캔 + Gate 4 `SUPPORTED_REQ_KEYS`(`minLifeRatio`/`maxLifeRatio` 포함)·`CHRONICLES` 9+6키 긍정 화이트리스트·데드 필드·동적 생성기 검증 + Gate 6 이중 중복률·`age0InfTriggers > 0`·런타임 `{bond_*}` 누수 0건(`eventPremise`/`choiceSummary` 포함)·`isNonViolentDeathCause` + --deep 1,500+300생애 감사)
│   ├── qa/                           # QA 게이트 분리 모듈 5종 (`distGate.mjs` Gate 8 13모듈 격리 · `personaGate.mjs` Gate 4P 22페르소나×2난이도 + 500조합 퍼저 · `careerGate.mjs` Gate 7A/7B/7D/7E `minLifeRatio`/`TIMELINE` filter 포함 · `regressionGate_s17_23.mjs` · `regressionGate_s24_27.mjs` 동적 작전 21종 4-변형 린터 + Stage 28~29 회귀 프로브 포함)
│   ├── audit-health.mjs              # 200생애(standard 100 + grimdark 100) 결정론적 퍼징 · 자율 전직/행동/이동 포함 `sampleNewLogs` · `maxAdultQuietQ <= 18` & `maxCentenarianQuietQ <= 18` · `maxCentenarianQuietYears` 계측 · 실 DOM 근사 SR `<li> <= 580`(`eventPremise` 포함) · 60-soul 누적 Hall 용량(`<= 1,024KB`)·`bonds` 포함 백업/복원 무손실 왕복 · 저장 크기·초인 오염 면역·명예 마감·전 파일/스타일/스크립트/테스트 용량 감시
│   └── coverage-report.mjs           # 직군·행성·챕터·연령대·성향·네임드·시대(`endYear` 반영) 7축 콘텐츠 밀도 매트릭스
├── tests/
│   ├── setup.ts · _helpers.ts        # Testing Library jest-dom 셋업 + 공용 테스트 헬퍼
│   ├── a11y-core.test.tsx            # 스크린 리더 접근성·포커스·1~16배속·개념 사전·5섹션 코덱스 링크 Vitest 스위트 (13개 테스트)
│   ├── game-mechanics.test.tsx       # 시뮬레이션 규칙·Stage 19~28 회귀·동적 작전 21종·성인 피티 Vitest 스위트 (15개 테스트)
│   ├── bonds-and-crises.test.tsx     # 고유 인명 인연(`state.bonds`)·청년 치명상 임종 분기·위기 3종 회귀 스위트 (6개 테스트)
│   ├── chronicle-hall.test.tsx       # 연대기 문맥·전기 완독·가상 met_* 버킷·임종/오염 가드·고유 인명 인연 UI/기록서·60-soul 누적 영혼의 전당/백업 왕복 회귀 스위트 (10개 테스트)
│   └── phase1a-overhaul.test.tsx     # v2.0 Phase 1A 전용 회귀(자동 재개·2.5s 유예·포커스-80ms 낭독 순서·2단계 알림·`lifeRatio` 장/히스테리시스·5구간 동적 압축/`0세`/`150+`·2,816선택지 0% 절단·필터 연동 `.txt`) 스위트 (7개 테스트)
└── src/
    ├── layouts/
    │   └── BaseLayout.astro          # 공통 HTML 셸 · 병렬 웹폰트 · CSS 4모듈 순서 ESM 로드(`@import` 0건 · Gate 1 순서/누락 단언) · 스킵 링크 · 상단 내비게이션(4대 메뉴) · 푸터
    ├── pages/                        # 9개 정적 SSG 라우트 (정적 도감·사전은 narrative.js 0KB 격리)
    │   ├── index.astro               # 생애 시뮬레이션 메인 (GameApp client:load)
    │   ├── glossary/index.astro      # 워해머 40k 개념 사전 48종 정적 페이지 (GlossaryExplorer client:load)
    │   ├── hall/index.astro          # 영혼의 전당 · 91종 누적 도감 · 핵심 전기(`eventPremise` 포함)/인연 보존 · JSON 백업 (HallOfSoulsApp client:load)
    │   └── codex/
    │       ├── index.astro           # 제국 코덱스 개요 (0KB JS 순수 정적 HTML)
    │       ├── worlds.astro          # 23개 행성 · 5대 성역 도감 (`client:load`)
    │       ├── careers.astro         # 21개 세력 91종 계급도 도감 (`client:load`)
    │       ├── chapters.astro        # 9대 아스타르테스 챕터 도감 (`client:load`)
    │       ├── timeline.astro        # M41~M42 29대 역사 연표 도감 (`client:load`)
    │       └── characters.astro      # 28인 네임드 인물 도감 (`client:load`)
    ├── components/
    │   ├── game/                     # 생애 시뮬레이션 React 아일랜드 11모듈 + `types.ts` 완전 타이핑(`src/` 전체 `any` 0건)
    │   ├── glossary/GlossaryExplorer.tsx  # 개념 사전 카테고리·키워드 필터 + 디바운스 #sr-live + 초기/변경 해시 헤딩 포커스 + 고유 외부 링크 라벨
    │   ├── codex/                    # CodexSubnav.astro + CodexExplorer.tsx (5대 도감 필터·아코디언·초기 해시 포커스 안전 가드·고유 외부 링크 라벨 · `any` 0건)
    │   └── hall/HallOfSoulsApp.tsx   # 영혼의 전당 · 91종 직군 수집 현황 · 추모 비문·고유 인명 인연·핵심 연대기(`[상황/선택/결과]`)·고유 SR 요약 복사 · 2단계 초기화 · JSON 백업/복원 (`any` 0건)
    ├── lib/
    │   ├── codexMeta.ts              # 21개 세력 TREE_ORDER · groupCareersByTree · CODEX_COUNTS 단일 정본 (`any` 0건)
    │   ├── contextualGlossary.js     # 좌측 인물 상태 패널용 경량 상황별 개념 사전 매핑 (31종 · 21세력 완비)
    │   ├── links.ts                  # GitHub Pages base("/warhammer") 안전 경로 헬퍼
    │   ├── storage.ts                # localStorage 3키 하위 호환 저장/복원(`any` 0건 · `import type` 전용) · `autoResumeAfterEvent`/`srAnnounceMode` 영속화 · 64태그 중요도 보존 · 35건 `highlights`(`eventPremise` 포함) · `HallEntry.bonds`(최대 15키 엄격 새니타이징) · `lastAlignKey` · 공용 3단계 `QuotaExceededError` 폴백 · JSON 백업/복원
    │   └── chronicleText.ts          # SR 친화 순수 텍스트 생애 기록서 생성(`any` 0건 · 장식선 0건 · `[상황/선택/결과/변화]` 줄바꿈 · 필터 동적 연동)·복사·.txt 다운로드
    ├── styles/                       # 도메인 분할 CSS 4모듈 (전 파일 <= 19.6KB / <= 1,013줄 · `@import` 0건 · Gate 1/`[Size Watch]` 상시 감시)
    │   ├── global.css                # 토큰 · 리셋 · `.sr-only` · 고대비 금색 `:focus-visible` 링 · 헤더 · 뷰 전환 · 시작 화면 · 공용 버튼 (493줄 · 9.1KB)
    │   ├── game-panels.css           # 3단 그리드 · 좌측 인물 상태 · 중앙 컨트롤/초점/사건 카드/네임드 스포트라이트/연대기 · 우측 자율 선택 · 전체 기록서 (1,013줄 · 19.6KB)
    │   ├── game-modals.css           # 코덱스/출처 · 사망 부고 모달 · 영혼의 전당 도감 · 계급 트리 · 장 목차/전환점 · 스크롤바 · 반응형 `@media` (528줄 · 10.1KB)
    │   └── astro-pages.css           # 정적 페이지(개념 사전 · 코덱스 · 영혼의 전당 추모 비문/하이라이트 · 상단 내비) 전용 스타일 (406줄 · 7.2KB)
    ├── engine/                       # 시뮬레이션 엔진 ESM 13모듈 (전 파일 <= 68.2KB / <= 1,806줄)
    │   ├── formatters.js             # 경량 공통 포매터 · `SAVE_VERSION = 6` · `summarizeChoiceLabel`(96자 비절단) · `BOND_TAG_KEYS`(15종)·`formatBondTagLabel` · `PEACEFUL_DEATH_RE`/`isNonViolentDeathCause` · 한국어 조사 헬퍼(`hasBatchim`/`josa`) · 메타 상수 · 4대 직교 축 · `lastAlignKey` 동점 타이브레이커 · `minTagAge`/`minLifeRatio` 포함 `describeReq` (SSOT)
    │   ├── statCaps.js               # 종족·계급·전공·23모성·12재능·12후천특성 이중 스탯 상한(`getAllStatCaps` JSDoc 타입 동기화) · 각성 특이점 · 오염/부상 감쇠 · 특성 면역 SSOT (Stage 21 · 23.5 · 28)
    │   ├── narrativeMemory.js        # 서사 기억(Momentum)·반복 감쇠·네임드 체감·인연 부스트·`extractEventPremise`·`buildQuietMontageText`(11아키타입×3변주)·`state.bonds` 11+4 명명/승계/백필/`resolveBondText`/`resolveEventBonds`·`SUPERSEDE_TAG_RULES`·`CHAOS_REVOKED_IMPERIAL_TAGS`(55종)·성향 길항·환경 위험 정밀 변주·세력/연령 정합 사인 생성·전당 태그 중요도 정렬 무순환 모듈 (Stage 26 · 29 · v2-1A)
    │   ├── reqEvaluator.js           # 파티션 버킷 인덱싱(`buildPoolIndex`) · 가상 `met_*` 태그/버킷 합류(`directMetCharacters`) · `minTagAge`/`minLifeRatio`/`maxLifeRatio` 평가 · 4대 직교 계층 산출 · `makeReqContext` · `checkReq` · `resolveEventText`
    │   ├── stateLifecycle.js         # `ERA_PRESETS` · 이름 생성 · 기대 수명 · `computeLifeChapterLabel`(필멸 `lifeRatio`+`한계와 소모기`+리주버냇+초인/초장수 세기 장) · `createCharacter` · `migrateState`(`SAVE_VERSION 4 -> 5 -> 6`)
    │   ├── centenarianOps.js         # 초장수(100세+) 및 조기 승천(`daemon_prince`)/고위 전용 동적 작전 풀 21종 (명시적 `earlyTitle`/`earlyCategory`, 비테라 쿠스토데스·암살청·카오스 비밀 결사·`isGrandMasterAssassins`/`isUnderworld`/`isOnKrieg`·크리그 비타-움/오그린/솔 성계 정밀 분기)
    │   ├── outcomeChronicle.js       # `applyOutcome`(인연 인명 동기화·치환·정리 포함) · `applyChronicle`(연대기 `{bond_*}` 치환 포함) · `LogEntry` v2(`eventPremise`/비절단 `choiceSummary`/`lifeChapter`/`isEpochMontage`) · `flushQuietMontage` · `hasUnseenFreshChronicle` 무순환 모듈 (Stage 27 · 29 · v2-1A)
    │   ├── createEngine.js           # 코어 시뮬레이션 엔진 팩토리 (createImperiumEngine · 5구간 동적 시간 보폭/`0세` 첫 틱/드라마 줌인/조용한 분기 압축/`150세+` 에포크 마일스톤 우선 · `MORTAL_CHAPTER_RANK` 장 히스테리시스 · 희소 `addLog` · d100 판정 · 성인 완만 피티 `quietAdultQuarters` · 위기 3종 연동)
    │   ├── careerRules.js            # 직군 서약 격리 · 입단 심사(의절 귀족 2중 가드) · `supersedeTags`/카오스 성향 감쇠 · `createComingOfAgeEvent` · 동적 발탁/스카우트(`yearlyStep` 확률 보정) · 수동 전직(`kind: "career"`) (QA Gate 7A SSOT)
    │   ├── careerActions.js          # 91종 직군 고유 자율 행동 · 리주버냇(`lastRejuvenatAge` 기록) · 기계교 의체(의절 귀족 차단) · 정화 고행 · 이동 기억 갱신 · 행동 실행(`msg` 구체 피드백)
    │   ├── crisisEndings.js          # 명예 마감(니힐루스 항법사 분기 포함) · 생애 1회성 위기 3종(`dyn_corruption_brink`/`dyn_youth_fatal_stand` 3변주/`dyn_twilight_bedside`)
    │   ├── obituary.js               # 4층 전기 에필로그(고유 인명 인연 15종 · 비밀 수호자 익명 전승 · 후천 특성 조사 호응) · 일반 제국 8직군/템페스투스/기계교/암흑가 확장 부고 및 생애 등급 판정(`evaluateLifeGrade`)
    │   └── travel.js                 # 성간 이동 · 행성 출입 자격 매트릭스(펜리스 상크투스/발할라 니힐루스) · 의절 귀족 2중 차단 · 파견/순례/워프 항해 이상(초인·면역 분기)
    └── data/
        ├── index.js                  # 전체 데이터 조합 진입점 (CORE_DATA + NARRATIVE_DATA)
        ├── narrative.js              # import.meta.glob 기반 사건(71파일)·연대기(32파일) 비동기 청크 진입점
        ├── glossary.js               # 워해머 40k 주요 개념 사전 (8대 카테고리 · 48종 핵심 용어)
        ├── core/                     # 코어 메타데이터 ESM 15파일 (index.js + worlds/origins/chapters/characters/tags + careers.js 배럴 + careers/{civil_militarum,faith_shadow,transhuman_chaos,specialist_factions}.js + timeline.js 배럴 + timeline/{m41_early,m41_late,m42_indomitus}.js)
        ├── events/                   # 분기 사건 870종 — 도메인(세력·챕터·권역·주제)별 71개 ESM 파일
        │   ├── careers/              # 직군 계열·1:1 승격 22파일 (`chaos_mortal.js`/`chaos_transhuman.js` 분할 + `mid_ranks_s27.js` 포함)
        │   ├── chapters/             # 9대 챕터 1:1 승격 9파일 + 합동 공조 1파일 = 10파일
        │   ├── worlds/               # 행성 1:1 승격 4파일 + 권역/심층 7파일 = 11파일 (`worlds_gap_s27.js` 포함)
        │   └── themes/               # 횡단 주제별 28파일 (`bonds_s21_6.js`·`bonds_everyday_s27.js`·`lifecycle_elder.js` 고유 인명 리트로핏 완료)
        └── chronicles/               # 일상 연대기 1,085종 — 주제별 32개 ESM 파일 (`lifecycle.js`·`wear_tradeoff.js` `minLifeRatio` 연동 완료)
```

**모듈 로딩 및 번들 분리 구조:**
1. **정적 SSG 페이지 (`/codex/`, `/codex/*`, `/glossary/`, `/hall/`):** `src/data/core/index.js`, `src/engine/formatters.js`, `src/data/glossary.js`만 참조하며, 2MB급 사건·연대기 청크(`narrative.js`)와 시뮬레이션 엔진(`createEngine.js` 포함 13모듈)을 초기 번들에서 완전 격리한다(`/codex/` 개요는 클라이언트 JS `0KB`, `/hall/` 백업 기능만 `createEngine.js` 클릭 시 지연 로드).
2. **생애 시뮬레이션 (`/`):** `CORE_DATA`로 시작 화면과 저장본 이어하기 배너를 즉시 렌더링하고, `src/data/narrative.js`를 백그라운드 비동기 청크(`import()`)로 지연 로드한다. 67KB 개념 사전 산문(`glossary.js`)은 로드하지 않고 2KB 매핑(`contextualGlossary.js`)만 사용해 좌측 인물 상태 패널 하단에 고정 1~2개 새 탭 링크를 제공한다.
3. **자동 인식 및 Gate 8 격리 검증:** `src/data/events/**/*.js`와 `src/data/chronicles/**/*.js`에 `export default [...]` 파일을 추가하면 Vite `import.meta.glob`과 `scripts/_loadNodeData.mjs`가 자동 수집하며, 빌드 후 `node scripts/qa.mjs --only-dist`(Gate 8)가 13개 엔진 모듈 번들 격리와 SSR 카드 수량을 자동 검증한다.

---

## 3. 파일별 역할 및 현재 수록 현황

### 3.1 프론트엔드 코어 · 테스트 · 자동화 스크립트
* **`src/layouts/BaseLayout.astro` & `src/pages/**` (9개 정적 라우트):**
  * Google Fonts(`Cinzel`, `Noto Serif KR`, `JetBrains Mono`) `<link rel="preconnect">` 병렬 로드 (`display=swap`), `본문으로 건너뛰기` 스킵 링크, 4대 상단 내비게이션(`생애 시뮬레이션`, `워해머 개념 사전`, `제국 코덱스`, `영혼의 전당`).
  * 각 페이지 셸마다 단일 라이브 영역(`#sr-live`, `aria-live="polite"`, `aria-atomic="true"`) 1개만 유지하며, Gate 1이 `src/styles/*.css` 4모듈 전체 ESM 로드 및 `global.css` 선행 순서를 검증한다.
* **`src/components/game/**` (React 19 아일랜드 11모듈 · `src/` 전체 `any` 0건):**
  * `GameApp.tsx`: `localStorage` 3중 저장(`imperium_vita_active_v1`, `imperium_vita_hall_v1`, `imperium_vita_prefs_v1` 기존 키 100% 하위 호환), **선택 후 자동 재개(`#chk-auto-resume`, `resumeSpeedRef` 직전 배속 복원, `>= 4배속` 2,500ms 낭독 유예)**, **선택 직후 `#recent-chronicle-heading` 동기 포커스 선이동 -> 80ms 지연 `#sr-live` 간결 낭독**(언마운트·새 사건·사망·`announce()` 시 타이머 자동 취소), 2단계 알림 모드(`"major"`/`"all"`, 수동 `#btn-step` 클릭 시 체크/모드 무관 항상 안내), 사망 시 활성 생애 삭제 선행 및 저장 실패 경고, 플레이 중 전체 기록(`"all"`) vs 부고 모달 전체 기록(`"highlights"`) 기본 필터 분기.
  * `RecentChronicleList.tsx` & `FullChronicleView.tsx`: `.log-context`로 `[사건명]` · `상황: <eventPremise>` · `선택: "<choiceSummary>"`(2,816선택지 0% 절단) 3단 완결 출력, 4종 필터(`핵심 전기 (하이라이트)` / `전체 기록` / `중대 사건 · 전직` / `일상 · 부조리`) 및 복사/`.txt` 버튼 동적 연동, `lifeRatio` 장 기반 `<nav class="chron-toc" aria-label="생애 장 목차">` 점프 버튼(`prefers-reduced-motion` 존중 + `<h3>` 포커스 이동), 최하단 `<section id="chron-final-obituary">` 최종 부고·평결 섹션.
  * `DossierPanel.tsx`: 좌측 인물 상태 패널 · 3대 게이지 · 3대 도덕 성향 · `<dl>` 직계 `<dt>`/`<dd>` 8대 특성치(`현재 / 상한`) · 모성 특전/선천 재능/후천 각성 특이점/후천 특성 1줄 효과 목록(`#trait-perks-list`) · 이력 태그(`#tag-cloud` 내 `라벨: 이름` 고유 인명 인연 인라인 표기, 추가 헤딩 0건) + 하단 고정 단일 구역(`#dossier-glossary`) 개념 사전 링크 1~2개.
  * `TimeControlPanel.tsx` · `YearProgressBar.tsx` · `FocusGrid.tsx`: 1배속~16배속 5단계 배속, `#chk-auto-resume`·`#chk-sr-announce`·`#sel-sr-announce-mode` 컨트롤(`#chk-fast-childhood` 중복 UI 제거), `performance.now()` 50ms 고정밀 진행 바(`aria-hidden="true"`, 2.5초 낭독 유예 시 `"결과 확인 유예 중"` 표시), `.focus-title`/`.focus-desc` 블록 분리 + SR 구분자.
  * `AutonomousPanel.tsx`: React 안정 키 기반 DOM 보존 + 포커스 안전 복원, `ContextualOptions` 타입 계약 연동, 14~18세 귀족 하위 직군 필터, 비치명적 입단 심사, 21개 세력 트리 그룹화, 성간 이동 자격·승인율 표기.
  * `ActiveEventPanel.tsx` & `ObituaryModal.tsx`: `#active-event-heading` 포커스 이동, `computeCheckPreview` SSOT 성공률/특성 예고, 네임드 스포트라이트 `<details>` 초회 전개/재조우 접힘, 부고 모달 `3줄 핵심 전환점 요약`(`<ul aria-label>`)·후천 특성·고유 인명 인연 목록(`라벨(이름)`)·`#btn-obit-copy`(`부고·핵심 전기 복사`)·챕터명 2중 낭독 차단·`inert`/트랩/`#recent-chronicle-heading` 복원.
* **`src/styles/` 4개 도메인 모듈 (`global.css` 493줄 · `9.1KB`, `game-panels.css` 1,013줄 · `19.6KB`, `game-modals.css` 528줄 · `10.1KB`, `astro-pages.css` 406줄 · `7.2KB`):**
  * 황동·검정·진홍·코지테이터 녹색의 제국 데이터슬레이트 테마, `.sr-only`, 고대비 금색 `:focus-visible` 링(폼 컨트롤 `:focus:not(:focus-visible)` 복원), 3대 성향 막대, `.log-context`/`.log-premise`/`.chron-toc`/`.obit-turning-points`/`.hall-epitaph`/`.hall-highlight-list` 스타일, `prefers-reduced-motion` 대응. `BaseLayout.astro`에서 순서대로 ESM 로드(`@import` 0건, 전 파일 `<= 19.6KB / 1,013줄`).
* **`src/engine/**` (13개 ESM 모듈 · 전 파일 `<= 68.2KB / <= 1,806줄`):**
  * **경량 공통 포매터(`formatters.js` 974줄 · `33.9KB`):** `SAVE_VERSION = 6`, `summarizeChoiceLabel`(96자 완결), `BOND_TAG_KEYS`(15종)·`formatBondTagLabel`, `PEACEFUL_DEATH_RE`/`NON_VIOLENT_DEATH_RE`/`isNonViolentDeathCause`, 공용 한국어 조사 헬퍼(`hasBatchim`·`josa`), 4대 직교 계층 축, `lastAlignKey` 동점 타이브레이커 포함 `getAlignmentInfo`, `minTagAge`·`minLifeRatio` 포함 `describeReq`, `resolveFactionEndingKey` SSOT.
  * **이중 스탯 상한 · 후천 특성 · 면역/감쇠 SSOT(`statCaps.js` 424줄 · `14.1KB`).**
  * **서사 기억 · 고유 인명 인연 · 반복 감쇠 · 몽타주 · 정체성 · 환경/사인 변주(`narrativeMemory.js` 957줄 · `35.2KB`):** 무순환 DAG 모듈 — `computeChronicleWeight`, `computeNamedEncounterMultiplier`, `isBondFollowUpEvent`, `extractEventPremise`, `buildQuietMontageText`(11아키타입×3변주), `state.bonds` 11+4 명명/승계/백필/`resolveBondText`/`resolveEventBonds`, `SUPERSEDE_TAG_RULES`, `CHAOS_REVOKED_IMPERIAL_TAGS`(55종), `applyAlignDeltaWithOpposition`, `applyChaosAlignmentShift`, `pickEnvHazardText`, `buildDynamicWoundsDeathCause`, `buildQuarterlyWoundsDeathCause`, `sortTagsByImportance`.
  * **조건·버킷·지문 변주(`reqEvaluator.js` 487줄 · `16.6KB`) + 생애 생성·장 구분·마이그레이션(`stateLifecycle.js` 530줄 · `23.5KB`) + 동적 작전(`centenarianOps.js` 1,050줄 · `45.0KB`, 21종) + 결과/연대기/몽타주(`outcomeChronicle.js` 868줄 · `36.2KB`) + 코어 엔진(`createEngine.js` 1,806줄 · `68.2KB`) + 5대 도메인 모듈(`careerRules.js` 976줄 · `42.6KB`, `careerActions.js` 708줄 · `34.0KB`, `crisisEndings.js` 520줄 · `32.4KB`, `obituary.js` 904줄 · `52.3KB`, `travel.js` 1,143줄 · `52.1KB`).**
  * **분기 진행 파이프라인 (`advanceQuarter`):** 5구간 동적 보폭(`0세` 첫 틱 / `1~5세` 연 1틱 / `6~13세` 반기 / `14~79세` 분기 / `80~149세` 연 1틱 / `150세+` 3~5년 에포크 + 중대 해 드라마 줌인) -> 새해 정산(14세 자동 편입, 19세 미선택 수습 배치, 수확 체감 성장, 하이브리드 회복·0.78 노화·`lastVitalCause` 추적, 연령/신체/영역별 환경 위험) -> 드레드노트 긴급 체크 -> 데몬/면역 오염 클램프 선처리 -> 사망/오염 임계/청년 치명상 1회 구제 및 위기(`age < 45`)/45세+ 황혼의 병상(10년 쿨다운) -> 1순위 `TIMELINE` 29종 -> 1.2순위 18세 성년 결단 -> 1.5순위 동적 승급·발탁(`yearlyStep` 보정) -> 2순위 `EVENTS` 870종 & 동적 작전 21종 -> 2.5순위 성간 이동/파견 -> 3순위 `applyChronicle` 1,085종(조용한 분기 압축 + 연말/사건 직전/다년 에포크 몽타주 요약 + `150세+` 100+ 마일스톤 우선, `MAX_LOGS = 2,400`).
* **`scripts/qa.mjs` (1,696줄 · `77.7KB`) · `scripts/qa/{distGate,personaGate,careerGate,regressionGate_s17_23,regressionGate_s24_27}.mjs` · `scripts/audit-health.mjs` (652줄 · `29.1KB`) · `scripts/coverage-report.mjs` (149줄 · `8.0KB`) · `tests/{_helpers,a11y-core,game-mechanics,bonds-and-crises,chronicle-hall,phase1a-overhaul}.test.tsx` (51개 테스트) & `.github/workflows/{qa,deploy}.yml`:**
  * `node scripts/qa.mjs`: 7대 게이트 + Gate 1(전 파일·스크립트·테스트 110KB/연대기·CSS 70KB 통일 + 전 CSS `@import` 차단 + `BaseLayout.astro` CSS 4모듈 로드/순서 단언) + Gate 2(13모듈 격리) + Gate 3/3B(5대 오표기·기호·어색 조사·변주·`{bond_*}` 문법 및 의미 태그 보장 스캔) + Gate 4(`SUPPORTED_REQ_KEYS` 화이트리스트 · `CHRONICLES` 9+6키 긍정 화이트리스트 · 데드 필드 · 동적 생성기 8종 + 동적 작전 21종 4-변형 린터 + Stage 17~29 회귀) + Gate 4G(개념 사전) + Gate 4P(22페르소나 × 2난이도 + 500조합 퍼저) + Gate 6(연대기 이중 중복률 · `age0InfTriggers > 0` · 런타임 `{bond_*}` 누수 0건 · `isNonViolentDeathCause`) + Gate 7A/7B/7D/7E(`2,466 req`, 120 승급 간선 0데드락, `TIMELINE` `filter` 누수 검증) + Gate 8(`dist/` 13모듈 격리).
  * `npm test`: `tests/a11y-core.test.tsx`(13개) + `tests/game-mechanics.test.tsx`(15개) + `tests/bonds-and-crises.test.tsx`(6개) + `tests/chronicle-hall.test.tsx`(10개) + `tests/phase1a-overhaul.test.tsx`(7개) = **총 51개 테스트** (stderr 경고 0건).

### 3.2 데이터 파일별 수록 내용
| 파일 | 건수 | 수록 내용 요약 |
| --- | --- | --- |
| `src/data/glossary.js` | 8카테고리 · 48용어 | 인류제국의 기둥(7), 워프·사이커·카오스(7), 제국 군대·초인(8), 기계교·심문소·행정(6), 행성 분류·인류 사회(5), 주요 외계 종족(7), 제국 연대기·M41~M42(5), 게임 시스템(3) — 자체 작성 한국어 해설 · 코덱스 상호 링크 · Lexicanum 출처 완비. |
| `src/data/core/worlds.js` | 5성역 · 23행성 | **네임드 15** + **일반/특수 8** — **전 23개 행성 평생 특전(`capMods` + `perk`)** 엔진 실구현 100% 동기화. |
| `src/data/core/origins.js` | 신분 11 · 자질 12 | 11종 출신 신분 + **12종 선천 자질(`capMods` + `talent`):** 기본 8종 + 극희귀 4대 특이점(`alpha_plus_psyker`, `freak_physique`, `savant_genius`, `omega_pariah`). |
| `src/data/core/careers.js` (+ `careers/*.js`) | 5파일 · 92직군 (선택 91 · 21트리) | 배럴(`0.7KB`) + 4개 도메인 모듈(`civil_militarum.js` 37, `faith_shadow.js` 23, `transhuman_chaos.js` 19, `specialist_factions.js` 13) — 승급-상한 0데드락 · 고증 자격 가드 완비. |
| `src/data/core/chapters.js` | 9챕터 | `ultramarines`, `blood_angels`, `space_wolves`, `dark_angels`, `imperial_fists`, `salamanders`, `black_templars`(`allowPsyker: false`), `raven_guard`, `white_scars`. |
| `src/data/core/characters.js` | 28인물 | 28인 전원 단독 조우·`met_*` 선택지 생산·4대 후일담 사건·연대기 100% 완비. |
| `src/data/core/timeline.js` (+ `timeline/*.js`) | 4파일 · 29대사건 | 배럴(`0.5KB`) + 시대별 3분할(`m41_early.js` 11, `m41_late.js` 9, `m42_indomitus.js` 9). 전 항목 0~1인 대표 스포트라이트 원칙 + 영아기 `minAge: 6`·`infantLog`·자동 탈출 완비. |
| `src/data/core/tags.js` | 태그 230 · 행성태그 49 | 이력·신분·자질·직군·계급·직책·명예·인연(11+4 고유 인명 슬롯 연동)·성향·신규 세력·거시 전쟁·노년/변경·특이점/후천 특성 한글 라벨 사전(`TAG_LABELS` 230/230) 및 `WORLD_TAG_LABELS`. |
| `src/data/events/careers/*.js` | 22파일 · 307사건 | 직군 계열·1:1 승격 22파일 (`chaos_mortal.js` 7 + `chaos_transhuman.js` 13 2분할 및 Stage 27 `mid_ranks_s27.js` 16 포함). |
| `src/data/events/chapters/*.js` | 10파일 · 60사건 | 9대 챕터 1:1 승격(`6*9=54`) + 합동 공조 `chapters_core`(6). |
| `src/data/events/worlds/*.js` | 11파일 · 131사건 | 1:1 승격 4파일(`terra` 10, `cadia` 6, `krieg` 6, `armageddon` 6) + 권역/심층 7파일(`solar` 13, `ultima` 27, `frontier` 19, `generic` 14, `generic_deep` 12, `voidborn_deep` 10, Stage 27 `worlds_gap_s27` 8). |
| `src/data/events/themes/*.js` | 28파일 · 372사건 | 기존 24파일 + Stage 27 4파일 = 총 28파일 (Stage 29 `bonds_s21_6.js` 12 · `bonds_everyday_s27.js` 12 · `lifecycle_elder.js` 3 고유 인명 `{bond_*}` 리트로핏 완료). |
| `src/data/chronicles/*.js` | 32파일 · 1,085연대기 | 기존 25파일 + Stage 27 6파일(60건) + Stage 29 `bonds_youth_s29.js`(14건: 고유 인명 6 + 청년/크리그/전선 4 + 그림다크 4) = 총 **1,085종** (`bonds_s21_6.js`·`bonds_everyday_s27.js`·`lifecycle.js` 24건 고유 인명 리트로핏 완료). |


---

## 4. 핵심 게임 시스템 규격 및 엔진 스키마 레퍼런스

### 4.1 계급별 진입 · 이동 · 페이싱 · 특수 시술 · 원격 속보 규격
* **진행 페이싱 (5단계 배속 · 5구간 동적 시간 압축 · 조용한 분기 압축):** 기본 1배속 기준 `1년 = 60초` (`1년 = 3분기`, 분기당 20.0초), 최대 **16배속(`1년 = 3.75초`, 분기당 1.25초)**. `YearProgressBar.tsx`에서 `performance.now()` 50ms 단위로 정밀 보간하며, 선택 후 자동 재개(`#chk-auto-resume`, `>= 4배속` 2,500ms 낭독 유예 `"결과 확인 유예 중"`) 및 5구간 동적 보폭(`0세 첫 틱 + 1~5세 연 1틱` / `6~13세 반기 1틱` / `14~79세 분기` / `80~149세 연 1틱` / `150세+ 3~5년 에포크`, 역사·14/18/19세·승급·위기 해 자동 분기 줌인)을 적용한다. 성인기 2분기 연속 일상만 이어지거나 미출력 일상이 고갈되면 평온 분기를 압축해 연말/사건 직전/다년 에포크 1줄 `"세월의 기록"` 몽타주로 요약한다.
* **`lifeRatio` 생애 비율 · 장 구분 · 완결형 로그 (`LogEntry` v2):** `lifeRatio = age / effectiveLifeExpectancy`와 신체 분류(`bodyClass`)·리주버냇 시술(`lastRejuvenatAge`) 기반으로 장을 자동 구분한다(필멸자 `유아기`/`아동기`/`청년과 입문기`/`전성기와 전선`/`연장된 전성기 (리주버냇)`/`노년과 관록`/`한계와 소모기`/`황혼기` + 단조 히스테리시스; 초인·초장수 `age >= 100 && lifeExp >= 220` 세기 장 `제1세기 · 제2세기...`). 모든 분기 사건 로그는 `[상황(eventPremise) -> 선택(choiceSummary, 2,816선택지 0% 절단) -> 결과]` 3단 완결 구조로 기록한다.
* **영아기(0~5세) 차단 & 계급별 운명 궤도:** 0~5세에는 선택지 분기 사건(`EVENTS`)과 직접 선택형 `TIMELINE`을 원천 차단하고, 전역·행성 대격변은 `유아기 역사 목격` 패시브 로그와 자동 탈출(카디아 -> `voidborn`, 타니스 -> `generic_civilised`; 바알은 지하 대피소 생존)로 처리한다. 14세 자동 편입 시 크리그는 데스 코어(`astra_militarum`)로 배치되며, 상위 귀족(`!disowned_noble`)은 14~18세 수습 중 하위·사병 5직군이 숨겨지고 18세 2분기 `createComingOfAgeEvent`(가문 승계 · 행정/함대/낙하산 임관 `noble_commission` · 이단 도피 · 가문 의절 `disowned_noble`)로 진로를 결단한다. 아르비테스는 `schola` 또는 교조(`dogmatic >= 20`) / 의지(`WP >= 44`) 적성이 필요하다.
* **직군 진입 · 서약 · 입단 심사 (`entryMode`, `UNBOUND_CAREERS`, `CLOSED_VOW_TREES`):** `open` 직군은 비구속 민간·초년에서 첫 정규 서약 기관 지원 시 비치명적 d100 입단 심사(`40~88%`, 그림다크 `-12%`, 탈락 시 2년 재지원 대기, 취임 후 2년 최소 복무)가 적용된다. 정규 서약 기관 복무 중에는 같은 트리 승급·카오스·초인/동급 이상 사이커(항법사 제외, 비폐쇄 직계 연계/항법사->세네샬)만 수동 전환이 열리며, 타 기관 이동은 명성(`Inf >= 52`)·성향·적합성 기반 **타 기관 특별 초빙(스카우트)** 및 `event` 전용 동적 발탁·임명 사건으로 이뤄진다(소로리타스·기계교·항법사·기사 가문·사이커 종신 폐쇄 서약 격리 적용; 거절 시 8년, 시련 실패 2년 재지원 + Tier 6 16년 쿨다운).
* **강제 파견/이동 선언적 위계 (`transitTier`, `canAccessWorld`):** `forced`/`astartes_scout`는 수동 행성 선택이 잠기며(`forcedLock: true`) 상부 명령에 따른 강제 파견으로만 이동한다. `mid`/`astartes_brother`/`grey_knight`는 2개 작전 구역 택1+잔류 및 4년 이동 쿨다운, `autonomous`는 자율 원정 100% 즉시 출항 및 3년 쿨다운, 비의절 귀족은 `Inf < 45` 인접 성역 / `45+` 은하 전역(의절 귀족 `disowned_noble`은 가문 사설 선박·궁정 사절단 차단), 야만 행성 일반 시민은 이탈 불가다. `canAccessWorld`가 파괴 행성·아스타르테스 모성·테라·화성(화성 조약)·크리그/카타찬·기사 행성 출입 자격을 일괄 검증한다.
* **스탯 수확 체감 & 투명 d100 판정 (`applyDiminishedStatGain`, `computeCheckPreview`):** 임의 스탯 하락 없이 이중 상한(`getStatCap`) 대비 잔여 비율(`cur / cap`) 기반 수확 체감을 적용하며, 분기 사건 보상은 최소 `+1`(상한 도달 시 `0`)로 Tier 6 도달성을 보존한다. d100 판정은 `computeCheckPreview` 단일 정본으로 부상(`-8/-16`)·워프 오염(`-8/-15`, 카오스 트리/데몬 프린스/무혼 면제)·임페리움 니힐루스(`-5`)·고위 난제(`-5/-9`)·모성/자질/진시드 시련(+8)/후천 특성 보정과 70% 초과 완만 압축(`max 90%`)을 선택지 미리보기와 실제 굴림에 동일 적용한다.
* **기계교 의체 개조:** 기계교 소속은 16세+(무료, 8년 간격), 비기계교는 18세+·고위 계급(Tier 3+, 권위 42+) 또는 귀족(권위 55+) 또는 부상 재활 여건 필요. 크리그 일반 병사 및 야만 행성 하급민(Tier 3 미만), 데몬 프린스 제외(`crippled_limb`/`chronic_toxins` 치유 연동).
* **리주버냇 수명 연장:** 50세+·고위 계급(Tier 3+)/귀족·권위 50+, 아스타르테스/쿠스토데스/살아 있는 성인/데몬 프린스 불필요(`chronic_toxins` 치유 및 `lastRejuvenatAge` 장 복귀 연동).
* **성당 정화 고행:** 14세+·비야만 행성·비이단자·(오염 1+ 또는 `shell_shocked`/`warp_scarred` 보유)·재사용 3년(암흑 1+ 시 암흑 -3 · 교조 +1 병행, 정신 트라우마 치유 연동).
* **은하·성역 원격 속보:** 타 행성 체류 중에도 제국 전역(`galaxy`) 또는 같은 성역(`sector`)의 대형 역사 사건이 발생하면 아스트로패스 속보(`heardNews`)가 연대기에 수신됨(야만 행성 제외).

### 4.2 `checkReq(state, req)` 지원 조건 키 및 조건부 지문 변주
* **`checkReq` 지원 키:** `minAge`, `maxAge`, **`minLifeRatio`**, **`maxLifeRatio`**, `minYear`, `maxYear`, `gender` (`"male"`/`"female"`), `difficulty` (`"standard"`/`"grimdark"`), `stats` (`{ WS, BS, T, Ag, Int, WP, Fel, Inf }`), `minFaith`, `maxFaith`, `minCorruption`, `maxCorruption`, `minWounds`, `maxWounds`, `minAlign` (`{ humane, dogmatic, ruthless }`), `maxAlign`, `anyDominantAlign` (`["humane"|"dogmatic"|"ruthless"|"neutral"]`), **`anyOriginClasses`**, **`excludeOriginClasses`** (`"underclass"|"common"|"military_caste"|"schola"|"noble"|"high_noble"|"disowned"`), **`anyHabitats`**, **`excludeHabitats`** (`"void"|"surface"|"frontline"|"cloister"`), **`minSocialTier`**, **`maxSocialTier`**, **`anySocialTiers`** (`"underclass"|"common"|"elite"|"apex"`), **`anyRealms`**, **`excludeRealms`** (`"civilian"|"cloistered"|"military"|"void"|"mechanicus"|"heretic"`), **`anyBodyClasses`**, **`excludeBodyClasses`** (`"mortal"|"augmetic"|"transhuman"|"dreadnought"|"daemonic"`), **`excludeTrees`**, **`maxCareerTier`**, `allTags`, `anyTags`, `excludeTags`, **`minTagAge`** (`{ <tagId>: <경과년수> }`), `anyCareers`, `anyPastCareers`, `excludePastCareers`, `anyChapters`, `excludeChapters`, `anyWorlds`, `anyHomeWorlds`, `excludeWorlds`, `excludeHomeWorlds`, `anyWorldTags`, `excludeWorldTags`, `anySegmenta`, `anyFocus`, `greatRift` (`true`/`false`), `or` (재귀 배열).
* **조건부 지문 변주 (`resolveEventText`):** 사건 객체에 선택적으로 `leadVariants: [{ req, lead }]` 또는 `textVariants: [{ req, text }]`를 지정하면 `pendingEvent` 생성 시점에 캐릭터 상태에 최초로 일치하는 변주를 결합(`lead + " " + text` 또는 대체 `text`)해 확정한다.

### 4.3 `applyOutcome(state, outcome)` 지원 효과 키 및 선택지 극단 판정 분기
* **`outcome` 효과 키:** `text`, `stats`, `wounds`, `woundsBonus`, `faith`, `corruption`, `corruptionReset`, `align` (`{ humane, dogmatic, ruthless }`), `lifeBonusExtra` (또는 `extraLifeBonus`), `incrementRejuvenat`, `addTags` (`met_<charId>`는 `directMetCharacters`/`metCharacters`에 가상 분리 등록), `removeTags` (후천 특성 치유·극복·상실, 인연 상태 전이 및 의절 특권 회수), `moveWorld`, `warpYearShift` (생물학적 연령 유지한 워프 시간 도약), `forceCareer`, `acceptCareerOffer`, `declineCareerOffer`, `trialFailFor`, `chooseChapter`, `instantDeath` (사망 사유 문자열).
* **선택적 극단 판정 분기 (`choice.critSuccess` / `choice.critFail`):** `choice.check`가 있는 선택지에 선택적으로 `critSuccess` 또는 `critFail` 결과 객체를 지정하면 `resolvePendingChoice`가 d100 대성공(`roll <= 5` 및 성공) / 대실패(`roll >= 96` 및 실패) 시 전용 산문·보상·패널티를 적용한다. 미지정 시 기존과 동일하게 `check.success` / `check.fail`로 무손실 폴백한다.

---

## 5. 완료 로드맵 아카이브 인덱스 (Stage 1 ~ Stage 29 · v2.0 Phase 1A)

> 100% 완료·검증·`main` 병합까지 마감된 Stage 1 ~ Stage 29 및 v2.0 Phase 1A의 모든 상세 설계 명세, 단계별 완료 보고서 및 감사 체크리스트는 아래 아카이브 문서에 무손실 보관되어 있다.

### 5.1 아카이브 문서 목록
* **[`docs/archive/ROADMAP_STAGE01_18_6.md`](./docs/archive/ROADMAP_STAGE01_18_6.md):** Stage 1 ~ Stage 18.6 상세 로드맵 및 완료 보고서 (1~5차 서사·시스템 대확장, 91직군 풀 계급도, 3대 도덕 성향, Astro 7 + React 19 SSG 전환, 개념 사전 48종 · 정적 코덱스 · Gate 8 번들 격리).
* **[`docs/archive/ROADMAP_STAGE19_23_5.md`](./docs/archive/ROADMAP_STAGE19_23_5.md):** Stage 19 ~ Stage 23.5 상세 로드맵 및 완료 보고서 (신분/생활권/신체 3대 계층 · 서약 격리 · 110KB 모듈화 · M41 시대/극단 판정 · 이중 스탯 캡/특이점/후천 특성 · 인연 연작 · 표준 vs 그림다크 · 100세+ 동적 작전 · Stage 23.5 통합 안정화).
* **[`docs/archive/AUDIT_STAGE21_23.md`](./docs/archive/AUDIT_STAGE21_23.md):** Stage 21 ~ 23 최초 3인 읽기 전용 감사 전수 체크리스트(`[P0]` 11그룹 · `[P1]` 8그룹 · `[P2]` 3그룹) 및 Stage 23.5 전량 해소·최종 재감사 `PASS` 기록.
* **[`docs/archive/ROADMAP_STAGE24.md`](./docs/archive/ROADMAP_STAGE24.md):** Stage 24 (`24-A ~ 24-D`) 상세 설계 명세, 완료 보고서 및 3인 독립 읽기 전용 감사 Round 1~3 전량 해소·최종 `PASS` 기록.
* **[`docs/archive/ROADMAP_STAGE25.md`](./docs/archive/ROADMAP_STAGE25.md):** Stage 25 (트랙 A: `P0` 8건 · `P1` 17건 · 연계 `P2` 고증/문체 핫픽스) 완료 보고서, 3인 독립 읽기 전용 감사 Round 1~2 해소·최종 `PASS` 기록.
* **[`docs/archive/ROADMAP_STAGE26.md`](./docs/archive/ROADMAP_STAGE26.md):** Stage 26 (트랙 B: 인생 연대기 연계성 · 정서적 여운 구조 대수술 `B-1~B-5` + Stage 25 이관 4건) 완료 보고서, 400생애 KPI 전/후 실측 비교, 3인 독립 읽기 전용 감사 Round 1~3 전량 해소·최종 `PASS` 기록.
* **[`docs/archive/ROADMAP_STAGE27.md`](./docs/archive/ROADMAP_STAGE27.md):** Stage 27 (트랙 C: QA·테스트·엔진 분할 · 상시 게이트 승격 & 콘텐츠 공백 보강 `C-1~C-3`) 합의 결정, 구현 내역, 800생애 최악 시드 검증, 3인 독립 읽기 전용 감사 Round 1~3 전량 해소·최종 `PASS` 기록.
* **[`docs/archive/PLAN_STAGE25_27_OVERHAUL.md`](./docs/archive/PLAN_STAGE25_27_OVERHAUL.md):** Stage 25~27 3트랙 마스터 실행 계획서 원본(전 트랙 100% 완료 후 무손실 이관).
* **[`docs/archive/ROADMAP_STAGE28.md`](./docs/archive/ROADMAP_STAGE28.md) · [`docs/archive/PLAN_STAGE28_HARDENING.md`](./docs/archive/PLAN_STAGE28_HARDENING.md):** Stage 28 (기술·타입·CSS·QA·장수기 안정화 마감 `28-A ~ 28-D`) 합의 결정, 구현 내역, 6시드 1,200생애 검증, 3인 독립 읽기 전용 감사 만장일치 `PASS` 기록 및 원본 계획서.
* **[`docs/archive/ROADMAP_STAGE29.md`](./docs/archive/ROADMAP_STAGE29.md) · [`docs/archive/PLAN_STAGE29_BONDS_YOUTH.md`](./docs/archive/PLAN_STAGE29_BONDS_YOUTH.md):** Stage 29 (고유 인명 인연 `state.bonds`, 청년 치명상 임종 분기 `age < 45`, 인연·청년 연대기 팩 & 경량 기술 마감 `29-A ~ 29-D`) 합의 결정, 구현 내역, 1,500+300생애 심층 검증, 3인 독립 읽기 전용 감사 Round 1~2 해소·만장일치 `PASS` 기록 및 원본 계획서.
* **[`docs/archive/ROADMAP_V2_PHASE1A.md`](./docs/archive/ROADMAP_V2_PHASE1A.md):** v2.0 근본 아키텍처 개편 **Session 1 (`Phase 1A`)** 완료 보고서 — 7대 사용자 인터뷰 확정 사항, `endings.js`/`game-mechanics.test.tsx` 선제 분할, UX·스크린 리더 개편, 5구간 동적 시간 압축·`lifeRatio` 장 구분·`LogEntry` v2, 실전 플레이로그 검증 및 독립 3인 감사 Round 1~2 만장일치 `PASS` 기록.

### 5.2 단계별 누적 달성 요약표 (Stage 1 ~ Stage 29 · v2.0 Phase 1A)

| 단계 | 상태 | 핵심 달성 내역 | 상세 아카이브 |
| --- | :---: | --- | --- |
| **Stage 1 ~ 3** (1차 서사 보강) | `[완료]` | 미회수 이력 태그 연작·3대 오르도·카오스 4대 신·`anyFocus`·생애 주기 곡선·M41 초중반·네임드 단독 조우·맞춤 부고 구축 | [Stage 1~18.6](./docs/archive/ROADMAP_STAGE01_18_6.md) |
| **Stage 4 ~ 6** (2차 서사 보강) | `[완료]` | `met_*` 20인 후일담·명예 태그 17종·초년병기·가족/후계자 연작·M41~M42 역사 대사건·워프 항해 변주 확충 | [Stage 1~18.6](./docs/archive/ROADMAP_STAGE01_18_6.md) |
| **Stage 7 ~ 10** (3차 안정화·UX) | `[완료]` | P0 버그/고증 수정·스크린 리더 접근성·자동 저장·위기 24종·상설 QA 자동화·기록 내보내기·영혼의 전당 도감화 | [Stage 1~18.6](./docs/archive/ROADMAP_STAGE01_18_6.md) |
| **Stage 11** (4차 계층 분할) | `[완료]` | 데이터 도메인 계층형 분할(`core/`·`events/`·`chronicles/`)·태그 사전 분리·QA 자동화 확립 | [Stage 1~18.6](./docs/archive/ROADMAP_STAGE01_18_6.md) |
| **Stage 12 ~ 18** (5차 제국 대확장) | `[완료]` | 21개 세력 91종 풀 계급도(하이 로드 12석)·계급 대비(`anyPastCareers`)·15행성/9챕터 1:1 승격·3대 도덕 성향·28인 네임드·전수 검수(14.5)·접근성 안정화(16.2) | [Stage 1~18.6](./docs/archive/ROADMAP_STAGE01_18_6.md) |
| **Stage 18.5 ~ 18.6** (Astro SSG 전환) | `[완료]` | Astro 7 + React 19 아일랜드 전환·개념 사전 48종·정적 코덱스 5섹션·1~16배속·경량 포매터 분리·Gate 8 번들 격리 | [Stage 1~18.6](./docs/archive/ROADMAP_STAGE01_18_6.md) |
| **Stage 19** (`19-S1/S2 · A~D · M1/M2`) | `[완료]` | 3대 계층 축(`socialTier/lifeRealm/bodyClass`)·Gate 4P·서약 격리/입단 심사/성간 출입 자격·네임드 스포트라이트 1인 원칙/재조우 접힘·전 파일 110KB 상한 통일·Vitest/typecheck 정착 | [Stage 19~23.5](./docs/archive/ROADMAP_STAGE19_23_5.md) |
| **Stage 20** (`20-A ~ 20-C`) | `[완료]` | `reqEvaluator.js`/QA 게이트 분리·M41 연표 병목 해소·`critSuccess`/`critFail` 극단 판정 활성화·4대 공백(중노년/무명 8행성/Tier 2~4/초점 3막) +44사건/+44연대기 보강 | [Stage 19~23.5](./docs/archive/ROADMAP_STAGE19_23_5.md) |
| **Stage 21 ~ 21.6** | `[완료]` | 이중 스탯 캡(`statCaps.js`)·23모성 특전·12선천 재능(4대 특이점)·12후천 특성(`removeTags`)·연대기 리밸런싱·접근성 핫픽스(21.5)·도전 마일스톤 & 인연 연작(21.6) | [Stage 19~23.5](./docs/archive/ROADMAP_STAGE19_23_5.md) |
| **Stage 22** (`22-A ~ 22-C`) | `[완료]` | 「표준 vs 그림다크(1 / QUADRILLION 하드코어)」 모드 분리·공략형 불운/부조리 사건 28종 + 그림다크 전용 연대기 30종·이중 모드 검증 | [Stage 19~23.5](./docs/archive/ROADMAP_STAGE19_23_5.md) |
| **Stage 23** (`23-A ~ 23-D`) | `[완료]` | `scripts/qa/careerGate.mjs` 분리·3대 테마 파일 2분할·100세+ 초장수 동적 작전 풀 14종(`centenarianOps.js`)·기존 핵심 사건 후천 특성/극단 판정 15건 확장 | [Stage 19~23.5](./docs/archive/ROADMAP_STAGE19_23_5.md) |
| **Stage 23.5** (`23.5-A ~ 23.5-E`) | `[완료]` | Stage 21~23 3인 감사 `P0`(11)·`P1`(8+5)·`P2`(3) 전량 해소·4대 동적 생성기/양 난이도 퍼징·페르소나 QA 봉쇄·독립 3인 재감사 전원 `PASS` + 나무위키 `오크 놉/메가놉` 정정(`c2aa3bc`) | [Stage 19~23.5](./docs/archive/ROADMAP_STAGE19_23_5.md) · [Audit](./docs/archive/AUDIT_STAGE21_23.md) |
| **Stage 24** (`24-A ~ 24-D`) | `[완료]` | `stateLifecycle.js` 10모듈 분리·4대 직교 축(`originClass`/`habitat`)·보이드본 출생 일원화·`resolveEventText` 변주·0~5세 영아기 차단/목격·계급별 운명 궤도/18세 성년 결단/의절 특권 회수·장수기 16종·Gate 4P 22페르소나+500조합 퍼저·강화 Gate 7E·보이드본/출신 교차 팩(+20사건/+34연대기)·독립 3인 감사 전원 `PASS` | [Stage 24](./docs/archive/ROADMAP_STAGE24.md) |
| **Stage 25** (트랙 A · `L3`) | `[완료]` | `P0` 8건 + `P1` 17건 + 연계 `P2` 고증/문체 전량 해소(`ObituaryModal`/`FocusGrid`/코덱스·사전 링크·해시 포커스·`#sr-live` 중복 제거 및 구체 피드백, 공용 `josa`/`hasBatchim` 헬퍼, 드레드노트 `req`·카오스 노환사·대균열 전/후 공포의 눈·겔러 초인/면역 분기, 펜리스 상크투스/발할라 니힐루스, 쿠스토데스/챕터마스터/워마스터/하이로드/5대 통일 오표기, `disowned_noble`·Tier 4+ 컬티스트·`saveToHall` 순서 교정), Stage 25 QA 8단언 + Vitest 32/32 PASS + 독립 3인 감사 전원 `PASS` | [Stage 25](./docs/archive/ROADMAP_STAGE25.md) |
| **Stage 26** (트랙 B · `L4`) | `[완료]` | `B-1~B-5` 코어 + Stage 25 이관 4건 전량 달성(`SAVE_VERSION = 5`, `narrativeMemory.js` 11모듈 분리, 사건 문맥 100% 보존·전기 4종 필터/장 목차/하단 부고, 0세 전용·모순 패치 +41연대기, 서사 기억·반복 감쇠·네임드 체감·인연 부스트, 가상 `met_*` 버킷 합류, 인연 13종 상태 전이·`minTagAge`, `dyn_corruption_brink`/`dyn_twilight_bedside`, 4층 다층 부고·일반 제국 8직군/템페스투스/기계교/암흑가 확장 부고, 영혼의 전당 64태그/`highlights`/`lastAlignKey` 보존, 희소 `addLog` `maxSave` 62% 절감), 400생애 KPI 검증 + Vitest 37/37 PASS + 독립 3인 감사 전원 `PASS` | [Stage 26](./docs/archive/ROADMAP_STAGE26.md) |
| **Stage 27** (트랙 C · `L3`) | `[완료]` | `C-1~C-3` 100% 달성(`outcomeChronicle.js` 12모듈 분리, `regressionGate_s17_23`/`s24_27` 2분할 및 스크립트/테스트 용량 감시, Vitest 3분할 39/39 PASS, `types.ts` 계약 정합화, `SUPPORTED_REQ_KEYS`·데드 필드·Gate 7E `TIMELINE` `filter`·Gate 6 이중 중복률·`maxAdultQuietQ <= 18`·Hall 왕복·동적 작전 21종 2-변형 린터 승격, `centenarianOps.js` 21종 + 성인 피티 `quietAdultQuarters`, `chaos_ranks.js` 2분할, **+62사건 / +60연대기** + `leadVariants` 16건, `TAG_LABELS` 230 동결), 4시드 800생애 최악 스트레스(`maxAdultQuietQ <= 14`) + 독립 3인 감사 Round 1~3 전원 `PASS` | [Stage 27](./docs/archive/ROADMAP_STAGE27.md) · [Plan](./docs/archive/PLAN_STAGE25_27_OVERHAUL.md) |
| **Stage 28** (기술·QA 경화 · `L3`) | `[완료]` | `28-A ~ 28-D` 100% 달성(`centenarianOps.js` 101세+ 크리그 외부 고위/오그린/솔 성계/야만 궤도 사각지대 보정, Gate 1 전 CSS 70KB/1,400L·`@import` 감시, Gate 4 `CHRONICLES` 9+6키 긍정 화이트리스트, `audit-health.mjs` `maxCentenarianQuietQ <= 18`·실 DOM 근사 SR `<li> <= 400`·60-soul 누적 Hall 용량/백업 왕복 하드 게이트 승격, `types.ts` 계약 완결 및 게임 아일랜드/스토리지/기록서 `any` 0건, `global.css` 3도메인 분할·`:focus-visible` 복원, Vitest 41/41 PASS), 6시드 1,200생애 검증(`maxCentQ <= 14`) + 독립 3인 감사 전원 `PASS` | [Stage 28](./docs/archive/ROADMAP_STAGE28.md) · [Plan](./docs/archive/PLAN_STAGE28_HARDENING.md) |
| **Stage 29** (고유 인명·청년 임종·기술 마감 · `L4`) | `[완료]` | `29-A ~ 29-D` 100% 달성(`SAVE_VERSION 5 -> 6` · 11+4 `state.bonds` 크리그/아스타르테스/성씨 계승/전이 승계/인라인 UI·영혼의 전당 엄격 새니타이징, `dyn_youth_fatal_stand` 3변주·분기 치명상 1회 구제·10년 쿨다운·`PEACEFUL_DEATH_RE`/`isNonViolentDeathCause` SSOT, 기존 27사건+24연대기+15종 부고 리트로핏 + `bonds_youth_s29.js` **+14연대기** -> 1,085종, 동적 작전 4-변형 린터·자율행동 로그 계측·Gate 1 CSS 로드/순서 단언·Gate 3B 의미 태그 검증·**`src/` 전체 `any` 0건** · Vitest 44/44 PASS), 1,500+300생애 검증 + 독립 3인 감사 Round 1~2 만장일치 `PASS` | [Stage 29](./docs/archive/ROADMAP_STAGE29.md) · [Plan](./docs/archive/PLAN_STAGE29_BONDS_YOUTH.md) |
| **v2.0 Phase 1A** (Session 1 · `L4`) | `[완료]` | `endings.js` 2분할(`crisisEndings.js`+`obituary.js`, 13모듈 격리)·`game-mechanics.test.tsx` 도메인 분할, 선택 후 자동 재개(`#chk-auto-resume`, 4배속+ 2.5초 유예), 포커스 선이동+80ms 지연 `#sr-live` 낭독 & 2단계 알림(`"major"`/`"all"`), `lifeRatio` 장 구분·히스테리시스·`minLifeRatio`/`maxLifeRatio`, 5구간 동적 압축(`0세` 첫 틱+드라마 줌인+조용한 분기 몽타주), 완결형 `LogEntry` v2(`eventPremise` 전 4화면 · 2,816선택지 0% 절단 · SR 친화 `.txt`/필터 연동), Vitest **51/51 PASS** + 1,500+300생애 검증 + 독립 3인 감사 Round 2 만장일치 `PASS` | [v2.0 Phase 1A](./docs/archive/ROADMAP_V2_PHASE1A.md) |

### 5.3 최신 완료 기준선 스냅샷 (v2.0 Phase 1A 마감 기준)
* **누적 코퍼스:** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=91 (+child)`, `CHAPTERS=9`, `CHARACTERS=28 (100% 커버)`, `TIMELINE=29`, `EVENTS=870 (역사 포함 899)`, `CHRONICLES=1,085`, `GLOSSARY=48`, `TAG_LABELS=230`, `WORLD_TAG_LABELS=49`, `SAVE_VERSION = 6`, 엔진 **13모듈**(`maxEngine=68.2KB`, `createEngine.js=1,806줄 / 68.2KB`, `obituary.js=904줄 / 52.3KB`, `crisisEndings.js=520줄 / 32.4KB`), 코어 **15파일**(`maxCore=67.2KB`), 사건 **71파일**(`maxEv=79.4KB`), 연대기 **32파일**(`maxCh=50.5KB`), 스타일 **4파일**(`maxCss=19.6KB`, `@import` 0건), 스크립트 **9파일**(`maxQaTest=77.7KB`), 테스트 **7파일 / 5스위트**(`Vitest 51/51 PASS`, stderr 경고 0건), **`src/` 전체 `any` 0건**, 동적 작전 **21종**, 생애 1회성 위기 **3종**(`dyn_corruption_brink`, `dyn_youth_fatal_stand`, `dyn_twilight_bedside`).
* **최종 통합 검증 (`npm run verify`, `npm run qa:deep`, `npm run coverage`):** 전 항목 **0오류 · 0경고** (QA 6/7게이트, Gate 1 `BaseLayout.astro` CSS 4모듈 로드/순서 단언, Gate 2/8 **13모듈** 격리, Gate 3B `194 valid bond tokens, semantic tag-check OK`, `Gate 4P` 22페르소나 × 2난이도 + 500조합 퍼저 `collisions=0, fuzzLeaks=0, minChroniclePool=12 >= 8`, `audit-health.mjs` 200생애 0결함 · `bondLeaks=0` · `maxAdultQuietQ=13 <= 18` · `maxCentenarianQuietQ=14 <= 18` · `maxCentenarianQuietYears=19` · `maxLogChars=217 <= 260` · DOM 근사 `maxSrItemChars=428 <= 580`(`eventPremise` 포함) · 60-soul 누적 `hall60Max=562.1KB <= 1,024KB` · `backupOK=60/60` · `hallRoundTripOK=200/200` · `maxSave=640.5KB <= 2,048KB` · `nearLimit=0` · `apexProbesOK=8/8`, `qa:deep` 1,500 표준(`age0Inf=1500, youthStands=308, bondLeaks=0, maxRepeat=2, chronDup(perLife=1.3%, mortal=1.1%, raw=1.0%), T4+=511, T5+=372, T6=12, 1000q=1080.3ms`) + 300 그림다크(`medAge=40, violent=82%, grimdarkEvents=728, standardLeaks=0`) · `2,466 req` 도달성 · 120 승급 간선 0데드락 · `eventTitlePreserved=100.0%`, 2,816 선택지 0% 절단, Astro 9페이지 빌드 0경고 · `codexOverviewJS=0KB`).
* **독립 3인 읽기 전용 최종 감사:** Round 1 적발(`P1` 11건 + `P2` 7건) 전량 해소 후 Round 2 만장일치 `PASS` — `iv_lore_auditor` `PASS`(`P0=0, P1=0, P2=0`), `iv_prose_a11y_critic` `PASS`(`P0=0, P1=0, P2=0`), `iv_redteam_reviewer` `PASS`(`P0=0, P1=0`).

---

## 6. 활성 로드맵 (`v2.0` 근본 아키텍처 개편 · [`docs/PLAN_V2_OVERHAUL.md`](./docs/PLAN_V2_OVERHAUL.md)) 및 최근 완료 요약

> **운영 규약 (`AGENTS.md` 1장):** Stage 1~29 및 **v2.0 Session 1 (`Phase 1A`)**은 모두 **100% 완료**되어 `docs/archive/`로 무손실 이관되었다. 현재 활성 마스터 계획서는 **[`docs/PLAN_V2_OVERHAUL.md`](./docs/PLAN_V2_OVERHAUL.md)** (`5세션 중 1/5 완료 · 누적 20%`)이며, 차기 예정 단계는 **Session 2 (`Phase 1B`: 엔진 물리 법칙 교체 · `SAVE_VERSION 6 -> 7`)**다.

### 6.1 최근 완료 요약표 (Stage 27 ~ v2.0 Phase 1A)

| 단계 | 트랙명 | 상태 | 핵심 달성 내역 | 상세 문서 |
| --- | --- | :---: | --- | --- |
| **Stage 27** | **트랙 C: QA·테스트·엔진 분할 · 상시 게이트 승격 & 콘텐츠 공백 보강** (`L3`) | `[완료]` | `C-1~C-3` 전량 완료(`outcomeChronicle.js` 12모듈, `regressionGate_s17_23`/`s24_27` 2분할, Vitest 39/39 PASS, `centenarianOps` 21종 + 성인 피티, **+62사건/+60연대기** + `leadVariants` 16건), 800생애 검증 + 독립 3인 감사 `PASS` | [Stage 27](./docs/archive/ROADMAP_STAGE27.md) |
| **Stage 28** | **기술 · 타입 · CSS · QA · 장수기 안정화 마감** (`L3`) | `[완료]` | `28-A ~ 28-D` 전량 완료(101세+ 사각지대 보정, CSS 4도메인 분할 & `@import` 차단, `CHRONICLES` 긍정 화이트리스트, `maxCentenarianQuietQ <= 18`·60-soul Hall 게이트 승격, Vitest 41/41 PASS), 1,200생애 검증 + 독립 3인 감사 `PASS` | [Stage 28](./docs/archive/ROADMAP_STAGE28.md) |
| **Stage 29** | **고유 인명 인연(`state.bonds`), 청년 치명상 임종 분기(`age < 45`) & 경량 기술 마감** (`L4`) | `[완료]` | `29-A ~ 29-D` 100% 완료(`SAVE_VERSION 5 -> 6` · 11+4 `state.bonds`, `dyn_youth_fatal_stand` 3변주·분기 치명상 1회 구제, +14연대기 -> 1,085종, `src/` `any` 0건 · Vitest 44/44 PASS), 1,500+300생애 검증 + 독립 3인 감사 `PASS` | [Stage 29](./docs/archive/ROADMAP_STAGE29.md) |
| **v2.0 Phase 1A** | **Session 1: UX · 시간 압축 · `lifeRatio` · `LogEntry` v2 · 선제 분할** (`L4`) | `[완료]` | `endings.js` 2분할(13모듈)·`game-mechanics.test.tsx` 분할, 선택 후 자동 재개(4배속+ 2.5초 유예), 포커스 선이동+80ms 지연 `#sr-live` & 2단계 알림, `lifeRatio` 장·히스테리시스·`minLifeRatio`, 5구간 동적 압축(`0세` 첫 틱+줌인+몽타주), `eventPremise` 전 4화면·2,816선택지 0% 절단·SR 친화 `.txt`/필터 연동, Vitest **51/51 PASS** + 1,500+300생애 검증 + 독립 3인 감사 Round 2 만장일치 `PASS` | [v2.0 Phase 1A](./docs/archive/ROADMAP_V2_PHASE1A.md) |

### 6.2 차기 단계(`v2.0 Phase 1B+`) 사전 주의 리스크 및 보류 검토 후보 (`docs/archive/` 유실 차단 승격)

1. **[구조적 리스크 #1 — Phase 1B 착수 직전 최우선 선제 분할 필수] `src/engine/createEngine.js` & `scripts/qa.mjs` 경고선 근접:**
   * **`src/engine/createEngine.js` (`1,806줄 / 68.2KB`):** Gate 1 경고선 `1,950줄`까지 **144줄** 잔여(`endings.js`와 `tests/game-mechanics.test.tsx`는 Phase 1A에서 분할 완료). Phase 1B에서 `worldVisits`·`seenCharacterSpotlights`·네임드 예산·`[환경 위험]` 4년 쿨다운·마일스톤 각성을 추가하기 전에 `shouldZoomInQuarter`·`runAnnualSettlement`·`evaluateBeatTriggers`·`advanceQuarter`를 **`src/engine/timeStepper.js`로 선제 분할**하고 Gate 2/8 번들 격리 목록을 **13→14모듈**로 동시 갱신해야 한다. 분리 시 `150세+` `yearsElapsed === 2` 단일 연도 몽타주 라벨(`501.M41 ~ 501.M41` -> `501.M41`) 보정을 함께 반영한다.
   * **`scripts/qa.mjs` (`1,696줄 / 77.7KB`) & `scripts/qa/regressionGate_s24_27.mjs` (`61.8KB / 1,030줄`):** `qa.mjs`는 경고선까지 254줄 잔여이므로 Phase 1B 이후 신규 회귀 검증은 별도 `scripts/qa/*.mjs` 모듈로 배치하고, `regressionGate_s24_27.mjs`의 파일명·커버 범위(`Stage 24~29`) 불일치도 정리한다.
2. **[구조적 리스크 #2 — Phase 1B `SAVE_VERSION 6 -> 7` 선결] Hall 60명 실측 용량(`562.1KB / 1,024KB`) 예산 및 구 `metCharacters` 테스트 전환:**
   * `LogEntry` v2 `isHighlight` 확장과 `eventPremise`/비절단 `choiceSummary` 저장으로 동일 200생애 기준 `hall60Max`가 `321.0KB -> 562.1KB`(+75.1%)로 상승했다. 60명 전원 장수 생애 포화 시 1MB 근접 위험이 있으므로 Phase 1B(`SAVE_VERSION 6 -> 7`: `worldVisits`, `seenCharacterSpotlights`, `namedBudget`) 및 Phase 2(`actors{}`, `activeArcs[]`, `memoryHooks[]`) 진입 전 Hall 하이라이트/JSON 용량 정책을 확정하고, `tests/a11y-core.test.tsx:473-500` 및 `scripts/qa/regressionGate_s17_23.mjs`의 구 `metCharacters` 선등록 단언을 `directMetCharacters`·`seenCharacterSpotlights` 분리 모델에 맞춰 동시 교정한다.
3. **[Phase 1B 연계 P2 보강 3건]:**
   * `scripts/audit-health.mjs`: 현재 계측(`maxCentYrs=19`) 중인 `maxCentenarianQuietYears`에 하드 실패 상한(`<= 38년`) 승격.
   * `src/engine/narrativeMemory.js`: `14~18세` `career.id === "child"` + 조기 `heretic` 조합에서 카오스 몽타주 헤더가 `[제국의 유년기]`와 어긋나는 극희귀 케이스 — Phase 1B `schola_cadet` 도입과 병행해 `career.id === "child"` 제목 가드 적용.
   * **Gate 3B `{bond_*}` 비정형 텍스트 경로 확장(참고):** 향후 `choices[].*.instantDeath`, `textVariants`/`leadVariants`, `DATA.TIMELINE`에 `{bond_*}` 도입 시 Gate 3B 순회 경로 확장(~15줄).
4. **[후순위 UX 보류 후보 — Phase 4 또는 별도 정비]:**
   * `src/components/game/GameApp.tsx`의 미추적 `window.setTimeout(..., 0)` 포커스 타이머 5곳을 단일 ref로 통합해 언마운트 시 정리하고 `handleFastForward`의 사건 발생 알림·포커스 순서를 `handleChooseEvent` 규약과 일원화.




