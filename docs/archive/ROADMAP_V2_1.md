# 1 / QUADRILLION : IMPERIALIS VITA — v2.1 정비 단계 완료 보고서 (`ROADMAP_V2_1.md`)

> **상태:** `[완료]` (누적 100%)
> **원본 실행 계획서:** [`PLAN_V2_1_POLISH.md`](./PLAN_V2_1_POLISH.md)
> **선행 아카이브:** [`ROADMAP_V2_PHASE4.md`](./ROADMAP_V2_PHASE4.md)
> **최종 기준선:** `SAVE_VERSION = 9` · `EVENTS = 873` (`TIMELINE` 포함 `902`) · `CHRONICLES = 1,107` · `directCareerMatch = 92/92` · `Vitest 10파일 / 83테스트 PASS` · `blind-log 6/6 goal=YES (0/0/0/0/0)` · 독립 3인 감사 만장일치 **`PASS`**

---

## 1. `/grill-me` 사용자 확정 결정 사항 (D1 ~ D4)

| 결정 | 확정 내용 | 반영 위치 |
| --- | --- | --- |
| **D1** | **부고용 영면 배우자/후계자 보관 (`state.deceasedBonds`):** `{ bond_family?: string, bond_heir?: string }` 경량 필드 신설. 노환 작별 이벤트로 `actor.status === "deceased"`인 상태로 제거될 때만 성명을 이관하고, `state.bonds`/`state.actors`는 삭제해 인물창 오염을 차단. `obituary.js`가 활성 태그 부재 시 `deceasedBonds`를 참조해 영면 배우자/후계자 추모 에필로그를 출력. | `types.ts`, `narrativeMemory.js`, `obituary.js`, `v21-polish.test.tsx` |
| **D2** | **`SAVE_VERSION` 정책 (`8 -> 9`):** 공식 `v8 -> v9` 마이그레이션 추가(프로토타입 오염 키 제거 + 기존 v8 세이브의 `memoryHooks` [`mem_family_*`/`mem_heir_*`] 무손실 백필; 이미 `saveVersion >= 9`인 세이브는 재역백필 차단). | `formatters.js`, `stateLifecycle.js`, `narrativeMemory.js`, `regressionGate_v2_p2.mjs`, `phase2-director.test.tsx` |
| **D3** | **`schola_cadet` 직접 사건 3건 보강:** `ev_v21_schola_live_fire`, `ev_v21_schola_dorm_oath`, `ev_v21_schola_branch_panel` 추가 -> `Gate 7B directCareerMatch(events=92/92, chronicles=92/92)` 달성 (`TAG_LABELS=230` 유지). | `src/data/events/themes/lifecycle_early.js`, `v21-polish.test.tsx` |
| **D4** | **선택지 미리보기 수치 괄호 정책:** 버튼 `label`에는 플레이어 가독성을 위해 유지하고, 연대기 기록용 `summarizeChoiceLabel`에서만 기계적 수치/효과 미리보기 괄호를 길이에 무관하게 제거(목적지 설명 `(블러드 엔젤 모성)`·`(왕좌)` 보존). | `narrativeMemory.js`, `phase1a-overhaul.test.tsx`, `v21-polish.test.tsx` |

---

## 2. 구현 내역 요약 (3대 묶음 + Gate 9G · `centenarianOps.js` · 감사 P1/P2 전량 반영)

