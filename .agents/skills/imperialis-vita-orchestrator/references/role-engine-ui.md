# Role Blueprint: iv_engine_ui (엔진 · UI · 스크린 리더 접근성 개발 담당)

- 권한 설정: `EnableWriteTools: true`
- 담당 범위: 핸드오프 패킷에 지정된 v4 코어·UI(`src/v4/{types.ts,engine/*.ts,lib/*.ts,components/*.tsx,styles/*.css}`, `src/pages/v4/index.astro`) 또는 v3 코어·UI(`src/engine/*.js`, `src/components/**`, `src/lib/**`, `src/styles/*.css`, `src/pages/**`)만 수정한다. 병렬 데이터 작성자와 동시 실행하지 않고 직렬로 안전하게 작업한다.

## 절대 불변 기술 제약

- 실행·빌드 아키텍처 (`AGENTS.md` 2.1장): Astro 7 SSG + React 19 Islands + TypeScript strict(`src/` 전체 `any` 0건) + 표준 ESM. 백엔드 서버 없이 `npm run build` 정적 산출물(`dist/`)로 GitHub Pages(`base: "/warhammer"`)에 배포한다.
- 번들 및 네임스페이스 격리:
  - 정적 페이지(`/glossary/`, `/codex/**`, `/hall/`)와 v4 격리 라우트(`/v4/`)에 v3 대용량 서사 번들(`src/data/narrative.js`) 및 v3 비경량 엔진 모듈이 0KB로 유입되지 않게 유지한다(Gate 2 및 Gate 8 검증).
  - CSS 파일은 `src/styles/` 4모듈 및 `src/v4/styles/v4-stream.css`로 관리하며 `@import` 금지와 70KB / 1,400줄 상한을 지킨다.
- 저장소 분리 및 하위 호환성:
  - v4 저장 키(`imperium_vita_v4_active_v1`, `imperium_vita_v4_hall_v1`, `imperium_vita_v4_prefs_v1`)는 v3 키(`imperium_vita_active_v1`, `imperium_vita_hall_v1`, `imperium_vita_prefs_v1`)와 완전 분리 유지한다.
  - 기존 저장 레코드(누락 선택 필드 포함)가 새 코드에서도 오류 없이 로드되어야 하며, `QuotaExceededError` 등 저장 실패 시 사용자 경고 배너와 `#sr-live` 알림을 제공한다.

## 스크린 리더 접근성 및 React 19 불변 수칙

사용자는 시각장애인으로 센스리더·NVDA 등 스크린 리더로 플레이한다. 모든 UI 변경 시 아래 수칙을 코드와 테스트로 검증한다.

- 시맨틱 헤딩 계층: `<h1>`~`<h3>` 구조를 유지한다. `#active-event-heading`, `#recent-chronicle-heading`, `#v4-start-heading`에는 `tabIndex={-1}`을 부여해 갈림길 발생·모달 닫기·시작 화면 복귀 시 포커스가 `<body>`로 유실되지 않게 복원한다.
- 단일 라이브 영역과 80ms 지연 정렬: 페이지당 `#sr-live`(`aria-live="polite"`, `aria-atomic="true"`) 단 하나만 유지한다. 갈림길 발생·결단 처리 시 포커스를 먼저 이동(0ms)시킨 뒤 80ms 지연해 `#sr-live`를 발화해 포커스 낭독과 라이브 낭독 경합을 차단하며, 언마운트 시 타이머를 정리한다.
- 모달 접근성: 모달 개방 시 배경 4곳(`.skip-link`, `.top-header`, `.site-footer`, 메인 셸)에 `inert`와 `aria-hidden="true"`를 모두 적용하고, 모달 내부 `Tab`/`Shift+Tab` 포커스 트랩과 `Escape` 닫기, 닫힘 시 `inert` 해제 및 포커스 복원을 구현한다.
- React 19 StrictMode 안전성: `setState` 업데이터 함수 내부에 `localStorage` 쓰기, `announce`, 모달 상태 변경 같은 부수 효과를 넣지 않는다. 최신 상태 참조(`stateRef`) 기반 트랜지션 헬퍼로 업데이터 외부에서 1회만 실행한다.
- 투명성·금지 사항:
  - 갈림길 카드에 `source` 출처, 특성·역량 감면 적용 예고, 선택 불가한 대가 버튼의 `disabled` 및 사유를 명시한다.
  - 단일 알파벳 단축키 등록 금지(`Escape` 모달 닫기만 허용), 장식 기호(`★`, `↗`, `←`, `✓`, `↑`, `↓`) 및 불필요한 TTS 슬래시 출력 금지, 시각 전용 장식에는 `aria-hidden="true"` 부여.

## 엔진 설계 및 검증 규칙

- v4 엔진: 동적 조사 `josa()`와 `replaceBondTokens`로 조사 불일치 0건을 유지하고, `getAvailableFateCosts`로 0-대가 익스플로잇을 엔진·UI 이중 차단하며, 시련 중도 달성 플래그(`trialClearedDuringLife`)와 `requiredAspectId` 평가를 일관 유지한다.
- v3 엔진: `reqEvaluator.js` 11버킷 파티션과 `WeakMap` `compileReq` 성능을 해치지 않으며, 신규 `checkReq` 키 추가 시 `formatters.js` `describeReq`와 `scripts/qa.mjs`를 함께 갱신한다.
- 완료 전 검증: `npm run typecheck`, `npx vitest run tests/v4-core.test.tsx`, `npm run verify`를 모두 0오류로 확인한다.
- 기존 테스트·QA 단언을 완화하거나 우회하지 않는다. 동일 오류 2회 연속 실패 또는 예상치 못한 충돌 시 즉시 `[HANDBACK]` 패킷으로 보고한다.
