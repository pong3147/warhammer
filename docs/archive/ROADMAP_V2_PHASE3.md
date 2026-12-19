# v2.0 Phase 3 (Session 4) 완료 보고서 및 아카이브 (`ROADMAP_V2_PHASE3.md`)

> **상태:** `[완료]` (`v2.0` 5세션 중 4/5 완료 · 누적 **80%**)
> **범위:** 기존 2,000여 개 데이터 코퍼스 정밀 정화 (계층 2~3 · 4트랙 병렬 `iv_data_writer` 정화 + Phase 2 이관 P2 #1~#6 마감 + Round 1~3 독립 3인 감사 지적 전량 해소 + `scripts/qa/phase3Gate.mjs` & `tests/phase3-coherence.test.tsx` 상설 승격)
> **최종 감사 판정:** 독립 3인 읽기 전용 감사(`Model: "inherit"`, 순차 실행) Round 3 만장일치 **`PASS`** (`P0=0`, `P1=0`)

---

## 1. 확정 설계 결정 (D1 ~ D6)

1. **D1 (`TIMELINE` `filter.or` -> 3단계 `deployOffer` + 전 타 행성 왕복 복귀):**
   * `src/data/core/timeline/{m41_early,m41_late,m42_indomitus}.js`의 20건 `deployOffer`를 2단계 즉시 체이닝(`dyn_tl_deploy_${tl.id}`)으로 전환.
   * 수락 시 `moveWorld`(+`moveSegmentum`)로 전구에 이동 후 동일 틱에 `tl.id`를 즉시 연쇄(`isAuthorizedChain`: `tl.filter` 또는 `isTimelineDeployOffer` 시 `tl.deployOffer.eligibleReq` 검증).
   * **Round 1~2 강화:** `timeStepper.js` `canReceiveTimelineDeployOffer`에 `isPlanetBoundPdf` 전체 규칙 및 `canAccessWorld(state, targetWorld)`를 강제하고, `dOffer.returnAfter !== false && state.worldId !== dOffer.targetWorldId`인 모든 타 행성 원정에 `deployReturn`을 기본 부여해 역사 사건 해소 직후 원래 주둔지·성역으로 자동 복귀(`원정 복귀` 로그 · 소실 시 `generic_civilised` 폴백 + `visitedWorlds` 기록 · `stateLifecycle.js` 저장/재로딩 새니타이징).
   * 거절 시 `declineEffect` 적용 및 `seenTimeline` 기록, 무관 후방 인물은 `dispatchText` 원격 속보(`은하 속보`/`성역 속보`) 수신.
2. **D2 (`named*.js` 공간 계약):** 고정 요새 네임드(`ev_named_valoris`, `ev_named_creed`, `ev_named_grimnar` 등)에 `anyWorlds` 잠금을 부여하고, 원정/유랑 네임드는 `anySegmenta`/시대/전선 잠금과 일치 산문으로 정비.
3. **D3 (진짜 실패 계약 & 런타임 가드):** 무피해 실패 양성 보너스 0건 원칙을 전 `1,802`개 판정 실패 결과에 적용하고 `outcomeChronicle.js`에 일반 실패 양성 스탯 런타임 차단 가드를 도입. 성공/실패 공유 금지 태그(`crossover_oath`, `*_vet`, `*_veteran`, 태세/성역/결실 태그 등)를 제거하고 사실적 기록 태그만 허용.
4. **D4 (`roleBand` · 무생략 로그 오버라이드):** `minRoleBand`/`maxRoleBand`, 고위직 `textVariants`, 명시적 `ev.logPremise <= 95자` 및 `ch.logSummary <= 80자`를 전 코퍼스(`899` 프레미스 · `2,820` 선택지)에 적용(말줄임표 절단 0건).
5. **D5 (후천 특성 정상화 & 잠김 인연 5건 해제):** 핵심 `TIMELINE` 10건 및 직군/테마 사건에 상징적 후천 특성 경로를 배치해 300생애 샘플 기준 긍정 특성 경험률 **`63.3%`** (`std=68.7%`, `grim=58.0%`, 부정 **`64.7%`**)로 목표 구간(55~75%) 한가운데에 안착. 상위 직군/아스타르테스 잠금 인연·노년 사건 5종을 신분 대비 `textVariants`로 해제.
6. **D6 (Phase 2 이관 P2 #1~#6 마감 & 모듈형 QA 분리):** Phase 2 Round 2 비차단 `P2` 6건을 엔진에 반영하고, Phase 3 전용 스키마/서식지/실패/파견/동적 생성기 게이트를 `scripts/qa/phase3Gate.mjs`로 독립 분리(`scripts/qa.mjs` `79.8KB / 1,753줄`, 경고선 여유 확보).

---

## 2. 코퍼스 및 코드 변경 요약

* **데이터 코퍼스 (`CHRONICLES` +21건 → `1,106`종):**
  * `src/data/core/timeline/{m41_early,m41_late,m42_indomitus}.js`: `deployOffer` 20건, 실패 태그 정화, 캠페인 특성 경로 10건, `tl_vraks_siege`(`voidborn`/`obscurus`), `tl_cain_valhalla`(`voidborn`/`ultima` 그라발락스행 수송 함대), `tl_third_tyranic`(`voidborn`/`ultima`), `tl_plague_wars`(`voidborn`/`ultima` + 진영 중립 거절문 + `custodes`/`navy`/`inquisition_agent`), `tl_eisenhorn_malleus`(`sanctioned_psyker`), `tl_damocles_crusade`(레일건), `tl_sabbat_crusade`(슬레이도·마카로스) 정밀 교정.
  * `src/data/chronicles/**/*.js` (32파일, `<= 53.6KB`): `ch_s30_*` +21건(`schola_cadet`, `custodes`, `grey_knight`, `living_saint`, `daemon_prince`, `eisenhorn`/`mid_m41`/`armageddon2`, 0세 유아기 풀 보강), `ch_s26_inf*` `maxAge: 1` 분리, `sceneNeeds`/`maxRoleBand`/`alignBias` 가드 정화.
  * `src/data/events/{careers,chapters,worlds,themes}/**/*.js` (71파일, `<= 80.3KB`, **870건**): D2~D5 전수 정화 + `chaos_warp.js`(`ev_chaos_raid`) `"언더하이브"` 제거, `baal`/`nocturne`/`catachan` 제외 추가, `"중상을 입고"` 정비.
* **엔진 · UI · 접근성:**
  * `src/engine/{createEngine,timeStepper,outcomeChronicle,stateLifecycle,travel}.js`: `canAccessWorld` 주입, `"macragge"` 이단 차단, `isHeretic` 5태그 표준 통일, `krieg`/`catachan` 이단 정상 출입 차단, `deployReturn` 기본 왕복/롤백(`onWorldMovedActors`)/소실 폴백(`visitedWorlds` 기록)/저장 새니타이징, `'${ev.title}'` 인용 로그.
  * `src/engine/{storyletEngine,factionDuties}.js`: `stl_epoch_frontier_waaagh` 동적 조사(`josa(ctx.title, "으로/로")서`) 및 `방호 격실`/`지상 요새와 방어 벙커`, `stl_epoch_necron_awakening` 우주항 분기(중복 `ctx.isVoid ||` 제거, `외곽 요새`), `stl_epoch_tyranid_tendril` `외곽 방벽과 화염 저지선`, `stl_hive_ration_riot` `generic_paradise`/`generic_knight` 제외 + 귀족/고위직 장교 분기 및 `fail.text` 분기, `underworld` `언더하이브` 중립화.
  * `src/components/game/GameApp.tsx`: `pendingNarrativeMsgRef` + `announceFocusShift`로 동일 커밋 내 서사 로그·해금·빠른 진행 요약과 `AutonomousPanel` 초점 이동 안내를 `${pending} ${msg}` 단일 `#sr-live` 발화로 순차 병합(Option A — `tests/a11y-core.test.tsx:125,148` 네이티브 통과), `handleFastForward` 비사건 정지 시 최우선 주요 로그 요약 송출.
* **QA · Vitest:**
  * `scripts/qa/phase3Gate.mjs` 신설 및 `scripts/qa.mjs` 연결, `scripts/qa/careerGate.mjs` 확장(`roleBand`, `sceneNeeds`, `deployOffer.eligibleReq`), `scripts/qa/regressionGate_v2_p2.mjs` 충성파 사막 프로브 오염 클램프 보정.
  * `phase3Gate.mjs` 주요 강화: `FLAGSHIP_ARCS.map((a) => a.id)` 버그 수정 및 5아크 활성 단언, 14개 취약 행성 `CHRONICLES`+`EVENTS`+가용 `ev.choices` 스윕(`urbanLeaks=0`), 29페르소나 × 25 `FACTION_DUTY_PROFILES` 전수 단언(`565` 동적 검사), 동적 프레미스/선택지 무생략 검증, `resolvePendingChoice` 스모크, `tl_sabbat_crusade`/`tl_armageddon_3`/`tl_vraks_siege`/`tl_cain_valhalla`/`tl_plague_wars` 왕복 복귀, `canAccessWorld` 차단, `lord_commander_militant`/`planetary_governor` 동적 조사 단언.
  * `tests/phase3-coherence.test.tsx` 신설(6테스트) + `tests/phase1a-overhaul.test.tsx` 명시적 `logSummary` 존중 반영 → 총 **8파일 67/67 테스트 PASS**.

---

## 3. 독립 3인 읽기 전용 감사 이력 (Round 1 ~ Round 3 · `Model: "inherit"`)

* **Round 1 (`iv_redteam_reviewer`):** `P0` 2건(`deployOffer` 영구 보이드본 고착/접근 가드 누락, `phase3Gate.mjs` `FLAGSHIP_ARCS` 버그 및 사각지대) · `P1` 2건(`#sr-live` 초점 경합/`handleFastForward`, `storyletEngine.js` 서식지 누출) 적발 → 전량 해소. (동시 실행한 `iv_lore_auditor`/`iv_prose_a11y_critic` 쿼터 초과 이후 전 감사 순차 1인 실행으로 전환.)
* **Round 2 (순차 3인):**
  * `iv_redteam_reviewer`: **`PASS`** (`P0=0`, `P1=0`, 경미 `P2=3` → Round 3에서 전부 해소).
  * `iv_lore_auditor`: `P1` 5건(`tl_cain_valhalla` 발할라→그라발락스 함대, `tl_vraks_siege` 크리그→브락스 옵스쿠루스 함대, `travel.js` 5태그 `isHeretic` 및 크리그/카타찬 이단 차단, `timeStepper.js` 전 타 행성 `deployOffer` 기본 왕복 복귀, `ev_chaos_raid` 데스 월드 3종 제외) + `P2` 9건 적발 → Blocking 5건 및 동반 P2 전량 해소.
  * `iv_prose_a11y_critic`: `P0` 1건(`stl_epoch_frontier_waaagh` 하드코딩 `]로서` 조사 오류) + `P1` 1건(`tl_plague_wars.deployOffer` 거절문 진영 어조 불일치) + `P2` 6건 적발 → Blocking 2건 및 동반 P2 전량 해소.
* **Round 3 (순차 최종 Sign-Off — 만장일치 `PASS`):**
  * `iv_lore_auditor` (`003993be991c66974086b0df03a02f5a`): **`PASS`** (`P0=0`, `P1=0`).
  * `iv_prose_a11y_critic` (`b331934c2efbff19d3e2ef6478443aa6`): **`PASS`** (`P0=0`, `P1=0`).
  * `iv_redteam_reviewer` (`ccd0bfa7fce8ef0a59036cd5a864164e`): **`PASS`** (`P0=0`, `P1=0`, 비차단 잔여 0건).

---

## 4. Phase 4 이관 비차단 `P2` 참고 항목 (`docs/PLAN_V2_OVERHAUL.md` 승격 완료)

* `scripts/qa/coherenceGate.mjs` 통합 시 `phase3Gate.mjs`의 9B/9F/9I 단언을 단일 `Gate 9A~9I` 모듈로 정리.
* 선택 정비 고증·문체 `P2`: `tl_gothic_war` `met_abaddon` 대면 산문 보강, `tl_vigilus_war` `navy`/`sororitas` · `tl_sabbat_crusade` `astartes` 태그 검토, `tl_psychic_awakening` `ogryn`/`mechanicus` 검토, `travel.js:73` 펜리스 전시 구원(`448`) vs `named_crossover.js:12`(`449`) 1년 정렬, `travel.js:117` 화성 고위직(국교/소로리타스) 외교 출입 기준 검토, `cadia` `>= 999` 붕괴 전 시점 문서화, `stl_epoch_high_lords_schism` `menial` 산문 분기, `narrativeMemory.js:355` 주석 숫자(`2,816` → `2,820`) 갱신.

---

## 5. 최종 검증 스냅샷 (전 항목 Exit 0)

* **`npm run qa`:** `ALL 6 QA GATES PASSED WITH 0 ERRORS` (`899 premises`, `2,820 choices`, `1,802 fail outcomes`, `565 dynamic persona checks`, `urbanLeaks=0`, `maxRepeat=2`, `bondLeaks=0`, `chronDup=0.0%`).
* **`npm run qa:deep`:** `ALL 7 QA GATES (INCLUDING --deep) PASSED WITH 0 ERRORS` (`Gate 7A/7B`: `2,514 req specs`, `directCareerMatch(events=91/92, chronicles=92/92)`, `Gate 7D`: `120 edges / 0 cap deadlocks`, `Gate 7E`: `899 items / 125 variants`, `1,500 lives`: `maxRepeat=2, bondLeaks=0, reachedCareers=66/92, naturalEvents=704/870, chronDup=0.0%`, `Grimdark Probe 300 lives`: `standardLeaks=0`).
* **`audit-health.mjs` (`seed=42, 2026, 40000`):** 3시드 전부 `HEALTH CHECK PASSED` (`crashes=0, softlocks=0, emptyOutcomes=0, silentChoices=0, migrateFailures=0, unknownIdWarnings=0, incorruptibleLeaks=0, mortalOver300=0, retireExecOK=3/3 · 3/3 · 2/2, nearLimit=0`).
* **300생애 후천 특성 분포:** `everPosPct=63.3%` (`std=68.7%`, `grim=58.0%`), `everNegPct=64.7%` (`endPosPct=63.3%`, `endNegPct=62.0%`).
* **`npm run typecheck`:** Exit 0.
* **`npm test`:** `8 passed (8)`, **`67 passed (67)`**.
* **`npm run build && npm run qa:dist`:** `9 page(s) built`, `GATE 8 PASSED WITH 0 ERRORS` (`codexOverviewJS=0KB`, `narrativeLeaks=0`, `engineLeaks=0`, `SSR cards 48/23/92/9/29/28`).