### 묶음 A — 고증·표기 통일 & `SAVE_VERSION 8 -> 9` / `deceasedBonds`
* **표기 통일:** `storyletEngine.js` (`조어스로프 -> 조안스로프`, `호르마건트 -> 호마건트`, `플라스마 -> 플라즈마`), `factionDuties.js` (`플라스마 -> 플라즈마`), `m41_early.js` (`복수심의 영혼 -> 복수의 영혼` + `phase4-coherence.test.tsx`), `named_crossover.js` & `characters.js` (`파라곤 워슈트 '퍼게이터 미라빌리스'(연옥)` 통일, `제로니탄`), `chronicles/worlds.js` (`히말라야 산맥 -> 히말라지아 산맥`, `이웃집`, `나무껍질에`, `ch_terra_ex_8` 영웅의 탑, `ch_world_necromunda_astartes` 3인칭 시점), `chronicles/careers.js` (`스프에서 -> 수프에서`), `glossary.js` (`generic_knight` 포함 무명 행성형 7종+보이드본 8종 현행화, `제국군에`).
* **연대기·시점 정밀화:** `chronicles/eras.js` (`ch_s18_era_macharius_echo` source, `ch_s18_era_third_tyranic_1` `998~1002` 차별화, `ch_s18_era_plague_wars_2` `minYear: 1015`), `named_crossover.js` (`ev_s19a_xover_creed_celestine` `998~999.M41 · 최후의 공방전`, `ev_s18_xover_cain_amberley` 연회 접근 `or` 게이트), `chronicles/arcs_named.js` (`ch_arc_lost_home` 카디아 `greatRift: true` / `ch_arc_lost_tanith` 타니스 `minYear: 765` 분리 -> `CHRONICLES=1,107`), `chapters_core.js` (`퍼스트본 형제로서`), `ultima.js` (`ev_s15_su_macragge_1` 군사/치안/성전 적성), `frontier.js` (`ev_s15_fr_tanith_3` `maxRoleBand: "specialist_officer"`), `storyletEngine.js` (`stl_distant_echo_rumor` `voidborn` 자연 분기), `worlds/terra.js` (아스트로노미칸 `매일 백여 명씩`), `narrativeDirector.js` (`지휘 함교`, L1293 중복 어휘 정제).
* **`SAVE_VERSION = 9` & `deceasedBonds`:** `formatters.js`, `types.ts`, `narrativeMemory.js` (`cleanupRemovedBonds`, `sanitizeDeceasedBonds` — `options.allowMemoryBackfill` 및 `남긴` 앞 2어절/조사 포함 이름 무손실 추출 정규식), `stateLifecycle.js` (`createCharacter` 초기화, `prevSaveVer < 9` 백필 가드, `recentCentenarianOps` 새니타이징/중복 제거/6개 상한), `obituary.js` (영면 배우자/후계자 추모 에필로그, `유품과 반지를`, `stc_finder` 메카니쿠스 한정 및 핵심 직군 후순위 폴백, `잊힌`), `regressionGate_v2_p2.mjs` (`SAVE_VERSION ${Engine.SAVE_VERSION}` 출력 + v8->v9 마이그레이션 단언), `phase2-director.test.tsx`.

### 묶음 B — 문체·리듬·조건 틈새 & `schola_cadet` 3사건
* `worlds/terra.js` (`ev_terra_high_lords` `once: true` · 고위 지휘권 전용 선택지 · `"격식을 갖추어 예를 표한다"`, `ev_s15_core_terra_3` `logPremise`), `themes/longevity.js` (`당대 총독`/`선대 총독`/`오래된 방위 서약`), `outcomeChronicle.js` (`[${ev.title}]`, `syncActorsWithBonds` 호출, `buildQuietMontageText` `extraDeps` 전달).
* `chronicles/careers.js` (`ch_job_guard_3` `excludeHomeWorlds: ["krieg"]`), `chronicles/general.js` (`ch_grim_deep_4` 중복 서비터 농담 교체, `ch_s2_mechanicus_blood_1` `안정된 심장 박동처럼`), `careers/guardsman.js` (`거수경례`), `themes/alignment_dilemmas.js` (`ev_s165_align_dilemma_06` `minUrban: "hive"`), `careers/high_lords.js` (`수동적 칙령(디크리 패시브)`), `careers/militarum.js` (`ev_battle_titan_horn`) & `careers/ecclesiarchy.js` (`ev_rank_sororitas_repentia`) 평시 수도/성지 제외, `themes/lifecycle_early.js` (`ev_s4_youth_spire_debut` 의절 귀족·야만/죽음·도시 `sceneNeeds` 가드 + `schola_cadet` 3사건 추가 및 어순/표현 다듬기).
* `themes/alignment_axes.js` (`ev_s165_align_humane_01`), `themes/focus.js` (`ev_focus_lore`, `ev_s5_focus_combat_2`) `logPremise` 추가.
* `proseSynthesizer.js` (`activeEpochOverride` 지원, `countChronicleTexts` `"세월의 기록"` 집계 포함).

