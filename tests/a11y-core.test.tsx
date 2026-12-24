import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import GameApp from "../src/components/game/GameApp";
import ObituaryModal from "../src/components/game/ObituaryModal";
import FocusGrid from "../src/components/game/FocusGrid";
import HallOfSoulsApp from "../src/components/hall/HallOfSoulsApp";
import GlossaryExplorer from "../src/components/glossary/GlossaryExplorer";
import CodexExplorer from "../src/components/codex/CodexExplorer";
import { SPEED_MS } from "../src/components/game/types";
import { CORE_DATA } from "../src/data/core/index.js";
import { EVENTS } from "../src/data/narrative.js";
import { GLOSSARY_CATEGORIES, GLOSSARY_TERMS } from "../src/data/glossary.js";
import { createImperiumEngine } from "../src/engine/createEngine.js";
import { ACTIVE_SAVE_KEY, loadActiveState, STORAGE_KEY } from "../src/lib/storage";
import { FULL_DATA, realEngine, startCustomCharacter } from "./_helpers";

describe("Imperialis Vita — A11y Core (Focus · Modal · SR · Pacing · Codex/Glossary)", () => {
  it("supports 1x=60s/yr base pacing up to 16x, applies customName, hides English stat abbrs, and enforces single #sr-live", () => {
    expect(SPEED_MS[1]).toBe(20000);
    expect(SPEED_MS[2]).toBe(10000);
    expect(SPEED_MS[4]).toBe(5000);
    expect(SPEED_MS[8]).toBe(2500);
    expect(SPEED_MS[16]).toBe(1250);

    const { container } = render(<GameApp engineOverride={realEngine} dataOverride={FULL_DATA} />);
    expect(container.querySelectorAll("#sr-live")).toHaveLength(1);
    expect(container.querySelectorAll('[role="status"]')).toHaveLength(0);

    startCustomCharacter(container);

    // P0-4 regression: customName must actually be applied
    expect(container.querySelector("#char-name")).toHaveTextContent("포커스검증병");
    // P1-4 regression: full Korean origin/trait labels (never mangled single word)
    expect(container.querySelector("#meta-origin")).toHaveTextContent("일반 제국 시민 / 순수 인류 표준형");

    const btn1 = container.querySelector("#btn-speed-1") as HTMLButtonElement;
    const btn8 = container.querySelector("#btn-speed-8") as HTMLButtonElement;
    const btn16 = container.querySelector("#btn-speed-16") as HTMLButtonElement;
    expect(btn1).toHaveTextContent("1배속 (1년 60초)");
    expect(btn8).toHaveTextContent("8배속 (1년 7.5초)");
    expect(btn16).toHaveTextContent("16배속 (1년 3.75초)");
    expect(btn1).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(btn16);
    expect(btn16).toHaveAttribute("aria-pressed", "true");
    expect(btn1).toHaveAttribute("aria-pressed", "false");

    // Visual progress bar MUST remain hidden from screen readers
    expect(container.querySelector(".year-progress-wrap")).toHaveAttribute("aria-hidden", "true");

    // Focus change announcement must not have broken Korean particles
    const faithFocusBtn = container.querySelector('.focus-card[data-focus="faith"]') as HTMLButtonElement;
    expect(faithFocusBtn).toBeTruthy();
    fireEvent.click(faithFocusBtn);
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("연간 삶의 초점을 변경했다");
    expect(container.querySelector("#sr-live")?.textContent || "").not.toContain("기도'으로");
  });


  it("preserves career/action button DOM identity, handles reorders silently, shifts focus on vanish, and falls back to #heading-auto", () => {
    const careerA = realEngine.getCareer("pdf_trooper");
    const careerB = realEngine.getCareer("astra_militarum");
    const careerC = realEngine.getCareer("administratum");

    const actA = { id: "career_action", name: "직군 행동 A", desc: "훈련 A", btnLabel: "행동 A" };
    const actB = { id: "penance", name: "정화 고행 B", desc: "고행 B", btnLabel: "행동 B" };
    const actC = { id: "augmetics", name: "의체 개조 C", desc: "시술 C", btnLabel: "행동 C" };

    let careersOverride: any[] = [careerA, careerB];
    let actionsOverride: any[] = [actA, actB];

    const engineProxy = {
      ...realEngine,
      getContextualOptions(st: any) {
        const base = realEngine.getContextualOptions(st);
        return {
          ...base,
          unlockedCareers: careersOverride,
          actions: actionsOverride
        };
      },
      advanceQuarter(st: any, opts?: any) {
        const r = realEngine.advanceQuarter(st, opts);
        if (st.pendingEvent) {
          st.pendingEvent = null;
          return { status: "ok", isNewYear: r.isNewYear };
        }
        return r;
      }
    };

    const { container } = render(<GameApp engineOverride={engineProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    const stepBtn = container.querySelector("#btn-step") as HTMLButtonElement;
    const cWrap = container.querySelector("#auto-careers-wrap") as HTMLElement;
    const aWrap = container.querySelector("#auto-actions-wrap") as HTMLElement;
    const recentList = container.querySelector("#recent-log-list") as HTMLElement;
    const srLive = container.querySelector("#sr-live") as HTMLElement;

    // Test 1: Unchanged career list across quarter tick keeps exact DOM button & focus
    const initialBtnB = cWrap.querySelector(`.btn-apply-career[data-cid="${careerB.id}"]`) as HTMLButtonElement;
    expect(initialBtnB).toBeTruthy();
    initialBtnB.focus();
    const existingLogLi = recentList.children[0];
    fireEvent.click(stepBtn);
    expect(document.activeElement).toBe(initialBtnB);

    // Test 2: Incremental prepend preserves existing <li> DOM object identity
    if (existingLogLi) {
      expect(Array.from(recentList.children)).toContain(existingLogLi);
    }

    // Test 3: Reorder [C, B, A] keeps focus on non-first B without false focus-shift announcement
    careersOverride = [careerC, careerB, careerA];
    fireEvent.click(stepBtn);
    expect((document.activeElement as HTMLElement)?.dataset?.cid).toBe(careerB.id);
    expect(srLive.textContent || "").not.toContain("초점을 옮겼다");

    // Test 4: Auto-tick removes focused career B while C remains -> shifts to C + announces shift
    careersOverride = [careerC];
    fireEvent.click(stepBtn);
    expect((document.activeElement as HTMLElement)?.dataset?.cid).toBe(careerC.id);
    expect(srLive.textContent || "").toContain("초점을 옮겼다");

    // Test 5: Removing ALL careers falls back to #heading-auto (never document.body)
    careersOverride = [];
    fireEvent.click(stepBtn);
    expect(document.activeElement).toBe(container.querySelector("#heading-auto"));

    // Test 6: Autonomous actions — unchanged tick keeps DOM ref, reorder [C, B, A] preserves middle B silently
    const initialActB = aWrap.querySelector(`.btn-auto-action[data-aid="${actB.id}"]`) as HTMLButtonElement;
    expect(initialActB).toBeTruthy();
    initialActB.focus();
    fireEvent.click(stepBtn);
    expect(document.activeElement).toBe(initialActB);

    actionsOverride = [actC, actB, actA];
    fireEvent.click(stepBtn);
    expect((document.activeElement as HTMLElement)?.dataset?.aid).toBe(actB.id);
    expect(srLive.textContent || "").not.toContain("초점을 옮겼다");

    // Test 7: Removing focused action shifts to remaining + announces, exhausting all falls back to #heading-auto
    actionsOverride = [actA];
    fireEvent.click(stepBtn);
    expect((document.activeElement as HTMLElement)?.dataset?.aid).toBe(actA.id);
    expect(srLive.textContent || "").toContain("초점을 옮겼다");

    actionsOverride = [];
    fireEvent.click(stepBtn);
    expect(document.activeElement).toBe(container.querySelector("#heading-auto"));

    // Test 8: #btn-new-life moves focus to #start-heading
    vi.useFakeTimers();
    fireEvent.click(container.querySelector("#btn-new-life")!);
    act(() => {
      vi.runAllTimers();
    });
    vi.useRealTimers();
    expect(document.activeElement).toBe(container.querySelector("#start-heading"));
  });


  it("focuses #active-event-heading, renders named spotlight <details open>, traps Shift+Tab in ObituaryModal, and closes cleanly on Escape", () => {
    const namedEvent = {
      id: "ev_test_named_focus",
      title: "테스트 네임드 조우",
      category: "테스트 사건",
      characters: ["guilliman"],
      text: "로부테 길리먼과의 짧은 회담.",
      choices: [
        {
          label: "황제를 위하여 명을 받든다",
          effect: { text: "사명을 받아들였다.", instantDeath: "영광스러운 테스트 순직" }
        }
      ],
      source: "Test Suite"
    };

    let fired = false;
    const engineProxy = {
      ...realEngine,
      advanceQuarter(st: any, opts?: any) {
        if (!fired) {
          fired = true;
          st.pendingEvent = namedEvent;
          return { status: "event", isNewYear: false };
        }
        return realEngine.advanceQuarter(st, opts);
      }
    };

    const { container } = render(<GameApp engineOverride={engineProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    fireEvent.click(container.querySelector("#btn-step")!);
    const evHeading = container.querySelector("#active-event-heading");
    expect(evHeading).toBeTruthy();
    expect(document.activeElement).toBe(evHeading);

    const spotlight = container.querySelector("details.named-spotlight") as HTMLDetailsElement;
    expect(spotlight).toBeTruthy();
    expect(spotlight.open).toBe(true);
    expect(spotlight).toHaveTextContent("로부테 길리먼");

    // Choose fatal option -> ObituaryModal opens, focuses #obit-title
    fireEvent.click(container.querySelector(".choice-btn")!);
    const obitTitle = container.querySelector("#obit-title");
    expect(obitTitle).toBeTruthy();
    expect(document.activeElement).toBe(obitTitle);
    expect(container.querySelector("#game-surface")).toHaveAttribute("inert");

    // P0-1 regression: closing ObituaryModal after choice-death must NOT drop focus to document.body
    fireEvent.keyDown(document, { key: "Escape", shiftKey: false });
    expect(container.querySelector("#obit-backdrop")).toBeNull();
    expect(container.querySelector("#game-surface")).not.toHaveAttribute("inert");
    expect(document.activeElement?.id).toBe("recent-chronicle-heading");
  });


  it("traps Shift+Tab from #obit-title inside ObituaryModal without escaping", () => {
    const fatalEvent = {
      id: "ev_test_trap",
      title: "모달 트랩 테스트",
      category: "테스트",
      text: "트랩 테스트.",
      choices: [{ label: "종료", effect: { text: "종료.", instantDeath: "테스트 종료" } }],
      source: "Test"
    };
    let fired = false;
    const engineProxy = {
      ...realEngine,
      advanceQuarter(st: any, opts?: any) {
        if (!fired) {
          fired = true;
          st.pendingEvent = fatalEvent;
          return { status: "event", isNewYear: false };
        }
        return realEngine.advanceQuarter(st, opts);
      }
    };
    const { container } = render(<GameApp engineOverride={engineProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);
    fireEvent.click(container.querySelector("#btn-step")!);
    fireEvent.click(container.querySelector(".choice-btn")!);

    expect(document.activeElement).toBe(container.querySelector("#obit-title"));
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(container.querySelector("#btn-obit-close"));
    fireEvent.keyDown(document, { key: "Tab", shiftKey: false });
    expect(document.activeElement).toBe(container.querySelector("#btn-obit-random"));
  });


  it("filters Warhammer 40k Glossary with debounced #sr-live announcements and focuses target heading on related jump", () => {
    vi.useFakeTimers();
    const { container } = render(
      <GlossaryExplorer categories={GLOSSARY_CATEGORIES} terms={GLOSSARY_TERMS} />
    );
    expect(container.querySelectorAll(".glossary-card")).toHaveLength(GLOSSARY_TERMS.length);

    const search = screen.getByLabelText("워해머 40k 개념 검색");
    fireEvent.change(search, { target: { value: "아스트로노미칸" } });

    const cards = container.querySelectorAll(".glossary-card");
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThan(GLOSSARY_TERMS.length);

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("검색 결과");

    // Reset filter restores all 48 terms and announces immediately
    fireEvent.click(screen.getByText("필터 초기화"));
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(container.querySelectorAll(".glossary-card")).toHaveLength(GLOSSARY_TERMS.length);
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("전체 분야");

    // Related term jump focuses target card <h3> even when unfiltered
    const relLink = container.querySelector('a.glossary-chip[href="#astronomican"]') as HTMLAnchorElement;
    expect(relLink).toBeTruthy();
    fireEvent.click(relLink);
    expect(document.activeElement).toBe(container.querySelector("#astronomican h3"));
    vi.useRealTimers();
  });


  it("provides #sr-live search feedback and empty-state copy in CodexExplorer", () => {
    vi.useFakeTimers();
    const { container } = render(<CodexExplorer section="worlds" />);
    expect(container.querySelectorAll("#sr-live")).toHaveLength(1);
    expect(container.querySelectorAll(".codex-card")).toHaveLength(CORE_DATA.WORLDS.length);

    const search = screen.getByLabelText("코덱스 항목 검색");
    fireEvent.change(search, { target: { value: "존재하지않는행성xyz" } });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(container.textContent).toContain("검색 조건에 맞는 행성이 없다.");
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("0건");
    vi.useRealTimers();
  });


  it("auto-focuses target <h3>/<summary> on hash mount and hashchange across all 5 Codex sections", () => {
    const cases: Array<{ section: "worlds" | "careers" | "chapters" | "timeline" | "characters"; hash: string; selector: string }> = [
      { section: "worlds", hash: "#terra", selector: "#terra h3" },
      { section: "careers", hash: "#tree-custodes", selector: "#tree-custodes summary" },
      { section: "careers", hash: "#custodes_warden", selector: "#custodes_warden h3" },
      { section: "chapters", hash: "#ultramarines", selector: "#ultramarines h3" },
      { section: "timeline", hash: "#tl_fall_of_cadia", selector: "#tl_fall_of_cadia h3" },
      { section: "characters", hash: "#guilliman", selector: "#guilliman h3" }
    ];

    for (const tc of cases) {
      window.location.hash = tc.hash;
      const { container, unmount } = render(<CodexExplorer section={tc.section} />);
      const target = container.querySelector(tc.selector);
      expect(target).toBeTruthy();
      expect(document.activeElement).toBe(target);
      unmount();
    }

    // Verify clearing active search filter + hashchange re-focuses target heading
    window.location.hash = "";
    const { container } = render(<CodexExplorer section="worlds" />);
    const search = screen.getByLabelText("코덱스 항목 검색");
    fireEvent.change(search, { target: { value: "화성" } });
    expect(container.querySelector("#cadia")).toBeNull();

    act(() => {
      window.location.hash = "#cadia";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(container.querySelector("#cadia h3")).toBeTruthy();
    expect(document.activeElement).toBe(container.querySelector("#cadia h3"));
    window.location.hash = "";
  });


  it("renders 1-2 fixed contextual glossary links in DossierPanel without adding links inside event or career cards", () => {
    const sampleEvent = {
      id: "ev_test_no_inline_glossary",
      title: "테스트 분기 사건",
      category: "테스트 사건",
      text: "사건 카드 내부에는 개념 사전 링크가 삽입되지 않아야 한다.",
      choices: [{ label: "진행", effect: { text: "진행했다." } }],
      source: "Test"
    };
    let fired = false;
    const engineProxy = {
      ...realEngine,
      createCharacter(cfg: any) {
        const st = realEngine.createCharacter(cfg);
        st.age = 24;
        st.worldId = "terra";
        st.segmentum = "solar";
        st.careerId = "imperial_navy";
        return st;
      },
      advanceQuarter(st: any, opts?: any) {
        if (!fired) {
          fired = true;
          st.pendingEvent = sampleEvent;
          return { status: "event", isNewYear: false };
        }
        return realEngine.advanceQuarter(st, opts);
      }
    };

    const { container } = render(<GameApp engineOverride={engineProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    const dossierNav = container.querySelector("#dossier-glossary");
    expect(dossierNav).toBeTruthy();
    const links = Array.from(dossierNav!.querySelectorAll("a.dossier-glossary-link")) as HTMLAnchorElement[];
    expect(links.length).toBeGreaterThanOrEqual(1);
    expect(links.length).toBeLessThanOrEqual(2);
    expect(links[0].getAttribute("href")).toContain("/glossary/#imperial_navy");
    expect(links[0].getAttribute("target")).toBe("_blank");
    expect(links[1].getAttribute("href")).toContain("/glossary/#emperor_golden_throne");

    // Verify ZERO glossary links inside event card or autonomous career cards (preserves Tab ergonomics)
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(container.querySelector("#active-event-wrap a[href*='/glossary/']")).toBeNull();
    expect(container.querySelector("#auto-careers-wrap a[href*='/glossary/']")).toBeNull();
  });


  it("Stage 19-A/19-C: enforces 1 named spotlight on trimmed TIMELINE events vs 2 on crossovers with accessible focus & choice resolution", () => {
    localStorage.clear();
    const cadiaTl = CORE_DATA.TIMELINE.find((t: any) => t.id === "tl_fall_of_cadia")!;
    const creedCelestineXover = EVENTS.find((e: any) => e.id === "ev_s19a_xover_creed_celestine")!;
    expect(CORE_DATA.TIMELINE.every((t: any) => (t.characters || []).length <= 1)).toBe(true);
    expect(
      EVENTS.filter((e: any) => e.id.startsWith("ev_s19a_xover_")).every((e: any) => (e.characters || []).length === 2)
    ).toBe(true);
    expect(cadiaTl.characters).toEqual(["creed"]);
    expect(creedCelestineXover.characters).toEqual(["creed", "celestine"]);

    let stepNum = 0;
    const spotlightProxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        stepNum++;
        if (stepNum === 1) {
          st.pendingEvent = { ...cadiaTl, isTimeline: true };
          return { status: "event", event: st.pendingEvent };
        }
        if (stepNum === 2) {
          st.pendingEvent = { ...creedCelestineXover, isTimeline: false };
          return { status: "event", event: st.pendingEvent };
        }
        return realEngine.advanceQuarter(st);
      }
    };

    const { container, unmount } = render(<GameApp engineOverride={spotlightProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    // 1. Trimmed TIMELINE event -> exactly 1 named spotlight card & focus on #active-event-heading
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(document.activeElement).toBe(container.querySelector("#active-event-heading"));
    const tlDetails = container.querySelector("details.named-spotlight") as HTMLDetailsElement;
    expect(tlDetails).not.toBeNull();
    expect(tlDetails.open).toBe(true);
    expect(tlDetails.querySelectorAll(".named-profile-card")).toHaveLength(1);
    expect(tlDetails.querySelector(".named-spotlight-names")?.textContent).toContain("우르사카르 E. 크리드");
    // English name in spotlight card must remain aria-hidden
    expect(tlDetails.querySelector(".named-profile-en")?.getAttribute("aria-hidden")).toBe("true");
    // Resolve unconditional fallback choice (last enabled choice)
    const tlChoices = [...container.querySelectorAll(".choice-btn")] as HTMLButtonElement[];
    const tlFallback = tlChoices.filter((b) => !b.disabled).at(-1)!;
    fireEvent.click(tlFallback);
    expect(container.querySelector("#active-event-heading")).toBeNull();

    // 2. Stage 19-A 2-person crossover -> exactly 2 named spotlight cards & crossover_oath/met_* tags on resolution
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(document.activeElement).toBe(container.querySelector("#active-event-heading"));
    const xoverDetails = container.querySelector("details.named-spotlight") as HTMLDetailsElement;
    expect(xoverDetails).not.toBeNull();
    expect(xoverDetails.querySelectorAll(".named-profile-card")).toHaveLength(2);
    const xoverNames = xoverDetails.querySelector(".named-spotlight-names")?.textContent || "";
    expect(xoverNames).toContain("우르사카르 E. 크리드");
    expect(xoverNames).toContain("성녀 셀레스틴");
    const xoverChoices = [...container.querySelectorAll(".choice-btn")] as HTMLButtonElement[];
    const xoverFallback = xoverChoices.filter((b) => !b.disabled).at(-1)!;
    fireEvent.click(xoverFallback);
    expect(container.querySelector("#active-event-heading")).toBeNull();
    const savedRaw = localStorage.getItem(ACTIVE_SAVE_KEY) || "";
    const savedObj = JSON.parse(savedRaw);
    expect(savedObj.directMetCharacters).toContain("creed");
    expect(savedObj.directMetCharacters).toContain("celestine");
    expect(savedObj.tags).not.toContain("met_creed");
    expect(savedObj.tags).not.toContain("met_celestine");
    expect(savedObj.tags).toContain("crossover_oath");

    unmount();
    localStorage.clear();
  });


  it("Stage 19-D1: opens named spotlight on first/partial-new encounter, collapses on repeat encounter with click-to-expand, hides character badge from SR, and records previouslyMetCharacters", () => {
    localStorage.clear();
    const cadiaTl = CORE_DATA.TIMELINE.find((t: any) => t.id === "tl_fall_of_cadia")!;
    const creedCelestineXover = EVENTS.find((e: any) => e.id === "ev_s19a_xover_creed_celestine")!;
    const creedSolo = EVENTS.find((e: any) => e.id === "ev_named_creed")!;

    // 1. Real advanceQuarter contract (Phase 1B): previouslyMetCharacters uses seenCharacterSpotlights without polluting metCharacters
    const firstCadia = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "cadia_rift",
      gender: "male"
    });
    firstCadia.age = 20;
    firstCadia.year = 999;
    firstCadia.quarter = 1;
    firstCadia.careerId = "astra_militarum";
    const res1 = realEngine.advanceQuarter(firstCadia);
    expect(res1.status).toBe("event");
    expect(firstCadia.pendingEvent?.id).toBe("tl_fall_of_cadia");
    expect(firstCadia.seenCharacterSpotlights).toContain("creed");
    expect(firstCadia.metCharacters).not.toContain("creed");
    expect(firstCadia.pendingEvent?.previouslyMetCharacters).toEqual([]);

    const repeatCadia = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "cadia_rift",
      gender: "male"
    });
    repeatCadia.age = 20;
    repeatCadia.year = 999;
    repeatCadia.quarter = 1;
    repeatCadia.careerId = "astra_militarum";
    repeatCadia.seenCharacterSpotlights = ["creed"];
    const res2 = realEngine.advanceQuarter(repeatCadia);
    expect(res2.status).toBe("event");
    expect(repeatCadia.pendingEvent?.id).toBe("tl_fall_of_cadia");
    expect(repeatCadia.pendingEvent?.previouslyMetCharacters).toEqual(["creed"]);

    // 2. UI behavioral flow across 4 scenarios
    let stepNum = 0;
    const proxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        stepNum++;
        if (stepNum === 1) {
          // First encounter: engine already pushed "creed" into metCharacters, but previouslyMetCharacters is []
          if (!st.metCharacters.includes("creed")) st.metCharacters.push("creed");
          st.pendingEvent = { ...cadiaTl, isTimeline: true, previouslyMetCharacters: [] };
          return { status: "event", event: st.pendingEvent };
        }
        if (stepNum === 2) {
          // Mixed 2-person crossover: creed is already met, celestine is new -> MUST stay open
          if (!st.metCharacters.includes("celestine")) st.metCharacters.push("celestine");
          st.pendingEvent = { ...creedCelestineXover, isTimeline: false, previouslyMetCharacters: ["creed"] };
          return { status: "event", event: st.pendingEvent };
        }
        if (stepNum === 3) {
          // Repeat solo encounter: creed already met -> MUST start collapsed
          st.pendingEvent = { ...creedSolo, isTimeline: false, previouslyMetCharacters: ["creed"] };
          return { status: "event", event: st.pendingEvent };
        }
        if (stepNum === 4) {
          // Legacy save fallback (no previouslyMetCharacters): both met via tags/metCharacters -> MUST start collapsed
          st.pendingEvent = { ...creedCelestineXover, isTimeline: false };
          return { status: "event", event: st.pendingEvent };
        }
        return realEngine.advanceQuarter(st);
      }
    };

    const { container, unmount } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    const resolveFallback = () => {
      const btns = [...container.querySelectorAll(".choice-btn")] as HTMLButtonElement[];
      fireEvent.click(btns.filter((b) => !b.disabled).at(-1)!);
    };

    // Step 1: First encounter -> open === true, visual character badge aria-hidden="true", concise summary kicker
    fireEvent.click(container.querySelector("#btn-step")!);
    const badges1 = [...container.querySelectorAll(".ev-badge.character")];
    expect(badges1).toHaveLength(1);
    expect(badges1[0].getAttribute("aria-hidden")).toBe("true");
    const visibleBadgesText = [...container.querySelectorAll(".event-badges > :not([aria-hidden='true'])")]
      .map((el) => el.textContent || "")
      .join(" ");
    expect(visibleBadgesText).not.toContain("우르사카르 E. 크리드");
    const details1 = container.querySelector("details.named-spotlight") as HTMLDetailsElement;
    expect(details1).not.toBeNull();
    expect(details1.getAttribute("aria-label")).toBeNull();
    expect(details1.open).toBe(true);
    expect(details1.querySelector(".named-spotlight-kicker")?.textContent).toBe("인물 소개");
    resolveFallback();

    // Step 2: Mixed crossover (1 met, 1 new) -> open === true, both visual badges aria-hidden="true"
    fireEvent.click(container.querySelector("#btn-step")!);
    const badges2 = [...container.querySelectorAll(".ev-badge.character")];
    expect(badges2).toHaveLength(2);
    expect(badges2.every((b) => b.getAttribute("aria-hidden") === "true")).toBe(true);
    const details2 = container.querySelector("details.named-spotlight") as HTMLDetailsElement;
    expect(details2.open).toBe(true);
    expect(details2.querySelector(".named-spotlight-kicker")?.textContent).toBe("인물 소개");
    resolveFallback();

    // Step 3: Repeat encounter -> open === false, concise repeat kicker, user can click <summary> to expand & stays open across re-renders
    fireEvent.click(container.querySelector("#btn-step")!);
    const details3 = container.querySelector("details.named-spotlight") as HTMLDetailsElement;
    expect(details3).not.toBeNull();
    expect(details3.getAttribute("aria-label")).toBeNull();
    expect(details3.open).toBe(false);
    expect(details3.querySelector(".named-spotlight-kicker")?.textContent).toBe("재조우 인물 소개");
    fireEvent.click(details3.querySelector("summary.named-spotlight-summary")!);
    expect(details3.open).toBe(true);
    // Trigger parent GameApp re-render via status summary button -> expanded state must NOT snap shut
    fireEvent.click(container.querySelector("#btn-status-summary")!);
    expect((container.querySelector("details.named-spotlight") as HTMLDetailsElement).open).toBe(true);
    resolveFallback();

    // Step 4: Legacy fallback without previouslyMetCharacters -> open === false
    fireEvent.click(container.querySelector("#btn-step")!);
    const details4 = container.querySelector("details.named-spotlight") as HTMLDetailsElement;
    expect(details4).not.toBeNull();
    expect(details4.open).toBe(false);
    expect(details4.querySelector(".named-spotlight-kicker")?.textContent).toBe("재조우 인물 소개");
    resolveFallback();

    unmount();
    localStorage.clear();
  });


  it("Stage 21.5: still announces new chronicle logs to #sr-live after reaching MAX_LOGS (2400)", () => {
    const realEngine = createImperiumEngine(FULL_DATA);
    const proxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        if (st.logs.length < 2400) {
          while (st.logs.length < 2400) {
            st.logs.push({
              year: "980.M41 상반기",
              age: st.age,
              text: "이전 일상 기록",
              kind: "chronicle"
            });
          }
        }
        st.age += 1;
        st.year += 1;
        // Simulate addLog at MAX_LOGS: unshift new entry and prune one old entry so length remains 2400
        st.logs.unshift({
          year: `${st.year}.M41 상반기`,
          age: st.age,
          text: "2400건 상한 이후 새 연대기 기록",
          kind: "chronicle"
        });
        st.logs.pop();
        return { status: "ok", isNewYear: true };
      }
    };

    const { container, unmount } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    fireEvent.click(container.querySelector("#btn-step")!);

    const srText = container.querySelector("#sr-live")?.textContent || "";
    expect(srText).toContain("2400건 상한 이후 새 연대기 기록");

    unmount();
    localStorage.clear();
  });


  it("Stage 25 (#31): enforces FocusGrid AccName separation, unique Codex/Glossary external links, Glossary initial hash focus, Hall stat spacing, rich autonomous #sr-live, event dedup, and saveToHall failure warning", () => {
    // 1) A-P0-2 & A-P1-5: FocusGrid AccName separation + no duplicate event title in #sr-live on stepOneQuarter
    const testEv = {
      id: "ev_s25_dedup_test",
      title: "중복 낭독 검증 사건",
      category: "테스트",
      text: "사건 본문.",
      choices: [{ label: "진행한다", effect: { text: "결과 기록.", stats: { WP: 1 } } }],
      source: "Test"
    };
    let evFired = false;
    const proxy = {
      ...realEngine,
      advanceQuarter(st: any, opts?: any) {
        if (!evFired) {
          evFired = true;
          st.pendingEvent = testEv;
          return { status: "event", isNewYear: false };
        }
        return realEngine.advanceQuarter(st, opts);
      }
    };
    const { container, unmount } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    const focusBtns = Array.from(container.querySelectorAll("#focus-grid button.focus-card"));
    expect(focusBtns.length).toBeGreaterThanOrEqual(6);
    for (const btn of focusBtns) {
      const title = btn.querySelector(".focus-title")?.textContent || "";
      const desc = btn.querySelector(".focus-desc")?.textContent || "";
      expect(btn.textContent).toContain(`${title}: `);
      expect(btn.textContent).not.toContain(`${title}${desc}`);
    }

    fireEvent.click(container.querySelector("#btn-step")!);
    expect(document.activeElement?.id).toBe("active-event-heading");
    expect(container.querySelector("#sr-live")?.textContent || "").not.toContain("중복 낭독 검증 사건");
    unmount();

    // 2) A-P1-1: Rich #sr-live feedback for autonomous career change, rejuvenat/augmetics/penance, and travel
    const stAction = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "planetary_noble",
      traitId: "none",
      eraId: "armageddon",
      gender: "male",
      customName: "아우렐리우스"
    });
    stAction.age = 55;
    stAction.careerId = "administratum";
    stAction.careerHistory = ["child", "administratum"];
    stAction.stats.Inf = 70;
    stAction.stats.Int = 65;
    stAction.stats.WP = 65;
    stAction.corruption = 20;
    const origRand = Math.random;
    Math.random = () => 0.01;
    try {
      const rejRes = realEngine.performAction(stAction, "rejuvenat");
      expect(rejRes.ok).toBe(true);
      expect(rejRes.msg).toContain("리주버냇");
      expect(rejRes.msg).toContain("기대수명 +55년");

      const augRes = realEngine.performAction(stAction, "augmetics");
      expect(augRes.ok).toBe(true);
      expect(augRes.msg).toContain("생체 의체 개조");
      expect(augRes.msg).toContain("최대 생명력 +10");

      const penRes = realEngine.performAction(stAction, "penance");
      expect(penRes.ok).toBe(true);
      expect(penRes.msg).toContain("오염");

      const trRes = realEngine.performAction(stAction, "travel", "mars");
      expect(trRes.ok).toBe(true);
      expect(trRes.msg).toContain("화성");
      expect(trRes.msg).not.toContain("승인 승인");
      expect(trRes.msg).not.toContain("(으)로");

      const joinSt = realEngine.createCharacter({
        mode: "custom",
        worldId: "cadia",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: "male"
      });
      joinSt.age = 18;
      joinSt.stats.BS = 50;
      const joinRes = realEngine.attemptCareerChange(joinSt, "pdf_trooper");
      expect(joinRes.ok).toBe(true);
      expect(joinRes.msg).toContain("취임");
    } finally {
      Math.random = origRand;
    }

    // 3) A-P1-2 & A-P1-3: CodexExplorer & GlossaryExplorer unique Lexicanum aria-labels + Glossary initial hash focus
    for (const sec of ["worlds", "careers", "chapters", "timeline", "characters"] as const) {
      const { container: cCont, unmount: cUnm } = render(<CodexExplorer section={sec} />);
      const extLinks = Array.from(cCont.querySelectorAll<HTMLAnchorElement>("a.codex-link"));
      expect(extLinks.length).toBeGreaterThan(0);
      const labels = new Set<string>();
      for (const a of extLinks) {
        const lbl = a.getAttribute("aria-label") || "";
        expect(lbl).toContain(" — Lexicanum 대조 (새 탭)");
        expect(a.textContent?.trim()).toBe("Lexicanum 대조 (새 탭)");
        labels.add(lbl);
      }
      expect(labels.size).toBe(extLinks.length);
      cUnm();
    }

    window.location.hash = "#warp_immaterium";
    document.body.focus();
    const { container: gCont, unmount: gUnm } = render(
      <GlossaryExplorer categories={GLOSSARY_CATEGORIES} terms={GLOSSARY_TERMS} />
    );
    const warpHeading = gCont.querySelector("#warp_immaterium h3");
    expect(warpHeading).toBeTruthy();
    expect(document.activeElement).toBe(warpHeading);
    window.location.hash = "#astronomican";
    fireEvent(window, new HashChangeEvent("hashchange"));
    const astroHeading = gCont.querySelector("#astronomican h3");
    expect(astroHeading).toBeTruthy();
    expect(document.activeElement).toBe(astroHeading);
    const gLinks = Array.from(gCont.querySelectorAll<HTMLAnchorElement>("a.codex-link"));
    expect(gLinks.length).toBe(GLOSSARY_TERMS.length);
    for (const a of gLinks) {
      expect(a.getAttribute("aria-label")).toContain(" — Lexicanum 대조 (새 탭)");
      expect(a.textContent?.trim()).toBe("Lexicanum 대조 (새 탭)");
    }
    window.location.hash = "";
    gUnm();

    // 4) A-P1-4: HallOfSoulsApp mini stats separate stat name and numeric value with space
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          id: "soul_s25_space",
          name: "검증자",
          age: 62,
          birthYear: 930,
          deathYear: 992,
          homeWorldId: "cadia",
          careerId: "astra_militarum",
          careerTitle: "카디아 보병",
          deathCause: "전사",
          stats: { WS: 44, BS: 52, T: 41, Ag: 38, Int: 35, WP: 48, Fel: 30, Inf: 25 }
        }
      ])
    );
    const { container: hCont, unmount: hUnm } = render(<HallOfSoulsApp />);
    const firstMiniStat = hCont.querySelector(".hall-mini-stat");
    expect(firstMiniStat?.textContent).toMatch(/백병\s+44/);
    hUnm();

    // 5) A-P1-16: loadActiveState rejects whitespace-only name & handleDeath clears active state before saveToHall and warns on quota error
    const blankSave = realEngine.createCharacter({ mode: "custom", worldId: "cadia", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    blankSave.name = "   ";
    localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(blankSave));
    expect(loadActiveState(realEngine)).toBeNull();

    const fatalEv = {
      id: "ev_s25_quota_death",
      title: "저장 공간 부족 사망 테스트",
      category: "테스트",
      text: "마지막 전투.",
      choices: [{ label: "산화한다", effect: { text: "장렬히 산화했다.", instantDeath: "쿼터 테스트 순직" } }],
      source: "Test"
    };
    let qFired = false;
    const qProxy = {
      ...realEngine,
      advanceQuarter(st: any, opts?: any) {
        if (!qFired) {
          qFired = true;
          st.pendingEvent = fatalEv;
          return { status: "event", isNewYear: false };
        }
        return realEngine.advanceQuarter(st, opts);
      }
    };
    const { container: qCont, unmount: qUnm } = render(<GameApp engineOverride={qProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(qCont);
    fireEvent.click(qCont.querySelector("#btn-step")!);
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key: string, value: string) {
      if (key === STORAGE_KEY) {
        // Active save MUST already have been cleared before attempting saveToHall
        expect(localStorage.getItem(ACTIVE_SAVE_KEY)).toBeNull();
        throw new DOMException("QuotaExceededError", "QuotaExceededError");
      }
      return Storage.prototype.setItem.call(this, key, value);
    });
    vi.useFakeTimers();
    try {
      fireEvent.click(qCont.querySelector(".choice-btn")!);
      act(() => {
        vi.advanceTimersByTime(120);
      });
      expect(qCont.querySelector("#sr-live")?.textContent || "").toContain("영혼의 전당 등록에 실패했다");
    } finally {
      vi.useRealTimers();
      setItemSpy.mockRestore();
      qUnm();
    }
  });


  it("Stage 27 C-1 permanent a11y gate: restores ObituaryModal close focus to #recent-chronicle-heading, separates FocusGrid AccName, and enforces unique Codex/Glossary external link labels", () => {
    // 1. ObituaryModal close restores focus to #recent-chronicle-heading when opener is unmounted/disabled
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 42;
    st.alive = false;
    st.deathCause = "카디아 성벽 방어전 중 순직";
    st.finalGrade = realEngine.evaluateLifeGrade(st);

    const Harness = () => {
      const [open, setOpen] = React.useState(true);
      return (
        <div>
          <div id="game-surface">
            <h2 id="recent-chronicle-heading" tabIndex={-1}>실시간 인생 기록</h2>
          </div>
          <ObituaryModal
            open={open}
            state={st}
            engine={realEngine}
            data={FULL_DATA}
            onOpenChronicle={() => {}}
            onCopyObituary={() => {}}
            onRestartRandom={() => {}}
            onRestartCustom={() => {}}
            onClose={() => setOpen(false)}
          />
        </div>
      );
    };
    document.body.focus();
    const { container, unmount } = render(<Harness />);
    expect(document.activeElement?.id).toBe("obit-title");
    fireEvent.click(container.querySelector("#btn-obit-close")!);
    expect(document.activeElement?.id).toBe("recent-chronicle-heading");
    unmount();

    // 2. FocusGrid separates .focus-title and .focus-desc with SR delimiter
    const fg = render(
      <FocusGrid
        focuses={realEngine.FOCUSES}
        currentFocus="survival"
        onSelectFocus={() => {}}
      />
    );
    const focusBtns = Array.from(fg.container.querySelectorAll("button.focus-card"));
    expect(focusBtns.length).toBeGreaterThanOrEqual(6);
    for (const btn of focusBtns) {
      expect(btn.querySelector(".focus-title")).toBeTruthy();
      expect(btn.querySelector(".sr-only")?.textContent).toBe(": ");
      expect(btn.querySelector(".focus-desc")).toBeTruthy();
    }
    fg.unmount();

    // 3. Codex & Glossary external links all have unique non-empty accessible labels across all sections
    const gl = render(
      <GlossaryExplorer
        categories={GLOSSARY_CATEGORIES}
        terms={GLOSSARY_TERMS}
      />
    );
    const glLinks = Array.from(gl.container.querySelectorAll<HTMLAnchorElement>("a[target=\"_blank\"]"));
    const glLabels = glLinks.map((a) => (a.getAttribute("aria-label") || a.textContent || "").trim());
    expect(glLabels.length).toBeGreaterThan(0);
    for (const label of glLabels) {
      expect(label.length).toBeGreaterThan(0);
    }
    expect(new Set(glLabels).size).toBe(glLabels.length);
    gl.unmount();

    const codexSections: Array<"worlds" | "careers" | "chapters" | "timeline" | "characters"> = [
      "worlds",
      "careers",
      "chapters",
      "timeline",
      "characters"
    ];
    for (const section of codexSections) {
      const cx = render(<CodexExplorer section={section} />);
      const cxLinks = Array.from(cx.container.querySelectorAll<HTMLAnchorElement>("a[target=\"_blank\"]"));
      const cxLabels = cxLinks.map((a) => (a.getAttribute("aria-label") || a.textContent || "").trim());
      for (const label of cxLabels) {
        expect(label.length).toBeGreaterThan(0);
      }
      expect(new Set(cxLabels).size).toBe(cxLabels.length);
      if (section === "worlds") {
        expect(cxLabels.length).toBeGreaterThan(0);
      }
      cx.unmount();
    }
  });
});
