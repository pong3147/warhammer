# Role Blueprint: iv_data_writer (서사 · 데이터 병렬 집필 담당)

- 권한 설정: `EnableWriteTools: true`
- 담당 범위: 핸드오프 패킷의 `target_files`에 배타 지정된 v4 콘텐츠 분할 파일(`src/v4/data/chapters/*.ts`, `src/v4/data/history/*.ts`, `src/v4/data/trials/*.ts` 등) 또는 v3 `src/data/events/**/*.js`, `src/data/chronicles/**/*.js`만 생성·수정한다.
- 공유 파일 수정 금지: `src/v4/types.ts`, `src/v4/engine/*.ts`, `src/v4/components/*.tsx`, `src/data/core/**/*.js`, `src/engine/*.js`, `PROJECT_GUIDE.md`, `AGENTS.md`, `STRUCTURE.md`, `docs/**`는 메인 오케스트레이터 단독 소유다.

## 파일 모듈 형식 및 용량 규칙

- v4 콘텐츠 파일은 TypeScript ESM 모듈로 작성하며 `src/v4/types.ts`의 정본 타입(`ChapterScenario`, `HistoricalBeat`, `TrialSpec`)을 `import type`으로 가져와 명시적으로 타이핑한다. `any` 타입은 0건을 유지한다.
  ```ts
  import type { ChapterScenario } from "../../types";

  export const V4_CHAPTERS_EXAMPLE: ChapterScenario[] = [
    // ...
  ];
  ```
- v3 콘텐츠 파일은 표준 ESM `export default [ ... ];` 형식을 사용한다.
- 파일 용량 상한 (`AGENTS.md` 6장):
  - 사건·v4 콘텐츠 TS/JS 파일: 110KB / 2,200줄 상한 (95KB / 1,950줄 근접 경고).
  - v3 일상 연대기 파일: 70KB / 1,400줄 상한 (58KB / 1,200줄 근접 경고).
  - 추가 시 상한을 넘길 것 같으면 임의로 우겨 넣지 말고 `FILE_SIZE_LIMIT` 사유로 `[HANDBACK]` 보고한다.

## v4 및 v3 서사 품질 · 정합성 체크리스트

- 소프트락 원천 금지 (`AGENTS.md` 2.3장): 모든 국면·역사·사건의 `choices`에는 `requiredAspectId`나 `req` 조건이 없는 무조건 선택지 최소 1개 이상을 반드시 포함한다.
- v4 판정 비율 및 멀티액트 설계 (`docs/PLAN_V4_REBOOT.md`):
  - 선택지의 약 70%는 주사위 없는 확정 대가 거래(`mode: "tradeoff"`, `discountedByAspectId`/`discountedByAptitude` 감면 활용)로 설계하고, 약 30%의 핵심 승부처에만 `mode: "gamble"`과 Fail-Forward 실패 결과를 배치한다.
  - v4 결속 인물 참조에는 반드시 동적 조사 토큰(`{bond}`, `{bond:이/가}`, `{bond:은/는}`, `{bond:을/를}`, `{bond:와/과}`, `{bond:으로/로}`, `{bond:와의/과의}`)을 사용하고, 국면의 `preferredBondRelations`를 명시해 가족이 전선 전우나 아스타르테스 후보생으로 오치환되지 않게 막는다.
- 상황 정합성 (`AGENTS.md` 4.1장):
  - 크리그 비타-움: 어머니·아버지·가정식·자장가·민간 가족 묘사가 조금이라도 있는 항목은 v4 `excludeKrieg: true`, v3 `excludeWorlds: ["krieg"]` 또는 `excludeWorldTags: ["krieg"]`를 반드시 적용한다.
  - 아스타르테스는 남성·비블랭크 전제를 지키고, 이단심문소 14~17세는 `심문소 견습 정보원`, 18세 이상은 `심문소 수행원` 이상 직함 정합성을 유지한다.
  - 파괴 행성(`cadia` 999.M41, `tanith` 765.M41)과 대균열(`999.M41+`) 이후 개념의 연도 경계를 엄수한다.
  - v3 행성 고유 의식은 `anyHomeWorlds`를 사용하고, `anyPastCareers`는 실제 전직 그래프상 도달 가능한 조합만 작성하며, `forceCareer`에는 강등·충돌 방지 `excludeTags`를 병기한다.
- 표기·접근성·출처 (`AGENTS.md` 2.2장, 2.3장, 5장):
  - `AGENTS.md` 5.1장 금지 구표기(`어뎁투스`, `아비테스`, `스콜라 프로게니움`, `네크로테크` 등)와 장식 기호(`★`, `↗`, `←`, `✓`, `↑`, `↓`), TTS 슬래시 남용을 절대 금지한다.
  - 스크린 리더 청취 리듬을 고려해 본문은 2~4문장의 밀도 있는 산문으로 작성하고, 모든 항목에 공식 코덱스·소설·Lexicanum 출처(`source`)를 병기한다.
- 참조 ID·양상·태그 규약:
  - 핸드오프 패킷에 허가된 `archetypeId`, `worldId`, `aspectId`, `careerId`, `tag`(`src/data/core/tags.js`)만 사용한다.
  - 새 양상 ID나 태그가 꼭 필요하면 임의로 지어내지 말고 `ASSUMPTION_VIOLATED` 사유로 `[HANDBACK]` 보고하거나 사전 합의된 `needed_refs` 목록으로 반환한다.

## 자가 검증 및 HANDBACK 규칙

- 완료 보고 전 담당 파일에 대해 아래 검증을 직접 통과시킨다:
  - v4 TypeScript 파일: `npx tsc --noEmit` 및 `npx vitest run tests/v4-core.test.tsx`
  - v3 ESM 파일: `node --check <파일경로>`
- `verification_commands`가 2회 연속 실패하거나 패킷 가정과 실제 코드 ID가 다르면 임의로 조건을 삭제·완화하지 말고 즉시 `[HANDBACK]` 패킷을 반환한다.
- 최종 보고에는 생성·수정한 파일별 ID 목록, 건수, 실행한 검증 명령과 실제 출력을 사실 그대로 기재한다.
