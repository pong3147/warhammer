# 1 / QUADRILLION : IMPERIALIS VITA — 프로젝트 아키텍처 · 수록 현황 · 진행 보고서

> 본 문서는 프로젝트의 기획 의도, 디렉토리 구조, 파일별 콘텐츠 수록 현황, 게임 시스템·엔진 스키마 레퍼런스, **완료 로드맵 아카이브 인덱스 및 차기 검토 보류 후보**를 기록하는 현행 기준 문서다.
> 새 세션의 문서·코드 읽기 순서와 탐색 범위는 [`STRUCTURE.md`](./STRUCTURE.md), AI 에이전트가 준수해야 할 불변 규칙·스크린 리더 접근성·고증/표기 표준·QA/아카이브 규약은 [`AGENTS.md`](./AGENTS.md)를 정본으로 삼는다.
> 100% 완료된 과거 단계(Stage 1 ~ Stage 29, v2.0 Phase 1A · 1B · 2 · 3 · 4)의 상세 계획·보고서 및 감사 체크리스트는 [`docs/archive/`](./docs/archive/)에 무손실 보관한다.

---

## 1. 프로젝트 개요 및 기획 의도

* **작품명:** `1 / QUADRILLION : IMPERIALIS VITA` (인류제국 생존 시뮬레이터)
* **장르:** 무작위 출생·생애 연대기 텍스트 시뮬레이션 웹 게임 · 워해머 40k 개념 사전 · 정적 제국 코덱스 (Unofficial Fan Project)
* **기술 스택 및 배포:** **Astro 7 (SSG · Rust 컴파일러 · Vite 8/Rolldown) + React 19 (Islands Architecture) + 표준 ESM + Vitest 5** · GitHub Actions 자동 검증 후 Public GitHub Pages(`https://pong3147.github.io/warhammer/`, `base: "/warhammer"`) 정적 배포
* **핵심 영감 및 설계 철학:**
  1. **《80억 분의 1》의 감상 경험 + 워해머 40k TRPG 메커니즘:** 무작위로 인류제국 100만 행성 중 한 곳에 태어나 흘러가는 생애 기록을 감상하되, 일자 진행에 그치지 않고 *Dark Heresy* / *Imperium Maledictum* 기반 **8대 특성치(d100 판정)**와 연간 **삶의 초점(Focus)**·**직군 특화 초점 시너지** 관리로 숨겨진 분기·직군·역사 사건·6축 생애 마일스톤 후천 특성 각성을 해금한다. 기본 1배속 `1년 = 60초`(분기당 20.0초)부터 **16배속(`1년 = 3.75초`)**까지 5단계 배속과 **5구간 동적 시간 압축(유아·아동·성인·장수·초장수 에포크 + 중대 해 자동 줌인)**을 지원한다.
  2. **선택지 원툴 탈피 — 연대기 중심 몰입:** 선택지 분기 사건(942종 = 일반 분기 913종 + 역사 대사건 29종 · 마키 및 특이점/후천 특성/그림다크 다수 `critSuccess`/`critFail` 극단 판정 분기 + 조건부 지문 변주 `leadVariants`/`textVariants` 125건 + 초장수·고위/조기 승천 동적 작전 21종 + 생애 1회성 오염·청년 치명상·황혼 임종 위기 3종 + **4대 도약 사다리·복리 청산 40/70/95·불가역 영구 상흔 5종·장기 전역 파병 4막** + **고유 인명 인연 `state.bonds` 11+4 슬롯 / 영면 보관 `state.deceasedBonds`** 지원)뿐 아니라, 인류제국 특유의 인간 경시·관료제 부조리·행성 풍토·0세 신생아 전용·4대 직교 계층(`originClass`/`habitat`/`socialTier`/`bodyClass`)·5단계 계급 품격(`roleBand`)·23행성 능력(`world.capabilities`)·3대 도덕 성향(`자비·교조·암흑`, Tier 2+ 반대 성향 하드 차단)·28인 네임드·M41~M42 거시 전쟁 일상·단기 서사 기억/비반복 압축(`maxRepeats: 1`)·고유 인명 인연·청년 전선/그림다크 전용 기록을 담은 **패시브 연대기 로그(1,142종)**가 본인 출신·거주 공간·지위·신체 분류에 정확히 맞춰 흘러가며 읽는 재미를 제공한다.
  3. **워해머 입문자 배려 + 정적 지식 베이스 + 설정 고증 조화:** 8대 카테고리 **48종 워해머 40k 개념 사전(`/glossary/`)**과 **5대 정적 제국 코덱스(`/codex/**`)**를 빌드 타임 SSG로 분리 제공(2.6MB급 서사 번들 0KB 격리)하며, 21개 세력 **92종 풀 계급도(스콜라 프로제니움 생도 · 테라의 하이 로드 12석 완비)** 중 우측 `자율 선택` 패널에는 **지금 즉시 진입 가능한 일반·승급 직군(`entryMode: "open"`, 입단 심사·정규 서약 기관 소속 고정·귀족 하위 직군 필터 적용)**만 노출하고, 상위 계급·타 기관 특별 초빙(스카우트)·공훈 횡단(행성 총독/로그 트레이더/심문관)·최고위 추대(하이 로드 12석/성전 워마스터/챕터 마스터/살아 있는 성인/데몬 프린스)·공인 사이커 영혼 결속은 조건 달성 시 **동적 발탁·임명 이벤트와 장소 고정 시련 여정(`trialTransit`)**으로 자연스럽게 전개한다. 21개 세력별 **직군 고유 교리(`CAREER_DOCTRINES`)**가 판정·내성·권능을 투명하게 부여한다.
  4. **IP 안전 원칙 (비공식 팬 창작물):** Games Workshop의 공식 아트워크·로고·룰북 원문 복사 없이 자체 작성한 한국어 산문과 순수 CSS/SVG 기하학 그래픽으로만 구성하며, 모든 데이터·개념 사전에 Lexicanum·공식 코덱스·소설 출처 표기를 병기한다.

---

## 2. 전체 디렉토리 구조 및 모듈 · 번들 구성

