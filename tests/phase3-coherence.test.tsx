import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import GameApp from "../src/components/game/GameApp";
import RecentChronicleList from "../src/components/game/RecentChronicleList";
import FullChronicleView from "../src/components/game/FullChronicleView";
import { ACTIVE_SAVE_KEY, loadActiveState } from "../src/lib/storage";
import { FULL_DATA, realEngine } from "./_helpers";

describe("Imperialis Vita — Phase 3 Coherence (deployOffer · logPremise/logSummary · Fail Guard · P2 Regressions)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("handles 2-stage TIMELINE deployOffer accept path with world move, immediate timeline chain, focus preservation, and held auto-resume", () => {
    vi.useFakeTimers();

    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 22;
    st.birthYear = 975;
    st.year = 997;
    st.quarter = 3;
    st.careerId = "astra_militarum";
    st.tags.push("militarum");
    st.seenTimeline = FULL_DATA.TIMELINE.filter((t: any) => t.year < 998).map((t: any) => t.id);
    st.stats.WP = 62;
    localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(st));

    const { container } = render(<GameApp engineOverride={realEngine} dataOverride={FULL_DATA} />);
    const resumeBtn = container.querySelector("#btn-resume-saved") as HTMLButtonElement;
    expect(resumeBtn).not.toBeNull();
    fireEvent.click(resumeBtn);

    const chkAuto = container.querySelector("#chk-auto-resume") as HTMLInputElement;
    expect(chkAuto).not.toBeNull();
    if (!chkAuto.checked) {
      fireEvent.click(chkAuto);
    }

    const speed16 = container.querySelector("#btn-speed-16") as HTMLButtonElement;
    expect(speed16).not.toBeNull();
    fireEvent.click(speed16);
    expect(speed16).toHaveAttribute("aria-pressed", "true");

    // 16x(1250ms) 경과 시 998.M41 진입 -> dyn_tl_deploy_tl_armageddon_3 발동
    act(() => {
      vi.advanceTimersByTime(1400);
    });

    const offerH2 = container.querySelector("#active-event-heading") as HTMLElement;
    expect(offerH2).not.toBeNull();
    expect(offerH2.textContent || "").toContain("제3차 아마겟돈");
    expect(container.querySelector("#active-event-wrap .ev-badge")?.textContent || "").toContain("전구 파견 제안");
    expect(speed16).toHaveAttribute("aria-pressed", "false");

    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(document.activeElement?.id).toBe("active-event-heading");

    // 수락(Choice 0): 아마겟돈 이동 + 동일 틱 내 tl_armageddon_3 즉시 연쇄
    const acceptBtn = container.querySelectorAll(".choice-btn")[0] as HTMLButtonElement;
    expect(acceptBtn).not.toBeNull();
    fireEvent.click(acceptBtn);

    const chainedH2 = container.querySelector("#active-event-heading") as HTMLElement;
    expect(chainedH2).not.toBeNull();
    expect(chainedH2.textContent || "").toContain("아마겟돈");
    expect(container.querySelector("#meta-world")?.textContent || "").toContain("아마겟돈");
    // 연쇄 사건이 남아 있는 동안 자동 진행은 절대 재개되지 않아야 한다
    expect(speed16).toHaveAttribute("aria-pressed", "false");

    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(document.activeElement?.id).toBe("active-event-heading");

    // 연쇄 역사 대사건 최종 선택지(무조건 선택지) 해결 -> 숨 돌리기 후 16x 자동 진행 재개
    const chainedChoices = container.querySelectorAll(".choice-btn");
    expect(chainedChoices.length).toBeGreaterThan(0);
    fireEvent.click(chainedChoices[chainedChoices.length - 1] as HTMLButtonElement);

    expect(container.querySelector("#active-event-heading")).toBeNull();
    expect(container.querySelector("#meta-world")?.textContent || "").toContain("마크라그");
    act(() => {
      vi.advanceTimersByTime(2600);
    });
    expect(speed16).toHaveAttribute("aria-pressed", "true");
  });

  it("handles TIMELINE deployOffer decline path without moving world and marks seenTimeline", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    st.age = 22;
    st.birthYear = 975;
    st.year = 997;
    st.quarter = 3;
    st.careerId = "astra_militarum";
    st.tags.push("militarum");
    st.seenTimeline = FULL_DATA.TIMELINE.filter((t: any) => t.year < 998).map((t: any) => t.id);
    localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(st));

    const { container } = render(<GameApp engineOverride={realEngine} dataOverride={FULL_DATA} />);
    fireEvent.click(container.querySelector("#btn-resume-saved")!);

    // 1분기 수동 진행(998.M41 Q1)으로 파견 제안 유도
    for (let i = 0; i < 4; i++) {
      if (container.querySelector("#active-event-heading")) break;
      fireEvent.click(container.querySelector("#btn-step")!);
    }

    const offerH2 = container.querySelector("#active-event-heading") as HTMLElement;
    expect(offerH2).not.toBeNull();
    expect(offerH2.textContent || "").toContain("제3차 아마겟돈");

    const declineBtn = container.querySelectorAll(".choice-btn")[1] as HTMLButtonElement;
    expect(declineBtn).not.toBeNull();
    fireEvent.click(declineBtn);

    expect(container.querySelector("#active-event-heading")).toBeNull();
    expect(container.querySelector("#meta-world")?.textContent || "").toContain("마크라그");
    const saved = loadActiveState(realEngine);
    expect(saved?.worldId).toBe("macragge");
    expect(saved?.seenTimeline).toContain("tl_armageddon_3");
  });

  it("renders logPremise and logSummary cleanly without truncation ellipses in RecentChronicleList and FullChronicleView", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 24;
    st.careerId = "astra_militarum";
    st.pendingEvent = {
      id: "ev_p3_log_ui_probe",
      title: "전초 기지 탈환 작전",
      category: "전투",
      text: "아주 긴 본문이 이어지더라도 로그에는 명확한 상황 한 줄 요약이 남고 말줄임표로 잘리지 않아야 한다.",
      logPremise: "카디아 외곽 방어선 교신 두절 직전 합동 지휘 회의가 소집되었다.",
      choices: [
        {
          label: "[지성 판정] 아주 길고 상세한 작전 지침과 예비대 배치 세부 지시를 모두 포함하는 80자 초과 선택지 라벨을 입력해도 로그에는 명시적 요약만 남는다",
          logSummary: "정찰 분대를 선봉에 세워 외곽 신호탑을 탈환했다",
          effect: { text: "신호탑 탈환을 마쳤다.", stats: { Int: 1 } }
        }
      ]
    };

    realEngine.resolvePendingChoice(st, 0);

    const { container: recentDom } = render(
      <RecentChronicleList logs={st.logs} onOpenFullChronicle={vi.fn()} />
    );
    expect(recentDom.querySelectorAll("h2")).toHaveLength(1);
    const premiseEl = recentDom.querySelector(".log-premise");
    const summaryEl = recentDom.querySelector(".log-choice-summary");
    expect(premiseEl?.textContent).toContain("카디아 외곽 방어선 교신 두절 직전 합동 지휘 회의가 소집되었다.");
    expect(summaryEl?.textContent).toContain("정찰 분대를 선봉에 세워 외곽 신호탑을 탈환했다");
    expect(premiseEl?.textContent).not.toMatch(/\.\.\.|…/);
    expect(summaryEl?.textContent).not.toMatch(/\.\.\.|…/);

    const { container: fullDom } = render(
      <FullChronicleView
        state={st}
        engine={realEngine}
        onCopyChronicle={vi.fn()}
        onExportTxt={vi.fn()}
        onBackToGame={vi.fn()}
        onAnnounce={vi.fn()}
      />
    );
    expect(fullDom.querySelectorAll("h2")).toHaveLength(1);
    expect(fullDom.querySelector(".log-premise")?.textContent).toContain(
      "카디아 외곽 방어선 교신 두절 직전 합동 지휘 회의가 소집되었다."
    );
    expect(fullDom.querySelector(".log-choice-summary")?.textContent).toContain(
      "정찰 분대를 선봉에 세워 외곽 신호탑을 탈환했다"
    );
  });

  it("enforces fail positive-stat guard and Phase 2 P2 migrateState & age 149->150 regressions", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 22;
    const wpBefore = st.stats.WP;
    st.pendingEvent = {
      id: "ev_p3_fail_guard_test",
      title: "판정 가드 검증",
      category: "시련",
      text: "보상 가드 검증.",
      choices: [
        {
          label: "의지 판정",
          check: { stat: "WP", diff: -20 },
          success: { text: "성공", stats: { WP: 5 } },
          fail: { text: "무피해 실패", stats: { WP: 5 } }
        }
      ]
    };

    const randSpy = vi.spyOn(Math, "random").mockReturnValue(0.99);
    try {
      realEngine.resolvePendingChoice(st, 0);
      expect(st.stats.WP).toBe(wpBefore);
    } finally {
      randSpy.mockRestore();
    }

    // P2 #5: migrateState prototype pollution & malformed map cleanup
    const rawDirty = JSON.stringify(
      realEngine.createCharacter({
        mode: "custom",
        worldId: "terra",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: "female"
      })
    )
      .replace('"eventCounts":{}', '"eventCounts":{"__proto__":{"evil":1},"ev_test":3,"bad":"NaN"}')
      .replace('"careerRetryAfter":{}', '"careerRetryAfter":{"constructor":2,"astartes_scout":999}')
      .replace('"visitedWorlds":{}', '"visitedWorlds":{"prototype":4,"terra":2}');
    const cleaned = realEngine.migrateState(JSON.parse(rawDirty))!;
    expect(Object.prototype.hasOwnProperty.call(cleaned.eventCounts, "__proto__")).toBe(false);
    expect((cleaned.eventCounts as any).bad).toBeUndefined();
    expect(cleaned.eventCounts.ev_test).toBe(3);
    expect(Object.prototype.hasOwnProperty.call(cleaned.careerRetryAfter, "constructor")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(cleaned.visitedWorlds, "prototype")).toBe(false);

    // P2 #6: age 149->150->155 quietStartYear flush across 150+ band transition
    const sm149 = realEngine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "indomitus",
      gender: "male"
    });
    sm149.age = 149;
    sm149.year = 1150;
    sm149.quarter = 3;
    sm149.careerId = "astartes_brother";
    sm149.tags.push("astartes", "transhuman");
    sm149.extraLifeBonus = 300;
    sm149.quietCompressedCount = 2;
    sm149.quietStartYear = 1149;
    sm149.activeEpoch = {
      id: "epoch_high_lords_schism",
      name: "테라 궁정 분열",
      shortName: "궁정 분열",
      startYear: 1140,
      endYear: 1170,
      beatsSeen: 1
    };
    sm149.chronicleCounts = Object.fromEntries(FULL_DATA.CHRONICLES.map((c: any) => [c.id, 3]));
    sm149.eventCounts = Object.fromEntries(FULL_DATA.EVENTS.map((e: any) => [e.id, 3]));
    sm149.seenTimeline = FULL_DATA.TIMELINE.map((t: any) => t.id);

    const quietRand = vi.spyOn(Math, "random").mockReturnValue(0.99);
    try {
      realEngine.advanceQuarter(sm149);
      expect(sm149.age).toBe(150);
      expect(sm149.quietStartYear).toBeNull();
      const spanLog = sm149.logs.find(
        (l: any) => l.badge === "세월의 기록" && l.year === realEngine.formatYearSpanLabel(1149, 1151)
      );
      expect(spanLog).toBeDefined();
    } finally {
      quietRand.mockRestore();
    }
  });

  it("preserves deployReturn across save/reload migration and returns to origin world/segmentum after resolving tl_sabbat_crusade", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "male"
    });
    st.age = 22;
    st.birthYear = 755 - 22;
    st.year = 754;
    st.quarter = 3;
    st.careerId = "astra_militarum";
    st.tags.push("militarum");
    st.seenTimeline = FULL_DATA.TIMELINE.filter((t: any) => t.year < 755).map((t: any) => t.id);

    for (let q = 0; q < 4; q++) {
      realEngine.advanceQuarter(st);
      if (st.pendingEvent?.id === "dyn_tl_deploy_tl_sabbat_crusade") break;
      st.pendingEvent = null;
    }
    expect(st.pendingEvent?.id).toBe("dyn_tl_deploy_tl_sabbat_crusade");

    realEngine.resolvePendingChoice(st, 0);
    expect(st.worldId).toBe("voidborn");
    expect(st.segmentum).toBe("pacificus");
    expect(st.pendingEvent?.id).toBe("tl_sabbat_crusade");
    expect(st.deployReturn).toEqual({
      worldId: "terra",
      segmentum: "solar",
      forTimelineId: "tl_sabbat_crusade"
    });

    // Save/reload mid-expedition preserves deployReturn only while tl_sabbat_crusade is pending
    localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(st));
    const reloaded = loadActiveState(realEngine)!;
    expect(reloaded.deployReturn).toEqual({
      worldId: "terra",
      segmentum: "solar",
      forTimelineId: "tl_sabbat_crusade"
    });

    const uncondIdx = reloaded.pendingEvent.choices.findIndex((c: any) => !c.req);
    expect(uncondIdx).toBeGreaterThanOrEqual(0);
    realEngine.resolvePendingChoice(reloaded, uncondIdx);
    expect(reloaded.worldId).toBe("terra");
    expect(reloaded.segmentum).toBe("solar");
    expect(reloaded.deployReturn).toBeNull();
    expect(reloaded.logs.some((l: any) => l.badge === "원정 복귀")).toBe(true);
  });

  it("prevents AutonomousPanel focus-shift from clobbering narrative #sr-live logs and surfaces major logs in handleFastForward", () => {
    const st = realEngine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 20;
    st.year = 960;
    st.quarter = 1;
    st.careerId = "menial_worker";
    st.stats.BS = 45;
    st.stats.WP = 45;
    localStorage.setItem(ACTIVE_SAVE_KEY, JSON.stringify(st));

    let ffCall = 0;
    const proxyEngine = {
      ...realEngine,
      advanceQuarter(cur: any, opts?: any) {
        ffCall += 1;
        cur.quarter = (cur.quarter % 3) + 1;
        if (cur.quarter === 1) {
          cur.year += 1;
          cur.age += 1;
        }
        if (ffCall === 2) {
          cur.logs.unshift({
            year: realEngine.formatImperialDate(cur.year, cur.quarter),
            age: cur.age,
            text: "방위군 합동 사열에서 우수 사수로 표창받았다.",
            kind: "event",
            badge: "주요 공훈",
            isHighlight: true
          });
        }
        return { status: "ok", isNewYear: cur.quarter === 1, quietCompressed: false };
      },
      getContextualOptions(cur: any) {
        const base = realEngine.getContextualOptions(cur);
        // Simulate career list shrinking on ffCall >= 1 so AutonomousPanel moves focus
        if (ffCall >= 1) {
          return { ...base, unlockedCareers: [], actions: [], travelWorlds: [] };
        }
        return base;
      }
    };

    const { container } = render(<GameApp engineOverride={proxyEngine} dataOverride={FULL_DATA} />);
    fireEvent.click(container.querySelector("#btn-resume-saved")!);

    // Focus a career button before stepping
    const careerBtn = container.querySelector(".btn-apply-career:not(:disabled)") as HTMLButtonElement | null;
    if (careerBtn) careerBtn.focus();

    // Fast-forward without pendingEvent -> #sr-live surfaces major log BEFORE focus-shift notice
    fireEvent.click(container.querySelector("#btn-fast-forward")!);
    const srLive = container.querySelector("#sr-live")!;
    const srText = srLive.textContent || "";
    expect(srText).toContain("우수 사수로 표창받았다");
    expect(srText).toContain("초점을 옮겼다");
    expect(srText.indexOf("우수 사수로 표창받았다")).toBeLessThan(srText.indexOf("초점을 옮겼다"));
  });
});
