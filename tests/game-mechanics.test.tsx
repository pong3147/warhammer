import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import GameApp from "../src/components/game/GameApp";
import FullChronicleView from "../src/components/game/FullChronicleView";
import HallOfSoulsApp from "../src/components/hall/HallOfSoulsApp";
import CodexExplorer from "../src/components/codex/CodexExplorer";
import { CORE_DATA } from "../src/data/core/index.js";
import { createImperiumEngine } from "../src/engine/createEngine.js";
import { hasBatchim, josa } from "../src/engine/formatters.js";
import { CENTENARIAN_OP_POOLS, createDynamicCentenarianEvent } from "../src/engine/centenarianOps.js";
import { ACTIVE_SAVE_KEY, applyImportedBackup, loadActiveState, loadHall, saveActiveState, STORAGE_KEY } from "../src/lib/storage";
import { createTestRuntime, FULL_DATA, MOCK_EVENTS, realEngine, startCustomCharacter } from "./_helpers";

describe("Imperialis Vita — Game Mechanics, Stratification & Track A/B Regressions", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders real travel authority/distanceLabel/승인율 and accurate d100 roll statName without empty parens", () => {
    const checkEvent = {
      id: "ev_test_roll_banner",
      title: "판정 배너 테스트",
      category: "테스트 사건",
      text: "지성 판정 테스트.",
      choices: [
        {
          label: "[지성 판정] 테스트 수행",
          check: { stat: "Int", diff: 10 },
          success: { text: "성공했다." },
          fail: { text: "실패했다." }
        }
      ],
      source: "Test Suite"
    };

    let fired = false;
    const engineProxy = {
      ...realEngine,
      createCharacter(cfg: any) {
        const st = realEngine.createCharacter(cfg);
        st.age = 22;
        st.worldId = "terra";
        st.segmentum = "solar";
        st.careerId = "imperial_navy";
        return st;
      },
      advanceQuarter(st: any, opts?: any) {
        if (!fired) {
          fired = true;
          st.pendingEvent = checkEvent;
          return { status: "event", isNewYear: false };
        }
        return realEngine.advanceQuarter(st, opts);
      }
    };

    const { container } = render(<GameApp engineOverride={engineProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    // P0-2 regression: travel panel uses real engine authority, actionLabel, distanceLabel, 승인율
    const travelBox = container.querySelector("#auto-travel-wrap")!;
    expect(travelBox.textContent).not.toContain("승인률");
    const travelSelect = container.querySelector("#sel-travel-world") as HTMLSelectElement;
    expect(travelSelect).toBeTruthy();
    fireEvent.change(travelSelect, { target: { value: "mars" } });
    expect(container.querySelector("#travel-preview-text")?.textContent || "").toContain("같은 성역");
    expect(container.querySelector("#travel-preview-text")?.textContent || "").toContain("승인율");

    // P0-3 regression: roll banner displays real stat name (지성), never empty ()
    fireEvent.click(container.querySelector("#btn-step")!);
    fireEvent.click(container.querySelector(".choice-btn")!);
    const rollBanner = container.querySelector("#roll-banner")!;
    expect(rollBanner.textContent).toContain("직전 판정 (지성):");
    expect(rollBanner.textContent).not.toContain("()");
  });


  it("displays computeCheckPreview capped at 90% with situational modifiers and synchronizes with roll banner", () => {
    const modEvent = {
      id: "ev_test_s19s2_preview",
      title: "고위 난제 판정 검증",
      category: "테스트 사건",
      text: "부상과 암흑 제국 페널티가 투명하게 표시되어야 한다.",
      choices: [
        {
          label: "[지성 판정] 위기를 분석한다",
          check: { stat: "Int", diff: 0 },
          success: { text: "성공." },
          fail: { text: "실패." }
        },
        {
          label: "[의지 판정] 극한의 의지로 버틴다",
          check: { stat: "WP", diff: 35 },
          success: { text: "성공." },
          fail: { text: "실패." }
        }
      ],
      source: "Test Suite"
    };

    let fired = false;
    const engineProxy = {
      ...realEngine,
      createCharacter(cfg: any) {
        const st = realEngine.createCharacter(cfg);
        st.age = 35;
        st.worldId = "baal";
        st.segmentum = "ultima";
        st.careerId = "inquisitor";
        st.wounds = 40;
        st.tags.push("inquisitor", "imperial_nihilus");
        st.stats.Int = 80;
        st.stats.WP = 100;
        return st;
      },
      advanceQuarter(st: any, opts?: any) {
        if (!fired) {
          fired = true;
          st.pendingEvent = modEvent;
          return { status: "event", isNewYear: false };
        }
        return realEngine.advanceQuarter(st, opts);
      }
    };

    const { container } = render(<GameApp engineOverride={engineProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);
    fireEvent.click(container.querySelector("#btn-step")!);

    const btns = Array.from(container.querySelectorAll(".choice-btn")) as HTMLButtonElement[];
    expect(btns).toHaveLength(2);
    // Int 80 - 8(부상) - 5(임페리움 니힐루스) - 9(Tier 5 고위 난제) = 58%
    expect(btns[0].textContent).toContain("위기를 분석한다 지성 성공률 58%");
    expect(btns[0].textContent).toContain("부상 -8");
    expect(btns[0].textContent).toContain("임페리움 니힐루스 -5");
    expect(btns[0].textContent).toContain("고위 난제 -9");
    // WP 100 + 35 - 22 = 113 -> compressed 91.5 -> capped at 90% (상한)
    expect(btns[1].textContent).toContain("의지 성공률 90% (상한)");

    fireEvent.click(btns[0]);
    const banner = container.querySelector("#roll-banner")!;
    expect(banner.textContent).toContain("목표 58");
  });


  it("locks manual travel for forced-duty soldiers, shows admission exam preview, and moves focus safely when a career button disables on rejection", () => {
    const origRand = Math.random;
    const engineProxy = {
      ...realEngine,
      createCharacter(cfg: any) {
        const st = realEngine.createCharacter(cfg);
        st.age = 16;
        st.year = 960;
        st.worldId = "necromunda";
        st.segmentum = "solar";
        st.originId = "planetary_noble";
        st.careerId = "child";
        st.tags = ["noble", "wealthy"];
        st.stats = { WS: 40, BS: 40, T: 40, Ag: 40, Int: 44, WP: 42, Fel: 42, Inf: 45 };
        return st;
      }
    };

    const { container, unmount } = render(
      <GameApp engineOverride={engineProxy} dataOverride={FULL_DATA} />
    );
    startCustomCharacter(container);

    // 14-18 noble apprenticeship notice & admission exam odds shown on administratum card
    const autoWrap = container.querySelector("#auto-careers-wrap")!;
    expect(autoWrap.textContent).toContain("귀족 가문 수습 기간");
    const adminBtn = autoWrap.querySelector(
      '.btn-apply-career[data-cid="administratum"]'
    ) as HTMLButtonElement;
    expect(adminBtn).toBeTruthy();
    expect(adminBtn.textContent).toContain("입단 심사 지원");

    // Focus adminBtn, force non-lethal rejection -> button becomes disabled with 2-yr retry cooldown, focus must NOT drop to body & #sr-live preserves rejection toast
    adminBtn.focus();
    Math.random = () => 0.99;
    try {
      fireEvent.click(adminBtn);
    } finally {
      Math.random = origRand;
    }
    const updatedAdminBtn = container.querySelector(
      '.btn-apply-career[data-cid="administratum"]'
    ) as HTMLButtonElement;
    expect(updatedAdminBtn.disabled).toBe(true);
    expect(updatedAdminBtn.textContent).toContain("재지원 대기 (2년 후)");
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).not.toBe(updatedAdminBtn);
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("입단 심사 탈락");
    unmount();
    localStorage.clear();

    // Forced-duty soldier: manual travel selector must be locked (no #sel-travel-world)
    const soldierProxy = {
      ...realEngine,
      createCharacter(cfg: any) {
        const st = realEngine.createCharacter(cfg);
        st.age = 20;
        st.worldId = "cadia";
        st.segmentum = "obscurus";
        st.careerId = "astra_militarum";
        return st;
      }
    };
    const { container: c2 } = render(
      <GameApp engineOverride={soldierProxy} dataOverride={FULL_DATA} />
    );
    startCustomCharacter(c2);
    expect(c2.querySelector("#sel-travel-world")).toBeNull();
    expect(c2.querySelector("#auto-travel-wrap")?.textContent || "").toContain("수동 이동 잠금");
  });


  it("Stage 19-B/19-C: validates Stage 17-18 high-rank listening telemetry, resolveFactionEndingKey parity, and honorable ending flow", () => {
    localStorage.clear();
    const FORBIDDEN_SYM = /[★↗←✓↑↓]/;
    const profiles = [
      { careerId: "master_of_administratum", worldId: "terra", originId: "terra_high_blood", gender: "female", age: 68, tags: ["administratum", "high_lord_terra"], key: "imperial_standard" },
      { careerId: "living_saint", worldId: "ophelia7", originId: "ecclesiarchy_novice", gender: "female", age: 68, tags: ["living_saint", "saint_mercy_aspect"], key: "living_saint" },
      { careerId: "knight_high_king", worldId: "generic_knight", originId: "knight_house", gender: "female", age: 100, tags: ["imperial_knight", "knight_high_king"], key: "imperial_knight" },
      { careerId: "nav_novator", worldId: "terra", originId: "navigator_house", gender: "male", age: 100, tags: ["navigator", "nav_novator"], key: "navis_navigator" },
      { careerId: "grand_master_of_assassins", worldId: "terra", originId: "schola_progenium", gender: "male", age: 68, tags: ["assassin", "clade_vindicare", "grand_master_assassins", "high_lord_terra"], key: "officio_assassinorum" },
      { careerId: "daemon_prince", worldId: "cadia", originId: "imperial_citizen", gender: "male", age: 68, tags: ["heretic", "daemon_prince", "mark_khorne"], key: "daemon_prince" },
      { careerId: "saint_vessel", worldId: "ophelia7", originId: "ecclesiarchy_novice", gender: "female", age: 100, tags: ["saint_vessel", "saint_spark"], key: "imperial_standard" },
      { careerId: "inquisitor", worldId: "terra", originId: "navigator_house", gender: "male", age: 100, tags: ["navigator", "navis_officer", "inquisitor"], key: "inquisition" }
    ];

    for (const p of profiles) {
      expect(realEngine.getCareer(p.careerId).id).toBe(p.careerId);
      const st = realEngine.createCharacter({
        mode: "custom",
        worldId: p.worldId,
        originId: p.originId,
        traitId: "none",
        eraId: "indomitus",
        gender: p.gender
      });
      st.age = p.age;
      st.year = st.birthYear + p.age;
      st.careerId = p.careerId;
      st.tags = [...new Set([...st.tags, ...p.tags])];

      expect(realEngine.resolveFactionEndingKey(st)).toBe(p.key);
      const summary = realEngine.buildStatusSummary(st);
      expect(summary.length).toBeGreaterThan(40);
      expect(summary.length).toBeLessThanOrEqual(320);
      expect(summary).not.toMatch(/undefined|NaN/);
      expect(summary).not.toMatch(FORBIDDEN_SYM);

      const retChk = realEngine.canRetireHonorably(st);
      expect(retChk.ok).toBe(true);
      const honEv = realEngine.createHonorableEndingEvent(st);
      expect(honEv.title).not.toMatch(FORBIDDEN_SYM);
      expect(honEv.choices.length).toBe(2);
      const grade = realEngine.evaluateLifeGrade(st);
      expect(grade.rank).toBeTruthy();
      expect(grade.verdict).not.toMatch(/undefined|NaN/);
      expect(grade.verdict).not.toMatch(FORBIDDEN_SYM);
    }

    // Live UI verification: resume a saved High Queen state, trigger honorable ending, confirm obituary & single #sr-live
    const hqState = realEngine.createCharacter({
      mode: "custom",
      worldId: "generic_knight",
      originId: "knight_house",
      traitId: "none",
      eraId: "indomitus",
      gender: "female",
      customName: "하이퀸검증"
    });
    hqState.age = 100;
    hqState.year = hqState.birthYear + 100;
    hqState.careerId = "knight_high_king";
    hqState.tags = [...new Set([...hqState.tags, "imperial_knight", "knight_high_king"])];
    hqState.pendingEvent = realEngine.createHonorableEndingEvent(hqState);
    saveActiveState(hqState, realEngine);

    const { container, unmount } = render(<GameApp engineOverride={realEngine} dataOverride={FULL_DATA} />);
    fireEvent.click(container.querySelector("#btn-resume-saved")!);
    expect(container.querySelectorAll("#sr-live")).toHaveLength(1);
    expect(container.querySelector("#active-event-heading")?.textContent).toContain("스론 메카니쿰의 선조가 되다");
    // Choose honorable retirement (first choice) -> enters death summary with matching High Queen obituary
    const retireBtn = container.querySelector(".choice-btn") as HTMLButtonElement;
    fireEvent.click(retireBtn);
    const bodyText = container.textContent || "";
    expect(bodyText).toContain("HIGH MONARCH OF THE KNIGHT WORLD");
    expect(bodyText).toContain("하이 퀸");
    expect(bodyText).not.toMatch(FORBIDDEN_SYM);

    unmount();
    localStorage.clear();
  });


  it("Stage 20-A: resolves optional critSuccess/critFail bespoke outcomes in GameApp UI and preserves fallback", () => {
    const realEngine = createImperiumEngine(FULL_DATA);
    const critEvent = {
      id: "ev_test_s20_crit",
      title: "극단 판정 테스트 사건",
      category: "테스트",
      text: "극단적 판정 분기를 검증하는 사건이다.",
      choices: [
        {
          label: "[지성 판정] 대성공과 대실패를 검증한다",
          check: { stat: "Int", diff: 0 },
          critSuccess: { text: "황금빛 기적의 대성공 산문이 기록되었다.", stats: { Int: 5 } },
          success: { text: "일반 성공 산문이 기록되었다.", stats: { Int: 1 } },
          fail: { text: "일반 실패 산문이 기록되었다.", wounds: -5 },
          critFail: { text: "치명적 대실패 산문이 기록되었다.", wounds: -12 }
        },
        {
          label: "안전하게 물러난다",
          effect: { text: "물러났다." }
        }
      ]
    };

    const fallbackEvent = {
      id: "ev_test_s20_crit_fallback",
      title: "일반 판정 폴백 사건",
      category: "테스트",
      text: "critSuccess 미지정 사건의 폴백을 검증한다.",
      choices: [
        {
          label: "[지성 판정] 일반 성공 폴백 검증",
          check: { stat: "Int", diff: 0 },
          success: { text: "일반 성공 폴백 산문이 정상 출력되었다.", stats: { Int: 1 } },
          fail: { text: "일반 실패 폴백 산문.", wounds: -5 }
        }
      ]
    };

    let step = 0;
    const proxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        step++;
        st.stats.Int = 55;
        st.pendingEvent = step <= 2 ? critEvent : fallbackEvent;
        return { status: "event", event: st.pendingEvent };
      }
    };

    const randSpy = vi.spyOn(Math, "random");
    try {
      const { container, unmount } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
      startCustomCharacter(container);

      // Step 1: force roll <= 5 (critSuccess) -> bespoke critSuccess prose + 대성공 in banner, chronicle, and #sr-live
      randSpy.mockReturnValue(0.01);
      fireEvent.click(container.querySelector("#btn-step")!);
      expect(container.querySelector("#active-event-heading")?.textContent).toContain("극단 판정 테스트 사건");
      fireEvent.click(container.querySelectorAll(".choice-btn")[0]);
      expect(container.querySelector("#roll-banner")?.textContent).toContain("대성공");
      expect(container.querySelector("#recent-log-list")?.textContent).toContain("황금빛 기적의 대성공 산문이 기록되었다.");
      expect(container.querySelector("#sr-live")?.textContent).toContain("대성공(");

      // Step 2: force roll >= 96 (critFail) -> bespoke critFail prose + 대실패 in banner, chronicle, and #sr-live
      randSpy.mockReturnValue(0.98);
      fireEvent.click(container.querySelector("#btn-step")!);
      fireEvent.click(container.querySelectorAll(".choice-btn")[0]);
      expect(container.querySelector("#roll-banner")?.textContent).toContain("대실패");
      expect(container.querySelector("#recent-log-list")?.textContent).toContain("치명적 대실패 산문이 기록되었다.");
      expect(container.querySelector("#sr-live")?.textContent).toContain("대실패(");

      // Step 3: force roll <= 5 on event without critSuccess -> falls back to choice.success prose
      randSpy.mockReturnValue(0.01);
      fireEvent.click(container.querySelector("#btn-step")!);
      fireEvent.click(container.querySelectorAll(".choice-btn")[0]);
      expect(container.querySelector("#roll-banner")?.textContent).toContain("대성공");
      expect(container.querySelector("#recent-log-list")?.textContent).toContain("일반 성공 폴백 산문이 정상 출력되었다.");
      expect(container.querySelector("#sr-live")?.textContent).toContain("대성공(");

      // Red-Team Structural Risk #2: migrateState must sanitize malformed pendingEvent / lastRoll without crashing
      const rawBroken = realEngine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
      rawBroken.pendingEvent = { id: "corrupt_ev", title: "손상", choices: "not_an_array" as any };
      rawBroken.lastRoll = { roll: "NaN" as any, target: null as any };
      const migrated = realEngine.migrateState(rawBroken);
      expect(migrated?.pendingEvent).toBeNull();
      expect(migrated?.lastRoll).toBeNull();

      unmount();
      localStorage.clear();
    } finally {
      randSpy.mockRestore();
    }
  });


  it("Stage 21: renders triple-explicit trait UI (choice preview, gain/heal log, dossier perks & stat caps) and heals via removeTags", () => {
    const realEngine = createImperiumEngine(FULL_DATA);
    const transmutEvent = {
      id: "ev_test_s21_transmute",
      title: "포탄 충격 극복 시련",
      category: "테스트",
      text: "트라우마를 딛고 전선으로 복귀할지 시험한다.",
      choices: [
        {
          label: "[의지 판정] 포화 속 지휘권을 되찾는다",
          check: { stat: "WP", diff: 10 },
          success: {
            text: "트라우마를 이겨 내고 평정을 되찾았다.",
            removeTags: ["shell_shocked"]
          },
          critSuccess: {
            text: "극한의 공포를 꿰뚫고 강철 같은 정신으로 각성했다.",
            removeTags: ["shell_shocked"],
            addTags: ["iron_nerves"]
          },
          fail: {
            text: "여전히 손이 떨렸다.",
            wounds: -5
          }
        },
        {
          label: "조용히 후방으로 물러난다",
          effect: { text: "물러났다." }
        }
      ]
    };

    const proxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        if (!st.tags.includes("shell_shocked") && !st.tags.includes("iron_nerves")) {
          st.tags.push("shell_shocked");
        }
        st.stats.WP = 40;
        st.pendingEvent = transmutEvent;
        return { status: "event", event: st.pendingEvent };
      }
    };

    const randSpy = vi.spyOn(Math, "random");
    try {
      const { container, unmount } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
      startCustomCharacter(container);

      // Dossier shows stat / cap and homeworld + innate trait perks
      expect(container.querySelector("#stats-grid")?.textContent).toContain(" / ");
      expect(container.querySelector("#trait-perks-list")?.textContent).toContain("모성 특전");
      expect(container.querySelector("#trait-perks-list")?.textContent).toContain("선천 재능");

      // Advance to trigger event with shell_shocked
      fireEvent.click(container.querySelector("#btn-step")!);
      expect(container.querySelector("#trait-perks-list")?.textContent).toContain("부정 특성: 포탄 충격");

      // Choice preview shows both normal heal and critSuccess transmutation
      const choiceText = container.querySelectorAll(".choice-btn")[0]?.textContent || "";
      expect(choiceText).toContain("성공 시 특성 치유: 포탄 충격");
      expect(choiceText).toContain("대성공 시 특성 획득: 강철의 신경");

      // Trigger critSuccess (roll <= 5) -> removeTags shell_shocked + addTags iron_nerves
      randSpy.mockReturnValue(0.01);
      fireEvent.click(container.querySelectorAll(".choice-btn")[0]);

      const logText = container.querySelector("#recent-log-list")?.textContent || "";
      expect(logText).toContain("특성 치유: 포탄 충격");
      expect(logText).toContain("특성 획득: 강철의 신경");

      const perksText = container.querySelector("#trait-perks-list")?.textContent || "";
      expect(perksText).toContain("긍정 특성: 강철의 신경");
      expect(perksText).not.toContain("포탄 충격");

      unmount();
      localStorage.clear();
    } finally {
      randSpy.mockRestore();
    }
  });


  it("Stage 21.5: migrateState filters malformed entries inside logs array", () => {
    const engine = createImperiumEngine(FULL_DATA);
    const base = engine.createCharacter({ mode: "custom", eraId: "armageddon", worldId: "terra" });
    const corrupted = {
      ...base,
      logs: [
        null,
        "broken-string",
        42,
        { year: "980.M41", age: 0 },
        { year: "980.M41", age: 0, text: "정상 출생 기록", kind: "birth" }
      ]
    };
    const migrated = engine.migrateState(corrupted);
    expect(migrated).not.toBeNull();
    expect(migrated.logs).toHaveLength(1);
    expect(migrated.logs[0].text).toBe("정상 출생 기록");
  });


  it("Stage 22: supports standard vs grimdark difficulty toggle, legacy fallback, req.difficulty isolation, and -12% grimdark admission penalty", () => {
    const engine = createImperiumEngine(FULL_DATA);

    // 1. Legacy state without difficulty falls back to "standard"
    const legacy = engine.createCharacter({ mode: "custom", eraId: "armageddon", worldId: "terra" });
    delete legacy.difficulty;
    const migrated = engine.migrateState(legacy);
    expect(migrated.difficulty).toBe("standard");

    // 2. req.difficulty isolation
    const stdState = engine.createCharacter({ mode: "custom", difficulty: "standard", eraId: "armageddon", worldId: "terra", originId: "imperial_citizen", traitId: "none" });
    const grimState = engine.createCharacter({ mode: "custom", difficulty: "grimdark", eraId: "armageddon", worldId: "terra", originId: "imperial_citizen", traitId: "none" });
    expect(engine.checkReq(stdState, { difficulty: "grimdark" })).toBe(false);
    expect(engine.checkReq(grimState, { difficulty: "grimdark" })).toBe(true);

    // 3. -12% admission penalty strictly in grimdark (unclamped mid-range stats)
    stdState.careerId = "menial_worker";
    grimState.careerId = "menial_worker";
    stdState.stats = { ...stdState.stats, BS: 35, T: 35, WP: 35, Int: 35 };
    grimState.stats = { ...stdState.stats };
    const stdAdm = engine.getAdmissionPreview(stdState, "astra_militarum");
    const grimAdm = engine.getAdmissionPreview(grimState, "astra_militarum");
    expect(stdAdm).not.toBeNull();
    expect(grimAdm).not.toBeNull();
    expect(stdAdm.target - grimAdm.target).toBe(12);

    // 4. StartScreen radio group switches to grimdark and reflects in DossierPanel badge
    const { container, unmount } = render(<GameApp engineOverride={engine} dataOverride={FULL_DATA} />);
    const grimRadio = container.querySelector("#rad-diff-grimdark") as HTMLInputElement;
    expect(grimRadio).not.toBeNull();
    fireEvent.click(grimRadio);
    expect(grimRadio.checked).toBe(true);

    fireEvent.click(container.querySelector("#btn-start-custom")!);
    const modeBadge = container.querySelector("#lbl-mode-badge")?.textContent || "";
    expect(modeBadge).toContain("그림다크");

    unmount();
    localStorage.clear();
  });


  it("Stage 23: triggers centenarianOps for 100+ characters across all 3 pools with 4-year cooldown and migrateState compatibility", () => {
    const engine = createImperiumEngine(FULL_DATA);
    const base = engine.createCharacter({ mode: "custom", eraId: "armageddon", worldId: "macragge" });
    delete base.lastCentenarianOpYear;
    delete base.recentCentenarianOps;
    const migrated = engine.migrateState(base);
    expect(migrated.lastCentenarianOpYear).toBe(-999);
    expect(migrated.recentCentenarianOps).toEqual([]);

    const helpers = {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      isIncorruptibleState: () => false
    };

    // Under 100 returns null
    expect(createDynamicCentenarianEvent({ ...migrated, age: 99 }, null, helpers)).toBeNull();

    // 1. Transhuman 100+
    const astartes = { ...migrated, age: 120, year: 1100, careerId: "astartes_brother", tags: ["astartes", "transhuman"] };
    const ev1 = createDynamicCentenarianEvent(astartes, null, helpers);
    expect(ev1).not.toBeNull();
    expect(ev1.isDynamicCentenarian).toBe(true);
    expect(ev1.choices.some((ch: { req?: unknown }) => !ch.req)).toBe(true);
    // 4-year cooldown blocks immediate re-trigger
    expect(createDynamicCentenarianEvent({ ...astartes, year: 1102 }, null, helpers)).toBeNull();

    // 2. Mortal elder 100+
    const elder = { ...migrated, age: 105, year: 1085, careerId: "administratum", tags: ["rejuvenat"] };
    const ev2 = createDynamicCentenarianEvent(elder, null, helpers);
    expect(ev2).not.toBeNull();
    expect(ev2.choices.some((ch: { req?: unknown }) => !ch.req)).toBe(true);

    // 3. Chaos immortal 100+
    const chaos = { ...migrated, age: 150, year: 1130, careerId: "daemon_prince", tags: ["heretic", "chaos_aligned", "daemon_prince"] };
    const ev3 = createDynamicCentenarianEvent(chaos, null, helpers);
    expect(ev3).not.toBeNull();
    expect(ev3.choices.some((ch: { req?: unknown }) => !ch.req)).toBe(true);
  });


  it("Stage 23.5 (#25): resolves centenarianOps Choice 0 cleanly across all 14 templates, enforces eligibility guards, and blocks stale #sr-live announcements", () => {
    const engine = createImperiumEngine(FULL_DATA);
    const statPrefixRe = /^\[(백병|사격|강인|민첩|지성|의지|교섭|권위) 판정\]/;
    const demoCtx = {
      worldName: "마크라그",
      isChaos: false,
      isDreadnought: false,
      isGreyKnight: false,
      isCustodes: false,
      isLivingSaint: false,
      isTranshuman: true,
      isTerraOrMars: false,
      careerTier: 4,
      isOgryn: false,
      isAssassin: false,
      isInNihilus: false,
      isVoidCapable: true,
      isMechanicus: true,
      hasRejuvenat: true,
      hasBionic: true,
      isKrieg: false,
      isFeral: false,
      incorruptible: false
    };

    for (const pool of Object.values(CENTENARIAN_OP_POOLS)) {
      for (const op of pool) {
        const st = engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
        st.age = 135;
        st.year = 1133;
        const built = op.build(st, demoCtx);
        expect(statPrefixRe.test(built.choices[0].label)).toBe(true);
        if (op.id === "dyn_cent_daemon_forge") {
          expect(built.text).toContain("다크 메카니쿰");
          expect(built.text).not.toContain("워프석");
        }
        const prevTop = st.logs[0];
        st.pendingEvent = { id: op.id, title: op.title, text: built.text, choices: built.choices, source: built.source };
        const res = engine.resolvePendingChoice(st, 0);
        expect(res).toBeTruthy();
        expect(res.outcome).toBeTruthy();
        expect(st.logs[0]).not.toBe(prevTop);
      }
    }

    // saint_vessel (unascended) must NOT enter TRANSHUMAN_OPS; Custodes excluded from neophyte/space_hulk/ordo_joint
    const helpers = {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      isIncorruptibleState: () => false
    };
    const vessel = engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "ecclesiarchy_novice", traitId: "none", eraId: "indomitus", gender: "female" });
    vessel.age = 112;
    vessel.year = 1110;
    vessel.careerId = "saint_vessel";
    vessel.tags.push("saint_vessel", "rejuvenat");
    const vesselEv = createDynamicCentenarianEvent(vessel, null, helpers);
    const transIds = new Set(CENTENARIAN_OP_POOLS.transhuman.map((o: any) => o.id));
    expect(vesselEv).not.toBeNull();
    expect(transIds.has(vesselEv.id)).toBe(false);

    const custBlocked = new Set(["dyn_cent_neophyte_drill", "dyn_cent_space_hulk", "dyn_cent_ordo_joint"]);
    for (let i = 0; i < 15; i++) {
      const cust = engine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "indomitus", gender: "male" });
      cust.age = 240;
      cust.year = 1238;
      cust.careerId = "adeptus_custodes";
      cust.tags.push("custodes", "transhuman");
      const cev = createDynamicCentenarianEvent(cust, null, { ...helpers, isIncorruptibleState: () => true });
      if (cev) expect(custBlocked.has(cev.id)).toBe(false);
    }

    // GameApp handleChooseEvent prevTopLog guard prevents re-announcing old log on silent/no-op choice
    let fired = false;
    const noopProxy = {
      ...engine,
      advanceQuarter(st: any, opts?: any) {
        if (!fired) {
          fired = true;
          st.pendingEvent = {
            id: "ev_noop_guard",
            title: "무음 가드 테스트",
            category: "테스트",
            text: "가드 검증.",
            choices: [{ label: "무음 선택지" }]
          };
          return { status: "event", isNewYear: false };
        }
        return engine.advanceQuarter(st, opts);
      },
      resolvePendingChoice(st: any) {
        st.pendingEvent = null;
        return { outcome: null };
      }
    };
    const { container, unmount } = render(<GameApp engineOverride={noopProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);
    const initialBirthText = container.querySelector("#recent-log-list li")?.textContent || "";
    fireEvent.click(container.querySelector("#btn-step")!);
    fireEvent.click(container.querySelector(".choice-btn")!);
    expect(container.querySelector("#sr-live")?.textContent || "").not.toContain(initialBirthText.slice(0, 12));
    unmount();
    localStorage.clear();
  });


  it("Stage 23.5 (#26): unlocks zero-corruption penance for mental trauma and enforces immunity, corruption attenuation, Ogryn durability, and geneseed trial bonus", () => {
    const engine = createImperiumEngine(FULL_DATA);

    // 1. Penance at corruption === 0 heals shell_shocked & appears in contextual action description
    const st = engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    st.age = 28;
    st.year = 960;
    st.careerId = "administratum";
    st.corruption = 0;
    expect(engine.performAction(st, "penance").ok).toBe(false);
    st.tags.push("shell_shocked");
    const opts = engine.getContextualOptions(st);
    const penOpt = opts.actions.find((a: any) => a.id === "penance");
    expect(penOpt).toBeTruthy();
    expect(penOpt.desc).toContain("포탄 충격");
    const penRes = engine.performAction(st, "penance");
    expect(penRes.ok).toBe(true);
    expect(st.tags.includes("shell_shocked")).toBe(false);

    // 2. Superhuman/Krieg shell_shocked immunity + Blank/Omega/Ophelia7 corruption attenuation & warp_scarred immunity
    const krieg = engine.createCharacter({ mode: "custom", worldId: "krieg", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    expect(engine.isTraitImmune(krieg, "shell_shocked")).toBe(true);
    const blank = engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "blank", eraId: "armageddon", gender: "female" });
    expect(engine.isTraitImmune(blank, "warp_scarred")).toBe(true);
    blank.corruption = 0;
    blank.pendingEvent = {
      id: "ev_blank_corr",
      title: "워프 노출",
      choices: [{ label: "견딘다", effect: { text: "견뎠다.", corruption: 20, addTags: ["warp_scarred"] } }]
    };
    engine.resolvePendingChoice(blank, 0);
    expect(blank.corruption).toBe(10);
    expect(blank.tags.includes("warp_scarred")).toBe(false);

    // 3. Ogryn 20% wound reduction & geneseed_compatible +8% trialCheck bonus
    const ogryn = engine.createCharacter({ mode: "custom", worldId: "generic_civilised", originId: "imperial_citizen", traitId: "abhuman_ogryn", eraId: "armageddon", gender: "male" });
    ogryn.wounds = 100;
    ogryn.maxWounds = 100;
    ogryn.pendingEvent = {
      id: "ev_ogryn_hit",
      title: "타격",
      choices: [{ label: "버틴다", effect: { text: "버텼다.", wounds: -25 } }]
    };
    engine.resolvePendingChoice(ogryn, 0);
    expect(ogryn.wounds).toBe(80);

    const gs = engine.createCharacter({ mode: "custom", worldId: "macragge", originId: "imperial_citizen", traitId: "geneseed_compatible", eraId: "armageddon", gender: "male" });
    gs.stats.T = 40;
    const gsPrev = engine.computeCheckPreview(gs, { stat: "T", diff: 0, geneseedTrial: true });
    expect(gsPrev.modifiers.some((m: any) => m.label === "진시드 적합" && m.value === 8)).toBe(true);
  });


  it("Stage 23.5 (#27): verifies chronicle-grim filter, awakened anomalies & clean <dl>, trait preview filtering, StartScreen radio a11y, ObituaryModal label, Hall milestones/24-tag cap, and Codex hash focus guard", () => {
    const engine = createImperiumEngine(FULL_DATA);

    // 1. FullChronicleView puts chronicle-grim under daily ("일상 · 부조리"), not major ("중대 사건 · 전직")
    const fcState = engine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "underhive_scum", traitId: "none", eraId: "armageddon", gender: "male" });
    fcState.logs = [
      { year: "981.M41 상반기", age: 20, text: "암울한 그림다크 부조리 기록", kind: "chronicle-grim", badge: "암울한 일상" },
      { year: "981.M41 중반기", age: 20, text: "중대 분기 사건 기록", kind: "event", badge: "사건" }
    ];
    const { container: fcContainer, unmount: fcUnmount } = render(
      <FullChronicleView
        state={fcState}
        engine={engine}
        onCopyChronicle={() => {}}
        onExportTxt={() => {}}
        onBackToGame={() => {}}
        onAnnounce={() => {}}
      />
    );
    fireEvent.click(fcContainer.querySelector('button[data-flfilter="chronicle"]')!);
    expect(fcContainer.textContent).toContain("암울한 그림다크 부조리 기록");
    expect(fcContainer.textContent).not.toContain("중대 분기 사건 기록");
    fireEvent.click(fcContainer.querySelector('button[data-flfilter="major"]')!);
    expect(fcContainer.textContent).not.toContain("암울한 그림다크 부조리 기록");
    expect(fcContainer.textContent).toContain("중대 분기 사건 기록");
    fcUnmount();

    // 2. StartScreen static per-radio aria-describedby & non-slang copy + DossierPanel awakened anomaly & clean <dl> + ActiveEventPanel owned/immune trait preview filter + ObituaryModal aria-labelledby
    const traitFilterEvent = {
      id: "ev_s235_preview_filter",
      title: "특성 예고 필터 검증",
      category: "테스트",
      text: "미보유 치유와 면역 각인은 예고에서 숨겨져야 한다.",
      choices: [
        {
          label: "[의지 판정] 시련에 맞선다",
          check: { stat: "WP", diff: 0 },
          success: { text: "성공.", removeTags: ["shell_shocked"], addTags: ["iron_nerves"] },
          fail: { text: "실패.", addTags: ["shell_shocked"] }
        },
        {
          label: "물러선다",
          effect: { text: "사망 테스트.", instantDeath: "테스트 종료" }
        }
      ],
      source: "Test Suite"
    };
    let evFired = false;
    const uiProxy = {
      ...engine,
      createCharacter(cfg: any) {
        const st = engine.createCharacter({ ...cfg, worldId: "krieg" });
        st.tags.push("savant_genius");
        return st;
      },
      advanceQuarter(st: any, opts?: any) {
        if (!evFired) {
          evFired = true;
          st.pendingEvent = traitFilterEvent;
          return { status: "event", isNewYear: false };
        }
        return engine.advanceQuarter(st, opts);
      }
    };
    const { container: gContainer, unmount: gUnmount } = render(<GameApp engineOverride={uiProxy} dataOverride={FULL_DATA} />);
    expect(gContainer.querySelector("#rad-diff-standard")).toHaveAttribute("aria-describedby", "difficulty-desc-standard");
    expect(gContainer.querySelector("#rad-diff-grimdark")).toHaveAttribute("aria-describedby", "difficulty-desc-grimdark");
    expect(gContainer.textContent).toContain("공략형 불운·부조리 사건");
    expect(gContainer.textContent).not.toContain("억까");

    startCustomCharacter(gContainer);
    // DossierPanel: awakened anomaly shown + <dl id="stats-grid"> stat-item has direct <dt>/<dd> children
    expect(gContainer.querySelector("#trait-perks-list")?.textContent).toContain("후천 각성 특이점: 전략·지성 사반트");
    const firstStatItem = gContainer.querySelector("#stats-grid .stat-item")!;
    expect(firstStatItem.children[0]?.tagName).toBe("DT");
    expect(firstStatItem.children[1]?.tagName).toBe("DD");

    // ActiveEventPanel: Krieg character does NOT own shell_shocked AND is immune to shell_shocked
    fireEvent.click(gContainer.querySelector("#btn-step")!);
    const c0Text = gContainer.querySelectorAll(".choice-btn")[0]?.textContent || "";
    expect(c0Text).toContain("성공 시 특성 획득: 강철의 신경");
    expect(c0Text).not.toContain("성공 시 특성 치유: 포탄 충격");
    expect(c0Text).not.toContain("실패 시 특성 획득: 포탄 충격");
    expect(c0Text).not.toContain("포탄 충격");

    // ObituaryModal aria-labelledby includes #obit-rank and #obit-title
    fireEvent.click(gContainer.querySelectorAll(".choice-btn")[1]);
    expect(gContainer.querySelector("#obit-backdrop[role='dialog']")).toHaveAttribute("aria-labelledby", "obit-rank obit-title");
    gUnmount();
    localStorage.clear();

    // 3. HallOfSoulsApp: saint_vessel excluded from apex_transcendent & storage.ts preserves up to 24 tags
    const tags24 = Array.from({ length: 24 }, (_, i) => `tag_${i + 1}`);
    const imp = applyImportedBackup(
      JSON.stringify({
        hall: [{
          id: "soul_vessel_24",
          name: "미승천 성녀 후보",
          age: 55,
          birthYear: 940,
          deathYear: 995,
          homeWorldId: "ophelia7",
          careerId: "saint_vessel",
          careerHistory: ["child", "ecclesiarchy_priest", "saint_vessel"],
          careerTitle: "성인의 그릇",
          tags: tags24
        }]
      }),
      engine
    );
    expect(imp.ok).toBe(true);
    expect(loadHall()[0].tags).toHaveLength(24);
    const { container: hContainer, unmount: hUnmount } = render(<HallOfSoulsApp />);
    const apexItem = Array.from(hContainer.querySelectorAll(".hall-hint-list li")).find((el) =>
      (el.textContent || "").includes("초월적 존재")
    );
    expect(apexItem).toBeTruthy();
    expect(apexItem?.textContent).toContain("[미달성]");
    hUnmount();
    localStorage.clear();

    // 4. CodexExplorer does NOT steal focus on initial hash mount when user focus is already elsewhere
    const externalBtn = document.createElement("button");
    externalBtn.textContent = "외부 초점 버튼";
    document.body.appendChild(externalBtn);
    externalBtn.focus();
    window.location.hash = "#terra";
    const { unmount: cUnmount } = render(<CodexExplorer section="worlds" />);
    expect(document.activeElement).toBe(externalBtn);
    cUnmount();
    window.location.hash = "";
    externalBtn.remove();
  });


  it("Stage 24 (#28): verifies 4 orthogonal axes, voidborn birth unification, and resolveEventText (leadVariants/textVariants) live rendering in ActiveEventPanel", () => {
    const engine = createImperiumEngine(FULL_DATA);

    // 1. Voidborn birth unification: rogue_trader_scion on hive vs voidborn
    const hiveRt = engine.createCharacter({ mode: "custom", worldId: "generic_hive", originId: "rogue_trader_scion", traitId: "none", eraId: "armageddon", gender: "male" });
    expect(hiveRt.tags).not.toContain("voidborn");
    expect(engine.getStratification(hiveRt)).toMatchObject({
      socialTier: "elite",
      originClass: "noble",
      habitat: "surface",
      bodyClass: "mortal"
    });

    const voidRt = engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "rogue_trader_scion", traitId: "none", eraId: "armageddon", gender: "female" });
    expect(voidRt.tags).toContain("voidborn");
    expect(engine.getStratification(voidRt)).toMatchObject({
      socialTier: "elite",
      originClass: "noble",
      habitat: "void",
      bodyClass: "mortal"
    });

    // 2. resolveEventText with leadVariants & textVariants rendered in ActiveEventPanel
    const sampleEv = {
      id: "ev_s24_ui_variant_test",
      title: "조건부 지문 검증 사건",
      category: "테스트",
      text: "함교의 경보가 울렸다.",
      leadVariants: [
        { req: { anyHabitats: ["void"] }, lead: "성간 기함의 강철 격벽이 흔들리며" },
        { req: { anyOriginClasses: ["noble", "high_noble"] }, lead: "귀족 가문의 문장을 단 채" }
      ],
      choices: [{ label: "상황을 살핀다", effect: { text: "상황을 파악했다." } }],
      source: "Test Suite"
    };
    const resolvedVoid = engine.resolveEventText(sampleEv, voidRt);
    expect(resolvedVoid).toBe("성간 기함의 강철 격벽이 흔들리며 함교의 경보가 울렸다.");
    expect(engine.resolveEventText(sampleEv, hiveRt)).toBe("귀족 가문의 문장을 단 채 함교의 경보가 울렸다.");

    let fired = false;
    const proxy = {
      ...engine,
      createCharacter(cfg: any) {
        return engine.createCharacter({ ...cfg, worldId: "voidborn", originId: "rogue_trader_scion" });
      },
      advanceQuarter(st: any, opts?: any) {
        if (!fired) {
          fired = true;
          st.pendingEvent = { ...sampleEv, text: engine.resolveEventText(sampleEv, st) };
          return { status: "event", isNewYear: false };
        }
        return engine.advanceQuarter(st, opts);
      }
    };
    const { container, unmount } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(container.querySelector(".event-text")?.textContent).toContain("성간 기함의 강철 격벽이 흔들리며 함교의 경보가 울렸다.");
    unmount();
    localStorage.clear();
  });


  it("Stage 24 (#29): blocks choice events and direct timeline at ages 0~5 while converting global cataclysms to witness logs + Cadia/Tanith auto-evac, Baal bunker survival, and #sr-live announcement", () => {
    const engine = createImperiumEngine(FULL_DATA);
    const randSpy = vi.spyOn(Math, "random").mockReturnValue(0.01);
    try {
      // Cadia age-2 infant during 999.M41 -> auto-evac to voidborn, no pendingEvent, logs[0] preserved as witness
      const cadiaInf = engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "imperial_citizen", traitId: "none", eraId: "cadia_rift", gender: "male" });
      cadiaInf.age = 1;
      cadiaInf.quarter = 3;
      cadiaInf.year = 998;
      const res = engine.advanceQuarter(cadiaInf);
      expect(res.status).not.toBe("event");
      expect(cadiaInf.pendingEvent).toBeNull();
      expect(cadiaInf.worldId).toBe("voidborn");
      expect(cadiaInf.seenTimeline).toContain("tl_fall_of_cadia");
      expect(cadiaInf.globalFlags.greatRiftOpened).toBe(true);
      expect(cadiaInf.logs[0]?.badge).toBe("유아기 역사 목격");

      // Tanith age-3 infant during 765.M41 -> auto-evac to generic_civilised
      const tanithInf = engine.createCharacter({ mode: "custom", worldId: "tanith", originId: "imperial_citizen", traitId: "none", eraId: "sabbat", gender: "female" });
      tanithInf.age = 2;
      tanithInf.quarter = 3;
      tanithInf.year = 764;
      engine.advanceQuarter(tanithInf);
      expect(tanithInf.pendingEvent).toBeNull();
      expect(tanithInf.worldId).toBe("generic_civilised");
      expect(tanithInf.seenTimeline).toContain("tl_tanith_fall");
      expect(tanithInf.logs[0]?.badge).toBe("유아기 역사 목격");

      // Baal age-2 infant during 999.M41 -> canon Arx Angelicum bunker survival (stays on baal, no orbital evac)
      const baalInf = engine.createCharacter({ mode: "custom", worldId: "baal", originId: "imperial_citizen", traitId: "none", eraId: "cadia_rift", gender: "male" });
      baalInf.age = 1;
      baalInf.quarter = 3;
      baalInf.year = 998;
      engine.advanceQuarter(baalInf);
      expect(baalInf.pendingEvent).toBeNull();
      expect(baalInf.worldId).toBe("baal");
      expect(baalInf.seenTimeline).toContain("tl_devastation_baal");
      expect(baalInf.logs[0]?.badge).toBe("유아기 역사 목격");

      // UI #sr-live regression: infant historical witness log MUST be announced to blind screen-reader users
      const srProxy = {
        ...engine,
        createCharacter(cfg: any) {
          const st = engine.createCharacter({ ...cfg, worldId: "cadia", originId: "imperial_citizen", eraId: "cadia_rift" });
          st.age = 1;
          st.quarter = 3;
          st.year = 998;
          return st;
        }
      };
      const { container, unmount } = render(<GameApp engineOverride={srProxy} dataOverride={FULL_DATA} />);
      startCustomCharacter(container);
      fireEvent.click(container.querySelector("#btn-step")!);
      const liveText = container.querySelector("#sr-live")?.textContent || "";
      expect(liveText).toContain("유아기 역사 목격");
      unmount();
      localStorage.clear();
    } finally {
      randSpy.mockRestore();
    }
  });


  it("Stage 24 (#30): verifies Krieg age-14 Death Korps, noble lower-career hiding & AutonomousPanel copy, age-18 coming-of-age (parachute/disowned RT revocation), and 16 centenarian ops", () => {
    const engine = createImperiumEngine(FULL_DATA);

    // 1. Krieg 14yo defaults to Death Korps (astra_militarum) AND #sr-live prioritizes kind="career" ([직무 편입]) over same-quarter chronicle at logs[0]
    const randHigh = vi.spyOn(Math, "random").mockReturnValue(0.99);
    try {
      let kriegRef: any = null;
      const kriegProxy = {
        ...engine,
        createCharacter(cfg: any) {
          const st = engine.createCharacter({ ...cfg, worldId: "krieg", originId: "imperial_citizen", eraId: "armageddon", gender: "male" });
          st.age = 13;
          st.quarter = 3;
          st.year = st.birthYear + 13;
          kriegRef = st;
          return st;
        }
      };
      const { container: kCont, unmount: kUnmount } = render(<GameApp engineOverride={kriegProxy} dataOverride={FULL_DATA} />);
      startCustomCharacter(kCont);
      fireEvent.click(kCont.querySelector("#btn-step")!);
      expect(kriegRef.careerId).toBe("astra_militarum");
      expect(kriegRef.tags).toContain("militarum");
      // Chronicle ran after career assignment so logs[0] is chronicle/normal, NOT career — yet #sr-live must prioritize kind="career"
      expect(kriegRef.logs[0]?.kind).not.toBe("career");
      expect(kriegRef.logs.some((l: any) => l.kind === "career" && l.badge === "직무 편입")).toBe(true);
      const kLive = kCont.querySelector("#sr-live")?.textContent || "";
      expect(kLive).toContain("[직무 편입]");
      expect(kLive).toContain("데스 코어 오브 크리그");
      kUnmount();
      localStorage.clear();
    } finally {
      randHigh.mockRestore();
    }

    // 2. Upper-noble hides lower careers in AutonomousPanel and shows updated Stage 24 copy (real DOM buttons, non-empty!)
    const nobProxy = {
      ...engine,
      createCharacter(cfg: any) {
        const st = engine.createCharacter({ ...cfg, worldId: "necromunda", originId: "planetary_noble" });
        st.age = 18;
        st.year = st.birthYear + 18;
        st.stats = { WS: 48, BS: 48, T: 48, Ag: 48, Int: 48, WP: 48, Fel: 48, Inf: 50 };
        return st;
      }
    };
    const { container, unmount } = render(<GameApp engineOverride={nobProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);
    const autoPanel = container.querySelector('aside[aria-labelledby="heading-auto"]');
    expect(autoPanel).not.toBeNull();
    const autoText = autoPanel?.textContent || "";
    expect(autoText).toContain("귀족 가문 수습 기간");
    expect(autoText).toContain("위관 장교 낙하산 임관");
    expect(autoText).toContain("가문 의절");
    const careerBtnTexts = Array.from(autoPanel!.querySelectorAll(".btn-apply-career")).map((el) => el.textContent || "");
    expect(careerBtnTexts.length).toBeGreaterThan(0);
    expect(careerBtnTexts.some((t) => t.includes("행성 노동자") || t.includes("언더하이브 갱단") || t.includes("행성 방위군"))).toBe(false);
    unmount();
    localStorage.clear();

    // 3. Age-18 Q2 coming-of-age event: parachute officer vs disowned RT noble privilege revocation
    const paraSt = engine.createCharacter({ mode: "custom", worldId: "cadia", originId: "planetary_noble", traitId: "none", eraId: "armageddon", gender: "male" });
    paraSt.age = 18;
    paraSt.quarter = 1;
    paraSt.year = paraSt.birthYear + 18;
    paraSt.wounds = 100;
    engine.advanceQuarter(paraSt);
    expect(paraSt.pendingEvent?.isComingOfAge).toBe(true);
    const paraIdx = paraSt.pendingEvent.choices.findIndex((c: any) => c.effect?.acceptCareerOffer === "militarum_officer");
    engine.resolvePendingChoice(paraSt, paraIdx);
    expect(paraSt.careerId).toBe("militarum_officer");
    expect(paraSt.tags).toContain("noble_commission");

    const disSt = engine.createCharacter({ mode: "custom", worldId: "voidborn", originId: "rogue_trader_scion", traitId: "none", eraId: "armageddon", gender: "female" });
    disSt.age = 18;
    disSt.quarter = 2;
    disSt.stats = { WS: 46, BS: 46, T: 46, Ag: 46, Int: 46, WP: 46, Fel: 46, Inf: 46 };
    disSt.pendingEvent = engine.createComingOfAgeEvent(disSt);
    const disIdx = disSt.pendingEvent.choices.findIndex((c: any) => (c.effect?.addTags || []).includes("disowned_noble"));
    engine.resolvePendingChoice(disSt, disIdx);
    expect(disSt.careerId).toBe("menial_worker");
    expect(disSt.tags).toContain("disowned_noble");
    expect(disSt.tags).not.toContain("rogue_trader_blood");
    expect(engine.getStratification(disSt).originClass).toBe("disowned");
    expect(engine.isManualCareerAllowed(disSt, engine.getCareer("astra_militarum"))).toBe(true);
    expect(engine.getTravelProfile(disSt).authority).not.toContain("가문 사설");
    expect(engine.checkReq(disSt, engine.getCareer("rt_seneschal").req)).toBe(false);

    // 4. 21 centenarianOps templates including Custodes Blood Games, Shield-Host, Living Saint miracle, Assassinorum, and covert heretic ops
    const totalOps = Object.values(CENTENARIAN_OP_POOLS).reduce((acc, arr) => acc + arr.length, 0);
    expect(totalOps).toBe(21);
    const cust120 = engine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "indomitus", gender: "male" });
    cust120.age = 125;
    cust120.careerId = "adeptus_custodes";
    cust120.tags.push("custodes", "transhuman");
    const custEv = createDynamicCentenarianEvent(cust120, null, { getWorld: engine.getWorld, getCareer: engine.getCareer, isIncorruptibleState: () => true });
    expect(custEv).toBeTruthy();

    const saint120 = engine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "ecclesiarchy_novice", traitId: "emperor_blessed", eraId: "indomitus", gender: "female" });
    saint120.age = 120;
    saint120.careerId = "living_saint";
    saint120.tags.push("living_saint", "transhuman");
    const saintEv = createDynamicCentenarianEvent(saint120, null, { getWorld: engine.getWorld, getCareer: engine.getCareer, isIncorruptibleState: () => true });
    expect(saintEv).toBeTruthy();
  });


  it("Stage 25 (#32): verifies josa()/hasBatchim(), dreadnought req gate, pre-Rift Eye of Terror ending, Fenris Sanctus / Valhalla Nihilus, and centenarianOps guards", () => {
    // 1) A-P1-6: josa() & hasBatchim()
    expect(hasBatchim("화성")).toBe(true);
    expect(hasBatchim("카디아")).toBe(false);
    expect(hasBatchim("오펠리아 VII")).toBe(true);
    expect(josa("카디아", "이/가")).toBe("가");
    expect(josa("화성", "이/가")).toBe("이");
    expect(josa("바알", "으로/로")).toBe("로");
    expect(josa("화성", "으로/로")).toBe("으로");
    expect(josa("오펠리아 VII", "으로/로")).toBe("로");
    expect(josa("[로드 심문관]", "은/는")).toBe("은");
    expect(josa("챕터 마스터", "은/는")).toBe("는");
    expect(josa("자유", "와/과")).toBe("와");
    expect(josa("영광", "와/과")).toBe("과");

    // 2) A-P0-3: Dreadnought trigger must honor req
    for (const cid of ["renegade_marine", "chaos_lord", "daemon_prince", "astartes_scout"]) {
      const st = realEngine.createCharacter({ mode: "custom", worldId: "macragge", originId: "militarum_family", traitId: "geneseed_compatible", eraId: "armageddon", gender: "male" });
      st.age = 45;
      st.careerId = cid;
      st.tags = cid === "astartes_scout" ? ["astartes"] : ["astartes", "power_armor", "heretic", cid];
      st.wounds = 20;
      realEngine.advanceQuarter(st);
      expect(st.pendingEvent?.id).not.toBe("ev_dreadnought_choice");
    }

    // 3) A-P0-5: 900.M41 chaos heretic honorable ending references Eye of Terror, never Great Rift
    const h900 = realEngine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "badab", gender: "male" });
    h900.year = 900;
    h900.age = 110;
    h900.globalFlags.greatRiftOpened = false;
    h900.careerId = "chaos_champion";
    h900.tags = ["heretic", "chaos_aligned"];
    const hEv = realEngine.createHonorableEndingEvent(h900);
    expect(hEv.text).toContain("공포의 눈");
    expect(hEv.text).not.toContain("대균열");
    expect(hEv.choices[0].label).toContain("공포의 눈");

    // 4) A-P1-7: Fenris=Sanctus, Valhalla=Nihilus post-Great-Rift
    const fen = realEngine.createCharacter({ mode: "custom", worldId: "fenris", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
    fen.year = 1005;
    fen.globalFlags.greatRiftOpened = true;
    realEngine.migrateState(fen);
    expect(fen.tags).not.toContain("imperial_nihilus");

    const val = realEngine.createCharacter({ mode: "custom", worldId: "valhalla", originId: "imperial_citizen", traitId: "none", eraId: "indomitus", gender: "male" });
    val.year = 1005;
    val.globalFlags.greatRiftOpened = true;
    realEngine.migrateState(val);
    expect(val.tags).toContain("imperial_nihilus");

    // 5) A-P1-17 & Round-1 audit regressions: centenarianOps guards, endings 으로서/로서, birth dedup, heretic travel phrasing
    const helpers = { getWorld: realEngine.getWorld, getCareer: realEngine.getCareer, isIncorruptibleState: () => true };
    const offTerraCust = realEngine.createCharacter({ mode: "custom", worldId: "macragge", originId: "terra_high_blood", traitId: "none", eraId: "indomitus", gender: "male" });
    offTerraCust.age = 210;
    offTerraCust.year = 1208;
    offTerraCust.careerId = "adeptus_custodes";
    offTerraCust.tags = ["custodes", "transhuman"];
    for (let i = 0; i < 12; i++) {
      offTerraCust.lastCentenarianOpYear = -999;
      offTerraCust.recentCentenarianOps = [];
      const op = createDynamicCentenarianEvent(offTerraCust, null, helpers);
      expect(op?.id).not.toBe("dyn_cent_blood_games");
      expect(op?.id).not.toBe("dyn_cent_warp_patrol");
    }

    const saintOpSt = realEngine.createCharacter({ mode: "custom", worldId: "ophelia7", originId: "ecclesiarchy_novice", traitId: "emperor_blessed", eraId: "indomitus", gender: "female" });
    saintOpSt.age = 150;
    saintOpSt.year = 1148;
    saintOpSt.careerId = "living_saint";
    saintOpSt.tags = ["living_saint", "transhuman"];
    for (let i = 0; i < 12; i++) {
      saintOpSt.lastCentenarianOpYear = -999;
      saintOpSt.recentCentenarianOps = [];
      const op = createDynamicCentenarianEvent(saintOpSt, null, helpers);
      expect(op?.id).toBe("dyn_cent_living_miracle");
    }

    const dreadOpSt = realEngine.createCharacter({ mode: "custom", worldId: "macragge", originId: "militarum_family", traitId: "geneseed_compatible", eraId: "indomitus", gender: "male" });
    dreadOpSt.age = 310;
    dreadOpSt.year = 1308;
    dreadOpSt.careerId = "astartes_brother";
    dreadOpSt.tags = ["astartes", "power_armor", "dreadnought"];
    for (let i = 0; i < 12; i++) {
      dreadOpSt.lastCentenarianOpYear = -999;
      dreadOpSt.recentCentenarianOps = [];
      const op = createDynamicCentenarianEvent(dreadOpSt, null, { ...helpers, isIncorruptibleState: () => false });
      expect(op?.id).not.toBe("dyn_cent_ordo_joint");
    }

    const assOpSt = realEngine.createCharacter({ mode: "custom", worldId: "terra", originId: "schola_progenium", traitId: "none", eraId: "indomitus", gender: "female" });
    assOpSt.age = 120;
    assOpSt.year = 1118;
    assOpSt.careerId = "assassin_operative";
    assOpSt.tags = ["assassin", "bionic"];
    for (let i = 0; i < 12; i++) {
      assOpSt.lastCentenarianOpYear = -999;
      assOpSt.recentCentenarianOps = [];
      const op = createDynamicCentenarianEvent(assOpSt, null, { ...helpers, isIncorruptibleState: () => false });
      expect(op?.id).not.toBe("dyn_cent_forbidden_codex");
    }

    // Round-1 P0/P1 regressions: endings.js [titleStr]으로서, birth log proper noun dedup, heretic travel wording
    const warmasterSt = realEngine.createCharacter({ mode: "custom", worldId: "terra", originId: "terra_high_blood", traitId: "none", eraId: "armageddon", gender: "male" });
    expect(warmasterSt.logs[0]?.text || "").not.toContain("테라(왕좌 행성)의 테라");
    warmasterSt.age = 85;
    warmasterSt.careerId = "warmaster";
    const wmEv = realEngine.createHonorableEndingEvent(warmasterSt);
    expect(wmEv.text).toContain("으로서");
    expect(wmEv.text).not.toContain("총사령관)]로서");

    const knightBirth = realEngine.createCharacter({ mode: "custom", worldId: "generic_knight", originId: "knight_house", traitId: "none", eraId: "armageddon", gender: "male" });
    expect(knightBirth.logs[0]?.text || "").not.toContain("임페리얼 나이트 기사 행성의 임페리얼 나이트 기사");

    const renTravel = realEngine.createCharacter({ mode: "custom", worldId: "necromunda", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    renTravel.age = 50;
    renTravel.careerId = "renegade_marine";
    renTravel.tags = ["astartes", "heretic", "renegade_marine"];
    renTravel.stats.Inf = 90;
    const origRand2 = Math.random;
    Math.random = () => 0.01;
    try {
      const rRes = realEngine.performAction(renTravel, "travel", "cadia");
      expect(rRes.ok).toBe(true);
      expect(rRes.msg).not.toContain("워프 도약으로 워프 항해를 거쳐");
      expect(rRes.msg).not.toContain("파견");
    } finally {
      Math.random = origRand2;
    }

    expect(josa("《제국법전》", "을/를")).toBe("을");
    expect(josa("Yarrick", "이/가")).toBe("이");
  });

  it("hydrates virtual met_* tags into event & chronicle buckets without polluting state.tags, and triggers death transition + crisis brink + youth/consistency guards", () => {
    const { engine } = createTestRuntime();
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 24;
    st.year = 850;
    st.careerId = "administratum";
    st.pendingEvent = MOCK_EVENTS[0];
    engine.resolvePendingChoice(st, 0);

    // met_guilliman must be stored in directMetCharacters, NOT in state.tags
    expect(st.tags).not.toContain("met_guilliman");
    expect(st.directMetCharacters).toContain("guilliman");
    expect(st.metCharacters).toContain("guilliman");

    // Verify met_guilliman follow-up event actually triggers from bucket pool!
    st.eventCounts = { ev_s26_test_basic: 2 };
    const origRand = Math.random;
    Math.random = () => 0.01;
    let sawGuillimanEvent = false;
    try {
      for (let i = 0; i < 6; i++) {
        st.wounds = 100;
        const res = engine.advanceQuarter(st);
        if (res.status === "event" && st.pendingEvent?.id === "ev_s26_test_guilliman_followup") {
          sawGuillimanEvent = true;
          engine.resolvePendingChoice(st, 0);
          break;
        }
        if (st.pendingEvent) engine.resolvePendingChoice(st, 0);
      }
    } finally {
      Math.random = origRand;
    }
    expect(sawGuillimanEvent).toBe(true);

    // Verify victory prose followed by wounds <= 0 + corruption >= 100 avoids spawn obituary mismatch
    const deathProbe = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    deathProbe.age = 22;
    deathProbe.careerId = "astra_militarum";
    deathProbe.wounds = 5;
    deathProbe.corruption = 96;
    deathProbe.pendingEvent = {
      id: "ev_s26_lethal_win",
      title: "최후의 참호전",
      choices: [
        { label: "돌격한다", effect: { text: "적의 돌격을 겨우 막아 냈다.", wounds: -20, corruption: 8 } }
      ]
    };
    engine.resolvePendingChoice(deathProbe, 0);
    expect(deathProbe.alive).toBe(false);
    expect(deathProbe.deathCause).toContain("최후의 참호전");
    expect(deathProbe.corruption).toBeLessThan(100);
    expect(deathProbe.finalGrade?.rank).not.toBe("CHAOS SPAWN TERMINATED");
    expect(deathProbe.logs.some((l: any) => l.text.includes("누적된 치명상과 탈진은 끝내 육신의 한계를 넘고 말았다."))).toBe(true);

    // Verify young harsh-world mortal (<45) never triggers dyn_twilight_bedside or "노환"
    const youthProbe = engine.createCharacter({
      mode: "custom",
      worldId: "catachan",
      originId: "underhive_scum",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    youthProbe.age = 24;
    youthProbe.wounds = 18;
    const origRand2 = Math.random;
    Math.random = () => 0.99;
    try {
      engine.advanceQuarter(youthProbe);
    } finally {
      Math.random = origRand2;
    }
    expect(youthProbe.pendingEvent?.id).not.toBe("dyn_twilight_bedside");

    // Verify first-time corruption >= 100 opens dyn_corruption_brink instead of instant spawn death
    const corrProbe = engine.createCharacter({
      mode: "custom",
      difficulty: "grimdark",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    corrProbe.age = 30;
    corrProbe.corruption = 95;
    corrProbe.pendingEvent = {
      id: "ev_s26_corr_push",
      title: "금단의 서적",
      choices: [{ label: "펼친다", effect: { text: "금단의 문자가 눈을 태운다.", corruption: 10 } }]
    };
    engine.resolvePendingChoice(corrProbe, 0);
    expect(corrProbe.alive).toBe(true);
    expect(corrProbe.pendingEvent?.id).toBe("dyn_corruption_brink");
    expect(corrProbe.pendingEvent?.choices[0].check.diff).toBe(-30);
  });

  it("Stage 27 C-2: supports early Daemon Prince age-aware warp ops, off-Terra Custodes Shield-Host, 100+ Assassinorum ops, and adult soft pity", () => {
    const engine = realEngine;
    const helpers = {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      isIncorruptibleState: () => false
    };

    // 1. Early-ascended Daemon Prince (age 40) gets warp-dominion op without "100년/영겁" anachronisms or duplicated title tokens
    const dp40 = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "underhive_scum",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    dp40.age = 40;
    dp40.year = dp40.birthYear + 40;
    dp40.careerId = "daemon_prince";
    dp40.tags.push("daemon_prince", "heretic", "chaos_aligned");
    const dpEv = createDynamicCentenarianEvent(dp40, null, helpers);
    expect(dpEv).toBeTruthy();
    expect(dpEv!.category).toBe("워프 패권 작전");
    expect(dpEv!.text).not.toContain("백 년");
    expect(dpEv!.text).not.toContain("영겁");
    expect(dpEv!.title).not.toMatch(/^장수기/);
    expect(dpEv!.title).not.toMatch(/([가-힣]{2,})\s+\1/);

    // 1b. Early Living Saint (age 60) gets explicit earlyTitle ("성광 현현") instead of "베테랑 현현"
    const ls60 = engine.createCharacter({
      mode: "custom",
      worldId: "ophelia7",
      originId: "ecclesiarchy_novice",
      traitId: "emperor_blessed",
      eraId: "indomitus",
      gender: "female"
    });
    ls60.age = 60;
    ls60.year = ls60.birthYear + 60;
    ls60.careerId = "living_saint";
    ls60.tags.push("living_saint", "transhuman", "sororitas");
    const lsEv = createDynamicCentenarianEvent(ls60, null, { ...helpers, isIncorruptibleState: () => true }, { allowVeteranFallback: true });
    expect(lsEv).toBeTruthy();
    expect(lsEv!.title).toContain("성광 현현");
    expect(lsEv!.title).not.toContain("베테랑 현현");

    // 2. Off-Terra Custodes (age 120 on Cadia) can trigger dyn_cent_custodes_shield_host
    const offTerraCust = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "terra_high_blood",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    offTerraCust.age = 120;
    offTerraCust.year = offTerraCust.birthYear + 120;
    offTerraCust.careerId = "adeptus_custodes";
    offTerraCust.tags.push("custodes", "transhuman");
    const seenCustIds = new Set<string>();
    for (let k = 0; k < 12; k++) {
      offTerraCust.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(offTerraCust, null, {
        ...helpers,
        isIncorruptibleState: () => true
      });
      if (ev) seenCustIds.add(ev.id);
    }
    expect(seenCustIds.has("dyn_cent_custodes_shield_host")).toBe(true);
    expect(seenCustIds.has("dyn_cent_blood_games")).toBe(false);

    // 3. Assassinorum operative triggers dedicated assassin ops (and early fallback uses "신전 암살"/"신전 점검", never "원로 암살")
    const ass110 = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "indomitus",
      gender: "female"
    });
    ass110.age = 110;
    ass110.year = ass110.birthYear + 110;
    ass110.careerId = "assassin_operative";
    ass110.tags.push("assassin", "clade_vindicare");
    const seenAssIds = new Set<string>();
    for (let k = 0; k < 12; k++) {
      ass110.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(ass110, null, helpers);
      if (ev) seenAssIds.add(ev.id);
    }
    expect(seenAssIds.has("dyn_cent_assassin_black_dossier")).toBe(true);
    expect(seenAssIds.has("dyn_cent_assassin_temple_trial")).toBe(true);

    ass110.age = 68;
    ass110.year = ass110.birthYear + 68;
    ass110.lastCentenarianOpYear = -999;
    ass110.recentCentenarianOps = [];
    const assEarlyEv = createDynamicCentenarianEvent(ass110, null, helpers, { allowVeteranFallback: true });
    expect(assEarlyEv).toBeTruthy();
    expect(assEarlyEv!.title).toMatch(/^신전 (암살|점검)/);
    expect(assEarlyEv!.title).not.toContain("원로 암살");

    // 3b. Grand Master of Assassins (High Lord of Terra) must be excluded from field assassin ops
    const gmAss = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    gmAss.age = 120;
    gmAss.year = gmAss.birthYear + 120;
    gmAss.careerId = "grand_master_of_assassins";
    gmAss.tags.push("assassin", "grand_master_assassins", "high_lord_terra");
    const seenGmIds = new Set<string>();
    for (let k = 0; k < 12; k++) {
      gmAss.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(gmAss, null, helpers);
      if (ev) seenGmIds.add(ev.id);
    }
    expect(seenGmIds.size).toBeGreaterThan(0);
    expect(seenGmIds.has("dyn_cent_assassin_black_dossier")).toBe(false);
    expect(seenGmIds.has("dyn_cent_assassin_temple_trial")).toBe(false);

    // 3c. Underworld career (hive_crime_lord) must be excluded from Imperial elder bureaucratic/court ops
    const crimeLord = engine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "underhive_scum",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    crimeLord.age = 70;
    crimeLord.year = crimeLord.birthYear + 70;
    crimeLord.careerId = "hive_crime_lord";
    crimeLord.tags.push("crime_lord", "rejuvenat");
    const seenCrimeIds = new Set<string>();
    for (let k = 0; k < 10; k++) {
      crimeLord.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(crimeLord, null, helpers, { allowVeteranFallback: true });
      if (ev) seenCrimeIds.add(ev.id);
    }
    expect(seenCrimeIds.has("dyn_cent_frontier_tithe")).toBe(false);
    expect(seenCrimeIds.has("dyn_cent_forbidden_codex")).toBe(false);
    expect(seenCrimeIds.has("dyn_cent_dynasty_heir")).toBe(false);

    // 4. Adult soft pity increments quietAdultQuarters and resets to 0 on event dispatch
    const pitySt = engine.createCharacter({
      mode: "custom",
      worldId: "generic_civilised",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    pitySt.age = 26;
    pitySt.year = pitySt.birthYear + 26;
    pitySt.careerId = "administratum";
    pitySt.tags.push("administratum");
    pitySt.quietAdultQuarters = 15;
    const origRand = Math.random;
    Math.random = () => 0.99; // Would miss normal 0.28 roll, but soft pity at 15Q forces 1.0
    try {
      const stepRes = engine.advanceQuarter(pitySt);
      expect(stepRes.status).toBe("event");
      expect(pitySt.quietAdultQuarters).toBe(0);
    } finally {
      Math.random = origRand;
    }
  });

  it("Stage 28: Krieg-born senior elders and feral-orbit navigators receive eligible centenarian ops with Vita-Womb safety while Krieg surface enlisted stay excluded", () => {
    const engine = createImperiumEngine(FULL_DATA);
    const helpers = {
      getWorld: engine.getWorld,
      getCareer: engine.getCareer,
      isIncorruptibleState: () => false
    };

    // 1. Krieg-born Grand Master of Assassins on Terra must receive eligible elder ops (no dynasty_heir, no diary/family wording, no field assassin ops)
    const krGma = engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    krGma.worldId = "terra";
    krGma.age = 145;
    krGma.year = krGma.birthYear + 145;
    krGma.careerId = "grand_master_of_assassins";
    krGma.tags.push("assassin", "grand_master_assassins", "high_lord_terra", "rejuvenat");
    const gmaOps = new Set<string>();
    for (let i = 0; i < 16; i++) {
      krGma.lastCentenarianOpYear = -999;
      const ev = createDynamicCentenarianEvent(krGma, null, helpers);
      expect(ev).not.toBeNull();
      gmaOps.add(ev.id);
      expect(ev.id).not.toBe("dyn_cent_dynasty_heir");
      expect(ev.id).not.toBe("dyn_cent_assassin_black_dossier");
      expect(ev.id).not.toBe("dyn_cent_assassin_temple_trial");
      const allText = [ev.title, ev.text, ...(ev.choices || []).flatMap((c: any) => [c.label, c.effect?.text])].join(" ");
      expect(allText).not.toMatch(/옛 일기장|젊은 날의 이름|손주 세대|어머니|아버지/);
    }
    expect(gmaOps.size).toBeGreaterThanOrEqual(2);

    // 2. Krieg enlisted guardsman stationed on Krieg without bionic/rejuvenat remains isolated from civic/court elder ops
    const krTrooper = engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    krTrooper.age = 120;
    krTrooper.year = krTrooper.birthYear + 120;
    krTrooper.careerId = "astra_militarum";
    krTrooper.tags.push("militarum");
    krTrooper.lastCentenarianOpYear = -999;
    expect(createDynamicCentenarianEvent(krTrooper, null, helpers)).toBeNull();

    // 3. Void-capable Navigator orbiting a feral world still receives dyn_cent_void_charter
    const feralNav = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "navigator_house",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    feralNav.worldId = "generic_feral";
    feralNav.age = 130;
    feralNav.year = feralNav.birthYear + 130;
    feralNav.careerId = "nav_novator";
    feralNav.tags.push("navigator", "nav_novator");
    feralNav.lastCentenarianOpYear = -999;
    const navEv = createDynamicCentenarianEvent(feralNav, null, helpers);
    expect(navEv).not.toBeNull();
    expect(navEv.id).toBe("dyn_cent_void_charter");
  });

  it("Stage 29-A: state.bonds lore naming, transition inheritance, SAVE_VERSION 5->6 backfill, and {bond_*:josa} resolution", () => {
    const engine = realEngine;
    expect(engine.SAVE_VERSION).toBe(6);

    // 1. Krieg comrade designation & Vita-Womb safety
    const kr = engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    kr.tags.push("bond_guard_comrade");
    engine.migrateState(kr);
    expect(kr.bonds.bond_guard_comrade).toMatch(/^병사 DK-\d{4}-\d{2}$/);
    expect(kr.bonds.bond_guard_comrade).not.toBe(kr.name);

    // 2. Astartes Battle-Brother male-only prefix
    const sm = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "militarum_family",
      traitId: "geneseed_compatible",
      eraId: "indomitus",
      gender: "male"
    });
    sm.careerId = "astartes_brother";
    sm.tags.push("astartes", "bond_battle_brother");
    engine.migrateState(sm);
    expect(sm.bonds.bond_battle_brother).toMatch(/^형제 /);
    expect(FULL_DATA.NAMES.female.some((f: string) => sm.bonds.bond_battle_brother.includes(f))).toBe(false);

    // 3. SAVE_VERSION 5 -> 6 backfill + heir surname inheritance + prototype key stripping
    const v5 = engine.createCharacter({
      mode: "custom",
      worldId: "generic_civilised",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male",
      customName: "빅토르 마르텔"
    });
    v5.saveVersion = 5;
    v5.tags.push("bond_family", "bond_heir", "bond_comrade", "bond_oath_fulfilled");
    v5.bonds = { invalid_slot: "악성값" } as any;
    engine.migrateState(v5);
    expect(v5.saveVersion).toBe(6);
    expect(v5.bonds.invalid_slot).toBeUndefined();
    expect(v5.bonds.bond_heir).toMatch(/ 마르텔$/);
    expect(v5.bonds.bond_family).toBeTruthy();
    expect(v5.bonds.bond_oath_fulfilled).toBe(v5.bonds.bond_comrade);

    // 4. Transition inheritance (bond_mentor -> bond_mentor_legacy, bond_comrade -> bond_fallen_comrade) & josa
    const tr = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    tr.age = 28;
    tr.careerId = "astra_militarum";
    tr.tags.push("bond_mentor");
    tr.bonds = { bond_mentor: "솔로몬 베인" };
    tr.pendingEvent = engine.resolveEventBonds(
      {
        id: "test_s29_mentor_legacy",
        title: "스승 {bond_mentor}의 유언",
        text: "{bond_mentor:은/는} 마지막 교범을 건넸다.",
        choices: [
          {
            label: "{bond_mentor:과/와} 나눈 맹세를 잇는다",
            effect: {
              text: "{bond_mentor:을/를} 떠나보내고 {bond_mentor_legacy}의 유훈을 품었다.",
              removeTags: ["bond_mentor"],
              addTags: ["bond_mentor_legacy"]
            }
          }
        ]
      },
      tr
    );
    // "베인" ends with batchim ㄴ -> 은, 과, 을
    expect(tr.pendingEvent.text).toBe("솔로몬 베인은 마지막 교범을 건넸다.");
    expect(tr.pendingEvent.choices[0].label).toBe("솔로몬 베인과 나눈 맹세를 잇는다");
    engine.resolvePendingChoice(tr, 0);
    expect(tr.bonds.bond_mentor_legacy).toBe("솔로몬 베인");
    expect(tr.bonds.bond_mentor).toBeUndefined();
    expect(tr.logs[0].text).toBe("솔로몬 베인을 떠나보내고 솔로몬 베인의 유훈을 품었다.");
    const grade = engine.evaluateLifeGrade(tr);
    expect(grade.verdict).toContain("솔로몬 베인");
    expect(grade.verdict).not.toMatch(/\{bond_/);
  });

  it("Stage 29-B: dyn_youth_fatal_stand triggers 3 variants, rescues quarterly fatal wounds once, keeps non-peaceful death causes, and enforces 10-year twilight cooldown", () => {
    const engine = realEngine;
    const origRand = Math.random;

    // 1. Krieg 21yo quarterly wounds <= 0 rescue once
    const kr = engine.createCharacter({
      mode: "custom",
      worldId: "krieg",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    kr.age = 21;
    kr.careerId = "astra_militarum";
    kr.wounds = 0;
    kr.quarter = 1;
    engine.advanceQuarter(kr);
    expect(kr.alive).toBe(true);
    expect(kr.wounds).toBe(1);
    expect(kr.usedYouthFatalStand).toBe(true);
    expect(kr.youthFatalStandAge).toBe(21);
    expect(kr.pendingEvent?.id).toBe("dyn_youth_fatal_stand");
    expect(kr.pendingEvent?.isCrisisBrink).toBe(true);
    expect(kr.pendingEvent?.isHonorableEnding).toBeUndefined();
    expect(kr.pendingEvent?.text).not.toMatch(/어머니|아버지|부모님|자장가|가정식/);

    // Choosing unconditional sacrifice produces non-peaceful death cause
    engine.resolvePendingChoice(kr, 1);
    expect(kr.alive).toBe(false);
    expect(kr.deathCause).not.toMatch(/퇴임|영면|은퇴|안식|승화|합일/);

    // 2. Frontline soldier (Cadia) with named comrade mentions comrade in field-hospital variant
    const cad = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    cad.age = 24;
    cad.careerId = "astra_militarum";
    cad.tags.push("militarum", "bond_guard_comrade");
    cad.bonds = { bond_guard_comrade: "티투스 보스" };
    cad.wounds = 16;
    cad.quarter = 1;
    engine.advanceQuarter(cad);
    expect(cad.pendingEvent?.id).toBe("dyn_youth_fatal_stand");
    expect(cad.pendingEvent?.title).toContain("야전 의무소");
    expect(cad.pendingEvent?.text).toContain("티투스 보스가");

    // 3. 10-year cooldown prevents back-to-back dyn_twilight_bedside at 45 after youth stand at 39
    const cd = engine.createCharacter({
      mode: "custom",
      worldId: "catachan",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    cd.age = 45;
    cd.careerId = "menial_worker";
    cd.usedYouthFatalStand = true;
    cd.youthFatalStandAge = 39;
    cd.wounds = 18;
    cd.quarter = 1;
    Math.random = () => 0.99;
    try {
      engine.advanceQuarter(cd);
      expect(cd.pendingEvent?.id).not.toBe("dyn_twilight_bedside");
      cd.pendingEvent = null;
      cd.age = 50;
      cd.wounds = 18;
      cd.quarter = 1;
      engine.advanceQuarter(cd);
      expect(cd.pendingEvent?.id).toBe("dyn_twilight_bedside");
    } finally {
      Math.random = origRand;
    }

    // 4. Skitarii@Mars routes to frontline, heretic/civilian never leak Krieg/Imperial regiment wording, and <45 quarterly death is non-peaceful
    const sk = engine.createCharacter({ mode: "custom", worldId: "mars", originId: "mechanicus_menial", traitId: "none", eraId: "armageddon", gender: "male" });
    sk.age = 24;
    sk.careerId = "skitarii";
    sk.tags.push("mechanicus", "skitarii");
    expect(engine.createYouthFatalStandEvent(sk).title).toContain("야전 의무소");

    const hc = engine.createCharacter({ mode: "custom", worldId: "krieg", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    hc.age = 24;
    hc.careerId = "chaos_cultist";
    hc.tags.push("heretic", "chaos_aligned");
    const hcEv = engine.createYouthFatalStandEvent(hc);
    expect(`${hcEv.title} ${hcEv.text}`).not.toMatch(/비타-움|황제의 이름으로|연대의 승리/);

    const yd = engine.createCharacter({ mode: "custom", worldId: "terra", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    yd.age = 25;
    yd.careerId = "menial_worker";
    yd.usedYouthFatalStand = true;
    yd.wounds = 0;
    yd.quarter = 1;
    engine.advanceQuarter(yd);
    expect(yd.alive).toBe(false);
    expect(engine.PEACEFUL_DEATH_RE.test(yd.deathCause || "")).toBe(false);
  });

});