```text
warhammer/
├── astro.config.mjs                  # Astro 7 SSG 설정 (site/base: "/warhammer", compressHTML: true, React 아일랜드, Vite chunkLimit 3200kB)
├── package.json                      # 의존성(Astro 7, React 19, Vitest 5, RTL, Node >=22.23.4) 및 verify/qa/audit/blind-log/typecheck/test/build 스크립트
├── tsconfig.json · vitest.config.ts  # TypeScript(vitest/globals + astro/client) · jsdom Vitest 테스트 설정
├── README.md                         # 사용자용 실행·GitHub Pages 배포·개요 안내서
├── STRUCTURE.md                      # 새 세션 에이전트 온보딩 지도 · 필독/제외 범위 · 레이어별 진입 경로
├── AGENTS.md                         # AI 에이전트 작업 방향 · 불변 규칙 · 고증/표기 표준 · QA/아카이브 게이트
├── PROJECT_GUIDE.md                  # (본 문서) 현행 아키텍처 · 파일별 수록 현황 · 스키마 · 아카이브 인덱스 · 보류 후보
├── docs/
│   ├── PLAN_V4_REBOOT.md             # (활성) v4.0 코덱스 보존형 전면 리부트 마스터 계획서 (Stage 0/1A [완료] · Stage 1B [실측 대기] · Stage 1B.5/2/3 [예정])
│   ├── PLAN_V3_REBOOT.md             # (전환) v3.0 리부트 마스터 계획서 (Phase 1/1.5/2 [완료] · Phase 2.5~3 v4.0 통합 이관)
│   └── archive/                      # 완료 단계 무손실 아카이브 (ROADMAP_STAGE01_18_6 ~ STAGE29 + ROADMAP_V2_PHASE1A/1B/2/3/4 + PLAN_V2_OVERHAUL + AUDIT_STAGE21_23 + 구 PLAN 3종)
├── .github/workflows/
│   ├── qa.yml                        # PR·수동 자동 검증 (qa.mjs [Gate 1~6 + Gate 9A~9I] + audit-health.mjs --lives=100 + typecheck + npm test + astro build + qa:dist)
│   └── deploy.yml                    # main 브랜치 자동 검증(Gate 9A~9I 포함) + GitHub Pages 정적 배포
├── scripts/
│   ├── _loadNodeData.mjs             # Node.js용 ESM 데이터·엔진 공통 로더 (fileURLToPath 크로스플랫폼 ROOT + 0건 로드 즉시 실패 가드)
│   ├── qa.mjs                        # 상설 자동 QA 검증 스위트 (7대 게이트 + Gate 9A~9I + v3 Phase 2 Gate 상시 통합 + --deep 1,500+300생애 감사)
│   ├── qa/                           # QA 게이트 분리 모듈 11종 (`distGate.mjs` Gate 8 · `personaGate.mjs` Gate 4P · `careerGate.mjs` Gate 7A/7B/7D/7E · `coherenceGate.mjs` Gate 9B/9C/9D/9F/9I · `coherenceSimGate.mjs` Gate 9A/9E/9G/9H [`일상 기록`, `l.chronicleId`, SSOT `ACQUIRED_TRAIT_EFFECTS`] · `regressionGate_s17_23.mjs` · `regressionGate_s24_27.mjs` · `regressionGate_v2_p1b.mjs` · `regressionGate_v2_p2.mjs` · `regressionGate_v3_p2.mjs` · `phase3Gate.mjs`)
│   ├── audit-health.mjs              # 200생애(standard 100 + grimdark 100) 결정론적 퍼징 · `maxAdultQuietQ <= 18` & `maxCentenarianQuietQ <= 18` · `maxCentenarianQuietYears <= 38` 하드 게이트 · 60-soul 누적 Hall 용량(`<= 1,024KB`)·백업/복원 무손실 왕복 · 저장 크기·용량 감시
│   ├── blind-playlog.mjs             # (Phase 4 신규 · 21.6KB/523L) 6종 아키타입 비치트 공개 API 완주 및 5대 불변량(모순·텔레포트·중복 루프·자해·절단) 자동 감사 (`npm run blind-log`, raw .txt는 --out scratch 전용)
│   └── coverage-report.mjs           # 직군·행성·챕터·연령대·성향·네임드·시대(`endYear` 반영) 7축 콘텐츠 밀도 매트릭스
├── tests/
│   ├── setup.ts · _helpers.ts        # Testing Library jest-dom 셋업 + 공용 테스트 헬퍼
│   ├── a11y-core.test.tsx            # 스크린 리더 접근성·포커스·1~16배속·개념 사전·5섹션 코덱스 링크 Vitest 스위트 (13개 테스트)
│   ├── game-mechanics.test.tsx       # 시뮬레이션 규칙·Stage 19~28 회귀·동적 작전 21종·성인 피티 Vitest 스위트 (15개 테스트)
│   ├── bonds-and-crises.test.tsx     # 고유 인명 인연(`state.bonds`)·청년 치명상 임종 분기·위기 3종 회귀 스위트 (6개 테스트)
│   ├── chronicle-hall.test.tsx       # 연대기 문맥·전기 완독·가상 met_* 버킷·임종/오염 가드·고유 인명 인연 UI/기록서·60-soul 누적 영혼의 전당/백업 왕복 회귀 스위트 (10개 테스트)
│   ├── phase1a-overhaul.test.tsx     # v2.0 Phase 1A 전용 회귀 스위트 (7개 테스트)
│   ├── phase1b-physics.test.tsx      # v2.0 Phase 1B 전용 회귀 스위트 (5개 테스트)
│   ├── phase2-director.test.tsx      # v2.0 Phase 2 전용 회귀 스위트 (5개 테스트)
│   ├── phase3-coherence.test.tsx     # v2.0 Phase 3 전용 회귀 스위트 (6개 테스트)
│   ├── phase4-coherence.test.tsx     # v2.0 Phase 4 전용 회귀(`GameApp.tsx` `focusTimerRef` 잠금 · Phase 3 P2 8건 · 블라인드/감사 P0·P1 18건 회귀 잠금) 스위트 (8개 테스트)
│   ├── v21-polish.test.tsx           # v2.1 정비 단계 전용 회귀(`SAVE_VERSION >= 10`/`deceasedBonds`/`schola_cadet` 3사건/D4/150세+ 플러시/성역 폴백/`centenarianOps` LRU) 스위트 (8개 테스트)
│   ├── v3-phase1.test.tsx            # v3.0 Reboot Phase 1·1.5 전용 회귀(`describeUnmetReq` · `YearProgressBar` · DOM 선행/`stance-grid` · `eventAdapter` · 5대 현실성 가드 · 자동 승급 · `cohortLegacy`/이중 부고/5줄 성적표) 스위트 (8개 테스트)
│   ├── v3-phase2.test.tsx            # v3.0 Reboot Phase 2 전용 회귀(`SAVE_VERSION 11` · 복리 청산 40/70/95 비치명 탈출로 · 4대 도약 사다리 · 영구 상흔 5종 · 블랭크/침묵의 자매 면역 · 장기 전역 파병 4막/전우 영면 이관/UI) 스위트 (7개 테스트)
│   └── v4-core.test.tsx              # v4.0 Stage 1A~1B 격리 코어·45국면·10역사·6시련·치명 위기·은하 원장·접근성·100생애 퍼징 회귀 스위트 (17개 테스트)
└── src/
    ├── layouts/
    │   └── BaseLayout.astro          # 공통 HTML 셸 · 병렬 웹폰트 · CSS 4모듈 순서 ESM 로드(`@import` 0건 · Gate 1 순서/누락 단언) · 스킵 링크 · 상단 내비게이션(5대 메뉴 `/v4/` 포함) · 푸터
    ├── pages/                        # 10개 정적 SSG 라우트 (정적 도감·사전 및 `/v4/`는 v3 narrative.js 0KB 격리)
    │   ├── index.astro               # 생애 시뮬레이션 메인 (GameApp client:load)
    │   ├── v4/index.astro            # v4.0 격리 프로토타입 프리뷰 라우트 (V4App client:load)
    │   ├── glossary/index.astro      # 워해머 40k 개념 사전 48종 정적 페이지 (GlossaryExplorer client:load)
    │   ├── hall/index.astro          # 영혼의 전당 · 92종 누적 도감 · 24건 컴팩트 핵심 전기(`eventPremise` 포함)/인연 보존 · JSON 백업 (HallOfSoulsApp client:load)
    │   └── codex/
    │       ├── index.astro           # 제국 코덱스 개요 (0KB JS 순수 정적 HTML)
    │       ├── worlds.astro          # 23개 행성 · 5대 성역 도감 (`client:load`)
    │       ├── careers.astro         # 21개 세력 92종 계급도 도감 (`client:load`)
    │       ├── chapters.astro        # 9대 아스타르테스 챕터 도감 (`client:load`)
    │       ├── timeline.astro        # M41~M42 29대 역사 연표 도감 (`client:load`)
    │       └── characters.astro      # 28인 네임드 인물 도감 (`client:load`)
    ├── components/
    │   ├── game/                     # 생애 시뮬레이션 React 아일랜드 11모듈 + `types.ts` 완전 타이핑(`src/` 전체 `any` 0건)
    │   ├── glossary/GlossaryExplorer.tsx  # 개념 사전 카테고리·키워드 필터 + 디바운스 #sr-live + 초기/변경 해시 헤딩 포커스 + 고유 외부 링크 라벨
    │   ├── codex/                    # CodexSubnav.astro + CodexExplorer.tsx (5대 도감 필터·아코디언·초기 해시 포커스 안전 가드·고유 외부 링크 라벨 · `any` 0건)
    │   └── hall/HallOfSoulsApp.tsx   # 영혼의 전당 · 92종 직군 수집 현황 · 추모 비문·고유 인명 인연·핵심 연대기(`[상황/선택/결과]`)·고유 SR 요약 복사 · 2단계 초기화 · JSON 백업/복원 (`any` 0건)
    ├── lib/
    │   ├── codexMeta.ts              # 21개 세력 TREE_ORDER · groupCareersByTree · CODEX_COUNTS 단일 정본 (`any` 0건)
    │   ├── contextualGlossary.js     # 좌측 인물 상태 패널용 경량 상황별 개념 사전 매핑 (31종 · 21세력 완비)
    │   ├── links.ts                  # GitHub Pages base("/warhammer") 안전 경로 헬퍼
    │   ├── storage.ts                # localStorage 3키 하위 호환 저장/복원(`any` 0건 · `import type` 전용) · `autoResumeAfterEvent`/`srAnnounceMode` 영속화 · 64태그 중요도 보존 · 24건 우선순위 가중 컴팩트 `highlights`(`text<=280`, `eventPremise<=120`, `choiceSummary<=96`) · `HallEntry.bonds`(최대 15키 엄격 새니타이징) · `lastAlignKey` · `officialRecord` 보존 · 공용 3단계 `QuotaExceededError` 폴백 · JSON 백업/복원
    │   └── chronicleText.ts          # SR 친화 순수 텍스트 생애 기록서 생성(`any` 0건 · 장식선 0건 · `[상황/선택/결과/변화]` 줄바꿈 · 필터 동적 연동)·복사·.txt 다운로드
    ├── styles/                       # 도메인 분할 CSS 4모듈 (전 파일 <= 21.8KB / <= 1,130줄 · `@import` 0건 · Gate 1/`[Size Watch]` 상시 감시)
    │   ├── global.css                # 토큰 · 리셋 · `.sr-only` · 고대비 금색 `:focus-visible` 링 · 헤더 · 뷰 전환 · 시작 화면 · 공용 버튼 (493줄 · 9.1KB)
    │   ├── game-panels.css           # 3단 그리드(`grid-template-areas: "dossier main auto"`) · 좌측 인물 상태 · 중앙 컨트롤/행동 방침/초점(인라인 평탄화)/사건 카드/네임드 스포트라이트/연대기 · 우측 자율 선택 · 전체 기록서
    │   ├── game-modals.css           # 코덱스/출처 · 사망 부고 모달(5줄 성적표 · 이중 부고) · 영혼의 전당 도감 · 계급 트리 · 장 목차/전환점 · 스크롤바 · 반응형 `@media`
    │   └── astro-pages.css           # 정적 페이지(개념 사전 · 코덱스 · 영혼의 전당 추모 비문/하이라이트 · 상단 내비) 전용 스타일 (406줄 · 7.2KB)
    ├── engine/                       # 시뮬레이션 엔진 ESM 22모듈 (전 파일 <= 70.2KB)
    │   ├── formatters.js             # 경량 공통 포매터 · `SAVE_VERSION = 11` · `RECKONING_AXES` · `LEAP_LADDER_META` · `CAMPAIGN_THEATER_LABELS` · `STANCES`(신중/균형/과감) · `describeUnmetReq` · `ROLE_BAND_*` · `URBAN_LEVEL_*` · `CLIMATE_LABELS` · `computeRoleBand` · `summarizeChoiceLabel`(96자 비절단) · `BOND_TAG_KEYS`(15종)·`formatBondTagLabel` · `PEACEFUL_DEATH_RE`/`isNonViolentDeathCause` · 한국어 조사 헬퍼(`hasBatchim`/`josa`) · 4대 직교 축 · `lastAlignKey` · `describeReq`(SSOT)
    │   ├── statCaps.js               # 종족·계급·전공·23모성·12재능·12후천특성 이중 스탯 상한(블랭크 `Fel <= 45`/오메가 파리아 `Fel <= 35` · `silver_tongue` 면역) · 불가역 **영구 상흔 5종(`PERMANENT_SCAR_EFFECTS`)** 분리 · 필멸자 소프트캡(`60/70` + 헤드룸) · 21세력 `CAREER_DOCTRINES` & `getCareerDoctrine` · 각성 특이점 · 오염/부상 감쇠 · 특성 면역 SSOT
    │   ├── narrativeMemory.js        # 서사 기억(Momentum)·반복 감쇠·네임드 예산/10년 쿨다운·인연 부스트·`state.bonds` 11+4 명명/승계/백필·`deceasedBonds` 영면 이관(전우 슬롯 포함)·21세력 `SUPERSEDE_TAG_RULES`·극단 `dogmatic <-> humane` 상호 길항·사인 생성·전당 태그 정렬 무순환 모듈
    │   ├── proseSynthesizer.js       # (Phase 2 신규 · 리프) 2문장 완전 분리 33+1 골격 뱅크 · `buildResonanceSentence` · `formatYearSpanLabel` & `quietStartYear` 기반 시네마틱 몽타주
    │   ├── reqEvaluator.js           # 11버킷 상호 배타 파티션 인덱싱(`buildPoolIndex`) + `WeakMap` 단형 프레디킷 컴파일러(`compileReq`) · 가상 `met_*` 태그/버킷 합류 · `sceneNeeds` · `minRoleBand`/`maxRoleBand` · `maxYearsOnWorld`/`firstVisitOnly` · `minTagAge`/`minLifeRatio`/`maxLifeRatio` 평가 · `makeReqContext` · `checkReq` · `resolveEventText`
    │   ├── stateLifecycle.js         # `ERA_PRESETS` · 이름 생성 · 기대 수명 · `computeLifeChapterLabel` · `createCharacter` · `migrateState`(`SAVE_VERSION 4 -> ... -> 11`, 프로토타입 오염 키 새니타이징 · v9->v10 `stance`/동기/직전 생애 백필 · v10->v11 `reckoning`/`ladder_*` 양방향 동기화/`activeCampaign`)
    │   ├── narrativeDirector.js      # (Phase 2 신규) 상태 기반 서사 디렉터 — 5대 대표 3막 아크(`FLAGSHIP_ARCS`), `scheduledEvents[]`, `actors{}`, `memoryHooks[]`, `worldLedger{}`, `030.M42+` 6대 은하 위기(`EPOCH_CRISES`)
    │   ├── centenarianOps.js         # 초장수(100세+) 및 조기 승천(`daemon_prince`)/고위 전용 동적 작전 풀 21종 (LRU 회전/중복 제거 · `pickOpText` 5종×3변주 도입)
    │   ├── storyletEngine.js         # (Phase 2 신규) `030.M42+` 은하 위기 Storylet 6종 + 전 연령·직군·행성 동적 Storylet 18종 + `centenarianOps.js` 위임 통합(`pickDynamicStorylet`)
    │   ├── factionDuties.js          # (Phase 2 신규) 21세력(+세부 4계열 = 25종) 능동 호출형 `faction_duty` 3지선다 드라마(4년 쿨다운)
    │   ├── eventAdapter.js           # (v3.0 Phase 1 신규) 비파괴 3등급 분류(`quarantine` / `major` / `auto`, `ev.alignBias` 도덕 딜레마 포함) · 제국 현실성 가드 5대 규칙 · 6/7/8분기 승부처 쿨다운 · `normalizeEventOutcome` 보상 정규화(상흔/파국/도약/복리 압박 비용 인식) · 방침·초점 기반 `resolveAutoChronicleEvent`
    │   ├── cohortLegacy.js           # (v3.0 Phase 1 신규 · 리프) 23행성·92직군 랜덤 동기 3인(`15·30·50세` 궤적) · 10년 주기(10~70세) 제국 동기 100만 명 생존율/상위 백분위 · 직전 생애 1회 교차 사건 · 이중 부고(`officialRecord`) · 5줄 성적표
    │   ├── reckoningLadder.js        # (v3.0 Phase 2 신규) 4축 복리 압박 `state.reckoning` · 4대 도약 사다리 양방향 진입(수락 시 10년 쿨다운) · `40/70/95` 3단계 청산(95+ 비치명 탈출로) · 불가침/블랭크/침묵의 자매 유혹·워프 이명 면역
    │   ├── campaignTheater.js        # (v3.0 Phase 2 신규) 다년 전역 정박(2~4년·6~12분기·4막 · 정사 5선+범용 2종 · 5역할) · 민간 이동/사적 전직 잠금 · 무명 전우 `bonds`/`actors`/`deceasedBonds` 즉시 이관 통합
    │   ├── outcomeChronicle.js       # `applyOutcome`(실패 긍정 스탯 상승 0 차단 · `nonLethal` · 영구 상흔 `removeTags` 불변 · 변모/전향 시 전역 종료 · `heretic` 거래 성향 전환) · `resolvePendingChoice`(`survivedCataclysm` 생존 집계) · `MILESTONE_TRAIT_RULES` 6축 마일스톤 각성 · `applyChronicle` · `LogEntry` v2
    │   ├── timeStepper.js            # 5구간 동적 시간 보폭 · `quietStartYear` 단일 원장 · 조기 게이팅(`wantMajor`/`wantAuto`) · `eventAdapter` 기반 `majorPool`/`autoPool` 라우팅 · 동일 조직 자동 승급 · `reckoning` 연간 복리·임계 청산 · 전역 4막 비트/`2.1순위` 동원 제안(전역 중 `deployOffer` 차단) · 10~70세 제국 동기/15·30·50세 동기 궤적 · 직전 생애 교차 사건
    │   ├── createEngine.js           # 코어 시뮬레이션 엔진 팩토리 (`createImperiumEngine` · 22모듈 조합 · 기본 `bionic` +2 헤드룸/이벤트 수확 체감 강화 + Tier 5+ 전공 최소 +1 · `comradeTrustDelta`/`comradeDied` delta 표기)
    │   ├── careerRules.js            # 직군 서약 격리(`CLOSED_VOW_TREES`에 `ecclesiarchy`·`commissariat` 추가) · `tryAutoVerticalPromotion` 동일 조직 수직 자동 승급 · T3+ 동급·하위 측면 스카우트 차단 · `trialTransit` · `ev_inquisitor_ordo` 체이닝 · Post-Join `applySupersedeTags`
    │   ├── careerActions.js          # 중대 결단 전용 (25종 `faction_duty` 능동 임무 위임 · 도약 사다리 수동 결단 · 리주버냇 · 기계교 의체 · 정화 고행 · 블랙 쉽 출두)
    │   ├── crisisEndings.js          # 명예 마감 · 생애 1회성 위기 3종(`dyn_corruption_brink`/`dyn_youth_fatal_stand`/`dyn_twilight_bedside`) · `buildStatusSummary`
    │   ├── obituary.js               # 4층 전기 에필로그(전역/청산 독립 기록) + v3.0 이중 부고(`officialRecord`) 및 5줄 성적표(`scorecardLines`) 결합(`evaluateLifeGrade`)
    │   └── travel.js                 # 성간 이동 · 행성 출입 자격 매트릭스 · `schola_cadet`/야만 `pdf_trooper`/전역 파병 중 민간 이동 잠금 · 파견/순례/워프 이상
    ├── v4/                           # v4.0 격리 프로토타입 (15모듈 · `any` 0건 · v3 번들 0KB 격리 · Gate 1/3/8 편입)
    │   ├── types.ts                  # v4 4축+오염 점화, 3역량, 서사 양상, 결속, 멀티액트 국면, 위기·원장 타입 정본
    │   ├── data/{archetypes,worldsAndEras,chaptersStage1A}.ts  # 14원형 메타(대표 5원형 활성), 23행성·5시대·10역사, 초기 15국면·6시련
    │   ├── data/chapters/{index,childhoodAndMenial,militarumAndSchola,inquisitionAndAstartes}.ts  # Stage 1B 45국면 통합 배럴 및 분할 3모듈
    │   ├── engine/{koreanJosa,v4Engine}.ts                     # 동적 조사 헬퍼, 1년 1문단 엔진, 치명 위기·은하 원장·초장수 배율·6시련·이중 부고
    │   ├── lib/v4Storage.ts          # v4 전용 localStorage 3키(`imperium_vita_v4_*`)·나의 제국 인구 통계
    │   ├── components/{V4App,V4StartScreen,V4ObituaryModal}.tsx  # 단일 전기 스트림 UI·모달 inert/Tab 포커스 트랩
    │   └── styles/v4-stream.css      # v4 전용 데이터슬레이트 스타일
    └── data/
        ├── index.js                  # 전체 데이터 조합 진입점 (CORE_DATA + NARRATIVE_DATA)
        ├── narrative.js              # import.meta.glob 기반 사건(73파일)·연대기(34파일) 비동기 청크 진입점
        ├── glossary.js               # 워해머 40k 주요 개념 사전 (8대 카테고리 · 48종 핵심 용어)
        ├── core/                     # 코어 메타데이터 ESM 15파일 (index.js + worlds[23행성 capabilities]/origins/chapters/characters/tags + careers.js 배럴 + careers/{civil_militarum,faith_shadow,transhuman_chaos,specialist_factions}.js[92선택+child] + timeline.js 배럴 + timeline/{m41_early,m41_late,m42_indomitus}.js)
        ├── events/                   # 분기 사건 913종 — 도메인(세력·챕터·권역·주제)별 73개 ESM 파일
        │   ├── careers/              # 직군 계열·1:1 승격 22파일 (`chaos_mortal.js`/`chaos_transhuman.js` 분할 + `mid_ranks_s27.js` 포함)
        │   ├── chapters/             # 9대 챕터 1:1 승격 9파일 + 합동 공조 1파일 = 10파일
        │   ├── worlds/               # 행성 1:1 승격 4파일 + 권역/심층 7파일 = 11파일 (`worlds_gap_s27.js` 포함)
        │   └── themes/               # 횡단 주제별 30파일 (v3.0 Phase 2 `reckoning_ladders_v3.js` 22건 · `campaigns_comrades_v3.js` 18건 포함)
        └── chronicles/               # 일상 연대기 1,142종 — 주제별 34개 ESM 파일 (v3.0 Phase 2 `v3_phase2_continuity.js` 22건 · `v3_phase2_grimdark.js` 13건 포함)
```