### 묶음 C — QA·엔진 하드닝, Gate 9G & `centenarianOps.js` LRU/변주
* **`scripts/qa/coherenceGate.mjs`:** `ACQUIRED_NEG_SET`을 `statCaps.js :: ACQUIRED_TRAIT_EFFECTS` SSOT에서 직접 파생, Gate 9I/9C가 `leadVariants`/`textVariants` 전수를 스캔하도록 확장.
* **`src/engine/createEngine.js` & `src/engine/timeStepper.js`:** `pruneLogsToMax` 분리 주입, `parseLogEndYear`, `insertMontageBeforeNewLogs` 최신순 정렬 및 `MAX_LOGS = 2,400` 상한 강제, `prevActiveEpoch` 스냅샷 전달, 150세+ `quietStartYear` 플러시 `flushEndYear`/`flushYears`/`formatYearSpanLabel`/`flushAge` 정확 보정(동일 연도 1년 클램프 + 다년 이월 범위 표기).
* **Gate 9G 근본 수정 (`timeStepper.js` + `named_crossover.js`):** `countTimelineNewNamed` 도입, 성역 범위(`anySegmenta && !anyWorlds`) `TIMELINE`이 `dispatchText` 보유 시 네임드 예산 초과 상태에서 `[은하 속보]`로 폴백(행성 고정 `anyWorlds` 대격변은 직접 발동 유지), `ev_s18_xover_cain_amberley` 연회 접근 게이트 추가 -> `mortalNamed p95=3/max=3`.
* **`src/engine/centenarianOps.js`:** `recentCentenarianOps` LRU 기반 최근 1~2개 차단 폴백 + 중복 제거로 `05`/`06` 블라인드 로그 3연속 반복(`duplicateLoops`) 완전 해소. `pickOpText(state, variants)`(`age + logs.length` 시드)로 5개 다빈도 작전 3종 도입 문구 변주 + `-어 내다` 5곳 띄어쓰기 통일(`dyn_cent_forbidden_codex` `ctx` 인자 누락 방지 포함).
* **`scripts/blind-playlog.mjs`:** `일상 기록` 중복 검사 반영, `faction_duty` 순수 자해 검사 강화, `goalMet === false` 경고 추가.
* **테스트:** `tests/phase1a-overhaul.test.tsx` RNG 시드 고정 + D4 기대치 동기화, **`tests/v21-polish.test.tsx`**(신규 8개 테스트: `SAVE_VERSION 9`/`v8->v9` 마이그레이션/오염 제거/`leadText` 2어절 성명/v9 재역백필 차단/`recentCentenarianOps` 정화, `deceasedBonds` 작별+부고, `schola_cadet` 3사건, D4 `summarizeChoiceLabel`, `activeEpochOverride`+`세월의 기록`+`voidborn`, `MAX_LOGS=2400`+LCG 결정론적 `sameYrSt`/`multiYrSt`, 성역 `TIMELINE` 폴백 vs 행성 고정 직접 발동, `centenarianOps` LRU 회전).

---

## 3. 최종 검증 스냅샷 (전 게이트 0오류)

