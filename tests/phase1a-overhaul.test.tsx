import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import GameApp from "../src/components/game/GameApp";
import FullChronicleView from "../src/components/game/FullChronicleView";
import RecentChronicleList from "../src/components/game/RecentChronicleList";
import HallOfSoulsApp from "../src/components/hall/HallOfSoulsApp";
import { createImperiumEngine } from "../src/engine/createEngine.js";
import { extractEventPremise, summarizeChoiceLabel } from "../src/engine/narrativeMemory.js";
import { computeLifeChapterLabel } from "../src/engine/formatters.js";
import {
  buildPlainTextChronicle,
  groupLogsByLifeChapter,
  type ChronicleExportScope
} from "../src/lib/chronicleText";
import { loadPrefs, saveToHall } from "../src/lib/storage";
import { FULL_DATA, startCustomCharacter } from "./_helpers";

function makeProbeEvent(id: string, title: string, text: string, choiceText: string, outcomeText: string) {
  return {
    id,
    title,
    category: "Phase 1A 검증",
    text,
    choices: [
      {
        label: choiceText,
        effect: { text: outcomeText, stats: { WP: 2 } }
      }
    ]
  };
}

describe("Phase 1A Overhaul — UX, SR Ordering, Dynamic Time, lifeRatio & Complete Log v2", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    localStorage.clear();
  });

  it("1. Auto-resumes previous speed after event resolution, enforces 2.5s breather at >=4x, and stays paused on manual step", () => {
    vi.useFakeTimers();
    const realEngine = createImperiumEngine(FULL_DATA);
    const ev = makeProbeEvent(
      "ev_p1a_resume",
      "지휘관의 호출",
      "연대 지휘막사에서 긴급 소집령이 떨어졌다. 모든 분대장이 모여들었다.",
      "지휘막사로 즉시 달려간다",
      "신속한 보고로 연대장의 신뢰를 얻었다."
    );
    let advanceCalls = 0;
    let triggerOnNext = true;
    const proxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        advanceCalls++;
        if (triggerOnNext) {
          triggerOnNext = false;
          st.pendingEvent = ev;
          return { status: "event", event: ev, isNewYear: false, yearsElapsed: 0 };
        }
        st.quarter = st.quarter >= 3 ? 1 : st.quarter + 1;
        return { status: "ok", isNewYear: false, yearsElapsed: 0, quietCompressed: true };
      }
    };

    const { container } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    // 1) 8배속 설정 -> 2,500ms 후 자동 틱에서 사건 발생 -> 일시정지 전환
    fireEvent.click(container.querySelector("#btn-speed-8")!);
    expect(container.querySelector("#btn-speed-8")?.getAttribute("aria-pressed")).toBe("true");
    act(() => {
      vi.advanceTimersByTime(2600);
    });
    expect(container.querySelector("#active-event-heading")?.textContent).toContain("지휘관의 호출");
    expect(container.querySelector("#btn-pause")?.getAttribute("aria-pressed")).toBe("true");
    const callsAtEvent = advanceCalls;

    // 2) 선택 완료 -> 8배속 자동 복원 + 2.5초 결과 확인 유예 진입 (유예 동안 다음 틱 미실행)
    fireEvent.click(container.querySelectorAll(".choice-btn")[0]);
    expect(container.querySelector("#btn-speed-8")?.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector("#year-progress-label")?.textContent).toBe("결과 확인 유예 중");

    act(() => {
      vi.advanceTimersByTime(2400);
    });
    expect(advanceCalls).toBe(callsAtEvent);

    // 3) 2.5초 유예 종료 후 8배속(2,500ms/틱) 1틱 경과 -> 다음 분기 자동 진행
    act(() => {
      vi.advanceTimersByTime(2700);
    });
    expect(advanceCalls).toBeGreaterThan(callsAtEvent);

    // 4) 수동 일시정지 + 다음 분기 진행(#btn-step)으로 사건 진입 -> 선택 후에도 일시정지 유지
    fireEvent.click(container.querySelector("#btn-pause")!);
    triggerOnNext = true;
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(container.querySelector("#active-event-heading")).toBeTruthy();
    fireEvent.click(container.querySelectorAll(".choice-btn")[0]);
    expect(container.querySelector("#btn-pause")?.getAttribute("aria-pressed")).toBe("true");

    // 5) #chk-auto-resume 해제 시 자동 진행 중 사건이 발생해도 복원하지 않음
    const autoResumeChk = container.querySelector("#chk-auto-resume") as HTMLInputElement;
    expect(autoResumeChk.checked).toBe(true);
    fireEvent.click(autoResumeChk);
    expect(loadPrefs().autoResumeAfterEvent).toBe(false);

    fireEvent.click(container.querySelector("#btn-speed-2")!);
    triggerOnNext = true;
    act(() => {
      vi.advanceTimersByTime(10200);
    });
    expect(container.querySelector("#active-event-heading")).toBeTruthy();
    fireEvent.click(container.querySelectorAll(".choice-btn")[0]);
    expect(container.querySelector("#btn-pause")?.getAttribute("aria-pressed")).toBe("true");
  });

  it("2. Shifts focus to #recent-chronicle-heading synchronously BEFORE 80ms delayed #sr-live announcement", () => {
    vi.useFakeTimers();
    const realEngine = createImperiumEngine(FULL_DATA);
    const ev = makeProbeEvent(
      "ev_p1a_sr_order",
      "참호 야간 경계",
      "어둠 너머에서 정체불명의 발소리가 들려왔다. 경계병들이 숨을 죽였다.",
      "조명탄을 쏘아 올려 정체를 확인한다",
      "적 정찰대를 조기에 발견해 매복을 저지했다."
    );
    const proxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        st.pendingEvent = ev;
        return { status: "event", event: ev, isNewYear: false, yearsElapsed: 0 };
      }
    };

    const { container } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);
    fireEvent.click(container.querySelector("#btn-pause")!);
    fireEvent.click(container.querySelector("#btn-step")!);

    expect(document.activeElement?.id).toBe("active-event-heading");
    const srBefore = container.querySelector("#sr-live")?.textContent || "";

    // 선택 클릭 직후(0ms): 포커스는 즉시 #recent-chronicle-heading으로 이동하고, #sr-live는 아직 이전 상태 유지
    fireEvent.click(container.querySelectorAll(".choice-btn")[0]);
    expect(document.activeElement?.id).toBe("recent-chronicle-heading");
    expect(container.querySelector("#sr-live")?.textContent || "").toBe(srBefore);

    // 79ms: 아직 발화 전
    act(() => {
      vi.advanceTimersByTime(79);
    });
    expect(container.querySelector("#sr-live")?.textContent || "").toBe(srBefore);

    // 80ms 도달: 간결한 결과만 송출 (제목·전제·선택 요약 미중복)
    act(() => {
      vi.advanceTimersByTime(5);
    });
    const srAfter = container.querySelector("#sr-live")?.textContent || "";
    expect(srAfter).toContain("적 정찰대를 조기에 발견해 매복을 저지했다.");
    expect(srAfter).not.toContain("참호 야간 경계");
    expect(srAfter).not.toContain("정체불명의 발소리");
  });

  it("3. Enforces 2-tier srAnnounceMode (major vs all), manual quiet-quarter feedback, and removes #chk-fast-childhood", () => {
    vi.useFakeTimers();
    const realEngine = createImperiumEngine(FULL_DATA);
    let stepKind: "daily" | "major" | "quiet" = "daily";
    const proxy = {
      ...realEngine,
      advanceQuarter(st: any) {
        st.quarter = st.quarter >= 3 ? 1 : st.quarter + 1;
        if (st.quarter === 1) {
          st.age += 1;
          st.year += 1;
        }
        if (stepKind === "daily") {
          st.logs.unshift({
            year: realEngine.formatImperialDate(st.year, st.quarter),
            age: st.age,
            text: "평범한 일상 보초 근무를 마쳤다.",
            kind: "chronicle",
            badge: "일상 기록"
          });
          return { status: "ok", isNewYear: false, yearsElapsed: 0, quietCompressed: false };
        }
        if (stepKind === "major") {
          st.logs.unshift({
            year: realEngine.formatImperialDate(st.year, st.quarter),
            age: st.age,
            text: "4년의 세월이 흘렀다.",
            kind: "normal",
            badge: "세월의 기록",
            isEpochMontage: true
          });
          return { status: "ok", isNewYear: true, yearsElapsed: 4, quietCompressed: false };
        }
        return { status: "ok", isNewYear: false, yearsElapsed: 0, quietCompressed: true };
      }
    };

    const { container } = render(<GameApp engineOverride={proxy} dataOverride={FULL_DATA} />);
    startCustomCharacter(container);

    // #chk-fast-childhood 제거 확인 + #sel-sr-announce-mode 중복 sr-only 라벨 부재 확인
    expect(container.querySelector("#chk-fast-childhood")).toBeNull();
    expect(container.querySelector(".sr-mode-wrap .sr-only")).toBeNull();

    // 기본값은 srAnnounce=true, srAnnounceMode="major"
    const srChk = container.querySelector("#chk-sr-announce") as HTMLInputElement;
    const modeSel = container.querySelector("#sel-sr-announce-mode") as HTMLSelectElement;
    expect(srChk.checked).toBe(true);
    expect(modeSel.value).toBe("major");
    expect(modeSel.disabled).toBe(false);

    // 자동 진행 중("major" 모드): 일상 연대기는 #sr-live를 덮어쓰지 않음
    fireEvent.click(container.querySelector("#btn-speed-16")!);
    const msgBeforeAutoDaily = container.querySelector("#sr-live")?.textContent || "";
    stepKind = "daily";
    act(() => {
      vi.advanceTimersByTime(1350);
    });
    expect(container.querySelector("#sr-live")?.textContent || "").toBe(msgBeforeAutoDaily);

    // 자동 진행 중("major" 모드): 다년 에포크 몽타주(isEpochMontage: true)는 낭독됨
    stepKind = "major";
    act(() => {
      vi.advanceTimersByTime(1350);
    });
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("세월의 기록");

    // "all" 모드로 변경 시 자동 진행 일상 연대기도 낭독됨
    fireEvent.change(modeSel, { target: { value: "all" } });
    expect(loadPrefs().srAnnounceMode).toBe("all");
    stepKind = "daily";
    act(() => {
      vi.advanceTimersByTime(1350);
    });
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("평범한 일상 보초 근무를 마쳤다.");

    // "major" 복귀 후 수동 #btn-step 클릭: 일상 로그 및 조용한 분기 압축 모두 즉각 피드백
    fireEvent.click(container.querySelector("#btn-pause")!);
    fireEvent.change(modeSel, { target: { value: "major" } });
    stepKind = "daily";
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("평범한 일상 보초 근무를 마쳤다.");

    stepKind = "quiet";
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("평온하게 지나갔다.");

    // #chk-sr-announce 해제 시 #sel-sr-announce-mode 비활성화 — 단 수동 #btn-step 피드백은 계속 보장
    fireEvent.click(srChk);
    expect(modeSel.disabled).toBe(true);
    stepKind = "daily";
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("평범한 일상 보초 근무를 마쳤다.");
    stepKind = "quiet";
    fireEvent.click(container.querySelector("#btn-step")!);
    expect(container.querySelector("#sr-live")?.textContent || "").toContain("평온하게 지나갔다.");
  });

  it("4. Computes lifeRatio-based chapters (rejuvenat, Mechanicus & transhuman centuries, short-lived exhaustion) and evaluates minLifeRatio/maxLifeRatio", () => {
    const engine = createImperiumEngine(FULL_DATA);

    // 필멸자 리주버냇 시술 전/후 장 구분 및 minLifeRatio 판정 검증
    const noble = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "planetary_noble",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    noble.careerId = "imperial_noble";
    const baseLifeExp = engine.computeLifeExpectancy(noble);
    const elderAge = Math.ceil(baseLifeExp * 0.74);
    noble.age = elderAge;
    expect(baseLifeExp).toBeGreaterThanOrEqual(70);
    expect(engine.checkReq(noble, { minLifeRatio: 0.72 })).toBe(true);
    expect(
      computeLifeChapterLabel(elderAge, {
        lifeRatio: elderAge / baseLifeExp,
        lifeExpectancy: baseLifeExp,
        bodyClass: "mortal",
        rejuvenatCount: 0
      })
    ).toBe("노년과 관록");

    // 단명 필멸자(30~44세, lifeRatio >= 0.88)는 "한계와 소모기", 45세+는 "황혼기" 구분
    expect(
      computeLifeChapterLabel(34, { lifeRatio: 0.94, lifeExpectancy: 36, bodyClass: "mortal", rejuvenatCount: 0 })
    ).toBe("한계와 소모기");
    expect(
      computeLifeChapterLabel(62, { lifeRatio: 0.91, lifeExpectancy: 68, bodyClass: "mortal", rejuvenatCount: 0 })
    ).toBe("황혼기");

    // 기계교 초장수 아크마고스(augmetic, lifeExpectancy >= 220)는 100세+에서 세기 장 진입
    expect(
      computeLifeChapterLabel(215, { lifeRatio: 215 / 450, lifeExpectancy: 450, bodyClass: "augmetic", rejuvenatCount: 1 })
    ).toBe("제3세기 (200~299세)");
    expect(
      computeLifeChapterLabel(65, { lifeRatio: 65 / 450, lifeExpectancy: 450, bodyClass: "augmetic", rejuvenatCount: 1 })
    ).toBe("전성기와 전선");

    // 히스테리시스 검증: 이미 노년과 관록 진입 후 소폭 스탯 상승(lifeRatio 0.70)으로는 전성기로 되튀지 않음
    noble.logs.unshift({
      year: "970.M41 상반기",
      age: elderAge,
      text: "노년의 문턱에 섰다.",
      kind: "normal",
      lifeChapter: "노년과 관록"
    });
    noble.stats.T = Math.min(95, (noble.stats.T || 40) + 12);
    noble.pendingEvent = makeProbeEvent(
      "ev_p1a_hyst",
      "관록의 회고",
      "오랜 세월을 되돌아본다.",
      "담담히 기록한다",
      "조용히 회고록을 남겼다."
    );
    engine.resolvePendingChoice(noble, 0);
    expect(noble.logs[0].lifeChapter).toBe("노년과 관록");

    // 리주버냇 시술 1회 (extraLifeBonus +55, lastRejuvenatAge 갱신) -> 노년 연대기 차단 & 연장된 전성기 장 전환
    noble.rejuvenatCount = 1;
    noble.lastRejuvenatAge = elderAge;
    noble.extraLifeBonus += 55;
    noble.tags.push("rejuvenat");
    const rejLifeExp = engine.computeLifeExpectancy(noble);
    expect(rejLifeExp).toBeGreaterThan(baseLifeExp + 40);
    expect(engine.checkReq(noble, { minLifeRatio: 0.72 })).toBe(false);
    expect(engine.checkReq(noble, { maxLifeRatio: 0.71 })).toBe(true);
    noble.pendingEvent = makeProbeEvent(
      "ev_p1a_rej_trans",
      "회춘의 기적",
      "시술실의 문이 열리며 새 숨결이 돌아왔다.",
      "새 시대를 맞는다",
      "연장된 전성기에 돌입했다."
    );
    engine.resolvePendingChoice(noble, 0);
    expect(noble.logs[0].lifeChapter).toBe("연장된 전성기 (리주버냇)");

    // 초인(아스타르테스) 세기 단위 장 구분 (중복 "제1장 · 제1세기" 방지 포함)
    const marine = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "geneseed_compatible",
      eraId: "eisenhorn",
      gender: "male"
    });
    marine.careerId = "astartes_scout";
    marine.tags.push("astartes", "transhuman");
    marine.logs = [
      { year: "520.M41 상반기", age: 215, text: "제3세기의 성전을 이끌었다.", kind: "event", lifeChapter: "제3세기 (200~299세)" },
      { year: "420.M41 상반기", age: 115, text: "제2세기의 전장을 누볐다.", kind: "event", lifeChapter: "제2세기 (100~199세)" },
      { year: "340.M41 상반기", age: 35, text: "초월의 전사로 거듭났다.", kind: "career", lifeChapter: "제1세기 · 초월의 시대" },
      { year: "305.M41", age: 0, text: "마크라그에서 태어났다.", kind: "birth" }
    ];
    const groups = groupLogsByLifeChapter(marine.logs, "asc", marine, engine);
    expect(groups.map((g) => g.title)).toEqual([
      "제1장 · 유아기 (0~5세)",
      "제1세기 · 초월의 시대",
      "제2세기 (100~199세)",
      "제3세기 (200~299세)"
    ]);
  });

  it("5. Enforces 5-band dynamic time compression (incl. age-0 beat & 150+ milestone chronicles), Drama Zoom-In, and lore-accurate montages", () => {
    // 비결정적 유년기 급사 플레이키 방지를 위한 결정론적 PRNG 시드 고정
    let rngSeed = 2026041;
    vi.spyOn(Math, "random").mockImplementation(() => {
      rngSeed = (rngSeed + 0x6d2b79f5) | 0;
      let t = Math.imul(rngSeed ^ (rngSeed >>> 15), 1 | rngSeed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    });
    const engine = createImperiumEngine(FULL_DATA);

    // A) 유아기(0~5세): 첫 틱에서 0세 신생아 전용 연대기(ch_s26_inf0_*)가 반드시 실발동하고 7틱으로 6세 진입
    const kid = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "male"
    });
    engine.advanceQuarter(kid);
    expect(kid.age).toBe(0);
    expect(kid.quarter).toBe(3);
    expect(Object.keys(kid.chronicleCounts || {}).some((id) => id.startsWith("ch_s26_inf0_"))).toBe(true);

    let infantTicks = 1;
    while (kid.alive && kid.age < 6 && infantTicks < 20) {
      engine.advanceQuarter(kid);
      infantTicks++;
    }
    expect(kid.age).toBe(6);
    expect(infantTicks).toBe(7);

    // B) 아동기(6~13세): 반기 1틱(연 2틱, 최대 17틱으로 14세 진입) + 최소 2건 이상 성장 이벤트 보장
    let childTicks = 0;
    let childEvCount = 0;
    while (kid.alive && kid.age < 14 && childTicks < 30) {
      engine.advanceQuarter(kid);
      childTicks++;
      while (kid.alive && kid.pendingEvent) {
        childEvCount++;
        const idx = kid.pendingEvent.choices.findIndex((c: any) => !c.req);
        engine.resolvePendingChoice(kid, idx >= 0 ? idx : 0);
      }
    }
    expect(kid.age).toBe(14);
    expect(childTicks).toBeLessThanOrEqual(17);
    expect(childEvCount).toBeGreaterThanOrEqual(2);

    // C) 80~149세 평시 연 1틱 vs 위기(체력 <= 30) 드라마 줌인 분기 1틱
    const vet = engine.createCharacter({
      mode: "custom",
      worldId: "macragge",
      originId: "imperial_citizen",
      traitId: "geneseed_compatible",
      eraId: "eisenhorn",
      gender: "male"
    });
    vet.careerId = "astartes_scout";
    vet.tags.push("astartes", "transhuman");
    vet.age = 90;
    vet.year = 300;
    vet.quarter = 1;
    vet.wounds = 95;
    vet.corruption = 0;
    const prevAge = vet.age;
    engine.advanceQuarter(vet);
    if (vet.pendingEvent) {
      const idx = vet.pendingEvent.choices.findIndex((c: any) => !c.req);
      engine.resolvePendingChoice(vet, idx >= 0 ? idx : 0);
    }
    expect(vet.age).toBe(prevAge + 1); // 평시 연 1틱

    // 체력 위기 시 분기 줌인
    vet.wounds = 22;
    vet.quarter = 1;
    const zoomAge = vet.age;
    engine.advanceQuarter(vet);
    expect(vet.age).toBe(zoomAge);
    expect(vet.quarter).toBe(2);

    // D) 150세+ 에포크: 미출력 150세+ 수작업 마일스톤 연대기 우선 출력 후 평시 3~5년 에포크 점프 & 카오스/아스타르테스 몽타주 정합
    const ancient = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "imperial_citizen",
      traitId: "geneseed_compatible",
      eraId: "eisenhorn",
      gender: "male"
    });
    ancient.careerId = "adeptus_custodes";
    ancient.tags.push("custodes", "transhuman");
    ancient.age = 179;
    ancient.year = 500; // 역사 공백기 (500~741.M41)
    ancient.quarter = 1;
    ancient.wounds = 100;
    ancient.corruption = 0;
    let sawMilestone150 = false;
    let sawMultiYearEpoch = false;
    for (let i = 0; i < 25 && ancient.alive && !(sawMilestone150 && sawMultiYearEpoch); i++) {
      ancient.wounds = 100;
      const res = engine.advanceQuarter(ancient);
      while (ancient.alive && ancient.pendingEvent) {
        const idx = ancient.pendingEvent.choices.findIndex((c: any) => !c.req);
        engine.resolvePendingChoice(ancient, idx >= 0 ? idx : 0);
      }
      if (
        Object.keys(ancient.chronicleCounts || {}).some(
          (id) => id === "ch_s2_centenarian_2" || id === "ch_s16_long_custodes_180" || id.startsWith("ch_s16_long_")
        )
      ) {
        sawMilestone150 = true;
      }
      if (
        (res.status === "ok" && (res.yearsElapsed || 0) >= 3) ||
        ancient.logs.some((l: any) => l.isEpochMontage)
      ) {
        sawMultiYearEpoch = true;
      }
    }
    expect(sawMilestone150).toBe(true);
    expect(sawMultiYearEpoch).toBe(true);

    // E) 카오스 로드(astartes 태그 보유) 몽타주가 충성파 아스타르테스 몽타주로 납치되지 않음을 검증
    const chaosLord = engine.createCharacter({
      mode: "custom",
      worldId: "voidborn",
      originId: "imperial_citizen",
      traitId: "none",
      eraId: "eisenhorn",
      gender: "male"
    });
    chaosLord.careerId = "chaos_lord";
    chaosLord.focus = "faith";
    chaosLord.tags.push("astartes", "renegade_marine", "chaos_lord", "heretic", "chaos_aligned");
    chaosLord.age = 200;
    chaosLord.year = 520;
    chaosLord.wounds = 100;
    chaosLord.chronicleCounts = Object.fromEntries(FULL_DATA.CHRONICLES.map((c: any) => [c.id, 1]));
    for (let i = 0; i < 6 && chaosLord.alive; i++) {
      chaosLord.wounds = 100;
      engine.advanceQuarter(chaosLord);
      while (chaosLord.alive && chaosLord.pendingEvent) {
        const idx = chaosLord.pendingEvent.choices.findIndex((c: any) => !c.req);
        engine.resolvePendingChoice(chaosLord, idx >= 0 ? idx : 0);
      }
    }
    const chaosMontages = chaosLord.logs.filter((l: any) => l.badge === "세월의 기록").map((l: any) => l.text);
    expect(chaosMontages.length).toBeGreaterThan(0);
    for (const m of chaosMontages) {
      expect(m).not.toContain("전투 교리");
      expect(m).not.toContain("황제 신앙과 기도");
      expect(m).not.toContain("제국 성간 함대");
    }
  });

  it("6. Preserves 0% hard-cut choiceSummary & full eventPremise (incl. Latin initials) across corpus, 4 UI surfaces, and expanded isHighlight", () => {
    // 영문 이니셜 보호 검증 (우르사카르 E. 크리드)
    expect(extractEventPremise("우르사카르 E. 크리드가 방어선 재편을 명령했다. 곧 포격이 시작되었다.")).toBe(
      "우르사카르 E. 크리드가 방어선 재편을 명령했다."
    );

    // 전수 코퍼스 비항진 검증: 모든 899 사건의 eventPremise와 2,816 선택지의 choiceSummary에 96자 하드컷 0건
    let choiceTotal = 0;
    let hardCuts = 0;
    for (const ev of [...FULL_DATA.EVENTS, ...FULL_DATA.TIMELINE]) {
      const premise = extractEventPremise(ev.text, (ev as any).logPremise);
      expect(premise.length).toBeGreaterThan(0);
      expect(premise.endsWith("...")).toBe(false);
      for (const ch of ev.choices || []) {
        choiceTotal++;
        const explicitSummary = (ch as any).logSummary;
        const summary = summarizeChoiceLabel(ch.label, explicitSummary);
        expect(summary.length).toBeGreaterThan(0);
        expect(summary.endsWith("...") || summary.endsWith("…")).toBe(false);
        if (typeof explicitSummary === "string" && explicitSummary.trim().length > 0) {
          const cleanExplicit = explicitSummary.replace(/\s+/g, " ").trim();
          expect(cleanExplicit.length).toBeLessThanOrEqual(80);
          if (summary !== cleanExplicit) hardCuts++;
          continue;
        }
        let expected = ch.label.trim();
        const stripped = expected.replace(/^(?:\[[^\]]+\]\s*)+/, "").trim();
        if (stripped.length >= 4) expected = stripped;
        const previewRe = /\s*\((?:[^()]*(?:성공\s*시|대성공\s*시|실패\s*시|재제안\s*보류|재사용|하위\s*직군\s*해금|[+-]\d+))[^()]*\)\s*$/;
        let prevExp;
        do {
          prevExp = expected;
          const noPreview = expected.replace(previewRe, "").trim();
          if (noPreview.length >= 6) expected = noPreview;
        } while (expected !== prevExp);
        if (expected.length > 85) {
          const noTailParen = expected.replace(/\s*\([^)]{6,}\)\s*$/, "").trim();
          if (noTailParen.length >= 6) expected = noTailParen;
        }
        expected = expected.replace(/\s+/g, " ").trim();
        if (summary !== expected) hardCuts++;
      }
    }
    expect(choiceTotal).toBeGreaterThan(2500);
    expect(hardCuts).toBe(0);

    // 확장된 isHighlight(후천 특성·네임드 조우) + 4개 표면(Recent/Full/Hall/.txt) eventPremise 노출 검증
    const engine = createImperiumEngine(FULL_DATA);
    const st = engine.createCharacter({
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
      id: "ev_p1a_hl_probe",
      title: "궤도 포격 속 각성",
      category: "전선 시련",
      text: "궤도 포격이 참호선을 강타하며 대지가 요동쳤다. 병사들이 흙먼지 속에 흩어졌다.",
      choices: [
        {
          label: "[의지 판정] 끝까지 참호선을 지휘하며 병사들을 결집시켜 후속 반격의 발판을 마련한다",
          effect: {
            text: "포화 속에서도 흔들리지 않는 강철 담력을 각성했다.",
            addTags: ["iron_nerves"]
          }
        }
      ]
    };
    engine.resolvePendingChoice(st, 0);

    const topLog = st.logs[0];
    expect(topLog.eventPremise).toBe("궤도 포격이 참호선을 강타하며 대지가 요동쳤다.");
    expect(topLog.choiceSummary).toBe("끝까지 참호선을 지휘하며 병사들을 결집시켜 후속 반격의 발판을 마련한다");
    expect(topLog.choiceSummary?.endsWith("...")).toBe(false);
    expect(topLog.isHighlight).toBe(true);

    // 표면 1: RecentChronicleList
    const recentRender = render(<RecentChronicleList logs={st.logs} onOpenFullChronicle={() => {}} />);
    expect(recentRender.container.querySelector(".log-premise")?.textContent).toContain(
      "상황: 궤도 포격이 참호선을 강타하며 대지가 요동쳤다."
    );
    recentRender.unmount();

    // 표면 2: FullChronicleView
    const fullRender = render(
      <FullChronicleView
        state={st}
        engine={engine}
        initialFilter="highlights"
        onCopyChronicle={() => {}}
        onExportTxt={() => {}}
        onBackToGame={() => {}}
        onAnnounce={() => {}}
      />
    );
    expect(fullRender.container.querySelector(".log-premise")?.textContent).toContain(
      "상황: 궤도 포격이 참호선을 강타하며 대지가 요동쳤다."
    );
    fullRender.unmount();

    // 표면 3: .txt 내보내기
    const txt = buildPlainTextChronicle(st, engine, FULL_DATA, { filter: "highlights" });
    expect(txt).toContain("상황: 궤도 포격이 참호선을 강타하며 대지가 요동쳤다.");
    expect(txt).toContain('선택: "끝까지 참호선을 지휘하며 병사들을 결집시켜 후속 반격의 발판을 마련한다"');
    expect(txt).toContain("결과: 포화 속에서도 흔들리지 않는 강철 담력을 각성했다.");

    // 표면 4: 영혼의 전당(HallOfSoulsApp)
    st.alive = false;
    st.deathCause = "전선에서 장렬히 전사";
    st.finalGrade = engine.evaluateLifeGrade(st);
    expect(saveToHall(st, engine)).toBe(true);
    const hallRender = render(<HallOfSoulsApp />);
    expect(hallRender.container.querySelector(".hall-hl-premise")?.textContent).toContain(
      "상황: 궤도 포격이 참호선을 강타하며 대지가 요동쳤다."
    );
    hallRender.unmount();
  });

  it("7. Generates SR-friendly .txt without ASCII dividers and syncs Copy/.txt buttons with active filter tab", () => {
    const engine = createImperiumEngine(FULL_DATA);
    const st = engine.createCharacter({
      mode: "custom",
      worldId: "terra",
      originId: "schola_progenium",
      traitId: "none",
      eraId: "armageddon",
      gender: "female"
    });
    st.age = 32;
    st.careerId = "inquisitor_acolyte";
    st.logs = [
      {
        year: "973.M41 중반기",
        age: 32,
        text: "이단 결사의 암호문서를 해독해 본거지를 타격했다.",
        kind: "success",
        badge: "분기 기록",
        eventTitle: "지하 서고의 암호",
        eventPremise: "지하 서고에서 금지된 결사의 암호문이 발견되었다.",
        choiceSummary: "암호문을 직접 해독해 주동자를 추적한다",
        isHighlight: true,
        deltaText: "지성 +2"
      },
      {
        year: "972.M41 상반기",
        age: 31,
        text: "서고의 먼지를 털며 일일 보고서를 정리했다.",
        kind: "chronicle",
        badge: "일상 기록"
      },
      ...st.logs
    ];

    // ASCII 구분선 0건 & 필터별 출력 검증
    const fullTxt = buildPlainTextChronicle(st, engine, FULL_DATA, { filter: "all" });
    expect(fullTxt).not.toMatch(/====|----/);
    expect(fullTxt).toContain("[생애 요약]");
    expect(fullTxt).toContain("상황: 지하 서고에서 금지된 결사의 암호문이 발견되었다.");
    expect(fullTxt).toContain("서고의 먼지를 털며 일일 보고서를 정리했다.");

    const hlTxt = buildPlainTextChronicle(st, engine, FULL_DATA, { filter: "highlights" });
    expect(hlTxt).toContain("제국 생애 기록서 (핵심 전기)");
    expect(hlTxt).toContain("지하 서고의 암호");
    expect(hlTxt).not.toContain("서고의 먼지를 털며 일일 보고서를 정리했다.");

    // FullChronicleView 동적 버튼 라벨 및 필터 범위 인자 전달 검증
    const copySpy = vi.fn<(scope: ChronicleExportScope) => void>();
    const exportSpy = vi.fn<(scope: ChronicleExportScope) => void>();
    render(
      <FullChronicleView
        state={st}
        engine={engine}
        initialFilter="all"
        onCopyChronicle={copySpy}
        onExportTxt={exportSpy}
        onBackToGame={() => {}}
        onAnnounce={() => {}}
      />
    );

    const copyBtn = document.getElementById("btn-copy-chronicle") as HTMLButtonElement;
    const exportBtn = document.getElementById("btn-export-chronicle") as HTMLButtonElement;
    expect(copyBtn.textContent).toBe("전체 기록 복사");
    expect(exportBtn.textContent).toBe("전체 기록 .txt 저장");

    fireEvent.click(copyBtn);
    expect(copySpy).toHaveBeenLastCalledWith("all");

    // 핵심 전기 탭 클릭 -> 버튼 라벨·콜백 범위 즉시 동기화
    fireEvent.click(screen.getByRole("button", { name: "핵심 전기 (하이라이트)" }));
    expect(copyBtn.textContent).toBe("핵심 전기 복사");
    expect(exportBtn.textContent).toBe("핵심 전기 .txt 저장");
    fireEvent.click(copyBtn);
    fireEvent.click(exportBtn);
    expect(copySpy).toHaveBeenLastCalledWith("highlights");
    expect(exportSpy).toHaveBeenLastCalledWith("highlights");

    // 일상·부조리 탭 클릭 -> 일상 기록 동기화
    fireEvent.click(screen.getByRole("button", { name: "일상 · 부조리" }));
    expect(copyBtn.textContent).toBe("일상 기록 복사");
    expect(exportBtn.textContent).toBe("일상 기록 .txt 저장");
    fireEvent.click(exportBtn);
    expect(exportSpy).toHaveBeenLastCalledWith("chronicle");
  });
});
