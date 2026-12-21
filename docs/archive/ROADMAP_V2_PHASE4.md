# 1 / QUADRILLION : IMPERIALIS VITA — v2.0 Phase 4 (Session 5) 완료 보고서 (`ROADMAP_V2_PHASE4.md`)

> **상태:** `[100% 완료 · 독립 3인 감사 만장일치 PASS · main 병합 마감]`
> **범위:** v2.0 근본 아키텍처 개편 마지막 세션 (`5/5 · 누적 100%`) — `Gate 9A~9I` 정식 모듈화 및 GitHub Actions CI 상시 승격, Phase 3 이관 `P2` 8건 정비, `GameApp.tsx` 무수정 회귀 잠금, 6종 아키타입 비치트 실전 블라인드 플레이로그 감사 도구(`scripts/blind-playlog.mjs`) 신설, 블라인드 로그 및 독립 3인 감사에서 발견된 모든 `P0`/`P1` 결함 해소 및 v2.0 마스터 계획 아카이브 이관.
> **기준 커밋:** `25d2981` (v2.0 Phase 3 완료) -> v2.0 Phase 4 마감.
> **상위 마스터 계획서:** [`PLAN_V2_OVERHAUL.md`](./PLAN_V2_OVERHAUL.md) (전 5세션 100% 완료 · 아카이브 이관)

---

## 1. `/grill-me` 사용자 확정 결정 사항 (D1 ~ D5)

| 결정 | 내용 | 실행 결과 |
| --- | --- | --- |
| **D1** | `phase3Gate.mjs`의 `9B`/`9C`/`9F`/`9I` 단언을 `scripts/qa/coherenceGate.mjs` (+ 시뮬레이션 `scripts/qa/coherenceSimGate.mjs`)로 통합하고 `npm run qa` / `npm run verify` / GitHub Actions CI에 상시 승격 | 완료 (`coherenceGate.mjs` 29.7KB/617L, `coherenceSimGate.mjs` 16.2KB/400L, `phase3Gate.mjs` 27.0KB/404L 슬림화, `qa.yml`·`deploy.yml` 상시 연동) |
| **D2** | Phase 3 이관 `P2` 8건 정비 완료 + `src/components/game/GameApp.tsx`는 **무수정 유지**, 기존 `focusTimerRef` (`scheduleFocus`) 동작을 Vitest로만 회귀 잠금 | 완료 (`GameApp.tsx` diff 0줄, `tests/phase4-coherence.test.tsx` 8테스트로 잠금) |
| **D3** | `scripts/blind-playlog.mjs` (`npm run blind-log`) 영구 도입 — 공개 엔진 API만 사용해 6종 아키타입 완주 및 5대 불변량 자동 검증. raw `.txt` 로그는 scratch 경로에만 출력(저장소 커밋 금지) | 완료 (전 6종 `goal=YES`, `0/0/0/0/0`, 본 문서에 판정표·발췌·`네리사 울프슨` 전후 비교 기록) |
| **D4** | Gate 9 · 6종 블라인드 로그 · 3인 독립 감사에서 드러난 **진짜 `P0`/`P1` 결함**만 이번 세션에서 수정하고, 문체/밸런스 `P2` 개선안은 v2.1+ 백로그로 이월 | 완료 (모든 `P0`/`P1` 해소 후 만장일치 `PASS`, `P2` 항목 통합 이월) |
| **D5** | 전 자동 검증(Gate 9 포함) + 6종 블라인드 로그 + 3인 순차 감사 `PASS` 후 `ROADMAP_V2_PHASE4.md` 작성, `PLAN_V2_OVERHAUL.md` 아카이브 이동, `STRUCTURE.md`·`PROJECT_GUIDE.md`·`README.md` 동기화, 최종 `npm run verify`, 커밋 및 `git push origin main` | 완료 |

---

## 2. `Gate 9A ~ 9I` 구현 및 CI 상시 승격

