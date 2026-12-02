# Stage 29 마스터 실행 계획서 — 인연 고유 인명(`state.bonds`), 청년 치명상 임종 분기(`age < 45`) 및 경량 기술 마감 (`L4`)

> **상태:** `[진행 중]` (착수 기준선: Stage 28 완료 커밋 `51448a6`)
> **합의 근거:** `/grill-me` 6단계 설계 인터뷰(범위 · 인연 11+4슬롯/명명 고증 · 서사 리트로핏+소규모 연대기 팩 · UI/전당 인라인 노출 · 청년 치명상 발동/인터셉트 · 2지선다/10년 쿨다운) 전량 합의 확정.
> **운영 규약:** 본 계획서의 모든 단계(`29-A ~ 29-D`)가 100% 완료·검증·3인 읽기 전용 감사 `PASS`되면 상세 완료 보고서를 `docs/archive/ROADMAP_STAGE29.md`로, 본 계획서를 `docs/archive/PLAN_STAGE29_BONDS_YOUTH.md`로 무손실 이관한다.

---

## 0. 착수 기준선 (Stage 28 마감 스냅샷)

* **코퍼스:** `WORLDS=23`, `ORIGINS=11`, `TRAITS=12`, `CAREERS=91(+child)`, `CHAPTERS=9`, `CHARACTERS=28`, `TIMELINE=29`, `EVENTS=870`, `CHRONICLES=1,071`, `GLOSSARY=48`, `TAG_LABELS=230`, `WORLD_TAG_LABELS=49`, `SAVE_VERSION = 5`.
* **모듈:** 엔진 12모듈(`maxEngine=70.4KB`), 스타일 4파일(`maxCss=19.6KB`), 테스트 `Vitest 41/41 PASS`, 게임 아일랜드/스토리지/기록서 `any` 0건(정적 아일랜드 잔여 `any` 3파일).
* **불변 제약:** 스크린 리더 접근성(`#sr-live` 단일, 단일 문자 단축키 0건, 장식 기호 0건, 불필요한 헤딩 추가 금지), `src/data/events/**` 110KB/2,200줄 · `src/data/chronicles/**` 70KB/1,400줄 상한, 소프트락 0건, 크리그 비타-움 정합성 100%, Gate 8 정적 페이지 12엔진 모듈·`narrative.js` 0KB 격리.

---

## 1. Stage 29-A: 인연 고유 이름 슬롯 (`state.bonds`, `SAVE_VERSION 5 -> 6`)

### 1.1 슬롯 아키텍처 & 로어 명명 고증 (`src/engine/formatters.js` · `src/engine/narrativeMemory.js` · `src/engine/stateLifecycle.js`)
* **`SAVE_VERSION = 6`** (`src/engine/formatters.js`):
  * `BOND_TAG_KEYS` (15종 정본):
    * **인물 슬롯 11종:** `bond_childhood_friend`, `bond_comrade`, `bond_guard_comrade`, `bond_battle_brother`, `bond_ordo_partner`, `bond_void_companion`, `bond_heretic_pact`, `bond_mentor`, `bond_rival`, `bond_family`, `bond_heir`.
    * **상태 전이 4종:** `bond_fallen_comrade`, `bond_mentor_legacy`, `bond_rival_resolved`, `bond_oath_fulfilled`.
  * `formatBondTagLabel(tag, bonds, tagLabels, style = "colon")`: 경량 표시 헬퍼 (`"colon"` -> `가정과 배우자: 카타리나 보스`, `"paren"` -> `가정과 배우자(카타리나 보스)`).