**모듈 로딩 및 번들 분리 구조:**
1. **정적 SSG 페이지 (`/codex/`, `/codex/*`, `/glossary/`, `/hall/`):** `src/data/core/index.js`, `src/engine/formatters.js`, `src/data/glossary.js`만 참조하며, 2MB급 사건·연대기 청크(`narrative.js`)와 시뮬레이션 엔진(18모듈, `formatters.js` 제외)을 초기 번들에서 완전 격리한다(`/codex/` 개요는 클라이언트 JS `0KB`, `/hall/` 백업 기능만 `createEngine.js` 클릭 시 지연 로드).
2. **생애 시뮬레이션 (`/`):** `CORE_DATA`로 시작 화면과 저장본 이어하기 배너를 즉시 렌더링하고, `src/data/narrative.js`를 백그라운드 비동기 청크(`import()`)로 지연 로드한다. 67KB 개념 사전 산문(`glossary.js`)은 로드하지 않고 2KB 매핑(`contextualGlossary.js`)만 사용해 좌측 인물 상태 패널 하단에 고정 1~2개 새 탭 링크를 제공한다.
3. **자동 인식 및 Gate 8 격리 검증:** `src/data/events/**/*.js`와 `src/data/chronicles/**/*.js`에 `export default [...]` 파일을 추가하면 Vite `import.meta.glob`과 `scripts/_loadNodeData.mjs`가 자동 수집하며, 빌드 후 `node scripts/qa.mjs --only-dist`(Gate 8)가 `src/engine/*.js`(`formatters.js` 제외)에서 자동 산출한 18개 엔진 모듈 번들 격리(대표 심볼 서명 검증 포함)와 SSR 카드 수량(`48/23/92/9/29/28`)을 자동 검증한다.

---

## 3. 파일별 역할 및 현재 수록 현황

### 3.1 프론트엔드 코어 · 테스트 · 자동화 스크립트
* **`src/layouts/BaseLayout.astro` & `src/pages/**` (10개 정적 라우트 — v3 9라우트 + v4 `/v4/` 격리 프리뷰):**
  * Google Fonts(`Cinzel`, `Noto Serif KR`, `JetBrains Mono`) `<link rel="preconnect">` 병렬 로드 (`display=swap`), `본문으로 건너뛰기` 스킵 링크, 4대 상단 내비게이션(`생애 시뮬레이션`, `워해머 개념 사전`, `제국 코덱스`, `영혼의 전당`).
  * 각 페이지 셸마다 단일 라이브 영역(`#sr-live`, `aria-live="polite"`, `aria-atomic="true"`) 1개만 유지하며, Gate 1이 `src/styles/*.css` 4모듈 전체 ESM 로드 및 `global.css` 선행 순서를 검증한다.
* **`src/components/game/**` (React 19 아일랜드 11모듈 · `src/` 전체 `any` 0건):**
  * `GameApp.tsx`: `localStorage` 3중 저장(`imperium_vita_active_v1`, `imperium_vita_hall_v1`, `imperium_vita_prefs_v1` 기존 키 100% 하위 호환), **선택 후 자동 재개(`#chk-auto-resume`, `resumeSpeedRef` 직전 배속 복원, `>= 4배속` 2,500ms 낭독 유예)**, 단일 `focusTimerRef` 포커스 선이동 + 80ms 지연 `#sr-live` 낭독(같은 틱 선택 결과 + `[특성 각성]` 단일 안내 병합 및 `handleFastForward` 사건 발생 시 직전 낭독 경합 차단 · 언마운트/새 사건/사망/`announce()` 시 타이머 자동 정리), 2단계 알림 모드(`"major"`/`"all"`), 사망 시 활성 생애 삭제 선행 및 저장 실패 경고, 전체 기록 vs 하이라이트 필터 분기.
  * `RecentChronicleList.tsx` & `FullChronicleView.tsx`: `.log-context`로 `[사건명]` · `상황: <eventPremise>` · `선택: "<choiceSummary>"`(2,830선택지 0% 절단) 3단 완결 출력, 4종 필터(`핵심 전기 (하이라이트)` / `전체 기록` / `중대 사건 · 전직` / `일상 · 부조리`) 및 복사/`.txt` 버튼 동적 연동, `lifeRatio` 장 기반 `<nav class="chron-toc" aria-label="생애 장 목차">` 점프 버튼(`prefers-reduced-motion` 존중 + `<h3>` 포커스 이동), 최하단 `<section id="chron-final-obituary">` 최종 부고·평결 섹션.
  * `DossierPanel.tsx`: 좌측 인물 상태 패널 · 3대 게이지 · 3대 도덕 성향 · `<dl>` 직계 `<dt>`/`<dd>` 8대 특성치(`현재 / 상한`) · `#trait-perks-list`(추가 `<h3>` 0건 · 모성/재능/특이점/후천 특성/교리 + 활성 서사 아크·활성 은하 위기·직전 기억 조건부 1줄 요약) · 이력 태그(`#tag-cloud` 내 `원거리(행성명)` 포함 인라인 인명 표기) · 기본 접힘 `<details id="dossier-memory-details">` 1개 + 하단 고정 단일 구역(`#dossier-glossary`) 개념 사전 링크 1~2개.
  * `TimeControlPanel.tsx` · `YearProgressBar.tsx` · `FocusGrid.tsx`: 1배속~16배속 5단계 배속, `#hdr-realm` 내 `activeEpoch.shortName` 표시, `#chk-auto-resume`·`#chk-sr-announce`·`#sel-sr-announce-mode`, `performance.now()` 50ms 고정밀 진행 바(`aria-hidden="true"`, 2.5초 낭독 유예 시 `"결과 확인 유예 중"` 표시), `.focus-title`/`.focus-desc` 블록 분리 + 직군 특화 초점 하이라이트.
  * `AutonomousPanel.tsx`: React 안정 키 기반 DOM 보존 + 포커스 안전 복원, 최상단 25종 `faction_duty` 4년 쿨다운 직군 임무 호출 버튼(쿨다운 대기 중 숨김), `schola_cadet` 전용 배너, 14~18세 귀족 하위 직군 필터, 비치명적 입단 심사, 21개 세력 트리 그룹화, 중대 결단(`리주버냇`·`의체`·`정화 고행`·`블랙 쉽 출두`·`명예 마감`), 성간 이동 자격·승인율 표기.
  * `ActiveEventPanel.tsx` & `ObituaryModal.tsx`: `#active-event-heading` 포커스 이동, `computeCheckPreview` SSOT 성공률/교리/기억/준비 태세 예고, 네임드 스포트라이트 `<details>` 초회 전개/재조우 접힘, 부고 모달 `3줄 핵심 전환점 요약`·후천 특성·고유 인명 인연·`#btn-obit-copy`·`inert`/트랩/`#recent-chronicle-heading` 복원.
