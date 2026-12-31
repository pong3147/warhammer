# 1 / QUADRILLION : IMPERIALIS VITA — 프로젝트 탐색 지도 · 에이전트 온보딩 구조 (`STRUCTURE.md`)

> **목적:** 새 세션에서 착수하는 AI 에이전트와 개발자가 불필요한 과거 아카이브나 전체 데이터 파일을 뒤지지 않고, **어디서부터 어디까지 읽고 작업해야 하는지**를 최단 경로로 안내하는 진입 지도다.

---

## 1. 새 세션 필수 읽기 순서 (어디서부터 어디까지 읽을 것인가)

작업 착수 전에는 아래 **1 -> 2 -> 3단계 문서만** 읽고, 실제 코드·데이터는 **4단계에서 해당 작업 범위 파일만** 선별 열람한다.

| 순서 | 대상 파일 | 읽는 범위 | 핵심 목적 |
| :---: | --- | --- | --- |
| **1** | [`AGENTS.md`](./AGENTS.md) | **전체 필독** | 절대 불변 기술·스크린 리더 접근성·소프트락 차단·고증/나무위키 표기 표준·QA 6대 게이트·아카이브 이관 규칙 |
| **2** | [`PROJECT_GUIDE.md`](./PROJECT_GUIDE.md) | **전체 또는 2·4·6장 위주** | 현행 디렉토리·모듈 용량·코퍼스 수치·엔진 스키마(`checkReq`/`applyOutcome`)·6장 차기 예정 단계 확인 |
| **3** | [`docs/PLAN_V4_REBOOT.md`](./docs/PLAN_V4_REBOOT.md) | **현재 활성 계획서 (v4.0 전면 리부트)** | v3.0 Phase 2 완료 후 전환된 v4.0 코덱스 보존형 전면 리부트 마스터 계획서 (`Stage 0~3`). v3.0 Phase 1~2 기록은 [`docs/PLAN_V3_REBOOT.md`](./docs/PLAN_V3_REBOOT.md) 참조 |
| **4** | 실제 수정 대상 소스/데이터 파일 | **담당 작업 범위 파일만 선별 열람** | 아래 3장의 레이어별 매핑표 참고 (`src/data/events/**` 전 71파일을 통독하지 말 것) |

### 기본 제외 구역 (새 세션에서 기본적으로 읽지 말 것)
* **`docs/archive/**` (`ROADMAP_STAGE01_18_6.md` ~ `ROADMAP_STAGE29.md`, `ROADMAP_V2_PHASE1A.md` ~ `ROADMAP_V2_PHASE4.md`, `ROADMAP_V2_1.md`, `PLAN_V2_OVERHAUL.md`, `PLAN_V2_1_POLISH.md`, `AUDIT_STAGE21_23.md`, `PLAN_STAGE25_27_OVERHAUL.md`, `PLAN_STAGE28_HARDENING.md`, `PLAN_STAGE29_BONDS_YOUTH.md`):** 100% 완료·검증·병합이 끝난 과거 단계의 무손실 보관소다. 미래 단계에 필요한 모든 리스크·보류·이관 사항은 반드시 현행 `docs/PLAN_*.md`와 `PROJECT_GUIDE.md`에 승격 기록되므로, 특정 과거 맥락을 역추적할 때 외에는 읽지 않는다.
* **`dist/`, `.astro/`, `node_modules/`:** 자동 생성 빌드 산출물 및 외부 패키지다. 열람·직접 수정 금지.
* **`README.md`:** 일반 사용자용 설치·플레이 안내서다. 코퍼스 총량(`WORLDS`/`CAREERS`/`EVENTS`/`CHRONICLES`/`GLOSSARY`)이 변한 단계 마감 시에만 동기화한다.

---

## 2. 문서 체계 및 완료 계획 아카이브 이관 규약

