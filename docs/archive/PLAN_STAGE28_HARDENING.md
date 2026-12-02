# 1 / QUADRILLION : IMPERIALIS VITA — Stage 28 실행 계획서 (기술 · 타입 · CSS · QA · 장수기 마감)

> **문서 지위:** `PROJECT_GUIDE.md` 6.2절 후순위 후보 중 **기술·QA 마감 3건(`#3 ~ #5`)**을 단독 마스터 단계(**Stage 28 · `L3` 엔지니어링 경화**)로 완결하기 위한 활성 실행 명세서다.
> **불변 규약:** [`AGENTS.md`](../AGENTS.md) 및 [`STRUCTURE.md`](../STRUCTURE.md) 준수. Stage 28 100% 완료·검증·독립 읽기 전용 감사 `PASS`·병합 후 본 문서와 완료 보고서를 `docs/archive/`(`ROADMAP_STAGE28.md` · `PLAN_STAGE28_HARDENING.md`)로 무손실 이관하며, 분리된 서사 2건(`#1 [B-3b] state.bonds` 고유 인명 슬롯, `#2` 단명·크리그 청년 전용 치명상 임종 분기)은 [`PROJECT_GUIDE.md`](../PROJECT_GUIDE.md) 6.2절에 **Stage 29 후보**로 유실 없이 보존한다.

---

## 0. 기준선 스냅샷 및 사용자 합의 7대 결정 (`/grill-me`)