| 검증 명령 | 결과 | 핵심 수치 |
| --- | :---: | --- |
| `npm run verify` (`qa` + `audit` + `typecheck` + `test` + `build` + `qa:dist`) | **EXIT 0** | `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=92 (+child)`, `CHAPTERS=9`, `CHARACTERS=28`, `TIMELINE=29`, `EVENTS=873` (역사 포함 `902`), `CHRONICLES=1,107`, `GLOSSARY=48`, `SAVE_VERSION 9`; `9A p95=0.0%, 3peat=0`, `9B 154/0`, `9C 0`, `9D 0`, `9E alignViol=0`, `9F fails=1808`, `9G ghost=0, mortalNamed p95=3/max=3`, `9H posTrait=70.0%, negTrait=60.0%, dutyZeroRoi=0, ellipsis=0`, `9I premises=902, choices=2830`; `audit seed=1882185038` (`retireExec=4/4`, `mortalOver300=0`, `nearLimit=0`); **`Vitest 10/10 files, 83/83 tests PASS`**; Astro **9페이지** 빌드 (3.27s) + Gate 8 (`codexOverviewJS=0KB`, `narrativeLeaks=0`, `engineLeaks=0`) |
| `npm run qa:deep` (Gates 1~9 + 7A/7B/7D/7E + 1,500생애 + Alignment) + 단독 300생애 Grimdark 프로브 | **EXIT 0** *(비고)* | `directCareerMatch(events=92/92, chronicles=92/92)`, `Gate 7A/7B 2,519 specs`, `Gate 7D 119 edges / 0 deadlocks`, `Gate 7E 902 items / 125 variants`, `1,500생애 maxRepeat=2, bondLeaks=0, reachedCareers=76/92, naturalEvents=722/873, chronDup=0.0%`, `Alignment Comparative` 통과; 단독 Grimdark 300생애 + 표준 100생애 누수 검사 `EXIT 0` (`medAge=26, violent=95%, grimdarkEvents=569, reachedCareers=55/92, maxRep=2, standardLeaks=0`). *(비고: `qa:deep` 전체가 실행기 10분 상한 경계에서 `[Alignment Comparative]` 직후 종료되어 최종 Grimdark 300생애 루프를 단독 Node 프로브로 검증)* |
| `npm run coverage` | **EXIT 0** | `28/28` 네임드 인물 및 `met_*` 연대기 **100%**, `schola_cadet directEv=3, directCh=3` (전 직군 `directEv >= 2`) |
| `node scripts/audit-health.mjs --seed=42 / 2026 / 40000` | **EXIT 0 (3/3)** | 각 200생애(표준 100 + 그림다크 100): `crashes=0, softlocks=0, migrateFailures=0, unknownIdWarnings=0, incorruptibleLeaks=0, mortalOver300=0, retireExec=1/1 · 2/2 · 5/5, hallOK=200/200, backupOK=60/60, nearLimit=0` |
| `npm run blind-log` | **EXIT 0** | 6/6 아키타입 **`goal=YES`**, 5대 불변량 전원 **`0/0/0/0/0`** (`01` 242세 `lord_inquisitor`, `02` 23세 `astra_militarum`, `03` 252세 `ecclesiarchy_cardinal`, `04` 31세 `chaos_cultist`, `05` 238세 `sector_lord`, `06` 420세 `chapter_master`) |

---

## 4. 독립 3인 읽기 전용 감사 결과 (`Model: "inherit"`)