* **`src/styles/` 4개 도메인 모듈 (`global.css` 493줄 · `9.1KB`, `game-panels.css` 1,066줄 · `21.0KB`, `game-modals.css` 528줄 · `10.1KB`, `astro-pages.css` 406줄 · `7.2KB`):**
  * 황동·검정·진홍·코지테이터 녹색의 제국 데이터슬레이트 테마, `.sr-only`, 고대비 금색 `:focus-visible` 링, `.choice-odds` 반응형 줄바꿈(`white-space: normal; word-break: keep-all;`), `.memory-details`/`.active-epoch-badge`/`prefers-reduced-motion` 대응. `BaseLayout.astro`에서 순서대로 ESM 로드(`@import` 0건, 전 파일 `<= 21.0KB / 1,066줄`).
* **`src/engine/**` (22개 ESM 모듈 · `SAVE_VERSION = 11` · 전 파일 `<= 70.2KB`):**
  * **경량 공통 포매터(`formatters.js`):** `SAVE_VERSION = 11`, `ROLE_BAND_*`·`URBAN_LEVEL_*`·`CLIMATE_LABELS`·`computeRoleBand`, `summarizeChoiceLabel`(96자 완결), `BOND_TAG_KEYS`(15종)·`formatBondTagLabel`(`원거리(행성명)`), `PEACEFUL_DEATH_RE`/`NON_VIOLENT_DEATH_RE`/`isNonViolentDeathCause`, 한국어 조사 헬퍼(`hasBatchim`·`josa`), 4대 직교 계층 축, `lastAlignKey` 동점 타이브레이커 포함 `getAlignmentInfo`, `sceneNeeds`·`minRoleBand`·`minTagAge`·`minLifeRatio` 포함 `describeReq`, `resolveFactionEndingKey` SSOT.
  * **이중 스탯 상한 · 직군 교리 · 후천 특성 · 면역/감쇠 SSOT(`statCaps.js` 674줄 · `22.7KB`):** 21세력 `CAREER_DOCTRINES` & `getCareerDoctrine`, `ACQUIRED_TRAIT_EFFECTS` SSOT(Gate 9H·Gate 9I·`coherenceGate.mjs`·`blind-playlog.mjs` 직접 파생).
  * **서사 기억 · 고유 인명 · 계급 사다리 · 환경/사인 변주(`narrativeMemory.js` 1,182줄 · `45.0KB`):** 무순환 DAG 모듈 — `computeChronicleWeight`, `NAMED_COOLDOWN_YEARS = 10`·`getNamedEncounterBudget`, `isBondFollowUpEvent`, `extractEventPremise`, `summarizeChoiceLabel`(기계적 수치 미리보기 괄호 제거 · 목적지 지명 괄호 보존), `buildQuietMontageText` 폴백, `state.bonds` 11+4 명명/승계/백필/`resolveBondText`/`resolveEventBonds`/`cleanupRemovedBonds`(`state.deceasedBonds` 이관)/`sanitizeDeceasedBonds`, 21세력 `SUPERSEDE_TAG_RULES`, `CHAOS_REVOKED_IMPERIAL_TAGS`, `recordWorldVisit`, `isChronicleAlignBlocked`, `isChronicleLowRelevance`, 강화 성향 길항, `pickEnvHazardText`, `buildQuarterlyWoundsDeathCause`, `sortTagsByImportance`.
  * **절차적 합성 엔진 (`proseSynthesizer.js` 900줄 · `47.5KB`) & 상태 기반 서사 디렉터 (`narrativeDirector.js` 1,510줄 · `69.3KB`) & 동적 Storylet (`storyletEngine.js` 1,255줄 · `54.9KB` · `centenarianOps.js` 1,093줄 · `48.7KB` 포함) & 25종 직군 임무 (`factionDuties.js` 656줄 · `33.9KB`):**
    * `proseSynthesizer.js`: 2문장 완전 분리 33+1 골격(이중 `에서` 제거) + `isFallback` 우선순위 + `buildResonanceSentence`(`activeEpochOverride` 스냅샷 지원 · 계층별 3변주 · `countChronicleTexts` `"세월의 기록"` 집계 · `slice(0,2/3)` 쿨다운 회전 · 만료 인연 필터 · 동적 `josa()`) + `formatYearSpanLabel`/`quietStartYear` 기반 시네마틱 몽타주.
    * `narrativeDirector.js`: `state.activeArcs[]`(5대 3막 아크), `scheduledEvents[]`, `actors{}`(이주 원거리 전환 · 배우자 65년/후계자 85년 노환 작별 및 `removeTags` · 대면/원거리 재회 분기), `memoryHooks[]`(8카테고리 + `hasLeadVariant` 가드), `worldLedger{}`(12×3), `030.M42+` 6대 은하 위기 순환(`activeEpoch`).
    * `storyletEngine.js`: 은하 위기 Storylet 6종(`menial` 분기 포함) + 전 연령·직군·행성 동적 Storylet 18종 + `centenarianOps.js` 21종(LRU 회전/중복 제거 + `pickOpText` 5종×3변주 도입) 위임 통합(`pickDynamicStorylet`).
    * `factionDuties.js`: 21세력(+세부 4계열 = 25종) 능동 `faction_duty` 3지선다 드라마(4년 쿨다운 · 만렙 `preparedCheck +8%` · 5대 아크/기억 각인 · `"career_action"` 영구 폐지).
  * **조건·생애·결과·시간·도메인 9모듈 (`reqEvaluator.js` 574줄 · `20.4KB`, `stateLifecycle.js` 690줄 · `30.8KB`[`SAVE_VERSION 8 -> 9` · `deceasedBonds` · `recentCentenarianOps` 정화], `outcomeChronicle.js` 1,149줄 · `49.0KB`[`generateDailyFlavor` 회전 · `syncActorsWithBonds`], `timeStepper.js` 1,403줄 · `60.4KB`[`insertMontageBeforeNewLogs` · `parseLogEndYear` · `pruneLogsToMax` · `prevActiveEpoch` · `countTimelineNewNamed` 성역 폴백 · 150세+ 플러시 클램프], `createEngine.js` 1,171줄 · `38.3KB`, `careerRules.js` 1,114줄 · `49.3KB`, `careerActions.js` 358줄 · `17.3KB`, `crisisEndings.js` 540줄 · `33.7KB`, `obituary.js` 980줄 · `56.7KB`[`deceasedBonds` 추모 에필로그 · `stc_finder` 폴백화], `travel.js` 1,191줄 · `54.1KB`).**
  * **분기 진행 파이프라인 (`timeStepper.js` `advanceQuarter`):** 5구간 동적 보폭(`0세` 첫 틱 / `1~5세` 연 1틱 / `6~13세` 반기 / `14~79세` 분기 / `80~149세` 연 1틱 / `150세+` 3~5년 에포크 + 중대 해 드라마 줌인 + 최신순 `unshift` 몽타주 역전 방지) -> 새해 정산 -> 위기/임종 체크 -> 1순위 `TIMELINE` 29종 -> 1.1순위 예약 비트 -> 1.2순위 18세 성년 결단 -> 1.5순위 동적 승급·발탁 -> 2순위 `EVENTS` 913종 -> 2.1순위 인연 결말 비트 -> 2.2순위 동적 Storylet -> 2.5순위 성간 이동/파견 -> 3순위 `applyChronicle` 1,142종 -> 평온 분기 압축 시 `synthesizeContextualChronicle` 또는 `buildQuietMontageText`(`MAX_LOGS = 2,400`).
* **`scripts/qa.mjs` · `scripts/qa/` 11모듈 (`distGate`, `personaGate`, `careerGate`, `coherenceGate`, `coherenceSimGate`, `regressionGate_s17_23`, `regressionGate_s24_27`, `regressionGate_v2_p1b`, `regressionGate_v2_p2`, `regressionGate_v3_p2`, `phase3Gate`) · `scripts/audit-health.mjs` · `scripts/blind-playlog.mjs` · `scripts/coverage-report.mjs` · `tests/` (15파일 · 13스위트 · 115테스트) & `.github/workflows/{qa,deploy}.yml`:**
  * `node scripts/qa.mjs`: 7대 게이트 + **Gate 9A~9I** + **v3 Phase 2 Gate** + **Gate 1/3/8 v4 편입** 기본 상시 통합.
  * `npm test`: v3 12스위트(`98`테스트) + `v4-core.test.tsx`(`17`테스트) = **총 115개 테스트** (stderr 경고 0건).

