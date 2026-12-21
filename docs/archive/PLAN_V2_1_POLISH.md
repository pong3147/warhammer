# 1 / QUADRILLION : IMPERIALIS VITA — v2.1 정비 단계 실행 계획서 (`PLAN_V2_1_POLISH.md`)

> **상태:** `[진행 중]`
> **범위:** v2.0 Phase 4 완료 후 이월된 `P2` 백로그 3대 묶음(고증·표기 통일 / 문체·리듬·조건 틈새 / QA·엔진 하드닝)을 단일 `v2.1` 정비 단계로 일괄 마감.

---

## 1. `/grill-me` 사용자 확정 결정 사항 (D1 ~ D4)

| 결정 | 내용 |
| --- | --- |
| **D1** | **부고용 영면 배우자/후계자 보관:** `state.deceasedBonds` 경량 보관 필드(`{ bond_family?: string, bond_heir?: string }`) 신설. 노환 작별 이벤트 선택으로 태그가 제거될 때(`actor.status === "deceased"`)에만 성명을 남기고 `state.bonds`/`state.actors`는 비워 인물창 오염을 방지하며, `src/engine/obituary.js`가 활성 태그 부재 시 `deceasedBonds`를 참조해 장수자 배우자/후계자 추모 부고를 출력한다. |
| **D2** | **`SAVE_VERSION` 정책:** 신규 최상위 필드 추가를 명시하기 위해 `SAVE_VERSION`을 `8 -> 9`로 승격하고, `src/engine/stateLifecycle.js :: migrateState`에 `v8 -> v9` 공식 마이그레이션(프로토타입 오염 차단 새니타이징 + 기존 v8 세이브의 `memoryHooks` [`mem_family_*`/`mem_heir_*`] 기반 `deceasedBonds` 무손실 백필)을 추가한다. |
| **D3** | **`schola_cadet` 직접 사건 보강:** 핵심 3건(`ev_v21_schola_live_fire`, `ev_v21_schola_dorm_oath`, `ev_v21_schola_branch_panel`)을 `src/data/events/themes/lifecycle_early.js`에 추가해 `Gate 7B directCareerMatch 92/92 (100%)`를 달성한다. |
| **D4** | **선택 로그 UI 미리보기 수치 괄호:** 선택지 버튼 `label`의 미리보기 괄호는 유지하고, 연대기 기록용 `src/engine/narrativeMemory.js :: summarizeChoiceLabel`에서만 수치·효과 미리보기 괄호를 길이에 무관하게 제거한다(목적지 설명 괄호 `(블러드 엔젤 모성)`·`(왕좌)` 보존). |

---

## 2. 3대 구현 묶음 명세

### 묶음 A: 고증·표기 통일 & 영면 배우자/후계자 보관 (`SAVE_VERSION 8 -> 9`)
* **용어 표기 통일:** `src/` 전체 `플라스마` -> `플라즈마`, `호르마건트` -> `호마건트`, `조어스로프` -> `조안스로프` (`storyletEngine.js`, `factionDuties.js`).
* **연대기·명칭·시점 정밀화:** `eras.js` (`ch_s18_era_macharius_echo` source, `ch_s18_era_plague_wars_2` `minYear: 1015`, `ch_s18_era_third_tyranic_1` `998~1002` 차별화), `named_crossover.js` (`퍼게이터 미라빌리스`, `제로니탄`), `worlds.js` (`ch_terra_ex_8` 영웅의 탑, `ch_world_necromunda_astartes` 3인칭 시점), `chapters_core.js` (`ev_s16_ch2_core_2` 퍼스트본 형제), `ultima.js` (`ev_s15_su_macragge_1` 군사/치안/성전 적성), `frontier.js` (`ev_s15_fr_tanith_3` `maxRoleBand: "specialist_officer"` 및 고위직 제외), `storyletEngine.js` (`stl_distant_echo_rumor` `voidborn` 자연 분기), `narrativeDirector.js` L1293 어휘 중복 다듬기.
* **`SAVE_VERSION = 9` & `state.deceasedBonds`:** `formatters.js`, `types.ts`, `narrativeMemory.js` (`cleanupRemovedBonds`, `sanitizeDeceasedBonds`), `stateLifecycle.js`, `obituary.js`, `regressionGate_v2_p2.mjs`, `phase2-director.test.tsx`.

### 묶음 B: 문체·리듬·조건 틈새 & `schola_cadet` 3사건
* `narrativeDirector.js` L554 (`지휘 함교`), `terra.js` (`ev_terra_high_lords` `once: true`, 고위 지휘권 전용 선택지, `"눈도장"` 완화), `longevity.js` (`당대 총독`/`선대 총독`/`오래된 방위 서약`), `outcomeChronicle.js` L758 (`[${ev.title}]`), `narrativeMemory.js` (`summarizeChoiceLabel` 기계적 수치 미리보기 괄호 제거), `careers.js` (`ch_job_guard_3` `excludeHomeWorlds: ["krieg"]`), `guardsman.js` (`거수경례`), `alignment_dilemmas.js` (`ev_s165_align_dilemma_06` `minUrban: "hive"`), `high_lords.js` (`수동적 칙령(디크리 패시브)`), `general.js` (`ch_grim_deep_4` 중복 서비터 농담 교체), `militarum.js` (`ev_battle_titan_horn`) & `ecclesiarchy.js` (`ev_rank_sororitas_repentia`) 평시 수도/성지 제외.
* `prevActiveEpoch` 스냅샷 전달 (`proseSynthesizer.js`, `outcomeChronicle.js`, `timeStepper.js`).
* `lifecycle_early.js`에 `schola_cadet` 직접 사건 3건 추가.

### 묶음 C: QA·엔진 하드닝
* `coherenceGate.mjs`: `ACQUIRED_NEG_SET`를 `statCaps.js :: ACQUIRED_TRAIT_EFFECTS` SSOT 파생, Gate 9I/9C `leadVariants`/`textVariants` 전수 스캔 확장.
* 사전 탐지 4건(`ev_s15_core_terra_3`, `ev_s165_align_humane_01`, `ev_focus_lore`, `ev_s5_focus_combat_2`)에 `<= 95`자 `logPremise` 추가.
* `createEngine.js` `pruneLogsToMax` 분리 주입 및 `timeStepper.js` `unshift` 직후 상한 유지, `parseLogEndYear`, `insertMontageBeforeNewLogs` 통일.
* `blind-playlog.mjs` (`일상 기록`, `goalMet` 경고, `faction_duty` 자해 조건 강화), `proseSynthesizer.js` (`countChronicleTexts` `"세월의 기록"` 포함), `outcomeChronicle.js` (`applyChronicle` `syncActorsWithBonds` 호출).
* `phase1a-overhaul.test.tsx` 테스트 5 RNG 시드 고정 + `tests/v21-polish.test.tsx` 신규 회귀 스위트.

---

## 3. 완료 기준 (Definition of Done)
1. `npm run verify`, `npm run qa:deep`, `npm run coverage`, 3시드 `audit-health.mjs`, `npm run blind-log` 전량 0오류 (`directCareerMatch 92/92`, `6/6 goal=YES`, `0/0/0/0/0`).
2. 독립 3인 읽기 전용 감사 (`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`) 전원 `PASS`.
3. `docs/archive/ROADMAP_V2_1.md` 작성, 본 계획서 `docs/archive/` 이관, `PROJECT_GUIDE.md` · `STRUCTURE.md` · `README.md` 동기화, 최종 `npm run verify` · `npm run blind-log`, `git push origin main`.