| 문서 / 폴더 | 역할 | 수명주기 및 이관 규칙 |
| --- | --- | --- |
| **`STRUCTURE.md`** (본 문서) | 에이전트 진입점 · 읽기 범위 · 코드/문서 탐색 지도 | 폴더 구조·활성 `docs/PLAN_*.md` 파일명이 바뀔 때만 갱신 |
| **`AGENTS.md`** | 불변 규칙 · 접근성 · 고증/표기 표준 · QA/아카이브 규약 | 변동성 진행 수치를 적지 않음. 영구 규칙 추가 시에만 수정 |
| **`PROJECT_GUIDE.md`** | 현행 아키텍처 · 코퍼스/모듈 수치 · 스키마 · 아카이브 인덱스 · 차기 요약표 | 매 단계 완료 시 수치·기준선·6장 상태(`[완료]`/`[예정]`) 동기화 |
| **`docs/PLAN_*.md`** | 현재 진행·예정 중인 다단계 상세 실행 계획서 | **특정 단계(장)가 100% 완료·병합되면** 해당 장의 상세 명세와 완료 보고서를 `docs/archive/ROADMAP_STAGE<N>.md`로 무손실 이관하고, `docs/PLAN_*.md`에서는 완료 장 본문을 제거해 짧은 아카이브 링크만 남긴다. 계획서 내 **모든 단계가 100% 완료**되면 계획서 파일 자체를 `docs/archive/`로 이동한다. |
| **`docs/archive/`** | 완료된 과거 단계의 상세 로드맵·보고서·감사 기록 보관소 | **주의:** 차기 단계에서 처리할 미완료 결함·리스크·보류 항목을 `docs/archive/`에만 남기지 않고 반드시 활성 `docs/PLAN_*.md` 및 `PROJECT_GUIDE.md` 6장에 함께 반영한다. |

---

## 3. 코드베이스 레이어별 진입 지도 (수정 목적별 참고 파일)

| 작업 목적 | 참고 · 수정 진입 경로 | 비고 · 불변 경계 |
| --- | --- | --- |
| **시뮬레이션 코어 · 시간 보폭 · 판정 · 결과/연대기 · 기억** | `src/engine/createEngine.js`, `timeStepper.js`, `outcomeChronicle.js`, `narrativeMemory.js`, `stateLifecycle.js`, `reqEvaluator.js`, `formatters.js`, `statCaps.js`, `eventAdapter.js`, `cohortLegacy.js` | **22모듈** (`proseSynthesizer.js` · `narrativeDirector.js` · `storyletEngine.js` · `factionDuties.js` · `reckoningLadder.js` · `campaignTheater.js` 포함) 무순환 DAG, 파일당 `110KB / 2,200줄` 하드 상한(`1,950줄` 경고). `formatters.js`는 정적 페이지에서도 로드하므로 경량 유지 |
| **직군 · 교리/중대 결단 · 이동 · 위기·부고 · 장수기 · 전역/청산** | `src/engine/careerRules.js`, `careerActions.js`, `travel.js`, `crisisEndings.js`, `obituary.js`, `centenarianOps.js`, `reckoningLadder.js`, `campaignTheater.js` | 신규 엔진 모듈 추가 시 `qa.mjs`/`distGate.mjs` 파일명 격리는 자동 산출되나, 인라인 번들 방어를 위해 `distGate.mjs`의 `ENGINE_CHUNK_SIGNATURES`에 대표 심볼 병기 필수 |
| **생애 시뮬레이션 UI · 접근성 · 스타일** | `src/components/game/*.tsx`, `src/components/game/types.ts`, `src/lib/{storage,chronicleText,contextualGlossary}.*`, `src/styles/{global,game-panels,game-modals}.css` | `#sr-live` 단일 라이브 영역, 단일 문자 단축키 금지, 장식 기호 금지, 포커스 복원 필수, `src/` 전체 `any` 0건, CSS `@import` 금지 및 `70KB/1,400줄` 상한 |
| **개념 사전 · 제국 코덱스 · 영혼의 전당** | `src/pages/**`, `src/components/{glossary,codex,hall}/*.tsx`, `src/styles/astro-pages.css` | `src/data/narrative.js` 및 21개 비경량 시뮬레이션 엔진 모듈 초기 번들 유입 `0KB` 격리(Gate 2 · Gate 8 검증) |
| **코어 메타데이터 · 개념 사전** | `src/data/core/{worlds,origins,chapters,characters,tags}.js`, `src/data/core/careers/*.js`, `src/data/core/timeline/*.js`, `src/data/glossary.js` | 신규 이력 태그는 반드시 `src/data/core/tags.js` 등록(`TAG_LABELS` 누락 시 QA 실패) |
| **분기 사건 · 일상 연대기 서사** | `src/data/events/{careers,chapters,worlds,themes}/*.js` (73파일, `themes/{reckoning_ladders_v3,campaigns_comrades_v3}.js` 포함), `src/data/chronicles/*.js` (34파일, `{v3_phase2_continuity,v3_phase2_grimdark}.js` 포함) | `export default [...]` 배치 시 `import.meta.glob`·QA 자동 인식. 사건 `110KB/2,200줄`, 연대기 `70KB/1,400줄` 상한 |
| **v4.0 격리 프로토타입 (코어 엔진 · 단일 전기 UI · 프리뷰 라우트)** | `src/v4/{types.ts,engine/*.ts,data/*.ts,data/chapters/*.ts,lib/*.ts,components/*.tsx,styles/v4-stream.css}`, `src/pages/v4/index.astro`, `tests/v4-core.test.tsx` | Stage 3 메인 전환 전까지 기존 v3 9개 페이지·22엔진 모듈·98테스트와 완전 격리 운영(Gate 1/3/8 공식 편입). 순수 TypeScript(`any` 0건), 단일 `#sr-live`, `src/v4/styles/` 전용 CSS 로드 |
| **QA 스위트 · 퍼징 · 블라인드 감사 · 테스트 · CI** | `scripts/qa.mjs`, `scripts/qa/{distGate,personaGate,careerGate,coherenceGate,coherenceSimGate,regressionGate_s17_23,regressionGate_s24_27,regressionGate_v2_p1b,regressionGate_v2_p2,regressionGate_v3_p2,phase3Gate}.mjs` (11모듈), `scripts/audit-health.mjs`, `scripts/coverage-report.mjs`, `scripts/blind-playlog.mjs` (`npm run blind-log`), `tests/{a11y-core,game-mechanics,bonds-and-crises,chronicle-hall,phase1a-overhaul,phase1b-physics,phase2-director,phase3-coherence,phase4-coherence,v21-polish,v3-phase1,v3-phase2,v4-core}.test.tsx` (13스위트 · 115테스트), `.github/workflows/{qa,deploy}.yml` | `npm run verify` (Gate 1~6 + **Gate 9A~9I** + Gate 1/3/8 v4 편입 + audit + typecheck + 115 tests + build + Gate 8) + `npm run qa:deep` + `npm run coverage` + `npm run blind-log` 0오류 필수 (`scripts/`·`tests/`·`src/styles/`·`src/v4/` 포함 용량 상시 감시) |