* **고증 명명 생성 (`narrativeMemory.js`):**
  * **크리그 (`homeWorldId === "krieg" || worldId === "krieg"`):** `bond_comrade`/`bond_guard_comrade`/`bond_mentor`/`bond_rival`/`bond_childhood_friend`는 비타-움 인식표 형식 `병사 DK-XXXX-XX` 생성(주인공 본인 번호 및 기존 인연과 중복 배제).
  * **아스타르테스/그레이 나이트 `bond_battle_brother`:** 남성명 전용 풀(`DATA.NAMES.male`) 기반 `형제 <이름>`(예: `형제 티투스`) 생성 — 여성명 유입 원천 차단.
  * **자녀·후계자 `bond_heir`:** 비크리그·성씨 보유 주인공이면 주인공의 성씨를 승계(`"<이름> <주인공 성씨>"`), 크리그/성씨 미상 시 일반 풀 생성.
  * **기타 8종 인물 인연:** `DATA.NAMES.male/female` + `DATA.NAMES.surnames` 조합(주인공 이름 및 기존 `state.bonds` 전 슬롯과 중복 금지; `bond_family`는 일반 로어 성별 균형 적용).
* **상태 전이 이름 자동 승계 (`syncBondsForOutcome`):**
  * `bond_fallen_comrade` <- `removeTags` 또는 활성 슬롯 중 `bond_comrade`, `bond_guard_comrade`, `bond_battle_brother`, `bond_ordo_partner`, `bond_void_companion`의 이름 승계.
  * `bond_mentor_legacy` <- `bond_mentor` 승계.
  * `bond_rival_resolved` <- `bond_rival` 승계.
  * `bond_oath_fulfilled` <- 활성 `bond_guard_comrade`/`bond_battle_brother`/`bond_ordo_partner`/`bond_void_companion`/`bond_comrade` 승계.
  * **실행 순서 보장 (`outcomeChronicle.js`):** (1) `addTags` 전이 승계 + 신규 인연 이름 생성 -> (2) `outcome.text`·`outcome.instantDeath` 치환 -> (3) `removeTags` 단절 인연 키 정리(이미 전이된 이름은 대상 키에 보존).
* **플레이스홀더 + 조사 치환 (`resolveBondText`):**
  * 문법: `{bond_<slot>}` 또는 `{bond_<slot>:<조사쌍>}` (`이/가`, `은/는`, `을/를`, `와/과`, `과/와`, `으로/로`, `이라/라`, `이나/나`, `이란/란`, `아/야`).
  * `josa()` 연동으로 받침·ㄹ 받침·크리그 인식표 숫자(`0/1/3/6/7/8`)까지 자동 호응.
  * 결손 방어: 슬롯 미등록 상태에서도 역할별 한국어 폴백 명사(`BOND_FALLBACK_NOUNS`) + `josa()`로 치환해 런타임 원시 `{bond_*}` 노출 `0건` 보장.
  * 전 경로 적용: `dispatchPending` (`ev.title`, `ev.text`, `ev.choices[].label` 불변 복제), `applyOutcome` (`outcome.text`, `outcome.instantDeath`), `applyChronicle` (`ch.text`), `endings.js` (`buildBondEpilogueLine` 15종 + `createYouthFatalStandEvent`).
* **세이브 마이그레이션 & 영혼의 전당 보존:**
  * `stateLifecycle.js`: `createCharacter`에 `bonds: {}`, `usedYouthFatalStand: false`, `youthFatalStandAge: null` 초기화; `migrateState`(`SAVE_VERSION 5 -> 6`)에서 기존 `state.tags`의 모든 `bond_*` 태그에 누락된 이름을 자동 백필하고 비정상/프로토타입 오염 키 제거.
  * `src/lib/storage.ts`: `HallEntry.bonds?: Record<string, string>` (최대 15키, `BOND_TAG_KEYS` 화이트리스트 + 프로토타입 오염 차단 + 40자 상한) 저장·새니타이징·백업/복원 왕복 지원.
* **UI · 스크린 리더 노출 (헤딩 0개 추가):**
  * `DossierPanel.tsx`: 기존 `보유 이력 및 특성` 태그 칩에 `formatBondTagLabel(t, state.bonds, engine.TAG_LABELS, "colon")` 인라인 표시.
  * `ObituaryModal.tsx`: 기존 `인연 기록` 줄 및 핵심 전환점에 `formatBondTagLabel(..., "paren")` 병기.
  * `HallOfSoulsApp.tsx` & `chronicleText.ts`: 상세 생애 조서·요약 복사·`.txt` 기록서 내보내기에 인연 이름 병기.