### 3.2 데이터 파일별 수록 내용
| 파일 | 건수 | 수록 내용 요약 |
| --- | --- | --- |
| `src/data/glossary.js` | 8카테고리 · 48용어 | 인류제국의 기둥(7), 워프·사이커·카오스(7), 제국 군대·초인(8), 기계교·심문소·행정(6), 행성 분류·인류 사회(5), 주요 외계 종족(7), 제국 연대기·M41~M42(5), 게임 시스템(3) — 자체 작성 한국어 해설 · 코덱스 상호 링크 · Lexicanum 출처 완비. |
| `src/data/core/worlds.js` | 5성역 · 23행성 | **네임드 15** + **일반/특수 8** — **전 23개 행성 평생 특전(`capMods` + `perk`)** 및 선언적 **`capabilities`**(`urbanLevel`, `hasManufactorum`, `hasCivicMarkets`, `hasSpaceportTraffic`, `isWarzone`, `climate`) 100% 동기화. |
| `src/data/core/origins.js` | 신분 11 · 자질 12 | 11종 출신 신분 + **12종 선천 자질(`capMods` + `talent`):** 기본 8종 + 극희귀 4대 특이점(`alpha_plus_psyker`, `freak_physique`, `savant_genius`, `omega_pariah`). |
| `src/data/core/careers.js` (+ `careers/*.js`) | 5파일 · 93직군 (선택 92 · 21트리) | 배럴(`0.7KB`) + 4개 도메인 모듈(`civil_militarum.js` 38[`schola_cadet` 포함], `faith_shadow.js` 23, `transhuman_chaos.js` 19, `specialist_factions.js` 13) — `trialTransit` 공간 여정 · 승급-상한 0데드락 · 고증 자격 가드 완비. |
| `src/data/core/chapters.js` | 9챕터 | `ultramarines`, `blood_angels`, `space_wolves`, `dark_angels`, `imperial_fists`, `salamanders`, `black_templars`(`allowPsyker: false`), `raven_guard`, `white_scars`. |
| `src/data/core/characters.js` | 28인물 | 28인 전원 단독 조우·`met_*` 선택지 생산·4대 후일담 사건·연대기 100% 완비. |
| `src/data/core/timeline.js` (+ `timeline/*.js`) | 4파일 · 29대사건 | 배럴(`0.5KB`) + 시대별 3분할(`m41_early.js` 11, `m41_late.js` 9, `m42_indomitus.js` 9). 전 항목 0~1인 대표 스포트라이트 원칙 + 영아기 `minAge: 6`·`infantLog`·자동 탈출 완비. |
| `src/data/core/tags.js` | 태그 251 · 행성태그 49 | 이력·신분·자질·직군·계급·직책·명예·인연(11+4 고유 인명 슬롯 연동)·성향·신규 세력·거시 전쟁·노년/변경·특이점/후천 특성 + v3.0 Phase 2(`ladder_*` 4 · `scar_*` 5 · `campaign_*` 8 · `comrade_blood_oath` · `bond_oath_fulfilled`/`bond_fallen_comrade` · `reckoning_*` 2 등) 한글 라벨 사전(`TAG_LABELS` 251/251) 및 `WORLD_TAG_LABELS`. |
| `src/data/events/careers/*.js` | 22파일 · 307사건 | 직군 계열·1:1 승격 22파일 (`chaos_mortal.js` 7 + `chaos_transhuman.js` 13 2분할 및 Stage 27 `mid_ranks_s27.js` 16 포함). |
| `src/data/events/chapters/*.js` | 10파일 · 60사건 | 9대 챕터 1:1 승격(`6*9=54`) + 합동 공조 `chapters_core`(6). |
| `src/data/events/worlds/*.js` | 11파일 · 131사건 | 1:1 승격 4파일(`terra` 10, `cadia` 6, `krieg` 6, `armageddon` 6) + 권역/심층 7파일(`solar` 13, `ultima` 27, `frontier` 19, `generic` 14, `generic_deep` 12, `voidborn_deep` 10, Stage 27 `worlds_gap_s27` 8). |
| `src/data/events/themes/*.js` | 30파일 · 415사건 | 기존 28파일(375건) + v3.0 Phase 2 `reckoning_ladders_v3.js`(22건) + `campaigns_comrades_v3.js`(18건) = 총 **30파일 · 415건**. |
| `src/data/chronicles/*.js` | 34파일 · 1,142연대기 | 기존 32파일(1,107건) + v3.0 Phase 2 `v3_phase2_continuity.js`(22건) + `v3_phase2_grimdark.js`(13건) = 총 **34파일 · 1,142종**. |


---

## 4. 핵심 게임 시스템 규격 및 엔진 스키마 레퍼런스

### 4.1 계급별 진입 · 이동 · 페이싱 · 교리 · 특수 시술 · 원격 속보 규격
* **진행 페이싱 (5단계 배속 · 5구간 동적 시간 압축 · 조용한 분기 압축):** 기본 1배속 기준 `1년 = 60초` (`1년 = 3분기`, 분기당 20.0초), 최대 **16배속(`1년 = 3.75초`, 분기당 1.25초)**. `YearProgressBar.tsx`에서 `performance.now()` 50ms 단위로 정밀 보간하며, 선택 후 자동 재개(`#chk-auto-resume`, `>= 4배속` 2,500ms 낭독 유예 `"결과 확인 유예 중"`) 및 5구간 동적 보폭(`0세 첫 틱 + 1~5세 연 1틱` / `6~13세 반기 1틱` / `14~79세 분기` / `80~149세 연 1틱` / `150세+ 3~5년 에포크`, 역사·14/18/19세·승급·예약 비트·은하 위기 해 자동 분기 줌인)을 적용한다. 성인기 평온 분기 압축 시 `proseSynthesizer.js`가 2문장 완전 분리 연대기(`33+1` 골격 + 여운) 또는 `quietStartYear` 단일 원장 기반 1줄 `"세월의 기록"` 몽타주(150세 진입 직전 1년분 플러시 포함)를 생성한다.
* **`lifeRatio` 생애 비율 · 장 구분 · 완결형 로그 (`LogEntry` v2):** `lifeRatio = age / effectiveLifeExpectancy`와 신체 분류(`bodyClass`)·리주버냇 시술(`lastRejuvenatAge`) 기반으로 장을 자동 구분한다(필멸자 `유아기`/`아동기`/`청년과 입문기`/`전성기와 전선`/`연장된 전성기 (리주버냇)`/`노년과 관록`/`한계와 소모기`/`황혼기` + 단조 히스테리시스; 초인·초장수 `age >= 100 && lifeExp >= 220` 세기 장 `제1세기 · 제2세기...`). 모든 분기 사건 로그는 `[상황(eventPremise) -> 선택(choiceSummary, 2,830선택지 0% 절단) -> 결과]` 3단 완결 구조로 기록한다.
* **영아기(0~5세) 차단 & 계급별 운명 궤도:** 0~5세에는 선택지 분기 사건(`EVENTS`)과 직접 선택형 `TIMELINE`을 원천 차단하고, 전역·행성 대격변은 `유아기 역사 목격` 패시브 로그와 자동 탈출로 처리한다. 14세 자동 편입 시 스콜라 지명자는 `schola_cadet`(19세 졸업 분기), 크리그는 데스 코어(`astra_militarum`), 데스/야만 월드 비특수 출신은 `pdf_trooper` 토착 방위대로 배치되며, 상위 귀족(`!disowned_noble`)은 14~18세 수습 중 하위·사병 5직군이 숨겨지고 18세 2분기 `createComingOfAgeEvent`로 진로를 결단한다. 아르비테스는 `schola` 또는 교조(`dogmatic >= 20`) / 의지(`WP >= 44`) 적성이 필요하다.
* **직군 진입 · 서약 · 시련 여정(`trialTransit`) · 승급 연한 · 오르도 체이닝:** `open` 직군은 비구속 민간·초년에서 첫 정규 서약 기관 지원 시 비치명적 d100 입단 심사(`40~88%`, 그림다크 `-12%`, 탈락 시 2년 재지원 대기)가 적용되며(`attemptCareerChange` 시련 판정 시 `preparedCheck`/`memoryHook` 즉시 소모 보장), Tier별 최소 재직연한(`getMinCareerYears`: 2~5년 · 초인/스카우트/카오스/스콜라·아동 예외)과 `Math.max(lastCareerOfferYear, lastCareerChangeYear)` 쿨다운이 적용된다. `sanctioned_psyker`는 수동 클릭 대신 미인가 사이커 검은 함선 연행 사건 및 우측 `블랙 쉽 자진 출두`(`black_ship_surrender`)를 거쳐 테라에서 영혼 결속을 치르며, 타이탄·테라·화성·챕터 모성 고정 시련은 목적지 이동 기록(`worldVisits`) 및 실패 생존 시 출발지(`prevWorldId`) 복귀를 보장한다. `inquisitor` 취임 직후 기존 `ev_inquisitor_ordo`가 즉시 체이닝되며, 승급 시 21세력 `SUPERSEDE_TAG_RULES`가 `onJoin` 직후(post-join) 실행된다.
* **21세력 직군 교리(`CAREER_DOCTRINES`) · 25종 능동 직군 임무(`faction_duty`) · 특화 초점 시너지 · 6축 마일스톤 각성:** 4년 스탯 자판기 `"career_action"`(영구 거부 유지) 대신 21세력(+세부 4계열 = 25종) 능동 호출형 `faction_duty` 3지선다 미니 드라마(`4`년 쿨다운 · 대기 중 숨김 · 스탯 만렙 시 `preparedCheck +8%`/`Inf +1` 대체 효용 · 5대 3막 아크 개시/기억 각인)를 제공한다. 21개 세력별 `CAREER_DOCTRINES`는 `DossierPanel`과 `computeCheckPreview`의 `교리(...)` 항목에 투명 표기되며, 중앙 `FocusGrid` 직군 특화 초점 선택 시 전공 성장 및 직군 사건 3.5배 우대를 부여한다. `state.milestoneCounters` 6축 임계치 도달 시 `[특성 각성]` 하이라이트와 함께 긍정 후천 특성을 각성한다.
* **상태 기반 서사 디렉터 · 동적 Storylet · `030.M42+` 은하 위기:** `narrativeDirector.js`가 5대 대표 3막 아크(`activeArcs`/`scheduledEvents`), 공간·수명 연동 인연(`actors` 원거리 전환·결말 드라마), 기억 고리(`memoryHooks` 최대 8개 · d100 보정 + `hasLeadVariant` 중복 차단 앞리드), 행성 업적 원장(`worldLedger` 최대 12×3), `030.M42+` 6대 은하 위기 순환(`activeEpoch`)을 관리하고, `storyletEngine.js`가 은하 위기 Storylet 6종 + 일반 Storylet 18종 + `centenarianOps.js` 21종을 통합 구동한다.
* **네임드 진실성 단일화 · 성향 하드 락 · 강제 파견 위계:** `metCharacters`=`directMetCharacters` 단일화(실제 `met_*` 획득 시에만 등록) + UI 접힘용 `seenCharacterSpotlights` 분리 + 랜덤 네임드 사건 예산(필멸 3명·초인/Tier 5+ 4명) 및 10년 쿨다운을 적용한다. 성향 Tier 2+(35점+)에서는 반대 `alignBias` 패시브 연대기를 0% 하드 차단한다. `schola_cadet` 및 야만 행성 `pdf_trooper`는 성간 강제 파견이 차단된다.
* **스탯 수확 체감 · 투명 d100 판정 · 4년 환경 위험 쿨다운:** 이중 상한(`getStatCap`) 대비 잔여 비율 기반 수확 체감(비전공 패시브 체감 강화)과 `computeCheckPreview` 단일 정본(`5%~90%` 상한, `교리`/`기억`/`준비 태세` 포함)을 유지한다. `[환경 위험]`은 최소 4년 쿨다운 + `T`/`Ag` 회피 경감 + 당해 분기 일반 연대기 중복 억제가 적용된다.
* **중대 결단 (우측 특수 행동):** 25종 직군 임무(`faction_duty`), 기계교 의체 개조(기계교 16세+ 무료 8년 간격 / 비기계교 18세+ 고위·귀족·부상 재활), 리주버냇 수명 연장(50세+ 고위/귀족·권위 50+, `lastRejuvenatAge` 장 복귀), 성당 정화 고행(14세+·비야만·비이단·오염/트라우마 보유, 3년 간격), 블랙 쉽 자진 출두(미인가 사이커 전용, 테라/타 행성 분기), 초장수 명예 마감(100세+·직군별 고증 엔딩).
* **은하·성역 원격 속보:** 타 행성 체류 중에도 제국 전역(`galaxy`) 또는 같은 성역(`sector`)의 대형 역사 사건이 발생하면 아스트로패스 속보(`heardNews`)가 연대기에 수신됨(야만 행성 제외).