### 0.1 착수 기준선 (Stage 27 마감 · `91ae4ee`)
* **코퍼스:** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=91 (+child)`, `CHAPTERS=9`, `CHARACTERS=28`, `TIMELINE=29`, `EVENTS=870 (w/TL=899)`, `CHRONICLES=1,071`, `GLOSSARY=48`, `TAG_LABELS=230`, `SAVE_VERSION=5`, 엔진 12모듈, Vitest 39/39 PASS.
* **사전 실측으로 포착된 잠복 결함:**
  1. `src/styles/global.css`가 `1,991줄(37.6KB)`로 `1,950줄` 경고선을 초과했으나 Gate 1 및 `audit-health.mjs` `[Size Watch]` 감시 대상에 `src/styles/*.css`가 미포함되어 있었음.
  2. `scripts/qa.mjs:774`에 `applyChronicle`이 소비하지 않는 `ch.effect.addTags`를 유효 필드처럼 검사하는 사문화 분기가 남아 있고, `CHRONICLES`에 긍정 화이트리스트 데드 필드 차단이 없었음.
  3. `src/components/game/*.tsx`(5파일) + `src/lib/storage.ts`에 `any` 35건 잔존.
  4. `src/engine/centenarianOps.js`의 `MORTAL_ELDER_OPS` 5종이 `ctx.isKrieg`(`homeWorldId === "krieg" || worldTags.has("krieg")`)를 일괄 배제하여, 크리그 출신이지만 테라/외부 고위직(`grand_master_of_assassins`, `inquisitor`, `archmagos`, `warmaster` 등)에 오른 101세+ 인물이 **적격 작전 0건**(실측 `maxCentenarianQuietQ=28`)에 빠지는 사각지대 확인.
  5. `scripts/audit-health.mjs`가 `age >= 101` 공백 분리 계측, 60-soul 풀 누적 Hall 용량/백업 왕복, `RecentChronicleList.tsx` 실 DOM 근사 `<li>` 합산 SR 길이를 미검증 중.

### 0.2 사용자 합의 7대 결정
1. **단계 분리:** 기술·QA 마감 3건(`#3~#5`)만 **Stage 28**로 먼저 완료·아카이브하고, 서사 2건(`#1~#2`)은 `PROJECT_GUIDE.md` 6.2절에 **Stage 29 후보**로 유지한다.
2. **계획 문서:** `docs/PLAN_STAGE28_HARDENING.md`에 Stage 28 명세를 선기록하고 100% 완료 시 `docs/archive/`로 무손실 이관한다.
3. **#3 Gate 4 연대기 긍정 화이트리스트:** `CHRONICLES`에 최상위 9키(`id`, `req`, `priority`, `once`, `alignBias`, `badge`, `text`, `effect`, `source`) + `effect` 6키(`stats`, `wounds`, `faith`, `corruption`, `align`, `removeTags`) 긍정 화이트리스트를 적용해 `ch.filter`, `ch.effect.addTags`, 미소비 오타 필드를 일괄 차단하고 `qa.mjs:774` 사문화 분기를 제거한다.
4. **#4-A TypeScript 계약 완결:** `src/components/game/types.ts`에 `GameState`·`PendingEvent`·`EventChoice`·`EventOutcome`·`NamedCharacter`·`ImperiumEngine` 계약을 완결하고 **게임 아일랜드 전체(`src/components/game/*.tsx`) + `src/lib/storage.ts`**의 `any`를 0건으로 제거한다.
5. **#4-B CSS 3도메인 분할 & 상시 감시:** `src/styles/global.css`(1,991줄)을 **`global.css`**(토큰·리셋·헤더·시작 화면·공용 버튼) · **`game-panels.css`**(3단 그리드·좌/중/우 패널·연대기·전체 기록서) · **`game-modals.css`**(모달·코덱스/전당 스타일·계급 트리·Stage 26 장 목차/전환점·스크롤바·반응형 `@media`)로 분할해 `src/layouts/BaseLayout.astro`에서 순서대로 ESM 로드(CSS `@import` 0건 유지)하고, Gate 1 및 `audit-health.mjs` `[Size Watch]`에 `src/styles/*.css` 전체(`@import` 금지 + `1,400줄 / 70KB` 상한, `1,200줄 / 58KB` 근접 경고)를 편입한다.
6. **#5 `audit-health.mjs` 3종 하드 게이트 & 사각지대 보정:**
   * `maxCentenarianQuietQ <= 18` 하드 게이트 승격 + `src/engine/centenarianOps.js` 101세+ 적격 사각지대(크리그 출신 고위직/기계교/장수 시술자, 야만 행성 궤도 성간 항행자) 핀포인트 보정(크리그 비타-움 정합성 유지).
   * `RecentChronicleList.tsx` 실 DOM 근사 `<li>` 전체 텍스트 합산 길이 하드 게이트(`<= 400자`, `maxLogChars <= 260자` 유지).
   * 60-soul 풀 누적 영혼의 전당(`saveToHall` 60인 상한 트림, `<= 1,024KB` 용량 상한, `buildBackupPayload` / `applyImportedBackup` 무손실 왕복 검증) 하드 게이트 승격.
7. **일괄 마감:** 구현 -> `npm run verify` + 다중 시드 `audit-health` + `npm run qa:deep && npm run coverage` -> 독립 읽기 전용 감사(`iv_redteam_reviewer`, `iv_lore_auditor`, `iv_prose_a11y_critic`) 만장일치 `PASS` -> `docs/archive/` 이관 & 문서 동기화 -> `git commit` 및 `origin/main` 푸시.

---

## 1. 작업 패키지 명세 (`28-A` ~ `28-D`)

### `[28-A]` `centenarianOps.js` 101세+ 사각지대 핀포인트 보정 & 회귀 단언
* **대상 파일:** `src/engine/centenarianOps.js`, `scripts/qa/regressionGate_s24_27.mjs`, `tests/game-mechanics.test.tsx`
* **수정 내용:**
  1. `ctx.isOnKrieg = worldTags.has("krieg")`와 `ctx.isKriegBorn = state.homeWorldId === "krieg"`를 구분한다(`ctx.isKrieg` 하위 호환 유지).
  2. `dyn_cent_augmetic_tune`: `(ctx.hasRejuvenat || ctx.hasBionic || ctx.isMechanicus)` 보유 시 `ctx.isKrieg`도 허용하되, 크리그 출신일 경우 2번 선택지 문구를 비타-움 정합성(일기장·이름 대신 인식표·작전 교범 점검)에 맞게 분기한다.
  3. `dyn_cent_forbidden_codex`, `dyn_cent_frontier_tithe`: 크리그 현지 배치(`ctx.isOnKrieg`)는 제외 유지하되, 크리그 출신이 외부에서 Tier 4+ 고위직·`isGrandMasterAssassins`·`isMechanicus`에 오른 경우는 허용한다(`!ctx.isOnKrieg && (!ctx.isKrieg || ctx.careerTier >= 4 || ctx.isGrandMasterAssassins || ctx.isMechanicus)`).
  4. `dyn_cent_void_charter`: `ctx.isVoidCapable`이 이미 원시 토착민을 배제하므로, 성간 항행 가능한 원로(항법사·로그 트레이더·해군·Tier 4+ 고위직)가 야만 행성 궤도나 크리그 출신 외부 고위직 상태에서 고립되지 않도록 조건 정밀화(`!ctx.isOnKrieg && (!ctx.isKrieg || ctx.careerTier >= 4 || ctx.isGrandMasterAssassins || ctx.isMechanicus)` + `!ctx.isFeral || ctx.careerTier >= 3 || ctx.isVoidHabitat`).
  5. `dyn_cent_dynasty_heir`: 혈연/손주 세대 서사이므로 `!ctx.isKrieg` 엄격 유지.
  6. `regressionGate_s24_27.mjs` 및 `tests/game-mechanics.test.tsx`에 크리그 출신 테라 `grand_master_of_assassins` · `archmagos` 120세+ 적격 작전 존재 & 비타-움 무누수 단언 추가.

### `[28-B]` Gate 4 연대기 긍정 화이트리스트 & `audit-health.mjs` 3종 하드 게이트
* **대상 파일:** `scripts/qa.mjs`, `scripts/audit-health.mjs`, `scripts/qa/regressionGate_s24_27.mjs`
* **수정 내용:**
  1. `scripts/qa.mjs` Gate 4:
     * `VALID_CHRONICLE_KEYS = new Set(["id", "req", "priority", "once", "alignBias", "badge", "text", "effect", "source"])`
     * `VALID_CHRONICLE_EFFECT_KEYS = new Set(["stats", "wounds", "faith", "corruption", "align", "removeTags"])`
     * 미지원 최상위 키(`filter`, `effects`, `choices` 등) 및 미지원 `effect` 키(`addTags`, `forceCareer`, `moveWorld`, `instantDeath` 등) 발견 시 즉시 `fail(4, ...)` 처리하고 기존 `qa.mjs:774` 사문화 `ch.effect.addTags` 분기 제거.
  2. `scripts/qa.mjs` Gate 1 & `scripts/audit-health.mjs` `[Size Watch]`:
     * `src/styles/*.css` 전 파일 수집 -> 차단형 `@import` 금지 검사 + `70KB / 1,400줄` 하드 상한(`58KB / 1,200줄` 근접 경고) 상시 감시 편입.
  3. `scripts/audit-health.mjs` 확장 계측 3종:
     * **101세+ 공백 분리 계측:** `maxCentenarianQuietQ`(tracked when `st.age >= 101`, `centenarianLives` 병기) 리포트 출력 및 `maxCentenarianQuietQ <= 18` 하드 게이트.
     * **실 DOM 근사 SR `<li>` 합산 길이:** `RecentChronicleList.tsx`와 동일한 구성(`${year}, ${age}세 ${badge} d100 ${roll}/${target} ${formatRollOutcomeLabel(meta)} [${eventTitle}] 선택: "${choiceSummary}" ${text} ${deltaText}`)으로 `maxSrItemChars`를 계측하고 하드 상한을 `400`자로 승격(`maxLogChars <= 260` 유지).
     * **60-soul 누적 영혼의 전당 검증:** 기존 단건 왕복 외에 별도 누적 Hall 버퍼로 최대 60인까지 연속 `saveToHall`을 수행해 `loadHall().length === Math.min(saved, 60)`, 누적 JSON 크기 `<= 1,024KB`, 전 엔트리 `sanitizeHallEntry` 무손실, 그리고 60인 누적 상태의 `buildBackupPayload -> clearHall -> applyImportedBackup` 무손실 왕복(`restoredHallCount === expected`)을 하드 게이트로 검증.

### `[28-C]` TypeScript 계약 완결 (`types.ts` + 게임 아일랜드 5파일 + `storage.ts` `any` 0건)
* **대상 파일:** `src/components/game/types.ts`, `DossierPanel.tsx`, `ActiveEventPanel.tsx`, `AutonomousPanel.tsx`, `StartScreen.tsx`, `GameApp.tsx`, `src/lib/storage.ts`
* **수정 내용:**
  1. `src/components/game/types.ts` 확장: `AlignmentScores`, `FullAlignmentInfo`, `StatCapEntry`, `AwakenedAnomalySummary`, `NamedCharacter`, `EventOutcome`, `EventCheck`, `EventChoice`, `PendingEvent`, `GameState`(extends `CharacterSummaryState`), `EraPreset`, `WorldSummary`, `OriginSummary`, `TraitSummary`, `CareerSummary`, `ChapterSummary`, `ActionResult`, `CoreDataBundle`, `ImperiumEngine` 인터페이스 정의.
  2. `DossierPanel.tsx`, `ActiveEventPanel.tsx`, `AutonomousPanel.tsx`, `StartScreen.tsx`, `GameApp.tsx`, `src/lib/storage.ts`에서 모든 `any` 제거(런타임 동작 100% 불변).
  3. `npm run typecheck` (`astro sync && tsc --noEmit`) 0오류 및 `rg ": any\b|\bas any\b" src/components/game/ src/lib/storage.ts` 0건 확인.

### `[28-D]` `src/styles/global.css` 3도메인 분할 & Astro 레이아웃 연동
* **대상 파일:** `src/styles/global.css`, `src/styles/game-panels.css`(신규), `src/styles/game-modals.css`(신규), `src/layouts/BaseLayout.astro`
* **수정 내용:**
  1. `src/styles/global.css`(1,991줄)의 규칙을 단 한 줄의 선택자·순서 손실 없이 3개 도메인으로 분할:
     * `src/styles/global.css` (~468줄): `:root` 토큰, 리셋, 타이포그래피, `.sr-only`/포커스 링, 헤더, 뷰 전환, 시작 화면, 공용 버튼.
     * `src/styles/game-panels.css` (~1,008줄): 3단 그리드, 좌측 인물 상태, 중앙 컨트롤/초점/사건 카드/네임드 스포트라이트/연대기 로그, 우측 자율 선택, 인생 기록서 전용 뷰, 병종/특수 행동.
     * `src/styles/game-modals.css` (~515줄): 코덱스/출처 모달, 사망 부고 모달, 영혼의 전당 도감/상세 조서, 계급 트리 그룹, Stage 26 연대기 문맥/장 목차/최종 부고/전환점, 스크롤바, 반응형 `@media`.
  2. `src/layouts/BaseLayout.astro`에서 `global.css` -> `game-panels.css` -> `game-modals.css` -> `astro-pages.css` 순서로 ESM `import`하여 CSS 캐스케이드 100% 동일 유지 및 `@import` 0건 보장.

---

## 2. 완료 검증 게이트 (Definition of Done)
1. `rg -n ": any\b|\bas any\b" src/components/game/ src/lib/storage.ts` -> **0건**.
2. `npm run verify` (QA 6대 게이트 + `audit-health` + `typecheck` + `Vitest` + `astro build` + Gate 8 `distGate`) -> **0오류 · 0경고**.
3. 다중 시드 `node scripts/audit-health.mjs --lives=200 --seed=...` (기존 최악 3시드 `2796163052`, `2089875799`, `3657172882` + 추가 신규 시드) -> 전 시드 `maxAdultQuietQ <= 18`, `maxCentenarianQuietQ <= 18`, `maxDomSr <= 400`, 60-soul Hall 누적·백업 왕복 0오류, `[Size Watch] nearLimit=0`.
4. `npm run qa:deep && npm run coverage` -> **0오류 · 0경고**.
5. 독립 읽기 전용 감사관(`iv_redteam_reviewer`, `iv_lore_auditor`, `iv_prose_a11y_critic` — 모두 `enable_write_tools: false`) 전원 `PASS`.
6. 완료 후 `docs/archive/ROADMAP_STAGE28.md` 및 `docs/archive/PLAN_STAGE28_HARDENING.md` 무손실 이관, `PROJECT_GUIDE.md` · `STRUCTURE.md` 동기화(`#1~#2` Stage 29 후보 유실 차단 확인), 커밋 및 `git push origin main`.
