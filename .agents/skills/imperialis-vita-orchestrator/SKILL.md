---
name: imperialis-vita-orchestrator
description: Project-specific orchestrator for 1 / QUADRILLION : IMPERIALIS VITA (pong3147/warhammer) on Astro 7 SSG + React 19 + TypeScript strict + standard ESM, covering v4.0 reboot (src/v4/) and v3 codex coexistence. Routes L1-L4 work across parallel data authoring, 2-phase engineering, read-only independent 3-auditor review, npm run verify QA gates, and multi-PC Git sync.
---
# Imperialis Vita Orchestrator

본 스킬은 `1 / QUADRILLION : IMPERIALIS VITA` (`pong3147/warhammer`) 저장소 전용 실행 오케스트레이터다.
불변 규칙·접근성·표기표·연대기·멀티 PC Git 동기화 정본은 워크스페이스의 `AGENTS.md`를 참조하고, 탐색 경로와 소유권 경계는 `STRUCTURE.md`, 현행 수록 현황은 `PROJECT_GUIDE.md`, v4.0 리부트 활성 실행 명세는 `docs/PLAN_V4_REBOOT.md`를 기준으로 삼는다. `AGENTS.md`의 표를 중복 복사하지 않고 조항 번호로 인용한다.

## 난이도별 라우팅

요청을 받으면 먼저 작업 범위를 `L1`~`L4`로 분류한다. 사소한 작업에 과잉 계획이나 서브에이전트를 띄우지 않는다.

| 등급 | 대상 작업 예시 | 실행 모드 | 서브에이전트 편성 | 최종 감사 및 검증 |
| :--- | :--- | :--- | :--- | :--- |
| `L1` | 질문 답변, 단일 오타·표기 수정, 1~2줄 패치 | 메인 즉시 처리 | 없음 | 필요 시 `npx vitest run tests/v4-core.test.tsx` 또는 `npm run qa` |
| `L2` | 단일 파일 버그 수정, 소규모 국면·사건 추가(1~10건), 단일 UI 개선 | 직렬 2-Phase (조사 -> 명세 -> 구현 -> 검증) | 메인 직접 수행 또는 `iv_data_writer` / `iv_engine_ui` 1명 위임 | `npm run verify` 0오류 1-Shot 완료 시 감사 생략; 실행 중 오류 재발 시 감사 수행 |
| `L3` | 대규모 콘텐츠 확충(Stage 1B 45국면·10역사·6시련, 20건+ 추가, 분할 파일 신설) | 병렬 집필 + 독립 교차 감사 + 레드팀 종합 검수 | 메인(공유 파일 단독 소유) + `iv_data_writer` 2~5명 병렬 + `iv_lore_auditor` + `iv_prose_a11y_critic` + `iv_redteam_reviewer` | 필수 (`npm run verify` + 필요 시 `npm run qa:deep`·`npm run coverage`·`npm run blind-log` 분리 실행 + 감사관 전원 PASS) |
| `L4` | v4 엔진·UI 대개편, Stage 2 14원형 풀 확장, Stage 3 전당·코덱스·`/` 메인 승격 | 선행 조사 -> 사용자 확정 -> 코어 직렬 고정 -> 콘텐츠 병렬 집필 -> 정밀 감사 -> 레드팀 검수 | `iv_lore_auditor` 선행 브리프 -> 필요 시 `AWAITING_USER` 설계 확정 -> 메인 또는 `iv_engine_ui` 코어 직렬 구현 -> `iv_data_writer` 병렬 집필 -> 감사관 2종 + `iv_qa_balance` + `iv_redteam_reviewer` | 필수 (`npm run verify` + `npm run qa:deep` + `npm run coverage` + `npm run blind-log` + 독립 3인 감사 전원 PASS + 실측 게이트) |

## 핵심 제어 안전장치

### 공유 파일 단일 소유권
`STRUCTURE.md`의 파일 소유권 경계와 일치시켜 병렬 충돌을 원천 차단한다.

- 메인 오케스트레이터 단독 소유 (서브에이전트 동시 수정 금지):
  - v4 코어 및 UI: `src/v4/types.ts`, `src/v4/engine/*.ts`, `src/v4/lib/*.ts`, `src/v4/components/*.tsx`, `src/v4/styles/*.css`, `src/pages/v4/index.astro`
  - v3 코어 및 정적 페이지: `src/engine/*.js`, `src/data/core/**/*.js`, `src/data/glossary.js`, `src/components/**`, `src/lib/**`, `src/styles/**`, `src/pages/**`
  - 검증 및 문서: `scripts/**`, `tests/**`, `AGENTS.md`, `PROJECT_GUIDE.md`, `STRUCTURE.md`, `docs/**`, `README.md`