---

## 2. Stage 29-B: 단명·크리그 청년 전용 치명상 임종 분기 (`dyn_youth_fatal_stand`, `age < 45`)

* **자격 조건 (`createEngine.js` · `endings.js`):**
  * `14 <= state.age < 45`, 비초인·비암살청 필멸자 (`!isTranshuman`, `tree !== "officio_assassinorum"`, `astartes`/`custodes`/`grey_knight`/`dreadnought`/`daemon_prince`/`living_saint`/`transhuman` 제외).
  * 대상 환경: 크리그(`homeWorldId === "krieg" || worldId === "krieg"`), 가혹/죽음/격전/야만/방사능/언더하이브 행성(`death`, `warzone`, `radiation`, `feral`, `underhive`, `krieg` 행성 태그), 또는 최전선/군사 직군(`habitat === "frontline"` 또는 `realm === "military"`).
  * 독립 1회성 플래그: `!state.usedYouthFatalStand` (`state.youthFatalStandAge = state.age` 기록).
  * `ev_dreadnought_choice`·`dyn_twilight_bedside`·`deathProbe` 비충돌 격리:
    * **발동 시점 (합의 확정):** `advanceQuarter` 내에서 (A) 분기 빈사(`1 <= state.wounds <= 25`), 또는 (B) 분기 연간 환경·소모로 `state.wounds <= 0`에 도달한 직후 1회 구제(`state.wounds = 1` 클램프 후 즉시 `dyn_youth_fatal_stand` 오픈). `outcomeChronicle.js` 사건 선택지 직접 치명상(`wounds <= 0`)과 `instantDeath`는 기존 즉사 유지.
    * **45세+ 황혼 병상(`dyn_twilight_bedside`) 중복 차단:** `state.youthFatalStandAge == null || state.age - state.youthFatalStandAge >= 10` 조건 추가.
* **3종 로어 변주 & 선택지 (`endings.js` `createYouthFatalStandEvent`):**
  1. **크리그 참호·속죄 변주:** 진흙 참호와 방독면 너머 인식표(`state.name`)를 쥐고 벌이는 최후의 속죄(가족·어머니·가정식 표현 0건).
  2. **전선 야전 의무소 변주:** 포성 속 야전 의무소 들것 위의 마지막 호흡(보유 시 `{bond_guard_comrade}`/`{bond_comrade}` 인명 호명 연동).
  3. **가혹 행성·하층 구역 변주:** 독기·괴수·공장 재해 치명상 직후 구호소/현장의 마지막 숨결.
  * **2지선다 (`isCrisisBrink: true`, `isHonorableEnding` 미사용):**
    1. `[강인 판정]` (표준 `-10`, 그림다크 `-20`):
       * `critSuccess`: 생명력 `+16` / 그림다크 `+12`, `WP +3`, `T +2`, `addTags: ["battle_hardened"]`.
       * `success`: 생명력 `+12` / 그림다크 `+8`, `WP +2`.
       * `fail`: 치명상 악화로 순직/전사 (`instantDeath` — 비평화 사인, `"영면"`/`"퇴임"`/`"안식"` 미사용).
    2. *(무조건 선택지 · 소프트락 0건)*: 마지막 유언·탄창·속죄를 남기고 전선/현장에서 장렬히 전사·순직 (`instantDeath` — 비평화 사인).

---

## 3. Stage 29-C: 기존 인연 서사 `{bond_*}` 리트로핏 & 소규모 연대기 팩

* **기존 핵심 인연 파일 리트로핏 (`iv_data_writer` 병렬, 배타 소유):**
  * 사건 3파일: `src/data/events/themes/bonds_s21_6.js`, `src/data/events/themes/bonds_everyday_s27.js`, `src/data/events/themes/lifecycle_elder.js` (인연 섹션).
  * 연대기 3파일: `src/data/chronicles/bonds_s21_6.js`, `src/data/chronicles/bonds_everyday_s27.js`, `src/data/chronicles/lifecycle.js` (인연 섹션).
  * 부고: `src/engine/endings.js` `buildBondEpilogueLine` 15종 인연 추모 문장(메인 소유).