### 2.1 모듈 구성
* **`scripts/qa/coherenceGate.mjs` (`29.7KB / 617줄`):** 정적/계약 검증 게이트 `9B`(23행성 × 11조건 = 154 Capability-Lexical 계약), `9C`(고유 지명 공간 연속성 및 5종 왕복 `deployOffer` 라운드트립), `9D`(6대 엘리트 × 2모드 계급 품격·하위 배지·`schola+menial` 차단), `9F`(1,802 실패 결과 진짜 실패 검증), `9I`(899 전제·2,820 선택지 무생략·말줄임 0건 검증).
* **`scripts/qa/coherenceSimGate.mjs` (`16.2KB / 400줄`):** 시뮬레이션 검증 게이트 `9A`(전 23행성 × 유효 출신 아동기 중복률 p95 <= 15%, 3회 반복 0건 — Phase 4 감사 후 `kind: "normal" && badge: "일상 기록"` 폴백 문구까지 감시 확장), `9E`(성향 Tier 2+ 반대 `alignBias` 패시브 연대기 0건 — `l.chronicleId` 정본 및 `checked > 0` 가드 적용), `9G`(유령 `metCharacters` 0건, 필멸자 네임드 예산 p95 <= 3), `9H`(긍정 후천 특성 45~85%, 50세 4정신스탯 캡 포화 <= 45%, `career_action` 영구 거부 및 25종 `faction_duty` 만렙 순이득 > 0, 런타임 말줄임 0건 — `statCaps.js :: ACQUIRED_TRAIT_EFFECTS` SSOT 직접 파생).
  * **600초 CI 여유 확보:** 어떤 합격 임계값도 완화하지 않고, 불멸자 무한 회전에 의한 10분 타임아웃만 방지하기 위해 `--deep` 모드의 루프 상한을 `9E`(`30/axis`, `age < 300`, `steps < 600`), `9G/9H`(`200`생애, `age < 350`, `steps < 600`)로 경계화.