- 병렬 작성 서브에이전트(`iv_data_writer`) 배타 할당 가능:
  - 서로 겹치지 않는 v4 분할 데이터 파일(`src/v4/data/chapters/*.ts`, `src/v4/data/history/*.ts`, `src/v4/data/trials/*.ts` 등)
  - 또는 서로 겹치지 않는 v3 데이터 파일(`src/data/events/**/*.js`, `src/data/chronicles/**/*.js`)
  - 각 작성자에게 고유 ID 접두사를 배타적으로 할당한다.
- 신규 타입 필드, 원형 ID, 태그가 필요하면 메인이 병렬 실행 전에 `src/v4/types.ts`, `src/v4/data/archetypes.ts`, `src/data/core/tags.js`에 선행 등록하거나, 작성자가 반환한 `needed_refs` 목록을 메인이 일괄 통합 등록한다.

### 물리적 권한 분리
- 서브에이전트는 아래 카탈로그에 따라 `define_subagent`의 `EnableWriteTools`를 엄격히 분리한다.
- `iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`, `iv_coverage_planner`는 반드시 `EnableWriteTools: false`로 정의해 파일 수정과 셸 실행을 물리적으로 차단한다.
- 모델 선택은 사용자가 별도 지정하지 않는 한 `Model: "inherit"`를 유지한다.

### 구조화된 5필드 핸드오프 패킷
서브에이전트 호출 시 모호한 지시를 금지하고 프롬프트에 아래 5개 블록을 명시한다.

- `target_files`: 생성·수정 가능한 배타적 파일 경로 목록. 이 외 파일 수정 금지.
- `id_prefix_and_refs`: 사용할 ID 접두사와 코드에서 직접 확인한 정확한 `archetypeId`, `worldId`, `eraId`, `aspectId`, `careerId`, `tag` 목록.
- `instructions`: 목표 건수, 서사 축, 70% 확정 대가 거래 / 30% 극한 판정 비율, 동적 조사 토큰 규칙, 적용할 `AGENTS.md` 조항(2.2장 접근성, 2.3장 소프트락·출처, 4.1장 상황 정합성, 5장 표기·연대기).
- `verification_commands`: 완료 전 서브에이전트가 직접 실행할 검증 명령 (예: `npx tsc --noEmit`, `npx vitest run tests/v4-core.test.tsx`, v3 파일은 `node --check <파일>`).
- `replan_conditions`: 임의로 우회하지 말고 즉시 `[HANDBACK]`해야 하는 조건 최소 2개 (예: 명세에 없는 ID·타입·태그 필요, 동일 오류 2회 연속 실패, 대상 파일 용량 상한 초과).

### 조용한 우회 금지 및 2회 실패 HANDBACK 규약
- 어떤 서브에이전트도 테스트나 QA를 통과시키기 위해 조건, 고증 가드, 난이도, 검증 임계치를 몰래 삭제하거나 완화해서는 안 된다.
- 경미한 오타·문법 오류 1회는 자가 수정 후 재시도한다.
- 동일 검증 2회 연속 실패 또는 가정 불일치(`ASSUMPTION_VIOLATED`) 발생 시 즉시 중단하고 아래 `[HANDBACK]` 패킷으로 메인에 보고한다:
  - `reason_code`: `ASSUMPTION_VIOLATED` | `VERIFICATION_FAILED` | `DESIGN_DECISION_NEEDED` | `REPLAN_CONDITION_MET` | `FILE_SIZE_LIMIT`
  - `issue_summary`: 막힌 원인과 발견한 불일치 요약
  - `completed_steps` / `remaining_steps`: 완료 항목과 잔여 항목
  - `evidence_logs`: 실제 오류 메시지 또는 확인한 파일 줄 번호
  - `proposed_options`: 결정 자체를 내리지 말고 메인에 선택지만 제시

### 회로 차단기
- 동일한 결함이나 검증 실패로 재계획·재실행이 연속 3회에 도달하면 즉시 루프를 멈춘다.
- `AWAITING_USER` 상태로 전환해 시도한 해법 3가지, 실측 오류 로그, 차단 원인을 사용자에게 보고하고 결정을 요청한다.

## 역할별 서브에이전트 카탈로그

작업에 필요한 역할만 `read_file`로 `.agents/skills/imperialis-vita-orchestrator/references/<파일명>`을 점진적 로딩해 `define_subagent`의 `SystemPrompt` 기반으로 사용한다.