### 병렬 에이전트 작업 시 파일 소유권 경계 (`imperialis-vita-orchestrator` 규약)
* **메인 오케스트레이터 단독 소유 (서브에이전트 쓰기 금지):** `src/engine/*.js`, `src/data/core/**/*.js`, `src/data/glossary.js`, `src/components/**`, `src/lib/**`, `src/styles/**`, `scripts/**`, `tests/**`, `AGENTS.md`, `PROJECT_GUIDE.md`, `STRUCTURE.md`, `docs/**`.
* **병렬 작성 서브에이전트(`iv_data_writer`) 배타 할당 가능:** 서로 겹치지 않는 `src/data/events/**/*.js` 및 `src/data/chronicles/**/*.js` 파일.
* **독립 감사관(`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`):** `enable_write_tools: false` 읽기 전용 격리 필수.

---

## 4. 표준 착수 -> 마감 실행 루프

1. **환경 확인:** `node_modules` 부재 시 `npm ci`, 필요 시 `npm run verify`로 기준선 확인.
2. **단계 실행:** 지정된 `[예정]` 단계만 범위 이탈 없이 구현(다른 단계 무단 착수 금지).
3. **자동 검증 (0오류 · 0경고):**
   ```bash
   npm run verify
   npm run qa:deep
   npm run coverage && npm run blind-log
   ```
   *(단일 명령 10분 타임아웃 방지를 위해 `npm run verify`, `npm run qa:deep`, `npm run coverage`는 분리 실행 권장)*
4. **독립 3인 읽기 전용 감사:** `iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer` 전원 `PASS` 확인.
5. **문서 동기화 및 아카이브 이관:**
   * 완료된 단계의 상세 명세·보고서·감사 기록을 `docs/archive/ROADMAP_STAGE<N>.md`로 무손실 이관.
   * 활성 `docs/PLAN_*.md`에서 완료 장 본문을 제거해 아카이브 링크로 치환(미완료/차기 이관 사항은 활성 계획서에 유지·반영).
   * `PROJECT_GUIDE.md` 수치·아카이브 인덱스·6장 상태 갱신(코퍼스 총량 변동 시 `README.md` 동기화).
6. **커밋 · 푸시 및 보고:** `git push origin main` 후 최종 결과와 차기 이관 제안을 사용자에게 보고.