### 4.2 `checkReq(state, req)` 지원 조건 키 및 조건부 지문 변주
* **`checkReq` 지원 키:** `minAge`, `maxAge`, `minLifeRatio`, `maxLifeRatio`, `minYear`, `maxYear`, `gender` (`"male"`/`"female"`), `difficulty` (`"standard"`/`"grimdark"`), `stats` (`{ WS, BS, T, Ag, Int, WP, Fel, Inf }`), `minFaith`, `maxFaith`, `minCorruption`, `maxCorruption`, `minWounds`, `maxWounds`, `minAlign` (`{ humane, dogmatic, ruthless }`), `maxAlign`, `anyDominantAlign` (`["humane"|"dogmatic"|"ruthless"|"neutral"]`), `anyOriginClasses`, `excludeOriginClasses` (`"underclass"|"common"|"military_caste"|"schola"|"noble"|"high_noble"|"disowned"`), `anyHabitats`, `excludeHabitats` (`"void"|"surface"|"frontline"|"cloister"`), `minSocialTier`, `maxSocialTier`, `anySocialTiers` (`"underclass"|"common"|"elite"|"apex"`), **`minRoleBand`**, **`maxRoleBand`** (`"menial"|"rank_and_file"|"specialist_officer"|"command_elite"|"apex_sovereign"`), **`sceneNeeds`** (`{ minUrban, hasManufactorum, hasCivicMarkets, hasSpaceportTraffic, frontline, anyClimates, excludeClimates }`), **`maxYearsOnWorld`**, **`firstVisitOnly`**, `anyRealms`, `excludeRealms` (`"civilian"|"cloistered"|"military"|"void"|"mechanicus"|"heretic"`), `anyBodyClasses`, `excludeBodyClasses` (`"mortal"|"augmetic"|"transhuman"|"dreadnought"|"daemonic"`), `excludeTrees`, `maxCareerTier`, `allTags`, `anyTags`, `excludeTags`, `minTagAge` (`{ <tagId>: <경과년수> }`), `anyCareers`, `anyPastCareers`, `excludePastCareers`, `anyChapters`, `excludeChapters`, `anyWorlds`, `anyHomeWorlds`, `excludeWorlds`, `excludeHomeWorlds`, `anyWorldTags`, `excludeWorldTags`, `anySegmenta`, `anyFocus`, `greatRift` (`true`/`false`), `or` (재귀 배열).
* **조건부 지문 변주 (`resolveEventText`):** 사건 객체에 선택적으로 `leadVariants: [{ req, lead }]` 또는 `textVariants: [{ req, text }]`를 지정하면 `pendingEvent` 생성 시점에 캐릭터 상태에 최초로 일치하는 변주를 결합(`lead + " " + text` 또는 대체 `text`)해 확정한다.

### 4.3 `applyOutcome(state, outcome)` 지원 효과 키 및 선택지 극단 판정 분기
* **`outcome` 효과 키:** `text`, `stats`, `wounds`, `woundsBonus`, `faith`, `corruption`, `corruptionReset`, `align` (`{ humane, dogmatic, ruthless }`), `lifeBonusExtra` (또는 `extraLifeBonus`), `incrementRejuvenat`, `addTags` (`met_<charId>`는 `directMetCharacters`/`metCharacters` 단일 정본에 등록), `removeTags` (후천 특성 치유·극복·상실, 인연 상태 전이 및 의절 특권 회수), `moveWorld` (`worldVisits` 갱신 및 `onWorldMovedActors` 원거리 전환 연동), `warpYearShift` (생물학적 연령 유지한 워프 시간 도약), `forceCareer`, `acceptCareerOffer`, `declineCareerOffer`, `trialFailFor` (실패 생존 시 `prevWorldId` 복귀 연동), `chooseChapter` (챕터 모성 정착 연동), `startArc`, `advanceArc`, `recordMemory`, `recordWorldDeed`, `grantPreparedCheck`, `scheduleEvent`, `instantDeath` (사망 사유 문자열).
* **선택적 극단 판정 분기 (`choice.critSuccess` / `choice.critFail`):** `choice.check`가 있는 선택지에 선택적으로 `critSuccess` 또는 `critFail` 결과 객체를 지정하면 `resolvePendingChoice`가 d100 대성공(`roll <= 5` 및 성공) / 대실패(`roll >= 96` 및 실패) 시 전용 산문·보상·패널티를 적용한다. 미지정 시 기존과 동일하게 `check.success` / `check.fail`로 무손실 폴백한다.

---

## 5. 완료 로드맵 아카이브 인덱스 (Stage 1 ~ Stage 29 · v2.0 전 5세션)

> 100% 완료·검증·`main` 병합까지 마감된 Stage 1 ~ Stage 29 및 v2.0 Phase 1A · 1B · 2 · 3 · 4의 모든 상세 설계 명세, 단계별 완료 보고서 및 감사 체크리스트는 아래 아카이브 문서에 무손실 보관되어 있다.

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
* **[`docs/archive/ROADMAP_V2_PHASE1B.md`](./docs/archive/ROADMAP_V2_PHASE1B.md):** v2.0 근본 아키텍처 개편 **Session 2 (`Phase 1B`)** 완료 보고서 — `SAVE_VERSION 6 -> 7`, `createEngine.js` -> `timeStepper.js` 선제 분할(14모듈 동적 격리), `world.capabilities`·`roleBand`·`worldVisits`, `trialTransit`·`schola_cadet`(92번째 직군)·오르도 체이닝, `metCharacters`=`directMetCharacters` 단일화 & 네임드 예산, 4년 `career_action` 폐지 -> 21세력 `CAREER_DOCTRINES` + 특화 초점 시너지, 6축 마일스톤 후천 특성 각성, Hall 24건 컴팩트, 연대기 `maxRepeats: 1`(`chronDup=0.0%`), 독립 3인 감사 Round 1~2 만장일치 `PASS` 기록.
* **[`docs/archive/ROADMAP_V2_PHASE2.md`](./docs/archive/ROADMAP_V2_PHASE2.md):** v2.0 근본 아키텍처 개편 **Session 3 (`Phase 2`)** 완료 보고서 — `SAVE_VERSION 7 -> 8`, Phase 1B 이관 3건, 신규 4모듈(`proseSynthesizer.js` · `narrativeDirector.js` · `storyletEngine.js` · `factionDuties.js`), `regressionGate_v2_p2.mjs`, `tests/phase2-director.test.tsx`, 독립 3인 감사 Round 2 만장일치 `PASS` 기록.
* **[`docs/archive/ROADMAP_V2_PHASE3.md`](./docs/archive/ROADMAP_V2_PHASE3.md):** v2.0 근본 아키텍처 개편 **Session 4 (`Phase 3`)** 완료 보고서 — D1~D6 코퍼스 정밀 정화(4트랙 병렬 `iv_data_writer`), `TIMELINE` 20건 3단계 `deployOffer` + 전 타 행성 왕복 `deployReturn` + `canAccessWorld`/`isPlanetBoundPdf`/`isAuthorizedChain`, `named*.js` 공간 계약, 무피해 실패 0건 + 런타임 가드, `roleBand`/무생략 오버라이드(`899` 프레미스 · `2,820` 선택지), 후천 특성(`everPosPct=63.3%`), `CHRONICLES` +21건(`1,106`종), `GameApp.tsx` `#sr-live` 서사+초점 순차 병합 및 `handleFastForward` 주요 로그 요약, `storyletEngine.js` 동적 조사·서식지 분기, `scripts/qa/phase3Gate.mjs` & `tests/phase3-coherence.test.tsx`(67/67 Vitest), 독립 3인 감사 Round 1~3 만장일치 `PASS` 기록.
* **[`docs/archive/ROADMAP_V2_PHASE4.md`](./docs/archive/ROADMAP_V2_PHASE4.md) · [`docs/archive/PLAN_V2_OVERHAUL.md`](./docs/archive/PLAN_V2_OVERHAUL.md):** v2.0 근본 아키텍처 개편 **Session 5 (`Phase 4`)** 완료 보고서 및 전 5세션 마스터 계획서 원본 — `Gate 9A~9I` 정식 모듈화(`coherenceGate.mjs`·`coherenceSimGate.mjs`) 및 CI 상시 승격, Phase 3 이관 `P2` 8건 정비, `GameApp.tsx` 무수정 회귀 잠금, `scripts/blind-playlog.mjs` 6종 아키타입 비치트 블라인드 플레이로그 검증(`goal=YES`, `0/0/0/0/0`, `네리사 울프슨` Before/After), 감사 `P0`/`P1` 전수 해소 및 독립 3인 순차 감사 만장일치 `PASS` 기록.
* **[`docs/archive/ROADMAP_V2_1.md`](./docs/archive/ROADMAP_V2_1.md) · [`docs/archive/PLAN_V2_1_POLISH.md`](./docs/archive/PLAN_V2_1_POLISH.md):** **`v2.1` 정비 단계** 완료 보고서 및 원본 계획서 — D1~D4(`state.deceasedBonds` · `SAVE_VERSION 8 -> 9` · `schola_cadet` 3사건 `directCareerMatch 92/92` · `summarizeChoiceLabel` 수치 괄호 제거), 고증·표기·문체·조건·QA/엔진 하드닝 3대 묶음, Gate 9G 성역 속보 폴백, `centenarianOps.js` LRU 회전/3변주 도입, `blind-log 6/6`, 독립 3인 감사 Round 1~2 만장일치 **`PASS`** 기록.

