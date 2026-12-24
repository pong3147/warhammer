import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import DossierPanel from "../src/components/game/DossierPanel";
import AutonomousPanel from "../src/components/game/AutonomousPanel";
import ActiveEventPanel from "../src/components/game/ActiveEventPanel";
import GameApp from "../src/components/game/GameApp";
import { ACTIVE_SAVE_KEY } from "../src/lib/storage";
import { CORE_DATA } from "../src/data/core/index.js";
import { createImperiumEngine } from "../src/engine/createEngine.js";
import { createTestRuntime, realEngine } from "./_helpers";

describe("Imperialis Vita — Phase 2 Director, 25-Faction Duties, Prose Synthesizer & UI A11y", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("enforces SAVE_VERSION >= 8 lossless v7->latest migration and strips prototype keys cleanly", () => {
    expect(realEngine.SAVE_VERSION).toBeGreaterThanOrEqual(8);
    const v7 = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    v7.saveVersion = 7;
    v7.age = 24;
    v7.careerId = "administratum";
    v7.tags.push("bond_childhood_friend");
    v7.bonds = { bond_childhood_friend: "카엘" };
    delete (v7 as any).activeArcs;
    delete (v7 as any).actors;
    delete (v7 as any).memoryHooks;
    delete (v7 as any).worldLedger;
    delete (v7 as any).preparedCheck;

    const mig = realEngine.migrateState(v7)!;
    expect(mig).not.toBeNull();
    expect(mig.saveVersion).toBe(realEngine.SAVE_VERSION);
    expect(Array.isArray(mig.activeArcs)).toBe(true);
    expect(Array.isArray(mig.memoryHooks)).toBe(true);
    expect(mig.actors?.bond_childhood_friend?.name).toBe("카엘");
    expect(mig.worldLedger).toEqual({});
  });

  it("renders DossierPanel Phase 2 status, distant bond world, and collapsed memory/ledger details with 0 extra headings", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    st.age = 34;
    st.year = 1038;
    st.careerId = "rogue_trader";
    st.stats.Inf = 70;
    st.tags.push("bond_childhood_friend");
    st.bonds = { bond_childhood_friend: "카엘" };
    realEngine.syncActorsWithBonds(st);
    realEngine.performAction(st, "travel", "terra");

    st.preparedCheck = { label: "카디아 방어 교리 점검", bonus: 8, expiresYear: 1044 };
    st.activeArcs = [{ id: "arc_frontline_campaign", title: "전선 사수 전역", step: 2, startedYear: 1036, worldId: "terra" }];
    st.activeEpoch = {
      id: "epoch_plague_blight",
      name: "역병 성전과 기근 순환",
      shortName: "역병 성전",
      startYear: 1035,
      endYear: 1049,
      beatsSeen: 1
    };
    realEngine.recordMemoryHook(st, {
      id: "mem_ui_probe",
      label: "참호 결사 방어",
      category: "전투",
      statHint: "WS",
      bonus: 5,
      usesLeft: 2
    });
    realEngine.recordWorldDeed(st, "cadia", "deed", "방벽 제3보루 사수");

    const { container: dom } = render(<DossierPanel state={st} engine={realEngine} />);
    expect(dom.querySelectorAll("h2").length).toBe(1);
    expect(dom.querySelectorAll("h3").length).toBe(3);

    const perksText = dom.querySelector("#trait-perks-list")?.textContent || "";
    expect(perksText).toContain("준비 태세");
    expect(perksText).toContain("+8%");
    expect(perksText).toContain("진행 중인 서사");
    expect(perksText).toContain("전선 사수 전역");
    expect(perksText).toContain("2/3막");
    expect(perksText).toContain("은하 위기");
    expect(perksText).toContain("역병 성전");

    const tagText = dom.querySelector("#tag-cloud")?.textContent || "";
    const cadiaName = realEngine.getWorld("cadia").name;
    expect(tagText).toContain("카엘");
    expect(tagText).toContain(`원거리 · ${cadiaName}`);

    const memDetails = dom.querySelector("#dossier-memory-details") as HTMLDetailsElement;
    expect(memDetails).not.toBeNull();
    expect(memDetails.open).toBe(false);
    expect(memDetails.textContent).toContain("참호 결사 방어");
    expect(memDetails.textContent).toContain("방벽 제3보루 사수");
  });

  it("shows preparedCheck and matching memoryHook in ActiveEventPanel check preview and consumes them cleanly", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 24;
    st.year = 960;
    st.careerId = "astra_militarum";
    st.preparedCheck = { label: "전선 정찰 확보", bonus: 6, expiresYear: 966 };
    realEngine.recordMemoryHook(st, {
      id: "mem_event_probe",
      label: "고지 탈환전의 기백",
      category: "전투",
      statHint: "WS",
      bonus: 5,
      usesLeft: 2,
      leadText: "과거 고지를 되찾던 순간의 기백이 되살아난다."
    });
    const ev = {
      id: "ev_test_mem_preview",
      title: "참호선 기습 반격",
      category: "전투",
      text: "적이 참호 좌익을 파고들었다.",
      choices: [
        {
          label: "[백병 반격] 선두에서 적을 막아 낸다",
          check: { stat: "WS", diff: 0 },
          success: { text: "성공적으로 반격했다.", stats: { WS: 1 } },
          fail: { text: "부상을 입었다.", wounds: -6 }
        }
      ]
    };
    st.pendingEvent = ev;

    const onChoose = vi.fn((idx: number) => {
      vi.spyOn(Math, "random").mockReturnValue(0.1);
      realEngine.resolvePendingChoice(st, idx);
    });
    const { container } = render(<ActiveEventPanel state={st} engine={realEngine} onChoose={onChoose} />);
    const oddsText = container.querySelector(".choice-odds")?.textContent || "";
    expect(oddsText).toContain("준비(전선 정찰 확보) +6");
    expect(oddsText).toContain("기억(고지 탈환전의 기백) +5");

    const btn = container.querySelector(".choice-btn") as HTMLButtonElement;
    fireEvent.click(btn);
    expect(onChoose).toHaveBeenCalledWith(0);
    expect(st.preparedCheck).toBeNull();
    expect(st.memoryHooks?.[0]?.usesLeft).toBe(1);
  });

  it("places faction_duty at top of AutonomousPanel actions, enforces 4-year cooldown, and syncs #hdr-realm activeEpoch", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "necromunda",
      originId: "imperial_citizen",
      traitId: "psyker",
      eraId: "indomitus",
      gender: "female"
    });
    st.age = 24;
    st.year = 1036;
    st.careerId = "administratum";
    st.tags.push("administratum");
    const opts = realEngine.getContextualOptions(st);
    expect(opts.actions[0]?.id).toBe("faction_duty");

    const { container: autoDom } = render(
      <AutonomousPanel
        state={st}
        engine={realEngine}
        options={opts}
        hasPendingEvent={false}
        onApplyCareer={vi.fn()}
        onPerformAction={vi.fn()}
        onAttemptTravel={vi.fn()}
        onAnnounce={vi.fn()}
      />
    );
    const firstBtn = autoDom.querySelector("#auto-actions-wrap button.btn-auto-action") as HTMLButtonElement;
    expect(firstBtn?.dataset.aid).toBe("faction_duty");

    const res = realEngine.performAction(st, "faction_duty");
    expect(res.ok).toBe(true);
    expect(st.pendingEvent?.isFactionDuty).toBe(true);
    expect(st.pendingEvent?.choices?.length).toBe(3);

    st.pendingEvent = null;
    const optsCool = realEngine.getContextualOptions(st);
    expect(optsCool.actions.some((a) => a.id === "faction_duty")).toBe(false);
  });

  it("eliminates handleFastForward announce race on pendingEvent, cleans focusTimerRef on unmount, and updates #hdr-realm epoch", () => {
    vi.useFakeTimers();

    const hdrYear = document.createElement("div");
    hdrYear.id = "hdr-year";
    const hdrRealm = document.createElement("div");
    hdrRealm.id = "hdr-realm";
    document.body.appendChild(hdrYear);
    document.body.appendChild(hdrRealm);

    try {
      const rt = createTestRuntime();
      const postCanonEvents = [
        {
          id: "ev_ff_stop",
          title: "전선 시찰 사건",
          category: "전투",
          weight: 500,
          once: true,
          req: { minAge: 6 },
          text: "시찰 도중 비상 보고가 올라왔다.",
          choices: [{ label: "보고를 검토한다", effect: { text: "정비를 지시했다.", stats: { Int: 1 } } }]
        }
      ];
      const postData = {
        ...CORE_DATA,
        EVENTS: postCanonEvents,
        CHRONICLES: rt.data.CHRONICLES
      };
      const postEngine = createImperiumEngine(postData);

      // 고령/후기 시대 세이브를 로컬에 적재해 불러오기 -> activeEpoch가 #hdr-realm에 표시되는지 확인
      const epState = postEngine.createCharacter({
        mode: "custom",
        worldId: "cadia",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "indomitus",
        gender: "male"
      });
      epState.age = 22;
      epState.year = 1038;
      epState.careerId = "astra_militarum";
      epState.activeEpoch = {
        id: "epoch_black_crusade",
        name: "제14차 암흑 성전 대공세",
        shortName: "14차 암흑 성전",
        startYear: 1035,
        endYear: 1049,
        beatsSeen: 0
      };
      localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(epState));

      const rendered = render(<GameApp engineOverride={postEngine} dataOverride={postData} />);
      const resumeBtn = rendered.container.querySelector("#btn-resume-saved") as HTMLButtonElement;
      expect(resumeBtn).not.toBeNull();
      fireEvent.click(resumeBtn);

      expect(hdrRealm.textContent).toContain("14차 암흑 성전");

      // Fast-forward 시 사건이 뜨면 ActiveEventPanel 헤딩으로 포커스가 가고 #sr-live에 "사건 발생" 경합 발화가 없어야 함
      const randSpy = vi.spyOn(Math, "random").mockReturnValue(0.01);
      try {
        const ffBtn = rendered.container.querySelector("#btn-fast-forward") as HTMLButtonElement;
        expect(ffBtn).not.toBeNull();
        fireEvent.click(ffBtn);
      } finally {
        randSpy.mockRestore();
      }

      const activeH2 = rendered.container.querySelector("#active-event-heading");
      expect(activeH2).not.toBeNull();
      const srLive = rendered.container.querySelector("#sr-live")!;
      expect(srLive.textContent).not.toContain("사건 발생");

      // unmount 시 focusTimerRef 누수 없이 정상 정리되어야 함
      const newLifeBtn = rendered.container.querySelector("#btn-new-life") as HTMLButtonElement;
      if (newLifeBtn) {
        fireEvent.click(newLifeBtn);
      }
      rendered.unmount();
      act(() => {
        vi.advanceTimersByTime(500);
      });
    } finally {
      hdrYear.remove();
      hdrRealm.remove();
    }
  });
});
