import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import DossierPanel from "../src/components/game/DossierPanel";
import FocusGrid from "../src/components/game/FocusGrid";
import AutonomousPanel from "../src/components/game/AutonomousPanel";
import ActiveEventPanel from "../src/components/game/ActiveEventPanel";
import GameApp from "../src/components/game/GameApp";
import { extractHallHighlights, HALL_MAX_HIGHLIGHTS } from "../src/lib/storage";
import { FULL_DATA, realEngine, startCustomCharacter } from "./_helpers";

describe("Imperialis Vita — Phase 1B Engine Physics, Doctrines, Focus Synergy & UI A11y", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("renders career doctrine inside DossierPanel without adding extra headings and highlights matching focus concisely in FocusGrid", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 22;
    st.careerId = "astra_militarum";
    st.tags.push("guardsman");

    const doctrine = realEngine.getCareerDoctrine(st);
    expect(doctrine).not.toBeNull();
    expect(doctrine?.focusId).toBe("combat");
    expect(doctrine?.name).toBe("제국의 망치");

    const { container: dossierDom } = render(<DossierPanel state={st} engine={realEngine} />);
    const perkList = dossierDom.querySelector("#trait-perks-list");
    expect(perkList?.textContent).toContain("직군 교리");
    expect(perkList?.textContent).toContain("제국의 망치");
    expect(perkList?.textContent).not.toContain("제국의 망치 교리");
    expect(dossierDom.querySelectorAll("h2").length).toBe(1);

    const onSelect = vi.fn();
    const { container: focusDom } = render(
      <FocusGrid currentFocus="combat" focuses={realEngine.FOCUSES} doctrine={doctrine} onSelectFocus={onSelect} />
    );
    const combatBtn = focusDom.querySelector('button[data-focus="combat"]') as HTMLButtonElement;
    expect(combatBtn).not.toBeNull();
    expect(combatBtn.className).toContain("doctrine-match");
    expect(combatBtn.textContent).toContain("(직군 특화)");
    expect(combatBtn.textContent).toContain("직군 사건·전공 우대");
    expect(combatBtn.textContent).not.toMatch(/[★↗←✓↑↓]/);

    const loreBtn = focusDom.querySelector('button[data-focus="lore"]') as HTMLButtonElement;
    expect(loreBtn.className).not.toContain("doctrine-match");
    expect(loreBtn.textContent).not.toContain("(직군 특화)");
  });

  it("exposes black_ship_surrender (not career_action) and branches schola_cadet banner for heretic/abhuman in AutonomousPanel", () => {
    const psy = realEngine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "psyker",
      eraId: "armageddon",
      gender: "female"
    });
    psy.age = 18;
    psy.year = 960;
    psy.careerId = "menial_worker";
    psy.careerHistory = ["child", "menial_worker"];
    psy.stats = { WS: 35, BS: 35, T: 38, Ag: 35, Int: 48, WP: 68, Fel: 35, Inf: 30 };
    psy.corruption = 10;

    const opts = realEngine.getContextualOptions(psy);
    expect(opts.actions.some((a: any) => a.id === "career_action")).toBe(false);
    expect(opts.actions.some((a: any) => a.id === "black_ship_surrender")).toBe(true);

    const onAction = vi.fn();
    const { container: psyDom } = render(
      <AutonomousPanel
        state={psy}
        engine={realEngine}
        options={opts}
        hasPendingEvent={false}
        onApplyCareer={vi.fn()}
        onPerformAction={onAction}
        onAttemptTravel={vi.fn()}
        onAnnounce={vi.fn()}
      />
    );
    const bsBtn = psyDom.querySelector('button[data-aid="black_ship_surrender"]') as HTMLButtonElement;
    expect(bsBtn).not.toBeNull();
    fireEvent.click(bsBtn);
    expect(onAction).toHaveBeenCalledWith("black_ship_surrender");

    cleanup();

    const cadet = realEngine.createCharacter({
      mode: "custom",
      worldId: "ophelia7",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    cadet.age = 16;
    cadet.careerId = "schola_cadet";
    cadet.tags.push("heretic");
    const cadetOpts = realEngine.getContextualOptions(cadet);
    const { container: cadetDom } = render(
      <AutonomousPanel
        state={cadet}
        engine={realEngine}
        options={cadetOpts}
        hasPendingEvent={false}
        onApplyCareer={vi.fn()}
        onPerformAction={vi.fn()}
        onAttemptTravel={vi.fn()}
        onAnnounce={vi.fn()}
      />
    );
    expect(cadetDom.textContent).toContain("스콜라 프로제니움 생도");
    expect(cadetDom.textContent).toContain("이단 낙인이 찍혀");
    expect(cadetDom.textContent).not.toContain("자격이 열린 엘리트 기관에 직접 지원할 수 있다");
  });

  it("collapses ActiveEventPanel named spotlight using seenCharacterSpotlights fallback even when metCharacters is empty", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "cadia_rift",
      gender: "male"
    });
    st.seenCharacterSpotlights = ["creed"];
    st.metCharacters = [];
    st.pendingEvent = {
      id: "probe_creed_fallback",
      title: "카디아 사령부 브리핑",
      text: "크리드가 전선 도면을 펼쳤다.",
      characters: ["creed"],
      choices: [{ label: "명령을 따른다", effect: { text: "이행했다." } }]
    };

    const { container } = render(<ActiveEventPanel state={st} engine={realEngine} onChoose={vi.fn()} />);
    const details = container.querySelector("details.named-spotlight") as HTMLDetailsElement;
    expect(details).not.toBeNull();
    expect(details.open).toBe(false);
    expect(details.querySelector(".named-spotlight-kicker")?.textContent).toBe("재조우 인물 소개");
  });

  it("announces BOTH d100 roll/choice outcome AND simultaneous milestone trait awakening in #sr-live", () => {
    vi.useFakeTimers();
    const proxy = {
      ...realEngine,
      createCharacter(cfg: any) {
        const st = realEngine.createCharacter(cfg);
        st.age = 24;
        st.careerId = "astra_militarum";
        st.tags.push("guardsman", "shell_shocked");
        st.stats.WP = 80;
        st.milestoneCounters = { wsWins: 0, bsWins: 0, intWins: 0, wpWins: 3, felInfWins: 0, severeSurvivals: 0 };
        return st;
      },
      advanceQuarter(st: any) {
        st.pendingEvent = {
          id: "test_sr_milestone_merge",
          title: "공포 시험",
          text: "어둠의 속삭임이 엄습했다.",
          choices: [
            {
              label: "[의지 판정] 굳건히 버틴다",
              check: { stat: "WP", diff: 10 },
              success: { text: "공포를 정면으로 억눌렀다." },
              fail: { text: "흔들렸다." }
            }
          ]
        };
        return { status: "event", event: st.pendingEvent };
      }
    };

    const randSpy = vi.spyOn(Math, "random").mockReturnValue(0.1);
    try {
      const { container } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
      startCustomCharacter(container);
      fireEvent.click(container.querySelector("#btn-step")!);
      const choiceBtn = container.querySelector(".choice-btn") as HTMLButtonElement;
      expect(choiceBtn).not.toBeNull();
      fireEvent.click(choiceBtn);
      act(() => {
        vi.advanceTimersByTime(250);
      });

      const srLive = container.querySelector("#sr-live")!;
      expect(srLive.textContent).toContain("공포를 정면으로 억눌렀다.");
      expect(srLive.textContent).toContain("[특성 각성]");
      expect(srLive.textContent).toContain("강철의 신경");
    } finally {
      randSpy.mockRestore();
    }
  });

  it("enforces SAVE_VERSION >= 7, 24-highlight priority compaction, and real 150+ yearsElapsed===2 single-year montage label fix", () => {
    expect(realEngine.SAVE_VERSION).toBeGreaterThanOrEqual(7);
    expect(HALL_MAX_HIGHLIGHTS).toBe(24);

    const logs: Array<Record<string, unknown>> = [
      { year: "999.M41", age: 75, text: "전사했다.", kind: "death", isHighlight: true }
    ];
    for (let i = 0; i < 36; i++) {
      logs.push({
        year: `${980 - Math.floor(i / 2)}.M41`,
        age: 56 - Math.floor(i / 2),
        text: "장문 기록 ".repeat(80),
        eventPremise: "배경 요약 ".repeat(40),
        kind: i % 6 === 0 ? "career" : "event",
        badge: i === 8 ? "특성 각성" : "분기 사건",
        isHighlight: true
      });
    }
    logs.push({ year: "924.M41", age: 0, text: "태어났다.", kind: "birth", isHighlight: true });

    const hl = extractHallHighlights(logs);
    expect(hl.length).toBe(24);
    expect(hl[0].kind).toBe("birth");
    expect(hl[hl.length - 1].kind).toBe("death");
    expect(hl.some((h) => h.badge === "특성 각성")).toBe(true);
    expect(hl.every((h) => h.text.length <= 280)).toBe(true);
    expect(hl.every((h) => !h.eventPremise || h.eventPremise.length <= 120)).toBe(true);

    // 150세+ 구간에서 실제 FULL_DATA.CHRONICLES를 소진시켜 2년차 사건 발생 시 1년 몽타주 라벨(ml.year)이 "X ~ X" 중복이 아닌 단일 연도로 생성됨을 실측 검증
    const sm = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "militarum_family",
      traitId: "geneseed_compatible",
      eraId: "eisenhorn",
      gender: "male"
    });
    sm.age = 160;
    sm.year = 520;
    sm.careerId = "astartes_veteran";
    sm.tags.push("astartes", "power_armor", "transhuman");
    sm.chronicleCounts = Object.fromEntries(FULL_DATA.CHRONICLES.map((ch: any) => [ch.id, 2]));

    // 1년차(521)는 사건 미발생(0.99), 2년차(522)에 사건 발동되도록 정밀 시퀀스 주입
    let calls = 0;
    const randSpy = vi.spyOn(Math, "random").mockImplementation(() => {
      calls++;
      // targetSpan=4 (0.5 -> 4), 1년차 전부 미발생(0.99), 2년차 이후 저값(0.01)으로 사건 발동
      if (calls === 1) return 0.5;
      if (calls <= 14) return 0.99;
      return 0.01;
    });
    try {
      realEngine.advanceQuarter(sm);
      const montageLogs = sm.logs.filter((l: any) => l.badge === "세월의 기록");
      expect(montageLogs.length).toBeGreaterThan(0);
      for (const ml of montageLogs) {
        expect(ml.year).not.toMatch(/(\d{3}\.M\d+)\s*~\s*\1/);
        expect(ml.text).not.toMatch(/(\d{3}\.M\d+)\s*~\s*\1/);
      }
    } finally {
      randSpy.mockRestore();
    }
  });
});