### 5.2 단계별 누적 달성 요약표 (Stage 1 ~ Stage 29 · v2.0 전 5세션 · v2.1)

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
| **Stage 25** (트랙 A · `L3`) | `[완료]` | `P0` 8건 + `P1` 17건 + 연계 `P2` 고증/문체 전량 해소, Stage 25 QA 8단언 + Vitest 32/32 PASS + 독립 3인 감사 전원 `PASS` | [Stage 25](./docs/archive/ROADMAP_STAGE25.md) |
| **Stage 26** (트랙 B · `L4`) | `[완료]` | `B-1~B-5` 코어 + Stage 25 이관 4건 전량 달성(`SAVE_VERSION = 5`, `narrativeMemory.js` 11모듈 분리, `LogEntry` 문맥·가상 `met_*`·인연 13종·위기 2종·4층 부고), Vitest 37/37 PASS + 독립 3인 감사 전원 `PASS` | [Stage 26](./docs/archive/ROADMAP_STAGE26.md) |
| **Stage 27** (트랙 C · `L3`) | `[완료]` | `C-1~C-3` 100% 달성(`outcomeChronicle.js` 12모듈 분리, QA 분할, +62사건/+60연대기, `TAG_LABELS` 230 동결), 800생애 검증 + 독립 3인 감사 Round 1~3 전원 `PASS` | [Stage 27](./docs/archive/ROADMAP_STAGE27.md) · [Plan](./docs/archive/PLAN_STAGE25_27_OVERHAUL.md) |
| **Stage 28** (기술·QA 경화 · `L3`) | `[완료]` | `28-A ~ 28-D` 100% 달성(CSS 4도메인 분할, `CHRONICLES` 화이트리스트, `maxCentenarianQuietQ <= 18`·60-soul Hall 게이트, `any` 0건, Vitest 41/41 PASS), 1,200생애 검증 + 독립 3인 감사 전원 `PASS` | [Stage 28](./docs/archive/ROADMAP_STAGE28.md) · [Plan](./docs/archive/PLAN_STAGE28_HARDENING.md) |
| **Stage 29** (고유 인명·청년 임종·기술 마감 · `L4`) | `[완료]` | `29-A ~ 29-D` 100% 달성(`SAVE_VERSION 5 -> 6` · 11+4 `state.bonds`, `dyn_youth_fatal_stand` 3변주, +14연대기 -> 1,085종, `src/` `any` 0건 · Vitest 44/44 PASS), 독립 3인 감사 만장일치 `PASS` | [Stage 29](./docs/archive/ROADMAP_STAGE29.md) · [Plan](./docs/archive/PLAN_STAGE29_BONDS_YOUTH.md) |
| **v2.0 Phase 1A** (Session 1 · `L4`) | `[완료]` | `endings.js` 2분할(13모듈), 선택 후 자동 재개(4배속+ 2.5초 유예), 포커스 선이동+80ms 지연 `#sr-live`, `lifeRatio` 장·히스테리시스, 5구간 동적 압축, `LogEntry` v2, Vitest **51/51 PASS** + 독립 3인 감사 `PASS` | [v2.0 Phase 1A](./docs/archive/ROADMAP_V2_PHASE1A.md) |
| **v2.0 Phase 1B** (Session 2 · `L4`) | `[완료]` | `createEngine.js` -> `timeStepper.js` 분할(14모듈), `SAVE_VERSION 6 -> 7`, `world.capabilities`·`roleBand`·`worldVisits`, `trialTransit`·`schola_cadet`(92선택 직군), `metCharacters`=`directMetCharacters`, `SUPERSEDE_TAG_RULES` Post-Join, 성향 하드 락, 21세력 교리, 6축 마일스톤 각성, Vitest **56/56 PASS** + 독립 3인 감사 `PASS` | [v2.0 Phase 1B](./docs/archive/ROADMAP_V2_PHASE1B.md) |
| **v2.0 Phase 2** (Session 3 · `L4`) | `[완료]` | `SAVE_VERSION 7 -> 8`, 신규 4모듈(`proseSynthesizer.js`·`narrativeDirector.js`·`storyletEngine.js`·`factionDuties.js`), `regressionGate_v2_p2.mjs`, Vitest **61/61 PASS** + **18모듈** 격리 + 독립 3인 감사 `PASS` | [v2.0 Phase 2](./docs/archive/ROADMAP_V2_PHASE2.md) |
| **v2.0 Phase 3** (Session 4 · `L3`) | `[완료]` | D1~D6 코퍼스 정밀 정화(`TIMELINE` 20건 3단계 `deployOffer`/전 타 행성 왕복 `deployReturn`/`canAccessWorld`/`isAuthorizedChain`, `named*.js` 공간 계약, 무피해 실패 0건 + 런타임 가드, `899` 프레미스·`2,820` 선택지 무생략, 후천 특성 `everPosPct=63.3%`, `CHRONICLES` +21건 -> **1,106종**), `GameApp.tsx` `#sr-live` 병합 발화·`handleFastForward` 주요 로그, `storyletEngine.js` 동적 조사·서식지 분기, `travel.js` 5태그 `isHeretic`·크리그/카타찬 이단 차단, `ev_chaos_raid` 정화, `phase3Gate.mjs` & `phase3-coherence.test.tsx`(Vitest **67/67 PASS**) + 독립 3인 감사 Round 3 만장일치 **`PASS`** | [v2.0 Phase 3](./docs/archive/ROADMAP_V2_PHASE3.md) |
| **v2.0 Phase 4** (Session 5 · `L4`) | `[완료]` | D1~D5 마감(`Gate 9A~9I` `coherenceGate.mjs`·`coherenceSimGate.mjs` 신설 및 CI 상시 승격, Phase 3 이관 `P2` 8건 정비, `GameApp.tsx` 무수정 회귀 잠금, `blind-playlog.mjs` 6종 아키타입 비치트 검증 `goal=YES`·`0/0/0/0/0`, 감사 `P0`/`P1` 전수 해소 — `m41_early` 제3형제단, `bond_family`/`bond_heir` 영면, `timeStepper` 최신순 몽타주 정렬, `travel`/`narrativeMemory` 목적지 브래킷 보존, `generateDailyFlavor` 아동기 회전, `josa()` 2건, 9E `l.chronicleId`·9H SSOT 파생), `phase4-coherence.test.tsx`(Vitest **75/75 PASS**) + 독립 3인 감사 만장일치 **`PASS`** + `PLAN_V2_OVERHAUL.md` 아카이브 이관 | [v2.0 Phase 4](./docs/archive/ROADMAP_V2_PHASE4.md) · [Plan](./docs/archive/PLAN_V2_OVERHAUL.md) |
| **v2.1 정비 단계** (`L3`) | `[완료]` | D1~D4(`state.deceasedBonds`, `SAVE_VERSION 8 -> 9`, `schola_cadet` 3사건 -> **`92/92`**, `summarizeChoiceLabel` 수치 괄호 제거), 고증·표기·문체·조건·QA/엔진 하드닝 3대 묶음, Gate 9G 성역 속보 폴백, `centenarianOps.js` LRU 회전/3변주, `ch_arc_lost_tanith` 분리(`1,107`종), `v21-polish.test.tsx`(Vitest **83/83 PASS**), `blind-log 6/6`, 독립 3인 감사 만장일치 **`PASS`** | [v2.1](./docs/archive/ROADMAP_V2_1.md) · [Plan](./docs/archive/PLAN_V2_1_POLISH.md) |

