import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";
import GameApp from "../src/components/game/GameApp";
import ActiveEventPanel from "../src/components/game/ActiveEventPanel";
import FocusGrid from "../src/components/game/FocusGrid";
import ObituaryModal from "../src/components/game/ObituaryModal";
import YearProgressBar from "../src/components/game/YearProgressBar";
import { SPEED_MS } from "../src/components/game/types";
import { CLOSED_VOW_TREES, isAutoVerticalPromotionTarget } from "../src/engine/careerRules.js";
import { createEventAdapterModule, normalizeEventOutcome } from "../src/engine/eventAdapter.js";
import {
  buildCohortDecadeLog,
  buildCohortPeerMilestoneLog,
  computeCohortStanding,
  createCohortPeers,
  createPrevLifeCrossingEvent
} from "../src/engine/cohortLegacy.js";
import { ACTIVE_SAVE_KEY, STORAGE_KEY } from "../src/lib/storage";
import { FULL_DATA, realEngine, startCustomCharacter } from "./_helpers";

describe("v3.0 Reboot — Phase 1 (Playtest Build 1)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.clear();
  });

  it("summarizes large excludeTags locks concisely in describeUnmetReq and ActiveEventPanel, placing event-text before spotlight", () => {
    const evBlank = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_blank_recruit")!;
    expect(evBlank).toBeTruthy();
    const lockReq = evBlank.choices[0].req;
    expect(lockReq.excludeTags.length).toBeGreaterThanOrEqual(50);

    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "blank",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 26;
    st.careerId = "inquisition_acolyte";
    st.tags.push("inquisition_agent");

    const unmet = realEngine.describeUnmetReq!(st, lockReq);
    expect(unmet.length).toBeLessThan(50);
    expect((unmet.match(/불가/g) || []).length).toBeLessThanOrEqual(1);

    const fallbackDesc = realEngine.describeReq({ excludeTags: lockReq.excludeTags });
    expect(fallbackDesc).toBe("특정 신분·이력 제외");

    const namedEv = {
      ...evBlank,
      characters: ["guilliman"],
      previouslyMetCharacters: [],
      choices: evBlank.choices
    };
    st.pendingEvent = namedEv;

    const { container } = render(
      <ActiveEventPanel state={st} engine={realEngine} onChoose={() => {}} />
    );
    const lockedBadge = container.querySelector(".choice-odds.locked");
    expect(lockedBadge).toBeTruthy();
    expect((lockedBadge?.textContent || "").length).toBeLessThan(60);
    expect(((lockedBadge?.textContent || "").match(/불가/g) || []).length).toBeLessThanOrEqual(1);

    const evText = container.querySelector(".event-text")!;
    const spotlight = container.querySelector("details.named-spotlight")!;
    expect(evText).toBeTruthy();
    expect(spotlight).toBeTruthy();
    expect(evText.compareDocumentPosition(spotlight) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("drives YearProgressBar with a single setTimeout matching SPEED_MS without 50ms setInterval churn", () => {
    vi.useFakeTimers();
    const intervalSpy = vi.spyOn(window, "setInterval");
    const onElapsed = vi.fn();

    render(
      <YearProgressBar
        speed={4}
        active={true}
        hasPendingEvent={false}
        alive={true}
        resetToken={0}
        onQuarterElapsed={onElapsed}
      />
    );

    expect(intervalSpy).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(SPEED_MS[4] - 10);
    });
    expect(onElapsed).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(onElapsed).toHaveBeenCalledTimes(1);
  });

  it("reorders play-dashboard DOM for Sense Reader and renders plain stance buttons without radio roles", () => {
    const { container } = render(<GameApp engineOverride={realEngine} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    const mainPanel = container.querySelector("#play-dashboard .main-play-panel")!;
    const dossierPanel = container.querySelector("#play-dashboard .dossier-panel")!;
    expect(mainPanel).toBeTruthy();
    expect(dossierPanel).toBeTruthy();
    expect(mainPanel.compareDocumentPosition(dossierPanel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const stanceGrid = container.querySelector("#stance-grid")!;
    expect(stanceGrid).toBeTruthy();
    expect(container.querySelector('[role="radiogroup"]')).toBeNull();
    expect(container.querySelector('[role="radio"]')).toBeNull();

    const stanceBtns = Array.from(stanceGrid.querySelectorAll("button.stance-btn")) as HTMLButtonElement[];
    expect(stanceBtns).toHaveLength(3);
    expect(container.querySelector('.stance-btn[data-stance="balanced"]')).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(container.querySelector('.stance-btn[data-stance="bold"]')!);
    expect(container.querySelector('.stance-btn[data-stance="bold"]')).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("행동 방침을 변경했다: 과감");

    const tagsDetails = container.querySelector("#dossier-tags-details") as HTMLDetailsElement;
    expect(tagsDetails).toBeTruthy();
    expect(tagsDetails.open).toBe(false);

    // FocusGrid standalone check: plain aria-pressed buttons with inline delimiter
    const fg = render(
      <FocusGrid
        currentFocus="survival"
        focuses={realEngine.FOCUSES}
        currentStance="cautious"
        stances={realEngine.STANCES}
        onSelectFocus={() => {}}
        onSelectStance={() => {}}
      />
    );
    expect(fg.container.querySelector('[role="radiogroup"]')).toBeNull();
    expect(fg.container.querySelector('.stance-btn[data-stance="cautious"]')).toHaveAttribute("aria-pressed", "true");
    fg.unmount();
  });

  it("normalizes outcomes safely (0 fail gains, <=2 zero-cost buffs, full oath joins) and resolves auto-chronicles by stance", () => {
    // 1. Fail strips all positive stat gains
    const failNorm = normalizeEventOutcome(
      { text: "실패.", stats: { WP: 5, Int: 3, Ag: -2 }, wounds: -6 },
      { success: false, critFail: false },
      "major"
    );
    expect(failNorm.stats).toEqual({ Ag: -2 });

    // 2. Zero-cost guaranteed choice capped to total +2, max +1 per stat
    const freeNorm = normalizeEventOutcome(
      { text: "무료.", stats: { WS: 4, BS: 4, WP: 4 } },
      null,
      "major"
    );
    const freeVals = Object.values(freeNorm.stats || {}) as number[];
    expect(freeVals.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(2);
    expect(Math.max(...freeVals)).toBeLessThanOrEqual(1);

    // 3. Oath / clade choices keep full join bonuses (dyn_assassin_clade_*)
    const stAss = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    stAss.age = 20;
    stAss.careerId = "assassin_initiate";
    stAss.tags.push("assassin");
    const bsBefore = stAss.stats.BS;
    stAss.pendingEvent = realEngine.createAssassinCladeEvent(stAss);
    const resClade = realEngine.resolvePendingChoice(stAss, 0);
    expect(resClade).toBeTruthy();
    expect(stAss.stats.BS).toBeGreaterThanOrEqual(bsBefore + 4);

    // 4. resolveAutoChronicleEvent strips death/heresy/neg traits, trims <= 260, and sets isAutoResolvedEvent
    vi.spyOn(Math, "random").mockReturnValue(0.1);
    const logSpy: any[] = [];
    const adapter = createEventAdapterModule({
      getCareer: realEngine.getCareer,
      getWorld: realEngine.getWorld,
      checkReq: realEngine.checkReq,
      computeCheckPreview: realEngine.computeCheckPreview,
      applyDiminishedStatGain: realEngine.applyDiminishedStatGain,
      applyAlignDelta: realEngine.applyAlignDelta,
      addLog: (st: any, text: string, kind: string, meta: any, extra: any) => {
        logSpy.push({ text, kind, meta, extra });
        st.logs.unshift({ year: "999.M41", age: st.age, text, kind, ...extra });
      },
      formatDeltaText: () => "",
      resolveEventText: (ev: any) => ev.text,
      randInt: () => 15
    });
    const stAuto = realEngine.createCharacter({
      mode: "custom",
      worldId: "generic_hive",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    stAuto.age = 24;
    stAuto.stance = "cautious";
    const fakeAutoEv = {
      id: "ev_test_auto_safe",
      title: "일상 점검",
      text: "일상 점검 상황.",
      choices: [
        {
          label: "안전하게 정리한다",
          effect: {
            text: "조용히 정비했다. ".repeat(25),
            instantDeath: "즉사 금지",
            corruption: 20,
            addTags: ["heretic", "shell_shocked"],
            stats: { Int: 5, WP: 5 }
          }
        }
      ]
    };
    const autoOut = adapter.resolveAutoChronicleEvent(stAuto, fakeAutoEv, null);
    expect(autoOut?.emitted).toBe(true);
    expect(stAuto.alive).toBe(true);
    expect(stAuto.corruption).toBe(0);
    expect(stAuto.tags).not.toContain("heretic");
    expect(stAuto.tags).not.toContain("shell_shocked");
    expect(logSpy[0].text.length).toBeLessThanOrEqual(260);
    expect(logSpy[0].extra.isAutoResolvedEvent).toBe(true);
    expect(logSpy[0].extra.badge).toBe("일상 · 신중");
  });

  it("enforces all 5 Imperial Realism Guards, blank Fel caps, closed vows, and dogmatic/humane opposition", () => {
    // 1. Blank/Omega Pariah Fel caps & silver_tongue immunity
    const blankSt = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "blank",
      eraId: "armageddon",
      gender: "male"
    });
    expect(realEngine.getStatCap(blankSt, "Fel")).toBeLessThanOrEqual(45);
    expect(blankSt.stats.Fel).toBeLessThanOrEqual(45);
    expect(realEngine.isTraitImmune(blankSt, "silver_tongue")).toBe(true);

    const omegaSt = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "blank",
      eraId: "armageddon",
      gender: "female"
    });
    omegaSt.tags.push("omega_pariah");
    expect(realEngine.getStatCap(omegaSt, "Fel")).toBeLessThanOrEqual(35);
    expect(realEngine.isTraitImmune(omegaSt, "silver_tongue")).toBe(true);

    // 2. Blank blocked from ecclesiarchy & tl_psychic_awakening
    const eccl = realEngine.getCareer("ecclesiarchy_priest");
    expect(realEngine.isManualCareerAllowed(blankSt, eccl)).toBe(false);
    const tlPsy = FULL_DATA.TIMELINE.find((t: any) => t.id === "tl_psychic_awakening")!;
    expect(realEngine.isEventBlockedByRealismGuard(blankSt, tlPsy, null)).toBe(true);

    // 3. Schola cadet blocked from external named Canis Rex
    const cadet = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    cadet.careerId = "schola_cadet";
    const evCanis = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s18_named_canis_rex")!;
    expect(realEngine.isEventBlockedByRealismGuard(cadet, evCanis, null)).toBe(true);

    // 4. High command blocked from lower-hive riot
    const cmdSt = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    cmdSt.careerId = "commissar_general";
    cmdSt.tags.push("commissar_general", "commissar");
    const evRiot = FULL_DATA.EVENTS.find((e: any) => e.id === "ev_s8_crisis_ecclesiarchy_riot")!;
    expect(realEngine.isEventBlockedByRealismGuard(cmdSt, evRiot, null)).toBe(true);

    // 5. Ophelia VII blocked from non-timeline planetary governor event
    const ophSt = realEngine.createCharacter({
      mode: "custom",
      worldId: "ophelia7",
      originId: "ecclesiarchy_novice",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    expect(
      realEngine.isEventBlockedByRealismGuard(
        ophSt,
        { id: "ev_fake_gov", title: "행성 총독 면담", text: "행성 총독이 불렀다." },
        null
      )
    ).toBe(true);

    // 6. CLOSED_VOW_TREES includes ecclesiarchy & commissariat
    expect(CLOSED_VOW_TREES.has("ecclesiarchy")).toBe(true);
    expect(CLOSED_VOW_TREES.has("commissariat")).toBe(true);

    // 7. Extreme dogmatic <-> humane mutual opposition
    const dogSt = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    dogSt.alignment = { humane: 50, dogmatic: 50, ruthless: 0 };
    realEngine.applyAlignDelta(dogSt, { dogmatic: 5 });
    expect(dogSt.alignment.humane).toBeLessThan(50);
    expect(dogSt.alignment.humane).toBeGreaterThanOrEqual(30);
  });

  it("auto-promotes eligible same-tree successor vertically and hides it from manual unlockedCareers", () => {
    const sgt = realEngine.getCareer("militarum_sergeant");
    const off = realEngine.getCareer("militarum_officer");
    expect(isAutoVerticalPromotionTarget(sgt, off)).toBe(true);

    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 28;
    st.year = 990;
    st.quarter = 3;
    st.careerId = "militarum_sergeant";
    st.careerHistory = ["child", "astra_militarum", "militarum_sergeant"];
    st.lastCareerChangeYear = 980;
    st.stats = { WS: 65, BS: 65, T: 60, Ag: 55, Int: 60, WP: 65, Fel: 60, Inf: 55 };
    st.tags.push("militarum", "sergeant");

    const ctxOpts = realEngine.getContextualOptions(st);
    expect(ctxOpts.unlockedCareers.some((c: any) => c.id === "militarum_officer")).toBe(false);

    // Advance into new year -> annual settlement triggers auto-promotion
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    realEngine.advanceQuarter(st);
    expect(st.careerId).toBe("militarum_officer");
    expect(st.logs.some((l: any) => l.badge === "자동 승급")).toBe(true);
  });

  it("generates diverse cohort peers, concise logs, prev-life crossing, Dual Obituary, 5-line scorecard, and inert+aria-hidden modal background", () => {
    let seed = 1;
    const randInt = (min: number, max: number) => {
      seed = (seed * 16807) % 2147483647;
      return min + (seed % (max - min + 1));
    };
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male",
      prevLifeLegacy: {
        name: "유리엘 스털링",
        homeWorldId: "cadia",
        careerTitle: "아스트라 밀리타룸 병사",
        deathCause: "아마겟돈 화염 속에서 전사",
        deathYear: 998,
        age: 48,
        isHeretic: true
      }
    });
    const peers = createCohortPeers(st, { DATA: FULL_DATA, randInt });
    expect(peers).toHaveLength(3);
    expect(new Set(peers.map((p) => p.careerId)).size).toBeGreaterThanOrEqual(2);
    st.cohortPeers = peers;

    st.age = 30;
    st.year = st.birthYear + 30;
    const decadeLog = buildCohortDecadeLog(st, { getWorld: realEngine.getWorld, getCareer: realEngine.getCareer });
    expect(decadeLog.length).toBeLessThanOrEqual(220);
    expect(decadeLog).toContain("100만 명");

    for (const mAge of [15, 30, 50]) {
      const mLog = buildCohortPeerMilestoneLog(st, mAge);
      expect(mLog.length).toBeGreaterThan(10);
      expect(mLog.length).toBeLessThanOrEqual(220);
    }

    const crossEv = createPrevLifeCrossingEvent(st, { getWorld: realEngine.getWorld });
    expect(crossEv).toBeTruthy();
    expect(crossEv!.isPrevLifeCrossing).toBe(true);
    expect(crossEv!.choices.length).toBeGreaterThanOrEqual(2);
    expect(crossEv!.choices.some((c: any) => !c.req)).toBe(true);

    // GameApp wires Hall of Souls latest entry into next life's prevLifeLegacy
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          id: "hall_prev_1",
          name: "카엘 전생자",
          mode: "random",
          age: 44,
          birthYear: 891,
          deathYear: 935,
          homeWorldId: "cadia",
          visitedWorlds: ["cadia"],
          careerId: "astra_militarum",
          careerHistory: ["child", "astra_militarum"],
          careerTitle: "아스트라 밀리타룸 병사",
          chapterId: null,
          deathCause: "전선 산화",
          seenTimeline: [],
          metCharacters: [],
          tags: [],
          faith: 50,
          corruption: 0,
          grade: { rank: "HONORED", title: "성실한 병사", verdict: "충직했다." }
        }
      ])
    );
    const appRender = render(<GameApp engineOverride={realEngine} dataOverride={FULL_DATA} />);
    startCustomCharacter(appRender.container);
    const savedActive = JSON.parse(localStorage.getItem(ACTIVE_SAVE_KEY) || "null");
    expect(savedActive?.prevLifeLegacy?.name).toBe("카엘 전생자");
    expect(savedActive?.prevLifeLegacy?.careerTitle).toBe("아스트라 밀리타룸 병사");
    appRender.unmount();

    // ObituaryModal Dual Obituary + 5-line scorecard + inert & aria-hidden + #btn-obit-random first
    st.alive = false;
    st.deathCause = "노환으로 영면";
    const { container } = render(
      <div>
        <div id="game-surface">배경</div>
        <ObituaryModal
          open={true}
          state={st}
          engine={realEngine}
          data={FULL_DATA}
          onOpenChronicle={() => {}}
          onCopyObituary={() => {}}
          onRestartRandom={() => {}}
          onRestartCustom={() => {}}
          onClose={() => {}}
        />
      </div>
    );
    const bg = container.querySelector("#game-surface")!;
    expect(bg).toHaveAttribute("inert");
    expect(bg).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("#obit-scorecard li")).toHaveLength(5);
    expect(container.querySelector("#obit-official-record")?.textContent?.length).toBeGreaterThan(10);
    const obitButtons = Array.from(container.querySelectorAll("#obit-backdrop button")) as HTMLButtonElement[];
    expect(obitButtons[0]?.id).toBe("btn-obit-random");
    expect(container.querySelector("#obit-rank")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("#obit-backdrop")).toHaveAttribute("aria-labelledby", "obit-title");
  });

  it("enforces Phase 1.5 audit fixes (auto-promo exclusions, monotonic survivalPct, deathYear guard, auto skipBuffs & wounds clamp)", () => {
    const knightBase = realEngine.getCareer("knight_scion") || realEngine.getCareer("knight_squire");
    for (const id of ["knight_freeblade", "chaos_champion", "chaos_lord", "militarum_general"]) {
      const target = realEngine.getCareer(id);
      const from = id.startsWith("chaos") ? realEngine.getCareer("chaos_cultist") : id === "knight_freeblade" ? knightBase : realEngine.getCareer("militarum_officer");
      expect(isAutoVerticalPromotionTarget(from, target)).toBe(false);
    }

    const probe = realEngine.createCharacter({ mode: "custom", worldId: "cadia", originId: "imperial_citizen", traitId: "none", eraId: "armageddon", gender: "male" });
    let prevPct = 100;
    for (let age = 10; age <= 120; age++) {
      probe.age = age;
      const { survivalPct } = computeCohortStanding(probe, { getWorld: realEngine.getWorld, getCareer: realEngine.getCareer });
      expect(survivalPct).toBeLessThanOrEqual(prevPct);
      prevPct = survivalPct;
    }

    probe.age = 30;
    probe.year = 980;
    probe.prevLifeLegacy = {
      name: "미래의 전생자",
      homeWorldId: "cadia",
      careerTitle: "아스트라 밀리타룸 병사",
      deathCause: "전사",
      deathYear: 999,
      age: 40,
      isHeretic: false
    };
    expect(createPrevLifeCrossingEvent(probe, { getWorld: realEngine.getWorld })).toBeNull();

    // resolveAutoChronicleEvent must skip buffs (keep preparedCheck) and must not reverse-heal wounds === 1
    const autoAdapter = createEventAdapterModule({
      getCareer: realEngine.getCareer,
      getWorld: realEngine.getWorld,
      checkReq: realEngine.checkReq,
      computeCheckPreview: realEngine.computeCheckPreview!,
      applyDiminishedStatGain: () => 0,
      applyAlignDelta: () => {},
      addLog: () => {},
      formatDeltaText: () => "",
      resolveEventText: (ev: any) => ev.text || "",
      randInt: () => 100
    });
    probe.wounds = 1;
    probe.stats.WS = 20;
    probe.preparedCheck = { label: "사전 준비", bonus: 10, expiresYear: 990 };
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    const autoEv = {
      id: "ev_p15_auto_test",
      title: "야간 초소 점검",
      text: "어둠 속에서 발소리가 들렸다.",
      choices: [
        {
          label: "[백병 판정] 맞선다",
          check: { stat: "WS", diff: 0 },
          success: { text: "막아 냈다.", stats: { WS: 1 } },
          fail: { text: "스쳐 베였다.", wounds: -4 }
        },
        {
          label: "경보를 울리고 물러난다",
          effect: { text: "무사히 보고했다.", wounds: -3 }
        }
      ]
    };
    autoAdapter.resolveAutoChronicleEvent(probe, autoEv, null);
    expect(probe.preparedCheck).toBeTruthy();
    expect(probe.wounds).toBe(1);
  });
});
