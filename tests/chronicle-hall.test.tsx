import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import GameApp from "../src/components/game/GameApp";
import FullChronicleView from "../src/components/game/FullChronicleView";
import RecentChronicleList from "../src/components/game/RecentChronicleList";
import HallOfSoulsApp from "../src/components/hall/HallOfSoulsApp";
import { CORE_DATA } from "../src/data/core/index.js";
import { EVENTS, CHRONICLES } from "../src/data/narrative.js";
import { createImperiumEngine } from "../src/engine/createEngine.js";
import {
  ACTIVE_SAVE_KEY,
  applyImportedBackup,
  buildBackupPayload,
  clearHall,
  loadActiveState,
  loadHall,
  saveActiveState,
  saveToHall,
  STORAGE_KEY
} from "../src/lib/storage";
import { buildPlainTextChronicle } from "../src/lib/chronicleText";
import { createTestRuntime, FULL_DATA, MOCK_EVENTS, realEngine, startCustomCharacter } from "./_helpers";

describe("Imperialis Vita — Chronicle Reading, Hall of Souls & Backup/Restore", () => {
  beforeEach(() => {
    localStorage.clear();
    if (!Element.prototype.scrollIntoView) {
      Element.prototype.scrollIntoView = vi.fn();
    } else {
      vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {});
    }
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("enforces 2-step confirmation guard on Hall of Souls clear button", () => {
    localStorage.setItem(
      "imperium_vita_hall_v1",
      JSON.stringify([
        {
          id: "soul_test_1",
          name: "영웅",
          age: 80,
          birthYear: 920,
          deathYear: 1000,
          homeWorldId: "cadia",
          careerId: "astra_militarum",
          careerTitle: "아스트라 밀리타룸 보병",
          deathCause: "전사"
        }
      ])
    );

    const { container } = render(<HallOfSoulsApp />);
    const clearBtn = container.querySelector("#btn-clear-hall") as HTMLButtonElement;

    fireEvent.click(clearBtn);
    expect(localStorage.getItem("imperium_vita_hall_v1")).not.toBeNull();
    expect(clearBtn).toHaveTextContent("초기화 재확인");

    fireEvent.click(clearBtn);
    expect(localStorage.getItem("imperium_vita_hall_v1")).toBeNull();
  });


  it("Stage 19-M1: sanitizes malformed Hall backup & localStorage entries without crashing HallOfSoulsApp", () => {
    // 1. All-corrupt hall-only backup must be rejected without touching storage
    const allBadRes = applyImportedBackup(
      JSON.stringify({
        hall: [null, 42, { id: "missing_name" }, { id: "obj_name", name: { bad: true } }]
      }),
      realEngine
    );
    expect(allBadRes.ok).toBe(false);
    expect(allBadRes.skippedHallCount).toBe(4);
    expect(loadHall()).toHaveLength(0);

    // 2. Mixed valid + malformed backup keeps sanitized valid entries and skips broken ones
    const mixedPayload = JSON.stringify({
      hall: [
        { id: "bad_obj_name", name: { nested: 1 }, seenTimeline: "broken" },
        {
          id: "soul_valid_1",
          name: "티투스 발레리우스",
          age: "47",
          birthYear: 952,
          deathYear: 999,
          homeWorldId: "cadia",
          visitedWorlds: ["cadia", 999, null],
          careerId: "astra_militarum",
          careerHistory: "not-an-array",
          careerTitle: "아스트라 밀리타룸",
          seenTimeline: "corrupted-string",
          metCharacters: { broken: true },
          tags: 12345,
          stats: { WS: 52, BS: "nan", Inf: { bad: 1 } },
          grade: "corrupted-grade"
        }
      ]
    });
    const mixedRes = applyImportedBackup(mixedPayload, realEngine);
    expect(mixedRes.ok).toBe(true);
    expect(mixedRes.restoredHallCount).toBe(1);
    expect(mixedRes.skippedHallCount).toBe(1);

    // 3. Direct corrupted localStorage data is also sanitized on loadHall() and renders safely
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        ...loadHall(),
        { id: "bad_direct", name: ["array-name"], tags: "oops" },
        { id: "soul_legacy_2", name: "카스텔란 로렌", age: 88, homeWorldId: "terra", careerId: "inquisitor" }
      ])
    );

    const { container } = render(<HallOfSoulsApp />);
    const cards = container.querySelectorAll("#hall-list .codex-card");
    expect(cards).toHaveLength(2);
    expect(container.textContent).toContain("티투스 발레리우스 (47세)");
    expect(container.textContent).toContain("카스텔란 로렌 (88세)");
    expect(container.textContent).toContain("이단심문관");
    expect(container.textContent).not.toContain("NaN");
  });


  it("Stage 19-M1 P1 regressions: preserves 41-char endgame ranks, blocks prototype tag leakage, rejects malformed activeState/prefs, and clamps Codex counts to valid IDs", () => {
    // P1-3: non-object prefs/activeState or broken activeState must return ok:false (never false-positive ok:true)
    expect(applyImportedBackup(JSON.stringify({ activeState: 123 }), realEngine).ok).toBe(false);
    expect(applyImportedBackup(JSON.stringify({ prefs: "garbage" }), realEngine).ok).toBe(false);
    expect(applyImportedBackup(JSON.stringify({ activeState: { bad: true } }), realEngine).ok).toBe(false);

    // P1-3: valid hall + malformed activeState (string stats) must NOT throw uncaught TypeError
    const mixedActiveRes = applyImportedBackup(
      JSON.stringify({
        hall: [
          {
            id: "soul_high_lord",
            name: "아우렐리우스 하이로드",
            age: 312,
            birthYear: "687",
            deathYear: "999",
            homeWorldId: "terra",
            visitedWorlds: ["terra", "fake_world_1", "fake_world_2"],
            careerId: "high_lord_administratum",
            careerHistory: ["high_lord_administratum", "fake_career_1"],
            careerTitle: "테라의 하이 로드",
            chapterId: "fake_chapter_x",
            seenTimeline: ["tl_fall_of_cadia", "fake_tl_1", "fake_tl_2"],
            metCharacters: ["guilliman", "fake_char_1"],
            tags: ["toString", "__proto__", "constructor", "high_lord_terra"],
            grade: {
              rank: "SENATORUM IMPERIALIS — HIGH LORD OF TERRA",
              title: "테라의 하이 로드",
              score: "950"
            }
          }
        ],
        activeState: { id: "broken_active", name: "손상자", alive: true, stats: "broken", logs: [] }
      }),
      realEngine
    );
    expect(mixedActiveRes.ok).toBe(true);
    expect(mixedActiveRes.restoredActive).toBeNull();
    expect(mixedActiveRes.restoredHallCount).toBe(1);

    // P1-1: 41-char endgame rank must NOT be truncated
    const stored = loadHall();
    expect(stored).toHaveLength(1);
    expect(stored[0].grade?.rank).toBe("SENATORUM IMPERIALIS — HIGH LORD OF TERRA");
    expect(stored[0].birthYear).toBe(687);
    expect(stored[0].grade?.score).toBe(950);

    // P1-2 & P1-4: render HallOfSoulsApp -> no Object.prototype leakage, valid-only Codex totals & matching footer counts
    const { container } = render(<HallOfSoulsApp />);
    const fullText = container.textContent || "";
    expect(fullText).not.toContain("native code");
    expect(fullText).not.toContain("[object Object]");
    expect(fullText).toContain("테라의 하이 로드");
    // Only 1 real world (terra), 1 real career, 0 real chapters, 1 real timeline, 1 real character
    expect(fullText).toContain(`1 / ${CORE_DATA.WORLDS.length}`);
    expect(fullText).toContain(`0 / ${CORE_DATA.CHAPTERS.length}`);
    expect(fullText).toContain("역사 1건 · 인물 1명");
  });


  it("Stage 19-M2: guards saved life against 1-click discard/overwrite with 2-step confirm, renders dynamic counts, and displays 대성공/대실패 labels", () => {
    const { container, unmount } = render(<GameApp engineOverride={realEngine} dataOverride={FULL_DATA} />);

    // Dynamic StartScreen counts match live data (no stale hardcoded numbers)
    expect(container.textContent).toContain(`${EVENTS.length + CORE_DATA.TIMELINE.length}종 분기·역사 사건`);
    expect(container.textContent).toContain(`${CHRONICLES.length}종 연대기`);
    expect(container.textContent).toContain(`${CORE_DATA.WORLDS.length}개 행성`);

    // Start first life, then return to StartScreen via #btn-new-life (saves active run)
    startCustomCharacter(container);
    fireEvent.click(container.querySelector("#btn-new-life")!);
    expect(container.querySelector("#resume-banner")).not.toBeNull();
    expect(container.querySelector("#resume-banner")?.textContent).toContain("포커스검증병");

    // 1st click on #btn-start-random must ARM without overwriting
    const randBtn = container.querySelector("#btn-start-random") as HTMLButtonElement;
    fireEvent.click(randBtn);
    expect(container.querySelector("#resume-banner")).not.toBeNull();
    expect(randBtn.textContent).toContain("5초 내 다시 선택");
    expect(container.querySelector("#sr-live")?.textContent).toContain("덮어쓰고 새 인생을 시작하려면");

    // Switching to #btn-discard-saved arms discard instead of deleting on 1st click
    const discardBtn = container.querySelector("#btn-discard-saved") as HTMLButtonElement;
    fireEvent.click(discardBtn);
    expect(container.querySelector("#resume-banner")).not.toBeNull();
    expect(discardBtn.textContent).toContain("삭제 재확인");
    expect(randBtn.textContent).toContain("무작위 운명으로 탄생하기");

    // 2nd click on #btn-discard-saved deletes save and restores focus to #start-heading
    vi.useFakeTimers();
    fireEvent.click(discardBtn);
    act(() => {
      vi.runAllTimers();
    });
    vi.useRealTimers();
    expect(container.querySelector("#resume-banner")).toBeNull();
    expect(document.activeElement).toBe(container.querySelector("#start-heading"));

    // Create a new life again, return to StartScreen, and confirm 2-click overwrite on #btn-start-custom
    startCustomCharacter(container);
    fireEvent.click(container.querySelector("#btn-new-life")!);
    expect(container.querySelector("#resume-banner")).not.toBeNull();
    fireEvent.change(container.querySelector("#inp-name")!, { target: { value: "덮어쓰기신규병" } });
    const customBtn = container.querySelector("#btn-start-custom") as HTMLButtonElement;
    fireEvent.click(customBtn);
    expect(container.querySelector("#resume-banner")).not.toBeNull();
    expect(customBtn.textContent).toContain("5초 내 다시 선택");
    fireEvent.click(customBtn);
    expect(container.querySelector("#char-name")).toHaveTextContent("덮어쓰기신규병");
    unmount();
    localStorage.clear();

    // Verify critSuccess (대성공) and critFail (대실패) display in #roll-banner and #recent-log-list
    const origRand = Math.random;
    const critEvent = {
      id: "ev_test_crit_labels",
      title: "치명 판정 테스트",
      category: "테스트",
      text: "판정 확인.",
      choices: [
        {
          label: "[지성 판정] 시도",
          check: { stat: "Int", diff: 10 },
          success: { text: "성공했다." },
          fail: { text: "실패했다." }
        }
      ],
      source: "Test Suite"
    };
    let seq = 0;
    const critProxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        if (seq < 2) {
          seq++;
          st.pendingEvent = { ...critEvent, isTimeline: false };
          return { status: "event", event: st.pendingEvent };
        }
        return realEngine.advanceQuarter(st);
      }
    };
    const { container: cCrit } = render(<GameApp engineOverride={critProxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(cCrit);
    try {
      // Force roll = 1 (critSuccess -> 대성공)
      Math.random = () => 0.0;
      fireEvent.click(cCrit.querySelector("#btn-step")!);
      fireEvent.click(cCrit.querySelector(".choice-btn")!);
      expect(cCrit.querySelector("#roll-banner")?.textContent).toContain("대성공");
      expect(cCrit.querySelector("#recent-log-list")?.textContent).toContain("대성공");

      // Force roll = 100 (critFail -> 대실패)
      Math.random = () => 0.999;
      fireEvent.click(cCrit.querySelector("#btn-step")!);
      fireEvent.click(cCrit.querySelector(".choice-btn")!);
      expect(cCrit.querySelector("#roll-banner")?.textContent).toContain("대실패");
      expect(cCrit.querySelector("#recent-log-list")?.textContent).toContain("대실패");
    } finally {
      Math.random = origRand;
    }
  });


  it("preserves eventTitle/choiceSummary in RecentChronicleList and plain-text export while keeping #sr-live concise", () => {
    const { data, engine } = createTestRuntime();
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 20;
    st.careerId = "astra_militarum";
    st.pendingEvent = MOCK_EVENTS[0];
    engine.resolvePendingChoice(st, 0);

    const top = st.logs[0];
    expect(top.eventTitle).toBe("방벽의 사수");
    expect(top.choiceSummary).toBe("끝까지 방벽을 지킨다");

    const { container } = render(
      <RecentChronicleList logs={st.logs} onOpenFullChronicle={vi.fn()} />
    );
    expect(container.querySelector(".log-event-title")?.textContent).toBe("[방벽의 사수]");
    expect(container.querySelector(".log-choice-summary")?.textContent).toContain('선택: "끝까지 방벽을 지킨다"');

    const txt = buildPlainTextChronicle(st, engine, data);
    expect(txt).toContain("[분기 기록: 방벽의 사수]");
    expect(txt).toContain('선택: "끝까지 방벽을 지킨다"');
  });


  it("supports 4 chronicle filters, chapter jump TOC focus, bottom obituary section, and default filter split (play=all vs obituary=highlights)", () => {
    const { data, engine } = createTestRuntime();
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 25;
    st.careerId = "militarum_officer";
    st.tags.push("militarum", "imperial_military", "bond_guard_comrade");
    st.logs.unshift({
      year: "960.M41 상반기",
      age: 20,
      text: "평범한 초소 근무를 섰다.",
      kind: "chronicle",
      badge: "제국 일상",
      isHighlight: false
    });
    st.logs.unshift({
      year: "962.M41 중반기",
      age: 22,
      text: "연대 장교로 승급했다.",
      kind: "career",
      badge: "직군 취임",
      isHighlight: true
    });
    st.alive = false;
    st.deathCause = "향년 25세, 카디아에서 전선 사수 끝에 순직";
    st.finalGrade = engine.evaluateLifeGrade(st);

    const announce = vi.fn();
    render(
      <FullChronicleView
        state={st}
        engine={engine}
        initialFilter="highlights"
        onCopyChronicle={vi.fn()}
        onExportTxt={vi.fn()}
        onBackToGame={vi.fn()}
        onAnnounce={announce}
      />
    );

    // 핵심 전기(하이라이트)가 기본 활성 필터이며 일상 로그는 숨김
    const hlBtn = document.querySelector('button[data-flfilter="highlights"]') as HTMLButtonElement;
    expect(hlBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByText("평범한 초소 근무를 섰다.")).toBeNull();
    expect(screen.getByText("연대 장교로 승급했다.")).toBeTruthy();

    // 최하단 최종 부고 및 평결 섹션 존재 + 목차 버튼 클릭 시 포커스 이동
    const tocNav = screen.getByRole("navigation", { name: "생애 장 목차" });
    expect(tocNav).toBeTruthy();
    const obitJumpBtn = screen.getByRole("button", { name: "최종 부고 및 평결" });
    fireEvent.click(obitJumpBtn);
    expect(document.activeElement?.id).toBe("chron-final-obit-heading");

    // 전체 기록으로 전환하면 일상 로그가 표시됨
    const allBtn = document.querySelector('button[data-flfilter="all"]') as HTMLButtonElement;
    fireEvent.click(allBtn);
    expect(screen.getByText("평범한 초소 근무를 섰다.")).toBeTruthy();
    expect(data.EVENTS.length).toBeGreaterThan(0);
  });


  it("opens FullChronicleView with 'all' from gameplay and 'highlights' from ObituaryModal, and keeps #sr-live concise after event choice", async () => {
    const { data, engine } = createTestRuntime();
    const lethalEvent = {
      id: "ev_s26_ui_probe",
      title: "성벽 최후의 결전",
      category: "전선 시련",
      weight: 40,
      req: { minAge: 6 },
      text: "최후의 결전이 다가왔다.",
      choices: [
        {
          label: "[의지 판정] 끝까지 방벽을 지킨다",
          effect: { text: "방벽을 사수했다.", stats: { WP: 2 } }
        },
        {
          label: "적진에 몸을 던져 장렬히 순직한다",
          effect: { text: "마지막 순간까지 검을 놓지 않았다.", instantDeath: "성벽 방어전 중 장렬히 순직" }
        }
      ]
    };
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    st.age = 22;
    st.careerId = "astra_militarum";
    st.pendingEvent = lethalEvent;
    localStorage.setItem("imperium_vita_active_v1", JSON.stringify(st));

    render(<GameApp engineOverride={engine} dataOverride={data} />);
    fireEvent.click(document.getElementById("btn-resume-saved") as HTMLButtonElement);

    // 1) 사건 선택 직후 포커스가 먼저 #recent-chronicle-heading으로 이동한 뒤 ~80ms 후 #sr-live가 간결하게 송출된다
    const choice0Btn = screen.getByRole("button", { name: /끝까지 방벽을 지킨다/ });
    fireEvent.click(choice0Btn);
    expect(document.activeElement?.id).toBe("recent-chronicle-heading");
    const srLive = document.getElementById("sr-live");
    await waitFor(() => {
      expect(srLive?.textContent || "").toContain("방벽을 사수했다.");
    });
    expect(srLive?.textContent || "").not.toContain("[성벽 최후의 결전]");
    expect(srLive?.textContent || "").not.toContain('선택: "끝까지 방벽을 지킨다"');

    // 2) 플레이 중 전체 기록 열기 -> 'all' 기본 필터
    const openRecentBtn = document.getElementById("btn-open-full-chronicle") as HTMLButtonElement;
    expect(openRecentBtn).toBeTruthy();
    fireEvent.click(openRecentBtn);
    expect(document.querySelector('button[data-flfilter="all"]')?.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(document.getElementById("btn-back-to-game") as HTMLButtonElement);

    // 3) 사망 -> ObituaryModal -> 전체 인생 기록서 읽기 -> 'highlights' 기본 필터
    const deadState = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male"
    });
    deadState.age = 24;
    deadState.careerId = "astra_militarum";
    deadState.pendingEvent = lethalEvent;
    cleanup();
    localStorage.setItem("imperium_vita_active_v1", JSON.stringify(deadState));
    render(<GameApp engineOverride={engine} dataOverride={data} />);
    fireEvent.click(document.getElementById("btn-resume-saved") as HTMLButtonElement);

    const dieChoiceBtn = screen.getByRole("button", { name: /장렬히 순직한다/ });
    fireEvent.click(dieChoiceBtn);
    const obitReadBtn = document.getElementById("btn-obit-chronicle") as HTMLButtonElement;
    expect(obitReadBtn).toBeTruthy();
    fireEvent.click(obitReadBtn);
    expect(document.querySelector('button[data-flfilter="highlights"]')?.getAttribute("aria-pressed")).toBe("true");
  });


  it("saves up to 64 importance-sorted tags (no met_*), lastAlignKey, and highlights to Hall of Souls with QuotaExceededError fallback, and renders epitaph & unique controls", async () => {
    const { engine } = createTestRuntime();
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male",
      customName: "발레리우스 케른"
    });
    st.age = 54;
    st.careerId = "militarum_officer";
    st.alignment = { humane: 30, dogmatic: 30, ruthless: 0 };
    st.lastAlignKey = "humane";
    st.tags = [
      ...Array.from({ length: 30 }, (_, i) => `filler_tag_${i}`),
      "met_trazyn",
      "iron_nerves",
      "bond_oath_fulfilled",
      "cadia_stands",
      "high_lord_terra"
    ];
    st.alive = false;
    st.deathCause = "향년 54세, 카디아에서 명예로운 퇴임 끝에 황제의 품으로 영면";
    st.finalGrade = engine.evaluateLifeGrade(st);

    expect(saveToHall(st, engine)).toBe(true);
    const hall = loadHall();
    expect(hall.length).toBe(1);
    expect(hall[0].tags.length).toBe(34);
    expect(hall[0].tags).not.toContain("met_trazyn");
    expect(hall[0].lastAlignKey).toBe("humane");
    // high_lord_terra & iron_nerves & bond_oath_fulfilled must sort ahead of filler tags
    expect(hall[0].tags.indexOf("high_lord_terra")).toBeLessThan(hall[0].tags.indexOf("filler_tag_0"));
    expect(hall[0].highlights && hall[0].highlights.length).toBeGreaterThan(0);

    // QuotaExceededError fallback: first setItem throws once, fallback succeeds
    const origSetItem = Storage.prototype.setItem;
    let firstCall = true;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, k: string, v: string) {
      if (k === STORAGE_KEY && firstCall) {
        firstCall = false;
        throw new Error("QuotaExceededError");
      }
      return origSetItem.call(this, k, v);
    });
    const st2 = { ...st, id: "soul_quota_test_2", name: "두 번째 영혼" };
    expect(saveToHall(st2, engine)).toBe(true);
    vi.restoreAllMocks();

    // Render HallOfSoulsApp and verify epitaph + highlights + tiebreaker alignment + unique summary/copy button
    render(<HallOfSoulsApp />);
    expect(document.querySelector(".hall-epitaph")?.textContent?.length).toBeGreaterThan(10);
    expect(document.querySelector(".hall-highlight-list li")).toBeTruthy();
    expect(screen.getAllByText(/자비의 실천가/).length).toBeGreaterThan(0);
    const copyBtn = screen.getByRole("button", { name: /생애 요약 복사.*발레리우스 케른/ });
    expect(copyBtn).toBeTruthy();
  });

  it("Stage 28: enforces 60-soul Hall of Souls accumulation cap and lossless backup/restore round-trip", () => {
    const { engine } = createTestRuntime();
    clearHall();
    for (let i = 0; i < 65; i++) {
      const st = engine.createCharacter({
        mode: "custom",
        worldId: i % 2 === 0 ? "cadia" : "terra",
        originId: "imperial_citizen",
        traitId: "none",
        eraId: "armageddon",
        gender: i % 2 === 0 ? "male" : "female",
        customName: `누적 영혼 ${i + 1}`
      });
      st.id = `stage28_soul_${i}`;
      st.age = 35 + (i % 40);
      st.careerId = "administratum";
      st.lastAlignKey = i % 3 === 0 ? "humane" : i % 3 === 1 ? "dogmatic" : "ruthless";
      st.tags.push("administratum", "iron_nerves", "met_cain");
      st.alive = false;
      st.deathCause = `향년 ${st.age}세, 기록 검증 중 영면`;
      st.finalGrade = engine.evaluateLifeGrade(st);
      expect(saveToHall(st, engine)).toBe(true);
    }

    const preHall = loadHall();
    expect(preHall.length).toBe(60);
    expect(preHall[0].id).toBe("stage28_soul_64");
    expect(preHall[59].id).toBe("stage28_soul_5");
    expect(preHall.every((e) => !e.tags.some((t) => t.startsWith("met_")))).toBe(true);

    const payload = buildBackupPayload(null, engine);
    const raw = JSON.stringify(payload);
    expect(raw.length).toBeLessThan(1024 * 1024);

    clearHall();
    expect(loadHall().length).toBe(0);
    const imp = applyImportedBackup(raw, engine);
    expect(imp.ok).toBe(true);
    expect(imp.restoredHallCount).toBe(60);

    const postHall = loadHall();
    expect(postHall.length).toBe(60);
    expect(postHall[0].id).toBe(preHall[0].id);
    expect(postHall[0].lastAlignKey).toBe(preHall[0].lastAlignKey);
    expect(postHall[0].highlights?.length).toBe(preHall[0].highlights?.length);
    expect(postHall[59].id).toBe(preHall[59].id);
  });

  it("Stage 29: renders named bonds inline in DossierPanel/ObituaryModal/HallOfSoulsApp, exports in chronicle text, and sanitizes Hall bonds round-trip", () => {
    const { engine, data } = createTestRuntime();
    clearHall();

    const st = engine.createCharacter({
      mode: "custom",
      worldId: "cadia",
      originId: "militarum_family",
      traitId: "none",
      eraId: "armageddon",
      gender: "male",
      customName: "카시안 스털링"
    });
    st.age = 36;
    st.careerId = "militarum_officer";
    st.tags.push("militarum", "officer", "bond_family", "bond_comrade");
    st.bonds = { bond_family: "엘레나 보스", bond_comrade: "빅토르 크로우스" };
    st.pendingEvent = {
      id: "ev_s29_ui_test",
      title: "최후의 방어",
      text: "전우와 함께 성벽에 섰다.",
      choices: [
        {
          label: "장렬히 순직한다",
          effect: { text: "끝까지 물러서지 않았다.", instantDeath: "향년 36세, 카디아 성벽 방어 중 순직" }
        }
      ]
    };

    localStorage.setItem("imperium_vita_active_v1", JSON.stringify(st));
    render(<GameApp engineOverride={engine} dataOverride={data} />);
    fireEvent.click(document.getElementById("btn-resume-saved") as HTMLButtonElement);

    // 1. DossierPanel shows named bonds inline inside #tag-cloud without adding extra headings
    const tagCloud = document.getElementById("tag-cloud");
    expect(tagCloud?.textContent).toContain("가정과 배우자: 엘레나 보스");
    expect(tagCloud?.textContent).toContain("등을 맡긴 전우: 빅토르 크로우스");
    const dossierAside = document.querySelector('aside[aria-labelledby="heading-dossier"]');
    expect(dossierAside).toBeTruthy();
    const dossierH3Texts = Array.from(dossierAside?.querySelectorAll("h3") || []).map((h) => h.textContent || "");
    expect(dossierH3Texts.some((t) => t.includes("인연"))).toBe(false);

    // 2. Plain text export includes named bonds
    const plain = buildPlainTextChronicle(st, engine, data);
    expect(plain).toContain("가정과 배우자(엘레나 보스)");
    expect(plain).toContain("등을 맡긴 전우(빅토르 크로우스)");

    // 3. Death -> ObituaryModal displays named bonds in bond record & epilogue
    fireEvent.click(screen.getByRole("button", { name: /장렬히 순직한다/ }));
    const obitBody = document.getElementById("obit-body");
    expect(obitBody?.textContent).toContain("가정과 배우자(엘레나 보스)");
    expect(obitBody?.textContent).toContain("등을 맡긴 전우(빅토르 크로우스)");
    expect(document.getElementById("obit-verdict")?.textContent).toContain("엘레나 보스");

    // 4. Hall of Souls preserves sanitized bonds across save, backup, and restore (rejecting stale/unknown keys)
    const hall = loadHall();
    expect(hall.length).toBe(1);
    expect(hall[0].bonds).toEqual({
      bond_family: "엘레나 보스",
      bond_comrade: "빅토르 크로우스"
    });
    const pollutedPayload = buildBackupPayload(null, engine);
    (pollutedPayload.hall[0].bonds as Record<string, string>).unknown_bond = "오염키";
    (pollutedPayload.hall[0].bonds as Record<string, string>).bond_rival = "미보유태그";
    const rawBackup = JSON.stringify(pollutedPayload);

    clearHall();
    const imp = applyImportedBackup(rawBackup, engine);
    expect(imp.ok).toBe(true);
    const restored = loadHall();
    expect(restored[0].bonds).toEqual({
      bond_family: "엘레나 보스",
      bond_comrade: "빅토르 크로우스"
    });

    cleanup();
    render(<HallOfSoulsApp />);
    expect(document.body.textContent).toContain("가정과 배우자(엘레나 보스)");

    // 5. Orphan bonds are stripped even when HallEntry.tags is empty
    const orphanPayload = buildBackupPayload(null, engine);
    orphanPayload.hall[0].tags = [];
    orphanPayload.hall[0].bonds = { bond_family: "유령 인연" };
    clearHall();
    expect(applyImportedBackup(JSON.stringify(orphanPayload), engine).ok).toBe(true);
    expect(loadHall()[0].bonds).toBeUndefined();
  });
});
