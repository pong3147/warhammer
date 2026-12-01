import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CORE_DATA } from "../src/data/core/index.js";
import { createImperiumEngine } from "../src/engine/createEngine.js";
import FullChronicleView from "../src/components/game/FullChronicleView";
import GameApp from "../src/components/game/GameApp";
import RecentChronicleList from "../src/components/game/RecentChronicleList";
import HallOfSoulsApp from "../src/components/hall/HallOfSoulsApp";
import { loadHall, saveToHall, STORAGE_KEY } from "../src/lib/storage";
import { buildPlainTextChronicle } from "../src/lib/chronicleText";

const MOCK_EVENTS = [
  {
    id: "ev_s26_test_basic",
    title: "방벽의 사수",
    category: "전선 시련",
    weight: 40,
    req: { minAge: 6 },
    text: "적이 성벽 아래로 몰려든다.",
    choices: [
      {
        label: "[의지 판정] 끝까지 방벽을 지킨다",
        effect: { text: "방벽을 지켜 냈다.", stats: { WP: 2 }, addTags: ["met_guilliman"] }
      }
    ]
  },
  {
    id: "ev_s26_test_guilliman_followup",
    title: "프라이마크의 전령",
    category: "네임드 후속",
    weight: 100,
    once: true,
    req: { allTags: ["met_guilliman"] },
    text: "길리먼과 친견했던 이력이 호출되었다.",
    choices: [
      { label: "명령을 받든다", effect: { text: "전령의 문서를 접수했다.", stats: { Inf: 2 } } }
    ]
  }
];

const MOCK_CHRONICLES = [
  {
    id: "ch_s26_test_daily",
    priority: 1,
    badge: "제국 일상",
    req: { minAge: 0 },
    text: "고요한 하루가 지나갔다."
  },
  {
    id: "ch_s26_test_guilliman_mem",
    priority: 3,
    badge: "전설 회상",
    req: { allTags: ["met_guilliman"] },
    text: "길리먼을 친견했던 날의 기억이 떠올랐다."
  }
];

function createTestRuntime() {
  const data = {
    ...CORE_DATA,
    EVENTS: MOCK_EVENTS,
    CHRONICLES: MOCK_CHRONICLES
  };
  return { data, engine: createImperiumEngine(data) };
}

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

describe("Stage 26 Track B — 연대기 문맥 · 전기 완독 · 가상 met_* 버킷 · 영혼의 전당 보존", () => {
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

  it("opens FullChronicleView with 'all' from gameplay and 'highlights' from ObituaryModal, and keeps #sr-live concise after event choice", () => {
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

    // 1) 사건 선택 직후 #sr-live는 간결해야 하며 방금 클릭한 제목/선택 요약을 중복 낭독하지 않는다
    const choice0Btn = screen.getByRole("button", { name: /끝까지 방벽을 지킨다/ });
    fireEvent.click(choice0Btn);
    const srLive = document.getElementById("sr-live");
    expect(srLive?.textContent || "").toContain("방벽을 사수했다.");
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
});