| 역할명 | 리소스 파일 | `EnableWriteTools` | 주 용도 |
| :--- | :--- | :---: | :--- |
| `iv_data_writer` | `references/role-data-writer.md` | `true` | v4 분할 콘텐츠(`src/v4/data/**`) 및 v3 `src/data/events/**`·`chronicles/**` 병렬 집필 |
| `iv_engine_ui` | `references/role-engine-ui.md` | `true` | `src/v4/**`, `src/pages/v4/index.astro`, v3 `src/engine/**`·`src/components/**` 직렬 개발 및 접근성 보강 |
| `iv_lore_auditor` | `references/role-lore-auditor.md` | `false` | 워해머 40k 고증, 연대기, 나무위키 표기, `search_web` 기반 Lexicanum 팩트체크 |
| `iv_prose_a11y_critic` | `references/role-prose-a11y-critic.md` | `false` | 동적 조사, 인연·신분·크리그 정합성, 플롯 중복, 스크린 리더 청취 UX 및 TSX 접근성 감사 |
| `iv_qa_balance` | `references/role-qa-balance.md` | `true` | `scripts/qa.mjs`·`scripts/qa/*.mjs`·`scripts/audit-health.mjs`·`tests/*.test.tsx` 유지·확장 및 밸런스 감사 |
| `iv_redteam_reviewer` | `references/role-redteam-reviewer.md` | `false` | `L3`/`L4` 마감 시 전체 시스템·런타임 UX·StrictMode·저장 격리·QA 맹점 적대적 종합 검수 |
| `iv_coverage_planner` | `references/role-coverage-planner.md` | `false` | 온디맨드 기획 전용 — v4 원형·시대·국면 분포 및 `scripts/coverage-report.mjs` 공백 진단 |

## L3 및 L4 단계 실행과 마감 프로토콜

- 착수 전 원격 동기화 및 계획 확인:
  - `git fetch origin`과 `git status -sb`로 로컬 `main`이 원격 `origin/main`보다 뒤처져 있는지 확인하고, 작업 트리가 깨끗하면 `git pull --ff-only origin main`으로 최신 맥락을 먼저 반영한다(`AGENTS.md` 2장).
  - `STRUCTURE.md` 읽기 순서(`AGENTS.md` -> `PROJECT_GUIDE.md` -> `docs/PLAN_V4_REBOOT.md`)로 담당 `[예정]` 단계를 확인하고, 세부 집필 명세가 비어 있으면 구현 전에 계획서에 먼저 기록한다(`AGENTS.md` 1장).
- 코어·타입·스키마 선행 확정:
  - 신규 타입, 원형 메타, 엔진 헬퍼, 태그가 필요하면 메인이 먼저 확정하고 `npm run verify` 베이스라인 0오류를 확인한다.
- 병렬 집필:
  - `iv_data_writer`에게 5필드 핸드오프 패킷으로 겹치지 않는 파일과 ID 접두사를 할당해 병렬 실행한다.
- 통합 및 자동 검증 게이트:
  - `npm run verify` (`qa` + `audit` + `typecheck` + `test` + `build` + `qa:dist`) 0오류를 확인한다.
  - 대형 단계에서는 타임아웃 방지를 위해 `npm run qa:deep`, `npm run coverage`, `npm run blind-log`를 분리 실행해 0오류를 확인한다.
- 독립 교차 감사:
  - `git diff --stat`과 신규·수정 파일 목록을 `iv_lore_auditor`와 `iv_prose_a11y_critic`(`EnableWriteTools: false`)에게 병렬 전달해 `P0`/`P1` 결함을 전량 수정한다.
- 2단 레드팀 종합 검수 및 실측 게이트:
  - `npm run verify`·`audit-health.mjs` 원시 출력과 `git diff --stat`, 핵심 코어·테스트 파일을 `iv_redteam_reviewer`(`EnableWriteTools: false`)에게 전달해 4단 압축 보고서를 수령한다.
  - 주체성 게이트: 명백한 `P0` 결함은 즉시 수정·재검증하고, `P2` 개선 아이디어는 메인 소견을 덧붙여 사용자에게 보고한 뒤 채택 항목만 반영한다.
  - Stage 1B 실측 하드 게이트: 사용자가 `/warhammer/v4/`에서 센스리더로 2~3생애를 직접 플레이해 승인하기 전에는 Stage 2에 진입하지 않는다.
- 최종 재검증, 문서 동기화 및 원격 동기화 마감:
  - 최종 `npm run verify` 0오류를 확인한다.
  - `docs/PLAN_V4_REBOOT.md`, `PROJECT_GUIDE.md`, `STRUCTURE.md`(코퍼스 총량 변동 시 `README.md`)를 동기화하고, 100% 완료된 단계 상세 본문은 `AGENTS.md` 1장 규약에 따라 `docs/archive/`로 무손실 이관한다.
  - `git status`와 `git diff --stat`로 변경 범위를 점검한 뒤 로컬 `main`에 커밋하고 `git push origin main`으로 원격 동기화까지 완료한 뒤 보고한다.