* **신규 소규모 연대기 팩 (`src/data/chronicles/bonds_youth_s29.js`, 14건):**
  * 고유 인명 `{bond_*}` 체감 일상 연대기 6건(전우·스승·배우자·자녀·배틀 브라더·정적) + 청년 전선·크리그·가혹 행성 생존 연대기 4건 + **`difficulty: "grimdark"` 전용 연대기 4건**(인연 상실 공포·크리그 참호·청년 야전 의무소 — `imperialis-vita-orchestrator` `L4` 규약 준수).

---

## 4. Stage 29-D: 경량 기술 보강 3건 · QA 게이트 · 테스트 · 감사 · 아카이브 마감

1. **Gate 3 플레이스홀더 이원화 (`scripts/qa.mjs`):**
   * 서사 데이터(`src/data/events/**`, `src/data/chronicles/**`)에서 `{bond_<slot>}` / `{bond_<slot>:<허용조사>}` 문법 엄격 검증(미등록 슬롯·오타 조사 즉시 실패), 비서사 파일(코어/UI/사전)에서는 원시 `{bond_*}` 전면 차단.
   * Gate 6 시뮬레이션 및 `audit-health.mjs` 런타임 로그/사건/부고에서 미치환 `{bond_...}` `0건` 하드 게이트 추가.
2. **경량 기술 보강 3건:**
   * **B-1:** `scripts/qa/regressionGate_s24_27.mjs` 2-변형 린터에 `isOgryn` 및 비혈전유희 `isTerraOrMars` 변형 추가 + Stage 29 회귀 단언(`bonds`·전이 승계·`SAVE_VERSION 5->6` 백필·`dyn_youth_fatal_stand`·10년 쿨다운·`isPeacefulEnd` 비오분류) 추가; `scripts/audit-health.mjs` 자율 전직·행동·이동 직후 `sampleNewLogs` 계측 + `HallEntry.bonds` 왕복 검증 + 런타임 미치환 `{bond_*}` 카운터.
   * **B-2:** `scripts/qa.mjs` Gate 1에서 `src/styles/*.css` 전 파일의 `src/layouts/BaseLayout.astro` ESM 임포트 누락 및 `global.css` 선행 캐스케이드 순서 자동 검증.
   * **B-3:** `src/components/hall/HallOfSoulsApp.tsx`, `src/components/codex/CodexExplorer.tsx`, `src/lib/codexMeta.ts` 잔여 `any` 전량 제거(`types.ts` 코어 타입 재사용) -> `src/` 전체 `any` **0건** 달성.
3. **Vitest 회귀 테스트 보강 (`tests/game-mechanics.test.tsx`, `tests/chronicle-hall.test.tsx`):**
   * `state.bonds` 로어 생성(크리그 인식표, 아스타르테스 남성명, 자녀 성씨 승계), 전이 자동 승계, `{bond_*:조사}` 받침/숫자 치환, `SAVE_VERSION 5 -> 6` 백필, `dyn_youth_fatal_stand` 3변주·분기 치명상 구제·`deathProbe` 비파괴·10년 쿨다운·비평화 사인 분류, `HallEntry.bonds` 저장/복원 왕복 검증.
4. **최종 검증 & 3인 읽기 전용 독립 감사 (`iv_lore_auditor`, `iv_prose_a11y_critic`, `iv_redteam_reviewer`):**
   * `npm run verify` + `npm run qa:deep` + `npm run coverage` 0오류·0경고, 3인 감사 전원 `PASS`, `ROADMAP_STAGE29.md`·`PLAN_STAGE29_BONDS_YOUTH.md` 아카이브 무손실 이관, `PROJECT_GUIDE.md`·`README.md` 동기화, 커밋 & 푸시.