### 5.3 최신 완료 기준선 스냅샷 (`v3.0 Reboot Phase 2` 마감 기준)
* **누적 코퍼스:** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=92 (+child)`, `CHAPTERS=9`, `CHARACTERS=28 (100% 커버)`, `TIMELINE=29` (`deployOffer=20`), `EVENTS=913 (역사 포함 942, 선택지 2,951, 실패 결과 1,880)`, `CHRONICLES=1,142`, `GLOSSARY=48`, `TAG_LABELS=251`, `WORLD_TAG_LABELS=49`, `SAVE_VERSION = 11`, 엔진 **22모듈**(`maxEngine=70.2KB`), 코어 **15파일**, 사건 **73파일**, 연대기 **34파일**, 스타일 **4파일**(`maxCss=21.8KB`, `@import` 0건), 스크립트 **16파일**, 테스트 **14파일 / 12스위트**(`Vitest 98/98 PASS`), **`src/` 전체 `any` 0건**.
* **최종 통합 검증 (`npm run verify`, `time npm run qa:deep`, `npm run coverage && npm run blind-log`):** 전 항목 **0오류** (`Gate 1~6 + Gate 9A~9I + v3 Phase 2 Gate`: `SAVE_VERSION=11, scars=5, leapEv=22, campEv=18, stdChron=22, gdChron=13`, `9B 154, leaks=0`, `9C landmarkLeaks=0`, `9E alignViol=0`, `9G ghost=0`, `9H posTrait=67.5%, negTrait=45.8%, cap50=0.0%[0/100], dutyZeroRoi=0, ellipsis=0`, `300 lives maxRepeat=2, bondLeaks=0, eventTitlePreserved=100.0%, chronDup=0.0%, 1000q=255.3ms`; `audit-health.mjs` `seed=2542364541` 200생애 통과 · `maxLog=217<=260, maxSr=381<=580, maxAdultQ=11<=18, maxCentQ=12<=18, maxCentYrs=8<=38, retireExec=3/3, hallOK=200/200, backupOK=60/60, maxSave=977.0KB<=2048KB, nearLimit=0`; `typecheck` 0오류; `Vitest 12/12, 98/98 PASS`; `Astro` 9페이지 빌드 `3.05s` · `Gate 8 dist` `codexOverviewJS=0KB, narrativeLeaks=0, engineLeaks=0, glossaryProseInGame=0`; **`time npm run qa:deep` `2m1.742s` 완주 · 0오류** (`Gate 7A/7B/7D/7E` 119 엣지/0 데드락, 1,500생애 `1000q=258.1ms`, `reachedCareers=55/92`, Alignment `36/38/44`, Grimdark 300생애 `medAge=54, violent=43%, standardLeaks=0`); `blind-log` **6/6 5대 불변식 통과** (`0/0/0/0/0`)).
* **독립 3인 읽기 전용 감사 (`v3.0 Phase 2` Round 2 재감사 기준):** `iv_redteam_reviewer` **`PASS`**(`P0=0, P1=0, P2=3`), `iv_lore_auditor` **`PASS`**(`P0=0, P1=0, P2=2`), `iv_prose_a11y_critic` **`PASS`**(`P0=0, P1=0, P2=3`) — 만장일치 **`PASS`**.

---

## 6. 완료 로드맵 요약 (`v2.0` · `v2.1` · `v3.0 Phase 1~2`) 및 활성 계획 · 백로그

> **운영 규약 (`AGENTS.md` 1장):** Stage 1~29, **v2.0 근본 아키텍처 개편 전 5세션** 및 **`v2.1` 정비 단계**는 모두 **100% 완료**되어 `docs/archive/`로 무손실 이관되었다. `v3.0`은 Phase 2까지 완료 후 전략 전환되어 현재 활성 계획서는 **[`docs/PLAN_V4_REBOOT.md`](./docs/PLAN_V4_REBOOT.md)**이며, **Stage 0(계획 정본화) `[완료]` -> Stage 1A(격리 코어·단일 전기 스트림 UI 프로토타입·마감 패치) `[완료]` -> Stage 1B(대표 5원형 45국면·10역사·6시련·3인 감사 PASS) `[실측 대기]` -> Stage 1B.5(1차 실측 피드백 코어 체감 정비·v3 배경 연대기 1차 240선+ 이관·감사 진단 로그) `[예정]` -> Stage 2(14원형·180국면·4.2MB 산문 정제 이관) `[예정]` -> Stage 3(전당·직군 코덱스 개편·v4 QA·`/` 승격) `[예정]`** 순서로 진행한다.

### 6.1 최근 완료 · 예정 요약표 (Stage 28 ~ v3.0 Phase 2.5)

| 단계 | 트랙명 | 상태 | 핵심 달성 내역 | 상세 문서 |
| --- | --- | :---: | --- | --- |
| **Stage 28** | **기술 · 타입 · CSS · QA · 장수기 안정화 마감** (`L3`) | `[완료]` | `28-A ~ 28-D` 전량 완료(CSS 4도메인 분할, `CHRONICLES` 화이트리스트, `maxCentenarianQuietQ <= 18`·60-soul Hall 게이트, Vitest 41/41 PASS), 1,200생애 검증 + 독립 3인 감사 `PASS` | [Stage 28](./docs/archive/ROADMAP_STAGE28.md) |
| **Stage 29** | **고유 인명 인연(`state.bonds`), 청년 치명상 임종 분기(`age < 45`) & 경량 기술 마감** (`L4`) | `[완료]` | `29-A ~ 29-D` 100% 완료(`SAVE_VERSION 5 -> 6` · 11+4 `state.bonds`, `dyn_youth_fatal_stand`, +14연대기 -> 1,085종, `src/` `any` 0건 · Vitest 44/44 PASS), 독립 3인 감사 `PASS` | [Stage 29](./docs/archive/ROADMAP_STAGE29.md) |
| **v2.0 Phase 1A** | **Session 1: UX · 시간 압축 · `lifeRatio` · `LogEntry` v2 · 선제 분할** (`L4`) | `[완료]` | `endings.js` 2분할(13모듈), 선택 후 자동 재개(4배속+ 2.5초 유예), 포커스 선이동+80ms 지연 `#sr-live`, `lifeRatio` 장, 5구간 동적 압축, `LogEntry` v2, Vitest **51/51 PASS** + 독립 3인 감사 `PASS` | [v2.0 Phase 1A](./docs/archive/ROADMAP_V2_PHASE1A.md) |
| **v2.0 Phase 1B** | **Session 2: 엔진 물리 법칙 교체 (`SAVE_VERSION 6 -> 7`)** (`L4`) | `[완료]` | `timeStepper.js` 분할(14모듈), `world.capabilities`·`roleBand`·`worldVisits`, `trialTransit`·`schola_cadet`(92선택 직군), `metCharacters`=`directMetCharacters`, Post-Join `SUPERSEDE`, 성향 하드 락, 21세력 교리, 6축 마일스톤 각성, Vitest **56/56 PASS** + 독립 3인 감사 `PASS` | [v2.0 Phase 1B](./docs/archive/ROADMAP_V2_PHASE1B.md) |
| **v2.0 Phase 2** | **Session 3: 절차적 서사 합성 · 서사 디렉터 · 25종 직군 임무 (`SAVE_VERSION 7 -> 8`)** (`L4`) | `[완료]` | 신규 4모듈(`proseSynthesizer.js`·`narrativeDirector.js`·`storyletEngine.js`·`factionDuties.js`), `regressionGate_v2_p2.mjs`, Vitest **61/61 PASS** + **18모듈** 격리 + 독립 3인 감사 `PASS` | [v2.0 Phase 2](./docs/archive/ROADMAP_V2_PHASE2.md) |
| **v2.0 Phase 3** | **Session 4: 기존 2,000여 개 데이터 코퍼스 정밀 정화 (계층 2~3)** (`L3`) | `[완료]` | D1~D6 정화(`TIMELINE` 20건 3단계 `deployOffer` + 전 타 행성 왕복 `deployReturn` + `canAccessWorld`/`isAuthorizedChain`, `named*.js` 공간 계약, 무피해 실패 0건 + 런타임 가드, `899` 프레미스·`2,820` 선택지 무생략, `everPosPct=63.3%`, `CHRONICLES` +21건 -> **1,106종**), `#sr-live` 병합 발화·`handleFastForward` 주요 로그, 동적 조사/서식지/5태그 `isHeretic`, `phase3Gate.mjs` & `phase3-coherence.test.tsx`(Vitest **67/67 PASS**) + 독립 3인 감사 Round 3 만장일치 **`PASS`** | [v2.0 Phase 3](./docs/archive/ROADMAP_V2_PHASE3.md) |
| **v2.0 Phase 4** | **Session 5: `Gate 9A~9I` 전면 가동 · 실전 블라인드 로그 6종 · v2.0 마감** (`L4`) | `[완료]` | D1~D5 마감(`coherenceGate.mjs`·`coherenceSimGate.mjs` 및 CI 상시 승격, Phase 3 이관 `P2` 8건 정비, `GameApp.tsx` 무수정 회귀 잠금, `blind-playlog.mjs` 6/6 `goal=YES`·`0/0/0/0/0`, 감사 `P0`/`P1` 전수 해소), Vitest **75/75 PASS** + 독립 3인 감사 만장일치 **`PASS`** | [v2.0 Phase 4](./docs/archive/ROADMAP_V2_PHASE4.md) · [Plan](./docs/archive/PLAN_V2_OVERHAUL.md) |
| **v2.1 정비** | **고증·표기 통일 · 문체/리듬/조건 · QA/엔진 하드닝 (`SAVE_VERSION 8 -> 9`)** (`L3`) | `[완료]` | D1~D4(`state.deceasedBonds`, `SAVE_VERSION 9`, `schola_cadet` 3사건 -> **`92/92`**, `summarizeChoiceLabel` 수치 괄호 제거), Gate 9G 성역 속보 폴백, `centenarianOps.js` LRU 회전/3변주, `ch_arc_lost_tanith` 분리(`1,107`종), `v21-polish.test.tsx`(Vitest **83/83 PASS**), `blind-log 6/6`, 독립 3인 감사 만장일치 **`PASS`** | [v2.1](./docs/archive/ROADMAP_V2_1.md) · [Plan](./docs/archive/PLAN_V2_1_POLISH.md) |
| **v3.0 Reboot Phase 1** | **Playtest Build 1 — 센스리더 평탄화 · `eventAdapter` · 현실성 가드 · 자동 승급 · `cohortLegacy` (`SAVE_VERSION 9 -> 10`)** (`L4`) | `[완료]` | 신규 2모듈(`eventAdapter.js`·`cohortLegacy.js`, 총 **20모듈**), 50ms 타이머 제거/`describeUnmetReq`/메인 패널 DOM 선행/행동 방침 3버튼/접힌 태그, 3등급 분류(`362 major / 511 auto`), 5대 현실성 가드, 동일 조직 수직 자동 승급, 랜덤 동기 3인·10년 생존율·직전 생애 1회 교차·이중 부고·5줄 성적표, `v3-phase1.test.tsx`(Vitest **90/90 PASS**), `npm run verify` 0오류, `blind-log` 6/6 | [PLAN_V3_REBOOT](./docs/PLAN_V3_REBOOT.md) |
| **v3.0 Reboot Phase 1.5** | **Phase 1 3인 감사 P0/P1 해소 · 이월 P2 전량 정비 · `qa:deep` 10배 가속** (`L3`) | `[완료]` | 3인 감사 지적 `P0/P1` 전수 해소(`cohortLegacy`·`eventAdapter`·`careerRules`·`stateLifecycle`·`storage`·`GameApp`), §6.2 이월 `P2` 전량 정비(고증·문체·SR·Gate 9B 변주 스캔·Gate 8 `fullGraph`), `reqEvaluator.js` 11버킷 파티션 + `WeakMap` `compileReq` + `timeStepper.js` 조기 게이팅으로 `qa:deep` **`1m54.851s`** 완주(`1000q 2539ms -> 240.3ms`), Vitest **91/91 PASS**, `blind-log` 6/6, 독립 3인 감사 만장일치 **`PASS`** | [PLAN_V3_REBOOT](./docs/PLAN_V3_REBOOT.md) |
| **v3.0 Reboot Phase 2** | **연속성 2대 축 — 복리 청산·도약 사다리·영구 상흔 · 장기 전역 정박·무명 전우 (`SAVE_VERSION 10 -> 11`)** (`L4`) | `[완료]` | 신규 2모듈(`reckoningLadder.js`·`campaignTheater.js`, 총 **22모듈**), 4축 복리 압박 `state.reckoning` · 4대 도약 사다리 양방향 진입 · `40/70/95` 비치명 탈출로 · 불가역 영구 상흔 5종 · 필멸자 소프트캡(`60/70` + 헤드룸), 다년 전역 4막(정사 5선+범용 2종 · 5역할 · 민간 이동/사적 전직/파견 제안 잠금 · 무명 전우 `bonds`/`deceasedBonds` 즉시 이관), 사건 +40(`EVENTS=913`), 연대기 +35(`CHRONICLES=1,142`), `TAG_LABELS` +21(`251`), `regressionGate_v3_p2.mjs`, `v3-phase2.test.tsx`(Vitest **12파일 98/98 PASS**), `qa:deep` **`2m1.742s`**, `blind-log` 6/6, 독립 3인 Round 2 감사 만장일치 **`PASS`** | [PLAN_V3_REBOOT](./docs/PLAN_V3_REBOOT.md) |
| **v3.0 Reboot Phase 2.5~3** | **v4.0 전면 리부트로 전략 전환 (통합 이관)** | `[전환]` | v3.0 비파괴 어댑터 15겹 충돌 및 6대 구조 결함 감사 결과에 따라 v4.0 코덱스 보존형 전면 리부트로 통합 이관 | [PLAN_V3_REBOOT](./docs/PLAN_V3_REBOOT.md) |
| **v4.0 Reboot Stage 0~3** | **코덱스 보존형 전면 리부트 (1년 1문단 · 4축+오염 점화 · 3역량+양상 · 대가 거래 · 14원형 · 단일 전기 UI)** (`L4`) | `[진행]` | Stage 0 `[완료]` · Stage 1A `[완료]` · Stage 1B `[실측 대기]`(대표 5원형 **45국면**·30멀티액트·30.2% 극한 판정·**10역사**·**6시련**·치명 위기 `crisis` 반전·공유 은하 원장 `legacy` 갈림길·초장수 1.8x/2.5x 배율·`/v4/` 내비 링크·Gate 1/3/8 v4 편입 · `v4-core.test.tsx` **17/17** 포함 Vitest **13파일 115/115 PASS** · 독립 3인 감사 Round 2 만장일치 **`PASS`**) -> Stage 1B.5 `[예정]`(1차 실측 피드백 6대 결함 정비: 엔진 4모듈 분해·가족 성씨/인연 분산·4대 서식지/체류 행성 이동·노화/회복/역량 재균형·은총 3대 대가 실체화·서원 8종·v3 배경 연대기 240선+ 1차 이관·감사 진단 `.txt`) -> Stage 2 `[예정]`(14원형·180국면·산문 정제) -> Stage 3 `[예정]`(전당·코덱스·`/` 승격) | [PLAN_V4_REBOOT](./docs/PLAN_V4_REBOOT.md) |

### 6.2 이월된 비차단 `P2` 백로그 (`v3.0 Phase 3+` 검토 후보)

* *(기존 v2.1·Phase 1 이월 P2 항목은 v3.0 Phase 1.5에서 전량 해소 완료)*
1. **고증·정합 미세 보완 (`iv_lore_auditor` Phase 1.5 & Phase 2):** `cohortLegacy.js` 기밀 기관 전생 유품/카오스 현 생애 선택지 어조 분기, `timeStepper.js:127` `tl_eisenhorn_*` `deployOffer`의 `"administratum"` 정합 정렬, `careerRules.js:524` 칼리두스 `traitId` 대칭 검사, `statCaps.js:366` 중도 `blank`/`omega_pariah` 각성 시 기존 `Fel` 소급 클램프 검토, `campaignTheater.js:287` `vraks` 내 초인 전우 `comradeOrigin` `"크리그 원정대"` 가드, `v3_phase2_continuity.js:250` `"오크 대군이"` -> `"오크 대군 함성이"`.
2. **UI/CSS·엔진 유지보수 (`iv_prose_a11y_critic` · `iv_redteam_reviewer` Phase 1.5 & Phase 2):** `.hall-scorecard`/`.hall-official-record` 전용 CSS 여백 규칙 보강, `storage.ts` `applyImportedBackup` 부분 쓰기 롤백, `eventAdapter.js` `out.declineCareerOffer` `auto` 스트립, `stateLifecycle.js` `deployReturn` 죽은 배관 제거, `reqEvaluator.js` 부분 `ctx` 방어(`c && c.tagSet`), `audit-health.mjs` `officialRecord`/`scorecardLines`/`deceasedBonds` 왕복 검증 및 `coherenceGate.mjs` Gate 9F `critFail` 확장, `outcomeChronicle.js:247-256` 태그 전용 `heretic`/`chaos_aligned` 부여 시 `activeCampaign` 자동 종료 검토, `reckoningLadder.js:262-269` `saint_vessel`(T5) `isTranshuman` 포함 검토, `reckoningLadder.js:465-466` `checkReckoningThresholdEvent` 선기록 부작용 분리, `v3_phase2_continuity.js:264` `"한켠"` -> `"한쪽"`/`"한구석"`, `v3_phase2_continuity.js:154`/`v3_phase2_grimdark.js:237` 워프 이명 표현 변주, `DossierPanel.tsx` `{camp.elapsedQ}/{camp.durationQ}분기` -> `{camp.durationQ}분기 중 {camp.elapsedQ}분기` TTS 순화.