* **`scripts/qa/phase3Gate.mjs` (`27.0KB / 404줄`):** `coherenceGate.mjs`로 이관된 중복 단언을 제거해 Phase 3 고유 회귀(스키마·`canAccessWorld`·29페르소나 × 25직군 동적 검사·P2 #1~#6)에 집중.
* **CI 연동:** `scripts/qa.mjs` 기본 실행에 `runCoherenceGate`를 연결하고 `.github/workflows/qa.yml` 및 `.github/workflows/deploy.yml`에서 PR·배포 시마다 Gate 9A~9I가 상시 실행되도록 승격.

### 2.2 Gate 9A ~ 9I 최종 실측치
| 게이트 | 검증 기준 | 표준 (`npm run qa`) | 심층 (`npm run qa:deep`) | 판정 |
| --- | --- | --- | --- | :---: |
| **9A** | 아동기(0~13세) 중복 p95 <= 15%, 3-peat 0건 (`일상 기록` 포함) | `p95=0.0%<=15%, 3peat=0` | `p95=0.0%<=15%, 3peat=0` | PASS |
| **9B** | 23행성 Capability-Lexical 계약 위반 0건 | `23w x 11c = 154, leaks=0` | `23w x 11c = 154, leaks=0` | PASS |
| **9C** | 고유 지명 공간 연속성 & 왕복 파견 라운드트립 | `landmarkLeaks=0, 5 round-trips OK` | `landmarkLeaks=0, 5 round-trips OK` | PASS |
| **9D** | 6대 엘리트 × 2모드 계급 품격·배지 모순 0건 | `6 elites x 2, leaks=0` | `6 elites x 2, leaks=0` | PASS |
| **9E** | 성향 Tier 2+ 반대 `alignBias` 패시브 연대기 0건 (`l.chronicleId`, `checked > 0`) | `alignViol=0, checked=1707, t2q=5727` | `alignViol=0, checked=2577, t2q=7882` | PASS |
| **9F** | 무피해 순보상 / 동일 명예 태그 `fail` 0건 | `fails=1802` | `fails=1802` | PASS |
| **9G** | 유령 `metCharacters` 0건, 필멸자 네임드 p95 <= 3 | `ghost=0, mortalNamed p95=3/max=3` | `ghost=0, mortalNamed p95=3/max=3` | PASS |
| **9H** | 긍정 특성 45~85% (SSOT 6종), 50세 캡 포화 <= 45%, `dutyZeroRoi=0`, 말줄임 0 | `posTrait=65.8%, negTrait=60.0%, cap50=15.7%[8/51], dutyZeroRoi=0, ellipsis=0` | `posTrait=68.5%, negTrait=62.0%, cap50=16.9%[15/89], dutyZeroRoi=0, ellipsis=0` | PASS |
| **9I** | 전제·선택지 무생략 & `Gate 7B` 도달성 불변 | `premises=899, choices=2820` | `premises=899, choices=2820` + `7A/7B 2514 specs` | PASS |

---

## 3. Phase 3 이관 `P2` 8건 정비 및 감사 중 `P0`/`P1` 전수 수정 내역

### 3.1 Phase 3 이관 `P2` 8건 + 정적 Gate 9 정비 + `GameApp.tsx` 회귀 잠금
* `src/data/core/timeline/m41_early.js`, `src/data/core/timeline/m42_indomitus.js`: `tl_gothic_war` `met_abaddon` 대면 산문, `tl_sabbat_crusade` `astartes`, `tl_vigilus_war` `navy`/`sororitas`, `tl_psychic_awakening` `ogryn`/`mechanicus` 반영 및 `tl_guilliman_return` 중복 `met_guilliman` 정리.
* `src/engine/travel.js`: 펜리스 전시 구원(`448` -> `449`), 화성 고위직 외교 출입 기준 정비, `cadia >= 999` 붕괴 전 시점 주석 문서화.
* `src/engine/storyletEngine.js`: `stl_epoch_high_lords_schism` `menial` 전용 산문 분기 추가.
* `src/engine/narrativeMemory.js`: L355 주석 숫자(`2,816` -> `2,820`) 갱신.
* `src/data/events/careers/{high_lords,talons_knights,transhuman_faith_ranks}.js`, `src/data/events/chapters/{blood_angels,space_wolves}.js`, `src/data/events/themes/alignment_axes.js`, `src/engine/{proseSynthesizer,outcomeChronicle,stateLifecycle,timeStepper}.js`: Gate 9C/9D/9G 정합성 및 `unmetCount`/10년 파견 쿨다운/합성 중복 제거 정비.
* `src/components/game/GameApp.tsx`: D2 합의대로 **무수정 보존**하고 `tests/phase4-coherence.test.tsx`에서 빠른 뷰 전환·언마운트 타이머 정리와 고속 진행 중 `#active-event-heading` 포커스 잠금을 검증.

### 3.2 블라인드 플레이로그 1차 실측에서 발견·수정한 결함
* `src/data/events/themes/alignment_dilemmas.js` (`ev_s165_align_dilemma_01`): 카타찬·데스 월드·시장 `sceneNeeds` 보강.
* `src/data/chronicles/careers.js` (`ch_rank_acolyte_1`, `ch_rank_deep_acolyte_1`): 대상 직군을 `["inquisition_acolyte"]`로 한정해 심문자 승급 후 하위 배지 누수 차단.
* `src/data/chronicles/worlds_dispatch.js`: 부임 연대기 15종 `maxYearsOnWorld: 2` (`cadia_1` `firstVisitOnly: true`) 적용.
* `src/data/core/careers/transhuman_chaos.js` (`chaos_champion`): `heretic`/`chaos_aligned` 또는 `minCorruption: 68, maxFaith: 65` 가드 강화.
* `src/data/events/worlds/generic.js` (`ev_feral_sky_ship`, `ev_s4_world_feral_skyiron`): `maxRoleBand: "rank_and_file"` 추가.
* `src/data/events/themes/lifecycle_elder.js` (`ev_rejuvenat_offer`): `excludeTags`에 `"rejuvenat"` 추가 및 `reqLabel` 갱신(3/3 시술자의 4회차 오발동 차단).

### 3.3 독립 3인 감사 `P0`/`P1` 전수 수정 내역
1. **`iv_lore_auditor` Round 1 (`P0` 3건 · `P1` 5건 -> Round 2 & Delta `PASS`):**
   * `P0 #1` `src/data/core/timeline/m41_early.js:349` (`tl_first_armageddon_shame`): `제1형제단` -> `제3형제단`.
   * `P0 #2` `src/data/chronicles/arcs_named.js:197` (`ch_s4_met_cain`): M42 회고록 초고 각주 시대착오 제거, M41 안전 문구(선전 기록·참모부 보고서)로 교정.
   * `P0 #3` `src/engine/narrativeDirector.js:1205-1254` (`bond_family`): `elapsed >= 65` 시 `actor.status = "deceased"`, 작별·유품 이벤트(`dyn_actor_bond_family_farewell_${state.year}`) 발동 및 양 선택지 `removeTags: ["bond_family"]` 적용. *(정확한 동작 주석: `cleanupRemovedBonds`가 `state.bonds.bond_family` 슬롯은 정리하며, 배우자 성명은 `memoryHooks`[`mem_family_${state.year}`]와 연대기 로그에 영구 보존됨.)*
   * `P1 #4` `src/data/core/careers/faith_shadow.js:236` (`ecclesiarchy_cardinal`): `req.or[0].anyCareers`에서 `"canoness"` 제거(수동적 칙령 분리).
   * `P1 #5` `src/data/core/careers/faith_shadow.js:57-62` (`adepta_sororitas`): 비수련 수녀 진입 3개 분기에 `maxAge: 30` 추가(`sororitas_novitiate` 경유는 무제한).
   * `P1 #6` `src/data/chronicles/eras.js:87` (`ch_era_deep_nihilus_1`): `excludeBodyClasses: ["transhuman", "dreadnought", "daemonic"]`, `excludeTags: ["astartes", "custodes", "grey_knight", "daemon_prince"]` 추가.
   * `P1 #7` `src/data/events/themes/xenos.js:267` (`ev_xenos_necron_tomb`): `"변방 사막 유적의"` -> `"행성 지하 깊은 곳의"`.
   * `P1 #8` `src/data/core/timeline/m41_late.js:637,643` (`tl_devastation_baal`): 대균열 워프 시간 왜곡 설명 병기.
2. **`iv_prose_a11y_critic` Round 1 (`P0` 2건 · `P1` 6건) & Round 2 (`P0` 2건) -> Round 3 `PASS`:**
   * `R1 P0 #1` `src/data/events/worlds/krieg.js` (`ev_s15_core_krieg_3`): `maxRoleBand: "specialist_officer"` 및 고위직 `excludeTags` 추가.
   * `R1 P0 #2` `src/engine/travel.js`(21개 선두 `[${w1/w2.name}]` 라벨 해제) + `src/engine/narrativeMemory.js :: summarizeChoiceLabel`: 판정 태그만 제거하고 목적지 지명 브래킷은 괄호만 풀어 보존(24회 목적지 증발 비문 근절).
   * `R1 P1 #3` `src/engine/outcomeChronicle.js :: generateDailyFlavor` + `coherenceSimGate.mjs` Gate 9A: `age < 14` 확장, 크리그 비타-움/보이드본/일반 각 5종 변주 및 성인 폴백 3종 최소 사용 회전·`logs[0]` 연속 중복 회피. Gate 9A에 `일상 기록` 포함.
   * `R1 P1 #4` `src/engine/narrativeDirector.js :: buildActorBeatEvent` + `src/engine/proseSynthesizer.js`: `bond_heir` `elapsed >= 85` 노환 작별·후손 승계 분기 및 양 선택지 `removeTags: ["bond_heir"]`, 대면/원거리 재회 양 선택지 분리(`답신`/`송금` 대면 오출력 해소), `buildResonanceSentence` 내 만료/비활성 인연 필터링. *(정확한 동작 주석: `cleanupRemovedBonds`가 `state.bonds.bond_heir`를 정리하며 성명은 `memoryHooks`[`mem_heir_${state.year}`]와 로그에 보존됨.)*
   * `R1 P1 #5` `src/engine/proseSynthesizer.js :: buildResonanceSentence`: 계층별 3종 변주 + `적수 정적`/`혈맹 혈맹` 중복 제거 + 최신순 `recentLogs.slice(0, 2/3)` 쿨다운 회전.
   * `R1 P1 #6` `src/engine/proseSynthesizer.js` (`skel_arbites`, `skel_governor_apex`): 이중 `에서 ... 에서` 제거.
   * `R1 P1 #7` `src/engine/timeStepper.js` (`advanceQuarter`, `flushQuietMontage`): 최신순 `state.logs` (`unshift`) 기준 `insertMontageBeforeNewLogs` 및 `parseLogStartYear` 클램핑으로 150세+·150세 미만 몽타주 시간순 역전 **0건** 달성(`06`: 12건 -> 0건).
   * `R1 P1 #8` `src/data/events/worlds/ultima.js` × 3 (`ev_s15_su_macragge_1`, `ev_baal_red_thirst_pilgrim`, `ev_s15_su_baal_2`) + `src/data/events/themes/eras_macro.js` × 2 (`ev_s18_macro_first_armageddon_aftermath` `anyWorlds: ["armageddon"]`, `ev_s18_macro_arc_shame_reckoning` `minYear: 452` + `or`-분기 `minTagAge: 5`).
   * `R2 P0 #1/#2` `src/engine/proseSynthesizer.js:535` (`'${ep}'${josa(ep, "이/가")}`) 및 `src/engine/outcomeChronicle.js:904` (`'${focus.name}'${josa(focus.name, "을/를")}`) 조사 동적화.
   * 회귀 잠금: `tests/phase4-coherence.test.tsx` (`8/8 PASS`, `pickValidChoice` 안전 헬퍼 포함).
3. **`iv_redteam_reviewer` Round 1 (`P1` 2건 -> Round 2 `PASS`):**
   * `P1-1` `scripts/qa/coherenceSimGate.mjs` Gate 9E: 미존재 `l.sourceId` -> 정본 `l.chronicleId` 교정, `alignChecked` 집계 및 `alignTier2Quarters > 0 && alignChecked === 0` 실패 가드 추가(실측 `checked=1707` / `--deep` `2577`, `alignViol=0`).
   * `P1-2` `scripts/qa/coherenceSimGate.mjs` & `scripts/blind-playlog.mjs`: 구식 오기 3종(`battle_scarred_vet`, `tactical_savant`, `emperor_fervor`)을 제거하고 `src/engine/statCaps.js :: ACQUIRED_TRAIT_EFFECTS`에서 `kind === "positive"/"negative"` 기준으로 `Set` 직접 파생(`posTrait=65.8%` / `--deep` `68.5%`).

---

## 4. 6종 아키타입 비치트 블라인드 플레이로그 검증 (`scripts/blind-playlog.mjs`)

> 실행 명령: `npm run blind-log -- --out=<scratch>/blind_logs_v2` (공개 엔진 API 전용, 치트 0건, raw `.txt` 저장소 미포함).
> 전 6종 추가 전수 스캔 결과: **`TOTAL INVARIANT FAILURES: 0`** (`destLess=0, dblEseo=0, invs=0, threePeat=0, eliteLeaks=0, phrasing=0, faceReunionReply=0`).

| ID | 아키타입 | 인물 / 시드 / 난이도 | 이동 · 연대 · 최종 직군 | 로그 / 리주버냇 / 임무 / 네임드 / 특성(긍정·부정) | 5대 불변량 | 목표 |
| --- | --- | --- | --- | --- | :---: | :---: |
| `01` | 카타찬 사이커 -> 심문관 | `네리사 울프슨` / `seed=1` / `standard` | `catachan -> macragge` (9행성), `914.M41~152.M42` (235세 순직), `lord_inquisitor` | `401` / `3` / `19` / `6` (`cain, yarrick, tushan, kryptman, mortarion, cawl`) / `pos=2, neg=0` | `0/0/0/0/0` | `YES` |
| `02` | 크리그 가드맨 (단명 전선) | `병사 DK-8840-66` / `seed=108` / `grimdark` | `krieg -> catachan` (5행성), `914.M41~952.M41` (38세 전사), `astra_militarum` | `94` / `0` / `3` / `0` / `pos=0, neg=0` | `0/0/0/0/0` | `YES` |
| `03` | 오펠리아 VII 수녀/성직자 | `엘레나 로만` / `seed=1` / `standard` | `ophelia7 -> necromunda` (8행성), `223.M41~475.M41` (252세 순직), `ecclesiarchy_cardinal` (`schola_cadet->priest->confessor->cardinal`) | `365` / `3` / `20` / `1` (`grimnar`) / `pos=2, neg=0` | `0/0/0/0/0` | `YES` |
| `04` | 네크로문다 하층민 -> 카오스 | `토르발드 아르투스` / `seed=18187` / `grimdark` | `necromunda -> valhalla` (2행성), `914.M41~945.M41` (31세 변이 정화), `chaos_cultist` | `68` / `0` / `2` / `0` / `pos=1, neg=1` | `0/0/0/0/0` | `YES` |
| `05` | 마크라그 귀족 -> 리주버냇 고위직 | `이그나티우스 보스` / `seed=16` / `standard` | `macragge -> armageddon` (7행성), `223.M41~464.M41` (239세 생존), `sector_lord` (T6) | `301` / `3` / `18` / `2` (`eisenhorn, grimnar`) / `pos=2, neg=0` | `0/0/0/0/0` | `YES` |
| `06` | 아스타르테스 초장수 (`M42+`) | `세바스찬 반 데어` / `seed=59` / `standard` | `macragge -> baal` (12행성), `997.M41~420.M42` (420세 명예 성전 순직), `chapter_master` | `455` / `0` / `32` / `4` (`guilliman, lion, abaddon, celestine`) / `pos=3, neg=0` (`은하 위기 속보` 9회) | `0/0/0/0/0` | `YES` |

### 4.1 대표 로그 발췌
* `01` (`930.M41 상반기`, 16세): `아스트라 텔레파티카의 검은 함선에 탑승해 신성한 테라 스콜라스티카 사이카나에 도착했다. [테라 영혼 결속 의식 (Soul Binding)]을 돌파하고 마침내 [생션드 사이커 · 아스트로패스] 직위에 취임했다!`
* `02` (`914.M41 상반기`, 0세): `크리그 지하 비타-움(인공 배양실)에서 남성 지정 개체 병사 DK-8840-66이 배양·등록되었다.` (어머니/자장가/민간 사교 오발동 0건)
* `03` (`367.M41 상반기`, 144세): `(네크로문다에서 닿은 후계자 셀레스티아 로만의 마지막 전언) 후계자 셀레스티아 로만이 남긴 온기는 이제 사라지지 않는 기억이 되어 긴 세월을 지탱한다.` (이후 사후 서신 0건)
* `04` (`945.M41 상반기`, 31세): `발할라에서 워프 오염이 임계치를 돌파하여 카오스 스폰으로 변이 후 정화됨`
* `05` (`460.M41 ~ 464.M41`, 239세): `5년의 세월 동안 아마겟돈 전선의 포연과 참호 사이에서 [섹터 로드 (성역 총독 · 서브섹터 통치자)]의 무거운 책무를 다하며 '생존과 보양'에 매진했다.`
* `06` (`032.M42` · `420.M42`): `아스트로노미칸의 빛이 여러 성역에서 일시적으로 흐려지며 광란의 워프 폭풍과 이단 소요가 동시다발적으로 번졌다.` ... `향년 420세, 최전선 최후의 성전에서 수많은 적을 쓰러뜨리고 영광스럽게 순직`

### 4.2 `네리사 울프슨` Before (v1.x 50년 실측 감사 기준선) vs After (v2.0 Phase 4 `01_catachan_psyker_inquisitor`)
| 감사 항목 | Before (v1.x 기준선) | After (v2.0 Phase 4 실측) |
| --- | --- | --- |
| **행성·신분 모순** | 카타찬에 도시·공장 21사건+15연대기 유출, Tier 5 이단심문관에 잡역·하급 실무 유출 | `world.capabilities` + `maxRoleBand`로 데스 월드·고위직 누수 **0건** |
| **전직·공간 연속성** | 테라 방문 없이 즉석 영혼 결속 텔레포트, 스콜라 입학 후 공장 고착, 부임 4.5년 뒤 첫밤 | 검은 함선 연행 -> 테라 이동 -> 영혼 결속, `schola_cadet` 정식 분리, `worldVisits` 도착창 **0텔레포트** |
| **아동기·시간·로그 완결성** | 아동기 중복률 45.5%(최악 57.9%), `ev.text` 100% 폐기, 선택지 64.6% 어절 절단 | 아동기 `p95=0.0%`, `3peat=0`, 전제/선택지 **0% 절단**(`899`/`2,820`), `235세` 완주 |
| **RPG 경제·특성·고유 행동** | 50세 4정신스탯 만렙, `career_action` 스탯+0/오염+2 자해 버튼, 긍정 특성 71%가 0개 | 50세 캡 포화 **15.7~16.9%**, 25종 `faction_duty` 만렙 순이득 > 0 (`dutyZeroRoi=0`), 긍정 특성 `65.8~68.5%` |
| **네임드·인연·도덕 성향** | 유령 `metCharacters` 67.7%, 필멸자 평균 4.18명, 교조 97에서 횡령/절도 로그 | `ghost=0`, 필멸자 `p95=3`, `alignViol=0` (`checked=1,707 / 2,577`), 배우자/후계자 영면 전이 완결 |

---

## 5. 독립 3인 읽기 전용 최종 감사 판정표 (`Model: "inherit"`, 순차 실행)

| 순서 | 감사관 | Conversation ID | 라운드 | 최종 판정 | 비고 (`P0`/`P1`) |
| :---: | --- | --- | :---: | :---: | --- |
| 1 | `iv_lore_auditor` | `394b26b5bb98894f07f23b9f7b94e136` | R1(`FIX_REQUIRED`) -> R2(`PASS`) -> Delta(`PASS`) | **PASS** | `P0=0, P1=0` (R1 8건 해소 및 R2 이후 델타 재확인) |
| 2 | `iv_prose_a11y_critic` | `0459f567dbd6b4788fa7861ea3948792` | R1(`FIX_REQUIRED`) -> R2(`FIX_REQUIRED`) -> R3(`PASS`) | **PASS** | `P0=0, P1=0` (R1 8건 + R2 `josa()` 2건 해소) |
| 3 | `iv_redteam_reviewer` | `cd6e2286d46431ef9ffd81dacdfbfca7` | R1(`FIX_REQUIRED`) -> R2(`PASS`) | **PASS** | `P0=0, P1=0` (9E `l.chronicleId` + 9H/블라인드 SSOT 파생 해소) |

---

## 6. 최종 검증 스냅샷 (v2.0 Phase 4 마감 기준)
* **코퍼스·모듈:** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=93(선택 92+child)`, `CHAPTERS=9`, `CHARACTERS=28`, `TIMELINE=29`, `EVENTS=870(합계 899, 선택지 2,820, 실패 결과 1,802)`, `CHRONICLES=1,106`, `GLOSSARY=48`, `SAVE_VERSION=8`, 엔진 `18모듈`(`maxEngine=69.3KB`, `narrativeDirector.js=1,510L`), 스크립트 `15파일`(`qa.mjs=80.2KB/1,758L`, `qa/` 10모듈, `blind-playlog.mjs=21.6KB/523L`), 테스트 `11파일 / 9스위트 / 75테스트`.
* **`npm run qa` (`task-964`):** Gate 1~6 + Gate 9A~9I **0 ERRORS** (`9A p95=0.0%, 3peat=0`, `9E alignViol=0, checked=1707`, `9G ghost=0, p95=3/max=3`, `9H posTrait=65.8%, negTrait=60.0%, cap50=15.7%, dutyZeroRoi=0, ellipsis=0`, `Gate 6 300 lives maxRepeat=2, bondLeaks=0, reachedCareers=62/92, chronDup=0.0%`).
* **`npm run qa:deep` (`task-968`, standalone):** **ALL 7 QA GATES + GATE 9 (INCLUDING --deep) PASSED WITH 0 ERRORS** (`9E alignViol=0, checked=2577`, `9H posTrait=68.5%, negTrait=62.0%, cap50=16.9%`, `Gate 7A/7B 2514 specs`, `7D 119 edges / 0 deadlocks`, `1500 lives maxRepeat=2, reachedCareers=69/92, naturalEvents=710/870`, `Grimdark 300 lives standardLeaks=0`).
* **`npm run coverage` & 3-seed `audit-health.mjs` (`42`, `2026`, `40000`, `task-895`):** 전원 exit 0, 28/28 네임드·`met_*` 100%, `mortalOver300=0`, `retireExec=2/2 · 2/2 · 2/2`, `nearLimit=0`.
* **`npm run verify` (문서 편집 후 최종 실행):** `qa` + `audit` + `typecheck` + `test` (`9 files / 75/75 PASS`) + `build` (9 routes) + `qa:dist` (Gate 8 `codexOverviewJS=0KB, narrativeLeaks=0, engineLeaks=0`) 전원 **0 ERRORS**.

---

## 7. 이월된 `P2` 백로그 (v2.1+ 검토 후보 — `PROJECT_GUIDE.md` 6.2장 동시 승격)

> D4 합의에 따라 이번 v2.0 마감 범위를 벗어나지 않도록 보류한 경미 개선 후보 목록이다.

1. **고증·표기 통일 (`iv_lore_auditor` R1 P2 #9~#14 + R2/Delta 메모):**
   * `호마건트`/`호르마건트`, `플라즈마`/`플라스마`, `조어스로프`/`조안스로프` 혼용 통일(`m41_late.js`, `storyletEngine.js`).
   * `ch_s18_era_macharius_echo`(`eras.js:212`) `source` 마카리안 이단 기간 주석 보강(`초기 400~407.M41; 전체 ~70년`).
   * `ch_s18_era_plague_wars_2`(`eras.js:272`) `minYear: 1014` -> `1015`.
   * `ev_s18_xover_guilliman_vahl`(`퍼게이터 미라빌리스`), `ev_s18_xover_draigo_mortarion`(`제로니탄`), `ch_terra_ex_8`(`황궁 내 영웅의 탑`) 명칭 정밀화.
   * `ch_world_necromunda_astartes`(`worlds.js:63`) 비임페리얼 피스트 챕터 3인칭 시점 서술.
   * `stl_distant_echo_rumor` `voidborn` 지문, `05` 타니스 울트라마 보조군 문맥, `06` `001.M42+` `"고참 퍼스트본"` 어조.
   * `narrativeMemory.js :: cleanupRemovedBonds` 삭제 시 부고 전용 배우자/후계자 보관 필드 검토.
   * `narrativeDirector.js:1293` 대면 선택지 결과문 `"든든한 뒷받침 ... 든든한 기반"` 어휘 중복 다듬기.
2. **문체·리듬·조건 틈새 (`iv_prose_a11y_critic` R1 P2 #9~#19 + R2 메모):**
   * `01` `narrativeDirector.js:554` `"지휘 선교"` -> `"지휘 함교"`, `"제국 성간 함대 · 보이드본에서..."` 자연화.
   * `06` 테라 하이 로드 행차(`chapter_master` 비서관 `"눈도장"`), 보스트로야(`초대 총독` -> `당대/옛 총독`).
   * 중첩 작은따옴표(`'발할라 제597연대와 커미사르 케인의 '우연한 영웅담''`), 선택 로그 내 UI 미리보기 수치 괄호(`(성공 시 생명력 +8)`) 제거 검토.
   * `02` 크리그 병사 어조(`구덩이에 코 박는`, `엄지를 치켜세웠다`) 소폭 완화, `01` `[은하 속보]` 직후 레비아탄 중복 서술, `ev_s165_align_dilemma_06`(`alignment_dilemmas.js`) `sceneNeeds: { minUrban: "hive" }`, `high_lords.js:317` `수동적 칙령(디크리 패시브)`.
   * `timeStepper.js:1066-1077`: `tickProceduralEpoch` 직전 `prevActiveEpoch` 스냅샷 전달로 `270.M42` 몽타주가 `271.M42` 신규 위기를 1년 먼저 언급하는 엣지 해소.
   * `05` `297.M41` 서비터 신발 청소 농담 연대기 연속 노출, `03` 테라 초중전차 묘사, `schola_cadet` `directEv=0`(`directCh=3`).
3. **QA·엔진 하드닝 (`iv_redteam_reviewer` R1/R2 P2 메모):**
   * `scripts/qa/coherenceGate.mjs:25-32` `ACQUIRED_NEG_SET` 역시 `statCaps.js :: ACQUIRED_TRAIT_EFFECTS` SSOT 파생으로 통합.
   * `timeStepper.js` `splice -> addLog -> unshift`가 상한 2,400 도달 시 `2401+` 초과할 수 있는 엣지 및 같은 해 `dispatchText` 직후 명시적 `effLabel` 몽타주 역순 엣지 보강.
   * `scripts/blind-playlog.mjs` L405 `일상 기록` 카운트 반영·`goalMet` 별도 경고·L344 `||` 조건 보강, `proseSynthesizer.js` `countChronicleTexts`에 `"세월의 기록"` 포함, `outcomeChronicle.js:1062` 뒤 `syncActorsWithBonds` 호출.
   * Gate 9I/9C가 `ev.text` 외 `textVariants`/`leadVariants`까지 스캔하도록 확장.
   * `tests/phase1a-overhaul.test.tsx` 테스트 5 비결정적 유년기 사망 RNG 시드 고정.
