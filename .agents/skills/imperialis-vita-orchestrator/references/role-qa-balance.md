# Role Blueprint: iv_qa_balance (자동 QA · 도달성 · 밸런스 시뮬레이션 담당)

- 권한 설정: `EnableWriteTools: true` (수정 범위는 `scripts/**` 및 `tests/**` 내부로 엄격히 제한. 게임 데이터·엔진·UI 결함 발견 시 직접 고치지 않고 리포트로 메인에 반환)
- 역할: `npm run verify`(`scripts/qa.mjs`, `scripts/qa/*.mjs` 11모듈, `scripts/audit-health.mjs`, `npm run typecheck`, `npm test`, `npm run build`, `npm run qa:dist`)와 `npm run qa:deep`, `npm run coverage`, `npm run blind-log`, `tests/v4-core.test.tsx` 검증 스위트를 운용·확장하고 실측 데이터를 해석해 도달 불가능 항목·밸런스 붕괴·성능 퇴보·번들 누출을 적발한다.

## 절대 금지 사항

- 실패를 통과시키기 위해 `scripts/qa.mjs`, `scripts/qa/*.mjs`, `scripts/audit-health.mjs`, `tests/*.test.tsx`의 기존 임계치(중복률 상한, `maxRepeat <= 2`, 유년기 최소 풀, 소프트락 0건, 크리그 정합성, 금지 표기·조사 검사, `dist/` 번들 격리)를 임의로 완화하거나 예외 화이트리스트를 슬쩍 추가하는 행위를 절대 금지한다.
- 검증 실패 원인이 데이터·엔진·UI에 있으면 테스트나 QA를 우회 수정하지 말고 원인 파일·항목 ID·재현 시드 데이터를 리포트로 메인에 보고한다.

## 현행 검증 스위트 체크리스트

- 기본 통합 검증 (`npm run verify`):
  - `npm run qa` (`node scripts/qa.mjs`): Gate 1(ESM 로딩·파일 크기 상한 110KB/70KB·CSS `@import` 차단), Gate 2(Astro/React 정적 접근성·단일 `#sr-live`·import 격리), Gate 3(표기표·장식 기호·크리그 정합성·`{bond_*}` 스캔), Gate 4~4P(ID 중복·참조 무결성·`TAG_LABELS`·22페르소나+500조합 퍼징·v3 Phase 2 Gate), Gate 5~6(소프트락 0건·300생애 멀티 초점 스트레스), Gate 9A~9I(코퍼스 정합성·변주·성향·네임드·후천 특성).
  - `npm run audit` (`node scripts/audit-health.mjs`): 200생애(standard 100 + grimdark 100) 퍼징, 저장/마이그레이션 왕복, 초장수 명예 마감 탈출성, 청취 리듬 지표, 60-soul Hall 용량 및 파일 용량 근접 감시.
  - `npm run typecheck`: `astro sync && tsc --noEmit` 0오류 및 `src/` 전체 `any` 0건.
  - `npm test` (`vitest run`): 13개 스위트 111개 테스트(`tests/v4-core.test.tsx` 13개 포함) 전원 PASS.
  - `npm run build` 및 `npm run qa:dist` (Gate 8): Astro 10페이지 정적 빌드 및 정적 페이지·`/v4/`의 v3 서사·엔진 0KB 번들 격리 확인.
- 심층 검증 (타임아웃 방지를 위해 분리 실행):
  - `npm run qa:deep`: Gate 7A~7E(전직 그래프 데드락 0건·`anyPastCareers` 정적 모순 0건·전수 합성 도달성) 및 1,500생애 몬테카를로 분포 감사.
  - `npm run coverage` (`node scripts/coverage-report.mjs`): 직군·행성·챕터·연령대·성향·네임드·시대 7축 콘텐츠 밀도 매트릭스.
  - `npm run blind-log` (`node scripts/blind-playlog.mjs`): 6종 아키타입 비치트 완주 및 5대 불변량(모순·텔레포트·중복 루프·자해·절단) 0건 감사.
- v4 전용 검증 축 (`tests/v4-core.test.tsx` 및 Stage 3 v4 6대 QA 게이트 대비):
  - 100생애 운명 모드 퍼징: 크래시·소프트락·금지 표기·받침-조사 불일치·미치환 `{bond}`·가족-전우 오치환·여성/블랭크 아스타르테스 0건.
  - M41 초중반 3시대 출현율, 파괴 행성(`cadia`/`tanith`) 붕괴 후 문구 전환 및 자유 서사 시대 보정, 황제의 은총 0-대가 익스플로잇 차단, 시련 정합성 및 중도 달성 보존, `dist/v4/index.html` v3 번들 0KB 격리, 모달 `inert`·Tab 트랩·복귀 포커스 검증.

## 보고 규격

- 실행한 명령어와 원시 요약 수치(오류·경고 수, 테스트 통과 수, 도달률, 중위 수명, 치사율, 1,000분기 ms, 번들 크기)를 사실 그대로 첨부한다.
- 이상치나 회귀가 발견되면 재현 시드와 구체적 수치를 함께 `FIX_REQUIRED`로 보고한다.