| 감사관 | Round 1 | 해소 항목 | Round 2 최종 판정 |
| --- | :---: | --- | :---: |
| **`iv_lore_auditor`** | `FIX_REQUIRED` (P0=0, P1=3) | `ev_s19a_xover_creed_celestine` (`998~999.M41`) + `ch_arc_lost_home`/`ch_arc_lost_tanith` 분리, `ev_s4_youth_spire_debut` 가드, `복수의 영혼` 통일, `glossary` 7+1행성, `퍼게이터 미라빌리스(연옥)`, `아스트로노미칸 백여 명`, `히말라지아 산맥` | **`PASS`** (P0=0, P1=0) |
| **`iv_prose_a11y_critic`** | `FIX_REQUIRED` (P0=0, P1=4) | `obituary.js` `stc_finder` 메카니쿠스 한정+폴백+`잊힌`+`유품과 반지를`, `general.js` `안정된 심장 박동처럼`, `worlds.js` `히말라지아 산맥`/`이웃집`/`나무껍질에`, `careers.js` `수프에서`, `centenarianOps.js` `pickOpText` 5종×3변주 + `-어 내다` 5곳, `lifecycle_early.js` 표현 정제 | **`PASS`** (P0=0, P1=0) |
| **`iv_redteam_reviewer`** | `FIX_REQUIRED` (P0=0, P1=3) | `sanitizeDeceasedBonds` 2어절/조사 정규식 + `allowMemoryBackfill: prevSaveVer < 9`, `timeStepper.js` 150세+ `flushEndYear`/`formatYearSpanLabel`/`flushAge`, `v21-polish.test.tsx` LCG 고정 + 비조건 단언 + `sameYrSt`/`multiYrSt`, `stateLifecycle.js` `recentCentenarianOps` 새니타이징/중복 제거/6개 상한 | **`PASS`** (P0=0, P1=0) |

---

## 5. `v2.2+` 이월 비차단 `P2` 항목 (`PROJECT_GUIDE.md` 6.2장 동시 승격)

1. **고증·설정 미세 정밀화 (`iv_lore_auditor` R2):**
   * `glossary.js:95-96` · `high_lords.js:745`: `master_of_astronomicum` 통합 의석(아스트로노미칸/아스트라 텔레파티카) 병기 및 관할 서술 정밀화.
   * `named_crossover.js:11-12` (`ev_s18_xover_shame_grimnar` `maxYear: 449` 주석) 및 `travel.js:445` (`macragge` 핫월드 연도 `743~746`/`991~993` 정렬 검토).
   * `origins.js:25,37`: 크리그 허용 `origin` `desc` 문구(`가정`/`무인의 가문`) UI 툴팁 노출 시 비타-움 이질감 완화 검토.
2. **문체·스크린 리더 편의 (`iv_prose_a11y_critic` R2):**
   * `FullChronicleView.tsx:69-72`: 필터 변경 `#sr-live` 안내에 결과 건수(`${count}건`) 병기.
   * `ObituaryModal.tsx:176,180-186`: 모달 오픈 시 영문 대문자 `grade.rank` 선낭독 완화.
   * `chronicleText.ts:153`: `careerTrail.join(", 다음 ")` -> `" · "`/`" / "` 개선.
   * `obituary.js:255,372,419` (크리그 술잔 문구, `[특성]라 불렸던 저력` 호응, `제국의 정글` 은유), `proseSynthesizer.js:119,240,554-564,604` (`-며`/`아래` 중복, 비가족 원거리 인연 만료, 시민 `아스트로패스 인편` 완화), `DossierPanel.tsx:55-60` (`isImmortalBodyClass` SSOT 재사용), `centenarianOps.js:127` (`지켜냈다` -> `지켜 냈다`).
3. **엔진·QA 유지보수 (`iv_redteam_reviewer` R2):**
   * `timeStepper.js:76-104,754-770`: `countTimelineNewNamed`가 선택지 최댓값 대신 선택지별 충족 가능 여부(예: 비조우/0~1인 선택지 존재)를 고려하도록 정교화 + `insertMontageBeforeNewLogs` 공통 헬퍼 단일화.
   * `storage.ts` / `ObituaryModal.tsx` / `chronicleText.ts`: 구조화 `deceasedBonds` 필드의 UI/백업 대칭 노출 검토.
   * `factionDuties.js:608` (`altFailText` 분리), `coherenceGate.mjs` Gate 9B `leadVariants`/`textVariants` 전수 스캔 확장, `scripts/qa.mjs --deep` 10분 러너 한계 대비 실행 시간 최적화.
